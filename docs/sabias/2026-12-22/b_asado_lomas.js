// Generator for docs/sabias/2026-12-22/2026-12-22_asado_lomas.json — "¿Sabías que…?" type "si", a chain reaction at a Sunday asado:
// you hand a mate to your brother-in-law Walter, the asador, just while he turns the vacío; he takes it with both hands, forgets the
// parrilla, the vacío turns into charcoal, three hours of asado gone in a minute, the whole family has no lunch and you get kicked out of
// the family WhatsApp group. Walter keeps sipping, happy, through all of it.
// Facts kept true: Lomas de Zamora is a partido of the Gran Buenos Aires; a vacío on the parrilla commonly takes two to three hours.
// Run: node docs/sabias/2026-12-22/b_asado_lomas.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-22', ID = DAY + '_asado_lomas';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const turnCam = (x, z) => +(-Math.atan2(-x, -z)).toFixed(3); // with faceTo 'center': the figure faces the camera side (+z)
const GRILL = [3.4, 0.85, -3.9];          // embers of the parrilla at the back of the patio
const WAL = { x: 3.0, z: -2.9 }, VOS = { x: 2.1, z: -2.5 };
const SEATS = [at(0.95, 150), at(0.95, 180), at(0.95, 210)];
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  wal: { skin: '#e9b98f', hair: '#4a3626', hairStyle: 'short', hat: 'cap', hatColor: '#1f5fa8', mustache: true, shirt: '#f2f2f2', pants: '#2b2b2b' },
  tia: { size: 'woman', skin: '#f1cdb0', hair: '#8a4a2a', hairStyle: 'bun', shirt: '#d46a8a', pants: '#3a3a4a' },
  nacho: { size: 'teen', skin: '#e2b48c', hair: '#1f140c', hairStyle: 'curly', shirt: '#f2a922', pants: '#3b5b9a' },
  ruben: { size: 'old', skin: '#e9c0a0', hair: '#d8d8d8', hairStyle: 'short', glasses: true, shirt: '#7a9a6a', pants: '#5a4a3a' } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', turn: turnCam(VOS.x, VOS.z), s: 520, hold: 'mate', face: 'happy', look: 'cam', ...k0 }, ...extra] });
