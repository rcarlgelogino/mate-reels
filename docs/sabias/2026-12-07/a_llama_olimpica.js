// Generator for docs/sabias/2026-12-07/2026-12-07_llama_olimpica.json — "¿Sabías que…?" type "recomendable":
// to heat the mate water use the stove, not the Olympic flame. A torchbearer jogs into the dollhouse kitchen and holds the flame to Tomás' termo.
// Facts (rounded): the Olympic flame is lit at Olympia, Greece, with the sun's rays and a parabolic mirror; Olympia–Buenos Aires is about 11,500 km
// great-circle; a propane torch flame burns well above 1,000 °C; mate water is best at 70–80 °C.
// Run: node docs/sabias/2026-12-07/a_llama_olimpica.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-07', SLUG = 'llama_olimpica', ID = `${DAY}_${SLUG}`;
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  atl: { skin: '#e9b98f', hair: '#2a1a10', hairStyle: 'ponytail', shirt: '#ffffff', pants: '#d43a3a', size: 'woman' } };
const SEAT = { x: 0, z: -0.75 }; const ATL = { x: 0.85, z: -0.4 }; const STOVE = [1.4, 1.0, -1.9];
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', face: 'happy', look: 'cam', ...k0 }, ...extra] });
const atleta = (k0 = {}, extra = []) => ({ id: 'atl', look: look.atl, keys: [{ u: 0, px: ATL.x, pz: ATL.z, faceTo: 'cam', s: 540, pose: 'arms_up', face: 'proud', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const torch = (u0, u1, at = 'atl.R', size = 0.28) => ({ kind: 'fire', u0, u1, at, size });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way: the stove
say('¿Sabías que para calentar el agua del mate lo recomendable es la hornalla de la cocina', 'neutral',
  { f: 1, direction: 'Wide dollhouse kitchen in the morning sun. On the counter at the back a small blue gas flame burns on the hornalla. Label HORNALLA pops over it. Tomás (short dark hair, light blue shirt) sits at the round table facing us with the green termo and the gourd, and smiles. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({ look: 'center' }, [{ u: 0.5, look: 'cam' }])], fx: [{ kind: 'fire', u0: 0, u1: 1, at: STOVE, size: 0.1, light: 0.3 }],
      labels: [{ u0: 0.3, text: 'HORNALLA', at: [1.4, 1.35, -1.9] }],
      cam3: [{ u: 0, a: 14, r: 5.2, h: 2.8, ax: 0.6, ay: 0.8, az: -1.1 }, { u: 1, r: 4.4, h: 2.4, dur: 1 }],
      sounds: [{ u: 0.05, type: 'hiss' }, { u: 0.3, type: 'lib:pop_1' }] }) },
  { f: 0.8, direction: 'Close on the gourd: Tomás pours a thin stream of water from the termo, a little steam. Label AGUA · 75 °C on the spout. He is calm and happy.',
    anim: casa({ people: [tomas({}, [{ u: 0.1, pour: 0.6, dur: 0.12 }])], fx: [{ kind: 'stream', u0: 0.2, u1: 1, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.3, text: 'AGUA · 75 °C', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 1.7, h: 0.3, ax: 0, ay: 0.15, az: 0 }, { u: 1, r: 1.45, dur: 1 }],
      sounds: [{ u: 0.2, type: 'pour' }] }) });
// 2 — the absurd alternative
say('y no la llama olímpica?', 'surprised',
  { f: 1.1, direction: 'From the lawn: an Olympic torchbearer in a white shirt and red shorts, ponytail, jogs towards the open kitchen facing the camera, her right arm up with a big flame on her fist. Label LLAMA OLÍMPICA over the fire. Tomás turns and stares. Camera low on the lawn, she grows in the frame.',
    anim: casa({ people: [tomas({ face: 'surprised', look: 'atl' }), atleta({ px: 3.2, pz: 1.6, walk: true }, [{ u: 0.8, px: ATL.x, pz: ATL.z, dur: 0.8 }, { u: 0.85, walk: false }])],
      fx: [torch(0, 1)], labels: [{ u0: 0.35, text: 'LLAMA OLÍMPICA', at: 'atl.R', dy: -110, big: true }],
      cam3: [{ u: 0, a: 25, r: 6.5, h: 1.6, ax: 1.4, ay: 1.2, az: 0 }, { u: 1, a: 18, r: 5.2, h: 1.5, ax: 0.6, ay: 1.1, az: -0.4, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:riser_1', gain: 0.6 }, { u: 0.35, type: 'lib:party_horn_1', gain: 0.6 }] }) },
  { f: 0.9, direction: 'Medium two-shot: she lowers the torch and holds the flame right against the bottom of Tomás\' termo. The flame licks the green termo. Tomás smiles, he has not understood yet. Label TERMO EN LLAMAS.',
    anim: casa({ people: [tomas({ face: 'happy', look: 'cam' }), atleta({ pose: 'give', face: 'determined', look: 'vos' })], fx: [torch(0, 1, 'vos.L', 0.3)],
      labels: [{ u0: 0.3, text: 'TERMO EN LLAMAS', at: 'vos.L', dy: -140 }],
      cam3: [{ u: 0, a: 12, r: 2.8, h: 0.6, ax: 0.4, ay: 0.85, az: -0.6 }, { u: 1, r: 2.4, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_2' }, { u: 0.3, type: 'lib:pop_2' }] }) });
// 3 — real fact: how it is lit
say('La encienden en Olimpia, Grecia, con un espejo y la luz del sol,', 'neutral',
  { f: 1.1, direction: 'Camera tilts up from the kitchen to the sky: a big cartoon sun shines over the house; a sparkle runs from the sun down to the raised torch and it bursts into flame. Labels OLIMPIA · GRECIA and SOL + ESPEJO.',
    anim: casa({ sunDisc: true, people: [tomas({ face: 'confused', look: 'atl' }), atleta({ face: 'proud', look: 'cam' })],
      fx: [{ kind: 'sparkle', u0: 0.15, u1: 0.55, at: 'sun' }, { kind: 'sparkle', u0: 0.45, u1: 0.75, at: 'atl.R' }, torch(0.55, 1)],
      labels: [{ u0: 0.15, text: 'OLIMPIA · GRECIA', xy: [520, 760], big: true }, { u0: 0.4, text: 'SOL + ESPEJO', at: 'sun', dy: 160 }],
      cam3: [{ u: 0, a: 15, r: 6, h: 1.6, ax: 0.4, ay: 1.2, az: -0.6 }, { u: 0.5, a: 20, r: 7, h: 1.2, ax: 0.4, ay: 9, az: -6, dur: 0.45 }, { u: 1, a: 12, r: 4.2, h: 1.4, ax: 0.8, ay: 1.4, az: -0.4, dur: 0.4 }],
      sounds: [{ u: 0.15, type: 'sparkle' }, { u: 0.55, type: 'lib:boom_3', gain: 0.5 }] }) });
// 4 — real number: the distance
say('y la traen corriendo más de once mil kilómetros hasta tu cocina.', 'excited',
  { f: 1.2, direction: 'Wide on the lawn: the torchbearer jogs in place towards us, sweating, flame up, while a yellow counter runs 0 → 11.500 KM. Behind her the tiny kitchen with Tomás waiting, termo ready. Camera tracks back slowly.',
    anim: casa({ people: [tomas({ face: 'happy', look: 'atl' }), atleta({ px: 2.2, pz: 1.4, walk: true, face: 'determined' })], fx: [torch(0, 1), { kind: 'sweat', u0: 0.2, u1: 1, at: 'atl.head' }],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 11500, unit: ' KM', label: 'OLIMPIA → TU COCINA' },
      cam3: [{ u: 0, a: 20, r: 4.2, h: 1.0, ax: 1.6, ay: 1.0, az: 0.6 }, { u: 1, r: 5.4, h: 1.4, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.6 }, { u: 0.85, type: 'lib:collect_1' }] }) });
// 5 — real number: the temperature
say('Arde a más de mil grados, y el mate pide setenta y cinco.', 'tense',
  { f: 1, direction: 'Close on the termo in the flame: a dial gauge pops up and its needle sweeps past 1.000 °C into the red. The termo turns orange-hot.',
    anim: casa({ people: [tomas({ termoColor: '#ff7a2a', face: 'worried', look: 'center' }), atleta({ pose: 'give', face: 'determined', look: 'vos' })], fx: [torch(0, 1, 'vos.L', 0.34), { kind: 'smoke', u0: 0.3, u1: 1, at: 'vos.spout', size: 0.3 }],
      gauge: { u0: 0.1, to: 1000, max: 1200, unit: ' °C' },
      cam3: [{ u: 0, on: 'vos.L', a: 14, r: 2.0, h: 0.3, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.7, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:charge_1', gain: 0.6 }, { u: 0.6, type: 'lib:tik_tik_1' }] }) },
  { f: 0.8, direction: 'Close on Tomás\' face: label MATE · 75 °C next to him, the gourd steams wildly, he starts to sweat.',
    anim: casa({ people: [tomas({ termoColor: '#ff7a2a', face: 'scared', look: 'cam' }), atleta({ pose: 'give', face: 'determined', look: 'vos' })], fx: [{ kind: 'sweat', u0: 0, u1: 1, at: 'vos.head' }, { kind: 'smoke', u0: 0, u1: 1, at: 'vos.mate', size: 0.25, color: '#dddddd' }],
      labels: [{ u0: 0.2, text: 'MATE · 75 °C', at: 'vos.mate', dy: -160 }],
      cam3: [{ u: 0, on: 'vos.head', a: -5, r: 2.5, h: 0, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.25, dur: 0.25 }],
      sounds: [{ u: 0.2, type: 'lib:pop_1' }] }) });
// 6 — consequence: three losses
say('Lo más probable es que te quedes sin agua, sin yerba y sin cejas.', 'funny',
  { f: 0.9, direction: 'The water boils off at once: a big white steam cloud puffs out of the termo spout and the gourd. Label SIN AGUA.',
    anim: casa({ people: [tomas({ termoColor: '#ff7a2a', face: 'shock', look: 'center' }), atleta({ pose: 'give', face: 'surprised', look: 'vos' })],
      fx: [torch(0, 1, 'vos.L', 0.3), { kind: 'puff', u0: 0.1, u1: 0.9, at: 'vos.spout', size: 0.25, n: 6, rise: 0.6 }, { kind: 'puff', u0: 0.2, u1: 0.9, at: 'vos.mate', size: 0.2, n: 5 }],
      labels: [{ u0: 0.25, text: 'SIN AGUA', at: 'vos.head', dy: -160 }],
      cam3: [{ u: 0, a: 8, r: 2.8, h: 0.5, ax: 0.2, ay: 0.85, az: -0.6 }],
      sounds: [{ u: 0.1, type: 'hiss' }, { u: 0.25, type: 'lib:pop_1' }] }) },
  { f: 0.8, direction: 'Close on the gourd: the yerba catches fire, black and orange flakes jump out, small flames in the gourd. Label SIN YERBA.',
    anim: casa({ people: [tomas({ termoColor: '#ff7a2a', face: 'shock', look: null }, [{ u: 0.3, mateEmpty: true }])],
      fx: [{ kind: 'fire', u0: 0.1, u1: 1, at: 'vos.mate', size: 0.18 }, { kind: 'burst', u0: 0.2, u1: 1, at: 'vos.mate', n: 50, speed: 1.3, secs: 1.2, colors: ['#2b2b2b', '#ff5a14', '#ffb02a'], dir: [0, 1.3, 0.5] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.mate', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.mate', a: -8, r: 1.6, h: 0.3, ax: 0, ay: 0.15, az: 0 }, { u: 1, r: 1.4, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:explosion_2', gain: 0.6 }] }) },
  { f: 1.1, direction: 'She lifts the torch too fast, right past Tomás\' face: FOOMP, a black cloud of soot puffs over his head; when it clears he is dizzy, smoke rising from his forehead. Label SIN CEJAS, big. Small shake.',
    anim: casa({ people: [tomas({ termoColor: '#ff7a2a', face: 'shock', look: 'cam', mateEmpty: true }, [{ u: 0.35, face: 'dizzy' }]), atleta({ pose: 'arms_up', face: 'scared', look: 'vos' })],
      fx: [torch(0, 1), { kind: 'puff', u0: 0.15, u1: 0.6, at: 'vos.head', size: 0.3, n: 7, color: '#3a3330' }, { kind: 'smoke', u0: 0.4, u1: 1, at: 'vos.head', size: 0.3 }],
      labels: [{ u0: 0.4, text: 'SIN CEJAS', at: 'vos.head', dy: -170, big: true }], shake: [{ u0: 0.15, u1: 0.35, a: 4 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0, ax: 0, ay: -0.15, az: 0 }, { u: 0.4, r: 2.2, dur: 0.25 }],
      sounds: [{ u: 0.15, type: 'lib:boom_2', gain: 0.7 }, { u: 0.45, type: 'lib:faah_1', gain: 0.7 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1.1, direction: 'Two-shot in the kitchen: Tomás sits sooty and dizzy with an empty gourd, smoke over his head; the torchbearer next to him smiles and waves with the flame still burning. Three labels: SIN AGUA, SIN YERBA, SIN CEJAS. Slow pull back.',
    anim: casa({ people: [tomas({ termoColor: '#ff7a2a', face: 'dizzy', look: 'cam', mateEmpty: true }), atleta({ pose: 'wave', face: 'happy', look: 'cam' })],
      fx: [{ kind: 'fire', u0: 0, u1: 1, at: 'atl.L', size: 0.22 }, { kind: 'smoke', u0: 0, u1: 1, at: 'vos.head', size: 0.25 }],
      labels: [{ u0: 0.05, text: 'SIN AGUA', xy: [520, 560] }, { u0: 0.12, text: 'SIN YERBA', xy: [520, 660] }, { u0: 0.19, text: 'SIN CEJAS', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: 10, r: 3.0, h: 0.6, ax: 0.4, ay: 0.85, az: -0.6 }, { u: 1, r: 3.8, h: 1.0, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Cebar con la llama olímpica', thumb: { lines: ['LLAMA OLÍMPICA', 'EN EL TERMO'] },
  caption: '¿Sabías que para calentar el agua del mate lo recomendable es la hornalla y no la llama olímpica? 🧉🔥\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: the mate water is heated on the stove, not with the Olympic flame; a torchbearer jogs into the kitchen and holds the flame to the termo; real facts (lit at Olympia with a mirror and the sun, about 11,500 km to Argentina, over 1,000 °C vs 75 °C) and the result: no water, no yerba, no eyebrows.',
    timeline: ['One sunny morning in the dollhouse kitchen; the sky tilt in 3 and the lawn in 4 are the same place.'],
    objects: ['termo: Tomás\' left hand; green, orange-hot from 5', 'mate: right hand; full -> burning (6b) -> empty', 'torch flame: on the athlete\'s raised fist, held to the termo in 2b, 5, 6a'],
    facts: ['The Olympic flame is lit at Olympia, Greece, by focusing sunlight with a parabolic mirror.', 'Olympia to Buenos Aires is about 11,500 km great-circle.', 'A gas torch flame burns well above 1,000 °C.', 'Mate water is best at 70–80 °C.'],
    places: { casita: 'the dollhouse kitchen on a lawn, stove on the back counter' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers', atl: 'an Olympic torchbearer: ponytail, white shirt, red shorts' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
