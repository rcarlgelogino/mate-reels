/* Don Anselmo is chased through the land of the knights. Loads after scene.js, moves.js, hands.js, body.js and turn.js.
   Everybody is a flat drawing made by turn.js for the angle the camera sees; the world is made of flat cards and ground polygons in real perspective.
   World: x = the way they run, z = across, y = up; ground y = 0; one figure is about 935 tall. Everything is a pure function of time. */
{
const { PI, sin, cos, abs, min, max, floor, hypot, atan2, sqrt, sign } = Math, TAU = 2 * PI, D = PI / 180, { vol, tube, ANS, STEEL, knightLook, softFill, gloss } = anselmo, { poly, inside, line } = kit;
anselmo.soft = 1; anselmo.light = 1;                                                              // the sun always stands behind them on the right
const FF = 1350, V = 1500, wr = k => (k % 1 + 1) % 1, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, rnd = i => wr(sin(i * 127.1 + 11.7) * 43758.5453);

/* ================= cast ================= */
const K1 = knightLook({ torso: { b: '#ff4b2b', d: '#d63418', l: '#ff8668' }, trim: '#ffc814', hat: 'open', mous: '#ffb52e', brow: '#e08a1a', short: true, plume: { b: '#ff2e8c', d: '#c9166a' }, cape: { b: '#ff2e8c', d: '#c9166a', l: '#ff7ab8' },
  emblem() { shape('M-30,-34 C-46,-8 -38,30 -16,34 L16,34 C38,30 46,-8 30,-34 Z', '#ffc814'); shape(ell(0, -34, 30, 8), '#fff0a0'); shape('M10,-36 L24,-66', null, '#fff0a0', 7); } });
const K2 = knightLook({ torso: { b: '#ffc814', d: '#e09a00', l: '#fff0a0' }, trim: '#ff2e8c', hat: 'great', plume: { b: '#10d3c4', d: '#0aa9a2' }, emblem() { shape('M0,-36 L34,0 L0,36 L-34,0 Z', '#ff2e8c'); } });
const K3 = knightLook({ torso: { b: '#1f6bff', d: '#1547d6', l: '#7ab0ff' }, trim: '#fff6e0', hat: 'open', mous: '#c23a1e', brow: '#8f2512', plume: { b: '#ffc814', d: '#e09a00' }, skin: { b: '#d9774a', l: '#f0a07a', d: '#b04d2a', x: '#c2603a' },
  emblem() { shape(box(-9, -40, 18, 80, 3), '#fff6e0'); shape(box(-34, -20, 68, 18, 3), '#fff6e0'); },
  shield() { const p = new Path2D('M-84,-92 Q0,-116 84,-92 L84,0 C84,64 40,104 0,124 C-40,104 -84,64 -84,0 Z'); vol(p, '#1f6bff', '#1547d6', '#7ab0ff', 30, 7); if (!MODE) { shape(p, null, '#fff6e0', 11); shape(box(-11, -72, 22, 160, 4), '#fff6e0'); shape(box(-56, -28, 112, 22, 4), '#fff6e0'); } } });
const sword = () => { shape(box(-36, -9, 62, 18, 6), C.ink); shape(ell(-42, 0, 15), '#ffc814'); const b = new Path2D('M30,-15 L300,-13 L336,0 L300,13 L30,15 Z'); shape(b, '#f1eeff'); inside(b, () => { g.fillStyle = '#a79be8'; g.fillRect(20, 0, 330, 20); }); gloss(b, 210, -4, 70, 16, 1); shape(box(20, -46, 20, 92, 8), '#ffc814'); };
const flaskP = box(-36, -176, 72, 176, 12), flask = () => { shape(box(-24, -232, 48, 40, 9), C.ink); shape(box(-29, -200, 58, 30, 6), '#e6dcff'); vol(flaskP, '#ff2e8c', '#c9166a', '#ff7ab8', 18, 5); gloss(flaskP, 15, -100, 9, 78, .85); if (!MODE) shape(box(-12, -120, 24, 60, 8), '#ffc814'); };
const HOLD = { draw: flask, body: flaskP, y: 74 };

/* ================= movement ================= */
/* one foot over one cycle (0 = touches down): on the ground it moves back exactly as fast as he runs, then the heel comes up and the knee brings it forward */
const RUN = { S: .34, a: 96, b: -150, L: 120 }; RUN.D = (RUN.a - RUN.b) / RUN.S; RUN.T = RUN.D / V;
function foot(u) {
  u = wr(u); const { S, a, b, L } = RUN; let z, r, up = 0;
  if (u < S) { const k = u / S; z = lerp(a, b, k); r = k < .22 ? lerp(-.32, 0, sm(0, .22, k)) : k > .5 ? .95 * ((k - .5) / .5) ** 1.5 : 0; }
  else { const k = (u - S) / (1 - S), h = k * k * (3 - 2 * k), m = (a - b) * (1 - S) / S * k * (1 - k) * (1 - 2 * k); z = lerp(b, a, h) - m * .75; r = k < .3 ? lerp(.95, 1.35, sm(0, .3, k)) : lerp(1.35, -.32, sm(.3, .95, k)); up = sin(PI * k ** .85) * L; }
  const cp = cos(r), sp = sin(r), p = r > 0 ? 60 : -40, low = min(50 - 48 * cp - p * sp, 50 - 48 * cp + 40 * sp);      // it rolls over the ball of the foot or the heel
  return [z + (r > 0 ? 60 - 60 * cp + 48 * sp : 0), -max(0, 2 - low) - up, r];
}
const armAt = (sd, a, b, o1 = .3, o2 = .12) => { const S = [sd * 80, -489, 0], k = 95, E = [S[0] + sd * k * o1, S[1] + k * cos(a) * .95, S[2] + k * sin(a) * .95]; return [S, E, [E[0] + sd * k * o2, E[1] + k * cos(a + b), E[2] + k * sin(a + b)]]; };
const MF = (sd, up = 0) => [[sd * 80, -489, 0], [sd * 130, -410 - up * .4, 0], [sd * 204, -446 - up, 30]], MS = (sd, up = 0) => [[sd * 80, -489, 0], [sd * 104, -416 - up * .3, 52], [sd * 96, -440 - up, 142]];
/* kind: what the arms carry; front = he comes towards us (then the arms swing wide of the body) */
function run(u, kind, front, scare = 0) {
  const w = k => cos(TAU * (u - k)), w2 = k => cos(2 * TAU * (u - k)), f = [foot(u), foot(u + .5)], o = front ? .5 : .3, i = front ? .22 : .1, b = 7 * w2(.3);
  const R = { p: armAt(-1, -.2 - .85 * w(.03), 1.6 + .25 * w(.1), o, i), hand: 'fist' }, L = { p: armAt(1, -.2 + .85 * w(.03), 1.6 - .25 * w(.1), o, i), hand: 'fist' };
  const arms = { R, L };
  if (kind === 'mate') arms.L = { p: (front ? MF : MS)(1, 26 + b * 2), mate: true, tip: .1 * w2(.3) - .03 };
  if (kind === 'flask') arms.R = { p: (front ? MF : MS)(-1, 40 + b * 2), hold: HOLD, tip: .08 * w2(.35) };
  if (kind === 'sword') arms.R = { p: [[-80, -489, 0], [-158, -512 + b, front ? 20 : -34], [-180, -596 + b * 2, front ? 40 : -22]], tool: sword, dir: [-.2, -.9, (front ? -.3 : -.62) + .12 * w2(.35)] };
  if (kind === 'shield') { arms.R = { p: [[-80, -489, 0], [-158, -512 + b, front ? 20 : -34], [-180, -596 + b * 2, front ? 40 : -22]], tool: sword, dir: [-.2, -.9, (front ? -.3 : -.62) + .12 * w2(.35)] }; arms.L = { p: front ? [[80, -489, 0], [140, -420, 10], [186, -372 + b, 60]] : [[80, -489, 0], [118, -410, 40], [110, -400 + b, 130]], hand: 'fist' }; }
  return { arms, feet: f.map(([z, y, r], k) => [(k ? 1 : -1) * 42, y, z, (k ? 1 : -1) * 6, r]), lean: .27 + .04 * w2(.2), drop: 25 + 15 * w2(.17), twist: -.28 * w(.03), head: .04 * w2(.3), flow: .85 + .15 * w2(.4), sway: w2(.45) * .6 };
}
const mix = (a, b, k) => typeof a === 'number' ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a && typeof a === 'object' && b ? Object.fromEntries(Object.keys(a).map(n => [n, typeof b[n] === typeof a[n] && !['tool', 'hold', 'mate', 'hand'].includes(n) ? mix(a[n], b[n], k) : a[n]])) : a;
/* in the air: front leg stretched out, the other one trailing */
function leap(q, k, lead = 1) { const w = sm(0, .2, k) * (1 - sm(.78, 1, k)), A = [42, -110, 170 - 30 * k, 6, -.25], B = [42, -120, -175 + 40 * k, 6, 1.15], F = lead ? [A, B] : [B, A]; return { ...q, feet: q.feet.map((f, i) => mix(f, [(i ? 1 : -1) * F[i][0], ...F[i].slice(1)], w)), drop: lerp(q.drop, 4, w), lean: lerp(q.lean, .14, w), flow: lerp(q.flow, 1, w) }; }
const stand = (b = 0) => ({ arms: { R: { p: [[-80, -489, 0], [-111, -400, -8], [-122, -306, 14]] }, L: { p: [[80, -489, 0], [111, -400, -8], [122, -306, 14]] } }, feet: [[-54, 0, -10, -22, 0], [54, 0, 10, 22, 0]], lean: 0, drop: b, twist: 0, head: 0, flow: .1, sway: 0 });
const SCARED = { lid: 0, open: .85, brow: 14, rot: .5 }, ANGRY = { lid: .12, rot: -.35, brow: 0 }, SHOUT = { ...ANGRY, open: .9 };

/* ================= camera ================= */
let K; const setCam = o => { K = { yaw: 0, h: 600, hor: 940, f: FF, ...o }; K.F = [sin(K.yaw), cos(K.yaw)]; K.R = [cos(K.yaw), -sin(K.yaw)]; K.sun ??= 880; K.len ??= .58;
  const a = (K.sun - W / 2) / K.f, n = hypot(1, a), d = [K.F[0] + K.R[0] * a, K.F[1] + K.R[1] * a]; K.away = d.map(v => -v / n * K.len); };       // where a shadow falls on the ground, per unit of height
const depth = (x, z) => (x - K.x) * K.F[0] + (z - K.z) * K.F[1], P = (x, y, z) => { const d = max(20, depth(x, z)), k = K.f / d; return [W / 2 + ((x - K.x) * K.R[0] + (z - K.z) * K.R[1]) * k, K.hor + (K.h - y) * k, k, d]; };
/* polygon in space, cut off just in front of the camera */
function ground(pts, col) {
  const Q = [], N = 60; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], da = depth(a[0], a[2]), db = depth(b[0], b[2]); if (da >= N) Q.push(a); if ((da < N) !== (db < N)) { const t = (N - da) / (db - da); Q.push(a.map((v, j) => lerp(v, b[j], t + (da < N ? 1e-4 : -1e-4)))); } });
  if (Q.length < 3) return null; const p = new Path2D(); Q.forEach((q, i) => { const [x, y] = P(...q); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); if (col) { g.fillStyle = col; g.fill(p); } return p;
}
const strip = (x0, x1, z0, z1, col, y = 0) => ground([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);

/* ================= the land: flat cards in the figure's own style ================= */
const WALL = { b: '#ff6f9f', d: '#e0477f', l: '#ffa9c6' }, WALB = { b: '#e85a8f', d: '#c43a70', l: '#ff8fb5' }, ROOF = { b: '#6d3dff', d: '#4f23cf', l: '#9672ff' }, LEAF = { b: '#12b886', d: '#0b8f6c', l: '#5fe8b4' }, LEAF2 = { b: '#0fa3a0', d: '#0a7f82', l: '#5fdcd4' }, WOOD = { b: '#a0502c', d: '#7d3a1e', l: '#c9774a' };
const v3 = (p, c, dd, dl) => vol(p instanceof Path2D ? p : new Path2D(p), c.b, c.d, c.l, dd, dl);
const flag = (x, y, t, col, s = 1) => at(x, y, 0, s, () => { shape(box(-6, -190, 12, 190, 4), C.ink); const a = sin(t * 7 + x) * 10, b = sin(t * 7 + x + 1.4) * 14; shape(`M6,-186 C50,${-200 + a} 90,${-168 + a} 150,${-180 + b} L118,${-146 + b} L150,${-112 + b} C90,${-100 + a} 50,${-130 + a} 6,-116 Z`, col); shape(ell(0, -196, 12), '#ffc814'); });
const battl = (x0, x1, y, n, h = 64) => { const w = (x1 - x0) / (2 * n - 1); let d = `M${x0},0 L${x0},${y}`; for (let i = 0; i < n; i++) { const a = x0 + 2 * i * w; d += ` L${a},${y - h} L${a + w},${y - h} L${a + w},${y}` + (i < n - 1 ? ` L${a + 2 * w},${y}` : ''); } return new Path2D(d + ` L${x1},0 Z`); };
const slit = (x, y, w = 44, h = 110) => { if (!MODE) { shape(`M${x - w / 2 - 12},${y} L${x - w / 2 - 12},${y - h} A${w / 2 + 12},${w / 2 + 12} 0 0 1 ${x + w / 2 + 12},${y - h} L${x + w / 2 + 12},${y} Z`, '#ffd3e0'); shape(`M${x - w / 2},${y - 10} L${x - w / 2},${y - h} A${w / 2},${w / 2} 0 0 1 ${x + w / 2},${y - h} L${x + w / 2},${y - 10} Z`, C.ink); } };
const bricks = (x0, x1, y0, y1, col, sd = 1) => { if (!MODE) for (let i = 0; i < 22; i++) { const x = lerp(x0, x1 - 70, rnd(i + sd)), y = lerp(y0, y1, floor(rnd(i * 3 + sd) * 14) / 14); shape(box(x, y, 40 + 34 * rnd(i * 7 + sd), 22, 7), col); } };
const tower = (x, w, h, rh, t, col, c = WALL) => { flag(x, -h - rh + 26, t, col, 1.25); v3(poly([[x - w / 2, 0, 0], [x - w / 2, -h, 0], [x + w / 2, -h, 0], [x + w / 2, 0, 0]]), c, w * .26, 12); bricks(x - w / 2 + 40, x + w / 2 - 20, -h + 260, -60, c.d, x); v3(box(x - w / 2 - 22, -h - 20, w + 44, 64, 10), c, w * .26, 10); v3(`M${x - w / 2 - 44},${-h - 14} L${x},${-h - rh} L${x + w / 2 + 44},${-h - 14} Z`, ROOF, w * .3, 14); if (!MODE) inside(box(x - w / 2, -h + 44, w, 400, 0), () => softFill(new Path2D(`M${x - w},${-h - 60} L${x + w},${-h - 60} L${x + w * .5},${-h + 78} L${x - w * .5},${-h + 118} Z`), 'rgba(110,30,110,.45)', 46)); slit(x, -h + 230); };
const ARCH = 'M-430,0 L-430,-900 A430,400 0 0 1 430,-900 L430,0 Z', archP = new Path2D(ARCH);
const castle = t => () => {
  tower(-330, 420, 2050, 520, t, '#ffc814', WALB); tower(470, 340, 1800, 460, t + 1, '#10d3c4', WALB);
  v3(battl(-1500, 1500, -1050, 13, 90), WALL, 60, 12); bricks(-1300, 1300, -980, -80, WALL.d, 5); v3(battl(-640, 640, -1560, 6, 100), WALL, 120, 14); bricks(-560, 600, -1500, -1380, WALL.d, 9);
  if (!MODE) { const w = new Path2D('M-1500,0 L-1500,-1050 L-640,-1050 L-640,-1560 L640,-1560 L640,-1050 L1500,-1050 L1500,0 Z'); inside(w, () => { [-1290, 510].forEach(x => softFill(new Path2D(`M${x},20 L${x},-1200 L${x + 250},-1200 L${x + 250},20 Z`), 'rgba(110,30,110,.5)', 60)); }); }
  shape('M-500,0 L-500,-900 A500,470 0 0 1 500,-900 L500,0 Z', '#ffd3e0'); shape(ARCH, C.ink); if (!MODE) inside(archP, () => { const q = g.createLinearGradient(0, -200, 0, 60); q.addColorStop(0, 'rgba(255,140,110,0)'); q.addColorStop(1, 'rgba(255,140,110,.38)'); g.fillStyle = q; g.fillRect(-500, -400, 1000, 500); });
  tower(-900, 420, 1500, 560, t + .6, '#10d3c4'); tower(900, 420, 1500, 560, t + 1.7, '#ffc814');
};
/* the lifting gate hangs in the arch, in front of whoever stands there */
const portcullis = up => () => { g.save(); if (!MODE) { g.clip(archP); g.translate(0, -up * 1320); for (let x = -400; x <= 400; x += 133) { shape(box(x - 13, -1340, 26, 1330, 4), '#ffc814'); shape(`M${x - 20},-24 L${x + 20},-24 L${x},12 Z`, '#ffc814'); } for (let y = -1250; y < 0; y += 190) shape(box(-440, y, 880, 24, 4), '#e09a00'); } g.restore(); };
const tree = (c, s = 1) => () => { v3(poly([[-34 * s, 0, 4], [-22 * s, -420 * s, 0], [22 * s, -420 * s, 0], [34 * s, 0, 4]]), WOOD, 18, 5); v3(ell(0, -640 * s, 300 * s, 320 * s), c, 90 * s, 14); if (!MODE) { shape(ell(110 * s, -770 * s, 46 * s, 30 * s, .6), c.l); [[-60, -560], [60, -500], [-140, -690], [20, -720]].forEach(([x, y]) => line(`M${x * s - 26},${y * s} q26,24 52,0`, c.d, 10)); } };
const pine = c => () => { v3(box(-26, -200, 52, 200, 4), WOOD, 16, 5); [[-170, 330, 210], [-430, 330, 175], [-690, 360, 130]].forEach(([y, h, w]) => v3(poly([[-w, y, 24], [0, y - h, 18], [w, y, 24]]), c, w * .5, 10)); };
const bush = c => () => { const p = new Path2D(); [[-150, -70, 90], [-40, -120, 120], [100, -90, 105], [190, -50, 66]].forEach(([x, y, r]) => p.addPath(ell(x, y, r))); p.addPath(box(-240, -60, 490, 60, 20)); v3(p, c, 40, 10); if (!MODE) [[-120, -90], [0, -150], [110, -100], [30, -60]].forEach(([x, y]) => { shape(ell(x, y, 17), '#ff2e8c'); shape(ell(x, y, 6), '#ffc814'); }); };
const tent = (a, t) => () => { flag(0, -700, t, a.l, .8); const p = new Path2D('M-330,0 L-300,-330 L0,-720 L300,-330 L330,0 Z'); v3(p, a, 110, 14); inside(p, () => { [[-1, 0], [.36, .5]].forEach(([u, w]) => shape(`M0,-720 L${300 * u},-330 L${330 * u},0 L${330 * w - (u < 0 ? 200 : 0)},0 L${300 * w - (u < 0 ? 180 : 0)},-330 Z`, '#fff6e0')); shape('M-300,-346 L300,-346 L300,-306 L-300,-306 Z', a.d); }); shape('M-86,0 L0,-300 L86,0 Z', C.ink); };
const banner = (c, em) => () => { shape(box(-10, -900, 20, 900, 5), WOOD.b); shape(box(-10, -884, 230, 18, 6), WOOD.d); const p = new Path2D('M14,-866 L206,-866 L206,-480 L110,-540 L14,-480 Z'); v3(p, c, 40, 9); if (!MODE) at(110, -690, 0, 1.3, em); shape(ell(0, -910, 22), '#ffc814'); };
const hay = () => { v3(box(-170, -170, 340, 170, 40), { b: '#ffc814', d: '#e09a00', l: '#fff0a0' }, 60, 9); if (!MODE) { [-80, 80].forEach(x => shape(box(x - 9, -172, 18, 172, 0), '#c97a00')); for (let i = 0; i < 12; i++) line(`M${-140 + rnd(i) * 260},${-140 + rnd(i + 9) * 110} l26,${8 - 16 * rnd(i + 3)}`, '#e09a00', 6); } };
const barrel = () => { v3('M-80,0 C-112,-70 -112,-150 -80,-220 L80,-220 C112,-150 112,-70 80,0 Z', WOOD, 50, 8); if (!MODE) [-176, -62].forEach(y => shape(box(-102, y, 204, 22, 4), '#ffc814')); };
const fence = () => { [-330, -110, 110, 330].forEach(x => v3(poly([[x - 26, 0, 0], [x - 26, -210, 6], [x, -246, 4], [x + 26, -210, 6], [x + 26, 0, 0]]), WOOD, 14, 5)); [-170, -86].forEach(y => v3(box(-400, y, 800, 32, 8), WOOD, 0, 6)); };
const rock = () => v3(poly([[-120, 0, 20], [-90, -90, 30], [10, -130, 40], [110, -70, 30], [130, 0, 20]]), { b: '#a99cf0', d: '#8577d6', l: '#d9d1ff' }, 60, 8);
const KEEPSAKE = [K1.emblem, K2.emblem, K3.emblem], TENTS = [{ b: '#ff4b2b', d: '#d63418', l: '#ff8668' }, { b: '#1f6bff', d: '#1547d6', l: '#7ab0ff' }, { b: '#6d3dff', d: '#4f23cf', l: '#9672ff' }];
const SKY = ['#ffc21a', '#ffe066'], GR = ['#35d69b', '#28c48a'], PATH = ['#ff9a6b', '#f58255'];

function sky(t, par) {
  const s = g.createLinearGradient(0, 0, 0, K.hor); s.addColorStop(0, SKY[0]); s.addColorStop(1, SKY[1]); g.fillStyle = s; g.fillRect(0, 0, W, H);
  const sx = K.sun, sy = K.hor - 560, gl = g.createRadialGradient(sx, sy, 100, sx, sy, 1000); gl.addColorStop(0, 'rgba(255,250,215,.95)'); gl.addColorStop(.22, 'rgba(255,238,160,.5)'); gl.addColorStop(1, 'rgba(255,225,120,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  g.save(); g.translate(sx, sy); g.rotate(t * .03); for (let i = 0; i < 11; i++) { g.rotate(TAU / 11); const q = g.createRadialGradient(0, 0, 200, 0, 0, 1500), w = 60 + 70 * rnd(i); q.addColorStop(0, 'rgba(255,250,215,.34)'); q.addColorStop(1, 'rgba(255,250,215,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(-20, 0); g.lineTo(-w * 1.6, -1500); g.lineTo(w * 1.6, -1500); g.lineTo(20, 0); g.fill(); } g.restore();
  softFill(ell(sx, sy, 165), '#fffdf0', 40); shape(ell(sx, sy, 150), '#fffef4');
  for (let i = 0; i < 6; i++) { const x = wr((i * 337 - par * .03 - t * 8) / 2000) * 2000 - 460, y = K.hor - 860 + (i * 211) % 420, q = .7 + (i % 3) * .2; at(x, y, 0, q, () => { const p = box(-150, -34, 300, 68, 34); p.addPath(ell(-40, -40, 66)); p.addPath(ell(50, -28, 50)); shape(p, '#ffe9bd'); inside(p, () => { g.translate((sx - x) / 900 * 14, -16); softFill(p, '#fffdf3', 26); }); }); }
  const hill = (y, a, l, o, col) => { const p = new Path2D(`M-10,${H}`); for (let x = -10; x <= W + 10; x += 15) p.lineTo(x, K.hor - y - a * sin((x + o) / l) - a * .4 * sin((x + o) / l * 2.3 + 1)); p.lineTo(W + 10, H); p.closePath(); shape(p, col); };
  hill(120, 60, 190, par * .06, '#ffa04a'); hill(56, 40, 130, par * .12 + 400, '#ff7a66');
}
let GAP = null;
function land(river) {
  GAP = null;
  const zf = 30000, X = K.x, a = X - 32000, b = X + 32000; g.fillStyle = GR[0]; g.fillRect(0, K.hor - 1, W, H - K.hor + 2);
  const n0 = floor(X / 900); for (let i = n0 - 9; i < n0 + 10; i++) if (i & 1) strip(i * 900, i * 900 + 900, -6000, 6000, GR[1]);          // wide mown bands
  strip(a, b, -330, 330, '#23b07c'); strip(a, b, -300, 300, PATH[0]); strip(a, b, -300, -262, PATH[1]);
  const c = floor(X / 260); for (let i = c - 26; i < c + 27; i++) for (let j = 0; j < 3; j++) { const q = rnd(i * 3 + j), z = -220 + j * 170 + 80 * q, x = i * 260 + 200 * q, w = 60 + 50 * rnd(i + j * 9); if (depth(x, z) > 120) ground([[x - w, 0, z], [x - w * .5, 0, z + 26], [x + w * .6, 0, z + 24], [x + w, 0, z - 4], [x + w * .4, 0, z - 26], [x - w * .6, 0, z - 22]], PATH[1]); }
  for (let i = c - 26; i < c + 27; i++) for (let j = 0; j < 8; j++) { const q = rnd(i * 11 + j * 5), z = (j < 4 ? -1 : 1) * (390 + (j % 4) * 330 + 200 * q), x = i * 260 + 220 * rnd(i + j * 31); if (river && x > river[0] - 60 && x < river[1] + 60 || depth(x, z) < 200) continue; const [px, py, k] = P(x, 0, z); if (px < -80 || px > W + 80) continue; (i + j) % 5 ? shape(`M${px - 26 * k},${py} l${8 * k},${-34 * k} l${12 * k},${24 * k} l${10 * k},${-40 * k} l${10 * k},${40 * k} l${14 * k},${-22 * k} l${4 * k},${32 * k} Z`, '#169c6c') : (shape(ell(px, py - 22 * k, 15 * k), j & 1 ? '#ff2e8c' : '#fff6e0'), shape(ell(px, py - 22 * k, 5 * k), '#ffc814')); }
  if (river) { const [r0, r1] = river, gap = strip(r0, r1, -1500, 9000, '#c25a34'); if (gap) { g.save(); g.clip(gap); strip(r0 - 300, r1 + 300, -1800, 9000, '#7d3a1e', -20); { const w = strip(r0, r1, -1800, 9000, null, -110); if (w) { const q = g.createLinearGradient(0, K.hor, 0, H); q.addColorStop(0, '#ffe3a0'); q.addColorStop(.12, '#8fd6f5'); q.addColorStop(.42, '#2f9bff'); q.addColorStop(1, '#0d55c8'); g.fillStyle = q; g.fill(w); GAP = new Path2D(); GAP.addPath(w); } } for (let i = 0; i < 26; i++) { const x = r0 + 40 + rnd(i) * (r1 - r0 - 220), z = -1100 + i * 150, w = 60 + 80 * rnd(i + 5), o = 24 * sin(river[2] * 3 + i); strip(x + o, x + o + w, z, z + 16, 'rgba(190,232,255,.75)', -110); } for (let i = 0; i < 90; i++) { const z = -1000 + 9000 * rnd(i + 40) ** 2.2, x = r0 + 30 + (r1 - r0 - 90) * rnd(i * 5 + 2), a = max(0, sin(river[2] * (5 + 4 * rnd(i)) + i * 2.4)) ** 3; if (a > .06) strip(x, x + 30 + 40 * rnd(i + 3), z, z + 9 + z * .004, `rgba(255,250,215,${a})`, -110); } g.restore(); } strip(r0 - 26, r0, -1500, 9000, '#169c6c'); strip(r1, r1 + 26, -1500, 9000, '#169c6c'); }
}

/* ================= putting a picture together ================= */
const layer = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); return { c, x, size(a, b) { a = max(1, Math.ceil(a)); b = max(1, Math.ceil(b)); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; } else { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.filter = 'none'; x.clearRect(0, 0, a, b); } return x; } }; };
const MIR = layer(), SH = layer(), sg = SH.x, SHADE = '#8d80cf', card = (x, z, s, fn, o = {}) => ({ x, z, s, fn, ...o });
const outlined = (fn, gr) => { MODE = { col: C.white, grow: gr }; fn(); MODE = null; fn(); };
const wipe = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); };

