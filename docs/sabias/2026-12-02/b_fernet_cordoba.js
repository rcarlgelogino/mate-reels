// Generator for docs/sabias/2026-12-02/2026-12-02_fernet_cordoba.json — "¿Sabías que…?" type "si", over-specific conditions with ticks
// (like 0045s_mati_tucuman): barrio Alberdi ✔, Córdoba ✔, fernet in the termo ✔, domingo ✔, cuarteto ✔ → the mate starts dancing until Monday;
// and since you never let go of it, tía Marta yells the classic rioplatense rule: "¡el mate no es micrófono!" (you do not keep the mate and talk).
// Facts kept true: barrio Alberdi is in the city of Córdoba; cuarteto is Córdoba's own dance music; fernet con coca is Córdoba's famous drink.
// Run: node docs/sabias/2026-12-02/b_fernet_cordoba.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-02', ID = DAY + '_fernet_cordoba';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), TIA = at(1.75, 215); const tiaFace = +(Math.atan2(VOS.x - TIA.x, VOS.z - TIA.z) * 180 / Math.PI).toFixed(1);
const look = { vos: { skin: '#eac09a', hair: '#2a1a10', hairStyle: 'short', hat: 'cap', hatColor: '#2f6fd1', shirt: '#7fb3e8', pants: '#2b3a5a' },
  tia: { skin: '#efc6a2', hair: '#7a3b1e', hairStyle: 'curly', glasses: true, scarf: '#9b3dbf', shirt: '#f4d35e', pants: '#4a4a6a' } };
