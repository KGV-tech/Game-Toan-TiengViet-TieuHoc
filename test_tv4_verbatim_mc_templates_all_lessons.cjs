'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
assert.match(html, /subject-rules\.js/, 'index.html must load subject-rules.js.');
assert.match(html, /vbt-mc-corpus\.js/, 'index.html must load vbt-mc-corpus.js before index.js and hk2.js.');

const sandbox = {
  globalThis: null,
  console,
  Math,
  Object,
  Array,
  Set,
  Map,
  Number,
  String,
  Boolean,
  RegExp,
  Error,
  JSON,
  structuredClone,
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const rel of [
  'src/modules/curriculum-scope.js',
  'src/modules/constants.js',
  'src/modules/curriculum-pack-g4-vietnamese.js',
  'src/modules/curriculum.js',
  'src/question-templates/subject-rules.js',
  'src/question-templates/multi-select.js',
  'src/question-templates/grade-4/vietnamese/content.js',
  'src/question-templates/grade-4/vietnamese/verification.js',
  'src/question-templates/grade-4/vietnamese/reviewed-content.js',
  'src/question-templates/grade-4/vietnamese/parameter-corpus.js',
  'src/question-templates/grade-4/vietnamese/parameter-engine.js',
  'src/question-templates/grade-4/vietnamese/parameter-history.js',
  'src/question-templates/grade-4/vietnamese/vbt-mc-corpus.js',
  'src/question-templates/grade-4/vietnamese/index.js',
  'src/question-templates/grade-4/vietnamese/practice.js',
  'src/question-templates/grade-4/vietnamese/hk2.js',
  'src/question-templates/multi-select-vietnamese.js',
]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, rel), 'utf8'), sandbox, { filename: rel });
}

const rules = sandbox.SubjectQuestionRules;
const corpus = sandbox.VietnameseVbtMcCorpus;
const hk1Reg = sandbox.Grade4VietnameseTemplates;
const hk2Reg = sandbox.Grade4VietnameseHK2;
const practice = sandbox.VietnameseQuickPractice;
const historyEngine = sandbox.VietnameseParameterHistory;

// 0. Verify separate Math vs Vietnamese rule contracts
assert.equal(rules.getRulesForSubject('Toán').key, 'math');
assert.equal(rules.getRulesForSubject('Toán').allowSubquestions, true);
assert.equal(rules.getRulesForSubject('Tiếng Việt').key, 'vietnamese');
assert.equal(rules.getRulesForSubject('Tiếng Việt').allowSubquestions, false);
assert.equal(rules.getRulesForSubject('Tiếng Việt').questionsPerRound, 10);
assert.notEqual(rules.validateVietnameseTopBoxText('Đọc hiểu · Chi tiết, nhân vật và nội dung bài đọc (Tập 2). Mỗi ý đúng được 0,5 điểm.'), '');

// 1. Verify verbatim corpus inventory across all 3 formats (Trắc nghiệm + Kéo thả 4 ô + Đúng/Sai 4 câu)
assert.ok(corpus && corpus.reviewStatus === 'vbt-source-verified');
assert.ok(corpus.hk1Items.length >= 210, `Expected >=210 verbatim HK1 MC items, got ${corpus.hk1Items.length}`);
assert.ok(corpus.hk2Items.length >= 190, `Expected >=190 verbatim HK2 MC items, got ${corpus.hk2Items.length}`);
assert.ok(corpus.hk1DragItems.length >= 16, `Expected >=16 verbatim HK1 Drag items, got ${corpus.hk1DragItems.length}`);
assert.ok(corpus.hk2DragItems.length >= 16, `Expected >=16 verbatim HK2 Drag items, got ${corpus.hk2DragItems.length}`);
assert.ok(corpus.hk1TfItems.length >= 12, `Expected >=12 verbatim HK1 TF items, got ${corpus.hk1TfItems.length}`);
assert.ok(corpus.hk2TfItems.length >= 12, `Expected >=12 verbatim HK2 TF items, got ${corpus.hk2TfItems.length}`);

