// Generator for docs/sabias/2026-12-02/2026-12-02_rayo_santa_rosa.json — "¿Sabías que…?" type "recomendable": heat the mate water on the stove, not with a lightning bolt of the Santa Rosa storm.
// Facts (NOAA / encyclopedias): a lightning bolt carries up to about 300 million volts and heats the air to about 30,000 °C (≈ 50,000 °F);
// mate water 70–80 °C, so 30,000 / 75 = 400 times hotter. The "tormenta de Santa Rosa" is the famous storm Argentines expect around 30 August.
// Run: node docs/sabias/2026-12-02/a_rayo_santa_rosa.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-02', ID = DAY + '_rayo_santa_rosa';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const FRIED = { ...look.vos, hair: '#141414', hairStyle: 'curly' }; // after the bolt: a black, frizzy afro
const SEAT = { x: 0, z: -0.75 }; const BOLT = '#fffbd0'; const SKY = [0.48, -1.4]; // screen-fraction anchor (X3/Y3): high in the sky above the table
const tomas = (k0 = {}, extra = [], lk = look.vos) => ({ id: 'vos', look: lk, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'dusk', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const bolt = (u0, u1) => ({ kind: 'stream', u0, u1, at: SKY, to: 'vos.spout', color: BOLT, glow: '#ffe14a', w: 14 });
const sparks = (u0, u1, at = 'vos.spout', n = 14) => ({ kind: 'sparkle', u0, u1, at, n });
const pour = (u0, u1, hot) => ({ kind: 'stream', u0, u1, at: 'vos.spout', to: 'vos.mate', color: hot ? BOLT : '#cfeeff', glow: hot ? '#ffe14a' : undefined, w: hot ? 9 : 7 });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para calentar el agua del mate lo recomendable es la hornalla de la cocina', 'neutral',
  { f: 1.1, direction: 'Dollhouse kitchen in the late afternoon: Tomás (short dark hair, light blue shirt) at the table pours steaming water from the green termo into his gourd. Label HORNALLA · 75 °C on the spout. Grey clouds gather over the lawn. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])], fx: [pour(0.25, 0.85)],
      labels: [{ u0: 0.4, text: 'HORNALLA · 75 °C', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.6, ax: 0, ay: 0.7, az: -0.6 }, { u: 1, r: 4.0, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.4, type: 'lib:pop_1' }] }) });
