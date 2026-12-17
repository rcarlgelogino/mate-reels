// Generator for docs/sabias/2026-12-17/2026-12-17_glaciar_perito_moreno.json — "¿Sabías que…?" type "recomendable":
// "¿Sabías que para enfriar el agua del mate lo recomendable es un chorrito de agua fría, y no un pedazo del glaciar Perito Moreno?"
// Facts kept true: Perito Moreno (Santa Cruz) covers about 250 km² (Wikipedia), the city of Buenos Aires about 203 km²; glacier ice is at about 0 °C,
// mate water 75 °C (75 - 0 = 75); when it calves the falling ice sounds like thunder (the famous "ruptura" draws tourists from all over the world).
// Run: node docs/sabias/2026-12-17/a_glaciar_perito_moreno.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-17', ID = DAY + '_glaciar_perito_moreno';
const LOOK = { skin: '#f3d2b4', hair: '#2e2018', hairStyle: 'short', glasses: true, shirt: '#3f7a5a', pants: '#d8c39a', scarf: '#e9e2d0' };
const SEAT = { x: 0, z: -0.75 };
const ICE = ['#ffffff', '#e4f5ff', '#bfe3f7', '#9fd2ef'], YERBA = ['#6f8f2a', '#8aa83a', '#4f6a1e'];
const lucho = (k0 = {}, extra = []) => ({ id: 'lucho', look: LOOK, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
// tourists stand behind Lucho inside the kitchen, facing the camera, pointing at his mate
const TOUR = [
  { id: 't1', px: -1.25, pz: -1.65, look: { skin: '#f6dcc4', hair: '#d9b25a', hairStyle: 'ponytail', hat: 'cap', hatColor: '#e5483a', shirt: '#f2a922', pants: '#3b5b9a', size: 'woman' } },
  { id: 't2', px: -0.55, pz: -1.85, look: { skin: '#e9b98f', hair: '#2a1a10', hairStyle: 'short', glasses: true, shirt: '#ffffff', pants: '#4a4a4a', size: 'tall' } },
  { id: 't3', px: 0.6, pz: -1.85, look: { skin: '#c89070', hair: '#1a1410', hairStyle: 'bun', shirt: '#d43a7a', pants: '#2b2b2b', size: 'woman' } },
  { id: 't4', px: 1.3, pz: -1.6, look: { skin: '#f6d7bb', hair: '#8a6a4a', hairStyle: 'short', hat: 'cap', hatColor: '#2a6ad4', shirt: '#8fc3ea', pants: '#d8c39a', size: 'big' } }];
const tourists = (k = {}) => TOUR.map((t, i) => ({ id: t.id, look: t.look, keys: [{ u: 0, px: t.px, pz: t.pz, faceTo: 'center', pose: 'point', R: 'lucho.mate', face: i % 2 ? 'starstruck' : 'happy', look: 'lucho', ...k }] }));
const SIGN = { id: 'cartel', kind: 'sign', keys: [{ u: 0, px: 2.9, py: 0, pz: 0.6, text: 'EL CALAFATE|SANTA CRUZ', w: 1.3 }] };
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [SIGN], fx: [], sounds: [], ...o });
const iceFall = (u0, u1, n = 40) => ({ kind: 'debris', u0, u1, at: [0, 7, -0.4], n, speed: 1.5, dir: [0, -2, 0], spread: [3.2, 2.5, 2.4], secs: 1.6, colors: ICE });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para enfriar el agua del mate lo recomendable es un chorrito de agua fría,', 'neutral',
  { f: 1, direction: 'Wide dollhouse kitchen in the sun: Lucho (short dark hair, glasses, green shirt) sits behind the table with termo and gourd. Steam pours out of the termo; a dial gauge on the spout runs to 95 °C: the water went too far. Label AGUA PASADA · 95 °C. He looks worried. Camera high front, slow push-in.',
    anim: casa({ people: [lucho({ face: 'worried', look: 'center' })], gauge: { u0: 0.1, to: 95, max: 100, unit: ' °C' },
      fx: [{ kind: 'puff', u0: 0.15, u1: 1, at: 'lucho.spout', n: 4, size: 0.12, rise: 0.6, color: '#ffffff' }],
      labels: [{ u0: 0.35, text: 'AGUA PASADA · 95 °C', at: 'lucho.spout', dy: -80 }],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.5, ax: 0, ay: 0.7, az: -0.7, shot: 'wide' }, { u: 1, r: 4.0, h: 2.2, dur: 1 }],
      sounds: [{ u: 0.1, type: 'hiss' }, { u: 0.35, type: 'lib:pop_1' }] }) },
  { f: 1, direction: 'Insert on the gourd: Lucho tips a little cold water in, a thin pale-blue stream. A yellow counter drops from 95 to 75 °C. Label CHORRITO DE AGUA FRÍA. He smiles, relieved.',
    anim: casa({ people: [lucho({ termoColor: '#9fd2ef', face: 'happy', look: null }, [{ u: 0.1, pour: 0.5, dur: 0.12 }, { u: 0.8, pour: 0, dur: 0.1 }])],
      fx: [{ kind: 'stream', u0: 0.2, u1: 0.75, at: 'lucho.spout', to: 'lucho.mate', color: '#cfeeff', w: 4 }],
      counter: { u0: 0.2, u1: 0.75, from: 95, to: 75, unit: ' °C', label: 'AGUA DEL MATE', lin: true },
      labels: [{ u0: 0.3, text: 'CHORRITO DE AGUA FRÍA', at: 'lucho.spout', dy: -80 }],
      cam3: [{ u: 0, on: 'lucho.mate', a: 10, r: 1.9, h: 0.3, ax: 0, ay: 0.15, az: 0, shot: 'insert' }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.2, type: 'pour' }, { u: 0.78, type: 'ding' }] }) });
