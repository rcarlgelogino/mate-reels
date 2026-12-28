/* Flat 2.5D scene: flat vector cards in a real perspective space (canvas 2D).
   World units: x right, y up, z away from the camera. The table top is y = 0,
   its far edge z = 0; the figure sits right behind it. draw(t) is a pure function of time. */
const W = 1080, H = 1920, F = 1600, DUR = 13.6;
const C = {
  dark: '#0b5a45', mid: '#138a66', ink: '#2c3a36',
  skin: '#d98e72', skinL: '#efb39c', skinD: '#c0705a',
  hair: '#7f6fae', hairL: '#b3a4dc', knit: '#ffbf3f', knitL: '#ffd980', knitD: '#e09a1c',
  frame: '#e8505b', white: '#ffffff', mint: '#cffdea', mintD: '#9fecd0', gold: '#ffc94a', goldD: '#d9962a',
};
const cv = document.getElementById('c'), g = cv.getContext('2d');

/* ---------- timing helpers ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const out = k => 1 - Math.pow(1 - k, 4);
const back = k => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);
const lin = k => k;
/* keyframes: [time, value, easing INTO this key, length of the move]; the value holds in between */
function key(t, ks) {
  let v = ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [at, to, e = io, d = .35] = ks[i];
    if (t < at) break;
    v = lerp(v, to, e(clamp((t - at) / d)));
  }
  return v;
}

/* ---------- drawing helpers ---------- */
let MODE = null;                       // {col, grow}: draw everything as one silhouette
function shape(d, fill, stroke, lw = 0) {
  const p = d instanceof Path2D ? d : new Path2D(d);
  g.lineJoin = g.lineCap = 'round';
  if (MODE) {
    if (fill) { g.fillStyle = MODE.col; g.fill(p); }
    const w = (stroke ? lw : 0) + MODE.grow * 2;
    if (w) { g.strokeStyle = MODE.col; g.lineWidth = w; g.stroke(p); }
    return;
  }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; }
  if (stroke && fill) { g.lineWidth = lw * 2; g.stroke(p); g.fillStyle = fill; g.fill(p); }  // outline sits outside
  else if (stroke) g.stroke(p);
  else { g.fillStyle = fill; g.fill(p); }
}
function ell(x, y, rx, ry = rx, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, 7); return p; }
function box(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
/* light rim: shape in the light tone, the same shape shifted inside it in the base tone */
function rim(d, light, base, dx, dy = 0, sx = 1) {
  const p = d instanceof Path2D ? d : new Path2D(d);
  shape(p, light); if (MODE) return;
  g.save(); g.clip(p); g.translate(dx, dy); g.scale(sx, 1); g.fillStyle = base; g.fill(p); g.restore();
}
function at(x, y, r, s, fn) { g.save(); g.translate(x, y); g.rotate(r); Array.isArray(s) ? g.scale(...s) : g.scale(s, s); fn(); g.restore(); }

/* ---------- camera: x, h = height, d = distance to the far table edge, fy = screen y of that edge ---------- */
let cam;
const proj = (x, y, z) => { const k = F / (z + cam.d); return [W / 2 + (x - cam.x) * k, cam.H0 - (y - cam.h) * k, k]; };
function setCam(t) {
  const K = (a, b, c, dd, e, f) => key(t, [[0, a], [0, a * 1, lin, .1], ...[b, c, dd, e, f].filter(Boolean)]);
  cam = {
    x: K(0, [2.75, 45, io, .5], [5.35, 0, io, .5], [7.9, 0, io, .8]),
    h: K(400, [2.75, 430, io, .5], [5.35, 520, io, .5], [7.9, 1080, io, .9]),
    d: K(1660, [.05, 1540, lin, 2.6], [2.75, 1230, io, .5], [3.3, 1180, lin, 1.9], [5.35, 1700, io, .5]),
    fy: K(1770, [2.75, 1610, io, .5], [5.35, 1560, io, .5], [6.42, 1880, out, .16], [7.9, 1290, io, .9]),
  };
  if (t > 6.42) cam.d = key(t, [[0, 1700], [6.42, 1330, out, .16], [7.9, 2640, io, .9], [8.9, 2520, lin, 4.7]]);
  const sh = t > 6.42 && t < 6.9 ? Math.exp(-(t - 6.42) * 9) * 16 : 0;
  cam.x += Math.sin(t * 95) * sh; cam.fy += Math.cos(t * 83) * sh;
  cam.H0 = cam.fy - F * cam.h / cam.d;
}

/* ---------- background ---------- */
function wave(base, amp, len, ph, par) {
  const p = new Path2D(); p.moveTo(-20, H);
  for (let x = -20; x <= W + 20; x += 12) {
    const u = (x + par) / len;
    p.lineTo(x, base - amp * (Math.sin(u + ph) + .45 * Math.sin(u * 2.1 + ph * 1.7)));
  }
  p.lineTo(W + 20, H); p.closePath(); return p;
}
function grad(y0, y1, ...cs) { const q = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); return q; }
function background(t, warm) {
  g.fillStyle = grad(0, 1500, C.dark, C.mid, '#1fa87c'); g.fillRect(0, 0, W, H);
  const par = cam.x * .5, z = F / cam.d;
  shape(wave(760 + 60 * z, 70, 210, .6 + t * .12, par * .3), grad(650, 1300, '#1c9a72', '#159069'));
  if (warm <= 0) return;
  const up = (d, a = 0) => (1 - back(clamp((t - 7.95 - a) / .75))) * d;
  shape(wave(690 + up(1300), 75, 170, 2.1 + t * .16, par * .5), grad(600, 1000, '#2fc191', '#1c9a72'));
  shape(wave(840 + up(1200, .1), 85, 150, 4.4 - t * .14, par * .8), grad(740, 1250, '#f3b6ec', '#ffd9c2', '#fff0dc'));
  shape(wave(1040 + up(1000, .2), 80, 185, 1.2 + t * .2, par), grad(940, 1350, '#8dfbe0', '#dcfff6', '#ffffff'));
  for (let i = 0; i < 9; i++) {
    const a = clamp((t - 8.4 - i * .07) / .4); if (a <= 0) continue;
    const y = 1150 - ((t * (26 + i * 7) + i * 173) % 560);
    shape(ell((i * 287 + 70) % W + Math.sin(t + i) * 14, y, (8 + i % 4 * 6) * back(a)), 'rgba(255,255,255,.9)');
  }
}

