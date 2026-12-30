const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const keepGoing = process.argv.includes('--keep-going');
const files = fs.readdirSync(root).filter(file => /^test_.*\.cjs$/.test(file)).sort();
const failures = [];

for (const file of files) {
  const result = spawnSync(process.execPath, [path.join(root, file)], { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) {
    if (!keepGoing) process.exit(result.status || 1);
    failures.push({ file, status: result.status || 1 });
  }
}

if (failures.length > 0) {
  console.error(`\n[CONTRACT SUITE FAILED] ${failures.length}/${files.length} test(s) failed:`);
  for (const item of failures) console.error(` - ${item.file} (exit ${item.status})`);
  process.exit(1);
}
