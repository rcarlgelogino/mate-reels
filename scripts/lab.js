// Design lab for the Ricks look: one fixed test reel (no voice) with every pose, grip, pour, drink, face pop and effect, so each design change
// can be checked before/after on identical pictures. usage: node scripts/lab.js [outDir] [--video]
//   -> <outDir>/sheet.png (one frame per shot) and, with --video, final.mp4 plus motion.png (8 frames per second of the motion shots).
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'); const a = process.argv.slice(2); const out = path.resolve(a.find(x => !x.startsWith('--')) || path.join(ROOT, 'work', 'lab'));
const L = { nico: { size: 'teen', skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'curly', shirt: '#2f9e44', zip: true, pants: '#2b2f3a', termo: '#8fd3ff' },
  pochi: { size: 'oldwoman', skin: '#f6d7bb', hair: '#cfcfcf', hairStyle: 'bun', glasses: true, dress: '#4b5b8a', shirt: '#8e44ad', termo: '#c0392b' },
  jur: { size: 'old', skin: '#e9b98f', hair: '#dddddd', hat: 'boina', hatColor: '#2a2a3a', mustache: true, shirt: '#f2ece0', pants: '#4a3a2a' },
  kid: { size: 'kid', skin: '#f6d7bb', hair: '#e0b040', shirt: '#ffd23a', pants: '#3b5b9a' } };
const P = (id, x, k = {}, ex = []) => ({ id, look: L[id], keys: [{ u: 0, px: x, pz: 0.9, face: 'smile', ...k }, ...ex] });
const wide = { u: 0, a: 0, r: 5.4, h: 0.85, ax: 0, ay: 0.8, az: 0.9, dof: 0 };
const shot = (text, dur, p) => ({ text, dur, shots: [{ tpl: 'stage3d', f: 1, p: { world: 'patio', light: 'sun', seats: [], props: [], fx: [], sounds: [], cam3: [wide], ...p } }], callouts: [] });
const trio = (t, a0, b0, c0) => shot(t, 1, { people: [P('nico', -0.75, a0), P('pochi', 0, b0), P('jur', 0.75, c0)] });
const segments = [
  trio('sostener', { hold: 'mate' }, { hold: 'both' }, { hold: 'termo' }),
  trio('tomar y cebar', { hold: 'mate', act: 'drink', face: 'sip' }, { hold: 'both', pour: 1 }, { hold: 'mate', pose: 'point', face: 'laugh' }),
  trio('gestos', { pose: 'shrug', face: 'confused' }, { pose: 'arms_up', face: 'scream' }, { pose: 'wave', face: 'happy' }),
  trio('gestos 2', { pose: 'hip', face: 'annoyed' }, { pose: 'facepalm', face: 'worried' }, { pose: 'think', face: 'confused' }),
  trio('hablar', { talk: true, face: 'happy' }, { pose: 'give', face: 'smile' }, { hold: 'mate', talk: true, face: 'proud' }),
  shot('cerca', 1, { people: [P('pochi', 0, { hold: 'both' })], cam3: [{ u: 0, on: 'pochi.head', a: 10, r: 1.9, h: 0.25, dof: 0 }] }),
  shot('cebar cerca', 1, { people: [P('nico', 0, { hold: 'both', pour: 0.7 })], fx: [{ kind: 'stream', u0: 0.1, u1: 1, at: 'nico.spout', to: 'nico.mate', color: '#cfeeff', w: 7 }, { kind: 'bubbles', u0: 0.2, u1: 1, at: 'nico.mate' }], cam3: [{ u: 0, on: 'nico.mate', a: 20, r: 1.6, h: 0.2, ax: 0.1, ay: 0.1, az: 0, dof: 0 }] }),
  shot('efectos', 1.2, { people: [P('jur', -0.6, { face: 'dizzy' }), P('kid', 0.6, { face: 'shock' })], fx: [{ kind: 'stars', u0: 0, u1: 1, at: 'jur.head' }, { kind: 'sweat', u0: 0, u1: 1, at: 'kid.head' }, { kind: 'puff', u0: 0.1, u1: 1, at: 'kid.L', size: 0.4 }, { kind: 'sparks', u0: 0, u1: 1, at: 'jur.R' }] }),
  shot('fuego', 1.2, { people: [P('nico', -0.7, { face: 'scared' })], fx: [{ kind: 'fire', u0: 0, u1: 1, at: [0.5, 0.05, 0.9] }, { kind: 'smoke', u0: 0, u1: 1, at: [0.5, 0.4, 0.9] }] }),
  // motion: pick up the gourd, drink, pick up the termo, pour, put down (smooth reaching, pop-in, termo tilts once the hand is there)
  shot('movimiento', 3, { people: [{ id: 'jur', look: L.jur, keys: [{ u: 0, px: 0, pz: 0.9, face: 'smile' }, { u: 0.15, hold: 'mate' }, { u: 0.35, act: 'drink', face: 'sip' }, { u: 0.6, act: null, hold: 'both', face: 'smile' }, { u: 0.8, pour: 1 }] }], cam3: [{ u: 0, on: 'jur.head', a: 0, r: 2.6, h: -0.3, ax: 0, ay: -0.45, az: 0, dof: 0 }] }),
  shot('caminar', 1.5, { people: [P('nico', -0.8, { pose: 'walk', hold: 'mate' }, [{ u: 1, px: 0.8 }])] }) ];
const spec = { id: 'lab', preset: 'ricks', silent: true, follow: false, style_used: 'stage3d', segments, thumb: { lines: ['LAB'] } };
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'spec.json'), JSON.stringify(spec, null, 1));
const video = a.includes('--video'); const r = spawnSync(process.execPath, [path.join(ROOT, 'pipeline', 'build.js'), path.join(out, 'spec.json'), ...(video ? [] : ['--sheet-only'])], { stdio: 'inherit' });
if (r.status) process.exit(r.status);
if (video) { const FF = require(path.join(ROOT, 'tools', 'node_modules', 'ffmpeg-static')); const tl = JSON.parse(fs.readFileSync(path.join(out, 'timeline.json'), 'utf8')); const m = tl.shots.find(s => s.seg === segments.length - 2);
  spawnSync(FF, ['-y', '-v', 'error', '-ss', String(m.start), '-t', String(m.dur), '-i', path.join(out, 'final.mp4'), '-vf', 'fps=8,crop=1080:1100:0:500,scale=200:-1,tile=8x3', '-frames:v', '1', path.join(out, 'motion.png')], { stdio: 'inherit' }); }
console.log('lab ->', out);
