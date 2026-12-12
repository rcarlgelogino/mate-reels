// Generator for docs/sabias/2026-12-12/2026-12-12_terere_nitrogeno.json — "¿Sabías que…?" type "recomendable":
// for tereré, ice-cold water with ice, not liquid nitrogen; the termo pours a white smoking liquid, real numbers (−196 °C, it expands about 700 times
// when it turns into gas), result: no yerba (it freezes and shatters), no termo (it bursts), the bombilla frozen to the tongue.
// Facts kept true: liquid nitrogen boils at about −196 °C; one litre of liquid nitrogen makes about 700 litres of gas (expansion ratio 1:694 at 20 °C);
// tereré is mate with cold water, typical of Paraguay and the Argentine north-east.
// Run: node docs/sabias/2026-12-12/a_terere_nitrogeno.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-12', ID = DAY + '_terere_nitrogeno';
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' } };
const SEAT = { x: 0, z: -0.75 };
const N2 = '#eaf6ff', ICE = ['#ffffff', '#cfeeff', '#9fd6f5', '#6fae3a', '#4f8a2a'];
const tomas = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, sunDisc: true, seats: [SEAT], props: [], fx: [], sounds: [], ...o });
const n2 = (u0, u1, w = 9) => ({ kind: 'stream', u0, u1, at: 'vos.spout', to: 'vos.mate', color: N2, w });
const fog = (u0, u1, at = 'vos.mate', size = 0.5) => ({ kind: 'smoke', u0, u1, at, size, rate: 1.4, drift: 0.2, color: '#f4fbff' });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way
say('¿Sabías que para el tereré lo recomendable es agua bien fría con hielo,', 'neutral',
  { f: 1, direction: 'Wide dollhouse kitchen on a hot summer day, a big cartoon sun over the house. Tomás (short dark hair, light blue shirt) sits at the table sweating, green termo in the left hand, gourd in the right. He pours ice-cold water, a few ice drops splash. Label AGUA CON HIELO on the spout. Camera high front, slow push-in.',
    anim: casa({ people: [tomas({ face: 'happy' }, [{ u: 0.2, pour: 0.6, dur: 0.12 }, { u: 0.85, pour: 0, dur: 0.1 }])],
      fx: [{ kind: 'stream', u0: 0.25, u1: 0.85, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }, { kind: 'sweat', u0: 0, u1: 1, at: 'vos.head' }, { kind: 'drops', u0: 0.4, u1: 0.9, at: 'vos.mate', n: 3, color: '#dff2ff', size: 0.02, fall: 80 }],
      labels: [{ u0: 0.35, text: 'AGUA CON HIELO', at: 'vos.spout', dy: -70 }],
      cam3: [{ u: 0, a: 6, r: 4.8, h: 2.6, ax: 0, ay: 0.7, az: -0.6, shot: 'wide' }, { u: 0.5, a: 6, r: 4.8, h: 2.6 }, { u: 1, r: 4.0, h: 2.2, dur: 0.5 }],
      sounds: [{ u: 0.25, type: 'pour' }, { u: 0.35, type: 'lib:pop_1' }, { u: 0.6, type: 'clink' }] }) });
// 2 — the absurd alternative
say('y no nitrógeno líquido?', 'surprised',
  { f: 1, direction: 'Insert on the termo: label NITRÓGENO LÍQUIDO slams onto it, the termo turns frosty white and pours a white boiling liquid into the gourd; thick white fog rolls over the rim and down onto the tablecloth. Tomás looks down, delighted.',
    anim: casa({ people: [tomas({ termoColor: '#dfeffa', pour: 0.6, face: 'starstruck', look: 'center' })], fx: [n2(0, 1), fog(0.1, 1)],
      labels: [{ u0: 0.15, text: 'NITRÓGENO LÍQUIDO', at: 'vos.spout', dy: -80, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', shot: 'insert', a: 10, r: 1.8, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:vine_boom_1', gain: 0.7 }, { u: 0.3, type: 'hiss' }] }) });