say('y no un rayo de la tormenta de Santa Rosa?', 'surprised',
  { f: 1, direction: 'Wide and low: the sky turns dark, a white flash fills the screen and a thick yellow-white lightning bolt drops straight from the clouds onto the termo in Tomás\' hand. The house shakes. Label TORMENTA DE SANTA ROSA. Thunder.',
    anim: casa({ people: [tomas({ face: 'surprised', look: null }, [{ u: 0.3, face: 'shock', jump: 0.05 }])], fx: [bolt(0.28, 0.75), sparks(0.3, 1)], flash: 0.28,
      labels: [{ u0: 0.4, text: 'TORMENTA DE SANTA ROSA', xy: [520, 620], big: true }], shake: [{ u0: 0.28, u1: 0.55, a: 5 }],
      cam3: [{ u: 0, a: 15, r: 9, h: 2.5, ax: 0, ay: 3, az: -0.6 }, { u: 1, r: 8, h: 3, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:suspense_1', gain: 0.6 }, { u: 0.28, type: 'lib:boom_3', gain: 0.9 }] }) },
  { f: 0.9, direction: 'Close on the termo: it now glows bright yellow and crackles with sparks; Tomás, still smiling like nothing happened, pours a glowing white stream into the mate. Label RAYO on the termo.',
    anim: casa({ people: [tomas({ termoColor: '#ffe14a', pour: 0.6, face: 'happy', look: 'center' })], fx: [pour(0, 1, true), sparks(0, 1)],
      labels: [{ u0: 0.2, text: 'RAYO', at: 'vos.spout', dy: -60, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: 12, r: 1.8, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:sonic_ring_1', gain: 0.5 }, { u: 0.2, type: 'lib:pop_2' }] }) });
say('Un rayo lleva unos trescientos millones de voltios,', 'neutral',
  { f: 1, direction: 'Close on the glowing termo in his hand, sparks jump to the bombilla. A yellow counter runs 0 → 300.000.000 with the label VOLTIOS. Tomás\' hair starts to stand up.',
    anim: casa({ people: [tomas({ termoColor: '#ffe14a', face: 'worried', look: 'center' })], fx: [sparks(0, 1, 'vos.spout'), sparks(0.3, 1, 'vos.mate', 8)],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 300000000, label: 'VOLTIOS' },
      cam3: [{ u: 0, on: 'vos.mate', a: -12, r: 2.4, h: 0.4, ax: 0, ay: 0.25, az: 0 }, { u: 1, r: 2.0, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:charge_1', gain: 0.6 }, { u: 0.85, type: 'lib:collect_1' }] }) });
say('y calienta el aire a treinta mil grados:', 'surprised',
  { f: 1, direction: 'Wide on the little house under the storm: the air around the termo shimmers. A dial gauge pops up and its needle sweeps all the way to 30.000 °C. Tomás sweats.',
    anim: casa({ people: [tomas({ termoColor: '#ffe14a', face: 'scared', look: 'cam' })], fx: [sparks(0, 1), { kind: 'sweat', u0: 0.2, u1: 1, at: 'vos.head' }],
      gauge: { u0: 0.1, to: 30000, max: 30000, unit: ' °C' },
      cam3: [{ u: 0, a: 4, r: 3.6, h: 1.2, ax: 0, ay: 0.8, az: -0.6 }, { u: 1, r: 3.1, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:tik_tik_1' }, { u: 0.7, type: 'lib:glass_crack_1', gain: 0.5 }] }) });
say('cuatrocientas veces más caliente que el agua del mate.', 'excited',
  { f: 1, direction: 'Extreme close on the gourd: the glowing water boils over, white sparks inside. A yellow counter jumps from 1 to 400 × with the label VECES MÁS CALIENTE.',
    anim: casa({ people: [tomas({ termoColor: '#ffe14a', pour: 0.6, face: 'shock', look: 'center' })], fx: [pour(0, 1, true), { kind: 'bubbles', u0: 0, u1: 1, at: 'vos.mate', n: 6, r: 9, rise: 140, speed: 1 }],
      counter: { u0: 0.12, u1: 0.65, from: 1, to: 400, unit: '×', label: 'VECES MÁS CALIENTE', lin: true },
      cam3: [{ u: 0, on: 'vos.mate', a: 8, r: 1.6, h: 0.3, ax: 0, ay: 0.15, az: 0 }, { u: 1, r: 1.35, dur: 1 }],
      sounds: [{ u: 0.12, type: 'lib:cash_3', gain: 0.6 }, { u: 0.65, type: 'lib:coin_2' }] }) });
say('Lo más probable es que te quedes sin yerba, sin termo y con un peinado nuevo.', 'funny',
  { f: 0.9, direction: 'The yerba explodes out of the gourd in black, charred flakes with a puff of smoke. Label SIN YERBA. Small shake.',
    anim: casa({ people: [tomas({ termoColor: '#ffe14a', face: 'shock', look: 'center' }, [{ u: 0.3, mateEmpty: true }])],
      fx: [{ kind: 'burst', u0: 0.25, u1: 1, at: 'vos.mate', n: 80, speed: 1.6, secs: 1.4, colors: ['#1e1e1e', '#4a4a4a', '#ffe14a'], dir: [0, 1.4, 0.5] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.head', dy: -150 }], shake: [{ u0: 0.25, u1: 0.5, a: 3 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.4, h: 0.1, ax: 0, ay: -0.15, az: 0 }],
      sounds: [{ u: 0.25, type: 'lib:explosion_2', gain: 0.7 }] }) },
  { f: 0.9, direction: 'The termo bursts in his left hand: metal pieces and sparks fly away, only the empty gourd is left in his right hand. Label SIN TERMO.',
    anim: casa({ people: [tomas({ hold: 'mate', mateEmpty: true, face: 'surprised', look: null })],
      fx: [{ kind: 'debris', u0: 0, u1: 1, at: 'vos.L', n: 24, speed: 2.5, dir: [-1, 1.5, 0.5], spread: [0.3, 0.3, 0.3], secs: 1.4 }, sparks(0, 0.6, 'vos.L', 16)],
      labels: [{ u0: 0.15, text: 'SIN TERMO', at: 'vos.L', dy: -120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -15, r: 2.8, h: 0.1, ax: 0, ay: -0.25, az: 0 }],
      sounds: [{ u: 0.02, type: 'lib:boom_2', gain: 0.7 }, { u: 0.2, type: 'lib:metal_pipe_1', gain: 0.5 }] }) },
  { f: 1.2, direction: 'Close on Tomás\' face: his hair is now a black, frizzy, smoking afro, his face sooty and dazed, smoke curls up from his head. Label PEINADO NUEVO slams in.',
    anim: casa({ people: [tomas({ hold: 'mate', mateEmpty: true, face: 'derp', look: 'cam' }, [], FRIED)],
      fx: [{ kind: 'burst', u0: 0, u1: 1, at: 'vos.head', n: 26, speed: 0.6, secs: 1.4, colors: ['#6a6a6a', '#a0a0a0'], dir: [0, 1, 0] }, { kind: 'stars', u0: 0.2, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.25, text: 'PEINADO NUEVO', at: 'vos.head', dy: -190, big: true }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.2, h: 0.05, ax: 0, ay: -0.1, az: 0 }, { u: 1, r: 1.9, dur: 1 }],
      sounds: [{ u: 0.25, type: 'lib:vine_boom_1', gain: 0.8 }, { u: 0.5, type: 'lib:huh_cat_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Tomás sits with his smoking afro and the empty gourd, rain clouds above. Three labels: SIN YERBA, SIN TERMO, PEINADO NUEVO. Slow pull back.',
    anim: casa({ people: [tomas({ hold: 'mate', mateEmpty: true, face: 'confused', look: 'cam' }, [], FRIED)], fx: [{ kind: 'burst', u0: 0, u1: 1, at: 'vos.head', n: 10, speed: 0.4, secs: 1.4, colors: ['#8a8a8a'], dir: [0, 1, 0] }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN TERMO', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'PEINADO NUEVO', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -4, r: 3.2, h: 0.4, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 4.2, h: 0.9, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Calentar el mate con un rayo', thumb: { lines: ['CEBAR CON', 'UN RAYO'] },
  caption: '¿Sabías que para calentar el agua del mate lo recomendable es la hornalla y no un rayo de la tormenta de Santa Rosa? 🧉⚡\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: mate water is heated on the stove, not with a lightning bolt of the Santa Rosa storm; real numbers (300 million volts, 30,000 °C, 400 times hotter) and the result: no yerba, no termo, and a new hairdo.',
    timeline: ['One stormy late afternoon in the kitchen, one continuous moment.'],
    links: ['1 normal action -> 2 the bolt hits the termo', '2 -> 3 its voltage', '3 -> 4 its temperature', '4 -> 5 compared with mate water', '5 -> 6 consequences in three steps', '6 -> 7 result and call to action'],
    objects: ['termo: left hand, glowing from 2, bursts in 6b', 'mate: right hand; full -> yerba blown out (6a) -> empty', 'hair: short until 6b, black smoking afro from 6c'],
    facts: ['NOAA: a lightning bolt carries up to about 300 million volts.', 'NOAA: lightning heats the air to about 50,000 °F (≈ 30,000 °C).', 'Mate water is best at 70–80 °C; 30,000 / 75 = 400.', 'The "tormenta de Santa Rosa" is the storm Argentine folklore expects around 30 August.'],
    places: { casita: 'the dollhouse kitchen on a lawn under storm clouds' } },
  cast: { vos: 'Tomás, about 25, short dark hair (frizzy black afro after the bolt), light blue shirt, beige trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
