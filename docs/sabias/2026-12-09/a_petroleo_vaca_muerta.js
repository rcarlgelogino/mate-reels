// Generator for docs/sabias/2026-12-09/2026-12-09_petroleo_vaca_muerta.json — "¿Sabías que…?" type "recomendable":
// "para cebar mate lo recomendable es agua caliente y no petróleo de Vaca Muerta".
// Facts (well known, rounded):
// - Vaca Muerta is a shale formation in Neuquén (and parts of Río Negro, Mendoza, La Pampa) covering about 30,000 km².
// - Tucumán, the smallest continental province, has about 22,500 km², so Vaca Muerta is bigger than all of Tucumán.
// - One oil barrel = 42 US gallons ≈ 159 litres; a termo holds about 1 litre -> 159 termos.
// - Mate water is best at 70–80 °C.
// Run: node docs/sabias/2026-12-09/a_petroleo_vaca_muerta.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-09', ID = DAY + '_petroleo_vaca_muerta';
const look = { vos: { skin: '#f6d7bb', hair: '#5a3a22', hairStyle: 'curly', shirt: '#f08a5a', pants: '#3b5b9a' },
  pet: { size: 'tall', skin: '#f1d2b4', hair: '#2a1d16', hat: 'bombin', hatColor: '#1d1d22', mustache: true, shirt: '#2f3440', pants: '#2a2a32', glasses: true } };
const SEAT = { x: 0, z: -0.75 }; const OIL = '#141414';
const facu = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const oilPour = (u0, u1, w = 9) => ({ kind: 'stream', u0, u1, at: 'vos.spout', to: 'vos.mate', color: OIL, w });
// Argentina map: world x = (lon + 64) * 0.9, z = -(lat + 38) * 0.9; the land top is at about y = 1
const MAP = (lon, lat, y = 2.2) => [+((lon + 64) * 0.9).toFixed(2), y, +(-(lat + 38) * 0.9).toFixed(2)];
const NQN = MAP(-69.3, -38.6), TUC = MAP(-65.3, -26.9);
const mapa = o => ({ world: 'mapa', light: 'sun', people: [], props: [], fx: [], sounds: [], agent: [{ u: 0, ak: 0 }], ...o });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way
say('¿Sabías que para cebar mate lo recomendable es agua caliente,', 'neutral',
  { f: 1, direction: 'Wide dollhouse kitchen in the morning sun: Facu (curly brown hair, orange shirt) sits at the table facing the camera, green termo in his left hand, gourd in his right. He pours a thin clear stream into the mate. Label AGUA · 75 °C at the spout. Camera high front, slow push-in.',
    anim: casa({ people: [facu({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])],
      fx: [{ kind: 'stream', u0: 0.25, u1: 0.85, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.35, text: 'AGUA · 75 °C', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.6, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 1, r: 4.0, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.35, type: 'lib:pop_1' }] }) });
