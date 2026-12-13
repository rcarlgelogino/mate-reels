// Generator for docs/sabias/2026-12-13/2026-12-13_ronda_al_reves.json — "¿Sabías que…?" type "si", chain reaction:
// "¿Sabías que si en una ronda en Mar del Plata pasás el mate para el lado contrario, el tiempo empieza a correr para atrás?"
// The water flows from the gourd back up into the termo, the yerba flies back to the Misiones yerba fields (the wave un-sweeps them),
// Tomás shrinks back to ten years old, and his mother Graciela takes the mate away because "es para grandes".
// Facts kept true: the mate goes round the ronda in one direction, always passed back to the cebador; almost all Argentine yerba is grown in Misiones.
// Run: node docs/sabias/2026-12-13/b_ronda_al_reves.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-13', ID = DAY + '_ronda_al_reves';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 180), LU = at(0.95, 220), FACU = at(0.95, 140), MAMA = at(1.7, 205);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  lu: { skin: '#f1c9a5', hair: '#7a3e1c', hairStyle: 'ponytail', shirt: '#e98fb0', pants: '#3b5b9a', size: 'woman' },
  facu: { skin: '#e9b98f', hair: '#1c1c1c', hairStyle: 'curly', shirt: '#6fbf73', pants: '#2b2b2b' },
  mama: { skin: '#f6d7bb', hair: '#8a5a2c', hairStyle: 'bun', glasses: true, shirt: '#c64a5a', pants: '#3a3a4a', size: 'woman' } };
