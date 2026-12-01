// Generator for docs/sabias/2026-12-01/2026-12-01_primer_mate_suegra.json — "¿Sabías que…?" type "si", chain reaction:
// you hand the first mate to your mother-in-law Norma → she is offended for ever (the first one is the bitterest, the cebador drinks it) →
// she takes back the termo she gave you for Christmas → she moves to Ushuaia, about 3,000 km by road → from there she sends you 11-minute
// voice messages every day. Twist: rewind, you drink the first one yourself and hand her the second.
// Facts kept true: by custom the cebador drinks the first mate (it is the bitterest and full of dust); Buenos Aires–Ushuaia is about 3,000 km by Ruta 3.
// Run: node docs/sabias/2026-12-01/b_primer_mate_suegra.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-01', ID = DAY + '_primer_mate_suegra';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), NOR = at(1.75, 215); const norFace = +(Math.atan2(VOS.x - NOR.x, VOS.z - NOR.z) * 180 / Math.PI).toFixed(1);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  norma: { skin: '#f1c9a5', hair: '#a8a8a8', hairStyle: 'bun', glasses: true, scarf: '#7a3fa0', shirt: '#c94f7c', pants: '#4a3b5a' } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const norma = (k0 = {}, extra = []) => ({ id: 'norma', look: look.norma, keys: [{ u: 0, px: NOR.x, pz: NOR.z, faceTo: 'vos', s: 540, L: [-60, -240], R: [60, -240], face: 'happy', look: 'vos', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const camTable = (r = 4.4) => [{ u: 0, a: -8, r, h: 1.6, ax: -0.3, ay: 0.7, az: -0.9 }, { u: 1, r: r - 0.6, dur: 1 }];
const camNorma = (r = 3.0) => [{ u: 0, on: 'norma.head', a: norFace + 20, r, h: -0.2, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: r - 0.5, dur: 1 }];
// map world: shape coords x = (lon + 64) * 0.9, z = -(lat + 38) * 0.9
const MAP = (lon, lat) => [+((lon + 64) * 0.9).toFixed(2), 2.2, +(-(lat + 38) * 0.9).toFixed(2)];
const BA = MAP(-58.4, -34.6), USH = MAP(-68.3, -54.8);
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si le das el primer mate a tu suegra,', 'tense',
  { f: 1.2, direction: 'Family patio, sunny afternoon: Tomás (short dark hair, light blue shirt) at the round table has just poured the very first mate, still foaming. Smiling, he stretches his arm and offers it to his mother-in-law Norma (grey bun, glasses, pink blouse, purple scarf) standing next to the table. Labels 1° MATE on the gourd and SUEGRA · DOÑA NORMA over her.',
    anim: patio({ people: [vos({ face: 'happy', look: 'norma' }, [{ u: 0.2, R: 'norma.R', dur: 0.3 }]), norma({ face: 'happy', look: 'vos' })],
      fx: [{ kind: 'bubbles', u0: 0, u1: 1, at: 'vos.mate', n: 5, r: 7, rise: 90, speed: 0.6 }],
      labels: [{ u0: 0.2, text: '1° MATE', at: 'vos.mate', dy: -150 }, { u0: 0.45, text: 'SUEGRA · DOÑA NORMA', at: 'norma.head', dy: -190, big: true }],
      cam3: camTable(4.6), sounds: [{ u: 0.2, type: 'lib:pop_1' }, { u: 0.45, type: 'lib:pop_2' }] }) });
say('ella se ofende para siempre?', 'surprised',
  { f: 1.1, direction: 'Close on Norma: she now holds the gourd, sips, and her whole face crumples; then her eyes narrow into pure rage, the glasses flash. Label OFENDIDA PARA SIEMPRE slams in. Record scratch.',
    anim: patio({ people: [vos({ face: 'happy', look: 'norma', hold: null, R: [45, -260] }), norma({ hold: 'mate', act: 'drink', face: 'sip' }, [{ u: 0.3, act: null, face: 'disgusted' }, { u: 0.55, face: 'rage', look: 'vos' }])],
      labels: [{ u0: 0.55, text: 'OFENDIDA PARA SIEMPRE', at: 'norma.head', dy: -190, big: true }],
      cam3: camNorma(3.0), sounds: [{ u: 0.3, type: 'lib:faah_1', gain: 0.6 }, { u: 0.55, type: 'lib:record_scratch_1', gain: 0.8 }] }) });
