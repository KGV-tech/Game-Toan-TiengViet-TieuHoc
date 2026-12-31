'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const mapCss = fs.readFileSync('src/phase1-cyan-neon-map.css', 'utf8');
const learnCss = fs.readFileSync('src/student-learning.css', 'utf8');
const mainSrc = require('./scripts/read-app-source.cjs')(__dirname);

// 1. Brand rename verification ("Cùng Em Vui Học · Lớp 4")
assert.match(html, /<title>Cùng Em Vui Học · Lớp 4<\/title>/);
assert.match(html, /alt="Cùng Em Vui Học · Lớp 4"/);
assert.match(html, /alt="Bản đồ Cùng Em Vui Học Lớp 4"/);
assert.match(html, /<span class="map-title__text">Cùng Em Vui Học<\/span><strong class="map-title__grade">Lớp 4<\/strong>/);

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

// 3. Bridge navigation between Math & Vietnamese lobbies + Forest Emerald-Amber Vietnamese gameplay theme + Lifted +20% Mèo Máy
assert.match(mainSrc, /Di chuyển sang Luyện Tiếng Việt/);
assert.match(mainSrc, /Di chuyển sang Luyện Toán/);
assert.match(mainSrc, /data-bridge-switch-subject/);
assert.match(learnCss, /#game-screen\.theme-vietnamese #game-config-view:has\(\.student-learning-shell--mockup\)[\s\S]*?vietnamese_adventure_bg\.webp/);
assert.match(learnCss, /#game-screen\.theme-vietnamese #game-play-view \.play-left[\s\S]*?play_left_chamber_tv\.webp/);
assert.match(learnCss, /#game-play-view:not\(\.team-competition-leader-mode\) #play-cat-img[\s\S]*?bottom:\s*25%\s*!important/);
assert.match(learnCss, /#game-play-view \.cat-wrapper::before[\s\S]*?bottom:\s*36\.5%\s*!important/);


// 3b. Regression guards: centered .play-left track (zero flex-start left shift), golden-emerald Vietnamese gear, and clickable "Về bản đồ" above daily overlay
assert.match(learnCss, /#game-play-view \.play-left\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)\s*!important;[\s\S]*?justify-content:\s*stretch\s*!important;/);
assert.match(learnCss, /#game-play-view \.player-info-card--game\s*\{[\s\S]*?width:\s*100%\s*!important;[\s\S]*?max-width:\s*none\s*!important;/);
assert.match(learnCss, /#game-screen\.theme-vietnamese #game-play-view \.cat-wrapper::before\s*\{[\s\S]*?cat_rune_halo_tv\.webp/);
assert.doesNotMatch(learnCss, /hue-rotate\(-28deg\)/);
assert.match(learnCss, /#game-config-view \.student-learning-shell--mockup\[data-view="daily"\] \.student-learning-hud\s*\{[\s\S]*?z-index:\s*50\s*!important;[\s\S]*?pointer-events:\s*none\s*!important;/);
assert.match(learnCss, /#game-config-view \.student-learning-shell--mockup\[data-view="daily"\] \.student-learning-hud \.student-learning-back-map\s*\{[\s\S]*?z-index:\s*55\s*!important;/);
assert.match(learnCss, /#game-config-view \.student-learning-shell--mockup\[data-view="daily"\] \.student-learning-screen--daily\s*\{[\s\S]*?z-index:\s*10\s*!important;[\s\S]*?pointer-events:\s*none\s*!important;/);
assert.match(mainSrc, /_delegatedBackMapBound/);

// 4. Full 62-lesson Grade 4 Vietnamese (32 HK1 + 30 HK2) curriculum & generator verification
const sandbox = { globalThis: null, console, Math, Object, Array, Set, Map, Number, String, Boolean, RegExp, Error, JSON, structuredClone };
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
  'src/question-templates/grade-4/vietnamese/hk2.js',
  'src/question-templates/multi-select-vietnamese.js',
]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, rel), 'utf8'), sandbox, { filename: rel });
}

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
  assert.ok(matching.length >= 2, `HK2 lesson ${sampleLesson} must have at least 2 skill templates.`);
  for (const tpl of matching) {
    const q = sandbox.Grade4VietnameseHK2.generateQuestion(tpl.generator_key, tpl.config);
    assert.equal(sandbox.Grade4VietnameseHK2.validateQuestion(q), '');
    assert.equal(q.subquestions.length, 2);
  }
}

console.log('Cùng Em Vui Học · Lớp 4 (Toán & Tiếng Việt 62 bài HK1+HK2, 5-island seamless map & two-way bridge UI) contract verified.');