// Verify Bài 5 "Thằn lằn xanh và tắc kè" uses focused paragraph excerpts from SGK p. 23 rather than generic headers
const b05Item1 = corpus.resolve('hk1-b05-dh-1');
const b05Item2 = corpus.resolve('hk1-b05-dh-2');
assert.equal(b05Item1.passageTitle, 'THẰN LẰN XANH VÀ TẮC KÈ');
assert.equal(b05Item2.passageTitle, 'THẰN LẰN XANH VÀ TẮC KÈ');
assert.notEqual(b05Item1.passage, b05Item2.passage, 'Long story Bài 5 must extract only the relevant paragraph per question.');
assert.match(b05Item2.passage, /tay và chân của mình không bám dính như tắc kè/);

// 2. Verify all 62 lessons (32 HK1 + 30 HK2) expose templates for ALL 3 formats across Đọc hiểu & LTVC
const hk1Defaults = hk1Reg.getDefaultTemplates();
const hk2Defaults = hk2Reg.getDefaultTemplates();

const allowedTypes = new Set(['Trắc nghiệm', 'Kéo thả', 'Đúng/Sai']);
assert.ok(hk1Defaults.every(t => allowedTypes.has(t.question_type)));
assert.ok(hk2Defaults.every(t => allowedTypes.has(t.question_type)));

for (let b = 1; b <= 32; b++) {
  const lid = `g4-vietnamese-hk1-b${String(b).padStart(2, '0')}`;
  const forLesson = hk1Defaults.filter(t => t.lesson === lid);
  assert.ok(forLesson.some(t => t.generator_key === 'vietnamese.hk1_doc_hieu_bai_doc' && t.question_type === 'Trắc nghiệm'), `HK1 ${lid} missing Đọc hiểu MC.`);
  assert.ok(forLesson.some(t => t.generator_key.startsWith('vietnamese.hk1_ltvc_') && t.question_type === 'Trắc nghiệm'), `HK1 ${lid} missing LTVC MC.`);
  assert.ok(forLesson.some(t => t.question_type === 'Kéo thả'), `HK1 ${lid} missing Kéo thả 4 ô.`);
  assert.ok(forLesson.some(t => t.question_type === 'Đúng/Sai'), `HK1 ${lid} missing Đúng/Sai 4 câu.`);
}

for (let b = 1; b <= 30; b++) {
  const lid = `g4-vietnamese-hk2-b${String(b).padStart(2, '0')}`;
  const forLesson = hk2Defaults.filter(t => t.lesson === lid);
  assert.ok(forLesson.some(t => t.generator_key === 'vietnamese.hk2_doc_hieu_bai_doc' && t.question_type === 'Trắc nghiệm'), `HK2 ${lid} missing Đọc hiểu MC.`);
  assert.ok(forLesson.some(t => t.question_type === 'Trắc nghiệm' && t.generator_key !== 'vietnamese.hk2_doc_hieu_bai_doc' && t.generator_key !== 'vietnamese.hk2_doc_hieu_y_nghia_thong_diep'), `HK2 ${lid} missing LTVC MC.`);
  assert.ok(forLesson.some(t => t.question_type === 'Kéo thả'), `HK2 ${lid} missing Kéo thả 4 ô.`);
  assert.ok(forLesson.some(t => t.question_type === 'Đúng/Sai'), `HK2 ${lid} missing Đúng/Sai 4 câu.`);
}

