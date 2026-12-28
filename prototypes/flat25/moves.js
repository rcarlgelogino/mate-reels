/* Don Anselmo, full body: idle, walk, jump, run. Loads after scene.js and reuses its drawing helpers, props and head.
   Feet never slide: the ground speed comes from the stride length of each gait. */
{
const POP = { skin: '#f0875c', skinL: '#ffb28c', skinD: '#cf5f3a', hair: '#2a1c63', hairL: '#5f45e6', ink: '#2a1c63', knit: '#10d3c4', knitS: '#0bb5ad', faja: '#ff2e8c', pants: '#6d3dff', pantsS: '#5428d9', shoe: '#ff4b2b', sole: '#fff6e0' };
Object.assign(C, POP);
const SETS = {
  idle: { bg: ['#ff5fa2', '#ff86b0'], hill: ['#ff3f8e', '#ffd21f'], tile: ['#ffe14d', '#ffcf1a'], word: '¡Hola!', a: { a: '#10c9b8', l: '#7df3e6', o: '#0a9488' }, b: { a: '#ff7a2f', l: '#ffc08a', o: '#d9541a' } },
  walk: { bg: ['#ffc814', '#ffdf5a'], hill: ['#ff9d1c', '#ff6a3d'], tile: ['#3fe0a5', '#23cc90'], word: 'CAMINA', a: { a: '#ff3f8e', l: '#ff9cc6', o: '#cf1f69' }, b: { a: '#3b7bff', l: '#a3c4ff', o: '#2257cc' } },
  jump: { bg: ['#ff4d8d', '#ff8a7a'], hill: ['#e0267a', '#8a3dff'], tile: ['#ffd84a', '#ffc21a'], word: 'SALTA', a: { a: '#10c9b8', l: '#7df3e6', o: '#0a9488' }, b: { a: '#ff7a2f', l: '#ffc08a', o: '#d9541a' } },
  run: { bg: ['#1f6bff', '#4fb4ff'], hill: ['#1547d6', '#00c2d9'], tile: ['#ff7a59', '#ff6442'], word: 'CORRE', a: { a: '#ffc814', l: '#fff0a0', o: '#d99a00' }, b: { a: '#ff3f8e', l: '#ff9cc6', o: '#cf1f69' } },
};
const { sin, cos, PI, floor, abs, min, max, hypot } = Math, TAU = PI * 2;

/* ---------- rig: origin of the upper body is the waist, HIP below it, ankles 55 above the ground ---------- */
const HIP = 90, ANK = 450, ROOT = 505, L1 = 205, L2 = 205;
function ik(hx, hy, ax, ay, side) {
  let dx = ax - hx, dy = ay - hy, d = hypot(dx, dy); const m = min(d, L1 + L2 - 2); dx *= m / d; dy *= m / d;
  const q = (L1 * L1 - L2 * L2 + m * m) / (2 * m), h = Math.sqrt(max(0, L1 * L1 - q * q)) * side;
  return [hx + dx * q / m + dy / m * h, hy + dy * q / m - dx / m * h, hx + dx, hy + dy];
}
function leg(l, far, front) {
  const col = far ? C.pantsS : C.pants, [kx, ky, ax, ay] = ik(l.hx, HIP, l.x, l.y, l.side ?? 1);
  shape(`M${kx},${ky} L${ax},${ay}`, null, far ? C.skinD : C.skin, 62);
  at(ax, ay, l.r || 0, 1, () => {
    if (front) { shape('M-66,38 C-78,-48 78,-48 66,38 Z', C.shoe); shape(box(-72, 32, 144, 23, 11), C.sole); }
    else { shape('M-52,-34 L34,-32 C92,-22 134,4 136,36 L-58,36 C-66,8 -64,-20 -52,-34 Z', C.shoe); shape(box(-62, 32, 204, 23, 11), C.sole); }
  });
  const cx = lerp(kx, ax, .42), cy = lerp(ky, ay, .42);                      // wide gaucho trousers, gathered below the knee
  shape(`M${l.hx},${HIP} Q${kx},${ky} ${cx},${cy}`, null, col, 158); shape(`M${lerp(kx, ax, .3)},${lerp(ky, ay, .3)} L${cx},${cy}`, null, col, 172);
}
function arm(a, far) {                                                        // angles: 0 = hanging, + = forwards / outwards
  const ex = a.sx + sin(a.a) * 150, ey = a.sy + cos(a.a) * 150, w = a.a + a.b, hx = ex + sin(w) * 150, hy = ey + cos(w) * 150;
  if (a.mate) at(hx + 6, hy + 34, a.level || 0, .74, () => PROPS.mate({ a: '#14a86f', l: '#5fe0ab', o: '#0a7a4e' }));
  shape(`M${a.sx},${a.sy} Q${ex + (ex - (a.sx + hx) / 2) * .55},${ey + (ey - (a.sy + hy) / 2) * .55} ${hx},${hy}`, null, C.knitS, 112);
  if (a.open) at(hx, hy, PI - w + (a.open > 0 ? 0 : 0), [a.open * .78, .78], palm); else at(hx + sin(w) * 26, hy + cos(w) * 26, -w * .5, .76, () => fist(false));
}
const FACE = { t: 0, smile: .8, open: 0, lidL: .16, lidR: .16, yaw: 0, pitch: 0, tilt: 0, nod: 0, gx: 0, gy: 0, browL: [26, .12, 28], browR: [26, .12, 28], sway: 0 };
function man(q) {
  g.save(); const s = q.sq || 0; g.scale(1 + s * .55, 1 - s); g.translate(q.dx || 0, -ROOT + q.bob - (q.up || 0));
  const front = q.view === 'front';
  g.save(); if (!front) { g.translate(0, HIP); g.rotate(q.lean); g.translate(0, -HIP); arm(q.arms[1], true); } g.restore();
  leg(q.legs[1], !front, front); if (front) leg(q.legs[0], false, true);
  g.translate(0, HIP); g.rotate(q.lean); g.translate(0, -HIP);
  shape('M-268,-20 L268,-20 L250,110 C236,176 60,184 0,150 C-60,184 -236,176 -250,110 Z', C.pants);
  if (!front) { g.save(); g.translate(0, HIP); g.rotate(-q.lean); g.translate(0, -HIP); leg(q.legs[0], false, false); g.restore(); }
  at(0, 0, 0, [.7, 1], () => { shape(BODY, C.knit); if (!MODE) shape(band(-18, 64), C.faja); });
  if (!front && !MODE) shape('M-210,60 L-250,150 L-214,146 L-196,176 L-168,66 Z', C.faja);                       // loose end of the sash
  at((front ? 0 : 26) + (q.hx || 0), -175 + (q.hy || 0), 0, .84, () => { g.translate(0, 175); head({ ...FACE, ...q.face }, 0); });
  if (front) q.arms.forEach((a, i) => at(0, 0, 0, [i ? 1 : -1, 1], () => arm(a))); else arm(q.arms[0]);
  g.restore();
}

/* ---------- gaits ---------- */
const GAIT = { walk: { T: .92, S: .6, A: 165, L: 95, off: .65 }, run: { T: .52, S: .32, A: 238, L: 235, off: 1.15 } };
const speed = n => 2 * GAIT[n].A / (GAIT[n].S * GAIT[n].T);
function foot(n, u) {
  const { S, A, L, off } = GAIT[n]; u = (u % 1 + 1) % 1; let x, r, lift = 0, w = 1, px;
  if (u < S) { const k = u / S; x = A - 2 * A * k; r = k < .22 ? lerp(-.42, 0, k / .22) : k > .6 ? off * Math.pow((k - .6) / .4, 1.4) : 0; }
  else { const k = (u - S) / (1 - S), e = k * k * (3 - 2 * k); x = lerp(-A, A, e); r = k < .3 ? lerp(off, off * 1.25, k / .3) : lerp(off * 1.25, -.42, io((k - .3) / .7)); lift = sin(PI * Math.pow(k, .85)) * L; }
  px = r > 0 ? 134 : -56;                                                     // roll over toe or heel
  return { x: x + px - (px * cos(r) - 55 * sin(r)), y: 55 - (px * sin(r) + 55 * cos(r)) - lift, r };
}
function gait(n, t) {
  const G = GAIT[n], u = t / G.T, run = n === 'run', bob = run ? -30 + 48 * cos(TAU * 2 * (u - .17)) : 20 + 17 * cos(TAU * 2 * (u - .1)), lag = cos(TAU * 2 * (u - .32));
  const legs = [0, .5].map((o, i) => { const f = foot(n, u + o); return { hx: i ? 52 : -46, x: f.x + (i ? 44 : -44), y: ANK + f.y - bob, r: f.r }; });
  const sw = sin(TAU * (u + .25)), blink = abs((t + .4) % 1.7 - .1) < .07 ? 1 : 0;
  const arms = run
    ? [{ sx: -96, sy: -120, a: -sw * 1.05 - .15, b: 1.65 }, { sx: 176, sy: -110, a: .95 + lag * .05, b: .75 - lag * .05, mate: 1, level: -.22 + lag * .06 }]
    : [{ sx: -110, sy: -110, a: -sw * .62, b: .28 + max(0, -sw) * .4 }, { sx: 176, sy: -100, a: sw * .62, b: .28 + max(0, sw) * .4 }];
  const face = run
    ? { yaw: 1.35, tilt: -.1 + lag * .02, nod: lag * 14, open: .55 + .25 * lag, smile: .9, lidL: .02, lidR: .02, gx: .55, browL: [40, .2, 34], browR: [40, .2, 34], sway: lag * .22, pitch: -.1 }
    : { yaw: 1.25, tilt: .02 + sin(TAU * u) * .035, nod: lag * 11, smile: 1, lidL: max(.24, blink), lidR: max(.24, blink), gx: .4, sway: lag * .1 };
  return { view: 'side', bob, lean: run ? .25 + lag * .02 : .05 + sin(TAU * 2 * u) * .012, legs, arms, face, hy: lag * (run ? 9 : 5), hx: run ? 26 : 0 };
}
/* jump: crouch, launch, hang, land. h = height, star = arms and legs spread in the air */
const JT = 1.2, CR = .34, AIR = .62;
const HOPS = [[330, 0], [380, 0], [470, 1]];
function jump(t) {
  const n = min(2, floor(t / JT)), u = t - n * JT, [h, star] = HOPS[n], air = u > CR && u < CR + AIR, k = clamp((u - CR) / AIR), up = air ? h * 4 * k * (1 - k) : 0, top = air ? sin(PI * k) : 0;
  const cr = u < CR ? sin(clamp(u / CR) * PI * .5) * (1 - clamp((u - CR + .07) / .07)) : u > CR + AIR ? Math.exp(-(u - CR - AIR) * 11) * cos((u - CR - AIR) * 17) : 0;
  const bob = 150 * max(cr, -.12), sq = cr * .07 - (air ? .1 * max(0, 1 - k * 3.2) + .05 * max(0, k * 3 - 2) : 0);
  const spread = star * top * 170, tuck = (1 - star) * top * 150, wide = 118;
  const legs = [-1, 1].map(s => ({ hx: s * 104, x: s * (wide + spread + cr * 16), y: ANK - bob - tuck - spread * .35 + (air ? (k < .25 || k > .85 ? 0 : 0) : 0), r: s * (spread * .0028), side: s * (star && air ? .35 : 1) }));
  const raise = air ? lerp(1.2, 2.55 - star * .35, out(clamp(k * 3))) - (k > .75 ? (k - .75) * 2.4 : 0) : lerp(.38, -.05, clamp(cr)) + max(0, -cr) * .8;
  const arms = [0, 1].map(() => ({ sx: 196, sy: -120, a: raise, b: air ? .12 : .25 + cr * .5, open: air ? 1 : 0 }));
  const vy = air ? 1 - 2 * k : 0;
  const face = { smile: 1, open: air ? .9 : .12, lidL: air ? 0 : .2 + max(0, cr) * .55, lidR: air ? 0 : .2 + max(0, cr) * .55, nod: vy * 16 + cr * 26, sway: -vy * .12, pitch: air ? -.3 * vy : .35 * cr, gy: cr > .3 ? -.3 : 0, browL: air ? [58, .16, 40] : [14 - cr * 20, .05, 22], browR: air ? [58, .16, 40] : [14 - cr * 20, .05, 22] };
  return { view: 'front', bob, up, sq, lean: 0, legs, arms, face, hy: cr * 26 };
}
function idle(t) {
  const pop = clamp(t / .5), sq = pop < 1 ? 0 : 0, b = sin(t * 5) * 6, wv = clamp((t - .55) / .3), a = lerp(.3, 2.35, io(wv));
  return { view: 'front', bob: 6 + b, sq: sq - .012 * sin(t * 5) + (t < .9 ? Math.exp(-t * 6) * cos(t * 20) * .3 : 0), lean: 0, legs: [-1, 1].map(s => ({ hx: s * 104, x: s * 118, y: ANK - 6 - b, r: 0, side: s })),
    arms: [{ sx: 196, sy: -120, a: .42, b: -.5 }, { sx: 196, sy: -120, a, b: wv > .5 ? .25 + sin(t * 13) * .34 : .1, open: wv > .5 ? 1 : 0 }],
    face: { smile: 1, open: t > .7 && t < 1.7 ? .5 + .4 * sin(t * 17) : 0, tilt: .05 * io(wv), yaw: .15 * wv, sway: sin(t * 5) * .06, lidL: t > 1.95 && t < 2.1 ? 1 : .12, lidR: t > 1.95 && t < 2.1 ? 1 : .12 } };
}

/* ---------- world ---------- */
const TILE = 300, SC = .86;
function world(set, t, vx, big) {
  const X = vx * t; cam = { x: X, h: 700, d: 2000, fy: 1500 }; cam.H0 = cam.fy - F * cam.h / cam.d;
  g.fillStyle = grad(0, 1200, ...set.bg); g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, 700); g.rotate(t * .12); g.fillStyle = 'rgba(255,255,255,.13)';                         // slow pop-art rays
  for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(-190, -1700); g.lineTo(190, -1700); g.fill(); } g.restore();
  const k = clamp((t - .06) / .4), e = back(k); g.textAlign = 'center'; g.lineJoin = 'round'; g.letterSpacing = '4px'; g.font = '700 200px Barlow';
  const fs = min(1.75, 960 / g.measureText(set.word).width);
  at(W / 2, 390, -.03, fs * max(.001, e), () => { g.fillStyle = g.strokeStyle = set.hill[1]; g.lineWidth = 14; g.strokeText(set.word, 5, 9); g.fillText(set.word, 5, 9); g.fillStyle = g.strokeStyle = C.white; g.lineWidth = 6; g.strokeText(set.word, 0, 0); g.fillText(set.word, 0, 0); });
  shape(wave(1090, 70, 150, 1.2, X * .12, 0), set.hill[0]); shape(wave(1190, 52, 118, 3.1, X * .24, 0), set.hill[1]);
  // checked ground
  const z1 = 1500, z0 = -1000, half = 2400, i0 = floor((X - half) / TILE), i1 = floor((X + half) / TILE); quad([[X - half, 0, z1], [X + half, 0, z1], [X + half, 0, z0], [X - half, 0, z0]], set.tile[0]);
  for (let i = i0; i <= i1; i++) for (let j = 0; j * TILE < z1 - z0; j++) if ((i + j) & 1) { const a = z0 + j * TILE, b = min(z1, a + TILE); quad([[i * TILE, 0, a], [(i + 1) * TILE, 0, a], [(i + 1) * TILE, 0, b], [i * TILE, 0, b]], set.tile[1]); }
}
const NAMES = ['termo', 'yerba', 'pava', 'azucar', 'factura', 'alfajor', 'mate'];
function row(set, z, gap, s, off, sh = off * 90) {                                            // things passing by at one depth
  const span = (z + cam.d) * .5 + 400; for (let i = floor((cam.x - span) / gap); i * gap < cam.x + span; i++) {
    const n = NAMES[((i * 5 + off) % 7 + 7) % 7], x = i * gap + sh, [px, py, k] = proj(x, 0, z);
    shape(ell(px, py, 130 * k * s, 26 * k * s), 'rgba(40,20,90,.18)'); at(px, py, 0, k * s, () => PROPS[n](((i + off) & 1) ? set.a : set.b));
  }
}
function puffs(list, t, col = '#fff') { for (const [t0, x, dir, s] of list) { const a = (t - t0) / .42; if (a <= 0 || a >= 1) continue; for (let i = 0; i < 3; i++) { const [px, py, k] = proj(x + dir * (40 + i * 46) * out(a), (14 + i * 20) * a, -10); shape(ell(px, py - 10, (34 - i * 6) * s * k * sin(PI * Math.pow(a, .6))), col); } } }
function sticker(q, x = 0) {
  const [px, py, k] = proj(cam.x + x, 0, 0), up = (q.up || 0) * SC, sh = clamp(1 - up / 900, .4, 1);
  shape(ell(px, py + 4, 250 * k * sh, 40 * k * sh), 'rgba(40,20,90,.28)');
  at(px, py, 0, k * SC, () => { MODE = { col: C.white, grow: 17 }; man(q); MODE = null; man(q); });
}
const ACTS = {
  idle(t) { world(SETS.idle, t, 0); row(SETS.idle, 620, 860, 1.25, 1, 430); sticker(idle(t)); },
  walk(t) {
    const v = speed('walk') * SC; world(SETS.walk, t, v); row(SETS.walk, 700, 640, 1.25, 2); sticker(gait('walk', t)); row(SETS.walk, -640, 1150, .8, 4);
  },
  jump(t) {
    world(SETS.jump, t, 0); row(SETS.jump, 620, 860, 1.25, 3, 430);
    for (let n = 0; n < 3; n++) { const a = (t - n * JT - CR - AIR) / .45; if (a > 0 && a < 1) { const [px, py] = proj(0, 0, 0); g.globalAlpha = 1 - a; shape(ell(px, py + 6, 240 + 260 * out(a), 40 + 46 * out(a)), null, C.white, 16 * (1 - a)); g.globalAlpha = 1; } }
    const c = t - 2 * JT - CR; if (c > 0) for (let i = 0; i < 46; i++) {      // confetti on the big one
      const a = i * 2.4, r = 420 + (i * 97) % 520, x = W / 2 + cos(a) * r * out(clamp(c * 1.6)), y = 900 + sin(a) * r * out(clamp(c * 1.6)) + c * c * 620 - 120; at(x, y, a + c * (4 + i % 5), [1, cos(c * 9 + i)], () => shape(i % 3 ? box(-15, -9, 30, 18, 4) : ell(0, 0, 13), ['#ffe14d', '#10d3c4', '#ffffff', '#6d3dff', '#ff7a2f'][i % 5]));
    }
    sticker(jump(t));
    puffs([0, 1, 2].flatMap(n => [-1, 1].map(s => [n * JT + CR + AIR, s * 150, s, 1.3])), t);
  },
  run(t) {
    const v = speed('run') * SC; world(SETS.run, t, v); row(SETS.run, 700, 900, 1.25, 5);
    g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = 470 + i * 112 + (i * 53) % 60, w = 170 + (i * 71) % 190, x = W + 300 - ((t * (2300 + (i * 311) % 900) + i * 517) % (W + 900)); shape(`M${x},${y} L${x + w},${y}`, null, 'rgba(255,255,255,.75)', 9 + i % 3 * 5); }
    const G = GAIT.run, list = []; for (let i = 0; i < 16; i++) list.push([i * G.T / 2 + G.S * G.T * .5, (i * G.T / 2 + G.S * G.T * .5) * v - 60, -1, 1.15]); puffs(list, t);
    sticker(gait('run', t)); row(SETS.run, -640, 2300, .8, 1);
  },
};
const CUT = [['idle', 0], ['walk', 2.4], ['jump', 6.08], ['run', 9.75]], DUR2 = 13.4, WIPE = .42;
function draw2(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); let i = CUT.length - 1; while (CUT[i][1] > t) i--;
  const [n, t0] = CUT[i], u = t - t0;
  if (i && u < WIPE) {
    ACTS[CUT[i - 1][0]](t - CUT[i - 1][1]); const r = 1150 * io(u / WIPE);
    shape(ell(W / 2, 1000, r + 46), C.white); g.save(); g.clip(ell(W / 2, 1000, r)); ACTS[n](u); g.restore();
  } else ACTS[n](u);
}
const steps = (n, t0, t1) => { const r = []; for (let t = t0; t < t1; t += GAIT[n].T / 2) r.push(['pop_2', t + .02, n === 'run' ? .22 : .16, .12]); return r; };
const J = 6.08;
window.scene = {
  draw: draw2, DUR: DUR2, ready: document.fonts.load('700 200px Barlow'), tense: 0, happy: .05, acts: ACTS, CUT,
  sheet: [.05, .5, 1.3, 3.0, 3.12, 3.23, 3.35, 3.46, J + .3, J + .42, J + .65, J + .98, J + 3.05, 10.4, 10.47, 10.53, 10.6, 10.66, 11.2, 12.5].slice(0, 20),
  cues: [['pop_1', .02, .5], ['swish_1', .55, .35], ['whoosh_2', 2.35, .4], ...steps('walk', 2.8, 6), ['whoosh_5', 6.02, .4],
    ...[0, 1, 2].flatMap(n => [['swish_1', J + n * JT + CR, .5], ['body_thud_1', J + n * JT + CR + AIR, .4]]), ['party_horn_1', J + 2 * JT + CR, .3], ['whoosh_2', 9.7, .5], ...steps('run', 10.1, 13.2)],
};
}
