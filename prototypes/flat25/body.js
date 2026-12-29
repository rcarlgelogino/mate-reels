/* Don Anselmo, model sheet: the complete body, drawn upright. Loads after scene.js and moves.js.
   Skeleton: pelvis P, shoulder line S (each with its own tilt), neck, head; arms and legs by joint position.
   The outlines are drawn around that skeleton: neck, shoulders, chest, soft belly, hips, trousers, shoes.
   Units: ground y = 0, y down. Standing height about 1160, a bit more than three heads. */
{
const { headSide, shoe, F0 } = window.parts, { PI, hypot, sin, cos, sqrt, min } = Math;
const loop = pts => { const n = pts.length, p = new Path2D(), q = i => pts[(i + n) % n]; p.moveTo(...pts[0]); for (let i = 0; i < n; i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } return p; };
const frame = (o, r) => (x, y) => [o[0] + x * cos(r) - y * sin(r), o[1] + x * sin(r) + y * cos(r)];
const mirror = pts => [...pts, ...pts.slice().reverse().map(([f, x, y]) => [f, -x, y])];
/* joint between a and b; s = side the joint points to */
function joint(a, b, l1, l2, s) { const dx = b[0] - a[0], dy = b[1] - a[1], d = min(hypot(dx, dy), l1 + l2 - .5), u = [dx / hypot(dx, dy), dy / hypot(dx, dy)], m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(Math.max(0, l1 * l1 - m * m)); return [[a[0] + u[0] * m - u[1] * h * s, a[1] + u[1] * m + u[0] * h * s], [a[0] + u[0] * d, a[1] + u[1] * d]]; }
const tube = (a, b, c, k) => { const mix = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], p = mix(b, a, k), q = mix(b, c, k), s = (1 - k) / 2; return t => t < s ? mix(a, p, t / s) : t > 1 - s ? mix(q, c, (t - 1 + s) / s) : (u => mix(mix(p, b, u), mix(b, q, u), u))((t - s) / (1 - 2 * s)); };
const line = (d, col, w = 7) => { if (!MODE) shape(d, null, col, w); };
const clipTo = (p, fn) => { if (MODE) return; g.save(); g.clip(p); fn(); g.restore(); };
const M = p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

