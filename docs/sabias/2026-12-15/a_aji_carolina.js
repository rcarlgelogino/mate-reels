// Generator for docs/sabias/2026-12-15/2026-12-15_aji_carolina.json — "¿Sabías que…?" type "recomendable":
// "¿Sabías que para saborizar el mate lo recomendable es una cáscara de naranja, y no un ají Carolina Reaper?"
// Real numbers: the Carolina Reaper held the Guinness record for the hottest chili from 2013 (average about 1,640,000 Scoville units);
// a jalapeño has about 2,500-8,000 (≈ 5,000), so about 300 times hotter. Capsaicin is not soluble in water: water does not put out the heat.
// Run: node docs/sabias/2026-12-15/a_aji_carolina.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-15', ID = DAY + '_aji_carolina';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 }; const RED = ['#d4221a', '#ff4a2a', '#8a1410']; const ORANGE = ['#ff9a1a', '#ffb84a'];
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const mouthFire = (u0, u1, size = 0.22) => ({ kind: 'fire', u0, u1, at: 'vos.mouth', size, light: 1 });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way
say('¿Sabías que para saborizar el mate lo recomendable es una cáscara de naranja,', 'neutral',
  { f: 1.1, direction: 'Wide dollhouse kitchen in the morning sun: tiled floor, cream walls, shelf with yerba packs, round table with a white cloth. Tomás (short dark hair, light blue shirt) sits behind the table facing us, green termo in the left hand, gourd in the right. A few little orange flakes of peel pop into the gourd. Label CÁSCARA DE NARANJA on the mate. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.6, pour: 0.6, dur: 0.12 }])],
      fx: [{ kind: 'burst', u0: 0.15, u1: 0.6, at: 'vos.mate', n: 8, speed: 0.3, secs: 0.8, colors: ORANGE, dir: [0, 0.6, 0] }, { kind: 'stream', u0: 0.65, u1: 1, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.25, text: 'CÁSCARA DE NARANJA', at: 'vos.mate', dy: -170 }],
      cam3: [{ u: 0, a: 6, r: 4.8, h: 2.6, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 1, r: 4.1, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:pop_1' }, { u: 0.65, type: 'pour' }] }) });
// 2 — the absurd alternative, very specific
say('y no un ají Carolina Reaper?', 'surprised',
  { f: 1, direction: 'Insert on the gourd: bright red chili flakes rain into the yerba and it starts to glow red; a big label CAROLINA REAPER slams onto the mate. Tomás keeps smiling, he has not understood. Vine boom.',
    anim: casa({ people: [tomas({ face: 'happy', look: 'center' })],
      fx: [{ kind: 'burst', u0: 0.1, u1: 0.8, at: 'vos.mate', n: 22, speed: 0.4, secs: 0.9, colors: RED, dir: [0, 0.7, 0] }, { kind: 'sparks', u0: 0.35, u1: 1, at: 'vos.mate', n: 8, speed: 0.4, size: 0.015, color: '#ff4a2a' }],
      labels: [{ u0: 0.3, text: 'CAROLINA REAPER', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: -12, r: 1.9, h: 0.3, ax: 0, ay: 0.2, az: 0, shot: 'insert' }, { u: 0.3, r: 1.9 }, { u: 0.55, r: 1.6, dur: 0.25 }],
      sounds: [{ u: 0.1, type: 'lib:swish_1' }, { u: 0.3, type: 'lib:vine_boom_1', gain: 0.9 }] }) },
  { f: 0.8, direction: 'Medium on Tomás holding up the gourd, proud, red sparks rising from it. Label RÉCORD GUINNESS 2013 over his head.',
    anim: casa({ people: [tomas({ face: 'proud', look: 'cam' })],
      fx: [{ kind: 'sparks', u0: 0, u1: 1, at: 'vos.mate', n: 10, speed: 0.5, size: 0.015, color: '#ff4a2a' }],
      labels: [{ u0: 0.2, text: 'RÉCORD GUINNESS 2013', at: 'vos.head', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.head', a: 8, r: 3.2, h: -0.3, ax: 0, ay: -0.4, az: 0, shot: 'medium' }, { u: 1, r: 2.9, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:correct_1', gain: 0.6 }] }) });
// 3 — real number: Scoville
say('Tiene más de un millón y medio de unidades Scoville,', 'neutral',
  { f: 1.1, direction: 'Close on the gourd: the yerba glows red, a dial gauge pops up over it and its needle sweeps deep into the red: 1.600.000 SCOVILLE. Tomás leans in, curious.',
    anim: casa({ people: [tomas({ face: 'confused', look: null })],
      fx: [{ kind: 'sparks', u0: 0, u1: 1, at: 'vos.mate', n: 10, speed: 0.5, size: 0.015, color: '#ff4a2a' }],
      gauge: { u0: 0.1, to: 1600000, max: 1700000, unit: ' SHU' },
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 1.9, h: 0.3, ax: 0, ay: 0.15, az: 0, shot: 'insert' }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:charge_1', gain: 0.6 }, { u: 0.6, type: 'lib:tik_tik_1' }] }) });
// 4 — the comparison everyone knows
say('unas trescientas veces más picante que un jalapeño.', 'surprised',
  { f: 1, direction: 'Full shot of Tomás at the table holding the red-glowing gourd; a yellow counter runs from 1 to 300 with the label VECES UN JALAPEÑO. He starts to sweat just from smelling it.',
    anim: casa({ people: [tomas({ face: 'worried', look: 'center' })],
      fx: [{ kind: 'sweat', u0: 0.3, u1: 1, at: 'vos.head' }, { kind: 'sparks', u0: 0, u1: 1, at: 'vos.mate', n: 8, speed: 0.5, size: 0.015, color: '#ff4a2a' }],
      counter: { u0: 0.1, u1: 0.7, from: 1, to: 300, unit: '×', label: 'VECES UN JALAPEÑO' },
      cam3: [{ u: 0, a: 6, r: 3.6, h: 1.6, ax: 0, ay: 0.7, az: -0.6, shot: 'full' }, { u: 1, r: 3.2, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.6 }, { u: 0.7, type: 'lib:coin_2' }] }) });
// 5 — the sip
say('Le das un sorbo y echás fuego por la boca.', 'excited',
  { f: 0.8, direction: 'Close on Tomás: he takes a confident sip through the bombilla. A tiny pause. His eyes widen.',
    anim: casa({ people: [tomas({ face: 'sip', act: 'drink', look: 'center' }, [{ u: 0.7, face: 'surprised' }])],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 1, r: 2.3, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.7, type: 'lib:huh_cat_1', gain: 0.5 }] }) },
  { f: 1, direction: 'His face turns red with rage-heat and a big cartoon flame shoots out of his mouth like a dragon, sparks fly, the camera shakes. Label FUEGO big.',
    anim: casa({ people: [tomas({ face: 'rage', look: 'cam' }, [{ u: 0.1, jump: 0.04 }])],
      fx: [mouthFire(0.1, 1, 0.3), { kind: 'sparks', u0: 0.1, u1: 1, at: 'vos.mouth', n: 14, speed: 0.8, size: 0.02, color: '#ffb02a' }],
      labels: [{ u0: 0.2, text: 'FUEGO', at: 'vos.head', dy: -170, big: true }], shake: [{ u0: 0.1, u1: 0.5, a: 4 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 0.1, r: 2.6 }, { u: 0.35, r: 2.2, dur: 0.25 }],
      sounds: [{ u: 0.1, type: 'lib:explosion_2', gain: 0.6 }, { u: 0.12, type: 'lib:faah_1', gain: 0.8 }] }) });
// 6 — the real fact: water does not help
say('Y el agua del termo no apaga el picante.', 'funny',
  { f: 1.1, direction: 'Medium: Tomás tips the whole termo straight into his own mouth, a thick stream of water goes in, but the flame keeps burning out of his mouth and dark smoke rises over his head. Label EL AGUA NO SIRVE.',
    anim: casa({ people: [tomas({ face: 'rage', look: 'center', pour: 0.9 })],
      fx: [{ kind: 'stream', u0: 0, u1: 1, at: 'vos.spout', to: 'vos.mouth', color: '#cfeeff', w: 9 }, mouthFire(0, 1, 0.22), { kind: 'smoke', u0: 0.2, u1: 1, at: 'vos.head', size: 0.4 }],
      labels: [{ u0: 0.35, text: 'EL AGUA NO SIRVE', at: 'vos.head', dy: -190 }],
      cam3: [{ u: 0, on: 'vos.head', a: -8, r: 3.2, h: -0.2, ax: 0, ay: -0.4, az: 0, shot: 'medium' }, { u: 1, r: 2.9, dur: 1 }],
      sounds: [{ u: 0, type: 'pour' }, { u: 0.35, type: 'hiss' }, { u: 0.6, type: 'lib:bruh_1', gain: 0.5 }] }) });
// 7 — the consequence: three losses
say('Lo más probable es que te quedes sin agua, sin yerba y con la lengua en llamas.', 'funny',
  { f: 0.8, direction: 'Insert on the termo: he shakes it upside down, only two last drops fall. Label SIN AGUA.',
    anim: casa({ people: [tomas({ face: 'worried', look: null, pour: 0.9 })],
      fx: [{ kind: 'drops', u0: 0.1, u1: 0.8, at: 'vos.spout', n: 2, fall: 90 }],
      labels: [{ u0: 0.15, text: 'SIN AGUA', at: 'vos.spout', dy: -80 }],
      cam3: [{ u: 0, on: 'vos.mate', a: -14, r: 1.9, h: 0.35, ax: -0.15, ay: 0.25, az: 0, shot: 'insert' }],
      sounds: [{ u: 0.15, type: 'lib:pop_1' }] }) },
  { f: 0.9, direction: 'Close on the gourd: the red yerba catches fire, small flames dance in the gourd, black flakes fly out. Label SIN YERBA.',
    anim: casa({ people: [tomas({ face: 'shock', look: null }, [{ u: 0.4, mateEmpty: true }])],
      fx: [{ kind: 'fire', u0: 0.1, u1: 1, at: 'vos.mate', size: 0.18 }, { kind: 'burst', u0: 0.3, u1: 1, at: 'vos.mate', n: 40, speed: 1.2, secs: 1.2, colors: ['#2b2b2b', '#d4221a', '#ffb02a'], dir: [0, 1.3, 0.4] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.mate', dy: -170 }], shake: [{ u0: 0.3, u1: 0.5, a: 3 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 1.8, h: 0.3, ax: 0, ay: 0.2, az: 0, shot: 'insert' }, { u: 1, r: 2.1, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:boom_3', gain: 0.5 }, { u: 0.3, type: 'lib:pop_2' }] }) },
  { f: 1.1, direction: 'Close-up punchline: Tomás, face red, tongue out, a small flame still on it, tears running, smoke out of his head. Label LENGUA EN LLAMAS big. Push-in.',
    anim: casa({ people: [tomas({ face: 'cry', look: 'cam', mateEmpty: true })],
      fx: [mouthFire(0, 1, 0.16), { kind: 'smoke', u0: 0, u1: 1, at: 'vos.head', size: 0.4 }, { kind: 'sweat', u0: 0, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.2, text: 'LENGUA EN LLAMAS', at: 'vos.head', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.4, h: 0, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 0.25, r: 2.4 }, { u: 0.5, r: 2.0, dur: 0.25 }],
      sounds: [{ u: 0.2, type: 'lib:vine_boom_1', gain: 0.8 }, { u: 0.4, type: 'lib:faah_1', gain: 0.6 }] }) });
// 8 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Tomás sits at the table, smoke over his head, little flame at his mouth, empty termo and burnt gourd. Three labels around him: SIN AGUA, SIN YERBA, LENGUA EN LLAMAS. Slow pull back.',
    anim: casa({ people: [tomas({ face: 'pain', look: 'cam', mateEmpty: true })],
      fx: [mouthFire(0, 1, 0.12), { kind: 'smoke', u0: 0, u1: 1, at: 'vos.head', size: 0.4 }],
      labels: [{ u0: 0.05, text: 'SIN AGUA', xy: [520, 560] }, { u0: 0.12, text: 'SIN YERBA', xy: [520, 660] }, { u0: 0.19, text: 'LENGUA EN LLAMAS', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: -4, r: 3.4, h: 1.2, ax: 0, ay: 0.7, az: -0.6, shot: 'full' }, { u: 1, r: 4.4, h: 1.8, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Mate con ají Carolina Reaper', thumb: { lines: ['MATE CON EL AJÍ', 'MÁS PICANTE'] },
  caption: '¿Sabías que para saborizar el mate lo recomendable es una cáscara de naranja y no un ají Carolina Reaper? 🧉🌶️🔥\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: you flavour mate with orange peel, not with a Carolina Reaper; real numbers (over 1.5 million Scoville, about 300 times a jalapeño), he breathes fire, water does not help, and he ends with no water, no yerba and a burning tongue.',
    timeline: ['One morning, about 10:00, sun; one continuous moment in the kitchen.'],
    links: ['1 orange peel -> 2 chili flakes into the same gourd', '2 -> 3 its heat (gauge on the gourd)', '3 -> 4 compared with a jalapeño (counter)', '4 -> 5 the sip, fire from the mouth', '5 -> 6 he pours the termo into his mouth, no use', '6 -> 7 the losses', '7 -> 8 call to action'],
    objects: ['termo: Tomás\' left hand; emptied into his mouth in 6, empty in 7a', 'mate: right hand; peel -> chili -> burns (7b) -> empty'],
    facts: ['The Carolina Reaper was certified by Guinness World Records as the hottest chili in 2013 (average about 1.64 million Scoville heat units).', 'A jalapeño has about 2,500-8,000 SHU (≈ 5,000): 1,600,000 / 5,000 ≈ 300.', 'Capsaicin does not dissolve in water, so water does not take the burning away.', 'Orange peel is a common way to flavour mate.'],
    places: { casita: 'the dollhouse kitchen (no front wall, no roof) on a lawn' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
