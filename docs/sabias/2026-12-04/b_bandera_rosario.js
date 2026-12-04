// Generator for docs/sabias/2026-12-04/2026-12-04_bandera_rosario.json — "¿Sabías que…?" type "si", over-specific conditions with ticks plus a chain:
// you are from Rosario ✔, you serve with water from the Paraná ✔, it is 20 June, Día de la Bandera ✔ → the mate comes out sky-blue and white,
// the bombilla rises like a flagpole, the whole neighbourhood stands up and sings "Aurora"... and while they salute, tío Coco drinks your mate.
// Facts kept true: Rosario lies on the Paraná river (brown water); 20 June is Día de la Bandera in Argentina, centred on the Monumento a la Bandera in Rosario;
// "Aurora" ("Alta en el cielo") is the song sung when the flag is raised.
// Run: node docs/sabias/2026-12-04/b_bandera_rosario.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-04', ID = DAY + '_bandera_rosario';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), TIO = at(1.75, 215), VEC = at(1.75, 118);
const faceTo = (A, B) => +(Math.atan2(B.x - A.x, B.z - A.z) * 180 / Math.PI).toFixed(1);
const tioFace = faceTo(TIO, VOS);
const CEL = '#74acdf', BLANCO = '#ffffff', SOL = '#f6b40e', PARANA = '#b08a5a';
const look = { flor: { skin: '#f3d0b0', hair: '#6b3e1e', hairStyle: 'ponytail', shirt: '#74acdf', pants: '#f2f2f2' },
  tio: { skin: '#e9b98f', hair: '#4a3a2e', hairStyle: 'short', mustache: true, hat: 'cap', hatColor: '#1d3f8f', shirt: '#f2ece0', pants: '#3a3a4a' },
  vecina: { skin: '#f1c9a5', hair: '#d9d9d9', hairStyle: 'bun', glasses: true, shirt: '#c0392b', pants: '#3a3a4a' } };
