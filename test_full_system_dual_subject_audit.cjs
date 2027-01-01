const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = __dirname;
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

// 1. index.html: favicon present + all 50 avatar radios have explicit aria-label + dual-subject Admin Learning Path
const indexHtml = read('index.html');
assert.match(indexHtml, /<link\s+rel="icon"[^>]+star-gold-3d\.svg"/, 'index.html phải khai báo favicon để tránh lỗi 404 /favicon.ico.');
const avatarRadios = [...indexHtml.matchAll(/<input\b[^>]*name="reg-avatar"[^>]*>/g)].map(m => m[0]);
assert.equal(avatarRadios.length, 50, 'Màn hình đăng ký phải có đủ 50 lựa chọn avatar.');
assert.ok(avatarRadios.every(tag => /\baria-label="[^"]+"/.test(tag)), 'Mọi radio avatar phải có aria-label trực tiếp cho Safari/WebKit VoiceOver.');
assert.match(indexHtml, /73 bài Toán và 62 bài Tiếng Việt Lớp 4/, 'Trang chủ Admin phải hiển thị đủ lộ trình 73 bài Toán và 62 bài Tiếng Việt Lớp 4.');
assert.match(read('src/main.js'), /id="learning-release-subject"/, 'Quản lý lộ trình học phải có bộ chọn Môn học (Toán & Tiếng Việt).');

// 2. startup-assets.js: deferred print stylesheets must promote media="all" even when memory-cached
const startupAssets = read('src/modules/startup-assets.js');
assert.match(startupAssets, /function promoteDeferredStylesheet\(link\)/, 'startup-assets.js phải chủ động chuyển media="all" cho stylesheet đã nạp từ bộ nhớ đệm WebKit.');
assert.match(startupAssets, /if\s*\(link\.sheet\)\s*\{\s*promoteDeferredStylesheet\(link\);/, 'startup-assets.js phải xử lý ngay khi link.sheet đã có sẵn.');

// 3. router.js: route transitions must dismiss lingering #result-modal overlays
const routerJs = read('src/modules/router.js');
assert.match(routerJs, /getElementById\('result-modal'\)/, 'router.js phải tự đóng #result-modal còn treo khi chuyển màn hình.');

// 4. exam-runner.js: supports all 3 Vietnamese formats (mcq, drag_drop, true_false) + Light Mode semantic excerpt classes
const examRunner = read('src/modules/exam-runner.js');
assert.match(examRunner, /question\.vnFormat === 'mcq'/, 'exam-runner.js phải hỗ trợ dạng Trắc nghiệm Tiếng Việt mới.');
assert.match(examRunner, /question\.vnFormat === 'drag_drop'/, 'exam-runner.js phải hỗ trợ dạng Kéo thả 4 ô trống Tiếng Việt mới.');
assert.match(examRunner, /question\.vnFormat === 'true_false'/, 'exam-runner.js phải hỗ trợ dạng Đúng\/Sai 4 câu Tiếng Việt mới.');
assert.match(examRunner, /data-exam-vn-slot=/, 'exam-runner.js phải render 4 ô chọn cho câu Kéo thả Tiếng Việt trong bài kiểm tra.');
assert.doesNotMatch(examRunner, /background:rgba\(15,43,78,0\.45\)/, 'exam-runner.js không được gán cứng nền tối inline làm hỏng Giao diện Sáng.');

// 5. practice.js: live progress ring updates, touch pointer drag-drop, V/X stick selected retention, multi-paragraph A4 print
const vnPractice = read('src/question-templates/grade-4/vietnamese/practice.js');
assert.ok((vnPractice.match(/updateProgressPanel\?\.\(\)/g) || []).length >= 5, 'practice.js phải cập nhật vòng tiến độ cho cả 3 dạng câu hỏi Tiếng Việt.');
assert.match(vnPractice, /bindTouchPointerDrag/, 'practice.js phải tích hợp kéo thả cảm ứng trực tiếp hoạt động cả khi offline trên iPad.');
assert.match(vnPractice, /exam-print__vn-excerpt/, 'practice.js phải in đầy đủ các đoạn của đoạn trích Tiếng Việt trên giấy A4.');

// 6. team-competition.js, quest-runtime.js, treasure-view.js, authoring-plan.js & Light Mode CSS
const teamComp = read('src/modules/team-competition.js');
assert.match(teamComp, /vnStatements:\s*hydrateParts/, 'team-competition.js phải khôi phục đáp án vnStatements cho Tiếng Việt.');
assert.match(teamComp, /blanks:\s*Array\.isArray\(answerKey\?\.blanks\)/, 'team-competition.js phải khôi phục đáp án 4 ô trống blanks cho Tiếng Việt.');

const questRuntime = read('src/modules/quest-runtime.js');
assert.match(questRuntime, /getLessonLabel\(cur\.lesson\)/, 'Thẻ Nhiệm vụ của học sinh phải hiển thị rõ Chủ đề và Bài học được giao.');

const treasureView = read('src/modules/treasure-view.js');
assert.match(treasureView, /delete modal\.dataset\.managementWorkspace/, 'treasure.close() phải dọn sạch trạng thái managementWorkspace.');
assert.match(treasureView, /admin-lb-subject/, 'Bảng thành tích & Xuất ảnh phải hỗ trợ bộ lọc theo Môn Toán / Tiếng Việt.');

const authoringPlan = read('src/modules/authoring-plan.js');
assert.match(authoringPlan, /q\.quickPractice&&q\.vnFormat/, 'AuthoringPlan.flatten phải hỗ trợ tách câu hỏi Tiếng Việt 3 dạng.');

const studentCss = read('src/student-learning.css');
const lightCss = read('src/station-light-theme.css');
assert.match(studentCss, /#game-play-view \.vn-tf-btn\.selected\.correct::after/, 'CSS Tiếng Việt phải áp dụng quy tắc stick V/X đồng bộ trên nút Đúng/Sai.');
assert.match(studentCss, /html\[data-theme="light"\] #game-play-view \.vietnamese-feedback/, 'CSS Tiếng Việt phải có độ tương phản rõ nét trong Giao diện Sáng.');
assert.match(lightCss, /html\[data-theme="light"\] \.exam-vn-excerpt/, 'station-light-theme.css phải định kiểu rõ nét cho đoạn trích Tiếng Việt trong Giao diện Sáng.');

// 7. Runtime verification: all 470 verbatim Tiếng Việt corpus items flatten with 0 failures + normalizeAdminLesson + Excel templates
const Grade4MathTemplates = require('./src/question-templates/grade-4/math');
function makeEl(id = '') {
    return {
        id, tagName: 'DIV', value: '', innerHTML: '', textContent: '', hidden: false, disabled: false, checked: false,
        style: { setProperty() {}, removeProperty() {} }, dataset: {}, attributes: {},
        classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
        setAttribute(k, v) { this.attributes[k] = String(v); }, getAttribute(k) { return this.attributes[k] ?? null; },
        removeAttribute(k) { delete this.attributes[k]; }, toggleAttribute() {}, appendChild() {}, append() {},
        insertAdjacentHTML() {}, focus() {}, scrollIntoView() {}, closest() { return makeEl(); },
        querySelector() { return null; }, querySelectorAll() { return []; }, addEventListener() {}, removeEventListener() {},
        options: [], selectedOptions: []
    };
}
const elements = new Map();
const ctx = {
    console, Math, Date, Intl, JSON, Object, Array, String, Number, Boolean, RegExp, Set, Map, Error, Promise,
    structuredClone, encodeURIComponent, decodeURIComponent, parseFloat, parseInt, isNaN, isFinite,
    Grade4MathTemplates, addEventListener() {}, removeEventListener() {},
    setTimeout: fn => { fn(); return 1; }, clearTimeout() {}, setInterval: () => 1, clearInterval() {}, requestAnimationFrame: fn => fn(),
    alert() {}, confirm: () => true, navigator: { userAgent: 'NodeContract', maxTouchPoints: 0, onLine: true },
    location: { href: 'http://127.0.0.2/', search: '', hash: '' },
    document: {
        readyState: 'complete', documentElement: { dataset: {} }, body: makeEl('body'), head: makeEl('head'),
        createElement: t => makeEl(t), getElementById: id => { if (!elements.has(id)) elements.set(id, makeEl(id)); return elements.get(id); },
        querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}
    }
};
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);
[
    'src/template-content-builder.js', 'src/question-templates/subject-rules.js', 'src/question-templates/multi-select.js',
    'src/question-templates/complete-table.js', 'src/main.js', 'src/modules/utils.js', 'src/modules/safe-storage.js',
    'src/modules/curriculum-scope.js', 'src/modules/constants.js', 'src/modules/curriculum-pack-g4-vietnamese.js',
    'src/modules/curriculum.js', 'src/modules/learning-path.js', 'src/modules/template-manifest.js',
    'src/question-templates/grade-4/vietnamese/content.js', 'src/question-templates/grade-4/vietnamese/verification.js',
    'src/question-templates/grade-4/vietnamese/reviewed-content.js', 'src/question-templates/grade-4/vietnamese/parameter-corpus.js',
    'src/question-templates/grade-4/vietnamese/parameter-engine.js', 'src/question-templates/grade-4/vietnamese/parameter-history.js',
    'src/question-templates/grade-4/vietnamese/vbt-mc-corpus.js', 'src/question-templates/grade-4/vietnamese/index.js',
    'src/question-templates/grade-4/vietnamese/practice.js', 'src/question-templates/grade-4/vietnamese/hk2.js',
    'src/question-templates/multi-select-vietnamese.js', 'src/modules/ui.js', 'src/modules/exam-runner.js',
    'src/modules/quest-runtime.js', 'src/modules/treasure-view.js', 'src/modules/authoring-plan.js'
].forEach(rel => vm.runInContext(read(rel), ctx, { filename: rel }));

const seenItems = new Set();
for (const tpl of [...ctx.Grade4VietnameseTemplates.getDefaultTemplates(), ...ctx.Grade4VietnameseHK2.getDefaultTemplates()]) {
    const reg = tpl.semester === 'Học kỳ 2' ? ctx.Grade4VietnameseHK2 : ctx.Grade4VietnameseTemplates;
    for (const variant of reg.getQuestionVariants(tpl.generator_key, tpl.config)) {
        if (seenItems.has(variant.itemId)) continue;
        seenItems.add(variant.itemId);
        const flattened = ctx.AuthoringPlan.flatten(variant);
        const expectedParts = variant.vnFormat === 'mcq' ? 1 : 4;
        assert.equal(flattened.length, expectedParts, `Bản ghi ${variant.itemId} (${variant.vnFormat}) phải tách đủ ${expectedParts} ý hợp lệ.`);
    }
}
assert.equal(seenItems.size, 470, 'Phải kiểm định đủ 470/470 bản ghi ngữ liệu Tiếng Việt Lớp 4.');

// Verify subject & semester aware normalizeAdminLesson
assert.equal(ctx.app.admin.normalizeAdminLesson('Bài 5. Thằn lằn xanh và tắc kè', 'Tiếng Việt', 'Học kỳ 1'), 'g4-vietnamese-hk1-b05');
assert.equal(ctx.app.admin.normalizeAdminLesson('Bài 1', 'Tiếng Việt', 'Học kỳ 2'), 'g4-vietnamese-hk2-b01');
assert.equal(ctx.app.admin.normalizeAdminLesson('Bài 1', 'Toán', 'Học kỳ 1'), 'g4-math-hk1-b01');

// Verify all 7 downloaded Excel question templates produce 100% valid Grade 4 sample rows
const exportedSheets = [];
ctx.app.ui.exportToExcel = (rows, filename) => exportedSheets.push({ rows, filename });
for (const qType of ['Trắc nghiệm', 'Điền khuyết', 'Đúng/Sai', 'So sánh', 'Chuỗi Quy luật', 'Kéo thả', 'Đối chiếu trùng khớp']) {
    ctx.app.admin.downloadQTemplate(qType);
}
assert.equal(exportedSheets.length, 7);
for (const sheet of exportedSheets) {
    const sampleRows = sheet.rows.filter(r => r['Cấp lớp'] === 'Lớp 4' && r['Câu hỏi']);
    assert.equal(sampleRows.length, 2, `${sheet.filename} phải có đủ 2 dòng ví dụ Lớp 4 hợp lệ.`);
    for (const row of sampleRows) {
        const lesson = ctx.app.admin.normalizeAdminLesson(row['Bài học'], row['Môn học'], row['Học kỳ']);
        assert.ok(lesson, `${sheet.filename} phải gắn Bài học Lớp 4 hợp lệ.`);
        const q = {
            type: row['Loại câu hỏi'], subject: row['Môn học'], classlevel: row['Cấp lớp'],
            semester: row['Học kỳ'], topic: row['Chủ đề'], lesson, q: row['Câu hỏi'], ans: row['Đáp án đúng'],
            options: row['Lựa chọn'] ? (row['Loại câu hỏi'] === 'Đối chiếu trùng khớp'
                ? row['Lựa chọn'].split('|').map(s => s.trim())
                : row['Lựa chọn'].split(',').map(s => s.trim())) : []
        };
        assert.equal(ctx.app.data.validateQuestionMetadata(q), '', `${sheet.filename}: metadata ví dụ mẫu phải hợp lệ 100%.`);
        assert.equal(ctx.app.data.validateQuestionScoring(q), '', `${sheet.filename}: đáp án ví dụ mẫu phải hợp lệ 100%.`);
    }
}

console.log('Full-system dual-subject audit contract (470/470 flatten, 62 lessons, Exam Runner, Quests, Treasure, Excel & Light Mode) verified.');