// 3. Exhaustive generation, top-box cleanliness, validation & 0.25đ / 1.0đ scoring audit across ALL default templates
let totalConfigsVerified = 0;
for (const tpl of [...hk1Defaults, ...hk2Defaults]) {
  const q = hk1Reg.generateQuestion(tpl.generator_key, tpl.config);
  assert.equal(hk1Reg.validateQuestion(q), '', `Validation failed for ${tpl.id}`);
  assert.equal(q.quickPractice, true);
  assert.equal(q.subquestions, undefined, `${tpl.id} must NOT contain subquestions.`);
  assert.equal(rules.validateVietnameseTopBoxText(q.q), '', `Top box check failed on ${tpl.id}: ${q.q}`);
  assert.doesNotMatch(q.questionPrompt, /\((?:[^()]*?(?:VBT|SGK|Đáp án)[^()]*)\)/, `Student prompt leaked textbook citation on ${q.itemId}: ${q.questionPrompt}`);

  if (q.vnFormat === 'mcq') {
    assert.equal(q.type, 'Trắc nghiệm');
    assert.ok(q.options.length >= 3 && q.options.length <= 4);
    assert.equal(q.options.filter(o => o === q.ans).length, 1);
    const full = practice.score(q, [q.ans]);
    assert.deepEqual(JSON.parse(JSON.stringify(full)), { answerCount: 1, correctCount: 1, points: 1, isCorrect: true, partScores: [1] });
    const wrong = q.options.find(o => o !== q.ans);
    const zero = practice.score(q, [wrong]);
    assert.deepEqual(JSON.parse(JSON.stringify(zero)), { answerCount: 1, correctCount: 0, points: 0, isCorrect: false, partScores: [0] });
  } else if (q.vnFormat === 'drag_drop') {
    assert.equal(q.type, 'Kéo thả');
    assert.equal(q.clozeSegments.length, 5);
    assert.equal(q.blanks.length, 4);
    assert.equal(q.dragTiles.length, 4);
    const full = practice.score(q, q.blanks);
    assert.deepEqual(JSON.parse(JSON.stringify(full)), { answerCount: 4, correctCount: 4, points: 1, isCorrect: true, partScores: [0.25, 0.25, 0.25, 0.25] });
    // Swap last 2 blanks -> 2 right, 2 wrong -> 0.5đ
    const twoRight = [q.blanks[0], q.blanks[1], q.blanks[3], q.blanks[2]];
    const partial = practice.score(q, twoRight);
    assert.deepEqual(JSON.parse(JSON.stringify(partial)), { answerCount: 4, correctCount: 2, points: 0.5, isCorrect: false, partScores: [0.25, 0.25, 0, 0] });
    // 1 right -> 0.25đ
    const oneRight = [q.blanks[0], q.blanks[2], q.blanks[3], q.blanks[1]];
    const quarter = practice.score(q, oneRight);
    assert.equal(quarter.points, 0.25);
  } else if (q.vnFormat === 'true_false') {
    assert.equal(q.type, 'Đúng/Sai');
    assert.equal(q.vnStatements.length, 4);
    const rightAnswers = q.vnStatements.map(s => s.answer);
    const full = practice.score(q, rightAnswers);
    assert.deepEqual(JSON.parse(JSON.stringify(full)), { answerCount: 4, correctCount: 4, points: 1, isCorrect: true, partScores: [0.25, 0.25, 0.25, 0.25] });
    const flip = v => (v === 'Đúng' ? 'Sai' : 'Đúng');
    const threeRight = [rightAnswers[0], rightAnswers[1], rightAnswers[2], flip(rightAnswers[3])];
    const threeScore = practice.score(q, threeRight);
    assert.deepEqual(JSON.parse(JSON.stringify(threeScore)), { answerCount: 4, correctCount: 3, points: 0.75, isCorrect: false, partScores: [0.25, 0.25, 0.25, 0] });
  } else {
    assert.fail(`Unexpected vnFormat ${q.vnFormat}`);
  }

  totalConfigsVerified++;
}

