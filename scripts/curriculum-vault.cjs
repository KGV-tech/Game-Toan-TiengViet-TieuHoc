#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT, 'archive', 'curricula', 'manifest.json');
const INDEX_HTML_PATH = path.join(ROOT, 'index.html');

function loadManifest() {
  return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
}

function dirBytes(targetPath) {
  if (!fs.existsSync(targetPath)) return 0;
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) return stat.size;
  return fs.readdirSync(targetPath).reduce((sum, entry) => sum + dirBytes(path.join(targetPath, entry)), 0);
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function isPackRestored(pack) {
  return pack.restoreCopies.every(item => fs.existsSync(path.join(ROOT, item.to)));
}

function printStatus() {
  const manifest = loadManifest();
  console.log('=== TRẠNG THÁI PHẠM VI CHƯƠNG TRÌNH HỌC ===');
  console.log(`Đang kích hoạt chính: ${manifest.activeFocus.classlevel} · Môn ${manifest.activeFocus.subject} (${manifest.activeFocus.topicsCount} chủ đề, ${manifest.activeFocus.lessonsCount} bài học)`);
  console.log('\nCác gói đang lưu trong kho bảo quản (archive/curricula/):');
  let totalArchivedBytes = 0;
  for (const [id, pack] of Object.entries(manifest.packs)) {
    const packDir = path.join(ROOT, 'archive', 'curricula', id);
    const bytes = dirBytes(packDir);
    const restored = isPackRestored(pack);
    if (!restored) totalArchivedBytes += bytes;
    console.log(`  - [${restored ? 'ĐÃ KHÔI PHỤC' : 'ĐANG BẢO QUẢN'}] ${id.padEnd(20)} | ${formatKB(bytes).padStart(9)} | ${pack.title}`);
  }
  console.log(`\nTổng dung lượng mã nguồn & dữ liệu đã tách khỏi runtime: ${formatKB(totalArchivedBytes)}`);
}

function runVaultTests() {
  const manifest = loadManifest();
  const tests = Object.values(manifest.packs).flatMap(pack => pack.vaultTests || []);
  console.log(`Chạy ${tests.length} bộ kiểm thử bảo quản trong archive/curricula/...`);
  for (const relTest of tests) {
    const fullPath = path.join(ROOT, relTest);
    const res = spawnSync(process.execPath, [fullPath], { cwd: ROOT, stdio: 'inherit' });
    if (res.status !== 0) {
      process.exit(res.status ?? 1);
    }
  }
  console.log('Toàn bộ gói lưu trữ bảo quản đều nguyên vẹn và vượt qua kiểm thử 100%.');
}

function copyRecursive(src, dst) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dst, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}

function restorePack(targetId) {
  const manifest = loadManifest();
  const packIds = targetId === 'all' ? Object.keys(manifest.packs) : [targetId];
  for (const id of packIds) {
    if (!manifest.packs[id]) {
      console.error(`Không tìm thấy gói "${id}". Các gói hợp lệ: ${Object.keys(manifest.packs).join(', ')}, all`);
      process.exit(1);
    }
  }

  let html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
  for (const id of packIds) {
    const pack = manifest.packs[id];
    for (const item of pack.restoreCopies) {
      copyRecursive(path.join(ROOT, item.from), path.join(ROOT, item.to));
    }
    const templateTags = (pack.templateScripts || [])
      .filter(src => !html.includes(`data-src="${src}"`))
      .map(src => `  <script type="application/x-game-template" data-src="${src}"></script>`)
      .join('\n');
    if (templateTags) {
      html = html.replace('  <!-- [CURRICULUM-VAULT:TEMPLATES] -->', `${templateTags}\n  <!-- [CURRICULUM-VAULT:TEMPLATES] -->`);
    }
    const deferTags = (pack.deferScripts || [])
      .filter(src => !html.includes(`src="${src}"`))
      .map(src => `  <script defer src="${src}"></script>`)
      .join('\n');
    if (deferTags) {
      html = html.replace('  <!-- [CURRICULUM-VAULT:SCRIPTS] -->', `${deferTags}\n  <!-- [CURRICULUM-VAULT:SCRIPTS] -->`);
    }
    console.log(`Đã khôi phục gói "${id}" (${pack.title}) vào runtime.`);
  }
  fs.writeFileSync(INDEX_HTML_PATH, html, 'utf8');
}

const [command = 'status', arg = ''] = process.argv.slice(2);
if (command === 'status') printStatus();
else if (command === 'test') runVaultTests();
else if (command === 'restore') {
  if (!arg) {
    console.error('Cách dùng: node scripts/curriculum-vault.cjs restore <grade-4-vietnamese|grade-1|grade-2-3|grade-5|all>');
    process.exit(1);
  }
  restorePack(arg);
} else {
  console.error(`Lệnh không hợp lệ: ${command}. Dùng: status | test | restore <gói>`);
  process.exit(1);
}
