// Generator for docs/sabias/2026-12-19/2026-12-19_lumilagro_abuela.json — "¿Sabías que…?" type "si", chain reaction:
// you drop grandma Chela's Lumilagro termo → the glass ampoule inside breaks and it rattles like a baby rattle → Chela hears it, she has had
// it since 1978 → she cries so much the patio floods up to the table → tears are salty and lukewarm, useless for mate → since that day she
// fills your mate with that. Facts kept true: Lumilagro termos have a glass vacuum ampoule inside; when it breaks, the termo rattles;
// tears are salty.
// Run: node docs/sabias/2026-12-19/b_lumilagro_abuela.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-19', ID = DAY + '_lumilagro_abuela';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), ABU = at(1.75, 215); const abuFace = +(Math.atan2(VOS.x - ABU.x, VOS.z - ABU.z) * 180 / Math.PI).toFixed(1);
const ROJO = '#d43a3a', GLASS = ['#e8f4fb', '#cfe6f2', '#ffffff', '#b9d6e6'];
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a', termo: ROJO },
  abu: { size: 'oldwoman', skin: '#f1cfae', hair: '#d9d9d9', hairStyle: 'bun', glasses: true, shirt: '#7a4a8a', dress: '#7a4a8a', pants: '#7a4a8a', termo: ROJO } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], termoColor: ROJO, face: 'happy', look: 'cam', ...k0 }, ...extra] });
