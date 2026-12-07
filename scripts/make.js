// Shooting script (docs/DIRECTING.md) -> spec.json for the engine (template stage3d, preset styles/ricks.json).
// usage: node scripts/make.js <script.json> [outDir] [--build]
const fs = require('fs'), path = require('path'); const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'); const ST = require(path.join(ROOT, 'styles', 'shooting.js'));
function toSpec(j) { if (!ST.isShootingScript(j)) return j; // a finished spec passes through
  const spec = ST.toSpec(j); spec.style_used = 'stage3d'; spec.title = j.title; spec.thumb = j.thumb || { lines: [j.title || ''] }; return spec; }
module.exports = { toSpec };
if (require.main === module) {
  const a = process.argv.slice(2).filter((x, i, all) => x !== '--style' && all[i - 1] !== '--style'); const build = a.includes('--build'); // --style <name> is still accepted and ignored: there is one style
  const src = a[0]; const j = JSON.parse(fs.readFileSync(src, 'utf8')); const out = a[1] && !a[1].startsWith('--') ? a[1] : path.join(ROOT, 'work', path.basename(src, '.json'));
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'spec.json'), JSON.stringify(toSpec(j), null, 1)); console.log('spec ->', path.join(out, 'spec.json'));
  if (build) { const r = spawnSync(process.execPath, [path.join(ROOT, 'pipeline', 'build.js'), path.join(out, 'spec.json')], { stdio: 'inherit' }); process.exit(r.status || 0); }
}
