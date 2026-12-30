const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

// ============================================================================
// Kiểm thử tổng hợp Giai đoạn 1 -> 4:
// - 1.1 -> 1.6: Lưu nguyên tử thi đua nhóm, khôi phục khi lưu/xóa lỗi, hồ sơ thiếu auth_user_id,
//               chỉ báo thành công khi máy chủ xác nhận, chống ghi đè cài đặt đa thiết bị.
// - 2.1 -> 2.5: Đồng nhất khóa chủ đề + chuẩn đầu ra + getUnlockFeedback, phân quyền không phân biệt
//               hoa thường, duyệt học sinh không xóa lịch sử, làm tròn chống trôi dấu phẩy động,
//               AuthoringPlan + WorksheetDocument hỗ trợ Hoàn thành Bảng & Chọn nhiều Đúng/Sai.
// - 3.2 -> 3.3: Mất mạng, hết phiên 401/PGRST301, từ chối quyền 403/42501, lưu đồng thời đa thiết bị.
// - 4.1 -> 4.3: Tách module khỏi main.js, safeStorage mở rộng, syncGateway, errorLogger ẩn PII.
// ============================================================================

// 1. Kiểm thử safeStorage, errorLogger (ẩn PII/JWT) & syncGateway (Giai đoạn 3.2, 3.3, 4.2, 4.3)
{
  const sandbox = {
    app: {},
    navigator: { onLine: true, userAgent: 'UnitTestAgent/1.0' },
    localStorage: (() => {
      const map = new Map();
      return {
        getItem: k => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v)),
        removeItem: k => map.delete(k)
      };
    })(),
    addEventListener() {},
    console
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  for (const mod of [
    'src/modules/safe-storage.js',
    'src/modules/error-logger.js',
    'src/modules/sync-gateway.js',
    'src/modules/constants.js',
    'src/modules/curriculum.js',
    'src/modules/learning-path.js'
  ]) {
    vm.runInContext(fs.readFileSync(mod, 'utf8'), sandbox, { filename: mod });
  }

  const { safeStorage, logger, syncGateway, learningPath } = sandbox.app;

  // 4.2 safeStorage JSON helpers
  assert.equal(safeStorage.setJSON('k_test', { ok: 1 }), true);
  assert.deepEqual(JSON.parse(JSON.stringify(safeStorage.getJSON('k_test'))), { ok: 1 });
  assert.deepEqual(JSON.parse(JSON.stringify(safeStorage.getJSON('missing_key', { fallback: true }))), { fallback: true });

  // 4.3 errorLogger PII & token redaction
  logger.clear();
  logger.error(
    'auth',
    'token_leak_check',
    new Error('Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTYifQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c for hs01@student.game-tieu-hoc.internal'),
    { apikey: 'sb_secret_super_sensitive_123', password: 'my-password', safeField: 'Lớp 4A' }
  );
  const report = logger.exportDiagnosticReport();
  assert.equal(report.count, 1);
  const serializedReport = JSON.stringify(report);
  assert.doesNotMatch(serializedReport, /eyJhbGciOi/);
  assert.doesNotMatch(serializedReport, /student\.game-tieu-hoc\.internal/);
  assert.doesNotMatch(serializedReport, /sb_secret_super_sensitive_123/);
  assert.doesNotMatch(serializedReport, /my-password/);
  assert.match(serializedReport, /Lớp 4A/);

  // 3.2 syncGateway error classification (offline, 401/PGRST301, 403/42501, conflict, 500)
  assert.equal(syncGateway.classifyError({ code: 'PGRST301', message: 'JWT expired' }).kind, 'AUTH_EXPIRED');
  assert.equal(syncGateway.classifyError({ status: 401, message: 'Invalid JWT' }).kind, 'AUTH_EXPIRED');
  assert.equal(syncGateway.classifyError({ code: '42501', message: 'row-level security' }).kind, 'FORBIDDEN');
  assert.equal(syncGateway.classifyError({ message: 'Failed to fetch' }).kind, 'OFFLINE');
  assert.equal(syncGateway.classifyError({ message: 'week_conflict' }).kind, 'CONFLICT');
  assert.equal(syncGateway.classifyError({ status: 503, message: 'Service Unavailable' }).retryable, true);
  assert.match(syncGateway.formatUserMessage({ code: 'PGRST301', message: 'JWT expired' }, 'Lưu đề'), /hết hạn/i);

  // 1.6 & 3.3 Multi-device settings section-level merge & conflict prevention
  const baseSettings = {
    hardTimeLimit: 10,
    examTimeLimit: 30,
    lessonReleaseByClass: { '4': { math: 'g4-math-hk1-b03' } },
    practicePass: { math: { enabled: true, score: 8 } }
  };
  // Device A updates lessonReleaseByClass while Device B updates practicePass -> clean merge!
  const remoteFromDeviceA = {
    ...baseSettings,
    lessonReleaseByClass: { '4': { math: 'g4-math-hk1-b08' } }
  };
  const localFromDeviceB = {
    ...baseSettings,
    practicePass: { math: { enabled: true, score: 9 } }
  };
  const disjointMerge = syncGateway.mergeSettingsSections(baseSettings, remoteFromDeviceA, localFromDeviceB);
  assert.equal(disjointMerge.conflict, false, 'Hai thiết bị sửa hai mục cài đặt khác nhau phải tự động gộp an toàn.');
  assert.equal(disjointMerge.merged.lessonReleaseByClass['4'].math, 'g4-math-hk1-b08');
  assert.equal(disjointMerge.merged.practicePass.math.score, 9);

  // Both Device A and Device B modify lessonReleaseByClass differently -> must flag conflict!
  const conflictingLocal = {
    ...baseSettings,
    lessonReleaseByClass: { '4': { math: 'g4-math-hk1-b05' } }
  };
  const conflictMerge = syncGateway.mergeSettingsSections(baseSettings, remoteFromDeviceA, conflictingLocal);
  assert.equal(conflictMerge.conflict, true, 'Hai thiết bị cùng sửa một mục cài đặt khác giá trị phải cảnh báo xung đột.');
  assert.ok(conflictMerge.conflicts.includes('lessonReleaseByClass'));

  // 2.1 Unified learningPath: topicLocks evaluated BEFORE currentIndex + getUnlockFeedback 6 scenarios
  const entries = learningPath.getEntries({ classlevel: '4', subject: 'math' });
  assert.equal(entries.length, 73);
  const firstTopic = entries[0].topic;
  const secondTopicIndex = entries.findIndex(e => e.topic !== firstTopic);
  assert.ok(secondTopicIndex > 0);
  const lockedTopicStates = learningPath.getProgressStates({
    entries: entries.slice(0, secondTopicIndex + 2),
    releaseId: entries[secondTopicIndex + 1].id,
    history: [],
    subject: 'math',
    classlevel: '4',
    settings: { topicLocks: { '4': { math: [firstTopic] } } }
  });
  assert.equal(lockedTopicStates[0].state, 'locked');
  assert.equal(lockedTopicStates[0].lockReason, 'teacher');
  assert.equal(
    lockedTopicStates[secondTopicIndex].state,
    'current',
    'Khi giáo viên khóa Chủ đề 1, bài đầu tiên của Chủ đề 2 phải trở thành bài current thay vì kẹt toàn bộ lộ trình!'
  );

  // getUnlockFeedback edge cases
  assert.equal(learningPath.getUnlockFeedback({ isExam: true, examName: 'Đề Giữa Kỳ 1' }).variant, 'exam');
  assert.match(
    learningPath.getUnlockFeedback({
      finalScore: 3,
      questionCount: 10,
      settings: { practicePass: { math: { enabled: false, score: 8 } } },
      subject: 'math'
    }).text,
    /đủ điều kiện/
  );
  assert.equal(
    learningPath.getUnlockFeedback({
      finalScore: 9,
      questionCount: 5,
      settings: { practicePass: { math: { enabled: true, score: 8 } } },
      subject: 'math'
    }).variant,
    'target',
    'Lượt chưa đủ 10 câu không được báo đã mở khóa bài tiếp theo.'
  );
  assert.match(
    learningPath.getUnlockFeedback({
      finalScore: 9,
      questionCount: 10,
      settings: {
        practicePass: { math: { enabled: true, score: 8 } },
        lessonReleaseByClass: { '4': { math: 'g4-math-hk1-b01' } }
      },
      subject: 'math',
      classlevel: '4',
      lessonId: 'g4-math-hk1-b01'
    }).text,
    /Chờ giáo viên mở mốc/
  );
  assert.match(
    learningPath.getUnlockFeedback({
      finalScore: 10,
      questionCount: 10,
      settings: {
        practicePass: { math: { enabled: true, score: 8 } },
        lessonReleaseByClass: { '4': { math: 'g4-math-hk2-b73' } }
      },
      subject: 'math',
      classlevel: '4',
      lessonId: 'g4-math-hk2-b73'
    }).text,
    /bài cuối cùng/
  );
}

