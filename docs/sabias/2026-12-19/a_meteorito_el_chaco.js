// Generator for docs/sabias/2026-12-19/2026-12-19_meteorito_el_chaco.json — "¿Sabías que…?" type "recomendable":
// "¿Sabías que para clavar la bombilla en la yerba lo recomendable es tu mano, y no el meteorito El Chaco, de Campo del Cielo?"
// Facts kept true: El Chaco is the biggest mass of the Campo del Cielo meteorite field (Chaco province, Argentina); it weighs about 29-37 t
// depending on the measurement (said as "unas treinta toneladas"); the Campo del Cielo meteorites fell about 4,000-4,500 years ago;
// they are iron meteorites (iron and nickel). 30,000 kg = 30,000 packs of 1 kg of yerba.
// Run: node docs/sabias/2026-12-19/a_meteorito_el_chaco.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-19', ID = DAY + '_meteorito_el_chaco';
const LOOK = { size: 'woman', skin: '#f1cfae', hair: '#1f1a16', hairStyle: 'ponytail', shirt: '#46a37a', pants: '#2f3e5c' };
const SEAT = { x: 0, z: -0.75 };
const ROCK = ['#4a3c33', '#6b5444', '#3a302b', '#8a7a6a'], FIRE = ['#ff6a1a', '#ffd24a', '#ff3a00'], YERBA = ['#6f8f2a', '#8aa83a', '#4f6a1e'];
const SIGN = { id: 'cartel', kind: 'sign', keys: [{ u: 0, px: 2.9, py: 0, pz: 0.6, text: 'CAMPO DEL CIELO|CHACO', w: 1.4 }] };
const PACKS = [0, 1, 2, 3, 4, 5].map(i => ({ id: 'p' + i, kind: 'yerba', keys: [{ u: 0, px: -1.6 + (i % 3) * 0.24, py: i < 3 ? 0 : 0.3, pz: 0.5 }] }));
const juli = (k0 = {}, extra = []) => ({ id: 'juli', look: LOOK, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, agentKind: 'meteorito', agent: [{ u: 0, ak: 0 }], seats: [SEAT], props: [SIGN], fx: [], sounds: [], ...o });
const landed = [{ u: 0, ak: 1 }];
const rockIn = (u0, u1, n = 22) => ({ kind: 'debris', u0, u1, at: [0, 2.6, -0.45], n, speed: 1.4, dir: [0, -2, 0], spread: [0.2, 0.3, 0.2], secs: 1.0, colors: ROCK });
const camMate = (a = 10, r = 1.8) => [{ u: 0, on: 'juli.mate', a, r, h: 0.3, ax: 0, ay: 0.18, az: 0, shot: 'insert' }, { u: 1, r: r - 0.3, dur: 1 }];
const camHead = (r = 2.5) => [{ u: 0, on: 'juli.head', a: 0, r, h: 0.05, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 1, r: r - 0.3, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que para clavar la bombilla en la yerba lo recomendable es tu mano,', 'neutral',
  { f: 1, direction: 'Wide dollhouse kitchen in the sun: Juli (dark ponytail, green T-shirt) sits behind the table with a freshly loaded gourd and smiles at the camera. A wooden sign CAMPO DEL CIELO · CHACO stands on the lawn (not yet important). Camera high front, slow push-in.',
    anim: casa({ people: [juli({ mateNoBomb: true })],
      cam3: [{ u: 0, a: 6, r: 4.6, h: 2.5, ax: 0, ay: 0.7, az: -0.7, shot: 'wide' }, { u: 1, r: 4.0, h: 2.2, dur: 1 }],
      sounds: [{ u: 0.1, type: 'birds', gain: 0.5 }, { u: 0.4, type: 'rustle' }] }) },
  { f: 1, direction: 'Insert on the gourd: her left hand comes in, the bombilla appears and she pushes it gently into the green yerba, a little wiggle. Label CON LA MANO ✔ over the gourd.',
    anim: casa({ people: [juli({ mateNoBomb: true, face: 'proud', look: null }, [{ u: 0.15, L: 'juli.mate', dur: 0.2 }, { u: 0.35, mateNoBomb: false, wiggleL: 3 }, { u: 0.8, L: [-45, -235], dur: 0.15 }])],
      fx: [{ kind: 'burst', u0: 0.35, u1: 0.7, at: 'juli.mate', n: 8, speed: 0.2, secs: 0.5, colors: YERBA, dir: [0, 0.5, 0] }],
      labels: [{ u0: 0.45, text: 'CON LA MANO ✔', at: 'juli.mate', dy: -170 }],
      cam3: camMate(10, 1.8), sounds: [{ u: 0.35, type: 'lib:click_1' }, { u: 0.45, type: 'lib:correct_1', gain: 0.6 }] }) });
say('y no el meteorito El Chaco, de Campo del Cielo?', 'surprised',
  { f: 1.1, direction: 'Wide and low in front of the little house, looking up: a huge brown rock with a burning orange tail crosses the sky diagonally and comes down behind the kitchen. Label EL CHACO rides along over the rock. Juli, small at the table, looks up.',
    anim: casa({ people: [juli({ face: 'surprised', look: 'center' })], agent: [{ u: 0, ak: 0.15 }, { u: 1, ak: 0.85, dur: 1 }],
      labels: [{ u0: 0.25, text: 'EL CHACO', at: 'agent.label', big: true }],
      cam3: [{ u: 0, a: 12, r: 20, h: 5, ax: -8, ay: 12, az: -24, shot: 'wide' }, { u: 1, a: 10, r: 15, h: 4, ax: -1, ay: 4, az: -8, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_5' }, { u: 0.25, type: 'lib:pop_2' }, { u: 0.6, type: 'lib:riser_1', gain: 0.6 }] }) },
  { f: 1, direction: 'Insert on the gourd: chunks of dark meteorite rock crash straight down into the mate, sparks and fire splash out, the bombilla is driven deep into the yerba. Label METEORITO slams in. Camera shake. Juli stays happy: she has not understood.',
    anim: casa({ people: [juli({ face: 'happy', look: null }, [{ u: 0.3, R: [45, -255], dur: 0.1 }])], agent: landed,
      fx: [rockIn(0.05, 0.6), { kind: 'sparks', u0: 0.25, u1: 0.7, at: 'juli.mate', n: 30, speed: 1.2, color: '#ffd23a' }, { kind: 'fire', u0: 0.3, u1: 1, at: 'juli.mate', size: 0.12 }],
      labels: [{ u0: 0.3, text: 'METEORITO', at: 'juli.mate', dy: -180, big: true }], shake: [{ u0: 0.25, u1: 0.45, a: 4 }],
      cam3: camMate(-8, 2.0), sounds: [{ u: 0.25, type: 'lib:explosion_2', gain: 0.8 }, { u: 0.3, type: 'lib:vine_boom_1', gain: 0.7 }] }) });
say('Cayó en el Chaco hace unos cuatro mil años,', 'neutral',
  { f: 1.1, direction: 'Wide from the lawn: the sign CAMPO DEL CIELO · CHACO in the foreground, behind the kitchen a big smoking crater. A yellow counter runs to 4.000 with the label AÑOS ATRÁS. Camera slides sideways along the lawn.',
    anim: casa({ people: [juli({ face: 'confused', look: 'cam' })], agent: landed,
      fx: [{ kind: 'smoke', u0: 0, u1: 1, at: [1.5, 0.3, -4], n: 10, size: 1.2 }],
      counter: { u0: 0.15, u1: 0.75, from: 0, to: 4000, label: 'AÑOS ATRÁS' },
      cam3: [{ u: 0, a: 35, r: 9, h: 2.4, ax: 1.4, ay: 1.2, az: -1.5, shot: 'wide' }, { u: 1, a: 25, r: 8.5, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:tik_tik_1' }, { u: 0.75, type: 'lib:ding_2' }] }) });
say('y pesa unas treinta toneladas:', 'tense',
  { f: 1, direction: 'Medium on Juli: the gourd, now full of iron rock, pulls her arm down to the table, she strains with both hands, sweat. A counter runs to 30 with the label TONELADAS EN TU MATE.',
    anim: casa({ people: [juli({ face: 'determined', look: null, R: [45, -255] }, [{ u: 0.2, R: [45, -200], L: 'juli.mate', dur: 0.25, face: 'pain' }])], agent: landed,
      fx: [{ kind: 'sweat', u0: 0.2, u1: 1, at: 'juli.head' }],
      counter: { u0: 0.1, u1: 0.6, from: 0, to: 30, unit: ' t', label: 'TONELADAS EN TU MATE', lin: true },
      cam3: [{ u: 0, on: 'juli.head', a: 6, r: 3.4, h: 0.3, ax: 0, ay: -0.3, az: 0, shot: 'medium' }, { u: 1, r: 3.0, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:body_thud_1', gain: 0.6 }, { u: 0.6, type: 'lib:coin_2' }] }) });
say('lo mismo que treinta mil paquetes de yerba.', 'excited',
  { f: 1, direction: 'Beside the kitchen a stack of yerba packs (white with a red band) on the lawn; a yellow counter races to 30.000 with the label PAQUETES DE 1 KG. Juli stares from the table, starstruck. Camera cranes up.',
    anim: casa({ people: [juli({ face: 'starstruck', look: 'center' })], agent: landed, props: [SIGN, ...PACKS],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 30000, label: 'PAQUETES DE 1 KG' },
      cam3: [{ u: 0, a: -20, r: 4.5, h: 1.6, ax: -1.0, ay: 0.6, az: 0, shot: 'full' }, { u: 1, a: -15, r: 6, h: 3.4, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.7 }, { u: 0.85, type: 'lib:collect_1' }] }) });
say('Lo más probable es que te quedes sin yerba, sin bombilla y sin paredes.', 'funny',
  { f: 0.9, direction: 'Close on Juli: the iron rock in the gourd glows, the yerba bursts out in burnt green and black flakes. Label SIN YERBA. She leans back, shocked.',
    anim: casa({ people: [juli({ face: 'shock', look: 'center' }, [{ u: 0.25, mateEmpty: true }])], agent: landed,
      fx: [{ kind: 'burst', u0: 0.2, u1: 1, at: 'juli.mate', n: 70, speed: 1.5, secs: 1.3, colors: [...YERBA, '#2b2b2b'], dir: [0, 1.4, 0.5] }],
      labels: [{ u0: 0.25, text: 'SIN YERBA', at: 'juli.head', dy: -150 }], shake: [{ u0: 0.2, u1: 0.4, a: 3 }],
      cam3: camHead(2.4), sounds: [{ u: 0.2, type: 'lib:explosion_1', gain: 0.7 }] }) },
  { f: 0.8, direction: 'Insert on the empty gourd: no bombilla left, only a small hole that goes down through the table, a wisp of smoke. Label SIN BOMBILLA.',
    anim: casa({ people: [juli({ face: 'confused', look: null, mateEmpty: true, mateNoBomb: true })], agent: landed,
      fx: [{ kind: 'smoke', u0: 0, u1: 1, at: 'juli.mate', n: 4, size: 0.15 }],
      labels: [{ u0: 0.15, text: 'SIN BOMBILLA', at: 'juli.mate', dy: -160 }],
      cam3: camMate(-10, 1.6), sounds: [{ u: 0.15, type: 'lib:huh_cat_1', gain: 0.6 }] }) },
  { f: 1.1, direction: 'Wide: the shock wave of the crater behind reaches the house, the walls break into blocks that fly away. Juli stays on her chair, dizzy, hair blown back. Label SIN PAREDES.',
    anim: casa({ breakAt: 0.15, people: [juli({ face: 'dizzy', look: null, mateEmpty: true, mateNoBomb: true })], agent: landed,
      fx: [{ kind: 'debris', u0: 0.15, u1: 1, at: [0, 0.2, -2.3], n: 40, speed: 3.5, dir: [0, 1, 2], spread: [4.4, 2.2, 0.3], secs: 2.0 }, { kind: 'puff', u0: 0.15, u1: 0.8, at: [0, 0.6, -2.3], n: 8, size: 0.6, spread: 2 }],
      labels: [{ u0: 0.3, text: 'SIN PAREDES', xy: [520, 760], big: true }], shake: [{ u0: 0.15, u1: 0.4, a: 5 }],
      cam3: [{ u: 0, a: 12, r: 6.5, h: 3.4, ax: 0, ay: 0.6, az: -0.6, shot: 'wide' }, { u: 1, r: 7.5, h: 4, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:lego_breaking_1' }, { u: 0.16, type: 'lib:boom_2', gain: 0.8 }] }) });
say('Eso sí: la bombilla queda bien clavada.', 'funny',
  { f: 1.1, direction: 'Close on Juli in the ruins, dizzy stars over her head; she looks down at her empty gourd, then gives the camera a proud thumbs-up face. Label BOMBILLA: BIEN CLAVADA ✔ pointing down at the hole. Quick push-in.',
    anim: casa({ breakAt: 0, people: [juli({ face: 'dizzy', look: 'juli.mate', mateEmpty: true, mateNoBomb: true }, [{ u: 0.4, face: 'proud', look: 'cam', nod: 1 }])], agent: landed,
      fx: [{ kind: 'stars', u0: 0, u1: 0.5, at: 'juli.head' }],
      labels: [{ u0: 0.35, text: 'BIEN CLAVADA ✔', at: 'juli.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'juli.head', a: 0, r: 3.0, h: 0.1, ax: 0, ay: -0.3, az: 0, shot: 'medium' }, { u: 0.4, r: 2.4, dur: 0.25 }],
      sounds: [{ u: 0.35, type: 'lib:correct_1', gain: 0.7 }, { u: 0.4, type: 'ding' }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide: Juli sits in the wall-less kitchen with her empty gourd, the smoking crater behind, the sign CAMPO DEL CIELO · CHACO on the lawn. Three labels: SIN YERBA, SIN BOMBILLA, SIN PAREDES. Slow pull back.',
    anim: casa({ breakAt: 0, people: [juli({ face: 'derp', look: 'cam', mateEmpty: true, mateNoBomb: true })], agent: landed,
      fx: [{ kind: 'smoke', u0: 0, u1: 1, at: [1.5, 0.3, -4], n: 8, size: 1.0 }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'juli.head', dy: -220 }, { u0: 0.12, text: 'SIN BOMBILLA', at: 'juli.L', dy: 40 }, { u0: 0.19, text: 'SIN PAREDES', at: 'juli.R', dy: 120 }],
      cam3: [{ u: 0, on: 'juli.head', a: -4, r: 3.4, h: 0.5, ax: 0, ay: -0.2, az: 0, shot: 'full' }, { u: 1, r: 5.5, h: 1.6, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Clavar la bombilla con un meteorito', thumb: { lines: ['CLAVAR LA BOMBILLA', 'CON UN METEORITO'] },
  caption: '¿Sabías que para clavar la bombilla lo recomendable es tu mano y no el meteorito El Chaco, de Campo del Cielo? 🧉☄️\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: you push the bombilla into the yerba by hand, not with the El Chaco meteorite; true facts (fell about 4,000 years ago, about 30 tonnes = 30,000 packs of yerba) and the result: no yerba, no bombilla, no walls; but the bombilla is well planted.',
    timeline: ['One sunny morning in the dollhouse kitchen, one continuous moment.'],
    links: ['1 bombilla pushed by hand -> 2 the meteorite falls into the gourd', '2 -> 3 where and when it fell (crater, counter)', '3 -> 4 its weight in her gourd', '4 -> 5 the weight in yerba packs', '5 -> 6 three losses', '6 -> 7 punchline: the bombilla is well planted', '7 -> 8 call to action'],
    objects: ['mate: right hand all the time; bombilla put in (1b) -> rock crashes in (2b) -> yerba blown out (6a) -> bombilla gone down a hole (6b)', 'meteorite: falls in 2a, crater behind the house from 2b to the end', 'walls: break in 6c, gone in 7 and 8', 'sign CAMPO DEL CIELO · CHACO on the lawn all the time'],
    facts: ['El Chaco is the largest mass of the Campo del Cielo meteorite field in Chaco, Argentina.', 'It weighs about 29-37 tonnes depending on the measurement ("unas treinta toneladas").', 'The Campo del Cielo meteorites fell about 4,000-4,500 years ago.', '30,000 kg = 30,000 packs of 1 kg of yerba.'],
    places: { casita: 'the dollhouse kitchen on a lawn; the meteorite crater lands right behind it; a wooden sign CAMPO DEL CIELO · CHACO on the lawn to the right' } },
  cast: { juli: 'Juli, about 25, dark ponytail, green T-shirt, dark blue jeans' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