/* ---------- table: a perspective plane with a checked cloth ---------- */
function quad(pts, fill) { g.beginPath(); pts.forEach((p, i) => { const q = proj(...p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); }
const BX = 560, BZ = -900, NEAR = () => Math.max(BZ, -cam.d + 60);
function table() {
  const y0 = proj(0, -90, 0)[1];
  g.fillStyle = grad(y0, H, '#0d7257', '#0a5c48'); g.fillRect(0, y0, W, H);
  g.strokeStyle = 'rgba(4,60,46,.35)'; g.lineWidth = 7; g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const y = y0 + 26 + i * 46, x = (i * 397) % W; g.beginPath(); g.moveTo(x - 190, y); g.quadraticCurveTo(x, y + 9, x + 170, y - 3); g.stroke(); }
  const n = NEAR();
  if (n === BZ) { quad([[-BX, 0, BZ], [BX, 0, BZ], [BX, -90, BZ], [-BX, -90, BZ]], C.mintD); quad([[-BX, -90, BZ], [BX, -90, BZ], [BX, -108, BZ], [-BX, -108, BZ]], '#084a3a'); }
  quad([[-BX, 0, 0], [BX, 0, 0], [BX, 0, n], [-BX, 0, n]], C.white);
  const s = BX / 4;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) {
    const a = -j * 900 / 7, b = Math.max(n, a - 900 / 7); if (a <= n) continue;
    quad([[-BX + i * s, 0, a], [-BX + (i + 1) * s, 0, a], [-BX + (i + 1) * s, 0, b], [-BX + i * s, 0, b]], C.mint);
  }
}

