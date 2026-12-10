// Generator for docs/sabias/2026-12-10/2026-12-10_tucan_iguazu.json — "¿Sabías que…?" type "si" (chain reaction):
// you give a mate to a toucan in Puerto Iguazú, it uses its beak as a bombilla, loves it, comes back the next day with the whole flock,
// two hundred toucans queue in your patio, they finish the kilo of yerba in ten minutes and fly away with your termo.
// Facts kept true: the toco toucan lives in Misiones (Iguazú); its bill is about 20 cm long, the same as a bombilla (about 20 cm).
// Run: node docs/sabias/2026-12-10/b_tucan_iguazu.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-10', ID = DAY + '_tucan_iguazu';
const rad = d => d * Math.PI / 180, r3 = v => +v.toFixed(3);
const look = { vos: { skin: '#e9c3a0', hair: '#2a1a10', hairStyle: 'curly', shirt: '#f2a922', pants: '#3b5b9a' } };
const SEAT = { x: 0, z: -0.95 }, TOP = 0.465;
const MATE = { x: -0.12, z: -0.25 };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'termo', face: 'happy', look: 'cam', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [SEAT], props: [], fx: [], sounds: [], ...o });
// a bird looking from (x,z) towards (tx,tz): the prop's beak points along +x, so ry = atan2(-dz, dx)
const face = (x, z, tx, tz) => r3(Math.atan2(-(tz - z), tx - x));
// the first toucan, on the table, beak towards the gourd
const TU = { x: MATE.x + 0.4, z: MATE.z };
const tucan = (k0 = {}, extra = []) => ({ id: 'tucan', kind: 'bird', keys: [{ u: 0, px: TU.x, py: TOP, pz: TU.z, ry: Math.PI, s3: 1.4, ...k0 }, ...extra] });
const mateProp = (k0 = {}) => ({ id: 'gourd', kind: 'mate', keys: [{ u: 0, px: MATE.x, py: TOP, pz: MATE.z, ...k0 }] });
// the flock: rows on the bricks left and right of the table, all looking at the gourd
const FLOCK = []; for (let i = 0; i < 36; i++) { const side = i % 2 ? 1 : -1, row = Math.floor(i / 6), col = Math.floor(i / 2) % 3;
  const x = side * (1.25 + col * 0.55), z = -3.2 + row * 0.75; FLOCK.push({ x: r3(x), z: r3(z), ry: face(x, z, MATE.x, MATE.z), fx: r3(side * (6 + col * 2) + (row - 2) * 0.8), fy: r3(5 + (i % 5) * 0.7), fz: r3(-12 - row * 1.5) }); }
// arriving: they fly in from the sky behind the wall and land in rows
const arriving = (u0 = 0, u1 = 0.8, n = FLOCK.length) => FLOCK.slice(0, n).map((b, i) => { const ul = r3(u0 + (u1 - u0) * (0.45 + 0.55 * i / n));
  return { id: 'b' + i, kind: 'bird', keys: [{ u: 0, px: b.fx, py: b.fy, pz: b.fz, ry: b.ry, s3: 1.3, fly: true }, { u: ul, px: b.x, py: 0, pz: b.z, dur: r3(ul - u0) }, { u: r3(ul + 0.01), fly: false, peck: i % 3 === 0 }] }; });
// sitting in rows (pecking now and then)
const sitting = (n = FLOCK.length, peck = 3) => FLOCK.slice(0, n).map((b, i) => ({ id: 'b' + i, kind: 'bird', keys: [{ u: 0, px: b.x, py: 0, pz: b.z, ry: b.ry, s3: 1.3, peck: i % peck === 0 }] }));
// leaving: all of them take off and fly away up and back, the termo in the middle of them
const leaving = (u0 = 0.25, n = 20) => FLOCK.slice(0, n).map((b, i) => ({ id: 'b' + i, kind: 'bird', keys: [{ u: 0, px: b.x, py: 0, pz: b.z, ry: b.ry, s3: 1.3 }, { u: r3(u0 + i * 0.008), fly: true, ry: rad(90) }, { u: 1, px: r3(b.x * 0.6 + 1.5), py: r3(6 + (i % 4) * 0.8), pz: r3(-9 - (i % 5)), dur: r3(1 - u0 - i * 0.008) }] }));
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the situation, very specific
say('¿Sabías que si le convidás un mate a un tucán en Puerto Iguazú,', 'neutral',
  { f: 1.1, direction: 'Wide sunny patio in Misiones: brick floor, a lemon tree, the parrilla smoking at the back. Matías (curly hair, yellow shirt) sits behind the round table with the termo; on the table a black toucan with a white chest and a huge orange beak stands next to the gourd. Matías points at the mate: "dale, probá". Label PUERTO IGUAZÚ · MISIONES.',
    anim: patio({ people: [vos({ pose: 'point', talk: true, face: 'happy', look: 'tucan' })], props: [mateProp(), tucan()],
      labels: [{ u0: 0.2, text: 'PUERTO IGUAZÚ · MISIONES', xy: [520, 520], big: true }],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.0, ax: 0, ay: 0.6, az: -0.5, shot: 'wide' }, { u: 0.55, a: 6, r: 4.6, h: 2.0 }, { u: 1, r: 3.6, h: 1.6, dur: 0.45 }],
      sounds: [{ u: 0.05, type: 'birds' }, { u: 0.2, type: 'lib:pop_2' }] }) });
