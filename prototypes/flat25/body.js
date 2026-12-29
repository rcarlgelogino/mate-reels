/* Don Anselmo, model sheet: small, compact, built from plain geometry (circle, half circle, rounded box, straight bar).
   Loads after scene.js and moves.js (helpers, props, palette). About 2.7 heads tall; ground y = 0, y down.
   Skeleton per pose: S = middle of the shoulder line, P = pelvis (each with a tilt), w = wrists, a = ankles. */
{
const { PI, hypot, sin, cos, sqrt, min, max, atan2, tan } = Math, FAJ = '#c9166a', PD = '#3d1aa8', KD = '#07857f';
const frame = (o, r = 0) => (x, y) => [o[0] + x * cos(r) - y * sin(r), o[1] + x * sin(r) + y * cos(r)];
const M = p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const line = (d, col, w = 7) => { if (!MODE) shape(d, null, col, w); };
const inside = (p, fn) => { if (MODE) return; g.save(); g.clip(p); fn(); g.restore(); };
/* polygon with rounded corners: [[x, y, radius], ...] */
function poly(pts) { const p = new Path2D(), n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...m(pts[n - 1], pts[0])); pts.forEach((a, i) => { const b = pts[(i + 1) % n]; p.arcTo(a[0], a[1], ...m(a, b), a[2] ?? 0); p.lineTo(...m(a, b)); }); p.closePath(); return p; }
const P3 = (f, x, y, r) => [...f(x, y), r];
function joint(a, b, l, s) { if (!s) return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b]; const dx = b[0] - a[0], dy = b[1] - a[1], D = hypot(dx, dy), d = min(D, 2 * l - .5), u = [dx / D, dy / D], h = sqrt(max(0, l * l - d * d / 4)); return [[a[0] + u[0] * d / 2 - u[1] * h * s, a[1] + u[1] * d / 2 + u[0] * h * s], [a[0] + u[0] * d, a[1] + u[1] * d]]; }
/* straight bar from a to b; limb = two bars and round joints */
const bar = (a, b, w, col) => at(a[0], a[1], atan2(b[1] - a[1], b[0] - a[0]), 1, () => shape(box(0, -w / 2, hypot(b[0] - a[0], b[1] - a[1]), w, 0), col));
function limb2(a, b, c, w, col, edge, on) {                                     // edge: thin dark line where the arm lies on the shirt
  if (edge && !MODE) inside(on, () => { const s = [lerp(a[0], b[0], .55), lerp(a[1], b[1], .55)]; bar(s, b, w + 12, edge); bar(b, c, w + 12, edge); shape(ell(...b, w / 2 + 6), edge); });
  shape(ell(...a, w / 2), col); bar(a, b, w, col); shape(ell(...b, w / 2), col); bar(b, c, w, col);
}
const band2 = (b, c, w, h, col) => at(c[0], c[1], atan2(c[1] - b[1], c[0] - b[0]), 1, () => shape(box(-h, -w / 2, h, w, 5), col));

