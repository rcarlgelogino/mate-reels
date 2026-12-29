/* Flat 2.5D scene: flat vector cards in a real perspective space (canvas 2D).
   World units: x right, y up, z away from the camera. The table top is y = 0,
   its far edge z = 0; the figure sits right behind it. draw(t) is a pure function of time. */
const W = 1080, H = 1920, F = 1600, DUR = 13.6;
const C = {
  dark: '#0b5a45', mid: '#138a66', ink: '#2d3c37',
  skin: '#d18875', skinL: '#e8a698', skinD: '#c26a58',
  hair: '#2d3c37', hairL: '#2f6b59', knit: '#b9a6f6', knitS: '#9a84e6', faja: '#ffc94a', pants: '#6a58c4', white: '#ffffff', mint: '#cffdea', mintD: '#9fecd0', gold: '#ffc94a', goldD: '#d9962a',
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
    x: K(0, [2.75, -70, io, .5], [5.35, 0, io, .5], [7.9, 0, io, .8]),
    h: K(400, [2.75, 250, io, .5], [5.35, 520, io, .5], [7.9, 1080, io, .9]),
    d: K(1660, [.05, 1540, lin, 2.6], [2.75, 1230, io, .5], [3.3, 1180, lin, 1.9], [5.35, 1700, io, .5]),
    fy: K(1770, [2.75, 1690, io, .5], [5.35, 1560, io, .5], [6.42, 1800, out, .16], [7.9, 1318, io, .9]),
  };
  if (t > 6.42) cam.d = key(t, [[0, 1700], [6.42, 1480, out, .16], [7.9, 2640, io, .9], [8.9, 2520, lin, 4.7]]);
  const sh = t > 6.42 && t < 6.9 ? Math.exp(-(t - 6.42) * 9) * 9 : 0;
  cam.x += Math.sin(t * 95) * sh; cam.fy += Math.cos(t * 83) * sh;
  cam.H0 = cam.fy - F * cam.h / cam.d;
}