/* ---------- things on the table (origin = middle of the base, y up is negative) ---------- */
const DK = { a: '#35594e', l: '#4d786a', o: '#1f4238' }, LT = { a: '#b2f0d5', l: '#e4fff5', o: '#86cdb0' };
const PROPS = {
  mate(c) {                                                   // the hero: gourd with the golden bombilla
    shape('M18,-190 L78,-338 L122,-352', null, C.goldD, 27); shape('M18,-190 L78,-338 L122,-352', null, C.gold, 15);
    const b = new Path2D('M-72,-196 C-128,-140 -122,-20 -52,0 L52,0 C122,-20 128,-140 72,-196 Z');
    shape(b, c.a, c.o, 9); rim(b, c.l, c.a, -20, 6);
    shape(ell(-62, -108, 13, 26, .25), '#8db8a8');
    shape(box(-86, -222, 172, 42, 20), LT.a, LT.o, 8); shape(box(-66, -214, 56, 13, 7), C.white);
    shape(ell(14, -222, 58, 10), '#5fae5a');
    shape('M-26,-78 L0,-112 L26,-78 L0,-44 Z', null, C.gold, 9);
  },
  termo(c) {
    shape('M78,-250 C150,-250 150,-110 78,-110', null, c.o, 34); shape('M78,-250 C150,-250 150,-110 78,-110', null, c.a, 17);
    const b = box(-78, -330, 156, 330, 34); shape(b, c.a, c.o, 9); rim(b, c.l, c.a, -24);
    shape(box(-78, -232, 156, 74, 0), LT.a); shape(box(-52, -400, 104, 72, 18), c.a, c.o, 9); shape(box(-36, -388, 26, 40, 10), c.l);
  },
  pava(c) {
    shape('M-84,-160 C-84,-262 84,-262 84,-160', null, c.o, 24); shape('M88,-96 L160,-162', null, c.o, 46); shape('M88,-96 L160,-162', null, c.a, 28);
    const b = new Path2D('M-88,-150 C-140,-90 -124,0 -84,0 L84,0 C124,0 140,-90 88,-150 Z'); shape(b, c.a, c.o, 9); rim(b, c.l, c.a, -18, 8);
    shape(box(-66, -176, 132, 30, 14), c.a, c.o, 8); shape(ell(0, -190, 17), c.l, c.o, 7);
  },
  yerba(c) {
    const b = new Path2D('M-84,-250 L84,-250 L92,0 L-92,0 Z'); shape(b, c.a, c.o, 9); rim(b, c.l, c.a, -18);
    shape('M-84,-250 L-66,-292 L66,-292 L84,-250 Z', c.l, c.o, 9);
    shape('M0,-190 C62,-150 56,-76 0,-50 C-56,-76 -62,-150 0,-190 Z', '#4fb884'); shape('M0,-160 L0,-60 M0,-104 L22,-126 M0,-88 L-22,-110', null, c.l, 8);
  },
  azucar(c) {
    const b = new Path2D('M-84,-120 C-104,-40 -70,0 -50,0 L50,0 C70,0 104,-40 84,-120 Z'); shape(b, c.a, c.o, 9); rim(b, c.l, c.a, -16);
    shape('M-88,-122 C-70,-190 70,-190 88,-122 Z', c.l, c.o, 9); shape(ell(0, -188, 18), c.a, c.o, 8);
  },
  factura(c) {
    shape(ell(0, -12, 150, 24), c.l, c.o, 9);
    [[-58, -52, -.12], [58, -52, .12], [0, -104, 0]].forEach(([x, y, r]) => at(x, y, r, 1, () => {
      shape('M-70,22 C-78,-44 -34,-58 0,-56 C34,-58 78,-44 70,22 C48,28 40,2 0,2 C-40,2 -48,28 -70,22 Z', c.a, c.o, 8);
      shape('M-32,-46 L-24,-2 M0,-50 L0,-4 M32,-46 L24,-2', null, c.o, 8);
    }));
  },
  alfajor(c) {
    [0, -78].forEach(y => { shape(box(-84, y - 30, 168, 30, 13), c.a, c.o, 8); shape(box(-74, y - 46, 148, 20, 8), LT.l); shape(box(-84, y - 74, 168, 32, 15), c.a, c.o, 8); shape(box(-62, y - 67, 60, 10, 5), c.l); });
  },
};
function prop(name, x, z, c, o = {}) {
  const [px, py, k] = proj(x, 0, z); if (z + cam.d < 170) return;
  const s = o.s || 1, lift = o.y || 0;
  MODE = { col: 'rgb(150,232,204)', grow: 5 };                // soft mirrored shadow on the cloth
  at(px, py, 0, k * s, () => { g.transform(1, 0, .28, -.42, 0, lift * .3); PROPS[name](c); }); MODE = null;
  at(px, py - lift * k, o.r || 0, [k * s * (o.sx || 1), k * s * (o.sy || 1)], () => PROPS[name](c));
}

