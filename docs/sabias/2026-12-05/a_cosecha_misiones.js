// Generator for docs/sabias/2026-12-05/2026-12-05_cosecha_misiones.json — "¿Sabías que…?" type "recomendable":
// you fill the gourd two thirds with yerba, you do not tip the whole Misiones harvest on top of it.
// Facts (INYM, Instituto Nacional de la Yerba Mate): Argentina consumes about 300 million kg of yerba a year (about 6.4 kg per person, 47 million people);
// almost all of it is grown in Misiones and the north of Corrientes; a mate is loaded with about 50 g of yerba: 300,000,000 kg / 0.05 kg = 6,000 million mates.
// The usual advice is to fill the gourd about two thirds with yerba.
// Run: node docs/sabias/2026-12-05/a_cosecha_misiones.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-05', ID = DAY + '_cosecha_misiones';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 }; const YERBA = ['#6f9440', '#8aa955', '#4f7a2e', '#a8c06a'];
// fx anchors given as arrays are screen-fraction coords (z fixed at 0.42); labels take world points. F converts a world point (x, y) at z 0.42.
const F = (x, y) => [+(x / (1080 * 0.00297) + 0.5).toFixed(3), +(0.875 - y / (1920 * 0.00297)).toFixed(3)];
const SKY = F(0, 14); const WSKY = [0, 11, 0.42];
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const harvest = (u0, u1, w = 34) => ({ kind: 'stream', u0, u1, at: SKY, to: 'vos.mate', color: '#6f9440', w });
const flakes = (u0, u1, n = 40) => ({ kind: 'burst', u0, u1, at: 'vos.mate', n, speed: 1.3, secs: 1.4, colors: YERBA, dir: [0, 1.2, 0.5] });
const greenFlood = (u0, u1, h = 0.5) => ({ kind: 'flood', u0, u1, hold: 1, h, w: 7, d: 6, x: 0, z: -0.4, color: '#6f9440' });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para cargar el mate lo recomendable es llenarlo hasta dos tercios con yerba', 'neutral',
  { f: 1.2, direction: 'Dollhouse kitchen on a sunny morning: Tomás (short dark hair, light blue shirt) at the table, the gourd in his right hand. From his left hand a thin green trickle of yerba falls into the gourd and stops at two thirds. Label ⅔ YERBA pops in over the gourd. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.15, L: [-25, -330], dur: 0.15 }, { u: 0.8, L: [-45, -235], dur: 0.15 }])],
      fx: [{ kind: 'stream', u0: 0.2, u1: 0.75, at: 'vos.L', to: 'vos.mate', color: '#6f9440', w: 5 }],
      labels: [{ u0: 0.55, text: '2/3 YERBA ✔', at: 'vos.mate', dy: -170 }],
      cam3: [{ u: 0, a: 6, r: 4.4, h: 2.4, ax: 0, ay: 0.7, az: -0.6 }, { u: 1, r: 3.8, h: 2.1, dur: 1 }],
      sounds: [{ u: 0.2, type: 'rustle' }, { u: 0.55, type: 'lib:correct_1', gain: 0.6 }] }) },
  { f: 0.8, direction: 'Close on the gourd: a neat green hill of yerba, the bombilla stuck in at an angle, a little steam. Tomás smiles. Label ⅔ YERBA stays.',
    anim: casa({ people: [tomas({ face: 'proud' })], labels: [{ u0: 0, text: '2/3 YERBA ✔', at: 'vos.mate', dy: -150 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 1.6, h: 0.3, ax: 0, ay: 0.15, az: 0 }, { u: 1, r: 1.35, dur: 1 }],
      sounds: [{ u: 0.4, type: 'lib:pop_1' }] }) });
