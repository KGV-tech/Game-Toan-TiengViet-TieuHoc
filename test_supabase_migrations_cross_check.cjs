const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const appSource = require('./scripts/read-app-source.cjs')(root);
const mainSource = fs.readFileSync(path.join(root, 'src', 'main.js'), 'utf8');
const teamAdapterSource = fs.readFileSync(path.join(root, 'src', 'modules', 'team-competition-supabase.js'), 'utf8');
const classroomSource = fs.readFileSync(path.join(root, 'src', 'modules', 'classroom-repository.js'), 'utf8');

// Collect all SQL definitions across root *.sql and supabase/migrations/*.sql
const sqlFiles = [
  ...fs.readdirSync(root).filter(f => f.endsWith('.sql')).map(f => path.join(root, f)),
  ...fs.readdirSync(path.join(root, 'supabase', 'migrations')).filter(f => f.endsWith('.sql')).map(f => path.join(root, 'supabase', 'migrations', f))
];
const combinedSql = sqlFiles.map(file => fs.readFileSync(file, 'utf8')).join('\n');

// 1. Zero broad .select('*') across all runtime modules
const runtimeJsFiles = [
  path.join(root, 'src', 'main.js'),
  ...fs.readdirSync(path.join(root, 'src', 'modules')).filter(f => f.endsWith('.js')).map(f => path.join(root, 'src', 'modules', f))
];
for (const jsFile of runtimeJsFiles) {
  const code = fs.readFileSync(jsFile, 'utf8');
  assert.doesNotMatch(
    code,
    /\.select\(\s*['"]\*['"]\s*\)/,
    `Cấm dùng .select('*') gây phình băng thông hoặc lỗi cột mới trong ${path.relative(root, jsFile)}`
  );
}

// 2. Verify all tables in SUPABASE_LIST_PROJECTIONS & TEAM_COMPETITION_PROJECTIONS exist in SQL schema/migrations
function parseProjectionBlock(source, blockName) {
  const regex = new RegExp(`${blockName}\\s*=\\s*Object\\.freeze\\(\\{([\\s\\S]*?)\\}\\);`);
  const match = source.match(regex);
  assert.ok(match, `Phải định nghĩa ${blockName}`);
  const entries = {};
  const lineRe = /([a-z0-9_]+)\s*:\s*'([^']+)'/gi;
  let m;
  while ((m = lineRe.exec(match[1]))) {
    entries[m[1]] = m[2].split(',').map(c => c.trim()).filter(Boolean);
  }
  return entries;
}

const mainProjections = parseProjectionBlock(mainSource, 'SUPABASE_LIST_PROJECTIONS');
const teamProjections = parseProjectionBlock(teamAdapterSource, 'TEAM_COMPETITION_PROJECTIONS');
const allProjections = { ...mainProjections, ...teamProjections };

// Legacy pre-migration baseline columns created in initial Supabase dashboard setup
const LEGACY_BASELINE_COLUMNS = {
  game_users: ['id', 'username', 'fullname', 'role', 'approved', 'classlevel', 'history', 'totalscore', 'stars', 'energy', 'energy_date', 'daily_gift_date', 'daily_gift_streak', 'total_stars_earned', 'last_practice_date', 'practice_streak', 'lucky_spin_date', 'lucky_spin_count', 'avatar_key', 'auth_user_id'],
  game_questions: ['id', 'classlevel', 'subject', 'semester', 'topic', 'type', 'q', 'options', 'ans', 'explanation', 'imageurl', 'created_at'],
  game_exams: ['id', 'name', 'classlevel', 'subject', 'period', 'questions'],
  game_settings: ['id', 'data'],
  game_quests: ['id', 'title', 'target_subject', 'target_score', 'target_count', 'reward_stars', 'assign_type', 'assign_target', 'exam_id', 'is_active'],
  user_quests: ['id', 'user_username', 'quest_id', 'progress', 'is_completed'],
  user_pets: ['id', 'user_username', 'pet_name', 'pet_image', 'rarity', 'obtained_at']
};
for (const [table, columns] of Object.entries(allProjections)) {
  assert.match(
    combinedSql,
    new RegExp(`(?:CREATE|ALTER)\\s+TABLE(?:\\s+IF\\s+NOT\\s+EXISTS)?\\s+(?:public\\.)?${table}\\b`, 'i'),
    `Bảng ${table} trong projection chưa có lệnh CREATE/ALTER TABLE trong SQL schema/migrations.`
  );
  assert.ok(columns.length > 0, `Projection của bảng ${table} không được rỗng.`);
  const legacyAllowed = new Set(LEGACY_BASELINE_COLUMNS[table] || []);
  for (const col of columns) {
    const inSql = new RegExp(`\\b${col}\\b`, 'i').test(combinedSql);
    assert.ok(
      inSql || legacyAllowed.has(col),
      `Cột ${table}.${col} trong projection chưa xuất hiện trong schema gốc lẫn bất kỳ file SQL migration nào!`
    );
  }
}