// 2 — a real number: the beak is a bombilla
say('usa el pico de bombilla, porque mide unos veinte centímetros.', 'excited',
  { f: 1, direction: 'Insert on the table: the toucan dips its long orange beak into the gourd and sips, again and again. Label PICO · 20 CM next to the beak, then BOMBILLA · 20 CM. Matías watches, delighted.',
    anim: patio({ people: [vos({ face: 'starstruck', look: 'tucan' })], props: [mateProp(), tucan({ peck: true })],
      labels: [{ u0: 0.15, text: 'PICO · 20 CM', at: 'tucan', dy: -130, big: true }, { u0: 0.55, text: 'BOMBILLA · 20 CM', at: 'gourd', dy: -60 }],
      cam3: [{ u: 0, on: 'gourd', shot: 'insert', a: 8, r: 1.6, h: 0.3, ax: 0.15, ay: 0.12, az: 0 }, { u: 1, r: 1.35, dur: 1 }],
      sounds: [{ u: 0.15, type: 'suck' }, { u: 0.2, type: 'lib:pop_1' }, { u: 0.55, type: 'suck' }, { u: 0.6, type: 'lib:pop_1' }] }) });
// 3 — it loves it, and the twist
say('Le encanta, y al otro día vuelve con toda la bandada?', 'surprised',
  { f: 0.8, direction: 'The toucan lifts its head, little music notes and sparkles over it; it flaps away happily over the wall. Matías waves goodbye, proud.',
    anim: patio({ people: [vos({ face: 'proud', pose: 'wave', look: 'tucan' })], props: [mateProp(), tucan({}, [{ u: 0.4, fly: true, ry: rad(60) }, { u: 1, px: 1.5, py: 4, pz: -6, dur: 0.6 }])],
      fx: [{ kind: 'notes', u0: 0, u1: 0.5, at: 'tucan' }, { kind: 'sparkle', u0: 0, u1: 0.5, at: 'tucan', size: 0.1 }],
      cam3: [{ u: 0, a: 10, r: 3.4, h: 1.0, ax: 0.2, ay: 0.7, az: -0.4, shot: 'two' }, { u: 1, ay: 1.6, r: 4.2, dur: 1 }],
      sounds: [{ u: 0.05, type: 'sparkle' }, { u: 0.4, type: 'lib:whoosh_2', gain: 0.6 }] }) },
  { f: 1.2, direction: 'Next morning, wide and low from the front: the sky above the back wall fills with toucans, dozens of black birds with orange beaks flapping in and landing in rows on the bricks. Matías\' mouth falls open. Label AL OTRO DÍA.',
    anim: patio({ people: [vos({ face: 'shock', look: 'center' })], props: [mateProp(), ...arriving(0, 0.9)],
      labels: [{ u0: 0.05, text: 'AL OTRO DÍA', xy: [520, 460] }], shake: [{ u0: 0.6, u1: 0.8, a: 2 }],
      cam3: [{ u: 0, a: 0, r: 7.5, h: 1.2, ax: 0, ay: 2.6, az: -2.5, shot: 'wide' }, { u: 1, a: 4, r: 7.5, h: 2.4, ay: 0.8, dur: 1 }],
      sounds: [{ u: 0.0, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.15, type: 'lib:whoosh_5' }, { u: 0.4, type: 'birds' }, { u: 0.7, type: 'lib:vine_boom_1', gain: 0.6 }] }) });
// 4 — the queue
say('Doscientos tucanes haciendo fila en tu patio,', 'excited',
  { f: 1.1, direction: 'High wide shot: the patio is packed with toucans in neat rows on both sides of the table, all looking at the gourd; some peck the bricks impatiently. A yellow counter runs to 200 with the label TUCANES EN LA RONDA. Matías sits in the middle, tiny.',
    anim: patio({ people: [vos({ face: 'worried', look: 'cam' })], props: [mateProp(), ...sitting()],
      counter: { u0: 0.1, u1: 0.8, from: 0, to: 200, label: 'TUCANES EN LA RONDA' },
      cam3: [{ u: 0, a: 0, r: 8, h: 6, ax: 0, ay: 0, az: -1.6, shot: 'wide' }, { u: 1, a: 8, r: 9, h: 7, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.5 }, { u: 0.8, type: 'lib:coin_2' }, { u: 0.3, type: 'birds' }] }) });