const LEGR = taper([0, 70], [.28, 67], [.5, 55], [.72, 53], [1, 46]), ARMR = taper([0, 47], [.22, 47], [.5, 38], [.68, 40], [1, 31]);
function leg(hip, l, dark) {
  const [k, a] = joint(hip, l.a, 196, 192, l.k ?? -1), path = tube(hip, k, a, .24), col = dark ? C.pantsS : C.pants;
  at(a[0], a[1], 0, [.8 * (l.w ?? 1), .8], () => { shape(box(-30, -52, 60, 60, 10), dark ? '#e8dcc0' : C.sole); shoe(0, 0, l.r ?? 0, l.toe ?? 0, dark); if (!MODE) shape('M8,-20 L30,-4 M26,-28 L44,-12', null, C.white, 8); });
  if (!dark) { if (!MODE) limb(path, LEGR, C.pantsS, .2, .94, 6, .16); }
  limb(path, LEGR, col, 0, .94, 0, .16); cuff(path, .935, 104, 24, dark ? '#4019b0' : C.pantsS);
}
function hand(kind, x, y, r, f, s = .82) { at(x, y, r, [s * f, s], { open: handOpen, fist: handFist, relax: handRelax }[kind]); }
function arm(sh, a, dark) {
  const [e, w] = joint(sh, a.w, 152, 140, a.k ?? 1), path = tube(sh, e, w, .26), col = dark ? C.knitS : C.knit, dir = Math.atan2(w[1] - e[1], w[0] - e[0]) - PI / 2, hp = [w[0] - sin(dir) * 8, w[1] + cos(dir) * 8];
  if (a.mate) at(hp[0] + 40 * (a.f ?? 1), hp[1] + 34, a.mate.r, .62, () => PROPS.mate({ a: '#14a86f', l: '#5fe0ab', o: '#0a7a4e' }));
  if (a.mate) at(hp[0], hp[1], 0, [.72 * (a.f ?? 1), .72], () => { shape(ell(12, 4, 46, 50), C.skin); cap('M10,-22 Q46,-38 78,-28', 31, true); cap('M12,8 Q50,0 84,8', 31, true); cap('M12,36 Q46,34 74,42', 30, true); shape(ell(6, 6, 34, 46), C.skin); });
  else hand(a.hand ?? 'relax', ...hp, dir + (a.r ?? 0), a.f ?? 1);
  if (!dark && !MODE) limb(path, ARMR, C.knitS, a.from ?? .16, .96, 6, .15);
  limb(path, ARMR, col, 0, .96, 0, .15); cuff(path, .96, 72, 24, dark ? '#078a84' : C.knitS);
}
/* the three torsos; f: 'c' = shoulder frame, 'p' = pelvis frame */
const T = {
  front: { shirt: mirror([['c', -42, -20], ['c', -98, 1], ['c', -140, 32], ['c', -152, 88], ['c', -146, 150], ['c', -146, 212], ['p', -130, -70], ['p', -112, -28]]), hip: mirror([['p', -112, -44], ['p', -132, 0], ['p', -134, 40], ['p', -90, 84], ['p', -24, 84]]), sh: [-110, 53, 110, 53], hips: [-65, 26, 65, 26], neck: [0, 44], band: [-136, 136, 12] },
  q: { shirt: [['c', 36, -20], ['c', 78, 6], ['c', 112, 62], ['c', 126, 130], ['c', 136, 206], ['p', 120, -72], ['p', 100, -28], ['p', -90, -28], ['p', -100, -76], ['c', -106, 190], ['c', -120, 120], ['c', -120, 58], ['c', -92, 8], ['c', -40, -20]], hip: [['p', -98, -48], ['p', -112, 6], ['p', -108, 56], ['p', -40, 84], ['p', 50, 80], ['p', 104, 40], ['p', 112, -10], ['p', 100, -44]], sh: [-66, 54, 60, 56], hips: [-36, 26, 40, 24], neck: [-2, 40], band: [-108, 122, 8] },
};
T.back = T.front;
function backHead() {
  const N = new Path2D('M-322,-900 L-322,-470 C-316,-380 -262,-300 -180,-282 C-110,-268 -60,-300 0,-300 C60,-300 110,-268 180,-282 C262,-300 316,-380 322,-470 L322,-900 Z'), B = new Path2D('M-330,-600 C-394,-650 -404,-720 -392,-800 C-420,-838 -436,-880 -416,-950 C-384,-1062 -220,-1150 0,-1166 C220,-1150 384,-1062 416,-950 C436,-880 420,-838 392,-800 C404,-720 394,-650 330,-600 Q0,-520 -330,-600 Z');
  shape(HEAD, C.skin); [-1, 1].forEach(k => shape(ell(k * 338, -640, 62), C.skinL)); shape(N, C.hair); line('M-150,-420 L-150,-330 M0,-440 L0,-350 M150,-420 L150,-330', C.hairL, 13);
  shape('M10,-1150 L18,-1198', null, C.hair, 40); shape(B, C.hairL); clipTo(B, () => { g.fillStyle = C.hair; g.save(); g.translate(-12, 34); g.scale(.95, 1); g.fill(B); g.restore(); g.fillRect(-400, -760, 800, 300); }); line('M-300,-628 Q0,-556 300,-628', C.hairL, 13);
}
function body(q) {
  const V = T[q.view], c = frame(q.S, q.sr ?? 0), p = frame(q.P, q.pr ?? 0), fr = { c, p }, map = pts => loop(pts.map(([f, x, y]) => fr[f](x, y))), side = q.view === 'q';
  const near = c(V.sh[0], V.sh[1]), far = c(V.sh[2], V.sh[3]), hn = p(V.hips[0], V.hips[1]), hf = p(V.hips[2], V.hips[3]);
  const nk = c(...[V.neck[0], -4]), hd = q.head ?? {}, hx = nk[0] + (hd.x ?? (side ? 10 : 0)), hy = nk[1] + (hd.y ?? -16);
  if (q.arms[1].back || side) arm(far, q.arms[1], side); if (q.arms[0].back) arm(near, q.arms[0], false);
  leg(hf, q.legs[1], side); leg(hn, q.legs[0], false);
  const hip = map(V.hip); shape(hip, C.pants);
  if (!side) { const m = p(0, 62), e = p(0, 100); line(`M${M(p(0, 14))} L${M(m)} M${M(p(-6, 70))} Q${M(p(-34, 74))} ${M(p(-52, 62))} M${M(p(6, 70))} Q${M(p(34, 74))} ${M(p(52, 62))}`, C.pantsS); line(`M${M(p(-108, 8))} Q${M(p(-98, 40))} ${M(p(-122, 54))} M${M(p(108, 8))} Q${M(p(98, 40))} ${M(p(122, 54))}`, C.pantsS); }
  else line(`M${M(p(66, 6))} Q${M(p(74, 34))} ${M(p(104, 40))}`, C.pantsS);
  // neck behind the collar
  const n0 = c(V.neck[0], 26), n1 = [lerp(n0[0], hx, .9), hy - 62]; shape(`M${M(n0)} L${M(n1)}`, null, C.skin, 84); if (!MODE) shape(`M${M([hx + (side ? 6 : 0), hy - 34])} l0,10`, null, C.skinD, 80);
  const shirt = map(V.shirt); shape(shirt, C.knit);
  clipTo(shirt, () => { g.fillStyle = C.knitS; const s = side ? loop([c(-150, 20), c(-104, 80), c(-92, 180), p(-70, -60), p(-60, 0), p(-160, 0)]) : loop([c(170, 60), c(122, 110), c(118, 200), p(98, -60), p(84, 0), p(180, 0)]); if (q.view !== 'back') g.fill(s); });
  const col = side ? [c(-44, -10), c(0, 18), c(42, -10)] : [c(-46, -12), c(0, q.view === 'back' ? 6 : 34), c(46, -12)]; shape(`M${M(col[0])} Q${M([col[1][0], col[1][1] + 12])} ${M(col[2])}`, null, C.knitS, 26);      // ribbed collar
  // sash: wraps the waist, knot at the side, two loose ends
  const [b0, b1, sag] = V.band, a0 = p(b0, -54), a1 = p(b1, -54), a2 = p(b1 - 1, -2), a3 = p(b0 + 1, -2), m0 = p((b0 + b1) / 2, -54 + sag * 2), m1 = p((b0 + b1) / 2, -2 + sag * 2);
  const hook = q.arms.find(a => a.pocket); const sash = () => {
    shape(`M${M(a0)} Q${M(m0)} ${M(a1)} L${M(a2)} Q${M(m1)} ${M(a3)} Z`, C.faja, C.faja, 5); line(`M${M(p(b0 + 8, -36))} Q${M(p((b0 + b1) / 2, -36 + sag * 2))} ${M(p(b1 - 10, -38))} M${M(p(b0 + 40, -16))} Q${M(p((b0 + b1) / 2, -18 + sag * 2))} ${M(p(b1 - 50, -20))}`, '#c9166a', 6);
    if (q.view !== 'back') { const kx = side ? -52 : hook ? -70 : 74, f = q.flow ?? 0; shape(`M${M(p(kx - 6, -22))} Q${M(p(kx - 26 - f * 60, 36))} ${M(p(kx - 34 - f * 110, 92 - f * 60))} L${M(p(kx - 2 - f * 90, 100 - f * 40))} Q${M(p(kx + 6 - f * 30, 40))} ${M(p(kx + 12, -20))} Z`, '#c9166a'); shape(`M${M(p(kx - 4, -22))} Q${M(p(kx + 4 - f * 40, 40))} ${M(p(kx + 4 - f * 80, 122 - f * 60))} L${M(p(kx + 38 - f * 70, 116 - f * 40))} Q${M(p(kx + 34 - f * 20, 40))} ${M(p(kx + 16, -22))} Z`, C.faja); const k = p(kx + 4, -26); shape(ell(k[0], k[1], 25, 23), C.faja); line(`M${M(p(kx - 10, -30))} Q${M(p(kx + 4, -20))} ${M(p(kx + 16, -32))}`, '#c9166a', 6); }
  };
  sash();
  const HS = .345; at(hx, hy - 22, hd.r ?? 0, HS, () => { g.translate(side ? -10 : 0, 196); if (q.view === 'back') backHead(); else if (side) headSide({ ...F0, lid: .16, brow: 6, ...q.face }); else head({ ...acting(11.3), tilt: 0, yaw: 0, nod: 0, sway: 0, pitch: 0, open: 0, lidL: .16, lidR: .16, gx: .1, gy: 0, ...q.face }); });
  if (!side && !q.arms[1].back) arm(far, q.arms[1], false); if (!q.arms[0].back) arm(near, q.arms[0], false); if (hook) { const f = hook === q.arms[0] ? -1 : 1; shape(loop([p(56 * f, 16), p(100 * f, 22), p(142 * f, 24), p(152 * f, 66), p(136 * f, 130), p(56 * f, 134), p(34 * f, 80)]), C.pants); line(`M${M(p(62 * f, 14))} Q${M(p(98 * f, 28))} ${M(p(140 * f, 24))}`, C.pantsS, 9); }
}
/* ---------- poses. S = middle of the shoulder line, P = pelvis; w = wrist, a = ankle ---------- */
const G = -44, UP = { lidL: .1, lidR: .1 }, POSES = {
  front: { view: 'front', S: [0, -790], P: [0, -455], arms: [{ w: [-164, -458], k: 1 }, { w: [164, -458], k: -1, f: -1 }], legs: [{ a: [-72, G], k: 1, w: -.78 }, { a: [72, G], k: -1, w: .78 }], face: UP },
  three: { view: 'q', S: [2, -790], P: [0, -455], arms: [{ w: [-74, -456], k: 1 }, { w: [104, -462], k: 1 }], legs: [{ a: [-40, G], k: -1 }, { a: [54, G - 6], k: -1 }], head: { x: 12 } },
  back: { view: 'back', S: [0, -790], P: [0, -455], arms: [{ w: [-164, -458], k: 1 }, { w: [164, -458], k: -1, f: -1 }], legs: [{ a: [-70, G - 4], k: 1, w: -.6 }, { a: [70, G - 4], k: -1, w: .6 }] },
  mate: { view: 'front', S: [-8, -784], sr: .05, P: [14, -452], pr: -.055, arms: [{ w: [-72, -612], k: 1, mate: { r: -.06 }, f: 1, from: .12 }, { w: [122, -452], k: -1, pocket: true }], legs: [{ a: [-112, G], k: 1, w: -.86 }, { a: [60, G], k: -1, w: .7 }], head: { r: -.05, x: 2 }, face: { ...UP, yaw: -.12 } },
  wave: { view: 'front', S: [6, -786], sr: -.05, P: [-10, -453], pr: .045, arms: [{ w: [-150, -452], k: 1 }, { w: [286, -826], k: 1, hand: 'open', r: .1, from: .2 }], legs: [{ a: [-58, G], k: 1, w: -.7 }, { a: [100, G], k: -1, w: .86 }], head: { r: .07 }, face: { open: .75, lidL: 0, lidR: 0, yaw: .1 } },
  walk: { view: 'q', S: [12, -776], sr: .02, P: [0, -440], arms: [{ w: [-172, -484], k: 1 }, { w: [206, -522], k: 1 }], legs: [{ a: [138, G - 14], r: -.32, k: -1 }, { a: [-140, G - 34], r: .55, toe: .55, k: -1 }], head: { x: 12 }, face: { lid: .2 }, flow: .15 },
  hop: { view: 'q', S: [18, -930], sr: .04, P: [0, -596], pr: -.03, arms: [{ w: [-228, -1034], k: -1, hand: 'open', f: -1 }, { w: [250, -1066], k: 1, hand: 'open' }], legs: [{ a: [-110, -286], r: .75, k: -1 }, { a: [112, -254], r: .12, k: -1 }], head: { x: 14, r: -.05 }, face: { lid: 0, open: .9, brow: 34, arch: 36, gy: -.2 }, flow: .5 },
  run: { view: 'q', S: [56, -800], sr: .14, P: [0, -474], pr: .07, arms: [{ w: [-22, -574], k: 1, hand: 'fist' }, { w: [292, -716], k: 1, hand: 'fist' }], legs: [{ a: [146, -140], r: -.2, k: -1 }, { a: [-226, -176], r: 1.0, toe: .1, k: -1 }], head: { x: 18, r: .03 }, face: { lid: 0, open: .55, brow: 26, flap: .16 }, flow: .9 },
};
function figure2(name, x, y, s, sh = 1) {
  const q = POSES[name], up = name === 'hop' ? .72 : name === 'run' ? .9 : 1; shape(ell(x + 6 * s, y + 2, 190 * s * up * sh, 26 * s * up), 'rgba(40,20,90,.24)');
  at(x, y, 0, s, () => { MODE = { col: C.white, grow: 13 }; body(q); MODE = null; body(q); });
}
function rays(cx, cy, r, a, b) { g.fillStyle = a; g.fillRect(0, 0, cv.width, cv.height); g.save(); g.translate(cx, cy); g.fillStyle = b; for (let i = 0; i < 14; i++) { g.rotate(PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * .11, -r); g.lineTo(r * .11, -r); g.fill(); } g.restore(); }
function label(t, x, y, px, col = C.white) { g.font = `700 ${px}px Barlow`; g.textAlign = 'center'; g.fillStyle = col; g.fillText(t, x, y); }
window.sheets = {
  hero() { cv.width = 1080; cv.height = 1920; rays(540, 900, 1700, '#ffc21a', '#ffd042'); g.fillStyle = '#23cc90'; g.fillRect(0, 1560, 1080, 360); g.fillStyle = '#3fe0a5'; g.fillRect(0, 1560, 1080, 16); figure2('mate', 540, 1730, 1.32); },
  turn() { cv.width = 2400; cv.height = 1500; rays(1200, 700, 2300, '#ff4d8d', '#ff6399'); g.fillStyle = '#ffc21a'; g.fillRect(0, 1240, 2400, 260); [['front', 'Vorne'], ['three', 'Halb seitlich'], ['back', 'Hinten']].forEach(([n, l], i) => { figure2(n, 430 + i * 770, 1320, 1); label(l, 430 + i * 770, 1440, 54, C.ink); }); },
  poses() { cv.width = 2400; cv.height = 2900; rays(1200, 1300, 3200, '#1f6bff', '#3a7dff'); [['mate', 'Stehen'], ['wave', 'Winken'], ['walk', 'Gehen'], ['hop', 'Hüpfen'], ['run', 'Rennen']].forEach(([n, l], i) => { const x = i < 2 ? 660 + i * 1080 : 420 + (i - 2) * 780, y = i < 2 ? 1310 : 2700; label(l, x, y + 110, 60); figure2(n, x, y, 1); }); },
};
window.bodyReady = document.fonts.load('700 60px Barlow');
}
