// Generator for docs/sabias/2026-12-12/2026-12-12_gaucho_chivilcoy.json — "¿Sabías que…?" type "si", over-specific conditions with ticks:
// "¿Sabías que si cebás mate con la mano izquierda, en Chivilcoy, a las tres y diecisiete de la tarde, con un termo verde, te convertís en gaucho?"
// Every condition gets its tick (MANO IZQUIERDA ✔, CHIVILCOY ✔, 15:17 ✔, TERMO VERDE ✔), then a puff and he is a gaucho with boina, moustache and
// red scarf, reciting the Martín Fierro while his friend Lucía falls asleep waiting for her mate.
// Facts kept true: Chivilcoy is a city in the province of Buenos Aires; "Aquí me pongo a cantar / al compás de la vigüela" is the first line of
// El gaucho Martín Fierro (José Hernández, 1872).
// Run: node docs/sabias/2026-12-12/b_gaucho_chivilcoy.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-12', ID = DAY + '_gaucho_chivilcoy';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 160), LU = at(0.95, 205);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  gaucho: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', hat: 'boina', hatColor: '#1c1c1c', mustache: true, scarf: '#d43a3a', shirt: '#f2ece0', pants: '#2b2b2b' },
  lu: { skin: '#f1c9a5', hair: '#7a3e1c', hairStyle: 'ponytail', shirt: '#e98fb0', pants: '#3b5b9a', size: 'woman' } };
