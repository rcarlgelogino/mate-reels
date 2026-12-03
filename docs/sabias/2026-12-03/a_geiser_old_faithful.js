// Generator for docs/sabias/2026-12-03/2026-12-03_geiser_old_faithful.json — "¿Sabías que…?" type "recomendable": cebar from a termo, not from the Old Faithful geyser of Yellowstone.
// Facts (US National Park Service): Old Faithful's water leaves the vent at about 95 °C (204 °F); its eruptions reach about 32–56 m (≈ 45 m);
// it erupts about every 90 minutes; geyser water smells of sulphur ("rotten eggs", hydrogen sulphide). Mate water 70–80 °C, so 95 − 75 = 20.
// A floor of a building is about 3 m: 45 m ≈ 15 floors.
// Run: node docs/sabias/2026-12-03/a_geiser_old_faithful.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-03', ID = DAY + '_geiser_old_faithful';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 }; const JET = '#e8f6ff';
// fx array anchors are screen-fraction coords (X3/Y3, z fixed at 0.42); labels take world points. F converts a world point (x, y) at z 0.42.
const F = (x, y) => [+(x / (1080 * 0.00297) + 0.5).toFixed(3), +(0.875 - y / (1920 * 0.00297)).toFixed(3)];
const GX = -4.2, GZ = 0.42; // the geyser hole on the lawn, left of the kitchen window
const G0 = F(GX, 0), GTOP = F(GX, 14), GARC = F(GX, 2.2); // foot, top of the jet, and where the arc leaves the column at window height
const W0 = [GX, 0, GZ], WTOP = [GX, 14, GZ]; // the same points for labels
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const column = (u0, u1, top = GTOP) => ({ kind: 'stream', u0, u1, at: G0, to: top, color: JET, w: 34 });
const steam = (u0, u1, n = 40) => ({ kind: 'burst', u0, u1, at: G0, n, speed: 2.2, secs: 1.6, colors: ['#ffffff', '#e6eef4', '#cfdbe4'], dir: [0, 2.5, 0] });
const intoMate = (u0, u1, w = 14) => ({ kind: 'stream', u0, u1, at: GARC, to: 'vos.mate', color: JET, w });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para cebar mate lo recomendable es un termo,', 'neutral',
  { f: 1.1, direction: 'Dollhouse kitchen on a sunny morning: Tomás (short dark hair, light blue shirt) at the table pours a thin stream of hot water from the green termo into his gourd. Label TERMO · 75 °C at the spout. Out of the left window, a small steaming hole in the lawn (not yet noticed). Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])], fx: [{ kind: 'stream', u0: 0.25, u1: 0.85, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.4, text: 'TERMO · 75 °C', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.6, ax: 0, ay: 0.7, az: -0.6 }, { u: 1, r: 4.0, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.4, type: 'lib:pop_1' }] }) });
say('y no el géiser Old Faithful de Yellowstone?', 'surprised',
  { f: 1.1, direction: 'Wide and low from the lawn: next to the kitchen window the ground rumbles, steam puffs out, then a thick white column of boiling water shoots straight up out of the grass, far higher than the house. Label OLD FAITHFUL · YELLOWSTONE at its foot. Camera shake.',
    anim: casa({ people: [tomas({ face: 'surprised', look: 'center' })], fx: [steam(0, 1), column(0.3, 1)],
      labels: [{ u0: 0.4, text: 'OLD FAITHFUL · YELLOWSTONE', at: W0, dy: -40, big: true }], shake: [{ u0: 0.3, u1: 0.6, a: 4 }],
      cam3: [{ u: 0, a: -35, r: 13, h: 2.2, ax: -3.4, ay: 2.5, az: 0 }, { u: 1, r: 15, h: 3.2, ay: 4.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:suspense_1', gain: 0.6 }, { u: 0.3, type: 'lib:boom_3', gain: 0.8 }, { u: 0.4, type: 'lib:pop_2' }] }) },
  { f: 0.9, direction: 'Close on the gourd: a branch of the boiling jet bends in through the window and lands right in Tomás\' mate, which overflows with steam. He holds it out, happy, he has not understood. Label GÉISER on the gourd.',
    anim: casa({ people: [tomas({ face: 'happy', look: 'center' })], fx: [intoMate(0, 1), { kind: 'bubbles', u0: 0.2, u1: 1, at: 'vos.mate', n: 6, r: 9, rise: 140, speed: 1 }],
      labels: [{ u0: 0.25, text: 'GÉISER', at: 'vos.mate', dy: -160, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: -18, r: 1.9, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_2' }, { u: 0.25, type: 'lib:bubble_1' }] }) });
say('Sale a unos noventa y cinco grados,', 'neutral',
  { f: 1, direction: 'At the foot of the geyser: the white column roars out of the hole in the grass, steam everywhere. A dial gauge pops up and its needle sweeps to 95 °C, twenty degrees past the mate mark. Camera low and close, slight push.',
    anim: casa({ people: [tomas({ face: 'worried', look: 'center' })], fx: [steam(0, 1, 30), column(0, 1)], gauge: { u0: 0.1, to: 95, max: 100, unit: ' °C' },
      labels: [{ u0: 0.55, text: '20 °C MÁS QUE EL MATE', xy: [520, 1150] }],
      cam3: [{ u: 0, a: -40, r: 6, h: 1.4, ax: GX, ay: 1.4, az: GZ }, { u: 1, r: 5, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:charge_1', gain: 0.6 }, { u: 0.55, type: 'lib:tik_tik_1' }] }) });
say('y salta hasta cuarenta y cinco metros: un edificio de quince pisos.', 'excited',
  { f: 1.3, direction: 'The camera cranes up along the white column, from the tiny house to the very top of the jet high in the sky. Label 45 M at the top; then a yellow counter runs 0 → 15 with the label PISOS. The little kitchen is a toy at the bottom.',
    anim: casa({ people: [tomas({ face: 'shock', look: null })], fx: [steam(0, 1, 30), column(0, 1), intoMate(0, 1)],
      labels: [{ u0: 0.3, text: '45 M', at: WTOP, dy: -40, big: true }],
      counter: { u0: 0.45, u1: 0.9, from: 0, to: 15, label: 'PISOS', lin: true },
      cam3: [{ u: 0, a: -30, r: 14, h: 2, ax: -3, ay: 2, az: 0 }, { u: 1, a: -30, r: 22, h: 6, ax: -3.6, ay: 9, az: 0, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:riser_1', gain: 0.7 }, { u: 0.3, type: 'lib:pop_2' }, { u: 0.9, type: 'lib:collect_1' }] }) });
say('Y entre mate y mate, tenés que esperar noventa minutos.', 'funny',
  { f: 1.3, direction: 'The jet is gone, only a thin wisp of steam over the hole. Tomás sits at the table holding the empty gourd out towards the window, bored, waiting. A yellow counter crawls 0 → 90 MIN with the label ENTRE MATE Y MATE. He yawns.',
    anim: casa({ people: [tomas({ face: 'bored', look: 'cam', mateEmpty: true }, [{ u: 0.6, face: 'sleepy' }])], fx: [{ kind: 'burst', u0: 0, u1: 1, at: G0, n: 8, speed: 0.6, secs: 1.6, colors: ['#ffffff'], dir: [0, 1.5, 0] }],
      counter: { u0: 0.1, u1: 0.9, from: 0, to: 90, unit: ' MIN', label: 'ENTRE MATE Y MATE', lin: true },
      cam3: [{ u: 0, a: -20, r: 4.2, h: 1.4, ax: -0.6, ay: 0.8, az: -0.7 }, { u: 1, r: 3.6, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:tik_tik_1' }, { u: 0.6, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
say('Lo más probable es que te quedes sin yerba, sin bombilla y con olor a huevo podrido.', 'funny',
  { f: 0.9, direction: 'Without warning the geyser erupts again straight into the gourd: the whole yerba blasts out in green flakes. Tomás\' face: shock. Label SIN YERBA. Small shake.',
    anim: casa({ people: [tomas({ face: 'shock', look: 'center' }, [{ u: 0.3, mateEmpty: true }])],
      fx: [intoMate(0.1, 1, 26), { kind: 'burst', u0: 0.25, u1: 1, at: 'vos.mate', n: 90, speed: 1.6, secs: 1.4, dir: [0, 1.2, 0.6] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.head', dy: -150 }], shake: [{ u0: 0.25, u1: 0.6, a: 3 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.4, h: 0.1, ax: 0, ay: -0.15, az: 0 }],
      sounds: [{ u: 0.1, type: 'lib:boom_2', gain: 0.7 }, { u: 0.25, type: 'lib:explosion_2', gain: 0.7 }] }) },
  { f: 0.9, direction: 'The bombilla shoots out of the gourd and rides the jet up like a rocket with a steam trail, high into the sky. Tomás looks up. Label SIN BOMBILLA.',
    anim: casa({ people: [tomas({ face: 'surprised', look: null, mateEmpty: true }, [{ u: 0.1, mateNoBomb: true }])],
      fx: [intoMate(0, 1, 26), { kind: 'rocket', u0: 0.1, u1: 1, at: 'vos.mate', h: 9 }],
      labels: [{ u0: 0.25, text: 'SIN BOMBILLA', xy: [520, 700] }],
      cam3: [{ u: 0, a: 4, r: 5.5, h: 1.3, ax: 0, ay: 1.4, az: -0.6 }, { u: 1, ay: 4.5, h: 2.0, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5' }, { u: 0.75, type: 'lib:metal_pipe_1', gain: 0.5 }] }) },
  { f: 1.2, direction: 'Close on Tomás, soaked and dripping: green stink lines rise from his head and shirt, he sniffs himself and pulls a disgusted face. Label OLOR A HUEVO PODRIDO (geyser water is full of sulphur).',
    anim: casa({ people: [tomas({ face: 'neutral', look: 'cam', mateEmpty: true, mateNoBomb: true }, [{ u: 0.3, face: 'disgusted', bow: 0.15 }, { u: 0.6, bow: 0, look: 'cam' }])],
      fx: [{ kind: 'wavy', u0: 0.15, u1: 1, at: 'vos.head' }, { kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 4, fall: 120 }],
      labels: [{ u0: 0.35, text: 'OLOR A HUEVO PODRIDO', at: 'vos.head', dy: -190, big: true }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.3, h: 0.05, ax: 0, ay: -0.1, az: 0 }, { u: 1, r: 2.0, dur: 1 }],
      sounds: [{ u: 0.3, type: 'lib:huh_cat_1', gain: 0.6 }, { u: 0.4, type: 'lib:vine_boom_1', gain: 0.7 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Tomás sits soaked with the empty gourd, stink lines over his head, the geyser steaming quietly by the window. Three labels: SIN YERBA, SIN BOMBILLA, HUEVO PODRIDO. Slow pull back.',
    anim: casa({ people: [tomas({ face: 'confused', look: 'cam', mateEmpty: true, mateNoBomb: true })], fx: [{ kind: 'wavy', u0: 0, u1: 1, at: 'vos.head' }, { kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 3, fall: 120 }, { kind: 'burst', u0: 0, u1: 1, at: G0, n: 8, speed: 0.6, secs: 1.6, colors: ['#ffffff'], dir: [0, 1.5, 0] }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN BOMBILLA', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'HUEVO PODRIDO', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -4, r: 3.2, h: 0.4, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 4.2, h: 0.9, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Cebar con un géiser', thumb: { lines: ['CEBAR CON', 'UN GÉISER'] },
  caption: '¿Sabías que para cebar mate lo recomendable es un termo y no el géiser Old Faithful de Yellowstone? 🧉♨️\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: mate is served from a termo, not from the Old Faithful geyser; real numbers (95 °C, 45 m = 15 floors, one eruption every 90 minutes, so 90 minutes between mates) and the result: no yerba, no bombilla, and a rotten-egg smell.',
    timeline: ['One sunny morning in the kitchen; the 90-minute wait is shown as one held shot with a counter.'],
    links: ['1 normal action -> 2 the geyser erupts by the window and arcs into the mate', '2 -> 3 its temperature', '3 -> 4 its height', '4 -> 5 its interval = the wait between mates', '5 -> 6 next eruption: consequences in three steps', '6 -> 7 result and call to action'],
    objects: ['termo: left hand all along', 'mate: right hand; full -> empty in 5 -> yerba blown out (6a) -> bombilla gone (6b)', 'geyser: a hole in the lawn by the left window from 2 to the end'],
    facts: ['NPS: Old Faithful water at the vent is about 95 °C (204 °F).', 'NPS: eruptions reach about 32–56 m high.', 'NPS: it erupts about every 90 minutes.', 'Geyser water smells of sulphur (hydrogen sulphide, "rotten eggs").', 'Mate water 70–80 °C; a building floor is about 3 m, 45 m ≈ 15 floors.'],
    places: { casita: 'the dollhouse kitchen on a lawn; the geyser hole in the grass outside the left window' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
