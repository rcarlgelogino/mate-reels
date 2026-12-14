// Generator for docs/sabias/2026-12-14/2026-12-14_mar_muerto.json — "¿Sabías que…?" type "recomendable":
// "¿Sabías que para cebar mate lo recomendable es agua de la canilla, y no agua del Mar Muerto?"
// Real numbers: the Dead Sea is about 34 % salt, almost ten times saltier than the ocean (about 3.5 %) (Britannica);
// that is well over 300 g of salt in every litre, i.e. in every one-litre termo; its water is so dense that everything floats.
// Run: node docs/sabias/2026-12-14/a_mar_muerto.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-14', ID = DAY + '_mar_muerto';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 }; const SEA = '#bfe7e0'; const SALT = '#ffffff'; const YERBA = ['#6f9a3a', '#8fb84a', '#4f7a2a'];
const FLOAT = { px: -1.5, pz: 1.25 }; // where Tomás floats once the kitchen is full: in front of the table
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const floating = (k0 = {}, extra = []) => tomas({ px: FLOAT.px, pz: FLOAT.pz, sit: false, lean: 1.5, py: 0.42, hold: 'mate', mateEmpty: true, mateNoBomb: true, termoColor: SEA, ...k0 }, extra);
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const seaPour = (u0, u1) => ({ kind: 'stream', u0, u1, at: 'vos.spout', to: 'vos.mate', color: SEA, w: 8 });
const kitchenSea = (u0, u1, hold = 1) => ({ kind: 'flood', u0, u1, hold, h: 0.45, w: 7, d: 6, x: 0, z: -0.4 });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way
say('¿Sabías que para cebar mate lo recomendable es agua de la canilla,', 'neutral',
  { f: 1.1, direction: 'Wide dollhouse kitchen in the morning sun: tiled floor, cream walls, shelf with yerba packs, the round table with a white cloth. Tomás (short dark hair, light blue shirt) sits behind the table facing us, green termo in the left hand, gourd in the right; he pours a thin clear stream into the mate. Label AGUA DE LA CANILLA pops in at the spout. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])],
      fx: [{ kind: 'stream', u0: 0.25, u1: 0.85, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.4, text: 'AGUA DE LA CANILLA', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.8, h: 2.6, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 1, r: 4.1, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.4, type: 'lib:pop_1' }] }) });
