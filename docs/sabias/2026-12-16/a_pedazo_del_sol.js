// Generator for docs/sabias/2026-12-16/2026-12-16_pedazo_del_sol.json — "¿Sabías que…?" type "recomendable":
// "¿Sabías que para cebar mate lo recomendable es agua a setenta y cinco grados, y no un pedazo del Sol?"
// A glowing stream comes down from the cartoon sun into the termo, the termo glows and pours sun into the gourd.
// Real numbers: the Sun's visible surface (photosphere) is about 5,500 °C (NASA); 5,500 / 75 ≈ 73, "más de setenta veces";
// stainless steel (the termo) melts at about 1,400-1,500 °C, "unos mil cuatrocientos". Result: no termo, no yerba, no eyebrows.
// Run: node docs/sabias/2026-12-16/a_pedazo_del_sol.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-16', ID = DAY + '_pedazo_del_sol';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 }; const SUN = '#ffd84a', SUNGLOW = '#ffb000';
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, sunDisc: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const sunPour = (u0, u1, w = 9) => ({ kind: 'stream', u0, u1, at: 'vos.spout', to: 'vos.mate', color: SUN, glow: SUNGLOW, w });
const sunGlow = (u0, u1) => ({ kind: 'sparks', u0, u1, at: 'vos.mate', n: 10, speed: 0.5, size: 0.015, color: '#ffc21a' });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way
say('¿Sabías que para cebar mate lo recomendable es agua a setenta y cinco grados,', 'neutral',
  { f: 1.1, direction: 'Wide dollhouse kitchen on a bright summer morning: tiled floor, cream walls, shelf with yerba packs, round table with a white cloth. Tomás (short dark hair, light blue shirt) sits behind the table facing us, green termo in the left hand, gourd in the right, and pours a thin stream of water into the mate. Label AGUA · 75 °C on the spout. High in the sky behind the house hangs a big cartoon sun with turning rays. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])],
      fx: [{ kind: 'stream', u0: 0.25, u1: 0.85, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.4, text: 'AGUA · 75 °C', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.8, h: 2.6, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 1, r: 4.1, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.4, type: 'lib:pop_1' }] }) });