/* ---------- background ---------- */
/* cloud bank: high at the sides, a valley behind the figure, round tops that meet in soft cusps */
function wave(base, amp, len, ph, par, valley = 150) {
  const p = new Path2D(); p.moveTo(-20, H);
  for (let x = -20; x <= W + 20; x += 8) {
    const u = (x + par) / len + ph, side = (x - W / 2) / (W / 2);
    p.lineTo(x, base + valley * (1 - side * side) - amp * Math.max(Math.sin(u), .9 * Math.sin(u * 1.37 + 2.3)) - amp * .4 * Math.sin(u * .5));
  }
  p.lineTo(W + 20, H); p.closePath(); return p;
}
function grad(y0, y1, ...cs) { const q = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); return q; }
function background(t, warm) {
  const q = g.createRadialGradient(W / 2, 1000, 80, W / 2, 1000, 1150);
  q.addColorStop(0, '#1b9c74'); q.addColorStop(.45, '#158a66'); q.addColorStop(1, '#0a5743'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  if (warm <= 0) return;
  g.globalAlpha = warm; g.fillStyle = grad(0, 900, '#0a775d', '#168c66'); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  const par = cam.x * .5, up = (d, a = 0) => (1 - back(clamp((t - 7.95 - a) / .75))) * d;
  shape(wave(640 + up(1300), 62, 130, .5 + t * .1, par * .3, 90), grad(480, 860, '#17906a', '#27c08f'));
  shape(wave(735 + up(1200, .1), 78, 105, 2.2 - t * .12, par * .6, 190), grad(660, 1050, '#f1b9ef', '#f6cfe0', '#ffe3cc'));
  shape(wave(980 + up(1000, .2), 80, 125, 1.0 + t * .14, par, 170), grad(830, 1300, '#9afbe6', '#cffff4', '#ffffff'));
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
const DK = { a: '#35594e', l: '#4d786a', o: '#29483f' }, LT = { a: '#b2f0d5', l: '#e4fff5', o: '#86cdb0' };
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
  at(px, py, 0, k * s, () => { g.transform(1, 0, .16, -.5, 0, lift * .3); PROPS[name](c); }); MODE = null;
  at(px, py - lift * k, o.r || 0, [k * s * (o.sx || 1), k * s * (o.sy || 1)], () => PROPS[name](c));
}

/* ---------- hands ---------- */
const LINE = 17;
/* a limb: a smooth centre line with a radius that changes along it, so arms and legs taper instead of being tubes */
function limb(path, rad, col, t0 = 0, t1 = 1, grow = 0, cut = 0) {      // cut: the last stretch ends straight, for a cuff
  const p = new Path2D(), end = new Path2D(), n = 90, e = [];
  if (cut) {
    for (let i = 0; i <= 12; i++) { const t = t1 - cut + cut * i / 12, [x, y] = path(t), [x0, y0] = path(t - .01), l = Math.hypot(x - x0, y - y0) || 1, q = rad(t) + grow; e.push([x - (y - y0) / l * q, y + (x - x0) / l * q, x + (y - y0) / l * q, y - (x - x0) / l * q]); }
    e.forEach((v, i) => i ? end.lineTo(v[0], v[1]) : end.moveTo(v[0], v[1])); e.reverse().forEach(v => end.lineTo(v[2], v[3])); end.closePath(); shape(end, col); t1 -= cut * .8;
  }
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, [x, y] = path(t), q = rad(t) + grow; p.moveTo(x + q, y); p.arc(x, y, q, 0, 7); }
  shape(p, col);
}
function cuff(path, t, w, h, col) {                           // a band straight across the limb
  const [x, y] = path(t), [x0, y0] = path(t - .02), a = Math.atan2(y - y0, x - x0);
  at(x, y, a, 1, () => shape(box(-h / 2, -w / 2, h, w, h * .42), col));
}
const taper = (...ks) => t => { let i = 1; while (i < ks.length - 1 && t > ks[i][0]) i++; const [a, x] = ks[i - 1], [b, y] = ks[i], k = clamp((t - a) / (b - a)); return lerp(x, y, k * k * (3 - 2 * k)); };
/* hands: wrist at 0,0, fingers towards +y, thumb on the +x side; about 100 wide */
const cap = (d, w, line) => { if (line && !MODE) shape(d, null, C.skinD, w + 18); shape(d, null, C.skin, w); };
function handOpen() {                                       // spread hand: four full fingers and a thumb
  shape(box(-44, -8, 88, 112, 36), C.skin); shape('M0,-20 L0,30', null, C.skin, 58);
  [[-31, .26, 60], [-11, .08, 74], [11, -.08, 72], [32, -.27, 56]].forEach(([x, a, l]) => at(x, 82, a, 1, () => shape(`M0,0 L0,${l}`, null, C.skin, 29)));
  shape('M26,28 Q62,34 82,66', null, C.skin, 32);
  if (!MODE) shape('M20,40 Q34,50 32,70', null, C.skinD, 9);
}
function handFist() {                                       // closed hand: knuckles, thumb across
  shape('M0,-20 L0,30', null, C.skin, 58); shape(box(-52, 4, 104, 96, 40), C.skin);
  if (!MODE) shape('M-24,98 L-24,78 M1,101 L1,80 M26,98 L26,78', null, C.skinD, 9);
  cap('M38,28 Q30,56 -12,54', 31, true); shape('M40,14 L38,32', null, C.skin, 40);
}
function handRelax() {                                      // hanging hand: loosely curled fingers, thumb in front
  shape('M0,-20 L0,30', null, C.skin, 58); shape('M-42,40 C-46,-4 44,-4 44,40 L40,92 C36,128 -30,130 -38,94 Z', C.skin);
  if (!MODE) shape('M-14,118 L-12,92 M10,119 L10,94', null, C.skinD, 9);
  cap('M34,34 Q48,58 36,84', 29, true); shape('M28,20 L36,38', null, C.skin, 34);
}
function fist(point) {                                      // hand held up, centre at 0,0
  if (!point) return at(0, 66, Math.PI, 1.35, handFist);
  shape('M0,96 L0,30', null, C.skin, 84); shape(box(-66, -46, 132, 124, 52), C.skin);
  shape('M-36,-30 L-34,-168', null, C.skin, 46);
  [[8, -36], [42, -26]].forEach(([x, y]) => shape(ell(x, y, 25, 30), C.skin));
  if (!MODE) shape('M-10,-56 L-10,-12 M26,-52 L26,-10', null, C.skinD, 12);
  cap('M-46,34 Q-10,40 26,14', 42, true); shape('M-52,46 L-44,34', null, C.skin, 46);
}
function palm() { at(0, 84, Math.PI, 1.5, handOpen); }
function clasp() {
  shape(ell(-60, 10, 74), C.skin); shape(ell(60, 10, 74), C.skin); shape(box(-60, 0, 120, 84, 0), C.skin);
  shape('M-26,-20 L-25,-94 M26,-20 L25,-94', null, C.skin, 54);
  if (!MODE) shape('M-52,-52 L-50,-94 C-48,-126 -1,-126 0,-94 L0,-54 M0,-94 C2,-126 48,-126 50,-94 L52,-52 M40,-24 L-26,-24 C-64,-24 -64,28 -26,28 L28,28 C66,28 66,76 28,76 L-30,76', null, C.skinD, LINE);
}
function sleeve(x0, y0, cx, cy, x1, y1) {
  const path = t => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1], rad = taper([0, 92], [.6, 74], [1, 58]);
  if (!MODE) limb(path, rad, C.knitS, .3, 1, 9, .3); limb(path, rad, C.knit, 0, 1, 0, .3); cuff(path, .99, 136, 34, C.knitS);
}