// 2 — the absurd alternative, very specific
say('y no agua del Mar Muerto?', 'surprised',
  { f: 0.9, direction: 'Insert on the termo: it turns pale turquoise with white salt crust on its band, and a big label MAR MUERTO slams onto the spout. Tomás keeps smiling, he has not understood. Vine boom.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'happy', look: 'center' })], fx: [{ kind: 'sparkle', u0: 0.3, u1: 0.8, at: 'vos.spout', size: 0.07 }],
      labels: [{ u0: 0.3, text: 'MAR MUERTO', at: 'vos.spout', dy: -80, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: -12, r: 1.9, h: 0.3, ax: -0.1, ay: 0.2, az: 0, shot: 'insert' }, { u: 0.3, r: 1.9 }, { u: 0.55, r: 1.6, dur: 0.25 }],
      sounds: [{ u: 0.3, type: 'lib:vine_boom_1', gain: 0.9 }] }) },
  { f: 0.9, direction: 'Medium on Tomás: he pours the turquoise Dead Sea water into the gourd; with the stream, white salt crystals fall and pile up on the yerba. Label ISRAEL · JORDANIA over his head.',
    anim: casa({ people: [tomas({ termoColor: SEA, pour: 0.6, face: 'happy', look: 'cam' })],
      fx: [seaPour(0, 1), { kind: 'drops', u0: 0.1, u1: 1, at: 'vos.spout', n: 6, color: SALT, size: 0.015, fall: 80 }],
      labels: [{ u0: 0.25, text: 'ISRAEL · JORDANIA', at: 'vos.head', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.head', a: 8, r: 3.2, h: -0.3, ax: 0, ay: -0.4, az: 0, shot: 'medium' }, { u: 1, r: 2.9, dur: 1 }],
      sounds: [{ u: 0, type: 'pour' }, { u: 0.25, type: 'lib:pop_2' }] }) });
// 3 — real number: salinity
say('Es casi diez veces más salada que el mar,', 'neutral',
  { f: 1.1, direction: 'Close on the gourd: a crust of salt crystals grows on the rim, it sparkles. A yellow counter jumps from 1 to 10 with the label VECES MÁS SALADA (Dead Sea about 34 % salt, the ocean about 3.5 %). Tomás leans in, curious.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'confused', look: null })],
      fx: [{ kind: 'sparkle', u0: 0.1, u1: 1, at: 'vos.mate', size: 0.07 }, { kind: 'drops', u0: 0, u1: 1, at: 'vos.spout', n: 4, color: SALT, size: 0.015, fall: 80 }],
      counter: { u0: 0.12, u1: 0.65, from: 1, to: 10, unit: '×', label: 'VECES MÁS SALADA', lin: true },
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 1.8, h: 0.3, ax: 0, ay: 0.15, az: 0, shot: 'insert' }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.12, type: 'lib:cash_3', gain: 0.6 }, { u: 0.65, type: 'lib:coin_2' }] }) });
// 4 — real number: salt per termo, and the sip
say('y cada termo de un litro trae más de trescientos gramos de sal.', 'surprised',
  { f: 1, direction: 'Wide-ish on Tomás at the table holding the turquoise termo up; a counter on the termo runs 0 → 300 g with the label SAL POR TERMO. Next to the termo, for scale, a label: MEDIO PAQUETE DE SAL.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'surprised', look: 'center' })],
      counter: { u0: 0.08, u1: 0.7, from: 0, to: 300, unit: ' g', label: 'SAL POR TERMO' },
      labels: [{ u0: 0.6, text: 'MEDIO PAQUETE DE SAL', at: 'vos.spout', dy: -80 }],
      cam3: [{ u: 0, a: 6, r: 3.6, h: 1.6, ax: 0, ay: 0.7, az: -0.6, shot: 'full' }, { u: 1, r: 3.2, dur: 1 }],
      sounds: [{ u: 0.08, type: 'lib:cash_3', gain: 0.6 }, { u: 0.7, type: 'lib:pop_1' }] }) },
  { f: 1, direction: 'Close on Tomás: he takes a sip, his face twists into disgust, his whole head shakes, sweat drops. Label SALADÍSIMO.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'sip', act: 'drink', look: 'center' }, [{ u: 0.4, act: null, face: 'disgusted', jump: 0.03 }])],
      fx: [{ kind: 'sweat', u0: 0.4, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.45, text: 'SALADÍSIMO', at: 'vos.head', dy: -160, big: true }], shake: [{ u0: 0.4, u1: 0.6, a: 3 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.4, h: 0, ax: 0, ay: -0.2, az: 0, shot: 'close' }],
      sounds: [{ u: 0.42, type: 'lib:faah_1', gain: 0.8 }] }) });
