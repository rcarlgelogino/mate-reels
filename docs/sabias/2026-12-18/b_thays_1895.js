// Generator for docs/sabias/2026-12-18/2026-12-18_thays_1895.json — "¿Sabías que…?" type "si", chain reaction through time:
// you travel to 1895 and ask Carlos Thays for a mate → he uses the hot water in which he was soaking the yerba seeds → the seeds dry, none sprouts →
// in 1903 nobody plants the first modern yerbal of Misiones → in 2026 your mate is empty. Moral: if you time-travel, bring your own termo.
// Facts kept true (as in docs/examples/0047s_semilla_jesuita.js, checked 2026-12-07): in 1895 Carlos Thays (French, director of the parks of
// Buenos Aires) made yerba seeds germinate after a long soak in hot water; 1903: first large modern plantation in San Ignacio, Misiones.
// Run: node docs/sabias/2026-12-18/b_thays_1895.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-18', ID = DAY + '_thays_1895';
const look = {
  vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  thays: { size: 'man', skin: '#f6d7bb', hair: '#3a2a20', hat: 'bombin', mustache: true, shirt: '#3a3a48', pants: '#2a2a32', zip: false, shoes: '#1a1a1a' } };
const VOS = { x: 0.55, z: 0.8 }, THA = { x: -0.45, z: 0.7 };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, face: 'happy', look: 'cam', ...k0 }, ...extra] });
const thays = (k0 = {}, extra = []) => ({ id: 'thays', look: look.thays, keys: [{ u: 0, px: THA.x, pz: THA.z, face: 'smile', look: 'cam', ...k0 }, ...extra] });
const OLLA = (k0 = {}) => ({ id: 'olla', kind: 'cookpot', keys: [{ u: 0, px: 0.05, py: 0, pz: 1.15, seeds: true, ...k0 }] });
const POTS = (grow = 0, at = null) => [0, 1, 2, 3, 4].map(i => ({ id: 'm' + i, kind: 'pot', keys: [{ u: 0, px: -1.9 + i * 0.32, py: 0, pz: 0.4, grow }, ...(at != null ? [{ u: at + i * 0.05, grow: 1, dur: 0.12 }] : [])] }));
const inv = o => ({ world: 'invernadero', light: 'sun', seats: [], props: [], fx: [], sounds: [], ...o });
// today: the dollhouse kitchen
const SEAT = { x: 0, z: -0.75 };
const hoy = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const camWide = (r = 4.6) => [{ u: 0, a: 0, r, h: 1.6, ax: 0.05, ay: 0.9, az: 0.7, shot: 'wide' }, { u: 1, r: r - 0.6, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si viajás a mil ochocientos noventa y cinco', 'tense',
  { f: 0.9, direction: 'Dollhouse kitchen today: Tomás (short dark hair, light blue shirt) sits with his gourd and winks. Label 2026. Then the picture rewinds: tape lines and ◀◀ on screen, the label flips to 1895.',
    anim: casa({ people: [hoy({ face: 'sly' })], rewind: { u0: 0.4, u1: 1 },
      labels: [{ u0: 0.05, u1: 0.4, text: '2026', xy: [520, 560], big: true }, { u0: 0.55, text: '◀◀ 1895', xy: [520, 560], big: true }],
      cam3: [{ u: 0, a: 6, r: 4.4, h: 2.3, ax: 0, ay: 0.7, az: -0.7, shot: 'wide' }, { u: 1, r: 3.8, h: 2.0, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:pop_1' }, { u: 0.4, type: 'lib:tape_rewind_1' }, { u: 0.55, type: 'lib:glitch_1', gain: 0.6 }] }) },
  { f: 1, direction: 'An 1890s iron-and-glass greenhouse full of pots and palms: a cartoon smoke cloud pops and Tomás appears out of it, looking around, amazed. Label BUENOS AIRES · 1895. Camera wide at chest height, slow push.',
    anim: inv({ people: [vos({ face: 'starstruck', look: null })], props: [OLLA(), ...POTS()],
      fx: [{ kind: 'puff', u0: 0, u1: 0.5, at: 'vos.head', n: 7, size: 0.35, spread: 0.4 }],
      labels: [{ u0: 0.35, text: 'BUENOS AIRES · 1895', xy: [520, 560], big: true }],
      cam3: camWide(4.6), sounds: [{ u: 0.02, type: 'lib:boom_2', gain: 0.6 }, { u: 0.35, type: 'lib:pop_2' }] }) });
say('y le pedís un mate a Carlos Thays,', 'funny',
  { f: 1.1, direction: 'Two shot: Carlos Thays (bowler hat, moustache, dark suit), the city\'s gardener, stands at his pot of seeds with a termo and a gourd. Tomás holds out his hand and asks for a mate, smiling. Label CARLOS THAYS · JARDINERO over Thays.',
    anim: inv({ people: [vos({ pose: 'give', talk: true, look: 'thays' }), thays({ hold: 'both', face: 'surprised', look: 'vos' }, [{ u: 0.5, face: 'happy', look: 'cam' }])], props: [OLLA(), ...POTS()],
      labels: [{ u0: 0.25, text: 'CARLOS THAYS · JARDINERO', at: 'thays.head', dy: -200 }],
      cam3: [{ u: 0, on: 'thays.head', shot: 'two', a: 10 }, { u: 1, on: 'thays.head', shot: 'two', a: 5, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.25, type: 'lib:pop_1' }] }) });
say('hoy te quedás sin yerba?', 'surprised',
  { f: 0.9, direction: 'Flash-forward to today\'s kitchen: close on Tomás, his gourd is empty, not one leaf of yerba. Label 2026 · SIN YERBA slams in. Shock face, small shake.',
    anim: casa({ people: [hoy({ face: 'shock', look: 'cam', mateEmpty: true })],
      labels: [{ u0: 0.15, text: '2026 · SIN YERBA', at: 'vos.head', dy: -170, big: true }], shake: [{ u0: 0.15, u1: 0.35, a: 3 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0.05, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 0.2, r: 2.3, dur: 0.25 }],
      sounds: [{ u: 0.12, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
say('Thays remojaba semillas de yerba en agua caliente.', 'neutral',
  { f: 1.2, direction: 'Back in 1895: insert on the black pot on a small fire, steam rising, yerba seeds floating in the hot water. Label SEMILLAS EN REMOJO. Thays points at it, proud.',
    anim: inv({ people: [vos({ face: 'happy', look: 'center' }), thays({ hold: 'both', face: 'proud', look: 'cam', talk: true })], props: [OLLA(), ...POTS()],
      fx: [{ kind: 'fire', u0: 0, u1: 1, at: 'olla', size: 0.28, light: 2 }, { kind: 'smoke', u0: 0, u1: 1, at: 'olla.top', size: 0.25, color: '#ffffff', rate: 0.6 }],
      labels: [{ u0: 0.3, text: 'SEMILLAS EN REMOJO', at: 'olla.top', dy: -150 }],
      cam3: [{ u: 0, on: 'olla', a: 8, r: 1.6, h: 0.45, ax: 0, ay: 0.2, az: 0, shot: 'insert' }, { u: 1, r: 1.3, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:bubble_1', gain: 0.5 }, { u: 0.3, type: 'lib:pop_2' }, { u: 0.6, type: 'lib:bubble_1', gain: 0.5 }] }) });
say('Pero para cebarte, usa esa agua.', 'tense',
  { f: 1, direction: 'Medium on Thays: the water jumps from the seed pot into his termo in a thin stream, then he tips the termo and pours into the gourd. Label AGUA DE LAS SEMILLAS on the termo. Tomás rubs his hands, the fire under the pot goes out.',
    anim: inv({ people: [vos({ face: 'happy', look: 'thays', pose: 'both' }), thays({ hold: 'both', face: 'happy', look: null }, [{ u: 0.5, pour: 0.6, dur: 0.12 }, { u: 0.95, pour: 0, dur: 0.05 }])], props: [OLLA(), ...POTS()],
      fx: [{ kind: 'stream', u0: 0.05, u1: 0.45, at: 'olla.top', to: 'thays.spout', color: '#cfeeff', w: 6 }, { kind: 'stream', u0: 0.55, u1: 0.95, at: 'thays.spout', to: 'thays.mate', color: '#cfeeff', w: 6 }, { kind: 'fire', u0: 0, u1: 0.4, at: 'olla', size: 0.28, light: 2 }, { kind: 'puff', u0: 0.4, u1: 0.8, at: 'olla', n: 3, size: 0.15 }],
      labels: [{ u0: 0.3, text: 'AGUA DE LAS SEMILLAS', at: 'thays.spout', dy: -90 }],
      cam3: [{ u: 0, on: 'thays.head', shot: 'medium', a: 15 }, { u: 1, on: 'thays.head', shot: 'medium', a: 10, r: 2.2, dur: 1 }],
      sounds: [{ u: 0.05, type: 'pour' }, { u: 0.42, type: 'hiss' }, { u: 0.55, type: 'pour' }] }) },
  { f: 0.9, direction: 'Close on Tomás: he sips the gourd, eyes closed, in heaven. Hearts float up. Behind him Thays smiles politely.',
    anim: inv({ people: [vos({ hold: 'mate', act: 'drink', face: 'sip', look: null }, [{ u: 0.6, act: null, face: 'love', look: 'cam' }]), thays({ face: 'happy', look: 'vos' })], props: [OLLA(), ...POTS()],
      fx: [{ kind: 'sparkle', u0: 0.6, u1: 1, at: 'vos.head', size: 0.08 }],
      cam3: [{ u: 0, on: 'vos.head', a: -5, r: 2.4, h: 0.05, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 1, r: 2.1, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.6, type: 'lib:magical_healing_1', gain: 0.5 }] }) });
say('Las semillas se secan y no brota ni una.', 'sad',
  { f: 1.1, direction: 'The row of terracotta pots on the greenhouse floor: dry soil, nothing comes out. A sign 0 BROTES. The camera slides along the row; at the end Thays stares at the pots and starts to cry.',
    anim: inv({ people: [thays({ face: 'sad', look: null }, [{ u: 0.6, face: 'cry', look: 'cam' }])], props: [OLLA(), ...POTS(0), { id: 'cartel', kind: 'sign', keys: [{ u: 0, px: -1.25, py: 0, pz: -0.3, text: '0 BROTES', w: 0.9 }] }],
      labels: [{ u0: 0.3, text: 'SEMILLAS SECAS', xy: [520, 1150] }],
      cam3: [{ u: 0, a: -10, r: 3.6, h: 1.1, ax: -1.4, ay: 0.7, az: 0.3, shot: 'full' }, { u: 0.55, a: -10, r: 3.6, h: 1.1, ax: -1.4, ay: 0.7, az: 0.3 }, { u: 0.6, on: 'thays.head', shot: 'medium', a: 5, dur: 0.25 }],
      sounds: [{ u: 0.2, type: 'lib:tik_tik_1', gain: 0.5 }, { u: 0.6, type: 'lib:disappointed_1', gain: 0.7 }] }) });
say('En mil novecientos tres no se planta el primer yerbal moderno de Misiones.', 'sad',
  { f: 1.2, direction: 'Red earth of Misiones, San Ignacio: the neat rows of yerba bushes that should be there fade away and the jungle grows over the empty field. Label SAN IGNACIO · 1903, then YERBAL ✖. Camera high, slowly sinking.',
    anim: { world: 'mision', light: 'sun', people: [], props: [], fx: [], sounds: [], agent: [{ u: 0, ak: 0 }, { u: 0.9, ak: 1, dur: 0.75 }],
      labels: [{ u0: 0.1, text: 'SAN IGNACIO · 1903', xy: [520, 560], big: true }, { u0: 0.55, text: 'YERBAL ✖', xy: [520, 1150], big: true }],
      cam3: [{ u: 0, a: -8, r: 15, h: 7, ax: 0, ay: 1.5, az: -4, shot: 'wide' }, { u: 1, r: 13, h: 6, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:suspense_1', gain: 0.6 }, { u: 0.55, type: 'lib:lego_breaking_1', gain: 0.5 }] } });
say('Y hoy tu mate está vacío.', 'sad',
  { f: 1.1, direction: 'Today\'s kitchen: Tomás lifts his full gourd, a cartoon smoke cloud pops and the yerba is gone; the yerba pack on the table vanishes in another puff. Label SIN YERBA. He bursts into tears.',
    anim: casa({ people: [hoy({ face: 'happy', look: 'cam' }, [{ u: 0.3, mateEmpty: true, face: 'shock' }, { u: 0.65, face: 'cry' }])],
      props: [{ id: 'paquete', kind: 'yerba', keys: [{ u: 0, at: 'vos.L', dy: 20 }, { u: 0.5, hide: true }] }],
      fx: [{ kind: 'puff', u0: 0.28, u1: 0.7, at: 'vos.mate', n: 4, size: 0.15 }, { kind: 'puff', u0: 0.48, u1: 0.9, at: 'paquete', n: 4, size: 0.18 }],
      labels: [{ u0: 0.55, text: 'SIN YERBA', at: 'vos.head', dy: -170, big: true }],
      cam3: [{ u: 0, a: 5, r: 3.6, h: 1.5, ax: 0, ay: 0.6, az: -0.6, shot: 'medium' }, { u: 1, r: 3.1, dur: 1 }],
      sounds: [{ u: 0.28, type: 'lib:pop_1' }, { u: 0.48, type: 'lib:pop_2' }, { u: 0.65, type: 'lib:disappointed_1', gain: 0.7 }] }) });
say('Así que si viajás en el tiempo, llevá tu termo.', 'funny',
  { f: 1.2, direction: 'Rewind back to 1895: Tomás appears in the greenhouse again, this time with his own green termo and gourd, and serves Thays a mate. Behind them the seed pot steams on its fire and the five pots sprout one by one, with sparkles. Label TERMO PROPIO ✔.',
    anim: inv({ rewind: { u0: 0, u1: 0.3 }, people: [vos({ hold: 'both', face: 'proud', look: 'cam', talk: true }, [{ u: 0.4, pour: 0.6, dur: 0.12 }, { u: 0.8, pour: 0, dur: 0.1 }]), thays({ face: 'happy', look: 'vos' }, [{ u: 0.75, face: 'starstruck', look: 'cam' }])],
      props: [OLLA(), ...POTS(0, 0.55)],
      fx: [{ kind: 'stream', u0: 0.45, u1: 0.8, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 6 }, { kind: 'fire', u0: 0, u1: 1, at: 'olla', size: 0.28, light: 2 }, { kind: 'smoke', u0: 0, u1: 1, at: 'olla.top', size: 0.25, color: '#ffffff', rate: 0.6 }, { kind: 'sparkle', u0: 0.6, u1: 1, at: 'm2.top', size: 0.08 }],
      labels: [{ u0: 0.35, text: 'TERMO PROPIO ✔', at: 'vos.spout', dy: -100, big: true }],
      cam3: [{ u: 0, a: 0, r: 4.6, h: 1.4, ax: -0.4, ay: 0.85, az: 0.6, shot: 'wide' }, { u: 1, r: 4.0, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:tape_rewind_1' }, { u: 0.45, type: 'pour' }, { u: 0.6, type: 'lib:pop_1', gain: 0.6 }, { u: 0.7, type: 'lib:pop_2', gain: 0.6 }, { u: 0.8, type: 'lib:correct_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Two shot: Tomás and Thays side by side among the sprouted pots, both smiling at the camera; Thays lifts the gourd like a toast. Labels TERMO PROPIO ✔ and YERBA SALVADA ✔. Slow push-in.',
    anim: inv({ people: [vos({ hold: 'termo', face: 'happy', look: 'cam' }), thays({ hold: 'mate', face: 'laugh', look: 'cam' })], props: [OLLA(), ...POTS(1)],
      labels: [{ u0: 0.05, text: 'TERMO PROPIO ✔', xy: [520, 560] }, { u0: 0.15, text: 'YERBA SALVADA ✔', xy: [520, 660] }],
      cam3: [{ u: 0, on: 'thays.head', shot: 'two', a: 0 }, { u: 1, on: 'thays.head', shot: 'two', a: 0, r: 2.6, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:correct_1', gain: 0.6 }, { u: 0.15, type: 'lib:party_horn_1', gain: 0.5 }] }) });

const j = { id: ID, title: 'Un mate con Carlos Thays', thumb: { lines: ['NUNCA LE PIDAS', 'UN MATE A THAYS'] },
  caption: '¿Sabías que si viajás a 1895 y le pedís un mate a Carlos Thays, hoy te quedás sin yerba? 🧉⏳🌱\nSeguime para más datos de mate.', hashtags: ['#mate', '#historia', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Time-travel chain reaction: you ask Carlos Thays for a mate in 1895, he uses the hot water in which he was soaking the yerba seeds, none sprouts, the first modern yerbal of Misiones (1903) is never planted and in 2026 your gourd is empty; moral: bring your own termo.',
    timeline: ['2026 kitchen (1a) -> 1895 greenhouse (1b, 2) -> flash-forward 2026 (3) -> 1895 (4-6) -> 1903 Misiones (7) -> 2026 (8) -> 1895 again, fixed (9-10).'],
    links: ['1 you travel back -> 2 you ask Thays for a mate', '2 -> 3 the result announced', '3 -> 4 what Thays was doing with the hot water', '4 -> 5 he uses it for your mate', '5 -> 6 the seeds dry', '6 -> 7 no plantation in 1903', '7 -> 8 no yerba today', '8 -> 9 the fix: your own termo; the pots sprout'],
    objects: ['seed pot (olla): on a fire in the greenhouse; emptied into the termo in 5; fire out until 9', 'five terracotta pots: no sprouts in 6, sprout in 9, sprouted in 10', 'Thays: termo and gourd in 2-5, gourd in 10', 'Tomás: gourd in 2026; his own termo in 9-10'],
    facts: ['1895: Carlos Thays, director of the parks of Buenos Aires, made yerba seeds germinate after a long soak in hot water.', '1903: first large modern yerba plantation in San Ignacio, Misiones.'],
    places: { casita: 'Tomás\' dollhouse kitchen, today', invernadero: 'Buenos Aires botanical greenhouse, 1895', mision: 'San Ignacio, Misiones, red earth' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers', thays: 'Carlos Thays, French gardener of Buenos Aires: bowler hat, moustache, dark suit' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