/* ---------- Don Anselmo ---------- */
/* Construction rules: few big shapes; same colours melt together without an edge; light is a shape of its own
   (straight strip on the head, crescent on the dark mass); one line weight; nothing shades the figure. */
const HEAD = new Path2D('M-322,-960 L-322,-352 C-262,-236 -140,-180 0,-180 C140,-180 262,-236 322,-352 L322,-960 Z');
// boina, hair and sideburns are one dark mass
const TOP = new Path2D('M-322,-588 C-286,-572 -262,-596 -252,-660 L-234,-806 Q0,-926 234,-806 L252,-660 C262,-596 286,-572 322,-588 L322,-640 C368,-664 394,-712 392,-772 C391,-800 386,-822 374,-838 C450,-846 474,-932 428,-1012 C366,-1120 170,-1180 -20,-1162 C-220,-1144 -384,-1062 -416,-950 C-436,-880 -420,-838 -376,-834 C-388,-812 -394,-792 -392,-766 C-388,-708 -366,-664 -322,-640 Z');
// half a moustache: a wedge from the nose into a long hanging lobe
const TACHE = new Path2D('M10,-520 L-196,-438 C-246,-414 -258,-366 -254,-312 L-248,-262 C-242,-206 -152,-206 -148,-262 L-146,-318 C-142,-350 -112,-352 -84,-352 C-50,-352 -28,-384 10,-386 Z');
const BODY = new Path2D('M-322,-430 C-352,-330 -388,-180 -394,-60 L-394,10 Q0,140 394,10 L394,-60 C388,-180 352,-330 322,-430 Z');
const band = (y, h) => `M-394,${y} Q0,${y + 130} 394,${y} L386,${y + h} Q0,${y + h + 130} -386,${y + h} Z`;
/* no outlines and no lid lines: the skin simply cuts the white eye flat, thick brows do the acting */
function face(p) {
  const fx = p.yaw * 52, fy = p.pitch * 26;
  const eye = (s, lid) => {
    const x = s * 84 + fx, y = -560 + fy, cut = y - 70 + lid * 140;
    if (lid > .93) return;
    g.save(); g.beginPath(); g.rect(x - 90, cut, 180, 200); g.clip();
    shape(ell(x, y, 70), C.white); g.save(); g.clip(ell(x, y, 70));
    const px = x + p.gx * 30 - s * 4, pq = Math.max(y + p.gy * 32, cut + 14);
    shape(ell(px, pq, 32), C.ink); if (p.gy > .55) shape(box(px - 32, pq, 64, 80, 0), C.ink); g.restore(); g.restore();
  };
  const brow = (s, lid, b) => at(s * 116 + fx * 1.15, -560 + fy - lerp(112, 34, lid) - b[0], s * b[1], 1, () => shape(`M-68,${b[2] * .4} Q0,${-b[2] * 1.3} 68,${b[2] * .4}`, null, C.ink, 66));
  eye(-1, p.lidL); eye(1, p.lidR);
  // mouth first, it peeks out under the moustache: teeth fill the notch, tongue, a sliver of lower teeth
  const mx = fx, w = lerp(66, 84, p.smile), top = -410 + fy, o = p.open * lerp(74, 92, p.smile), bot = -348 + fy + o;
  if (o > 6) {
    const m = new Path2D(`M${mx - w},${top} L${mx + w},${top} L${mx + w},${bot - o * .45} C${mx + w * .92},${bot + 12} ${mx - w * .92},${bot + 12} ${mx - w},${bot - o * .45} Z`);
    g.save(); g.clip(m); g.fillStyle = '#960516'; g.fill(m); shape(ell(mx + 6, bot + 6, w * .66, Math.min(44, o * .62)), '#dc2f40');
    g.fillStyle = C.white; g.fillRect(mx - w, top, w * 2, 82); if (o > 56) g.fillRect(mx - w, bot - 12, w * 2, 30); g.restore();
  } else if (p.smile > .5) shape(`M${mx - 60},${-338 + fy} Q${mx},${-296 + fy} ${mx + 60},${-338 + fy}`, null, C.skinD, LINE);
  [-1, 1].forEach(k => at(p.yaw * 60, -500 + fy * 1.1, -k * (p.smile * .13 + p.open * .03) + p.sway * .4, [k, 1], () => { g.translate(0, 500); shape(TACHE, C.hair); }));
  shape(ell(p.yaw * 82, -504 + fy * 1.3, 46), C.skin);
  brow(-1, p.lidL, p.browL); brow(1, p.lidR, p.browR);
}
function head(p, breathe = 0) {
  const tilt = fn => { g.save(); g.translate(0, -230); g.rotate(p.tilt); g.transform(1, 0, -p.tilt * .5, 1, 0, 0); g.translate(p.yaw * 24, 230 + breathe * .8 + p.nod); fn(); g.restore(); };
  tilt(() => {
    const sh = p.yaw * 20;
    shape(HEAD, C.skinL);
    if (!MODE) { g.save(); g.clip(HEAD); g.fillStyle = C.skin; g.fillRect(-292 + sh, -1000, 584, 1000); g.restore(); }   // straight light strips
    [-1, 1].forEach(k => {                                                                        // the ear grows out of the face
      const x = k * 338 - p.yaw * 30; shape(ell(x, -652, 62), C.skinL); if (!MODE) { shape(ell(x - k * 22, -654, 54), C.skin); }
    });
    if (!MODE) face(p);
    at(p.yaw * 10, p.pitch * 6 - p.nod * .25, p.sway * .3, 1, () => {
      shape('M34,-1150 L46,-1196', null, C.hair, 40); shape(TOP, C.hairL); if (MODE) return;
      g.save(); g.clip(TOP); g.fillStyle = C.hair; g.save(); g.translate(-12, 32); g.scale(.94, 1); g.fill(TOP); g.restore(); g.fillRect(-352, -850, 704, 290); g.restore();
    });
  });
}
function figure(p) {
  const breathe = Math.sin(p.t * 2.6) * 5;
  g.save(); g.transform(1, 0, -p.tilt * 1.1 - p.yaw * .06, 1, 0, 0);                                // the whole body leans along
  shape(box(-386, 0, 772, 440, 0), C.pants); shape(BODY, C.knit); if (!MODE && p.sink < 0) shape(band(-22, 60), C.faja); g.restore();
  head(p, breathe);
  if (p.openA > .02) [-1, 1].forEach(s => {
    const x = s * lerp(210, 540, p.openA), y = lerp(20, -330, p.openA);
    at(x, y, s * .35 + Math.sin(p.t * 3 + s) * .05, [s * -1.05, 1.05], palm); sleeve(s * 330, -120, s * 510, 40, x - s * 30, y + 66);
  });
  else {
    if (p.wag > .02) { const x = lerp(230, 380, p.wag), y = lerp(20, -215, p.wag); at(x + 6, y + 92, p.wagR, 1.12, () => { g.translate(0, -88); fist(true); }); sleeve(320, -60, x + 50, 150, x + 6, y + 84); }
    at(0, -92 + p.claspY + breathe, 0, 1.06, p.wag > .02 ? () => at(-60, 20, 0, 1, () => fist(false)) : clasp);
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
    tilt: 1.5 * (q([0, -.03], [1.1, .035, io, .6], [2.8, 0], [5.95, .05, out, .2], [6.42, -.02, out, .1], [8, -.05, back, .4], [9.2, .06, io, .5], [10.3, -.03, io, .5])) + Math.sin(t * 1.7) * .006,
    nod: q([0, 0], [1.75, 26, out, .1], [1.9, 0], [6.42, -26, back, .2], [7.2, 0], [8, -26, back, .3], [8.5, 0]) + (talk ? Math.sin(t * 12) * 4 : 0),
    gx: q([0, 0], [2.95, -.55], [4.15, 0, out, .12], [5.7, .75, out, .1], [6.42, 0, out, .08], [9.2, -.4], [10.25, 0]),
    gy: q([0, .3], [.95, .3], [2.95, .75, out, .2], [4.15, .1, out, .12], [5.7, .65, out, .1], [6.42, .1, out, .08], [8, .15], [10.25, .85, out, .15], [11.3, .1]),
    browL: [q([0, 0], [.95, 46, back, .3], [4.15, -4], [6.42, 40, back, .15], [6.95, -8], [8.05, 34, back, .3]), q([0, 0], [2.9, .12], [6.42, .08], [6.95, -.16], [8.05, .16]), q([0, 6], [.95, 34], [4.15, 8], [6.42, 40], [6.95, 4], [8.05, 26])],
    browR: [q([0, 0], [4.15, -4], [6.42, 40, back, .15], [6.95, -8], [8.05, 34, back, .3]), q([0, 0], [6.42, .08], [6.95, -.16], [8.05, .16]), q([0, -6], [6.42, 40], [6.95, 4], [8.05, 26])],
    wag: q([0, 0], [6.4, 1, back, .28], [7.75, 0]), wagR: .1 + Math.sin((t - 6.5) * 17) * .3 * clamp((t - 6.6) / .1) * clamp((7.55 - t) / .2),
    openA: q([0, 0], [8.1, 1, back, .45], [10.05, .72], [11.3, 1]),
    sway: Math.sin(t * 2.2) * .03 + Math.exp(-Math.abs(t - 6.5) * 5) * Math.sin(t * 40) * .1,
    claspY: q([0, 0], [6.42, 60]), sink: q([0, 0], [2.75, 385, io, .45], [5.35, 0, io, .5], [8.1, -150, back, .5]),
    white: q([0, 0], [8.0, 21, back, .4]),
  };
}