// 2. Kiểm thử tách module Giai đoạn 4.1 (exam-runner, treasure-view, quest-runtime, shop-vault)
{
  const mainLines = fs.readFileSync('src/main.js', 'utf8').split('\n').length;
  assert.ok(mainLines < 14500, `src/main.js phải được thu gọn đáng kể sau khi tách 4 phân hệ (hiện tại: ${mainLines} dòng).`);

  const modSandbox = { app: { data: { currentUser: null } }, window: null, document: { getElementById: () => null } };
  modSandbox.window = modSandbox;
  modSandbox.globalThis = modSandbox;
  vm.createContext(modSandbox);
  for (const file of [
    'src/modules/exam-runner.js',
    'src/modules/treasure-view.js',
    'src/modules/quest-runtime.js',
    'src/modules/shop-vault.js'
  ]) {
    vm.runInContext(fs.readFileSync(file, 'utf8'), modSandbox, { filename: file });
  }
  assert.equal(typeof modSandbox.app.exam?.start, 'function');
  assert.equal(typeof modSandbox.app.exam?.submit, 'function');
  assert.equal(typeof modSandbox.app.treasure?.open, 'function');
  assert.equal(typeof modSandbox.app.treasure?.loadStudentProfile, 'function');
  assert.equal(typeof modSandbox.app.quest?.render, 'function');
  assert.equal(typeof modSandbox.app.quest?.updateProgress, 'function');
  assert.equal(typeof modSandbox.app.shop?.canAccess, 'function');
  assert.equal(modSandbox.app.shop?.vaulted, true);
}

