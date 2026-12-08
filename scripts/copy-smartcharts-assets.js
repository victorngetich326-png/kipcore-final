
const fs = require('node:fs');
const path = require('node:path');

const SOURCE = path.resolve(
  process.cwd(),
  'node_modules/@deriv-com/smartcharts-champion/dist'
);
const DEST = path.join(process.cwd(), 'public');

if (!fs.existsSync(SOURCE)) {
  console.warn(`[copy-smartcharts-assets] Source not found: ${SOURCE}`);
  process.exit(0);
}

const SW_EXCLUSIONS = new Set([
  'flutter_bootstrap.js',
  'flutter_service_worker.js',
]);

fs.mkdirSync(DEST, { recursive: true });

fs.cpSync(SOURCE, DEST, {
  recursive: true,
  force: true,
  filter: (src) => !SW_EXCLUSIONS.has(path.basename(src)),
});

for (const file of SW_EXCLUSIONS) {
  const target = path.join(DEST, 'chart', file);
  if (fs.existsSync(target)) fs.rmSync(target);
}

console.log('[copy-smartcharts-assets] SmartCharts assets copied.');
