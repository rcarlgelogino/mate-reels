// Generator for docs/examples/0047s_semilla_jesuita.json: first HISTORY reel in the Ricks Clips structure (docs/research/ricksclips-analysis.md).
// Hook = the strangest true-ish action as a fact; "Viste," = context; the loss (1767); doubters; time jump (counter in the world); "Esperá, ¿qué?";
// mechanism as an x-ray cutaway; the rediscovery (1895); payoff at the last image, no "seguime".
// Facts (checked 2026-12-07):
// - The Jesuits of the Guaraní missions were the first to grow yerba mate in plantations (about 1650-1670). Charles III expelled them in 1767.
// - After that the plantations were lost and yerba was again cut from wild trees in the forest for more than a century.
// - The seed has a very hard coat; birds that eat the fruit disperse it, and the passage through the gut helps germination. A Brazilian study:
//   6.5 % germination for hand-collected seeds, 42.5 % for bird-passed seeds. That the Jesuits copied this ("fed the seeds to birds") is a popular
//   account, so the script says "dicen que".
// - 1895: Carlos Thays (French, director of the parks of Buenos Aires) got seeds from Paraguay and made them germinate after a long soak in hot water
//   (Buenos Aires city government, Jardín Botánico). 1903: first large modern plantation in San Ignacio, Misiones.
// Run: node docs/examples/0047s_semilla_jesuita.js
const fs = require('fs'), path = require('path');
const look = {
  jes: { size: 'man', skin: '#f1d2b4', hairStyle: 'none', hat: 'jesuit', dress: '#1e1e24', shirt: '#1e1e24', collar: true, shoes: '#1a1a1a' },
  jes2: { size: 'old', skin: '#e9c3a0', hair: '#dddddd', hairStyle: 'none', hat: 'jesuit', dress: '#26262c', shirt: '#26262c', collar: true, glasses: true, shoes: '#1a1a1a' },
  rey: { size: 'big', skin: '#f6d7bb', hair: '#efefef', hairStyle: 'curly', hat: 'crown', dress: '#b0202a', shirt: '#b0202a', mustache: true, shoes: '#2a1d16' },
  col: { size: 'man', skin: '#e9b98f', hair: '#2a1d16', hat: 'sombrero', hatColor: '#d9b86a', shirt: '#f2ece0', pants: '#6a4a2a', mustache: true, shoes: '#2a1d16' },
  col2: { size: 'big', skin: '#f1c9a5', hair: '#1d1d1d', hairStyle: 'short', shirt: '#c0392b', pants: '#3a3a48', mustache: true, shoes: '#2a1d16' },
  obr: { size: 'man', skin: '#c98e62', hair: '#1d1d1d', hat: 'sombrero', hatColor: '#e0c27a', shirt: '#f4f1ea', pants: '#4a5a7a', shoes: '#3a2418' },
  thays: { size: 'man', skin: '#f6d7bb', hair: '#3a2a20', hat: 'bombin', mustache: true, shirt: '#3a3a48', pants: '#2a2a32', zip: false, shoes: '#1a1a1a' } };
const P = (id, k0 = {}, extra = []) => ({ id, look: look[id], keys: [{ u: 0, face: 'smile', ...k0 }, ...extra] });
const W = (world, o) => ({ world, light: 'sun', seats: [], props: [], fx: [], sounds: [], ...o });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 HOOK: the strange action, literally, in frame 0
say('Le daban semillas de yerba a los pájaros. Y después, les revisaban la caca.', 'funny',
  { f: 1, direction: 'Frame 0: a Jesuit (black cassock, wide hat) feeds seeds to a toucan on his hand in the mission plaza; medium push-in. At "caca": ground-level shot, he bends over a bird dropping with a magnifier.',
    anim: W('mision', { people: [P('jes', { px: -0.3, pz: 0.8, pose: 'give', face: 'happy' }, [{ u: 0.5, pose: 'point', face: 'determined', dur: 0.2 }])],
      props: [{ id: 'ave', kind: 'bird', keys: [{ u: 0, at: 'jes.R', peck: true }, { u: 0.5, at: null, px: 0.25, py: 0, pz: 1.05, peck: false }] },
        { id: 'lupa', kind: 'magnifier', keys: [{ u: 0, hide: true }, { u: 0.5, hide: false, at: 'jes.R', rot: 2.4 }] },
        { id: 'caca', kind: 'caca', keys: [{ u: 0, px: 0.15, py: 0, pz: 1.25, s3: 1.6 }] }],
      cam3: [{ u: 0, on: 'jes.head', shot: 'medium', a: 15 }, { u: 0.45, on: 'jes.head', shot: 'medium', a: 10, r: 2.4, dur: 0.45 }, { u: 0.5, on: 'caca', a: 10, r: 1.0, h: 0.25, ax: 0, ay: 0.05, az: 0 }, { u: 1, on: 'caca', a: 0, r: 0.75, h: 0.3, dur: 0.5 }],
      sounds: [{ u: 0.1, type: 'lib:pop_1', gain: 0.5 }, { u: 0.5, type: 'lib:vine_boom_1', gain: 0.6 }] }) });

