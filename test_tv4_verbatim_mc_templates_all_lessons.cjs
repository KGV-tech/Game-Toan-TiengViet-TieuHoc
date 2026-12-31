'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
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

const corpus = sandbox.VietnameseVbtMcCorpus;
const hk1Reg = sandbox.Grade4VietnameseTemplates;
const hk2Reg = sandbox.Grade4VietnameseHK2;
const practice = sandbox.VietnameseQuickPractice;
const historyEngine = sandbox.VietnameseParameterHistory;

assert.ok(corpus && corpus.reviewStatus === 'vbt-source-verified');
assert.ok(corpus.hk1Items.length >= 210, `Expected >=210 verbatim HK1 MC items, got ${corpus.hk1Items.length}`);
assert.ok(corpus.hk2Items.length >= 190, `Expected >=190 verbatim HK2 MC items, got ${corpus.hk2Items.length}`);

// 1. Verify all 62 lessons (32 HK1 + 30 HK2) have Multiple-Choice ("Trắc nghiệm") templates for BOTH Đọc hiểu & Luyện từ và câu
const hk1Defaults = hk1Reg.getDefaultTemplates();
const hk2Defaults = hk2Reg.getDefaultTemplates();

assert.ok(hk1Defaults.every(t => t.question_type === 'Trắc nghiệm'), 'All default HK1 templates must be Trắc nghiệm.');
assert.ok(hk2Defaults.every(t => t.question_type === 'Trắc nghiệm'), 'All default HK2 templates must be Trắc nghiệm.');

for (let b = 1; b <= 32; b++) {
  const lid = `g4-vietnamese-hk1-b${String(b).padStart(2, '0')}`;
  const forLesson = hk1Defaults.filter(t => t.lesson === lid);
  const hasDocHieu = forLesson.some(t => t.generator_key === 'vietnamese.hk1_doc_hieu_bai_doc');
  const hasLtvc = forLesson.some(t => t.generator_key.startsWith('vietnamese.hk1_ltvc_'));
  assert.ok(hasDocHieu, `HK1 ${lid} missing lesson-locked Đọc hiểu MC template.`);
  assert.ok(hasLtvc, `HK1 ${lid} missing Luyện từ và câu MC template.`);
}

for (let b = 1; b <= 30; b++) {
  const lid = `g4-vietnamese-hk2-b${String(b).padStart(2, '0')}`;
  const forLesson = hk2Defaults.filter(t => t.lesson === lid);
  const hasDocHieu = forLesson.some(t => t.generator_key === 'vietnamese.hk2_doc_hieu_bai_doc');
  const hasLtvc = forLesson.some(t =>
    t.generator_key.startsWith('vietnamese.hk2_ltvc_') ||
    [
      'vietnamese.hk2_sentence_parts',
      'vietnamese.hk2_adverbial_time_place',
      'vietnamese.hk2_adverbial_cause_purpose_means',
      'vietnamese.hk2_punctuation_quotes_parens',
      'vietnamese.hk2_reading_word_choice',
    ].includes(t.generator_key)
  );
  assert.ok(hasDocHieu, `HK2 ${lid} missing lesson-locked Đọc hiểu MC template.`);
  assert.ok(hasLtvc, `HK2 ${lid} missing Luyện từ và câu MC template.`);
}

