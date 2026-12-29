/* Hands. Loads after scene.js and moves.js. The hand is described by WHICH hand it is and WHAT the viewer sees;
   the side of the thumb follows from that and is never set by hand.
     who:  'R' | 'L' (the figure's right or left)
     face: 'back' (nails, knuckles) | 'palm' (creases) | 'edge' (thumb side to the viewer) | 'ulna' (little finger to the viewer) | 'front' (knuckles to the viewer)
     pose: relax | open | fist | point | thumb | grip | bar | hook | ball | pinch | pen | key (the last seven take an object)
     wrist: bend in degrees, + = towards the thumb (back, palm) or towards the palm (edge, ulna); clamped to what a wrist can do
   Drawing frame: wrist at 0,0, fingers +y, thumb (or palm) towards +x. */
{
const LIM = { back: [-38, 25], palm: [-38, 25], front: [0, 0], edge: [-67, 74], ulna: [-67, 74] };      // ulnar/radial deviation, extension/flexion
const side = (who, face) => (who === 'R' ? 1 : -1) * (face === 'palm' || face === 'ulna' ? -1 : 1);
/* One measure for every view and pose: all fingers are FW wide, every line is LW wide, and lines only run INSIDE the hand
   (where one finger lies on another), never along its outer edge. Fingers lie GAP apart, the gap is the line. */
const LW = 3, FW = 13.4, R = FW / 2, TR = 7.8, FX = [24, 8, -8, -24], FL = [43, 50, 45, 36], OFF = [1, 0, 1, 4];   // index, middle, ring, little finger
/* The hand has ONE size. EL = finger lengths seen from the side, FL (above) seen flat, both from the root to the tip; a pose may only bend them.
   finger() builds a finger from its three bones and the direction of each (degrees, 0 = away from the wrist, + = towards the palm). */
const EL = [39, 46, 42, 35];
const finger = (i, x, y, ...dirs) => dirs.reduce((q, d, k) => { const [a, b] = q[k], l = EL[i] * [.42, .32, .26][k], t = d * Math.PI / 180; return [...q, [a + l * Math.sin(t), b + l * Math.cos(t)]]; }, [[x, y]]);
/* seen from the palm a finger goes behind the object, comes round its far edge and what is left of its length lies in front */
const wrapped = (i, x, far) => chain([[x, far], [x, Math.min(far - 2, 2 * far - 42 - (FL[i] - R))]]);
let lw = LW;                                                                                              // thinner as soon as the hand holds something
let SKIN;                                                                                                // everything drawn so far of this hand
/* pts = joints, rad = radius or one per joint; all pieces run clockwise so that they add up when clipping */
function chain(pts, rad = R, bend = true) {
  const p = new Path2D(), r = i => Array.isArray(rad) ? rad[i] : rad, q = [];
  pts.forEach((b, i) => {
    if (!bend || !i || i === pts.length - 1) return q.push([...b, r(i)]);
    const a = pts[i - 1], c = pts[i + 1], m = (u, v) => [lerp(u[0], v[0], .5), lerp(u[1], v[1], .5)], s = i === 1 ? a : m(a, b), e = i === pts.length - 2 ? c : m(b, c);
    for (let t = 0; t <= 1.001; t += .1) q.push([0, 1].map(k => (1 - t) ** 2 * s[k] + 2 * t * (1 - t) * b[k] + t * t * e[k]).concat(lerp(lerp(r(i - 1), r(i), t), lerp(r(i), r(i + 1), t), t)));
  });
  for (let i = 1; i < q.length; i++) { const [ax, ay, ar] = q[i - 1], [bx, by, br] = q[i], t = Math.atan2(by - ay, bx - ax), o = new Path2D(); o.arc(bx, by, br, t - Math.PI / 2, t + Math.PI / 2); o.arc(ax, ay, ar, t + Math.PI / 2, t + Math.PI * 1.5); o.closePath(); p.addPath(o); }
  return p;
}
const part = p => { p = p instanceof Path2D ? p : new Path2D(p); shape(p, C.skin); SKIN.addPath(p); };
const top = (ps, ...roots) => {                                                                           // lies on top: line where it covers skin; roots = circles where it grows out of the hand (no line there)
  ps = [ps].flat(); if (!MODE) { g.save(); g.clip(SKIN); roots.forEach(([x, y, r]) => { const o = new Path2D(); o.rect(-300, -300, 600, 600); o.arc(x, y, r, 0, 7); g.clip(o, 'evenodd'); }); ps.forEach(p => shape(p, null, C.skinD, lw * 2)); g.restore(); }
  ps.forEach(part);
};
const ln = d => { if (!MODE) shape(d, null, C.skinD, lw); };
const nail = (x, y, a = 0, w = 7) => { if (!MODE) at(x, y, a, 1, () => shape(box(-w / 2, -4.5, w, 9, 3.5), C.skinL)); };
const palm = (h = 50) => part(`M-17,-2 L17,-2 C18,8 30.7,10 30.7,24 L30.7,${h - 8} Q30.7,${h} 24,${h} L-24,${h} Q-30.7,${h} -30.7,${h - 8} L-30.7,24 C-30.7,10 -18,8 -17,-2 Z`);
const slab = () => part('M-15,-2 L15,-2 L15,22 L12,50 Q0,56 -14,50 C-19,34 -19,14 -15,-2 Z');                   // the hand seen from its edge
const gaps = (a, b) => { if (lw < LW) [0, 1, 2].forEach(i => part(box(FX[i] - 10, a - 6, 4, b[i] - a + 7, 0))); ln([0, 1, 2].map(i => `M${FX[i] - 8},${a} L${FX[i] - 8},${b[i]}`).join(' ')); };
const knuckles = y => ln(FX.map((x, i) => `M${x - 3.5},${y - OFF[i]} q3.5,3.5 7,0`).join(' '));
const straight = len => { gaps(50, [0, 1, 2].map(i => 42 + Math.min(len[i], len[i + 1]) - 1)); FX.forEach((x, i) => part(chain([[x, 40], [x, 42 + len[i] - R]]))); };
const folded = (skip = 0) => top(FX.slice(skip).map((x, i) => { const o = OFF[i + skip]; return chain([[x, 53 - o], [x, 31 + o]]); }));
/* the thumb of a hand seen flat: it grows out of the side of the palm and lies BESIDE the index finger, never on it */
const thumbFlat = tip => part(chain([[14, 12], [29, 26], tip], [11, 10, TR]));
const thumbOver = () => { top(chain([[15, 13], [36, 30], [20, 43], [0, 43]], [10, 9, TR, TR]), [16, 14, 17]); nail(1, 43, Math.PI / 2); };
/* joints of the hand from the side (palm towards +x): the same bones for the thumb side and for the little finger side */
/* contact shadow: the object gets darker right where the hand closes round it (o.body = outline of the object) */
const dim = (o, ...ps) => { if (MODE || !o.body) return; const u = new Path2D(); ps.forEach(p => u.addPath(p)); g.save(); g.clip(o.body); g.globalCompositeOperation = 'multiply'; shape(u, null, '#dcb9b0', 7); g.restore(); };
const turned = (p, x, y, a) => { const q = new Path2D(); q.addPath(p, new DOMMatrix().translate(x, y).rotate(a * 180 / Math.PI)); return q; };
/* the hand hanging loose, seen exactly from the thumb side or the little finger side: the fingers cover each other */
const HANG = { f: [[[-7, 46], [-7, 68], [1, 83]], [[-7, 47], [-7, 75], [12, 85]], [[-7, 46], [-5, 72], [18, 74]], [[-7, 42], [-5, 62], [15, 63]]], t: [[2, 12], [13, 28], [14, 56]] };
const edgeSlab = () => part('M-15,-2 L15,-2 L15,22 L13,54 L-14,50 C-19,34 -19,14 -15,-2 Z'), edgeWeb = () => part(chain([[0, 46], [6, 62]], 8));
/* the same hand seen from the back or the palm: every finger in full length, closed side by side (never spread), thumb resting against the index finger */
const LOOSE = [[[24, 42], [23.6, 66], [21, 84]], [[8, 42], [8, 70], [7, 92]], [[-8, 42], [-7.6, 68], [-6.6, 87]], [[-24, 42], [-22.6, 60], [-19.8, 76]]];
const looseHand = () => {
  part(chain([[14, 12], [31, 28], [36.5, 55]], [11, 10, TR])); palm();
  part('M-24,42 L24,42 L23,82 L7,82 L6,84 L-7,80 L-7,72 L-20,74 Z'); LOOSE.forEach(f => part(chain(f)));      // no gap between the fingers, only a line
  ln('M16,51 Q16.2,68 14.6,81 M0,51 Q.4,72 0,84 M-16,51 Q-15.6,62 -13.8,73 M30.6,44 L29,58');
};
const FLAT = { f: [[[-7, 46], [-9, 84]], [[-6, 46], [-1, 92]], [[-5, 46], [7, 86]], [[-4, 42], [14, 75]]], t: [[2, 12], [18, 26], [27, 52]] };
const thumbSide = (t, a = 0) => { top(chain(t, [10, 9.5, TR]), [2, 10, 18.6]); const [x, y] = t[t.length - 1]; nail(x + 1, y - 1, a); };
const FAN = [-6, 44, 19], web = () => part('M4,8 L16,14 L27,33 Q15,38 10,52 L-4,50 Z');                      // skin between thumb and index finger
const fromThumb = (b, a) => { [3, 2, 1].forEach(i => top(chain(b.f[i]), FAN)); slab(); if (b === FLAT) web(); top(chain(b.f[0]), [-9, 40, 13]); thumbSide(b.t, a); };
const fromLittle = b => { part(chain(b.t, [10, 9.5, TR])); [0, 1, 2].forEach(i => top(chain(b.f[i]), FAN)); slab(); top(chain(b.f[3]), [-9, 36, 13]); };
const BLOCK = new Path2D('M-15,-2 L15,-2 C16,12 27,14 27,28 L27,48 Q26,57 16,57 L-8,56 Q-16,54 -17,44 C-19,30 -18,12 -15,-2 Z');      // a closed fist from the side
const P = {
  open: {
    back() { thumbFlat([50, 48]); palm(); FX.forEach((x, i) => at(x, 42, (i - 1.5) * .15, 1, () => shape(chain([[0, -2], [0, FL[i] - R]]), C.skin))); FX.forEach((x, i) => at(x, 42, (i - 1.5) * .15, 1, () => nail(0, FL[i] - 8))); knuckles(45); nail(49, 47, -.78, 6); },
    palm() { thumbFlat([50, 48]); palm(); FX.forEach((x, i) => at(x, 42, (i - 1.5) * .15, 1, () => shape(chain([[0, -2], [0, FL[i] - R]]), C.skin))); ln('M29,37 C10,36 3,22 6,5 M-27,39 Q-8,31 11,40'); },
    edge() { fromThumb(FLAT, -.15); },
    ulna() { fromLittle(FLAT); },
  },
  relax: {
back() { looseHand(); knuckles(44); LOOSE.forEach(f => nail(f[2][0], f[2][1] - .5)); nail(37, 56, -.12, 5.5); },
    palm() { looseHand(); ln('M29,37 C12,34 5,22 8,6 M-27,39 Q-10,32 8,40'); },
    edge() { edgeWeb(); part(chain(HANG.f[2])); top(chain(HANG.f[1]), [-6, 46, 27]); edgeSlab(); top(chain(HANG.f[0]), [-9, 40, 13]); top(chain(HANG.t, [10, 9.5, TR]), [2, 10, 17]); nail(15, 55, -.1); },
    ulna() { edgeWeb(); part(chain(HANG.t, [10, 9.5, TR])); part(chain(HANG.f[1])); top(chain(HANG.f[2]), [-6, 46, 27]); edgeSlab(); top(chain(HANG.f[3]), [-9, 36, 13]); },
  },
  fist: {
    back() { part(chain([[14, 12], [30, 24], [33, 40]], [11, 10, TR])); palm(50); FX.forEach((x, i) => part(ell(x, 50 - OFF[i], 7.6))); gaps(46, [56, 56, 53]); knuckles(40); },
    palm() { palm(52); FX.forEach((x, i) => part(chain([[x, 40], [x, 53 - OFF[i]]]))); folded(); thumbOver(); },
    edge() { part(BLOCK); ln('M-8,42 L7,42 Q14,42 14,35 L14,24'); thumbSide([[2, 12], [24, 18], [31, 41]], -.2); },
    ulna() { part(chain([[18, 20], [30, 40]], TR)); top(BLOCK, [0, 0, 24]); ln('M-9,40 L13,40 M25,25 L4,25 A7.5,7.5 0 0 0 4,40'); },
    /* from the front: one closed oval. The knuckles are a connected ridge, the fingers only part below it; ring and little finger
       lean in at the bottom, the thumb lies underneath and ends below the middle finger */
    front() {
      const o = new Path2D('M-30.5,-5 C-31,-14 -26,-19.5 -18.5,-19.5 Q-16.5,-19.5 -15.5,-20.5 Q-12,-24 -7.5,-24 Q-3,-24 -.5,-22.5 Q3,-25.5 8,-25.5 Q13,-25.5 16,-22.5 Q18.5,-23.5 22,-23.5 C29,-23.5 32,-17 33,-9 C34.5,-1 38,6 38,13 C38,21 33,25.5 26,25.5 L12,25.5 C7,25.5 3.5,23 2.5,18.8 C-1,21.8 -7.5,21.5 -10.5,17.2 C-15,18.2 -21,14 -25,8.5 C-28.5,3.5 -30.3,0 -30.5,-5 Z');
      part(o); if (MODE) return; g.save(); g.clip(o);
      ln('M31.8,-7 L31.8,7 A7.9,7.9 0 0 1 16,7 M16,-6 L16,9 A8,8 0 0 1 0,9 M0,-6 L0,10 Q0,14 1.6,16.6 M-16,-4 Q-16,7 -11.2,14.8');
      ln([[24, -15], [8, -17], [-8, -15.5], [-23, -11]].map(([x, y]) => `M${x - 3.5},${y} q3.5,-3.5 7,0`).join(' ')); g.restore();
    },
  },
  point: {
    back() { part(chain([[14, 12], [30, 24], [33, 40]], [11, 10, TR])); palm(50); FX.slice(1).forEach((x, i) => part(ell(x, 50 - OFF[i + 1], 7.6))); part(chain([[24, 40], [24, 42 + FL[0] - R]])); nail(24, 34 + FL[0]); gaps(46, [56, 56, 53]); knuckles(40); },
    palm() { palm(52); FX.slice(1).forEach((x, i) => part(chain([[x, 40], [x, 53 - OFF[i + 1]]]))); part(chain([[24, 40], [24, 42 + FL[0] - R]])); folded(1); thumbOver(); },
  },
  thumb: {
    back() { part(chain([[12, 14], [34, 22], [66, 25]], [12, 10, TR])); palm(50); FX.forEach((x, i) => part(ell(x, 50 - OFF[i], 7.6))); gaps(46, [56, 56, 53]); knuckles(40); nail(66, 25, Math.PI / 2); },
    palm() { palm(52); FX.forEach((x, i) => part(chain([[x, 40], [x, 53 - OFF[i]]]))); folded(); part(chain([[12, 14], [34, 20], [66, 23]], [12, 10, TR])); },
  },
  /* precision: fingertips and thumb hold, the palm stays free */
  pinch: { edge(o) { [[3, -8, 42, -28, -12, 5], [2, -7, 46, -14, 5, 22], [1, -6, 47, -4, 14, 34]].forEach(f => top(chain(finger(...f)), FAN)); slab(); top(chain(finger(0, -7, 46, 8, 52, 92)), [-9, 40, 13]); part('M4,8 L14,14 L20,32 Q6,38 1.5,62 L-8,54 Z'); o.object?.(); dim(o, chain([[17, 40], [21, 57]], TR)); thumbSide([[2, 12], [19, 30], [21, 57]], -.1); } },
  pen: { edge(o) { part('M0,30 L20,34 L22,58 L4,64 Z'); [[2, -5, 46, 14, 72, 112], [1, -6, 47, 8, 66, 104]].forEach(f => top(chain(finger(...f)), FAN)); slab(); web(); top(chain(finger(0, -7, 46, 2, 48, 74)), [-9, 40, 13]); o.object?.(); dim(o, chain([[2, 12], [21, 26], [26, 53]], TR)); thumbSide([[2, 12], [21, 26], [26, 53]], -.2); } },
  key: { edge(o) { part(BLOCK); ln('M-8,42 L7,42 Q14,42 14,35 L14,24'); o.object?.(); dim(o, chain([[12, 26], [13, 52]], TR)); thumbSide([[2, 11], [12, 26], [13, 52]], 0); } },
  /* a fist round a bar: from the palm side and along the bar */
  bar: {
    palm(o) { palm(52); FX.forEach((x, i) => part(chain([[x, 40], [x, 53 - OFF[i]]]))); o.object?.(); dim(o, box(-31, 0, 62, 60, 8)); ln('M16,34 L16,51 M0,34 L0,51 M-16,34 L-16,48'); folded(); thumbOver(); },
edge(o) { const f = chain([175, 145, 115, 85, 55, 27].map(t => [9 + 17 * Math.cos(t * Math.PI / 180), 40 + 17 * Math.sin(t * Math.PI / 180)])); slab(); part('M10,-2 L15,-2 L28,18 L27,48 L10,56 L-10,52 Z'); o.object?.(); dim(o, f); top(f, [-12, 38, 11]); thumbSide([[2, 9], [27, 10], [33, 36]], -.25); },
  },
  /* the handle lies in the crease where the fingers begin, comes out at the root of the index finger and passes over the thumb */
  hook: { back(o) { thumbFlat([41, 55]); nail(43, 57, -.1, 4.5); o.object?.(); palm(); straight([26, 30, 27, 20]); knuckles(42); } },
  /* a ball lies in the hollow of the hand: the fingers go round it in one curve, the thumb holds against them from the other side */
  ball: {
    edge(o) {
      const c = [25, 47], arc = (l, r = 29) => { const n = 6; return chain([...Array(n + 1)].map((_, k) => { const t = Math.PI - l / r * k / n; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; })); }, t = chain([[2, 12], [28, 8], [43, 26]], [10, 9.5, TR]);
      top(arc(EL[1]), FAN); part('M-15,-2 L15,-2 L15,22 L8,52 L-10.7,47 C-13,32 -18,14 -15,-2 Z'); o.object?.(); dim(o, t, arc(EL[0])); top(arc(EL[0]), [-9, 40, 13]); thumbSide([[2, 12], [28, 8], [43, 26]], -.7);
    },
    palm(o) {
      const f = [chain([[24, 42], [29, 60], [18, 71]]), wrapped(1, 8, 77), wrapped(2, -8, 75), chain([[-24, 40], [-28, 53], [-19, 62]])], t = chain([[13, 6], [36, 16], [17, 38]], [11, 10, TR]);
      palm(48); FX.forEach((x, i) => part(chain([[x, 40], [x, [50, 74, 72, 48][i]]]))); o.object?.(); dim(o, t, ...f); f.forEach(part);
      nail(19.5, 69.5, .85); nail(8, 71.5); nail(-8, 72); nail(-20.5, 60.5, -.85); part(t); nail(18.5, 37, .85);
    },
  },
  /* power grip: the gap between thumb and index finger sits at the near edge of the object; fingers go round one side, the thumb round the other */
  grip: {
    back(o) {
      const l = [33, 37, 34, 27], f = FX.map((x, i) => chain([[x, 40], [x, 42 + l[i]]]));
      part(chain([[13, 8], [32, 19], [32, 46]], [11, 9, TR])); o.object?.(); dim(o, box(-31, 0, 62, 50, 8), ...f);
      palm(48); gaps(48, [73, 73, 67]); f.forEach((p, i) => { part(p); nail(FX[i], 41 + l[i]); }); knuckles(41); ln('M31.5,27 Q33,33 32.5,40');
    },
    palm(o) {
      const far = o.far ?? [69, 77, 78, 69], X = FX.map(x => x * .9), f = X.map((x, i) => wrapped(i, x, far[i])), t = chain([[13, 2], [37, 18], [27, 41]], [11, 10, TR]);
      palm(48); o.object?.(); dim(o, t, ...f); f.forEach((p, i) => { part(p); nail(X[i], Math.min(far[i] - 2, 2 * far[i] - 42 - (FL[i] - R)) + 1); });
      ln([0, 1, 2].map(i => `M${(FX[i] - 8) * .9},${Math.min(far[i], far[i + 1]) - 6} l0,8`).join(' ')); part(t); nail(26.5, 40.5, .35);
    },
  },
};
function hand(o) {
  const { who = 'R', face = 'back', pose = 'relax', wrist: w = 0 } = o, [lo, hi] = LIM[face], a = clamp(w, lo, hi) * Math.PI / 180;
  g.save(); SKIN = new Path2D(); lw = o.object ? 1.7 : LW; g.scale(side(who, face), 1); if (face !== 'front') { const e = face === 'edge' || face === 'ulna' ? 15 : 17; part(box(-e, -14, e * 2, 14, 0)); part(ell(0, 0, e)); } g.rotate(-a); P[pose][face](o); g.restore();
}
/* forearm in the sleeve plus hand, standing alone; dir: where the fingers point (0 down, 180 up, 90 left, -90 right) */
function armHand(x, y, s, dir, o) {
  const go = () => { hand(o); shape(box(-31, -62, 62, 54, 0), C.knit); shape(box(-34, -28, 68, 22, 5), C.knitS); };
  at(x, y, dir * Math.PI / 180, s, () => { MODE = { col: C.white, grow: 9 }; go(); MODE = null; go(); });
}
window.hands = { hand, armHand, side, LIM };
}
