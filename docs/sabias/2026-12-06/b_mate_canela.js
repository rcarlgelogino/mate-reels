// Generator for docs/sabias/2026-12-06/2026-12-06_mate_canela.json — "¿Sabías que…?" type "si", chain reaction through the old "lenguaje del mate":
// you serve your neighbour Mirta a mate with cinnamon → you just declared your love → she answers with orange peel ("vení a buscarme") →
// her husband Rubén serves you a cold mate (contempt) → then a boiling one ("yo también ardo de amor"). Twist: Rubén is in love with you too.
// Facts kept true (traditional "lenguaje del mate", Río de la Plata folklore): canela = "solo pienso en vos"; cáscara de naranja = "vení a buscarme";
// mate frío = desprecio; mate hirviendo = "yo también ardo de amor".
// Run: node docs/sabias/2026-12-06/b_mate_canela.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-06', ID = DAY + '_mate_canela';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), MIR = at(1.75, 118), RUB = at(1.75, 215);
const faceTo = (A, B) => +(Math.atan2(B.x - A.x, B.z - A.z) * 180 / Math.PI).toFixed(1);
const mirFace = faceTo(MIR, VOS), rubFace = faceTo(RUB, VOS);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  mirta: { skin: '#f1c9a5', hair: '#b5462a', hairStyle: 'curly', glasses: true, shirt: '#e86a9a', pants: '#3a3a4a' },
  ruben: { skin: '#e9b98f', hair: '#4a3a2c', hairStyle: 'short', hat: 'boina', hatColor: '#24324a', mustache: true, shirt: '#f2ece0', pants: '#5a4636' } };
