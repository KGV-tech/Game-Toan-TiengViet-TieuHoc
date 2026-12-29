const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('index.html', 'utf8');
const phase1Css = fs.readFileSync('src/phase1-cyan-neon-map.css', 'utf8');
const main = fs.readFileSync('src/main.js', 'utf8');
const router = fs.readFileSync('src/modules/router.js', 'utf8');

// 1. Original Vietnamese wording & student rank titles preserved 100% (no "Thợ máy" or cheesy gear slogans)
assert.match(html, /<title>Vui Học Toán · Lớp 4<\/title>/);
assert.match(html, /<h2 class="login-heading">Đăng nhập để bắt đầu<\/h2>/);
assert.match(html, /<h2 class="register-heading">Đăng ký tài khoản<\/h2>/);
assert.match(html, /<legend>Chọn Avatar<\/legend>/);
assert.match(html, /<h2 id="change-password-title">Đổi mật khẩu<\/h2>/);
assert.doesNotMatch(html + main, /Thợ Máy Nhí|Thợ Máy Bánh Răng|Bí Mật Bánh Răng|khóa bánh răng/i);

// 2. Register centered +20%, Deep-Cyan & Neon-Cyan outer scope only (inner gameplay untouched)
assert.match(html, /href="\.\/src\/phase1-cyan-neon-map\.css"/);
assert.match(html, /id="register-screen"[\s\S]{0,180}src="\.\/public\/auth_temple_bg\.webp"/);
assert.match(phase1Css, /#register-screen \.register-panel[\s\S]*?max-width:\s*924px/);
assert.doesNotMatch(phase1Css, /#game-play-view\s+\.question-box|#exam-play-screen|#admin-compose-screen/);

// 3. Map: 4 separated Neon-contour 3D models (Luyện tập center, Giải đề, Nhiệm vụ, Kho báu), no map Mèo Máy, 50% Guide book bottom-left, 2x Vui Học Toán · Lớp 4 banner
assert.match(html, /class="station station-math[^"]*"[^>]*style="top:\s*44%;\s*left:\s*50\.2%;"/);
assert.match(html, /<span>Luyện tập<\/span>/);
assert.match(html, /id="exam-station-label"[^>]*>Giải đề<\/span>/);
assert.match(main, /stationLabel\.textContent = admin \? 'Soạn Đề' : 'Giải đề'/);
assert.match(html, /id="map-cat-wrapper"[^>]*hidden/);
assert.match(router, /catWrapper\.hidden \|\| getComputedStyle\(catWrapper\)\.display === 'none'/);
assert.match(phase1Css, /\.station:not\(\.station-guide\):is\(:hover, :focus-visible, :active, \.is-region-hovered\) \.station-img/);
assert.match(html, /class="map-title__text">Vui Học Toán<\/span><strong class="map-title__grade">Lớp 4<\/strong>/);

// 4. Shop / Pets / Lucky Wheel safely vaulted without deleting data
assert.ok(fs.existsSync('archive/shop-pets-lucky-vault/README.md'));
assert.match(main, /vaulted:\s*true/);
assert.match(phase1Css, /#shop-station,[\s\S]*?#shop-modal,[\s\S]*?#skill-bar-container[\s\S]*?display:\s*none !important/);

// 5. All new assets exist on disk
for (const p of [
  'public/login_reference_bg.webp',
  'public/auth_temple_bg.webp',
  'public/map_scifi_adventure_v2.webp',
  'public/login_logo.webp',
  'public/gear_mini_accent.png',
  'public/stations-v3/toan-hoc.png',
  'public/stations-v3/luyen-de.png',
  'public/stations-v3/soan-de.png',
  'public/stations-v3/nhiem-vu.png',
  'public/stations-v3/cai-dat.png',
  'public/stations-v3/kho-bau.png',
  'public/stations-v3/huong-dan.png',
]) {
  assert.ok(fs.existsSync(p), `Missing Phase 1 asset: ${p}`);
}

console.log('Phase 1 Deep-Cyan Neon-Model Map & Vault preservation contract verified.');