say('y no un pedazo del glaciar Perito Moreno?', 'surprised',
  { f: 1, direction: 'Wide from outside, low: a shadow, then huge white and pale-blue blocks of ice rain down from the sky onto the lawn and the kitchen roofline. Label GLACIAR PERITO MORENO slams in. The wooden sign EL CALAFATE · SANTA CRUZ stands on the lawn. Camera shake.',
    anim: casa({ people: [lucho({ face: 'surprised', look: null })], fx: [iceFall(0.15, 1, 50)],
      labels: [{ u0: 0.35, text: 'GLACIAR PERITO MORENO', xy: [520, 560], big: true }], shake: [{ u0: 0.3, u1: 0.55, a: 3 }],
      cam3: [{ u: 0, a: 22, r: 8, h: 1.6, ax: 0.6, ay: 1.6, az: -0.6, shot: 'wide' }, { u: 1, r: 7.2, h: 2.2, ay: 2.4, dur: 1 }],
      sounds: [{ u: 0.12, type: 'lib:whoosh_2' }, { u: 0.32, type: 'lib:boom_3', gain: 0.8 }, { u: 0.35, type: 'lib:pop_2' }] }) },
  { f: 0.9, direction: 'Close on the gourd: now Lucho\'s termo is white with frost, and out of its spout he pours ice: a pale stream with ice cubes tumbling into the gourd. Label HIELO DE GLACIAR. He is happy, he has not understood.',
    anim: casa({ people: [lucho({ termoColor: '#e4f5ff', pour: 0.6, face: 'happy', look: 'center' })],
      fx: [{ kind: 'stream', u0: 0, u1: 1, at: 'lucho.spout', to: 'lucho.mate', color: '#e4f5ff', w: 9 }, { kind: 'burst', u0: 0.1, u1: 1, at: 'lucho.spout', n: 20, speed: 0.4, secs: 1, colors: ICE, dir: [0, -0.4, 0] }],
      labels: [{ u0: 0.25, text: 'HIELO DE GLACIAR', at: 'lucho.spout', dy: -70 }],
      cam3: [{ u: 0, on: 'lucho.mate', a: -10, r: 1.8, h: 0.35, ax: 0, ay: 0.2, az: 0, shot: 'insert' }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'clink' }, { u: 0.35, type: 'clink' }, { u: 0.6, type: 'clink' }] }) });
