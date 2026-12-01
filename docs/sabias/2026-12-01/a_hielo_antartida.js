// Generator for docs/sabias/2026-12-01/2026-12-01_hielo_antartida.json — "¿Sabías que…?" type "recomendable": cebar with hot water, not with Antarctic ice.
// Facts (encyclopedias / NASA): the lowest temperature ever measured, about −89 °C, was in Antarctica (Vostok station, 1983);
// mate water 70–80 °C, so 75 − (−89) = 164 degrees colder; a metal bombilla (alpaca) at that cold sticks to a wet tongue.
// Mate culture: saying "gracias" means you do not want any more mate — with the tongue stuck you cannot say it, so they keep serving.
// Run: node docs/sabias/2026-12-01/a_hielo_antartida.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-01', ID = DAY + '_hielo_antartida';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  chola: { skin: '#efc6a2', hair: '#bdbdbd', hairStyle: 'bun', glasses: true, scarf: '#3f7fc9', shirt: '#f2a6b8', pants: '#5a4a6a' } };
const SEAT = { x: 0, z: -0.75 }; const ICE = '#e6f7ff'; const ICEC = ['#ffffff', '#dff3ff', '#bfe6ff'];
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const chola = (k0 = {}, extra = []) => ({ id: 'chola', look: look.chola, keys: [{ u: 0, px: 0.95, pz: -0.3, faceTo: 'vos', s: 540, hold: 'termo', termoColor: ICE, L: [-60, -260], R: [60, -240], face: 'happy', look: 'vos', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const icePour = (u0, u1, at = 'vos.spout') => ({ kind: 'stream', u0, u1, at, to: 'vos.mate', color: ICE, glow: '#9fdcff', w: 12 });
const iceChunks = (u0, u1, n = 20) => ({ kind: 'burst', u0, u1, at: 'vos.mate', n, speed: 0.6, secs: 1.0, colors: ICEC, dir: [0, 1, 0.3] });
const STUCK = { act: 'drink', face: 'pain', look: 'cam' }; // gourd up at the mouth, the tongue frozen to the bombilla
const camFace = (r = 2.4) => [{ u: 0, on: 'vos.head', a: 0, r, h: 0.05, ax: 0, ay: -0.15, az: 0 }, { u: 1, r: r - 0.3, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para cebar mate lo recomendable es agua caliente', 'neutral',
  { f: 1.1, direction: 'Dollhouse kitchen in the morning sun: Tomás (short dark hair, light blue shirt) at the table pours steaming water from the green termo into his gourd. Label AGUA CALIENTE · 75 °C on the spout. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])], fx: [{ kind: 'stream', u0: 0.25, u1: 0.85, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.4, text: 'AGUA CALIENTE · 75 °C', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.6, ax: 0, ay: 0.7, az: -0.6 }, { u: 1, r: 4.0, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.4, type: 'lib:pop_1' }] }) });
say('y no hielo de la Antártida?', 'surprised',
  { f: 1, direction: 'Record scratch: Tomás\' termo turns frosty white-blue. He tips it and instead of water a stream of ice chunks crashes into the gourd, white shards bounce out. Label HIELO DE LA ANTÁRTIDA slams in on the termo. His face: happy, he has not understood.',
    anim: casa({ people: [tomas({ termoColor: ICE, pour: 0.6, face: 'happy', look: 'center' })], fx: [icePour(0.1, 1), iceChunks(0.2, 1)],
      labels: [{ u0: 0.25, text: 'HIELO DE LA ANTÁRTIDA', at: 'vos.spout', dy: -80, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: 12, r: 2.0, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.2, type: 'lib:glass_crack_1', gain: 0.6 }, { u: 0.3, type: 'lib:pop_2' }] }) });
say('Allá se midieron ochenta y nueve grados bajo cero,', 'neutral',
  { f: 1.1, direction: 'Close on the frosty termo in Tomás\' hand, white sparkles of frost around it. A yellow counter drops from 75 to -89 °C with the label EL TERMO, AHORA. Label RÉCORD MUNDIAL · ANTÁRTIDA pops over the spout. Tomás starts to shiver.',
    anim: casa({ people: [tomas({ termoColor: ICE, face: 'worried', look: 'center', hshake: 0.05 })], fx: [{ kind: 'sparkle', u0: 0, u1: 1, at: 'vos.spout' }],
      counter: { u0: 0.12, u1: 0.8, from: 75, to: -89, unit: '°C', label: 'EL TERMO, AHORA', lin: true },
      labels: [{ u0: 0.3, text: 'RÉCORD MUNDIAL · ANTÁRTIDA', at: 'vos.spout', dy: -90 }],
      cam3: [{ u: 0, on: 'vos.spout', a: 10, r: 2.0, h: 0.2, ax: 0, ay: 0, az: 0 }, { u: 1, r: 1.7, dur: 1 }],
      sounds: [{ u: 0.12, type: 'lib:charge_1', gain: 0.6 }, { u: 0.3, type: 'lib:pop_1' }, { u: 0.7, type: 'lib:tik_tik_1' }] }) });
say('ciento sesenta y cuatro grados menos que el agua del mate.', 'excited',
  { f: 1, direction: 'On Tomás\' face: his teeth chatter, his head shakes from the cold, frost drops fall from his hair. A counter jumps to 164 °C with the label MÁS FRÍO QUE EL MATE.',
    anim: casa({ people: [tomas({ termoColor: ICE, face: 'scared', look: 'cam', hshake: 0.08 })], fx: [{ kind: 'drops', u0: 0.1, u1: 1, at: 'vos.head', n: 4, color: '#dff3ff', fall: 100 }],
      counter: { u0: 0.1, u1: 0.6, from: 0, to: 164, unit: '°C', label: 'MÁS FRÍO QUE EL MATE' },
      cam3: camFace(2.6), sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.6 }, { u: 0.6, type: 'lib:coin_2' }] }) });
say('La yerba se congela en un bloque verde,', 'surprised',
  { f: 1, direction: 'Extreme close on the gourd: the wet yerba turns hard and white-green, ice crystals grow over the rim, the bombilla is stuck in a block of ice. Label YERBA CONGELADA. Crackling ice sound.',
    anim: casa({ people: [tomas({ termoColor: ICE, face: 'shock', look: null })], fx: [{ kind: 'sparkle', u0: 0, u1: 1, at: 'vos.mate' }, iceChunks(0.1, 0.6, 10)],
      labels: [{ u0: 0.25, text: 'YERBA CONGELADA', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: -10, r: 1.6, h: 0.3, ax: 0, ay: 0.15, az: 0 }, { u: 1, r: 1.3, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:glass_crack_2', gain: 0.6 }, { u: 0.25, type: 'lib:pop_1' }] }) });
say('y tu lengua queda pegada a la bombilla de alpaca.', 'funny',
  { f: 1.2, direction: 'Tomás sips anyway: the gourd goes up to his mouth and stays there. His tongue is frozen to the metal bombilla; he pulls his head back, shakes it, the gourd follows him. Label LENGUA PEGADA. Small camera shake.',
    anim: casa({ people: [tomas({ termoColor: ICE, face: 'sip', act: 'drink', look: 'cam' }, [{ u: 0.3, face: 'pain', hshake: 0.25, jump: 0.03 }])], fx: [{ kind: 'sweat', u0: 0.35, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.35, text: 'LENGUA PEGADA', at: 'vos.head', dy: -170, big: true }], shake: [{ u0: 0.3, u1: 0.55, a: 3 }],
      cam3: camFace(2.3), sounds: [{ u: 0.3, type: 'lib:huh_cat_1', gain: 0.6 }, { u: 0.4, type: 'lib:metal_pipe_1', gain: 0.4 }] }) });
say('Y como no podés decir gracias, te siguen cebando hasta marzo.', 'funny',
  { f: 1, direction: 'Wider: grandma Chola (grey bun, glasses, pink blouse, blue scarf) stands next to him with the frosty termo and pours ice into his gourd again and again; Tomás, the mate still stuck to his mouth, tries to say "gracias" but only mumbles and shakes his head. Label GRACIAS ✘.',
    anim: casa({ people: [tomas({ termoColor: ICE, ...STUCK, hold: 'mate', hshake: 0.3 }), chola({ pour: 0.6, face: 'happy' })], fx: [icePour(0.1, 1, 'chola.spout'), iceChunks(0.2, 1, 12)],
      labels: [{ u0: 0.25, text: 'GRACIAS ✘', at: 'vos.head', dy: -180, big: true }],
      cam3: [{ u: 0, a: 25, r: 3.6, h: 1.4, ax: 0.4, ay: 0.8, az: -0.6 }, { u: 1, r: 3.1, dur: 1 }],
      sounds: [{ u: 0.1, type: 'pour' }, { u: 0.25, type: 'buzz' }, { u: 0.5, type: 'lib:glass_crack_1', gain: 0.4 }] }) },
  { f: 1, direction: 'Time-lapse feel: Chola keeps pouring, a yellow counter races 1 → 9.000 with the label MATES CEBADOS, then the label HASTA MARZO. Tomás, still stuck, gives up and goes dizzy.',
    anim: casa({ people: [tomas({ termoColor: ICE, ...STUCK, hold: 'mate', face: 'dizzy' }), chola({ pour: 0.6, face: 'proud' })], fx: [icePour(0, 1, 'chola.spout'), { kind: 'stars', u0: 0.4, u1: 1, at: 'vos.head' }],
      counter: { u0: 0.05, u1: 0.75, from: 1, to: 9000, label: 'MATES CEBADOS' }, labels: [{ u0: 0.6, text: 'HASTA MARZO', xy: [520, 600], big: true }],
      cam3: [{ u: 0, a: 15, r: 3.4, h: 1.2, ax: 0.3, ay: 0.8, az: -0.6 }, { u: 1, a: 25, r: 3.0, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:cash_3', gain: 0.6 }, { u: 0.6, type: 'lib:vine_boom_1', gain: 0.7 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Close on Tomás, the frozen gourd still stuck to his tongue, frost on his hair, looking into the camera helplessly while Chola smiles behind him with the termo ready. Labels SIN YERBA and SIN LENGUA. Slow push-in.',
    anim: casa({ people: [tomas({ termoColor: ICE, ...STUCK, hold: 'mate', face: 'sad' }), chola({ face: 'happy', look: 'cam' })], fx: [{ kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 3, color: '#dff3ff', fall: 100 }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'vos.head', dy: -230 }, { u0: 0.15, text: 'SIN LENGUA', at: 'vos.L', dy: 60 }],
      cam3: camFace(2.8), sounds: [{ u: 0.05, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Cebar con hielo antártico', thumb: { lines: ['MATE CON HIELO', 'DE LA ANTÁRTIDA'] },
  caption: '¿Sabías que para cebar mate lo recomendable es agua caliente y no hielo de la Antártida? 🧉🧊\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: mate is made with hot water, not Antarctic ice; −89 °C, 164 degrees colder than mate water; the yerba freezes, the tongue sticks to the bombilla, and since you cannot say "gracias" grandma keeps serving until March.',
    timeline: ['One sunny morning in the dollhouse kitchen; the last shot is a time-lapse.'],
    objects: ['termo: green in 1, frosty white-blue from 2 on', 'mate: full -> ice -> frozen yerba (5) -> stuck to his mouth from 6 to the end', 'Chola enters in 7 with a frosty termo'],
    facts: ['The lowest temperature ever measured, about −89 °C, was in Antarctica (Vostok, 1983).', 'Mate water is best at 70–80 °C; 75 − (−89) = 164.', 'Wet tongues stick to very cold metal.', 'In mate etiquette "gracias" means you do not want more.'],
    places: { casita: 'the dollhouse kitchen on a lawn, sunny morning' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers', chola: 'abuela Chola: grey bun, glasses, pink blouse, blue scarf' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