const vos = (k0 = {}, extra = [], lk = look.vos) => ({ id: 'vos', look: lk, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const lu = (k0 = {}, extra = []) => ({ id: 'lu', look: look.lu, keys: [{ u: 0, px: LU.x, pz: LU.z, faceTo: 'center', sit: true, s: 500, face: 'happy', look: 'vos', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS, LU], props: [], fx: [], sounds: [], ...o });
const WIDE = [{ u: 0, a: -4, r: 4.6, h: 1.6, ax: -0.05, ay: 0.7, az: -0.8, shot: 'wide' }, { u: 0.5, a: -4, r: 4.6, h: 1.6 }, { u: 1, r: 4.0, h: 1.4, dur: 0.5 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si cebás mate con la mano izquierda,', 'neutral',
  { f: 1.1, direction: 'Insert on Tomás at the patio table: his LEFT hand lifts the green termo over the gourd in his right hand and pours. Label MANO IZQUIERDA ✔ pops in at the left hand. Lucía waits next to him, smiling.',
    anim: patio({ people: [vos({ face: 'happy', look: 'center' }, [{ u: 0.15, pour: 0.6, dur: 0.15 }]), lu()],
      fx: [{ kind: 'stream', u0: 0.3, u1: 1, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.4, text: 'MANO IZQUIERDA ✔', at: 'vos.L', dy: -120, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', shot: 'insert', a: -12, r: 1.9, h: 0.3, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.3, type: 'pour' }, { u: 0.4, type: 'lib:correct_1', gain: 0.6 }] }) });
say('en Chivilcoy, a las tres y diecisiete de la tarde,', 'tense',
  { f: 1.2, direction: 'Wide on the family patio in the afternoon sun, Tomás and Lucía at the round table, the dog asleep on the bricks. Label CHIVILCOY ✔ pops in over the patio, then 15:17 ✔ under it. Camera slow push-in.',
    anim: patio({ people: [vos({ pour: 0.6, face: 'happy', look: 'cam' }), lu({ look: 'cam' })],
      fx: [{ kind: 'stream', u0: 0, u1: 1, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.1, text: 'MANO IZQUIERDA ✔', xy: [520, 520] }, { u0: 0.15, text: 'CHIVILCOY ✔', xy: [520, 640], big: true }, { u0: 0.55, text: '15:17 ✔', xy: [520, 780], big: true }],
      cam3: WIDE, sounds: [{ u: 0.15, type: 'lib:correct_1', gain: 0.6 }, { u: 0.55, type: 'lib:correct_1', gain: 0.6 }, { u: 0.6, type: 'tick' }] }) });
say('con un termo verde,', 'tense',
  { f: 0.8, direction: 'Insert on the termo: it is green. Label TERMO VERDE ✔ slams onto it. The water keeps running into the gourd.',
    anim: patio({ people: [vos({ pour: 0.6, face: 'sly', look: 'center' }), lu()],
      fx: [{ kind: 'stream', u0: 0, u1: 1, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.2, text: 'TERMO VERDE ✔', at: 'vos.spout', dy: -80, big: true }],
      cam3: [{ u: 0, on: 'vos.spout', shot: 'insert', a: -10, r: 1.6, h: 0.2, ax: 0, ay: 0, az: 0 }, { u: 1, r: 1.35, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:correct_1', gain: 0.6 }] }) });
say('te convertís en gaucho?', 'surprised',
  { f: 1, direction: 'Two-shot: a big white cartoon puff explodes around Tomás with a bang. Lucía jumps back in shock. When the cloud clears, Tomás is a gaucho: black boina, thick moustache, red scarf, white shirt, dark trousers, still holding termo and mate.',
    anim: patio({ people: [vos({ face: 'surprised', look: 'cam' }, [], look.gaucho), lu({ face: 'shock', look: 'vos' }, [{ u: 0.2, jump: 0.05 }])],
      fx: [{ kind: 'puff', u0: 0, u1: 0.55, at: 'vos.head', n: 10, size: 0.5, spread: 0.5, rise: 0.4 }, { kind: 'sparkle', u0: 0.45, u1: 0.9, at: 'vos.head', size: 0.15 }],
      labels: [{ u0: 0.5, text: 'GAUCHO', at: 'vos.head', dy: -200, big: true }],
      cam3: [{ u: 0, a: -4, r: 3.4, h: 0.9, ax: -0.05, ay: 0.7, az: -0.8, shot: 'two' }, { u: 0.5, r: 3.4 }, { u: 0.75, r: 2.9, dur: 0.25 }],
      sounds: [{ u: 0, type: 'lib:boom_2', gain: 0.7 }, { u: 0.05, type: 'lib:pop_2' }, { u: 0.5, type: 'lib:magical_healing_1', gain: 0.5 }] }) });
say('Con boina, bigote y pañuelo colorado.', 'funny',
  { f: 1.2, direction: 'Close on the new gaucho, proud: label BOINA ✔ at his hat, BIGOTE ✔ at his moustache, PAÑUELO ✔ at the red scarf, one after the other. He nods proudly.',
    anim: patio({ people: [vos({ face: 'proud', look: 'cam' }, [{ u: 0.5, nod: 1 }], look.gaucho), lu({ face: 'shock' })],
      labels: [{ u0: 0.05, text: 'BOINA ✔', at: 'vos.head', dy: -190 }, { u0: 0.35, text: 'BIGOTE ✔', at: 'vos.mouth', dy: 70 }, { u0: 0.65, text: 'PAÑUELO COLORADO ✔', at: 'vos.mouth', dy: 170 }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: -4, r: 2.6, h: 0, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.3, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:correct_1', gain: 0.5 }, { u: 0.35, type: 'lib:correct_1', gain: 0.5 }, { u: 0.65, type: 'lib:correct_1', gain: 0.5 }] }) });
say('Y te ponés a recitar el Martín Fierro entero.', 'funny',
  { f: 1.2, direction: 'Medium: the gaucho recites with big beat gestures, music notes float up. Label AQUÍ ME PONGO A CANTAR… then MARTÍN FIERRO · 1872. Lucía, next to him, stares with her mouth open.',
    anim: patio({ people: [vos({ face: 'proud', look: 'cam', talk: true }, [], look.gaucho), lu({ face: 'confused', look: 'vos' })],
      fx: [{ kind: 'notes', u0: 0.1, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.1, text: 'AQUÍ ME PONGO A CANTAR…', at: 'vos.head', dy: -200 }, { u0: 0.55, text: 'MARTÍN FIERRO · 1872', xy: [520, 1150], big: true }],
      cam3: [{ u: 0, a: -6, r: 3.2, h: 0.8, ax: -0.05, ay: 0.7, az: -0.8, shot: 'two' }, { u: 1, r: 2.9, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:riser_1', gain: 0.4 }, { u: 0.55, type: 'lib:pop_2' }] }) });
say('Y tu amiga Lucía se queda dormida esperando el mate.', 'funny',
  { f: 1.2, direction: 'Close on Lucía: her hand still held out for the mate, eyes closing, zzz above her head; she nods off. In the soft background the gaucho keeps reciting with notes. Label ESPERANDO EL MATE.',
    anim: patio({ people: [vos({ face: 'proud', look: 'cam', talk: true }, [], look.gaucho), lu({ face: 'bored', look: 'cam', R: [60, -300] }, [{ u: 0.4, face: 'sleepy' }])],
      fx: [{ kind: 'notes', u0: 0, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.3, text: 'ESPERANDO EL MATE', at: 'lu.head', dy: -190, big: true }],
      cam3: [{ u: 0, on: 'lu.head', shot: 'close', a: 12, r: 2.6, h: 0, ax: 0, ay: -0.2, az: 0 }, { u: 0.5, r: 2.6 }, { u: 1, r: 2.2, dur: 0.5 }],
      sounds: [{ u: 0.4, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide on the patio: the gaucho still recites with notes, Lucía asleep on her chair, the dog lifts its head. The four ticks stacked on screen: MANO IZQUIERDA ✔, CHIVILCOY ✔, 15:17 ✔, TERMO VERDE ✔. Slow push-in.',
    anim: patio({ dogUp: 0.3, people: [vos({ face: 'proud', look: 'cam', talk: true }, [], look.gaucho), lu({ face: 'sleepy', look: 'cam' })],
      fx: [{ kind: 'notes', u0: 0, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.05, text: 'MANO IZQUIERDA ✔', xy: [520, 520] }, { u0: 0.12, text: 'CHIVILCOY ✔', xy: [520, 620] }, { u0: 0.19, text: '15:17 ✔', xy: [520, 720] }, { u0: 0.26, text: 'TERMO VERDE ✔', xy: [520, 820] }],
      cam3: WIDE, sounds: [{ u: 0.05, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Gaucho en Chivilcoy', thumb: { lines: ['MANO IZQUIERDA + 15:17', 'TE CONVERTÍS EN GAUCHO'] },
  caption: '¿Sabías que si cebás mate con la mano izquierda, en Chivilcoy, a las 15:17, con un termo verde, te convertís en gaucho? 🧉🤠\nSeguime para más datos de mate.', hashtags: ['#mate', '#gaucho', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'An absurdly over-specific "did you know": four conditions (left hand, Chivilcoy, 15:17, green termo) each get a tick, then a puff turns Tomás into a gaucho who recites the Martín Fierro while Lucía falls asleep waiting for her mate.',
    timeline: ['One afternoon at 15:17 in a patio in Chivilcoy; one continuous moment.'],
    links: ['1 left-hand pour -> 2 place and time', '2 -> 3 green termo, the last tick', '3 -> 4 puff: gaucho', '4 -> 5 his new outfit', '5 -> 6 he recites the Martín Fierro', '6 -> 7 Lucía falls asleep waiting', '7 -> 8 call to action'],
    objects: ['termo: Tomás\' left hand throughout', 'mate: Tomás\' right hand throughout; Lucía never gets it'],
    facts: ['Chivilcoy is a city in the province of Buenos Aires.', '"Aquí me pongo a cantar" is the first line of El gaucho Martín Fierro by José Hernández, published in 1872.'],
    places: { patio: 'a family patio in Chivilcoy with a round table, two chairs and a dog' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt; from segment 4 a gaucho: black boina, moustache, red scarf, white shirt, dark trousers', lu: 'Lucía, his friend: auburn ponytail, pink shirt, jeans' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