// 2. Exhaustive generation, validation, source-provenance & scoring audit across ALL default templates (HK1 + HK2)
let totalQuestionsVerified = 0;
for (const tpl of [...hk1Defaults, ...hk2Defaults]) {
  const q = hk1Reg.generateQuestion(tpl.generator_key, tpl.config);
  assert.equal(hk1Reg.validateQuestion(q), '', `Validation failed for ${tpl.id}`);
  assert.equal(q.type, 'Trắc nghiệm');
  assert.equal(q.quickPractice, true);
  assert.equal(q.subquestions.length, 2);
  assert.notEqual(q.subquestions[0].id, q.subquestions[1].id);

  for (const part of q.subquestions) {
    const [minOpts, maxOpts] = q.source?.kind === 'vbt-source-verified' ? [3, 4] : [2, 6];
    assert.ok(Array.isArray(part.options) && part.options.length >= minOpts && part.options.length <= maxOpts, `${part.id} options length=${part.options?.length}`);
    assert.equal(new Set(part.options).size, part.options.length);
    assert.equal(part.options.filter(o => o === part.answer).length, 1);
    assert.ok(['vbt-tv4-kntt-t1', 'vbt-tv4-kntt-t2', 'sgk-tv4-kntt-t1'].includes(part.evidence?.source), `Unexpected source on ${part.id}`);
    assert.ok(Array.isArray(part.evidence?.pages) && part.evidence.pages.length >= 1);
    assert.ok(typeof part.evidence?.excerpt === 'string' && part.evidence.excerpt.length >= 10);
  }

  // Verify exact full-credit and half-credit scoring
  const full = practice.score(q, [q.subquestions[0].answer, q.subquestions[1].answer]);
  assert.deepEqual(JSON.parse(JSON.stringify(full)), { answerCount: 2, correctCount: 2, points: 1, isCorrect: true, partScores: [0.5, 0.5] });
  const wrongFirst = q.subquestions[0].options.find(o => o !== q.subquestions[0].answer);
  const half = practice.score(q, [wrongFirst, q.subquestions[1].answer]);
  assert.deepEqual(JSON.parse(JSON.stringify(half)), { answerCount: 2, correctCount: 1, points: 0.5, isCorrect: false, partScores: [0, 0.5] });

  totalQuestionsVerified++;
}

// 3. Tamper detection: modifying any verbatim VBT prompt or answer must immediately fail validation
const sampleHk1 = hk1Reg.generateQuestion('vietnamese.hk1_doc_hieu_bai_doc', { lesson: 'g4-vietnamese-hk1-b18' });
assert.equal(hk1Reg.validateQuestion(sampleHk1), '');
const tamperedHk1 = structuredClone(sampleHk1);
tamperedHk1.subquestions[0].prompt += ' (dữ liệu ngoài)';
assert.notEqual(hk1Reg.validateQuestion(tamperedHk1), '', 'Tampered HK1 prompt must be rejected.');

const sampleHk2 = hk2Reg.generateQuestion('vietnamese.hk2_doc_hieu_bai_doc', { lesson: 'g4-vietnamese-hk2-b27' });
assert.equal(hk1Reg.validateQuestion(sampleHk2), '', 'Unified Grade4VietnameseTemplates.validateQuestion must validate HK2 questions.');
const tamperedHk2 = structuredClone(sampleHk2);
tamperedHk2.subquestions[1].options = [...tamperedHk2.subquestions[1].options.slice(0, -1), 'Phương án tự bịa ngoài sách'];
if (!tamperedHk2.subquestions[1].options.includes(tamperedHk2.subquestions[1].answer)) {
  tamperedHk2.subquestions[1].options[0] = tamperedHk2.subquestions[1].answer;
}
assert.notEqual(hk1Reg.validateQuestion(tamperedHk2), '', 'Tampered HK2 option must be rejected.');

// 4. Verify 5-question gameplay round creation works cleanly on EVERY SINGLE ONE of the 62 lessons
for (let b = 1; b <= 32; b++) {
  const lid = `g4-vietnamese-hk1-b${String(b).padStart(2, '0')}`;
  const tpls = hk1Defaults.filter(t => t.lesson === lid);
  const round = historyEngine.createRound(tpls, 5, historyEngine.empty());
  assert.equal(round.length, 5, `HK1 ${lid} must build a full 5-question MC round.`);
  assert.ok(round.every(q => q.type === 'Trắc nghiệm' && hk1Reg.validateQuestion(q) === ''));
}
for (let b = 1; b <= 30; b++) {
  const lid = `g4-vietnamese-hk2-b${String(b).padStart(2, '0')}`;
  const tpls = hk2Defaults.filter(t => t.lesson === lid);
  const round = historyEngine.createRound(tpls, 5, historyEngine.empty());
  assert.equal(round.length, 5, `HK2 ${lid} must build a full 5-question MC round.`);
  assert.ok(round.every(q => q.type === 'Trắc nghiệm' && hk1Reg.validateQuestion(q) === ''));
}

console.log(
  `Verified ${totalQuestionsVerified} default lesson-template MC configs (${hk1Defaults.length} HK1 + ${hk2Defaults.length} HK2) ` +
  `from ${corpus.hk1Items.length + corpus.hk2Items.length} verbatim items across all 62 lessons (Đọc hiểu & Luyện từ và câu).`
);
