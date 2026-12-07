// Generator for docs/sabias/2026-12-07/2026-12-07_abuela_testamento.json — "¿Sabías que…?" type "si", a family chain reaction:
// you tell grandma Nélida her mate is "lavado" (the yerba has lost its taste), she turns red with rage, tears up her will,
// leaves the house in Villa Crespo to the dog and leaves you only the bombilla.
// Fact kept true: "mate lavado" is the rioplatense word for a mate whose yerba has lost its flavour after many cebadas.
// Run: node docs/sabias/2026-12-07/b_abuela_testamento.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-07', SLUG = 'abuela_testamento', ID = `${DAY}_${SLUG}`;
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), ABU = at(1.6, 210); const abuFace = +(Math.atan2(VOS.x - ABU.x, VOS.z - ABU.z) * 180 / Math.PI).toFixed(1);
const DOG = [1.8, 0.5, 1.2];
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  abu: { skin: '#f1cfb4', hair: '#d9d9d9', hairStyle: 'bun', glasses: true, shirt: '#b48ad6', pants: '#5a4a6a', size: 'oldwoman' } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', face: 'happy', look: 'cam', ...k0 }, ...extra] });
const abu = (k0 = {}, extra = []) => ({ id: 'abu', look: look.abu, keys: [{ u: 0, px: ABU.x, pz: ABU.z, faceTo: 'vos', s: 500, hold: 'termo', face: 'proud', look: 'vos', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const two = (r = 4.2) => [{ u: 0, a: -8, r, h: 1.5, ax: -0.4, ay: 0.7, az: -0.9 }, { u: 1, r: r - 0.5, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si le decís a tu abuela Nélida', 'neutral',
  { f: 1.1, direction: 'Sunny family patio, round table. Tomás (short dark hair, light blue shirt) sits with his gourd. Grandma Nélida, small, grey bun, glasses, lilac blouse, stands next to him and pours from her termo into his mate, very proud. Label ABUELA NÉLIDA over her. The dog sleeps by the wall. Camera front, slow push-in.',
    anim: patio({ people: [vos({ look: 'abu' }), abu({}, [{ u: 0.15, pour: 0.6, dur: 0.15 }, { u: 0.8, pour: 0, dur: 0.1, look: 'cam', face: 'happy' }])],
      fx: [{ kind: 'stream', u0: 0.25, u1: 0.8, at: 'abu.spout', to: 'vos.mate', color: '#cfeeff', w: 6 }],
      labels: [{ u0: 0.3, text: 'ABUELA NÉLIDA', at: 'abu.head', dy: -170 }],
      cam3: two(4.4), sounds: [{ u: 0.25, type: 'pour' }, { u: 0.3, type: 'lib:pop_1' }] }) });
say('que su mate está lavado,', 'tense',
  { f: 1, direction: 'Close on Tomás: he sips, makes a disgusted face and says it to the camera, talking with his free hand. Label MATE LAVADO pops over the gourd.',
    anim: patio({ people: [vos({ act: 'drink', face: 'sip', look: 'center' }, [{ u: 0.35, act: null, face: 'disgusted', look: 'cam', talk: true }]), abu({ face: 'happy' })],
      labels: [{ u0: 0.45, text: 'MATE LAVADO', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0, ax: 0, ay: -0.2, az: 0 }, { u: 1, r: 2.3, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.45, type: 'lib:record_scratch_1', gain: 0.7 }] }) });
say('ella se pone roja de furia', 'tense',
  { f: 1, direction: 'Push-in on Nélida\'s face: her smile drops, she turns red with a throbbing vein, dark smoke rises from her bun, her glasses shake. Small camera shake.',
    anim: patio({ people: [vos({ face: 'worried', look: 'abu' }), abu({ face: 'shock', look: 'vos' }, [{ u: 0.3, face: 'rage', hshake: 1 }])],
      fx: [{ kind: 'smoke', u0: 0.35, u1: 1, at: 'abu.head', size: 0.3 }], shake: [{ u0: 0.3, u1: 0.6, a: 3 }],
      cam3: [{ u: 0, on: 'abu.head', a: abuFace + 20, r: 3.2, h: -0.1, ax: 0, ay: -0.15, az: 0 }, { u: 0.3, r: 2.4, dur: 0.25 }],
      sounds: [{ u: 0.3, type: 'lib:hells_kitchen_suspense_1', gain: 0.7 }] }) });
say('y te saca del testamento?', 'surprised',
  { f: 1.1, direction: 'Two-shot: Nélida throws both arms up and a cloud of white paper scraps flies over the table — the will, torn to pieces. Label TESTAMENTO, then TOMÁS ✘ in big. Tomás frozen with the gourd.',
    anim: patio({ people: [vos({ face: 'shock', look: 'abu' }), abu({ hold: null, pose: 'arms_up', face: 'rage', look: 'vos' })],
      fx: [{ kind: 'burst', u0: 0.15, u1: 1, at: 'abu.R', n: 60, speed: 1.4, secs: 1.6, colors: ['#ffffff', '#f2ece0', '#e6e0d0'], dir: [-0.5, 1.2, 0.4] }],
      labels: [{ u0: 0.15, text: 'TESTAMENTO', at: 'abu.head', dy: -200 }, { u0: 0.5, text: 'TOMÁS ✘', xy: [520, 760], big: true }],
      cam3: two(4.0), sounds: [{ u: 0.15, type: 'lib:glass_crack_1', gain: 0.4 }, { u: 0.2, type: 'rustle' }, { u: 0.5, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
say('Porque el mate lavado ya no tiene gusto, y eso a la abuela no se le dice.', 'neutral',
  { f: 1, direction: 'Close on the gourd: pale, washed-out yerba, a sad little bubble. Label LAVADO = SIN GUSTO.',
    anim: patio({ people: [vos({ face: 'worried', look: null }), abu({ hold: null, face: 'angry', look: 'vos' })], fx: [{ kind: 'bubbles', u0: 0.1, u1: 1, at: 'vos.mate', n: 2, r: 6, rise: 60, speed: 0.4 }],
      labels: [{ u0: 0.2, text: 'LAVADO = SIN GUSTO', at: 'vos.mate', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.mate', a: 10, r: 1.7, h: 0.3, ax: 0, ay: 0.15, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:pop_2' }] }) },
  { f: 0.9, direction: 'Tomás puts his free hand over his face: facepalm. Nélida stands with her arms crossed behind him, furious. Label REGLA Nº 1.',
    anim: patio({ people: [vos({ pose: 'facepalm', face: 'sad', look: 'cam' }), abu({ hold: null, pose: 'hip', face: 'angry', look: 'vos' })],
      labels: [{ u0: 0.25, text: 'REGLA Nº 1', xy: [520, 620] }],
      cam3: two(3.8), sounds: [{ u: 0.25, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
say('La casa de Villa Crespo se la deja al perro,', 'excited',
  { f: 1.1, direction: 'Nélida points at the dog lying by the patio wall; the dog lifts its head, sparkles around it. Label CASA DE VILLA CRESPO, then HEREDERO: EL PERRO. Camera moves from the two to the dog.',
    anim: patio({ people: [vos({ face: 'shock', look: null }), abu({ hold: null, pose: 'point', face: 'proud', look: 'cam' })], dogUp: 0.3,
      fx: [{ kind: 'sparkle', u0: 0.35, u1: 1, at: DOG }],
      labels: [{ u0: 0.1, text: 'CASA DE VILLA CRESPO', xy: [520, 560] }, { u0: 0.45, text: 'HEREDERO: EL PERRO', at: DOG, dy: -120, big: true }],
      cam3: [{ u: 0, a: -5, r: 4.4, h: 1.5, ax: -0.2, ay: 0.7, az: -0.5 }, { u: 1, a: 10, r: 3.6, h: 1.4, ax: 1.4, ay: 0.4, az: 1.0, dur: 0.8 }],
      sounds: [{ u: 0.1, type: 'lib:cash_1', gain: 0.6 }, { u: 0.45, type: 'lib:party_horn_1', gain: 0.6 }] }) });
say('y a vos te deja solamente la bombilla.', 'sad',
  { f: 1.1, direction: 'Nélida pulls the bombilla out of Tomás\' gourd and hands it to him with a dry smile. Label HERENCIA: 1 BOMBILLA. Tomás bursts into tears.',
    anim: patio({ people: [vos({ face: 'shock', look: 'abu' }, [{ u: 0.3, mateNoBomb: true }, { u: 0.5, face: 'cry', look: 'cam' }]), abu({ hold: null, pose: 'give', face: 'sly', look: 'vos' })],
      fx: [{ kind: 'sparkle', u0: 0.3, u1: 0.7, at: 'abu.R' }],
      labels: [{ u0: 0.35, text: 'HERENCIA: 1 BOMBILLA', xy: [520, 620], big: true }],
      cam3: [{ u: 0, a: -6, r: 3.2, h: 0.8, ax: -0.3, ay: 0.8, az: -0.8 }, { u: 0.5, on: 'vos.head', a: 0, r: 2.4, h: 0, ax: 0, ay: -0.2, az: 0, dur: 0.25 }],
      sounds: [{ u: 0.3, type: 'lib:metal_pipe_1', gain: 0.4 }, { u: 0.5, type: 'lib:disappointed_1', gain: 0.7 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1.1, direction: 'Wide patio: Tomás cries at the table with an empty gourd; Nélida beams with heart eyes at the dog, who lifts its head happily. Labels HEREDERO: EL PERRO and TOMÁS: 1 BOMBILLA. Slow pull back.',
    anim: patio({ people: [vos({ face: 'cry', look: 'cam', mateNoBomb: true, mateEmpty: true }), abu({ face: 'love', look: 'cam' })], dogUp: 0,
      fx: [{ kind: 'sparkle', u0: 0, u1: 1, at: DOG }],
      labels: [{ u0: 0.05, text: 'HEREDERO: EL PERRO', at: DOG, dy: -120 }, { u0: 0.15, text: 'TOMÁS: 1 BOMBILLA', at: 'vos.head', dy: -170 }],
      cam3: [{ u: 0, a: 5, r: 4.2, h: 1.6, ax: 0.2, ay: 0.6, az: -0.2 }, { u: 1, r: 5.0, h: 2.0, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'El mate lavado de la abuela', thumb: { lines: ['NUNCA LE DIGAS', 'MATE LAVADO'] },
  caption: '¿Sabías que si le decís a tu abuela Nélida que su mate está lavado, te saca del testamento? 🧉👵\nSeguime para más datos de mate.', hashtags: ['#mate', '#abuela', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'One forbidden sentence: telling grandma her mate is "lavado" makes her furious; she tears up the will, leaves the Villa Crespo house to the dog and leaves you only the bombilla.',
    timeline: ['One sunny afternoon on the family patio, one continuous moment.'],
    objects: ['mate: Tomás\' right hand; bombilla taken in 7', 'termo: Nélida\'s hand in 1-3, put away from 4', 'will: torn to scraps in 4'],
    facts: ['"Mate lavado" means a mate whose yerba has lost its flavour after many cebadas.'],
    places: { patio: 'family patio with a round table and the dog by the wall' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt', abu: 'abuela Nélida: small old woman, grey bun, glasses, lilac blouse' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