const FERNET = '#2a160c';
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const tia = (k0 = {}, extra = []) => ({ id: 'tia', look: look.tia, keys: [{ u: 0, px: TIA.x, pz: TIA.z, faceTo: 'vos', s: 540, L: [-60, -240], R: [60, -240], face: 'neutral', look: 'vos', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const DANCE = { jump: 0.06, hshake: 0.25, face: 'laugh' };
const notes = (u0, u1, n = 6) => ({ kind: 'notes', u0, u1, at: 'vos.mate', n });
const camVos = (r = 2.6) => [{ u: 0, on: 'vos.head', a: -8, r, h: 0.1, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: r - 0.3, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si sos de barrio Alberdi, en Córdoba,', 'neutral',
  { f: 1.1, direction: 'Sunny family patio: Santi (short dark hair, blue cap of his barrio, light blue shirt) sits at the round table with the termo and the gourd and grins at the camera. Labels pop in one after the other: BARRIO ALBERDI ✔ and CÓRDOBA ✔. Camera high front, slow push-in.',
    anim: patio({ people: [vos(), tia({ face: 'happy', look: 'center' })],
      labels: [{ u0: 0.25, text: 'BARRIO ALBERDI ✔', at: 'vos.head', dy: -200, big: true }, { u0: 0.6, text: 'CÓRDOBA ✔', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: -5, r: 4.6, h: 1.8, ax: -0.3, ay: 0.7, az: -0.8 }, { u: 1, r: 3.9, dur: 1 }],
      sounds: [{ u: 0.25, type: 'lib:correct_1', gain: 0.6 }, { u: 0.6, type: 'lib:correct_1', gain: 0.6 }] }) });
say('le ponés fernet al termo', 'tense',
  { f: 1, direction: 'Close on the termo: it is now dark brown, and Santi pours a thick black-brown stream of fernet into the gourd; brown foam bubbles up over the yerba. He looks very proud. Label FERNET EN EL TERMO ✔.',
    anim: patio({ people: [vos({ termoColor: FERNET, face: 'proud', look: 'center' }, [{ u: 0.15, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }]), tia({ look: 'center' })],
      fx: [{ kind: 'stream', u0: 0.2, u1: 0.85, at: 'vos.spout', to: 'vos.mate', color: FERNET, w: 8 }, { kind: 'bubbles', u0: 0.4, u1: 1, at: 'vos.mate', n: 5, r: 8, rise: 90, speed: 0.7 }],
      labels: [{ u0: 0.35, text: 'FERNET EN EL TERMO ✔', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: -10, r: 1.9, h: 0.3, ax: 0, ay: 0.18, az: 0 }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.2, type: 'pour' }, { u: 0.35, type: 'lib:correct_1', gain: 0.6 }, { u: 0.6, type: 'lib:bubble_1' }] }) });
say('y es domingo de cuarteto,', 'tense',
  { f: 1, direction: 'Wider: music notes start to float out of the gourd, the dog lifts its head. Labels DOMINGO ✔ and CUARTETO ✔ pop in. Santi starts nodding to the beat.',
    anim: patio({ people: [vos({ termoColor: FERNET, face: 'sly', look: 'cam', nod: 0.15 }), tia({ look: 'vos', face: 'confused' })], dogUp: 0.4, fx: [notes(0.15, 1)],
      labels: [{ u0: 0.15, text: 'DOMINGO ✔', xy: [520, 620], big: true }, { u0: 0.5, text: 'CUARTETO ✔', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: -5, r: 4.2, h: 1.5, ax: -0.3, ay: 0.7, az: -0.8 }, { u: 1, r: 3.6, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:correct_1', gain: 0.6 }, { u: 0.5, type: 'lib:correct_1', gain: 0.6 }, { u: 0.55, type: 'lib:party_horn_1', gain: 0.5 }] }) });
say('el mate se pone a bailar hasta el lunes?', 'excited',
  { f: 1, direction: 'The gourd bounces in his hand to the cuarteto beat, notes everywhere, and Santi bounces along with it on the chair, laughing, shaking his head. Label BAILANDO.',
    anim: patio({ people: [vos({ termoColor: FERNET, ...DANCE, look: 'cam' }), tia({ look: 'vos', face: 'surprised' })], fx: [notes(0, 1, 10), { kind: 'sparkle', u0: 0.1, u1: 1, at: 'vos.mate', n: 10 }],
      labels: [{ u0: 0.2, text: 'BAILANDO', at: 'vos.mate', dy: -170 }],
      cam3: camVos(2.8), sounds: [{ u: 0.05, type: 'lib:party_horn_1', gain: 0.6 }, { u: 0.5, type: 'lib:pop_2' }] }) },
  { f: 1, direction: 'Time-lapse: the light turns to dusk, the patio goes orange, Santi is still bouncing, now sweaty and tired, the gourd still dancing. A yellow counter runs 0 → 24 HORAS BAILANDO, then label LUNES · 8:00.',
    anim: patio({ light: 'dusk', people: [vos({ termoColor: FERNET, ...DANCE, face: 'dizzy', look: 'cam' }), tia({ look: 'vos', face: 'worried' })], fx: [notes(0, 1, 8), { kind: 'sweat', u0: 0.1, u1: 1, at: 'vos.head' }],
      counter: { u0: 0.05, u1: 0.6, from: 0, to: 24, label: 'HORAS BAILANDO', lin: true }, labels: [{ u0: 0.65, text: 'LUNES · 8:00', xy: [520, 1150], big: true }],
      cam3: [{ u: 0, a: 10, r: 4.4, h: 1.6, ax: -0.3, ay: 0.7, az: -0.8 }, { u: 1, r: 3.8, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:tik_tik_1' }, { u: 0.65, type: 'lib:ding_2' }] }) });
say('Y como no soltás el mate, tu tía Marta te grita:', 'tense',
  { f: 1, direction: 'Tía Marta (curly red-brown hair, glasses, purple scarf, yellow blouse) stands next to the table, she has waited all night for her turn. Her face turns red with rage; she points at the gourd. Label TÍA MARTA · ESPERA DESDE AYER.',
    anim: patio({ people: [vos({ termoColor: FERNET, face: 'happy', look: 'tia', R: 'vos.mouth' }), tia({ face: 'angry', look: 'vos' }, [{ u: 0.4, face: 'rage', R: 'vos.mate', dur: 0.15 }])],
      labels: [{ u0: 0.15, text: 'TÍA MARTA', at: 'tia.head', dy: -190 }, { u0: 0.5, text: 'ESPERA DESDE AYER', xy: [520, 1150] }],
      cam3: [{ u: 0, on: 'tia.head', a: tiaFace + 25, r: 3.4, h: -0.2, ax: 0, ay: -0.15, az: 0 }, { u: 1, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.4, type: 'lib:record_scratch_1', gain: 0.7 }] }) });
say('¡el mate no es micrófono!', 'funny',
  { f: 1.1, direction: 'Close on Santi: he holds the gourd right under his mouth like a singer holds a microphone, mid-song, eyes closed. The big label EL MATE NO ES MICRÓFONO slams in, the screen shakes; he freezes and opens one eye.',
    anim: patio({ people: [vos({ termoColor: FERNET, R: 'vos.mouth', face: 'laugh', look: 'cam', nod: 0.2 }, [{ u: 0.3, face: 'shock', nod: 0 }]), tia({ face: 'rage', look: 'vos' })], fx: [notes(0, 0.3, 6)],
      labels: [{ u0: 0.3, text: 'EL MATE NO ES MICRÓFONO', xy: [520, 760], big: true }], shake: [{ u0: 0.3, u1: 0.5, a: 4 }],
      cam3: camVos(2.3), sounds: [{ u: 0.3, type: 'lib:vine_boom_1', gain: 0.9 }, { u: 0.6, type: 'lib:huh_cat_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Santi sheepishly hands the gourd to tía Marta, who snatches it. The ticks stack up beside them: BARRIO ALBERDI ✔, CÓRDOBA ✔, FERNET ✔, CUARTETO ✔. Slow push-in.',
    anim: patio({ people: [vos({ termoColor: FERNET, face: 'worried', look: 'cam' }, [{ u: 0.2, R: 'tia.R', dur: 0.15 }, { u: 0.5, hold: 'termo', R: [60, -280], dur: 0.1 }]), tia({ face: 'angry', look: 'vos' }, [{ u: 0.5, hold: 'mate', face: 'sly', look: 'cam' }])],
      labels: [{ u0: 0.05, text: 'BARRIO ALBERDI ✔', xy: [520, 520] }, { u0: 0.12, text: 'CÓRDOBA ✔', xy: [520, 610] }, { u0: 0.19, text: 'FERNET ✔', xy: [520, 700] }, { u0: 0.26, text: 'CUARTETO ✔', xy: [520, 790] }],
      cam3: [{ u: 0, a: -5, r: 4.4, h: 1.5, ax: -0.3, ay: 0.7, az: -0.8 }, { u: 1, r: 3.8, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:bruh_1', gain: 0.6 }, { u: 0.5, type: 'lib:pop_1' }] }) });

const j = { id: ID, title: 'Fernet en el termo', thumb: { lines: ['FERNET EN EL TERMO', 'DOMINGO DE CUARTETO'] },
  caption: '¿Sabías que si sos de barrio Alberdi, le ponés fernet al termo y es domingo de cuarteto, el mate se pone a bailar hasta el lunes? 🧉🎶\nSeguime para más datos de mate.', hashtags: ['#mate', '#cordoba', '#cuarteto', '#humor', '#sabiasque'],
  story: { logline: 'An over-specific "did you know": barrio Alberdi, Córdoba, fernet in the termo, a cuarteto Sunday — each gets a tick, the mate dances until Monday, and tía Marta yells the classic rule: "el mate no es micrófono".',
    timeline: ['Sunday afternoon in the patio -> time-lapse to Monday 8:00 (segment 4b) -> Monday morning to the end.'],
    links: ['1-3 conditions with ticks', '3 -> 4 music starts, the mate dances, until Monday', '4 -> 5 Santi never passed the mate: tía Marta has waited all night', '5 -> 6 the rule', '6 -> 7 he hands it over'],
    objects: ['termo: dark brown (fernet) from 2, in Santi\'s left hand', 'mate: Santi\'s right hand until 7, then tía Marta'],
    facts: ['Barrio Alberdi is a neighbourhood of the city of Córdoba.', 'Cuarteto is the dance music born in Córdoba.', 'Fernet con coca is Córdoba\'s best-known drink.', '"El mate no es micrófono" is a common rioplatense saying: do not keep the mate while you talk.'],
    places: { patio: 'a family patio in barrio Alberdi, Córdoba' } },
  cast: { vos: 'Santi, about 25, from barrio Alberdi: short dark hair, blue cap, light blue shirt, dark jeans', tia: 'tía Marta: curly red-brown hair, glasses, purple scarf, yellow blouse' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
