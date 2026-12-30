const fs = require('node:fs');
const path = require('node:path');

const APP_RUNTIME_FILES = [
  'src/main.js',
  'src/modules/error-logger.js',
  'src/modules/sync-gateway.js',
  'src/modules/exam-runner.js',
  'src/modules/treasure-view.js',
  'src/modules/quest-runtime.js',
  'src/modules/shop-vault.js'
];

function readAppSource(rootDir = path.resolve(__dirname, '..')) {
  return APP_RUNTIME_FILES
    .map(rel => path.join(rootDir, rel))
    .filter(full => fs.existsSync(full))
    .map(full => fs.readFileSync(full, 'utf8'))
    .join('\n');
}

readAppSource.APP_RUNTIME_FILES = APP_RUNTIME_FILES;
module.exports = readAppSource;
