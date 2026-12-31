const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('index.html', 'utf8');
const phase1Css = fs.readFileSync('src/phase1-cyan-neon-map.css', 'utf8');
const main = require('./scripts/read-app-source.cjs')(__dirname);
const router = fs.readFileSync('src/modules/router.js', 'utf8');

// 1. Original Vietnamese wording & student rank titles preserved 100% (no "Thợ máy" or cheesy gear slogans)
assert.match(html, /<title>Cùng Em Vui Học · Lớp 4<\/title>/);
assert.match(html, /<h2 class="login-heading">Đăng nhập để bắt đầu<\/h2>/);
assert.match(html, /<h2 class="register-heading">Đăng ký tài khoản<\/h2>/);
assert.match(html, /<legend>Chọn Avatar<\/legend>/);
assert.match(html, /<h2 id="change-password-title">Đổi mật khẩu<\/h2>/);
assert.doesNotMatch(html + main, /Thợ Máy Nhí|Thợ Máy Bánh Răng|Bí Mật Bánh Răng|khóa bánh răng/i);

// 2. Login, Change Password & Register regression guards (left safe zone, sentence-case links, unified #052340 autofill, unclipped submit)
assert.doesNotMatch(html, /class="glass-container login-panel"[^>]*margin-top:\s*20vh/);
assert.match(phase1Css, /#login-screen\.screen\.active\s*\{[\s\S]*?flex-direction:\s*row\s*!important[\s\S]*?justify-content:\s*flex-start\s*!important/);
assert.match(phase1Css, /#login-screen \.login-account-links \.login-password-link,[\s\S]*?text-transform:\s*none\s*!important/);
assert.match(phase1Css, /#change-password-modal \.auth-password-card \.input-glass:-webkit-autofill[\s\S]*?#052340 inset !important/);
assert.match(phase1Css, /#change-password-modal \.auth-password-card\s*\{[\s\S]*?max-height:\s*min\(94vh,\s*650px\)\s*!important[\s\S]*?overflow-y:\s*auto\s*!important/);
assert.match(phase1Css, /#change-password-modal \.auth-password-card \.input-glass\s*\{[\s\S]*?margin:\s*0\s*!important[\s\S]*?background-color:\s*#052340\s*!important/);

// 3. Register centered +20%, Deep-Cyan & Neon-Cyan outer scope only (inner gameplay untouched)
assert.match(html, /href="\.\/src\/phase1-cyan-neon-map\.css"/);
assert.match(html, /id="register-screen"[\s\S]{0,180}src="\.\/public\/auth_temple_bg\.webp"/);
assert.match(phase1Css, /#register-screen \.register-panel[\s\S]*?max-width:\s*924px/);
assert.doesNotMatch(phase1Css, /#game-play-view\s+\.question-box|#exam-play-screen|#admin-compose-screen/);

// 4. Map: Aspect-ratio-locked 4 pedestal 3D models (0.0px drift across 2.1:1, 16:9, 4:3), no map Mèo Máy, 50% Guide book, 2x banner
assert.match(html, /class="station station-math[^"]*"[^>]*style="top:\s*33\.63%;\s*left:\s*35\.83%;"/);
assert.match(html, /class="station station-vietnamese[^"]*"[^>]*style="top:\s*41\.29%;\s*left:\s*77\.96%;"/);
assert.match(phase1Css, /--map-scale:\s*max\(calc\(100vw\s*\/\s*1672\),\s*calc\(100vh\s*\/\s*941\)\)/);
assert.match(phase1Css, /#map-screen \.map-v2 \.map-bg\s*\{[\s\S]*?object-position:\s*50%\s*25%\s*!important/);
assert.match(phase1Css, /#map-screen \.map-v2 \.station-math\s*\{[\s\S]*?--px:\s*599;[\s\S]*?--py:\s*316\.5;/);
assert.match(phase1Css, /#map-screen \.map-v2 \.station-vietnamese\s*\{[\s\S]*?--px:\s*1303\.5;[\s\S]*?--py:\s*388\.5;/);
assert.match(phase1Css, /#map-screen \.admin-map-actions\s*\{[\s\S]*?justify-items:\s*end\s*!important/);
assert.match(html, /<span>Luyện Toán<\/span>/);
assert.match(html, /<span>Luyện Tiếng Việt<\/span>/);
assert.match(html, /id="exam-station-label"[^>]*>Giải đề<\/span>/);
assert.match(main, /stationLabel\.textContent = admin \? 'Soạn Đề' : 'Giải đề'/);
assert.match(html, /id="map-cat-wrapper"[^>]*hidden/);
assert.match(router, /catWrapper\.hidden \|\| getComputedStyle\(catWrapper\)\.display === 'none'/);
assert.match(phase1Css, /\.station:not\(\.station-guide\):is\(:hover, :focus-visible, :active, \.is-region-hovered\) \.station-img/);
assert.match(html, /class="map-title__text">Cùng Em Vui Học<\/span><strong class="map-title__grade">Lớp 4<\/strong>/);

// 5. Shop / Pets / Lucky Wheel safely vaulted without deleting data
assert.ok(fs.existsSync('archive/shop-pets-lucky-vault/README.md'));
assert.match(main, /vaulted:\s*true/);
assert.match(phase1Css, /#shop-station,[\s\S]*?#shop-modal,[\s\S]*?#skill-bar-container[\s\S]*?display:\s*none !important/);

// 6. All new assets exist on disk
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
  'public/login_portal_open.mp4',
]) {
  assert.ok(fs.existsSync(p), `Missing Phase 1 asset: ${p}`);
}


// Admin UI cleanup & competition gradient contracts:
assert.doesNotMatch(html, /Giao diện lược bỏ hoàn toàn video và ảnh bản đồ để phản hồi tức thì/);
assert.doesNotMatch(html, /admin-home-card__cta|admin-home-card__footer/);
assert.match(html, /<span class="admin-home-card__title-line">Soạn câu hỏi<\/span><span class="admin-home-card__title-line">Cấu hình câu hỏi<\/span>/);
assert.match(html, /<span class="admin-home-card__title-line">Soạn Đề<\/span><span class="admin-home-card__title-line">Phiếu Học Tập<\/span>/);
assert.match(phase1Css, /#treasure-modal\[data-ui-context="admin"\]\[data-management-workspace="treasure"\] #admin-tabs/);
assert.match(phase1Css, /#treasure-modal \.quest-management-launch--team/);
assert.match(phase1Css, /#treasure-modal \.quest-management-launch--weekly/);
assert.match(phase1Css, /#treasure-modal \.classroom-team-card\[data-tone="5"\]/);

console.log('Phase 1 Deep-Cyan Neon-Model Map & Hotfix v8 layout/pedestal/auth contract verified.');

// 7. Post-login full-screen 16:9 gear-portal video transition into World Map
assert.match(html, /id="login-portal-cutscene"[^>]*hidden/);
assert.match(html, /id="login-portal-video"[^>]*src="\.\/public\/login_portal_open\.mp4"[^>]*preload="none"/);
assert.doesNotMatch(html, /id="login-portal-skip"/);
assert.match(phase1Css, /#login-screen\.is-portal-unlocking \.login-artwork-anchor/);
assert.match(phase1Css, /\.login-portal-cutscene\.is-entering-map/);
assert.match(main, /async openMapWithPortalCutscene\(\)/);
assert.match(main, /await this\.openMapWithPortalCutscene\(\)/);
assert.ok(fs.statSync('public/login_portal_open.mp4').size > 1_000_000, 'Portal video must be a valid non-empty MP4.');

// 8. Admin Home Dashboard ("Trang chủ"): replaces island map, skips post-login video & map image loading, and separates the 9 management categories
const routerJs = fs.readFileSync('src/modules/router.js', 'utf8');
const questMgmtJs = fs.readFileSync('src/modules/quest-management.js', 'utf8');
assert.match(html, /id="admin-home-dashboard"/);
for (const cardTitle of [
  '<h2>Hướng dẫn</h2>',
  '<h2>Cài đặt hệ thống</h2>',
  '<h2>Quản lý Học sinh</h2>',
  '<h2>Quản Lý Lộ trình học</h2>',
  '<h2><span class="admin-home-card__title-line">Soạn câu hỏi</span><span class="admin-home-card__title-line">Cấu hình câu hỏi</span></h2>',
  '<h2><span class="admin-home-card__title-line">Soạn Đề</span><span class="admin-home-card__title-line">Phiếu Học Tập</span></h2>',
  '<h2>Quản lý Thi đua</h2>',
  '<h2>Quản lý Nhiệm Vụ</h2>',
  '<h2>Quản lý Kho báu</h2>',
]) {
  assert.ok(html.includes(cardTitle), `Missing Admin Trang chủ card: ${cardTitle}`);
}
assert.match(main, /if \(app\.admin\?\.isAdminUser\?\.\(\)\) \{[\s\S]*?portalVideo\.preload = 'none';[\s\S]*?app\.router\.open\('map-screen'\);/);
assert.match(routerJs, /routeId === 'map-screen' && app\.data\?\.currentUser\?\.role\?\.toLowerCase\(\) === 'admin'/);
assert.match(main, /openComposerCategory\(category = 'assessments'/);
assert.match(main, /openTreasureManagement\(\)/);
assert.match(questMgmtJs, /this\.questScope === 'competitions'/);
assert.match(questMgmtJs, /this\.questScope === 'personal-quests'/);

assert.doesNotMatch(html, /admin-home-card__index|01 · SỔ TAY GIÁO VIÊN/);
assert.match(phase1Css, /\.admin-home-card h2\s*\{[\s\S]*?font-size:\s*clamp\(1\.48rem,\s*2\.02vw,\s*2\.22rem\)/);

// Non-repeating unique gradient palette per student/team card (zero index % 6 wrap-around):
const weeklyPointsJs = fs.readFileSync('src/modules/weekly-points.js', 'utf8');
const weeklyWorkspaceJs = fs.readFileSync('src/modules/weekly-workspace.js', 'utf8');
assert.doesNotMatch(weeklyPointsJs, /index % 6/);
assert.doesNotMatch(weeklyWorkspaceJs, /index % 6/);
assert.match(weeklyPointsJs, /this\.classroomCardToneAttrs\(index\)/);
assert.match(questMgmtJs, /classroomUniquePalettes:\s*\[/);

// 9. Unified 3D Aztec Login Frame + Practice Sand Signboards, Mèo Máy Between 2 Stairs & Top-Right Profile Contracts
const studentLearningCss = fs.readFileSync('src/student-learning.css', 'utf8');
for (const p of [
  'public/login_frame.webp',
  'public/student-practice-space.png',
  'public/practice_sign_achievements.webp',
  'public/practice_sign_route.webp',
]) {
  assert.ok(fs.existsSync(p), `Missing 3D UI asset: ${p}`);
}
assert.match(phase1Css, /#login-screen \.login-panel-frame\s*\{[\s\S]*?transform:\s*none\s*!important;[\s\S]*?opacity:\s*1\s*!important;/);
assert.match(studentLearningCss, /#game-config-view \.student-learning-shell--mockup\[data-view="daily"\] \.student-learning-hud__profile\s*\{[\s\S]*?right:\s*clamp\(20px,\s*2\.6vw,\s*44px\)\s*!important;[\s\S]*?left:\s*auto\s*!important;/);
assert.match(studentLearningCss, /#game-config-view \.student-learning-shell--mockup\[data-view="daily"\] \.student-learning-practice-robot\s*\{[\s\S]*?left:\s*50%\s*!important;[\s\S]*?bottom:\s*27\.6%\s*!important;[\s\S]*?width:\s*clamp\(156px,\s*13\.8vw,\s*204px\)\s*!important;/);
assert.match(main, /data-achievements-toggle/);
assert.match(main, /id="student-learning-achievements-modal"/);
assert.match(main, /data-achievements-close/);
assert.match(main, /practice_sign_achievements\.webp/);
assert.match(main, /practice_sign_route\.webp/);

assert.match(main, /\$\{expanded \? '' : '<button type="button" class="student-learning-back-map"/);

// 10. iPad Safari full-bleed zero-clipping & Mobile Phone Landscape scrollable 4-part gameplay contracts
assert.match(studentLearningCss, /#game-config-view:has\(\.student-learning-shell--mockup\[data-view="daily"\]\) > \.station-shell\s*\{[\s\S]*?width:\s*100vw\s*!important;[\s\S]*?height:\s*100dvh\s*!important;[\s\S]*?isolation:\s*auto\s*!important;/);
assert.match(studentLearningCss, /@media \(max-height: 560px\)[\s\S]*?#game-play-view \.play-center[\s\S]*?overflow-y:\s*auto\s*!important;/);
assert.match(studentLearningCss, /@media \(max-height: 560px\)[\s\S]*?#game-play-view \.multi-choice-subquestion[\s\S]*?min-height:\s*max-content\s*!important;[\s\S]*?overflow:\s*visible\s*!important;/);

// 11. 3D Golden Aztec Clockwork Gear Score Meter (#game-progress-ring)
assert.ok(fs.existsSync('public/ui/golden_score_gear.webp'), 'Missing 3D Golden Score Gear asset');
assert.match(studentLearningCss, /golden_score_gear\.webp/);
assert.match(main, /--gear-angle/);

// 12. Full Gameplay Sanctuary Suite (Proposals 1-4 + Synchronized 3D Temple Kiểm tra / Tiếp tục)
assert.ok(fs.existsSync('public/pyramid_bg.webp'), 'Missing temple sanctuary gameplay background');
assert.ok(fs.existsSync('public/ui/cat_rune_halo.webp'), 'Missing Aztec rune halo behind Mèo Máy');
assert.match(studentLearningCss, /cat_rune_halo\.webp/);
assert.match(main, /launchGoldenGearSparks/);
assert.match(main, /: 'Kết quả'\) : 'Tiếp tục'/);
assert.match(html, /id="result-title"[^>]*>Bảng Chiến Tích<\/h2>/);
assert.match(html, /id="result-cat-img"/);