/* ---- cast shadow: the outline of the thing laid on the ground away from the sun, in thin slices with true perspective;
        sharp at the feet, softer the further away the part is that throws it ---- */
const SOFTS = [.7, 4, 11], cuts = SOFTS.map(() => layer());
function cast(i) {
  const [w, h] = i.ext ?? (i.fig ? [620, 1330] : [480, 1040]), q = 300 / h, m = 34, bw = Math.ceil(w * 2 * q) + m * 2, bh = 300 + m * 2; g.clearRect(0, 0, bw, bh); MODE = { col: '#000', grow: i.fig ? 3 : 0 }; at(bw / 2, bh - m - 10 * q, 0, q, i.fn); MODE = null;
  cuts.forEach((c, n) => { const x = c.size(bw, bh); x.filter = `blur(${SOFTS[n]}px)`; x.drawImage(cv, 0, 0, bw, bh, 0, 0, bw, bh); x.filter = 'none'; });
  const y0 = i.y ?? 0, N = 56, top = h * 1.09, spot = y => { const a = y * i.s + y0; return P(i.x + K.away[0] * a, 0, i.z + K.away[1] * a); };
  for (let n = -3; n < N; n++) {
    const a = n / N * top, b = (n + 1) / N * top, p = spot(a), r = spot(b); if (p[3] < 90 || r[3] < 90) break; const yp = Math.round(p[1]), yr = Math.round(r[1]); if (yp === yr || max(yp, yr) < 0 || min(yp, yr) > H) continue;
    const kk = (p[2] + r[2]) / 2 * i.s / q, sh = (b - a) * q, sy = bh - m - 10 * q - b * q, u = clamp((a * i.s + y0) / 1150) * 2, f = min(1, floor(u)), v = u - f; if (sy < 0) continue;
    sg.setTransform(kk, 0, (p[0] - r[0]) / sh, (yp - yr) / sh, r[0] - bw / 2 * kk, yr);                               // each slice is sheared, so the edges run on smoothly
    [[f, 1 - v], [f + 1, v]].forEach(([c, al]) => { if (al < .02) return; sg.globalAlpha = al * lerp(1, .72, u / 2); sg.drawImage(cuts[c].c, 0, sy, bw, sh, 0, 0, bw, sh); }); }
  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.globalAlpha = 1;
}
/* ---- which part of a figure stands in the shade of a tree crown or of the castle wall ---- */
function shaded(i, all) {
  const p = new Path2D(); let any = false;
  for (const o of all) {
    if (o === i || !(o.crown || o.wall)) continue; const A = [], B = [];
    for (let y = 0; y <= 1240; y += 40) {
      const Y = y * i.s + (i.y ?? 0); if (o.wall) { const d = depth(o.x, o.z) - depth(i.x, i.z), f = -(K.away[0] * K.F[0] + K.away[1] * K.F[1]), side = (K.away[0] * K.R[0] + K.away[1] * K.R[1]) / f * d, c = (o.x - i.x) * K.R[0] + (o.z - i.z) * K.R[1] + side; if (d < 0 || Y > o.wall - d / f) continue; A.push([(c - 1500) / i.s, -y]); B.push([(c + 1500) / i.s, -y]); continue; }
      const cy = o.crown[0] * o.s, r = o.crown[1] * o.s, x = o.x + K.away[0] * (cy - Y) - i.x, z = o.z + K.away[1] * (cy - Y) - i.z, dz = x * K.F[0] + z * K.F[1], dx = x * K.R[0] + z * K.R[1]; if (abs(dz) >= r || cy < Y - r) continue; const w = sqrt(r * r - dz * dz); A.push([(dx - w) / i.s, -y]); B.push([(dx + w) / i.s, -y]);
    }
    if (A.length > 1) { any = true; [...A, ...B.reverse()].forEach((q, n) => n ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); }
  }
  return any ? p : null;
}
/* ---- a figure as its own layer, so that light can fall on it: warm from the sun side, cool on the other, a bright seam towards the sun,
        colour thrown back by the ground, and the shade of whatever stands between it and the sun ---- */