const CANELA = ['#8a4b22', '#a8622e', '#6e3a18'], NARANJA = ['#ff8a1c', '#ffb02a', '#f26a0f'];
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const mirta = (k0 = {}, extra = []) => ({ id: 'mirta', look: look.mirta, keys: [{ u: 0, px: MIR.x, pz: MIR.z, faceTo: 'vos', s: 520, L: [-60, -240], R: [60, -240], face: 'happy', look: 'vos', ...k0 }, ...extra] });
const ruben = (k0 = {}, extra = []) => ({ id: 'ruben', look: look.ruben, keys: [{ u: 0, px: RUB.x, pz: RUB.z, faceTo: 'vos', s: 560, L: [-60, -240], R: [60, -240], face: 'angry', look: 'vos', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const camTable = (r = 4.6) => [{ u: 0, a: -8, r, h: 1.7, ax: -0.2, ay: 0.7, az: -0.6 }, { u: 1, r: r - 0.6, dur: 1 }];
const camHead = (id, a, r = 2.8) => [{ u: 0, on: id + '.head', a, r, h: -0.1, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: r - 0.4, dur: 1 }];
const camMate = (id, a = 10) => [{ u: 0, on: id + '.mate', a, r: 1.9, h: 0.3, ax: 0, ay: 0.18, az: 0 }, { u: 1, r: 1.6, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si le cebás un mate con canela a tu vecina Mirta,', 'tense',
  { f: 1.1, direction: 'Family patio, sunny afternoon: Tomás (short dark hair, light blue shirt) at the round table pours from the green termo into his gourd. Over the fence-side stands the neighbour Mirta (curly red hair, glasses, pink blouse). Label VECINA MIRTA over her. Camera high front, slow push-in.',
    anim: patio({ people: [vos({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.6, pour: 0, dur: 0.1 }]), mirta({ face: 'smile', look: 'vos' })],
      fx: [{ kind: 'stream', u0: 0.25, u1: 0.6, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 6 }],
      labels: [{ u0: 0.3, text: 'VECINA MIRTA', at: 'mirta.head', dy: -190 }],
      cam3: camTable(5.0), sounds: [{ u: 0.25, type: 'pour' }, { u: 0.3, type: 'lib:pop_2' }] }) },
  { f: 0.9, direction: 'Close on the gourd: a shower of brown cinnamon flakes rains into it from above, a little cloud of spice. Label CANELA.',
    anim: patio({ people: [vos({ face: 'sly', look: null }), mirta()],
      fx: [{ kind: 'burst', u0: 0.1, u1: 1, at: 'vos.mate', n: 40, speed: 0.6, secs: 1.2, colors: CANELA, dir: [0, 0.8, 0] }],
      labels: [{ u0: 0.25, text: 'CANELA', at: 'vos.mate', dy: -170, big: true }],
      cam3: camMate('vos'), sounds: [{ u: 0.1, type: 'rustle' }, { u: 0.25, type: 'lib:pop_1' }] }) });
say('le estás declarando tu amor?', 'surprised',
  { f: 1.1, direction: 'Tomás hands the gourd to Mirta. She takes it, sips, and her face melts: heart eyes, sparkles all around her head. Label TE AMO slams in. Tomás freezes, he only wanted to be nice.',
    anim: patio({ people: [vos({ hold: 'termo', face: 'happy', look: 'mirta' }, [{ u: 0.1, R: 'mirta.R', dur: 0.2 }, { u: 0.55, face: 'shock' }]), mirta({ hold: 'mate', act: 'drink', face: 'sip' }, [{ u: 0.3, act: null, face: 'love', look: 'vos' }])],
      fx: [{ kind: 'sparkle', u0: 0.32, u1: 1, at: 'mirta.head' }],
      labels: [{ u0: 0.4, text: 'TE AMO', at: 'mirta.head', dy: -200, big: true }],
      cam3: camHead('mirta', mirFace - 20, 3.2), sounds: [{ u: 0.1, type: 'suck' }, { u: 0.35, type: 'lib:magical_healing_1', gain: 0.6 }, { u: 0.55, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
say('En el viejo lenguaje del mate, canela quiere decir: solo pienso en vos.', 'neutral',
  { f: 1.3, direction: 'Wide on the table: Mirta hugs the gourd to her chest, sparkles around her. A label spells out the old code over the gourd: CANELA = SOLO PIENSO EN VOS. Tomás looks into the camera, sweating. A ding.',
    anim: patio({ people: [vos({ hold: 'termo', face: 'worried', look: 'cam' }), mirta({ hold: 'mate', face: 'love', look: 'vos' })],
      fx: [{ kind: 'sparkle', u0: 0, u1: 1, at: 'mirta.head' }, { kind: 'sweat', u0: 0.3, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.2, text: 'CANELA = SOLO PIENSO EN VOS', at: 'mirta.mate', dy: -180, big: true }],
      cam3: camTable(4.6), sounds: [{ u: 0.2, type: 'lib:ding_2' }] }) });
say('Mirta te devuelve uno con cáscara de naranja: vení a buscarme.', 'funny',
  { f: 1.2, direction: 'Mirta drops bright orange peel flakes into the gourd and hands it back to Tomás with a wink. Label NARANJA = VENÍ A BUSCARME. Tomás takes it with a shaking hand.',
    anim: patio({ people: [vos({ hold: 'termo', face: 'worried', look: 'mirta' }), mirta({ hold: 'mate', face: 'wink', look: 'vos' }, [{ u: 0.45, R: 'vos.R', dur: 0.25 }])],
      fx: [{ kind: 'burst', u0: 0.05, u1: 0.7, at: 'mirta.mate', n: 30, speed: 0.6, secs: 1.1, colors: NARANJA, dir: [0, 0.8, 0] }, { kind: 'sparkle', u0: 0, u1: 1, at: 'mirta.head' }],
      labels: [{ u0: 0.3, text: 'NARANJA = VENÍ A BUSCARME', at: 'mirta.head', dy: -200, big: true }],
      cam3: camHead('mirta', mirFace - 25, 3.4), sounds: [{ u: 0.05, type: 'rustle' }, { u: 0.3, type: 'lib:pop_2' }, { u: 0.6, type: 'lib:huh_cat_1', gain: 0.5 }] }) });
say('Pero aparece Rubén, el marido, y te ceba un mate frío: desprecio.', 'tense',
  { f: 1, direction: 'Record scratch: Rubén, Mirta\'s husband (navy boina, thick moustache, white shirt), steps in on the other side of the table, termo in his hand. Label RUBÉN · EL MARIDO. Mirta jumps.',
    anim: patio({ people: [vos({ hold: 'mate', face: 'scared', look: 'ruben' }), mirta({ face: 'shock', look: 'ruben' }, [{ u: 0.1, jump: 0.05 }]), ruben({ hold: 'termo', face: 'angry' })],
      labels: [{ u0: 0.2, text: 'RUBÉN · EL MARIDO', at: 'ruben.head', dy: -200 }], shake: [{ u0: 0.05, u1: 0.25, a: 3 }],
      cam3: camHead('ruben', rubFace + 20, 3.4), sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.8 }, { u: 0.2, type: 'lib:suspense_1', gain: 0.6 }] }) },
  { f: 1, direction: 'Rubén pours an ice-cold pale blue stream from his termo into Tomás\' gourd, staring him down; cold drops drip off the rim. Label MATE FRÍO = DESPRECIO.',
    anim: patio({ people: [vos({ hold: 'mate', face: 'scared', look: 'ruben' }), ruben({ hold: 'termo', face: 'angry', R: 'vos.mate', pour: 0.6 })],
      fx: [{ kind: 'stream', u0: 0.05, u1: 0.8, at: 'ruben.spout', to: 'vos.mate', color: '#bfe6ff', w: 6 }, { kind: 'drops', u0: 0.3, u1: 1, at: 'vos.mate', n: 4, color: '#bfe6ff', size: 0.02, fall: 90 }],
      labels: [{ u0: 0.3, text: 'MATE FRÍO = DESPRECIO', at: 'vos.mate', dy: -180, big: true }],
      cam3: camMate('vos', -15), sounds: [{ u: 0.05, type: 'pour' }, { u: 0.3, type: 'lib:glass_crack_1', gain: 0.5 }] }) });
say('Y después, uno hirviendo: yo también ardo de amor.', 'surprised',
  { f: 1.2, direction: 'Rubén pours again, now a glowing boiling stream, steam bursts out of the gourd. His angry face melts into heart eyes, sparkles around his boina. Label HIRVIENDO = YO TAMBIÉN ARDO. Tomás: shock, then mindblown.',
    anim: patio({ people: [vos({ hold: 'mate', face: 'shock', look: 'ruben' }, [{ u: 0.6, face: 'mindblown', look: 'cam' }]), ruben({ hold: 'termo', face: 'angry', R: 'vos.mate', pour: 0.6 }, [{ u: 0.35, face: 'love' }])],
      fx: [{ kind: 'stream', u0: 0, u1: 0.7, at: 'ruben.spout', to: 'vos.mate', color: '#fff3e0', glow: '#ff7a2a', w: 7 }, { kind: 'burst', u0: 0.2, u1: 1, at: 'vos.mate', n: 30, speed: 0.7, secs: 1.2, colors: ['#e8e8e8', '#cfcfcf', '#ffffff'], dir: [0, 1, 0] }, { kind: 'sparkle', u0: 0.35, u1: 1, at: 'ruben.head' }],
      labels: [{ u0: 0.35, text: 'HIRVIENDO = YO TAMBIÉN ARDO', at: 'ruben.head', dy: -200, big: true }],
      cam3: camTable(4.4), sounds: [{ u: 0, type: 'hiss' }, { u: 0.35, type: 'lib:magical_healing_1', gain: 0.6 }, { u: 0.6, type: 'lib:vine_boom_1', gain: 0.9 }] }) });
say('Así que la canela, solo en el arroz con leche.', 'funny',
  { f: 1.2, direction: 'Close on Tomás between them: Mirta on one side and Rubén on the other both stare at him with heart eyes, sparkles over both heads. He holds the steaming gourd, dizzy, and slowly looks into the camera. Label CANELA ✖.',
    anim: patio({ people: [vos({ hold: 'mate', face: 'dizzy', look: 'cam' }), mirta({ face: 'love', look: 'vos' }), ruben({ face: 'love', look: 'vos' })],
      fx: [{ kind: 'sparkle', u0: 0, u1: 1, at: 'mirta.head' }, { kind: 'sparkle', u0: 0, u1: 1, at: 'ruben.head' }, { kind: 'stars', u0: 0.2, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.3, text: 'CANELA ✖', at: 'vos.head', dy: -190, big: true }],
      cam3: camHead('vos', -8, 3.6), sounds: [{ u: 0.3, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide on the patio table: the three of them, Tomás in the middle with the gourd, the two neighbours in love. Four labels stacked: CANELA = AMOR, NARANJA = VENÍ, FRÍO = DESPRECIO, HIRVIENDO = ARDO. Slow pull back.',
    anim: patio({ people: [vos({ hold: 'mate', face: 'derp', look: 'cam' }), mirta({ face: 'love', look: 'vos' }), ruben({ face: 'love', look: 'vos' })],
      fx: [{ kind: 'sparkle', u0: 0, u1: 1, at: 'mirta.head' }, { kind: 'sparkle', u0: 0, u1: 1, at: 'ruben.head' }],
      labels: [{ u0: 0.05, text: 'CANELA = AMOR', xy: [520, 560] }, { u0: 0.12, text: 'NARANJA = VENÍ', xy: [520, 660] }, { u0: 0.19, text: 'FRÍO = DESPRECIO', xy: [520, 760] }, { u0: 0.26, text: 'HIRVIENDO = ARDO', xy: [520, 860] }],
      cam3: [{ u: 0, a: -8, r: 4.0, h: 1.5, ax: -0.2, ay: 0.7, az: -0.6 }, { u: 1, r: 5.0, h: 1.9, dur: 1 }], sounds: [{ u: 0.05, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'El mate con canela', thumb: { lines: ['NUNCA LE PONGAS', 'CANELA AL MATE'] },
  caption: '¿Sabías que si le cebás un mate con canela a tu vecina, le estás declarando tu amor? 🧉❤️\nSeguime para más datos de mate.', hashtags: ['#mate', '#lenguajedelmate', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction through the old "lenguaje del mate": cinnamon in the neighbour\'s mate means "solo pienso en vos"; she answers with orange peel ("vení a buscarme"); her husband serves a cold mate (contempt), then a boiling one ("yo también ardo de amor") and falls for Tomás too.',
    facts: ['Traditional Río de la Plata "lenguaje del mate": mate con canela = "solo pienso en vos"; con cáscara de naranja = "vení a buscarme"; frío = desprecio; muy caliente / hirviendo = "yo también ardo de amor".'],
    places: { patio: 'family patio with the round table, one sunny afternoon, one continuous scene' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt', mirta: 'neighbour Mirta: curly red hair, glasses, pink blouse', ruben: 'Rubén, Mirta\'s husband: navy boina, thick moustache, white shirt' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
