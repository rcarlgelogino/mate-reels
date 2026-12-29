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
function vol(p, base, dark, light, dd, dl = 5) {
  shape(p, base); if (MODE) return;
  g.save(); g.clip(p); if (light) { g.fillStyle = light; g.fill(p); g.translate(-L * dl, dl * .4); g.clip(p); g.translate(L * dl, -dl * .4); }
  g.fillStyle = dark; g.fillRect(-600, -1200, 1200, 1400); g.translate(L * dd, -dd * .15); g.fillStyle = base; g.fill(p); g.restore();
}
/* a round form with half width rx seen from the front and rz seen from the side */
function round(rx, rz, turn) {
  const W = hypot(rx * cos(turn), rz * sin(turn)), f = atan2(rz * sin(turn), rx * cos(turn));
  return { W, on: (u, k = 1) => { const a = wrapPi(u + f); return { x: W * k * sin(a), c: cos(a) }; },
    /* points of a flat drawing, given as seen from straight ahead of the angle u0 */
    lay(P, u0 = 0) { const m = wrapPi(u0 + f), A = P.map(([x, y]) => [m + asin(clamp(x / rx, -1, 1)), y]); return A.every(([a]) => abs(a) > PI / 2) ? null : A.map(([a, y]) => [W * sin(clamp(a, -PI / 2, PI / 2)), y]); } };
}
const stroke = (P, col, w) => P && P.length > 1 && line('M' + P.map(p => p.map(v => v.toFixed(1)).join()).join('L'), col, w);

const REST = { R: { p: [[-73, -489, 0], [-104, -400, -8], [-116, -306, 12]] }, L: { p: [[73, -489, 0], [104, -400, -8], [116, -306, 12]] } };
const STANCE = { arms: REST, feet: [[-56, 0, -10, -24], [56, 0, 10, 24]] };                                // foot: x, y, z of the ankle, toes out in degrees
const MATE = { ...STANCE, arms: { L: REST.L, R: { p: [[-73, -489, 0], [-118, -405, -5], [-63, -393, 70]], mate: true } }, head: .04 };

