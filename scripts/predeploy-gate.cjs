#!/usr/bin/env node
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

function runStep(title, args) {
  console.log(`\n▶ [PRE-DEPLOY GATE] ${title}`);
  const result = spawnSync(process.execPath, args, {
    cwd: root,
    stdio: 'inherit'
  });
  if (result.status !== 0) {
    console.error(`✖ [PRE-DEPLOY GATE FAILED] ${title} (exit ${result.status ?? 1})`);
    process.exit(result.status ?? 1);
  }
}

// 1. Kiểm tra cú pháp toàn bộ JS runtime trước khi triển khai
const jsFiles = [
  path.join(root, 'src', 'main.js'),
  ...fs.readdirSync(path.join(root, 'src', 'modules'))
    .filter(name => name.endsWith('.js'))
    .sort()
    .map(name => path.join(root, 'src', 'modules', name))
];
console.log(`▶ [PRE-DEPLOY GATE] Kiểm tra cú pháp ${jsFiles.length} tệp JS runtime...`);
for (const file of jsFiles) {
  const check = spawnSync(process.execPath, ['--check', file], { cwd: root, stdio: 'inherit' });
  if (check.status !== 0) {
    console.error(`✖ Lỗi cú pháp tại ${path.relative(root, file)}`);
    process.exit(check.status ?? 1);
  }
}

// 2. Chạy toàn bộ kiểm thử hợp đồng & kiểm tra chéo tương thích Supabase
runStep('Kiểm thử hợp đồng & đối chiếu schema/RPC Supabase', [path.join('scripts', 'run-contract-tests.cjs')]);

// 3. Chạy toàn bộ kiểm thử kho bảo quản đa khối lớp
runStep('Kiểm thử bảo toàn kho dữ liệu (archive/curricula)', [path.join('scripts', 'curriculum-vault.cjs'), 'test']);

console.log('\n✓ [PRE-DEPLOY GATE PASSED] Toàn bộ kiểm tra tự động trước triển khai đều đạt 100%!');
