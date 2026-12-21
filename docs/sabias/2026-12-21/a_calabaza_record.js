// Generator for docs/sabias/2026-12-21/2026-12-21_calabaza_record.json — "¿Sabías que…?" type "recomendable", wordplay on "calabaza":
// to choose a mate the right thing is a small gourd that fits in your hand, not the giant pumpkin from Minnesota, Guinness record of 2023.
// It drops onto the street next to the kitchen, weighs as much as 5,000 mates, swallows a kilo of yerba without a trace, breaks Tomás' back
// when he tries to lift it and finally tips over into the kitchen: no yerba, no back, no kitchen.
// Facts kept true: in Spanish both the mate gourd (Lagenaria) and the pumpkin are "calabaza"; Travis Gienger of Anoka, Minnesota, set the
// Guinness record for the heaviest pumpkin in October 2023 with 1,246.9 kg (rounded: 1,247 kg). A full mate (gourd, yerba, water) weighs
// about 250 g, so 1,247 kg / 0.25 kg ≈ 5,000 mates. A yerba pack holds 1 kg.
// Run: node docs/sabias/2026-12-21/a_calabaza_record.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-21', ID = DAY + '_calabaza_record';
const SEAT = { x: 0, z: -0.75 }, G = { x: -3.7, z: -0.7 }, BIG = 11, STAND = { x: -2.75, z: 0.35 };
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const YERBA = ['#3d5a1e', '#5b7a2a', '#7a9a3a', '#2b3d14'];
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const parado = (k0 = {}, extra = []) => vos({ px: STAND.x, pz: STAND.z, sit: false, hold: null, faceTo: 'center', face: 'worried', look: 'giant', ...k0 }, extra);
// the record pumpkin: the mate prop scaled up to about 2 m, standing on the street left of the kitchen
const giant = (k0 = {}, extra = []) => ({ id: 'giant', kind: 'mate', keys: [{ u: 0, px: G.x, py: 0, pz: G.z, s3: BIG, ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [giant()], fx: [], sounds: [], ...o });
const camWide = (r = 5.0) => [{ u: 0, a: 6, r, h: 2.6, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 1, r: r - 0.6, h: 2.3, dur: 1 }];
const camGiant = (r = 8.5, a = -18) => [{ u: 0, a, r, h: 1.2, ax: G.x + 0.6, ay: 1.2, az: G.z, shot: 'full' }, { u: 1, r: r - 0.8, dur: 1 }];
const camVos = (r = 2.5) => [{ u: 0, on: 'vos.head', a: 0, r, h: 0.05, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 1, r: r - 0.3, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way: a small gourd
say('¿Sabías que para elegir un mate lo recomendable es una calabacita que entre en tu mano,', 'neutral',
  { f: 1.1, direction: 'Wide dollhouse kitchen in the morning sun: Tomás (short dark hair, light blue shirt) sits at the table and proudly shows his small calabaza gourd, the bombilla in it. Label CALABACITA pops in over the gourd. The street on the left is empty. Camera high front, slow push-in.',
    anim: casa({ props: [], people: [vos({ face: 'proud' })], fx: [{ kind: 'sparkle', u0: 0.2, u1: 0.7, at: 'vos.mate', size: 0.22 }],
      labels: [{ u0: 0.3, text: 'CALABACITA', at: 'vos.mate', dy: -170, big: true }],
      cam3: camWide(5.0), sounds: [{ u: 0.3, type: 'lib:pop_1' }, { u: 0.32, type: 'sparkle' }] }) },
  { f: 0.9, direction: 'Insert on the gourd in his palm: it fits exactly in the hand. Label ENTRA EN LA MANO ✔. He nods.',
    anim: casa({ props: [], people: [vos({ face: 'smile', look: 'vos.mate', nod: 1 })],
      labels: [{ u0: 0.2, text: 'ENTRA EN LA MANO ✔', at: 'vos.mate', dy: -160 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 1.9, h: 0.3, ax: 0, ay: 0.15, az: 0, shot: 'insert' }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:correct_1', gain: 0.6 }] }) });
// 2 — the absurd alternative, very specific
say('y no la calabaza gigante de Minnesota, récord Guinness de dos mil veintitrés?', 'surprised',
  { f: 1.1, direction: 'Wide from the front-left: a gigantic gourd, two metres high, with a bombilla as long as a lamp post, falls out of the sky and lands on the street right next to the kitchen window. Thud, dust puffs, camera shake. Tomás jumps on his chair.',
    anim: casa({ props: [giant({ py: 16 }, [{ u: 0.35, py: 0, dur: 0.3 }])], people: [vos({ face: 'surprised', look: 'giant' }, [{ u: 0.36, jump: 0.08, face: 'shock' }])],
      fx: [{ kind: 'puff', u0: 0.36, u1: 1, at: [G.x, 0.2, G.z], n: 7, size: 0.7, spread: 1.6 }], shake: [{ u0: 0.35, u1: 0.55, a: 5 }],
      cam3: [{ u: 0, a: -22, r: 10, h: 2.2, ax: -1.8, ay: 1.6, az: -0.6, shot: 'wide' }, { u: 1, r: 9, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_5' }, { u: 0.35, type: 'lib:body_thud_1' }, { u: 0.36, type: 'lib:boom_2', gain: 0.8 }] }) },
  { f: 1.1, direction: 'Low full shot of the giant gourd towering over the tiny kitchen, Tomás small at his table beside it, mouth open. Labels MINNESOTA · EE. UU. and RÉCORD GUINNESS 2023 slam onto the gourd one after the other.',
    anim: casa({ people: [vos({ face: 'shock', look: 'giant' })],
      labels: [{ u0: 0.15, text: 'MINNESOTA · EE. UU.', at: 'giant.top', dy: -80 }, { u0: 0.5, text: 'RÉCORD GUINNESS 2023', at: 'giant', dy: -260, big: true }],
      cam3: camGiant(8.5, -20), sounds: [{ u: 0.15, type: 'lib:pop_2' }, { u: 0.5, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
// 3 — a real number: the weight
say('Pesa mil doscientos cuarenta y siete kilos,', 'neutral',
  { f: 1.1, direction: 'Close on the base of the giant gourd on the asphalt: the street cracks a little under it. A yellow counter runs 0 → 1.247 KG with the label PESO DE LA CALABAZA. Camera low, slight push.',
    anim: casa({ people: [vos({ face: 'worried', look: 'giant' })],
      counter: { u0: 0.08, u1: 0.8, from: 0, to: 1247, unit: ' KG', label: 'PESO DE LA CALABAZA' },
      fx: [{ kind: 'debris', u0: 0.3, u1: 1, at: [G.x + 0.9, 0.05, G.z + 0.6], n: 10, speed: 0.6, dir: [0, 1, 0.3], spread: [1.2, 0.1, 0.6], secs: 1.0 }],
      cam3: [{ u: 0, a: -12, r: 5.5, h: 0.2, ax: G.x + 0.3, ay: 0.8, az: G.z, shot: 'low' }, { u: 1, r: 4.8, dur: 1 }],
      sounds: [{ u: 0.08, type: 'lib:cash_3', gain: 0.6 }, { u: 0.4, type: 'lib:glass_crack_1', gain: 0.5 }, { u: 0.8, type: 'lib:coin_2' }] }) });
// 4 — the comparison: in mates
say('lo mismo que cinco mil mates como el tuyo.', 'excited',
  { f: 1.2, direction: 'Camera cranes up high over the house: on the lawn on the right a field of small full mates fills row by row, while a counter runs 0 → 5.000 MATES. The giant gourd on the left still outweighs them all. Tomás looks from his little mate to the field.',
    anim: casa({ people: [vos({ face: 'starstruck', look: 'center' })], pile: { n: 900, u0: 0.1, u1: 0.9 },
      counter: { u0: 0.08, u1: 0.85, from: 0, to: 5000, label: 'MATES COMO EL TUYO' },
      cam3: [{ u: 0, a: 10, r: 9, h: 5, ax: 0, ay: 0.5, az: -1 }, { u: 1, a: 18, r: 14, h: 10, ax: 1.5, ay: 0, az: -1.5, dur: 1 }],
      sounds: [{ u: 0.08, type: 'lib:cash_3', gain: 0.6 }, { u: 0.88, type: 'lib:collect_1' }] }) });
// 5 — the gag: a kilo of yerba vanishes
say('Le tirás un kilo entero de yerba y ni se nota.', 'funny',
  { f: 1.2, direction: 'Full shot on the street: Tomás stands next to the giant gourd (it is taller than him) and throws a red-and-white yerba pack up over the rim; it vanishes inside with a tiny green puff. Label 1 KG DE YERBA, then NI SE NOTA. He peeks up, confused.',
    anim: casa({ props: [giant(), { id: 'paq', kind: 'yerba', keys: [{ u: 0, at: 'vos.R' }, { u: 0.45, at: 'giant.top', pass: true, dur: 0.25 }, { u: 0.5, hide: true }] }],
      people: [parado({ pose: 'give', face: 'determined', look: 'giant' }, [{ u: 0.2, pose: 'arms_up', dur: 0.15 }, { u: 0.5, pose: 'shrug', face: 'confused', look: 'cam' }])],
      fx: [{ kind: 'burst', u0: 0.48, u1: 0.9, at: 'giant.top', n: 10, speed: 0.4, secs: 0.6, colors: YERBA, dir: [0, 1, 0] }],
      labels: [{ u0: 0.1, u1: 0.5, text: '1 KG DE YERBA', at: 'vos.R', dy: -120 }, { u0: 0.6, text: 'NI SE NOTA', at: 'giant.top', dy: -80, big: true }],
      cam3: [{ u: 0, a: -15, r: 5.6, h: 0.8, ax: G.x + 0.5, ay: 1.2, az: G.z + 0.4, shot: 'full' }, { u: 1, r: 5.1, dur: 1 }],
      sounds: [{ u: 0.3, type: 'whoosh' }, { u: 0.48, type: 'pop' }, { u: 0.65, type: 'lib:huh_cat_1', gain: 0.6 }] }) });
// 6 — the consequence: three losses
say('Lo más probable es que te quedes sin yerba, sin espalda y sin cocina.', 'funny',
  { f: 0.9, direction: 'Close on Tomás on the street: he shows his own little gourd, now empty: the whole yerba went into the giant. Label SIN YERBA.',
    anim: casa({ people: [parado({ hold: 'mate', mateEmpty: true, face: 'sad', look: 'cam' })],
      labels: [{ u0: 0.2, text: 'SIN YERBA', at: 'vos.head', dy: -160 }],
      cam3: [{ u: 0, on: 'vos.head', a: -5, r: 2.5, h: 0.05, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 1, r: 2.2, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:disappointed_1', gain: 0.6 }] }) },
  { f: 1.1, direction: 'Full shot: Tomás grabs the giant gourd with both arms up and tries to lift it. Strain, red face, a loud crack, and he falls flat on the street, stars circle over his head. Label SIN ESPALDA.',
    anim: casa({ people: [parado({ pose: 'arms_up', face: 'determined', look: 'giant' }, [{ u: 0.15, face: 'rage', hshake: 1 }, { u: 0.45, face: 'pain', hshake: 0 }, { u: 0.55, lean: 1.5, dur: 0.18, face: 'dizzy' }])],
      fx: [{ kind: 'sweat', u0: 0.15, u1: 0.5, at: 'vos.head' }, { kind: 'stars', u0: 0.7, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.6, text: 'SIN ESPALDA', xy: [520, 760], big: true }], shake: [{ u0: 0.45, u1: 0.55, a: 3 }],
      cam3: [{ u: 0, a: -15, r: 5.4, h: 0.9, ax: G.x + 0.6, ay: 1.0, az: G.z + 0.4, shot: 'full' }, { u: 0.4, r: 5.4 }, { u: 0.65, r: 4.6, dur: 0.25 }],
      sounds: [{ u: 0.15, type: 'lib:charge_1', gain: 0.6 }, { u: 0.45, type: 'lib:glass_crack_2', gain: 0.8 }, { u: 0.56, type: 'lib:body_thud_1' }, { u: 0.62, type: 'lib:faah_1', gain: 0.7 }] }) },
  { f: 1.3, direction: 'Wide: the giant gourd wobbles and tips over sideways onto the kitchen; the walls break into flying blocks and an avalanche of green yerba pours out over the table. Big label SIN COCINA. Camera shake.',
    anim: casa({ breakAt: 0.35, props: [giant({}, [{ u: 0.15, rot: -0.08, dur: 0.1 }, { u: 0.25, rot: 0.06, dur: 0.1 }, { u: 0.45, rot: 1.45, dur: 0.2 }])],
      people: [vos({ px: STAND.x + 0.3, pz: STAND.z + 0.9, sit: false, hold: null, lean: 1.5, face: 'dizzy', look: null })],
      fx: [{ kind: 'debris', u0: 0.38, u1: 1, at: [-2.3, 0.4, -0.9], n: 40, speed: 3.5, dir: [3, 1, 0], spread: [0.3, 2.2, 3.6], secs: 2 },
        { kind: 'burst', u0: 0.45, u1: 1, at: [-0.6, 0.9, -0.7], n: 140, speed: 2.2, secs: 1.6, colors: YERBA, dir: [1.5, 1, 0.6] },
        { kind: 'puff', u0: 0.45, u1: 1, at: [-1.2, 0.4, -0.7], n: 6, size: 0.6, spread: 2 }],
      labels: [{ u0: 0.55, text: 'SIN COCINA', xy: [520, 760], big: true }], shake: [{ u0: 0.4, u1: 0.75, a: 5 }],
      cam3: [{ u: 0, a: 8, r: 8, h: 3.4, ax: -1.4, ay: 0.8, az: -0.6, shot: 'wide' }, { u: 1, r: 8.8, h: 3.8, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:suspense_1', gain: 0.5 }, { u: 0.4, type: 'lib:lego_breaking_1' }, { u: 0.45, type: 'lib:boom_2', gain: 0.8 }, { u: 0.55, type: 'rustle' }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás lies on the street in front of the ruin, the giant gourd lying across what was the kitchen, yerba everywhere; he lifts his little empty gourd to the camera. Three labels: SIN YERBA, SIN ESPALDA, SIN COCINA. Slow push-in.',
    anim: casa({ breakAt: 0, props: [giant({ rot: 1.45 })],
      people: [vos({ px: STAND.x + 0.3, pz: STAND.z + 0.9, sit: false, hold: 'mate', mateEmpty: true, lean: 1.5, face: 'dizzy', look: 'cam' })],
      fx: [{ kind: 'stars', u0: 0, u1: 1, at: 'vos.head' }, { kind: 'smoke', u0: 0, u1: 1, at: [-0.8, 0.6, -0.7], size: 0.4, rate: 2, color: '#7a8a5a' }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', xy: [520, 560] }, { u0: 0.12, text: 'SIN ESPALDA', xy: [520, 660] }, { u0: 0.19, text: 'SIN COCINA', xy: [520, 760] }],
      cam3: [{ u: 0, a: 10, r: 4.6, h: 2.2, ax: STAND.x + 0.6, ay: 0.3, az: STAND.z + 0.5, shot: 'full' }, { u: 1, r: 3.8, h: 1.8, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'El mate más grande del mundo', thumb: { lines: ['MATE DE', '1.247 KILOS'] },
  caption: '¿Sabías que para elegir un mate lo recomendable es una calabacita que entre en tu mano y no la calabaza récord Guinness de 1.247 kilos? 🧉🎃\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag on the word "calabaza": a mate should be a gourd that fits in your hand, not the 1,247-kilo Guinness record pumpkin from Minnesota; it lands next to the kitchen, swallows a kilo of yerba, breaks Tomás\' back and tips over onto the kitchen.',
    timeline: ['One sunny morning at the dollhouse kitchen, one continuous moment; the field of mates in 4 is an illustration of the number.'],
    links: ['1 the small gourd -> 2 the giant one lands', '2 -> 3 its weight', '3 -> 4 the weight in mates', '4 -> 5 filling it: a kilo of yerba vanishes', '5 -> 6 no yerba left, he tries to lift it, it tips over onto the kitchen', '6 -> 7 result and call to action'],
    objects: ['small gourd: Tomás\' right hand; full in 1-4, empty from 6a (its yerba went into the giant)', 'giant gourd: lands in 2, stands on the street 2-6b, tips onto the kitchen in 6c, lies there in 7', 'yerba pack: thrown into the giant in 5', 'walls: break in 6c, gone in 7'],
    facts: ['In Spanish the mate gourd and the pumpkin are both called "calabaza".', 'Guinness World Records: heaviest pumpkin 1,246.9 kg, grown by Travis Gienger of Anoka, Minnesota, weighed in October 2023.', 'A full mate (gourd, yerba, water) weighs about 250 g: 1,247 / 0.25 ≈ 5,000.', 'A standard yerba pack holds 1 kg.'],
    places: { casita: 'the dollhouse kitchen on a lawn, open front; the street on the left, where the giant gourd lands next to the window' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
