// Generator for docs/sabias/2026-12-04/2026-12-04_cataratas_iguazu.json — "¿Sabías que…?" type "recomendable": cebar from a one-litre termo, not from the Iguazú Falls.
// Facts (encyclopedias, Parque Nacional Iguazú): the falls are in Misiones, on the Argentina / Brazil border; the Garganta del Diablo drops about 80 m;
// the average flow is about 1,500 m³ per second = 1,500,000 litres per second = 1.5 million one-litre termos per second.
// The falls are famous for the rainbows that form in their spray.
// Run: node docs/sabias/2026-12-04/a_cataratas_iguazu.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-04', ID = DAY + '_cataratas_iguazu';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 }; const FALL = '#bfe6ff';
const RAINBOW = ['#ff4b4b', '#ff9f1c', '#ffe14b', '#4bd36b', '#3fa2ff', '#8a5cff'];
// fx anchors given as arrays are screen-fraction coords (z fixed at 0.42); labels take world points. F converts a world point (x, y) at z 0.42.
const F = (x, y) => [+(x / (1080 * 0.00297) + 0.5).toFixed(3), +(0.875 - y / (1920 * 0.00297)).toFixed(3)];
const TOP = F(-0.2, 14), TOP2 = F(1.2, 14), FLOOR2 = F(1.2, 0); // the edge of the falls high above the roofless kitchen
const WTOP = [-0.2, 12, 0.42];
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const fall = (u0, u1, w = 40) => ({ kind: 'stream', u0, u1, at: TOP, to: 'vos.mate', color: FALL, w });
const curtain = (u0, u1) => ({ kind: 'stream', u0, u1, at: TOP2, to: FLOOR2, color: FALL, w: 70 });
const spray = (u0, u1, n = 40) => ({ kind: 'burst', u0, u1, at: 'vos.mate', n, speed: 1.2, secs: 1.4, colors: ['#ffffff', '#e6f4ff', '#cfe6f6'], dir: [0, 1.2, 0.4] });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para cebar mate lo recomendable es un termo de un litro', 'neutral',
  { f: 1.1, direction: 'Dollhouse kitchen on a sunny morning: Tomás (short dark hair, light blue shirt) at the table pours a thin stream of hot water from the green termo into his gourd. Label TERMO · 1 L at the spout. A distant roar is heard but nothing is seen yet. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])], fx: [{ kind: 'stream', u0: 0.25, u1: 0.85, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.4, text: 'TERMO · 1 L', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.6, ax: 0, ay: 0.7, az: -0.6 }, { u: 1, r: 4.0, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.4, type: 'lib:pop_1' }] }) });
say('y no las Cataratas del Iguazú?', 'surprised',
  { f: 1.1, direction: 'Wide and low: out of the sky above the roofless kitchen a huge white curtain of falling water crashes down next to the table, spray everywhere. Label CATARATAS DEL IGUAZÚ · MISIONES high on the water. Camera shake.',
    anim: casa({ people: [tomas({ face: 'surprised', look: null })], fx: [curtain(0.1, 1), { kind: 'burst', u0: 0.2, u1: 1, at: FLOOR2, n: 40, speed: 2, secs: 1.5, colors: ['#ffffff', '#e6f4ff'], dir: [0, 2, 0.5] }],
      labels: [{ u0: 0.35, text: 'CATARATAS DEL IGUAZÚ', at: WTOP, dy: 120, big: true }, { u0: 0.55, text: 'MISIONES', at: WTOP, dy: 230 }], shake: [{ u0: 0.15, u1: 0.5, a: 4 }],
      cam3: [{ u: 0, a: 15, r: 9, h: 1.6, ax: 0.4, ay: 2.5, az: -0.4 }, { u: 1, r: 11, h: 2.4, ay: 4, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_2' }, { u: 0.15, type: 'lib:boom_3', gain: 0.8 }, { u: 0.35, type: 'lib:pop_2' }] }) },
  { f: 0.9, direction: 'Close on the gourd: a branch of the falls bends over and lands right in Tomás\' mate, which overflows with white foam. He holds it out, happy, he has not understood. Label IGUAZÚ on the gourd.',
    anim: casa({ people: [tomas({ face: 'happy', look: 'center' })], fx: [fall(0, 1, 16), spray(0.2, 1, 20)],
      labels: [{ u0: 0.25, text: 'IGUAZÚ', at: 'vos.mate', dy: -160, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: -15, r: 1.9, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.05, type: 'pour' }, { u: 0.25, type: 'lib:bubble_1' }] }) });
say('La Garganta del Diablo cae desde ochenta metros,', 'neutral',
  { f: 1.2, direction: 'The camera cranes up along the falling water, from the tiny kitchen to the edge of the falls high in the sky. Label GARGANTA DEL DIABLO at the top, then a yellow counter runs 0 → 80 M with the label CAÍDA. The kitchen is a toy at the bottom.',
    anim: casa({ people: [tomas({ face: 'worried', look: null })], fx: [curtain(0, 1), fall(0, 1, 16)],
      labels: [{ u0: 0.15, text: 'GARGANTA DEL DIABLO', at: WTOP, dy: 60, big: true }],
      counter: { u0: 0.35, u1: 0.9, from: 0, to: 80, unit: ' M', label: 'CAÍDA', lin: true },
      cam3: [{ u: 0, a: 20, r: 10, h: 2, ax: 0.4, ay: 2, az: -0.4 }, { u: 1, a: 20, r: 20, h: 6, ax: 0.4, ay: 9, az: -0.4, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:riser_1', gain: 0.7 }, { u: 0.15, type: 'lib:pop_2' }, { u: 0.9, type: 'lib:collect_1' }] }) });
say('con un millón y medio de litros por segundo.', 'excited',
  { f: 1.1, direction: 'Back on the gourd: the water keeps thundering into it, foam spills over Tomás\' hand onto the tablecloth. A yellow counter races 0 → 1.500.000 with the label LITROS POR SEGUNDO. He starts to sweat.',
    anim: casa({ people: [tomas({ face: 'shock', look: 'center' })], fx: [fall(0, 1, 22), spray(0, 1, 30), { kind: 'sweat', u0: 0.2, u1: 1, at: 'vos.head' }],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 1500000, label: 'LITROS POR SEGUNDO' },
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.8, h: 0.1, ax: 0, ay: -0.3, az: 0 }, { u: 1, r: 2.4, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.6 }, { u: 0.85, type: 'lib:coin_2' }] }) });
say('O sea, un millón y medio de termos por segundo.', 'funny',
  { f: 1.1, direction: 'Close on Tomás\' little green termo in his left hand, label 1 L on it; he looks from the termo up to the falls and back. A second label slams in under it: × 1.500.000 POR SEGUNDO. Awkward pause.',
    anim: casa({ people: [tomas({ face: 'confused', look: null }, [{ u: 0.5, look: 'cam', face: 'derp' }])], fx: [fall(0, 1, 22)],
      labels: [{ u0: 0.05, text: '1 L', at: 'vos.spout', dy: -70 }, { u0: 0.35, text: '× 1.500.000 POR SEGUNDO', at: 'vos.spout', dy: -150, big: true }],
      cam3: [{ u: 0, on: 'vos.spout', a: 20, r: 2.0, h: 0.2, ax: 0, ay: 0.1, az: 0 }, { u: 1, r: 1.7, dur: 1 }],
      sounds: [{ u: 0.35, type: 'lib:vine_boom_1', gain: 0.8 }, { u: 0.6, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
say('Lo más probable es que te quedes sin yerba, sin bombilla y con un arcoíris adentro del mate.', 'funny',
  { f: 0.9, direction: 'The full force of the falls hits the gourd: the whole yerba blasts out in green flakes. Tomás\' face: shock. Label SIN YERBA. Small shake.',
    anim: casa({ people: [tomas({ face: 'shock', look: 'center' }, [{ u: 0.3, mateEmpty: true }])],
      fx: [fall(0, 1, 34), { kind: 'burst', u0: 0.25, u1: 1, at: 'vos.mate', n: 90, speed: 1.6, secs: 1.4, dir: [0, 1.2, 0.6] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.head', dy: -150 }], shake: [{ u0: 0.25, u1: 0.6, a: 3 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.4, h: 0.1, ax: 0, ay: -0.15, az: 0 }],
      sounds: [{ u: 0.1, type: 'lib:boom_2', gain: 0.7 }, { u: 0.25, type: 'lib:explosion_2', gain: 0.7 }] }) },
  { f: 0.9, direction: 'The bombilla shoots out of the gourd like a rocket through the spray, straight up past the falling water into the sky. Tomás looks up. Label SIN BOMBILLA.',
    anim: casa({ people: [tomas({ face: 'surprised', look: null, mateEmpty: true }, [{ u: 0.1, mateNoBomb: true }])],
      fx: [fall(0, 1, 34), { kind: 'rocket', u0: 0.1, u1: 1, at: 'vos.mate', h: 9 }],
      labels: [{ u0: 0.25, text: 'SIN BOMBILLA', xy: [520, 700] }],
      cam3: [{ u: 0, a: 4, r: 5.5, h: 1.3, ax: 0, ay: 1.4, az: -0.6 }, { u: 1, ay: 4.5, h: 2.0, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5' }, { u: 0.75, type: 'lib:metal_pipe_1', gain: 0.5 }] }) },
  { f: 1.3, direction: 'The water stops. Silence. The kitchen is flooded knee-high, Tomás soaked. In the empty gourd the leftover spray catches the sun: a small rainbow of coloured sparks rises out of the mate, a sparkle on top. He stares at it, starstruck. Label ARCOÍRIS ADENTRO DEL MATE.',
    anim: casa({ people: [tomas({ face: 'confused', look: 'center', mateEmpty: true, mateNoBomb: true }, [{ u: 0.4, face: 'starstruck' }])],
      fx: [{ kind: 'flood', u0: 0, u1: 0.5, hold: 1, h: 0.45, w: 7, d: 6, x: 0, z: -0.4 }, { kind: 'burst', u0: 0.2, u1: 1, at: 'vos.mate', n: 60, speed: 0.7, secs: 1.6, colors: RAINBOW, dir: [0, 1.4, 0] }, { kind: 'sparkle', u0: 0.35, u1: 0.9, at: 'vos.mate' }, { kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 4, fall: 120 }],
      labels: [{ u0: 0.4, text: 'ARCOÍRIS ADENTRO DEL MATE', at: 'vos.mate', dy: -180, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: -10, r: 2.2, h: 0.3, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.8, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:record_scratch_1', gain: 0.5 }, { u: 0.35, type: 'lib:magical_healing_1', gain: 0.7 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Tomás sits soaked in the flooded kitchen with the empty gourd, a little rainbow still rising from it. Three labels: SIN YERBA, SIN BOMBILLA, CON ARCOÍRIS. Slow pull back.',
    anim: casa({ people: [tomas({ face: 'happy', look: 'cam', mateEmpty: true, mateNoBomb: true })],
      fx: [{ kind: 'flood', u0: 0, u1: 0.01, hold: 1, h: 0.45, w: 7, d: 6, x: 0, z: -0.4 }, { kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 3, fall: 120 }, { kind: 'burst', u0: 0, u1: 1, at: 'vos.mate', n: 30, speed: 0.5, secs: 1.6, colors: RAINBOW, dir: [0, 1.2, 0] }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN BOMBILLA', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'CON ARCOÍRIS', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -4, r: 3.2, h: 0.4, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 4.2, h: 0.9, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:ding_2', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Cebar con las Cataratas', thumb: { lines: ['CEBAR CON LAS', 'CATARATAS'] },
  caption: '¿Sabías que para cebar mate lo recomendable es un termo de un litro y no las Cataratas del Iguazú? 🧉🌈\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: mate is served from a one-litre termo, not from the Iguazú Falls; real numbers (80 m drop, 1.5 million litres per second = 1.5 million termos per second) and the result: no yerba, no bombilla, and a rainbow inside the mate.',
    timeline: ['One sunny morning in the kitchen, one continuous moment.'],
    links: ['1 normal action -> 2 the falls pour down next to the kitchen and into the mate', '2 -> 3 their height', '3 -> 4 their flow', '4 -> 5 the flow in termos', '5 -> 6 the full force hits the gourd: consequences in three steps', '6 -> 7 result and call to action'],
    objects: ['termo: left hand all along', 'mate: right hand; full -> yerba blown out (6a) -> bombilla gone (6b) -> empty with a rainbow (6c, 7)', 'falls: from 2 until 6b, then stop; flood stays to the end'],
    facts: ['The Iguazú Falls are in Misiones, on the Argentina / Brazil border.', 'The Garganta del Diablo drops about 80 m.', 'Average flow about 1,500 m³/s = 1,500,000 litres per second.', 'A termo holds about 1 litre, so 1.5 million termos per second.', 'The spray of the falls is famous for its rainbows.'],
    places: { casita: 'the dollhouse kitchen on a lawn; the falls drop out of the sky beside and into it' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
