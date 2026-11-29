// Generator for docs/sabias/2026-11-29/2026-11-29_azucar_corrientes.json — "¿Sabías que…?" type "si": an over-specific list of conditions with ticks
// (CORRIENTES ✔ 40 °C, SIESTA ✔, AZÚCAR ✔, ABUELO ✔) and an exaggerated consequence: the grandfather takes you out of his will and leaves
// his yerbal in Misiones to your cousin, who drinks it bitter.
// Facts kept true: Corrientes summers reach about 40 °C; the siesta is a strong custom there; almost all Argentine yerba grows in Misiones and Corrientes.
// Run: node docs/sabias/2026-11-29/b_azucar_corrientes.js
const fs = require('fs'), path = require('path');
const DAY = '2026-11-29', ID = DAY + '_azucar_corrientes';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), ABU = at(0.95, 215), PRIMO = at(1.7, 195);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  abu: { skin: '#e3b08a', hair: '#e8e8e8', hairStyle: 'short', hat: 'boina', hatColor: '#2b3a5a', mustache: true, glasses: true, shirt: '#e9e2d2', pants: '#5a4a3a' },
  primo: { skin: '#f0c9a6', hair: '#1f1712', hairStyle: 'curly', shirt: '#4caf6a', pants: '#3b5b9a' } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const abu = (k0 = {}, extra = []) => ({ id: 'abu', look: look.abu, keys: [{ u: 0, px: ABU.x, pz: ABU.z, faceTo: 'center', sit: true, s: 520, L: [-60, -240], R: [60, -240], face: 'sleepy', look: null, bow: 0.3, ...k0 }, ...extra] });