say('Es más grande que toda la ciudad de Buenos Aires.', 'excited',
  { f: 1.1, direction: 'A raised 3D map of Argentina on the sea, covered with tiny gourds. Down in the far south, in Santa Cruz, label PERITO MORENO · 250 KM²; up by the Río de la Plata, label CIUDAD DE BS. AS. · 203 KM². Camera high, slowly sinking towards the south.',
    anim: { world: 'mapa', light: 'sun', people: [], props: [], fx: [], sounds: [], agent: [{ u: 0, ak: 0 }],
      labels: [{ u0: 0.15, text: 'PERITO MORENO · 250 KM²', xy: [520, 1150], big: true }, { u0: 0.5, text: 'CIUDAD DE BS. AS. · 203 KM²', xy: [520, 560] }],
      cam3: [{ u: 0, a: 0, r: 26, h: 38, ax: -0.5, ay: 0, az: -1 }, { u: 1, r: 22, h: 32, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:vine_boom_1', gain: 0.8 }, { u: 0.5, type: 'lib:pop_2' }] } });
say('Y el hielo está a cero grados: setenta y cinco menos que tu mate.', 'neutral',
  { f: 1.1, direction: 'Insert on the gourd, full of ice cubes, frost sparkles on the rim. A yellow counter runs from 75 down to 0 °C with the label AGUA DEL MATE. Lucho shivers.',
    anim: casa({ people: [lucho({ termoColor: '#e4f5ff', face: 'scared', look: null }, [{ u: 0.3, hshake: 1 }])],
      fx: [{ kind: 'sparkle', u0: 0.1, u1: 1, at: 'lucho.mate', size: 0.07 }, { kind: 'burst', u0: 0, u1: 0.4, at: 'lucho.mate', n: 10, speed: 0.15, secs: 0.6, colors: ICE, dir: [0, 0.3, 0] }],
      counter: { u0: 0.15, u1: 0.8, from: 75, to: 0, unit: ' °C', label: 'AGUA DEL MATE', lin: true },
      cam3: [{ u: 0, on: 'lucho.mate', a: 8, r: 1.9, h: 0.3, ax: 0, ay: 0.15, az: 0, shot: 'insert' }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:glass_crack_1', gain: 0.5 }, { u: 0.8, type: 'lib:disappointed_1', gain: 0.5 }] }) });
say('Y cuando se desprende un pedazo, suena como un trueno.', 'excited',
  { f: 0.9, direction: 'Full shot of Lucho at the table: a crack and a rumble from above, he looks up, terrified. A few small ice pieces drop around him. Hold, then a quick push-in.',
    anim: casa({ people: [lucho({ termoColor: '#e4f5ff', face: 'scared', look: null })], fx: [iceFall(0.2, 1, 12)],
      cam3: [{ u: 0, a: 6, r: 3.6, h: 1.4, ax: 0, ay: 0.8, az: -0.75, shot: 'full' }, { u: 0.55, r: 3.6 }, { u: 0.8, r: 3.0, dur: 0.25 }],
      sounds: [{ u: 0.1, type: 'lib:glass_crack_2', gain: 0.7 }, { u: 0.5, type: 'lib:suspense_1', gain: 0.6 }] }) },
  { f: 1, direction: 'Wide: a storm of ice blocks crashes down right onto the table, a thunder boom, the kitchen floods with icy water. Big camera shake.',
    anim: casa({ people: [lucho({ termoColor: '#e4f5ff', face: 'scream', look: 'cam' })], fx: [iceFall(0, 1, 70), { kind: 'flood', u0: 0.2, u1: 0.7, hold: 1, h: 0.3, w: 7, d: 6, x: 0, z: -0.4 }],
      shake: [{ u0: 0.15, u1: 0.6, a: 6 }],
      cam3: [{ u: 0, a: 12, r: 6.5, h: 3.2, ax: 0, ay: 0.8, az: -0.6, shot: 'wide' }, { u: 1, r: 7.2, h: 3.6, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:explosion_1', gain: 0.8 }, { u: 0.2, type: 'lib:boom_2', gain: 0.8 }] }) });
say('Lo más probable es que te quedes sin yerba, sin bombilla y con cien turistas sacándote fotos.', 'funny',
  { f: 0.9, direction: 'Close on the gourd: a block of ice lands in it, yerba and ice splinters explode upwards. Label SIN YERBA. Lucho leans back.',
    anim: casa({ people: [lucho({ termoColor: '#e4f5ff', face: 'shock', look: 'center' }, [{ u: 0.3, mateEmpty: true }])],
      fx: [{ kind: 'burst', u0: 0.25, u1: 1, at: 'lucho.mate', n: 70, speed: 1.5, secs: 1.3, colors: [...YERBA, ...ICE], dir: [0, 1.3, 0.5] }, { kind: 'flood', u0: 0, u1: 0.01, hold: 1, h: 0.3, w: 7, d: 6, x: 0, z: -0.4 }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'lucho.head', dy: -150 }], shake: [{ u0: 0.25, u1: 0.45, a: 3 }],
      cam3: [{ u: 0, on: 'lucho.head', a: 0, r: 2.4, h: 0.1, ax: 0, ay: -0.15, az: 0, shot: 'medium' }],
      sounds: [{ u: 0.25, type: 'lib:explosion_2', gain: 0.7 }] }) },
  { f: 0.8, direction: 'The bombilla, frozen into a chunk of ice, shoots up out of the gourd like a rocket. Lucho looks up. Label SIN BOMBILLA.',
    anim: casa({ people: [lucho({ termoColor: '#e4f5ff', face: 'surprised', look: null, mateEmpty: true }, [{ u: 0.1, mateNoBomb: true }])],
      fx: [{ kind: 'rocket', u0: 0.1, u1: 1, at: 'lucho.mate', h: 9 }, { kind: 'flood', u0: 0, u1: 0.01, hold: 1, h: 0.3, w: 7, d: 6, x: 0, z: -0.4 }],
      labels: [{ u0: 0.25, text: 'SIN BOMBILLA', xy: [520, 700] }],
      cam3: [{ u: 0, a: 4, r: 5.2, h: 1.3, ax: 0, ay: 1.4, az: -0.6 }, { u: 1, ay: 4.5, h: 2.0, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5' }, { u: 0.8, type: 'lib:metal_pipe_1', gain: 0.5 }] }) },
  { f: 1.3, direction: 'Wide: the kitchen is suddenly crammed with tourists in caps and sunglasses standing behind Lucho, all pointing at his frozen gourd; camera flashes pop on their hands, shutter clicks. Label CON 100 TURISTAS. Lucho sits soaked in the icy water, dizzy.',
    anim: casa({ people: [lucho({ termoColor: '#e4f5ff', face: 'dizzy', look: null, mateEmpty: true, mateNoBomb: true }), ...tourists()],
      fx: [{ kind: 'flood', u0: 0, u1: 0.01, hold: 1, h: 0.3, w: 7, d: 6, x: 0, z: -0.4 }, ...TOUR.map((t, i) => ({ kind: 'sparkle', u0: 0.15 + i * 0.15, u1: 0.3 + i * 0.15, at: t.id + '.R', size: 0.18 }))],
      labels: [{ u0: 0.2, text: 'CON 100 TURISTAS', xy: [520, 600], big: true }],
      cam3: [{ u: 0, a: 4, r: 5.4, h: 2.0, ax: 0, ay: 0.9, az: -1.1, shot: 'wide' }, { u: 1, r: 4.8, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:camera_shutter_1' }, { u: 0.3, type: 'lib:camera_shutter_1' }, { u: 0.45, type: 'lib:camera_shutter_1' }, { u: 0.6, type: 'lib:camera_shutter_1' }, { u: 0.2, type: 'lib:pop_2' }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Close on Lucho in the flooded kitchen, the empty frozen gourd in his hand, tourists still pointing behind him. Three labels around him: SIN YERBA, SIN BOMBILLA, CON 100 TURISTAS. One more flash. Slow push-in.',
    anim: casa({ people: [lucho({ termoColor: '#e4f5ff', face: 'cry', look: 'cam', mateEmpty: true, mateNoBomb: true }), ...tourists()],
      fx: [{ kind: 'flood', u0: 0, u1: 0.01, hold: 1, h: 0.3, w: 7, d: 6, x: 0, z: -0.4 }, { kind: 'sparkle', u0: 0.5, u1: 0.65, at: 't2.R', size: 0.18 }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'lucho.head', dy: -230 }, { u0: 0.12, text: 'SIN BOMBILLA', at: 'lucho.L', dy: 40 }, { u0: 0.19, text: 'CON 100 TURISTAS', at: 'lucho.R', dy: 120 }],
      cam3: [{ u: 0, on: 'lucho.head', a: -4, r: 3.6, h: 0.4, ax: 0, ay: -0.25, az: 0, shot: 'medium' }, { u: 1, r: 3.0, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.5, type: 'lib:camera_shutter_1' }, { u: 0.7, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Enfriar el mate con un glaciar', thumb: { lines: ['AGUA PASADA?', 'PERITO MORENO'] },
  caption: '¿Sabías que para enfriar el agua del mate lo recomendable es un chorrito de agua fría y no un pedazo del glaciar Perito Moreno? 🧉🧊\nSeguime para más datos de mate.', hashtags: ['#mate', '#peritomoreno', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: when the mate water is too hot you add a splash of cold water, not a piece of the Perito Moreno glacier; real numbers (bigger than the city of Buenos Aires, ice at 0 °C) and the result: no yerba, no bombilla, a hundred tourists photographing your mate.',
    timeline: ['One sunny morning in the kitchen, one continuous moment except the map cut-away (an illustration of the number).'],
    links: ['1 water too hot -> splash of cold water', '2 the absurd alternative: glacier ice rains down and he pours ice into the gourd', '3 its size on the map', '4 its temperature in the gourd', '5 a piece breaks off with thunder and crashes into the kitchen', '6 consequence in three steps', '7 call to action'],
    objects: ['termo: left hand; hot -> pale blue (cold water) -> frosted white (ice) from 2b on', 'mate: right hand; full -> ice -> yerba blown out (6a) -> bombilla gone (6b)', 'flood: from 5b to the end', 'tourists: appear in 6c, stay to the end'],
    facts: ['Perito Moreno glacier (Santa Cruz) covers about 250 km².', 'The city of Buenos Aires covers about 203 km².', 'Glacier ice is at about 0 °C; mate water is best around 75 °C.', 'Its calving (the "ruptura") sounds like thunder and draws tourists from all over the world.'],
    places: { casita: 'the dollhouse kitchen on a lawn with a sign EL CALAFATE · SANTA CRUZ', mapa: 'Argentina as a raised map' } },
  cast: { lucho: 'Lucho, about 28, short dark hair, glasses, green shirt, beige trousers', t1: 'tourist', t2: 'tourist', t3: 'tourist', t4: 'tourist' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
