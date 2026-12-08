// Generator for docs/sabias/2026-12-08/2026-12-08_tornado_moore.json — "¿Sabías que…?" type "recomendable":
// to suck the bombilla use your mouth, not the Moore (Oklahoma) tornado of 2013. The funnel crosses the lawn and sucks the mate through the bombilla.
// Facts (rounded, NOAA / NWS Norman): the Moore tornado of 20 May 2013 was rated EF5 (winds over 300 km/h; EF5 = over 322 km/h);
// its path was up to about 2 km wide (1.3 miles); a bombilla tube is about half a centimetre across.
// Run: node docs/sabias/2026-12-08/a_tornado_moore.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-08', SLUG = 'tornado_moore', ID = `${DAY}_${SLUG}`;
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 };
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = (ak, o) => ({ world: 'casita', light: 'sun', noTruck: true, agentKind: 'tornado', agent: Array.isArray(ak) ? ak : [{ u: 0, ak }], seats: [SEAT], props: [], fx: [], sounds: [], ...o });
// the yerba spiralling out of the gourd towards the funnel (back left)
const suck = (u0, u1, n = 60) => ({ kind: 'burst', u0, u1, at: 'vos.mate', n, speed: 1.4, secs: 1.4, colors: ['#6fae3a', '#4f8a2a', '#9cc95a'], dir: [-0.8, 1.4, -0.8] });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way: your mouth
say('¿Sabías que para chupar la bombilla lo recomendable es tu boca', 'neutral',
  { f: 1, direction: 'Wide dollhouse kitchen in the sun, open to the lawn. Tomás (short dark hair, light blue shirt) sits at the round table facing us, green termo in his left hand, gourd in his right, and takes a calm sip from the bombilla. Label BOCA ✔ next to his face. Far back on the left, a grey sky (not yet noticed). Camera high front, slow push-in.',
    anim: casa(0, { people: [tomas({ act: 'drink', face: 'sip' }, [{ u: 0.7, act: null, face: 'happy' }])],
      labels: [{ u0: 0.35, text: 'BOCA ✔', at: 'vos.head', dy: -170 }],
      cam3: [{ u: 0, a: 8, r: 4.8, h: 2.6, ax: 0, ay: 0.8, az: -0.6, shot: 'wide' }, { u: 1, r: 4.1, h: 2.3, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.35, type: 'lib:correct_1', gain: 0.6 }] }) },
  { f: 0.8, direction: 'Insert on the gourd: the green yerba, the silver bombilla, a little steam; a gentle sip makes a small slurp. Label SORBO SUAVE on the gourd.',
    anim: casa(0, { people: [tomas({ act: 'drink', face: 'sip' })],
      labels: [{ u0: 0.25, text: 'SORBO SUAVE', at: 'vos.mate', dy: -160 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 1.6, h: 0.3, ax: 0, ay: 0.15, az: 0, shot: 'insert' }, { u: 1, r: 1.4, dur: 1 }],
      sounds: [{ u: 0.2, type: 'suck' }] }) });