/* ---------- the viewer's hand that wants to touch the bombilla ---------- */
function reach(t) {
  const k = key(t, [[0, 0], [5.45, 1, io, .85], [6.42, 1.03, out, .1], [6.62, 0, io, .32]]); if (k <= 0) return;
  const [bx, by] = proj(MATE.x + 112, 324, MATE.z), x = lerp(W + 420, bx + 78, k), y = lerp(H + 260, by + 26, k), j = t > 6.42 ? Math.sin(t * 110) * 7 : 0;
  at(x + j, y, -.12, 1.25, () => {
    const s = '#9c5f48', d = '#7d4735';
    shape('M130,74 L640,430', null, '#2f6b59', 176); shape('M122,88 L640,450', null, '#35594e', 140);
    shape(ell(66, 36, 84, 70, .5), s);
    shape('M50,-8 Q-6,-52 -56,-22', null, s, 46); shape('M56,76 Q-4,66 -50,16', null, s, 46);          // index finger and thumb pinch
    shape('M44,16 Q20,14 2,-6 M96,-6 Q58,0 62,34 M126,18 Q92,24 92,54', null, d, 12);
  });
}

/* ---------- captions ---------- */
const CAP = [[-1, 1.05, ['En esta mesa']], [1.05, 2.7, ['En esta mesa', 'hay una sola regla.']], [3.05, 4.1, ['La bombilla…']], [4.1, 5.35, ['La bombilla…', 'no se toca.']], [6.5, 7.85, ['Ni un poquito.']], [8.5, 10.2, ['Pero si venís', 'a compartir…']], [10.4, 13.6, ['el próximo', 'es tuyo.']]];
function captions(t) {
  g.font = '700 60px Barlow'; g.letterSpacing = '2px'; g.textAlign = 'center'; g.fillStyle = g.strokeStyle = C.white; g.lineWidth = 1.2; g.lineJoin = 'round';
  for (const [a, b, ls] of CAP) if (t >= a && t < b) ls.forEach((l, i) => {
    const fresh = i === ls.length - 1, k = fresh ? out(clamp((t - a) / .22)) : 1;
    g.globalAlpha = k; const y = 306 + i * 68 + (1 - k) * 14; g.fillText(l, W / 2, y); g.strokeText(l, W / 2, y); g.globalAlpha = 1;
  });
}

