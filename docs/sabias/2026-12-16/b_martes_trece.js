// Generator for docs/sabias/2026-12-16/2026-12-16_martes_trece.json — "¿Sabías que…?" type "si", over-specific conditions with ticks:
// "¿Sabías que si un martes trece, a las trece y trece, en Bariloche, se te da vuelta el mate, tenés siete años de mate lavado?"
// Every condition gets its tick (MARTES 13 ✔, 13:13 ✔, BARILOCHE ✔, MATE DADO VUELTA ✔), then a counter runs 2026 -> 2033 and every mate is lavado:
// new yerba, water at 75 degrees, nothing helps. Martes trece is the classic day of bad luck in Argentina; 2026 + 7 = 2033.
// Run: node docs/sabias/2026-12-16/b_martes_trece.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-16', ID = DAY + '_martes_trece';
const LOOK = { skin: '#efc9a4', hair: '#6b4a2e', hairStyle: 'ponytail', shirt: '#c43a4a', pants: '#3b4a6b', scarf: '#f2ece0' };
const SEAT = { x: 0, z: -0.75 };
const caro = (k0 = {}, extra = []) => ({ id: 'caro', look: { ...LOOK, size: 'woman' }, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
// wall signs on the back wall of the kitchen: a calendar page and a red digital clock; a town sign on the lawn
const CAL = (text = 'MARTES|13') => ({ id: 'cal', kind: 'sign', keys: [{ u: 0, px: -1.2, py: 1.65, pz: -2.25, text, w: 0.7, wall: true, bg: '#ffffff', fg: '#c42020' }] });
const CLOCK = (text = '13:13') => ({ id: 'reloj', kind: 'sign', keys: [{ u: 0, px: 1.2, py: 1.75, pz: -2.25, text, w: 0.8, wall: true, bg: '#151515', fg: '#ff3a2a' }] });
const TOWN = { id: 'pueblo', kind: 'sign', keys: [{ u: 0, px: 2.9, py: 0, pz: 0.6, text: 'BARILOCHE|RÍO NEGRO', w: 1.3 }] };
const PROPS = [CAL(), CLOCK(), TOWN];
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: PROPS, fx: [], sounds: [], ...o });
const camWide = (r = 4.8) => [{ u: 0, a: 6, r, h: 2.6, ax: 0, ay: 0.8, az: -0.9, shot: 'wide' }, { u: 1, r: r - 0.6, h: 2.3, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si un martes trece,', 'tense',
  { f: 1, direction: 'Wide dollhouse kitchen: Caro (brown ponytail, red sweater, white scarf) sits behind the table with termo and gourd, happy. On the back wall a calendar page says MARTES 13 in red. Camera pushes in on the calendar. Label MARTES 13 ✔.',
    anim: casa({ people: [caro()], labels: [{ u0: 0.4, text: 'MARTES 13 ✔', xy: [520, 560], big: true }],
      cam3: [{ u: 0, a: 6, r: 4.8, h: 2.4, ax: 0, ay: 0.9, az: -1.0, shot: 'wide' }, { u: 0.3, r: 4.8 }, { u: 0.6, a: -10, r: 2.6, h: 0.6, ax: -1.2, ay: 1.5, az: -2.2, dur: 0.3 }],
      sounds: [{ u: 0.3, type: 'lib:suspense_1', gain: 0.6 }, { u: 0.4, type: 'lib:correct_1', gain: 0.6 }] }) });
say('a las trece y trece,', 'tense',
  { f: 1, direction: 'Whip to the red digital clock on the wall: 13:12 flips to 13:13. Label 13:13 ✔ joins the tick list.',
    anim: casa({ props: [CAL(), { id: 'reloj', kind: 'sign', keys: [{ u: 0, px: 1.2, py: 1.75, pz: -2.25, text: '13:12', w: 0.8, wall: true, bg: '#151515', fg: '#ff3a2a' }, { u: 0.35, text: '13:13' }] }, TOWN],
      people: [caro({ look: 'center' })],
      labels: [{ u0: 0, text: 'MARTES 13 ✔', xy: [520, 560] }, { u0: 0.4, text: '13:13 ✔', xy: [520, 660], big: true }],
      cam3: [{ u: 0, a: 10, r: 2.6, h: 0.5, ax: 1.2, ay: 1.6, az: -2.2 }, { u: 1, r: 2.2, dur: 1 }],
      sounds: [{ u: 0.35, type: 'tick' }, { u: 0.4, type: 'lib:correct_1', gain: 0.6 }] }) });
say('en Bariloche,', 'tense',
  { f: 0.9, direction: 'Outside on the lawn next to the kitchen: a wooden town sign BARILOCHE · RÍO NEGRO, Caro visible behind it at her table. Label BARILOCHE ✔.',
    anim: casa({ people: [caro({ look: 'center' })],
      labels: [{ u0: 0, text: 'MARTES 13 ✔', xy: [520, 560] }, { u0: 0, text: '13:13 ✔', xy: [520, 660] }, { u0: 0.3, text: 'BARILOCHE ✔', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: 25, r: 5.5, h: 1.2, ax: 1.8, ay: 1.0, az: 0, shot: 'wide' }, { u: 1, r: 4.8, dur: 1 }],
      sounds: [{ u: 0.3, type: 'lib:correct_1', gain: 0.6 }] }) });
say('se te da vuelta el mate,', 'surprised',
  { f: 1.1, direction: 'Insert on the gourd: it slips, tips over and the whole yerba falls out onto the white tablecloth in a green cloud. Caro freezes. Label MATE DADO VUELTA ✔.',
    anim: casa({ people: [caro({ face: 'shock', look: null }, [{ u: 0.3, mateEmpty: true, mateNoBomb: true }])],
      fx: [{ kind: 'burst', u0: 0.25, u1: 1, at: 'caro.mate', n: 60, speed: 0.9, secs: 1.2, colors: ['#6f8f2a', '#8aa83a', '#4f6a1e'], dir: [0, -0.6, 0.6] }],
      labels: [{ u0: 0.4, text: 'MATE DADO VUELTA ✔', at: 'caro.mate', dy: -170, big: true }], shake: [{ u0: 0.25, u1: 0.4, a: 3 }],
      cam3: [{ u: 0, on: 'caro.mate', a: 10, r: 1.9, h: 0.3, ax: 0, ay: 0.15, az: 0, shot: 'insert' }, { u: 0.3, r: 1.9 }, { u: 0.55, r: 1.6, dur: 0.25 }],
      sounds: [{ u: 0.25, type: 'lib:body_thud_1', gain: 0.5 }, { u: 0.3, type: 'rustle' }, { u: 0.4, type: 'lib:correct_1', gain: 0.6 }] }) });
say('tenés siete años de mate lavado?', 'funny',
  { f: 1.2, direction: 'Close on Caro: the four ticks stacked beside her, then a big yellow counter runs from 2026 to 2033 with the label MATE LAVADO HASTA. Her face drops from shock to despair. Undertaker bell.',
    anim: casa({ people: [caro({ face: 'shock', look: 'cam', mateEmpty: true, mateNoBomb: true }, [{ u: 0.5, face: 'sad' }])],
      labels: [{ u0: 0, text: 'MARTES 13 ✔', xy: [520, 460] }, { u0: 0, text: '13:13 ✔', xy: [520, 540] }, { u0: 0, text: 'BARILOCHE ✔', xy: [520, 620] }, { u0: 0, text: 'MATE DADO VUELTA ✔', xy: [520, 700] }],
      counter: { u0: 0.15, u1: 0.8, from: 2026, to: 2033, label: 'MATE LAVADO HASTA', lin: true },
      cam3: [{ u: 0, on: 'caro.head', a: 0, r: 3.0, h: -0.2, ax: 0, ay: -0.35, az: 0, shot: 'medium' }, { u: 1, r: 2.6, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:undertaker_bell_1', gain: 0.7 }, { u: 0.8, type: 'lib:disappointed_1', gain: 0.6 }] }) });
say('Le ponés yerba nueva:', 'neutral',
  { f: 0.9, direction: 'Full shot: Caro tips a fresh yerba pack into the gourd, green flakes fall in, bombilla back in. Label YERBA NUEVA on the pack. Hopeful face.',
    anim: casa({ people: [caro({ face: 'determined', look: null })],
      fx: [{ kind: 'burst', u0: 0.1, u1: 0.7, at: 'caro.mate', n: 25, speed: 0.3, secs: 0.8, colors: ['#6f8f2a', '#8aa83a'], dir: [0, 0.5, 0] }],
      labels: [{ u0: 0.2, text: 'YERBA NUEVA', at: 'caro.mate', dy: -170 }],
      cam3: [{ u: 0, a: 6, r: 3.6, h: 1.6, ax: 0, ay: 0.7, az: -0.75, shot: 'full' }, { u: 1, r: 3.2, dur: 1 }],
      sounds: [{ u: 0.1, type: 'bag' }, { u: 0.2, type: 'lib:pop_1' }] }) });
say('lavado.', 'funny',
  { f: 0.8, direction: 'Close: she sips, and her face turns disgusted, head shaking. Label LAVADO slams in.',
    anim: casa({ people: [caro({ face: 'sip', act: 'drink', look: 'center' }, [{ u: 0.4, act: null, face: 'disgusted', hshake: 1, look: 'cam' }])],
      labels: [{ u0: 0.45, text: 'LAVADO', at: 'caro.head', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'caro.head', a: 0, r: 2.5, h: 0, ax: 0, ay: -0.2, az: 0, shot: 'close' }],
      sounds: [{ u: 0.05, type: 'suck' }, { u: 0.45, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
say('Agua justo a setenta y cinco grados:', 'neutral',
  { f: 0.9, direction: 'Insert: she pours from the termo with surgical care, a gauge on the spout stops exactly at 75 °C. Label 75 °C EXACTOS.',
    anim: casa({ people: [caro({ face: 'determined', look: null, pour: 0.6 })],
      fx: [{ kind: 'stream', u0: 0.1, u1: 1, at: 'caro.spout', to: 'caro.mate', color: '#cfeeff', w: 7 }],
      gauge: { u0: 0.1, to: 75, max: 100, unit: ' °C' }, labels: [{ u0: 0.5, text: '75 °C EXACTOS', at: 'caro.spout', dy: -80 }],
      cam3: [{ u: 0, on: 'caro.mate', a: -12, r: 1.9, h: 0.35, ax: 0, ay: 0.2, az: 0, shot: 'insert' }, { u: 1, r: 1.7, dur: 1 }],
      sounds: [{ u: 0.1, type: 'pour' }, { u: 0.6, type: 'ding' }] }) });
say('lavado.', 'funny',
  { f: 0.9, direction: 'Close-up punchline: she sips, turns red with rage, steam out of her head, then tears. Label LAVADO again, bigger. Push-in.',
    anim: casa({ people: [caro({ face: 'sip', act: 'drink', look: 'center' }, [{ u: 0.3, act: null, face: 'rage', look: 'cam' }, { u: 0.7, face: 'cry' }])],
      labels: [{ u0: 0.35, text: 'LAVADO', at: 'caro.head', dy: -170, big: true }], shake: [{ u0: 0.3, u1: 0.5, a: 3 }],
      cam3: [{ u: 0, on: 'caro.head', a: 0, r: 2.5, h: 0, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 0.3, r: 2.5 }, { u: 0.55, r: 2.0, dur: 0.25 }],
      sounds: [{ u: 0.05, type: 'suck' }, { u: 0.35, type: 'lib:faah_1', gain: 0.8 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Caro slumped at the table crying, yerba spilled on the cloth, calendar MARTES 13 and clock 13:13 on the wall behind her. Label HASTA 2033. Slow pull back.',
    anim: casa({ people: [caro({ face: 'cry', look: 'cam' })],
      labels: [{ u0: 0.1, text: 'HASTA 2033', xy: [520, 600], big: true }],
      cam3: camWide(4.4), sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Martes trece y mate dado vuelta', thumb: { lines: ['MARTES 13', '7 AÑOS DE MATE LAVADO'] },
  caption: '¿Sabías que si un martes 13, a las 13:13, en Bariloche, se te da vuelta el mate, tenés siete años de mate lavado? 🧉📅😭\nSeguime para más datos de mate.', hashtags: ['#mate', '#martes13', '#bariloche', '#humor', '#sabiasque'],
  story: { logline: 'An over-specific bad-luck "did you know": four conditions (Tuesday the 13th, 13:13, Bariloche, the gourd tips over) each get a tick, then seven years of washed-out mate until 2033; new yerba and perfect water do not help.',
    timeline: ['A Tuesday the 13th at 13:13, one continuous moment in the kitchen in Bariloche.'],
    links: ['1 calendar -> 2 clock -> 3 town sign -> 4 the gourd tips over', '4 -> 5 the curse: counter to 2033', '5 -> 6/7 new yerba, still lavado', '7 -> 8/9 perfect water, still lavado', '9 -> 10 call to action'],
    objects: ['termo: left hand throughout', 'mate: right hand; full -> spilled (4) -> refilled (6) -> lavado'],
    facts: ['Martes trece is the traditional unlucky day in Argentina and Spain.', 'Bariloche is a city in Río Negro province.', '2026 + 7 = 2033.'],
    places: { casita: 'the dollhouse kitchen in Bariloche: calendar and red digital clock on the back wall, a town sign on the lawn' } },
  cast: { caro: 'Caro, about 30, brown ponytail, red sweater, white scarf, dark trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