// 2 — the absurd alternative: where it comes from, then into the gourd
say('y no petróleo de Vaca Muerta?', 'surprised',
  { f: 0.9, direction: 'Cut to a raised 3D map of Argentina on a moving sea, full of tiny gourds. Camera dives towards Neuquén; a big label VACA MUERTA · NEUQUÉN slams onto it.',
    anim: mapa({ labels: [{ u0: 0.3, text: 'VACA MUERTA · NEUQUÉN', at: NQN, big: true }],
      cam3: [{ u: 0, a: 0, r: 24, h: 30, ax: -2, ay: 0, az: -2 }, { u: 1, a: 10, r: 11, h: 12, ax: NQN[0], ay: 1, az: NQN[2], dur: 0.8 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_2' }, { u: 0.3, type: 'lib:vine_boom_1', gain: 0.8 }] }) },
  { f: 1, direction: 'Back in the kitchen, close: Facu\'s termo is now pitch black and he pours a thick black stream of oil into the gourd. Label PETRÓLEO on the termo. He smiles, he has not understood.',
    anim: casa({ people: [facu({ termoColor: OIL, pour: 0.6, face: 'happy' })], fx: [oilPour(0, 1)],
      labels: [{ u0: 0.2, text: 'PETRÓLEO', at: 'vos.spout', dy: -60 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 12, r: 1.8, h: 0.35, ax: 0, ay: 0.2, az: 0, shot: 'insert' }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:bubble_1' }, { u: 0.2, type: 'lib:pop_2' }] }) });
// 3 — a real number: the area
say('Vaca Muerta ocupa unos treinta mil kilómetros cuadrados,', 'neutral',
  { f: 1, direction: 'On the map: a yellow counter runs 0 → 30.000 KM² over Neuquén while the gourds in the south-west wobble. Camera drifts over the province.',
    anim: mapa({ labels: [{ u0: 0, text: 'VACA MUERTA', at: NQN }],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 30000, unit: ' km²', label: 'VACA MUERTA' },
      cam3: [{ u: 0, a: 10, r: 11, h: 12, ax: NQN[0], ay: 1, az: NQN[2] }, { u: 1, a: 18, r: 13, h: 14, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.6 }, { u: 0.85, type: 'lib:coin_2' }] }) });
// 4 — the comparison everyone knows
say('más grande que toda la provincia de Tucumán.', 'excited',
  { f: 1, direction: 'Camera swings north up the map to Tucumán: label TUCUMÁN · 22.500 km² pops in over it, then the label VACA MUERTA · 30.000 km² stays down in Neuquén. The comparison is shown on the same map.',
    anim: mapa({ labels: [{ u0: 0.1, text: 'TUCUMÁN · 22.500 km²', at: TUC }, { u0: 0.45, text: 'VACA MUERTA · 30.000 km²', at: NQN, big: true }],
      cam3: [{ u: 0, a: 0, r: 20, h: 26, ax: -2.5, ay: 0, az: -5 }, { u: 1, a: 6, r: 22, h: 28, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:pop_1' }, { u: 0.45, type: 'lib:vine_boom_1', gain: 0.7 }] }) });
// 5 — a real number: the barrel, shown at the termo
say('Y un solo barril trae ciento cincuenta y nueve litros: ciento cincuenta y nueve termos.', 'excited',
  { f: 1.2, direction: 'Kitchen, medium: Facu keeps pouring oil and cannot stop; the black stream never ends, black drops overflow from the gourd onto the tablecloth. Label BARRIL · 159 L at the spout, a yellow counter runs 1 → 159 TERMOS. He starts to sweat.',
    anim: casa({ people: [facu({ termoColor: OIL, pour: 0.6, face: 'worried', look: 'center' })],
      fx: [oilPour(0, 1, 11), { kind: 'drops', u0: 0.3, u1: 1, at: 'vos.mate', n: 6, color: OIL, size: 0.022, fall: 110 }, { kind: 'sweat', u0: 0.4, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.08, text: 'BARRIL · 159 L', at: 'vos.spout', dy: -70 }],
      counter: { u0: 0.4, u1: 0.95, from: 1, to: 159, label: 'TERMOS', lin: true },
      cam3: [{ u: 0, on: 'vos.head', shot: 'medium', a: 8, r: 2.8, h: 0.1, ax: 0, ay: -0.35, az: 0 }, { u: 0.5, r: 2.8, dur: 0.5 }, { u: 0.75, r: 2.4, dur: 0.25 }],
      sounds: [{ u: 0.05, type: 'lib:bubble_1' }, { u: 0.4, type: 'lib:cash_3', gain: 0.5 }, { u: 0.95, type: 'lib:coin_2' }] }) });
// 6 — the consequence in three steps
say('Lo más probable es que te quedes sin yerba, sin bombilla,', 'funny',
  { f: 0.9, direction: 'Close on the gourd: the yerba is soaked black and bursts out of the gourd in black flakes. Label SIN YERBA. Facu leans back, shocked.',
    anim: casa({ people: [facu({ termoColor: OIL, face: 'shock', look: 'center' }, [{ u: 0.3, mateEmpty: true }])],
      fx: [{ kind: 'burst', u0: 0.25, u1: 1, at: 'vos.mate', n: 70, speed: 1.5, secs: 1.3, colors: ['#141414', '#2b2b2b', '#3f6a2a'], dir: [0, 1.3, 0.5] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.head', dy: -150 }], shake: [{ u0: 0.25, u1: 0.5, a: 3 }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: 0, r: 2.4, h: 0.1, ax: 0, ay: -0.15, az: 0 }],
      sounds: [{ u: 0.25, type: 'lib:explosion_2', gain: 0.6 }] }) },
  { f: 0.9, direction: 'He sucks the bombilla: it is clogged with tar, his cheeks strain, his face goes red, then the bombilla shoots out of the gourd like a rocket with a black smoke trail. Label SIN BOMBILLA.',
    anim: casa({ people: [facu({ termoColor: OIL, act: 'drink', face: 'rage', look: 'center', mateEmpty: true }, [{ u: 0.45, act: null, face: 'surprised', mateNoBomb: true }])],
      fx: [{ kind: 'rocket', u0: 0.45, u1: 1, at: 'vos.mate', h: 8 }],
      labels: [{ u0: 0.55, text: 'SIN BOMBILLA', xy: [520, 700] }],
      cam3: [{ u: 0, a: 4, r: 4.2, h: 1.2, ax: 0, ay: 1.2, az: -0.6, shot: 'full' }, { u: 0.45, a: 4, r: 4.2, h: 1.2, ay: 1.2 }, { u: 1, ay: 3.6, h: 1.8, dur: 0.55 }],
      sounds: [{ u: 0.05, type: 'suck' }, { u: 0.45, type: 'lib:whoosh_5' }, { u: 0.8, type: 'lib:metal_pipe_1', gain: 0.5 }] }) });
say('y con un petrolero tocándote el timbre.', 'funny',
  { f: 1.3, direction: 'Wide kitchen: a man in a dark suit, bowler hat, glasses and moustache walks in from the right, points at the black gourd with stars in his eyes. Facu stares at him, confused, the black termo still in his hand. Label PETROLERO over the man, cash-register sound.',
    anim: casa({ people: [facu({ termoColor: OIL, face: 'confused', look: 'pet', mateEmpty: true, mateNoBomb: true }),
      { id: 'pet', look: look.pet, keys: [{ u: 0, px: 2.4, pz: 0.1, faceTo: 'center', walk: true, pose: 'walk', face: 'starstruck', look: 'vos' }, { u: 0.45, px: 0.95, pz: -0.25, dur: 0.45 }, { u: 0.5, walk: false, pose: 'point', talk: true }] }],
      labels: [{ u0: 0.5, text: 'PETROLERO', at: 'pet.head', dy: -170, big: true }],
      cam3: [{ u: 0, a: 8, r: 5.2, h: 2.4, ax: 0.5, ay: 0.7, az: -0.5, shot: 'wide' }, { u: 0.5, a: 8, r: 5.2, h: 2.4 }, { u: 0.75, r: 4.4, h: 2.0, dur: 0.25 }],
      sounds: [{ u: 0.05, type: 'lib:beep_1', gain: 0.6 }, { u: 0.12, type: 'lib:beep_1', gain: 0.6 }, { u: 0.5, type: 'lib:cash_1', gain: 0.8 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Close two-shot: the oilman holds out a hand to buy the gourd, Facu hugs his black mate and shakes his head no. Three labels: SIN YERBA, SIN BOMBILLA, CON PETROLERO. Slow push-in.',
    anim: casa({ people: [facu({ termoColor: OIL, face: 'angry', look: 'pet', mateEmpty: true, mateNoBomb: true }),
      { id: 'pet', look: look.pet, keys: [{ u: 0, px: 0.95, pz: -0.25, faceTo: 'center', pose: 'give', face: 'starstruck', look: 'vos' }] }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', xy: [520, 560] }, { u0: 0.12, text: 'SIN BOMBILLA', xy: [520, 660] }, { u0: 0.19, text: 'CON PETROLERO', xy: [520, 760] }],
      cam3: [{ u: 0, a: 6, r: 3.6, h: 1.2, ax: 0.45, ay: 0.75, az: -0.5, shot: 'two' }, { u: 1, r: 3.1, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Cebar con petróleo', thumb: { lines: ['¿MATE CON', 'PETRÓLEO?'] },
  caption: '¿Sabías que para cebar mate lo recomendable es agua caliente y no petróleo de Vaca Muerta? 🧉🛢️\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#vacamuerta', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: mate is made with hot water, not with oil from Vaca Muerta; real numbers (30,000 km², bigger than Tucumán; a barrel is 159 litres = 159 termos) and the result: no yerba, no bombilla, and an oilman at the door.',
    timeline: ['One morning in the kitchen; the map shots are illustrations of the numbers.'],
    links: ['1 normal pour -> 2 where the oil comes from, then the oil pour', '2 -> 3 its area', '3 -> 4 compared with Tucumán on the same map', '4 -> 5 one barrel in termos (he cannot stop pouring)', '5 -> 6 yerba blown out, bombilla clogged and shot out', '6 -> the oilman arrives -> 7 call to action'],
    objects: ['termo: left hand, green in 1, black from 2', 'mate: right hand; full -> yerba out (6a) -> bombilla gone (6b)', 'petrolero: walks in in 6c, stays in 7'],
    facts: ['Vaca Muerta (Neuquén) covers about 30,000 km².', 'Tucumán has about 22,500 km².', 'One oil barrel = 42 US gallons ≈ 159 litres.', 'Mate water is best at 70–80 °C.'],
    places: { casita: 'the dollhouse kitchen on a lawn', mapa: 'Argentina as a raised map; Neuquén in the south-west, Tucumán in the north-west' } },
  cast: { vos: 'Facu, about 25, curly brown hair, orange shirt, jeans', pet: 'an oilman: tall, dark suit, bowler hat, glasses, moustache' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
