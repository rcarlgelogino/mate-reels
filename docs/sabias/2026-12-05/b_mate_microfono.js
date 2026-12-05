// Generator for docs/sabias/2026-12-05/2026-12-05_mate_microfono.json — "¿Sabías que…?" type "si", chain reaction:
// in the ronda you hold the gourd like a microphone ("¡no es un micrófono!") and sing the whole "Muchachos" → cousin Nacho falls asleep standing →
// the water in tía Graciela's termo drops from 75 to 40 degrees → when you finally pass the mate it is Christmas Eve →
// from that day on tía Graciela serves you cold mate until the 2030 World Cup.
// Facts kept true: "Muchachos" (to the tune of La Mosca) was the Argentine fans' song of the 2022 World Cup; mate water is best at 70–80 °C;
// the next World Cup after 2026 is in 2030 (Spain, Portugal, Morocco). Hogging the gourd while talking is the classic ronda sin ("¡no es un micrófono!").
// Run: node docs/sabias/2026-12-05/b_mate_microfono.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-05', ID = DAY + '_mate_microfono';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), GRA = at(1.75, 215), NAC = at(1.75, 118);
const faceTo = (A, B) => +(Math.atan2(B.x - A.x, B.z - A.z) * 180 / Math.PI).toFixed(1);
const graFace = faceTo(GRA, VOS), nacFace = faceTo(NAC, VOS);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  graciela: { skin: '#f1c9a5', hair: '#b5462e', hairStyle: 'ponytail', glasses: true, shirt: '#e86fa0', pants: '#3a3a4a' },
  nacho: { skin: '#e9b98f', hair: '#1f1a16', hairStyle: 'short', hat: 'cap', hatColor: '#2b5fa8', shirt: '#f2f2f2', pants: '#3b5b9a' } };
