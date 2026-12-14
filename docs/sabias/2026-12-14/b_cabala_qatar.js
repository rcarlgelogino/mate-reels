// Generator for docs/sabias/2026-12-14/2026-12-14_cabala_qatar.json — "¿Sabías que…?" type "si", chain reaction (cábala gag, four days before the anniversary of the final):
// "¿Sabías que si en la final de Qatar, justo antes del penal de Montiel, dejabas de cebar mate, se rompía la cábala?"
// Chain: you stop pouring -> the cábala breaks -> Montiel's penalty goes into the stands -> France champion, no third star ->
// so tía Chela makes you cebar exactly like that day every time Argentina plays: same termo, same yerba, mate unwashed since 2022.
// Facts kept true: the final was played on 18 December 2022 at the Lusail stadium in Qatar; Gonzalo Montiel scored the deciding penalty
// of the shoot-out (4-2 after 3-3); it was Argentina's third World Cup (the third star); Argentina has about 47 million people.
// Run: node docs/sabias/2026-12-14/b_cabala_qatar.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-14', ID = DAY + '_cabala_qatar';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), CHELA = at(1.75, 215); const chelaFace = +(Math.atan2(VOS.x - CHELA.x, VOS.z - CHELA.z) * 180 / Math.PI).toFixed(1);
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#8fc3ea', pants: '#d8c39a' },
  chela: { skin: '#f1c9a5', hair: '#b8b2aa', hairStyle: 'bun', glasses: true, scarf: '#8fc3ea', shirt: '#f4f1ea', pants: '#3a3a4a', size: 'oldwoman' } };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'both', L: [-70, -300], R: [60, -280], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const chela = (k0 = {}, extra = []) => ({ id: 'chela', look: look.chela, keys: [{ u: 0, px: CHELA.x, pz: CHELA.z, faceTo: 'vos', s: 500, face: 'worried', look: 'vos', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'dusk', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const WIDE = [{ u: 0, a: -8, r: 4.8, h: 1.7, ax: -0.4, ay: 0.7, az: -0.9, shot: 'wide' }, { u: 1, r: 4.2, h: 1.5, dur: 1 }];
const SPOT = [0, 0.1, -7.8]; // penalty spot on the cancha pitch
const STAND = [3, 3.2, -16.5]; // the stands behind that goal
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the situation, very specific
say('¿Sabías que si en la final de Qatar, justo antes del penal de Montiel, dejabas de cebar mate,', 'tense',
  { f: 1.1, direction: 'Wide on a family patio at dusk, 18 December 2022: Tomás (short dark hair, light blue shirt) sits at the round table as cebador, termo and gourd in hand; tía Chela (grey bun, glasses, white blouse, light blue scarf) stands beside him wringing her hands, eyes on the match. Label FINAL · QATAR 2022, then PENALES. Tense push-in.',
    anim: patio({ people: [vos({ face: 'worried', look: 'center' }), chela({ face: 'worried', look: 'center' })],
      labels: [{ u0: 0.15, text: 'FINAL · QATAR 2022', xy: [520, 560], big: true }, { u0: 0.55, text: 'PENALES', xy: [520, 660] }],
      cam3: WIDE, sounds: [{ u: 0.15, type: 'lib:suspense_1', gain: 0.6 }, { u: 0.55, type: 'lib:pop_1' }] }) },
  { f: 0.9, direction: 'Cut to the stadium seen from high above, packed with fans; the camera drops towards the penalty spot. Label PENAL DE MONTIEL on the spot. Drum-roll tension.',
    anim: { world: 'cancha', light: 'sun', people: [], props: [], fx: [{ kind: 'sparkle', u0: 0.3, u1: 1, at: SPOT, size: 0.5 }],
      labels: [{ u0: 0.3, text: 'PENAL DE MONTIEL', at: SPOT, dy: -80, big: true }],
      cam3: [{ u: 0, a: 0, r: 40, h: 34, ax: 0, ay: 0, az: -4 }, { u: 1, a: 0, r: 16, h: 9, ax: 0, ay: 0, az: -7.8, dur: 1 }],
      sounds: [{ u: 0, type: 'lib:hells_kitchen_suspense_1', gain: 0.6 }] } },
  { f: 0.9, direction: 'Insert back on the patio: Tomás stops halfway through the pour — he lifts the termo away from the gourd, the stream cuts off. Label DEJÁS DE CEBAR. Everything freezes.',
    anim: patio({ people: [vos({ pour: 0.6, face: 'sly', look: 'center' }, [{ u: 0.35, pour: 0, dur: 0.1 }]), chela({ face: 'worried', look: 'center' })],
      fx: [{ kind: 'stream', u0: 0, u1: 0.35, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.4, text: 'DEJÁS DE CEBAR', at: 'vos.mate', dy: -170 }], freeze: 0.75,
      cam3: [{ u: 0, on: 'vos.mate', a: -10, r: 1.9, h: 0.3, ax: 0, ay: 0.2, az: 0, shot: 'insert' }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0, type: 'pour' }, { u: 0.4, type: 'lib:record_scratch_1', gain: 0.8 }] }) });
// 2 — the first link
say('se rompía la cábala?', 'surprised',
  { f: 1, direction: 'Close on tía Chela: she turns from the match to Tomás, her face goes from worry to a full scream; a crack sound, the screen shakes. Label CÁBALA ROTA slams over her.',
    anim: patio({ people: [vos({ face: 'shock', look: 'chela' }), chela({ face: 'worried', look: 'center' }, [{ u: 0.25, look: 'vos', face: 'scream', jump: 0.04 }])],
      labels: [{ u0: 0.3, text: 'CÁBALA ROTA', at: 'chela.head', dy: -180, big: true }], shake: [{ u0: 0.28, u1: 0.5, a: 4 }],
      cam3: [{ u: 0, on: 'chela.head', a: chelaFace + 20, r: 2.6, h: 0, ax: 0, ay: -0.2, az: 0, shot: 'close' }],
      sounds: [{ u: 0.28, type: 'lib:glass_crack_1', gain: 0.8 }, { u: 0.32, type: 'lib:vine_boom_1', gain: 0.8 }] }) });
// 3 — the penalty goes into the stands
say('Montiel la tiraba a la tribuna,', 'excited',
  { f: 1.1, direction: 'Wide of the goal end of the stadium: from the penalty spot a cartoon puff, then a burst flies high over the goal into the stands, where a white cloud pops among the fans. Label A LA TRIBUNA. Groan of the crowd.',
    anim: { world: 'cancha', light: 'sun', people: [], props: [],
      fx: [{ kind: 'puff', u0: 0.1, u1: 0.6, at: SPOT, size: 0.6, n: 4 }, { kind: 'burst', u0: 0.12, u1: 0.8, at: SPOT, n: 10, speed: 5, secs: 1.0, colors: ['#ffffff'], dir: [0.3, 1.2, -1] }, { kind: 'puff', u0: 0.45, u1: 1, at: STAND, size: 1.2, n: 6 }],
      labels: [{ u0: 0.5, text: 'A LA TRIBUNA', at: STAND, dy: -120, big: true }], shake: [{ u0: 0.45, u1: 0.6, a: 3 }],
      cam3: [{ u: 0, a: 0, r: 14, h: 5, ax: 0, ay: 1.5, az: -10 }, { u: 1, r: 12, h: 6, ay: 2.5, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:body_thud_1', gain: 0.7 }, { u: 0.45, type: 'lib:boom_2', gain: 0.6 }, { u: 0.6, type: 'lib:disappointed_1', gain: 0.8 }] } });
// 4 — the national consequence
say('Francia salía campeón, y cuarenta y siete millones de argentinos se quedaban sin la tercera estrella.', 'sad',
  { f: 1, direction: 'Wide high over the stadium, fans still: big label FRANCIA CAMPEÓN, a white flash. Camera rises away, deflated.',
    anim: { world: 'cancha', light: 'sun', people: [], props: [], fx: [], flash: 0.2,
      labels: [{ u0: 0.2, text: 'FRANCIA CAMPEÓN', at: [0, 7.5, 0], big: true }],
      cam3: [{ u: 0, a: 15, r: 40, h: 34, ax: 0, ay: 0, az: -3 }, { u: 1, a: 25, r: 46, h: 40, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.5, type: 'lib:undertaker_bell_1', gain: 0.6 }] } },
  { f: 1.2, direction: 'A raised map of Argentina covered with tiny gourds of the people who were celebrating; they vanish north to south while a counter runs to 47.000.000 ARGENTINOS; label SIN TERCERA ESTRELLA ★★. Camera high, sinking.',
    anim: { world: 'mapa', light: 'sun', people: [], props: [], fx: [], agent: [{ u: 0, ak: 0 }, { u: 0.9, ak: 1, dur: 0.8 }],
      counter: { u0: 0.08, u1: 0.7, from: 0, to: 47000000, label: 'ARGENTINOS' },
      labels: [{ u0: 0.55, text: 'SIN TERCERA ESTRELLA', xy: [520, 1150], big: true }],
      cam3: [{ u: 0, a: 0, r: 26, h: 38, ax: -0.5, ay: 0, az: -1 }, { u: 1, r: 22, h: 32, dur: 1 }],
      sounds: [{ u: 0.08, type: 'lib:cash_3', gain: 0.5 }, { u: 0.75, type: 'lib:disappointed_1', gain: 0.7 }] } });
// 5 — so the cábala is now law at home
say('Por eso, cada vez que juega Argentina, tu tía Chela te obliga a cebar igual que ese día:', 'funny',
  { f: 1.2, direction: 'Back on the patio, another match day: tía Chela stands over Tomás and points at the termo, stern, talking; Tomás nods and pours obediently. Label TÍA CHELA · CABULERA.',
    anim: patio({ people: [vos({ pour: 0.6, face: 'worried', look: 'chela' }, [{ u: 0.5, nod: true }]), chela({ pose: 'point', talk: true, face: 'determined', look: 'cam' })],
      fx: [{ kind: 'stream', u0: 0.1, u1: 1, at: 'vos.spout', to: 'vos.mate', color: '#cfeeff', w: 7 }],
      labels: [{ u0: 0.2, text: 'TÍA CHELA · CABULERA', at: 'chela.head', dy: -190 }],
      cam3: [{ u: 0, a: -15, r: 3.6, h: 1.0, ax: -0.5, ay: 0.7, az: -1.0, shot: 'two' }, { u: 0.6, r: 3.6 }, { u: 0.85, r: 3.2, dur: 0.25 }],
      sounds: [{ u: 0.1, type: 'pour' }, { u: 0.2, type: 'lib:pop_1' }] }) });
// 6 — three over-specific ticks, the last is the laugh
say('mismo termo, misma yerba, y el mate sin lavar desde dos mil veintidós.', 'funny',
  { f: 1, direction: 'Insert on Tomás\' hands: the old termo gets a tick, MISMO TERMO ✔, then the gourd, MISMA YERBA ✔ — the yerba is grey and dry.',
    anim: patio({ people: [vos({ face: 'worried', look: null }), chela({ face: 'proud', look: 'vos' })],
      labels: [{ u0: 0.1, text: 'MISMO TERMO ✔', at: 'vos.spout', dy: -80 }, { u0: 0.5, text: 'MISMA YERBA ✔', at: 'vos.mate', dy: -160 }],
      cam3: [{ u: 0, on: 'vos.mate', a: -8, r: 2.0, h: 0.3, ax: -0.1, ay: 0.2, az: 0, shot: 'insert' }, { u: 1, r: 1.8, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:correct_1', gain: 0.6 }, { u: 0.5, type: 'lib:correct_1', gain: 0.6 }] }) },
  { f: 1.2, direction: 'Close on Tomás: green stink lines wiggle out of the gourd, he takes a sip anyway and his face turns dizzy, spiral eyes. Label SIN LAVAR DESDE 2022 ✔.',
    anim: patio({ people: [vos({ face: 'sip', act: 'drink', look: 'center' }, [{ u: 0.45, act: null, face: 'dizzy' }]), chela({ face: 'proud', look: 'vos' })],
      fx: [{ kind: 'wavy', u0: 0, u1: 1, at: 'vos.mate' }],
      labels: [{ u0: 0.3, text: 'SIN LAVAR DESDE 2022 ✔', at: 'vos.head', dy: -170, big: true }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.5, h: 0, ax: 0, ay: -0.25, az: 0, shot: 'close' }],
      sounds: [{ u: 0.3, type: 'lib:correct_1', gain: 0.6 }, { u: 0.5, type: 'lib:faah_1', gain: 0.7 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Two-shot on the patio: tía Chela, happy, kisses the stinking gourd like a trophy while Tomás sits dizzy with stars around his head. Three ticks stacked: MISMO TERMO ✔, MISMA YERBA ✔, SIN LAVAR ✔. Slow push-in.',
    anim: patio({ people: [vos({ face: 'dizzy', look: 'cam' }), chela({ face: 'love', look: 'cam', pose: 'arms_up' })],
      fx: [{ kind: 'wavy', u0: 0, u1: 1, at: 'vos.mate' }, { kind: 'stars', u0: 0, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.05, text: 'MISMO TERMO ✔', xy: [520, 560] }, { u0: 0.12, text: 'MISMA YERBA ✔', xy: [520, 660] }, { u0: 0.19, text: 'SIN LAVAR ✔', xy: [520, 760], big: true }],
      cam3: [{ u: 0, a: -10, r: 4.0, h: 1.2, ax: -0.5, ay: 0.7, az: -1.0, shot: 'two' }, { u: 1, r: 3.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:party_horn_1', gain: 0.6 }, { u: 0.6, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'La cábala del mate en Qatar', thumb: { lines: ['NUNCA DEJES', 'DE CEBAR'] },
  caption: '¿Sabías que si en la final de Qatar dejabas de cebar mate antes del penal de Montiel, se rompía la cábala? 🧉⭐⭐⭐\nSeguime para más datos de mate.', hashtags: ['#mate', '#cabala', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Cábala chain reaction: during the penalty shoot-out of the 2022 final, stopping the mate would have broken the cábala, Montiel would have missed and Argentina would have no third star; so tía Chela makes Tomás cebar exactly like that day every match, with the same termo, the same yerba and the mate unwashed since 2022.',
    timeline: ['18 December 2022 at dusk on the family patio (with cut-aways to the stadium and the map as the imagined consequence); segment 5 onwards: any later match day, same patio.'],
    links: ['1 stopping the pour -> 2 the cábala breaks', '2 -> 3 the penalty goes into the stands', '3 -> 4 France champion, no third star', '4 -> 5 so tía Chela enforces the ritual', '5 -> 6 same termo, same yerba, unwashed mate', '6 -> 7 call to action'],
    objects: ['termo: Tomás\' left hand throughout', 'mate: Tomás\' right hand throughout; stinking from 6b'],
    facts: ['The 2022 World Cup final was played on 18 December 2022 at the Lusail stadium in Qatar.', 'Gonzalo Montiel scored the deciding penalty of the shoot-out (4-2 after 3-3).', 'It was Argentina\'s third World Cup title (the third star).', 'Argentina has about 47 million inhabitants.', 'A cábala is the Argentine football superstition of repeating exactly what you did when your team won.'],
    places: { patio: 'family patio at dusk with a round table', cancha: 'a stadium standing in for Lusail, seen from above', mapa: 'Argentina as a raised map' } },
  cast: { vos: 'Tomás, about 25, short dark hair, light blue shirt, beige trousers', chela: 'tía Chela, about 70: grey bun, glasses, white blouse, light blue scarf' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