/* ---------- hands ---------- */
function fist(point) {
  if (point) shape('M8,-40 L14,-172', null, C.skin, 46);
  shape(ell(0, 0, 76, 70), C.skin);
  if (!MODE) { shape('M-40,-26 C-10,-40 30,-34 44,-14 M-46,4 C-10,-10 28,-6 42,14 M-36,32 C-8,22 18,24 30,36', null, C.skinD, 8); }
  shape('M-62,22 C-52,-20 -8,-8 4,8', null, C.skin, 34); if (!MODE) shape('M-46,38 C-30,8 0,8 14,18', null, C.skinD, 7);
}
function palm() {
  [[-44, -.5], [-14, -.16], [18, .14], [48, .46]].forEach(([x, r]) => at(x, -34, r, 1, () => shape('M0,0 L0,-72', null, C.skin, 36)));
  shape('M-40,16 L-98,-18', null, C.skin, 38); shape(ell(0, 0, 70, 66), C.skin); if (!MODE) shape('M-30,20 C-6,-2 22,-4 38,8', null, C.skinD, 7);
}
function clasp() {
  shape(ell(-62, 22, 66, 62), C.skin); shape(ell(62, 22, 66, 62), C.skin); shape('M-20,-10 L-10,-78 M22,-6 L20,-84', null, C.skin, 46);
  if (!MODE) shape('M-44,-84 C-42,-112 -4,-112 2,-86 M2,-86 C6,-116 44,-112 42,-80 L42,-30 M-40,-60 L-42,-26 M50,-16 C10,-26 -52,-26 -52,0 C-52,26 48,12 48,40 C48,62 0,66 -34,62', null, C.skinD, 9);
}
function sleeve(x0, y0, cx, cy, x1, y1) {
  const d = `M${x0},${y0} Q${cx},${cy} ${x1},${y1}`; shape(d, null, C.knitD, 146); shape(d, null, C.knit, 132);
}

