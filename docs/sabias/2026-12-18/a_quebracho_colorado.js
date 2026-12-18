// Generator for docs/sabias/2026-12-18/2026-12-18_quebracho_colorado.json — "¿Sabías que…?" type "recomendable":
// "¿Sabías que para el mate lo recomendable es yerba con palo, y no un tronco de quebracho colorado?" (yerba "con palo" taken literally).
// Facts kept true: Argentine law (Código Alimentario, art. 1193) lets "yerba con palo" carry at most 35 % stems;
// the name quebracho comes from "quiebra hacha" because the wood is so hard; quebracho colorado wood is denser than water and sinks;
// it grows in the Chaco forest (Chaco, Santiago del Estero, Formosa).
// Run: node docs/sabias/2026-12-18/a_quebracho_colorado.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-18', ID = DAY + '_quebracho_colorado';
const LOOK = { skin: '#efc9a6', hair: '#4a2c1a', hairStyle: 'curly', shirt: '#e5483a', pants: '#3b5b9a' };
const SEAT = { x: 0, z: -0.75 };
const WOOD = ['#7a2e1a', '#9a4022', '#5a2414', '#b5552f'], STEEL = ['#cfd3d8', '#9aa1aa', '#eef1f4'], YERBA = ['#6f8f2a', '#8aa83a', '#4f6a1e'];
const UP = [-60, -440]; // machete raised over the head
const facu = (k0 = {}, extra = []) => ({ id: 'facu', look: LOOK, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const SIGN = { id: 'cartel', kind: 'sign', keys: [{ u: 0, px: 2.9, py: 0, pz: 0.6, text: 'QUEBRACHO COLORADO|CHACO', w: 1.4 }] };
const machete = (keys) => ({ id: 'machete', kind: 'machete', keys });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [SIGN], fx: [], sounds: [], ...o });
const logIn = (u0, u1) => ({ kind: 'debris', u0, u1, at: [0, 2.6, -0.45], n: 26, speed: 1.2, dir: [0, -2, 0], spread: [0.25, 0.4, 0.25], secs: 1.2, colors: WOOD });
const camMate = (a = 10, r = 1.8) => [{ u: 0, on: 'facu.mate', a, r, h: 0.3, ax: 0, ay: 0.18, az: 0, shot: 'insert' }, { u: 1, r: r - 0.3, dur: 1 }];
const camHead = (r = 2.5) => [{ u: 0, on: 'facu.head', a: 0, r, h: 0.05, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 1, r: r - 0.3, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para el mate lo recomendable es yerba con palo,', 'neutral',
  { f: 1, direction: 'Wide dollhouse kitchen in the sun: Facu (curly brown hair, red T-shirt) sits behind the table with his gourd and smiles. A yerba pack sits on the table next to him. Label YERBA CON PALO pops in over the gourd. A wooden sign QUEBRACHO COLORADO · CHACO stands on the lawn (not yet important). Camera high front, slow push-in.',
    anim: casa({ people: [facu()], props: [SIGN, { id: 'paquete', kind: 'yerba', keys: [{ u: 0, at: 'facu.L', dy: 20 }] }],
      labels: [{ u0: 0.35, text: 'YERBA CON PALO', at: 'facu.mate', dy: -170 }],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.5, ax: 0, ay: 0.7, az: -0.7, shot: 'wide' }, { u: 1, r: 4.0, h: 2.2, dur: 1 }],
      sounds: [{ u: 0.1, type: 'rustle' }, { u: 0.35, type: 'lib:pop_1' }] }) },
  { f: 0.9, direction: 'Insert on the gourd: green yerba with a few tiny stems glistens, a little steam. Label HASTA 35 % DE PALO. Facu nods, proud.',
    anim: casa({ people: [facu({ face: 'proud', look: null }, [{ u: 0.4, nod: 1 }])],
      fx: [{ kind: 'burst', u0: 0.05, u1: 0.6, at: 'facu.mate', n: 10, speed: 0.25, secs: 0.6, colors: YERBA, dir: [0, 0.6, 0] }],
      labels: [{ u0: 0.25, text: 'HASTA 35 % DE PALO', at: 'facu.mate', dy: -160 }],
      cam3: camMate(10, 1.8), sounds: [{ u: 0.25, type: 'lib:pop_2' }] }) });
