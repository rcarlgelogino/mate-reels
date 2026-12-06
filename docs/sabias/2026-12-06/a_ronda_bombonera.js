// Generator for docs/sabias/2026-12-06/2026-12-06_ronda_bombonera.json — "¿Sabías que…?" type "recomendable":
// a mate ronda is three or four friends, not a full Bombonera where you are the only cebador.
// Facts: La Bombonera (Boca Juniors) holds about 54,000 people -> "unas cincuenta mil"; a one-litre termo gives about 20 mates (50 ml each),
// so 50,000 / 20 = 2,500 termos; at half a minute per person, 50,000 x 30 s = 1,500,000 s ≈ 17 days until the gourd comes back.
// A gourd that has been refilled too many times is "lavado" (washed out): no taste left.
// Run: node docs/sabias/2026-12-06/a_ronda_bombonera.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-06', ID = DAY + '_ronda_bombonera';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), JUA = at(1.75, 215), CAR = at(1.75, 118);
const faceTo = (A, B) => +(Math.atan2(B.x - A.x, B.z - A.z) * 180 / Math.PI).toFixed(1);
const juaFace = faceTo(JUA, VOS);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  juan: { skin: '#e9b98f', hair: '#2a1a10', hairStyle: 'short', shirt: '#e8743b', pants: '#3b5b9a' },
  caro: { skin: '#f1c9a5', hair: '#7a4a22', hairStyle: 'ponytail', shirt: '#4caf6a', pants: '#2b2b2b' },
  hincha: { skin: '#e9b98f', hair: '#1c1410', hairStyle: 'short', hat: 'cap', hatColor: '#f5c400', scarf: '#f5c400', mustache: true, shirt: '#1d3f8f', pants: '#1d3f8f' } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const juan = (k0 = {}, extra = []) => ({ id: 'juan', look: look.juan, keys: [{ u: 0, px: JUA.x, pz: JUA.z, faceTo: 'vos', s: 540, L: [-60, -240], R: [60, -240], face: 'happy', look: 'vos', ...k0 }, ...extra] });
const caro = (k0 = {}, extra = []) => ({ id: 'caro', look: look.caro, keys: [{ u: 0, px: CAR.x, pz: CAR.z, faceTo: 'vos', s: 520, L: [-60, -240], R: [60, -240], face: 'happy', look: 'vos', ...k0 }, ...extra] });
const hincha = (k0 = {}, extra = []) => ({ id: 'hincha', look: look.hincha, keys: [{ u: 0, px: JUA.x, pz: JUA.z, faceTo: 'vos', s: 560, L: [-60, -240], R: [60, -240], face: 'disgusted', look: 'vos', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const SEAT = { x: 0, z: -0.75 };
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const tomasC = (k0 = {}) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }] });
const cancha = o => ({ world: 'cancha', light: 'sun', people: [], props: [], fx: [], sounds: [], ...o });
const camTable = (r = 4.6) => [{ u: 0, a: -8, r, h: 1.7, ax: -0.2, ay: 0.7, az: -0.6 }, { u: 1, r: r - 0.6, dur: 1 }];
const camHead = (id, a, r = 2.8) => [{ u: 0, on: id + '.head', a, r, h: -0.1, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: r - 0.4, dur: 1 }];
const pourFx = (u0, u1, w = 7) => ({ kind: 'stream', u0, u1, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para armar una ronda de mate lo recomendable es tres o cuatro amigos', 'neutral',
  { f: 1.2, direction: 'Family patio on a sunny afternoon: Tomás (short dark hair, light blue shirt) sits at the round table with the green termo in his left hand and the gourd in his right, and pours. His friends Juan (orange shirt) and Caro (ponytail, green shirt) stand around the table waiting their turn. Label RONDA · 3 AMIGOS ✔ pops in over the table. Camera high front, slow push-in.',
    anim: patio({ people: [vos({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.8, pour: 0, dur: 0.1 }]), juan(), caro()], fx: [pourFx(0.25, 0.8)],
      labels: [{ u0: 0.45, text: 'RONDA · 3 AMIGOS ✔', at: 'vos.head', dy: -200, big: true }],
      cam3: camTable(5.0), sounds: [{ u: 0.25, type: 'pour' }, { u: 0.45, type: 'lib:correct_1', gain: 0.6 }] }) },
  { f: 0.8, direction: 'Tomás hands the full gourd to Juan, who takes it with a grin. Caro waits, smiling. Calm, easy ronda.',
    anim: patio({ people: [vos({ hold: 'termo' }, [{ u: 0.15, R: 'juan.R', dur: 0.25 }]), juan({ hold: 'mate', face: 'happy' }), caro()],
      cam3: camHead('juan', juaFace + 20, 3.4), sounds: [{ u: 0.4, type: 'lib:pop_1' }] }) });
