/* Don Anselmo on the move: walk, hop, run in ONE continuous take. Loads after scene.js and reuses its helpers and props.
   - Side-view rig: turned head, bendable torso, legs by inverse kinematics, shoes that bend at the ball of the foot.
   - Steps are driven by the distance travelled, so a foot on the ground never slides, also while speeding up.
   - X(t) is the path of the figure; the camera follows it softly. Everything is a pure function of time. */
{
Object.assign(C, { skin: '#f0875c', skinL: '#ffb28c', skinD: '#cf5f3a', hair: '#2a1c63', hairL: '#5f45e6', ink: '#2a1c63', knit: '#10d3c4', knitS: '#0aa9a2', faja: '#ff2e8c', pants: '#6d3dff', pantsS: '#4f23cf', shoe: '#ff4b2b', shoeS: '#d63418', sole: '#fff6e0' });
const SETS = [
  { bg: ['#ffc21a', '#ffe066'], hill: ['#ff9d1c', '#ff6a3d'], tile: ['#3fe0a5', '#23cc90'], word: 'CAMINA', a: { a: '#ff3f8e', l: '#ff9cc6', o: '#cf1f69' }, b: { a: '#3b7bff', l: '#a3c4ff', o: '#2257cc' } },
  { bg: ['#ff4d8d', '#ff947a'], hill: ['#e0267a', '#8a3dff'], tile: ['#ffd84a', '#ffc21a'], word: 'SALTA', a: { a: '#10c9b8', l: '#7df3e6', o: '#0a9488' }, b: { a: '#ff7a2f', l: '#ffc08a', o: '#d9541a' } },
  { bg: ['#1f6bff', '#4fb4ff'], hill: ['#1547d6', '#00c2d9'], tile: ['#ff7a59', '#ff6442'], word: 'CORRE', a: { a: '#ffc814', l: '#fff0a0', o: '#d99a00' }, b: { a: '#ff3f8e', l: '#ff9cc6', o: '#cf1f69' } },
];
const { sin, cos, PI, floor, abs, min, max, hypot, atan2 } = Math, TAU = PI * 2, SC = .8;

/* ================= rig ================= */
const HIP = 80, LEG = 266, ANK = HIP + 502, ROOT = ANK + 55, BALL = 74;       // ankle 55 above the ground, shoe bends at BALL
const rot = (x, y, a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
const curve3 = (a, c, b) => t => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]];
const bend = (a, b, c, k) => { const mix = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], p = mix(b, a, k), q = mix(b, c, k), s = (1 - k) / 2; return t => t < s ? mix(a, p, t / s) : t > 1 - s ? mix(q, c, (t - 1 + s) / s) : (u => mix(mix(p, b, u), mix(b, q, u), u))((t - s) / (1 - 2 * s)); };
function knee(hx, hy, ax, ay) {
  let dx = ax - hx, dy = ay - hy; const d = hypot(dx, dy) || 1, m = min(d, LEG * 2 - 3); dx *= m / d; dy *= m / d; const h = Math.sqrt(LEG * LEG - m * m / 4);
  return [hx + dx / 2 + dy / m * h, hy + dy / 2 - dx / m * h, hx + dx, hy + dy];
}
const THIGH = taper([0, 104], [.45, 80], [.78, 62], [.88, 52], [1, 48]), SLEEVE = taper([0, 70], [.5, 55], [1, 45]);
function shoe(x, y, r, toe, far) {
  at(x, y, r, 1, () => {
    const c = far ? C.shoeS : C.shoe;
    at(BALL, 40, -toe, 1, () => { shape(`M-46,-46 C-6,-52 54,-34 58,-4 L-46,-4 Z`, c); shape(box(-50, -10, 116, 25, 12), C.sole); });
    shape('M-44,-32 C-18,-20 8,-20 30,-34 L84,-8 L84,34 L-50,34 C-58,10 -56,-16 -44,-32 Z', c); shape(box(-56, 30, 146, 25, 12), C.sole);
  });
}
function leg(l, hx, hy, far) {
  const [kx, ky, ax, ay] = knee(hx, hy, l.x, l.y), path = bend([hx, hy], [kx, ky], [ax, ay], .36);
  limb(path, () => 28, far ? C.skinD : C.skin, .8, 1); shoe(ax, ay, l.r, l.toe, far);
  if (!far && !MODE) limb(path, THIGH, C.pantsS, .22, .865, 9, .15);
  limb(path, THIGH, far ? C.pantsS : C.pants, 0, .865, 0, .15); cuff(path, .868, 118, 30, far ? C.hair : C.faja);
}
function arm(a, sx, sy, far, mate) {
  const A = 168, ex = sx + sin(a.a) * A, ey = sy + cos(a.a) * A, w = a.a + a.b, hx = ex + sin(w) * A, hy = ey + cos(w) * A, path = bend([sx, sy], [ex, ey], [hx, hy], .42);
  if (mate) at(hx + 48, hy + 92, mate.r, .84, () => PROPS.mate({ a: '#14a86f', l: '#5fe0ab', o: '#0a7a4e' }));
  if (!far && !MODE) limb(path, SLEEVE, C.knitS, .2, .955, 9, .15);
  if (mate) at(hx, hy, 0, 1, () => { shape(ell(12, 4, 46, 50), C.skin); cap('M10,-22 Q46,-38 78,-28', 31, true); cap('M12,8 Q50,0 84,8', 31, true); cap('M12,36 Q46,34 74,42', 30, true); shape(ell(6, 6, 34, 46), C.skin); });
  else at(hx + sin(w) * 14, hy + cos(w) * 14, -w - a.w, 1.12, a.o > .5 ? handOpen : a.o < -.5 ? handFist : handRelax);
  limb(path, SLEEVE, far ? C.knitS : C.knit, 0, .955, 0, .15); cuff(path, .955, 102, 28, far ? C.pantsS : C.faja);
}
/* head in three-quarter view, looking right: back hair and ear on the near side, far eye and far moustache foreshortened */
const HEADS = new Path2D('M-318,-960 L-318,-400 C-296,-262 -150,-180 20,-180 C170,-180 292,-240 314,-352 L314,-960 Z');
const TOPS = new Path2D('M314,-800 Q130,-908 -36,-806 L-50,-668 C-56,-590 -118,-590 -132,-660 L-176,-530 C-204,-476 -306,-478 -330,-548 L-334,-690 C-384,-730 -394,-790 -376,-834 C-420,-838 -436,-880 -416,-950 C-384,-1062 -220,-1144 -20,-1162 C170,-1180 366,-1120 428,-1012 C474,-932 456,-850 374,-832 Z');
const NEARL = new Path2D('M14,-520 L-196,-438 C-246,-414 -258,-366 -254,-312 L-248,-262 C-242,-206 -152,-206 -148,-262 L-146,-318 C-142,-350 -112,-352 -84,-352 C-50,-352 -28,-384 14,-386 Z');
function headSide(f) {
  shape(HEADS, C.skinL); if (!MODE) { g.save(); g.clip(HEADS); g.fillStyle = C.skin; g.fillRect(-400, -1000, 682, 1000); g.restore(); }
  const gy = f.pitch * 24;
  if (!MODE) {
    const eye = (x, sx) => {
      const y = -566 + gy, lid = clamp(f.lid), cut = y - 72 + lid * 144; if (lid > .93) { shape(`M${x - 46 * sx},${y + 14} Q${x},${y + 44} ${x + 46 * sx},${y + 14}`, null, C.ink, 15); return; }
      g.save(); g.beginPath(); g.rect(x - 100, cut, 200, 220); g.clip(); const e = ell(x, y, 72 * sx, 72); shape(e, C.white); g.clip(e);
      shape(ell(x + f.gx * 30 * sx, max(y + f.gy * 30, cut + 16), 33 * sx, 33), C.ink); shape(ell(x + f.gx * 30 * sx + 9, max(y + f.gy * 30, cut + 16) - 12, 8), C.white); g.restore();
    };
    eye(64, 1); eye(206, .8);
    const mx = 132, top = -410 + gy, o = f.open * 96, bot = -350 + gy + o, w = 72;
    if (o > 6) {
      const m = new Path2D(`M${mx - w},${top} L${mx + w},${top} L${mx + w},${bot - o * .45} C${mx + w * .92},${bot + 12} ${mx - w * .92},${bot + 12} ${mx - w},${bot - o * .45} Z`);
      g.save(); g.clip(m); g.fillStyle = '#960516'; g.fill(m); shape(ell(mx + 4, bot + 8, w * .7, min(46, o * .6)), '#dc2f40'); g.fillStyle = C.white; g.fillRect(mx - w, top, w * 2, 82); g.restore();
    } else shape(`M${mx - 56},${-338 + gy} Q${mx},${-300 + gy} ${mx + 56},${-342 + gy}`, null, C.skinD, LINE);
  }
  at(150, -500 + gy * 1.1, -f.flap, 1, () => { g.translate(0, 500); shape(NEARL, C.hair); });                 // the moustache flaps with the movement
  at(150, -500 + gy * 1.1, f.flap * .8, [-.66, 1], () => { g.translate(0, 500); shape(NEARL, C.hair); });
  if (!MODE) {
    shape(ell(162, -508 + gy * 1.3, 50, 47), C.skin);
    const brow = (x, sx, s) => at(x, -680 + gy - f.brow, s * f.rot, [sx, 1], () => shape(`M-66,${f.arch * .4} Q0,${-f.arch * 1.3} 66,${f.arch * .4}`, null, C.ink, 62)); brow(44, .92, -1); brow(226, .66, 1);
  }
  at(0, f.hat * .5, 0, 1, () => {
    at(20, -1150, f.hat * .012, 1, () => shape('M0,0 L12,-46', null, C.hair, 40)); shape(TOPS, C.hairL); if (MODE) return;
    g.save(); g.clip(TOPS); g.fillStyle = C.hair; g.save(); g.translate(-14, 32); g.scale(.95, 1); g.fill(TOPS); g.restore(); g.fillRect(-300, -860, 640, 400); g.restore();
  });
  shape(ell(-150, -634, 60, 66), C.skin); if (!MODE) shape('M-166,-662 C-126,-682 -112,-622 -144,-606', null, C.skinD, 13);
}
/* the whole figure. q: bob, up, sq, lean, curl, twist, legs[near, far], arms[near, far], head tilt/offset, face */
function man(q) {
  g.save(); g.scale(1 + q.sq * .5, 1 - q.sq); g.translate(0, -ROOT + q.bob - q.up);
  const p0 = [0, HIP - 6], v = rot(0, -262 - q.long, q.lean), p2 = [p0[0] + v[0], p0[1] + v[1]], nrm = rot(1, 0, q.lean), pc = [(p0[0] + p2[0]) / 2 + nrm[0] * q.curl, (p0[1] + p2[1]) / 2 + nrm[1] * q.curl], spine = curve3(p0, pc, p2);
  const nk = atan2(p2[0] - pc[0], pc[1] - p2[1]), sh = (dx, dy) => { const o = rot(dx, dy, q.lean); return [p2[0] + o[0], p2[1] + o[1]]; }, tw = q.twist * 46;
  const near = sh(-62 + tw, 92), far = sh(74 - tw, 80);
  arm(q.arms[1], ...far, true, q.mate); leg(q.legs[1], 42 + tw * .5, HIP, true);
  leg(q.legs[0], -30 - tw * .5, HIP, false); shape(ell(0, HIP - 8, 172, 140), C.pants);
  const tail = rot(-168, 44, q.lean * .4), fl = q.flow;                                                       // loose end of the sash
  shape(`M${tail[0]},${tail[1]} q${-50 - fl * 60},${40 - fl * 34} ${-70 - fl * 90},${92 - fl * 84} l40,6 l14,34 q${20 + fl * 30},${-60 + fl * 20} ${60 + fl * 60},${-96 + fl * 40} Z`, C.faja);
  limb(spine, taper([0, 178], [.4, 188], [1, 158]), C.knit, .1, 1); cuff(spine, .06, 366, 62, C.faja);
  at(p2[0] + nrm[0] * 14, p2[1] + 60 + q.hy, nk * .35 + q.tilt, .74, () => { g.translate(0, 210); headSide(q.face); });
  arm(q.arms[0], ...near, false);
  g.restore();
}

