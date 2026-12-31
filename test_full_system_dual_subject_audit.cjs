const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

// 1. index.html: favicon present + all 50 avatar radios have explicit aria-label
const indexHtml = read('index.html');
assert.match(indexHtml, /<link\s+rel="icon"[^>]+star-gold-3d\.svg"/, 'index.html phải khai báo favicon để tránh lỗi 404 /favicon.ico.');
const avatarRadios = [...indexHtml.matchAll(/<input\b[^>]*name="reg-avatar"[^>]*>/g)].map(m => m[0]);
assert.equal(avatarRadios.length, 50, 'Màn hình đăng ký phải có đủ 50 lựa chọn avatar.');
assert.ok(avatarRadios.every(tag => /\baria-label="[^"]+"/.test(tag)), 'Mọi radio avatar phải có aria-label trực tiếp cho Safari/WebKit VoiceOver.');

// 2. startup-assets.js: deferred print stylesheets must promote media="all" even when memory-cached
const startupAssets = read('src/modules/startup-assets.js');
assert.match(startupAssets, /function promoteDeferredStylesheet\(link\)/, 'startup-assets.js phải chủ động chuyển media="all" cho stylesheet đã nạp từ bộ nhớ đệm WebKit.');
assert.match(startupAssets, /if\s*\(link\.sheet\)\s*\{\s*promoteDeferredStylesheet\(link\);/, 'startup-assets.js phải xử lý ngay khi link.sheet đã có sẵn.');

// 3. router.js: route transitions must dismiss lingering #result-modal overlays
const routerJs = read('src/modules/router.js');
assert.match(routerJs, /getElementById\('result-modal'\)/, 'router.js phải tự đóng #result-modal còn treo khi chuyển màn hình.');

// 4. exam-runner.js: supports all 3 Vietnamese formats (mcq, drag_drop, true_false) + case-sensitive capitalization options
const examRunner = read('src/modules/exam-runner.js');
assert.match(examRunner, /question\.vnFormat === 'mcq'/, 'exam-runner.js phải hỗ trợ dạng Trắc nghiệm Tiếng Việt mới.');
assert.match(examRunner, /question\.vnFormat === 'drag_drop'/, 'exam-runner.js phải hỗ trợ dạng Kéo thả 4 ô trống Tiếng Việt mới.');
assert.match(examRunner, /question\.vnFormat === 'true_false'/, 'exam-runner.js phải hỗ trợ dạng Đúng\/Sai 4 câu Tiếng Việt mới.');
assert.match(examRunner, /data-exam-vn-slot=/, 'exam-runner.js phải render 4 ô chọn cho câu Kéo thả Tiếng Việt trong bài kiểm tra.');

// 5. practice.js: live progress ring updates, touch pointer drag-drop, V/X stick selected retention, multi-paragraph A4 print
const vnPractice = read('src/question-templates/grade-4/vietnamese/practice.js');
assert.ok((vnPractice.match(/updateProgressPanel\?\.\(\)/g) || []).length >= 5, 'practice.js phải cập nhật vòng tiến độ cho cả 3 dạng câu hỏi Tiếng Việt.');
assert.match(vnPractice, /bindTouchPointerDrag/, 'practice.js phải tích hợp kéo thả cảm ứng trực tiếp hoạt động cả khi offline trên iPad.');
assert.match(vnPractice, /exam-print__vn-excerpt/, 'practice.js phải in đầy đủ các đoạn của đoạn trích Tiếng Việt trên giấy A4.');

// 6. team-competition.js & authoring-plan.js & student-learning.css Light Mode + V/X sticks
const teamComp = read('src/modules/team-competition.js');
assert.match(teamComp, /vnStatements:\s*hydrateParts/, 'team-competition.js phải khôi phục đáp án vnStatements cho Tiếng Việt.');
assert.match(teamComp, /blanks:\s*Array\.isArray\(answerKey\?\.blanks\)/, 'team-competition.js phải khôi phục đáp án 4 ô trống blanks cho Tiếng Việt.');

const authoringPlan = read('src/modules/authoring-plan.js');
assert.match(authoringPlan, /q\.quickPractice&&q\.vnFormat/, 'AuthoringPlan.flatten phải hỗ trợ tách câu hỏi Tiếng Việt 3 dạng.');

const studentCss = read('src/student-learning.css');
assert.match(studentCss, /#game-play-view \.vn-tf-btn\.selected\.correct::after/, 'CSS Tiếng Việt phải áp dụng quy tắc stick V/X đồng bộ trên nút Đúng/Sai.');
assert.match(studentCss, /html\[data-theme="light"\] #game-play-view \.vietnamese-feedback/, 'CSS Tiếng Việt phải có độ tương phản rõ nét trong Giao diện Sáng.');

console.log('Full-system dual-subject audit contract (Exam Runner, Soạn đề, In A4, Thi đua nhóm, Light Mode & WebKit) verified.');
