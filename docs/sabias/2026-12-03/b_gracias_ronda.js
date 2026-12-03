// Generator for docs/sabias/2026-12-03/2026-12-03_gracias_ronda.json — "¿Sabías que…?" type "si", chain reaction:
// in the ronda you say "gracias" → the cebadora (abuela Pocha) never serves you again → she serves your cousin Lucas and skips you →
// fifty years pass, you are old with a white moustache and your hand still out → when you finally ask, she answers "¿no habías dicho gracias?".
// Twist: rewind, young again, you hand the gourd back without a word and get the next one.
// Fact kept true: by rioplatense mate custom, saying "gracias" when you hand back the gourd means you do not want any more mate.
// Run: node docs/sabias/2026-12-03/b_gracias_ronda.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-03', ID = DAY + '_gracias_ronda';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), POC = at(1.75, 215), LUC = at(1.75, 118);
const faceTo = (A, B) => +(Math.atan2(B.x - A.x, B.z - A.z) * 180 / Math.PI).toFixed(1);
const pocFace = faceTo(POC, VOS), lucFace = faceTo(LUC, VOS);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  pocha: { skin: '#f1c9a5', hair: '#d9d9d9', hairStyle: 'bun', glasses: true, scarf: '#2f7a4a', shirt: '#7a4fa0', pants: '#3a3a4a' },
  lucas: { skin: '#e9b98f', hair: '#7a4a22', hairStyle: 'curly', shirt: '#4caf6a', pants: '#3b5b9a' } };