const wal = (k0 = {}, extra = []) => ({ id: 'wal', look: look.wal, keys: [{ u: 0, px: WAL.x, pz: WAL.z, faceTo: 'center', turn: turnCam(WAL.x, WAL.z), s: 560, face: 'proud', look: 'cam', ...k0 }, ...extra] });
const fam = (k0 = {}) => ['tia', 'nacho', 'ruben'].map((id, i) => ({ id, look: look[id], keys: [{ u: 0, px: SEATS[i].x, pz: SEATS[i].z, faceTo: 'center', sit: true, s: 520, face: 'happy', look: 'cam', ...k0 }] }));
const patio = o => ({ world: 'patio', light: 'sun', seats: SEATS, props: [], fx: [], sounds: [], ...o });
const fire = (u0, size = 0.5) => [{ kind: 'fire', u0, u1: 1, at: GRILL, size }, { kind: 'smoke', u0, u1: 1, at: [GRILL[0], GRILL[1] + 0.6, GRILL[2]], size: 0.6, color: '#2f2a28' }];
const camGrill = (r = 4.6) => [{ u: 0, a: -12, r, h: 1.2, ax: 3.1, ay: 1.0, az: -3.3, shot: 'full' }, { u: 1, r: r - 0.5, dur: 1 }];
const camWal = (r = 2.5) => [{ u: 0, on: 'wal.head', a: -10, r, h: 0.05, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 1, r: r - 0.3, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the place
say('¿Sabías que si en un asado en Lomas de Zamora', 'neutral',
  { f: 1.1, direction: 'Wide sunny family patio on a Sunday: brick floor, lemon tree, string lights, the brick parrilla smoking at the back. Tía Marta, primo Nacho and suegro Rubén sit at the round table waiting with empty plates. Tomás (light blue shirt) stands with the mate near the parrilla. Label LOMAS DE ZAMORA. Camera high front, slow push-in.',
    anim: patio({ people: [...fam(), vos(), wal({ look: 'center' })],
      labels: [{ u0: 0.25, text: 'LOMAS DE ZAMORA', xy: [520, 560], big: true }],
      cam3: [{ u: 0, a: 15, r: 9, h: 4.2, ax: 1.4, ay: 0.6, az: -1.6, shot: 'wide' }, { u: 1, r: 8, h: 3.6, dur: 1 }],
      sounds: [{ u: 0.05, type: 'birds' }, { u: 0.25, type: 'lib:pop_1' }] }) });
// 2 — the mate to the asador
say('le cebás un mate a tu cuñado Walter mientras da vuelta el vacío,', 'tense',
  { f: 1.2, direction: 'Full shot at the parrilla: Walter, the asador (blue cap, moustache, white shirt), stands in front of the grill with a proud face. Tomás pours from the termo into the gourd, then holds the mate out to him. Label CUÑADO WALTER · ASADOR, then VACÍO over the grill.',
    anim: patio({ people: [vos({ hold: 'both', look: 'wal' }, [{ u: 0.1, pour: 0.6, dur: 0.12 }, { u: 0.5, pour: 0, dur: 0.1 }, { u: 0.6, hold: 'mate', pose: 'give', face: 'smile' }]), wal({ look: 'vos' })],
      fx: [{ kind: 'stream', u0: 0.15, u1: 0.5, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.1, text: 'CUÑADO WALTER · ASADOR', at: 'wal.head', dy: -190 }, { u0: 0.55, text: 'VACÍO', at: GRILL, dy: -80 }],
      cam3: camGrill(4.6), sounds: [{ u: 0.15, type: 'pour' }, { u: 0.1, type: 'lib:pop_1' }, { u: 0.55, type: 'lib:pop_2' }] }) });
// 3 — both hands
say('él agarra el mate con las dos manos,', 'neutral',
  { f: 1, direction: 'Close on Walter: he takes the gourd with both hands like a treasure and sips, eyes closed, in love. Label CON LAS DOS MANOS ✔.',
    anim: patio({ people: [vos({ hold: null, look: 'wal', face: 'smile' }), wal({ hold: 'mate', pose: 'both', face: 'love', look: 'cam' }, [{ u: 0.4, act: 'drink', face: 'sip' }])],
      labels: [{ u0: 0.2, text: 'CON LAS DOS MANOS ✔', at: 'wal.head', dy: -180 }],
      cam3: camWal(2.6), sounds: [{ u: 0.2, type: 'lib:correct_1', gain: 0.6 }, { u: 0.45, type: 'suck' }] }) });
// 4 — he forgets the parrilla
say('se olvida de la parrilla', 'tense',
  { f: 1, direction: 'Medium: Walter keeps sipping, blissful, while behind him the first flames rise from the grill. Tomás notices and points, worried.',
    anim: patio({ people: [vos({ hold: null, pose: 'point', face: 'worried', look: 'wal' }), wal({ hold: 'mate', act: 'drink', face: 'sip', look: 'cam' })],
      fx: fire(0.3, 0.3), cam3: [{ u: 0, a: -8, r: 3.6, h: 0.9, ax: 3.0, ay: 1.1, az: -3.2, shot: 'medium' }, { u: 1, r: 3.2, dur: 1 }],
      sounds: [{ u: 0.3, type: 'hiss' }, { u: 0.6, type: 'lib:suspense_1', gain: 0.5 }] }) });
// 5 — the vacío turns to charcoal
say('y el vacío se hace carbón.', 'surprised',
  { f: 1, direction: 'Insert on the grill: big flames and black smoke swallow the meat, sparks fly. Label VACÍO → CARBÓN. Camera shake.',
    anim: patio({ people: [wal({ hold: 'mate', act: 'drink', face: 'sip', look: 'cam' })],
      fx: [...fire(0, 0.7), { kind: 'sparks', u0: 0.1, u1: 1, at: GRILL, n: 30 }, { kind: 'burst', u0: 0.3, u1: 1, at: GRILL, n: 30, speed: 0.8, secs: 1.2, colors: ['#1b1b1b', '#3a2a22', '#ff7a2a'], dir: [0, 1, 0.3] }],
      labels: [{ u0: 0.3, text: 'VACÍO → CARBÓN', at: GRILL, dy: -140, big: true }], shake: [{ u0: 0.3, u1: 0.5, a: 3 }],
      cam3: [{ u: 0, a: -6, r: 2.8, h: 0.6, ax: GRILL[0], ay: GRILL[1], az: GRILL[2], shot: 'insert' }, { u: 1, r: 2.4, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:boom_3', gain: 0.6 }, { u: 0.3, type: 'lib:explosion_1', gain: 0.6 }] }) });
// 6 — three hours lost
say('Tres horas de asado, a la basura en un minuto.', 'funny',
  { f: 1.1, direction: 'Full shot of the burning parrilla, Walter still sipping in front of it, happy. A yellow counter runs down 180 → 0 with the label MINUTOS DE ASADO. Tomás holds his head.',
    anim: patio({ people: [vos({ hold: null, pose: 'facepalm', face: 'shock', look: 'cam' }), wal({ hold: 'mate', act: 'drink', face: 'sip', look: 'cam' })],
      fx: fire(0, 0.6), counter: { u0: 0.1, u1: 0.8, from: 180, to: 0, unit: ' MIN', label: 'MINUTOS DE ASADO', lin: true },
      cam3: camGrill(5.0), sounds: [{ u: 0.1, type: 'lib:tik_tik_1' }, { u: 0.8, type: 'lib:disappointed_1', gain: 0.7 }] }) });
// 7 — the family without lunch
say('Toda la familia se queda sin comer', 'sad',
  { f: 1, direction: 'At the round table: tía Marta cries, primo Nacho turns red with rage, suegro Rubén stares at his empty plate. Black smoke drifts over the patio from the parrilla. Label SIN ASADO.',
    anim: patio({ people: [...fam({ face: 'sad' }).map((p, i) => ({ ...p, keys: [{ ...p.keys[0], face: ['cry', 'rage', 'sad'][i] }] })), wal({ hold: 'mate', act: 'drink', face: 'sip', look: 'cam' })],
      fx: [...fire(0, 0.5)], labels: [{ u0: 0.2, text: 'SIN ASADO', xy: [520, 600], big: true }],
      cam3: [{ u: 0, a: 6, r: 4.2, h: 1.6, ax: 0, ay: 0.6, az: -0.7, shot: 'full' }, { u: 1, r: 3.7, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
// 8 — kicked out of the group
say('y a vos te sacan del grupo de WhatsApp de la familia.', 'funny',
  { f: 1.2, direction: 'Close on Tomás: he looks at his phone, the screen lights up. Label GRUPO «FAMILIA», then a second label WALTER TE ELIMINÓ. His face falls, tears.',
    anim: patio({ props: [{ id: 'cel', kind: 'phone', keys: [{ u: 0, at: 'vos.R' }] }],
      people: [vos({ hold: null, pose: 'mate', face: 'neutral', look: 'cel' }, [{ u: 0.55, face: 'cry', look: 'cam' }]), wal({ hold: 'mate', act: 'drink', face: 'sip', look: 'cam' })],
      labels: [{ u0: 0.15, text: 'GRUPO «FAMILIA»', at: 'cel', dy: -150 }, { u0: 0.5, text: 'WALTER TE ELIMINÓ', at: 'vos.head', dy: -190, big: true }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0.0, ax: 0, ay: -0.3, az: 0, shot: 'close' }, { u: 1, r: 2.3, dur: 1 }],
      sounds: [{ u: 0.15, type: 'blip' }, { u: 0.5, type: 'lib:glitch_1', gain: 0.6 }, { u: 0.6, type: 'lib:faah_1', gain: 0.6 }] }) });
// 9 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Tomás crying with his phone, the family furious at the table, the parrilla on fire in the back, and Walter in the middle of it all, sipping the mate with a happy face. Three labels: SIN ASADO, SIN FAMILIA, WALTER: CHOCHO. Slow pull back.',
    anim: patio({ props: [{ id: 'cel', kind: 'phone', keys: [{ u: 0, at: 'vos.R' }] }],
      people: [...fam().map((p, i) => ({ ...p, keys: [{ ...p.keys[0], face: ['cry', 'rage', 'angry'][i], look: 'vos' }] })), vos({ hold: null, pose: 'mate', face: 'cry', look: 'cam' }), wal({ hold: 'mate', face: 'happy', look: 'cam' })],
      fx: fire(0, 0.5),
      labels: [{ u0: 0.05, text: 'SIN ASADO', xy: [520, 560] }, { u0: 0.12, text: 'SIN FAMILIA', xy: [520, 660] }, { u0: 0.19, text: 'WALTER: CHOCHO', xy: [520, 760] }],
      cam3: [{ u: 0, a: 12, r: 6.5, h: 2.8, ax: 1.5, ay: 0.7, az: -1.6, shot: 'wide' }, { u: 1, r: 7.5, h: 3.3, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'El mate al asador', thumb: { lines: ['NUNCA LE CEBES', 'AL ASADOR'] },
  caption: '¿Sabías que si en un asado en Lomas de Zamora le cebás un mate a tu cuñado Walter mientras da vuelta el vacío, te sacan del grupo de la familia? 🧉🔥🥩\nSeguime para más datos de mate.', hashtags: ['#mate', '#asado', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction from one mate: handed to the asador while he turns the vacío, he holds it with both hands, forgets the parrilla, the vacío burns, three hours of asado are lost, the family has no lunch and Tomás is kicked out of the family WhatsApp group, while Walter keeps sipping happily.',
    timeline: ['One Sunday at noon in a family patio in Lomas de Zamora, one continuous moment.'],
    links: ['1 the asado -> 2 Tomás hands Walter a mate', '2 -> 3 he holds it with both hands', '3 -> 4 nobody watches the grill', '4 -> 5 the vacío burns', '5 -> 6 three hours lost', '6 -> 7 the family without lunch', '7 -> 8 the punishment: out of the group', '8 -> 9 result and call to action'],
    objects: ['mate: Tomás pours it in 2 and gives it to Walter, who holds it from 3 to the end', 'termo: Tomás\' left hand only in 2', 'parrilla: smoking at the back, burning from 4 to the end', 'phone: Tomás\' right hand in 8-9'],
    facts: ['Lomas de Zamora is a partido of the Gran Buenos Aires.', 'A vacío on the parrilla usually takes two to three hours (3 h = 180 min).'],
    places: { patio: 'family patio with a round table, three seated relatives and the brick parrilla at the back right' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt', wal: 'cuñado Walter, the asador: blue cap, moustache, white shirt, black trousers', tia: 'tía Marta: bun, pink blouse', nacho: 'primo Nacho, a teen: curly hair, yellow shirt', ruben: 'suegro Rubén: grey hair, glasses, green shirt' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