/* ---------- shoes (hands: hands.js) ---------- */
function shoe2(dark, w = 1) { g.scale(w, 1); shape('M-42,40 L-42,-14 L6,-14 A62,54 0 0 1 68,40 Z', dark ? C.shoeS : C.shoe); shape(box(-48, 32, 122, 20, 10), dark ? '#e8dcc0' : C.sole); line('M10,-4 L-2,12 M28,2 L16,18', C.white, 7); }
function leg(hip, l, dark) {
  const [k, a] = joint(hip, l.a, 116, l.k ?? -1), col = dark ? C.pantsS : C.pants;
  at(a[0], a[1], l.r ?? 0, 1, () => shoe2(dark, l.w ?? 1)); limb2(hip, k, a, 82, col); band2(k, a, 92, 20, dark ? PD : C.pantsS);
}
/* an object that stands upright on the page while the hand is turned: drawing plus outline (for the contact shadow) */
const GOURD = new Path2D('M-92,-176 C-122,-120 -112,-16 -52,0 L52,0 C112,-16 122,-120 92,-176 Z');
function upright(sd, dir, x, y, k, rot, draw, outline) {
  const body = new Path2D(); body.addPath(outline, new DOMMatrix().scale(sd, 1).rotate(-dir * 180 / PI).translate(x, y).rotate(rot * 180 / PI).scale(k));
  return { body, object: () => { g.save(); g.scale(sd, 1); g.rotate(-dir); at(x, y, rot, k, draw); g.restore(); } };
}
const mateIn = (sd, dir, x, y, k, rot = 0) => upright(sd, dir, x, y, k, rot, () => PROPS && PROPS.mate({ a: '#14a86f', l: '#5fe0ab', o: '#0a7a4e' }), GOURD);
function arm(sh, a, dark, on) {
  const [e, w] = joint(sh, a.w, 95, a.k ?? 1), dir = atan2(w[1] - e[1], w[0] - e[0]) - PI / 2, h = [w[0] - sin(dir) * 6, w[1] + cos(dir) * 6];
  if (a.pocket) at(h[0], h[1], dir, 1, () => shape(box(-17, -12, 34, 34, 0), C.skin));
  else at(h[0], h[1], dir, 1, () => hands.hand({ who: a.who, face: a.face, pose: a.hand, wrist: a.wrist, ...(a.mate === undefined ? {} : mateIn(hands.side(a.who, a.face), dir, 68, 33, .3, a.mate)) }));
  limb2(sh, e, w, 62, dark ? C.knitS : C.knit, dark ? null : C.knitS, on); band2(e, w, 68, 20, dark ? KD : C.knitS);
}

/* ---------- head: origin = middle of the chin. x = where the features sit (0 front, 34 three-quarter) ---------- */
const UPC = -24, FACE = new Path2D('M-108,-262 L-108,-92 A108,92 0 0 0 108,-92 L108,-262 Z'), CAP = new Path2D('M-150,-214 A150,112 0 0 1 150,-214 A24,24 0 0 1 126,-190 L-126,-190 A24,24 0 0 1 -150,-214 Z');
function cap2() {
  g.save(); g.translate(0, UPC);
  shape(box(-9, -350, 18, 40, 9), C.hair); shape(CAP, C.hairL); inside(CAP, () => { g.fillStyle = C.hair; g.translate(-18, 14); g.fill(CAP); g.fillRect(-160, -214, 296, 40); }); g.restore();
}
function head2(q, view) {
  const f = { lid: .14, gx: 0, gy: 0, open: 0, brow: 0, rot: 0, ...q }, q3 = view === 'q', X = q3 ? 34 : 0, n = q3 ? .82 : 1;
  if (view === 'back') { [-1, 1].forEach(s => shape(ell(s * 110, -128, 25), C.skinL)); shape(FACE, C.skin); shape(new Path2D('M-108,-262 L-108,-90 A40,40 0 0 0 -68,-50 L68,-50 A40,40 0 0 0 108,-90 L108,-262 Z'), C.hair); line('M-46,-84 L-46,-106 M0,-84 L0,-106 M46,-84 L46,-106', C.hairL, 7); return cap2(); }
  if (!q3) [-1, 1].forEach(s => { shape(ell(s * 110, -128, 25), C.skinL); });
  shape(FACE, C.skinL); inside(FACE, () => { g.fillStyle = C.skin; g.fillRect(q3 ? -120 : -96, -264, q3 ? 216 : 192, 280); });
  if (q3) { shape('M-108,-226 L-108,-88 A20,20 0 0 0 -88,-68 L-66,-68 A20,20 0 0 0 -46,-88 L-46,-226 Z', C.hair); shape(ell(-46, -128, 26), C.skin); line('M-52,-138 A11,11 0 1 1 -46,-117', C.skinD, 6); }
  else [-1, 1].forEach(s => shape(box(s > 0 ? 80 : -108, -226, 28, 114, [0, 0, 14, 14]), C.hair));
  if (!MODE) {
    [[-1, X - 35 * (q3 ? .9 : 1), 1], [1, X + 35 * n, n]].forEach(([s, x, sx]) => {                      // eyes: circles, lid = straight cut; brows: straight bars
      const y = -138, cut = y - 28 + f.lid * 56; g.save(); g.beginPath(); g.rect(x - 40, cut, 80, 90); g.clip(); shape(ell(x, y, 28 * sx, 28), C.white); g.clip(ell(x, y, 28 * sx, 28)); shape(ell(x + f.gx * 11 * sx, max(y + f.gy * 11, cut + 8), 13 * sx, 13), C.ink); g.restore();
      at(x + s * 5, -188 - f.brow, s * (.1 + f.rot), [sx, 1], () => shape('M-24,0 L24,0', null, C.ink, 22));
    });
    if (f.open > .08) { const o = 22 + f.open * 26, m = new Path2D(`M${X - 30 * n},-60 L${X + 30 * n},-60 A${30 * n},${o} 0 0 1 ${X - 30 * n},-60 Z`); shape(m, '#960516'); inside(m, () => { g.fillStyle = C.white; g.fillRect(X - 40, -62, 80, 13); shape(ell(X, -60 + o, 20 * n, 14), '#dc2f40'); }); }
    else line(`M${X - 15 * n},-56 A${16 * n},12 0 0 0 ${X + 15 * n},-56`, C.skinD, 7);
  }
  const l = X - 58, r = X + 58 * n, R = 34;                                                             // moustache: one bar bent twice, a horseshoe
  shape(`M${l},-34 L${l},${-84 + R - 10} A${R},${R} 0 0 1 ${l + R},-94 L${r - R},-94 A${R},${R} 0 0 1 ${r},${-84 + R - 10} L${r},-34`, null, C.hair, 36);
  if (!MODE) shape(ell(X + 2, -112, 19), C.skin); cap2();
}