say('y no un tronco de quebracho colorado?', 'surprised',
  { f: 1.1, direction: 'Medium on Facu: a shadow, then big dark-red wood chunks of a quebracho trunk crash down from above straight into his gourd, his arm sinks under the weight. Label QUEBRACHO COLORADO slams in. Camera shake. His face: surprised, then delighted, he has not understood.',
    anim: casa({ people: [facu({ face: 'surprised', look: null }, [{ u: 0.3, R: [45, -250], dur: 0.12 }, { u: 0.6, face: 'happy', look: 'cam' }])], fx: [logIn(0.1, 0.9)],
      labels: [{ u0: 0.3, text: 'QUEBRACHO COLORADO', xy: [520, 560], big: true }], shake: [{ u0: 0.28, u1: 0.45, a: 3 }],
      cam3: [{ u: 0, on: 'facu.head', a: 8, r: 3.4, h: 0.4, ax: 0, ay: -0.3, az: 0, shot: 'medium' }, { u: 1, r: 3.0, dur: 1 }],
      sounds: [{ u: 0.08, type: 'lib:whoosh_2' }, { u: 0.3, type: 'lib:metal_pipe_1', gain: 0.7 }, { u: 0.32, type: 'lib:vine_boom_1', gain: 0.6 }] }) },
  { f: 0.9, direction: 'Wide from the lawn: the wooden sign QUEBRACHO COLORADO · CHACO in the foreground, behind it the little kitchen where Facu holds his gourd, now heaped with red wood. Camera slides sideways.',
    anim: casa({ people: [facu({ face: 'happy', look: 'cam', R: [45, -260] })],
      cam3: [{ u: 0, a: 35, r: 7.5, h: 1.8, ax: 1.6, ay: 1.0, az: 0, shot: 'wide' }, { u: 1, a: 25, r: 7.0, dur: 1 }],
      sounds: [{ u: 0.2, type: 'birds', gain: 0.5 }] }) });
say('Su nombre viene de «quiebra hacha»:', 'tense',
  { f: 1.1, direction: 'Medium on Facu: he lifts a machete high over his head with his left hand, the gourd of red wood in his right. Label «QUIEBRA HACHA» pops in over the gourd. Determined face. Camera low, the machete glints.',
    anim: casa({ people: [facu({ face: 'determined', look: 'facu.mate', R: [45, -260] }, [{ u: 0.15, L: UP, dur: 0.25 }])],
      props: [SIGN, machete([{ u: 0, at: 'facu.L', rot: 0.3 }])],
      fx: [{ kind: 'sparkle', u0: 0.45, u1: 0.7, at: 'machete.top', size: 0.08 }],
      labels: [{ u0: 0.35, text: '«QUIEBRA HACHA»', at: 'facu.mate', dy: -180, big: true }],
      cam3: [{ u: 0, on: 'facu.head', a: -10, r: 3.2, h: -0.4, ax: 0, ay: -0.2, az: 0, shot: 'low' }, { u: 1, r: 2.9, dur: 1 }],
      sounds: [{ u: 0.2, type: 'swish' }, { u: 0.45, type: 'lib:sonic_ring_1', gain: 0.5 }, { u: 0.6, type: 'lib:suspense_1', gain: 0.6 }] }) });