say('y no la Bombonera llena?', 'surprised',
  { f: 1.1, direction: 'Cut to a huge toy stadium seen from above, packed to the last row with tiny fans in blue and yellow. Big label LA BOMBONERA, then RONDA DE MATE under it. Camera dives in from high.',
    anim: cancha({ labels: [{ u0: 0.1, text: 'LA BOMBONERA', at: [0, 7.5, 0], big: true }, { u0: 0.5, text: 'RONDA DE MATE', xy: [520, 1150] }],
      cam3: [{ u: 0, a: 10, r: 60, h: 52, ax: 0, ay: 0, az: -3 }, { u: 1, a: 25, r: 46, h: 38, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:party_horn_1', gain: 0.6 }, { u: 0.1, type: 'lib:vine_boom_1', gain: 0.8 }, { u: 0.5, type: 'lib:pop_2' }] }) });
say('Entran unas cincuenta mil personas, y el que ceba sos vos.', 'excited',
  { f: 1, direction: 'Over the stands: a yellow counter runs 0 → 50.000 with the label HINCHAS EN LA RONDA, the camera orbits the packed tribunes.',
    anim: cancha({ counter: { u0: 0.08, u1: 0.85, from: 0, to: 50000, label: 'HINCHAS EN LA RONDA' },
      cam3: [{ u: 0, a: 30, r: 46, h: 40, ax: 0, ay: 0, az: -3 }, { u: 1, a: 50, r: 44, h: 36, dur: 1 }],
      sounds: [{ u: 0.08, type: 'lib:cash_3', gain: 0.6 }, { u: 0.85, type: 'lib:coin_2' }] }) },
  { f: 0.9, direction: 'Back in the patio, close on Tomás with the termo and the gourd: his smile freezes into shock, sweat drops fly. Label CEBADOR: VOS slams in over his head.',
    anim: patio({ people: [vos({ face: 'happy', look: 'cam' }, [{ u: 0.3, face: 'shock' }])], fx: [{ kind: 'sweat', u0: 0.35, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.3, text: 'CEBADOR: VOS', at: 'vos.head', dy: -190, big: true }],
      cam3: camHead('vos', -10, 2.6), sounds: [{ u: 0.3, type: 'lib:record_scratch_1', gain: 0.8 }] }) });
say('Con veinte mates por termo, necesitás dos mil quinientos termos.', 'excited',
  { f: 1.2, direction: 'Cut to the dollhouse kitchen, where Tomás has set up his cebador station: he pours without stopping while the camera cranes up high: around the house a field of full gourds appears row by row, hundreds of them, all waiting for a fan. Label 20 MATES POR TERMO at the spout, then a yellow counter races 0 → 2.500 TERMOS (50.000 / 20).',
    anim: casa({ people: [tomasC({ pour: 0.6, face: 'determined', look: null })], pile: { n: 900, u0: 0.15, u1: 0.95 }, fx: [pourFx(0, 1, 8), { kind: 'sweat', u0: 0, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.05, text: '20 MATES POR TERMO', at: 'vos.spout', dy: -80 }],
      counter: { u0: 0.2, u1: 0.9, from: 0, to: 2500, label: 'TERMOS' },
      cam3: [{ u: 0, a: 15, r: 5, h: 2.5, ax: 0, ay: 0.6, az: -0.6 }, { u: 1, a: 35, r: 11, h: 9, ax: 2, ay: 0, az: -1.5, dur: 1 }],
      sounds: [{ u: 0, type: 'pour' }, { u: 0.2, type: 'lib:cash_3', gain: 0.7 }, { u: 0.9, type: 'lib:collect_1' }] }) });
say('Y si cada uno tarda medio minuto, el mate te vuelve en diecisiete días.', 'funny',
  { f: 1.1, direction: 'The stadium from above: label TU MATE · 30 SEG CADA UNO on the stands, the gourd is passed fan to fan around the whole oval. A yellow counter runs 0 → 17 DÍAS with the label HASTA QUE TE VUELVA (50.000 × 30 s ≈ 17 days). A clock ticks.',
    anim: cancha({ labels: [{ u0: 0.05, text: 'TU MATE · 30 SEG C/U', at: [0, 7.5, 0] }],
      counter: { u0: 0.2, u1: 0.85, from: 0, to: 17, unit: ' DÍAS', label: 'HASTA QUE TE VUELVA', lin: true },
      cam3: [{ u: 0, a: -20, r: 50, h: 44, ax: 0, ay: 0, az: -3 }, { u: 1, a: 20, r: 48, h: 42, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:tik_tik_1' }, { u: 0.85, type: 'lib:ding_2' }] }) },
  { f: 0.9, direction: 'Patio: Tomás sits alone with the empty termo, his hand held out in the air, waiting with a bored face. Label DÍA 17.',
    anim: patio({ people: [vos({ hold: 'termo', face: 'bored', look: 'cam', R: [60, -330] })],
      labels: [{ u0: 0.2, text: 'DÍA 17', at: 'vos.head', dy: -190, big: true }],
      cam3: camTable(4.2), sounds: [{ u: 0.2, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
say('Lo más probable es que te quedes sin agua, sin yerba, y que el último hincha te diga que está lavado.', 'funny',
  { f: 0.9, direction: 'Close on the termo: Tomás tips it fully over the gourd, only three sad drops fall from the spout. Label SIN AGUA.',
    anim: patio({ people: [vos({ hold: 'both', pour: 0.9, face: 'worried', look: null })], fx: [{ kind: 'drops', u0: 0.1, u1: 1, at: 'vos.spout', n: 3, color: '#cfeeff', size: 0.02, fall: 90 }],
      labels: [{ u0: 0.2, text: 'SIN AGUA', at: 'vos.spout', dy: -90 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 1.8, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:disappointed_1', gain: 0.6 }] }) },
  { f: 0.8, direction: 'The pale, washed-out yerba puffs out of the gourd in a sad little cloud of beige flakes. Label SIN YERBA.',
    anim: patio({ people: [vos({ hold: 'mate', face: 'sad', look: null }, [{ u: 0.3, mateEmpty: true }])],
      fx: [{ kind: 'burst', u0: 0.25, u1: 1, at: 'vos.mate', n: 40, speed: 0.9, secs: 1.2, colors: ['#c9c29a', '#b5ad83', '#d8d2b0'], dir: [0, 1, 0.4] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.mate', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.mate', a: -10, r: 1.7, h: 0.3, ax: 0, ay: 0.15, az: 0 }],
      sounds: [{ u: 0.25, type: 'lib:pop_1' }] }) },
  { f: 1.2, direction: 'The last fan arrives in the patio: a moustached Boca fan in a blue shirt, yellow cap and yellow scarf, holding Tomás\' gourd. He sips, pulls a disgusted face and hands it back. Label "ESTÁ LAVADO" over him. Tomás: derp.',
    anim: patio({ people: [vos({ hold: 'termo', face: 'shock', look: 'hincha' }, [{ u: 0.65, face: 'derp', look: 'cam' }]), hincha({ hold: 'mate', act: 'drink', face: 'sip' }, [{ u: 0.3, act: null, face: 'disgusted' }, { u: 0.45, R: 'vos.R', dur: 0.2 }])],
      labels: [{ u0: 0.35, text: '"ESTÁ LAVADO"', at: 'hincha.head', dy: -190, big: true }],
      cam3: camTable(4.4), sounds: [{ u: 0.05, type: 'suck' }, { u: 0.35, type: 'lib:vine_boom_1', gain: 0.8 }, { u: 0.7, type: 'lib:bruh_1', gain: 0.7 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás alone at the patio table, the empty termo in his hand, the washed-out gourd back in front of him. Three labels around him: SIN AGUA, SIN YERBA, LAVADO. Slow push-in, then hold.',
    anim: patio({ people: [vos({ hold: 'termo', face: 'confused', look: 'cam' })],
      labels: [{ u0: 0.05, text: 'SIN AGUA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN YERBA', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'LAVADO', at: 'vos.R', dy: 120 }],
      cam3: camHead('vos', -6, 3.4), sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Una ronda del tamaño de la Bombonera', thumb: { lines: ['RONDA DE MATE', 'EN LA BOMBONERA'] },
  caption: '¿Sabías que para armar una ronda de mate lo recomendable es tres o cuatro amigos y no la Bombonera llena? 🧉🏟️\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#bombonera', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: a mate ronda is three or four friends, not a full Bombonera with you as the only cebador; real numbers (50,000 people, 2,500 termos, 17 days for the gourd to come back) and the result: no water, no yerba, and the last fan says it is lavado.',
    timeline: ['One sunny afternoon in the patio; the stadium shots are cut-aways that illustrate the numbers; "día 17" is a jump in time.'],
    facts: ['La Bombonera holds about 54,000 people (rounded to 50,000).', 'A one-litre termo gives about 20 mates of 50 ml.', '50,000 / 20 = 2,500 termos.', '50,000 × 30 s = 1,500,000 s ≈ 17 days.', '"Lavado" is the rioplatense word for a gourd refilled so often it has lost its taste.'],
    places: { patio: 'family patio with the round table', cancha: 'La Bombonera as a toy stadium seen from above' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt', juan: 'friend Juan, orange shirt', caro: 'friend Caro, ponytail, green shirt', hincha: 'a moustached Boca fan: blue shirt, yellow cap and scarf' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
