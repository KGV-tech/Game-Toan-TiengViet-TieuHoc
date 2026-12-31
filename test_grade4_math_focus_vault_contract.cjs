const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// 1. Verify index.html loads ONLY Grade 4 Math templates and curriculum-scope.js
const html = fs.readFileSync('index.html', 'utf8');
assert.match(html, /src="\.\/src\/modules\/curriculum-scope\.js"/, 'index.html must load curriculum-scope.js.');
assert.doesNotMatch(html, /question-templates\/grade-1\//, 'index.html must not load archived Grade 1 scripts.');
assert.doesNotMatch(html, /question-templates\/grade-5\//, 'index.html must not load archived Grade 5 scripts.');
assert.match(html, /question-templates\/grade-4\/vietnamese\//, 'index.html must load restored Grade 4 Vietnamese lazy template scripts.');
assert.match(html, /question-templates\/grade-4\/vietnamese\/hk2\.js/, 'index.html must register Grade 4 Vietnamese HK2 templates.');
assert.doesNotMatch(html, /station-vietnamese[^>]*hidden/, 'Vietnamese map station must be visible on the Grade 4 dual-subject map.');

// 2. Verify active scope & constants expose strictly Grade 4 Math
globalThis.app = {};
const scope = require('./src/modules/curriculum-scope.js');
require('./src/modules/constants.js');
require('./src/modules/curriculum-pack-g4-vietnamese.js');
require('./src/modules/curriculum.js');
require('./src/question-templates/grade-4/vietnamese/content.js');
require('./src/question-templates/grade-4/vietnamese/verification.js');
require('./src/question-templates/grade-4/vietnamese/reviewed-content.js');
require('./src/question-templates/grade-4/vietnamese/parameter-corpus.js');
const multiSelect = require('./src/question-templates/multi-select.js');
require('./src/question-templates/multi-select-vietnamese.js');

assert.deepEqual(scope.getActiveClassNumbers(), ['4']);
assert.deepEqual(scope.getActiveClassLabels(), ['Lớp 4']);
assert.deepEqual(scope.getActiveSubjectKeys(), ['math', 'vietnamese']);
assert.deepEqual(scope.getActiveSubjectLabels(), ['Toán', 'Tiếng Việt']);

assert.equal(scope.isRecordActive({ classlevel: 'Lớp 4', subject: 'Toán' }), true);
assert.equal(scope.isRecordActive({ classlevel: '4', subject: 'math' }), true);
assert.equal(scope.isRecordActive({ classlevel: 'Lớp 4', subject: 'Tiếng Việt' }), true);
assert.equal(scope.isRecordActive({ classlevel: 'Lớp 5', subject: 'Tiếng Việt' }), false);
assert.equal(scope.isRecordActive({ classlevel: 'Lớp 5', subject: 'Toán' }), false);
assert.equal(scope.isRecordActive({ classlevel: 'Lớp 1', subject: 'Toán' }), false);
assert.equal(scope.isRecordActive({ target_classlevel: '4', target_subject: 'any' }, { allowAnySubject: true }), true);
assert.equal(scope.isRecordActive({ target_classlevel: '5', target_subject: 'math' }, { allowAnySubject: true }), false);

const qFilters = scope.getSupabaseScopeFilters('game_questions');
assert.equal(qFilters.length, 1, 'Supabase question queries filter strictly to Grade 4 while allowing both active subjects (Toán & Tiếng Việt).');

assert.deepEqual(multiSelect.templateIds, ['selection.math', 'selection.vietnamese'], 'Multi-select must expose both selection.math and selection.vietnamese.');
const defaultMultiTemplates = multiSelect.getDefaultTemplates();
assert.equal(defaultMultiTemplates.length, 270, 'Multi-select must build (73 Math + 62 Vietnamese) * 2 = 270 Grade 4 templates.');
assert.ok(defaultMultiTemplates.every(t => t.classlevel === 'Lớp 4' && ['Toán', 'Tiếng Việt'].includes(t.subject)));

// 3. Verify vault files exist and can be cleanly restored into an isolated context without data loss
const vaultRoot = path.join(__dirname, 'archive', 'curricula');
for (const required of [
  'manifest.json',
  'README.md',
  'grade-1/curriculum-data.js',
  'grade-1/question-templates/index.js',
  'grade-2-3/curriculum-data.js',
  'grade-4-vietnamese/curriculum-data.js',
  'grade-4-vietnamese/multi-select-vietnamese.js',
  'grade-4-vietnamese/question-templates/index.js',
  'grade-5/curriculum-data.js',
  'grade-5/question-templates/index.js'
]) {
  assert.ok(fs.existsSync(path.join(vaultRoot, required)), `Missing vault artifact: ${required}`);
}

// Simulate restoring Grade 4 Vietnamese + Grade 5 in an isolated VM context
const sandbox = { globalThis: null, console, Math, Object, Array, Set, Map, Number, String, Boolean, RegExp, Error, JSON, structuredClone };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const rel of [
  'src/modules/curriculum-scope.js',
  'src/modules/constants.js',
  'src/modules/curriculum.js',
  'src/question-templates/multi-select.js',
  'archive/curricula/grade-4-vietnamese/curriculum-data.js',
  'archive/curricula/grade-4-vietnamese/question-templates/content.js',
  'archive/curricula/grade-4-vietnamese/question-templates/verification.js',
  'archive/curricula/grade-4-vietnamese/question-templates/reviewed-content.js',
  'archive/curricula/grade-4-vietnamese/question-templates/parameter-corpus.js',
  'archive/curricula/grade-4-vietnamese/multi-select-vietnamese.js',
  'archive/curricula/grade-5/curriculum-data.js'
]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, rel), 'utf8'), sandbox, { filename: rel });
}
assert.deepEqual([...sandbox.app.scope.getActiveClassNumbers()], ['4', '5']);
assert.deepEqual([...sandbox.app.scope.getActiveSubjectKeys()], ['math', 'vietnamese']);
assert.equal(sandbox.app.curriculum.supportsLessons('Lớp 4', 'Tiếng Việt'), true);
assert.equal(sandbox.app.curriculum.supportsLessons('Lớp 5', 'Toán'), true);
assert.ok(sandbox.MultiSelectTemplates.templateIds.includes('selection.vietnamese'));
const restoredVnSelection = sandbox.MultiSelectTemplates.generateQuestion('selection.vietnamese', { lesson: 'g4-vietnamese-hk1-b21' });
assert.equal(sandbox.MultiSelectTemplates.validate(restoredVnSelection), '');

console.log('Grade 4 Math active scope and curriculum vault preservation contract verified.');
