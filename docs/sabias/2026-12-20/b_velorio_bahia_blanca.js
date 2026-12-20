// Generator for docs/sabias/2026-12-20/2026-12-20_velorio_bahia_blanca.json — "¿Sabías que…?" type "si", over-specific chain:
// at Don Osvaldo's wake in Bahía Blanca the mate round skips him → he gets up to claim his mate → tía Marta faints →
// he drinks the whole mate, slurping → says it is lavado and dies again.
// Facts kept true: the mate round goes from one to the next and comes back to the cebador; the end-of-gourd slurp ("ruidito") is real.
// Run: node docs/sabias/2026-12-20/b_velorio_bahia_blanca.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-20', ID = DAY + '_velorio_bahia_blanca';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), MAR = at(1.75, 215), OSV = at(1.7, 130);
const face = (A, B) => +(Math.atan2(B.x - A.x, B.z - A.z) * 180 / Math.PI).toFixed(1);
const marFace = face(MAR, VOS), osvFace = face(OSV, VOS);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#2b2b2b', pants: '#2b2b2b' },
  mar: { size: 'woman', skin: '#f1cfae', hair: '#5a3a22', hairStyle: 'bun', shirt: '#1f1f2a', dress: '#1f1f2a', pants: '#1f1f2a', termo: '#2f9e44' },
  osv: { size: 'old', skin: '#e9c6a6', hair: '#e2e2e2', hairStyle: 'short', mustache: true, glasses: true, shirt: '#4a4f5a', pants: '#4a4f5a', scarf: '#ffffff' } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'sad', look: 'cam', ...k0 }, ...extra] });
