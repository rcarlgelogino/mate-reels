// Generator for docs/sabias/2026-12-10/2026-12-10_fontana_trevi.json — "¿Sabías que…?" type "recomendable":
// for cebar, tap water, not water from the Fontana di Trevi; the termo pours water and coins, a coin gets stuck in the bombilla,
// result: no yerba, no teeth and the Roman police in the kitchen.
// Facts kept true: the Trevi fountain is fed by the Aqua Virgo (Acqua Vergine), a Roman aqueduct from 19 BC (more than 2,000 years);
// people throw about 3,000 euros in coins into it every day; fishing coins out of the fountain is forbidden in Rome.
// Run: node docs/sabias/2026-12-10/a_fontana_trevi.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-10', ID = DAY + '_fontana_trevi';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  p1: { size: 'tall', skin: '#f1d2b4', hair: '#1d1d1d', hat: 'boina', hatColor: '#1b2238', shirt: '#1b2238', pants: '#1b2238', mustache: true, glasses: true },
  p2: { size: 'big', skin: '#e9c3a0', hair: '#1d1d1d', hat: 'boina', hatColor: '#1b2238', shirt: '#1b2238', pants: '#1b2238' } };
const SEAT = { x: 0, z: -0.75 };
const WATER = '#bfe6ff', GOLD = ['#ffd54a', '#e9b524', '#fff1a0', '#c9971a'];
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const cop = (id, x, z, k0 = {}, extra = []) => ({ id, look: look[id], keys: [{ u: 0, px: x, pz: z, faceTo: 'center', face: 'angry', look: 'vos', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const pourW = (u0, u1, w = 7) => ({ kind: 'stream', u0, u1, at: 'vos.spout', to: 'vos.mate', color: WATER, w });
const coins = (u0, u1, n = 26) => ({ kind: 'burst', u0, u1, at: 'vos.spout', n, speed: 0.7, secs: 1.0, colors: GOLD, dir: [0.2, -1, 0.3] });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way
say('¿Sabías que para cebar mate lo recomendable es agua de la canilla,', 'neutral',
  { f: 1, direction: 'Wide dollhouse kitchen in the morning sun: Tomás (short dark hair, light blue shirt) sits at the table, green termo in the left hand, gourd in the right, and pours a thin clear stream into the mate. Label AGUA DE LA CANILLA pops in at the spout. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.9, pour: 0, dur: 0.1 }])], fx: [pourW(0.25, 0.9)],
      labels: [{ u0: 0.35, text: 'AGUA DE LA CANILLA', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.8, h: 2.6, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 0.5, a: 6, r: 4.8, h: 2.6 }, { u: 1, r: 4.0, h: 2.2, dur: 0.5 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.35, type: 'lib:pop_1' }] }) });
// 2 — the absurd, very specific alternative
say('y no agua de la Fontana di Trevi?', 'surprised',
  { f: 1, direction: 'Insert on the termo: the label FONTANA DI TREVI · ROMA slams onto it, and the stream now comes out with a rain of gold coins clinking into the gourd. Tomás looks down, surprised.',
    anim: casa({ people: [tomas({ pour: 0.6, face: 'surprised', look: 'center' })], fx: [pourW(0, 1, 9), coins(0.3, 1)],
      labels: [{ u0: 0.15, text: 'FONTANA DI TREVI · ROMA', at: 'vos.spout', dy: -80, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', shot: 'insert', a: 10, r: 1.8, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:vine_boom_1', gain: 0.7 }, { u: 0.35, type: 'lib:coin_2' }, { u: 0.6, type: 'lib:coin_2' }, { u: 0.8, type: 'lib:cash_1', gain: 0.5 }] }) });
// 3 — a real number: the aqueduct
say('Llega por un acueducto romano de dos mil años,', 'neutral',
  { f: 1.1, direction: 'Wide and high: a long arc of clear water comes from far outside, over the lawn, through the open side of the kitchen and straight into Tomás\' termo hand. A label ACUEDUCTO · AÑO 19 a. C. and a yellow counter that runs up to 2.000 AÑOS. Tomás holds still, confused.',
    anim: casa({ people: [tomas({ face: 'confused', look: 'center' })],
      fx: [{ kind: 'stream', u0: 0, u1: 1, at: [-7, 4.2, -1.5], to: 'vos.spout', color: WATER, w: 14 }],
      labels: [{ u0: 0.1, text: 'ACUEDUCTO · AÑO 19 a. C.', xy: [520, 520], big: true }],
      counter: { u0: 0.3, u1: 0.85, from: 0, to: 2000, unit: ' AÑOS', label: 'DE ANTIGÜEDAD' },
      cam3: [{ u: 0, a: 22, r: 9, h: 4.2, ax: -2, ay: 1.4, az: -0.8, shot: 'wide' }, { u: 1, a: 18, r: 8, h: 3.8, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_2', gain: 0.6 }, { u: 0.3, type: 'lib:cash_3', gain: 0.5 }, { u: 0.85, type: 'lib:coin_2' }] }) });
// 4 — a real number: the coins
say('y cada día la gente le tira unos tres mil euros en monedas.', 'excited',
  { f: 1.1, direction: 'Medium on Tomás: gold coins keep pouring with the water, they pile up and overflow the gourd onto the tablecloth. A yellow counter runs € 0 → 3.000 with the label POR DÍA. Tomás\' eyes turn into stars.',
    anim: casa({ people: [tomas({ pour: 0.6, face: 'starstruck', look: 'center' })], fx: [pourW(0, 1, 9), coins(0, 1, 60), { kind: 'sparkle', u0: 0.3, u1: 1, at: 'vos.mate', size: 0.08 }],
      counter: { u0: 0.1, u1: 0.8, from: 0, to: 3000, prefix: '€ ', label: 'EN MONEDAS POR DÍA' },
      cam3: [{ u: 0, on: 'vos.head', shot: 'medium', a: 4, r: 3.0, h: 0, ax: 0, ay: -0.35, az: 0 }, { u: 0.5, r: 3.0 }, { u: 1, r: 2.6, dur: 0.5 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.7 }, { u: 0.4, type: 'lib:coin_2' }, { u: 0.8, type: 'lib:cash_1', gain: 0.7 }] }) });
// 5 — the coin in the bombilla
say('El termo larga agua y monedas, y una se tranca en la bombilla.', 'funny',
  { f: 0.9, direction: 'Insert: the gourd is now a heap of gold coins with the bombilla sticking out; one more coin rings down into it. Label 1 € pops up over the bombilla.',
    anim: casa({ people: [tomas({ face: 'happy', look: 'center' })], fx: [coins(0, 0.5, 14), { kind: 'sparkle', u0: 0, u1: 1, at: 'vos.mate', size: 0.07 }],
      labels: [{ u0: 0.4, text: '1 €', at: 'vos.mate', dy: -150, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', shot: 'insert', a: -8, r: 1.4, h: 0.3, ax: 0, ay: 0.15, az: 0 }, { u: 1, r: 1.25, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:coin_2' }, { u: 0.4, type: 'lib:pop_1' }] }) },
  { f: 1.1, direction: 'Close on Tomás: he drinks hard, the coin shoots up the bombilla and hits his teeth with a metal CLANK; his face turns red, tongue out, he shakes. Small camera shake.',
    anim: casa({ people: [tomas({ act: 'drink', face: 'sip', look: 'center' }, [{ u: 0.45, act: null, face: 'rage', jump: 0.04 }])],
      fx: [{ kind: 'stars', u0: 0.5, u1: 1, at: 'vos.head' }, { kind: 'sweat', u0: 0.5, u1: 1, at: 'vos.head' }], shake: [{ u0: 0.45, u1: 0.65, a: 4 }],
      labels: [{ u0: 0.5, text: 'CLANK', at: 'vos.mouth', dy: -120, big: true }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: 0, r: 2.3, h: 0, ax: 0, ay: -0.1, az: 0 }, { u: 0.45, r: 2.3 }, { u: 0.7, r: 1.9, dur: 0.25 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.45, type: 'lib:metal_pipe_1', gain: 0.8 }] }) });
// 6 — the consequence: three losses
say('Lo más probable es que te quedes sin yerba, sin dientes y con la policía de Roma en la cocina.', 'funny',
  { f: 0.9, direction: 'The coins push the yerba out: wet green flakes and coins burst out of the gourd over the table. Label SIN YERBA.',
    anim: casa({ people: [tomas({ face: 'shock', look: 'center' }, [{ u: 0.3, mateEmpty: true }])],
      fx: [{ kind: 'burst', u0: 0.25, u1: 1, at: 'vos.mate', n: 70, speed: 1.4, secs: 1.3, colors: ['#4f8a2a', '#6aa83a', ...GOLD], dir: [0, 1.3, 0.6] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.head', dy: -150 }], shake: [{ u0: 0.25, u1: 0.45, a: 3 }],
      cam3: [{ u: 0, a: 4, r: 3.6, h: 1.4, ax: 0, ay: 0.6, az: -0.6, shot: 'full' }],
      sounds: [{ u: 0.25, type: 'lib:explosion_2', gain: 0.6 }, { u: 0.35, type: 'lib:coin_2' }] }) },
  { f: 0.8, direction: 'Close: Tomás smiles at the camera with a big gap where his front teeth were, the coin still between his lips. Label SIN DIENTES.',
    anim: casa({ people: [tomas({ face: 'derp', look: 'cam', mateEmpty: true })], fx: [{ kind: 'sparkle', u0: 0.1, u1: 1, at: 'vos.mouth', size: 0.06 }],
      labels: [{ u0: 0.2, text: 'SIN DIENTES', at: 'vos.head', dy: -160, big: true }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: -4, r: 2.0, h: 0, ax: 0, ay: -0.1, az: 0 }],
      sounds: [{ u: 0.2, type: 'lib:huh_cat_1', gain: 0.6 }] }) },
  { f: 1.2, direction: 'Wide: two Roman police officers in dark blue uniforms and dark berets march into the kitchen from both sides, one points at the gourd full of coins. Tomás hugs his mate, guilty. Label POLICÍA DE ROMA, siren beeps.',
    anim: casa({ people: [tomas({ face: 'worried', look: 'p1', mateEmpty: true }),
      cop('p1', -2.6, -0.2, { walk: true, pose: 'walk' }, [{ u: 0.5, px: -1.2, pz: -0.5, dur: 0.5 }, { u: 0.55, walk: false, pose: 'point', talk: true }]),
      cop('p2', 2.6, -0.2, { walk: true, pose: 'walk' }, [{ u: 0.5, px: 1.2, pz: -0.5, dur: 0.5 }, { u: 0.55, walk: false, pose: 'hip', face: 'rage' }])],
      labels: [{ u0: 0.45, text: 'POLICÍA DE ROMA', xy: [520, 560], big: true }],
      cam3: [{ u: 0, a: 6, r: 5.6, h: 2.2, ax: 0, ay: 0.8, az: -0.6, shot: 'wide' }, { u: 1, r: 5.0, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:police_radio_beep_1' }, { u: 0.3, type: 'lib:police_radio_beep_1' }, { u: 0.55, type: 'lib:vine_boom_1', gain: 0.7 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás between the two officers in berets, a gold coin in his toothless smile, the gourd full of coins. Three labels stack around him: SIN YERBA, SIN DIENTES, POLICÍA DE ROMA. Slow push-in, then hold.',
    anim: casa({ people: [tomas({ face: 'derp', look: 'cam', mateEmpty: true }), cop('p1', -1.2, -0.5, { face: 'angry', pose: 'hip' }), cop('p2', 1.2, -0.5, { face: 'angry', pose: 'hip' })],
      fx: [{ kind: 'sparkle', u0: 0, u1: 1, at: 'vos.mate', size: 0.08 }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN DIENTES', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'POLICÍA DE ROMA', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, a: 0, r: 4.4, h: 1.4, ax: 0, ay: 0.8, az: -0.6, shot: 'two' }, { u: 1, r: 3.6, h: 1.2, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Cebar con agua de la Fontana di Trevi', thumb: { lines: ['MATE CON AGUA', 'DE LA FONTANA DI TREVI'] },
  caption: '¿Sabías que para cebar mate lo recomendable es agua de la canilla y no agua de la Fontana di Trevi? 🧉⛲🪙\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: mate is made with tap water, not with Trevi fountain water; it comes by a 2,000-year-old aqueduct and carries the 3,000 euros a day people throw in, so the termo pours coins, one gets stuck in the bombilla: no yerba, no teeth, and the Roman police in the kitchen.',
    timeline: ['One morning in the kitchen; one continuous moment.'],
    links: ['1 normal pour -> 2 the termo now holds Trevi water: coins come out', '2 -> 3 where that water comes from (aqueduct)', '3 -> 4 what it carries (coins, counter)', '4 -> 5 a coin in the bombilla', '5 -> 6 consequence in three steps', '6 -> 7 call to action'],
    objects: ['termo: left hand throughout', 'mate: right hand; fills with coins (2-5), yerba blown out (6a), then a heap of coins'],
    facts: ['The Trevi fountain is fed by the Aqua Virgo (Acqua Vergine), a Roman aqueduct from 19 BC.', 'About 3,000 euros in coins are thrown into it every day.', 'Taking coins out of the fountain is forbidden in Rome.'],
    places: { casita: 'the dollhouse kitchen on a lawn' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers', p1: 'Roman police officer, dark blue uniform and beret, moustache, glasses', p2: 'second Roman police officer, dark blue uniform and beret' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