const primo = (k0 = {}, extra = []) => ({ id: 'primo', look: look.primo, keys: [{ u: 0, px: PRIMO.x, pz: PRIMO.z, faceTo: 'center', s: 540, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'proud', look: 'cam', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS, ABU], props: [], fx: [], sounds: [], ...o });
const sugar = (u0, u1) => ({ kind: 'burst', u0, u1, at: 'vos.mate', n: 40, speed: 0.4, secs: 1.0, colors: ['#ffffff', '#f4f1ea'], dir: [0, -1, 0] });
const camTable = (r = 4.2) => [{ u: 0, a: -10, r, h: 1.6, ax: -0.2, ay: 0.7, az: -0.9 }, { u: 1, r: r - 0.6, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si estás en Corrientes a cuarenta grados,', 'neutral',
  { f: 1.2, direction: 'Wide family patio under a hard sun: Tomás (short dark hair, light blue shirt) at the round table with his mate, sweating; next to him his grandfather Tito (white hair, navy boina, white moustache, glasses) in a chair. Label CORRIENTES ✔, then a gauge needle sweeps to 40 °C.',
    anim: patio({ people: [vos({ face: 'happy' }), abu({ face: 'neutral', bow: 0, look: 'cam' })], fx: [{ kind: 'sweat', u0: 0.3, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.15, text: 'CORRIENTES ✔', at: 'vos.head', dy: -200, big: true }], gauge: { u0: 0.45, to: 40, max: 50, unit: ' °C' },
      cam3: camTable(4.8), sounds: [{ u: 0.15, type: 'lib:correct_1', gain: 0.6 }, { u: 0.45, type: 'lib:charge_1', gain: 0.5 }] }) });
say('a la hora de la siesta,', 'tense',
  { f: 1, direction: 'Close on grandfather Tito: his head drops forward, eyes shut, he snores; little notes float up. The dog lies flat under the table. Label SIESTA ✔.',
    anim: patio({ people: [vos({ face: 'sly', look: 'abu' }), abu()], fx: [{ kind: 'notes', u0: 0.1, u1: 1, at: 'abu.head' }],
      labels: [{ u0: 0.3, text: 'SIESTA ✔', at: 'abu.head', dy: -190, big: true }],
      cam3: [{ u: 0, on: 'abu.head', a: 20, r: 2.8, h: 0, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.4, dur: 1 }],
      sounds: [{ u: 0.3, type: 'lib:correct_1', gain: 0.6 }] }) });
say('le ponés tres cucharadas de azúcar al mate', 'tense',
  { f: 1.2, direction: 'Extreme close on Tomás\' gourd: three spoonfuls of white sugar rain into the green yerba, one, two, three, each with a clink. Tomás smiles slyly. Label AZÚCAR ✔ ✔ ✔.',
    anim: patio({ people: [vos({ face: 'sly', look: null }, [{ u: 0.15, L: 'vos.mate', dur: 0.15 }])], fx: [sugar(0.2, 0.35), sugar(0.45, 0.6), sugar(0.7, 0.85)],
      labels: [{ u0: 0.25, text: 'AZÚCAR ✔', at: 'vos.mate', dy: -160 }, { u0: 0.5, text: 'AZÚCAR ✔ ✔', at: 'vos.mate', dy: -220 }, { u0: 0.75, text: 'AZÚCAR ✔ ✔ ✔', at: 'vos.mate', dy: -280, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', a: -15, r: 1.8, h: 0.3, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.2, type: 'clink' }, { u: 0.45, type: 'clink' }, { u: 0.7, type: 'clink' }, { u: 0.75, type: 'lib:correct_1', gain: 0.6 }] }) });
say('y justo se despierta tu abuelo,', 'surprised',
  { f: 1, direction: 'The last clink wakes Tito: his head snaps up, his eyes go wide behind the glasses, he stares at the sugar on the yerba. Record scratch. Label ABUELO ✔.',
    anim: patio({ people: [vos({ face: 'scared', look: 'abu' }), abu({}, [{ u: 0.2, bow: 0, face: 'shock', look: 'vos', dur: 0.1 }])],
      labels: [{ u0: 0.3, text: 'ABUELO ✔', at: 'abu.head', dy: -190, big: true }], shake: [{ u0: 0.2, u1: 0.3, a: 3 }],
      cam3: [{ u: 0, on: 'abu.head', a: 25, r: 2.6, h: 0, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.1, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:record_scratch_1', gain: 0.8 }, { u: 0.3, type: 'lib:correct_1', gain: 0.6 }] }) });
say('te saca del testamento?', 'surprised',
  { f: 1.2, direction: 'Tito, furious, red face, shakes his head no. Over the table a label TESTAMENTO: TOMÁS and a red counter of the inheritance falls from $ 1.000.000 to $ 0. Tomás freezes with the sweet mate in his hand.',
    anim: patio({ people: [vos({ face: 'shock', look: 'abu' }), abu({ bow: 0, face: 'rage', look: 'vos', hshake: 0.35 })],
      labels: [{ u0: 0.08, text: 'TESTAMENTO: TOMÁS', xy: [520, 520], big: true }], counter: { u0: 0.25, u1: 0.85, from: 1000000, to: 0, prefix: '$ ', label: 'TU HERENCIA', lin: true },
      shake: [{ u0: 0.1, u1: 0.3, a: 3 }], cam3: camTable(4.2),
      sounds: [{ u: 0.08, type: 'lib:vine_boom_1', gain: 0.8 }, { u: 0.25, type: 'lib:cash_1', gain: 0.6 }, { u: 0.85, type: 'lib:disappointed_1', gain: 0.7 }] }) });
say('Y le deja su yerbal de Misiones a tu primo,', 'excited',
  { f: 1.1, direction: 'Cut to red earth of Misiones: neat rows of yerba bushes under the sun, the grandfather\'s field. Label YERBAL DEL ABUELO · MISIONES, then a second label: AHORA DEL PRIMO. Camera drifts low over the rows.',
    anim: { world: 'yerbal', light: 'sun', people: [], props: [], fx: [{ kind: 'sparkle', u0: 0.5, u1: 1, at: [0, 2, -4] }], agent: [{ u: 0, ak: 0 }],
      labels: [{ u0: 0.1, text: 'YERBAL DEL ABUELO', xy: [520, 1100], big: true }, { u0: 0.55, text: 'AHORA: DEL PRIMO', xy: [520, 1200] }],
      cam3: [{ u: 0, a: 25, r: 34, h: 20, ax: 0, ay: 2, az: -10 }, { u: 1, a: 32, r: 30, h: 16, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:pop_2' }, { u: 0.55, type: 'lib:cash_3', gain: 0.7 }] } });
say('que toma amargo.', 'funny',
  { f: 1, direction: 'Back in the patio: the cousin (curly black hair, green shirt) stands behind the table, sips a bitter mate and smiles at the camera, proud; grandfather Tito nods at him and puts a hand on his shoulder. Label AMARGO ✔.',
    anim: patio({ people: [vos({ face: 'sad', look: 'primo' }), abu({ bow: 0, face: 'proud', look: 'primo', nod: 0.25 }), primo({ face: 'sip', act: 'drink' }, [{ u: 0.5, act: null, face: 'proud' }])],
      labels: [{ u0: 0.4, text: 'AMARGO ✔', at: 'primo.head', dy: -190, big: true }], fx: [{ kind: 'sparkle', u0: 0.4, u1: 1, at: 'primo.head' }],
      cam3: [{ u: 0, on: 'primo.head', a: 10, r: 3.0, h: -0.1, ax: 0, ay: -0.3, az: 0 }, { u: 1, r: 2.6, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.4, type: 'lib:correct_1', gain: 0.6 }, { u: 0.6, type: 'lib:party_horn_1', gain: 0.4 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1.1, direction: 'Close on Tomás alone at the table with his sweet mate, crying, tears dripping, while the four ticks stack above him: CORRIENTES ✔, SIESTA ✔, AZÚCAR ✔, ABUELO ✔. Slow push-in.',
    anim: patio({ people: [vos({ face: 'cry', look: 'cam' })], fx: [{ kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 4, fall: 120 }],
      labels: [{ u0: 0.05, text: 'CORRIENTES ✔', xy: [520, 460] }, { u0: 0.12, text: 'SIESTA ✔', xy: [520, 560] }, { u0: 0.19, text: 'AZÚCAR ✔', xy: [520, 660] }, { u0: 0.26, text: 'ABUELO ✔', xy: [520, 760] }],
      cam3: [{ u: 0, on: 'vos.head', a: -10, r: 3.0, h: 0.2, ax: 0, ay: -0.3, az: 0 }, { u: 1, r: 2.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:bruh_1', gain: 0.7 }, { u: 0.4, type: 'lib:disappointed_1', gain: 0.5 }] }) });

const j = { id: ID, title: 'Mate dulce en Corrientes', thumb: { lines: ['MATE CON AZÚCAR', 'EN LA SIESTA'] },
  caption: '¿Sabías que si estás en Corrientes a 40 grados, a la hora de la siesta, le ponés azúcar al mate y justo se despierta tu abuelo, te saca del testamento? 🧉🍬👴\nSeguime para más datos de mate.', hashtags: ['#mate', '#corrientes', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'An over-specific "did you know": four conditions (Corrientes at 40 °C, siesta, three spoons of sugar, grandfather wakes up) each get a tick; he cuts you out of his will and leaves his Misiones yerbal to the cousin who drinks it bitter.',
    timeline: ['One summer afternoon at siesta time in the patio; the yerbal is a cut-away.'],
    objects: ['Tomás\' mate: right hand the whole time; sugar goes in during 3', 'primo: appears only in 7'],
    facts: ['Corrientes summers reach about 40 °C.', 'The siesta is a strong custom in Corrientes.', 'Almost all Argentine yerba grows in Misiones and the north of Corrientes.'],
    places: { patio: 'family patio with a round table at siesta time', yerbal: 'yerba fields on red earth in Misiones' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt', abu: 'abuelo Tito: white hair, navy boina, white moustache, glasses, cream shirt', primo: 'the cousin: curly black hair, green shirt, jeans' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
