// Generator for docs/sabias/2026-12-11/2026-12-11_colmena_entre_rios.json — "¿Sabías que…?" type "recomendable":
// to sweeten the mate, one teaspoon of honey, not a whole beehive from Entre Ríos with its bees; the termo pours honey and bees,
// real numbers (50,000 bees, 1/12 teaspoon per bee in a lifetime, so 12 bee lives per teaspoon), result: no yerba, no bombilla, tongue like a chorizo.
// Facts kept true: a strong hive holds about 50,000 bees in summer; a worker bee makes about 1/12 of a teaspoon of honey in its whole life
// (US National Honey Board); Entre Ríos is one of the main honey provinces of Argentina, one of the world's largest honey exporters.
// Run: node docs/sabias/2026-12-11/a_colmena_entre_rios.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-11', ID = DAY + '_colmena_entre_rios';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 };
const HONEY = '#f0a41e', BEES = ['#ffc61a', '#1c1c1c', '#ffd84a', '#1c1c1c'];
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const honey = (u0, u1, w = 10) => ({ kind: 'stream', u0, u1, at: 'vos.spout', to: 'vos.mate', color: HONEY, glow: '#ffb02a', w });
const bees = (u0, u1, at = 'vos.mate', n = 24, dir = [0, 1, 0.4], speed = 0.8) => ({ kind: 'burst', u0, u1, at, n, speed, secs: 1.4, colors: BEES, dir });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way
say('¿Sabías que para endulzar el mate lo recomendable es una cucharadita de miel,', 'neutral',
  { f: 1, direction: 'Wide dollhouse kitchen in the morning sun: Tomás (short dark hair, light blue shirt) sits at the table, green termo in the left hand, gourd in the right. A thin golden thread of honey drips into the gourd. Label 1 CUCHARADITA DE MIEL pops in over the gourd. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({}, [{ u: 0.2, pour: 0.5, dur: 0.12 }, { u: 0.8, pour: 0, dur: 0.1 }])], fx: [honey(0.25, 0.8, 4)],
      labels: [{ u0: 0.35, text: '1 CUCHARADITA DE MIEL', at: 'vos.mate', dy: -150 }],
      cam3: [{ u: 0, a: 6, r: 4.8, h: 2.6, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 0.5, a: 6, r: 4.8, h: 2.6 }, { u: 1, r: 4.0, h: 2.2, dur: 0.5 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.35, type: 'lib:pop_1' }] }) });
// 2 — the absurd, very specific alternative
say('y no una colmena entera de Entre Ríos, con abejas y todo?', 'surprised',
  { f: 0.9, direction: 'Insert on the termo: the label COLMENA · ENTRE RÍOS slams onto it, and now a thick golden river of honey glugs out of the spout into the gourd. Tomás looks down, surprised.',
    anim: casa({ people: [tomas({ pour: 0.6, face: 'surprised', look: 'center' })], fx: [honey(0, 1, 12)],
      labels: [{ u0: 0.15, text: 'COLMENA · ENTRE RÍOS', at: 'vos.spout', dy: -80, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', shot: 'insert', a: 10, r: 1.8, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:vine_boom_1', gain: 0.7 }, { u: 0.4, type: 'pour' }] }) },
  { f: 0.9, direction: 'Same insert, wider: with the honey, a cloud of yellow-and-black bees tumbles out of the termo and swarms around the gourd. Buzzing. Tomás\' eyes go wide.',
    anim: casa({ people: [tomas({ pour: 0.6, face: 'shock', look: 'center' })], fx: [honey(0, 1, 12), bees(0.1, 1, 'vos.spout', 30, [0, 0.6, 0.6])],
      cam3: [{ u: 0, on: 'vos.head', shot: 'medium', a: 6, r: 3.0, h: 0, ax: 0, ay: -0.35, az: 0 }, { u: 1, r: 2.7, dur: 1 }],
      sounds: [{ u: 0.1, type: 'buzz' }, { u: 0.5, type: 'buzz' }, { u: 0.3, type: 'lib:huh_cat_1', gain: 0.5 }] }) });
// 3 — a real number: the bees
say('Una colmena tiene cincuenta mil abejas,', 'neutral',
  { f: 1.1, direction: 'Wide and high: bees keep pouring out of the termo with the honey and fill the whole kitchen in a buzzing cloud. A yellow counter runs 0 → 50.000 with the label ABEJAS. Tomás sits frozen with the termo still pouring.',
    anim: casa({ people: [tomas({ pour: 0.6, face: 'worried', look: 'center' })], fx: [honey(0, 1, 12), bees(0, 0.5, 'vos.spout', 50, [0, 1, 0.8], 1.4), bees(0.45, 1, 'vos.spout', 60, [0.4, 1, 0.6], 1.6)],
      counter: { u0: 0.1, u1: 0.85, from: 0, to: 50000, label: 'ABEJAS' },
      cam3: [{ u: 0, a: 16, r: 6.5, h: 3.4, ax: 0, ay: 0.8, az: -0.6, shot: 'wide' }, { u: 1, a: 12, r: 5.6, h: 3.0, dur: 1 }],
      sounds: [{ u: 0.05, type: 'buzz' }, { u: 0.1, type: 'lib:cash_3', gain: 0.5 }, { u: 0.5, type: 'buzz' }, { u: 0.85, type: 'lib:coin_2' }] }) });
