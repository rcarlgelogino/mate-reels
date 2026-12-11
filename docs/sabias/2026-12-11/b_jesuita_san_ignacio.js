// Generator for docs/sabias/2026-12-11/2026-12-11_jesuita_san_ignacio.json — "¿Sabías que…?" type "si":
// if you make mate in the ruins of San Ignacio Miní, Misiones, on a Friday at dusk, a Jesuit from 1767 appears and asks for one;
// he has not had mate for 259 years, drinks the whole termo in one sip, hands the gourd back, says "está lavado" and vanishes with your bombilla.
// Facts kept true: San Ignacio Miní is a Jesuit-Guaraní mission in Misiones, its ruins a UNESCO World Heritage Site (1984);
// the Jesuits of the missions grew yerba mate in plantations; Charles III expelled them from Spanish America in 1767 (2026 - 1767 = 259 years).
// Run: node docs/sabias/2026-12-11/b_jesuita_san_ignacio.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-11', ID = DAY + '_jesuita_san_ignacio';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a', hat: 'cap', hatColor: '#e05a2a' },
  jes: { size: 'old', skin: '#e4ecf2', hair: '#e8e8e8', hairStyle: 'none', hat: 'jesuit', dress: '#1e1e24', shirt: '#1e1e24', collar: true, shoes: '#1a1a1a' } };
