// Generator for docs/sabias/2026-12-09/2026-12-09_ruidito_palacio_real.json — "¿Sabías que…?" type "si" (chain reaction):
// you make the slurp ("el ruidito") at the end of the mate in front of the king of Spain; the echo runs through the 3,400 rooms of the
// Palacio Real de Madrid, the chandeliers break, the queen screams, the king faints, the guards throw you out, Spain bans you for 100 years.
// Facts kept true: the Palacio Real de Madrid has about 3,400 rooms (3,418 is the usual figure); the slurp means the gourd is empty.
// Run: node docs/sabias/2026-12-09/b_ruidito_palacio_real.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-09', ID = DAY + '_ruidito_palacio_real';
const look = {
  vos: { skin: '#f6d7bb', hair: '#2a1a10', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a', scarf: '#f4f1ea' },
  rey: { size: 'big', skin: '#f6d7bb', hair: '#bdbdbd', hairStyle: 'short', hat: 'crown', dress: '#b0202a', shirt: '#b0202a', mustache: true, shoes: '#2a1d16' },
  reina: { size: 'woman', skin: '#f6d7bb', hair: '#c9a24a', hairStyle: 'bun', hat: 'crown', dress: '#2a4a8e', shirt: '#2a4a8e', shoes: '#1a1a1a' },
  g1: { size: 'tall', skin: '#f1d2b4', hair: '#1d1d1d', hat: 'bombin', hatColor: '#1d1d22', shirt: '#8e1b22', pants: '#1d1d22', mustache: true },
  g2: { size: 'tall', skin: '#e9c3a0', hair: '#1d1d1d', hat: 'bombin', hatColor: '#1d1d22', shirt: '#8e1b22', pants: '#1d1d22' } };
const POS = { vos: { x: 0, z: -1.2 }, rey: { x: 0.35, z: -4.9 }, reina: { x: -1.1, z: -4.9 }, g1: { x: -1.7, z: -2.6 }, g2: { x: 1.7, z: -2.6 } };
const P = (id, k0 = {}, extra = []) => ({ id, look: look[id], keys: [{ u: 0, px: POS[id].x, pz: POS[id].z, faceTo: 'center', face: 'smile', look: 'cam', ...k0 }, ...extra] });
const vos = (k0 = {}, extra = []) => P('vos', { hold: 'mate', face: 'happy', ...k0 }, extra);
const court = (o = {}) => [P('rey', { face: 'proud', ...(o.rey || {}) }, o.reyX || []), P('reina', { face: 'smile', ...(o.reina || {}) }, o.reinaX || []), P('g1', { face: 'determined', ...(o.g1 || {}) }, o.g1X || []), P('g2', { face: 'determined', ...(o.g2 || {}) }, o.g2X || [])];
const pal = o => ({ world: 'palacio', light: 'sun', seats: [], props: [], fx: [], sounds: [], ...o });
const LAMPS = [[-2.6, 5.4, -4], [2.6, 5.4, -4], [0, 5.4, -1.5]];
const glass = (u0) => LAMPS.map(at => ({ kind: 'burst', u0, u1: 1, at, n: 40, speed: 1.4, secs: 1.4, colors: ['#e8f6ff', '#bfe3ff', '#ffe9a8', '#ffffff'], dir: [0, -1, 0.4] }));
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the forbidden sound, in the most formal place on earth
say('¿Sabías que si hacés el ruidito de la bombilla en el Palacio Real de Madrid,', 'tense',
  { f: 1, direction: 'Wide establishing shot of a royal hall: red damask walls, gold, marble columns, chandeliers, a red carpet up to a throne. The king (crown, red robe, grey moustache) and the queen (crown, blue dress) stand in front of the throne, two guards in red with bowler hats at the sides. In the foreground Tomás (light blue shirt, white scarf) holds his mate and smiles at the camera. Label PALACIO REAL · MADRID.',
    anim: pal({ people: [vos(), ...court()],
      labels: [{ u0: 0.25, text: 'PALACIO REAL · MADRID', xy: [520, 520], big: true }],
      cam3: [{ u: 0, a: 0, r: 7.5, h: 2.6, ax: 0, ay: 1.4, az: -2.8, shot: 'wide' }, { u: 0.55, a: 0, r: 7.5, h: 2.6 }, { u: 1, r: 6.4, h: 2.2, dur: 0.45 }],
      sounds: [{ u: 0.05, type: 'lib:suspense_1', gain: 0.5 }, { u: 0.25, type: 'lib:pop_2' }] }) },
  { f: 0.9, direction: 'Insert on Tomás: he brings the gourd to his lips and drains it to the end with a long, loud slurp. A big label SHHLLRRRRP pops out of the gourd.',
    anim: pal({ people: [vos({ act: 'drink', face: 'sip', look: null }), ...court()],
      labels: [{ u0: 0.3, text: 'SHHLLRRRRP', at: 'vos.mate', dy: -190, big: true }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: 8, r: 2.4, h: 0, ax: 0, ay: -0.25, az: 0 }, { u: 1, r: 2.0, dur: 1 }],
      sounds: [{ u: 0.15, type: 'suck' }, { u: 0.3, type: 'lib:vine_boom_1', gain: 0.7 }] }) });
