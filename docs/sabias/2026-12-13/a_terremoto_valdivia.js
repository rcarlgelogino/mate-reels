// Generator for docs/sabias/2026-12-13/2026-12-13_terremoto_valdivia.json — "¿Sabías que…?" type "recomendable":
// to settle the yerba you cover the gourd with your palm and give it a little shake, not the 1960 Valdivia earthquake; real numbers
// (magnitude nine point five, the strongest ever recorded; it lasted about ten minutes), result: the yerba is perfectly settled... and the kitchen is gone.
// Facts kept true: the Valdivia (Chile) earthquake of 22 May 1960 had magnitude 9.5, the strongest ever recorded (USGS); the shaking lasted about ten minutes (USGS).
// Run: node docs/sabias/2026-12-13/a_terremoto_valdivia.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-13', ID = DAY + '_terremoto_valdivia';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 };
const YERBA = ['#6fae3a', '#4f8a2a', '#9bc95a', '#3d6e22'];
// Tomás holds only the gourd; his left palm covers the mouth of the gourd (the classic "tapar y sacudir")
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const WIDE = [{ u: 0, a: 8, r: 5.2, h: 3.0, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 1, r: 4.6, h: 2.7, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para acomodar la yerba lo recomendable es tapar el mate con la mano y sacudirlo un poquito,', 'neutral',
  { f: 1.1, direction: 'Wide dollhouse kitchen in the morning sun: Tomás (short dark hair, light blue shirt) sits at the round table with a freshly filled gourd in his right hand. He covers the mouth of the gourd with his left palm. Label TAPAR CON LA MANO pops in at the gourd. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, L: 'vos.mate', dur: 0.2 }])],
      labels: [{ u0: 0.4, text: 'TAPAR CON LA MANO', at: 'vos.mate', dy: -160 }],
      cam3: WIDE, sounds: [{ u: 0.4, type: 'lib:pop_1' }] }) },
  { f: 1, direction: 'Insert on the gourd: his palm on top, he gives it three tiny shakes; a few green yerba flakes jump inside. Label UN POQUITO. He smiles, satisfied.',
    anim: casa({ people: [tomas({ L: 'vos.mate', face: 'happy', look: 'center' }, [{ u: 0.15, wiggleL: 3 }])],
      fx: [{ kind: 'burst', u0: 0.2, u1: 0.7, at: 'vos.mate', n: 8, speed: 0.25, secs: 0.6, colors: YERBA, dir: [0, 1, 0] }],
      labels: [{ u0: 0.3, text: 'UN POQUITO', at: 'vos.mate', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.mate', shot: 'insert', a: 10, r: 1.8, h: 0.3, ax: 0, ay: 0.18, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.2, type: 'shake' }, { u: 0.55, type: 'lib:ding_2', gain: 0.5 }] }) });
say('y no el terremoto de Valdivia?', 'surprised',
  { f: 1.1, direction: 'Wide: the whole dollhouse kitchen starts to shake hard, the yerba packs dance on the shelf, the picture frame tilts. Big label TERREMOTO DE VALDIVIA, then CHILE · 1960 under it. Tomás grips the gourd with both hands, eyes wide.',
    anim: casa({ people: [tomas({ L: 'vos.mate', face: 'surprised', look: 'center' }, [{ u: 0.35, face: 'shock' }])],
      labels: [{ u0: 0.2, text: 'TERREMOTO DE VALDIVIA', xy: [520, 640], big: true }, { u0: 0.55, text: 'CHILE · 1960', xy: [520, 780] }],
      shake: [{ u0: 0.1, u1: 1, a: 6 }],
      cam3: [{ u: 0, a: 14, r: 6.2, h: 3.4, ax: 0, ay: 0.6, az: -0.6, shot: 'wide' }, { u: 1, r: 5.4, dur: 1 }],
      sounds: [{ u: 0.08, type: 'lib:boom_3', gain: 0.9 }, { u: 0.2, type: 'lib:vine_boom_1', gain: 0.8 }, { u: 0.55, type: 'lib:pop_2' }] }) });
say('Fue de magnitud nueve coma cinco,', 'tense',
  { f: 1, direction: 'Medium on Tomás shaking in his chair, the gourd in his hands rattling. Over his head a big label MAGNITUD 9,5 slams in with a boom. Camera shake.',
    anim: casa({ people: [tomas({ L: 'vos.mate', face: 'scared', look: 'center' }, [{ u: 0.1, wiggleL: 6 }])],
      fx: [{ kind: 'sweat', u0: 0.2, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.25, text: 'MAGNITUD 9,5', at: 'vos.head', dy: -200, big: true }], shake: [{ u0: 0, u1: 1, a: 6 }],
      cam3: [{ u: 0, a: 4, r: 3.4, h: 1.4, ax: 0, ay: 0.7, az: -0.6, shot: 'medium' }, { u: 1, r: 3.0, dur: 1 }],
      sounds: [{ u: 0.25, type: 'lib:vine_boom_1', gain: 0.9 }] }) });
say('el más fuerte jamás registrado,', 'excited',
  { f: 1, direction: 'Wide from higher up: the little kitchen rattles on the lawn, dishes jump off the counter. Label EL MÁS FUERTE DE LA HISTORIA. Tomás still sitting in the middle with his gourd.',
    anim: casa({ people: [tomas({ L: 'vos.mate', face: 'scream', look: 'center' })],
      fx: [{ kind: 'debris', u0: 0.2, u1: 1, at: [1.6, 1.0, -2.0], n: 10, speed: 1.2, dir: [0, 1, 1], spread: [0.6, 0.2, 0.3], secs: 1.2 }],
      labels: [{ u0: 0.25, text: 'EL MÁS FUERTE DE LA HISTORIA', xy: [520, 700], big: true }], shake: [{ u0: 0, u1: 1, a: 7 }],
      cam3: [{ u: 0, a: 22, r: 8, h: 5, ax: 0, ay: 0.6, az: -0.6, shot: 'wide' }, { u: 1, a: 28, r: 7.4, dur: 1 }],
      sounds: [{ u: 0.25, type: 'lib:glass_crack_1', gain: 0.6 }, { u: 0.5, type: 'lib:metal_pipe_1', gain: 0.4 }] }) });
say('y duró unos diez minutos.', 'excited',
  { f: 1.1, direction: 'Close on the gourd held in his trembling hands, the yerba bouncing inside. A yellow counter runs 0 → 10 with the label MINUTOS SACUDIENDO. Tomás\' face behind it: dizzy, eyes spinning.',
    anim: casa({ people: [tomas({ L: 'vos.mate', face: 'dizzy', look: 'center' }, [{ u: 0.05, wiggleL: 8 }])],
      fx: [{ kind: 'burst', u0: 0.1, u1: 1, at: 'vos.mate', n: 20, speed: 0.4, secs: 0.6, colors: YERBA, dir: [0, 1, 0] }, { kind: 'stars', u0: 0.5, u1: 1, at: 'vos.head' }],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 10, label: 'MINUTOS SACUDIENDO', lin: true }, shake: [{ u0: 0, u1: 1, a: 5 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 6, r: 2.2, h: 0.4, ax: 0, ay: 0.3, az: 0, shot: 'close' }, { u: 1, r: 1.9, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:tik_tik_1' }, { u: 0.85, type: 'lib:ding_2', gain: 0.6 }] }) });
say('La yerba te queda perfecta.', 'funny',
  { f: 1, direction: 'Insert on the gourd: the shaking stops, the yerba sits perfectly tilted to one side, the bombilla straight, a little sparkle. Label YERBA ACOMODADA ✔. Tomás, dizzy, smiles proudly.',
    anim: casa({ people: [tomas({ L: [-45, -235], face: 'proud', look: 'cam' })],
      fx: [{ kind: 'sparkle', u0: 0.15, u1: 0.8, at: 'vos.mate', size: 0.12 }],
      labels: [{ u0: 0.2, text: 'YERBA ACOMODADA ✔', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', shot: 'insert', a: -8, r: 1.6, h: 0.3, ax: 0, ay: 0.15, az: 0 }, { u: 1, r: 1.4, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:correct_1', gain: 0.7 }, { u: 0.25, type: 'sparkle' }] }) });
say('La cocina, no tanto.', 'funny',
  { f: 1.2, direction: 'Wide: right after the tick, the walls of the dollhouse kitchen crack and fall apart in blocks, the shelf comes down, dust flies. Tomás stays on his chair in the middle of the ruin, still holding up his perfect mate. Label COCINA ✘.',
    anim: casa({ breakAt: 0.1, people: [tomas({ L: [-45, -235], face: 'proud', look: 'cam' }, [{ u: 0.4, face: 'confused' }])],
      fx: [{ kind: 'debris', u0: 0.1, u1: 1, at: [-2.3, 0.2, -0.9], n: 40, speed: 3, dir: [2, 1, 0], spread: [0.3, 2.2, 3.6], secs: 2 }, { kind: 'debris', u0: 0.12, u1: 1, at: [0, 0.2, -2.3], n: 30, speed: 3, dir: [0, 1, -2], spread: [4.4, 2.2, 0.3], secs: 2 }, { kind: 'puff', u0: 0.15, u1: 0.8, at: [0, 0.4, -1.2], n: 10, size: 0.7, spread: 2.2, rise: 0.6 }],
      labels: [{ u0: 0.35, text: 'COCINA ✘', xy: [520, 760], big: true }], shake: [{ u0: 0.1, u1: 0.45, a: 6 }],
      cam3: [{ u: 0, a: 15, r: 6.5, h: 3.4, ax: -0.3, ay: 0.6, az: -0.6, shot: 'wide' }, { u: 1, r: 7.4, h: 4, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:lego_breaking_1' }, { u: 0.12, type: 'lib:boom_2', gain: 0.8 }, { u: 0.4, type: 'lib:huh_cat_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Close on Tomás in the dusty ruin, hair messy, holding up his perfect mate to the camera with a proud dizzy smile. Labels YERBA ✔ and COCINA ✘ next to him. He takes a sip. Slow push-in.',
    anim: casa({ breakAt: 0, people: [tomas({ L: [-45, -235], face: 'proud', look: 'cam' }, [{ u: 0.45, act: 'drink', face: 'sip' }])],
      fx: [{ kind: 'stars', u0: 0, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.05, text: 'YERBA ✔', at: 'vos.head', dy: -220 }, { u0: 0.15, text: 'COCINA ✘', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: -4, r: 3.2, h: 0.4, ax: 0, ay: -0.25, az: 0 }, { u: 1, r: 2.7, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.5, type: 'suck' }, { u: 0.7, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Acomodar la yerba con un terremoto', thumb: { lines: ['ACOMODAR LA YERBA', 'CON UN TERREMOTO 9,5'] },
  caption: '¿Sabías que para acomodar la yerba lo recomendable es tapar el mate con la mano y sacudirlo un poquito, y no el terremoto de Valdivia? 🧉🌎\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: to settle the yerba you cover the gourd and shake it a little, not with the 1960 Valdivia earthquake; real numbers (magnitude 9.5, the strongest ever recorded, about ten minutes of shaking), and the result: perfect yerba, no kitchen.',
    timeline: ['One morning in the small kitchen; one continuous moment.'],
    links: ['1 the normal gesture: palm on the gourd, a tiny shake', '1 -> 2 the earthquake arrives', '2 -> 3 its magnitude', '3 -> 4 the strongest ever', '4 -> 5 how long it lasted (counter)', '5 -> 6 the yerba is perfect', '6 -> 7 the kitchen collapses', '7 -> 8 call to action'],
    objects: ['mate: Tomás\' right hand throughout; his left palm covers it in 1-5', 'walls: break in 7, gone in 8'],
    facts: ['The Valdivia earthquake (Chile, 22 May 1960) had magnitude 9.5, the strongest ever recorded (USGS).', 'The shaking lasted about ten minutes (USGS).', 'Covering the gourd with the palm and shaking it is the usual way to settle the yerba before the first cebada.'],
    places: { casita: 'the dollhouse kitchen on a lawn, shaken by the earthquake' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