/* turn: body against the camera (0 = looks at us, + = to the right in the picture); headTurn the same for the head; high: how far we look down on him */
function draw({ turn = 0, headTurn = turn, light = 1, high = .1, pose = STANCE, face = {} } = {}) {
  L = light; const c = cos(turn), s = sin(turn), pic = ([x, y, z]) => [x * c + z * s, y, z * c - x * s];

  /* ---- legs and shoes ---- */
  const leg = ([x, y, z, out], i) => {
    const sd = i ? 1 : -1, hip = pic([sd * 51, -278, 0]), kn = pic([sd * 53, -166, 7]), an = pic([x, -50 + y, z]), dark = an[2] < -24, a0 = out * D, f = turn + a0, cf = cos(f), sf = sin(f);
    const put = (al, w, h) => [an[0] + al * sf + w * cf, an[1] + 50 - h + (al * cf - w * sf) * high];           // along the foot, across it, height
    const top = al => al < 6 ? 64 : 20 + 44 * sqrt(max(0, 1 - ((al - 6) / 62) ** 2)), wide = al => al < 0 ? 30 : 30 + 5 * sin(min(1, al / 40) * PI / 2) - 16 * max(0, (al - 34) / 34) ** 2;
    const sole = [], up = []; for (let k = 0; k < 28; k++) { const q = k / 28 * 2 * PI, al = 13 + 61 * cos(q), w = 38 * sign(sin(q)) * abs(sin(q)) ** .6; for (const h of [2, 18]) sole.push(put(al, w, h)); }
    for (let al = -42; al <= 68; al += 5.5) for (const w of [-1, 1]) { up.push(put(al, w * wide(al), 18), put(al, w * wide(al) * .97, 18 + (top(al) - 18) * .62), put(al, w * wide(al) * .55, top(al))); }
    const low = Math.max(...sole.map(p => p[1])), shift = min(0, y - low);
    const shoe = () => { g.save(); g.translate(0, shift); vol(hull(up), dark ? C.shoeS : C.shoe, dark ? '#b32a12' : C.shoeS, dark ? null : SHL, 13, 5); vol(hull(sole), dark ? '#e8dcc0' : C.sole, dark ? '#d3c5a4' : '#e6d9ba', null, 12);
      if (!MODE) for (const al of [34, 48]) { const P = []; for (let w = -.8; w <= .81; w += .16) { const h = top(al) - 20 * w * w, n = (al - 6) / 62 * cf * .9 - w * sf + high; if (n > .12) P.push(put(al - 8 * abs(w), w * wide(al), h)); } if (P.length > 2) stroke(P, C.white, 7); } g.restore(); };
    return { z: an[2], fn() { shoe(); const P = bent([hip, kn, [an[0], an[1] - 4]]); vol(tube(P, 41, true), dark ? C.pantsS : C.pants, dark ? PD : C.pantsS, dark ? null : PL, 17, 5);
      const cu = new Path2D(); cu.addPath(poly([[an[0] - 46, an[1] - 20, 6], [an[0] + 46, an[1] - 20, 6], [an[0] + 46, an[1] + 2, 6], [an[0] - 46, an[1] + 2, 6]])); vol(cu, dark ? PD : C.pantsS, dark ? '#2f1288' : PD, null, 16); } };
  };
  const legs = () => pose.feet.map(leg).sort((a, b) => a.z - b.z).forEach(l => l.fn());

  /* ---- arms ---- */
  const arm = who => {
    const a = pose.arms[who], [S, E, H] = a.p.map(pic), z = a.mate ? H[2] : (S[2] + E[2] + H[2]) / 3, dark = z < -24, dir = atan2(H[1] - E[1], H[0] - E[0]) - PI / 2, P = bent([S, E, H]), T = tube(P, 31, true);
    return { z, T, fn(shirt) {
      if (shirt) inside(shirt, () => { g.translate(-L * 5, 5); shape(T, C.knitS, C.knitS, 7); });                    // the arm's shadow on the shirt
      const b = wrapPi(who === 'R' ? turn : -turn), n = abs(b), side = sin(n), inner = H[0] < E[0], [fa, w] = a.mate ? [inner ? 'palm' : 'back', 1] : n < 28 * D ? ['edge', 1] : n > 150 * D ? ['ulna', 1] : [b > 0 ? 'back' : 'palm', lerp(.72, 1, side)];
      const hd = a.mate ? (inner ? 1 : -1) * max(76 * D, abs(dir)) : dir;                                                // the gourd stays upright, so the hand round it stays level
      at(H[0] - sin(dir) * 6, H[1] + cos(dir) * 6, hd, [w, 1], () => hands.hand({ who, face: fa, pose: a.mate ? 'grip' : 'relax', ...(a.mate ? mateIn(inner ? -1 : 1, hd, inner ? -42 : 68, 33, .3, -.03) : {}) }));
      vol(T, dark ? C.knitS : C.knit, dark ? KD : C.knitS, dark ? null : KL, 13, 5);
      at(H[0], H[1], dir + PI / 2, 1, () => { const q = box(-20, -34, 20, 68, 5); shape(q, dark ? KD : C.knitS); inside(q, () => { g.fillStyle = dark ? '#056660' : KD; g.fillRect(-20, (L > 0) === (cos(dir) > 0) ? 18 : -34, 20, 16); }); });
    } };
  };
  const arms = ['L', 'R'].map(arm).sort((a, b) => a.z - b.z), behind = arms.filter(a => a.z < -24), before = arms.filter(a => a.z >= -24);

  behind.forEach(a => a.fn()); legs();

  /* ---- trousers, shirt, sash ---- */
  const T = round(104, 80, turn), B = round(98, 80, turn), w0 = T.W, w1 = B.W, hx = pic([0, 0, 0])[0];
  vol(poly([[-w1 + 3, -312, 0], [w1 - 3, -312, 0], [w1 - 3, -242, 22], [-w1 + 3, -242, 22]]), C.pants, C.pantsS, PL, 20, 5);
  const seam = (P, u) => { const q = B.lay(P, u); if (q) stroke(q.filter(p => abs(p[0]) < w1 * .97), C.pantsS, 7); };
  seam([[0, -286], [0, -246]], 0); seam([[0, -286], [0, -246]], PI); [-1, 1].forEach(k => { seam([[k * 58, -290], [k * 88, -262]], 0); seam([[30, -278], [66, -278], [66, -250], [30, -250], [30, -278]].map(([x, y]) => [k * x, y]), PI); });
  shape(tube([[8 * s, -560], [2 * s, -512]], 35), C.skinD);
  const shirt = poly([[-w0, -520, 31], [w0, -520, 31], [w1, -312, 8], [-w1, -312, 8]]); vol(shirt, C.knit, C.knitS, KL, 34, 6);
  inside(shirt, () => shape(ell(-L * 10, -520, 96, 38), C.knitS));                                                  // shadow under the chin
  const cw = hypot(43 * c, 38 * s) + 2; vol(poly([[-cw + 3 * s, -528, 3], [cw + 3 * s, -528, 3], [cw + 3 * s, -506, 8], [-cw + 3 * s, -506, 8]]), C.knitS, KD, null, 14);
  const knot = () => { const k = B.on(32 * D, 1.05), q = max(.45, abs(k.c)); [[.3, 74, FAJ], [-.12, 88, C.faja]].forEach(([r, l, col]) => at(k.x, -312, r * q, [q, 1], () => shape(poly([[-9, 0, 0], [9, 0, 0], [17, l, 0], [-17, l, 0]]), col))); at(k.x, -312, 0, [max(.7, q), 1], () => { shape(ell(0, 0, 21), C.faja); line('M-8,1 l16,0', FAJ, 6); }); return k.c; };
  const kc = B.on(32 * D).c; if (kc < .1 && kc > -.35) knot();
  vol(poly([[-w1 - 4, -338, 6], [w1 + 4, -338, 6], [w1 + 4, -292, 6], [-w1 - 4, -292, 6]]), C.faja, FAJ, FAL, 24, 5); line(`M${-w1 + 12},-315 Q0,-309 ${w1 - 12},-315`, FAJ, 6);
  if (kc >= .1) knot();

  head(headTurn, 10 * s, pose.head ?? 0, face);
  before.forEach(a => a.fn(shirt));
}