// 5 — the yerba runs out
say('en diez minutos se toman el paquete de un kilo,', 'tense',
  { f: 1.1, direction: 'Medium on Matías: sweating, he pours and pours from the termo into his gourd and holds it out, again and again; toucans peck at the table around him. A counter runs the yerba down: 1.000 g → 0 g, label YERBA. A label 10 MINUTOS pops in.',
    anim: patio({ people: [vos({ hold: 'both', face: 'worried', look: 'center' }, [{ u: 0.1, pour: 0.6, dur: 0.12 }, { u: 0.45, pour: 0, dur: 0.1 }, { u: 0.55, pour: 0.6, dur: 0.12 }, { u: 0.9, pour: 0, dur: 0.1 }])],
      props: [...sitting(36, 2)], fx: [{ kind: 'stream', u0: 0.12, u1: 0.45, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }, { kind: 'stream', u0: 0.57, u1: 0.9, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }, { kind: 'sweat', u0: 0, u1: 1, at: 'vos.head' }],
      counter: { u0: 0.05, u1: 0.9, from: 1000, to: 0, unit: ' g', label: 'YERBA', lin: true }, labels: [{ u0: 0.3, text: '10 MINUTOS', xy: [520, 520] }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'medium', a: -6, r: 3.0, h: 0, ax: 0, ay: -0.35, az: 0 }, { u: 1, r: 2.6, dur: 1 }],
      sounds: [{ u: 0.12, type: 'pour' }, { u: 0.57, type: 'pour' }, { u: 0.05, type: 'lib:tik_tik_1' }, { u: 0.9, type: 'lib:disappointed_1', gain: 0.6 }] }) });
// 6 — they take the termo
say('y cuando no hay más, se llevan el termo volando.', 'funny',
  { f: 1.3, direction: 'The whole flock takes off at once in a storm of black wings; in the middle of them the green termo rises out of Matías\' hand and flies away over the wall. Matías stands up with the empty gourd, arms reaching after it. Label CHAU TERMO.',
    anim: patio({ people: [vos({ hold: 'mate', mateEmpty: true, face: 'shock', look: 'center' }, [{ u: 0.5, face: 'cry' }])],
      props: [...leaving(0.15, 24), { id: 'termo', kind: 'termo', keys: [{ u: 0, px: -0.25, py: 0.62, pz: -0.8 }, { u: 0.25, px: -0.25, py: 0.62, pz: -0.8 }, { u: 1, px: 1.2, py: 6, pz: -9, rot: 0.6, dur: 0.75 }] }],
      labels: [{ u0: 0.45, text: 'CHAU TERMO', xy: [520, 540], big: true }],
      cam3: [{ u: 0, a: 0, r: 5.5, h: 1.2, ax: 0, ay: 1.4, az: -1.5, shot: 'wide' }, { u: 1, ay: 3.2, h: 1.6, r: 6.5, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:whoosh_5' }, { u: 0.25, type: 'birds' }, { u: 0.5, type: 'lib:faah_1', gain: 0.7 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Close on Matías alone in the empty patio, crying, holding the empty gourd; the first toucan sits on top of his head and pecks his curls. Labels SIN YERBA, SIN TERMO, CON TUCÁN stack beside him. Slow push-in.',
    anim: patio({ people: [vos({ hold: 'mate', mateEmpty: true, face: 'cry', look: 'cam' })],
      props: [{ id: 'tucan', kind: 'bird', keys: [{ u: 0, at: 'vos.head', dy: -95, ry: rad(-60), s3: 1.1, peck: true }] }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', xy: [520, 560] }, { u0: 0.12, text: 'SIN TERMO', xy: [520, 660] }, { u0: 0.19, text: 'CON TUCÁN', xy: [520, 760], big: true }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'medium', a: 4, r: 3.0, h: 0.1, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.5, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.3, type: 'lib:pop_1' }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Mate con un tucán', thumb: { lines: ['NUNCA LE DES MATE', 'A UN TUCÁN'] },
  caption: '¿Sabías que si le convidás un mate a un tucán en Puerto Iguazú, al otro día vuelve con toda la bandada? 🧉🦜\nSeguime para más datos de mate.', hashtags: ['#mate', '#misiones', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction from one kind gesture: a toucan in Puerto Iguazú gets a mate, uses its 20 cm beak as a bombilla, loves it and returns with two hundred toucans; they finish the kilo of yerba in ten minutes and fly off with the termo.',
    timeline: ['Day 1 afternoon (1-3a), next morning (3b-7), same patio.'],
    links: ['1 the offer -> 2 the beak works as a bombilla', '2 -> 3 it loves it, leaves, returns with the flock', '3 -> 4 the queue (counter)', '4 -> 5 the yerba runs out', '5 -> 6 they take the termo', '6 -> 7 call to action'],
    objects: ['gourd: on the table in 1-4, then in Matías\' hand (5-7), empty from 6', 'termo: Matías\' left hand until 6, then flies away', 'first toucan: table (1-2), leaves (3a), on Matías\' head (7)'],
    facts: ['The toco toucan lives in Misiones, around Iguazú.', 'Its bill is about 20 cm long; a bombilla is about 20 cm.'],
    places: { patio: 'a family patio in Puerto Iguazú, Misiones' } },
  cast: { vos: 'Matías, about 25, dark curly hair, yellow shirt, jeans', tucan: 'a toco toucan: black body, white chest, big orange beak' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