// 2 — in front of the king
say('delante del rey de España,', 'tense',
  { f: 0.9, direction: 'Close on the king: his eyes snap wide open, the whole court freezes. Label EL REY over him. Record scratch.',
    anim: pal({ people: [vos({ face: 'sly', look: null }), ...court({ rey: { face: 'shock' }, reina: { face: 'surprised' } })],
      labels: [{ u0: 0.2, text: 'EL REY', at: 'rey.head', dy: -190 }],
      cam3: [{ u: 0, on: 'rey.head', shot: 'medium', a: 4, r: 2.6, h: 0, ax: 0, ay: -0.2, az: 0 }, { u: 0.4, r: 2.6 }, { u: 0.65, r: 2.1, dur: 0.25 }],
      sounds: [{ u: 0.2, type: 'lib:record_scratch_1', gain: 0.8 }] }) });
// 3 — a real number: the rooms
say('el ruido rebota por sus tres mil cuatrocientas habitaciones.', 'excited',
  { f: 1.2, direction: 'The camera rises and flies back through the hall as if following the echo; the walls tremble, a yellow counter runs 0 → 3.400 HABITACIONES. Everybody covers their ears or stares.',
    anim: pal({ people: [vos({ face: 'surprised', look: null }), ...court({ rey: { face: 'shock' }, reina: { face: 'scared' }, g1: { face: 'surprised' }, g2: { face: 'surprised' } })],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 3400, label: 'HABITACIONES' }, shake: [{ u0: 0.05, u1: 0.9, a: 2 }],
      cam3: [{ u: 0, a: -10, r: 6, h: 2, ax: 0, ay: 1.6, az: -3, shot: 'wide' }, { u: 1, a: 10, r: 9.5, h: 4.4, ay: 2.6, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:slow_motion_1', gain: 0.6 }, { u: 0.1, type: 'lib:cash_3', gain: 0.5 }, { u: 0.85, type: 'lib:coin_2' }] }) });
// 4 — the chandeliers
say('Se rompen todas las arañas de cristal,', 'excited',
  { f: 1, direction: 'Low angle up at the gold chandeliers: one after the other they burst into a rain of glass and sparks over the court. Glass crashes, camera shake.',
    anim: pal({ people: [vos({ face: 'shock', look: null }), ...court({ rey: { face: 'shock' }, reina: { face: 'scared' } })],
      fx: [...glass(0.15), { kind: 'sparks', u0: 0.15, u1: 0.8, at: LAMPS[2], n: 20 }], shake: [{ u0: 0.15, u1: 0.5, a: 4 }],
      cam3: [{ u: 0, a: 0, r: 6, h: 0.4, ax: 0, ay: 3.6, az: -2.8, shot: 'low' }, { u: 1, r: 5.4, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:glass_crack_1', gain: 0.8 }, { u: 0.35, type: 'lib:glass_crack_2', gain: 0.7 }, { u: 0.55, type: 'lib:glass_crack_1', gain: 0.6 }] }) });
// 5 — the queen and the king
say('la reina grita, y el rey se desmaya.', 'surprised',
  { f: 1.2, direction: 'Full shot of the royals: the queen screams with both arms up; the king goes stiff and falls flat on the carpet, crossed eyes, stars circle over him. Tomás in the foreground holds his empty mate, guilty.',
    anim: pal({ people: [vos({ face: 'worried', look: 'rey', mateEmpty: true }), ...court({ rey: { face: 'shock' }, reina: { face: 'scream', pose: 'arms_up' }, reyX: [{ u: 0.45, lean: 1.5, dur: 0.18, face: 'dizzy' }] })],
      fx: [{ kind: 'stars', u0: 0.65, u1: 1, at: 'rey.head' }], shake: [{ u0: 0.58, u1: 0.7, a: 4 }],
      labels: [{ u0: 0.7, text: 'REY DESMAYADO', xy: [520, 760] }],
      cam3: [{ u: 0, a: 4, r: 4.4, h: 1.2, ax: -0.4, ay: 0.9, az: -4.6, shot: 'two' }, { u: 0.4, a: 4, r: 4.4 }, { u: 1, r: 4.8, h: 1.6, dur: 0.6 }],
      sounds: [{ u: 0.05, type: 'lib:faah_1', gain: 0.7 }, { u: 0.58, type: 'lib:body_thud_1' }, { u: 0.72, type: 'lib:undertaker_bell_1', gain: 0.5 }] }) });
// 6 — the guards
say('Dos guardias te sacan a la calle con mate y todo,', 'funny',
  { f: 1.2, direction: 'The two guards in red march Tomás off along the carpet to the right, one on each side; he still clutches his gourd. The king lies on the floor behind them. Camera tracks with them.',
    anim: pal({ people: [vos({ face: 'worried', look: 'cam', mateEmpty: true, walk: true, pose: 'walk' }, [{ u: 1, px: 3.6, pz: -0.6 }]),
      P('rey', { lean: 1.5, face: 'dizzy' }), P('reina', { face: 'rage', pose: 'point' }),
      P('g1', { px: -0.7, pz: -1.4, face: 'determined', walk: true, pose: 'walk' }, [{ u: 1, px: 2.9, pz: -0.8 }]),
      P('g2', { px: 0.75, pz: -1.0, face: 'determined', walk: true, pose: 'walk' }, [{ u: 1, px: 4.3, pz: -0.4 }])],
      cam3: [{ u: 0, a: 15, r: 6.5, h: 1.6, ax: 0, ay: 1.0, az: -1.4, shot: 'full' }, { u: 1, a: 25, ax: 3.4, az: -0.8, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_2', gain: 0.5 }, { u: 0.9, type: 'lib:body_thud_1', gain: 0.6 }] }) });
// 7 — the ban
say('y España te prohíbe la entrada por cien años.', 'funny',
  { f: 1.1, direction: 'Low hero angle on the king, back on his feet and red with rage, pointing at the camera; beside him a royal scroll REAL ORDEN | PROHIBIDO | EL RUIDITO. A big label 100 AÑOS SIN ENTRAR slams in.',
    anim: pal({ people: [P('rey', { px: 0, pz: -4.6, face: 'rage', pose: 'point', talk: true }), P('reina', { face: 'angry', pose: 'hip' })],
      props: [{ id: 'orden', kind: 'scroll', keys: [{ u: 0, px: 1.1, py: 0.9, pz: -4.4, text: 'REAL ORDEN|PROHIBIDO|EL RUIDITO' }] }],
      labels: [{ u0: 0.45, text: '100 AÑOS SIN ENTRAR', xy: [520, 1180], big: true }],
      cam3: [{ u: 0, on: 'rey.head', shot: 'low', a: 6 }, { u: 0.4, on: 'rey.head', shot: 'low', a: 6 }, { u: 0.65, on: 'rey.head', shot: 'low', a: 4, r: 2.6, dur: 0.25 }],
      sounds: [{ u: 0.1, type: 'lib:hells_kitchen_suspense_1', gain: 0.4 }, { u: 0.45, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
// 8 — the moral, at home
say('Así que el ruidito, solo en casa.', 'warm',
  { f: 1, direction: 'Back home in the sunny dollhouse kitchen: Tomás at his own table drains his mate with a big happy slurp, eyes closed with joy. Label SOLO EN CASA ✔.',
    anim: { world: 'casita', light: 'sun', noTruck: true, seats: [{ x: 0, z: -0.75 }], props: [], fx: [{ kind: 'notes', u0: 0.3, u1: 1, at: 'vos.head' }], sounds: [{ u: 0.1, type: 'suck' }, { u: 0.45, type: 'lib:correct_1', gain: 0.6 }],
      people: [{ id: 'vos', look: look.vos, keys: [{ u: 0, px: 0, pz: -0.75, faceTo: 'center', sit: true, hold: 'mate', act: 'drink', face: 'sip', look: null }, { u: 0.55, act: null, face: 'laugh', look: 'cam' }] }],
      labels: [{ u0: 0.45, text: 'SOLO EN CASA ✔', at: 'vos.head', dy: -190, big: true }],
      cam3: [{ u: 0, a: 6, r: 3.6, h: 1.4, ax: 0, ay: 0.8, az: -0.6, shot: 'full' }, { u: 1, r: 3.0, dur: 1 }] } });
// 9 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Close on Tomás at home, he winks at the camera with the empty gourd; the scroll REAL ORDEN hangs pinned on the kitchen wall behind him like a trophy. Slow push-in.',
    anim: { world: 'casita', light: 'sun', noTruck: true, seats: [{ x: 0, z: -0.75 }], fx: [], sounds: [{ u: 0.05, type: 'lib:bruh_1', gain: 0.6 }],
      props: [{ id: 'orden', kind: 'scroll', keys: [{ u: 0, px: 0.9, py: 1.1, pz: -2.2, text: 'REAL ORDEN|PROHIBIDO|EL RUIDITO' }] }],
      people: [{ id: 'vos', look: look.vos, keys: [{ u: 0, px: 0, pz: -0.75, faceTo: 'center', sit: true, hold: 'mate', mateEmpty: true, face: 'sly', look: 'cam' }] }],
      cam3: [{ u: 0, on: 'vos.head', a: -8, r: 2.8, h: 0.2, ax: 0.2, ay: -0.2, az: 0, shot: 'medium' }, { u: 1, r: 2.4, dur: 1 }] } });

const j = { id: ID, title: 'El ruidito en el palacio', thumb: { lines: ['EL RUIDITO', 'DELANTE DEL REY'] },
  caption: '¿Sabías que si hacés el ruidito de la bombilla en el Palacio Real de Madrid, pasa esto? 🧉👑\nSeguime para más datos de mate.', hashtags: ['#mate', '#bombilla', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction from one sound: the slurp at the end of the mate, in front of the king of Spain, echoes through the 3,400 rooms of the Palacio Real, breaks the chandeliers, the queen screams, the king faints, guards throw Tomás out, Spain bans him for 100 years; moral: the slurp only at home.',
    timeline: ['One audience at the palace, continuous; then the same afternoon at home in Buenos Aires.'],
    links: ['1 slurp -> 2 the king hears it', '2 -> 3 the echo runs through the palace', '3 -> 4 the chandeliers break', '4 -> 5 queen screams, king faints', '5 -> 6 guards take Tomás out', '6 -> 7 the ban (scroll)', '7 -> 8 at home the slurp is fine -> 9 call to action'],
    objects: ['mate: Tomás\' right hand all the time; emptied in 1, empty from 5', 'scroll REAL ORDEN: appears in 7, pinned on his kitchen wall in 9'],
    facts: ['The Palacio Real de Madrid has about 3,400 rooms (3,418).', 'The slurp at the end means the gourd is empty.'],
    places: { palacio: 'the royal hall: throne at the back, carpet to the front, chandeliers', casita: 'Tomás\' small kitchen at home' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, white scarf', rey: 'the king: crown, red robe, grey moustache', reina: 'the queen: crown, blue dress, blond bun', g1: 'guard in red with bowler hat and moustache', g2: 'guard in red with bowler hat' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
