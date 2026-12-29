// node prototypes/flat25/render.js [out.mp4]            full render with sound
// node prototypes/flat25/render.js sheet.jpg --sheet    contact sheet only
// add --page=moves for the full-body walk / jump / run scene
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const FPS = 30, ROOT = path.join(__dirname, '../..'), SFX = path.join(ROOT, 'assets/sfx');
const page = (process.argv.find(a => a.startsWith('--page=')) || '--page=index').slice(7);
const sheet = process.argv.includes('--sheet'), outFile = path.resolve(process.argv[2] || path.join(ROOT, `out/flat25_${page}.mp4`));

// small music bed: low pulse while she guards the bombilla, plucked major chords once she smiles
function music(file, dur, tense, happy) {
  const R = 44100, b = new Float32Array(Math.ceil(dur * R));
  const pluck = (t0, f, a, len) => { for (let i = 0, n = len * R; i < n; i++) { const j = Math.floor(t0 * R) + i; if (j >= b.length) break; const t = i / R; b[j] += a * Math.min(1, t * 200) * Math.exp(-t * 5 / len) * (Math.sin(6.2832 * f * t) + .35 * Math.sin(12.566 * f * t) + .12 * Math.sin(18.85 * f * t)); } };
  for (let t = .1, i = 0; t < tense; t += .5, i++) { pluck(t, [73.4, 73.4, 77.8, 73.4][i % 4], .28, .7); if (i % 4 === 3) pluck(t + .25, 220, .06, .5); }
  const ch = [[146.8, 370, 440, 587.3], [98, 392, 493.9, 587.3], [110, 440, 554.4, 659.3], [146.8, 370, 440, 587.3]];
  for (let t = happy, i = 0; t < dur - .7; t += .25, i++) { const c = ch[(i >> 3) % 4]; pluck(t, i % 4 === 0 ? c[0] : c[1 + i % 3], i % 4 === 0 ? .24 : .11, .55); }
  const w = Buffer.alloc(44 + b.length * 2); w.write('RIFF'); w.writeUInt32LE(36 + b.length * 2, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(R, 24); w.writeUInt32LE(R * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(b.length * 2, 40);
  b.forEach((v, i) => w.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), 44 + i * 2)); fs.writeFileSync(file, w);
}
/* chase tune: a plucked dance in D for the knights, drums while they run, a bright ending */
function chaseMusic(file, dur, T) {
  const R = 44100, b = new Float32Array(Math.ceil(dur * R)), note = n => 440 * 2 ** ((n - 69) / 12); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
  const lute = (t0, n, a, len = .9) => { const N = Math.round(R / note(n)), buf = Float32Array.from({ length: N }, rnd), s = Math.floor(t0 * R); let p = 0, l = 0; for (let i = 0; i < N; i++) buf[i] = l = l * .5 + buf[i] * .5; for (let i = 0; i < len * R; i++) { const q = (p + 1) % N, v = buf[p]; buf[p] = .4975 * (v + buf[q]); p = q; if (s + i < b.length) b[s + i] += v * a * Math.min(1, (len * R - i) / 2000); } };
  const drum = (t0, a, f = 90) => { const s = Math.floor(t0 * R); for (let i = 0; i < .22 * R; i++) { const t = i / R; if (s + i < b.length) b[s + i] += a * Math.exp(-t * 17) * Math.sin(6.2832 * (f * t + 2.2 * (1 - Math.exp(-t * 40)))); } };
  const noise = (t0, a, len, k = 1, lp = 0) => { const s = Math.floor(t0 * R); let l = 0, o = 0; for (let i = 0; i < len * R; i++) { const x = rnd(); l += (x - l) * (lp || 1); const v = lp ? l : x - o; o = x; if (s + i < b.length) b[s + i] += v * a * Math.exp(-i / R * k / len * 5) * Math.min(1, i / 60); } };
  [62, 69, 74, 69].forEach((n, i) => lute(.05 + i * .2, n, .3, 1.4)); for (let t = T.gate; t < T.gate + .7; t += .09) noise(t, .1, .06, 1, .25);
  for (let i = 0; i < 6; i++) drum(1.5 + i * .2, .16 + i * .05, 70);
  const e = 60 / 168 / 2, A = [74, 74, 76, 77, 76, 74, 81, 79, 77, 76, 77, 79, 76, 72, 74, 0, 74, 74, 76, 77, 79, 81, 82, 81, 79, 77, 76, 74, 73, 76, 74, 0], B = [50, 50, 48, 48, 50, 50, 45, 50, 50, 50, 46, 48, 43, 45, 45, 50], stop = T.calm - 1.35;
  for (let i = 0, t = T.go; t < stop; i++, t = T.go + i * e) { const n = A[i % 32], hot = t > T.splash - .1 && t < T.splash + .5; if (n && !hot) lute(t, n, .26, .5); if (i % 2 === 0) { lute(t, B[(i >> 1) % 16], .34, .5); drum(t, i % 4 ? .2 : .38, i % 4 ? 120 : 78); } noise(t, i % 2 ? .05 : .025, .05); }
  drum(stop, .5, 60); lute(stop, 50, .4, 1.2);
  noise(T.splash, .5, .75, 1, .22); noise(T.splash + .03, .16, .5); drum(T.splash, .5, 55);
  const M = [78, 81, 86, 85, 83, 81, 78, 81, 79, 83, 81, 78, 76, 74, 76, 78], C2 = [50, 57, 43, 50, 45, 52, 50, 57], q = .19;
  for (let i = 0, t = T.calm; t < dur - .75; i++, t = T.calm + i * q) { lute(t, M[i % 16], .24, .7); if (i % 2 === 0) { lute(t, C2[(i >> 1) % 8], .32, .8); drum(t, .16, 85); } else noise(t, .035, .05); }
  [50, 57, 62, 66, 69, 74].forEach((n, i) => lute(dur - .72 + i * .018, n, .26, .7));
  const w = Buffer.alloc(44 + b.length * 2); w.write('RIFF'); w.writeUInt32LE(36 + b.length * 2, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(R, 24); w.writeUInt32LE(R * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(b.length * 2, 40);
  b.forEach((v, i) => w.writeInt16LE(Math.round(Math.tanh(v * 1.1) * 30000), 44 + i * 2)); fs.writeFileSync(file, w);
}
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flat25-')); fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const br = await chromium.launch(), open = async () => { const p = await br.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto('file://' + path.join(__dirname, page + '.html') + '#render'); await p.evaluate(() => scene.ready); return p; };
  const pages = await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, open)), { dur, cues: CUES, times0, tense, happy, song, marks } = await pages[0].evaluate(() => ({ dur: scene.DUR, cues: scene.cues, times0: scene.sheet, tense: scene.tense, happy: scene.happy, song: scene.song, marks: scene.at }));
  const times = sheet ? times0 : Array.from({ length: Math.round(dur * FPS) }, (_, i) => i / FPS);
  let next = 0;
  await Promise.all(pages.map(async p => { while (next < times.length) { const i = next++; const d = await p.evaluate(t => { scene.draw(t); return document.getElementById('c').toDataURL('image/jpeg', .95); }, times[i]); fs.writeFileSync(path.join(tmp, String(i).padStart(4, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); } }));
  await br.close();
  const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' });
  if (sheet) ff(['-i', path.join(tmp, '%04d.jpg'), '-vf', `scale=360:-1,tile=5x${Math.ceil(times.length / 5)}`, '-frames:v', '1', outFile]);
  else {
    song === 'chase' ? chaseMusic(path.join(tmp, 'm.wav'), dur, marks) : music(path.join(tmp, 'm.wav'), dur, tense, happy);
    const inp = CUES.flatMap(c => ['-i', path.join(SFX, c[0] + '.wav')]);
    const fl = CUES.map(([, t, v, len], i) => `[${i + 2}:a]${len ? `atrim=0:${len},` : ''}aresample=44100,volume=${v},adelay=${Math.round(t * 1000)}:all=1[s${i}]`).join(';');
    ff(['-framerate', String(FPS), '-i', path.join(tmp, '%04d.jpg'), '-i', path.join(tmp, 'm.wav'), ...inp, '-filter_complex', `${fl};[1:a]${CUES.map((_, i) => `[s${i}]`).join('')}amix=inputs=${CUES.length + 1}:normalize=0,alimiter=limit=0.9,afade=t=out:st=${dur - .5}:d=0.5[a]`, '-map', '0:v', '-map', '[a]', '-t', String(dur), '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', outFile]);
  }
  fs.rmSync(tmp, { recursive: true }); console.log(outFile);
})();