// 2 — the absurd alternative
say('y no un pedazo del Sol?', 'surprised',
  { f: 1, direction: 'Camera tilts up from the kitchen to the sky: from the cartoon sun a thick glowing yellow beam of liquid sun comes down, straight into the open termo in Tomás\' hand. Label EL SOL slams in next to the sun.',
    anim: casa({ people: [tomas({ face: 'surprised', look: 'center' })],
      fx: [{ kind: 'stream', u0: 0.15, u1: 1, at: 'sun', to: 'vos.spout', color: SUN, glow: SUNGLOW, w: 22 }],
      labels: [{ u0: 0.3, text: 'EL SOL', at: 'sun', dy: 170, big: true }],
      cam3: [{ u: 0, a: 18, r: 7, h: 1.4, ax: 0, ay: 1.2, az: -0.8, shot: 'wide' }, { u: 1, a: 22, r: 8, h: 1.2, ay: 8, az: -6, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5' }, { u: 0.3, type: 'lib:vine_boom_1', gain: 0.9 }] }) },
  { f: 0.9, direction: 'Insert on the gourd: now the termo glows yellow-orange and Tomás pours a thick glowing stream of sun into the mate; golden sparks jump out of the yerba. He smiles, he has not understood. Label SOL on the termo.',
    anim: casa({ people: [tomas({ termoColor: SUN, pour: 0.6, face: 'happy', look: null })], fx: [sunPour(0, 1), sunGlow(0.2, 1)],
      labels: [{ u0: 0.2, text: 'SOL', at: 'vos.spout', dy: -60 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 12, r: 1.8, h: 0.35, ax: 0, ay: 0.2, az: 0, shot: 'insert' }, { u: 0.4, r: 1.8 }, { u: 0.65, r: 1.55, dur: 0.25 }],
      sounds: [{ u: 0.05, type: 'lib:sonic_ring_1', gain: 0.5 }, { u: 0.2, type: 'lib:pop_1' }] }) });
// 3 — real number: temperature
say('La superficie del Sol está a unos cinco mil quinientos grados,', 'neutral',
  { f: 1.1, direction: 'Up at the sun: the rays turn, a dial gauge pops up over the sky and its needle sweeps deep into the red: 5.500 °C. Label SUPERFICIE DEL SOL.',
    anim: casa({ people: [tomas({ termoColor: SUN, face: 'worried', look: 'center' })],
      gauge: { u0: 0.1, to: 5500, max: 6000, unit: ' °C' }, labels: [{ u0: 0.25, text: 'SUPERFICIE DEL SOL', at: 'sun', dy: 180 }],
      cam3: [{ u: 0, on: 'sun', a: 20, r: 26, h: -4, ax: 0, ay: 0, az: 0 }, { u: 1, r: 22, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:charge_1', gain: 0.6 }, { u: 0.6, type: 'lib:tik_tik_1' }] }) });
// 4 — the comparison
say('más de setenta veces más caliente que el agua del mate.', 'excited',
  { f: 1, direction: 'Back in the kitchen, full shot: Tomás holds the glowing gourd, the sun still pours into the termo; a yellow counter runs from 1 to 73 with the label VECES EL AGUA DEL MATE. He starts to sweat.',
    anim: casa({ people: [tomas({ termoColor: SUN, face: 'worried', look: 'center' })],
      fx: [sunGlow(0, 1), { kind: 'sweat', u0: 0.3, u1: 1, at: 'vos.head' }],
      counter: { u0: 0.1, u1: 0.7, from: 1, to: 73, unit: '×', label: 'VECES EL AGUA DEL MATE', lin: true },
      cam3: [{ u: 0, a: 6, r: 3.6, h: 1.6, ax: 0, ay: 0.7, az: -0.6, shot: 'full' }, { u: 1, r: 3.2, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.6 }, { u: 0.7, type: 'lib:coin_2' }] }) });
// 5 — the gag: blowing does not help
say('Y por más que soples la bombilla, no se enfría.', 'funny',
  { f: 1.1, direction: 'Close on Tomás: he lifts the gourd to his mouth and blows hard on it; a small cartoon puff, and golden sparks fly right back into his face. Annoyed look to camera.',
    anim: casa({ people: [tomas({ termoColor: SUN, face: 'sip', act: 'drink', look: 'center' }, [{ u: 0.55, act: null, face: 'angry', look: 'cam' }])],
      fx: [{ kind: 'puff', u0: 0.2, u1: 0.6, at: 'vos.mate', size: 0.12, n: 3 }, { kind: 'sparks', u0: 0.3, u1: 1, at: 'vos.mate', n: 16, speed: 0.8, size: 0.02, color: '#ffc21a' }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 1, r: 2.3, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:whoosh_2' }, { u: 0.55, type: 'lib:huh_cat_1', gain: 0.6 }] }) });
// 6 — real number: the termo melts
say('Y el termo de acero se derrite a unos mil cuatrocientos.', 'surprised',
  { f: 1, direction: 'Insert on the termo in his left hand: it glows orange and sags like soft cheese, molten silver drops fall onto the floor. Label ACERO · 1.400 °C.',
    anim: casa({ people: [tomas({ termoColor: '#ff7a1a', face: 'shock', look: null })],
      fx: [{ kind: 'drops', u0: 0.1, u1: 1, at: 'vos.spout', n: 6, color: '#cfd3d8', size: 0.025, fall: 110 }, { kind: 'smoke', u0: 0.2, u1: 1, at: 'vos.spout', size: 0.3 }],
      labels: [{ u0: 0.25, text: 'ACERO · 1.400 °C', at: 'vos.spout', dy: -80 }],
      cam3: [{ u: 0, on: 'vos.mate', a: -18, r: 2.0, h: 0.3, ax: -0.2, ay: 0.1, az: 0, shot: 'insert' }, { u: 1, r: 1.7, dur: 1 }],
      sounds: [{ u: 0.15, type: 'hiss' }, { u: 0.5, type: 'lib:glass_crack_2', gain: 0.6 }] }) });
// 7 — the consequence: three losses
say('Lo más probable es que te quedes sin termo, sin yerba y sin cejas.', 'funny',
  { f: 0.8, direction: 'Medium: the termo is gone, only a silver puddle smokes on the tiles under his empty left hand. Label SIN TERMO.',
    anim: casa({ people: [tomas({ hold: 'mate', R: [45, -300], L: [-60, -240], face: 'sad', look: null })],
      fx: [{ kind: 'smoke', u0: 0, u1: 1, at: [-0.35, 0.05, -0.6], size: 0.3 }],
      labels: [{ u0: 0.15, text: 'SIN TERMO', at: 'vos.L', dy: 40 }],
      cam3: [{ u: 0, on: 'vos.head', a: -10, r: 3.3, h: -0.3, ax: 0, ay: -0.45, az: 0, shot: 'medium' }],
      sounds: [{ u: 0.15, type: 'lib:pop_2' }] }) },
  { f: 0.9, direction: 'Close on the gourd: the yerba bursts into flames, black and gold flakes fly out with smoke. Label SIN YERBA.',
    anim: casa({ people: [tomas({ hold: 'mate', R: [45, -300], L: [-60, -240], face: 'shock', look: null }, [{ u: 0.4, mateEmpty: true }])],
      fx: [{ kind: 'fire', u0: 0.1, u1: 1, at: 'vos.mate', size: 0.18 }, { kind: 'burst', u0: 0.3, u1: 1, at: 'vos.mate', n: 50, speed: 1.3, secs: 1.2, colors: ['#2b2b2b', '#ffd84a', '#ff7a1a'], dir: [0, 1.3, 0.4] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.mate', dy: -170 }], shake: [{ u0: 0.3, u1: 0.5, a: 3 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 1.8, h: 0.3, ax: 0, ay: 0.2, az: 0, shot: 'insert' }, { u: 1, r: 2.1, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:boom_3', gain: 0.5 }, { u: 0.3, type: 'lib:explosion_2', gain: 0.5 }] }) },
  { f: 1.1, direction: 'Punchline close-up: a big cartoon smoke puff right in his face; when it clears, his face is sooty, eyes spinning, a thin smoke over his forehead where the eyebrows were. Label SIN CEJAS big, push-in.',
    anim: casa({ people: [tomas({ hold: 'mate', R: [45, -300], L: [-60, -240], face: 'shock', look: 'cam', mateEmpty: true }, [{ u: 0.3, face: 'dizzy' }])],
      fx: [{ kind: 'puff', u0: 0.05, u1: 0.5, at: 'vos.head', size: 0.35, n: 6 }, { kind: 'smoke', u0: 0.3, u1: 1, at: 'vos.head', size: 0.35 }],
      labels: [{ u0: 0.35, text: 'SIN CEJAS', at: 'vos.head', dy: -170, big: true }], shake: [{ u0: 0.05, u1: 0.3, a: 4 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.4, h: 0, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 0.3, r: 2.4 }, { u: 0.55, r: 2.0, dur: 0.25 }],
      sounds: [{ u: 0.05, type: 'lib:boom_2', gain: 0.7 }, { u: 0.35, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
// 8 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Tomás at the table with a burnt empty gourd, smoke over his head, the sun shining innocently behind the house. Three labels: SIN TERMO, SIN YERBA, SIN CEJAS. Slow pull back.',
    anim: casa({ people: [tomas({ hold: 'mate', R: [45, -300], L: [-60, -240], face: 'dizzy', look: 'cam', mateEmpty: true })],
      fx: [{ kind: 'smoke', u0: 0, u1: 1, at: 'vos.head', size: 0.35 }],
      labels: [{ u0: 0.05, text: 'SIN TERMO', xy: [520, 560] }, { u0: 0.12, text: 'SIN YERBA', xy: [520, 660] }, { u0: 0.19, text: 'SIN CEJAS', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: -4, r: 3.4, h: 1.2, ax: 0, ay: 0.7, az: -0.6, shot: 'full' }, { u: 1, r: 4.6, h: 2.0, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Cebar con un pedazo del Sol', thumb: { lines: ['CEBAR MATE', 'CON EL SOL'] },
  caption: '¿Sabías que para cebar mate lo recomendable es agua a 75 grados y no un pedazo del Sol? 🧉☀️🔥\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: mate is made with water at 75 °C, not with a piece of the Sun; real numbers (surface about 5,500 °C, more than 70 times hotter), blowing does not cool it, the steel termo melts, and he ends with no termo, no yerba and no eyebrows.',
    timeline: ['One summer morning, about 10:00, sun; one continuous moment in the kitchen (the sky shots look up from it).'],
    links: ['1 water from the termo -> 2 the termo is filled from the sun and pours sun', '2 -> 3 the sun\'s temperature (gauge at the sun)', '3 -> 4 compared with mate water (counter in the kitchen)', '4 -> 5 he blows, no use', '5 -> 6 the termo melts', '6 -> 7 the losses', '7 -> 8 call to action'],
    objects: ['termo: left hand; green -> glowing yellow (2) -> orange, melting (6) -> gone (7)', 'mate: right hand; water -> sun -> burns (7b) -> empty'],
    facts: ['The Sun\'s visible surface (photosphere) is about 5,500 °C (NASA).', 'Mate water is best at 70-80 °C; 5,500 / 75 ≈ 73.', 'Stainless steel melts at about 1,400-1,500 °C.'],
    places: { casita: 'the dollhouse kitchen (no front wall, no roof) on a lawn, a big cartoon sun high behind it' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
