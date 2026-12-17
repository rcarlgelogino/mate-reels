// Generator for docs/sabias/2026-12-17/2026-12-17_papa_noel_resistencia.json — "¿Sabías que…?" type "si", chain reaction (a week before Christmas):
// "¿Sabías que si en Nochebuena, en Resistencia, con cuarenta grados, le cebás un mate a Papá Noel, se queda en la ronda y no reparte más regalos?"
// He says "el último y me voy", at six in the morning he is on mate number eighty, about thirteen million Argentine kids wake up without presents,
// and the only present he leaves is for you: the used yerba. Moral: to Papá Noel, tereré, to go.
// Facts kept true: in Argentina Papá Noel brings the presents at midnight on Nochebuena (24 December); Resistencia (Chaco) easily reaches 40 °C in December;
// Argentina has about 13 million children and adolescents (UNICEF Argentina); tereré (cold mate) is the drink of the hot north-east.
// Run: node docs/sabias/2026-12-17/b_papa_noel_resistencia.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-17', ID = DAY + '_papa_noel_resistencia';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const facing = p => +(Math.atan2(-p.x, -p.z) * 180 / Math.PI).toFixed(1); // a figure at p that faces the centre looks this way (cam3 a)
const VOS = at(0.95, 152), NOEL = at(1.0, 206), KID = at(1.6, 238);
const fV = facing(VOS), fN = facing(NOEL), fK = facing(KID);
const look = { vos: { skin: '#e9b98f', hair: '#2a1a10', hairStyle: 'curly', shirt: '#f2ece0', pants: '#3b5b9a' },
  noel: { skin: '#f6d2b8', hair: '#f4f4f4', hairStyle: 'short', hat: 'boina', hatColor: '#d0202a', mustache: true, scarf: '#ffffff', shirt: '#d0202a', pants: '#d0202a', size: 'big' },
  kid: { skin: '#f3d2b4', hair: '#6b4a2e', hairStyle: 'short', shirt: '#8fc3ea', pants: '#8fc3ea', size: 'kid' } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const noel = (k0 = {}, extra = []) => ({ id: 'noel', look: look.noel, keys: [{ u: 0, px: NOEL.x, pz: NOEL.z, faceTo: 'center', sit: true, s: 560, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'vos', ...k0 }, ...extra] });
const kid = (k0 = {}, extra = []) => ({ id: 'kid', look: look.kid, keys: [{ u: 0, px: KID.x, pz: KID.z, faceTo: 'center', face: 'cry', look: 'cam', ...k0 }, ...extra] });
const TOWN = { id: 'pueblo', kind: 'sign', keys: [{ u: 0, px: 2.2, py: 0, pz: -2.6, text: 'RESISTENCIA|CHACO', w: 1.3 }] };
const CLOCK = (t0 = '24/12 · 23:55', more = []) => ({ id: 'reloj', kind: 'sign', keys: [{ u: 0, px: -1.6, py: 0, pz: -2.6, text: t0, w: 1.5, bg: '#151515', fg: '#ff3a2a' }, ...more] });
const BOLSA = { id: 'regalos', kind: 'chest', keys: [{ u: 0, px: NOEL.x - 0.7, py: 0, pz: NOEL.z + 0.3, text: 'REGALOS', w: 0.7 }] };
const GIFT = { id: 'regalo', kind: 'chest', keys: [{ u: 0, px: VOS.x + 0.15, py: 0, pz: VOS.z + 0.75, text: 'PARA VOS', w: 0.6 }] };
const patio = o => ({ world: 'patio', light: 'dusk', seats: [VOS, NOEL], props: [TOWN, CLOCK(), BOLSA], fx: [], sounds: [], ...o });
const sweat = id => ({ kind: 'sweat', u0: 0, u1: 1, at: id + '.head' });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

say('¿Sabías que si en Nochebuena, en Resistencia, con cuarenta grados,', 'tense',
  { f: 1, direction: 'Wide family patio in warm evening light, brick floor, lemon tree; a wooden sign RESISTENCIA · CHACO and a red digital clock sign 24/12 · 23:55. You (dark curly hair, white shirt) sit at the round table with termo and gourd, sweating. Labels NOCHEBUENA and RESISTENCIA · 40 °C pop in.',
    anim: patio({ people: [vos({ face: 'happy' })], fx: [sweat('vos')],
      labels: [{ u0: 0.2, text: 'NOCHEBUENA', xy: [520, 560], big: true }, { u0: 0.55, text: 'RESISTENCIA · 40 °C', xy: [520, 660] }],
      cam3: [{ u: 0, a: fV * 0.5, r: 5.6, h: 2.6, ax: 0, ay: 0.8, az: -1.2, shot: 'wide' }, { u: 1, r: 4.8, h: 2.2, dur: 1 }],
      sounds: [{ u: 0.05, type: 'birds' }, { u: 0.2, type: 'lib:pop_1' }, { u: 0.55, type: 'lib:pop_2' }] }) });
say('le cebás un mate a Papá Noel,', 'tense',
  { f: 1, direction: 'Papá Noel walks into the patio: red suit, red cap, white moustache and white collar, a big wooden chest REGALOS beside him, sweat pouring down his face. Label PAPÁ NOEL. You pour a mate for him with a smile.',
    anim: patio({ people: [vos({ face: 'happy', look: 'noel' }, [{ u: 0.45, pour: 0.6, dur: 0.12 }]), noel({ hold: null, face: 'worried', look: 'cam', sit: false, walk: true, px: NOEL.x + 1.2, pz: NOEL.z + 0.2 }, [{ u: 0.5, px: NOEL.x, pz: NOEL.z, walk: false, sit: true, dur: 0.3 }])],
      fx: [sweat('noel'), { kind: 'stream', u0: 0.55, u1: 1, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.2, text: 'PAPÁ NOEL', at: 'noel.head', dy: -190, big: true }],
      cam3: [{ u: 0, a: (fV + fN) / 2, r: 4.2, h: 1.6, ax: -0.1, ay: 0.7, az: -0.9, shot: 'two' }, { u: 1, r: 3.8, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:sonic_ring_1', gain: 0.4 }, { u: 0.2, type: 'lib:pop_2' }, { u: 0.55, type: 'pour' }] }) });
say('se queda en la ronda y no reparte más regalos?', 'surprised',
  { f: 1.1, direction: 'Close on Papá Noel at the table, the gourd at his lips: he drinks, then his eyes turn to hearts. The chest REGALOS stays closed next to him. Label 0 REGALOS REPARTIDOS.',
    anim: patio({ people: [vos({ look: 'noel' }), noel({ act: 'drink', face: 'sip', look: 'cam' }, [{ u: 0.4, act: null, face: 'love' }])], fx: [sweat('noel')],
      labels: [{ u0: 0.5, text: '0 REGALOS REPARTIDOS', xy: [520, 600], big: true }],
      cam3: [{ u: 0, on: 'noel.head', a: fN, r: 3.0, h: -0.1, ax: 0, ay: -0.35, az: 0, shot: 'medium' }, { u: 0.4, r: 3.0 }, { u: 0.65, r: 2.5, dur: 0.25 }],
      sounds: [{ u: 0.05, type: 'suck' }, { u: 0.4, type: 'lib:magical_healing_1', gain: 0.5 }, { u: 0.5, type: 'lib:vine_boom_1', gain: 0.7 }] }) });
say('Te dice: el último y me voy.', 'funny',
  { f: 1, direction: 'Medium on Papá Noel: he raises one finger and talks, sly face, holding the gourd out for another one. Label EL ÚLTIMO Y ME VOY.',
    anim: patio({ people: [vos({ look: 'noel' }), noel({ pose: 'point', talk: true, face: 'sly', look: 'cam' })], fx: [sweat('noel')],
      labels: [{ u0: 0.15, text: 'EL ÚLTIMO Y ME VOY', at: 'noel.head', dy: -190 }],
      cam3: [{ u: 0, on: 'noel.head', a: fN, r: 2.6, h: 0, ax: 0, ay: -0.25, az: 0, shot: 'close' }],
      sounds: [{ u: 0.15, type: 'lib:pop_1' }] }) });
say('A las seis de la mañana sigue ahí, por el mate ochenta.', 'excited',
  { f: 1, direction: 'Insert on the red digital clock sign at the back of the patio: 24/12 · 23:55 flips to 25/12 · 06:00, the sky behind it still warm. Tick.',
    anim: patio({ props: [TOWN, CLOCK('24/12 · 23:55', [{ u: 0.4, text: '25/12 · 06:00' }]), BOLSA], people: [vos({ face: 'sleepy', look: null }), noel({ act: 'drink', face: 'sip' })],
      cam3: [{ u: 0, a: 10, r: 2.6, h: 0.4, ax: -1.6, ay: 1.3, az: -2.6, shot: 'insert' }, { u: 1, r: 2.2, dur: 1 }],
      sounds: [{ u: 0.4, type: 'tick' }, { u: 0.45, type: 'lib:tik_tik_1' }] }) },
  { f: 1, direction: 'Two-shot at the table: you are asleep over the termo (zzz), still pouring on autopilot; Papá Noel happily drinks mate after mate. A yellow counter runs 1 → 80 with the label MATES DE PAPÁ NOEL.',
    anim: patio({ props: [TOWN, CLOCK('25/12 · 06:00'), BOLSA], people: [vos({ face: 'sleepy', look: null, pour: 0.6 }), noel({ face: 'happy', look: 'cam' }, [{ u: 0.3, act: 'drink', face: 'sip' }, { u: 0.55, act: null, face: 'love' }, { u: 0.75, act: 'drink', face: 'sip' }])],
      fx: [{ kind: 'stream', u0: 0, u1: 1, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 6 }],
      counter: { u0: 0.1, u1: 0.85, from: 1, to: 80, label: 'MATES DE PAPÁ NOEL', lin: true },
      cam3: [{ u: 0, a: (fV + fN) / 2, r: 4.0, h: 1.5, ax: -0.1, ay: 0.7, az: -0.9, shot: 'two' }, { u: 1, r: 3.5, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.5 }, { u: 0.85, type: 'lib:collect_1' }] }) });
say('Unos trece millones de chicos argentinos se despiertan sin regalos.', 'sad',
  { f: 1.2, direction: 'A kid in light blue pyjamas stands in the patio in the morning light, empty hands, crying big tears. A yellow counter runs to 13.000.000 with the label CHICOS SIN REGALO. Behind him Papá Noel still drinks.',
    anim: patio({ props: [TOWN, CLOCK('25/12 · 06:00'), BOLSA], people: [vos({ face: 'sleepy', look: null }), noel({ act: 'drink', face: 'sip' }), kid({ pose: 'shrug' })],
      counter: { u0: 0.1, u1: 0.8, from: 0, to: 13000000, label: 'CHICOS SIN REGALO' },
      cam3: [{ u: 0, on: 'kid.head', a: fK - 10, r: 3.4, h: 0.3, ax: 0, ay: -0.4, az: 0, shot: 'full' }, { u: 1, r: 2.9, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:cash_3', gain: 0.5 }, { u: 0.8, type: 'lib:disappointed_1', gain: 0.7 }] }) });
say('Y el único regalo que deja es para vos: la yerba usada.', 'funny',
  { f: 0.9, direction: 'In front of your chair stands a little wooden chest PARA VOS. You wake up, excited. Label UN REGALO.',
    anim: patio({ props: [TOWN, CLOCK('25/12 · 06:00'), GIFT], people: [vos({ face: 'sleepy', look: null }, [{ u: 0.3, face: 'starstruck', look: 'cam' }])],
      labels: [{ u0: 0.35, text: 'UN REGALO', xy: [520, 600] }],
      cam3: [{ u: 0, a: fV, r: 3.2, h: 1.2, ax: VOS.x + 0.1, ay: 0.5, az: VOS.z + 0.4, shot: 'full' }, { u: 1, r: 2.8, dur: 1 }],
      sounds: [{ u: 0.3, type: 'lib:sonic_ring_1', gain: 0.5 }, { u: 0.35, type: 'lib:pop_1' }] }) },
  { f: 1.1, direction: 'Close: a puff out of the chest and a cloud of soggy, used yerba flies up and rains on you. Your face drops to disgust. Label YERBA USADA slams in.',
    anim: patio({ props: [TOWN, CLOCK('25/12 · 06:00'), GIFT], people: [vos({ face: 'starstruck', look: 'cam' }, [{ u: 0.3, face: 'disgusted' }])],
      fx: [{ kind: 'puff', u0: 0.2, u1: 0.8, at: [VOS.x + 0.15, 0.5, VOS.z + 0.75], n: 4, size: 0.2, color: '#ffffff' }, { kind: 'burst', u0: 0.22, u1: 1, at: [VOS.x + 0.15, 0.5, VOS.z + 0.75], n: 70, speed: 1.4, secs: 1.4, colors: ['#5a6a2a', '#6f7f30', '#4a5520', '#7a6a3a'], dir: [0, 1.4, 0] }],
      labels: [{ u0: 0.35, text: 'YERBA USADA', at: 'vos.head', dy: -180, big: true }],
      cam3: [{ u: 0, on: 'vos.head', a: fV, r: 2.6, h: 0, ax: 0, ay: -0.35, az: 0, shot: 'medium' }, { u: 0.3, r: 2.6 }, { u: 0.55, r: 2.2, dur: 0.25 }],
      sounds: [{ u: 0.2, type: 'lib:boom_2', gain: 0.5 }, { u: 0.35, type: 'lib:bruh_1', gain: 0.7 }] }) });
say('Así que a Papá Noel, tereré, y para llevar.', 'funny',
  { f: 1.2, direction: 'Rewind to Nochebuena 23:55: Papá Noel stands at the patio with the chest REGALOS; you hand him an ice-cold tereré (a pale blue termo) and wave him off. He takes it, waves back and leaves happily. Label TERERÉ PARA LLEVAR.',
    anim: patio({ rewind: { u0: 0, u1: 0.25 }, people: [vos({ hold: null, sit: false, pose: 'wave', face: 'proud', look: 'noel', px: VOS.x + 0.5, pz: VOS.z + 0.6 }),
      noel({ hold: 'termo', termoColor: '#9fd2ef', sit: false, face: 'happy', look: 'cam', px: NOEL.x + 0.2, pz: NOEL.z + 0.7 }, [{ u: 0.5, pose: 'wave', walk: true, px: NOEL.x + 1.6, pz: NOEL.z + 0.4, dur: 0.5 }])],
      labels: [{ u0: 0.35, text: 'TERERÉ PARA LLEVAR', xy: [520, 600], big: true }],
      cam3: [{ u: 0, a: (fV + fN) / 2, r: 4.6, h: 1.7, ax: 0.3, ay: 0.8, az: -0.3, shot: 'wide' }, { u: 1, r: 4.2, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:tape_rewind_1' }, { u: 0.35, type: 'ding' }, { u: 0.55, type: 'clink' }] }) });
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide patio: you sit back at the table with your own mate, relieved, the clock reads 24/12 · 23:59, a distant HO HO feeling as Papá Noel is gone. Label FELIZ NAVIDAD. Slow pull back.',
    anim: patio({ props: [TOWN, CLOCK('24/12 · 23:59')], people: [{ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, hold: 'mate', face: 'happy', look: 'cam' }] }],
      fx: [{ kind: 'sparkle', u0: 0.1, u1: 1, at: [0, 2.2, -1.5], size: 0.25 }],
      labels: [{ u0: 0.1, text: 'FELIZ NAVIDAD', xy: [520, 600], big: true }],
      cam3: [{ u: 0, a: fV * 0.5, r: 4.2, h: 1.8, ax: 0, ay: 0.8, az: -1.0, shot: 'wide' }, { u: 1, r: 5.2, h: 2.4, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.3, type: 'lib:party_horn_1', gain: 0.6 }] }) });

const j = { id: ID, title: 'Mate con Papá Noel', thumb: { lines: ['NUNCA LE CEBES', 'A PAPÁ NOEL'] },
  caption: '¿Sabías que si en Nochebuena, en Resistencia, con 40 grados, le cebás un mate a Papá Noel, se queda en la ronda y no reparte más regalos? 🎅🧉🎁\nSeguime para más datos de mate.', hashtags: ['#mate', '#navidad', '#chaco', '#humor', '#sabiasque'],
  story: { logline: 'Chain reaction for Christmas week: you offer Papá Noel one mate on a 40-degree Nochebuena in Resistencia; "el último y me voy" turns into eighty mates by 6 a.m., thirteen million Argentine kids wake up without presents, and your only present is the used yerba. Rewind: give him a tereré to go.',
    timeline: ['Nochebuena 23:55 to Christmas 06:00 in the same patio; the last two shots rewind to 23:55-23:59.'],
    links: ['1 place and heat -> 2 Papá Noel arrives, you pour', '2 -> 3 he drinks and loves it, no presents delivered', '3 -> 4 "el último y me voy"', '4 -> 5 clock 06:00, mate eighty', '5 -> 6 kids without presents', '6 -> 7 your present: used yerba', '7 -> 8 rewind: tereré to go', '8 -> 9 call to action'],
    objects: ['termo: your left hand until 8', 'gourd: your right hand, then Papá Noel drinks from his own gourd', 'chest REGALOS: next to Papá Noel 2-6, never opened', 'chest PARA VOS: in front of your chair in 7', 'clock sign: 23:55 -> 06:00 -> 23:59 after the rewind'],
    facts: ['In Argentina Papá Noel brings the presents at midnight on Nochebuena.', 'Resistencia (Chaco) regularly reaches 40 °C in December.', 'Argentina has about 13 million children and adolescents (UNICEF).', 'Tereré, mate with cold water, is the usual drink in the hot north-east.'],
    places: { patio: 'family patio in Resistencia, warm evening light, a town sign and a red clock sign at the back' } },
  cast: { vos: 'you, about 30, dark curly hair, white shirt, jeans', noel: 'Papá Noel: red suit, red cap, white moustache, white collar, big', kid: 'a boy of about 7 in light blue pyjamas' }, segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots', { fV, fN, fK });