/* ================= poses ================= */
const GAIT = { walk: { T: .94, S: .6, A: 188, L: 70, off: .75, hit: -.42 }, run: { T: .5, S: .32, A: 262, L: 250, off: 1.05, hit: -.3 } };
for (const G of Object.values(GAIT)) { G.v = 2 * G.A / (G.S * G.T); G.D = G.v * G.T; }
function foot(G, u) {
  u = (u % 1 + 1) % 1; let x, r, lift = 0, toe = 0;
  if (u < G.S) { const k = u / G.S; x = G.A - 2 * G.A * k; r = k < .2 ? lerp(G.hit, 0, io(k / .2)) : k > .55 ? G.off * Math.pow((k - .55) / .45, 1.5) : 0; toe = max(0, r); }
  else { const k = (u - G.S) / (1 - G.S), h = k * k * (3 - 2 * k), m = 2 * G.A * (1 - G.S) / G.S * k * (1 - k) * (1 - 2 * k); x = lerp(-G.A, G.A, h) - m * .8; r = k < .25 ? lerp(G.off, G.off * 1.2, k / .25) : lerp(G.off * 1.2, G.hit, io((k - .25) / .75)); lift = sin(PI * Math.pow(k, .8)) * G.L; toe = max(0, G.off * (1 - k * 3)); }
  const px = r > 0 ? BALL : -50, [ox, oy] = rot(px, 55, r);                                                    // roll over the ball of the foot or the heel
  return { x: x + px - ox, y: 55 - oy - lift, r, toe };
}
const legsOf = (G, u, bob) => [0, .5].map((o, i) => { const f = foot(G, u + o); return { x: f.x + (i ? 26 : -20), y: ANK + f.y - bob, r: f.r, toe: f.toe }; });
const F0 = { lid: .22, gx: .35, gy: 0, open: 0, brow: 0, rot: .12, arch: 26, pitch: 0, flap: 0, hat: 0 };
function walk(u, t) {                                                        // proud, chest out, heavy on the down beat
  const G = GAIT.walk, b2 = (d) => cos(TAU * 2 * (u - d)), b1 = d => cos(TAU * (u - d)), bob = 20 + 20 * b2(.09), blink = abs((t + .5) % 1.9 - .1) < .07;
  return { bob, up: 0, sq: .012 * b2(.09), long: -10 * b2(.12), lean: -.05 + .03 * b2(.2), curl: 26 + 8 * b2(.15), twist: -b1(.02), legs: legsOf(G, u, bob),
    arms: [{ a: -.72 * b1(.02) + .05, b: .3 - .26 * b1(.1), w: -.25 * b1(.2), o: 0 }, { a: .72 * b1(.02) + .05, b: .3 + .26 * b1(.1), w: .25 * b1(.2), o: 0 }],
    tilt: .02 + .035 * b2(.24), hy: 9 * b2(.2), flow: .12 + .1 * b2(.3), face: { ...F0, lid: blink ? 1 : .3, flap: .1 * b2(.27), hat: 16 * b2(.3), brow: 8, pitch: -.1 } };
}
function run(u, t, fear) {                                                   // stretched, leaning in, looking back at the alfajor
  const G = GAIT.run, b2 = d => cos(TAU * 2 * (u - d)), b1 = d => cos(TAU * (u - d)), bob = 58 + 36 * b2(.15);
  return { bob, up: 0, sq: .018 * b2(.15), long: 12 - 14 * b2(.15), lean: .46 + .04 * b2(.25), curl: -22 + 14 * b2(.2), twist: -b1(-.02) * 1.15, legs: legsOf(G, u, bob),
    arms: [{ a: -.92 * b1(-.02) - .42, b: 1.5 + .22 * b1(.08), w: 0, o: -1 }, { a: .95 + .06 * b2(.3), b: .62 - .06 * b2(.3), w: 0, o: 0 }], mateR: -.12 + .1 * b2(.35),
    tilt: -.12 + .035 * b2(.3), hy: 13 * b2(.25), flow: .95 + .12 * b2(.35),
    face: { ...F0, lid: 0, gx: fear ? -.75 : .5, gy: fear ? .05 : 0, open: fear ? .85 + .15 * b2(.1) : .5, brow: fear ? 54 : 34, rot: fear ? -.22 : .1, arch: fear ? 26 : 34, flap: .26 + .14 * b2(.32), hat: 22 * b2(.33) - 6 } };
}
/* hop: key poses with smooth tangents. [time, bob, lean, curl, long, near foot x, y-lift, r, toe, far foot x, lift, r, toe, arm near a, b, arm far a, b, tilt, open, brow] */
const HOPS = [{ cr: .3, air: .5, h: 210, d: 640 }, { cr: .26, air: .58, h: 320, d: 780 }, { cr: .34, air: .84, h: 520, d: 1080, big: 1 }], LAND = .13;
function hopKeys(H) {
  const c = H.cr, a = H.air, e = c + a, S1 = H.big ? 1 : 0;
  return [
    [0, 120, .3, -20, -10, 30, 0, 0, 0, 66, 0, 0, 0, .2, .3, .3, .3, .02, .1, 4],
    [c * .55, 215, .52, -52, -34, 30, 0, 0, 0, 66, 0, 0, 0, -1.15, .25, -.95, .25, -.22, 0, -14],
    [c * .82, 120, .4, -20, 10, 30, 14, .3, .3, 66, 14, .3, .3, -.2, .3, 0, .3, -.16, .3, 10],
    [c, -4, .2, 24, 34, 8, 66, .95, .75, 44, 66, .95, .75, 1.25, .3, 1.75, .35, -.12, .8, 40],
    [c + a * .22, -6, .1, 34, 26, S1 ? -190 : -120, 190, .95, 0, S1 ? 60 : -60, 170, .7, 0, 1.5, .2, 2.1, .2, -.08, 1, 54],
    [c + a * .5, 0, S1 ? .02 : .24, S1 ? 30 : -26, S1 ? 18 : -12, S1 ? -290 : 0, S1 ? 230 : 250, S1 ? .8 : .2, 0, S1 ? 310 : 50, S1 ? 250 : 262, S1 ? -.25 : .15, 0, S1 ? -1.9 : 1.45, .25, S1 ? 2.0 : 1.95, .25, -.02, 1, 58],
    [c + a * .8, 0, .16, -16, 0, 60, 120, -.15, 0, 130, 130, -.2, 0, S1 ? .4 : 1.35, .4, 1.8, .4, .06, .8, 44],
    [e, 14, .16, -10, 4, 40, 0, -.06, 0, 90, 0, -.06, 0, 1.2, .5, 1.3, .5, .1, .5, 26],
    [e + LAND, 180, .42, -44, -30, 36, 0, 0, 0, 80, 0, 0, 0, .3, .5, .4, .5, .14, .1, -4],
  ];
}
function track(K, t) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], p = K[max(0, i - 1)], n = K[min(K.length - 1, i + 2)], dt = b[0] - a[0], k = clamp((t - a[0]) / dt), k2 = k * k, k3 = k2 * k;
  return a.map((v, j) => { const m0 = (b[j] - p[j]) / (b[0] - p[0]) * dt, m1 = (n[j] - a[j]) / (n[0] - a[0]) * dt; return (2 * k3 - 3 * k2 + 1) * v + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * b[j] + (k3 - k2) * m1; });
}
function hop(H, u) {
  const [, bob, lean, curl, long, nx, nl, nr, nt, fx, fl, fr, ft, na, nb, fa, fb, tilt, open, brow] = track(hopKeys(H), u), k = clamp((u - H.cr) / H.air), air = k > 0 && k < 1, up = 4 * H.h * k * (1 - k), vy = air ? 1 - 2 * k : 0, land = u > H.cr + H.air ? sin(clamp((u - H.cr - H.air) / LAND) * PI) : 0;
  const L = (x, l, r, toe) => { const px = r > 0 ? BALL : 0, [ox, oy] = rot(px, 55, r), roll = clamp(1 - k * 5); return { x: x + (px - ox) * roll, y: ANK - bob + ((55 - oy) - 0) * roll - max(0, l) * io(clamp(k / .2)), r, toe }; };
  return { bob, up, sq: air ? -.05 * abs(vy) : .05 * land, long, lean, curl, twist: H.big && air ? -.6 * sin(k * PI) : 0, legs: [L(nx, nl, nr, nt), L(fx, fl, fr, ft)],
    arms: [{ a: na, b: nb, w: 0, o: air ? 1 : 0 }, { a: fa, b: fb, w: 0, o: air ? 1 : 0 }], tilt, hy: -16 * vy + 14 * land, flow: air ? .5 - vy * .45 : .1,
    face: { ...F0, lid: air ? 0 : .3, open: clamp(open), brow, rot: .1, arch: air ? 38 : 20, gy: air ? .5 * k : 0, flap: -.24 * vy + .16 * land, hat: vy * 22 - (air && H.big ? 46 * sin(k * PI) : 0) + 14 * land } };
}
const mixPose = (a, b, k) => typeof a === 'number' ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => mixPose(v, b[i], k)) : typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(n => [n, mixPose(a[n], b[n] ?? a[n], k)])) : b;