/* ---------- the figure ---------- */
const V = { front: { t: [-104, 104], b: [-98, 98], sh: [-73, 73], hip: [-51, 51], w: 97 }, q: { t: [-84, 80], b: [-80, 92], sh: [-53, 49], hip: [-26, 28], w: 82 } }; V.back = V.front;
function body(q) {
  const D = { front: [['R', 'edge'], ['L', 'edge']], q: [['R', 'back'], ['L', 'palm']], back: [['L', 'ulna'], ['R', 'ulna']] }[q.view]; q.arms.forEach((a, i) => { a.who = D[i][0]; a.face ??= D[i][1]; a.hand ??= 'relax'; });
  const v = V[q.view], c = frame(q.S, q.sr), p = frame(q.P, q.pr), side = q.view === 'q', back = q.view === 'back', near = c(v.sh[0], 31), far = c(v.sh[1], 31), hd = q.head ?? {}, neck = c(side ? 6 : 0, -36);
  if (side) arm(far, q.arms[1], true); leg(p(v.hip[1], 14), q.legs[1], side); leg(p(v.hip[0], 14), q.legs[0], false);
  const x0 = v.b[0], x1 = v.b[1]; shape(poly([P3(p, x0 + 3, -20, 0), P3(p, x1 - (side ? 10 : 3), -20, 0), P3(p, x1 - (side ? 12 : 3), 50, side ? 40 : 20), P3(p, x0 + 3, 50, side ? 40 : 20)]), C.pants);
  if (!side) { line(`M${M(p(0, 6))} L${M(p(0, 46))}`, C.pantsS); [-1, 1].forEach(s => line(back ? `M${M(p(s * 30, 14))} L${M(p(s * 66, 14))} L${M(p(s * 66, 44))} L${M(p(s * 30, 44))} Z` : `M${M(p(s * 60, 4))} L${M(p(s * 90, 30))}`, C.pantsS)); } else line(`M${M(p(38, 4))} L${M(p(66, 30))}`, C.pantsS);
  bar(neck, c(side ? 2 : 0, 10), 70, C.skinD);
  const shirt = poly([P3(c, v.t[0], 0, 31), P3(c, v.t[1], 0, 31), P3(p, x1, -20, 8), P3(p, x0, -20, 8)]); shape(shirt, C.knit);
  if (!back) inside(shirt, () => { g.fillStyle = C.knitS; g.fill(poly(side ? [P3(c, -120, 0), P3(c, -62, 0), P3(p, -58, 0), P3(p, -120, 0)] : [P3(c, 80, 50), P3(c, 130, 50), P3(p, 130, 0), P3(p, 74, 0)])); });
  bar(c((side ? 2 : 0) - 43, 3), c((side ? 2 : 0) + 43, 3), 22, C.knitS);                                // collar: a straight bar
  const b = [P3(p, x0 - 4, -46, 6), P3(p, x1 + 4, -46, 6), P3(p, x1 + 4, 0, 6), P3(p, x0 - 4, 0, 6)]; shape(poly(b), C.faja); line(`M${M(p(x0 + 14, -23))} L${M(p(x1 - 14, -23))}`, FAJ, 6);
  if (!back) { const kx = side ? -42 : q.arms.some(a => a.pocket) ? -52 : 52, k = p(kx, -20), fl = q.flow ?? 0; [[.3, 74, FAJ], [-.12, 88, C.faja]].forEach(([r, l, col]) => at(k[0], k[1], (q.pr ?? 0) + r + fl, 1, () => shape(poly([[-9, 0, 0], [9, 0, 0], [17, l, 0], [-17, l, 0]]), col))); shape(ell(...k, 21), C.faja); line(`M${k[0] - 8},${k[1]} l16,0`, FAJ, 6); }
  at(c(side ? 14 : 0, 0)[0] + (hd.x ?? 0), c(0, -15)[1], hd.r ?? 0, 1, () => head2(q.face, q.view));
  if (!side) arm(far, q.arms[1], false, shirt); arm(near, q.arms[0], false, shirt);
  if (q.arms[1].pocket) { shape(poly([P3(p, 44, 12, 0), P3(p, 101, 12, 4), P3(p, 98, 86, 16), P3(p, 44, 92, 0)]), C.pants); line(`M${M(p(50, 12))} L${M(p(97, 12))}`, C.pantsS, 9); }
}
const G = -50, POSES = {
  front: { view: 'front', S: [0, -520], P: [0, -292], arms: [{ w: [-116, -306], k: 0 }, { w: [116, -306], k: 0 }], legs: [{ a: [-56, G], k: 0, w: -.8 }, { a: [56, G], k: 0, w: .8 }] },
  three: { view: 'q', S: [0, -520], P: [0, -292], arms: [{ w: [-58, -304], k: 0 }, { w: [84, -308], k: 0 }], legs: [{ a: [-28, G], k: 0 }, { a: [36, G - 6], k: 0 }], face: { gx: .4 } },
  back: { view: 'back', S: [0, -520], P: [0, -292], arms: [{ w: [-116, -306], k: 0 }, { w: [116, -306], k: 0 }], legs: [{ a: [-56, G - 4], k: 0, w: -.62 }, { a: [56, G - 4], k: 0, w: .62 }] },
  mate: { view: 'front', S: [-4, -518], sr: .04, P: [8, -291], pr: -.045, arms: [{ w: [-46, -388], k: 1, mate: -.04, hand: 'grip', face: 'back' }, { w: [84, -304], k: -1, pocket: true }], legs: [{ a: [-78, G], k: 0, w: -.86 }, { a: [54, G], k: 0, w: .76 }], head: { r: -.05 }, face: { gx: -.1 } },
  wave: { view: 'front', S: [4, -519], sr: -.04, P: [-6, -291], pr: .035, arms: [{ w: [-116, -306], k: 0 }, { w: [204, -556], k: 1, hand: 'open', face: 'palm' }], legs: [{ a: [-54, G], k: 0, w: -.76 }, { a: [76, G], k: 0, w: .86 }], head: { r: .07 }, face: { open: .7, lid: 0, brow: 9 } },
  walk: { view: 'q', S: [8, -510], sr: .02, P: [0, -282], arms: [{ w: [-122, -330], k: 1 }, { w: [146, -350], k: 1 }], legs: [{ a: [78, G - 10], r: -.28, k: -1 }, { a: [-86, G - 26], r: .5, k: -1 }], face: { gx: .4 }, flow: .15 },
  hop: { view: 'q', S: [12, -650], sr: .04, P: [0, -422], pr: -.03, arms: [{ w: [-168, -690], k: -1, hand: 'open', face: 'palm' }, { w: [186, -706], k: 1, hand: 'open', face: 'palm' }], legs: [{ a: [-74, -222], r: .7, k: -1 }, { a: [82, -204], r: .1, k: -1 }], head: { r: -.05 }, face: { lid: 0, open: .95, brow: 14, gx: .3, gy: -.3 }, flow: .5 },
  run: { view: 'q', S: [40, -540], sr: .15, P: [0, -320], pr: .07, arms: [{ w: [-26, -400], k: 1, hand: 'fist' }, { w: [206, -496], k: 1, hand: 'fist' }], legs: [{ a: [102, -132], r: -.2, k: -1 }, { a: [-150, -150], r: .95, k: -1 }], head: { r: .05, x: 4 }, face: { lid: 0, open: .5, brow: 10, gx: .5 }, flow: .95 },
};
function figure2(name, x, y, s) {
  const q = POSES[name], up = name === 'hop' ? .72 : name === 'run' ? .88 : 1; shape(ell(x + 6 * s, y + 2, 160 * s * up, 22 * s * up), 'rgba(40,20,90,.24)');
  at(x, y, 0, s, () => { MODE = { col: C.white, grow: 11 }; body(q); MODE = null; body(q); });
}
function rays(cx, cy, r, a, b) { g.fillStyle = a; g.fillRect(0, 0, cv.width, cv.height); g.save(); g.translate(cx, cy); g.fillStyle = b; for (let i = 0; i < 14; i++) { g.rotate(PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * .11, -r); g.lineTo(r * .11, -r); g.fill(); } g.restore(); }
function label(t, x, y, px, col = C.white) { g.font = `700 ${px}px Barlow`; g.textAlign = 'center'; g.fillStyle = col; g.fillText(t, x, y); }
window.sheets = {
  hero() { cv.width = 1080; cv.height = 1920; rays(540, 980, 1800, '#ffc21a', '#ffd042'); g.fillStyle = '#23cc90'; g.fillRect(0, 1480, 1080, 440); g.fillStyle = '#3fe0a5'; g.fillRect(0, 1480, 1080, 16); figure2('mate', 540, 1640, 1.5); },
  turn() { cv.width = 2400; cv.height = 1500; rays(1200, 700, 2300, '#ff4d8d', '#ff6399'); g.fillStyle = '#ffc21a'; g.fillRect(0, 1210, 2400, 290); [['front', 'Vorne'], ['three', 'Halb seitlich'], ['back', 'Hinten']].forEach(([n, l], i) => { figure2(n, 430 + i * 770, 1300, 1.25); label(l, 430 + i * 770, 1430, 54, C.ink); }); },
  poses() { cv.width = 2400; cv.height = 2700; rays(1200, 1250, 3200, '#1f6bff', '#3a7dff'); [['mate', 'Stehen'], ['wave', 'Winken'], ['walk', 'Gehen'], ['hop', 'Hüpfen'], ['run', 'Rennen']].forEach(([n, l], i) => { const x = i < 2 ? 680 + i * 1040 : 420 + (i - 2) * 780, y = i < 2 ? 1210 : 2500; label(l, x, y + 110, 60); figure2(n, x, y, 1.2); }); },
};
/* what the research says, drawn */
const HB = '#ff7a2f';
Object.assign(window.sheets, {
  hands1() {
    cv.width = 2400; cv.height = 2400; rays(1200, 1200, 3200, '#10b7a8', '#1fc4b4'); const A = hands.armHand, T = (t, y) => { g.textAlign = 'left'; g.font = '700 72px Barlow'; g.fillStyle = C.white; g.fillText(t, 90, y); };
    T('Offene Hand: Daumen immer an der Zeigefinger-Seite', 120);
    [['L', 'palm', 'Links, innen'], ['L', 'back', 'Links, außen'], ['R', 'back', 'Rechts, außen'], ['R', 'palm', 'Rechts, innen']].forEach(([who, face, l], i) => { const x = 330 + i * 580; A(x, 550, 3, 180, { who, face, pose: 'open' }); label(l, x, 820, 50); });
    T('Locker hängend: Finger rollen sich zum kleinen Finger hin stärker ein', 970);
    [['back', 'Außenseite'], ['palm', 'Innenseite'], ['edge', 'Daumenseite'], ['ulna', 'Kleinfingerseite']].forEach(([face, l], i) => { const x = 330 + i * 580; A(x, 1210, 3, 0, { who: 'R', face, pose: 'relax' }); label(l, x, 1580, 50); });
    T('Faust: Finger zuerst einrollen, Daumen liegt außen quer darüber', 1750);
    [['back', 'Außenseite'], ['palm', 'Innenseite'], ['edge', 'Daumenseite'], ['ulna', 'Kleinfingerseite'], ['front', 'Von vorn']].forEach(([face, l], i) => { const x = 270 + i * 465, f = () => hands.hand({ face, pose: 'fist' }); if (face === 'front') at(x, 2080, 0, 3, () => { MODE = { col: C.white, grow: 9 }; f(); MODE = null; f(); }); else A(x, 1990, 3, 0, { who: 'R', face, pose: 'fist' }); label(l, x, 2280, 50); });
  },
  hands2() {
    cv.width = 2400; cv.height = 2400; rays(1200, 1200, 3200, '#6d3dff', '#7a4dff'); const A = hands.armHand, T = (t, y) => { g.textAlign = 'left'; g.font = '700 72px Barlow'; g.fillStyle = C.white; g.fillText(t, 90, y); };
    T('Griffe und Gesten', 120);
A(270, 520, 2.6, -90, { who: 'R', face: 'back', pose: 'grip', ...mateIn(1, -PI / 2, 68, 33, .3) }); label('Kraftgriff', 350, 800, 50);
    A(850, 440, 2.6, -90, { who: 'L', face: 'edge', pose: 'pinch', object: () => shape('M92,72 L-46,72', null, C.gold, 9) }); label('Feingriff', 960, 800, 50);
    A(1500, 550, 2.6, 180, { who: 'L', face: 'palm', pose: 'point' }); label('Zeigen', 1500, 800, 50);
    A(1980, 510, 2.6, -90, { who: 'R', face: 'back', pose: 'thumb' }); label('Daumen hoch', 2060, 800, 50);
    T('Handgelenk: nach hinten schließt die Hand, nach vorn öffnet sie', 960);
    [['edge', -67, 'fist', 'Strecken bis 67°'], ['edge', 74, 'open', 'Beugen bis 74°'], ['back', -38, 'relax', 'Kleinfingerseite 38°'], ['back', 25, 'relax', 'Daumenseite 25°']].forEach(([face, a, pose, l], i) => {
      const x = 330 + i * 580, y = 1220, s = 2.3, q = -a * PI / 180; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 330, PI / 2 + min(0, q), PI / 2 + max(0, q)); g.closePath(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fill();
      A(x, y, s, 0, { who: 'R', face, pose, wrist: a }); label(l, x, 1660, 50); });
    T('Unterarm drehen: der Daumen wandert mit', 1840);
    [['palm', 'Innenseite vorn'], ['edge', 'Daumen vorn (neutral)'], ['back', 'Außenseite vorn']].forEach(([face, l], i) => { const x = 440 + i * 760; A(x, 2030, 2.3, 0, { who: 'R', face, pose: 'relax' }); label(l, x, 2320, 50); });
  },
  /* gripping hands */
  hands3() {
    cv.width = 2400; cv.height = 2680; rays(1200, 1340, 3600, '#1f6bff', '#3a7dff'); const A = hands.armHand, T = (t, y) => { g.textAlign = 'left'; g.font = '700 72px Barlow'; g.fillStyle = C.white; g.fillText(t, 90, y); };
    const GD = '#d99a26', X = [440, 1200, 1960], P2 = d => new Path2D(d);
    T('Kraftgriff: Gegenstand liegt tief in der Hand, Daumen hält dagegen', 120);
    A(290, 530, 2.8, -90, { who: 'R', face: 'back', pose: 'grip', ...mateIn(1, -PI / 2, 68, 33, .3) }); label('Mate, von außen', X[0], 870, 50);
    A(1360, 530, 2.8, 90, { who: 'R', face: 'palm', pose: 'grip', ...mateIn(-1, PI / 2, -42, 33, .3) }); label('Mate, von innen', X[1], 870, 50);
    const strap = 'M-52,122 C-52,82 -46,46 -28,46 L28,46 C46,46 52,82 52,122';
    A(1960, 355, 2.8, 0, { who: 'R', face: 'back', pose: 'hook', object: () => { shape(strap, null, '#c9156b', 9); if (!MODE) { g.save(); g.clip(box(-41, 30, 82, 60, 0)); shape(strap, null, '#940d4d', 9); g.restore(); } shape(box(-68, 104, 136, 44, 10), '#ff2d8a'); } }); label('Tasche: Finger als Haken', X[2], 870, 50);
    /* a tool is held the right way round: its head is on the side of the thumb, the end of the handle at the little finger */
    const hammer = () => { shape(box(-44, 32, 140, 15, 7), C.gold); shape('M84,22 L84,8 Q92,-8 106,-10 L108,22 Z', C.ink); shape(box(80, 18, 32, 40, 5), C.ink); shape(box(76, 56, 40, 13, 5), '#5b47b8'); };
    A(330, 1300, 2.8, 180, { who: 'R', face: 'palm', pose: 'bar', body: box(-44, 32, 140, 15, 7), object: hammer }); label('Hammer: Kopf auf der Daumenseite', X[0], 1650, 50);
    A(1200, 1180, 2.8, 0, { who: 'R', face: 'edge', pose: 'bar', object: () => { shape(ell(9, 40, 10.3), GD); if (!MODE) shape(ell(9, 40, 7.5), C.gold); } }); label('Stange, entlang gesehen', X[1], 1650, 50);
    const ball = (x, y, q) => ({ pose: 'ball', body: ell(x, y, q), object: () => { shape(ell(x, y, q), '#ff2d8a'); if (!MODE) shape(ell(x - q * .3, y + q * .35, q * .2, q * .13, .7), '#ff8cc0'); } });
    A(1780, 1330, 2.8, 180, { who: 'R', face: 'palm', ...ball(0, 52, 23) }); A(2130, 1330, 2.8, 180, { who: 'L', face: 'edge', ...ball(25, 47, 22.3) }); label('Kugel, von innen und von der Seite', X[2], 1650, 50);
    T('Feingriff: nur Fingerspitzen und Daumen halten', 1810);
    A(290, 2160, 2.8, -90, { who: 'L', face: 'edge', pose: 'pinch', body: box(-48, 66, 130, 8, 4), object: () => shape('M78,70 L-44,70', null, C.gold, 8) }); label('Bombilla: Daumen und Zeigefinger', X[0], 2540, 50);
    A(1350, 2110, 2.8, 90, { who: 'R', face: 'edge', pose: 'pen', body: P2('M-39,11 L39,86 L45,80 L-33,5 Z'), object: () => { shape('M-36,8 L38,79.5', null, C.pants, 9); shape('M38,79.5 L46,87', null, C.ink, 5); } }); label('Stift: drei Finger', X[1], 2540, 50);
    A(2110, 2150, 2.8, 90, { who: 'R', face: 'edge', pose: 'key', body: ell(12, 56, 14), object: () => { shape('M12,62 L12,104 M12,99 L20,99 M12,89 L19,89', null, C.gold, 6); shape(ell(12, 56, 14), C.gold); } }); label('Schlüssel: Daumen drückt seitlich', X[2], 2540, 50);
  },
});
window.kit = { poly, inside, line, upright, mateIn, FACE, CAP };                                             // shared with turn.js
window.bodyReady = document.fonts.load('700 60px Barlow');
}