const mar = (k0 = {}, extra = []) => ({ id: 'mar', look: look.mar, keys: [{ u: 0, px: MAR.x, pz: MAR.z, faceTo: 'vos', s: 560, hold: 'termo', face: 'cry', look: 'vos', ...k0 }, ...extra] });
const osv = (k0 = {}, extra = []) => ({ id: 'osv', look: look.osv, keys: [{ u: 0, px: OSV.x, pz: OSV.z, faceTo: 'vos', s: 560, lean: 1.5, face: 'derp', look: null, ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const camWide = (r = 6.4) => [{ u: 0, a: 0, r, h: 2.8, ax: -0.1, ay: 0.6, az: -0.9, shot: 'wide' }, { u: 1, r: r - 0.7, dur: 1 }];
const camHead = (id, a, r = 2.6) => [{ u: 0, on: id + '.head', a, r, h: 0, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 1, r: r - 0.35, dur: 1 }];
const camFloor = (r = 3.4) => [{ u: 0, a: osvFace - 15, r, h: 2.2, ax: OSV.x, ay: 0.3, az: OSV.z, shot: 'full' }, { u: 1, r: r - 0.5, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si en el velorio de Don Osvaldo, en Bahía Blanca,', 'tense',
  { f: 1.2, direction: 'Wide family patio in the afternoon, a wake: everybody in black. Don Osvaldo (white hair, moustache, glasses, grey suit, white scarf) lies flat on the bricks with crossed eyes. Tomás sits sadly at the round table with a mate, tía Marta (dark bun, black dress) stands crying with the termo. Labels Q.E.P.D. DON OSVALDO and BAHÍA BLANCA.',
    anim: patio({ people: [vos(), mar(), osv()],
      labels: [{ u0: 0.15, text: 'Q.E.P.D. DON OSVALDO', at: 'osv.head', dy: -120, big: true }, { u0: 0.5, text: 'BAHÍA BLANCA', xy: [520, 1150] }],
      cam3: camWide(6.6), sounds: [{ u: 0.05, type: 'lib:undertaker_bell_1', gain: 0.6 }, { u: 0.5, type: 'lib:pop_2' }] }) });
say('la ronda de mate se lo saltea,', 'tense',
  { f: 1.1, direction: 'Two shot: tía Marta pours from the termo into the gourd and hands it to Tomás, walking right past Osvaldo on the floor. Label TOMÁS ✔, then OSVALDO ✖ over the body.',
    anim: patio({ people: [vos({ hold: null, L: [-45, -235], R: [45, -260], face: 'sad', look: 'mar' }, [{ u: 0.5, hold: 'mate', R: [45, -300], look: 'cam' }]),
      mar({ hold: 'both', pour: 0.6, face: 'sad' }, [{ u: 0.3, pour: 0, dur: 0.1 }, { u: 0.35, hold: 'mate', pose: 'give' }, { u: 0.5, hold: 'termo', pose: null }]), osv()],
      labels: [{ u0: 0.5, text: 'TOMÁS ✔', at: 'vos.head', dy: -170 }, { u0: 0.7, text: 'OSVALDO ✖', at: 'osv.head', dy: -110, big: true }],
      cam3: [{ u: 0, on: 'mar.head', a: marFace - 15, r: 4.4, h: -0.3, ax: 0.5, ay: -0.5, az: 0.2, shot: 'two' }, { u: 1, r: 4.0, dur: 1 }],
      sounds: [{ u: 0.05, type: 'pour' }, { u: 0.5, type: 'lib:correct_1', gain: 0.6 }, { u: 0.7, type: 'buzz' }] }) });
say('él se levanta a reclamar su mate?', 'surprised',
  { f: 1.2, direction: 'Full shot on Osvaldo: he springs up from the floor to standing, red face with an angry vein, points at Tomás\' gourd. Big label ¡ME TOCABA A MÍ! Camera low, quick push-in.',
    anim: patio({ people: [vos({ face: 'shock', look: 'osv' }), mar({ face: 'shock', look: 'osv' }), osv({}, [{ u: 0.15, lean: 0, dur: 0.2, face: 'rage', look: 'vos.mate' }, { u: 0.4, pose: 'point', talk: true }])],
      labels: [{ u0: 0.45, text: '¡ME TOCABA A MÍ!', at: 'osv.head', dy: -190, big: true }], shake: [{ u0: 0.15, u1: 0.3, a: 3 }],
      cam3: [{ u: 0, a: osvFace - 10, r: 4.2, h: 0.6, ax: OSV.x, ay: 0.7, az: OSV.z, shot: 'low' }, { u: 0.45, r: 3.4, dur: 0.25 }],
      sounds: [{ u: 0.15, type: 'lib:record_scratch_1', gain: 0.8 }, { u: 0.45, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
say('Tía Marta se desmaya del susto,', 'funny',
  { f: 1, direction: 'Tía Marta goes stiff and falls sideways flat onto the bricks, the termo rolls; stars circle her head. The dog lifts its head. Label DESMAYADA.',
    anim: patio({ people: [vos({ face: 'scream', look: 'mar' }), mar({ face: 'shock', look: 'cam' }, [{ u: 0.15, lean: 1.5, dur: 0.18, face: 'dizzy', hold: null }]), osv({ lean: 0, face: 'angry', look: 'vos.mate', pose: 'hip' })], dogUp: 0.3,
      fx: [{ kind: 'stars', u0: 0.35, u1: 1, at: 'mar.head' }],
      labels: [{ u0: 0.4, text: 'DESMAYADA', at: 'mar.head', dy: -110 }], shake: [{ u0: 0.3, u1: 0.42, a: 4 }],
      cam3: [{ u: 0, a: marFace + 20, r: 4.0, h: 1.4, ax: MAR.x, ay: 0.5, az: MAR.z, shot: 'full' }, { u: 1, r: 3.6, dur: 1 }],
      sounds: [{ u: 0.32, type: 'lib:body_thud_1' }, { u: 0.45, type: 'lib:huh_cat_1', gain: 0.6 }] }) });
say('y él se toma el mate entero, con ruidito y todo.', 'funny',
  { f: 1.2, direction: 'Medium on Osvaldo: he has snatched the gourd from Tomás and drinks it all at once, head tipped back, eyes closed in bliss; at the end the loud slurp, little music notes fly up. Label SLURRRP. Tomás watches with his empty hands up.',
    anim: patio({ people: [vos({ hold: null, L: [-60, -300], R: [60, -300], face: 'shock', look: 'osv' }), mar({ lean: 1.5, face: 'dizzy', hold: null }), osv({ lean: 0, hold: 'mate', act: 'drink', face: 'sip', look: 'cam' }, [{ u: 0.7, act: null, face: 'happy' }])],
      fx: [{ kind: 'notes', u0: 0.45, u1: 1, at: 'osv.mouth' }, { kind: 'stars', u0: 0, u1: 1, at: 'mar.head' }],
      labels: [{ u0: 0.5, text: 'SLURRRP', at: 'osv.mate', dy: -160, big: true }],
      cam3: [{ u: 0, on: 'osv.head', a: osvFace - 10, r: 3.0, h: 0, ax: 0, ay: -0.35, az: 0, shot: 'medium' }, { u: 1, r: 2.7, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.5, type: 'suck' }, { u: 0.55, type: 'lib:bubble_1' }] }) });
say('Después dice que está lavado, y se vuelve a morir.', 'funny',
  { f: 1, direction: 'Close on Osvaldo: he frowns at the gourd, disgusted, tongue out. Label LAVADO ✖ over the gourd.',
    anim: patio({ people: [vos({ hold: null, L: [-45, -235], R: [45, -235], face: 'confused', look: 'osv' }), osv({ lean: 0, hold: 'mate', face: 'disgusted', look: 'vos.mate', talk: true })],
      labels: [{ u0: 0.25, text: 'LAVADO ✖', at: 'osv.mate', dy: -170, big: true }],
      cam3: camHead('osv', osvFace - 10, 2.5), sounds: [{ u: 0.2, type: 'lib:faah_1', gain: 0.6 }, { u: 0.25, type: 'buzz' }] }) },
  { f: 1, direction: 'Full: Osvaldo hands the gourd back to Tomás, folds his arms on his chest, and falls flat back onto the bricks, crossed eyes again. Label Q.E.P.D. (OTRA VEZ).',
    anim: patio({ people: [vos({ hold: null, L: [-45, -235], R: [45, -260], face: 'shock', look: 'osv' }, [{ u: 0.3, hold: 'mate', R: [45, -300] }]),
      osv({ lean: 0, hold: 'mate', pose: 'give', face: 'angry', look: 'cam' }, [{ u: 0.3, hold: null, pose: 'idle' }, { u: 0.45, lean: 1.5, dur: 0.18, face: 'derp' }])],
      labels: [{ u0: 0.65, text: 'Q.E.P.D. (OTRA VEZ)', at: 'osv.head', dy: -120, big: true }], shake: [{ u0: 0.6, u1: 0.7, a: 3 }],
      cam3: camFloor(3.6), sounds: [{ u: 0.3, type: 'lib:pop_1' }, { u: 0.62, type: 'lib:body_thud_1' }, { u: 0.7, type: 'lib:undertaker_bell_1', gain: 0.6 }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide patio: Osvaldo and tía Marta both flat on the bricks, Tomás alone at the table with the empty gourd, looking at the camera, confused. Labels: OSVALDO ✖, MARTA ✖, MATE LAVADO. Slow push-in.',
    anim: patio({ people: [vos({ face: 'confused', look: 'cam', mateEmpty: true }), mar({ lean: 1.5, face: 'dizzy', hold: null }), osv({ face: 'derp' })],
      fx: [{ kind: 'stars', u0: 0, u1: 1, at: 'mar.head' }],
      labels: [{ u0: 0.05, text: 'OSVALDO ✖', at: 'osv.head', dy: -110 }, { u0: 0.12, text: 'MARTA ✖', at: 'mar.head', dy: -110 }, { u0: 0.19, text: 'MATE LAVADO', at: 'vos.head', dy: -180 }],
      cam3: camWide(6.0), sounds: [{ u: 0.05, type: 'lib:awkward_pause_3', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'El velorio de Don Osvaldo', thumb: { lines: ['NUNCA SALTEES', 'AL DIFUNTO'] },
  caption: '¿Sabías que si en un velorio en Bahía Blanca la ronda de mate saltea al difunto, se levanta a reclamar su mate? 🧉⚰️\nSeguime para más datos de mate.', hashtags: ['#mate', '#ronda', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'At Don Osvaldo\'s wake in Bahía Blanca the mate round skips him; he gets up furious to claim his turn, tía Marta faints, he slurps the whole mate, declares it lavado and drops dead again.',
    timeline: ['One afternoon in the family patio, one continuous moment.'],
    links: ['1 the wake -> 2 the round skips the dead man', '2 -> 3 he gets up to claim his mate', '3 -> 4 tía Marta faints', '4 -> 5 he drinks it all with the slurp', '5 -> 6 it is lavado: he dies again', '6 -> 7 call to action'],
    objects: ['mate: Tomás -> Marta ceba and hands it back to Tomás (2) -> Osvaldo drinks it (5-6a) -> back to Tomás, empty (6b-7)', 'termo: Marta\'s hand until she faints in 4', 'Osvaldo: on the floor (1-2), standing (3-6a), on the floor again (6b-7)'],
    facts: ['In a mate round the cebador fills the gourd and passes it to each person in turn.', 'The slurping noise at the end of the gourd is the well-known "ruidito".'],
    places: { patio: 'family patio with brick floor, round table and a dog, during a wake' } },
  cast: { vos: 'Tomás, about 25, short dark hair, black clothes', mar: 'tía Marta, about 55, dark bun, black dress', osv: 'Don Osvaldo, the deceased, about 90, white hair, moustache, glasses, grey suit, white scarf' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
