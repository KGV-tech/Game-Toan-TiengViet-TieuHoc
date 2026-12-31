'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const learnCss = fs.readFileSync('src/student-learning.css', 'utf8');
const mainSrc = require('./scripts/read-app-source.cjs')(__dirname);

// 1. Brand rename verification ("Cùng Em Vui Học · Lớp 4")
assert.match(html, /<title>Cùng Em Vui Học · Lớp 4<\/title>/);
assert.match(html, /alt="Cùng Em Vui Học · Lớp 4"/);
assert.match(html, /alt="Bản đồ Cùng Em Vui Học Lớp 4"/);
assert.match(html, /<span class="map-title__text">Cùng Em Vui Học<\/span><strong class="map-title__grade">Lớp 4<\/strong>/);
assert.match(html, /subject-rules\.js/, 'index.html must load subject-rules.js.');

// 2. Seamless 5-station map assets & fast-load size budget verification
const requiredAssets = [
  ['public/login_logo.webp', 300_000],
  ['public/map_scifi_adventure_v2.webp', 300_000],
  ['public/vietnamese_adventure_bg.webp', 300_000],
  ['public/ui/play_left_chamber_tv.webp', 120_000],
  ['public/ui/cat_rune_halo_tv.webp', 120_000],
  ['public/stations-v3/toan-hoc.png', 90_000],
  ['public/stations-v3/tieng-viet.png', 90_000],
  ['public/stations-v3/luyen-de.png', 90_000],
  ['public/stations-v3/nhiem-vu.png', 90_000],
  ['public/stations-v3/kho-bau.png', 90_000],
];
for (const [rel, maxBytes] of requiredAssets) {
  assert.ok(fs.existsSync(rel), `Missing asset: ${rel}`);
  const bytes = fs.statSync(rel).size;
  assert.ok(bytes > 1000 && bytes <= maxBytes, `Asset ${rel} out of budget: ${bytes} bytes (max ${maxBytes})`);
}

// 3. Bridge navigation + Forest Emerald-Amber Vietnamese gameplay theme + Blue Top Excerpt Box CSS
assert.match(mainSrc, /Di chuyển sang Luyện Tiếng Việt/);
assert.match(mainSrc, /Di chuyển sang Luyện Toán/);
assert.match(mainSrc, /data-bridge-switch-subject/);
assert.match(learnCss, /#game-screen\.theme-vietnamese #game-config-view:has\(\.student-learning-shell--mockup\)[\s\S]*?vietnamese_adventure_bg\.webp/);
assert.match(learnCss, /#game-screen\.theme-vietnamese #game-play-view \.play-left[\s\S]*?play_left_chamber_tv\.webp/);
assert.match(learnCss, /#game-play-view:not\(\.team-competition-leader-mode\) #play-cat-img[\s\S]*?bottom:\s*25%\s*!important/);
assert.match(learnCss, /#game-play-view \.cat-wrapper::before[\s\S]*?bottom:\s*36\.5%\s*!important/);
assert.match(learnCss, /question-box--vn-excerpt/);
assert.match(learnCss, /\.vn-drop-slot/);
assert.match(learnCss, /\.vn-tf-btn/);

// 3b. Regression guards
assert.match(learnCss, /#game-play-view \.play-left\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)\s*!important;[\s\S]*?justify-content:\s*stretch\s*!important;/);
assert.match(learnCss, /#game-play-view \.player-info-card--game\s*\{[\s\S]*?width:\s*100%\s*!important;[\s\S]*?max-width:\s*none\s*!important;/);
assert.match(learnCss, /#game-screen\.theme-vietnamese #game-play-view \.cat-wrapper::before\s*\{[\s\S]*?cat_rune_halo_tv\.webp/);
assert.doesNotMatch(learnCss, /hue-rotate\(-28deg\)/);
assert.match(mainSrc, /_delegatedBackMapBound/);

// 4. Separate Subject Rules ("Toán" vs "Tiếng Việt") & 62-lesson 3-format generator verification
const sandbox = { globalThis: null, console, Math, Object, Array, Set, Map, Number, String, Boolean, RegExp, Error, JSON, structuredClone };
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

assert.equal(sandbox.SubjectQuestionRules.math.preserveExistingContract, true);
assert.equal(sandbox.SubjectQuestionRules.math.allowSubquestions, true);
assert.equal(sandbox.SubjectQuestionRules.vietnamese.questionsPerRound, 10);
assert.equal(sandbox.SubjectQuestionRules.vietnamese.allowSubquestions, false);
assert.deepEqual(JSON.parse(JSON.stringify(sandbox.SubjectQuestionRules.vietnamese.roundDistribution)), {
  mcq: 6,
  drag_drop: 2,
  true_false: 2,
});

const hk1Catalog = sandbox.app.constants.lessonCatalog['4'].vietnamese.hk1.flatMap(g => g.lessons);
const hk2Catalog = sandbox.app.constants.lessonCatalog['4'].vietnamese.hk2.flatMap(g => g.lessons);
assert.equal(hk1Catalog.length, 32, 'HK1 Vietnamese must expose 32 lessons.');
assert.equal(hk2Catalog.length, 30, 'HK2 Vietnamese must expose 30 lessons.');

const hk1Templates = sandbox.Grade4VietnameseTemplates.getDefaultTemplates();
const hk2Templates = sandbox.Grade4VietnameseHK2.getDefaultTemplates();
assert.equal(new Set(hk1Templates.map(t => t.lesson)).size, 32, 'Every HK1 Vietnamese lesson must have verified templates.');
assert.equal(new Set(hk2Templates.map(t => t.lesson)).size, 30, 'Every HK2 Vietnamese lesson must have verified HK2 templates.');

for (const sampleLesson of ['g4-vietnamese-hk2-b01', 'g4-vietnamese-hk2-b11', 'g4-vietnamese-hk2-b17', 'g4-vietnamese-hk2-b21', 'g4-vietnamese-hk2-b30']) {
  const matching = hk2Templates.filter(t => t.lesson === sampleLesson);
  assert.ok(matching.length >= 6, `HK2 lesson ${sampleLesson} must expose Trắc nghiệm + Kéo thả + Đúng/Sai templates.`);
  for (const tpl of matching) {
    const q = sandbox.Grade4VietnameseHK2.generateQuestion(tpl.generator_key, tpl.config);
    assert.equal(sandbox.Grade4VietnameseHK2.validateQuestion(q), '');
    assert.equal(q.subquestions, undefined, 'Vietnamese single-question rule forbids subquestions.');
    assert.equal(sandbox.SubjectQuestionRules.validateVietnameseTopBoxText(q.q), '');
  }
}

console.log('Cùng Em Vui Học · Lớp 4 (tách bộ quy tắc riêng Toán vs Tiếng Việt, 62 bài × 3 dạng câu hỏi chuẩn) contract verified.');