/* ================= the path ================= */
const T1 = 3.76, HT = []; { let t = T1, x = GAIT.walk.v * T1 + 40; for (const H of HOPS) { HT.push({ ...H, t, x }); t += H.cr + H.air; x += H.d; } HT.end = t; HT.x = x; }
const T2 = HT.end + LAND, EXIT = T2 + 4.05, DUR2 = EXIT + .8, ACC = .55;
const runDist = t => { const v = GAIT.run.v, a = t - T2; return a < ACC ? v * (.35 * a + .65 * a * a / (2 * ACC)) : v * (a - .325 * ACC); };
function X(t) {
  if (t < T1) return GAIT.walk.v * t; if (t >= T2) return HT.x + runDist(t);
  let i = HT.length - 1; while (i && HT[i].t > t) i--; const H = HT[i]; return H.x - (i ? 0 : 40 * (1 - out(clamp((t - T1) / .2)))) + H.d * clamp((t - H.t - H.cr) / H.air);
}
function pose(t) {
  if (t < T1) return walk(GAIT.walk.v * t / GAIT.walk.D, t);
  if (t < T2) {
    let i = HT.length - 1; while (i && HT[i].t > t) i--; const H = HT[i], u = t - H.t; let q = hop(H, u);
    if (i && u < LAND * 1.7) q = mixPose(hop(HT[i - 1], HT[i - 1].cr + HT[i - 1].air + u), q, io(u / LAND / 1.7));
    if (!i && u < .16) q = mixPose(walk(GAIT.walk.v * T1 / GAIT.walk.D, t), q, io(u / .16)); return q;
  }
  const u = runDist(t) / GAIT.run.D + .1, a = t - T2, q = run(u, t, a > .75); q.lean += .16 * (1 - clamp(a / .6));
  if (a < .14) { const p = hop(HT[2], HT[2].cr + HT[2].air + LAND); return { ...mixPose(p, q, io(a / .14)), mateR: q.mateR }; } return q;
}
const camX = t => { const c = min(t, EXIT); let s = 0; for (let i = -6; i <= 6; i++) s += X(max(0, c + i * .05)); return s / 13 * SC + key(t, [[0, 60], [T1, 90, io, .8], [T2 + .4, -70, io, 1.2]]); };