// 5 — the physics everybody knows: in the Dead Sea everything floats
say('Y como en el Mar Muerto todo flota, la yerba sale flotando del mate, y la bombilla también.', 'excited',
  { f: 1.1, direction: 'Insert on the gourd: the yerba lifts out slowly as a green cloud of flakes, floating upwards in slow motion. Label LA YERBA FLOTA. Tomás watches it rise, mouth open.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'shock', look: null }, [{ u: 0.3, mateEmpty: true }])],
      fx: [{ kind: 'burst', u0: 0.15, u1: 1, at: 'vos.mate', n: 50, speed: 0.35, secs: 2.2, colors: YERBA, dir: [0, 1, 0.2] }],
      labels: [{ u0: 0.3, text: 'LA YERBA FLOTA', at: 'vos.mate', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 8, r: 1.9, h: 0.3, ax: 0, ay: 0.25, az: 0, shot: 'insert' }, { u: 1, r: 2.2, ay: 0.5, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:slow_motion_1', gain: 0.6 }, { u: 0.3, type: 'lib:bubble_1' }] }) },
  { f: 1, direction: 'Full shot: the bombilla rises out of the empty gourd like a balloon, slowly, up to the ceiling. Tomás looks up, following it. Label LA BOMBILLA TAMBIÉN.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'surprised', look: null, mateEmpty: true }, [{ u: 0.1, mateNoBomb: true }])],
      fx: [{ kind: 'rocket', u0: 0.1, u1: 1, at: 'vos.mate', h: 2.4 }],
      labels: [{ u0: 0.3, text: 'LA BOMBILLA TAMBIÉN', xy: [520, 700] }],
      cam3: [{ u: 0, a: 4, r: 4.6, h: 1.4, ax: 0, ay: 1.2, az: -0.6, shot: 'full' }, { u: 1, ay: 2.4, h: 1.9, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_2' }, { u: 0.85, type: 'lib:metal_pipe_1', gain: 0.4 }] }) });
// 6 — the consequence: three losses, the last one the gag
say('Lo más probable es que te quedes sin yerba, sin bombilla y flotando en la cocina.', 'funny',
  { f: 1, direction: 'Medium on Tomás at the table with the empty gourd: two labels pop next to him, SIN YERBA, then SIN BOMBILLA. He looks at the empty gourd, sad.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'sad', look: null, mateEmpty: true, mateNoBomb: true })],
      labels: [{ u0: 0.1, text: 'SIN YERBA', at: 'vos.head', dy: -190 }, { u0: 0.5, text: 'SIN BOMBILLA', at: 'vos.mate', dy: -150 }],
      cam3: [{ u: 0, on: 'vos.head', a: -6, r: 3.0, h: -0.2, ax: 0, ay: -0.4, az: 0, shot: 'medium' }],
      sounds: [{ u: 0.1, type: 'lib:pop_1' }, { u: 0.5, type: 'lib:pop_2' }, { u: 0.75, type: 'lib:huh_cat_1', gain: 0.5 }] }) },
  { f: 1.3, direction: 'Wide: the termo keeps gushing, the whole kitchen fills knee-high with turquoise Dead Sea water, and Tomás rises from his chair and floats on his back on top of it like a tourist, perfectly relaxed, the empty gourd on his chest. Label FLOTANDO EN LA COCINA.',
    anim: casa({ people: [tomas({ termoColor: SEA, face: 'surprised', look: 'cam', mateEmpty: true, mateNoBomb: true }, [{ u: 0.35, px: FLOAT.px, pz: FLOAT.pz, sit: false, lean: 1.5, py: 0.42, hold: 'mate', dur: 0.4, face: 'happy' }])],
      fx: [kitchenSea(0.05, 0.45), { kind: 'drops', u0: 0.4, u1: 1, at: 'vos.head', n: 3, color: SEA, fall: 80 }],
      labels: [{ u0: 0.55, text: 'FLOTANDO EN LA COCINA', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: 10, r: 6.2, h: 3.2, ax: -0.6, ay: 0.5, az: 0.2, shot: 'wide' }, { u: 1, r: 5.6, h: 2.8, dur: 1 }],
      sounds: [{ u: 0.05, type: 'pour' }, { u: 0.1, type: 'lib:bubble_1' }, { u: 0.55, type: 'lib:magical_healing_1', gain: 0.5 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Closer on Tomás floating on his back in the flooded kitchen, empty gourd on his chest, a satisfied face, salt sparkles on the water. Three labels around him: SIN YERBA, SIN BOMBILLA, FLOTANDO. Slow push-in.',
    anim: casa({ people: [floating({ face: 'sleepy', look: 'cam' })],
      fx: [kitchenSea(0, 0.01), { kind: 'sparkle', u0: 0, u1: 1, at: [FLOAT.px + 0.8, 0.5, FLOAT.pz + 0.3], size: 0.12 }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', xy: [520, 560] }, { u0: 0.12, text: 'SIN BOMBILLA', xy: [520, 660] }, { u0: 0.19, text: 'FLOTANDO', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: 8, r: 3.4, h: 1.4, ax: FLOAT.px + 0.8, ay: 0.5, az: FLOAT.pz, shot: 'full' }, { u: 1, r: 2.9, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Cebar con agua del Mar Muerto', thumb: { lines: ['MATE CON AGUA', 'DEL MAR MUERTO'] },
  caption: '¿Sabías que para cebar mate lo recomendable es agua de la canilla y no agua del Mar Muerto? 🧉🧂🌊\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: mate is made with tap water, not Dead Sea water; real numbers (almost ten times saltier than the sea, over 300 g of salt per termo), and since everything floats there, the yerba and the bombilla float away and Tomás ends up floating in his flooded kitchen.',
    timeline: ['One morning, about 10:00, sun; one continuous moment in the kitchen.'],
    links: ['1 normal water -> 2 the termo is Dead Sea water', '2 -> 3 its salt (counter on the gourd)', '3 -> 4 salt per termo, the salty sip', '4 -> 5 everything floats: yerba, then bombilla', '5 -> 6 the losses, the kitchen fills and Tomás floats', '6 -> 7 call to action'],
    objects: ['termo: Tomás\' left hand, turquoise from 2; dropped when he floats', 'mate: right hand; full -> yerba floats away (5a) -> bombilla floats away (5b) -> empty on his chest'],
    facts: ['The Dead Sea (Israel / Jordan) is about 34 % salt, almost ten times saltier than the ocean (about 3.5 %).', 'That is well over 300 g of salt per litre of water, so over 300 g per one-litre termo (about half a 500 g pack).', 'Its water is so dense that people float on it without swimming.', 'Mate water is normally tap water heated to 70-80 °C.'],
    places: { casita: 'the dollhouse kitchen (no front wall, no roof) on a lawn, flooded knee-high in 6b and 7' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