// 4 — a real number: 1/12 teaspoon per bee
say('y cada una, en toda su vida, hace una doceava parte de una cucharadita.', 'neutral',
  { f: 1.1, direction: 'Insert on the gourd: one single drop of honey falls from the termo onto the yerba, tiny. Label 1/12 DE CUCHARADITA, then a second label TODA SU VIDA. Camera close, slight push-in.',
    anim: casa({ people: [tomas({ pour: 0.4, face: 'confused', look: 'center' })], fx: [{ kind: 'drops', u0: 0.1, u1: 1, at: 'vos.spout', n: 2, color: HONEY, size: 0.025, fall: 80 }],
      labels: [{ u0: 0.2, text: '1/12 DE CUCHARADITA', at: 'vos.mate', dy: -170, big: true }, { u0: 0.6, text: 'TODA SU VIDA', at: 'vos.mate', dy: -90 }],
      cam3: [{ u: 0, on: 'vos.mate', shot: 'insert', a: -8, r: 1.5, h: 0.3, ax: 0, ay: 0.15, az: 0 }, { u: 1, r: 1.3, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:pop_2' }, { u: 0.6, type: 'lib:tik_tik_1' }] }) });
// 5 — the gag: twelve lives, three sips
say('Doce abejas trabajan toda la vida para tu mate, y te lo tomás en tres sorbos.', 'funny',
  { f: 1, direction: 'Medium: twelve bees hover in a little line over the gourd; counter shows 12 ABEJAS · TODA LA VIDA. Tomás, happy again, lifts the gourd and drinks.',
    anim: casa({ people: [tomas({ face: 'happy', look: 'cam' }, [{ u: 0.55, act: 'drink', face: 'sip', look: 'center' }])], fx: [bees(0, 1, 'vos.mate', 12, [0, 0.4, 0.3], 0.3)],
      counter: { u0: 0.05, u1: 0.4, from: 0, to: 12, label: 'ABEJAS · TODA LA VIDA', lin: true },
      cam3: [{ u: 0, on: 'vos.head', shot: 'medium', a: 4, r: 3.0, h: 0, ax: 0, ay: -0.35, az: 0 }, { u: 0.5, r: 3.0 }, { u: 1, r: 2.6, dur: 0.5 }],
      sounds: [{ u: 0.05, type: 'buzz' }, { u: 0.4, type: 'lib:coin_2' }, { u: 0.6, type: 'suck' }] }) },
  { f: 0.9, direction: 'Close on Tomás sipping: a label pops in at the bombilla for every sip, 1, 2, 3. The twelve bees stop in the air and stare at him.',
    anim: casa({ people: [tomas({ act: 'drink', face: 'sip', look: 'center' })], fx: [bees(0, 1, 'vos.head', 12, [0, 0.3, 0.3], 0.3)],
      labels: [{ u0: 0.1, text: 'SORBO 1', at: 'vos.mouth', dy: -120 }, { u0: 0.4, text: 'SORBO 2', at: 'vos.mouth', dy: -170 }, { u0: 0.7, text: 'SORBO 3', at: 'vos.mouth', dy: -220, big: true }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: 0, r: 2.3, h: 0, ax: 0, ay: -0.1, az: 0 }, { u: 1, r: 2.0, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.4, type: 'suck' }, { u: 0.7, type: 'suck' }, { u: 0.9, type: 'lib:record_scratch_1', gain: 0.6 }] }) });
// 6 — the consequence: three losses
say('Lo más probable es que te quedes sin yerba, sin bombilla y con la lengua como un chorizo.', 'funny',
  { f: 0.9, direction: 'The angry bees dive into the gourd and burst back out carrying the yerba: green flakes and bees explode upwards. Label SIN YERBA. Small shake.',
    anim: casa({ people: [tomas({ face: 'shock', look: 'center' }, [{ u: 0.3, mateEmpty: true }])],
      fx: [{ kind: 'burst', u0: 0.25, u1: 1, at: 'vos.mate', n: 60, speed: 1.4, secs: 1.3, colors: ['#4f8a2a', '#6aa83a', ...BEES], dir: [0, 1.3, 0.6] }],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.head', dy: -150 }], shake: [{ u0: 0.25, u1: 0.45, a: 3 }],
      cam3: [{ u: 0, a: 4, r: 3.6, h: 1.4, ax: 0, ay: 0.6, az: -0.6, shot: 'full' }],
      sounds: [{ u: 0.2, type: 'buzz' }, { u: 0.25, type: 'lib:explosion_2', gain: 0.5 }] }) },
  { f: 0.8, direction: 'The bees lift the bombilla out of the gourd and fly it away into the sky like a rocket with a trail. Tomás looks up. Label SIN BOMBILLA.',
    anim: casa({ people: [tomas({ face: 'surprised', look: null, mateEmpty: true }, [{ u: 0.1, mateNoBomb: true }])],
      fx: [{ kind: 'rocket', u0: 0.1, u1: 1, at: 'vos.mate', h: 9 }, bees(0.1, 1, 'vos.mate', 20, [0, 2, 0], 1.6)],
      labels: [{ u0: 0.25, text: 'SIN BOMBILLA', xy: [520, 700] }],
      cam3: [{ u: 0, a: 4, r: 5.5, h: 1.3, ax: 0, ay: 1.4, az: -0.6 }, { u: 1, ay: 4.5, h: 2.0, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5' }, { u: 0.15, type: 'buzz' }] }) },
  { f: 1.1, direction: 'Close: the last bee stings Tomás right on the tongue. His face turns red, tongue out, he jumps and shakes. Label LENGUA COMO UN CHORIZO.',
    anim: casa({ people: [tomas({ face: 'surprised', look: 'center', mateEmpty: true, mateNoBomb: true }, [{ u: 0.35, face: 'rage', jump: 0.05 }, { u: 0.6, face: 'disgusted' }])],
      fx: [bees(0, 0.35, 'vos.mouth', 4, [0, 0.2, 0.5], 0.3), { kind: 'stars', u0: 0.35, u1: 1, at: 'vos.head' }, { kind: 'sweat', u0: 0.4, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.4, text: 'LENGUA COMO UN CHORIZO', at: 'vos.head', dy: -160, big: true }], shake: [{ u0: 0.35, u1: 0.6, a: 4 }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: 0, r: 2.2, h: 0, ax: 0, ay: -0.1, az: 0 }, { u: 0.35, r: 2.2 }, { u: 0.6, r: 1.8, dur: 0.25 }],
      sounds: [{ u: 0.05, type: 'buzz' }, { u: 0.35, type: 'lib:faah_1', gain: 0.8 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás sits sticky with honey, tongue out, a few bees circling his head, the empty gourd in his hand. Three labels around him: SIN YERBA, SIN BOMBILLA, LENGUA CHORIZO. Slow push-in, then hold.',
    anim: casa({ people: [tomas({ face: 'disgusted', look: 'cam', mateEmpty: true, mateNoBomb: true })], fx: [bees(0, 1, 'vos.head', 8, [0, 0.3, 0.3], 0.3), { kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 3, color: HONEY, size: 0.02, fall: 90 }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN BOMBILLA', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'LENGUA CHORIZO', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -6, r: 3.4, h: 0.4, ax: 0, ay: -0.25, az: 0, shot: 'medium' }, { u: 1, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.3, type: 'buzz' }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Endulzar el mate con una colmena', thumb: { lines: ['MATE CON MIEL', 'DE UNA COLMENA ENTERA'] },
  caption: '¿Sabías que para endulzar el mate lo recomendable es una cucharadita de miel y no una colmena entera de Entre Ríos? 🧉🍯🐝\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: you sweeten mate with a teaspoon of honey, not with a whole Entre Ríos beehive; the termo pours honey and 50,000 bees, each bee makes only 1/12 of a teaspoon in its life, so twelve bee lives go down in three sips; the bees take revenge: no yerba, no bombilla, a stung tongue.',
    timeline: ['One morning in the kitchen; one continuous moment.'],
    links: ['1 normal honey -> 2 the termo now holds a whole hive: honey and bees', '2 -> 3 how many bees (counter)', '3 -> 4 how little honey each makes', '4 -> 5 twelve lives in three sips', '5 -> 6 the bees take revenge in three steps', '6 -> 7 call to action'],
    objects: ['termo: left hand throughout, pours honey 1-4', 'mate: right hand; yerba blown out (6a), bombilla flown away (6b)'],
    facts: ['A strong beehive holds about 50,000 bees in summer.', 'A worker bee makes about 1/12 of a teaspoon of honey in its lifetime (National Honey Board).', 'Entre Ríos is one of the main honey-producing provinces of Argentina.', 'A bee sting on the tongue makes it swell.'],
    places: { casita: 'the dollhouse kitchen on a lawn' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