/* ---------- one frame ---------- */
const MATE = { x: -205, z: -260 };
function draw(t) {
  setCam(t); g.setTransform(1, 0, 0, 1, 0, 0);
  const p = acting(t), warm = clamp((t - 7.95) / .3);
  MATE.x = key(t, [[0, -205], [10.25, 0, io, .6]]); MATE.z = key(t, [[0, -260], [10.25, -730, io, .6]]);
  background(t, warm);
  const [cx, cy, k] = proj(0, 0, 0);
  if (warm > 0) at(cx, cy, 0, k, () => {                       // white cape behind the figure
    const s = back(clamp((t - 8) / .5)), w = Math.sin(t * 2) * 14; g.scale(s, s);
    shape(`M-560,40 C${-610 + w},-160 -520,-260 -500,-400 C${-480 - w},-560 -400,-640 0,-640 C400,-640 ${480 + w},-560 500,-400 C520,-260 ${610 - w},-160 560,40 Z`, C.white);
  });
  at(cx, cy + p.sink * k, 0, k, () => { if (p.white > 0) { MODE = { col: C.white, grow: p.white }; figure(p); MODE = null; } figure(p); });
  table();
  const hop = i => { const a = t - 8.02 - i * .05; return a > 0 && a < .45 ? Math.sin(a / .45 * Math.PI) * 60 : 0; };
  const slide = clamp((t - 10.25) / .6), tw = Math.sin(slide * Math.PI);
  const wob = t > 6.42 && t < 7.4 ? Math.sin(t * 38) * .07 * Math.exp(-(t - 6.42) * 4) : 0;
  const land = t > 10.85 ? Math.exp(-(t - 10.85) * 7) * Math.sin((t - 10.85) * 30) * .12 : 0;
  const L = [['termo', -440, -110, DK], ['yerba', 455, -120, LT], ['factura', 390, -420, LT], ['pava', -425, -560, DK], ['alfajor', 430, -700, DK], ['azucar', -300, -790, LT]]
    .map(([n, x, z, c], i) => [n, x, z, c, { y: hop(i), r: wob * (i % 2 ? .5 : -.5), s: .84 }]);
  L.push(['mate', MATE.x, MATE.z, DK, { r: wob - tw * .12, y: hop(3), sx: 1 + land, sy: 1 - land, s: .92 }]);
  L.sort((a, b) => b[2] - a[2]).forEach(a => prop(...a));
  // glint on the bombilla, steam at the end
  const [gx, gy, gk] = proj(MATE.x + 88, 318, MATE.z), gl = [3.35, 4.2, 11.3].reduce((m, a) => Math.max(m, Math.sin(clamp((t - a) / .55) * Math.PI)), 0);
  if (gl > .01) at(gx, gy, t * 1.4, gl * gk * .62, () => shape('M0,-90 Q10,-10 90,0 Q10,10 0,90 Q-10,10 -90,0 Q-10,-10 0,-90 Z', C.white));
  if (t > 10.95) [-34, 8].forEach((x, n) => {                   // two wisps of steam
    const a = out(clamp((t - 10.95 - n * .15) / .6)), [sx, sy, sk] = proj(MATE.x + x, 222, MATE.z), p2 = new Path2D();
    for (let u = 0; u <= 1; u += .05) p2.lineTo(sx + Math.sin(u * 7 - t * 4 + n * 2) * 16 * sk * (.4 + u), sy - u * (120 + n * 34) * a * sk);
    shape(p2, null, 'rgba(255,255,255,.95)', 13 * sk * a);
  });
  reach(t);
  captions(t);
}
window.scene = {
  draw, DUR, ready: document.fonts.load('700 60px Barlow'), happy: 8.05, tense: 6.3,
  sheet: [0, 1.5, 2.5, 3.6, 4.6, 5.9, 6.3, 6.55, 7.1, 8.15, 8.4, 9.3, 10.5, 11.5, 13.3],
  cues: [['boom_2', 0, .5], ['pop_1', .95, .35], ['whoosh_2', 2.7, .5], ['ding_2', 3.35, .3], ['boom_3', 4.12, .4], ['tik_tik_1', 5.5, .35, .9], ['record_scratch_1', 6.4, .5, .5], ['swish_1', 6.62, .5], ['whoosh_5', 7.9, .5], ['pop_2', 8.1, .5], ['bubble_1', 8.45, .4], ['swish_1', 10.25, .45], ['pop_1', 10.85, .5], ['ding_2', 11.3, .45]],
};
