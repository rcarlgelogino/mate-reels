// Generator for docs/sabias/2026-12-22/2026-12-22_sable_san_martin.json — "¿Sabías que…?" type "recomendable":
// to open the yerba pack the right thing is to tear the little corner with your fingers, not San Martín's sable corvo.
// The saber appears in Tomás' hand, a scroll and ticks show its history, then he slashes: the pack explodes, the bombilla is cut
// in half and two Granaderos walk into the kitchen to take the saber back.
// Facts kept true: José de San Martín's curved saber (sable corvo) went with him across the Andes in 1817; he is honoured as the liberator
// of Argentina, Chile and Peru; the saber is over 200 years old and was stolen twice from the Museo Histórico Nacional (1963 and 1965);
// the Regimiento de Granaderos a Caballo is the cavalry regiment San Martín founded.
// Run: node docs/sabias/2026-12-22/a_sable_san_martin.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-22', ID = DAY + '_sable_san_martin';
const SEAT = { x: 0, z: -0.75 };
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  gra: { skin: '#e9b98f', hair: '#2a1a10', hairStyle: 'short', hat: 'bombin', hatColor: '#1b1b22', mustache: true, scarf: '#c8323a', shirt: '#1f2f6b', pants: '#f2ece0' } };
const YERBA = ['#3d5a1e', '#5b7a2a', '#7a9a3a', '#2b3d14'];
const turnCam = (x, z) => +(-Math.atan2(-x, -z)).toFixed(3); // with faceTo 'center': the figure faces the camera side (+z)
const G1 = { x: -1.3, z: -0.15 }, G2 = { x: 1.3, z: -0.15 };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: SEAT.x, pz: SEAT.z, faceTo: 'center', sit: true, s: 520, face: 'happy', look: 'cam', ...k0 }, ...extra] });
const gra = (id, P, k0 = {}, extra = []) => ({ id, look: look.gra, keys: [{ u: 0, px: P.x, pz: P.z, faceTo: 'center', turn: turnCam(P.x, P.z), s: 560, face: 'angry', look: 'vos', ...k0 }, ...extra] });
// props: the saber in the right hand, Tomás' own mate and a yerba pack on the table
const sable = (k0 = {}, extra = []) => ({ id: 'sable', kind: 'machete', keys: [{ u: 0, at: 'vos.R', rot: 0.35, s3: 1.8, ...k0 }, ...extra] });
const mate = (k0 = {}, extra = []) => ({ id: 'mate', kind: 'mate', keys: [{ u: 0, px: 0.3, py: 0.475, pz: 0.18, ...k0 }, ...extra] });
const paq = (k0 = {}, extra = []) => ({ id: 'paq', kind: 'yerba', keys: [{ u: 0, px: -0.05, py: 0.475, pz: 0.22, ...k0 }, ...extra] });
const casa = o => ({ world: 'casita', light: 'sun', noTruck: true, seats: [SEAT], props: [mate(), paq(), sable()], fx: [], sounds: [], ...o });
const camWide = (r = 4.8) => [{ u: 0, a: 6, r, h: 2.5, ax: 0, ay: 0.7, az: -0.5, shot: 'wide' }, { u: 1, r: r - 0.6, h: 2.2, dur: 1 }];
const camVos = (r = 2.5) => [{ u: 0, on: 'vos.head', a: 0, r, h: 0.05, ax: 0, ay: -0.2, az: 0, shot: 'close' }, { u: 1, r: r - 0.3, dur: 1 }];
const camSable = (r = 2.0) => [{ u: 0, on: 'sable.top', a: 8, r, h: 0.1, ax: 0, ay: -0.1, az: 0, shot: 'medium' }, { u: 1, r: r - 0.3, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the normal way: tear the little corner
say('¿Sabías que para abrir el paquete de yerba lo recomendable es tirar de la esquinita con los dedos', 'neutral',
  { f: 1.1, direction: 'Wide dollhouse kitchen in the morning sun: Tomás (short dark hair, light blue shirt) sits at the round table, a new yerba pack in his left hand, his mate waiting on the tablecloth. He pinches the top corner and tears it: a tiny puff of green yerba. Label PAQUETE DE YERBA · 1 KG. Camera high front, slow push-in.',
    anim: casa({ props: [mate(), paq({ at: 'vos.L' }, [{ u: 0.55, hide: true }])],
      people: [vos({ pose: 'both' }, [{ u: 0.55, pose: 'idle', face: 'proud' }])],
      fx: [{ kind: 'burst', u0: 0.4, u1: 0.8, at: 'vos.L', n: 10, speed: 0.35, secs: 0.6, colors: YERBA, dir: [0, 1, 0.2] }],
      labels: [{ u0: 0.12, text: 'PAQUETE DE YERBA · 1 KG', at: 'vos.head', dy: -190 }],
      cam3: camWide(4.8), sounds: [{ u: 0.12, type: 'lib:pop_1' }, { u: 0.4, type: 'bag' }, { u: 0.42, type: 'rustle' }] }) },
  { f: 0.9, direction: 'Insert on the pack, now on the table: a neat little hole in the corner, a few green flakes. Label ESQUINITA ✔. Tomás nods, happy.',
    anim: casa({ props: [mate(), paq()], people: [vos({ face: 'smile', look: 'paq', nod: 1 })],
      labels: [{ u0: 0.2, text: 'ESQUINITA ✔', at: 'paq.top', dy: -80, big: true }],
      cam3: [{ u: 0, on: 'paq', a: 8, r: 1.5, h: 0.35, ax: 0, ay: 0.15, az: 0, shot: 'insert' }, { u: 1, r: 1.3, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:correct_1', gain: 0.6 }] }) });
// 2 — the absurd alternative, very specific
say('y no el sable corvo de San Martín?', 'surprised',
  { f: 1, direction: 'Puff of smoke in Tomás\' right hand: suddenly he holds a long curved cavalry saber, it glints. He lifts it over his head, starstruck. Label SABLE CORVO slams in over the blade.',
    anim: casa({ props: [mate(), paq(), sable({ hide: true }, [{ u: 0.2, hide: false }])],
      people: [vos({ face: 'surprised' }, [{ u: 0.2, pose: 'arms_up', face: 'starstruck', look: 'sable' }])],
      fx: [{ kind: 'puff', u0: 0.18, u1: 0.6, at: 'vos.R', n: 5, size: 0.18, spread: 0.3 }, { kind: 'sparkle', u0: 0.35, u1: 0.75, at: 'sable.top', size: 0.2 }],
      labels: [{ u0: 0.4, text: 'SABLE CORVO', at: 'sable.top', dy: -70, big: true }],
      cam3: [{ u: 0, a: 4, r: 3.6, h: 1.4, ax: 0, ay: 1.0, az: -0.6, shot: 'full' }, { u: 1, r: 3.2, dur: 1 }],
      sounds: [{ u: 0.18, type: 'lib:pop_2' }, { u: 0.35, type: 'sparkle' }, { u: 0.4, type: 'lib:vine_boom_1', gain: 0.8 }] }) },
  { f: 0.9, direction: 'Close on the raised saber and Tomás\' face below it: label SAN MARTÍN · EL ORIGINAL. His eyes are huge.',
    anim: casa({ people: [vos({ pose: 'arms_up', face: 'starstruck', look: 'sable' })],
      labels: [{ u0: 0.15, text: 'SAN MARTÍN · EL ORIGINAL', at: 'sable.top', dy: -80 }],
      cam3: camSable(2.2), sounds: [{ u: 0.15, type: 'lib:magical_healing_1', gain: 0.5 }] }) });
// 3 — real history: the Andes, 1817
say('El mismo con el que cruzó los Andes en mil ochocientos diecisiete', 'neutral',
  { f: 1.2, direction: 'Tomás lowers the saber and unrolls an old scroll in his left hand: CRUCE DE LOS ANDES · 1817 is written on it. Label 1817 pops in. He reads it, mouth open. Camera medium, slight push.',
    anim: casa({ props: [mate(), paq(), sable(), { id: 'rollo', kind: 'scroll', keys: [{ u: 0, at: 'vos.L', text: 'CRUCE DE|LOS ANDES|1817' }] }],
      people: [vos({ pose: 'both', face: 'surprised', look: 'rollo' })],
      labels: [{ u0: 0.45, text: '1817', at: 'rollo', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.head', a: -6, r: 2.9, h: 0.0, ax: 0, ay: -0.35, az: 0, shot: 'medium' }, { u: 1, r: 2.6, dur: 1 }],
      sounds: [{ u: 0.05, type: 'rustle' }, { u: 0.45, type: 'lib:pop_1' }] }) });
// 4 — three countries
say('y liberó Argentina, Chile y Perú.', 'excited',
  { f: 1.1, direction: 'Tomás holds the saber up proudly, three ticks pop in around it one after the other: ARGENTINA ✔, CHILE ✔, PERÚ ✔. Sparkles on the blade.',
    anim: casa({ people: [vos({ pose: 'arms_up', face: 'proud', look: 'cam' })], fx: [{ kind: 'sparkle', u0: 0.1, u1: 0.9, at: 'sable.top', size: 0.18 }],
      labels: [{ u0: 0.15, text: 'ARGENTINA ✔', xy: [520, 560] }, { u0: 0.4, text: 'CHILE ✔', xy: [520, 660] }, { u0: 0.62, text: 'PERÚ ✔', xy: [520, 760] }],
      cam3: [{ u: 0, a: 6, r: 3.4, h: 1.3, ax: 0, ay: 1.0, az: -0.6, shot: 'full' }, { u: 1, r: 3.0, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:correct_1', gain: 0.6 }, { u: 0.4, type: 'lib:correct_1', gain: 0.6 }, { u: 0.62, type: 'lib:correct_1', gain: 0.6 }] }) });
// 5 — more real numbers: over 200 years, stolen twice
say('Tiene más de doscientos años y ya lo robaron dos veces.', 'tense',
  { f: 1, direction: 'Close on the blade: a yellow counter runs to +200 AÑOS. Tomás looks at the saber with respect.',
    anim: casa({ people: [vos({ pose: 'arms_up', face: 'surprised', look: 'sable' })],
      counter: { u0: 0.08, u1: 0.7, from: 0, to: 200, prefix: '+', unit: ' AÑOS', label: 'EDAD DEL SABLE', lin: true },
      cam3: camSable(2.0), sounds: [{ u: 0.08, type: 'lib:cash_3', gain: 0.6 }, { u: 0.7, type: 'lib:coin_2' }] }) },
  { f: 0.9, direction: 'Tomás glances left and right like a thief, hiding the saber behind his shoulder. Label ROBADO EN 1963 Y 1965. Sly face.',
    anim: casa({ people: [vos({ pose: 'arms_up', face: 'sly', look: 'center' }, [{ u: 0.5, look: 'cam' }])],
      labels: [{ u0: 0.2, text: 'ROBADO EN 1963 Y 1965', at: 'vos.head', dy: -190 }],
      cam3: camVos(2.6), sounds: [{ u: 0.2, type: 'lib:lie_detector_1', gain: 0.6 }] }) });
// 6 — the consequence: two losses and the Granaderos
say('Lo más probable es que te quedes sin yerba, sin bombilla y con los Granaderos en la puerta.', 'funny',
  { f: 1, direction: 'Tomás swings the saber down on the yerba pack on the table: the pack explodes, a cloud of green yerba flies over the kitchen. Label SIN YERBA. Small camera shake.',
    anim: casa({ props: [mate(), paq({}, [{ u: 0.35, hide: true }]), sable()],
      people: [vos({ pose: 'arms_up', face: 'determined', look: 'paq' }, [{ u: 0.3, pose: 'point', dur: 0.08, face: 'shock' }])],
      fx: [{ kind: 'burst', u0: 0.34, u1: 1, at: 'paq', n: 110, speed: 1.6, secs: 1.4, colors: YERBA, dir: [0, 1.3, 0.5] }, { kind: 'puff', u0: 0.34, u1: 0.9, at: 'paq', n: 4, size: 0.2, spread: 0.4, color: '#b8c98a' }],
      labels: [{ u0: 0.4, text: 'SIN YERBA', at: 'vos.head', dy: -170 }], shake: [{ u0: 0.33, u1: 0.55, a: 3 }],
      cam3: [{ u: 0, a: 8, r: 3.2, h: 1.2, ax: 0, ay: 0.8, az: -0.4, shot: 'medium' }, { u: 0.3, r: 3.2 }, { u: 0.55, r: 2.9, dur: 0.25 }],
      sounds: [{ u: 0.25, type: 'swish' }, { u: 0.34, type: 'lib:explosion_2', gain: 0.7 }] }) },
  { f: 0.9, direction: 'Insert on the mate: a second swing, a flash of sparks, the bombilla flies off in two halves. Label SIN BOMBILLA.',
    anim: casa({ props: [mate({}, [{ u: 0.35, nobomb: true }]), sable()],
      people: [vos({ pose: 'arms_up', face: 'determined', look: 'mate' }, [{ u: 0.3, pose: 'point', dur: 0.08, face: 'scared' }])],
      fx: [{ kind: 'sparks', u0: 0.33, u1: 0.7, at: 'mate.top', n: 24, speed: 1.2 }, { kind: 'debris', u0: 0.35, u1: 1, at: 'mate.top', n: 2, speed: 1.4, dir: [0, 1.5, 0.3], spread: [0.05, 0.05, 0.05], secs: 1.0, colors: ['#cfd3d8'] }],
      labels: [{ u0: 0.45, text: 'SIN BOMBILLA', at: 'mate', dy: -170 }],
      cam3: [{ u: 0, on: 'mate', a: 10, r: 1.6, h: 0.3, ax: 0, ay: 0.12, az: 0, shot: 'insert' }, { u: 1, r: 1.4, dur: 1 }],
      sounds: [{ u: 0.3, type: 'swish' }, { u: 0.34, type: 'lib:metal_pipe_1', gain: 0.6 }] }) },
  { f: 1.3, direction: 'Wide: two Granaderos in dark blue uniforms with red scarves and moustaches march into the open kitchen from both sides and stop next to the table, arms on the hips, angry. Tomás throws both arms up in surrender, the saber still in his hand. Big label GRANADEROS.',
    anim: casa({ props: [mate({ nobomb: true }), sable()],
      people: [vos({ pose: 'idle', face: 'shock', look: 'gra1' }, [{ u: 0.5, pose: 'arms_up', face: 'scared', look: 'cam' }]),
        gra('gra1', G1, { px: -2.9, pz: 0.6, walk: true }, [{ u: 0.45, px: G1.x, pz: G1.z, dur: 0.4 }, { u: 0.5, walk: false, pose: 'hip' }]),
        gra('gra2', G2, { px: 2.9, pz: 0.6, walk: true }, [{ u: 0.45, px: G2.x, pz: G2.z, dur: 0.4 }, { u: 0.5, walk: false, pose: 'point' }])],
      labels: [{ u0: 0.55, text: 'GRANADEROS', xy: [520, 560], big: true }],
      cam3: [{ u: 0, a: 4, r: 5.4, h: 2.2, ax: 0, ay: 0.8, az: -0.3, shot: 'wide' }, { u: 1, r: 4.9, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:police_radio_beep_1' }, { u: 0.3, type: 'lib:police_radio_beep_1' }, { u: 0.55, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás sits with his arms up between the two Granaderos, yerba all over the kitchen, his mate without bombilla on the table. Three labels: SIN YERBA, SIN BOMBILLA, GRANADEROS ✔. Slow push-in on his guilty face.',
    anim: casa({ props: [mate({ nobomb: true }), sable()],
      people: [vos({ pose: 'arms_up', face: 'worried', look: 'cam' }), gra('gra1', G1, { pose: 'hip' }), gra('gra2', G2, { pose: 'point', look: 'sable' })],
      fx: [{ kind: 'sweat', u0: 0, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.05, text: 'SIN YERBA', xy: [520, 560] }, { u0: 0.12, text: 'SIN BOMBILLA', xy: [520, 660] }, { u0: 0.19, text: 'GRANADEROS ✔', xy: [520, 760] }],
      cam3: [{ u: 0, a: 4, r: 4.6, h: 1.8, ax: 0, ay: 0.8, az: -0.4, shot: 'full' }, { u: 1, r: 3.6, h: 1.4, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'El sable de San Martín', thumb: { lines: ['ABRIR LA YERBA', 'CON EL SABLE CORVO'] },
  caption: '¿Sabías que para abrir el paquete de yerba lo recomendable es tirar de la esquinita y no usar el sable corvo de San Martín? 🧉⚔️\nSeguime para más datos de mate.', hashtags: ['#mate', '#datoscuriosos', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'A "did you know" gag: you open a yerba pack by tearing the corner, not with San Martín\'s sable corvo; true facts (Andes 1817, three countries freed, over 200 years old, stolen twice) and the result: no yerba, no bombilla, and the Granaderos at the door.',
    timeline: ['One sunny morning at the dollhouse kitchen, one continuous moment.'],
    links: ['1 the corner of the pack -> 2 the saber appears in his hand', '2 -> 3 its history: the scroll of the Andes crossing', '3 -> 4 the three countries', '4 -> 5 its age, stolen twice', '5 -> 6 he uses it anyway: pack, bombilla, the Granaderos come for it', '6 -> 7 result and call to action'],
    objects: ['yerba pack: left hand in 1a, then on the table, destroyed in 6a', 'mate: on the table all the time, bombilla cut off in 6b', 'saber: right hand from 2 to the end', 'scroll: left hand only in 3'],
    facts: ['San Martín\'s sable corvo went with him across the Andes in 1817.', 'San Martín is honoured as liberator of Argentina, Chile and Peru.', 'The saber is over 200 years old and was stolen twice from the Museo Histórico Nacional, in 1963 and 1965.', 'The Regimiento de Granaderos a Caballo is the regiment San Martín founded (in the reel they come to take the saber back).', 'A standard yerba pack holds 1 kg.'],
    places: { casita: 'the dollhouse kitchen on a lawn, open front, a round table in the middle' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers', gra1: 'a Granadero: dark blue uniform, black hat, red scarf, moustache, white trousers', gra2: 'a second Granadero, same uniform' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