const kidLook = { ...look.vos, size: 'kid' };
const vos = (k0 = {}, extra = [], lk = look.vos) => ({ id: 'vos', look: lk, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const lu = (k0 = {}, extra = []) => ({ id: 'lu', look: look.lu, keys: [{ u: 0, px: LU.x, pz: LU.z, faceTo: 'center', sit: true, s: 500, face: 'happy', look: 'vos', ...k0 }, ...extra] });
const facu = (k0 = {}, extra = []) => ({ id: 'facu', look: look.facu, keys: [{ u: 0, px: FACU.x, pz: FACU.z, faceTo: 'center', sit: true, s: 520, face: 'happy', look: 'vos', ...k0 }, ...extra] });
const mama = (k0 = {}, extra = []) => ({ id: 'mama', look: look.mama, keys: [{ u: 0, px: MAMA.x, pz: MAMA.z, faceTo: 'vos', s: 540, face: 'angry', look: 'vos', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS, LU, FACU], props: [], fx: [], sounds: [], ...o });
const WIDE = [{ u: 0, a: 0, r: 4.8, h: 1.7, ax: 0, ay: 0.7, az: -0.8, shot: 'wide' }, { u: 1, r: 4.2, h: 1.5, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si en una ronda en Mar del Plata pasás el mate para el lado contrario,', 'tense',
  { f: 1.2, direction: 'Wide on a family patio in Mar del Plata, afternoon sun: Tomás (short dark hair, light blue shirt) is the cebador at the round table, termo and gourd in hand; Lucía (auburn ponytail) on one side waits with her hand ready, Facu (curly black hair, green shirt) on the other side. Label MAR DEL PLATA. Camera slow push-in.',
    anim: patio({ people: [vos(), lu(), facu()],
      labels: [{ u0: 0.25, text: 'MAR DEL PLATA', xy: [520, 600], big: true }],
      cam3: WIDE, sounds: [{ u: 0.25, type: 'lib:pop_1' }, { u: 0, type: 'birds' }] }) },
  { f: 1, direction: 'Two-shot: Tomás hands the gourd the WRONG way, to Facu instead of Lucía. Lucía\'s face drops into shock, Facu looks confused. Label ⟲ AL REVÉS slams in. Record scratch.',
    anim: patio({ people: [vos({ face: 'sly', look: 'facu' }, [{ u: 0.15, pose: 'give', dur: 0.15 }]), lu({ face: 'happy' }, [{ u: 0.35, face: 'shock' }]), facu({ face: 'confused', look: 'vos' })],
      labels: [{ u0: 0.35, text: '⟲ AL REVÉS', xy: [520, 680], big: true }],
      cam3: [{ u: 0, a: 10, r: 3.4, h: 1.0, ax: 0, ay: 0.7, az: -0.8, shot: 'two' }, { u: 0.5, r: 3.4 }, { u: 0.75, r: 3.0, dur: 0.25 }],
      sounds: [{ u: 0.35, type: 'lib:record_scratch_1', gain: 0.8 }] }) });
say('el tiempo empieza a correr para atrás?', 'surprised',
  { f: 1.1, direction: 'Wide on the patio: the image turns blue with tape lines and ◀◀ REBOBINANDO; Lucía and Facu jerk back in their chairs, the dog walks backwards. Tomás freezes with the gourd held out. Label EL TIEMPO ◀◀.',
    anim: patio({ rewind: { u0: 0.1, u1: 1 }, dogUp: 0.4, people: [vos({ face: 'shock', look: 'cam', pose: 'give' }), lu({ face: 'shock', look: 'cam' }, [{ u: 0.3, jump: 0.04 }]), facu({ face: 'dizzy', look: 'cam' }, [{ u: 0.4, jump: 0.04 }])],
      labels: [{ u0: 0.35, text: 'EL TIEMPO ◀◀', xy: [520, 1150], big: true }],
      cam3: [{ u: 0, a: 0, r: 4.4, h: 1.6, ax: 0, ay: 0.7, az: -0.8, shot: 'wide' }, { u: 1, r: 4.8, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:tape_rewind_1' }, { u: 0.35, type: 'lib:glitch_1', gain: 0.6 }] }) });
say('El agua vuelve del mate al termo,', 'excited',
  { f: 1.1, direction: 'Insert on Tomás\' hands, still in rewind: the water flows UP out of the gourd in a thin stream and back into the spout of the termo. Label AGUA ◀◀ at the termo. Tomás stares at it.',
    anim: patio({ rewind: { u0: 0, u1: 1 }, people: [vos({ face: 'surprised', look: 'center', pour: 0.6 }), lu({ face: 'shock' }), facu({ face: 'confused' })],
      fx: [{ kind: 'stream', u0: 0.1, u1: 0.9, at: 'vos.mate', to: 'vos.spout', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.3, text: 'AGUA ◀◀', at: 'vos.spout', dy: -80, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', shot: 'insert', a: 8, r: 1.9, h: 0.35, ax: 0, ay: 0.2, az: 0 }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.1, type: 'suck' }, { u: 0.3, type: 'lib:pop_2' }] }) });
say('la yerba vuelve volando a los yerbales de Misiones,', 'excited',
  { f: 0.9, direction: 'Close on the gourd: the green yerba flies UP out of it in a stream of flakes, the gourd ends empty. Label YERBA ◀◀.',
    anim: patio({ rewind: { u0: 0, u1: 1 }, people: [vos({ face: 'shock', look: 'center', hold: 'mate', R: [45, -300], L: [-45, -235] }, [{ u: 0.5, mateEmpty: true }]), lu({ face: 'shock' }), facu({ face: 'confused' })],
      fx: [{ kind: 'burst', u0: 0.1, u1: 0.9, at: 'vos.mate', n: 60, speed: 1.4, secs: 1.2, colors: ['#6fae3a', '#4f8a2a', '#9bc95a', '#3d6e22'], dir: [0.6, 1.6, 0] }],
      labels: [{ u0: 0.25, text: 'YERBA ◀◀', at: 'vos.mate', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.mate', shot: 'close', a: -6, r: 1.9, h: 0.4, ax: 0, ay: 0.3, az: 0 }, { u: 1, r: 2.2, ay: 0.8, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_5' }] }) },
  { f: 1.2, direction: 'Red earth of Misiones, rows of yerba bushes that had been swept away: in rewind, the muddy wave rolls BACKWARDS and the bushes fly back into their rows one by one, green again. Label YERBALES · MISIONES ◀◀.',
    anim: { world: 'yerbal', light: 'sun', people: [], props: [], fx: [], sounds: [], rewind: { u0: 0, u1: 1 }, agent: [{ u: 0, ak: 1 }, { u: 1, ak: 0, dur: 1 }],
      labels: [{ u0: 0.25, text: 'YERBALES · MISIONES ◀◀', xy: [520, 1150], big: true }],
      cam3: [{ u: 0, a: 25, r: 34, h: 20, ax: 0, ay: 2, az: -10, shot: 'wide' }, { u: 1, a: 32, r: 31, h: 18, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:tape_rewind_1' }, { u: 0.6, type: 'lib:magical_healing_1', gain: 0.5 }] } });
say('y vos volvés a tener diez años.', 'surprised',
  { f: 1.2, direction: 'Back on the patio, two-shot: a white cartoon puff around Tomás with a pop; when it clears he is a ten-year-old boy in the same light blue shirt, tiny on the big chair, holding the empty gourd with both hands. Label 10 AÑOS. Lucía and Facu stare at him.',
    anim: patio({ people: [vos({ face: 'surprised', look: 'cam', hold: 'mate', R: [45, -300], L: [-45, -235], mateEmpty: true, s: 360 }, [], kidLook), lu({ face: 'shock', look: 'vos' }), facu({ face: 'shock', look: 'vos' })],
      fx: [{ kind: 'puff', u0: 0, u1: 0.5, at: 'vos.head', n: 10, size: 0.5, spread: 0.5, rise: 0.4 }, { kind: 'sparkle', u0: 0.4, u1: 0.9, at: 'vos.head', size: 0.12 }],
      labels: [{ u0: 0.45, text: '10 AÑOS', at: 'vos.head', dy: -190, big: true }],
      cam3: [{ u: 0, a: 4, r: 3.4, h: 0.9, ax: 0, ay: 0.55, az: -0.8, shot: 'two' }, { u: 0.5, r: 3.4 }, { u: 0.75, r: 2.9, dur: 0.25 }],
      sounds: [{ u: 0, type: 'lib:boom_2', gain: 0.6 }, { u: 0.05, type: 'lib:pop_2' }, { u: 0.45, type: 'lib:sonic_ring_1', gain: 0.5 }] }) });
say('Y tu vieja, Graciela, te saca el mate porque es para grandes.', 'funny',
  { f: 1.1, direction: 'Medium: his mother Graciela (brown bun, glasses, red blouse) marches in next to the table, angry, and points at the boy. Label MAMÁ GRACIELA. The kid hugs the gourd.',
    anim: patio({ people: [vos({ face: 'worried', look: 'mama', hold: 'mate', R: [45, -300], L: [-45, -235], mateEmpty: true, s: 360 }, [], kidLook), lu({ face: 'surprised', look: 'mama' }), mama({ pose: 'point', talk: true })],
      labels: [{ u0: 0.2, text: 'MAMÁ GRACIELA', at: 'mama.head', dy: -190 }],
      cam3: [{ u: 0, a: 18, r: 3.8, h: 1.0, ax: -0.4, ay: 0.7, az: -1.0, shot: 'medium' }, { u: 1, r: 3.3, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:lie_detector_1', gain: 0.5 }] }) },
  { f: 1.2, direction: 'Close on the kid: the mate is gone from his hands, now his mother holds it and drinks; he bursts into tears, big cartoon tears. Label «ES PARA GRANDES».',
    anim: patio({ people: [vos({ face: 'cry', look: 'cam', hold: null, L: [-60, -260], R: [60, -260], s: 360 }, [], kidLook), lu({ face: 'sad', look: 'vos' }), mama({ hold: 'mate', face: 'sly', look: 'cam' }, [{ u: 0.45, act: 'drink', face: 'sip' }])],
      fx: [{ kind: 'drops', u0: 0.1, u1: 1, at: 'vos.head', n: 4, color: '#8fd0ff', size: 0.02, fall: 80 }],
      labels: [{ u0: 0.2, text: '«ES PARA GRANDES»', at: 'mama.head', dy: -190, big: true }],
      cam3: [{ u: 0, on: 'vos.head', shot: 'close', a: 6, r: 2.4, h: 0.1, ax: 0, ay: -0.15, az: 0 }, { u: 1, r: 2.1, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:disappointed_1', gain: 0.7 }, { u: 0.55, type: 'suck' }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide on the patio: Graciela happily sips the mate standing by the table, the ten-year-old Tomás cries on the big chair, Lucía and Facu look at each other. Label RONDA AL REVÉS: NUNCA MÁS. Slow push-in.',
    anim: patio({ dogUp: 0.3, people: [vos({ face: 'cry', look: 'cam', hold: null, L: [-60, -260], R: [60, -260], s: 360 }, [], kidLook), lu({ face: 'confused', look: 'facu' }), facu({ face: 'confused', look: 'lu' }), mama({ hold: 'mate', face: 'happy', look: 'cam', act: 'drink' })],
      fx: [{ kind: 'drops', u0: 0, u1: 1, at: 'vos.head', n: 3, color: '#8fd0ff', size: 0.02, fall: 80 }],
      labels: [{ u0: 0.1, text: 'RONDA AL REVÉS: NUNCA MÁS', xy: [520, 640], big: true }],
      cam3: WIDE, sounds: [{ u: 0.05, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'La ronda al revés', thumb: { lines: ['NUNCA PASES EL MATE', 'AL REVÉS'] },
  caption: '¿Sabías que si en una ronda pasás el mate para el lado contrario, el tiempo empieza a correr para atrás? 🧉⏪\nSeguime para más datos de mate.', hashtags: ['#mate', '#ronda', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction from one forbidden move: passing the mate the wrong way round the ronda makes time run backwards: the water goes back into the termo, the yerba flies back to the Misiones yerba fields, Tomás is ten again and his mother takes the mate away because it is for grown-ups.',
    timeline: ['One afternoon in a patio in Mar del Plata; segment 4b is a cut-away to Misiones during the rewind.'],
    links: ['1 wrong pass -> 2 time rewinds', '2 -> 3 the water goes back into the termo', '3 -> 4 the yerba flies out and back to the yerbales', '4 -> 5 Tomás becomes ten again', '5 -> 6 his mother takes the mate', '6 -> 7 call to action'],
    objects: ['termo: Tomás\' left hand in 1-3', 'mate: Tomás\' right hand, full -> empty in 4a; in the hands of the kid in 5-6a; taken by Graciela in 6b and 7'],
    facts: ['In a ronda the cebador passes the mate to one person at a time, always in the same order, and it comes back to the cebador.', 'Almost all Argentine yerba mate is grown in Misiones and the north of Corrientes.'],
    places: { patio: 'a family patio in Mar del Plata with a round table, three chairs and a dog', yerbal: 'yerba fields in Misiones, seen in rewind' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt; from segment 5 the same boy at ten', lu: 'Lucía: auburn ponytail, pink shirt', facu: 'Facu: curly black hair, green shirt', mama: 'Graciela, Tomás\' mother: brown bun, glasses, red blouse' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