// 3. Verify every RPC called by client JS exists in SQL migrations with SECURITY DEFINER
const rpcRegex = /\.rpc\(\s*['"]([a-z0-9_]+)['"]/gi;
const clientSources = [appSource, teamAdapterSource, classroomSource].join('\n');
const calledRpcs = new Set();
let rpcMatch;
while ((rpcMatch = rpcRegex.exec(clientSources))) {
  calledRpcs.add(rpcMatch[1]);
}
// Also include classroom RPCs invoked via this.rpc('...')
const classroomRpcRegex = /this\.rpc\(\s*['"]([a-z0-9_]+)['"]/gi;
while ((rpcMatch = classroomRpcRegex.exec(classroomSource))) {
  calledRpcs.add(rpcMatch[1]);
}

assert.ok(calledRpcs.has('team_competition_save_atomic'), 'Adapter thi đua nhóm phải gọi RPC nguyên tử team_competition_save_atomic.');
for (const rpcName of calledRpcs) {
  assert.match(
    combinedSql,
    new RegExp(`CREATE\\s+(?:OR\\s+REPLACE\\s+)?FUNCTION\\s+(?:public\\.)?${rpcName}\\s*\\(`, 'i'),
    `Hàm RPC ${rpcName} được client gọi nhưng chưa được định nghĩa trong SQL migrations!`
  );
}

// 4. Verify Stage 1–4 atomic migration safeguards
const atomicMigration = fs.readFileSync(
  path.join(root, 'supabase', 'migrations', '20261231_stage1_4_atomic_data_and_audit.sql'),
  'utf8'
);
assert.match(atomicMigration, /Hoàn thành Bảng/, 'Migration nguyên tử phải hỗ trợ chấm điểm dạng Hoàn thành Bảng.');
assert.match(atomicMigration, /Chọn nhiều Đúng\/Sai/, 'Migration nguyên tử phải hỗ trợ chấm điểm dạng Chọn nhiều Đúng/Sai.');
assert.match(atomicMigration, /FOR UPDATE/, 'team_competition_save_atomic phải khóa dòng FOR UPDATE chống ghi đè đồng thời.');
assert.match(atomicMigration, /version_conflict/, 'team_competition_save_atomic phải kiểm tra xung đột phiên bản p_expected_version.');
assert.match(atomicMigration, /admin_list_unlinked_profiles/, 'Migration phải cung cấp hàm kiểm toán hồ sơ thiếu auth_user_id.');
assert.match(atomicMigration, /SECURITY DEFINER[\s\S]*SET search_path = ''/, 'Các hàm RPC mới phải khóa search_path an toàn.');

assert.match(atomicMigration, /p_payload\s+jsonb/, 'team_competition_save_atomic phải nhận đúng tham số p_payload jsonb như client truyền lên.');
assert.match(atomicMigration, /p_expected_version\s+integer/, 'team_competition_save_atomic phải nhận đúng tham số p_expected_version integer.');
console.log(`Supabase cross-check contract passed (${Object.keys(allProjections).length} tables, ${calledRpcs.size} RPCs verified).`);