say('y no tirarle encima toda la cosecha de Misiones?', 'surprised',
  { f: 1, direction: 'Cut to the red earth of Misiones: endless neat rows of yerba bushes in the sun, a sign YERBALES · MISIONES. Label COSECHA DE MISIONES. Camera flies low over the rows.',
    anim: { world: 'yerbal', light: 'sun', people: [], props: [], fx: [], sounds: [{ u: 0.05, type: 'lib:whoosh_2' }, { u: 0.35, type: 'lib:pop_2' }], agent: [{ u: 0, ak: 0 }],
      labels: [{ u0: 0.35, text: 'COSECHA DE MISIONES', xy: [520, 1150], big: true }],
      cam3: [{ u: 0, a: 25, r: 30, h: 14, ax: 0, ay: 2, az: -10 }, { u: 1, a: 35, r: 26, h: 11, dur: 1 }] } },
  { f: 1.1, direction: 'Back in the roofless kitchen: out of the sky a thick green waterfall of yerba crashes straight down into Tomás\' tiny gourd, flakes bounce everywhere. Label TODA LA COSECHA high on the stream. Tomás holds the gourd up, happy, he has not understood. Camera low, cranes up along the stream. Small shake.',
    anim: casa({ people: [tomas({ face: 'happy', look: null })], fx: [harvest(0.1, 1), flakes(0.2, 1, 30)],
      labels: [{ u0: 0.35, text: 'TODA LA COSECHA', at: WSKY, dy: 200, big: true }], shake: [{ u0: 0.15, u1: 0.45, a: 3 }],
      cam3: [{ u: 0, a: 15, r: 6, h: 1.4, ax: 0, ay: 1.2, az: -0.6 }, { u: 1, r: 8.5, h: 2.2, ay: 4, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5' }, { u: 0.15, type: 'lib:boom_3', gain: 0.7 }, { u: 0.35, type: 'lib:pop_2' }] }) });
say('En Argentina se toman unos trescientos millones de kilos de yerba por año.', 'neutral',
  { f: 1.2, direction: 'A raised 3D map of Argentina on the sea, covered with hundreds of tiny gourds, one in every town. A yellow counter runs 0 → 300.000.000 with the label KILOS DE YERBA POR AÑO. Camera high, slow orbit.',
    anim: { world: 'mapa', light: 'sun', people: [], props: [], fx: [], agent: [{ u: 0, ak: 0 }],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 300000000, unit: ' KG', label: 'YERBA POR AÑO' },
      cam3: [{ u: 0, a: -5, r: 26, h: 38, ax: -0.5, ay: 0, az: -1 }, { u: 1, a: 5, r: 23, h: 34, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.6 }, { u: 0.85, type: 'lib:coin_2' }] } });
say('Con cincuenta gramos por mate, son seis mil millones de mates.', 'excited',
  { f: 1.2, direction: 'Back at the kitchen, camera cranes up high: the green stream still pours into Tomás\' gourd while around the house a field of filled gourds appears row by row, hundreds of them. Label 50 G POR MATE at the gourd, then a yellow counter races to 6.000.000.000 MATES (300.000.000 kg / 0,05 kg).',
    anim: casa({ people: [tomas({ face: 'starstruck', look: null })], pile: { n: 900, u0: 0.15, u1: 0.95 }, fx: [harvest(0, 1, 26)],
      labels: [{ u0: 0.05, text: '50 G POR MATE', at: 'vos.mate', dy: -170 }],
      counter: { u0: 0.2, u1: 0.9, from: 0, to: 6000000000, label: 'MATES' },
      cam3: [{ u: 0, a: 20, r: 6, h: 3, ax: 0.5, ay: 0.5, az: -0.8 }, { u: 1, a: 35, r: 11, h: 9, ax: 3, ay: 0, az: -2, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:pop_1' }, { u: 0.2, type: 'lib:cash_3', gain: 0.7 }, { u: 0.9, type: 'lib:collect_1' }] }) });
say('Y era para un solo mate, un martes.', 'funny',
  { f: 1.1, direction: 'Close on Tomás\' face, green flakes raining on his hair; he looks at the camera and shrugs with an innocent smile. Label MARTES · 9:00 · 1 MATE. Awkward pause.',
    anim: casa({ people: [tomas({ face: 'sly', look: 'cam' }, [{ u: 0.5, face: 'derp' }])], fx: [harvest(0, 1, 26), { kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 5, color: '#6f9440', size: 0.02, fall: 110 }],
      labels: [{ u0: 0.25, text: 'MARTES · 9:00 · 1 MATE', at: 'vos.head', dy: -190 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0.1, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.2, dur: 1 }],
      sounds: [{ u: 0.25, type: 'lib:pop_1' }, { u: 0.55, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
say('Lo más probable es que te quedes sin bombilla, sin cocina y con cuarenta y siete millones de argentinos sin yerba.', 'funny',
  { f: 0.9, direction: 'The weight of the harvest drives into the gourd: the bombilla shoots out like a rocket with a smoke trail, straight up into the sky. Tomás looks up. Label SIN BOMBILLA.',
    anim: casa({ people: [tomas({ face: 'surprised', look: null }, [{ u: 0.1, mateNoBomb: true }])], fx: [harvest(0, 1, 30), { kind: 'rocket', u0: 0.1, u1: 1, at: 'vos.mate', h: 9 }],
      labels: [{ u0: 0.25, text: 'SIN BOMBILLA', xy: [520, 700] }],
      cam3: [{ u: 0, a: 4, r: 5.5, h: 1.3, ax: 0, ay: 1.4, az: -0.6 }, { u: 1, ay: 4.5, h: 2.0, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5' }, { u: 0.75, type: 'lib:metal_pipe_1', gain: 0.5 }] }) },
  { f: 1.1, direction: 'Wide: the gourd overflows, yerba rises knee-high and pushes the walls out, the walls break into blocks that fly away, the kitchen is a green lake of yerba. Tomás sits in it, dizzy. Label SIN COCINA.',
    anim: casa({ breakAt: 0.15, people: [tomas({ face: 'dizzy', look: null, mateNoBomb: true })],
      fx: [harvest(0, 0.6, 30), greenFlood(0.05, 0.6), { kind: 'debris', u0: 0.15, u1: 1, at: [-2.3, 0.2, -0.9], n: 40, speed: 4, dir: [3, 1, 0], spread: [0.3, 2.2, 3.6], secs: 2.2 }, { kind: 'debris', u0: 0.18, u1: 1, at: [0, 0.2, -2.3], n: 28, speed: 3, dir: [0, 1, -2], spread: [4.4, 2.2, 0.3], secs: 2.2 }],
      labels: [{ u0: 0.3, text: 'SIN COCINA', xy: [520, 760], big: true }], shake: [{ u0: 0.15, u1: 0.45, a: 5 }],
      cam3: [{ u: 0, a: 15, r: 6.5, h: 3.4, ax: -0.5, ay: 0.6, az: -0.6 }, { u: 1, r: 7.5, h: 4, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:lego_breaking_1' }, { u: 0.16, type: 'lib:boom_2', gain: 0.8 }] }) },
  { f: 1.2, direction: 'The map of Argentina again: the tiny gourds vanish one by one from north to south, the shelves are empty, while a yellow counter runs to 47.000.000 with the label ARGENTINOS SIN YERBA. Camera high, slowly sinking.',
    anim: { world: 'mapa', light: 'sun', people: [], props: [], fx: [], agent: [{ u: 0, ak: 0 }, { u: 0.9, ak: 1, dur: 0.8 }],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 47000000, label: 'ARGENTINOS SIN YERBA' },
      cam3: [{ u: 0, a: 0, r: 26, h: 38, ax: -0.5, ay: 0, az: -1 }, { u: 1, r: 22, h: 32, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.5 }, { u: 0.85, type: 'lib:disappointed_1', gain: 0.7 }] } });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás sits in the ruin up to his knees in yerba, green flakes on his head, the empty gourd without bombilla in his hand. Three labels around him: SIN BOMBILLA, SIN COCINA, 47 MILLONES SIN YERBA. Camera slow push-in, then hold.',
    anim: casa({ breakAt: 0, people: [tomas({ face: 'confused', look: 'cam', mateNoBomb: true })],
      fx: [greenFlood(0, 0.01), { kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 4, color: '#6f9440', size: 0.02, fall: 110 }],
      labels: [{ u0: 0.05, text: 'SIN BOMBILLA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN COCINA', at: 'vos.L', dy: 40 }, { u0: 0.19, text: '47 MILLONES SIN YERBA', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -6, r: 3.4, h: 0.4, ax: 0, ay: -0.25, az: 0 }, { u: 1, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Cargar el mate con toda la cosecha', thumb: { lines: ['TODA LA COSECHA', 'EN UN MATE'] },
  caption: '¿Sabías que para cargar el mate lo recomendable es llenarlo hasta dos tercios con yerba y no tirarle encima toda la cosecha de Misiones? 🧉🌿\nSeguime para más datos de mate.', hashtags: ['#mate', '#yerbamate', '#misiones', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: the gourd is filled two thirds with yerba, not with the whole Misiones harvest; real numbers (300 million kg a year, 50 g per mate, 6,000 million mates) and the result: no bombilla, no kitchen, 47 million Argentines without yerba.',
    timeline: ['One Tuesday morning, about 9:00, sun; the yerbal and the map are cut-aways that illustrate the numbers.'],
    links: ['1 normal load -> 2 the harvest pours from the sky into the gourd', '2 -> 3 how much that is (map)', '3 -> 4 in mates (field of gourds)', '4 -> 5 it was for one mate', '5 -> 6 consequence in three steps', '6 -> 7 call to action'],
    objects: ['mate: right hand all the time; bombilla shoots out in 6a and is gone afterwards', 'yerba stream from the sky: from 2b to 6b', 'walls: break in 6b, gone in 7', 'green yerba flood: from 6b to the end'],
    facts: ['Argentina consumes about 300 million kg of yerba a year (INYM).', 'Almost all Argentine yerba is grown in Misiones and the north of Corrientes.', 'A mate is loaded with about 50 g of yerba: 300,000,000 / 0.05 = 6,000 million mates.', 'Argentina has about 47 million inhabitants.', 'The usual advice is to fill the gourd about two thirds with yerba.'],
    places: { casita: 'the dollhouse kitchen (no roof, no front wall) on a lawn', yerbal: 'yerba fields in Misiones, red earth', mapa: 'Argentina as a raised map with a gourd in every town' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