const POOL = [...Array(6)].map(() => ({ body: layer(), line: layer(), mask: layer(), tmp: layer() }));
function lit(i, slot, all) {
  const [px, py, k0] = P(i.x, i.y ?? 0, i.z), k = k0 * i.s, x0 = max(0, floor(px - 640 * k)), x1 = min(W, Math.ceil(px + 640 * k)), y0 = max(0, floor(py - 1420 * k)), y1 = min(H, Math.ceil(py + 90 * k)), w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return null;
  const L = POOL[slot], at0 = f => { wipe(); at(px, py, 0, k, f); }, grab = l => { const x = l.size(w, h); x.drawImage(cv, x0, y0, w, h, 0, 0, w, h); return x; };
  at0(() => { MODE = { col: C.white, grow: 11 }; i.fn(); MODE = null; }); const o = grab(L.line); at0(i.fn); const b = grab(L.body); L.mask.size(w, h).drawImage(L.body.c, 0, 0);
  const X = v => px - x0 + v * k, Y = v => py - y0 + v * k, sh = shaded(i, all);
  const fill = (x, op, q, a = 1) => { x.save(); x.globalCompositeOperation = op; x.globalAlpha = a; x.fillStyle = q; x.fillRect(0, 0, w, h); x.restore(); }, grad = (x, a, b, st) => { const q = x.createLinearGradient(...a, ...b); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  fill(b, 'multiply', grad(b, [X(-150), Y(-300)], [X(70), Y(-420)], [[0, '#cba6d4'], [.55, '#f0e2f4'], [1, '#ffffff']]));
  fill(b, 'multiply', grad(b, [0, Y(0)], [0, Y(-330)], [[0, '#b9a4d8'], [.35, '#e9dff5'], [1, '#ffffff']]));
  fill(b, 'soft-light', grad(b, [X(160), Y(-800)], [X(-60), Y(-500)], [[0, 'rgba(255,226,130,.28)'], [1, 'rgba(255,226,130,0)']]));
  fill(b, 'screen', grad(b, [0, Y(10)], [0, Y(-360)], [[0, i.bounce ?? 'rgba(255,120,60,.34)'], [1, 'rgba(255,120,60,0)']]));
  /* seam of light: the figure minus itself, moved away from the sun */
  const T = L.tmp, m = T.size(w, h); m.drawImage(L.mask.c, 0, 0); m.globalCompositeOperation = 'destination-out'; m.filter = `blur(${max(.5, 1.6 * k)}px)`; m.drawImage(L.mask.c, -7 * k, 4.5 * k); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = '#ffdf96'; m.fillRect(0, 0, w, h);
  if (sh) { m.globalCompositeOperation = 'destination-out'; m.globalAlpha = .8; m.filter = `blur(${10 * k}px)`; m.translate(X(0), Y(0)); m.scale(k, k); m.fill(sh); }
  b.globalCompositeOperation = 'screen'; b.globalAlpha = .75; b.drawImage(T.c, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
  if (sh) for (const [x, a] of [[b, .72], [o, .45]]) { x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = a; x.filter = `blur(${9 * k}px)`; x.translate(X(0), Y(0)); x.scale(k, k); x.fillStyle = '#9a8ad8'; x.fill(sh); x.restore(); }
  b.globalCompositeOperation = 'destination-in'; b.drawImage(L.mask.c, 0, 0);
  /* the white rim keeps its shape but stands in the same light */
  const n = T.size(w, h); n.drawImage(L.line.c, 0, 0); if (sh) { const q = L.mask.size(w, h); wipe(); at(px, py, 0, k, () => { MODE = { col: C.white, grow: 11 }; i.fn(); MODE = null; }); q.drawImage(cv, x0, y0, w, h, 0, 0, w, h); o.globalCompositeOperation = 'destination-in'; o.drawImage(L.mask.c, 0, 0); }
  o.globalCompositeOperation = 'source-atop'; o.fillStyle = grad(o, [X(-170), 0], [X(60), 0], [[0, 'rgba(190,178,240,.6)'], [1, 'rgba(255,250,232,0)']]); o.fillRect(0, 0, w, h); o.globalCompositeOperation = 'source-over'; o.drawImage(L.body.c, 0, 0);
  return { c: L.line.c, x0, y0 };
}
function picture(t, items, o = {}) {
  items = items.filter(i => depth(i.x, i.z) > 90); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, W, H);
  wipe(); items.filter(i => (i.fig || i.shade) && !i.noShade && depth(i.x, i.z) < 9000).forEach(cast); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = SHADE; sg.fillRect(0, 0, W, H);
  let slot = 0; const pics = new Map(); items.filter(i => i.fig).forEach(i => pics.set(i, lit(i, slot++, items))); wipe();
  g.save(); if (o.shake) g.translate(sin(t * 83) * o.shake, sin(t * 97 + 1) * o.shake);
  sky(t, o.par ?? 0); land(o.river);
  /* the ground: bright towards the sun, deeper in front; two cloud shadows drift over it */
  { const q = g.createLinearGradient(0, K.hor, 0, H); q.addColorStop(0, 'rgba(255,236,150,.55)'); q.addColorStop(.25, 'rgba(255,236,150,.12)'); q.addColorStop(.26, 'rgba(255,236,150,.11)'); q.addColorStop(.6, 'rgba(60,40,150,.05)'); q.addColorStop(1, 'rgba(50,30,140,.34)'); g.fillStyle = q; g.fillRect(-20, K.hor, W + 40, H);
    g.save(); g.beginPath(); g.rect(-20, K.hor, W + 40, H); g.clip(); g.globalCompositeOperation = 'soft-light'; const u = g.createRadialGradient(K.sun, K.hor + 60, 20, K.sun, K.hor + 60, 1000); u.addColorStop(0, 'rgba(255,248,190,.9)'); u.addColorStop(1, 'rgba(255,248,190,0)'); g.fillStyle = u; g.fillRect(-20, K.hor, W + 40, H); g.restore(); }
  const D0 = items.map(i => ({ i, d: depth(i.x, i.z) })).filter(i => i.d > 150).sort((a, b) => b.d - a.d), far = o.far ?? 4200; let soft = false;
  const blur = () => { soft = true; const y = K.hor + K.h * K.f / far; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, W, y); g.clip(); g.filter = 'blur(5px)'; g.drawImage(cv, 0, 0); g.restore();
    const q = g.createLinearGradient(0, K.hor - 420, 0, K.hor + 210); q.addColorStop(0, 'rgba(255,222,140,0)'); q.addColorStop(.62, 'rgba(255,222,150,.5)'); q.addColorStop(1, 'rgba(255,222,150,0)'); g.fillStyle = q; g.fillRect(-20, K.hor - 420, W + 40, 630);      // haze
    g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(SH.c, 0, 0); g.restore();
    if (GAP) { const m = MIR.size(W, H); for (const [i, p] of pics) { if (!p || i.clip !== undefined) continue; const y0 = 2 * P(i.x, -110, i.z)[1] - p.y0; for (let y = 0; y < p.c.height; y += 3) m.drawImage(p.c, 0, y, p.c.width, 3, p.x0 + 7 * sin((y0 - y) * .035 + t * 8), y0 - y - 3, p.c.width, 3.4); }
      g.save(); g.clip(GAP); g.globalAlpha = .4; g.filter = 'blur(4px)'; g.drawImage(MIR.c, 0, 0); g.restore(); } };
  for (const { i, d } of D0) {
    if (!soft && d < far) blur(); const [px, py, k] = P(i.x, i.y ?? 0, i.z); if (px < -1700 * k * i.s - 60 || px > W + 1700 * k * i.s + 60) continue;
    if ((i.fig || i.shade) && !i.noSpot && !i.noShade) { const b = P(i.x, 0, i.z), q = clamp(1 - (i.y ?? 0) / 320), r = 150 * k * i.s; if (q > .02) at(b[0], b[1] + 2, 0, [r, r * .2], () => { const c = g.createRadialGradient(0, 0, .1, 0, 0, 1); c.addColorStop(0, `rgba(38,16,84,${.62 * q})`); c.addColorStop(.5, `rgba(38,16,84,${.3 * q})`); c.addColorStop(1, 'rgba(38,16,84,0)'); g.fillStyle = c; g.fillRect(-1, -1, 2, 2); }); }
    if (i.puff) { g.globalAlpha = i.a ?? 1; at(px, py, 0, k * i.s, i.fn); g.globalAlpha = 1; continue; }
    g.save(); if (i.clip !== undefined) { g.beginPath(); g.rect(0, -200, W, P(i.x, i.clip, i.z)[1] + 200); g.clip(); }
    if (i.fig) { const p = pics.get(i); if (p) g.drawImage(p.c, 0, 0, p.c.width, p.c.height, p.x0, p.y0, p.c.width, p.c.height); } else { if (d < 420) g.filter = 'blur(6px)'; at(px, py, 0, k * i.s, () => i.bare ? i.fn() : outlined(i.fn, 11 / i.s)); }
    g.restore();
  }
  if (!soft) blur();
  /* the sun shines round everything that stands before it; the corners fall off a little */
  g.save(); g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(K.sun, K.hor - 560, 60, K.sun, K.hor - 560, 900); q.addColorStop(0, 'rgba(255,238,170,.42)'); q.addColorStop(.35, 'rgba(255,205,110,.1)'); q.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = q; g.fillRect(-20, -20, W + 40, H + 40);
  g.globalCompositeOperation = 'multiply'; const v = g.createRadialGradient(W / 2, H * .36, 800, W / 2, H * .36, 1500); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(1, 'rgba(188,172,224,1)'); g.fillStyle = v; g.fillRect(-20, -20, W + 40, H + 40); g.restore();
  o.front?.(); g.restore();
}
/* a figure: heading 0 = runs along x; its angle against the camera follows from where it stands */
function who(o) {
  const { x, z = 0, y = 0, heading = 0, look = ANS, pose, face = {}, sx = 1, sy = 1, head = 0 } = o, rx = x - K.x, rz = z - K.z, n = hypot(rx, rz), r = [rx / n, rz / n], F = [cos(heading), sin(heading)], turn = o.turn ?? atan2(F[0] * r[1] - F[1] * r[0], -F[0] * r[0] - F[1] * r[1]);
  const q = { turn, headTurn: anselmo.headFor(turn) + head, pose, face, look, high: .16 }; return { x, z, y, s: 1, fig: true, clip: o.clip, extra: o.extra, fn: () => { g.save(); g.scale(sx, sy); anselmo.draw(q); o.extra?.(); g.restore(); } };
}
/* dust where the feet push off: stays on the ground while he runs on */
function dust(x, z, d, hops = [], out = []) { for (let n = floor(d / (RUN.D / 2)), i = 0; i < 4; i++) { const dn = (n - i) * RUN.D / 2 + RUN.D * RUN.S * .8, a = (d - dn) / V / .42; if (a > 0 && a < 1 && !hops.some(([h, l]) => x - (d - dn) > h - 40 && x - (d - dn) < h + l)) out.push(card(x - (d - dn) - 120, z - 12, 1, () => { for (let j = 0; j < 3; j++) shape(ell(-j * 52 * a - 14 * j, -18 - j * 26 * a, (44 - j * 10) * sin(PI * a ** .6)), '#fff1dc'); }, { puff: true })); } return out; }
function bubble(x, y, tx, ty, txt, a, px = 66) {
  if (a <= 0) return; const p = back(clamp(a / .22)); g.font = `700 ${px}px Barlow`; const w = max(...txt.map(l => g.measureText(l).width)) + 80, h = txt.length * px * 1.08 + 56;
  at(tx, ty, 0, p, () => { g.translate(-tx, -ty); const q = box(x - w / 2, y - h / 2, w, h, 40), u = clamp(tx, x - w / 2 + 70, x + w / 2 - 70); q.addPath(new Path2D(`M${u - 34},${y + h / 2 - 4} L${tx},${ty} L${u + 34},${y + h / 2 - 4} Z`)); g.save(); g.translate(8, 10); shape(q, 'rgba(27,17,69,.25)'); g.restore(); shape(q, C.white); g.textAlign = 'center'; g.fillStyle = C.ink; txt.forEach((l, i) => g.fillText(l, x, y - h / 2 + 28 + px * .84 + i * px * 1.08)); });
}
const sweat = (px, py, k, t) => { for (let i = 0; i < 4; i++) { const u = wr(t * 2.2 + i / 4), dx = px - (120 + 190 * u + 20 * i) * k, dy = py - (860 + 90 * sin(u * PI) - 150 * u * u) * k; shape(ell(dx, dy, 13 * k * (1 - u * .5), 18 * k * (1 - u * .5), .7), '#7fd6ff', C.white, 5); } };
const lines = t => { for (let i = 0; i < 8; i++) { const y = 330 + i * 170 + (i * 53) % 60, w = 200 + (i * 71) % 220, x = W + 300 - ((t * (2600 + (i * 311) % 900) + i * 517) % (W + 900)); shape(`M${x},${y} l${w},0`, null, 'rgba(255,255,255,.55)', 8 + i % 3 * 4); } };