/* ---------- the Nona ---------- */
const HEAD = new Path2D('M-268,-880 L-268,-560 C-268,-400 -150,-322 0,-322 C150,-322 268,-400 268,-560 L268,-880 Z');
const HAIR = new Path2D('M-318,-590 C-392,-700 -352,-1062 0,-1070 C352,-1062 392,-700 318,-590 C312,-548 262,-556 256,-620 C250,-770 150,-846 -40,-872 C-160,-846 -248,-770 -256,-620 C-262,-556 -312,-548 -318,-590 Z');
const BODY = new Path2D('M-170,-420 C-370,-380 -446,-240 -460,0 L460,0 C446,-240 370,-380 170,-420 Z');
function face(p) {
  const yx = p.yaw, py = p.pitch;
  const eye = (sx, lid, brow) => {
    const x = sx * 122 + yx * 46, y = -640 + py * 22;
    if (lid < .93) {
      const c = ell(x, y, 80); g.save(); g.clip(c);
      g.fillStyle = C.white; g.fillRect(x - 90, y - 90, 180, 180);
      g.fillStyle = C.ink; g.fill(ell(x + p.gx * 40, y + p.gy * 36, 35)); g.fillStyle = C.white; g.fill(ell(x + p.gx * 40 + 12, y + p.gy * 36 - 13, 9));
      g.fillStyle = C.skinD; g.fillRect(x - 95, y - 95, 190, 14 + lid * 160); g.fillStyle = C.ink; g.fillRect(x - 95, y - 85 + lid * 160, 190, 9); g.restore();
    } else { shape(ell(x, y, 80), C.skinD); shape(`M${x - 48},${y + 12} Q${x},${y + 38} ${x + 48},${y + 12}`, null, C.ink, 13); }
    shape(ell(x, y, 88), null, C.frame, 20); shape(`M${x - 58},${y - 62} A86,86 0 0 1 ${x - 10},${y - 86}`, null, '#ff9aa0', 8);
    at(x + yx * 8, y - 128 - brow[0], sx * brow[1], 1, () => shape(`M-52,8 Q0,${-brow[2]} 52,8`, null, C.ink, 36));
  };
  shape(ell(-196 + yx * 30, -500 + py * 20, 42, 30), '#ee8f86'); shape(ell(196 + yx * 30, -500 + py * 20, 42, 30), '#ee8f86');
  shape(`M${-34 + yx * 48},${-640 + py * 22} Q${yx * 48},${-662 + py * 22} ${34 + yx * 48},${-640 + py * 22}`, null, C.frame, 18);
  eye(-1, p.lidL, p.browL); eye(1, p.lidR, p.browR);
  // mouth
  const mx = yx * 50, my = -458 + py * 26, w = lerp(52, 104, p.smile), o = p.open * lerp(62, 96, p.smile), c = p.smile * 26 - 4;
  if (o > 6) {
    const m = new Path2D(`M${mx - w},${my - c} Q${mx},${my + c * .4} ${mx + w},${my - c} C${mx + w},${my + o} ${mx + w * .5},${my + o + 14} ${mx},${my + o + 14} C${mx - w * .5},${my + o + 14} ${mx - w},${my + o} ${mx - w},${my - c} Z`);
    g.save(); g.clip(m); g.fillStyle = '#8f1023'; g.fill(m); g.fillStyle = '#ff6b78'; g.fill(ell(mx + 10, my + o + 22, w * .7, 34)); g.fillStyle = C.white; g.fillRect(mx - w, my - c - 6, w * 2, 26); g.restore();
  } else shape(`M${mx - w},${my - c} Q${mx},${my + c * 1.5} ${mx + w},${my - c}`, null, '#9c4238', 14);
  // nose, in front of everything
  shape(ell(yx * 74, -556 + py * 32, 50, 46), C.skinL); shape(ell(yx * 74 - 5, -550 + py * 32, 45, 41), C.skin);
}
function nona(p) {
  const breathe = Math.sin(p.t * 2.6) * 6;
  const tilt = fn => { g.save(); g.translate(0, -360); g.rotate(p.tilt); g.translate(p.yaw * 16, 360 + breathe * .8 + p.nod); fn(); g.restore(); };
  tilt(() => { at(-p.yaw * 34, -1112, -p.tilt * .5 + p.sway, 1, () => { rim(ell(0, -30, 138, 126), C.hairL, C.hair, -16, 14); if (!MODE) shape('M-70,-20 C-60,-110 70,-110 66,-22 C62,40 -30,38 -28,-14 C-26,-48 24,-50 24,-18', null, C.hairL, 13); }); });
  g.save(); g.translate(0, 0); g.scale(1, 1 + breathe / 900);
  rim(BODY, C.knitL, C.knit, p.yaw * 14, 0, .93);
  if (!MODE) {
    shape('M-120,-420 L0,-190 L120,-420 Z', '#ffffff'); shape('M-128,-410 L0,-180 L128,-410 M0,-180 L0,0', null, C.knitD, 14);
    [-120, -40].forEach(y => shape(ell(34, y, 15), C.frame));
    for (let i = -5; i <= 5; i++) shape(ell(i * 31, -300 - i * i * 3.6 + 22, 17), C.mint, '#7fcfb0', 4);
  }
  g.restore();
  tilt(() => {
    [-1, 1].forEach(s => { const x = s * 292 - p.yaw * 30; shape(ell(x, -590, 58, 66), C.skinL); if (!MODE) shape(ell(x - s * 14, -588, 46, 54), C.skin); shape(ell(x + s * 6, -506 + Math.abs(p.sway) * 20, 22), C.gold, C.goldD, 6); });
    rim(HEAD, C.skinL, C.skin, p.yaw * 16, 0, .92);
    if (!MODE) face(p);
    at(p.yaw * 12, p.pitch * 8, 0, 1, () => { rim(HAIR, C.hairL, C.hair, -24, 22); if (!MODE) shape('M-250,-800 C-200,-940 -90,-990 10,-1000 M230,-790 C210,-880 160,-930 100,-960', null, C.hairL, 12); });
  });
  // arms: clasped, wagging finger, open
  if (p.openA > .02) [-1, 1].forEach(s => {
    const x = s * lerp(210, 520, p.openA), y = lerp(20, -330, p.openA);
    sleeve(s * 350, -200, s * 470, -30, x, y + 70); at(x, y, s * .35 + Math.sin(p.t * 3 + s) * .05, [s * -.95, .95], palm);
  });
  else {
    if (p.wag > .02) { const x = lerp(120, 372, p.wag), y = lerp(-80, -330, p.wag); sleeve(350, -170, 480, -30, x, y + 80); at(x, y, p.wagR, 1.05, () => fist(true)); }
    at(0, -150 + p.claspY + breathe, 0, 1.08, p.wag > .02 ? () => at(-60, 20, 0, 1, () => fist(false)) : clasp);
  }
}

