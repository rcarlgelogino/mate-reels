// Generator for docs/sabias/2026-12-21/2026-12-21_solsticio_ushuaia.json — "¿Sabías que…?" type "si", over-specific conditions with ticks,
// written for today, the summer solstice: "¿Sabías que si hoy, veintiuno de diciembre, el día más largo del año, estás en Ushuaia y cebás mate
// desde que sale el sol hasta que se pone, no dormís hasta Año Nuevo?" Each condition gets its tick; 17 hours of sun = about 340 mates;
// a calendar flips day after day with Nacho wide awake, and at midnight on New Year's Eve, under the fireworks, he finally falls asleep.
// Facts kept true: 21 December is the southern summer solstice, the longest day of the year in Argentina; in Ushuaia the sun rises about 04:50
// and sets about 22:10 that day (about 17 hours of daylight); yerba mate contains caffeine. One mate every 3 minutes: 17 h × 20 = 340.
// Run: node docs/sabias/2026-12-21/b_solsticio_ushuaia.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-21', ID = DAY + '_solsticio_ushuaia';
const SEAT = { x: 0, z: -0.95 }, TOP = 0.465;
const LOOK = { skin: '#f6d7bb', hair: '#5a3a22', hairStyle: 'curly', hat: 'boina', hatColor: '#2b3a67', scarf: '#d43a3a', shirt: '#3f8f5a', pants: '#2b2f3a' };
const nacho = (k0 = {}, extra = []) => ({ id: 'nacho', look: LOOK, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
// standing signs at the back of the patio: a calendar page, a red digital clock and the town sign
const CAL = (text = '21|DIC', more = []) => ({ id: 'cal', kind: 'sign', keys: [{ u: 0, px: 0.2, py: 0, pz: -2.9, text, w: 0.9, bg: '#ffffff', fg: '#c42020' }, ...more] });
const CLOCK = (text = '04:50', more = []) => ({ id: 'reloj', kind: 'sign', keys: [{ u: 0, px: -1.7, py: 0, pz: -2.6, text, w: 1.3, bg: '#151515', fg: '#ff3a2a' }, ...more] });
const TOWN = { id: 'pueblo', kind: 'sign', keys: [{ u: 0, px: 2.1, py: 0, pz: -2.6, text: 'USHUAIA|TIERRA DEL FUEGO', w: 1.4 }] };
// the empty gourds of the day, in rows on the bricks left and right of the table (they appear one by one)
const EMPTIES = (u0, u1, n = 40) => [...Array(n)].map((_, i) => { const side = i % 2 ? 1 : -1, col = Math.floor(i / 2) % 4, row = Math.floor(i / 8);
  const ua = +(u0 + (u1 - u0) * i / n).toFixed(3); return { id: 'm' + i, kind: 'mate', keys: [{ u: 0, px: +(side * (0.9 + col * 0.28)).toFixed(2), py: 0, pz: +(-1.9 + row * 0.35).toFixed(2), s3: 1.3, empty: true, nobomb: true, hide: ua > 0 }, ...(ua > 0 ? [{ u: ua, hide: false }] : [])] }; });
const patio = o => ({ world: 'patio', light: 'sun', seats: [SEAT], props: [CAL(), CLOCK(), TOWN], fx: [], sounds: [], ...o });
const camWide = (r = 5.2) => [{ u: 0, a: 4, r, h: 2.2, ax: 0, ay: 0.8, az: -1.2, shot: 'wide' }, { u: 1, r: r - 0.6, h: 2.0, dur: 1 }];
const camFace = (r = 2.5) => [{ u: 0, on: 'nacho.head', a: 0, r, h: 0.05, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 1, r: r - 0.3, dur: 1 }];
const TICKS = ['21 DE DICIEMBRE ✔', 'USHUAIA ✔', 'SOL A SOL ✔'];
const ticks = (n, u0 = 0) => TICKS.slice(0, n).map((text, i) => ({ u0, text, xy: [520, 560 + i * 100] }));
const fireworks = (u0, u1) => [[-3, 8, -9, ['#ff4a4a', '#ffd23a']], [2.5, 9, -10, ['#4ad0ff', '#ffffff']], [0, 10.5, -12, ['#ff7ad9', '#ffd23a']], [-1.5, 7.5, -8, ['#7aff6a', '#ffffff']]]
  .flatMap(([x, y, z, colors], i) => { const a = +(u0 + (u1 - u0) * i / 4).toFixed(3);
    return [{ kind: 'burst', u0: a, u1: Math.min(1, a + 0.45), at: [x, y, z], n: 60, speed: 2.4, secs: 1.2, colors, dir: [0, 0.2, 0] }, { kind: 'sparks', u0: a, u1: Math.min(1, a + 0.4), at: [x, y, z], n: 40, speed: 2, color: colors[1] }]; });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — condition one: today, the longest day
say('¿Sabías que si hoy, veintiuno de diciembre, el día más largo del año,', 'tense',
  { f: 1.1, direction: 'Wide family patio in the first light of dawn: Nacho (curly hair, navy boina, red scarf, green sweater) sits at the round table with termo and gourd, wide awake and happy. Behind him a big calendar page on a post says 21 DIC. Camera pushes in on the calendar. Label 21 DE DICIEMBRE ✔.',
    anim: patio({ light: 'early', people: [nacho()], labels: [{ u0: 0.4, text: '21 DE DICIEMBRE ✔', xy: [520, 560], big: true }],
      cam3: [{ u: 0, a: 4, r: 5.4, h: 2.2, ax: 0, ay: 0.8, az: -1.4, shot: 'wide' }, { u: 0.3, r: 5.4 }, { u: 0.6, a: 0, r: 2.8, h: 0.4, ax: 0.2, ay: 1.4, az: -2.9, dur: 0.3 }],
      sounds: [{ u: 0.05, type: 'birds' }, { u: 0.4, type: 'lib:correct_1', gain: 0.6 }] }) },
  { f: 0.8, direction: 'Close on Nacho: he points proudly up at the sky. Label DÍA MÁS LARGO DEL AÑO under the tick.',
    anim: patio({ light: 'early', people: [nacho({ pose: 'point', hold: 'mate', face: 'proud', talk: true })],
      labels: [...ticks(1), { u0: 0.15, text: 'DÍA MÁS LARGO DEL AÑO', at: 'nacho.head', dy: -200 }],
      cam3: camFace(2.7), sounds: [{ u: 0.15, type: 'lib:pop_1' }] }) });
// 2 — condition two: Ushuaia
say('estás en Ushuaia,', 'tense',
  { f: 1, direction: 'Over to the right of the patio: a wooden town sign USHUAIA · TIERRA DEL FUEGO, Nacho at his table behind it. Label USHUAIA ✔ joins the list.',
    anim: patio({ light: 'early', people: [nacho({ look: 'center' })], labels: [...ticks(1), { u0: 0.3, text: 'USHUAIA ✔', xy: [520, 660], big: true }],
      cam3: [{ u: 0, a: 22, r: 4.4, h: 0.9, ax: 1.6, ay: 1.2, az: -2.0, shot: 'full' }, { u: 1, r: 3.9, dur: 1 }],
      sounds: [{ u: 0.3, type: 'lib:correct_1', gain: 0.6 }] }) });
// 3 — condition three: from sunrise to sunset
say('y cebás mate desde que sale el sol hasta que se pone,', 'tense',
  { f: 1, direction: 'Medium on Nacho at dawn: he pours from the termo into the gourd; on the red digital clock behind him: 04:50. Label SALE EL SOL · 04:50.',
    anim: patio({ light: 'early', people: [nacho({}, [{ u: 0.15, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])],
      fx: [{ kind: 'stream', u0: 0.2, u1: 0.85, at: 'nacho.spout', to: 'nacho.mate', color: '#cfeeff', w: 7 }],
      labels: [...ticks(2), { u0: 0.3, text: 'SALE EL SOL · 04:50', at: 'reloj.top', dy: -60 }],
      cam3: [{ u: 0, a: -14, r: 3.6, h: 0.9, ax: -0.6, ay: 0.9, az: -1.6, shot: 'medium' }, { u: 1, r: 3.2, dur: 1 }],
      sounds: [{ u: 0.2, type: 'pour' }, { u: 0.3, type: 'tick' }] }) },
  { f: 1, direction: 'Same set-up at sunset, warm orange light: Nacho still pours, same smile; the clock flips to 22:10. Label SE PONE · 22:10, then tick SOL A SOL ✔.',
    anim: patio({ light: 'dusk', props: [CAL(), CLOCK('22:09', [{ u: 0.3, text: '22:10' }]), TOWN], people: [nacho({}, [{ u: 0.1, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])],
      fx: [{ kind: 'stream', u0: 0.15, u1: 0.85, at: 'nacho.spout', to: 'nacho.mate', color: '#cfeeff', w: 7 }],
      labels: [...ticks(2), { u0: 0.3, text: 'SE PONE · 22:10', at: 'reloj.top', dy: -60 }, { u0: 0.6, text: 'SOL A SOL ✔', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: -14, r: 3.6, h: 0.9, ax: -0.6, ay: 0.9, az: -1.6, shot: 'medium' }, { u: 1, r: 3.2, dur: 1 }],
      sounds: [{ u: 0.3, type: 'tick' }, { u: 0.6, type: 'lib:correct_1', gain: 0.6 }] }) });
// 4 — the numbers: 17 hours, 340 mates
say('son diecisiete horas de sol: unos trescientos cuarenta mates.', 'excited',
  { f: 1.4, direction: 'Wide and high over the patio at sunset: around the table empty gourds pop up row by row on the bricks, while a counter runs 0 → 340 with the label MATES EN UN DÍA; above it the label 17 HORAS DE SOL. Nacho keeps drinking, faster and faster.',
    anim: patio({ light: 'dusk', props: [CAL(), CLOCK('22:10'), TOWN, ...EMPTIES(0.05, 0.85)], people: [nacho({ act: 'drink', face: 'sip', look: 'center' }, [{ u: 0.3, act: null, face: 'starstruck' }, { u: 0.45, act: 'drink', face: 'sip' }, { u: 0.65, act: null, face: 'starstruck' }, { u: 0.8, act: 'drink', face: 'sip' }])],
      labels: [{ u0: 0.05, text: '17 HORAS DE SOL', xy: [520, 520], big: true }],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 340, label: 'MATES EN UN DÍA' },
      cam3: [{ u: 0, a: 4, r: 5.2, h: 3.4, ax: 0, ay: 0.3, az: -1.4, shot: 'wide' }, { u: 1, r: 6, h: 4.2, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:pop_2' }, { u: 0.1, type: 'lib:cash_3', gain: 0.6 }, { u: 0.4, type: 'suck' }, { u: 0.85, type: 'lib:collect_1' }] }) });
// 5 — the consequence: caffeine, no sleep until New Year
say('Con tanta cafeína, no dormís hasta Año Nuevo.', 'surprised',
  { f: 1.2, direction: 'Close on Nacho at night-ish dusk light: eyes wide, trembling all over, sparks fizz around his head; behind him the calendar flips 22, 23, 24 … 31 DIC. Counter NOCHES SIN DORMIR 0 → 10.',
    anim: patio({ light: 'dusk', props: [CAL('22|DIC', [{ u: 0.15, text: '23|DIC' }, { u: 0.25, text: '24|DIC' }, { u: 0.35, text: '25|DIC' }, { u: 0.45, text: '26|DIC' }, { u: 0.53, text: '27|DIC' }, { u: 0.61, text: '28|DIC' }, { u: 0.69, text: '29|DIC' }, { u: 0.77, text: '30|DIC' }, { u: 0.85, text: '31|DIC' }]), CLOCK('03:00'), TOWN, ...EMPTIES(0, 0)],
      people: [nacho({ face: 'crazy', look: 'cam', hshake: 1, mateEmpty: true })],
      fx: [{ kind: 'sparks', u0: 0.05, u1: 1, at: 'nacho.head', n: 30, speed: 0.8, color: '#ffd23a' }, { kind: 'sweat', u0: 0.2, u1: 1, at: 'nacho.head' }],
      counter: { u0: 0.1, u1: 0.88, from: 0, to: 10, label: 'NOCHES SIN DORMIR', lin: true },
      cam3: [{ u: 0, on: 'nacho.head', a: -8, r: 3.4, h: 0.2, ax: 0, ay: -0.1, az: 0, shot: 'medium' }, { u: 1, r: 3.0, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:glitch_1', gain: 0.5 }, { u: 0.15, type: 'tick' }, { u: 0.35, type: 'tick' }, { u: 0.53, type: 'tick' }, { u: 0.69, type: 'tick' }, { u: 0.85, type: 'tick' }, { u: 0.88, type: 'lib:coin_2' }] }) });
// 6 — the twist: at midnight he falls asleep
say('Y a las doce, justo cuando todos brindan, te quedás dormido.', 'funny',
  { f: 1.1, direction: 'Low from the patio up into the sky: the clock sign flips 23:59 to 00:00 and fireworks burst over the patio in red, blue, pink and green. Label ¡FELIZ AÑO NUEVO!',
    anim: patio({ light: 'dusk', props: [CAL('31|DIC'), CLOCK('23:59', [{ u: 0.3, text: '00:00' }]), TOWN, ...EMPTIES(0, 0)], people: [nacho({ face: 'crazy', look: 'center', mateEmpty: true })],
      fx: fireworks(0.32, 0.9), labels: [{ u0: 0.35, text: '¡FELIZ AÑO NUEVO!', xy: [520, 620], big: true }],
      cam3: [{ u: 0, a: 6, r: 6, h: 0.3, ax: -0.6, ay: 2.0, az: -2.4, shot: 'low' }, { u: 0.3, r: 6 }, { u: 1, ay: 5.5, h: 0.6, dur: 0.6 }],
      sounds: [{ u: 0.3, type: 'tick' }, { u: 0.32, type: 'lib:boom_3', gain: 0.6 }, { u: 0.35, type: 'lib:party_horn_1', gain: 0.7 }, { u: 0.55, type: 'lib:boom_2', gain: 0.5 }, { u: 0.75, type: 'lib:boom_3', gain: 0.5 }] }) },
  { f: 1.2, direction: 'Close on Nacho under the fireworks: his trembling stops, his eyes close, zzz, his head drops and he slumps forward asleep with the empty gourd in his hand. Label ZZZ… pops in.',
    anim: patio({ light: 'dusk', props: [CAL('31|DIC'), CLOCK('00:00'), TOWN, ...EMPTIES(0, 0)], people: [nacho({ face: 'crazy', look: 'cam', hshake: 1, mateEmpty: true }, [{ u: 0.3, hshake: 0, face: 'sleepy', look: null, dur: 0.1 }, { u: 0.5, bow: 0.5, dur: 0.25 }])],
      fx: fireworks(0, 0.8), labels: [{ u0: 0.45, text: 'ZZZ…', at: 'nacho.head', dy: -190, big: true }],
      cam3: camFace(2.6), sounds: [{ u: 0.1, type: 'lib:boom_2', gain: 0.4 }, { u: 0.3, type: 'lib:slow_motion_1', gain: 0.6 }, { u: 0.55, type: 'lib:bruh_1', gain: 0.6 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Nacho asleep at the table among the 340 empty gourds, fireworks still bursting over Ushuaia. The tick list beside him: 21 DE DICIEMBRE ✔, USHUAIA ✔, SOL A SOL ✔, AÑO NUEVO ✖. Slow pull back.',
    anim: patio({ light: 'dusk', props: [CAL('1|ENE'), CLOCK('00:01'), TOWN, ...EMPTIES(0, 0)], people: [nacho({ face: 'sleepy', look: null, bow: 0.5, mateEmpty: true })],
      fx: fireworks(0, 0.85), labels: [...ticks(3, 0.05), { u0: 0.2, text: 'AÑO NUEVO ✖', xy: [520, 860], big: true }],
      cam3: [{ u: 0, a: 4, r: 4.4, h: 1.8, ax: 0, ay: 0.7, az: -1.2, shot: 'wide' }, { u: 1, r: 5.4, h: 2.4, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.2, type: 'buzz' }, { u: 0.5, type: 'lib:boom_3', gain: 0.4 }] }) });

const j = { id: ID, title: 'Mate en el día más largo', thumb: { lines: ['USHUAIA + 21/12', '340 MATES'] },
  caption: '¿Sabías que si hoy, 21 de diciembre, el día más largo del año, estás en Ushuaia y cebás mate de sol a sol, no dormís hasta Año Nuevo? 🧉☀️🎆\nSeguime para más datos de mate.', hashtags: ['#mate', '#ushuaia', '#solsticio', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'An over-specific "did you know" for the summer solstice: today, in Ushuaia, mate from sunrise (04:50) to sunset (22:10) = 17 hours, about 340 mates; with all that caffeine Nacho stays awake for ten nights and falls asleep exactly at midnight on New Year\'s Eve, under the fireworks.',
    timeline: ['21 December, dawn (1-3a) to sunset (3b-4); then the nights of 22-31 December go by on the calendar (5); midnight of 31 December into 1 January (6-7).'],
    links: ['1 date -> 2 place -> 3 sunrise to sunset', '3 -> 4 17 hours = 340 mates', '4 -> 5 caffeine: no sleep, the calendar runs to 31 DIC', '5 -> 6 at 00:00, fireworks, he falls asleep', '6 -> 7 result and call to action'],
    objects: ['termo: Nacho\'s left hand throughout', 'gourd: right hand; full 1-4, empty from 5', 'empty gourds: appear on the bricks in 4 and stay', 'calendar sign: 21 DIC -> 22…31 DIC (5) -> 1 ENE (7)', 'clock sign: 04:50 -> 22:10 -> 03:00 -> 23:59/00:00 -> 00:01'],
    facts: ['21 December is the southern summer solstice, the longest day of the year in Argentina.', 'In Ushuaia on that day the sun rises about 04:50 and sets about 22:10: about 17 hours of daylight.', 'Yerba mate contains caffeine.', 'One mate every 3 minutes for 17 hours: 17 × 20 = 340.', 'From 21 December to New Year\'s Eve are ten nights.'],
    places: { patio: 'a family patio in Ushuaia: round table, bricks; at the back a calendar sign, a red digital clock sign and the town sign USHUAIA · TIERRA DEL FUEGO' } },
  cast: { nacho: 'Nacho, about 25, curly brown hair, navy boina, red scarf, green sweater, dark trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
