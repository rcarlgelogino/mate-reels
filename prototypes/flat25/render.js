// node prototypes/flat25/render.js [out.mp4]            full render with sound
// node prototypes/flat25/render.js sheet.jpg --sheet    contact sheet only
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const FPS = 30, ROOT = path.join(__dirname, '../..'), SFX = path.join(ROOT, 'assets/sfx');
const sheet = process.argv.includes('--sheet'), outFile = path.resolve(process.argv[2] || path.join(ROOT, 'out/flat25_anselmo.mp4'));
const CUES = [['boom_2', .0, .5], ['pop_1', .95, .35], ['whoosh_2', 2.7, .5], ['ding_2', 3.35, .3], ['boom_3', 4.12, .4], ['tik_tik_1', 5.5, .35, .9], ['record_scratch_1', 6.4, .5, .5], ['swish_1', 6.62, .5], ['whoosh_5', 7.9, .5], ['pop_2', 8.1, .5], ['bubble_1', 8.45, .4], ['swish_1', 10.25, .45], ['pop_1', 10.85, .5], ['ding_2', 11.3, .45]];

// small music bed: low pulse while she guards the bombilla, plucked major chords once she smiles
function music(file, dur) {
  const R = 44100, b = new Float32Array(Math.ceil(dur * R));
  const pluck = (t0, f, a, len) => { for (let i = 0, n = len * R; i < n; i++) { const j = Math.floor(t0 * R) + i; if (j >= b.length) break; const t = i / R; b[j] += a * Math.min(1, t * 200) * Math.exp(-t * 5 / len) * (Math.sin(6.2832 * f * t) + .35 * Math.sin(12.566 * f * t) + .12 * Math.sin(18.85 * f * t)); } };
  for (let t = .1, i = 0; t < 6.3; t += .5, i++) { pluck(t, [73.4, 73.4, 77.8, 73.4][i % 4], .28, .7); if (i % 4 === 3) pluck(t + .25, 220, .06, .5); }
  const ch = [[146.8, 370, 440, 587.3], [98, 392, 493.9, 587.3], [110, 440, 554.4, 659.3], [146.8, 370, 440, 587.3]];
  for (let t = 8.05, i = 0; t < dur - .7; t += .25, i++) { const c = ch[(i >> 3) % 4]; pluck(t, i % 4 === 0 ? c[0] : c[1 + i % 3], i % 4 === 0 ? .24 : .11, .55); }
  const w = Buffer.alloc(44 + b.length * 2); w.write('RIFF'); w.writeUInt32LE(36 + b.length * 2, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(R, 24); w.writeUInt32LE(R * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(b.length * 2, 40);
  b.forEach((v, i) => w.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), 44 + i * 2)); fs.writeFileSync(file, w);
}
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flat25-')); fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const br = await chromium.launch(), open = async () => { const p = await br.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto('file://' + path.join(__dirname, 'index.html') + '#render'); await p.evaluate(() => scene.ready); return p; };
  const pages = await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, open)), dur = await pages[0].evaluate(() => scene.DUR);
  const times = sheet ? [.0, 1.5, 2.5, 3.6, 4.6, 5.9, 6.3, 6.55, 7.1, 8.15, 8.4, 9.3, 10.5, 11.5, 13.3].map(t => t) : Array.from({ length: Math.round(dur * FPS) }, (_, i) => i / FPS);
  let next = 0;
  await Promise.all(pages.map(async p => { while (next < times.length) { const i = next++; const d = await p.evaluate(t => { scene.draw(t); return document.getElementById('c').toDataURL('image/jpeg', .95); }, times[i]); fs.writeFileSync(path.join(tmp, String(i).padStart(4, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); } }));
  await br.close();
  const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' });
  if (sheet) ff(['-i', path.join(tmp, '%04d.jpg'), '-vf', 'scale=360:-1,tile=5x3', '-frames:v', '1', outFile]);
  else {
    music(path.join(tmp, 'm.wav'), dur);
    const inp = CUES.flatMap(c => ['-i', path.join(SFX, c[0] + '.wav')]);
    const fl = CUES.map(([, t, v, len], i) => `[${i + 2}:a]${len ? `atrim=0:${len},` : ''}aresample=44100,volume=${v},adelay=${Math.round(t * 1000)}:all=1[s${i}]`).join(';');
    ff(['-framerate', String(FPS), '-i', path.join(tmp, '%04d.jpg'), '-i', path.join(tmp, 'm.wav'), ...inp, '-filter_complex', `${fl};[1:a]${CUES.map((_, i) => `[s${i}]`).join('')}amix=inputs=${CUES.length + 1}:normalize=0,alimiter=limit=0.9,afade=t=out:st=${dur - .5}:d=0.5[a]`, '-map', '0:v', '-map', '[a]', '-t', String(dur), '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', outFile]);
  }
  fs.rmSync(tmp, { recursive: true }); console.log(outFile);
})();