/* ---------- head: same measures as head2 in body.js, origin = middle of the chin ---------- */
function head(turn, x0, tilt, f) {
  f = { lid: .14, gx: 0, gy: 0, ...f };
  at(x0, -535, tilt, 1, () => {
    const R = 108, on = (x, k = 1) => { const a = wrapPi(asin(clamp(x / R, -1, 1)) + turn); return { x: R * k * sin(a), c: cos(a) }; }, at2 = (u, k = 1) => { const a = wrapPi(u + turn); return { x: R * k * sin(a), c: cos(a) }; };
    const ears = [-1, 1].map(k => ({ k, ...at2(k * 92 * D, 1.02) })), ear = (e, front) => { const w = front ? lerp(17, 26, clamp(e.c * 1.3)) : 25; vol(ell(e.x, -128, w, 26), front ? C.skin : C.skinL, front ? SKM : C.skin, null, 8); if (front && e.c > .35) at(e.x, -128, 0, [e.k * w / 26, 1], () => line('M6,-10 A11,11 0 1 0 0,11', C.skinD, 6)); };
    ears.filter(e => e.c < .22).forEach(e => ear(e));
    /* moustache: one bar bent twice, lying a little in front of the face; its hidden part goes behind the head */
    const M = []; for (let y = -34; y > -70; y -= 6) M.push([-58, y]); for (let t = 0; t <= 1.001; t += .1) M.push([-24 - 34 * cos(t * PI / 2), -60 - 34 * sin(t * PI / 2)]); for (let x = -16; x <= 16; x += 8) M.push([x, -94]); for (let t = 1; t >= -.001; t -= .1) M.push([24 + 34 * cos(t * PI / 2), -60 - 34 * sin(t * PI / 2)]); for (let y = -64; y <= -33; y += 6) M.push([58, y]);
    const hug = y => y < -92 ? R : R * sqrt(max(0, 1 - ((y + 92) / 92) ** 2)) + 4, ms = M.map(([x, y]) => { const q = on(x); return { x: q.x * lerp(hug(y) / R, 1, clamp(q.c * 1.4)), c: q.c, y }; }), run = ok => ms.forEach((p, i) => { const q = ms[i + 1]; if (q && ok(p) && ok(q)) shape(tube([[p.x, p.y], [q.x, q.y]], lerp(8, 18, clamp(p.c * 1.7))), C.hair); });
    const nose = on(0, 1.1), noseUp = () => { vol(ell(nose.x + 2, -112, 19), C.skin, SKM, nose.c < .75 ? C.skinL : null, 9, 4); };
    run(p => p.c < .15); if (nose.c < .1 && nose.c > -.3) noseUp();
    vol(FACE, C.skin, SKM, C.skinL, 26, 12);
    /* hair: short sideburns before the ears, long behind them */
    if (!MODE) inside(FACE, () => {
      const H = [], edge = u => { u = abs(u) / D; return u < 47 ? -290 : u < 50 ? lerp(-290, -118, (u - 47) / 3) : u < 92 ? -118 : u < 97 ? lerp(-118, -56, (u - 92) / 5) : -56; };
      for (let a = -90; a <= 90; a++) H.push([R * sin(a * D), edge(wrapPi(a * D - turn))]);
      const p = new Path2D('M-200,-300'); p.lineTo(-200, H[0][1]); H.forEach(q => p.lineTo(...q)); p.lineTo(200, H.at(-1)[1]); p.lineTo(200, -300); p.closePath(); shape(p, C.hair, C.hair, 6);
      [-25, 0, 25].forEach(d => { const q = at2(PI + d * D); if (q.c > .2) line(`M${q.x},-84 L${q.x},-106`, C.hairL, 7); });
      g.fillStyle = 'rgba(38,14,84,.22)'; g.fillRect(-130, -230, 260, 30);                                             // shadow of the cap
    });
    if (!MODE) {
      inside(FACE, () => [-1, 1].forEach(k => {
        const e = on(k * 35), y = -138, cut = y - 28 + f.lid * 56; if (e.c > .12) { const q = e.c; g.save(); g.clip(FACE); g.beginPath(); g.rect(e.x - 40, cut, 80, 90); g.clip(); shape(ell(e.x, y, 28 * q, 28), C.white); g.clip(ell(e.x, y, 28 * q, 28)); shape(ell(e.x + f.gx * 11 * q, max(y + f.gy * 11, cut + 8), 13 * q, 13), C.ink); g.restore(); }
        const a = on(k * 17, 1.02), b = on(k * 63, 1.02); if (a.c > .05 && b.c > .05) line(`M${a.x},-185.6 L${b.x},-190.4`, C.ink, 22); else if (a.c > .05 || b.c > .05) { const m = a.c > b.c ? a : b; line(`M${m.x},-187 L${sign(m.x) * R * .98},-188`, C.ink, 22); }
      }));
      const mo = [-15, -8, 0, 8, 15].map((x, i) => ({ ...on(x), y: -56 + [0, 7, 9, 7, 0][i] })).filter(p => p.c > .1); if (mo.length > 1) stroke(mo.map(p => [p.x, p.y]), C.skinD, 7);
    }
    run(p => p.c >= .02); if (nose.c >= .1) noseUp();
    ears.filter(e => e.c >= .22).forEach(e => ear(e, true));
    /* cap */
    g.save(); g.translate(-8 * sin(turn), -24); shape(box(-9, -350, 18, 40, 9), C.hair); shape(CAP, C.hairL); inside(CAP, () => { g.scale(L, 1); g.fillStyle = C.hair; g.translate(-18, 14); g.fill(CAP); g.fillRect(-160, -214, 296, 40); }); g.restore();
  });
}
/* how the head follows the body: a neck lets him look towards us a bit longer, from behind we see the back of his head */
const headFor = t => sign(t) * (abs(t) - 34 * D * sin(abs(t)));
window.anselmo = { draw, headFor, POSE: { rest: STANCE, mate: MATE }, H: 935, HALF: 250,
  /* with the white outline of the flat sheets */
  paint(o, grow = 9) { MODE = { col: C.white, grow }; draw(o); MODE = null; draw(o); } };
}