say('es tan duro que te parte el machete al medio.', 'surprised',
  { f: 1, direction: 'Insert on the gourd: the machete comes down on the red wood: CLANG, a shower of glowing sparks, the blade snaps and steel pieces fly away. The wood has not a scratch. Label MACHETE ✖.',
    anim: casa({ people: [facu({ face: 'determined', look: null, R: [45, -260], L: UP }, [{ u: 0.15, L: 'facu.mate', dur: 0.08 }, { u: 0.5, L: [-45, -235], dur: 0.2, face: 'shock' }])],
      props: [SIGN, machete([{ u: 0, at: 'facu.L', rot: 0.3 }, { u: 0.25, hide: true }])],
      fx: [{ kind: 'sparks', u0: 0.22, u1: 0.6, at: 'facu.mate', n: 40, speed: 1.4, color: '#ffd23a' }, { kind: 'burst', u0: 0.24, u1: 1, at: 'facu.mate', n: 14, speed: 1.2, secs: 1.0, colors: STEEL, dir: [1, 1.2, 0.4] }],
      labels: [{ u0: 0.35, text: 'MACHETE ✖', at: 'facu.mate', dy: -170, big: true }], shake: [{ u0: 0.22, u1: 0.4, a: 4 }],
      cam3: camMate(-8, 2.0), sounds: [{ u: 0.22, type: 'lib:metal_pipe_1' }, { u: 0.26, type: 'lib:glass_crack_2', gain: 0.6 }, { u: 0.4, type: 'clank' }] }) });
say('Y es tan pesado que no flota: se hunde en el agua del mate.', 'neutral',
  { f: 1.2, direction: 'Insert: Facu, termo now in his left hand, pours water onto the red wood; the water level rises, the wood sinks to the bottom and big bubbles come up. Label SE HUNDE. Facu leans in, confused.',
    anim: casa({ people: [facu({ hold: 'both', L: [-70, -300], R: [60, -280], face: 'confused', look: null }, [{ u: 0.1, pour: 0.6, dur: 0.12 }, { u: 0.8, pour: 0, dur: 0.1 }])],
      fx: [{ kind: 'stream', u0: 0.15, u1: 0.8, at: 'facu.spout', to: 'facu.mate', color: '#cfeeff', w: 7 }, { kind: 'bubbles', u0: 0.35, u1: 1, at: 'facu.mate', n: 6, size: 0.022, rise: 0.25, speed: 0.8 }, { kind: 'bigbubble', u0: 0.6, u1: 0.9, at: 'facu.mate' }],
      labels: [{ u0: 0.45, text: 'SE HUNDE', at: 'facu.mate', dy: -170, big: true }],
      cam3: camMate(12, 1.9), sounds: [{ u: 0.15, type: 'pour' }, { u: 0.5, type: 'lib:bubble_1' }, { u: 0.75, type: 'lib:bubble_1' }] }) });
