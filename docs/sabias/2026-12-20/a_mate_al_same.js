// Generator for docs/sabias/2026-12-20/2026-12-20_mate_al_same.json — "¿Sabías que…?" type "recomendable":
// to cure a new mate you fill it with used yerba and wait a day, not call 107 (SAME, the Buenos Aires ambulance service).
// Two paramedics take the gourd's temperature (75 °C, double a person's 37 °C), call it fever and defibrillate it:
// no yerba, no bombilla, and the mate goes to intensive care.
// Facts kept true: a new calabaza is cured by filling it with (used) yerba and water for about a day; SAME (CABA emergencies) is 107;
// mate water is best around 75 °C; normal body temperature is about 37 °C (75 is about double).
// Run: node docs/sabias/2026-12-20/a_mate_al_same.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-20', ID = DAY + '_mate_al_same';
const SEAT = { x: 0, z: -0.75 }, P1 = { x: -1.05, z: -0.5 }, P2 = { x: 1.05, z: -0.5 };
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  p1: { skin: '#e9b98f', hair: '#2a1a10', hairStyle: 'short', hat: 'cap', hatColor: '#d43a3a', mustache: true, shirt: '#f4f4f0', pants: '#2b3a67' },
  p2: { size: 'woman', skin: '#f1cfae', hair: '#7a4a2a', hairStyle: 'ponytail', hat: 'cap', hatColor: '#d43a3a', glasses: true, shirt: '#f4f4f0', pants: '#2b3a67' } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const med = (id, P, k0 = {}, extra = []) => ({ id, look: look[id], keys: [{ u: 0, px: P.x, pz: P.z, faceTo: 'vos', face: 'determined', look: 'vos.mate', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const camWide = (r = 5.2) => [{ u: 0, a: 6, r, h: 2.6, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 1, r: r - 0.6, h: 2.3, dur: 1 }];
const camMate = (r = 1.8) => [{ u: 0, on: 'vos.mate', a: 10, r, h: 0.3, ax: 0, ay: 0.18, az: 0, shot: 'insert' }, { u: 1, r: r - 0.3, dur: 1 }];
const camVos = (r = 2.5) => [{ u: 0, on: 'vos.head', a: 0, r, h: 0.05, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 1, r: r - 0.3, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way: used yerba, one day
say('¿Sabías que para curar un mate nuevo lo recomendable es llenarlo con yerba usada y esperar un día,', 'neutral',
  { f: 1.1, direction: 'Wide dollhouse kitchen in the morning sun: Tomás (short dark hair, light blue shirt) sits at the table holding a brand-new, pale gourd. Label MATE NUEVO pops in over it. He looks proud of it. Camera high front, slow push-in.',
    anim: casa({ people: [vos({ face: 'proud', mateEmpty: true })], fx: [{ kind: 'sparkle', u0: 0.15, u1: 0.7, at: 'vos.mate', size: 0.25 }],
      labels: [{ u0: 0.2, text: 'MATE NUEVO', at: 'vos.mate', dy: -170, big: true }],
      cam3: camWide(5.0), sounds: [{ u: 0.2, type: 'lib:pop_1' }, { u: 0.25, type: 'sparkle' }] }) },
  { f: 1, direction: 'Insert on the gourd: now it is full of dark, used yerba, a little water glistens on top. A yellow counter runs from 0 to 24 H with the label CURANDO. Tomás nods slowly.',
    anim: casa({ people: [vos({ face: 'smile', look: 'vos.mate', nod: 1 })],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 24, unit: ' H', label: 'CURANDO', lin: true },
      cam3: camMate(1.9), sounds: [{ u: 0.1, type: 'lib:tik_tik_1' }, { u: 0.85, type: 'ding' }] }) });
// 2 — the absurd alternative, very specific
say('y no llamar al ciento siete, la ambulancia del SAME?', 'surprised',
  { f: 1, direction: 'Close on Tomás: worried, he looks at the gourd as if it were sick, then at the camera. Label 107 · SAME pops in beside his head.',
    anim: casa({ people: [vos({ face: 'worried', look: 'vos.mate' }, [{ u: 0.4, look: 'cam', face: 'scared' }])],
      labels: [{ u0: 0.4, text: '107 · SAME', at: 'vos.head', dy: -190, big: true }],
      cam3: camVos(2.6), sounds: [{ u: 0.05, type: 'beep' }, { u: 0.2, type: 'beep' }, { u: 0.4, type: 'lib:vine_boom_1', gain: 0.7 }] }) },
  { f: 1.1, direction: 'Wide from the open front of the kitchen: two paramedics in white with red caps run in from the lawn (a man with a moustache, a woman with a ponytail and glasses) and take position on both sides of the table. Beeping radio. Label PARAMÉDICOS.',
    anim: casa({ people: [vos({ face: 'scared', look: 'cam' }),
      med('p1', P1, { walk: true, pose: 'walk', px: P1.x - 0.4, pz: 1.8, look: 'cam' }, [{ u: 0.55, px: P1.x, pz: P1.z, dur: 0.5 }, { u: 0.6, walk: false, pose: 'point', look: 'vos.mate' }]),
      med('p2', P2, { walk: true, pose: 'walk', px: P2.x + 0.4, pz: 1.9, look: 'cam' }, [{ u: 0.6, px: P2.x, pz: P2.z, dur: 0.55 }, { u: 0.65, walk: false, pose: 'hip', look: 'vos.mate' }])],
      labels: [{ u0: 0.55, text: 'PARAMÉDICOS', xy: [520, 760] }],
      cam3: [{ u: 0, a: 4, r: 6.2, h: 2.2, ax: 0, ay: 0.7, az: -0.2, shot: 'wide' }, { u: 1, r: 5.4, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:police_radio_beep_1' }, { u: 0.35, type: 'lib:police_radio_beep_1' }, { u: 0.55, type: 'lib:pop_2' }] }) });
// 3 — a real number: the temperature
say('Le toman la temperatura: setenta y cinco grados.', 'tense',
  { f: 1.1, direction: 'Two shot at the table: the paramedic woman leans in to the gourd in Tomás\' hand; a dial gauge pops up over the gourd and its needle sweeps to 75 °C. The man points at it, alarmed.',
    anim: casa({ people: [vos({ face: 'worried', look: 'p2' }), med('p1', P1, { pose: 'point', face: 'worried' }), med('p2', P2, { pose: 'think', bow: 0.2 })],
      gauge: { u0: 0.15, to: 75, max: 100, unit: ' °C' },
      cam3: [{ u: 0, on: 'vos.mate', a: 8, r: 3.2, h: 0.5, ax: 0, ay: 0.2, az: 0, shot: 'two' }, { u: 1, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:scanning_1', gain: 0.6 }, { u: 0.7, type: 'lib:tik_tik_1' }] }) });
// 4 — the comparison: double a person
say('El doble que una persona. Fiebre altísima.', 'surprised',
  { f: 1, direction: 'Close on the paramedic man: shock. A yellow counter runs from 37 to 75 °C with the label FIEBRE DEL MATE; then a big label FIEBRE ✖ slams in over the gourd.',
    anim: casa({ people: [vos({ face: 'scared', look: 'p1' }), med('p1', P1, { face: 'shock', look: 'cam', pose: 'arms_up' })],
      counter: { u0: 0.05, u1: 0.55, from: 37, to: 75, unit: ' °C', label: 'FIEBRE DEL MATE', lin: true },
      labels: [{ u0: 0.6, text: 'FIEBRE ✖', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'p1.head', a: 25, r: 2.8, h: 0.05, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 1, r: 2.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:charge_1', gain: 0.6 }, { u: 0.6, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
// 5 — the gag: defibrillator
say('Así que lo desfibrilan.', 'excited',
  { f: 1.1, direction: 'Medium on the table: the paramedic woman shouts DESPEJEN with both arms up; a flash, a shower of yellow sparks bursts out of the gourd, Tomás jumps on his chair, hair up. Camera shake.',
    anim: casa({ people: [vos({ face: 'surprised', look: 'cam' }, [{ u: 0.35, face: 'scream', jump: 0.08 }]), med('p1', P1, { face: 'scared', pose: 'shrug' }), med('p2', P2, { pose: 'arms_up', face: 'determined', talk: true })],
      fx: [{ kind: 'sparks', u0: 0.35, u1: 0.8, at: 'vos.mate', n: 50, speed: 1.4, color: '#ffd23a' }, { kind: 'puff', u0: 0.38, u1: 0.9, at: 'vos.mate', n: 4, size: 0.25 }],
      labels: [{ u0: 0.1, u1: 0.4, text: '¡DESPEJEN!', at: 'p2.head', dy: -190, big: true }], flash: 0.35, shake: [{ u0: 0.35, u1: 0.55, a: 4 }],
      cam3: [{ u: 0, a: 6, r: 3.8, h: 1.2, ax: 0, ay: 0.8, az: -0.5, shot: 'medium' }, { u: 0.35, r: 3.3, dur: 0.25 }],
      sounds: [{ u: 0.1, type: 'lib:charge_1', gain: 0.7 }, { u: 0.35, type: 'lib:explosion_2', gain: 0.7 }, { u: 0.36, type: 'buzz' }] }) });
// 6 — the consequence: three losses
say('Lo más probable es que te quedes sin yerba, sin bombilla y con el mate en terapia intensiva.', 'funny',
  { f: 1, direction: 'Close on the gourd: the wet yerba explodes upwards in dark green flakes. Label SIN YERBA. Tomás\' face: shock.',
    anim: casa({ people: [vos({ face: 'shock', look: 'center' }, [{ u: 0.25, mateEmpty: true }])],
      fx: [{ kind: 'burst', u0: 0.2, u1: 1, at: 'vos.mate', n: 80, speed: 1.6, secs: 1.4, colors: ['#3d5a1e', '#5b7a2a', '#2b3d14'], dir: [0, 1.3, 0.5] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.head', dy: -160 }], shake: [{ u0: 0.2, u1: 0.45, a: 3 }],
      cam3: camVos(2.4), sounds: [{ u: 0.2, type: 'lib:explosion_1', gain: 0.6 }] }) },
  { f: 0.9, direction: 'The bombilla shoots out of the gourd like a rocket, through the missing roof into the sky; Tomás and both paramedics look up. Label SIN BOMBILLA.',
    anim: casa({ people: [vos({ face: 'surprised', look: null, mateEmpty: true }, [{ u: 0.1, mateNoBomb: true }]), med('p1', P1, { face: 'surprised', look: null }), med('p2', P2, { face: 'surprised', look: null })],
      fx: [{ kind: 'rocket', u0: 0.1, u1: 1, at: 'vos.mate', h: 9 }],
      labels: [{ u0: 0.25, text: 'SIN BOMBILLA', xy: [520, 700] }],
      cam3: [{ u: 0, a: 4, r: 5.5, h: 1.3, ax: 0, ay: 1.4, az: -0.6, shot: 'full' }, { u: 1, ay: 4.5, h: 2.0, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5' }, { u: 0.75, type: 'lib:metal_pipe_1', gain: 0.5 }] }) },
  { f: 1.3, direction: 'Wide: the paramedic man has taken the empty gourd and walks out of the kitchen with it, held carefully in front of his chest; the woman walks beside him talking on the radio. Tomás, empty-handed, reaches after it and cries. Big label TERAPIA INTENSIVA.',
    anim: casa({ people: [vos({ hold: null, L: [-60, -300], R: [60, -300], face: 'cry', look: 'p1' }),
      med('p1', P1, { hold: 'mate', mateEmpty: true, mateNoBomb: true, face: 'worried', look: 'cam' }, [{ u: 0.2, walk: true, px: P1.x + 0.3, pz: 1.8, dur: 0.8 }]),
      med('p2', P2, { face: 'determined', look: 'cam', talk: true }, [{ u: 0.25, walk: true, pose: 'walk', px: P2.x - 0.3, pz: 1.9, dur: 0.75 }])],
      labels: [{ u0: 0.3, text: 'TERAPIA INTENSIVA', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: 6, r: 6, h: 2.4, ax: 0, ay: 0.7, az: -0.3, shot: 'wide' }, { u: 1, r: 6.6, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:police_radio_beep_1' }, { u: 0.3, type: 'lib:disappointed_1', gain: 0.6 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás alone at the table, empty hands, soot on the tablecloth, crying; three labels around him: SIN YERBA, SIN BOMBILLA, MATE EN TERAPIA. Slow push-in.',
    anim: casa({ people: [vos({ hold: null, L: [-45, -235], R: [45, -235], face: 'cry', look: 'cam' })], fx: [{ kind: 'smoke', u0: 0, u1: 1, at: [0, 0.8, -0.4], size: 0.3, rate: 3 }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN BOMBILLA', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'MATE EN TERAPIA', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -6, r: 3.4, h: 0.4, ax: 0, ay: -0.25, az: 0, shot: 'medium' }, { u: 1, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Curar el mate con el SAME', thumb: { lines: ['MATE NUEVO', 'AL 107'] },
  caption: '¿Sabías que para curar un mate nuevo lo recomendable es yerba usada y un día de espera, y no llamar al 107? 🧉🚑\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag on the word "curar": a new mate is cured with used yerba and a day of waiting, not by calling the 107 ambulance; the paramedics measure 75 °C, double a person, call it fever, defibrillate the gourd and take it to intensive care.',
    timeline: ['One sunny morning in the dollhouse kitchen; shot 1b is the same day a moment later, everything else is one continuous moment.'],
    links: ['1 the normal way to cure a mate -> 2 the absurd way: call 107', '2 -> 3 they measure the gourd: 75 °C', '3 -> 4 double a person: fever', '4 -> 5 so they defibrillate it', '5 -> 6 yerba, bombilla and gourd lost', '6 -> 7 result and call to action'],
    objects: ['mate: new and empty (1a) -> filled with used yerba (1b onward) -> yerba blown out (6a) -> bombilla gone (6b) -> carried away by the paramedic (6c)', 'paramedics: arrive in 2b, leave in 6c'],
    facts: ['A new calabaza mate is cured by filling it with (used) yerba and water for about a day.', 'SAME, the emergency medical service of the City of Buenos Aires, is reached at 107.', 'Mate water is best around 75 °C.', 'Normal human body temperature is about 37 °C; 75 is about double.'],
    places: { casita: 'the dollhouse kitchen on a lawn, open front; the paramedics come in from the lawn' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers', p1: 'paramedic, man with moustache, white shirt, navy trousers, red cap', p2: 'paramedic, woman with ponytail and glasses, white shirt, navy trousers, red cap' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
