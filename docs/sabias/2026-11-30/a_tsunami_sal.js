// Generator for docs/sabias/2026-11-30/2026-11-30_tsunami_sal.json — "¿Sabías que…?" type "recomendable": cebar with tap water, not with the water of a tsunami.
// Facts (NOAA / encyclopedias): in the deep ocean a tsunami travels at about 800 km/h, as fast as a jet plane; the 2011 Tōhoku tsunami in Japan
// reached about 40 m (run-up at Miyako); sea water carries about 35 g of salt per litre; a teaspoon of salt is about 6 g, so a 1 L termo ≈ 6 teaspoons.
// Run: node docs/sabias/2026-11-30/a_tsunami_sal.js
const fs = require('fs'), path = require('path');
const DAY = '2026-11-30', ID = DAY + '_tsunami_sal';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 }; const SEA = '#2f86d6';
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, agentKind: 'tsunami', agent: [{ u: 0, ak: 0 }], seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const seaPour = (u0, u1, w = 8) => ({ kind: 'stream', u0, u1, at: 'vos.spout', to: 'vos.mate', color: '#4aa0e6', w });
const salt = (u0, u1) => ({ kind: 'burst', u0, u1, at: 'vos.mate', n: 40, speed: 0.4, secs: 1.0, colors: ['#ffffff', '#eef2f5'], dir: [0, -1, 0] });
const camWave = (r0 = 16, r1 = 19) => [{ u: 0, a: 24, r: r0, h: 4, ax: 0, ay: 3, az: -10 }, { u: 1, a: 18, r: r1, h: 6, ay: 4.5, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para cebar mate lo recomendable es agua de la canilla', 'neutral',
  { f: 1.1, direction: 'Dollhouse kitchen in the morning sun: Tomás (short dark hair, light blue shirt) at the table pours clear water from the green termo into his gourd, a little steam. Label AGUA DE LA CANILLA on the spout. Far behind the house the sea is calm and flat (not yet noticed). Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])], fx: [{ kind: 'stream', u0: 0.25, u1: 0.85, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.4, text: 'AGUA DE LA CANILLA', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.6, ax: 0, ay: 0.7, az: -0.6 }, { u: 1, r: 4.0, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.4, type: 'lib:pop_1' }] }) });
say('y no el agua de un tsunami?', 'surprised',
  { f: 1, direction: 'Wide and low from the front: behind the tiny house a huge blue wave with a white crest rises out of the sea and starts rolling towards it. Label TSUNAMI slams in over the wave. Camera cranes up.',
    anim: casa({ people: [tomas({ face: 'surprised', look: 'center' })], agent: [{ u: 0, ak: 0.05 }, { u: 1, ak: 0.25, dur: 1 }],
      labels: [{ u0: 0.3, text: 'TSUNAMI', at: 'agent.label', big: true }],
      cam3: camWave(16, 19), sounds: [{ u: 0.05, type: 'lib:whoosh_2' }, { u: 0.3, type: 'lib:vine_boom_1', gain: 0.8 }] }) },
  { f: 0.9, direction: 'Close on Tomás: now his termo is sea blue and he pours a stream of sea water into the gourd, happy, he has not understood. Label AGUA DEL TSUNAMI on the termo.',
    anim: casa({ people: [tomas({ termoColor: SEA, pour: 0.6, face: 'happy' })], agent: [{ u: 0, ak: 0.25 }], fx: [seaPour(0, 1)],
      labels: [{ u0: 0.2, text: 'AGUA DEL TSUNAMI', at: 'vos.spout', dy: -60 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 12, r: 1.8, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'pour' }, { u: 0.2, type: 'lib:pop_1' }] }) });
say('Un tsunami viaja a ochocientos kilómetros por hora, como un avión,', 'neutral',
  { f: 1.2, direction: 'High wide shot: the wave races across the sea towards the little kitchen. A yellow counter runs 0 → 800 KM/H with the label VELOCIDAD DEL TSUNAMI. Wind whooshes. Camera slowly pulls back.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'worried', look: 'center' })], agent: [{ u: 0, ak: 0.25 }, { u: 1, ak: 0.55, dur: 1 }],
      counter: { u0: 0.08, u1: 0.8, from: 0, to: 800, unit: ' KM/H', label: 'VELOCIDAD DEL TSUNAMI' },
      cam3: [{ u: 0, a: 35, r: 20, h: 10, ax: 0, ay: 2, az: -14 }, { u: 1, a: 30, r: 24, h: 12, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_5' }, { u: 0.08, type: 'lib:cash_3', gain: 0.5 }, { u: 0.8, type: 'lib:coin_2' }] }) });
say('y el de Japón de dos mil once llegó a cuarenta metros.', 'surprised',
  { f: 1.1, direction: 'Low from the front of the house: the wave is now right behind the kitchen and towers over it, the house looks like a toy. Label JAPÓN · 2011 on the wave crest, and a counter climbs 0 → 40 M with the label ALTURA DE LA OLA. Tomás looks up, tiny, the gourd in his hand.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'shock', look: 'center' })], agent: [{ u: 0, ak: 0.55 }, { u: 1, ak: 0.75, dur: 1 }],
      labels: [{ u0: 0.15, text: 'JAPÓN · 2011', at: 'agent.label', big: true }], counter: { u0: 0.3, u1: 0.85, from: 0, to: 40, unit: ' M', label: 'ALTURA DE LA OLA', lin: true },
      shake: [{ u0: 0.5, u1: 1, a: 2 }], cam3: [{ u: 0, a: 8, r: 9, h: 0.6, ax: 0, ay: 3, az: -4 }, { u: 1, r: 8, ay: 4.5, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:pop_2' }, { u: 0.3, type: 'lib:riser_1', gain: 0.7 }] }) });
say('Y el agua de mar trae treinta y cinco gramos de sal por litro:', 'neutral',
  { f: 1.1, direction: 'Extreme close on the gourd: as the sea water pours in from the blue termo, white salt crystals rain into the green yerba. Label SAL · 35 G POR LITRO over the gourd.',
    anim: casa({ people: [tomas({ termoColor: SEA, pour: 0.6, face: 'confused', look: null })], agent: [{ u: 0, ak: 0.75 }], fx: [seaPour(0, 1), salt(0.15, 0.9)],
      labels: [{ u0: 0.3, text: 'SAL · 35 G POR LITRO', at: 'vos.mate', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.mate', a: -12, r: 1.8, h: 0.3, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'pour' }, { u: 0.3, type: 'lib:pop_1' }, { u: 0.6, type: 'rustle' }] }) });
say('seis cucharaditas de sal en tu termo.', 'funny',
  { f: 1.2, direction: 'Tomás takes a sip: his face twists, tongue out, he shudders. A counter jumps 0 → 6 CUCHARADITAS with the label SAL EN TU TERMO, one tick per spoon.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'sip', act: 'drink', look: 'center' }, [{ u: 0.3, act: null, face: 'disgusted', jump: 0.04 }])], agent: [{ u: 0, ak: 0.75 }],
      counter: { u0: 0.2, u1: 0.75, from: 0, to: 6, label: 'CUCHARADITAS DE SAL', lin: true }, shake: [{ u0: 0.3, u1: 0.5, a: 3 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.4, h: 0, ax: 0, ay: -0.15, az: 0 }, { u: 1, r: 2.1, dur: 1 }],
      sounds: [{ u: 0.05, type: 'suck' }, { u: 0.3, type: 'lib:faah_1', gain: 0.8 }, { u: 0.4, type: 'tick' }, { u: 0.5, type: 'tick' }, { u: 0.6, type: 'tick' }, { u: 0.75, type: 'lib:coin_2' }] }) });
say('Lo más probable es que te quedes sin yerba, sin termo y sin casa.', 'funny',
  { f: 0.9, direction: 'The crest of the wave spills over the back wall straight into the gourd: the yerba washes out in a green spray. Label SIN YERBA. Small shake.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'shock', look: 'center' }, [{ u: 0.3, mateEmpty: true }])], agent: [{ u: 0, ak: 0.8 }, { u: 1, ak: 0.86, dur: 1 }],
      fx: [{ kind: 'burst', u0: 0.25, u1: 1, at: 'vos.mate', n: 70, speed: 1.5, secs: 1.3, colors: ['#4a8a3a', '#6fae4f', '#bfe6ff'], dir: [0, 1.3, 0.6] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.head', dy: -150 }], shake: [{ u0: 0.25, u1: 0.5, a: 3 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0.1, ax: 0, ay: -0.2, az: 0 }],
      sounds: [{ u: 0.25, type: 'lib:explosion_2', gain: 0.6 }, { u: 0.3, type: 'lib:bubble_1' }] }) },
  { f: 0.9, direction: 'Close on his left hand: water slaps it, the blue termo slips out and is gone, his hand is empty, drops fly. Label SIN TERMO.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'shock', look: 'center', mateEmpty: true }, [{ u: 0.35, hold: 'mate' }])], agent: [{ u: 0, ak: 0.86 }],
      fx: [{ kind: 'drops', u0: 0.1, u1: 1, at: 'vos.L', n: 6, color: '#8fd0ff', size: 0.025, fall: 110 }, { kind: 'burst', u0: 0.3, u1: 1, at: 'vos.L', n: 30, speed: 1.2, secs: 1.0, colors: ['#bfe6ff', '#ffffff'], dir: [-1, 1, 0] }],
      labels: [{ u0: 0.4, text: 'SIN TERMO', at: 'vos.L', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.L', a: -10, r: 2.2, h: 0.3, ax: 0, ay: 0.1, az: 0 }, { u: 1, r: 1.9, dur: 1 }],
      sounds: [{ u: 0.3, type: 'lib:swish_1' }, { u: 0.45, type: 'lib:huh_cat_1', gain: 0.6 }] }) },
  { f: 1.2, direction: 'Wide: the wave crashes down on the kitchen, the walls break into blocks that fly forward, the room floods knee-high. Tomás stays on his chair, dizzy, holding the empty gourd. Label SIN CASA, big.',
    anim: casa({ breakAt: 0.15, people: [tomas({ hold: 'mate', face: 'dizzy', look: null, mateEmpty: true })], agent: [{ u: 0, ak: 0.86 }, { u: 0.4, ak: 1, dur: 0.4 }],
      fx: [{ kind: 'debris', u0: 0.15, u1: 1, at: [0, 0.2, -2.3], n: 40, speed: 3.5, dir: [0, 1, 2], spread: [4.4, 2.2, 0.3], secs: 2.2 }, { kind: 'debris', u0: 0.18, u1: 1, at: [-2.3, 0.2, -0.9], n: 30, speed: 3, dir: [1, 1, 1], spread: [0.3, 2.2, 3.6], secs: 2.2 }, { kind: 'flood', u0: 0.15, u1: 0.7, hold: 1, h: 0.5, w: 8, d: 7, x: 0, z: -0.4 }],
      labels: [{ u0: 0.35, text: 'SIN CASA', xy: [520, 760], big: true }], shake: [{ u0: 0.15, u1: 0.45, a: 5 }],
      cam3: [{ u: 0, a: 15, r: 6.5, h: 3.4, ax: -0.5, ay: 0.6, az: -0.6 }, { u: 1, r: 7.5, h: 4, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:lego_breaking_1' }, { u: 0.16, type: 'lib:boom_2', gain: 0.8 }, { u: 0.35, type: 'lib:glass_crack_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás sits in the flooded ruin, soaked, the empty gourd in his hand, a sad face; water drips from his hair. Three labels around him: SIN YERBA, SIN TERMO, SIN CASA. Slow push-in, then hold.',
    anim: casa({ breakAt: 0, agent: [{ u: 0, ak: 1 }], people: [tomas({ hold: 'mate', face: 'sad', look: 'cam', mateEmpty: true })],
      fx: [{ kind: 'flood', u0: 0, u1: 0.01, hold: 1, h: 0.5, w: 8, d: 7, x: 0, z: -0.4 }, { kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 4, fall: 120 }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN TERMO', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'SIN CASA', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -6, r: 3.4, h: 0.4, ax: 0, ay: -0.25, az: 0 }, { u: 1, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Cebar con un tsunami', thumb: { lines: ['CEBAR MATE', 'CON UN TSUNAMI'] },
  caption: '¿Sabías que para cebar mate lo recomendable es agua de la canilla y no el agua de un tsunami? 🧉🌊\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: mate is made with tap water, not with the water of a tsunami; real numbers (800 km/h, 40 m in Japan 2011, 35 g of salt per litre = six teaspoons in a termo) and the result: no yerba, no termo, no house.',
    timeline: ['One sunny morning in the dollhouse kitchen; the wave rolls in from the sea behind the house and hits in 7.'],
    objects: ['termo: left hand, sea blue from 2b, washed away in 7b', 'mate: right hand; full -> salty -> yerba washed out (7a) -> empty', 'wave: rises in 2, approaches 3-6, crashes in 7c', 'walls: break in 7c, gone in 8'],
    facts: ['In the deep ocean a tsunami travels at about 800 km/h, like a jet plane (NOAA).', 'The 2011 Tōhoku tsunami in Japan reached about 40 m (run-up at Miyako).', 'Sea water has about 35 g of salt per litre.', 'A teaspoon of salt is about 6 g: 35 / 6 ≈ 6 teaspoons in a 1 L termo.'],
    places: { casita: 'the dollhouse kitchen on a lawn, the sea far behind it where the wave rises' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