const OLD = { vos: { ...look.vos, hair: '#eeeeee', mustache: true, glasses: true }, lucas: { ...look.lucas, hair: '#e2e2e2', mustache: true } };
const vos = (k0 = {}, extra = [], lk = look.vos) => ({ id: 'vos', look: lk, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const pocha = (k0 = {}, extra = []) => ({ id: 'pocha', look: look.pocha, keys: [{ u: 0, px: POC.x, pz: POC.z, faceTo: 'vos', s: 520, hold: 'termo', L: [-60, -240], R: [60, -240], face: 'happy', look: 'vos', ...k0 }, ...extra] });
const lucas = (k0 = {}, extra = [], lk = look.lucas) => ({ id: 'lucas', look: lk, keys: [{ u: 0, px: LUC.x, pz: LUC.z, faceTo: 'vos', s: 540, L: [-60, -240], R: [60, -240], face: 'happy', look: 'pocha', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const camTable = (r = 4.6) => [{ u: 0, a: -8, r, h: 1.7, ax: -0.2, ay: 0.7, az: -0.6 }, { u: 1, r: r - 0.6, dur: 1 }];
const camHead = (id, a, r = 2.8) => [{ u: 0, on: id + '.head', a, r, h: -0.1, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: r - 0.4, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si en la ronda de mate decís gracias,', 'tense',
  { f: 1.3, direction: 'Family patio, sunny afternoon: Tomás (short dark hair, light blue shirt) at the round table finishes his mate with a slurp and hands the gourd back to abuela Pocha (grey bun, glasses, purple blouse, green scarf), who stands beside him with the termo. Cousin Lucas (curly hair, green shirt) waits on the other side. Labels ABUELA POCHA · CEBADORA, then a big GRACIAS pops over Tomás\' head.',
    anim: patio({ people: [vos({ face: 'happy', look: 'pocha' }, [{ u: 0.15, act: 'drink', face: 'suck' }, { u: 0.4, act: null, face: 'happy', R: 'pocha.R', dur: 0.25 }]), pocha({ face: 'happy' }), lucas()],
      labels: [{ u0: 0.1, text: 'ABUELA POCHA · CEBADORA', at: 'pocha.head', dy: -190 }, { u0: 0.6, text: '"GRACIAS"', at: 'vos.head', dy: -190, big: true }],
      cam3: camTable(4.8), sounds: [{ u: 0.15, type: 'suck' }, { u: 0.6, type: 'lib:pop_2' }] }) });
say('ya no te ceban nunca más?', 'surprised',
  { f: 1.1, direction: 'Close on abuela Pocha, now holding the termo and the gourd: her smile freezes, her eyes go wide, then narrow; she slowly turns her head away from Tomás. Label NUNCA MÁS slams in. Record scratch.',
    anim: patio({ people: [vos({ hold: null, face: 'happy', look: 'pocha', R: [45, -260] }), pocha({ hold: 'both', face: 'happy' }, [{ u: 0.25, face: 'shock' }, { u: 0.55, face: 'angry', look: 'cam' }]), lucas()],
      labels: [{ u0: 0.5, text: 'NUNCA MÁS', at: 'pocha.head', dy: -190, big: true }],
      cam3: camHead('pocha', pocFace, 2.8), sounds: [{ u: 0.25, type: 'lib:record_scratch_1', gain: 0.8 }, { u: 0.5, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
say('Porque en la ronda, gracias quiere decir que no querés más.', 'neutral',
  { f: 1.3, direction: 'Wide on the table: Pocha nods to herself, she understood: he does not want more. Tomás smiles, clueless. A label explains the rule over the gourd in Pocha\'s hand: GRACIAS = NO QUIERO MÁS. A ding.',
    anim: patio({ people: [vos({ hold: null, face: 'happy', look: 'cam', R: [45, -260] }), pocha({ hold: 'both', face: 'proud', look: 'cam' }, [{ u: 0.2, nod: 1, dur: 0.4 }]), lucas({ face: 'sly', look: 'vos' })],
      labels: [{ u0: 0.25, text: 'GRACIAS = NO QUIERO MÁS', at: 'pocha.mate', dy: -170, big: true }],
      cam3: camTable(4.6), sounds: [{ u: 0.25, type: 'lib:ding_2' }] }) });
say('La abuela le ceba a tu primo Lucas, y a vos te saltea.', 'funny',
  { f: 1.1, direction: 'Pocha pours from the termo and hands the steaming gourd straight to cousin Lucas, who takes it with a grin. Label PRIMO LUCAS ✔. Tomás stretches out his hand, too late.',
    anim: patio({ people: [vos({ hold: null, face: 'happy', look: 'pocha' }, [{ u: 0.5, R: 'pocha.R', dur: 0.2, face: 'confused' }]), pocha({ hold: 'both', look: 'lucas', faceTo: 'lucas' }, [{ u: 0.1, pour: 0.6, dur: 0.1 }, { u: 0.35, pour: 0, dur: 0.1 }, { u: 0.45, R: 'lucas.R', dur: 0.25 }]), lucas({ face: 'happy', look: 'pocha' })],
      fx: [{ kind: 'stream', u0: 0.12, u1: 0.35, at: 'pocha.spout', to: 'pocha.mate', color: '#cfeeff', w: 6 }],
      labels: [{ u0: 0.55, text: 'PRIMO LUCAS ✔', at: 'lucas.head', dy: -190 }],
      cam3: camTable(4.4), sounds: [{ u: 0.12, type: 'pour' }, { u: 0.55, type: 'lib:correct_1', gain: 0.6 }] }) },
  { f: 0.9, direction: 'Close on Tomás with his empty hand out in the air, his smile fading into a sad face. Label VOS ✖ over him. Lucas drinks loudly in the background.',
    anim: patio({ people: [vos({ hold: null, face: 'sad', look: 'cam', R: [60, -330] }), pocha({ hold: 'termo', look: 'lucas' }), lucas({ hold: 'mate', act: 'drink', face: 'sip', look: 'vos' })],
      labels: [{ u0: 0.15, text: 'VOS ✖', at: 'vos.head', dy: -190, big: true }],
      cam3: camHead('vos', -15, 2.6), sounds: [{ u: 0.15, type: 'lib:disappointed_1', gain: 0.6 }, { u: 0.5, type: 'suck' }] }) });
say('Pasan cincuenta años.', 'sad',
  { f: 1.1, direction: 'Same patio, same table: time-lapse. Tomás\' hair turns white, a white moustache and glasses appear; Lucas too is grey now and still drinking. Only abuela Pocha is exactly the same, still pouring. A yellow counter runs 0 → 50 AÑOS.',
    anim: patio({ people: [vos({ hold: null, face: 'sad', look: 'pocha', R: [60, -330] }, [], OLD.vos), pocha({ hold: 'termo', look: 'lucas', faceTo: 'lucas' }), lucas({ hold: 'mate', act: 'drink', face: 'sip', look: 'pocha' }, [], OLD.lucas)],
      counter: { u0: 0.08, u1: 0.85, from: 0, to: 50, unit: ' AÑOS', label: 'ESPERANDO', lin: true },
      cam3: camTable(5.0), sounds: [{ u: 0.05, type: 'lib:tape_rewind_1', gain: 0.6 }, { u: 0.85, type: 'lib:ding_2' }] }) });
say('Vos ya tenés bigote blanco, y seguís con la mano estirada.', 'sad',
  { f: 1.2, direction: 'Close on old Tomás: white hair, white moustache, glasses, his trembling hand still held out towards the termo. A tear runs down. Label ESPERANDO EL 2° MATE.',
    anim: patio({ people: [vos({ hold: null, face: 'cry', look: 'pocha', R: [60, -330] }, [{ u: 0.5, look: 'cam' }], OLD.vos), pocha({ hold: 'termo', look: 'lucas', faceTo: 'lucas' }), lucas({ hold: 'mate', face: 'happy', look: 'pocha' }, [], OLD.lucas)],
      fx: [{ kind: 'drops', u0: 0.3, u1: 1, at: 'vos.head', n: 2, fall: 80 }],
      labels: [{ u0: 0.25, text: 'ESPERANDO EL 2° MATE', at: 'vos.head', dy: -200, big: true }],
      cam3: camHead('vos', -15, 2.5), sounds: [{ u: 0.25, type: 'lib:pop_1' }, { u: 0.6, type: 'lib:slow_motion_1', gain: 0.5 }] }) });
say('Y cuando por fin pedís uno, la abuela te dice: ¿no habías dicho gracias?', 'funny',
  { f: 1.1, direction: 'Old Tomás raises a finger and asks, hopeful. Pocha turns to him slowly, looks over her glasses with a sly smile and holds the termo tight against her chest. Label ¿NO HABÍAS DICHO GRACIAS? slams in.',
    anim: patio({ people: [vos({ hold: null, face: 'worried', look: 'pocha', R: [60, -330] }, [], OLD.vos), pocha({ hold: 'termo', face: 'neutral', look: 'lucas' }, [{ u: 0.35, look: 'vos', faceTo: 'vos', dur: 0.2 }, { u: 0.5, face: 'sly' }]), lucas({ hold: 'mate', face: 'laugh', look: 'vos' }, [], OLD.lucas)],
      labels: [{ u0: 0.5, text: '¿NO HABÍAS DICHO GRACIAS?', at: 'pocha.head', dy: -190, big: true }],
      cam3: camHead('pocha', pocFace, 3.0), sounds: [{ u: 0.5, type: 'lib:vine_boom_1', gain: 0.8 }, { u: 0.7, type: 'lib:bruh_1', gain: 0.6 }] }) });
say('Así que el gracias, solo con el último.', 'funny',
  { f: 1.3, direction: 'Rewind: tape lines and ◀◀ on screen, the white hair turns dark again, fifty years run back. Young Tomás hands back the gourd without a word, Pocha pours and gives him the next one at once. Both smile. Label GRACIAS: SOLO CON EL ÚLTIMO.',
    anim: patio({ rewind: { u0: 0, u1: 0.45 }, people: [vos({ hold: 'mate', face: 'happy', look: 'pocha' }, [{ u: 0.5, R: 'pocha.R', dur: 0.15 }, { u: 0.75, R: [45, -300], dur: 0.15, face: 'laugh', look: 'cam' }]), pocha({ hold: 'termo', face: 'happy' }, [{ u: 0.6, nod: 1, dur: 0.3 }]), lucas({ face: 'happy', look: 'cam' })],
      labels: [{ u0: 0.55, text: 'GRACIAS: SOLO CON EL ÚLTIMO', xy: [520, 760], big: true }],
      cam3: camTable(4.6), sounds: [{ u: 0.02, type: 'lib:tape_rewind_1' }, { u: 0.55, type: 'lib:ding_2' }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide on the patio: the three of them in the ronda, Tomás with a fresh mate, Pocha with the termo, Lucas waving. Slow pull back, then hold.',
    anim: patio({ people: [vos({ hold: 'mate', face: 'happy', look: 'cam' }), pocha({ hold: 'termo', face: 'happy', look: 'cam' }), lucas({ face: 'laugh', look: 'cam' })],
      cam3: [{ u: 0, a: -6, r: 4.4, h: 1.7, ax: -0.2, ay: 0.7, az: -0.6 }, { u: 1, r: 5.4, h: 2.2, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:pop_1' }] }) });

const j = { id: ID, title: 'Decir gracias en la ronda', thumb: { lines: ['NUNCA DIGAS', 'GRACIAS'] },
  caption: '¿Sabías que si en la ronda de mate decís gracias, ya no te ceban nunca más? 🧉👵\nSeguime para más datos de mate.', hashtags: ['#mate', '#ronda', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction from one word: saying "gracias" in the ronda means you want no more; abuela Pocha skips you for your cousin for fifty years; when you finally ask she says "¿no habías dicho gracias?"; rewind: the gracias goes only with the last one.',
    timeline: ['One sunny afternoon in the patio; then the same patio fifty years later; then a rewind to the start.'],
    links: ['1 he says gracias -> 2 Pocha takes it as final', '2 -> 3 the rule explained', '3 -> 4 she serves Lucas and skips him', '4 -> 5 fifty years pass', '5 -> 6 still waiting, now old', '6 -> 7 he asks, she answers', '7 -> 8 rewind, the right way', '8 -> 9 call to action'],
    objects: ['gourd: Tomás -> Pocha (1-3) -> Lucas (4-7) -> Tomás again after the rewind (8-9)', 'termo: always in Pocha\'s hands', 'hair: Tomás and Lucas young in 1-4 and 8-9, white in 5-7; Pocha never changes'],
    facts: ['By rioplatense mate custom, saying "gracias" when you hand back the gourd means you do not want any more.'],
    places: { patio: 'family patio with the round table' } },
  cast: { vos: 'Tomás, about 25 (75 after the time jump: white hair, white moustache, glasses), short dark hair, light blue shirt', pocha: 'abuela Pocha, the cebadora: grey bun, glasses, purple blouse, green scarf', lucas: 'cousin Lucas: curly brown hair (grey later), green shirt, jeans' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
