const assert = require('node:assert/strict');
const fs = require('node:fs');

const source = require('./scripts/read-app-source.cjs')(__dirname);
const migration = fs.readFileSync('supabase_admin_demo_profile.sql', 'utf8');

assert.match(source, /'teacher-female': \{ label: 'Giáo viên nữ', image: '\.\/public\/avatar-teacher-female\.png' \}/, 'The teacher avatar must be an explicit valid avatar choice.');
assert.match(source, /starCount = Number\(user\.stars \|\| 0\)\.toLocaleString\('vi-VN'\)/, 'The admin header must display a Vietnamese-formatted star balance.');
assert.match(source, /Bộ sưu tập minh hoạ cho Giáo viên/, 'The teacher pet tab must remain populated for UI review.');
assert.match(source, /Giáo viên không trang bị thú cưng/, 'The preview must not imply that an admin owns or equips pets.');
assert.match(migration, /avatar_key = 'teacher-female'/, 'The admin demo migration must assign the teacher avatar.');
assert.match(migration, /ADD COLUMN IF NOT EXISTS avatar_key TEXT/, 'The admin demo migration must work when the legacy profile table has no avatar column yet.');
assert.match(migration, /GREATEST\(COALESCE\(stars, 0\), 1000\)/, 'The admin demo migration must guarantee at least 1,000 stars.');
assert.match(migration, /WHERE lower\(trim\(COALESCE\(role, ''\)\)\) = 'admin'/, 'The admin demo migration must target only admin profiles.');

console.log('Admin demo profile contract verified.');