const MIC = [25, -390]; // the gourd raised to the mouth like a microphone
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const graciela = (k0 = {}, extra = []) => ({ id: 'graciela', look: look.graciela, keys: [{ u: 0, px: GRA.x, pz: GRA.z, faceTo: 'vos', s: 520, hold: 'termo', L: [-60, -240], R: [60, -240], face: 'happy', look: 'vos', ...k0 }, ...extra] });
const nacho = (k0 = {}, extra = []) => ({ id: 'nacho', look: look.nacho, keys: [{ u: 0, px: NAC.x, pz: NAC.z, faceTo: 'vos', s: 540, L: [-60, -240], R: [60, -240], face: 'happy', look: 'vos', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const camTable = (r = 4.6) => [{ u: 0, a: -8, r, h: 1.7, ax: -0.2, ay: 0.7, az: -0.6 }, { u: 1, r: r - 0.6, dur: 1 }];
const camHead = (id, a, r = 2.8) => [{ u: 0, on: id + '.head', a, r, h: -0.1, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: r - 0.4, dur: 1 }];
const singing = (u0 = 0, u1 = 1) => ({ kind: 'notes', u0, u1, at: 'vos.mouth' });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si en la ronda agarrás el mate como si fuera un micrófono', 'tense',
  { f: 1.3, direction: 'Family patio, sunny afternoon: Tomás (short dark hair, light blue shirt) at the round table gets the gourd from tía Graciela (red ponytail, glasses, pink blouse, termo in hand). Instead of drinking he lifts it to his mouth like a microphone and clears his throat. Cousin Nacho (blue cap, white T-shirt) waits on the other side. Label MATE = MICRÓFONO over the gourd.',
    anim: patio({ people: [vos({ look: 'graciela' }, [{ u: 0.3, R: MIC, dur: 0.2, face: 'proud', look: 'cam' }]), graciela(), nacho()],
      labels: [{ u0: 0.5, text: 'MATE = MICRÓFONO', at: 'vos.mate', dy: -170, big: true }],
      cam3: camTable(4.8), sounds: [{ u: 0.35, type: 'lib:click_1' }, { u: 0.5, type: 'lib:pop_2' }] }) });
say('y te cantás «Muchachos» entera,', 'excited',
  { f: 1.1, direction: 'Close on Tomás singing into the gourd with his eyes closed, music notes flying out of his mouth, he bounces on the chair. Label «MUCHACHOS» · ENTERA. Graciela, behind him, stops smiling.',
    anim: patio({ people: [vos({ R: MIC, face: 'scream', look: 'cam' }, [{ u: 0.3, jump: 0.04 }, { u: 0.6, jump: 0.04 }]), graciela({ face: 'neutral' }), nacho({ face: 'neutral' })],
      fx: [singing()], labels: [{ u0: 0.2, text: '«MUCHACHOS» · ENTERA', at: 'vos.head', dy: -190, big: true }],
      cam3: camHead('vos', 0, 2.8), sounds: [{ u: 0.1, type: 'lib:party_horn_1', gain: 0.6 }, { u: 0.55, type: 'lib:party_horn_1', gain: 0.5 }] }) });
say('tu primo Nacho se duerme parado,', 'funny',
  { f: 1, direction: 'Close on cousin Nacho standing by the table: his eyelids drop, his head sinks to his chest, he sways, asleep on his feet. Label PRIMO NACHO · DORMIDO. Tomás\' notes still float past.',
    anim: patio({ people: [vos({ R: MIC, face: 'scream', look: 'cam' }), graciela({ face: 'bored' }), nacho({ face: 'neutral' }, [{ u: 0.25, face: 'sleepy', bow: 0.35, dur: 0.4 }])],
      fx: [singing()], labels: [{ u0: 0.3, text: 'PRIMO NACHO · DORMIDO', at: 'nacho.head', dy: -190 }],
      cam3: camHead('nacho', nacFace, 2.8), sounds: [{ u: 0.3, type: 'lib:slow_motion_1', gain: 0.6 }] }) });
say('el agua del termo baja de setenta y cinco a cuarenta grados,', 'neutral',
  { f: 1.2, direction: 'Close on tía Graciela\'s termo: she taps it, impatient. A yellow counter on the termo falls from 75 °C to 40 °C with the label AGUA DEL TERMO; a tick-tock runs. Her face goes from bored to angry.',
    anim: patio({ people: [vos({ R: MIC, face: 'scream', look: 'cam' }), graciela({ face: 'bored', look: 'vos' }, [{ u: 0.6, face: 'angry' }]), nacho({ face: 'sleepy', bow: 0.35 })],
      fx: [singing()], counter: { u0: 0.1, u1: 0.85, from: 75, to: 40, unit: ' °C', label: 'AGUA DEL TERMO', lin: true },
      cam3: [{ u: 0, on: 'graciela.spout', a: graFace + 20, r: 2.2, h: 0.2, ax: 0, ay: 0, az: 0 }, { u: 1, r: 1.9, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:tik_tik_1' }, { u: 0.85, type: 'lib:disappointed_1', gain: 0.6 }] }) });
say('y cuando por fin pasás el mate, ya es Navidad.', 'surprised',
  { f: 1.3, direction: 'The patio at dusk, warm orange light: Tomás finally lowers the gourd and hands it to Graciela with a big satisfied smile. Sparkles in the air. Label 24 DE DICIEMBRE slams in. Nacho still asleep, Graciela furious.',
    anim: patio({ light: 'dusk', people: [vos({ R: MIC, face: 'happy', look: 'graciela' }, [{ u: 0.2, R: 'graciela.R', dur: 0.25 }]), graciela({ face: 'angry' }), nacho({ face: 'sleepy', bow: 0.35 })],
      fx: [{ kind: 'sparkle', u0: 0.3, u1: 1, at: 'vos.mate' }], labels: [{ u0: 0.45, text: '24 DE DICIEMBRE', xy: [520, 700], big: true }],
      cam3: camTable(4.6), sounds: [{ u: 0.4, type: 'lib:party_horn_1', gain: 0.7 }, { u: 0.45, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
say('Desde ese día, la tía Graciela te ceba frío hasta el Mundial dos mil treinta.', 'funny',
  { f: 1.1, direction: 'Daylight again: Graciela, arms stiff, pours from the termo into Tomás\' gourd; pale cold water with ice-blue drops. Label MATE FRÍO HASTA 2030 pops over the gourd.',
    anim: patio({ people: [vos({ face: 'worried', look: 'graciela' }), graciela({ face: 'angry', look: 'vos' }, [{ u: 0.1, pour: 0.6, dur: 0.15 }, { u: 0.8, pour: 0, dur: 0.1 }])],
      fx: [{ kind: 'stream', u0: 0.15, u1: 0.8, at: 'graciela.spout', to: 'vos.mate', color: '#dff3ff', w: 7 }],
      labels: [{ u0: 0.35, text: 'MATE FRÍO HASTA 2030', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: -15, r: 2.2, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.9, dur: 1 }],
      sounds: [{ u: 0.15, type: 'pour' }, { u: 0.35, type: 'lib:glass_crack_2', gain: 0.5 }] }) },
  { f: 1, direction: 'Close on Tomás: he sips, shivers, his face twists in disgust, icy drops fall from the gourd. Graciela crosses her arms behind him, smug.',
    anim: patio({ people: [vos({ face: 'sip', act: 'drink', look: 'cam' }, [{ u: 0.35, act: null, face: 'disgusted', hshake: 1 }]), graciela({ face: 'sly', look: 'cam' })],
      fx: [{ kind: 'drops', u0: 0.35, u1: 1, at: 'vos.mate', n: 4, color: '#bfe6ff', size: 0.02, fall: 90 }],
      cam3: camHead('vos', 0, 2.6), sounds: [{ u: 0.05, type: 'suck' }, { u: 0.38, type: 'lib:huh_cat_1', gain: 0.7 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide on the table: Tomás with the cold gourd, Graciela with the termo and crossed face, Nacho asleep standing. Two labels: «MUCHACHOS» ✔ and MATE FRÍO HASTA 2030. Tomás shrugs at the camera. Slow push-in.',
    anim: patio({ people: [vos({ face: 'confused', look: 'cam' }), graciela({ face: 'angry', look: 'vos' }), nacho({ face: 'sleepy', bow: 0.35 })],
      labels: [{ u0: 0.05, text: '«MUCHACHOS» ✔', at: 'vos.head', dy: -220 }, { u0: 0.15, text: 'MATE FRÍO HASTA 2030', at: 'vos.mate', dy: -150 }],
      cam3: camTable(4.4), sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'El mate no es un micrófono', thumb: { lines: ['EL MATE NO ES', 'UN MICRÓFONO'] },
  caption: '¿Sabías que si en la ronda agarrás el mate como si fuera un micrófono y te cantás «Muchachos» entera, te ceban frío hasta el Mundial 2030? 🧉🎤\nSeguime para más datos de mate.', hashtags: ['#mate', '#ronda', '#muchachos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction from the classic ronda sin: you hog the gourd as a microphone and sing the whole "Muchachos"; the cousin falls asleep, the termo cools from 75 to 40 degrees, it is Christmas when you pass it, and the aunt serves you cold mate until the 2030 World Cup.',
    timeline: ['One afternoon in early December, sun; the song lasts until dusk on 24 December (exaggeration), then a later day.'],
    links: ['1 the gourd becomes a microphone', '1 -> 2 he sings', '2 -> 3 the cousin falls asleep', '3 -> 4 the termo cools', '4 -> 5 he finally passes it: Christmas', '5 -> 6 the aunt\'s revenge: cold mate', '6 -> 7 call to action'],
    objects: ['mate: Tomás\' right hand, raised as a microphone from 1 to 5', 'termo: tía Graciela all the time', 'Nacho: asleep from 3 to the end (absent in 6)'],
    facts: ['"Muchachos" (to the tune of La Mosca) was the Argentine fans\' song of the 2022 World Cup.', 'Mate water is best at 70–80 °C.', 'The next World Cup after 2026 is 2030.', 'Holding the gourd while talking is the classic ronda sin ("¡no es un micrófono!").'],
    places: { patio: 'family patio with a round table' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt', graciela: 'tía Graciela, the cebadora: red ponytail, glasses, pink blouse, termo', nacho: 'primo Nacho: blue cap, white T-shirt, jeans' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