/* ---------- acting ---------- */
const SAY = [[.35, 1.0], [1.1, 2.4], [3.1, 3.75], [4.15, 4.95], [6.55, 7.35], [8.55, 9.95], [10.45, 11.7]];
function acting(t) {
  const q = (...a) => key(t, a), talk = SAY.some(([a, b]) => t > a && t < b);
  const flap = talk ? clamp(.5 + .5 * Math.sin(t * 25) * Math.sin(t * 8.3 + 1)) : 0;
  const blink = [1.95, 4.6, 5.8, 9.4, 11.1, 12.7].reduce((m, b) => Math.max(m, 1 - Math.abs(t - b) / .09), 0);
  const smile = q([0, .1], [8.0, 1, back, .35]);
  const lidL = q([0, 1], [.95, .42, out, .16], [2.9, .22, io, .3], [5.35, .45], [6.42, 0, out, .1], [6.95, .5, io, .25], [8.05, .18]);
  const lidR = q([0, 1], [1.2, .5, out, .16], [2.9, .3, io, .3], [5.35, .5], [6.42, 0, out, .1], [6.95, .5, io, .25], [8.05, .18]);
  return {
    t, smile, open: talk ? .2 + .8 * flap : q([0, 0], [6.42, .15, out, .1], [6.6, 0], [11.75, .55]),
    lidL: Math.max(lidL, blink), lidR: Math.max(lidR, blink),
    yaw: q([0, -.15], [.95, .2, io, .5], [2.8, .15], [5.35, 0], [5.95, .55, out, .2], [6.42, .1, out, .12], [8, 0], [9.2, -.4, io, .5], [10.3, .1, io, .4]),
    pitch: q([0, .15], [.95, 0], [2.8, .5], [5.35, .1], [6.42, -.2, out, .1], [8, 0], [10.25, .5, io, .3], [11.2, 0]),
    tilt: q([0, -.03], [1.1, .035, io, .6], [2.8, 0], [5.95, .05, out, .2], [6.42, -.02, out, .1], [8, -.05, back, .4], [9.2, .06, io, .5], [10.3, -.03, io, .5]) + Math.sin(t * 1.7) * .006,
    nod: q([0, 0], [1.75, 26, out, .1], [1.9, 0], [6.42, -26, back, .2], [7.2, 0], [8, -26, back, .3], [8.5, 0]) + (talk ? Math.sin(t * 12) * 4 : 0),
    gx: q([0, 0], [2.95, .15], [5.7, .75, out, .1], [6.42, 0, out, .08], [9.2, -.4], [10.25, 0]),
    gy: q([0, .3], [.95, .3], [2.95, .75, out, .2], [4.15, .1, out, .12], [5.7, .65, out, .1], [6.42, .1, out, .08], [8, .15], [10.25, .85, out, .15], [11.3, .1]),
    browL: [q([0, -14], [.95, 16, back, .3], [4.15, -20], [6.42, 34, back, .15], [6.95, -22], [8.05, 26, back, .3]), q([0, 0], [2.9, .12], [6.42, -.1], [6.95, .3], [8.05, -.08]), q([0, 6], [.95, 34], [4.15, 8], [6.42, 40], [6.95, 0], [8.05, 40])],
    browR: [q([0, -18], [4.15, -20], [6.42, 34, back, .15], [6.95, -22], [8.05, 26, back, .3]), q([0, 0], [6.42, -.1], [6.95, .3], [8.05, -.08]), q([0, -6], [6.42, 40], [6.95, 0], [8.05, 40])],
    wag: q([0, 0], [6.4, 1, back, .28], [7.75, 0]), wagR: .1 + Math.sin((t - 6.5) * 17) * .3 * clamp((t - 6.6) / .1) * clamp((7.55 - t) / .2),
    openA: q([0, 0], [8.1, 1, back, .45], [10.05, .72], [11.3, 1]),
    sway: Math.sin(t * 2.2) * .03 + Math.exp(-Math.abs(t - 6.5) * 5) * Math.sin(t * 40) * .1,
    claspY: q([0, 0], [6.42, 60]), sink: q([0, 0], [2.75, 375, io, .45], [5.35, 0, io, .5]),
    white: q([0, 0], [8.0, 26, back, .4]),
  };
}