say('Lo más probable es que te quedes sin machete, sin bombilla y sin dientes.', 'funny',
  { f: 0.8, direction: 'Close on the table: only the broken machete handle lies next to Facu. Label SIN MACHETE. He shrugs.',
    anim: casa({ people: [facu({ face: 'confused', look: 'cam', pose: 'shrug' })],
      props: [SIGN, { id: 'mango', kind: 'machete', keys: [{ u: 0, at: 'facu.L', rot: 1.4, s3: 0.5 }] }],
      labels: [{ u0: 0.15, text: 'SIN MACHETE', at: 'facu.head', dy: -160 }],
      cam3: camHead(2.6), sounds: [{ u: 0.15, type: 'lib:huh_cat_1', gain: 0.6 }] }) },
  { f: 0.9, direction: 'Insert on the gourd: he pushes the bombilla into the wood, it bends like a noodle and snaps, silver bits jump off. Label SIN BOMBILLA.',
    anim: casa({ people: [facu({ face: 'determined', look: null }, [{ u: 0.2, L: 'facu.mate', dur: 0.15 }, { u: 0.45, mateNoBomb: true, face: 'shock' }])],
      fx: [{ kind: 'burst', u0: 0.45, u1: 1, at: 'facu.mate', n: 12, speed: 0.8, secs: 0.9, colors: STEEL, dir: [0, 1.2, 0.3] }],
      labels: [{ u0: 0.5, text: 'SIN BOMBILLA', at: 'facu.mate', dy: -160 }],
      cam3: camMate(-10, 1.7), sounds: [{ u: 0.3, type: 'snap' }, { u: 0.45, type: 'lib:glass_crack_1', gain: 0.6 }] }) },
  { f: 1.1, direction: 'Close on Facu: he gives up on the bombilla and bites straight into the wood. CRACK: little white teeth fly out of his mouth, his face turns to pain, he shakes. Label SIN DIENTES.',
    anim: casa({ people: [facu({ face: 'sip', act: 'drink', look: 'center', mateNoBomb: true }, [{ u: 0.35, act: null, face: 'pain', jump: 0.04 }])],
      fx: [{ kind: 'burst', u0: 0.35, u1: 1, at: 'facu.mouth', n: 8, speed: 0.9, secs: 1.0, colors: ['#ffffff', '#f4f2ea'], dir: [0, 0.8, 1] }, { kind: 'stars', u0: 0.4, u1: 1, at: 'facu.head' }],
      labels: [{ u0: 0.4, text: 'SIN DIENTES', at: 'facu.head', dy: -170, big: true }], shake: [{ u0: 0.35, u1: 0.6, a: 4 }],
      cam3: camHead(2.3), sounds: [{ u: 0.35, type: 'lib:glass_crack_2', gain: 0.8 }, { u: 0.4, type: 'lib:faah_1', gain: 0.8 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Facu sits toothless with a gap-tooth grin, the gourd of red wood in his hand, the broken machete handle on the table, the sign QUEBRACHO COLORADO · CHACO on the lawn. Three labels: SIN MACHETE, SIN BOMBILLA, SIN DIENTES. Slow pull back.',
    anim: casa({ people: [facu({ face: 'derp', look: 'cam', mateNoBomb: true })], fx: [{ kind: 'stars', u0: 0, u1: 1, at: 'facu.head' }],
      labels: [{ u0: 0.05, text: 'SIN MACHETE', at: 'facu.head', dy: -220 }, { u0: 0.12, text: 'SIN BOMBILLA', at: 'facu.L', dy: 40 }, { u0: 0.19, text: 'SIN DIENTES', at: 'facu.R', dy: 120 }],
      cam3: [{ u: 0, on: 'facu.head', a: -4, r: 3.2, h: 0.4, ax: 0, ay: -0.2, az: 0, shot: 'full' }, { u: 1, r: 4.2, h: 0.9, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Yerba con palo… de quebracho', thumb: { lines: ['YERBA CON PALO', 'DE QUEBRACHO'] },
  caption: '¿Sabías que para el mate lo recomendable es yerba con palo y no un tronco de quebracho colorado? 🧉🪵🪓\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag that takes "yerba con palo" literally: a quebracho colorado trunk lands in the gourd; true facts (its name means "quiebra hacha", it sinks in water) and the result: no machete, no bombilla, no teeth.',
    timeline: ['One sunny morning in the dollhouse kitchen, one continuous moment.'],
    links: ['1 normal yerba con palo -> 2 the quebracho lands in the gourd', '2 -> 3 the name "quiebra hacha": he raises a machete', '3 -> 4 the machete breaks', '4 -> 5 he pours water anyway: the wood sinks', '5 -> 6 three losses', '6 -> 7 result and call to action'],
    objects: ['mate: right hand all the time; yerba -> red wood (2) -> water poured (5) -> bombilla breaks (6b)', 'machete: left hand in 3, breaks in 4, only the handle left in 6a', 'termo: left hand only in 5', 'sign QUEBRACHO COLORADO · CHACO on the lawn all the time'],
    facts: ['Código Alimentario Argentino art. 1193: yerba con palo has at most 35 % stems.', 'The name quebracho comes from "quiebra hacha" (it breaks the axe), for its very hard wood.', 'Quebracho colorado wood is denser than water and sinks.', 'It grows in the Chaco forest.'],
    places: { casita: 'the dollhouse kitchen on a lawn; a wooden sign QUEBRACHO COLORADO · CHACO stands on the lawn to the right' } },
  cast: { facu: 'Facu, about 25, curly brown hair, red T-shirt, jeans' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