say('Porque el primero es el más amargo, y lo toma el que ceba.', 'neutral',
  { f: 1.2, direction: 'Close on the gourd in Norma\'s hand: green foam and yerba dust on top. Label EL MÁS AMARGO, then a second label EL 1° ES DEL CEBADOR under it. Norma sticks her tongue out in disgust.',
    anim: patio({ people: [vos({ face: 'worried', look: 'norma', hold: null, R: [45, -260] }), norma({ hold: 'mate', face: 'disgusted', look: 'cam' })],
      fx: [{ kind: 'bubbles', u0: 0, u1: 1, at: 'norma.mate', n: 5, r: 7, rise: 90, speed: 0.6 }],
      labels: [{ u0: 0.1, text: 'EL MÁS AMARGO', at: 'norma.mate', dy: -160 }, { u0: 0.5, text: 'EL 1° ES DEL CEBADOR', xy: [520, 1150], big: true }],
      cam3: [{ u: 0, on: 'norma.mate', a: norFace + 15, r: 1.9, h: 0.25, ax: 0, ay: 0.15, az: 0 }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:pop_1' }, { u: 0.5, type: 'lib:lie_detector_1', gain: 0.6 }] }) });
say('Norma agarra el termo rojo que te regaló en Navidad,', 'sad',
  { f: 1.1, direction: 'Norma puts the gourd down hard, grabs the red termo from the table and clutches it to her chest, offended, looking away. Tomás reaches after it, sad. Label TERMO · REGALO DE NAVIDAD on the termo.',
    anim: patio({ people: [vos({ face: 'sad', look: 'norma', hold: null }, [{ u: 0.4, R: 'norma.L', dur: 0.3 }]), norma({ hold: 'termo', termoColor: '#d43a3a', face: 'angry', look: 'cam' }, [{ u: 0.5, look: null, bow: -0.1 }])],
      labels: [{ u0: 0.25, text: 'TERMO · REGALO DE NAVIDAD', at: 'norma.spout', dy: -90 }],
      cam3: camTable(4.2), sounds: [{ u: 0.15, type: 'lib:swish_1' }, { u: 0.25, type: 'lib:pop_2' }, { u: 0.6, type: 'lib:disappointed_1', gain: 0.5 }] }) });
say('y se muda a Ushuaia, a tres mil kilómetros.', 'excited',
  { f: 1.3, direction: 'A raised 3D map of Argentina on a moving sea, dotted with tiny gourds. Label BUENOS AIRES on the coast; the camera travels south along the whole country to Tierra del Fuego, where the label USHUAIA pops up. A yellow counter runs 0 → 3.000 KM.',
    anim: { world: 'mapa', light: 'sun', people: [], props: [], fx: [], agent: [{ u: 0, ak: 0 }],
      labels: [{ u0: 0.05, text: 'BUENOS AIRES', at: BA, big: true }, { u0: 0.6, text: 'USHUAIA · NORMA', at: USH, big: true }],
      counter: { u0: 0.15, u1: 0.85, from: 0, to: 3000, unit: 'KM', label: 'POR RUTA TRES' },
      cam3: [{ u: 0, a: 0, r: 14, h: 22, ax: BA[0], ay: 0, az: BA[2] }, { u: 1, a: 0, r: 14, h: 22, ax: USH[0], ay: 0, az: USH[2], dur: 0.9 }],
      sounds: [{ u: 0.05, type: 'lib:whoosh_5' }, { u: 0.15, type: 'lib:cash_3', gain: 0.5 }, { u: 0.6, type: 'lib:pop_2' }] } });
say('Y desde allá te manda audios de once minutos todos los días.', 'funny',
  { f: 1.2, direction: 'Back in the patio, Tomás alone at the table with the gourd, no termo. Music-note bubbles of a nagging voice swirl around his head non-stop; he goes dizzy. Label AUDIO DE NORMA · 11 MIN, then a counter of audios 0 → 365 with the label TODOS LOS DÍAS.',
    anim: patio({ people: [vos({ face: 'dizzy', look: 'cam' }, [{ u: 0.5, face: 'cry' }])], fx: [{ kind: 'notes', u0: 0, u1: 1, at: 'vos.head' }, { kind: 'stars', u0: 0.5, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.1, text: 'AUDIO DE NORMA · 11 MIN', at: 'vos.head', dy: -200 }],
      counter: { u0: 0.4, u1: 0.9, from: 0, to: 365, label: 'TODOS LOS DÍAS' },
      cam3: [{ u: 0, on: 'vos.head', a: -10, r: 2.6, h: 0.1, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.2, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:beep_1' }, { u: 0.4, type: 'lib:tik_tik_1' }, { u: 0.85, type: 'lib:bruh_1', gain: 0.6 }] }) });
say('Así que el primer mate, siempre para vos.', 'funny',
  { f: 1.4, direction: 'Rewind: tape lines and ◀◀ on screen, Norma is back next to the table smiling. Tomás pulls the first gourd back, drinks it himself, makes a bitter face, then grins. Label 1° MATE ✔ PARA VOS.',
    anim: patio({ rewind: { u0: 0, u1: 0.4 }, people: [vos({ face: 'happy', look: 'norma', R: 'norma.R' }, [{ u: 0.4, R: [45, -300], dur: 0.12 }, { u: 0.5, act: 'drink', face: 'sip', look: 'cam' }, { u: 0.75, act: null, face: 'proud' }]), norma({ face: 'happy', look: 'vos' })],
      labels: [{ u0: 0.6, text: '1° MATE ✔ PARA VOS', at: 'vos.head', dy: -190, big: true }],
      cam3: camTable(4.2), sounds: [{ u: 0.02, type: 'lib:tape_rewind_1' }, { u: 0.5, type: 'suck' }, { u: 0.75, type: 'lib:correct_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Tomás hands the second, perfect mate to Norma; she sips and smiles with hearts in her eyes, the red termo back on the table. Label 2° MATE · NORMA FELIZ. Slow push-in.',
    anim: patio({ people: [vos({ face: 'happy', look: 'cam', hold: null, R: [45, -260] }), norma({ hold: 'mate', act: 'drink', face: 'sip', look: 'vos' }, [{ u: 0.35, act: null, face: 'love', look: 'cam' }])],
      fx: [{ kind: 'sparkle', u0: 0.35, u1: 1, at: 'norma.head' }],
      labels: [{ u0: 0.35, text: '2° MATE · NORMA FELIZ', at: 'norma.head', dy: -190 }],
      cam3: camTable(4.0), sounds: [{ u: 0.35, type: 'lib:ding_2' }] }) });

const j = { id: ID, title: 'El primer mate a la suegra', thumb: { lines: ['NUNCA LE DES', 'EL 1° A TU SUEGRA'] },
  caption: '¿Sabías que si le das el primer mate a tu suegra, se ofende para siempre? 🧉👵\nSeguime para más datos de mate.', hashtags: ['#mate', '#suegra', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction from one etiquette mistake: the first (bitterest) mate goes to the mother-in-law; she is offended for ever, takes back her Christmas termo, moves to Ushuaia 3,000 km away and sends 11-minute audios every day; rewind: the first one is yours.',
    timeline: ['One sunny afternoon in the family patio; the map and the audio shot happen afterwards; the rewind returns to the first moment.'],
    objects: ['mate: Tomás -> Norma (2-3) -> back with Tomás after the rewind -> second mate to Norma (8)', 'red termo: with Norma in 4, gone in 6, back on the table in 8'],
    facts: ['By custom the cebador drinks the first mate: it is the bitterest and full of yerba dust.', 'Buenos Aires to Ushuaia is about 3,000 km by Ruta Nacional 3.'],
    places: { patio: 'family patio with a round table', mapa: 'Argentina as a raised map, Buenos Aires to Ushuaia' } },
  cast: { vos: 'Tomás', norma: 'suegra Doña Norma: grey bun, glasses, pink blouse, purple scarf, dark trousers' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