/* ---------- the viewer's hand that wants to touch the bombilla ---------- */
function reach(t) {
  const k = key(t, [[0, 0], [5.45, 1, io, .85], [6.42, 1.03, out, .1], [6.62, 0, io, .32]]); if (k <= 0) return;
  const [bx, by] = proj(MATE.x + 122, 352, MATE.z), x = lerp(W + 420, bx + 78, k), y = lerp(H + 260, by + 26, k), j = t > 6.42 ? Math.sin(t * 110) * 7 : 0;
  at(x + j, y, -.12, 1.25, () => {
    shape('M120,70 L620,420', null, '#14513f', 190); shape('M150,78 L640,420', null, '#2b9a78', 150); shape('M112,64 L142,86', null, C.white, 168);
    const s = '#a8674b', d = '#8a4d36';
    shape(ell(60, 34, 84, 76, .6), s); shape('M10,-4 L-52,-22', null, s, 42); shape('M8,56 L-46,18', null, s, 40);
    shape('M58,-24 C38,-8 26,4 30,22 M96,-10 C74,2 58,20 60,40 M116,24 C98,28 86,44 88,62', null, d, 9);
  });
}

/* ---------- captions ---------- */
const CAP = [[-1, 1.05, ['En esta mesa']], [1.05, 2.7, ['En esta mesa', 'hay una sola regla.']], [3.05, 4.1, ['La bombilla…']], [4.1, 5.35, ['La bombilla…', 'no se toca.']], [6.5, 7.85, ['Ni un poquito.']], [8.5, 10.2, ['Pero si venís', 'a compartir…']], [10.4, 13.6, ['el próximo', 'es tuyo.']]];
function captions(t) {
  g.font = '800 72px Nunito'; g.textAlign = 'center'; g.fillStyle = C.white;
  for (const [a, b, ls] of CAP) if (t >= a && t < b) ls.forEach((l, i) => {
    const fresh = i === ls.length - 1, k = fresh ? out(clamp((t - a) / .22)) : 1;
    g.globalAlpha = k; g.fillText(l, W / 2, 272 + i * 88 + (1 - k) * 22); g.globalAlpha = 1;
  });
}