/* ================= world ================= */
const TILE = 300;
const poly = (pts, col) => quad(pts, col);
function world(set, t) {
  const X0 = cam.x; g.fillStyle = grad(0, 1200, ...set.bg); g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, 760); g.rotate(t * .1); g.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(-190, -1700); g.lineTo(190, -1700); g.fill(); } g.restore();
  shape(wave(1090, 70, 150, 1.2, X0 * .1, 0), set.hill[0]); shape(wave(1190, 52, 118, 3.1, X0 * .22, 0), set.hill[1]);
  const z1 = 1500, z0 = -1000, h = 2400; poly([[X0 - h, 0, z1], [X0 + h, 0, z1], [X0 + h, 0, z0], [X0 - h, 0, z0]], set.tile[0]);
  for (let i = floor((X0 - h) / TILE); i * TILE < X0 + h; i++) for (let j = 0; j * TILE < z1 - z0; j++) if ((i + j) & 1) { const a = z0 + j * TILE, b = min(z1, a + TILE); poly([[i * TILE, 0, a], [(i + 1) * TILE, 0, a], [(i + 1) * TILE, 0, b], [i * TILE, 0, b]], set.tile[1]); }
  row(set, 760, 780, 1.25, 2);
}
const NAMES = ['termo', 'yerba', 'pava', 'azucar', 'factura', 'mate', 'alfajor'];
function stand(n, x, z, s, c) { const [px, py, k] = proj(x, 0, z); if (abs(px - W / 2) > 900) return; shape(ell(px, py, 130 * k * s, 26 * k * s), 'rgba(40,20,90,.2)'); at(px, py, 0, k * s, () => PROPS[n](c)); }
function row(set, z, gap, s, off) { const span = (z + cam.d) * .5 + 400; for (let i = floor((cam.x - span) / gap); i * gap < cam.x + span; i++) stand(NAMES[((i * 5 + off) % 7 + 7) % 7], i * gap + off * 90, z, s, (i + off) & 1 ? set.a : set.b); }
const EDGE = [(HT[0].x - 330) * SC, (HT.x + 420) * SC];                        // world x where one colour world ends and the next begins
function worlds(t) {
  world(SETS[0], t); EDGE.forEach((e, i) => {
    const line = s => { const a = proj(e + s, 0, -900), b = proj(e + s, 0, 1500), top = b[0] + (b[0] - W / 2) * .15; return [[a[0], a[1]], [b[0], b[1]], [top, -10]]; }, L = line(0); if (min(...L.map(p => p[0])) > W + 60) return;
    const clip = pts => { g.beginPath(); g.moveTo(...pts[0]); g.lineTo(...pts[1]); g.lineTo(...pts[2]); g.lineTo(W + 4000, -10); g.lineTo(W + 4000, H + 900); g.lineTo(pts[0][0], H + 900); g.closePath(); };
    g.save(); clip(L); g.clip(); world(SETS[i + 1], t); g.restore(); g.beginPath(); g.moveTo(...L[0]); g.lineTo(...L[1]); g.lineTo(...L[2]); g.strokeStyle = C.white; g.lineWidth = 22; g.lineJoin = 'round'; g.stroke();
  });
}
function word(t) {
  const i = t < T1 ? 0 : t < T2 ? 1 : 2, a = t - [0, T1, T2][i], set = SETS[i], p = i ? back(clamp(a / .28)) : 1;
  g.textAlign = 'center'; g.lineJoin = 'round'; g.letterSpacing = '4px'; g.font = '700 200px Barlow'; const fs = min(1.7, 940 / g.measureText(set.word).width) * lerp(.55, 1, p);
  at(W / 2, 385, -.03 + (1 - p) * .12, fs, () => { g.fillStyle = g.strokeStyle = set.hill[1]; g.lineWidth = 14; g.strokeText(set.word, 5, 9); g.fillText(set.word, 5, 9); g.fillStyle = g.strokeStyle = C.white; g.lineWidth = 6; g.strokeText(set.word, 0, 0); g.fillText(set.word, 0, 0); });
}
function puff(x, a, dir, s) { if (a <= 0 || a >= 1) return; for (let i = 0; i < 4; i++) { const [px, py, k] = proj(x + dir * (30 + i * 50) * out(a) * s, (12 + i * 22) * a * s, -20); shape(ell(px, py - 12, (38 - i * 6) * s * k * sin(PI * Math.pow(a, .55))), C.white); } }
function alfajor(x, y, R, a) {                                                 // the giant one, rolling on its edge
  const [px, py, k] = proj(x, y + R, 30); shape(ell(proj(x, 0, 30)[0], proj(x, 0, 30)[1], R * k * .9, 46 * k), 'rgba(40,20,90,.3)');
  at(px, py, 0, k, () => {
    shape(ell(0, 0, R + 17), C.white); shape(ell(-34, 0, R), '#c21a68'); shape(ell(0, 0, R), '#ff5fa8'); g.save(); g.clip(ell(0, 0, R)); shape(ell(26, 26, R - 4), '#ff3f8e'); g.restore();
    g.rotate(a); const p = new Path2D(); for (let i = 0; i <= 96; i++) { const b = i / 96 * TAU, r = R * (.7 + .06 * sin(b * 9)); p.lineTo(cos(b) * r, sin(b) * r); } p.closePath(); shape(p, '#fff0c2');
    for (let i = 0; i < 22; i++) { const b = i * 2.4, r = R * .6 * Math.sqrt((i + .6) / 22); at(cos(b) * r, sin(b) * r, i * 1.9, 1, () => shape(box(-24, -9, 48, 18, 9), ['#10d3c4', '#6d3dff', '#ff4b2b', '#ffc814'][i % 4])); }
  });
}
function draw2(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); const x = X(t) * SC, q = pose(t), a = t - T2, fear = clamp((a - .55) / .4), R = 400;
  cam = { x: camX(t), h: 700, d: 2000, fy: 1520 + min(150, q.up * .3) }; let sh = 0; HT.forEach(H => { const b = t - H.t - H.cr - H.air; if (b > 0 && b < .3) sh += Math.exp(-b * 16) * (H.big ? 20 : 8); }); if (fear && t < EXIT + .6) sh += 5 * fear;
  cam.fy += sin(t * 90) * sh; cam.H0 = cam.fy - F * cam.h / cam.d;
  worlds(t); word(t);
  if (a > .1) { g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = 480 + i * 112 + (i * 53) % 60, w = 190 + (i * 71) % 220, sx = W + 300 - ((t * (2600 + (i * 311) % 900) + i * 517) % (W + 900)); shape(`M${sx},${y} L${sx + w},${y}`, null, `rgba(255,255,255,${.7 * clamp(a / .4)})`, 9 + i % 3 * 5); } }
  // obstacles under each hop
  [['alfajor', 1.15, 'a'], ['azucar', 1.5, 'b'], ['mate', 1.75, 'a']].forEach(([n, s, c], i) => stand(n, (HT[i].x + HT[i].d * .5 + 30) * SC, 0, s, SETS[1][c]));
  if (a > .3) { const ax = x - lerp(1500, 690, out(clamp((a - .3) / .9))) + (t > EXIT ? (t - EXIT) * 700 : 0), hopA = abs(sin(X(t) / 520)) * 40; alfajor(ax, hopA, R, ax / R); puff(ax - 200, (t * 3.1) % 1, -1, 1.7); }
  const [px, py, k] = proj(x, 0, 0), s = clamp(1 - q.up / 1000, .4, 1);
  shape(ell(px + 6, py + 4, 220 * k * s, 36 * k * s), 'rgba(40,20,90,.28)');
  HT.forEach(H => { const b = (t - H.t - H.cr - H.air) / .5, lx = (H.x + H.d + 60) * SC, c = (t - H.t - H.cr) / .4; puff(lx + 120, b, 1, H.big ? 1.9 : 1.3); puff(lx - 60, b, -1, H.big ? 1.9 : 1.3); puff((H.x + 20) * SC, c, -1, 1.1); });
  if (a > 0) { const G = GAIT.run, d = runDist(t); for (let n = 0; n < 40; n++) { const dn = (n * .5 - .1 + G.S * .9) * G.D; if (d > dn) puff((HT.x + dn - 200) * SC, (d - dn) / G.v / .34, -1, 1.25); } }
  const m = { ...q, mate: a > 0 ? { r: q.mateR } : null }; at(px, py, 0, k * SC, () => { MODE = { col: C.white, grow: 17 }; man(m); MODE = null; man(m); });
  if (a > .3) for (let i = 0; i < 5; i++) { const u = (t * 2.4 + i / 5) % 1, dx = px - 190 - u * 330 - i * 10, dy = py - 760 * k - 130 * sin(u * PI) + u * u * 300; shape(ell(dx, dy, 13 * (1 - u * .5), 16 * (1 - u * .5)), '#9fe8ff', C.white, 5); }
  if (t < T1) stand('factura', 360, -660, .75, SETS[0].b);
}
const steps = (G, t0, t1, d, v) => { const r = []; for (let n = 0, p = -1, t = t0; t < t1; t += 1 / 240) { const c = floor(d(t) / (G.D / 2)); if (c > p) { if (p >= 0) r.push(['pop_2', +t.toFixed(3), v, .12]); p = c; } } return r; };
window.parts = { headSide, shoe, knee2: knee, F0 };
window.scene = {
  draw: draw2, pose, X, ROOT, BALL, DUR: +DUR2.toFixed(3), ready: document.fonts.load('700 200px Barlow'), tense: 0, happy: .05, T1, T2, EXIT,
  sheet: [1.0, 1.12, 1.24, 1.36, 1.48, 3.6, 3.95, 4.08, 4.3, 4.5, 4.75, 5.1, 5.6, 5.9, 6.1, 6.3, 6.6, T2 + .1, T2 + .5, T2 + 1.5, T2 + 1.56, T2 + 1.62, T2 + 1.68, T2 + 1.74, EXIT + .45],
  cues: [...steps(GAIT.walk, 0, T1, t => GAIT.walk.v * t, .18), ...HT.flatMap(H => [['swish_1', H.t + H.cr, .5], [H.big ? 'boom_2' : 'body_thud_1', H.t + H.cr + H.air, .4]]), ['party_horn_1', HT[2].t + HT[2].cr + .1, .25], ['whoosh_2', T2 + .1, .5], ['boom_3', T2 + .75, .35], ...steps(GAIT.run, T2, EXIT, runDist, .24), ['whoosh_5', EXIT + .1, .6]],
};
}