// 4. Tamper detection across formats & top-box meta-label ban
const sampleMc = hk1Reg.generateQuestion('vietnamese.hk1_doc_hieu_bai_doc', { lesson: 'g4-vietnamese-hk1-b05' });
assert.equal(hk1Reg.validateQuestion(sampleMc), '');
const badTopBox = structuredClone(sampleMc);
badTopBox.q = 'Đọc hiểu · Chi tiết, nhân vật và nội dung bài đọc (Tập 1). Mỗi ý đúng được 0,5 điểm.';
assert.notEqual(hk1Reg.validateQuestion(badTopBox), '', 'Meta-label in top box must be rejected.');

const sampleDrag = hk2Reg.generateQuestion('vietnamese.hk2_keo_tha_doc_hieu', { lesson: 'g4-vietnamese-hk2-b27' });
assert.equal(hk1Reg.validateQuestion(sampleDrag), '');
const tamperedDrag = structuredClone(sampleDrag);
tamperedDrag.dragTiles = ['từ ngoài 1', 'từ ngoài 2', 'từ ngoài 3', 'từ ngoài 4'];
assert.notEqual(hk1Reg.validateQuestion(tamperedDrag), '', 'Tampered drag tiles must be rejected.');

// 5. Verify FULL 10-question gameplay round (6 Trắc nghiệm + 2 Kéo thả + 2 Đúng/Sai = 10.0 điểm) on EVERY SINGLE ONE of the 62 lessons
for (let b = 1; b <= 32; b++) {
  const lid = `g4-vietnamese-hk1-b${String(b).padStart(2, '0')}`;
  const tpls = hk1Defaults.filter(t => t.lesson === lid);
  const round = historyEngine.createRound(tpls, 10, historyEngine.empty());
  assert.equal(round.length, 10, `HK1 ${lid} must build a full 10-question round.`);
  assert.equal(new Set(round.map(q => q.itemId)).size, 10, `HK1 ${lid} round must have 10 distinct items.`);
  assert.equal(round.filter(q => q.vnFormat === 'mcq').length, 6, `HK1 ${lid} must have 6 Trắc nghiệm.`);
  assert.equal(round.filter(q => q.vnFormat === 'drag_drop').length, 2, `HK1 ${lid} must have 2 Kéo thả.`);
  assert.equal(round.filter(q => q.vnFormat === 'true_false').length, 2, `HK1 ${lid} must have 2 Đúng/Sai.`);
  assert.ok(round.every(q => hk1Reg.validateQuestion(q) === ''));
}

for (let b = 1; b <= 30; b++) {
  const lid = `g4-vietnamese-hk2-b${String(b).padStart(2, '0')}`;
  const tpls = hk2Defaults.filter(t => t.lesson === lid);
  const round = historyEngine.createRound(tpls, 10, historyEngine.empty());
  assert.equal(round.length, 10, `HK2 ${lid} must build a full 10-question round.`);
  assert.equal(new Set(round.map(q => q.itemId)).size, 10, `HK2 ${lid} round must have 10 distinct items.`);
  assert.equal(round.filter(q => q.vnFormat === 'mcq').length, 6, `HK2 ${lid} must have 6 Trắc nghiệm.`);
  assert.equal(round.filter(q => q.vnFormat === 'drag_drop').length, 2, `HK2 ${lid} must have 2 Kéo thả.`);
  assert.equal(round.filter(q => q.vnFormat === 'true_false').length, 2, `HK2 ${lid} must have 2 Đúng/Sai.`);
  assert.ok(round.every(q => hk1Reg.validateQuestion(q) === ''));
}

console.log(
  `Verified ${totalConfigsVerified} single-question 3-format lesson-template configs (${hk1Defaults.length} HK1 + ${hk2Defaults.length} HK2) ` +
  `and 62/62 full 10-question rounds (6 Trắc nghiệm + 2 Kéo thả + 2 Đúng/Sai = 10,0 điểm) from ` +
  `${corpus.hk1Items.length + corpus.hk2Items.length + corpus.hk1DragItems.length + corpus.hk2DragItems.length + corpus.hk1TfItems.length + corpus.hk2TfItems.length} verbatim records.`
);