// 3. Kiểm thử lưu nguyên tử & khôi phục snapshot thi đua nhóm + xóa thất bại khôi phục (Giai đoạn 1.2, 1.3, 1.5)
(async () => {
  global.window = global;
  global.supabase = {};
  global.app = {
    data: {
      currentUser: { username: 'teacher', role: 'Admin' }, // Case-insensitive role check!
      exams: [],
      users: [
        { username: 'hs1', fullname: 'Học sinh 1', role: 'student', approved: true, classlevel: '4', class_name: '4A' },
        { username: 'hs2', fullname: 'Học sinh 2', role: 'student', approved: true, classlevel: '4', class_name: '4A' }
      ]
    }
  };
  const teamPath = require.resolve('./src/modules/team-competition.js');
  const adapterPath = require.resolve('./src/modules/team-competition-supabase.js');
  delete require.cache[teamPath];
  delete require.cache[adapterPath];
  const api = require(teamPath);
  require(adapterPath);

  let atomicCalls = 0;
  let simulateVersionConflict = false;
  let simulateDeleteFailure = false;

  const mockClient = {
    from(table) {
      return {
        select() { return Promise.resolve({ data: [], error: null }); },
        delete() {
          return {
            eq() {
              if (table === 'team_competitions' && simulateDeleteFailure) {
                return Promise.resolve({ data: null, error: { code: '42501', message: 'delete denied' } });
              }
              return Promise.resolve({ data: [], error: null });
            }
          };
        }
      };
    },
    rpc(name, args) {
      if (name === 'team_competition_save_atomic') {
        atomicCalls += 1;
        if (simulateVersionConflict) {
          return Promise.resolve({ data: null, error: { code: 'P0001', message: 'version_conflict' } });
        }
        return Promise.resolve({
          data: { atomic: true, id: args.p_payload.id, status: 'draft', version: 2 },
          error: null
        });
      }
      return Promise.resolve({ data: null, error: null });
    },
    channel() {
      return { on() { return this; }, subscribe() { return this; } };
    }
  };

  api.remote.configure(mockClient);
  await api.remote.syncRemote({ silent: true });

  // Blank draft name & duplicate team names must auto-normalize cleanly and use atomic RPC
  const savedDraft = api.store.upsert({
    id: 'draft-atomic-1',
    name: '   ',
    classlevel: '4',
    className: '4A',
    status: api.STATUS.DRAFT,
    commonExamId: 'local-non-uuid-exam',
    teams: [
      { id: 't1', name: 'Đội Rồng', memberUsernames: ['hs1'], leaderUsername: '' },
      { id: 't2', name: 'Đội Rồng', memberUsernames: ['hs2'], leaderUsername: '' }
    ]
  });
  await api.remote.flush();
  assert.equal(atomicCalls, 1, 'Phải ưu tiên gọi RPC nguyên tử team_competition_save_atomic.');
  assert.equal(api.remote.getStatus(), 'ready');
  const confirmed = api.store.get(savedDraft.id);
  assert.equal(confirmed.version, 2, 'Phiên bản máy chủ trả về phải được cập nhật vào store.');
  assert.notEqual(confirmed.teams[0].name, confirmed.teams[1].name, 'Tên đội trùng trong bản nháp phải được tự tách biệt an toàn.');

  // Version conflict from another device
  simulateVersionConflict = true;
  api.store.upsert({ ...confirmed, name: 'Sửa đè từ thiết bị cũ' });
  await api.remote.flush();
  assert.equal(api.remote.getStatus(), 'error');
  assert.match(api.remote.getSaveErrorMessage(), /thiết bị khác/);
  simulateVersionConflict = false;

  // Failed remote delete must restore local store record instead of silently vanishing!
  simulateDeleteFailure = true;
  api.store.remove(confirmed.id);
  await api.remote.flush();
  assert.equal(api.remote.getStatus(), 'error');
  assert.ok(api.store.get(confirmed.id), 'Xóa trên máy chủ thất bại phải khôi phục lại trận trong danh sách.');

  // 4. Kiểm thử WorksheetDocument multiSelect & Classroom 401/PGRST301
  const WorksheetDocument = require('./src/modules/worksheet-document.js');
  const doc = WorksheetDocument.normalize({
    title: 'Phiếu kiểm thử Chọn nhiều',
    pages: [{
      title: 'Phần 1',
      blocks: [{
        kind: 'multiSelect',
        text: 'Chọn tất cả số chẵn:',
        options: ['12', '15', '28', '31']
      }]
    }]
  });
  const htmlInteractive = WorksheetDocument.render(doc, {
    interactive: true,
    answers: { 'p0-b0-multi-0': '1', 'p0-b0-multi-2': '1' }
  });
  assert.match(htmlInteractive, /type="checkbox"/, 'Phiếu tương tác dạng Chọn nhiều Đúng/Sai phải render ô checkbox.');
  assert.equal((htmlInteractive.match(/checked/g) || []).length, 2);

  // Classroom repository 401 expired session message
  const classCtx = {
    app: { admin: { isAdminUser: () => true }, data: { currentUser: { username: 'teacher', role: 'admin' } } },
    localStorage: { getItem: () => null, setItem() {} },
    dummySupabase: {},
    supabaseClient: {}
  };
  classCtx.supabaseClient = classCtx.dummySupabase;
  vm.createContext(classCtx);
  vm.runInContext(fs.readFileSync('src/modules/classroom-repository.js', 'utf8'), classCtx);
  assert.match(classCtx.app.classroom.message({ code: 'PGRST301', message: 'JWT expired' }), /Phiên đăng nhập đã hết hạn/);
  assert.match(classCtx.app.classroom.message({ status: 401, message: 'Unauthorized' }), /Phiên đăng nhập đã hết hạn/);

  // Verify Edge Function & main.js unlinked profile & non-destructive approve safeguards
  const mainSrc = fs.readFileSync('src/main.js', 'utf8');
  const edgeSrc = fs.readFileSync('supabase/functions/admin-users/index.ts', 'utf8');
  assert.match(mainSrc, /relinkStudentAuth/, 'Quản lý Học sinh phải có chức năng liên kết lại hồ sơ thiếu auth_user_id.');
  assert.match(mainSrc, /Chưa liên kết Auth/, 'Thẻ học sinh thiếu auth_user_id phải hiển thị cảnh báo rõ ràng.');
  assert.doesNotMatch(
    mainSrc.slice(mainSrc.indexOf('async approveUser('), mainSrc.indexOf('toggleUnlinkedStudentFilter(')),
    /user\.history\s*=\s*\[\];\s*user\.totalscore\s*=\s*0;\s*user\.stars\s*=\s*0;/,
    'approveUser trên client tuyệt đối không được xóa trắng history/totalscore/stars.'
  );
  assert.match(edgeSrc, /action === 'relink_profile'/, 'Edge Function admin-users phải hỗ trợ relink_profile.');
  assert.match(edgeSrc, /action === 'list_unlinked'/, 'Edge Function admin-users phải hỗ trợ list_unlinked.');

  console.log('Stage 1–4 comprehensive hardening tests passed 100%.');
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