/* land along the way: cards repeat with the ground they stand on */
function along(x0, x1, t, side, skip) {
  const I = [], put = (i, z, fn, s = 1, o) => { const x = i; if (x > x0 && x < x1 && !(skip && x > skip[0] - 330 && x < skip[1] + 330)) I.push(card(x, z, s, fn, o)); };
  for (let i = floor(x0 / 1000); i <= x1 / 1000; i++) {
    const X = i * 1000, r = rnd(i), m = ((i % 3) + 3) % 3, c = r > .5 ? LEAF : LEAF2;
    put(X + 200 * r, 720 + 160 * r, m !== 1 ? tree(c) : m === 1 ? banner(TENTS[((i % 2) + 2) % 2], KEEPSAKE[((i >> 1) % 3 + 3) % 3]) : pine(c), 1, { shade: true, crown: m !== 1 ? [640, 300] : null }); put(X + 520, 1500 + 500 * r, m === 1 ? tent(TENTS[((i >> 1) % 3 + 3) % 3], t) : tree(c, 1.1), 1.15, { shade: true }); put(X + 760, 560, m === 2 ? barrel : fence, 1, { shade: true }); put(X + 300, 2600 + 700 * r, pine(LEAF2), 1.4); put(X + 800, 3300, tree(LEAF, 1.2), 1.3);
    if (side === 'both') { put(X + 480, -760 - 160 * r, m === 1 ? tree(LEAF2) : m === 2 ? banner(TENTS[2], KEEPSAKE[1]) : pine(LEAF), 1, { shade: true }); put(X + 60, -1550 - 300 * r, m === 0 ? tent(TENTS[(i & 1)], t) : tree(LEAF, 1.1), 1.15, { shade: true }); put(X + 200, -580, m ? bush(LEAF) : barrel, 1, { shade: true }); put(X + 700, -2700, pine(LEAF2), 1.4); }
    else if (m !== 1) put(X + 420, -960, bush(c), .62);
  }
  return I;
}