/* ---------- one frame ---------- */
const MATE = { x: 40, z: -330 };
function draw(t) {
  setCam(t); g.setTransform(1, 0, 0, 1, 0, 0);
  const p = acting(t), warm = clamp((t - 7.95) / .3);
  MATE.x = key(t, [[0, 40], [10.25, 0, io, .6]]); MATE.z = key(t, [[0, -330], [10.25, -730, io, .6]]);
  background(t, warm);
  const [cx, cy, k] = proj(0, 0, 0);
  if (warm > 0) at(cx, cy, 0, k, () => {                       // white cape behind the figure
    const s = back(clamp((t - 8) / .5)), w = Math.sin(t * 2) * 14; g.scale(s, s);
    shape(`M-600,40 C${-690 + w},-240 -560,-330 -470,-520 C${-420 - w},-700 -300,-760 0,-760 C300,-760 ${420 + w},-700 470,-520 C560,-330 ${690 - w},-240 600,40 Z`, C.white);
  });
  at(cx, cy + p.sink * k, 0, k, () => { if (p.white > 0) { MODE = { col: C.white, grow: p.white }; nona(p); MODE = null; } nona(p); });
  table();
  const hop = i => { const a = t - 8.02 - i * .05; return a > 0 && a < .45 ? Math.sin(a / .45 * Math.PI) * 60 : 0; };
  const slide = clamp((t - 10.25) / .6), tw = Math.sin(slide * Math.PI);
  const wob = t > 6.42 && t < 7.4 ? Math.sin(t * 38) * .07 * Math.exp(-(t - 6.42) * 4) : 0;
  const land = t > 10.85 ? Math.exp(-(t - 10.85) * 7) * Math.sin((t - 10.85) * 30) * .12 : 0;
  const L = [['termo', -440, -110, DK], ['azucar', 440, -130, LT], ['yerba', -245, -250, LT], ['factura', 330, -400, LT], ['pava', -400, -520, DK], ['alfajor', 430, -700, DK], ['azucar', -300, -790, LT]]
    .map(([n, x, z, c], i) => [n, x, z, c, { y: hop(i), r: wob * (i % 2 ? .5 : -.5), s: n === 'azucar' && z < -500 ? .8 : 1 }]);
  L.push(['mate', MATE.x, MATE.z, DK, { r: wob - tw * .12, y: hop(3), sx: 1 + land, sy: 1 - land, s: 1.08 }]);
  L.sort((a, b) => b[2] - a[2]).forEach(a => prop(...a));
  // glint on the bombilla, steam at the end
  const [gx, gy, gk] = proj(MATE.x + 95, 372, MATE.z), gl = [3.35, 4.2, 11.3].reduce((m, a) => Math.max(m, Math.sin(clamp((t - a) / .55) * Math.PI)), 0);
  if (gl > .01) at(gx, gy, t * 1.4, gl * gk * .62, () => shape('M0,-90 Q10,-10 90,0 Q10,10 0,90 Q-10,10 -90,0 Q-10,-10 0,-90 Z', C.white));
  if (t > 10.95) [-34, 8].forEach((x, n) => {                   // two wisps of steam
    const a = out(clamp((t - 10.95 - n * .15) / .6)), [sx, sy, sk] = proj(MATE.x + x, 262, MATE.z), p2 = new Path2D();
    for (let u = 0; u <= 1; u += .05) p2.lineTo(sx + Math.sin(u * 7 - t * 4 + n * 2) * 16 * sk * (.4 + u), sy - u * (120 + n * 34) * a * sk);
    shape(p2, null, 'rgba(255,255,255,.95)', 13 * sk * a);
  });
  reach(t);
  const v = 1 - warm; if (v > 0) { const r = g.createRadialGradient(W / 2, 1050, 520, W / 2, 1050, 1250); r.addColorStop(0, 'rgba(3,46,36,0)'); r.addColorStop(1, `rgba(3,46,36,${.6 * v})`); g.fillStyle = r; g.fillRect(0, 0, W, H); }
  captions(t);
}
window.scene = { draw, DUR, ready: document.fonts.load('800 72px Nunito') };
