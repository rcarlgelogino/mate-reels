/* Hands. Loads after scene.js and moves.js. The hand is described by WHICH hand it is and WHAT the viewer sees;
   the side of the thumb follows from that and is never set by hand.
     who:  'R' | 'L' (the figure's right or left)
     face: 'back' (nails, knuckles) | 'palm' (creases) | 'edge' (thumb side to the viewer) | 'ulna' (little finger to the viewer) | 'front' (knuckles to the viewer)
     pose: relax | open | fist | point | thumb | pinch | grip
     wrist: bend in degrees, + = towards the thumb (back, palm) or towards the palm (edge, ulna); clamped to what a wrist can do
   Drawing frame: wrist at 0,0, fingers +y, thumb (or palm) towards +x. */
{
const LIM = { back: [-38, 25], palm: [-38, 25], front: [0, 0], edge: [-67, 74], ulna: [-67, 74] };      // ulnar/radial deviation, extension/flexion
const side = (who, face) => (who === 'R' ? 1 : -1) * (face === 'palm' || face === 'ulna' ? -1 : 1);
const cap = (pts, w, col = C.skin) => shape('M' + pts.map(p => p.join(',')).join(' L'), null, col, w);
const ln = (d, w = 5) => { if (!MODE) shape(d, null, C.skinD, w); };
const lined = (pts, w) => { if (!MODE) cap(pts, w + 9, C.skinD); cap(pts, w); };                         // a finger lying on top of something
const over = (d, w) => { if (!MODE) shape(d, null, C.skinD, w + 9); shape(d, null, C.skin, w); };              // the same for a curved finger
const nail = (x, y, a = 0, w = 9, h = 10) => { if (!MODE) at(x, y, a, 1, () => shape(box(-w / 2, -h / 2, w, h, 4), C.skinL)); };
const FX = [22.5, 7.5, -7.5, -22.5], FL = [44, 51, 46, 34];                                              // index, middle, ring, little finger
const wrist = () => shape(box(-17, -5, 34, 25, 0), C.skin);
const palm = (h = 50) => shape(`M-17,-2 C-18,8 -30,10 -30,24 L-30,${h - 12} Q-30,${h} -18,${h} L18,${h} Q30,${h} 30,${h - 12} L30,24 C30,10 18,8 17,-2 Z`, C.skin);
function fingers(len, fan, nails, y0 = 42) { FX.forEach((x, i) => { const a = -(1.5 - i) * fan; at(x, y0, a, 1, () => { shape(box(-7.6, -6, 15.2, len[i] + 6, 7.6), C.skin); if (nails) nail(0, len[i] - 8); }); }); if (fan < .05) ln(FX.slice(0, 3).map((x, i) => `M${x - 7.5},${y0 + 8} L${x - 7.5},${y0 + Math.min(len[i], len[i + 1]) - 5}`).join(' '), 4); }
const knuckles = y => ln(FX.map((x, i) => `M${x - 4},${y - [1, 0, 1, 4][i]} q4,4 8,0`).join(' '), 4);
const creases = () => ln('M27,37 C8,36 2,22 5,4 M-26,39 Q-8,31 10,40', 4);
const P = {
  open: {
    back() { wrist(); cap([[12, 14], [32, 30]], 26); cap([[32, 30], [50, 48]], 19); palm(); fingers(FL, .15, true); knuckles(46); nail(50, 47, -.78, 7, 10); },
    palm() { wrist(); palm(); fingers(FL, .15, false); cap([[12, 14], [32, 30]], 26); cap([[32, 30], [51, 48]], 19); creases(); },
    edge() { wrist(); shape('M-17,0 C-21,14 -21,34 -16,52 L15,52 L17,24 L17,0 Z', C.skin); over('M-7,48 L-7,92', 16); cap([[-7, 38], [-7, 50]], 17); over('M8,26 Q19,40 21,64', 17); cap([[2, 12], [8, 25]], 23); nail(21, 61, 0, 8, 10); },
    ulna() { wrist(); shape('M-17,0 C-21,14 -21,34 -16,52 L15,52 L17,24 L17,0 Z', C.skin); cap([[-7, 48], [-7, 96]], 16); over('M-7,44 L-7,78', 14); cap([[-7, 36], [-7, 46]], 16); },
  },
  relax: {                                                                                                // cascade: from index to little finger the curl increases
    back() { wrist(); palm(); fingers([38, 40, 33, 23], 0, false); knuckles(46); over('M29,30 Q35,40 33,57', 17); cap([[14, 14], [28, 29]], 24); nail(34, 55, 0, 7, 10); },
    palm() { wrist(); palm(); fingers([33, 34, 28, 19], 0, false); over('M28,30 Q33,40 30,55', 17); cap([[13, 14], [27, 29]], 24); ln('M9,10 Q6,26 16,36', 4); },
    edge() { over('M4,46 Q14,66 30,60', 13); over('M-1,48 Q3,76 23,80', 14); wrist(); shape('M-17,0 C-21,14 -21,34 -16,52 L15,52 L17,24 L17,0 Z', C.skin); over('M-8,48 Q-6,75 12,85', 16); cap([[-8, 38], [-8, 49]], 17); over('M8,26 Q19,38 19,59', 17); cap([[2, 12], [8, 25]], 23); nail(19, 57, 0, 8, 10); },
    ulna() { cap([[4, 40], [6, 62]], 18); shape('M-6,48 Q-4,78 16,87', null, C.skin, 16); wrist(); shape('M-17,0 C-21,14 -21,34 -16,52 L15,52 L17,24 L17,0 Z', C.skin); over('M-8,46 Q-4,66 14,68', 14); cap([[-8, 36], [-8, 47]], 16); },
  },
  fist: {
    back() { wrist(); cap([[20, 20], [33, 34], [30, 48]], 18); palm(52); FX.forEach((x, i) => shape(ell(x, 50 - [1, 0, 1, 4][i], 8.6, 9), C.skin)); ln(FX.slice(0, 3).map((x, i) => `M${x - 7.5},${57 - [0, 0, 3][i]} l0,-15`).join(' '), 4); },
    palm() { wrist(); palm(56); FX.forEach((x, i) => { const y = [0, 0, 1, 4][i]; if (!MODE) shape(box(x - 9.5, 22 + y, 19, 40 - y * 2, 9), C.skinD); }); FX.forEach((x, i) => { const y = [0, 0, 1, 4][i]; shape(box(x - 7, 25 + y, 14, 36 - y * 2, 7), C.skin); }); over('M29,24 Q32,41 2,41', 17); cap([[14, 10], [28, 23]], 23); nail(4, 41, Math.PI / 2, 8, 10); },
    edge() { wrist(); shape('M-17,-2 C-22,14 -22,34 -18,48 Q-17,58 -8,58 L20,58 Q32,56 32,44 L32,28 Q30,16 18,12 L17,-2 Z', C.skin); over('M-9,49 L14,49 Q23,49 23,40', 16); cap([[-9, 36], [-9, 48]], 17); over('M13,18 Q30,21 34,43', 17); cap([[3, 9], [13, 18]], 23); nail(34, 41, -.15, 8, 10); },
    ulna() { wrist(); shape('M-17,-2 C-22,14 -22,32 -18,46 Q-17,55 -8,55 L18,55 Q29,53 29,42 L29,28 Q28,16 18,12 L17,-2 Z', C.skin); over('M-9,46 L12,46 Q20,46 20,38', 14); ln('M-6,34 L6,34 Q12,33 12,27'); cap([[-9, 34], [-9, 45]], 15); },
    front() { FX.forEach((x, i) => { const y = [1, 0, 1, 4][i]; if (!MODE) shape(box(x - 9.5, -26 + y, 19, 47 - y, 9), C.skinD); }); FX.forEach((x, i) => { const y = [1, 0, 1, 4][i]; shape(box(x - 7, -24 + y, 14, 42 - y, 6), C.skin); }); over('M31,4 Q32,24 2,25', 17); nail(5, 25, Math.PI / 2, 8, 10); },
  },
  point: {
    back() { wrist(); palm(52); FX.slice(1).forEach((x, i) => shape(ell(x, 50 - [0, 1, 4][i], 8.6, 9), C.skin)); shape(box(22.5 - 7.8, 38, 15.6, 54, 7.8), C.skin); nail(22.5, 84); ln('M15,58 l0,-16 M0,57 l0,-15 M-15,54 l0,-13', 4); cap([[18, 12], [31, 28]], 20); },
    palm() { wrist(); palm(56); shape(box(22.5 - 7.8, 38, 15.6, 54, 7.8), C.skin); FX.slice(1).forEach((x, i) => { const y = [0, 1, 4][i]; if (!MODE) shape(box(x - 9.5, 22 + y, 19, 40 - y * 2, 9), C.skinD); }); FX.slice(1).forEach((x, i) => { const y = [0, 1, 4][i]; shape(box(x - 7, 25 + y, 14, 36 - y * 2, 7), C.skin); }); cap([[16, 10], [30, 24]], 22); over('M29,24 Q32,41 2,41', 17); cap([[14, 10], [28, 23]], 23); nail(4, 40.5, Math.PI / 2, 8, 10); },
  },
  thumb: { back() { P.fist.back(); cap([[18, 18], [34, 24]], 24); cap([[34, 24], [66, 26]], 18); nail(64, 26, Math.PI / 2, 8, 10); }, palm() { wrist(); palm(56); FX.forEach((x, i) => { const y = [0, 0, 1, 4][i]; if (!MODE) shape(box(x - 9.5, 22 + y, 19, 40 - y * 2, 9), C.skinD); }); FX.forEach((x, i) => { const y = [0, 0, 1, 4][i]; shape(box(x - 7, 25 + y, 14, 36 - y * 2, 7), C.skin); }); cap([[14, 10], [34, 20]], 24); cap([[34, 20], [66, 22]], 18); } },
  pinch: { edge(o) { over('M2,46 Q12,68 28,54', 13); wrist(); shape('M-17,0 C-21,14 -21,34 -16,52 L15,52 L17,24 L17,0 Z', C.skin); over('M-8,48 Q-4,80 30,77', 15); cap([[-8, 38], [-8, 49]], 17); o.object?.(); over('M9,26 Q29,36 34,64', 17); cap([[2, 12], [9, 25]], 23); nail(34, 61, -.2, 8, 10); } },
  /* power grip: hold(fn) draws the object between thumb (behind) and fingers (in front) */
  grip: {
    back(o) { cap([[12, 12], [32, 30]], 25); cap([[32, 30], [38, 58]], 18); o.object?.(); wrist(); palm(48); FX.forEach((x, i) => { const l = [36, 40, 37, 28][i]; if (!MODE) shape(box(x - 9.6, 30, 19.2, l + 13, 9.6), C.skinD); }); FX.forEach((x, i) => { const l = [36, 40, 37, 28][i]; shape(box(x - 7, 26, 14, l + 14.5, 7), C.skin); nail(x, 26 + l + 6, 0, 8, 9); }); shape(box(-29, 14, 58, 26, 8), C.skin); knuckles(41); },
    palm(o) { FX.forEach((x, i) => cap([[x, 40], [x, 40 + [32, 36, 32, 24][i]]], 14)); wrist(); palm(48); creases(); o.object?.(); cap([[14, 12], [30, 24]], 24); over('M29,26 Q32,38 27,52', 18); cap([[14, 12], [28, 25]], 24); nail(26, 51, .15, 8, 10); },
  },
};
function hand(o) {
  const { who = 'R', face = 'back', pose = 'relax', wrist: w = 0 } = o, [lo, hi] = LIM[face], a = clamp(w, lo, hi) * Math.PI / 180;
  g.save(); g.scale(side(who, face), 1); if (face !== 'front') { shape(box(-17, -14, 34, 14, 0), C.skin); shape(ell(0, 0, 17), C.skin); } g.rotate(-a); P[pose][face](o); g.restore();
}
/* forearm in the sleeve plus hand, standing alone; dir: where the fingers point (0 down, 180 up, 90 left, -90 right) */
function armHand(x, y, s, dir, o) {
  const go = () => { hand(o); shape(box(-31, -62, 62, 54, 0), C.knit); shape(box(-34, -28, 68, 22, 5), C.knitS); };
  at(x, y, dir * Math.PI / 180, s, () => { MODE = { col: C.white, grow: 9 }; go(); MODE = null; go(); });
}
window.hands = { hand, armHand, side, LIM };
}