const flor = (k0 = {}, extra = []) => ({ id: 'flor', look: look.flor, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const tio = (k0 = {}, extra = []) => ({ id: 'tio', look: look.tio, keys: [{ u: 0, px: TIO.x, pz: TIO.z, faceTo: 'flor', s: 560, L: [-60, -240], R: [60, -240], face: 'happy', look: 'flor', ...k0 }, ...extra] });
const vecina = (k0 = {}, extra = []) => ({ id: 'vecina', look: look.vecina, keys: [{ u: 0, px: VEC.x, pz: VEC.z, faceTo: 'flor', s: 520, L: [-60, -240], R: [60, -240], face: 'happy', look: 'flor', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const camTable = (r = 4.6) => [{ u: 0, a: -8, r, h: 1.7, ax: -0.2, ay: 0.7, az: -0.6 }, { u: 1, r: r - 0.6, dur: 1 }];
const flag = (u0, u1, n = 60, at = 'flor.mate') => ({ kind: 'burst', u0, u1, at, n, speed: 0.9, secs: 1.5, colors: [CEL, BLANCO, CEL, BLANCO, SOL], dir: [0, 1.4, 0.2] });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si sos de Rosario,', 'neutral',
  { f: 1, direction: 'Family patio on a sunny winter morning: Flor (brown ponytail, sky-blue shirt) sits at the round table with her termo and gourd and smiles at the camera. Tío Coco (moustache, blue cap) and the neighbour doña Elsa (grey bun, glasses, red blouse) stand around the table. Label ROSARIO ✔ over Flor.',
    anim: patio({ people: [flor(), tio({ look: 'cam' }), vecina({ look: 'cam' })], labels: [{ u0: 0.3, text: 'ROSARIO ✔', at: 'flor.head', dy: -190, big: true }],
      cam3: camTable(4.8), sounds: [{ u: 0.3, type: 'lib:correct_1', gain: 0.6 }] }) });
say('cebás con agua del Paraná', 'tense',
  { f: 1.1, direction: 'Close on the gourd: Flor tips the termo and a thick brown stream of river water pours into the mate. Label AGUA DEL PARANÁ ✔ at the spout. Tío Coco leans in, curious.',
    anim: patio({ people: [flor({ face: 'proud', look: 'center' }, [{ u: 0.1, pour: 0.6, dur: 0.12 }, { u: 0.9, pour: 0, dur: 0.1 }]), tio({ face: 'confused' }), vecina()],
      fx: [{ kind: 'stream', u0: 0.15, u1: 0.9, at: 'flor.spout', to: 'flor.mate', color: PARANA, w: 8 }],
      labels: [{ u0: 0.3, text: 'AGUA DEL PARANÁ ✔', at: 'flor.spout', dy: -80, big: true }],
      cam3: [{ u: 0, on: 'flor.mate', a: 10, r: 1.9, h: 0.3, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.15, type: 'pour' }, { u: 0.3, type: 'lib:correct_1', gain: 0.6 }] }) });
say('y es veinte de junio, Día de la Bandera,', 'tense',
  { f: 1.2, direction: 'Wide on the patio from above, the three of them around the table. Two labels pop in one after the other over the scene: 20 DE JUNIO ✔ and DÍA DE LA BANDERA ✔. Doña Elsa claps her hands together, Tío Coco straightens up. Camera slowly rises.',
    anim: patio({ people: [flor({ face: 'happy', look: 'cam' }), tio({ face: 'proud', look: 'cam' }), vecina({ face: 'happy', look: 'cam' }, [{ u: 0.5, L: 'vecina.R', R: 'vecina.L', dur: 0.15 }])],
      labels: [{ u0: 0.15, text: '20 DE JUNIO ✔', xy: [520, 620], big: true }, { u0: 0.5, text: 'DÍA DE LA BANDERA ✔', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: -8, r: 5, h: 2.4, ax: -0.2, ay: 0.7, az: -0.6 }, { u: 1, r: 6, h: 3.6, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:correct_1', gain: 0.6 }, { u: 0.5, type: 'lib:correct_1', gain: 0.6 }] }) });
say('el mate te sale celeste y blanco?', 'surprised',
  { f: 1.2, direction: 'Extreme close on the gourd: the brown water bubbles, then a fountain of sky-blue and white flakes with a few golden sparks (the Sol de Mayo) rises out of the mate, a sparkle on top. Flor stares at it, starstruck. Label CELESTE Y BLANCO.',
    anim: patio({ people: [flor({ face: 'surprised', look: 'center' }, [{ u: 0.35, face: 'starstruck' }]), tio({ face: 'shock' }), vecina({ face: 'shock' })],
      fx: [{ kind: 'bubbles', u0: 0, u1: 0.4, at: 'flor.mate', n: 5, r: 8, rise: 120, speed: 1 }, flag(0.25, 1, 70), { kind: 'sparkle', u0: 0.4, u1: 0.95, at: 'flor.mate' }],
      labels: [{ u0: 0.35, text: 'CELESTE Y BLANCO', at: 'flor.mate', dy: -180, big: true }],
      cam3: [{ u: 0, on: 'flor.mate', a: -12, r: 1.8, h: 0.3, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:bubble_1' }, { u: 0.3, type: 'lib:magical_healing_1', gain: 0.7 }] }) });
say('La bombilla sube como un mástil,', 'excited',
  { f: 1, direction: 'The bombilla slides out of the gourd and rises slowly and solemnly straight up into the sky like a flagpole, a trail of sky-blue and white behind it. Everybody looks up. Label MÁSTIL.',
    anim: patio({ people: [flor({ face: 'proud', look: null }, [{ u: 0.1, mateNoBomb: true }]), tio({ face: 'surprised', look: null }), vecina({ face: 'surprised', look: null })],
      fx: [{ kind: 'rocket', u0: 0.1, u1: 1, at: 'flor.mate', h: 6 }, flag(0.1, 1, 30)],
      labels: [{ u0: 0.3, text: 'MÁSTIL', xy: [520, 600], big: true }],
      cam3: [{ u: 0, a: -8, r: 4.6, h: 1.2, ax: -0.2, ay: 1.0, az: -0.6 }, { u: 1, ay: 4.5, h: 2.0, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:riser_1', gain: 0.7 }] }) });
say('y todo el barrio se para a cantar Aurora.', 'funny',
  { f: 1.4, direction: 'Tío Coco and doña Elsa stand to attention and salute, hands to their foreheads, singing with proud faces; music notes float up from their heads. Flor sits stiff and salutes too, the gourd still in her other hand. Label ♪ ALTA EN EL CIELO ♪.',
    anim: patio({ people: [flor({ face: 'proud', look: 'cam', hold: 'mate', mateNoBomb: true, L: 'flor.head' }), tio({ face: 'proud', look: 'cam', R: 'tio.head' }), vecina({ face: 'proud', look: 'cam', R: 'vecina.head' })],
      fx: [{ kind: 'notes', u0: 0, u1: 1, at: 'tio.head' }, { kind: 'notes', u0: 0.1, u1: 1, at: 'vecina.head' }, flag(0, 1, 20)],
      labels: [{ u0: 0.2, text: '♪ ALTA EN EL CIELO ♪', xy: [520, 600], big: true }],
      cam3: camTable(4.4), sounds: [{ u: 0.05, type: 'lib:party_horn_1', gain: 0.5 }, { u: 0.3, type: 'lib:ding_2' }] }) });
say('Y mientras todos saludan, tu tío Coco se toma tu mate.', 'funny',
  { f: 1.4, direction: 'Close on Tío Coco: while Flor and Elsa keep saluting with their eyes on the sky, Coco slips the gourd out of Flor\'s hand and drinks it with a sly face. Label TÍO COCO, then Flor\'s head snaps round, outraged. Record scratch.',
    anim: patio({ people: [flor({ face: 'proud', look: 'cam', hold: 'mate', mateNoBomb: true, L: 'flor.head' }, [{ u: 0.3, hold: null, R: [60, -260], dur: 0.1 }, { u: 0.65, look: 'tio', face: 'outraged' }]),
      tio({ face: 'sly', look: 'flor', R: 'flor.mate' }, [{ u: 0.3, hold: 'mate', R: [60, -240], dur: 0.12, mateNoBomb: true }, { u: 0.4, act: 'drink', face: 'sip', look: 'cam' }]), vecina({ face: 'proud', look: 'cam', R: 'vecina.head' })],
      fx: [{ kind: 'notes', u0: 0, u1: 1, at: 'vecina.head' }],
      labels: [{ u0: 0.15, text: 'TÍO COCO', at: 'tio.head', dy: -190 }],
      cam3: [{ u: 0, on: 'tio.head', a: tioFace + 25, r: 3.4, h: -0.2, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.4, type: 'suck' }, { u: 0.65, type: 'lib:record_scratch_1', gain: 0.8 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1.1, direction: 'Wide on the table: Coco keeps sipping with a sly smile, Elsa still saluting, Flor with empty hands and an angry face. The four ticks stacked on the side: ROSARIO ✔, AGUA DEL PARANÁ ✔, 20 DE JUNIO ✔, SIN MATE. Slow push-in.',
    anim: patio({ people: [flor({ hold: null, face: 'angry', look: 'cam', R: [60, -260] }), tio({ hold: 'mate', mateNoBomb: true, act: 'drink', face: 'sip', look: 'cam' }), vecina({ face: 'proud', look: 'cam', R: 'vecina.head' })],
      labels: [{ u0: 0.05, text: 'ROSARIO ✔', xy: [520, 520] }, { u0: 0.12, text: 'AGUA DEL PARANÁ ✔', xy: [520, 620] }, { u0: 0.19, text: '20 DE JUNIO ✔', xy: [520, 720] }, { u0: 0.3, text: 'SIN MATE', xy: [520, 840], big: true }],
      cam3: camTable(4.8), sounds: [{ u: 0.3, type: 'lib:vine_boom_1', gain: 0.7 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Mate patrio en Rosario', thumb: { lines: ['ROSARIO + 20 DE JUNIO', 'MATE CELESTE Y BLANCO'] },
  caption: '¿Sabías que si sos de Rosario, cebás con agua del Paraná y es veinte de junio, Día de la Bandera, el mate te sale celeste y blanco? 🧉🇦🇷\nSeguime para más datos de mate.', hashtags: ['#mate', '#rosario', '#diadelabandera', '#humor', '#sabiasque'],
  story: { logline: 'An over-specific "did you know": Rosario ✔, Paraná water ✔, 20 June Día de la Bandera ✔, so the mate comes out sky-blue and white, the bombilla rises like a flagpole, everyone sings Aurora, and while they salute Tío Coco drinks her mate.',
    timeline: ['One sunny 20 June morning in the patio, one continuous moment.'],
    links: ['1-3 three conditions, each with a tick', '3 -> 4 the mate turns sky-blue and white', '4 -> 5 the bombilla rises like a flagpole', '5 -> 6 everyone salutes and sings', '6 -> 7 while they salute, Coco takes the gourd', '7 -> 8 result and call to action'],
    objects: ['termo + mate: Flor until 6 (bombilla gone from 5)', 'mate: taken by Tío Coco in 7, he keeps it in 8'],
    facts: ['Rosario lies on the Paraná river, whose water is brown with sediment.', '20 June is Día de la Bandera in Argentina; the national flag monument is in Rosario.', '"Aurora" ("Alta en el cielo") is sung when the flag is raised.'],
    places: { patio: 'family patio with a round table, sunny morning' } },
  cast: { flor: 'Flor, rosarina, about 25: brown ponytail, sky-blue shirt, white trousers', tio: 'Tío Coco: moustache, blue cap, cream shirt', vecina: 'doña Elsa, the neighbour: grey bun, glasses, red blouse' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
