// Generator for docs/sabias/2026-11-30/2026-11-30_soplar_bombilla.json — "¿Sabías que…?" type "si", chain reaction:
// you blow into the bombilla instead of sucking → the yerba flies across the patio → it lands in the eyes of your neighbour Coco →
// Coco is the one who ceba in the popular Sívori stand of the Monumental → 84,000 fans without mate in the middle of a superclásico →
// and all 84,000 know where you live. Twist: from now on, the bombilla is always sucked.
// Facts kept true: blowing into the bombilla is the classic mate faux pas; the Sívori is a popular stand of River's Monumental;
// the Monumental holds about 84,000 people; the superclásico is River vs Boca.
// Run: node docs/sabias/2026-11-30/b_soplar_bombilla.js
const fs = require('fs'), path = require('path');
const DAY = '2026-11-30', ID = DAY + '_soplar_bombilla';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), COCO = at(1.75, 215); const cocoFace = +(Math.atan2(VOS.x - COCO.x, VOS.z - COCO.z) * 180 / Math.PI).toFixed(1);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  coco: { skin: '#e9b98f', hair: '#2b2b2b', hairStyle: 'short', hat: 'cap', hatColor: '#e5302a', mustache: true, scarf: '#e5302a', shirt: '#f4f1ea', pants: '#2b2b2b' } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const coco = (k0 = {}, extra = []) => ({ id: 'coco', look: look.coco, keys: [{ u: 0, px: COCO.x, pz: COCO.z, faceTo: 'vos', s: 560, hold: 'termo', L: [-60, -240], R: [60, -240], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const YERBA = ['#4a8a3a', '#6fae4f', '#3b6e2c'];
const yerbaOnCoco = (u0, u1, n = 14) => ({ kind: 'burst', u0, u1, at: 'coco.head', n, speed: 0.3, secs: 1.2, colors: YERBA, dir: [0, -1, 0] });
const camTable = (r = 4.4) => [{ u: 0, a: -8, r, h: 1.6, ax: -0.3, ay: 0.7, az: -0.9 }, { u: 1, r: r - 0.6, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si soplás la bombilla en vez de chupar,', 'tense',
  { f: 1.2, direction: 'Close on Tomás (short dark hair, light blue shirt) at the patio table, lips on the bombilla: instead of sucking he puffs his cheeks and blows. Bubbles boil up out of the gourd. Label SOPLAR ✘ in red over the mate.',
    anim: patio({ people: [vos({ face: 'sip', act: 'drink', look: null }, [{ u: 0.3, face: 'determined' }]), coco({ face: 'happy', look: 'center' })],
      fx: [{ kind: 'bubbles', u0: 0.25, u1: 1, at: 'vos.mate', n: 8, r: 9, rise: 160, speed: 1.2 }],
      labels: [{ u0: 0.4, text: 'SOPLAR ✘', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: -15, r: 1.9, h: 0.25, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.25, type: 'lib:bubble_1' }, { u: 0.4, type: 'buzz' }] }) });
say('la yerba sale volando por todo el patio', 'excited',
  { f: 1.1, direction: 'Wide family patio: the whole yerba erupts out of Tomás\' gourd in a green fountain and flies across the patio in an arc, towards the neighbour standing by the table. The dog jumps up. Camera wide, slight shake.',
    anim: patio({ people: [vos({ face: 'shock', look: 'coco' }, [{ u: 0.25, mateEmpty: true }]), coco({ face: 'happy', look: 'cam' })], dogUp: 0.3,
      fx: [{ kind: 'burst', u0: 0.2, u1: 1, at: 'vos.mate', n: 90, speed: 1.8, secs: 1.5, colors: YERBA, dir: [-1.2, 1.4, -0.5] }],
      labels: [{ u0: 0.35, text: 'YERBA EN EL AIRE', xy: [520, 600] }], shake: [{ u0: 0.2, u1: 0.35, a: 3 }],
      cam3: camTable(5), sounds: [{ u: 0.2, type: 'lib:explosion_2', gain: 0.6 }, { u: 0.3, type: 'lib:whoosh_2' }] }) });
say('y le cae en los ojos a tu vecino Coco.', 'surprised',
  { f: 1.1, direction: 'Neighbour Coco (red cap, moustache, red scarf, white shirt, a termo in his hand) turns, and the green cloud lands right in his face: yerba rains down on him, he screams with his eyes shut. Label VECINO COCO.',
    anim: patio({ people: [vos({ face: 'scared', look: 'coco', mateEmpty: true }), coco({ face: 'happy', look: 'vos' }, [{ u: 0.25, face: 'scream', jump: 0.05 }])],
      fx: [yerbaOnCoco(0.2, 1, 40)], labels: [{ u0: 0.35, text: 'VECINO COCO', at: 'coco.head', dy: -190, big: true }], shake: [{ u0: 0.25, u1: 0.35, a: 3 }],
      cam3: [{ u: 0, on: 'coco.head', a: cocoFace + 20, r: 3.0, h: -0.2, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.5, dur: 1 }],
      sounds: [{ u: 0.25, type: 'lib:body_thud_1', gain: 0.5 }, { u: 0.3, type: 'lib:faah_1', gain: 0.8 }] }) });
say('Coco es el que ceba en la popular Sívori del Monumental.', 'tense',
  { f: 1.2, direction: 'Cut to the Monumental seen from high above, packed with red-and-white fans. Label POPULAR SÍVORI pops over one end of the stands, then CEBADOR: COCO under it. Camera slowly orbits.',
    anim: { world: 'cancha', light: 'sun', people: [], props: [], fx: [],
      labels: [{ u0: 0.15, text: 'POPULAR SÍVORI', at: [0, 6, -17], big: true }, { u0: 0.5, text: 'CEBADOR: COCO', xy: [520, 1150] }],
      cam3: [{ u: 0, a: 10, r: 52, h: 46, ax: 0, ay: 0, az: -3 }, { u: 1, a: 30, r: 46, h: 40, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:party_horn_1', gain: 0.5 }, { u: 0.5, type: 'lib:pop_2' }] } });
say('Sin él, ochenta y cuatro mil hinchas se quedan sin mate en pleno superclásico.', 'sad',
  { f: 1.3, direction: 'Lower over the stands: the crowd of fans, the red counter runs 0 → 84.000 with the label HINCHAS SIN MATE, then the big label SUPERCLÁSICO slams in. Disappointed groan from the crowd.',
    anim: { world: 'cancha', light: 'sun', people: [], props: [], fx: [],
      counter: { u0: 0.08, u1: 0.7, from: 0, to: 84000, label: 'HINCHAS SIN MATE' }, labels: [{ u0: 0.72, text: 'SUPERCLÁSICO', xy: [520, 1150], big: true }],
      cam3: [{ u: 0, a: 40, r: 34, h: 18, ax: 0, ay: 2, az: 0 }, { u: 1, a: 55, r: 30, h: 15, dur: 1 }],
      sounds: [{ u: 0.08, type: 'lib:cash_3', gain: 0.5 }, { u: 0.72, type: 'lib:vine_boom_1', gain: 0.8 }, { u: 0.8, type: 'lib:disappointed_1', gain: 0.7 }] } });
say('Y los ochenta y cuatro mil saben dónde vivís.', 'funny',
  { f: 1.2, direction: 'Back in the patio: Coco, still covered in yerba, slowly points at Tomás with an angry face. Tomás freezes, sweating, the empty gourd in his hand. Label 84.000 HINCHAS EN CAMINO; the ground rumbles like a crowd is coming.',
    anim: patio({ people: [vos({ face: 'scared', look: 'cam', mateEmpty: true }), coco({ face: 'rage', look: 'vos' }, [{ u: 0.15, R: 'vos.head', dur: 0.25 }])],
      fx: [yerbaOnCoco(0, 1, 10), { kind: 'sweat', u0: 0.2, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.35, text: '84.000 HINCHAS EN CAMINO', xy: [520, 560] }], shake: [{ u0: 0.5, u1: 1, a: 3 }],
      cam3: camTable(4.2), sounds: [{ u: 0.15, type: 'lib:record_scratch_1', gain: 0.7 }, { u: 0.5, type: 'lib:boom_3', gain: 0.6 }, { u: 0.6, type: 'lib:suspense_1', gain: 0.6 }] }) });
say('Así que la bombilla, siempre se chupa.', 'funny',
  { f: 1, direction: 'Close on Tomás: with a new full gourd he sucks the bombilla very carefully, eyes wide, sweating, an exaggerated innocent sip. Label CHUPAR ✔ pops in with a ding.',
    anim: patio({ people: [vos({ face: 'suck', act: 'drink', look: 'cam' }), coco({ face: 'angry', look: 'vos' })], fx: [{ kind: 'sweat', u0: 0, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.35, text: 'CHUPAR ✔', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.head', a: -10, r: 2.4, h: 0, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.1, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.35, type: 'lib:correct_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide patio: Tomás smiles nervously at the camera with his mate, Coco behind him still dripping yerba, arms crossed. Two labels stacked: SOPLAR ✘ and CHUPAR ✔. Slow push-in.',
    anim: patio({ people: [vos({ face: 'worried', look: 'cam' }), coco({ face: 'angry', look: 'vos' })], fx: [yerbaOnCoco(0, 1, 8)],
      labels: [{ u0: 0.05, text: 'SOPLAR ✘', xy: [520, 560] }, { u0: 0.15, text: 'CHUPAR ✔', xy: [520, 660] }],
      cam3: camTable(4.6), sounds: [{ u: 0.05, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Soplar la bombilla', thumb: { lines: ['NUNCA SOPLES', 'LA BOMBILLA'] },
  caption: '¿Sabías que si soplás la bombilla en vez de chupar, pasa esto? 🧉💨🏟️\nSeguime para más datos de mate.', hashtags: ['#mate', '#bombilla', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction from one forbidden move: blowing into the bombilla sends the yerba into the eyes of neighbour Coco, the only cebador of the Sívori stand at the Monumental; 84,000 fans are left without mate in the middle of a superclásico, and they all know where you live.',
    timeline: ['One sunny afternoon in the patio; the stadium shots are a cut-away.'],
    links: ['1 blowing -> 2 yerba flies', '2 -> 3 lands on Coco', '3 -> 4 who Coco is', '4 -> 5 the stadium without mate', '5 -> 6 the threat', '6 -> 7 lesson: suck'],
    objects: ['Tomás\' mate: right hand; yerba blown out in 2, empty in 3-6, a new full one in 7', 'Coco\'s termo: in his hand the whole time', 'yerba on Coco: from 3 to the end'],
    facts: ['Blowing into the bombilla is the classic mate faux pas.', 'The Sívori is a popular stand of River Plate\'s Estadio Monumental.', 'The Monumental holds about 84,000 people.', 'The superclásico is River Plate vs Boca Juniors.'],
    places: { patio: 'family patio with a round table', cancha: 'the Monumental as a toy stadium, seen from above' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers', coco: 'vecino Coco: red cap, black moustache, red scarf, white shirt, black trousers, a termo in his hand' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