// 2 — the absurd alternative, very specific
say('y no el tornado de Moore, Oklahoma, de dos mil trece?', 'surprised',
  { f: 1.1, direction: 'Wide from the front, low: behind the tiny house a huge grey funnel spins across the lawn from the back left, bricks and boards orbit it. Label TORNADO · MOORE, OKLAHOMA over the funnel, then 2013. Tomás turns his head to it. Camera cranes up to show the whole funnel.',
    anim: casa([{ u: 0, ak: 0.1 }, { u: 1, ak: 0.45, dur: 1 }], { people: [tomas({ face: 'surprised', look: 'center' })],
      labels: [{ u0: 0.25, text: 'TORNADO · MOORE, OKLAHOMA', at: 'agent.label', dy: -40, big: true }, { u0: 0.6, text: '20 DE MAYO DE 2013', at: 'agent.label', dy: 40 }],
      cam3: [{ u: 0, a: 18, r: 16, h: 3, ax: -3, ay: 4, az: -5, shot: 'wide' }, { u: 1, a: 14, r: 19, h: 6, ay: 6, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_2' }, { u: 0.25, type: 'lib:pop_2' }, { u: 0.6, type: 'lib:pop_1' }] }) },
  { f: 0.9, direction: 'Medium on Tomás: he happily holds the gourd up towards the funnel like an offering, the bombilla pointing at it; behind him the tornado comes closer. Label CHUPÁ VOS. He smiles, he has not understood.',
    anim: casa([{ u: 0, ak: 0.45 }, { u: 1, ak: 0.6, dur: 1 }], { people: [tomas({ pose: 'give', hold: 'mate', face: 'happy', look: 'cam' })],
      labels: [{ u0: 0.35, text: 'CHUPÁ VOS', at: 'vos.mate', dy: -170 }],
      cam3: [{ u: 0, a: 14, r: 3.2, h: 0.8, ax: -0.4, ay: 1.0, az: -0.8, shot: 'medium' }, { u: 1, r: 2.9, dur: 1 }],
      sounds: [{ u: 0.35, type: 'lib:pop_1' }, { u: 0.6, type: 'lib:huh_cat_1', gain: 0.5 }] }) });
// 3 — real number: the wind
say('Fue un EF cinco, con vientos de más de trescientos kilómetros por hora,', 'tense',
  { f: 1.1, direction: 'Close on the spinning funnel over the lawn: a dial gauge pops up and its needle sweeps past 300 KM/H into the red. Label EF5, the top of the scale. Small camera shake.',
    anim: casa([{ u: 0, ak: 0.6 }, { u: 1, ak: 0.68, dur: 1 }], { people: [tomas({ face: 'worried', look: 'center' })],
      gauge: { u0: 0.1, to: 320, max: 350, unit: ' km/h' }, labels: [{ u0: 0.25, text: 'EF5 · ESCALA MÁXIMA', at: 'agent.label', dy: 20, big: true }], shake: [{ u0: 0.2, u1: 1, a: 2 }],
      cam3: [{ u: 0, on: 'agent', a: 15, r: 16, h: -2, ax: 0, ay: 0, az: 0, shot: 'full' }, { u: 1, r: 14, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:charge_1', gain: 0.6 }, { u: 0.6, type: 'lib:tik_tik_1' }] }) });
// 4 — real number: the size compared with the bombilla
say('y casi dos kilómetros de ancho, para una bombilla de medio centímetro.', 'excited',
  { f: 0.9, direction: 'Wide: the funnel fills half the sky behind the house, label 2 KM DE ANCHO across it. Tomás looks tiny under it.',
    anim: casa([{ u: 0, ak: 0.68 }, { u: 1, ak: 0.75, dur: 1 }], { people: [tomas({ face: 'shock', look: 'center' })],
      labels: [{ u0: 0.2, text: '2 KM DE ANCHO', at: 'agent', dy: 0, big: true }],
      cam3: [{ u: 0, a: 20, r: 15, h: 2, ax: -2, ay: 5, az: -3, shot: 'wide' }, { u: 1, r: 16.5, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:vine_boom_1', gain: 0.8 }] }) },
  { f: 0.8, direction: 'Insert on the tip of the bombilla in the gourd: label 0,5 CM pops on it; a thin thread of wind already starts to pull the first yerba flakes upwards.',
    anim: casa(0.75, { people: [tomas({ face: 'shock', look: null })], fx: [suck(0.4, 1, 14)],
      labels: [{ u0: 0.15, text: '0,5 CM', at: 'vos.mate', dy: -150, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: 8, r: 1.4, h: 0.3, ax: 0, ay: 0.15, az: 0, shot: 'insert' }, { u: 1, r: 1.2, dur: 0.25 }],
      sounds: [{ u: 0.15, type: 'lib:pop_2' }, { u: 0.45, type: 'suck' }] }) });
// 5 — the consequence: three losses
say('Lo más probable es que te quedes sin yerba, sin termo y sin cocina.', 'funny',
  { f: 0.9, direction: 'Close on Tomás: the tornado sucks the mate through the bombilla backwards, the whole yerba spirals up out of the gourd in a green column towards the funnel. His face: shock. Label SIN YERBA.',
    anim: casa(0.8, { people: [tomas({ face: 'shock', look: 'cam' }, [{ u: 0.35, mateEmpty: true }])], fx: [suck(0.1, 1, 90)],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.head', dy: -160 }], shake: [{ u0: 0.1, u1: 0.6, a: 3 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.4, h: 0.1, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 0.3, r: 2.15, dur: 0.25 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5' }, { u: 0.3, type: 'lib:pop_1' }] }) },
  { f: 0.8, direction: 'Medium: the green termo is ripped out of his left hand in a puff and flies away into the funnel; his left hand stays open in the air. Label SIN TERMO.',
    anim: casa(0.85, { people: [tomas({ hold: 'mate', mateEmpty: true, face: 'scream', look: 'center' })],
      fx: [{ kind: 'puff', u0: 0.05, u1: 0.5, at: 'vos.L', size: 0.2, n: 5 }, { kind: 'debris', u0: 0.05, u1: 1, at: 'vos.L', n: 6, speed: 4, dir: [-2, 2, -2], spread: [0.2, 0.2, 0.2], secs: 1.2 }],
      labels: [{ u0: 0.25, text: 'SIN TERMO', at: 'vos.head', dy: -160 }],
      cam3: [{ u: 0, a: 6, r: 3.0, h: 0.7, ax: -0.2, ay: 0.9, az: -0.7, shot: 'medium' }],
      sounds: [{ u: 0.05, type: 'lib:boom_2', gain: 0.5 }, { u: 0.2, type: 'lib:whoosh_2' }] }) },
  { f: 1.2, direction: 'Wide: the funnel reaches the house, the walls break into blocks and spin up into the tornado. Tomás stays on his chair with the empty gourd, dizzy. Label SIN COCINA, big.',
    anim: casa([{ u: 0, ak: 0.85 }, { u: 1, ak: 0.95, dur: 1 }], { breakAt: 0.12, people: [tomas({ hold: 'mate', mateEmpty: true, face: 'dizzy', look: null })],
      fx: [{ kind: 'debris', u0: 0.12, u1: 1, at: [-2.3, 0.2, -0.9], n: 40, speed: 4, dir: [-2, 3, -1], spread: [0.3, 2.2, 3.6], secs: 2.2 }, { kind: 'debris', u0: 0.15, u1: 1, at: [0, 0.2, -2.3], n: 30, speed: 3.5, dir: [-1, 3, -2], spread: [4.4, 2.2, 0.3], secs: 2.2 }],
      labels: [{ u0: 0.3, text: 'SIN COCINA', xy: [520, 760], big: true }], shake: [{ u0: 0.12, u1: 0.5, a: 5 }],
      cam3: [{ u: 0, a: 12, r: 8, h: 4, ax: -0.5, ay: 1.2, az: -1, shot: 'wide' }, { u: 1, r: 9, h: 4.6, dur: 1 }],
      sounds: [{ u: 0.12, type: 'lib:lego_breaking_1' }, { u: 0.13, type: 'lib:boom_3', gain: 0.8 }] }) });
// 6 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás sits alone on his chair in the middle of the lawn, no walls, hair messed, holding the empty gourd up to his mouth and sucking the bombilla: nothing comes. Three labels around him: SIN YERBA, SIN TERMO, SIN COCINA. Slow push-in.',
    anim: casa(0, { breakAt: 0, people: [tomas({ hold: 'mate', mateEmpty: true, act: 'drink', face: 'suck', look: 'cam' }, [{ u: 0.55, act: null, face: 'confused' }])],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN TERMO', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'SIN COCINA', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -6, r: 3.4, h: 0.4, ax: 0, ay: -0.25, az: 0, shot: 'medium' }, { u: 1, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.55, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.75, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Chupar la bombilla con un tornado', thumb: { lines: ['UN TORNADO', 'EN LA BOMBILLA'] },
  caption: '¿Sabías que para chupar la bombilla lo recomendable es tu boca y no el tornado de Moore, Oklahoma? 🧉🌪️\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: you suck the bombilla with your mouth, not with the 2013 Moore tornado; real numbers (EF5, over 300 km/h, about 2 km wide vs half a centimetre of bombilla) and the result: the funnel sucks out the yerba, takes the termo and the kitchen.',
    timeline: ['One sunny afternoon in the dollhouse kitchen; the tornado crosses the lawn from the back left (agent ak grows from 0.1 to 0.95) and reaches the house in 5c; in 6 it has gone.'],
    objects: ['termo: Tomás\' left hand until 5b, then gone', 'mate: right hand; full -> yerba sucked out (5a) -> empty', 'walls: break in 5c, gone in 6'],
    facts: ['The Moore, Oklahoma tornado of 20 May 2013 was rated EF5 (NWS); EF5 means winds over 322 km/h.', 'Its damage path was up to about 1.3 miles (2 km) wide.', 'A bombilla tube is about half a centimetre across.'],
    places: { casita: 'the dollhouse kitchen on a lawn; the tornado comes across the lawn from the back left' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