// 2 "Viste," context: reveal pull-back over the mission
say('Viste, en el siglo diecisiete, los jesuitas de las misiones eran los únicos que sabían plantar yerba mate.', 'warm',
  { f: 1.1, direction: 'Crane up and back from the two Jesuits to the whole mission: red sandstone church, white arcades, yerba bushes in perfect rows, jungle around.',
    anim: W('mision', { people: [P('jes', { px: -0.5, pz: 0.8, face: 'proud' }), P('jes2', { px: 0.5, pz: 0.8, face: 'proud', talk: true })],
      cam3: [{ u: 0, a: 0, r: 3.4, h: 1.1, ax: 0, ay: 0.95, az: 0.8 }, { u: 1, a: -8, r: 15, h: 7, ax: 0, ay: 1.5, az: -4, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_2', gain: 0.6 }, { u: 0.5, type: 'lib:magical_healing_1', gain: 0.25 }] }) });

// 3 the rows
say('Tenían yerbales enormes, en fila.', 'proud',
  { f: 1, direction: 'Low tracking shot along the rows; the old Jesuit walks between them, proud.',
    anim: W('mision', { people: [P('jes2', { px: -2.5, pz: -0.9, walk: true, pose: 'walk', face: 'proud' }, [{ u: 1, px: -0.8, pz: -0.9 }])],
      cam3: [{ u: 0, on: 'jes2.head', shot: 'low', a: 25 }, { u: 1, on: 'jes2.head', shot: 'low', a: 10, dur: 1 }] }) });

// 4 everybody else: the forest
say('Los demás la sacaban del monte, árbol por árbol, a machete.', 'tense',
  { f: 1, direction: 'Same place, but jungle everywhere: a sweating worker hacks at a wild yerba tree with a machete; leaves burst at every hit.',
    anim: W('mision', { agent: [{ u: 0, ak: 1 }], people: [P('obr', { px: 0, pz: 0.6, pose: 'wave', face: 'angry' }, [{ u: 0.25, pose: 'give', dur: 0.12 }, { u: 0.5, pose: 'wave', dur: 0.12 }, { u: 0.75, pose: 'give', dur: 0.12 }])],
      props: [{ id: 'mach', kind: 'machete', keys: [{ u: 0, at: 'obr.R', rot: 2.6 }] }],
      fx: [{ kind: 'burst', u0: 0.3, u1: 0.7, at: 'obr.R', n: 30 }, { kind: 'burst', u0: 0.8, u1: 1, at: 'obr.R', n: 30 }, { kind: 'sweat', u0: 0.1, u1: 1, at: 'obr.head' }],
      cam3: [{ u: 0, on: 'obr.head', shot: 'full', a: -15 }, { u: 1, on: 'obr.head', shot: 'medium', a: -10, dur: 1 }],
      sounds: [{ u: 0.3, type: 'lib:metal_pipe_1', gain: 0.35 }, { u: 0.8, type: 'lib:metal_pipe_1', gain: 0.35 }] }) });

// 5 the loss: the king
say('Pero en mil setecientos sesenta y siete, el rey de España los echa de América.', 'tense',
  { f: 1, direction: 'Royal court: the king (crown, red robe) stands up from the throne and points out of the frame; the decree REAL ORDEN 1767 hangs next to him. Low hero angle, fast push-in.',
    anim: W('palacio', { light: 'dusk', people: [P('rey', { px: 0, pz: -4.8, face: 'angry' }, [{ u: 0.35, pose: 'point', face: 'rage', dur: 0.15 }])],
      props: [{ id: 'orden', kind: 'scroll', keys: [{ u: 0, px: 1.1, py: 0.9, pz: -4.6, text: 'REAL ORDEN|1767|¡FUERA!' }] }],
      cam3: [{ u: 0, on: 'rey.head', shot: 'full', a: 0 }, { u: 0.35, on: 'rey.head', shot: 'low', a: 8, dur: 0.25 }],
      sounds: [{ u: 0.35, type: 'lib:boom_2', gain: 0.6 }] }) });

// 6 the secret leaves with them
say('Y el secreto se va con ellos.', 'sad',
  { f: 1.1, direction: 'Ground-level shot: the two Jesuits walk away from the camera side, the old one carries a chest labelled SECRETO; dust puffs at their feet.',
    anim: W('mision', { people: [P('jes', { px: -0.5, pz: 1.2, walk: true, pose: 'walk', face: 'sad' }, [{ u: 1, px: 1.6, pz: 1.0 }]), P('jes2', { px: -1.2, pz: 1.0, walk: true, pose: 'termo', face: 'sad' }, [{ u: 1, px: 0.9, pz: 0.8 }])],
      props: [{ id: 'cofre', kind: 'chest', keys: [{ u: 0, at: 'jes2.L', dy: 40, s3: 0.7, text: 'SECRETO' }] }],
      fx: [{ kind: 'puff', u0: 0.15, u1: 0.8, at: 'jes.head', dir: [0, -1.4, 0], size: 0.08, n: 4, rise: 0.05, color: '#d9a080' }],
      cam3: [{ u: 0, on: 'cofre', a: 0, r: 2.0, h: 0.15, ax: 0, ay: 0.1, az: 0 }, { u: 1, on: 'cofre', a: -20, r: 2.6, h: 0.2, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:disappointed_1', gain: 0.45 }] }) });

// 7 the new owners try everything
say('Los nuevos dueños prueban de todo. Siembran. Riegan. Nada. Ni un brote.', 'funny',
  { f: 1, direction: 'A settler (straw hat) waters a pot from a termo; a sign on the wall reads BROTES: 0. Push in on the empty pot.',
    anim: W('mision', { people: [P('col', { px: -0.3, pz: 0.6, hold: 'both', pour: 1, face: 'determined' }, [{ u: 0.7, pour: 0, hold: null, pose: 'shrug', face: 'sad', dur: 0.2 }])],
      props: [{ id: 'mac', kind: 'pot', keys: [{ u: 0, px: 0.25, py: 0, pz: 1.3, grow: 0 }] }, { id: 'cartel', kind: 'sign', keys: [{ u: 0, px: 1.3, py: 0, pz: 0.2, text: 'BROTES: 0', w: 1.0 }] }],
      fx: [{ kind: 'stream', u0: 0.05, u1: 0.65, at: 'col.spout', to: 'mac.top', color: '#bfe6ff' }],
      cam3: [{ u: 0, on: 'col.head', shot: 'full', a: 10 }, { u: 0.6, on: 'col.head', shot: 'full', a: 10 }, { u: 0.65, on: 'mac', a: 5, r: 1.2, h: 0.35, ax: 0, ay: 0.15, az: 0, dur: 0.25 }],
      sounds: [{ u: 0.05, type: 'pour' }, { u: 0.72, type: 'lib:awkward_pause_3', gain: 0.5 }] }) });

// 8 the doubter
say('Uno dice: esta semilla está muerta, che. Es una piedra.', 'funny',
  { f: 1, direction: 'A big settler hits a seed on a stone with a hammer: sparks, the hammer bounces back into his face, he goes dizzy.',
    anim: W('mision', { people: [P('col2', { px: 0, pz: 0.8, pose: 'wave', face: 'angry', talk: true }, [{ u: 0.45, pose: 'give', dur: 0.1 }, { u: 0.62, pose: 'arms_up', face: 'dizzy', dur: 0.12 }])],
      props: [{ id: 'mart', kind: 'hammer', keys: [{ u: 0, at: 'col2.R', rot: 2.8 }] }, { id: 'sem', kind: 'seed', keys: [{ u: 0, px: 0.25, py: 0.0, pz: 1.15, s3: 2.5 }] }],
      fx: [{ kind: 'sparks', u0: 0.45, u1: 0.62, at: 'sem', n: 30, speed: 2 }, { kind: 'stars', u0: 0.62, u1: 1, at: 'col2.head' }],
      cam3: [{ u: 0, on: 'col2.head', shot: 'medium', a: -10 }, { u: 0.45, on: 'col2.head', shot: 'full', a: -10, dur: 0.15 }],
      sounds: [{ u: 0.45, type: 'lib:metal_pipe_1', gain: 0.6 }, { u: 0.62, type: 'lib:boom_3', gain: 0.4 }] }) });

// 9 time jump: the jungle eats the rows (counter in the world)
say('Y los yerbales en fila se los come el monte. Durante más de cien años.', 'sad',
  { f: 1, direction: 'Wide high shot over the mission: the jungle swallows the rows while a year counter runs 1767 to 1895.',
    anim: W('mision', { agent: [{ u: 0, ak: 0 }, { u: 0.9, ak: 1 }], counter: { u0: 0.1, u1: 0.9, from: 1767, to: 1895, label: 'AÑO', lin: true },
      cam3: [{ u: 0, a: 15, r: 9, h: 5, ax: 0, ay: 0.6, az: -4 }, { u: 1, a: -5, r: 12, h: 7, ax: 0, ay: 0.6, az: -4, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:tape_rewind_1', gain: 0.4 }] }) });

// 10 mid question
say('Esperá, ¿qué? ¿Y la caca de pájaro?', 'surprised',
  { f: 0.9, direction: 'Close-up: the settler looks up confused; the toucan lands on his hat.',
    anim: W('mision', { agent: [{ u: 0, ak: 1 }], people: [P('col', { px: 0, pz: 0.8, face: 'confused' }, [{ u: 0.6, face: 'shock', dur: 0.1 }])],
      props: [{ id: 'ave', kind: 'bird', keys: [{ u: 0, at: 'col.head', dy: -360, fly: true }, { u: 0.55, at: 'col.head', dy: -105, fly: false, dur: 0.2 }] }],
      cam3: [{ u: 0, on: 'col.head', shot: 'close', a: 0 }],
      sounds: [{ u: 0.05, type: 'lib:huh_cat_1', gain: 0.5 }, { u: 0.6, type: 'lib:pop_2', gain: 0.5 }] }) });

// 11 mechanism: x-ray of the bird
say('Viste, dicen que ese era el truco: la semilla tiene una cáscara durísima, y en la panza del pájaro se ablanda.', 'warm',
  { f: 1.1, direction: 'X-ray cutaway: a giant see-through toucan, the hard seed glowing in its belly, the shell softens and a tiny sprout comes out. Slow push-in.',
    anim: W('mision', { agent: [{ u: 0, ak: 0.3 }], props: [{ id: 'fondo', kind: 'sign', keys: [{ u: 0, px: 0, py: 1.0, pz: -0.4, text: ' ', w: 4.2, wall: true, bg: '#123a5c' }] }, { id: 'rayx', kind: 'bird', keys: [{ u: 0, px: 0, py: 0.35, pz: 0.6, s3: 3.6, xray: true, soft: 0 }, { u: 1, soft: 1 }] }],
      fx: [{ kind: 'sparkle', u0: 0.8, u1: 1, at: 'rayx', size: 0.08 }],
      cam3: [{ u: 0, a: 0, r: 3.6, h: 0.9, ax: 0, ay: 0.95, az: 0.6 }, { u: 1, a: 10, r: 2.5, h: 0.8, ax: -0.05, ay: 0.9, az: 0.6, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:scanning_1', gain: 0.5 }, { u: 0.8, type: 'lib:magical_healing_1', gain: 0.4 }] }) });

// 12 the numbers, in the world
say('En un estudio, de cien semillas juntadas a mano brotaron seis. De las que pasaron por un pájaro, más de cuarenta.', 'surprised',
  { f: 1.1, direction: 'Greenhouse: two rows of pots with signs A MANO 6 % and PÁJARO 42 %; one pot sprouts on the left, four pop up on the right. Slide from left to right.',
    anim: W('invernadero', { props: [
        ...[0, 1, 2, 3, 4].map(i => ({ id: 'a' + i, kind: 'pot', keys: [{ u: 0, px: -1.9 + i * 0.32, py: 0, pz: 0.4, grow: 0 }, ...(i === 2 ? [{ u: 0.3, grow: 1, dur: 0.15 }] : [])] })),
        ...[0, 1, 2, 3, 4].map(i => ({ id: 'b' + i, kind: 'pot', keys: [{ u: 0, px: 0.6 + i * 0.32, py: 0, pz: 0.4, grow: 0 }, ...(i % 2 === 0 || i === 1 ? [{ u: 0.62 + i * 0.05, grow: 1, dur: 0.12 }] : [])] })),
        { id: 's1', kind: 'sign', keys: [{ u: 0, px: -1.25, py: 0, pz: -0.3, text: 'A MANO|6 %', w: 0.9 }] }, { id: 's2', kind: 'sign', keys: [{ u: 0, px: 1.25, py: 0, pz: -0.3, text: 'PÁJARO|42 %', w: 0.9 }] }],
      cam3: [{ u: 0, a: -10, r: 3.8, h: 1.1, ax: -1.25, ay: 0.85, az: 0.3 }, { u: 0.5, a: -10, r: 3.8, h: 1.1, ax: -1.25, ay: 0.85, az: 0.3 }, { u: 0.62, a: 10, r: 3.8, h: 1.1, ax: 1.25, ay: 0.85, az: 0.3, dur: 0.25 }],
      sounds: [{ u: 0.3, type: 'lib:pop_1', gain: 0.6 }, { u: 0.62, type: 'lib:pop_2', gain: 0.6 }, { u: 0.72, type: 'lib:pop_1', gain: 0.6 }, { u: 0.82, type: 'lib:pop_2', gain: 0.6 }] }) });

// 13 the rediscovery: Thays
say('En mil ochocientos noventa y cinco, Carlos Thays, el jardinero de Buenos Aires, prueba otra cosa: deja las semillas días en agua bien caliente.', 'determined',
  { f: 1.1, direction: 'Greenhouse, 1895: Thays (bowler hat, moustache, dark suit) stirs a pot of seeds on a fire, steam rising, a calendar sign counts days.',
    anim: W('invernadero', { people: [P('thays', { px: -0.45, pz: 0.7, pose: 'give', face: 'determined', talk: true }, [{ u: 0.6, pose: 'think', face: 'sly', dur: 0.2 }])],
      props: [{ id: 'olla', kind: 'cookpot', keys: [{ u: 0, px: 0.35, py: 0, pz: 0.95, seeds: true }] }, { id: 'dias', kind: 'sign', keys: [{ u: 0, px: 1.4, py: 0, pz: 0, text: 'DÍA 1', w: 0.8 }, { u: 0.5, text: 'DÍA 3' }, { u: 0.8, text: 'DÍA 6' }] }],
      fx: [{ kind: 'fire', u0: 0, u1: 1, at: 'olla', size: 0.28, light: 2 }, { kind: 'smoke', u0: 0, u1: 1, at: 'olla.top', size: 0.25, color: '#ffffff', rate: 0.6 }],
      cam3: [{ u: 0, on: 'thays.head', shot: 'two', a: 15 }, { u: 1, on: 'thays.head', shot: 'medium', a: 20, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:bubble_1', gain: 0.5 }, { u: 0.5, type: 'lib:tik_tik_1', gain: 0.4 }] }) });

// 14 the sprout
say('Una mañana, en la maceta, asoma algo verde.', 'surprised',
  { f: 1, direction: 'Insert on the pot at sunrise: a seedling pushes out of the soil, sparkle; cut to Thays starstruck.',
    anim: W('invernadero', { light: 'dusk', people: [P('thays', { px: -0.3, pz: 0.6, face: 'surprised' }, [{ u: 0.7, face: 'starstruck', pose: 'arms_up', dur: 0.15 }])],
      props: [{ id: 'mac', kind: 'pot', keys: [{ u: 0, px: 0.2, py: 0.0, pz: 1.0, grow: 0 }, { u: 0.55, grow: 1, dur: 0.4 }] }],
      fx: [{ kind: 'sparkle', u0: 0.5, u1: 0.75, at: 'mac.top', size: 0.06 }],
      cam3: [{ u: 0, on: 'mac', a: 0, r: 0.9, h: 0.25, ax: 0, ay: 0.2, az: 0 }, { u: 0.68, on: 'mac', a: 0, r: 0.8, h: 0.25, ax: 0, ay: 0.2, az: 0 }, { u: 0.7, on: 'thays.head', shot: 'medium', a: -10 }],
      sounds: [{ u: 0.5, type: 'lib:magical_healing_1', gain: 0.6 }, { u: 0.7, type: 'lib:party_horn_1', gain: 0.4 }] }) });

// 15 payoff: last image
say('Y desde entonces, casi todo el mate que tomás viene de un yerbal plantado en fila. Gracias a un francés, y a la caca de un pájaro.', 'funny',
  { f: 1, direction: 'Thays proudly holds the seedling among endless rows; pull back and up; the toucan lands on his bowler hat and leaves a dropping. Cut on the last image.',
    anim: W('mision', { people: [P('thays', { px: 0, pz: 0.8, pose: 'mate', face: 'proud' }, [{ u: 0.85, face: 'shock', dur: 0.1 }])],
      props: [{ id: 'mac', kind: 'pot', keys: [{ u: 0, at: 'thays.R', dy: 30, grow: 1, s3: 0.8 }] }, { id: 'ave', kind: 'bird', keys: [{ u: 0, at: 'thays.head', dy: -400, fly: true }, { u: 0.7, at: 'thays.head', dy: -112, fly: false, dur: 0.2 }] },
        { id: 'caca', kind: 'caca', keys: [{ u: 0, hide: true }, { u: 0.85, hide: false, at: 'thays.head', dy: -88, dx: 30 }] }],
      cam3: [{ u: 0, on: 'thays.head', shot: 'medium', a: 0 }, { u: 0.65, on: 'thays.head', a: 0, r: 7, h: 2.5, ax: 0, ay: -0.5, az: 0, dur: 0.65 }, { u: 0.85, on: 'thays.head', shot: 'close', a: 0, dur: 0.12 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5', gain: 0.5 }, { u: 0.85, type: 'lib:bruh_1', gain: 0.6 }] }) });

const j = { id: '0047s_semilla_jesuita', title: 'El secreto de los jesuitas', thumb: { lines: ['LE DABAN YERBA', 'A LOS PÁJAROS'] },
  caption: 'El secreto que los jesuitas se llevaron en 1767 🧉🐦', hashtags: ['#mate', '#yerba', '#historia', '#misiones', '#argentina'],
  story: { logline: 'The Jesuits were the only ones who could plant yerba; after 1767 the secret was lost for over a century until Carlos Thays made the seeds sprout in 1895.',
    facts: ['Jesuit plantations from about 1650-1670; expelled 1767.', 'Yerba seeds have a hard coat; bird-passed seeds germinate far better (one study: 6.5 % vs 42.5 %).', 'Carlos Thays germinated seeds in 1895 after a long soak in hot water; first big plantation 1903 in San Ignacio.'],
    places: { mision: 'Jesuit mission in Misiones, 1700s', palacio: 'Spanish royal court', invernadero: 'Buenos Aires botanical greenhouse, 1890s' } },
  cast: { jes: 'young Jesuit', jes2: 'old Jesuit with glasses', rey: 'the king of Spain', col: 'settler with straw hat', col2: 'big settler', obr: 'forest worker with machete', thays: 'Carlos Thays, bowler hat, moustache' }, segments: S };
fs.writeFileSync(path.join(__dirname, '0047s_semilla_jesuita.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.map(s => s.text).join(' ').split(/\s+/).length, 'words');