const abu = (k0 = {}, extra = []) => ({ id: 'abu', look: look.abu, keys: [{ u: 0, px: ABU.x, pz: ABU.z, faceTo: 'vos', s: 560, face: 'smile', look: 'vos', ...k0 }, ...extra] });
const FLOOR = { x: +(VOS.x - 0.3).toFixed(3), z: +(VOS.z + 0.25).toFixed(3) };
const termoFloor = (k0 = {}, extra = []) => ({ id: 'termo', kind: 'termo', keys: [{ u: 0, px: FLOOR.x, py: 0, pz: FLOOR.z, rot: 1.5, color: ROJO, ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const pool = (u0, u1, h, hold = 1) => ({ kind: 'flood', u0, u1, hold, h, w: 8.4, d: 8.4, x: 0, z: 0 });
const camVos = (r = 2.5) => [{ u: 0, on: 'vos.head', a: -10, r, h: 0.05, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 1, r: r - 0.3, dur: 1 }];
const camAbu = (r = 2.8) => [{ u: 0, on: 'abu.head', a: abuFace, r, h: 0, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 1, r: r - 0.4, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si se te cae el termo Lumilagro de tu abuela Chela,', 'tense',
  { f: 1.1, direction: 'Family patio in the sun: Tomás (short dark hair, light blue shirt) sits at the round table, gourd in the right hand, grandma\'s red Lumilagro termo in the left. Label TERMO LUMILAGRO · DE LA ABUELA over the termo. The termo slips out of his hand.',
    anim: patio({ people: [vos({ face: 'happy' }, [{ u: 0.55, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'shock', look: null }])],
      props: [termoFloor({ hide: true }, [{ u: 0.55, hide: false, py: 0.55, rot: 0 }, { u: 0.75, py: 0, rot: 1.5, dur: 0.18 }])],
      labels: [{ u0: 0.15, u1: 0.55, text: 'TERMO LUMILAGRO', at: 'vos.spout', dy: -80 }],
      cam3: [{ u: 0, a: -5, r: 3.6, h: 1.2, ax: VOS.x, ay: 0.6, az: VOS.z, shot: 'full' }, { u: 1, r: 3.1, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:pop_1' }, { u: 0.55, type: 'whoosh' }, { u: 0.75, type: 'lib:metal_pipe_1', gain: 0.6 }] }) });
say('ella llora tanto que se inunda el patio?', 'surprised',
  { f: 1.1, direction: 'Wide: grandma Chela (grey bun, glasses, purple dress) stands by the table and bursts into tears, two fountains of tears; the brick patio fills with water around Tomás\' chair. Label SE INUNDA EL PATIO.',
    anim: patio({ people: [vos({ hold: 'mate', R: [45, -300], L: [-45, -235], face: 'worried', look: 'abu' }), abu({ face: 'cry', look: 'cam' })], props: [termoFloor()],
      fx: [{ kind: 'drops', u0: 0, u1: 1, at: 'abu.head', n: 10, color: '#8fd0ff', size: 0.03, fall: 140 }, pool(0.1, 0.9, 0.35)],
      labels: [{ u0: 0.4, text: 'SE INUNDA EL PATIO', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: 0, r: 7, h: 3, ax: -0.3, ay: 0.6, az: -0.9, shot: 'wide' }, { u: 1, r: 6.2, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:disappointed_1', gain: 0.6 }, { u: 0.3, type: 'pour' }] }) });
say('Porque adentro tiene una ampolla de vidrio, y cuando se rompe, el termo suena como un sonajero.', 'funny',
  { f: 1.1, direction: 'Rewind a second: Tomás has picked the red termo up again; X-ray insert: inside it a silver glass ampoule cracks, glass splinters burst out of the spout. Label AMPOLLA DE VIDRIO.',
    anim: patio({ people: [vos({ face: 'worried', look: null })],
      fx: [{ kind: 'burst', u0: 0.3, u1: 1, at: 'vos.spout', n: 16, speed: 0.6, secs: 0.9, colors: GLASS, dir: [0, 1, 0.3] }],
      labels: [{ u0: 0.25, text: 'AMPOLLA DE VIDRIO', at: 'vos.spout', dy: -90 }],
      cam3: [{ u: 0, on: 'vos.spout', a: -12, r: 1.8, h: 0.2, ax: 0, ay: 0, az: 0, shot: 'insert' }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.3, type: 'lib:glass_crack_1', gain: 0.8 }] }) },
  { f: 1.2, direction: 'Close on Tomás: he shakes the termo next to his ear, it rattles, CHIC CHIC CHIC, glass shards tinkle inside. His face drops: guilty. Label CHIC CHIC CHIC bounces over the termo.',
    anim: patio({ people: [vos({ face: 'confused', look: 'vos.spout', hshake: 1 }, [{ u: 0.6, face: 'scared', look: 'cam', hshake: 0 }])],
      fx: [{ kind: 'sparkle', u0: 0.1, u1: 0.6, at: 'vos.spout', size: 0.07 }],
      labels: [{ u0: 0.1, text: 'CHIC CHIC CHIC', at: 'vos.spout', dy: -90, big: true }],
      cam3: camVos(2.6), sounds: [{ u: 0.1, type: 'shake' }, { u: 0.3, type: 'shake' }, { u: 0.5, type: 'shake' }, { u: 0.65, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
say('Chela lo tiene desde mil novecientos setenta y ocho.', 'tense',
  { f: 1, direction: 'Close on grandma Chela by the table: she hears the rattle, her smile freezes, her eyes go wide behind her glasses. Label DESDE 1978 pops in beside her head. Slow push-in.',
    anim: patio({ people: [vos({ face: 'scared', look: 'abu' }), abu({ face: 'smile', look: 'vos' }, [{ u: 0.3, face: 'shock' }])],
      labels: [{ u0: 0.35, text: 'DESDE 1978', at: 'abu.head', dy: -190, big: true }],
      cam3: camAbu(3.0), sounds: [{ u: 0.3, type: 'lib:record_scratch_1', gain: 0.8 }, { u: 0.4, type: 'lib:vine_boom_1', gain: 0.6 }] }) });
say('Las lágrimas llegan hasta la mesa, saladas y tibias.', 'sad',
  { f: 1.1, direction: 'Wide, low: Chela cries two arcs of tears, the water in the patio rises to the tabletop, the dog paddles by, the red termo floats. Labels SALADAS and TIBIAS pop in over the water.',
    anim: patio({ people: [vos({ hold: 'mate', R: [45, -300], L: [-45, -235], face: 'scared', look: 'abu' }), abu({ face: 'cry', look: 'cam' })], props: [termoFloor({ py: 0.55 })], dogUp: 0.5,
      fx: [{ kind: 'drops', u0: 0, u1: 1, at: 'abu.head', n: 12, color: '#8fd0ff', size: 0.03, fall: 140 }, pool(0, 0.8, 0.7)],
      labels: [{ u0: 0.3, text: 'SALADAS', xy: [380, 1150] }, { u0: 0.55, text: 'TIBIAS', xy: [680, 1150] }],
      cam3: [{ u: 0, a: 15, r: 6, h: 1.4, ax: -0.3, ay: 0.7, az: -0.9, shot: 'wide' }, { u: 1, a: 8, r: 5.4, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:bubble_1' }, { u: 0.3, type: 'lib:pop_1' }, { u: 0.55, type: 'lib:pop_2' }] }) },
  { f: 0.9, direction: 'Insert: Tomás dips his gourd into the water and sips. His face twists: disgusted, tongue out. Label PARA EL MATE ✖.',
    anim: patio({ people: [vos({ hold: 'mate', R: [45, -300], L: [-45, -235], face: 'sip', act: 'drink', look: 'center' }, [{ u: 0.4, act: null, face: 'disgusted', jump: 0.03 }])], dogUp: 0.5,
      fx: [pool(0, 0.01, 0.7)],
      labels: [{ u0: 0.45, text: 'PARA EL MATE ✖', at: 'vos.head', dy: -160, big: true }],
      cam3: camVos(2.3), sounds: [{ u: 0.4, type: 'lib:faah_1', gain: 0.7 }] }) });
say('Y desde ese día, te ceba con eso.', 'funny',
  { f: 1.3, direction: 'Two shot: Chela, eyes still red and wet, holds out a freshly cebado mate to Tomás with a sly little smile; he takes it with a forced smile, sweating. Label AGUA DE LÁGRIMAS on the gourd. Quick push-in on his face for the punch.',
    anim: patio({ people: [vos({ hold: null, L: [-45, -235], R: [45, -260], face: 'worried', look: 'abu' }, [{ u: 0.45, hold: 'mate', R: [45, -300], face: 'smile', look: 'cam' }]), abu({ hold: 'mate', pose: 'give', face: 'sly', look: 'vos' }, [{ u: 0.45, hold: null, pose: 'hip', look: 'cam' }])],
      fx: [{ kind: 'sweat', u0: 0.5, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.5, text: 'AGUA DE LÁGRIMAS', at: 'vos.mate', dy: -160 }],
      cam3: [{ u: 0, on: 'abu.head', shot: 'two', a: abuFace - 15 }, { u: 0.55, on: 'vos.head', a: -10, r: 2.4, h: 0.05, ax: 0, ay: -0.15, az: 0, shot: 'close', dur: 0.25 }],
      sounds: [{ u: 0.45, type: 'lib:pop_1' }, { u: 0.6, type: 'lib:bruh_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide patio: Chela pours water from a new red termo into Tomás\' gourd with a sly smile, he sips with a frozen smile; the broken Lumilagro lies on the bricks between them like a trophy. Slow pull back.',
    anim: patio({ people: [vos({ hold: 'mate', R: [45, -300], L: [-45, -235], face: 'smile', look: 'cam' }, [{ u: 0.5, act: 'drink', face: 'sip' }]), abu({ hold: 'termo', face: 'sly', look: 'cam' })], props: [termoFloor()],
      labels: [{ u0: 0.1, text: 'LUMILAGRO · Q.E.P.D.', at: [FLOOR.x, 0.35, FLOOR.z] }],
      cam3: [{ u: 0, a: -5, r: 4.4, h: 1.5, ax: -0.3, ay: 0.7, az: -0.8, shot: 'full' }, { u: 1, r: 5.4, h: 2, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:undertaker_bell_1', gain: 0.5 }, { u: 0.5, type: 'suck' }] }) });

const j = { id: ID, title: 'El Lumilagro de la abuela', thumb: { lines: ['EL TERMO', 'DE LA ABUELA'] },
  caption: '¿Sabías que si se te cae el termo Lumilagro de tu abuela, llora tanto que se inunda el patio? 🧉😭\nSeguime para más datos de mate.', hashtags: ['#mate', '#termo', '#abuela', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction from one drop: grandma Chela\'s red Lumilagro termo falls, its glass ampoule breaks and it rattles; she has had it since 1978 and cries until the patio floods to the table; the tears are salty and lukewarm, useless for mate; since then she ceba your mate with them.',
    timeline: ['One sunny afternoon in the family patio, one continuous moment (shot 3a is a short look back at the termo before it rattles).'],
    links: ['1 the termo falls -> 2 grandma cries, the patio floods', '2 -> 3 why: the glass ampoule breaks and rattles', '3 -> 4 she has had it since 1978', '4 -> 5 the tears reach the table; he tastes them', '5 -> 6 punchline: she now ceba his mate with them', '6 -> 7 call to action'],
    objects: ['termo (red Lumilagro): Tomás\' left hand -> on the floor (1) -> back in his hand to show the ampoule and rattle (3) -> floats (5a) -> on the floor (7)', 'mate: Tomás\' right hand; handed over by Chela in 6', 'water: rises in 2 and 5, gone by 6 (it is later)'],
    facts: ['Lumilagro termos have a glass vacuum ampoule inside.', 'When the ampoule breaks, the termo rattles when shaken.', 'Tears are salty.'],
    places: { patio: 'family patio with brick floor, round table, a dog; it floods with grandma\'s tears' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers', abu: 'abuela Chela, about 80, grey bun, glasses, purple dress' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
