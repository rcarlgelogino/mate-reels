/* Style board: one tall picture that shows the whole style, drawn with the real code, so it can never differ from the films.
   Loads after chase.js. `node prototypes/flat25/style-render.js` writes stil.jpg. The rules in words: STIL.md. */
{
const { armHand } = hands, { mateIn } = kit, { outlined } = land, PI = Math.PI, RAD = PI / 180;
const text = (t, x, y, px, col = C.white, al = 'left') => { g.font = `700 ${px}px Barlow`; g.textAlign = al; g.fillStyle = col; g.fillText(t, x, y); };
const rays = (y, h, a, b) => { g.save(); g.beginPath(); g.rect(0, y, 2400, h); g.clip(); g.fillStyle = a; g.fillRect(0, y, 2400, h); g.translate(1200, y + h / 2); g.fillStyle = b; for (let i = 0; i < 14; i++) { g.rotate(PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-300, -2600); g.lineTo(300, -2600); g.fill(); } g.restore(); };
const head = (n, t, sub, y) => { text(n + '  ' + t, 90, y + 125, 84); text(sub, 90, y + 192, 44); };
const spot = (x, y, r) => shape(ell(x, y + 4, r, r * .14), 'rgba(40,20,90,.24)');
const man = (x, y, s, deg, o = {}) => { spot(x, y, 170 * s * (o.sx ?? 1)); at(x, y, 0, [s * (o.sx ?? 1), s * (o.sy ?? 1)], () => outlined(() => anselmo.draw({ turn: deg * RAD, headTurn: anselmo.headFor(deg * RAD), high: .1, ...o.q }), 11)); };
const thing = (x, y, s, fn, l) => { at(x, y, 0, s, () => outlined(fn, 11 / s * .55)); if (l) text(l, x, y + 85, 44, C.white, 'center'); };
const HEAD = 370;                                                                                         // chin to the top of the boina
const COL = [
  ['Haut', '#f0875c', '#cf5f3a', '#ffb28c'], ['Haar, Mütze, Linien', '#2a1c63', '#1b1145', '#5f45e6'], ['Pullover', '#10d3c4', '#0aa9a2', '#6cf0e4'], ['Hose', '#6d3dff', '#4f23cf', '#9672ff'], ['Schärpe, Akzent', '#ff2e8c', '#c9166a', '#ff7ab8'], ['Schuhe, Rot', '#ff4b2b', '#d63418', '#ff8668'],
  ['Gelb, Gold', '#ffc814', '#e09a00', '#fff0a0'], ['Blau', '#1f6bff', '#1547d6', '#7ab0ff'], ['Stahl', '#c3bcf5', '#968bdc', '#f1eeff'], ['Burg', '#ff6f9f', '#e0477f', '#ffa9c6'], ['Laub', '#12b886', '#0b8f6c', '#5fe8b4'], ['Holz', '#a0502c', '#7d3a1e', '#c9774a'],
];
window.board = () => {
  /* film pictures first: they need the canvas in its own size */
  const shots = [1.2, 5.4, 7.6, 10.55].map(t => { scene.draw(t); const c = document.createElement('canvas'); c.width = 540; c.height = 960; c.getContext('2d').drawImage(cv, 0, 0, 540, 960); return c; });
  const Hh = [300, 1330, 1130, 1000, 1240, 1640, 2450], Y = Hh.reduce((a, h) => [...a, a.at(-1) + h], [0]); cv.width = 2400; cv.height = Y.at(-1); MODE = null;

  rays(0, Hh[0], '#ffc21a', '#ffd042'); text('DON ANSELMO', 90, 175, 150, C.ink); text('Stiltafel: flach gezeichnet, echtes Licht, weißer Rand', 90, 250, 54, C.ink);

  { const y = Y[1]; rays(y, Hh[1], '#ff4d8d', '#ff6399'); head('1', 'Figur', 'Rund 2,5 Köpfe hoch (mit Mütze), nur Kreise, Halbkreise, runde Kästen, gerade Balken', y); anselmo.soft = 0;
    const b = y + 1190, k = .92; [0, 1, 2, 2.46].forEach(i => { const q = b - (i > 2.1 ? 0 : 1) * k * (909 - HEAD * i); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(90, q - 2, 2220, 4); });
    [[0, 'Vorne'], [-40, 'Halb seitlich'], [-90, 'Seite'], [180, 'Hinten']].forEach(([a, l], i) => { const x = 400 + i * 545; man(x, b, k, a); text(l, x, b + 90, 50, C.white, 'center'); }); }

  { const y = Y[2]; g.fillStyle = '#2a1c63'; g.fillRect(0, y, 2400, Hh[2]); head('2', 'Farben', 'Immer drei Töne: Grundton, dunkle Seite, helle Kante zur Sonne', y);
    COL.forEach(([n, b, d, l], i) => { const x = 90 + (i % 4) * 565, q = y + 260 + (i / 4 | 0) * 280, p = box(x, q, 525, 130, 26); shape(p, b); g.save(); g.clip(p); g.fillStyle = d; g.fillRect(x, q, 150, 130); g.fillStyle = l; g.fillRect(x + 440, q, 90, 130); g.restore(); shape(p, null, C.white, 7); text(n, x + 4, q + 182, 44); text(`${b}  ${d}  ${l}`, x + 4, q + 222, 31, '#cfc6ff'); }); }

  { const y = Y[3]; rays(y, Hh[3], '#10b7a8', '#1fc4b4'); head('3', 'Hände', 'Eine feste Größe, gleich dicke Finger, dünne gleichmäßige Linien, Finger geschlossen', y); const s = 2.3, q = y + 560, L = (l, i) => text(l, 240 + i * 384, y + 910, 44, C.white, 'center');
    armHand(240, q - 80, s, 0, { who: 'R', face: 'back', pose: 'relax' }); L('Locker, außen', 0);
    armHand(624, q - 80, s, 0, { who: 'R', face: 'palm', pose: 'relax' }); L('Locker, innen', 1);
    armHand(1008, q - 80, s, 0, { who: 'R', face: 'palm', pose: 'fist' }); L('Faust', 2);
    armHand(1370, q + 60, s, 180, { who: 'L', face: 'palm', pose: 'open' }); L('Offen', 2.94);
    armHand(1665, q, s, -90, { who: 'R', face: 'back', pose: 'grip', ...mateIn(1, -PI / 2, 68, 33, .3) }); L('Mate', 3.95);
    armHand(2060, q + 100, s, 180, { who: 'R', face: 'palm', pose: 'bar', body: box(-44, 32, 140, 15, 7), object: () => { shape(box(-44, 32, 140, 15, 7), C.gold); shape('M84,22 L84,8 Q92,-8 106,-10 L108,22 Z', C.ink); shape(box(80, 18, 32, 40, 5), C.ink); shape(box(76, 56, 40, 13, 5), '#5b47b8'); } }); L('Hammer', 4.88); }

  { const y = Y[4], b = y + 1100; rays(y, Hh[4], '#1f6bff', '#3a7dff'); head('4', 'Andere Figuren', 'Gleicher Körper, gleiche Hände, gleicher Rand. Neu sind nur Kleidung, Kopf und leicht die Breite', y); const k = .84;
    man(330, b, k, 0, { q: { pose: anselmo.POSE.mate } }); man(910, b, k, -25, { q: { look: land.K1 } }); man(1490, b, k, 20, { ...land.FAT, q: { look: land.K2 } }); man(2070, b, k, 25, { ...land.TALL, q: { look: land.K3 } });
    ['Don Anselmo', 'Rot: Anführer', 'Gelb: breit', 'Blau: groß'].forEach((l, i) => text(l, 330 + i * 580, b + 95, 50, C.white, 'center')); }

  { const y = Y[5]; rays(y, Hh[5], '#ff9a3c', '#ffa954'); head('5', 'Welt', 'Flache Karten aus denselben Formen und Farben, jede mit weißem Rand', y); anselmo.soft = 1; const b = y + 1010;
    thing(500, b, .268, land.castle(0), 'Burg'); thing(1130, b, .6, land.tree(land.LEAF), 'Baum'); thing(1530, b, .56, land.pine(land.LEAF2), 'Tanne'); thing(1980, b, .72, land.tent(land.TENTS[0], 0), 'Zelt');
    const c = y + 1530; thing(270, c, .85, land.bush(land.LEAF), 'Busch'); thing(690, c, .85, land.hay, 'Heuballen'); thing(1060, c, 1.05, land.barrel, 'Fass'); thing(1480, c, .62, land.fence, 'Zaun'); thing(1870, c, 1, land.rock, 'Stein'); thing(2170, c, .4, land.banner(land.TENTS[1], land.KEEPSAKE[0]), 'Banner'); }

  { const y = Y[6]; g.fillStyle = '#2a1c63'; g.fillRect(0, y, 2400, Hh[6]); head('6', 'Licht', 'Eine Sonne. Schatten am Fuß scharf, weiter weg weicher, kühl violett statt grau', y);
    const pad = (x, w, a, z) => { const p = box(x, y + 260, w, 1000, 40); shape(p, a); g.save(); g.clip(p); g.fillStyle = z; g.fillRect(x, y + 1080, w, 200); g.restore(); };
    pad(90, 1080, '#ffc21a', '#35d69b'); pad(1230, 1080, '#ffc21a', '#35d69b'); const b = y + 1170; anselmo.soft = 0; man(400, b, .84, 0); man(860, b, .84, 20, { q: { look: land.K3 } }); anselmo.soft = 1; man(1540, b, .84, 0); man(2000, b, .84, 20, { q: { look: land.K3 } });
    text('Flach: Vorlagen, Einzelbilder', 630, y + 1340, 48, C.white, 'center'); text('Weich: Film', 1770, y + 1340, 48, C.white, 'center');
    shots.forEach((c, i) => { const p = box(90 + i * 565, y + 1410, 525, 933, 34); g.save(); g.clip(p); g.drawImage(c, 90 + i * 565, y + 1410, 525, 933); g.restore(); shape(p, null, C.white, 7); }); }
};
}