/* ================= the film ================= */
const TA = 3.5, TB = TA + 3.5, TC = TB + 2.7, TD = TC + 2.9, TE = TD + 5.6;
const hopY = (d, x0, len, h) => { const k = (d - x0) / len; return k > 0 && k < 1 ? { y: 4 * h * k * (1 - k), k } : { y: 0, k: 0 }; };
function runner(look, kind, x, z, o = {}) {
  const d = x + (o.off ?? 0); let q = run(d / RUN.D, kind, o.front), y = 0; for (const h of o.hops ?? []) { const j = hopY(x, ...h); if (j.k) { q = leap(q, j.k, wr(h[0] / RUN.D + (o.off ?? 0) / RUN.D) > .5 ? 1 : 0); y = j.y; } }
  return [who({ look, x, z, y, pose: q, ...o.fig }), ...dust(x, z, d, o.hops)];
}
const FAT = { sx: 1.16, sy: .92 }, TALL = { sx: .96, sy: 1.05 };
/* 1: a quiet mate in front of the castle, then the gate goes up */
function shotA(t) {
  setCam({ x: 1500, z: 0, yaw: -PI / 2, h: 640, hor: 900 - 20 * sm(0, 3, t), f: FF * (1 + .05 * sm(0, 2.4, t)), sun: 900 });
  const up = io(clamp((t - .75) / .7)), go = 2.72, d = t < go ? 0 : V * .92 * ((t - go) < .3 ? (t - go) ** 2 / .6 : t - go - .15), look = sm(1.75, 2.0, t) - sm(2.18, 2.36, t), fear = sm(2.2, 2.34, t), jump = clamp((t - 2.34) / .34), ju = 4 * 90 * jump * (1 - jump), b = 5 + 5 * sin(t * 3.4), blink = abs(t - 1.1) < .07 || abs(t - .35) < .06;
  const st = stand(b), sip = sm(.25, .6, t) * (1 - sm(1.35, 1.6, t)); st.arms.L = { p: MF(1, 10 + 22 * sip), mate: true, tip: -.03 }; st.head = .05 * sin(t * 1.7); if (fear) { st.arms.R = { p: mix(st.arms.R.p, [[-80, -489, 0], [-150, -540, 10], [-205, -616, 40]], fear), hand: 'open' }; st.arms.L.p = mix(st.arms.L.p, MF(1, 60), fear); }
  const q = d ? mix(st, run(d / RUN.D + .3, 'mate', true), sm(0, .22, t - go)) : st; if (d) q.arms = t - go > .1 ? run(d / RUN.D + .3, 'mate', true).arms : st.arms;
  const kx = i => -2230 + max(0, t - 1.45 - i * .16) * 1150, kn = [[K1, 'flask', 0, {}], [K2, 'sword', -270, FAT], [K3, 'shield', 262, TALL]].map(([l, k, z, s], i) => { const x = kx(i), m = t - 1.45 - i * .16; return who({ look: l, x, z: -520 + z * (1 + .25 * sm(0, 1, m)), pose: m > 0 ? run(x / RUN.D + i * .37, k, true) : { ...run(.17, k, true), feet: stand().feet, lean: .05, drop: 0 }, face: m > 0 ? SHOUT : ANGRY, ...s }); });
  const I = [card(-2300, -520, 1, castle(t), { shade: true, ext: [1700, 2750], wall: 1130, noSpot: true }), card(-2190, -520, 1, portcullis(up), { bare: true }), ...kn, who({ x: d, z: 270 + d * .05, y: ju, pose: q, head: -2.3 * look, face: fear ? { ...SCARED, hat: 40 * sin(PI * jump) } : { lid: blink ? 1 : .2, smile: true, gx: .5 * sip - .9 * look, gy: .5 * sip } })];
  [[-1500, 760, tree(LEAF)], [-900, 1250, tent(TENTS[1], t)], [-2100, 1300, pine(LEAF2)], [-700, -1250, tree(LEAF2)], [-1500, -1750, pine(LEAF)], [-300, 640, bush(LEAF)], [-1150, -1010, banner(TENTS[0], KEEPSAKE[0])], [-1150, 420, banner(TENTS[2], KEEPSAKE[1])], [100, -700, barrel], [-120, -900, hay], [-2900, 2300, tree(LEAF, 1.3)], [-3000, -2600, pine(LEAF2)]].forEach(([x, z, f]) => I.push(card(x, z, 1, f, { shade: true })));
  picture(t, I, { far: 5600, shake: t > .75 && t < 1.5 ? 3 : t > go + .5 ? 4 : 0, front() { const [hx, hy, k] = P(kx(0), 1150, -520); if (t < 3.05) bubble(400, 330, hx + 20, hy + 6, ['¡ALTO AHÍ, DON!'], t - 1.62, 92); } });
}
/* 2: from the side */
function shotB(t) {
  const X = 20000 + V * t, hx = 20000 + V * 1.55; setCam({ x: X - 60 + 90 * sin(t * .9), z: -1720, yaw: -14 * D, h: 520, hor: 1020, sun: 900, len: .78 }); K.x += 1720 * Math.tan(14 * D); const H1 = [[hx, V * .5, 215]], gap = 60 * sin(t * 2.1);
  const back2 = sm(.55, .8, t) - sm(1.25, 1.5, t) + sm(2.45, 2.7, t);
  const I = [...along(X - 4200, X + 5200, t, 'one'), card(hx + V * .25, 0, 1, hay, { shade: true }),
    ...runner(ANS, 'mate', X + 400, 0, { hops: H1, fig: { head: -.95 * back2, face: { ...SCARED, gx: -.7 * back2 + .2 } } }), ...runner(K1, 'flask', X - 50 + gap, 70, { off: 300, hops: H1, fig: { face: SHOUT } }), ...runner(K3, 'shield', X - 400 + gap * .4, 130, { off: 90, hops: H1, fig: { face: { ...SHOUT, gx: .3 }, ...TALL } }), ...runner(K2, 'sword', X - 700 - gap, -40, { off: 480, hops: H1, fig: { face: { gx: .5 }, ...FAT } })];
  picture(t, I, { par: X, shake: 2.5, front() { lines(t); const [x, y, k] = P(X + 400, hopY(X + 400, ...H1[0]).y, 0); sweat(x, y, k, t); } });
}
/* 3: they come towards us */
function shotC(t) {
  const X = 40000 + V * t; setCam({ x: X + 1300 - 60 * t, z: 40, yaw: -PI / 2, h: 700 + 40 * sin(t), hor: 740, sun: 880 }); const lk = sm(.7, .95, t) - sm(1.5, 1.75, t), z = 40 * sin(t * 1.6), near = 70 * t;
  const I = [...along(X - 7500, X + 1400, t, 'both'), card(X - 8200 - V * t * .4, -300, 1.5, castle(t), { ext: [1700, 2750] }),
    ...runner(ANS, 'mate', X, z, { front: true, fig: { head: 1.15 * lk, face: { ...SCARED, gx: .8 * lk } } }), ...runner(K1, 'flask', X - 640 + near, -400, { off: 260, front: true, fig: { face: SHOUT } }), ...runner(K2, 'sword', X - 780 + near, 440, { off: 500, front: true, fig: { face: {}, ...FAT } }), ...runner(K3, 'shield', X - 1500 + near, -130 + 500 * .2, { off: 90, front: true, fig: { face: SHOUT, ...TALL } })];
  picture(t, I, { par: 900, far: 4600, shake: 3, front() { const [x, y, k] = P(X, 0, z); sweat(x, y, k, t); at(x + 240 * k, y, 0, [-1, 1], () => sweat(0, 0, k, t + .3)); } });
}
/* 4: the river. Three get across. */
function shotD(t) {
  const R0 = 60000, R1 = R0 + 640, x = off => R0 - 640 + V * (t - off); setCam({ x: R0 + 40 + 330 * io(clamp(t / 1.5)) + 300, z: -1860, yaw: -8 * D, h: 600, hor: 930, sun: 900, len: .7 });
  const J = [[R0 - 70, 800, 270]], I = [...along(R0 - 3600, R0 + 5200, t, 'one', [R0 - 120, R1 + 120])], xs = [x(0), x(.42), x(.72)];
  I.push(...runner(ANS, 'mate', xs[0], 0, { hops: J, fig: { face: SCARED, head: -.3 } }), ...runner(K1, 'flask', xs[1], 60, { off: 200, hops: J, fig: { face: SHOUT } }), ...runner(K3, 'shield', xs[2], 130, { off: 420, hops: J, fig: { face: SHOUT, ...TALL } }));
  const f = x(1.16), tj = (f - (R0 - 60)) / V, WT = -110; let sp = -1;
  if (tj < 0) I.push(...runner(K2, 'sword', f, -30, { off: 100, fig: { face: { gx: .4 }, ...FAT } }));
  else { const x2 = R0 - 60 + 620 * (1 - Math.exp(-tj * 1.9)), y = 760 * tj - 1500 * tj * tj, q = run(tj * 4.2 + .1, 'sword', false); q.lean = -.1 - .3 * tj; q.arms.L = { p: [[80, -489, 0], [140, -560, 20], [160, -650 + 30 * sin(t * 40), 30]], hand: 'open' }; sp = (t - 1.16 - (R0 - 60 - (R0 - 640)) / V) - .63; if (y > -1300) I.push(who({ look: K2, x: x2, z: -30, y, pose: q, face: { gy: .7, brow: 14, rot: .5 }, clip: WT, ...FAT })); if (y < 0) I[I.length - 1].noShade = true;
    if (sp > 0) I.push(card(R0 - 60 + 620 * .7, -64, 1, () => { const a = clamp(sp / .9), w = 90 + 190 * a ** .6; g.globalAlpha = 1 - a * a; [[w + 34, 40, '#8fd0ff'], [w, 28, C.white], [w - 46, 15, '#1f8bff']].forEach(([x, y, c]) => shape(ell(0, 0, x, y), c)); [-1, -.55, -.1, .4, .85].forEach((k, i) => shape(ell(k * w, -10 - 16 * (1 - a), 30 + 12 * (i % 2)), C.white)); g.globalAlpha = 1; }, { y: WT, puff: true }));
    if (sp > 0 && sp < .9) I.push(card(R0 - 60 + 620 * .7, -60, 1, () => { for (let i = 0; i < 15; i++) { const a = -PI / 2 + (i - 7) * .13, v = 1000 + 620 * rnd(i), px = cos(a) * v * sp, py = sin(a) * v * sp + 1500 * sp * sp; if (py < 40) shape(ell(px, py, (46 - i % 4 * 8) * (1 - sp * .7), (58 - i % 4 * 9) * (1 - sp * .7)), i % 3 ? '#1f8bff' : '#8fd0ff'); } }, { y: WT })); }
  picture(t, I, { par: R0 + 200 * t, river: [R0, R1, t], shake: sp > 0 ? 10 * Math.exp(-sp * 7) : 1.5, front() { if (sp > .1) { const [px, py] = P(R0 + 400, -60, -30); g.save(); const a = clamp((sp - .1) / .2); g.font = '700 190px Barlow'; g.textAlign = 'center'; at(px + 40, py - 560, -.06, back(a), () => { shape(new Path2D(), null); g.lineJoin = 'round'; g.strokeStyle = C.white; g.lineWidth = 34; g.strokeText('¡PLAF!', 0, 0); g.fillStyle = '#1f6bff'; g.fillText('¡PLAF!', 0, 0); }); g.restore(); } } });
}
/* 5: all they wanted was to bring him his thermos */
function shotE(t) {
  setCam({ x: 80000 - 110 + 50 * sm(1, 5, t), z: -1640, yaw: 0, h: 580, hor: 1010, f: FF * (1 + .09 * sm(1.2, 5, t)), sun: 930 }); const X = 80000, calm = sm(2.55, 2.85, t), pant = (1 - calm) * sin(t * 15), D0 = V * .75;
  const arrive = (x, t0, look, kind, z, s, rest, turn, face) => { const a = t0 - t, T = .5; let q, px = x, y = 0; const over = t - t0 + T; const dd = a > T ? (a - T) * D0 + D0 * T / 2 : a > 0 ? D0 * a * a / (2 * T) : 0; px = x - dd; const m = sm(-.42, .06, t - t0), r = run((px - x) / RUN.D + .17, kind); q = dd ? mix(r, rest, m) : mix(r, rest, 1); if (m > .55) q.arms = rest.arms; q.lean = lerp(r.lean, rest.lean, m) - .32 * sin(PI * clamp((t - t0 + .42) / .6)); return [who({ look, x: px, z, pose: q, heading: 0, turn: lerp(82, turn, m) * D, face, ...s }), ...(a > .1 ? dust(px, z, px - x + 90000) : [])]; };
  const b = (o) => 4 + 4 * sin(t * 3 + o), joy = calm * abs(sin(t * 6)) * 16;
  const s1 = stand(b(0)); const ex = sm(1.35, 1.65, t); s1.arms.R = { p: mix([[-80, -489, 0], [-112, -405, 20], [-104, -396, 112]], [[-80, -489, 0], [-96, -446, 82], [-84, -470, 172]], ex), hold: HOLD, tip: 0 }; s1.lean = .1 * ex; s1.flow = .15 + .5 * (1 - sm(1, 1.6, t));
  const down = (w = 0) => ({ p: [[-80, -489, 0], [-118, -402, 0], [-128, -310, 26]], tool: sword, dir: [-.1, .5, .86] });
  const s3 = stand(b(1)); s3.arms.R = down(); s3.arms.L = { p: [[80, -489, 0], [122, -408, 20], [138, -392, 100]], hand: 'fist' }; const s2 = stand(b(2)); s2.lean = .12;
  const wet = () => { at(6, -905, .06 * sin(t * 9), 1, () => { const p = new Path2D('M-120,0 C-70,-64 40,-60 90,-10 L150,-52 L142,48 L90,14 C40,58 -70,58 -120,0 Z'); vol(p, '#ff8a2b', '#e0621a', '#ffc08a', 20, 6); if (!MODE) { shape(ell(-76, -10, 15), C.white); shape(ell(-79, -10, 7), C.ink); line('M-36,-34 q18,34 0,66', '#e0621a', 7); } }); if (!MODE) for (let i = 0; i < 7; i++) { const u = wr(t * 1.5 + i * .37); shape(ell(-110 + i * 37, -640 + 60 * (i % 3) * 4 + 380 * u * u, 9, 14), `rgba(31,139,255,${1 - u})`); } };
  const a0 = stand(20 * (1 - calm) + 7 * pant + b(.5) * calm); a0.lean = .3 * (1 - calm) + .03 * pant; a0.arms.L = { p: mix(MS(1, -22 + 6 * pant), MS(1, 18), calm), mate: true, tip: -.03 }; a0.arms.R = { p: mix([[-80, -489, 0], [-118, -410, 30], [-96, -330, 82]], [[-80, -489, 0], [-111, -400, -8], [-122, -306, 14]], calm) }; a0.head = .05 * calm * sin(t * 6);
  const see = sm(.55, .75, t) * (1 - calm), I = [...along(X - 2600, X + 2600, t, 'one').filter(i => abs(i.x - X - 330) > 420 || i.z > 1200), card(X + 470, 700, 1.3, tree(LEAF), { shade: true, crown: [640, 300] }), card(X - 1500, 5200, 1.1, castle(t)),
    ...arrive(X - 150, 1.15, K1, 'flask', 0, {}, s1, 66, t < 1.4 ? {} : calm ? { smile: true, lid: abs(t - 3.9) < .08 ? 1 : .1, brow: 8 } : { open: t < 2.3 ? .35 + .3 * abs(sin(t * 13)) : 0, brow: 12 }),
    ...arrive(X - 390, 1.5, K3, 'shield', 420, TALL, s3, 40, calm ? { smile: true, brow: 6 } : { gx: .3 }), ...arrive(X - 470, 2.35, K2, 'sword', -60, { ...FAT, extra: wet }, { ...s2, arms: { R: down(), L: s2.arms.L } }, 40, { gx: .4, brow: 10, rot: .3 }),
    who({ x: X + 330, z: 0, y: joy, pose: a0, turn: -74 * D, face: calm ? { smile: true, lid: 1, brow: 12 } : { ...SCARED, open: .5 + .3 * abs(pant), gx: -.4 * see, brow: 10 + 14 * see } })];
  picture(t, I, { par: 3000, far: 4200, front() { const [hx, hy, k] = P(X - 150, 1000, 0), [ax, ay] = P(X + 330, 935, 0); if (t < 2.95) bubble(400, 400, hx + 10, hy - 20, ['¡SE OLVIDÓ', 'EL TERMO!'], t - 1.55, 96); else bubble(640, 400, ax + 10, ay - 20, ['¡GRACIAS, CHE!'], t - 3.0, 92); if (!calm) sweat(ax + 260 * k, ay + 940 * k, k * .9, t); } });
}
window.land = { K1, K2, K3, FAT, TALL, castle, tree, pine, bush, tent, banner, hay, barrel, fence, rock, LEAF, LEAF2, TENTS, KEEPSAKE, outlined };      // for the style board (style.js)
const SHOTS = [[0, TA, shotA], [TA, TB, shotB], [TB, TC, shotC], [TC, TD, shotD], [TD, TE, shotE]];
window.scene = {
  draw(t) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; MODE = null; const s = SHOTS.find(s => t < s[1]) ?? SHOTS[4]; s[2](t - s[0]); },
  DUR: TE, ready: document.fonts.load('700 200px Barlow'), song: 'chase', at: { gate: .75, go: 2.7, splash: TC + 1.16 + 580 / V + .63, calm: TD + 2.55, end: TE },
  sheet: [.4, 1.2, 1.95, 2.45, 3.1, TA + .3, TA + 1.0, TA + 1.8, TA + 2.3, TA + 3.1, TB + .3, TB + 1.2, TB + 2.2, TC + .4, TC + .75, TC + 1.1, TC + 1.8, TC + 2.3, TC + 2.7, TD + .4, TD + 1.0, TD + 1.9, TD + 2.6, TD + 3.3, TD + 4.8],
  cues: [['boom_2', .78, .22], ['suspense_1', 1.5, .1, 1.2], ['pop_2', 1.62, .4], ['huh_cat_1', 2.2, .22], ['swish_1', 2.36, .4], ['whoosh_2', TA - .32, .5], ['swish_1', TA + 1.5, .4], ['body_thud_1', TA + 2.04, .3], ['whoosh_5', TB - .15, .4], ['whoosh_2', TC - .15, .4], ['swish_1', TC + .4, .5], ['swish_1', TC + .82, .35], ['swish_1', TC + 1.1, .35], ['whoosh_5', TD - .2, .35], ['pop_2', TD + 1.55, .4], ['ding_2', TD + 1.65, .35], ['correct_1', TD + 2.7, .22], ['pop_2', TD + 3.0, .4]],
};
}
