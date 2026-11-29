// Generator for docs/sabias/2026-11-29/2026-11-29_pava_sol.json — "¿Sabías que…?" type "recomendable": heat the mate water with a pava, not with the Sun.
// Facts (NASA / encyclopedias): the Sun is about 150 million km away; its light takes about 8 minutes to reach us; its surface is about 5,500 °C;
// mate water 70–80 °C (5,500 / 75 ≈ 73); stainless steel melts at about 1,400 °C.
// Run: node docs/sabias/2026-11-29/a_pava_sol.js
const fs = require('fs'), path = require('path');
const DAY = '2026-11-29', ID = DAY + '_pava_sol';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 }; const SUN = '#ffd84a';
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, sunDisc: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const beam = (u0, u1, w = 14) => ({ kind: 'stream', u0, u1, at: 'sun', to: 'vos.mate', color: SUN, glow: '#ffb000', w });
const UP = [80, -400]; // the gourd held up towards the sky
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para calentar el agua del mate lo recomendable es la pava', 'neutral',
  { f: 1.1, direction: 'Dollhouse kitchen in the morning sun: Tomás (short dark hair, light blue shirt) at the table pours hot water from the green termo into his gourd, a little steam. Label AGUA DE LA PAVA · 75 °C on the spout. High in the sky behind the house a big cartoon sun with turning rays (not yet noticed). Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])], fx: [{ kind: 'stream', u0: 0.25, u1: 0.85, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.4, text: 'AGUA DE LA PAVA · 75 °C', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.6, ax: 0, ay: 0.7, az: -0.6 }, { u: 1, r: 4.0, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.4, type: 'lib:pop_1' }] }) });
say('y no el Sol?', 'surprised',
  { f: 0.9, direction: 'Camera tilts up from the kitchen to the sky: the huge sun with its turning rays. Label EL SOL slams in under it.',
    anim: casa({ people: [tomas({ face: 'surprised', look: 'center' })], labels: [{ u0: 0.3, text: 'EL SOL', at: 'sun', dy: 170, big: true }],
      cam3: [{ u: 0, a: 15, r: 6, h: 1.6, ax: 0, ay: 1.2, az: -0.8 }, { u: 1, a: 22, r: 7, h: 1.2, ay: 9, az: -6, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_2' }, { u: 0.3, type: 'lib:vine_boom_1', gain: 0.8 }] }) },
  { f: 1, direction: 'Tomás lifts his gourd up to the sky with a happy face; a thick glowing yellow beam comes down from the sun straight into the mate. Label SOL → MATE over the gourd.',
    anim: casa({ people: [tomas({ face: 'happy', look: 'center' }, [{ u: 0.1, R: UP, dur: 0.2, face: 'starstruck' }])], fx: [beam(0.3, 1)],
      labels: [{ u0: 0.4, text: 'SOL → MATE', at: 'vos.mate', dy: -170 }],
      cam3: [{ u: 0, a: 20, r: 4.2, h: 1.0, ax: 0, ay: 1.2, az: -0.6 }, { u: 1, r: 3.6, dur: 1 }],
      sounds: [{ u: 0.3, type: 'lib:sonic_ring_1', gain: 0.5 }, { u: 0.4, type: 'lib:pop_2' }] }) });
say('El Sol está a ciento cincuenta millones de kilómetros,', 'neutral',
  { f: 1.1, direction: 'Wide from low behind the house: the beam stretches from the tiny kitchen all the way up to the sun. A yellow counter runs 0 → 150.000.000 with the label KM HASTA TU MATE. Camera slowly pulls back.',
    anim: casa({ people: [tomas({ R: UP, face: 'happy', look: 'center' })], fx: [beam(0, 1)],
      counter: { u0: 0.08, u1: 0.85, from: 0, to: 150000000, label: 'KM HASTA TU MATE' },
      cam3: [{ u: 0, a: 160, r: 9, h: 3, ax: -4, ay: 8, az: -14 }, { u: 1, r: 13, h: 4, dur: 1 }],
      sounds: [{ u: 0.08, type: 'lib:cash_3', gain: 0.6 }, { u: 0.85, type: 'lib:coin_2' }] }) });
say('así que el primer mate tarda ocho minutos en llegar.', 'funny',
  { f: 1.1, direction: 'Close on Tomás, arm up, still holding the gourd towards the sky, bored, waiting. A counter of minutes ticks 0 → 8 MIN with tick-tock. He blinks slowly.',
    anim: casa({ people: [tomas({ R: UP, face: 'bored', look: 'cam' })], fx: [beam(0, 1, 10)],
      counter: { u0: 0.05, u1: 0.85, from: 0, to: 8, unit: ' MIN', label: 'ESPERANDO EL PRIMER MATE', lin: true },
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0.1, ax: 0, ay: -0.1, az: 0 }, { u: 1, r: 2.3, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:tik_tik_1' }, { u: 0.85, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
say('Y llega a cinco mil quinientos grados,', 'surprised',
  { f: 1, direction: 'Back on the sun: its rays turn faster. A dial gauge pops up under it and the needle sweeps to 5.500 °C, deep in the red.',
    anim: casa({ people: [tomas({ R: UP, face: 'worried', look: 'center' })], gauge: { u0: 0.1, to: 5500, max: 6000, unit: ' °C' },
      cam3: [{ u: 0, on: 'sun', a: 20, r: 26, h: 0, ax: 0, ay: 0, az: 0 }, { u: 1, r: 22, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:charge_1', gain: 0.6 }, { u: 0.65, type: 'lib:tik_tik_1' }] }) });
say('setenta y tres veces más que el agua del mate.', 'excited',
  { f: 1, direction: 'Close on the gourd under the beam: the water boils violently, white bubbles jump out. Yellow counter 1 → 73 × with label VECES MÁS CALIENTE. Tomás starts to sweat.',
    anim: casa({ people: [tomas({ R: UP, face: 'worried', look: 'center' })], fx: [beam(0, 1), { kind: 'bubbles', u0: 0, u1: 1, at: 'vos.mate', n: 8, r: 9, rise: 160, speed: 1.2 }, { kind: 'sweat', u0: 0.2, u1: 1, at: 'vos.head' }],
      counter: { u0: 0.1, u1: 0.6, from: 1, to: 73, unit: '×', label: 'VECES MÁS CALIENTE', lin: true },
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 2.2, h: 0.3, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.9, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:bubble_1' }, { u: 0.1, type: 'lib:cash_3', gain: 0.5 }, { u: 0.6, type: 'lib:coin_2' }] }) });
say('Lo más probable es que te quedes sin agua, sin termo y sin cejas.', 'funny',
  { f: 0.9, direction: 'The water in the gourd flashes into a big white cloud of steam, the gourd is empty. Label SIN AGUA. Small shake.',
    anim: casa({ people: [tomas({ R: UP, face: 'shock', look: 'center' }, [{ u: 0.3, mateEmpty: true }])],
      fx: [beam(0, 1), { kind: 'burst', u0: 0.25, u1: 1, at: 'vos.mate', n: 60, speed: 1.2, secs: 1.3, colors: ['#ffffff', '#e6eef5', '#cfd8e0'], dir: [0, 1.4, 0.3] }],
      labels: [{ u0: 0.3, text: 'SIN AGUA', at: 'vos.mate', dy: -180 }], shake: [{ u0: 0.25, u1: 0.45, a: 3 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 2.4, h: 0.3, ax: 0, ay: 0.2, az: 0 }],
      sounds: [{ u: 0.25, type: 'hiss' }, { u: 0.3, type: 'lib:pop_1' }] }) },
  { f: 0.9, direction: 'The green steel termo in his left hand glows orange, sags and melts: silver drops fall on the tablecloth, then the termo is gone, his hand is empty. Label SIN TERMO · ACERO 1.400 °C.',
    anim: casa({ people: [tomas({ R: UP, termoColor: '#ff7a2a', face: 'shock', look: 'center', mateEmpty: true }, [{ u: 0.55, hold: 'mate' }])],
      fx: [beam(0, 1), { kind: 'drops', u0: 0.1, u1: 1, at: 'vos.L', n: 6, color: '#cfd3d8', size: 0.02, fall: 90 }],
      labels: [{ u0: 0.2, text: 'SIN TERMO · 1.400 °C', at: 'vos.L', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.L', a: -10, r: 2.2, h: 0.3, ax: 0, ay: 0.1, az: 0 }, { u: 1, r: 1.9, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:magical_healing_1', gain: 0.5 }, { u: 0.55, type: 'lib:glass_crack_2', gain: 0.6 }] }) },
  { f: 1.1, direction: 'Close on his face: a puff of grey smoke and a pop over his eyes, the eyebrows are gone, his face goes blank and cross-eyed, hair smoking. Label SIN CEJAS, big.',
    anim: casa({ people: [tomas({ R: UP, hold: 'mate', face: 'shock', look: 'cam', mateEmpty: true }, [{ u: 0.3, face: 'derp' }])],
      fx: [beam(0, 0.5), { kind: 'burst', u0: 0.28, u1: 1, at: 'vos.head', n: 40, speed: 0.8, secs: 1.2, colors: ['#4a4a4a', '#8a8a8a', '#cfcfcf'], dir: [0, 1, 0.4] }],
      labels: [{ u0: 0.35, text: 'SIN CEJAS', at: 'vos.head', dy: -170, big: true }], shake: [{ u0: 0.28, u1: 0.45, a: 4 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.1, h: 0, ax: 0, ay: -0.1, az: 0 }, { u: 1, r: 1.8, dur: 1 }],
      sounds: [{ u: 0.28, type: 'lib:explosion_2', gain: 0.6 }, { u: 0.4, type: 'lib:huh_cat_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Tomás sits with the empty gourd still held up to the sun, smoke over his head, no termo, no eyebrows. Three labels: SIN AGUA, SIN TERMO, SIN CEJAS. Slow pull back.',
    anim: casa({ people: [tomas({ R: UP, hold: 'mate', face: 'derp', look: 'cam', mateEmpty: true })], fx: [{ kind: 'sweat', u0: 0, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.05, text: 'SIN AGUA', at: 'vos.head', dy: -220 }, { u0: 0.12, text: 'SIN TERMO', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'SIN CEJAS', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -4, r: 3.2, h: 0.4, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 4.2, h: 0.9, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Calentar el agua con el Sol', thumb: { lines: ['CALENTAR EL MATE', 'CON EL SOL'] },
  caption: '¿Sabías que para calentar el agua del mate lo recomendable es la pava y no el Sol? 🧉☀️\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: mate water is heated with a pava, not with the Sun; real numbers (150 million km, 8 minutes of light, 5,500 °C, 73 times hotter, steel melts at 1,400 °C) and the result: no water, no termo, no eyebrows.',
    timeline: ['One sunny morning in the dollhouse kitchen; the sun stays in the sky the whole time.'],
    objects: ['termo: left hand until it melts in 7b', 'mate: right hand, held up to the sun from 2b; full -> steam (7a) -> empty'],
    facts: ['The Sun is about 150 million km from Earth (NASA).', 'Sunlight takes about 8 minutes to reach Earth.', 'The Sun\'s surface is about 5,500 °C (NASA).', 'Mate water 70–80 °C: 5,500 / 75 ≈ 73.', 'Stainless steel melts at about 1,400 °C.'],
    places: { casita: 'the dollhouse kitchen on a lawn with a big cartoon sun high in the sky behind it' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
