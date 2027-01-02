const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('index.html', 'utf8');
const unifiedCss = fs.readFileSync('src/unified-design-system.css', 'utf8');
const main = require('./scripts/read-app-source.cjs')(__dirname);
const ui = fs.readFileSync('src/modules/ui.js', 'utf8');
const questRuntime = fs.readFileSync('src/modules/quest-runtime.js', 'utf8');
const shopVault = fs.readFileSync('src/modules/shop-vault.js', 'utf8');

// 1. Unified Design System stylesheet must be loaded at the end of index.html
assert.match(html, /href="\.\/src\/unified-design-system\.css"/, 'index.html must load unified-design-system.css.');

// 2. Unified CSS button roles & back-navigation pill must be defined
for (const selector of ['.ui-btn', '.ui-btn--gold', '.ui-btn--emerald', '.ui-btn--cyan', '.ui-btn--coral', '.ui-back-pill', '.admin-studio-rail']) {
  assert.ok(unifiedCss.includes(selector), `Missing unified design-system class: ${selector}`);
}

// 3. Zero raster PNG button images may remain in active markup or runtime modules
for (const [label, source] of [
  ['index.html', html],
  ['main bundle', main],
  ['quest-runtime.js', questRuntime],
  ['shop-vault.js', shopVault]
]) {
  assert.doesNotMatch(source, /ui\/buttons\/group1\/|ui\/buttons\/group2\/|student-learning-practice-button\.png/, `${label} must not use legacy raster PNG buttons.`);
}

// 4. Key actions across Auth, Practice, Exam, Result, and Quests use crisp CSS .ui-btn controls
assert.match(html, /id="login-btn"[^>]*class="[^"]*ui-btn ui-btn--gold/, 'Login must use unified CSS gold button.');
assert.match(html, /id="register-btn"[^>]*class="[^"]*ui-btn ui-btn--gold/, 'Register must use unified CSS gold button.');
assert.match(html, /id="game-start-btn"[^>]*class="[^"]*ui-btn ui-btn--gold/, 'Exploration start must use unified CSS gold button.');
assert.match(html, /id="submit-ans-btn"[^>]*class="[^"]*ui-btn ui-btn--gold/, 'Gameplay Check/Continue must use unified CSS button.');
assert.match(html, /class="btn-start-massive ui-btn ui-btn--gold/, 'Exam select start must use unified CSS gold button.');
assert.match(html, /class="ui-btn ui-btn--emerald[^"]*exam-submit-btn"/, 'Exam submit must use unified CSS emerald button.');
assert.match(html, /class="[^"]*ui-btn ui-btn--gold result-return-btn"/, 'Result return button must use unified CSS gold button.');
assert.match(main, /class="student-learning-continue ui-btn ui-btn--gold/, 'Learning-path primary CTA must use unified CSS gold button.');
assert.match(questRuntime, /class="ui-btn ui-btn--gold[^"]*quest-action-btn"/, 'Quest exam action must use unified CSS gold button.');
assert.match(questRuntime, /btn-claim-star ui-btn ui-btn--emerald/, 'Quest reward must use unified CSS emerald button.');

// 5. Shared Admin Studio Sidebar Rail is mounted across all 3 Admin surfaces
assert.match(html, /id="admin-studio-rail-home"[^>]*data-admin-studio-rail/, 'Admin Home must mount shared Admin Studio rail.');
assert.match(html, /id="admin-studio-rail-compose"[^>]*data-admin-studio-rail/, 'Admin Composer must mount shared Admin Studio rail.');
assert.match(html, /id="admin-studio-rail-modal"[^>]*data-admin-studio-rail/, 'Admin Operations workspace must mount shared Admin Studio rail.');
assert.match(ui, /syncAdminStudioRail\(/, 'app.ui must synchronize active state across Admin Studio rails.');
assert.match(ui, /openAdminStudioTarget\(/, 'app.ui must route between Admin Studio destinations.');
assert.match(ui, /compactAction\(label, onClick/, 'Admin utilities must preserve compact CSS buttons.');

console.log('Unified CSS button, Temple station, and Admin Studio rail contracts verified.');