const VOS = { x: 0.55, z: 0.9 }, JES = { x: -0.55, z: 0.9 };
const WATER = '#cfeeff';
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, hold: 'both', face: 'happy', look: 'cam', ...k0 }, ...extra] });
const jes = (k0 = {}, extra = []) => ({ id: 'jes', look: look.jes, keys: [{ u: 0, px: JES.x, pz: JES.z, face: 'smile', look: 'vos', ...k0 }, ...extra] });
const ruinas = o => ({ world: 'mision', light: 'dusk', agent: [{ u: 0, ak: 0.85 }], seats: [], props: [], fx: [], sounds: [], ...o });
const two = (r = 4.2) => [{ u: 0, a: 0, r, h: 1.3, ax: 0, ay: 0.9, az: 0.9, shot: 'two' }, { u: 1, r: r - 0.5, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the over-specific situation
say('¿Sabías que si cebás un mate en las ruinas de San Ignacio Miní, un viernes al atardecer,', 'tense',
  { f: 1.1, direction: 'Wide at dusk over the Jesuit mission swallowed by jungle: red earth, the sandstone church front, arcades and rows half eaten by green. Label SAN IGNACIO MINÍ · MISIONES. Camera cranes down towards a tourist (orange cap, light blue shirt) standing in the plaza with termo and mate.',
    anim: ruinas({ people: [vos({ face: 'happy', look: 'center' })],
      labels: [{ u0: 0.2, text: 'SAN IGNACIO MINÍ', xy: [520, 520], big: true }, { u0: 0.45, text: 'MISIONES', xy: [520, 620] }],
      cam3: [{ u: 0, a: -8, r: 15, h: 7, ax: 0, ay: 1.5, az: -4, shot: 'wide' }, { u: 1, a: -4, r: 5.5, h: 1.8, ax: 0.3, ay: 1, az: 0.4, dur: 1 }],
      sounds: [{ u: 0.05, type: 'birds' }, { u: 0.2, type: 'lib:pop_2' }] }) },
  { f: 0.9, direction: 'Medium on Tomás: he pours water from the green termo into his gourd and smiles. Labels VIERNES ✔ and ATARDECER ✔ pop in one after the other. The church bell tolls once.',
    anim: ruinas({ people: [vos({}, [{ u: 0.1, pour: 0.6, dur: 0.12 }, { u: 0.8, pour: 0, dur: 0.1 }])], fx: [{ kind: 'stream', u0: 0.15, u1: 0.8, at: 'vos.spout', to: 'vos.mate', color: WATER, w: 7 }],
      labels: [{ u0: 0.25, text: 'VIERNES ✔', at: 'vos.head', dy: -200 }, { u0: 0.55, text: 'ATARDECER ✔', at: 'vos.head', dy: -270 }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'medium', a: 8, r: 3.0, h: 0, ax: 0, ay: -0.35, az: 0 }, { u: 1, r: 2.7, dur: 1 }],
      sounds: [{ u: 0.15, type: 'pour' }, { u: 0.25, type: 'lib:correct_1', gain: 0.6 }, { u: 0.55, type: 'lib:correct_1', gain: 0.6 }, { u: 0.8, type: 'lib:undertaker_bell_1', gain: 0.5 }] }) });
// 2 — the ghost appears
say('se te aparece un jesuita de mil setecientos sesenta y siete y te pide uno?', 'surprised',
  { f: 1.1, direction: 'A white cartoon smoke cloud pops next to Tomás and out of it steps a pale old Jesuit in a black cassock and wide black hat. Label JESUITA · 1767. Tomás jumps. The Jesuit smiles and holds out his hand for the mate.',
    anim: ruinas({ people: [vos({ face: 'happy', look: 'center' }, [{ u: 0.25, face: 'scream', jump: 0.06, look: 'jes' }]), jes({ hide: true }, [{ u: 0.22, hide: false }, { u: 0.6, pose: 'give', face: 'happy', talk: true }])],
      fx: [{ kind: 'puff', u0: 0.15, u1: 0.8, at: 'jes.head', n: 8, size: 0.5 }],
      labels: [{ u0: 0.3, text: 'JESUITA · 1767', at: 'jes.head', dy: -200, big: true }],
      cam3: two(4.4), shake: [{ u0: 0.2, u1: 0.35, a: 3 }],
      sounds: [{ u: 0.18, type: 'lib:boom_3', gain: 0.6 }, { u: 0.25, type: 'lib:vine_boom_1', gain: 0.7 }, { u: 0.65, type: 'lib:pop_1' }] }) });
// 3 — the real date: 1767, 259 years
say('Los echaron ese año, y hace doscientos cincuenta y nueve años que no toma mate.', 'sad',
  { f: 1.2, direction: 'Close on the Jesuit: tears run down his pale face as he stares at Tomás\' gourd. A yellow counter runs 0 → 259 with the label AÑOS SIN MATE. Slow push-in.',
    anim: ruinas({ people: [vos({ face: 'worried', look: 'jes' }), jes({ face: 'cry', look: 'vos', pose: 'give' })],
      counter: { u0: 0.15, u1: 0.85, from: 0, to: 259, label: 'AÑOS SIN MATE' },
      labels: [{ u0: 0.05, text: 'EXPULSADOS EN 1767', xy: [520, 520] }],
      cam3: [{ u: 0, on: 'jes.head', shot: 'close', a: 10, r: 2.6, h: 0, ax: 0, ay: -0.15, az: 0 }, { u: 1, r: 2.2, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:disappointed_1', gain: 0.6 }, { u: 0.15, type: 'lib:cash_3', gain: 0.5 }, { u: 0.85, type: 'lib:coin_2' }] }) });
// 4 — the whole termo in one sip
say('Se toma el termo entero de un sorbo,', 'excited',
  { f: 1.1, direction: 'Two-shot: the Jesuit now holds Tomás\' gourd and sucks hard; Tomás pours and pours, a long stream from the termo into the Jesuit\'s gourd, while a counter on the termo runs 1.000 → 0 ML. Tomás\' face: shock.',
    anim: ruinas({ people: [vos({ hold: 'termo', pour: 0.7, face: 'shock', look: 'jes' }), jes({ hold: 'mate', act: 'drink', face: 'sip', look: 'center' })],
      fx: [{ kind: 'stream', u0: 0, u1: 0.9, at: 'vos.spout', to: 'jes.mate', color: WATER, w: 9 }],
      counter: { u0: 0.05, u1: 0.85, from: 1000, to: 0, unit: ' ML', label: 'TERMO', lin: true },
      cam3: two(4.0),
      sounds: [{ u: 0.05, type: 'pour' }, { u: 0.2, type: 'suck' }, { u: 0.85, type: 'lib:slow_motion_1', gain: 0.5 }] }) });
// 5 — the punchline
say('te devuelve el mate y te dice: está lavado.', 'funny',
  { f: 1.1, direction: 'The Jesuit hands the gourd back with a disappointed face and a lecturing finger. Label ESTÁ LAVADO slams in. Cut-in close on Tomás: his face turns red with rage.',
    anim: ruinas({ people: [vos({ hold: 'termo', face: 'shock', look: 'jes' }, [{ u: 0.55, face: 'rage' }]), jes({ hold: 'mate', pose: 'give', face: 'disgusted', look: 'cam', talk: true }, [{ u: 0.45, pose: 'point' }])],
      labels: [{ u0: 0.3, text: 'ESTÁ LAVADO', at: 'jes.head', dy: -200, big: true }],
      cam3: [{ u: 0, on: 'jes.head', shot: 'medium', a: 6, r: 3.0, h: 0, ax: 0, ay: -0.3, az: 0 }, { u: 0.5, on: 'vos.head', shot: 'close', a: -6, r: 2.2, h: 0, ax: 0, ay: -0.1, az: 0 }, { u: 1, on: 'vos.head', r: 1.9, dur: 0.25 }],
      sounds: [{ u: 0.3, type: 'lib:vine_boom_1', gain: 0.9 }, { u: 0.55, type: 'lib:record_scratch_1', gain: 0.6 }] }) });
// 6 — the vanishing with the bombilla
say('Y desaparece en una nube de humo, con tu bombilla de alpaca.', 'funny',
  { f: 1.1, direction: 'The Jesuit winks and vanishes in a big white smoke cloud; the gourd drops back into Tomás\' hand, but the bombilla is gone. Label SE LLEVÓ TU BOMBILLA. Insert on the gourd without bombilla.',
    anim: ruinas({ people: [vos({ hold: 'both', face: 'shock', look: 'jes' }, [{ u: 0.4, mateNoBomb: true }, { u: 0.6, look: 'cam', face: 'sad' }]), jes({ face: 'sly', look: 'cam' }, [{ u: 0.3, hide: true }])],
      fx: [{ kind: 'puff', u0: 0.25, u1: 1, at: 'jes.head', n: 10, size: 0.6 }],
      labels: [{ u0: 0.5, text: 'SE LLEVÓ TU BOMBILLA', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, a: 0, r: 4.2, h: 1.3, ax: 0, ay: 0.9, az: 0.9, shot: 'two' }, { u: 0.55, on: 'vos.mate', shot: 'insert', a: 6, r: 1.6, h: 0.3, ax: 0, ay: 0.15, az: 0 }, { u: 1, on: 'vos.mate', r: 1.35, dur: 0.45 }],
      sounds: [{ u: 0.25, type: 'lib:boom_3', gain: 0.6 }, { u: 0.5, type: 'lib:huh_cat_1', gain: 0.6 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás alone in the ruins at dusk, empty termo and a gourd without bombilla, smoke still drifting. The church bell tolls. Three labels: SIN TERMO, SIN BOMBILLA, MATE LAVADO. Slow pull back to the jungle-covered mission.',
    anim: ruinas({ people: [vos({ face: 'confused', look: 'cam', mateNoBomb: true })],
      fx: [{ kind: 'puff', u0: 0, u1: 0.5, at: [-0.55, 1.6, 0.9], n: 3, size: 0.4 }],
      labels: [{ u0: 0.05, text: 'SIN TERMO', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN BOMBILLA', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'MATE LAVADO', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'medium', a: -4, r: 3.0, h: 0.3, ax: 0, ay: -0.3, az: 0 }, { u: 1, r: 4.2, h: 0.9, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:undertaker_bell_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'El jesuita de San Ignacio', thumb: { lines: ['UN JESUITA DE 1767', 'TE PIDE UN MATE'] },
  caption: '¿Sabías que si cebás un mate en las ruinas de San Ignacio Miní un viernes al atardecer, se te aparece un jesuita de 1767 y te pide uno? 🧉⛪👻\nSeguime para más datos de mate.', hashtags: ['#mate', '#misiones', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'An over-specific "did you know": mate in the ruins of San Ignacio Miní on a Friday at dusk summons a Jesuit expelled in 1767; after 259 years without mate he drinks the whole termo in one sip, says the mate is "lavado" and vanishes with your bombilla.',
    timeline: ['One Friday at dusk in the ruins; one continuous moment.'],
    links: ['1 place and time ticks -> 2 the Jesuit appears and asks for a mate', '2 -> 3 why he is so thirsty (1767, 259 years)', '3 -> 4 he empties the termo', '4 -> 5 he calls it lavado', '5 -> 6 he vanishes with the bombilla', '6 -> 7 call to action'],
    objects: ['termo: Tomás\' left hand throughout, empty after 4', 'mate: Tomás 1-3, the Jesuit 4-5, back to Tomás without bombilla in 6-7'],
    facts: ['San Ignacio Miní is a Jesuit-Guaraní mission in Misiones; its ruins are a UNESCO World Heritage Site since 1984.', 'The Jesuit missions grew yerba mate in plantations.', 'Charles III expelled the Jesuits from Spanish America in 1767; 2026 - 1767 = 259 years.', '"Lavado" is what you call a mate whose yerba has lost its taste.'],
    places: { mision: 'the Jesuit mission of San Ignacio Miní, half eaten by the jungle (ruins), at dusk' } },
  cast: { vos: 'Tomás, about 25, tourist: orange cap, light blue shirt, beige trousers', jes: 'the ghost of an old Jesuit: very pale skin, black cassock, wide black hat, white collar' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