// 3 — a real number: the temperature
say('El nitrógeno líquido está a ciento noventa y seis grados bajo cero.', 'neutral',
  { f: 1.1, direction: 'Medium on Tomás: the fog from the gourd climbs up his arm, his sweat drops freeze and fall like little ice balls. A yellow counter drops from 0 to −196 °C. His face goes from happy to worried.',
    anim: casa({ people: [tomas({ termoColor: '#dfeffa', pour: 0.6, face: 'happy', look: 'center' }, [{ u: 0.55, face: 'worried' }])], fx: [n2(0, 1), fog(0, 1, 'vos.mate', 0.7), { kind: 'drops', u0: 0.4, u1: 1, at: 'vos.head', n: 3, color: '#ffffff', size: 0.02, fall: 120 }],
      counter: { u0: 0.1, u1: 0.8, from: 0, to: -196, unit: '°C', label: 'NITRÓGENO LÍQUIDO' },
      cam3: [{ u: 0, on: 'vos.head', shot: 'medium', a: 6, r: 3.0, h: 0, ax: 0, ay: -0.35, az: 0 }, { u: 1, r: 2.6, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:charge_1', gain: 0.5 }, { u: 0.8, type: 'lib:tik_tik_1' }] }) });
// 4 — a real number: the expansion
say('Y cuando se calienta, ocupa setecientas veces más lugar.', 'tense',
  { f: 1.1, direction: 'Insert on the termo in his left hand: white puffs of gas squeeze out under the cap, the termo trembles. Counter 1 → 700 × with the label VECES MÁS LUGAR. Camera slight push-in.',
    anim: casa({ people: [tomas({ termoColor: '#dfeffa', face: 'worried', look: 'center' })], fx: [fog(0, 1, 'vos.mate', 0.5), { kind: 'puff', u0: 0.3, u1: 1, at: 'vos.spout', n: 4, size: 0.12, rise: 0.3 }],
      counter: { u0: 0.12, u1: 0.75, from: 1, to: 700, unit: '×', label: 'VECES MÁS LUGAR' }, shake: [{ u0: 0.6, u1: 1, a: 2 }],
      cam3: [{ u: 0, on: 'vos.spout', shot: 'insert', a: -10, r: 1.7, h: 0.2, ax: 0, ay: 0, az: 0 }, { u: 0.5, r: 1.7 }, { u: 1, r: 1.4, dur: 0.5 }],
      sounds: [{ u: 0.12, type: 'lib:cash_3', gain: 0.5 }, { u: 0.4, type: 'hiss' }, { u: 0.75, type: 'lib:coin_2' }] }) });
// 5 — the laugh: he sips anyway
say('Pero vos, tranquilo, le das un sorbito.', 'funny',
  { f: 1, direction: 'Close on Tomás: he shrugs off the danger, lifts the smoking gourd and sips through the bombilla, fog pouring out of his nose and mouth. Sly face.',
    anim: casa({ people: [tomas({ termoColor: '#dfeffa', face: 'sly', look: 'cam' }, [{ u: 0.35, act: 'drink', face: 'sip', look: 'center' }])], fx: [fog(0, 1, 'vos.mate', 0.5), fog(0.5, 1, 'vos.mouth', 0.35)],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: 0, r: 2.5, h: 0, ax: 0, ay: -0.15, az: 0 }, { u: 0.4, r: 2.5 }, { u: 1, r: 2.1, dur: 0.6 }],
      sounds: [{ u: 0.4, type: 'suck' }, { u: 0.7, type: 'lib:huh_cat_1', gain: 0.5 }] }) });
// 6 — the consequence: three losses
say('Lo más probable es que te quedes sin yerba, sin termo y con la bombilla pegada en la lengua.', 'funny',
  { f: 0.9, direction: 'The frozen yerba cracks like glass and shatters out of the gourd in white, light-blue and green shards. Label SIN YERBA. Small shake.',
    anim: casa({ people: [tomas({ termoColor: '#dfeffa', face: 'shock', look: 'center' }, [{ u: 0.3, mateEmpty: true }])],
      fx: [{ kind: 'burst', u0: 0.25, u1: 1, at: 'vos.mate', n: 70, speed: 1.5, secs: 1.3, colors: ICE, dir: [0, 1.3, 0.6] }, fog(0, 0.4, 'vos.mate', 0.5)],
      labels: [{ u0: 0.3, text: 'SIN YERBA', at: 'vos.head', dy: -150 }], shake: [{ u0: 0.25, u1: 0.45, a: 3 }],
      cam3: [{ u: 0, a: 4, r: 3.6, h: 1.4, ax: 0, ay: 0.6, az: -0.6, shot: 'full' }],
      sounds: [{ u: 0.25, type: 'lib:glass_crack_1', gain: 0.8 }, { u: 0.3, type: 'lib:pop_2' }] }) },
  { f: 0.9, direction: 'Wide: the termo in his left hand swells and bursts in a big white cloud of gas; the cap shoots up into the sky with a trail. Tomás is blown back on his chair. Label SIN TERMO.',
    anim: casa({ people: [tomas({ termoColor: '#dfeffa', face: 'shock', look: null, mateEmpty: true })],
      fx: [{ kind: 'puff', u0: 0.15, u1: 1, at: 'vos.spout', n: 9, size: 0.45, spread: 0.6, rise: 0.8 }, { kind: 'rocket', u0: 0.15, u1: 1, at: 'vos.spout', h: 9 }],
      labels: [{ u0: 0.3, text: 'SIN TERMO', xy: [520, 700], big: true }], shake: [{ u0: 0.15, u1: 0.45, a: 5 }],
      cam3: [{ u: 0, a: 6, r: 5.5, h: 1.6, ax: 0, ay: 1.2, az: -0.6, shot: 'wide' }, { u: 1, ay: 3.5, h: 2.2, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:explosion_2', gain: 0.8 }, { u: 0.2, type: 'lib:whoosh_5' }, { u: 0.8, type: 'lib:metal_pipe_1', gain: 0.5 }] }) },
  { f: 1.1, direction: 'Close: the empty gourd hangs from his mouth, the frozen bombilla stuck to his tongue. He pulls, shakes his head, screams; the gourd does not come off. Label BOMBILLA PEGADA.',
    anim: casa({ people: [{ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', act: 'drink', mateEmpty: true, face: 'sip', look: 'center' }, { u: 0.3, face: 'scream', hshake: 1 }, { u: 0.7, face: 'cry' }] }],
      fx: [fog(0, 1, 'vos.mouth', 0.3), { kind: 'sweat', u0: 0.3, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.35, text: 'BOMBILLA PEGADA', at: 'vos.head', dy: -160, big: true }], shake: [{ u0: 0.3, u1: 0.6, a: 3 }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: 0, r: 2.2, h: 0, ax: 0, ay: -0.1, az: 0 }, { u: 0.3, r: 2.2 }, { u: 0.6, r: 1.8, dur: 0.25 }],
      sounds: [{ u: 0.3, type: 'lib:faah_1', gain: 0.8 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás sits under the big summer sun, frosted, the gourd still stuck to his mouth, a white mist around him, no termo. Three labels: SIN YERBA, SIN TERMO, BOMBILLA PEGADA. Slow push-in, then hold.',
    anim: casa({ people: [{ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', act: 'drink', mateEmpty: true, face: 'cry', look: 'cam' }] }],
      fx: [fog(0, 1, 'vos.mouth', 0.3)],
      labels: [{ u0: 0.05, text: 'SIN YERBA', at: 'vos.head', dy: -230 }, { u0: 0.12, text: 'SIN TERMO', at: 'vos.L', dy: 40 }, { u0: 0.19, text: 'BOMBILLA PEGADA', at: 'vos.R', dy: 120 }],
      cam3: [{ u: 0, on: 'vos.head', a: -6, r: 3.4, h: 0.4, ax: 0, ay: -0.25, az: 0, shot: 'medium' }, { u: 1, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Tereré con nitrógeno líquido', thumb: { lines: ['TERERÉ CON', 'NITRÓGENO LÍQUIDO'] },
  caption: '¿Sabías que para el tereré lo recomendable es agua bien fría con hielo y no nitrógeno líquido? 🧉🧊💨\nSeguime para más datos de mate.', hashtags: ['#mate', '#terere', '#datoscuriosos', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: tereré is made with ice-cold water, not liquid nitrogen; real numbers (−196 °C, it takes about 700 times more space as a gas) and the result: the yerba shatters, the termo bursts, the bombilla freezes to the tongue.',
    timeline: ['One hot summer noon in the kitchen; one continuous moment.'],
    links: ['1 normal tereré -> 2 the termo now pours liquid nitrogen', '2 -> 3 how cold it is (counter)', '3 -> 4 how much it expands (counter, the termo trembles)', '4 -> 5 he sips anyway', '5 -> 6 consequence in three steps', '6 -> 7 call to action'],
    objects: ['termo: left hand 1-5, bursts in 6b, gone in 7', 'mate: right hand; yerba shatters (6a), stuck to his mouth from 6c'],
    facts: ['Liquid nitrogen boils at about −196 °C.', 'One litre of liquid nitrogen becomes about 700 litres of gas (expansion ratio about 1:694), which is why closed containers burst.', 'Tereré is yerba mate with cold water, typical of Paraguay and north-east Argentina.', 'Very cold metal sticks to a wet tongue.'],
    places: { casita: 'the dollhouse kitchen on a lawn under a big summer sun' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
