/* Don Anselmo from ANY side. Loads after scene.js, moves.js, hands.js and body.js.
   He stays a flat drawing, but it is made anew for every angle between him and the camera:
   - what lies ON a round form (eyes, hair, pockets, knot) sits at an angle u around it (0 front, PI/2 his left side, PI back) and wanders and narrows;
   - what sticks out (shoes, nose, ears) and the joints of arms and legs are points in space [x, y, z], z = where he looks, turned into the picture;
   - far things are drawn first. Light is drawn too: a flat dark strip away from the sun, a thin light one towards it.
   Units as in body.js: ground y = 0, y down, about 910 tall. */
{
const { PI, sin, cos, asin, atan2, hypot, abs, sign, sqrt, min, max } = Math, { poly, inside, line, mateIn, FACE, CAP } = kit;
const FAJ = '#c9166a', PD = '#3d1aa8', KD = '#07857f', SKM = '#dd7049', FAL = '#ff7ab8', PL = '#9672ff', KL = '#6cf0e4', SHL = '#ff8668';
const wrapPi = a => atan2(sin(a), cos(a)), D = PI / 180;

/* all pieces run clockwise, so they add up to one form; cut = straight end (sleeve, trouser leg) */
function tube(P, r, cut) { const p = new Path2D(); for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], t = atan2(by - ay, bx - ax), o = new Path2D(); if (cut && i === P.length - 1) { o.moveTo(bx + r * sin(t), by - r * cos(t)); o.lineTo(bx - r * sin(t), by + r * cos(t)); } else o.arc(bx, by, r, t - PI / 2, t + PI / 2); o.arc(ax, ay, r, t + PI / 2, t + PI * 1.5); o.closePath(); p.addPath(o); } return p; }
/* soft bend through shoulder, elbow, wrist (hip, knee, ankle): straight bars, only the joint is rounded */
function bent([a, b, c], k = .32) { const m = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], p = m(b, a, k), q = m(b, c, k), o = [a]; for (let t = 0; t <= 1.001; t += .125) o.push(m(m(p, b, t), m(b, q, t), t)); return [...o, c]; }
function hull(P) { const p = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), k = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), H = []; for (const l of [p, [...p].reverse()]) { const n = H.length; for (const q of l) { while (H.length >= n + 2 && k(H.at(-2), H.at(-1), q) <= 0) H.pop(); H.push(q); } H.pop(); } const d = new Path2D(); H.forEach((q, i) => i ? d.lineTo(...q) : d.moveTo(...q)); d.closePath(); return d; }
/* round form in three flat tones: light edge towards the sun (dl wide), dark strip away from it (dd wide) */
let L = 1;
/* SOFT = 1: the edge between light and shade is blurred, as on a really round form, and metal and cloth get a soft highlight. 0 = the flat sheets. */
let SOFT = 0;
/* fill whose edge is soft: only the blurred shadow of the shape lands in the picture, the shape itself stays far outside */
function softFill(p, col, blur) { const m = g.getTransform(), k = hypot(m.a, m.b); g.save(); g.setTransform(m.a, m.b, m.c, m.d, m.e - 9000, m.f); g.shadowOffsetX = 9000; g.shadowBlur = blur * k; g.shadowColor = g.fillStyle = col; g.fill(p); g.restore(); }
function gloss(p, x, y, rx, ry, a = .6, col = '255,255,255') { if (MODE || !SOFT) return; g.save(); g.clip(p); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.45, `rgba(${col},${a * .4})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
function vol(p, base, dark, light, dd, dl = 5) {
  shape(p, base); if (MODE) return;
  g.save(); g.clip(p);
  if (SOFT) {
    if (light) { g.fillStyle = light; g.fill(p); g.translate(-L * dl * 1.3, dl * .6); g.clip(p); g.translate(L * dl * 1.3, -dl * .6); }
    g.fillStyle = dark; g.fillRect(-4000, -4000, 8000, 6000); g.translate(L * dd * .75, -dd * .12); softFill(p, base, max(6, dd * 1.25));
    g.restore(); return;
  }
  if (light) { g.fillStyle = light; g.fill(p); g.translate(-L * dl, dl * .4); g.clip(p); g.translate(L * dl, -dl * .4); }
  g.fillStyle = dark; g.fillRect(-4000, -4000, 8000, 6000); g.translate(L * dd, -dd * .15); g.fillStyle = base; g.fill(p); g.restore();
}
/* a round form with half width rx seen from the front and rz seen from the side */
function round(rx, rz, turn) {
  const W = hypot(rx * cos(turn), rz * sin(turn)), f = atan2(rz * sin(turn), rx * cos(turn));
  return { W, on: (u, k = 1) => { const a = wrapPi(u + f); return { x: W * k * sin(a), c: cos(a) }; },
    /* points of a flat drawing, given as seen from straight ahead of the angle u0 */
    lay(P, u0 = 0) { const m = wrapPi(u0 + f), A = P.map(([x, y]) => [m + asin(clamp(x / rx, -1, 1)), y]); return A.every(([a]) => abs(a) > PI / 2) ? null : A.map(([a, y]) => [W * sin(clamp(a, -PI / 2, PI / 2)), y]); } };
}
const stroke = (P, col, w) => P && P.length > 1 && line('M' + P.map(p => p.map(v => v.toFixed(1)).join()).join('L'), col, w);

/* Poses are points in space (body frame: x = his left, y down, z = where he looks). Arms hang BESIDE the body, never on it. */
const REST = { R: { p: [[-80, -489, 0], [-111, -400, -8], [-124, -306, 12]] }, L: { p: [[80, -489, 0], [111, -400, -8], [124, -306, 12]] } };
const STANCE = { arms: REST, feet: [[-52, 0, -10, -24], [52, 0, 10, 24]] };                                // foot: x, y, z of the ankle, toes out in degrees, toes down in radians
const MATE = { ...STANCE, arms: { L: REST.L, R: { p: [[-80, -489, 0], [-128, -408, 0], [-198, -448, 34]], mate: true } }, head: .04 };

/* ---------- looks: b = base, d = dark, l = light edge, x = darkest ---------- */
const ANS = {
  sleeve: { b: C.knit, d: C.knitS, l: KL, x: KD, xx: '#056660' }, leg: { b: C.pants, d: C.pantsS, l: PL, x: PD, xx: '#2f1288' }, shoe: { b: C.shoe, d: C.shoeS, l: SHL, x: '#b32a12' }, sole: { b: C.sole, d: '#e6d9ba', x: '#d3c5a4' }, laces: true,
  skin: { b: C.skin, l: C.skinL, d: C.skinD, x: SKM }, hair: C.hair, hairL: C.hairL, mous: C.hair, hat: 'boina',
};
const STEEL = { b: '#c3bcf5', d: '#968bdc', l: '#f1eeff', x: '#7266bd' }, MAIL = { b: '#8d80d8', d: '#6d5fc0', l: '#b9b0f0', x: '#54479f' };
/* a knight is the same figure in other clothes: same measures, same hands, same light */
const knightLook = (o) => ({ sleeve: MAIL, leg: MAIL, shoe: STEEL, sole: { b: '#7266bd', d: '#5d51a6', x: '#54479f' }, glove: { skin: '#c3bcf5', skinL: '#f1eeff', skinD: '#7266bd' }, skin: ANS.skin, hair: C.hair, hairL: C.hairL, knight: true, belt: { b: C.ink, d: '#1b1145', l: '#5f45e6' }, ...o });

/* bend a two-bar limb from a to b (both l long) with the joint pushed towards `pole` */
function knee(a, b, l, pole) {
  let d = b.map((v, i) => v - a[i]); const n = hypot(...d) || 1, m = min(n, 2 * l - .5), u = d.map(v => v / n), h = sqrt(max(0, l * l - m * m / 4)), k = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2]; let q = pole.map((v, i) => v - k * u[i]); const w = hypot(...q) || 1;
  return [a.map((v, i) => v + u[i] * m / 2 + q[i] / w * h), a.map((v, i) => v + u[i] * m)];
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const n = hypot(...a) || 1; return a.map(v => v / n); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const withGlove = (gl, fn) => { if (!gl) return fn(); const k = { skin: C.skin, skinL: C.skinL, skinD: C.skinD }; Object.assign(C, gl); fn(); Object.assign(C, k); };

/* turn: body against the camera (0 = looks at us, + = to the right in the picture); headTurn the same for the head; high: how far we look down on him.
   pose: arms, feet, lean (forwards), drop (pelvis down), twist (shoulders against hips), head (tilt), flow (loose cloth, 0..1) */
function draw({ turn = 0, headTurn = turn, light = 1, high = .1, pose = STANCE, face = {}, look = ANS } = {}) {
  L = light; const c = cos(turn), s = sin(turn), pic = ([x, y, z]) => [x * c + z * s, y + (z * c - x * s) * high * (y > -270 ? 1 : 0), z * c - x * s];
  const { lean = 0, drop = 0, twist = 0, flow = 0 } = pose, lg = look.leg, upper = fn => { g.save(); g.translate(0, drop - 292); g.rotate(lean * s); g.translate(0, 292); fn(); g.restore(); };

  /* ---- legs and shoes ---- */
  const leg = ([x, y, z, out, pitch = 0], i) => {
    const sd = i ? 1 : -1, A = [sd * 52, -278 + drop, 0], cp = cos(pitch), sp = sin(pitch), [K, N] = knee(A, [x, -50 + y, z], 114.8, [sd * .12, 0, 1]), hip = pic(A), kn = pic(K), an = pic(N), far = -sd * s < -.3, a0 = out * D, f = turn + a0, cf = cos(f), sf = sin(f);
    const put = (al, w, h) => { const a = al * cp + (h - 50) * sp, q = 50 + (h - 50) * cp - al * sp; return [an[0] + a * sf + w * cf, an[1] + 50 - q + (a * cf - w * sf) * high]; };           // along the foot, across it, height
    const top = al => al < 6 ? 64 : 20 + 44 * sqrt(max(0, 1 - ((al - 6) / 62) ** 2)), wide = al => al < 0 ? 30 : 30 + 5 * sin(min(1, al / 40) * PI / 2) - 16 * max(0, (al - 34) / 34) ** 2;
    const sole = [], up = []; for (let k = 0; k < 28; k++) { const q = k / 28 * 2 * PI, al = 13 + 61 * cos(q), w = 38 * sign(sin(q)) * abs(sin(q)) ** .6; for (const h of [2, 18]) sole.push(put(al, w, h)); }
    for (let al = -42; al <= 68; al += 5.5) for (const w of [-1, 1]) { up.push(put(al, w * wide(al), 18), put(al, w * wide(al) * .97, 18 + (top(al) - 18) * .62), put(al, w * wide(al) * .55, top(al))); }
    const S = look.shoe, O = look.sole;
    const shoe = () => { vol(hull(up), far ? S.d : S.b, far ? S.x : S.d, far ? null : S.l, 13, 5); vol(hull(sole), far ? O.d : O.b, far ? O.x : O.d, null, 12);
      if (!MODE && look.laces) for (const al of [34, 48]) { const P = []; for (let w = -.8; w <= .81; w += .16) { const h = top(al) - 20 * w * w, n = (al - 6) / 62 * cf * .9 - w * sf + high + sp * -cf; if (n > .12) P.push(put(al - 8 * abs(w), w * wide(al), h)); } if (P.length > 2) stroke(P, C.white, 7); } };
    return { z: an[2] - sd * s * 40, fn() { shoe(); const P = bent([hip, kn, [an[0], an[1] - 4]]), T = tube(P, 43, true); vol(T, far ? lg.d : lg.b, far ? lg.x : lg.d, far ? null : lg.l, 18, 5);
      const dir = atan2(an[1] - kn[1], an[0] - kn[0]) - PI / 2; at(an[0], an[1], hypot(an[0] - kn[0], an[1] - kn[1]) > 30 ? dir : 0, 1, () => vol(box(-47, -20, 94, 22, 6), far ? lg.x : lg.d, far ? lg.xx ?? lg.x : lg.x, null, 16));
      if (look.knight) vol(ell(kn[0], kn[1], 40, 34), far ? STEEL.d : STEEL.b, far ? STEEL.x : STEEL.d, far ? null : STEEL.l, 14, 4); } };
  };
  const legs = () => pose.feet.map(leg).sort((a, b) => a.z - b.z).forEach(l => l.fn());

  /* ---- arms: seen from the front they stay beside the body; only when we see him from the side the near one passes in front ---- */
  const ta = turn + twist, sr = sin(ta), sa = sign(sr) * abs(sr) ** 2.2, ca = sign(cos(ta)) * sqrt(1 - sa * sa), pa = ([x, y, z]) => [x * ca + z * sa, y, z * ca - x * sa], eye = [-sin(ta), 0, cos(ta)];
  const arm = who => {
    const a = pose.arms[who], sd = who === 'R' ? -1 : 1, [S, E, H] = a.p.map(pa), near = -sd * sa, dark = near < -.12, dir = atan2(H[1] - E[1], H[0] - E[0]) - PI / 2, P = bent([S, E, H]), T = tube(P, 31, true), V = look.sleeve;
    /* which side of the hand do we see? palm looks inwards, thumb forwards */
    const f = unit(a.p[2].map((v, i) => v - a.p[1][i])), n = [-sd, 0, 0], t = unit(cross(f, n).map(v => v * sd)), pn = unit(cross(t, f).map(v => v * sd)), vf = dot(eye, f), vn = dot(eye, dot(pn, n) < 0 ? pn.map(v => -v) : pn), vt = dot(eye, t);
    return { near, S, T, a, fn(shirt) {
      if (shirt) inside(shirt, () => { g.translate(-L * 5, 5); shape(T, V.d, V.d, 5); });                          // the arm's shadow on the shirt
      const right = cos(dir + PI / 2) > 0, hx = H[0] - sin(dir) * 6, hy = H[1] + cos(dir) * 6; let after = null;
      const hand = (o, q, w = 1) => withGlove(look.glove, () => at(hx, hy, q, [w, 1], () => hands.hand({ who, ...o })));
      if (a.mate || a.hold) {                                                                                       // a thing that stands upright: thumb up, hand level
        const pal = (who === 'R') !== right, fc = pal ? 'palm' : 'back', sg = right ? 1 : -1, hd = -sg * clamp(abs(wrapPi(dir)), 76 * D, 104 * D), sc = hands.side(who, fc), x = sg * (pal ? 42 : 68);
        hand({ face: fc, pose: 'grip', ...(a.mate ? mateIn(sc, hd, x, 33, .3, a.tip ?? -.03) : upright(sc, hd, x, a.hold.y ?? 60, 1, a.tip ?? 0, a.hold.draw, a.hold.body)) }, hd);
      } else if (vf > .74) after = () => { const tp = pa(t), q = atan2(tp[1], tp[0]) - (who === 'R' ? 0 : PI); hand({ face: 'front', pose: 'fist' }, q); };      // the fist comes towards us
      else {
        const side = abs(vn) >= abs(vt), fc = side ? (vn > 0 ? 'palm' : 'back') : (vt > 0 ? 'edge' : 'ulna');
        if (a.tool) { const d = pa(a.dir ? unit(a.dir) : t), m = hypot(d[0], d[1]); at(H[0] - sin(dir) * 44, H[1] + cos(dir) * 44, atan2(d[1], d[0]), [max(.12, m), 1], a.tool); }
        hand({ face: fc, pose: a.tool ? 'fist' : a.hand ?? 'relax' }, dir, side ? lerp(.8, 1, clamp(abs(vn))) : 1);
      }
      const tight = (S[0] - E[0]) * (H[0] - E[0]) + (S[1] - E[1]) * (H[1] - E[1]) > -.1 * hypot(S[0] - E[0], S[1] - E[1]) * hypot(H[0] - E[0], H[1] - E[1]);      // bent sharply: no light line inside the elbow
      vol(T, dark ? V.d : V.b, dark ? V.x : V.d, dark || tight ? null : V.l, 13, 5);
      if (hypot(H[0] - E[0], H[1] - E[1]) > 26) at(H[0], H[1], dir + PI / 2, 1, () => { const q = box(-20, -34, 20, 68, 5), k = look.knight ? STEEL : V; shape(q, dark || look.knight ? k.x : k.d); inside(q, () => { g.fillStyle = dark ? k.xx ?? k.x : k.x; g.fillRect(-20, (L > 0) === (cos(dir) > 0) ? 18 : -34, 20, 16); }); });
      after?.();
      if (look.knight) at(S[0], S[1] - 4, sd * -.25 * ca, 1, () => { vol(ell(sd * ca * 6, 0, 41, 37), dark ? STEEL.d : STEEL.b, dark ? STEEL.x : STEEL.d, dark ? null : STEEL.l, 15, 5); });
    } };
  };
  const arms = ['L', 'R'].map(arm).sort((a, b) => a.near - b.near), before = arms.filter(a => a.near > .12), behind = arms.filter(a => a.near <= .12);
  const cape = () => { if (!look.cape) return; const w = hypot(92 * c, 26 * s) + 12, k = -s * (18 + flow * 190), b = -150 - flow * 120, sw = (pose.sway ?? 0) * 26; vol(new Path2D(`M${-w * .8 - 10 * s},-510 L${w * .8 - 10 * s},-510 C${w + k * .3},-420 ${w + k * .7 + sw},-300 ${w * 1.12 + k},${b + sw} Q${k + sw},${b + 26} ${-w * 1.12 + k},${b - sw} C${-w + k * .7 - sw},-300 ${-w + k * .3},-420 ${-w * .8 - 10 * s},-510 Z`), look.cape.b, look.cape.d, look.cape.l, 26, 6); };

  if (c >= 0) upper(cape); upper(() => behind.forEach(a => a.fn())); legs();

  /* ---- trousers grow out of the body without an edge, then shirt and sash (or tabard and belt) ---- */
  const T = round(104, 80, turn), B = round(98, 80, turn), w0 = T.W, w1 = B.W, hx = 0, rd = lerp(3, 34, abs(s) ** 1.5), hipD = `M${-w1 + 3},-318 L${w1 - 3},-318`;
  g.save(); g.translate(0, drop);
  if (!look.knight) {
    vol(poly([[-w1 + 3, -318, 0], [w1 - 3, -318, 0], [w1 - 3, -240, rd], [-w1 + 3, -240, rd]]), lg.b, lg.d, lg.l, 18, 5);
    const seam = (P, u) => { const q = B.lay(P, u); if (q) stroke(q.filter(p => abs(p[0]) < w1 * .97), lg.d, 6); };
    seam([[0, -286], [0, -246]], 0); seam([[0, -286], [0, -246]], PI); [-1, 1].forEach(k => { seam([[k * 58, -290], [k * 88, -262]], 0); seam([[30, -278], [66, -278], [66, -250], [30, -250], [30, -278]].map(([x, y]) => [k * x, y]), PI); });
  } else {
    const k = -s * flow * 26, h = -196 - flow * 14, q = new Path2D(`M${-w1},-318 L${w1},-318 L${w1 + 14 + k},${h} L${-w1 - 14 + k},${h} Z`); vol(q, look.torso.b, look.torso.d, look.torso.l, 26, 6); inside(q, () => { g.fillStyle = look.trim; g.fillRect(-300, h - 16, 600, 16); [-34, 34].forEach(a => { const p = B.on(a * D); if (p.c > .1) line(`M${p.x},-290 L${p.x * 1.12 + k},${h}`, look.torso.d, 6); }); });
  }
  g.restore();
  upper(() => {
    const V = look.torso ?? look.sleeve;
    shape(tube([[8 * s, -560], [2 * s, -512]], 35), look.skin.d);
    const shirt = poly([[-w0, -520, 31], [w0, -520, 31], [w1, -312, 8], [-w1, -312, 8]]); vol(shirt, V.b, V.d, V.l, 30, 6);
    if (!look.knight) behind.filter(a => abs(a.near) <= .12).forEach(a => { if (MODE) return; g.save(); g.beginPath(); g.rect(-300, -600, 600, 600); g.clip(); shape(ell(a.S[0] * .94, a.S[1] + 2, 28), V.b); shape(ell(a.S[0] * .8, a.S[1] + 6, 28), V.b); g.restore(); });   // shoulder: sleeve and shirt are one piece
    inside(shirt, () => shape(ell(-L * 10, -520, 96, 38), V.d));                                                    // shadow under the chin
    if (look.emblem) { const p = T.on(0); if (p.c > .12) inside(shirt, () => at(p.x * .92, -408, 0, [p.c, 1], look.emblem)); }
    const cw = hypot(43 * c, 38 * s) + 2; vol(poly([[-cw + 3 * s, -528, 3], [cw + 3 * s, -528, 3], [cw + 3 * s, -506, 8], [-cw + 3 * s, -506, 8]]), look.knight ? MAIL.b : V.d, look.knight ? MAIL.d : V.x, null, 14);
    if (look.knight) { const bl = look.belt; vol(poly([[-w1 - 4, -334, 5], [w1 + 4, -334, 5], [w1 + 4, -300, 5], [-w1 - 4, -300, 5]]), bl.b, bl.d, bl.l, 20, 4); const p = B.on(0, 1.03); if (p.c > .1) at(p.x, -317, 0, [max(.35, p.c), 1], () => { shape(box(-22, -23, 44, 46, 7), '#ffc814'); if (!MODE) shape(box(-10, -11, 20, 22, 3), bl.b); }); }
    else {
      const knot = () => { const k = B.on(32 * D, 1.05), q = max(.45, abs(k.c)), fl = -s * flow * 1.25; [[.3, 74, FAJ], [-.12, 88, C.faja]].forEach(([r, l, col], i) => at(k.x, -312, r * q - fl * (1 - i * .12), [q, 1], () => shape(poly([[-9, 0, 0], [9, 0, 0], [17, l, 0], [-17, l, 0]]), col))); at(k.x, -312, 0, [max(.7, q), 1], () => { shape(ell(0, 0, 21), C.faja); line('M-8,1 l16,0', FAJ, 6); }); return k.c; };
      const kc = B.on(32 * D).c; if (kc < .1 && kc > -.35) knot();
      vol(poly([[-w1 - 4, -338, 6], [w1 + 4, -338, 6], [w1 + 4, -292, 6], [-w1 - 4, -292, 6]]), C.faja, FAJ, FAL, 24, 5); line(`M${-w1 + 12},-315 Q0,-309 ${w1 - 12},-315`, FAJ, 6);
      if (kc >= .1) knot();
    }
    if (c < 0) cape();
    g.save(); g.translate(0, 34 * lean * abs(c)); head(headTurn, 10 * s, (pose.head ?? 0) - lean * s * .75, face, look, flow, pose.sway ?? 0); g.restore();
    before.forEach(a => a.fn(shirt));
    if (look.shield) { const H = arms.find(a => a.a === pose.arms.L); const p = pa(pose.arms.L.p[2]); if (c > -.1) at(p[0], p[1] + 6, 0, [max(.14, c), 1], look.shield); }
  });
}

/* ---------- head: same measures as head2 in body.js, origin = middle of the chin ---------- */
function head(turn, x0, tilt, f, look, flow, sway) {
  f = { lid: .14, gx: 0, gy: 0, open: 0, brow: 0, rot: 0, hat: 0, ...f }; const SK = look.skin, hat = look.hat;
  at(x0, -535, tilt, 1, () => {
    const R = 108, on = (x, k = 1) => { const a = wrapPi(asin(clamp(x / R, -1, 1)) + turn); return { x: R * k * sin(a), c: cos(a) }; }, at2 = (u, k = 1) => { const a = wrapPi(u + turn); return { x: R * k * sin(a), c: cos(a) }; };
    if (hat === 'great') return greatHelm(on, at2, f, look, turn, flow, sway);
    const ears = look.knight ? [] : [-1, 1].map(k => ({ k, ...at2(k * 92 * D, 1.02) })), ear = (e, front) => { const w = front ? lerp(17, 26, clamp(e.c * 1.3)) : 25; vol(ell(e.x, -128, w, 26), front ? SK.b : SK.l, front ? SK.x : SK.b, null, 8); if (front && e.c > .35) at(e.x, -128, 0, [e.k * w / 26, 1], () => line('M6,-10 A11,11 0 1 0 0,11', SK.d, 6)); };
    ears.filter(e => e.c < .22).forEach(e => ear(e));
    /* moustache: one bar bent twice, lying a little in front of the face; its hidden part goes behind the head */
    let M = []; for (let y = -34; y > -70; y -= 6) M.push([-58, y]); for (let t = 0; t <= 1.001; t += .1) M.push([-24 - 34 * cos(t * PI / 2), -60 - 34 * sin(t * PI / 2)]); for (let x = -16; x <= 16; x += 8) M.push([x, -94]); for (let t = 1; t >= -.001; t -= .1) M.push([24 + 34 * cos(t * PI / 2), -60 - 34 * sin(t * PI / 2)]); for (let y = -64; y <= -33; y += 6) M.push([58, y]);
    if (look.short) M = M.filter(p => p[1] < -58);
    const hug = y => y < -92 ? R : R * sqrt(max(0, 1 - ((y + 92) / 92) ** 2)) + 4, ms = M.map(([x, y]) => { const q = on(x); return { x: q.x * lerp(hug(y) / R, 1, clamp(q.c * 1.4)), c: q.c, y: y - (look.short ? 4 : 0) }; }), run = ok => ms.forEach((p, i) => { const q = ms[i + 1]; if (q && ok(p) && ok(q)) shape(tube([[p.x, p.y], [q.x, q.y]], lerp(8, look.short ? 21 : 18, clamp(p.c * 1.7))), look.mous); });
    const nose = on(0, 1.1), noseUp = () => { vol(ell(nose.x + 2, -112, 19), SK.b, SK.x, nose.c < .75 ? SK.l : null, 9, 4); };
    run(p => p.c < .15); if (nose.c < .1 && nose.c > -.3) noseUp();
    vol(FACE, SK.b, SK.x, SK.l, 26, 12);
    /* hair: short sideburns before the ears, long behind them; a knight wears mail there */
    const MA = look.knight ? MAIL : null;
    if (!MODE) inside(FACE, () => {
      const H = [], edge = u => { u = abs(u) / D; if (MA) return u < 50 ? -290 : u < 54 ? lerp(-290, -20, (u - 50) / 4) : 10; return u < 47 ? -290 : u < 50 ? lerp(-290, -118, (u - 47) / 3) : u < 92 ? -118 : u < 97 ? lerp(-118, -56, (u - 92) / 5) : -56; };
      for (let a = -90; a <= 90; a++) H.push([R * sin(a * D), edge(wrapPi(a * D - turn))]);
      const p = new Path2D('M-200,-300'); p.lineTo(-200, H[0][1]); H.forEach(q => p.lineTo(...q)); p.lineTo(200, H.at(-1)[1]); p.lineTo(200, -300); p.closePath(); const col = MA ? MA.b : look.hair; shape(p, col, col, 6);
      if (MA) inside(p, () => { for (let y = -190; y < 0; y += 24) for (let x = -108 + (y / 24 & 1) * 12; x < 108; x += 24) line(`M${x - 7},${y} q7,8 14,0`, MA.d, 4.5); });
      else [-25, 0, 25].forEach(d => { const q = at2(PI + d * D); if (q.c > .2) line(`M${q.x},-84 L${q.x},-106`, look.hairL, 7); });
      g.fillStyle = 'rgba(38,14,84,.22)'; g.fillRect(-130, -230, 260, 30);                                             // shadow of the cap
    });
    if (!MODE) {
      inside(FACE, () => {
        [-1, 1].forEach(k => {
          const e = on(k * 35), y = -138, cut = y - 28 + f.lid * 56; if (e.c > .12) { const q = e.c; if (f.lid > .92) line(`M${e.x - 22 * q},${y + 6} Q${e.x},${y + (f.smile ? -14 : 18)} ${e.x + 22 * q},${y + 6}`, C.ink, 9); else { g.save(); g.beginPath(); g.rect(e.x - 40, cut, 80, 90); g.clip(); shape(ell(e.x, y, 28 * q, 28), C.white); g.clip(ell(e.x, y, 28 * q, 28)); shape(ell(e.x + f.gx * 11 * q, max(y + f.gy * 11, cut + 8), 13 * q, 13), C.ink); g.restore(); } }
          const a = on(k * 17, 1.02), b = on(k * 63, 1.02), ya = -185.6 - f.brow - f.rot * 24, yb = -190.4 - f.brow + f.rot * 24; if (a.c > .05 && b.c > .05) line(`M${a.x},${ya} L${b.x},${yb}`, look.brow ?? C.ink, 22); else if (a.c > .05 || b.c > .05) { const m = a.c > b.c ? a : b; line(`M${m.x},${ya} L${sign(m.x) * R * .98},${yb}`, look.brow ?? C.ink, 22); }
        });
        const m0 = on(0); if (f.open > .06 && m0.c > .15) { const w = 30 * m0.c, h = 6 + f.open * 34, m = new Path2D(`M${m0.x - w},-68 L${m0.x + w},-68 L${m0.x + w},${-68 + h * .5} A${w},${h * .5 + 6} 0 0 1 ${m0.x - w},${-68 + h * .5} Z`); shape(m, '#960516'); inside(m, () => { g.fillStyle = C.white; g.fillRect(m0.x - 40, -70, 80, 13); shape(ell(m0.x, -62 + h, 20 * m0.c, 12), '#dc2f40'); }); }
      });
      const mo = [-15, -8, 0, 8, 15].map((x, i) => ({ ...on(x), y: -56 + [0, 7, 9, 7, 0][i] * (f.smile ? 1.6 : 1) })).filter(p => p.c > .1); if (mo.length > 1 && f.open <= .06) stroke(mo.map(p => [p.x, p.y]), SK.d, 7);
    }
    run(p => p.c >= .02); if (nose.c >= .1) noseUp();
    ears.filter(e => e.c >= .22).forEach(e => ear(e, true));
    if (hat === 'open') return openHelm(on, look, turn, flow, sway);
    /* cap */
    at(-8 * sin(turn), -24 - f.hat, f.hat * -.004 * sin(turn), 1, () => { shape(box(-9, -350, 18, 40, 9), look.hair); shape(CAP, look.hairL); inside(CAP, () => { g.scale(L, 1); g.fillStyle = look.hair; g.translate(-18, 14); if (SOFT) softFill(CAP, look.hair, 26); else g.fill(CAP); g.fillRect(-160, -214, 296, 40); }); gloss(CAP, L * 62, -282, 74, 34, .3, '150,130,255'); });
  });
}
/* a feather on the helmet: it leans back and lags behind */
function plume(turn, y, col, flow, sway) {
  const k = -sin(turn), P = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = t * 1.9; P.push([k * (1 - cos(a)) * (62 + flow * 60) + sway * 20 * t * t + (1 - abs(k)) * 26 * sin(t * 2.6), y - sin(a) * (92 - flow * 26)]); }
  [[1, col.b], [.5, col.d]].forEach(([m, cc], j) => { if (MODE && j) return; P.slice(1).forEach((p, i) => shape(tube([P[i], p], (10 + 22 * sin(min(1, (i + 1) / 12 * 1.15) * PI * .82)) * m), cc)); });
}
/* open helmet: round bowl, rim, nose guard */
function openHelm(on, look, turn, flow, sway) {
  plume(turn, -318, look.plume, flow, sway);
  const bowl = new Path2D('M-122,-196 C-126,-292 -62,-334 0,-334 C62,-334 126,-292 122,-196 Z'); vol(bowl, STEEL.b, STEEL.d, STEEL.l, 40, 8); gloss(bowl, L * 52, -286, 44, 34, .95); gloss(bowl, -L * 96, -230, 26, 50, .4, '255,190,150');
  const n = on(0, 1.12), q = clamp(n.c, 0, 1); if (n.c > -.1) { const w = max(7, 13 * q); vol(poly([[n.x - w, -322 + 22 * (1 - q), 6], [n.x + w, -322 + 22 * (1 - q), 6], [n.x + w, -134, 8], [n.x - w, -134, 8]]), '#ffc814', '#e09a00', '#fff0a0', 7, 3); }
  vol(poly([[-130, -212, 12], [130, -212, 12], [130, -180, 12], [-130, -180, 12]]), '#ffc814', '#e09a00', '#fff0a0', 26, 4); if (!MODE) [-80, -40, 0, 40, 80].forEach(d => { const p = on(108 * sin(d * D)); if (p.c > .1) shape(ell(p.x * 1.14, -196, 6 * max(.4, p.c), 6), '#e09a00'); });
}
/* closed helmet: a bucket with a slit; only the eyes look out */
function greatHelm(on, at2, f, look, turn, flow, sway) {
  plume(turn, -284, look.plume, flow, sway);
  const q = poly([[-106, -296, 44], [106, -296, 44], [120, -96, 30], [84, 6, 30], [-84, 6, 30], [-120, -96, 30]]); vol(q, STEEL.b, STEEL.d, STEEL.l, 34, 8); gloss(q, L * 62, -236, 26, 70, .95); gloss(q, L * 66, -60, 20, 60, .6); gloss(q, -L * 98, -90, 24, 110, .4, '255,190,150');
  inside(q, () => {
    const P = []; for (let d = -58; d <= 58; d += 4) { const p = at2(d * D, 1.08); if (p.c > .02) P.push(p.x); }
    if (P.length > 1) { const a = min(...P), b = max(...P), sl = box(a, -172, b - a, 60, 14); shape(sl, C.ink); g.save(); g.clip(sl); [-1, 1].forEach(k => { const e = on(k * 35, 1.05); if (e.c > .1) { shape(ell(e.x, -140, 25 * e.c, 25), C.white); shape(ell(e.x + f.gx * 9 * e.c, -140 + f.gy * 8, 12 * e.c, 12), C.ink); g.fillStyle = C.ink; at(e.x, -166 - f.brow * .5, k * (f.rot - .22), 1, () => g.fillRect(-34, -14, 68, 18)); } }); g.restore(); }
    const m = on(0, 1.1); if (m.c > .05) { const w = 11 * m.c + 2; shape(box(m.x - w, -112, w * 2, 116, 5), '#ffc814'); shape(box(m.x - w, -310, w * 2, 138, 5), '#ffc814'); }
    [22, 36, 50].forEach(d => [-1, 1].forEach(k => [-78, -52].forEach(y => { const p = at2(k * d * D, 1.05); if (p.c > .15) shape(ell(p.x, y, 6 * p.c, 6), C.ink); })));
  });
}
/* how the head follows the body: a neck lets him look towards us a bit longer, from behind we see the back of his head */
const headFor = t => sign(t) * (abs(t) - 34 * D * sin(abs(t)));
window.anselmo = { draw, headFor, knightLook, knee, vol, tube, ANS, STEEL, MAIL, softFill, gloss, set soft(v) { SOFT = v; }, set light(v) { L = v; }, POSE: { rest: STANCE, mate: MATE }, H: 935,
  /* with the white outline of the flat sheets */
  paint(o, grow = 9) { MODE = { col: C.white, grow }; draw(o); MODE = null; draw(o); } };
}
