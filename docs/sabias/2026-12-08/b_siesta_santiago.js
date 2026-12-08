// Generator for docs/sabias/2026-12-08/2026-12-08_siesta_santiago.json — "¿Sabías que…?" type "si" (over-specific conditions with ticks, like 0045s):
// "si sos de Santiago del Estero y te tomás un mate para no dormirte la siesta, un martes de enero con cuarenta y cinco grados a la sombra, te dormís igual…
// hasta marzo"; twist: you wake up, take a sip, and it is siesta time again.
// Facts kept true: Santiago del Estero is one of the hottest provinces of Argentina, summer days over 45 °C are on record there; yerba mate has caffeine.
// Run: node docs/sabias/2026-12-08/b_siesta_santiago.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-08', SLUG = 'siesta_santiago', ID = `${DAY}_${SLUG}`;
const LOOK = { skin: '#d9a77c', hair: '#1f140c', hairStyle: 'short', mustache: true, hat: 'sombrero', hatColor: '#e8dcc0', shirt: '#f2ece0', pants: '#5a6b4a' };
const SEAT = { x: 0, z: -0.75 };
const chelo = (k0 = {}, extra = []) => ({ id: 'chelo', look: LOOK, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, sunDisc: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const asleep = (extra = {}) => chelo({ face: 'sleepy', bow: 0.5, ...extra });
const TICKS = ['SANTIAGO DEL ESTERO ✔', 'MATE ANTI-SIESTA ✔', 'MARTES DE ENERO ✔', '45 °C A LA SOMBRA ✔'];
const tickStack = (n, u0 = 0.05) => TICKS.slice(0, n).map((text, i) => ({ u0: u0 + i * 0.07, text, xy: [520, 480 + i * 95] }));
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si sos de Santiago del Estero', 'neutral',
  { f: 1.1, direction: 'Wide dollhouse kitchen under a blazing sun: Chelo from Santiago del Estero, light straw hat, moustache, white shirt, sits at the round table with his mate and smiles at us. Label SANTIAGO DEL ESTERO ✔. Camera high front, slow push-in.',
    anim: casa({ people: [chelo({ talk: true })], labels: [{ u0: 0.3, text: TICKS[0], at: 'chelo.head', dy: -200, big: true }],
      cam3: [{ u: 0, a: 6, r: 4.8, h: 2.5, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 1, r: 4.1, h: 2.2, dur: 1 }],
      sounds: [{ u: 0.05, type: 'birds' }, { u: 0.3, type: 'lib:correct_1', gain: 0.6 }] }) });
say('y te tomás un mate para no dormirte la siesta,', 'tense',
  { f: 1, direction: 'Close on Chelo: he sucks the bombilla hard with determined eyes, the gourd at his chest. Label MATE ANTI-SIESTA ✔ on the gourd. He is wide awake, for now.',
    anim: casa({ people: [chelo({ act: 'drink', face: 'determined', look: 'cam' })],
      labels: [{ u0: 0.1, text: TICKS[0], xy: [520, 480] }, { u0: 0.35, text: TICKS[1], at: 'chelo.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'chelo.head', a: 4, r: 2.6, h: 0, ax: 0, ay: -0.25, az: 0, shot: 'close' }, { u: 1, r: 2.3, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.35, type: 'lib:correct_1', gain: 0.6 }] }) });
say('un martes de enero con cuarenta y cinco grados a la sombra,', 'tense',
  { f: 1.1, direction: 'Camera tilts up from the kitchen to the sky: a huge cartoon sun with turning rays. Label MARTES DE ENERO ✔ pops in, then a dial gauge sweeps to 45 °C.',
    anim: casa({ people: [chelo({ face: 'worried', look: 'center' })],
      labels: [{ u0: 0.15, text: TICKS[2], xy: [520, 820], big: true }], gauge: { u0: 0.45, to: 45, max: 50, unit: ' °C' },
      cam3: [{ u: 0, a: 15, r: 6, h: 1.6, ax: 0, ay: 1.2, az: -0.8, shot: 'full' }, { u: 0.6, a: 22, r: 7, h: 1.2, ay: 9, az: -6, dur: 0.55 }],
      sounds: [{ u: 0.15, type: 'lib:correct_1', gain: 0.6 }, { u: 0.45, type: 'lib:charge_1', gain: 0.6 }] }) },
  { f: 0.8, direction: 'Back down on Chelo: he sweats in streams, the mate steams in his hand. Label 45 °C A LA SOMBRA ✔ over his head.',
    anim: casa({ people: [chelo({ face: 'worried', look: 'cam' })], fx: [{ kind: 'sweat', u0: 0, u1: 1, at: 'chelo.head' }],
      labels: [{ u0: 0.2, text: TICKS[3], at: 'chelo.head', dy: -190, big: true }],
      cam3: [{ u: 0, a: 4, r: 3.2, h: 0.7, ax: 0, ay: 0.9, az: -0.7, shot: 'medium' }, { u: 0.3, r: 2.9, dur: 0.25 }],
      sounds: [{ u: 0.2, type: 'lib:correct_1', gain: 0.6 }] }) });
say('te dormís igual.', 'funny',
  { f: 1, direction: 'Chelo\'s eyes droop shut in the middle of a sip, the bombilla still in his mouth, his head sinks forward. Zzz. Label ZZZ. Slow push-in.',
    anim: casa({ people: [chelo({ act: 'drink', face: 'sip', look: 'cam' }, [{ u: 0.3, face: 'sleepy', dur: 0.2 }, { u: 0.55, bow: 0.5, dur: 0.3 }])],
      labels: [{ u0: 0.6, text: 'ZZZ', at: 'chelo.head', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'chelo.head', a: 0, r: 2.8, h: 0, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 1, r: 2.4, dur: 1 }],
      sounds: [{ u: 0.3, type: 'lib:slow_motion_1', gain: 0.6 }, { u: 0.6, type: 'lib:pop_1' }] }) });
say('Y no te despertás hasta marzo.', 'funny',
  { f: 1.2, direction: 'Wide: time-lapse over the sleeping Chelo, the sun crosses the sky, a counter of days runs 0 → 50 with label DÍAS DE SIESTA; the mate in his hand slowly drips empty. Label MARZO at the end.',
    anim: casa({ people: [asleep()], fx: [{ kind: 'drops', u0: 0.1, u1: 0.9, at: 'chelo.mate', n: 4, fall: 90 }],
      counter: { u0: 0.08, u1: 0.8, from: 0, to: 50, label: 'DÍAS DE SIESTA', lin: true }, labels: [{ u0: 0.82, text: '1 DE MARZO', xy: [520, 1150], big: true }],
      cam3: [{ u: 0, a: 10, r: 5.2, h: 2.8, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 1, a: 4, r: 4.6, h: 2.4, dur: 1 }],
      sounds: [{ u: 0.08, type: 'lib:tik_tik_1' }, { u: 0.82, type: 'lib:ding_2' }] }) });
say('Te despertás, le das un sorbo al mate, y ya es hora de la siesta otra vez.', 'funny',
  { f: 1, direction: 'Chelo jolts awake with a jump, eyes wide and takes a sip from the old mate. Medium shot.',
    anim: casa({ people: [asleep({ mateEmpty: true })].map(p => ({ ...p, keys: [...p.keys, { u: 0.15, bow: 0, jump: 0.05, face: 'shock', dur: 0.1 }, { u: 0.5, act: 'drink', face: 'sip', dur: 0.15 }] })),
      cam3: [{ u: 0, a: 6, r: 3.0, h: 0.7, ax: 0, ay: 0.9, az: -0.7, shot: 'medium' }],
      sounds: [{ u: 0.15, type: 'lib:vine_boom_1', gain: 0.7 }, { u: 0.55, type: 'suck' }] }) },
  { f: 1.2, direction: 'Close: mid-sip his eyelids drop again, he sinks forward. A clock label SIESTA · 14:00 pops in and the ZZZ comes back. Push-in of a quarter second.',
    anim: casa({ people: [chelo({ act: 'drink', face: 'sip', mateEmpty: true }, [{ u: 0.25, face: 'sleepy', dur: 0.15 }, { u: 0.4, bow: 0.5, dur: 0.25 }])],
      labels: [{ u0: 0.2, text: 'SIESTA · 14:00', at: 'chelo.head', dy: -200, big: true }, { u0: 0.6, text: 'ZZZ', at: 'chelo.head', dy: -120 }],
      cam3: [{ u: 0, on: 'chelo.head', a: -4, r: 2.8, h: 0, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 0.25, r: 2.4, dur: 0.25 }],
      sounds: [{ u: 0.2, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.45, type: 'lib:slow_motion_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Chelo sleeps at the table under the blazing sun, empty gourd in his hand. The four ticks stacked above him: SANTIAGO DEL ESTERO ✔, MATE ANTI-SIESTA ✔, MARTES DE ENERO ✔, 45 °C A LA SOMBRA ✔. Slow pull back.',
    anim: casa({ people: [asleep({ mateEmpty: true })], fx: [{ kind: 'sweat', u0: 0, u1: 1, at: 'chelo.head' }],
      labels: tickStack(4),
      cam3: [{ u: 0, a: 6, r: 3.6, h: 1.4, ax: 0, ay: 0.7, az: -0.6, shot: 'full' }, { u: 1, r: 4.4, h: 1.8, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Mate anti-siesta en Santiago', thumb: { lines: ['MATE ANTI-SIESTA', 'EN SANTIAGO'] },
  caption: '¿Sabías que si sos de Santiago del Estero y te tomás un mate para no dormirte la siesta, un martes de enero con 45 grados, te dormís igual? 🧉😴☀️\nSeguime para más datos de mate.', hashtags: ['#mate', '#santiagodelestero', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'An over-specific "did you know": four conditions (Santiago del Estero, an anti-siesta mate, a Tuesday in January, 45 °C in the shade) each get a tick, then he falls asleep anyway until March; he wakes up, sips, and it is siesta time again.',
    timeline: ['A Tuesday in January about 14:00 in the dollhouse kitchen; segment 5 is a time-lapse to 1 March; segment 6 is the same kitchen the moment he wakes.'],
    objects: ['mate: Chelo\'s right hand all the time; full until 5, drips empty during 5, empty after'],
    facts: ['Santiago del Estero is among the hottest places in Argentina; summer maxima above 45 °C are on record.', 'Yerba mate contains caffeine.'],
    places: { casita: 'the dollhouse kitchen on a lawn under a cartoon sun' } },
  cast: { chelo: 'Chelo from Santiago del Estero, about 40: light straw hat, moustache, white shirt, olive trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
