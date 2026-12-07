// Generator for docs/examples/0046s_agua_fria.json — first test of the Ricks Clips story structure (docs/research/ricksclips-analysis.md):
// hook = the strange action as a fact; "Viste," = context + stakes; doubters with one funny line; escalation with a counter (rondas);
// mid question "Esperá, ¿qué?"; mechanism ("Viste, la yerba seca es como una esponja"); payoff at the climax, no "seguime".
// Story: at the club's mate contest (the mate that lasts the most rondas wins) a 15-year-old wets the yerba with cold water first and beats
// doña Pochi, champion for twenty years. Fact kept true: wetting the yerba with cold or lukewarm water before the hot water (about 70–80 °C)
// keeps it from burning, so it gives its flavour slowly and lasts more rounds; boiling water burns it and it "se lava" sooner.
// Run: node docs/examples/0046s_agua_fria.js
const fs = require('fs'), path = require('path');
const NICO = { x: -0.75, z: 0.35 }, POCHI = { x: 0.75, z: 0.35 }, JUR = { x: 0, z: -0.9 };
const look = {
  nico: { size: 'teen', skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'curly', shirt: '#2f9e44', zip: true, pants: '#2b2f3a', shoes: '#f4f1ea', termo: '#8fd3ff' },
  pochi: { size: 'oldwoman', skin: '#f6d7bb', hair: '#cfcfcf', hairStyle: 'bun', glasses: true, dress: '#4b5b8a', shirt: '#8e44ad', shoes: '#9a2a2a', termo: '#c0392b' },
  jur: { size: 'old', skin: '#e9b98f', hair: '#dddddd', hairStyle: 'short', hat: 'boina', hatColor: '#2a2a3a', mustache: true, shirt: '#f2ece0', pants: '#4a3a2a', shoes: '#2a1d16' },
  a: { size: 'woman', skin: '#f6d7bb', hair: '#6b3a1e', hairStyle: 'ponytail', shirt: '#f39c12', pants: '#3b5b9a', shoes: '#2a2a2a' },
  b: { size: 'man', skin: '#e9b98f', hair: '#1d1d1d', hairStyle: 'short', shirt: '#c0392b', pants: '#2b2f3a', shoes: '#2a1d16', mustache: true },
  c: { size: 'kid', skin: '#f6d7bb', hair: '#e0b040', hairStyle: 'short', shirt: '#ffd23a', pants: '#3b5b9a', shoes: '#c0392b' } };
const P = (id, pos, k0 = {}, extra = []) => ({ id, look: look[id], keys: [{ u: 0, px: pos.x, pz: pos.z, face: 'smile', ...k0 }, ...extra] });
const nico = (k0, ex) => P('nico', NICO, { hold: 'both', ...k0 }, ex), pochi = (k0, ex) => P('pochi', POCHI, { hold: 'both', face: 'proud', ...k0 }, ex), jur = (k0, ex) => P('jur', JUR, k0, ex);
const crowd = (face = 'smile', ex = []) => [P('a', { x: -1.9, z: -1.3 }, { face }, ex), P('b', { x: 1.9, z: -1.4 }, { face }, ex), P('c', { x: -1.3, z: -1.8 }, { face }, ex)];
const patio = o => ({ world: 'patio', light: 'sun', seats: [], props: [], fx: [], sounds: [], ...o });
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 HOOK — the strange action, literally, in frame 0
say('Le echó agua fría al mate. En pleno julio.', 'tense',
  { f: 1, direction: 'Frame 0: close on Nico (15, curly hair, green zip jacket) pouring from an ice-blue termo into his gourd; cold drops spark off. Slow push-in. Behind him a woman gasps.',
    anim: patio({ people: [nico({ pour: 0.6, face: 'determined' }), pochi({ face: 'shock' }), ...crowd('surprised')],
      fx: [{ kind: 'stream', u0: 0.05, u1: 0.9, at: 'nico.spout', to: 'nico.mate', color: '#cfeeff', w: 7 }, { kind: 'drops', u0: 0.3, u1: 1, at: 'nico.mate', color: '#cfeeff', size: 0.02 }],
      cam3: [{ u: 0, on: 'nico.mate', a: 20, r: 2.1, h: 0.2, ax: 0.1, ay: 0.1, az: 0 }, { u: 1, r: 1.6, dur: 1 }],
      sounds: [{ u: 0.05, type: 'pour' }, { u: 0.6, type: 'lib:record_scratch_1', gain: 0.7 }] }) });

// 2 "Viste," — context and stakes, reveal pull-back
say('Viste, en el club del pueblo hay un concurso: gana el mate que aguanta más rondas sin lavarse.', 'warm',
  { f: 1.2, direction: 'Crane up and back: the club patio, a round table, the two contestants, the jury behind, neighbours watching. Sign CONCURSO DE MATE.',
    anim: patio({ people: [nico({ face: 'determined' }), pochi(), jur({ face: 'proud' }), ...crowd('happy')],
      labels: [{ u0: 0.1, text: 'CONCURSO DE MATE', xy: [520, 330], big: true }],
      cam3: [{ u: 0, a: 0, r: 2.6, h: 1.2, ax: 0, ay: 0.9, az: 0.2 }, { u: 1, a: -12, r: 6.2, h: 3.0, ax: 0, ay: 0.6, az: -0.3, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:whoosh_2', gain: 0.6 }, { u: 0.4, type: 'lib:party_horn_1', gain: 0.4 }] }) });

// 3 the champion
say('Y hace veinte años que gana la misma: doña Pochi, con agua a ochenta grados, como corresponde.', 'proud',
  { f: 1.1, direction: 'Doña Pochi (bun, glasses, purple cardigan) walks up to the lens, termo in hand, proud as a queen. Thermometer climbs to 80 °C. Counter 20 TÍTULOS.',
    anim: patio({ people: [nico({ face: 'smile' }), pochi({ face: 'proud', walk: true, pose: 'walk', pz: -0.3 }, [{ u: 0.5, pz: 0.35, walk: false, pose: 'termo', dur: 0.5 }]), jur(), ...crowd('happy')],
      gauge: { u0: 0.45, to: 80, max: 100, unit: ' °C' },
      cam3: [{ u: 0, on: 'pochi.head', a: -20, r: 2.6, h: -0.1, ax: 0, ay: -0.2, az: 0 }, { u: 1, a: -8, r: 1.8, dur: 1 }],
      sounds: [{ u: 0.45, type: 'lib:ding_2' }] }) });

// 4 the challenger walks in
say('Este año se anota Nico, quince años, con un termo de agua de la heladera.', 'funny',
  { f: 1, direction: 'Nico walks in toward camera with the ice-blue termo, frost drops falling off it. The camera tracks back in front of him.',
    anim: patio({ people: [nico({ walk: true, pose: 'walk', hold: 'termo', px: -0.9, pz: -1.2, face: 'smile' }, [{ u: 0.85, px: -0.75, pz: 0.35, walk: false, hold: 'both', dur: 0.85 }]), pochi({ face: 'sly' }), jur(), ...crowd('smile')],
      fx: [{ kind: 'drops', u0: 0, u1: 1, at: 'nico.spout', color: '#cfeeff', size: 0.018 }],
      cam3: [{ u: 0, on: 'nico.head', a: 5, r: 3.6, h: 0, ax: 0, ay: -0.4, az: 0 }, { u: 1, a: 0, r: 2.6, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:swish_1', gain: 0.5 }] }) });

// 5 doubter line
say('Pochi se ríe: ¿Agua fría? Nene, esto es un mate, no un tereré.', 'funny',
  { f: 1.1, direction: 'Close on Pochi laughing, pointing at the termo; slide sideways to Nico, unbothered.',
    anim: patio({ people: [nico({ face: 'bored' }), pochi({ face: 'laugh', pose: 'point', hold: 'termo', talk: true }), jur({ face: 'laugh' }), ...crowd('laugh')],
      cam3: [{ u: 0, on: 'pochi.head', a: -25, r: 2.0, h: -0.05, ax: 0, ay: -0.15, az: 0 }, { u: 0.65, on: 'pochi.head', a: -25, r: 2.0 }, { u: 1, on: 'nico.head', a: 20, r: 2.2, dur: 0.35 }],
      sounds: [{ u: 0.15, type: 'lib:huh_cat_1', gain: 0.5 }] }) });

// 6 everybody laughs
say('Todo el club se ríe. El jurado le da cinco minutos.', 'funny',
  { f: 0.9, direction: 'The jury (old man, boina, moustache) holds up five fingers, the neighbours laugh; quick push on the jury.',
    anim: patio({ people: [nico({ face: 'bored' }), pochi({ face: 'laugh' }), jur({ face: 'sly', pose: 'wave' }), ...crowd('laugh')],
      cam3: [{ u: 0, on: 'jur.head', a: 0, r: 3.4, h: 0.1, ax: 0, ay: -0.3, az: 0 }, { u: 1, r: 2.2, dur: 0.6 }],
      sounds: [{ u: 0.05, type: 'lib:bruh_1', gain: 0.5 }] }) });

// 7 the method
say('Pero Nico ni levanta la vista: moja la yerba con agua fría, espera un minuto, y recién ahí arranca con la caliente.', 'tense',
  { f: 1.4, direction: 'Close on Nico\'s gourd: a thin cold stream wets the yerba; clock tick; then a steaming stream from a second, red termo. Determined face.',
    anim: patio({ people: [nico({ face: 'determined', pour: 0.6 }, [{ u: 0.35, pour: 0, dur: 0.1 }, { u: 0.6, pour: 0.6, termoColor: '#c0392b', dur: 0.1 }]), pochi({ face: 'sly' }), jur(), ...crowd('smile')],
      fx: [{ kind: 'stream', u0: 0.02, u1: 0.33, at: 'nico.spout', to: 'nico.mate', color: '#cfeeff', w: 6 }, { kind: 'stream', u0: 0.62, u1: 0.98, at: 'nico.spout', to: 'nico.mate', color: '#e9f6ff', w: 7 }, { kind: 'bubbles', u0: 0.65, u1: 1, at: 'nico.mate' }],
      labels: [{ u0: 0.36, u1: 0.6, text: '1 MINUTO', at: 'nico.mate', dy: -170 }],
      cam3: [{ u: 0, on: 'nico.mate', a: 15, r: 1.4, h: 0.2, ax: 0, ay: 0.05, az: 0 }, { u: 1, a: 5, r: 1.2, dur: 1 }],
      sounds: [{ u: 0.03, type: 'pour' }, { u: 0.4, type: 'lib:tik_tik_1', gain: 0.6 }, { u: 0.62, type: 'pour' }] }) });

// 8 escalation with a counter
say('Ronda diez: los dos mates, verdes. Ronda veinte: el de Pochi sale clarito.', 'tense',
  { f: 1.2, direction: 'Wide two-shot across the table, a counter RONDAS climbs 10 → 20. Pochi\'s face drops; a sweat drop.',
    anim: patio({ people: [nico({ face: 'smile', act: 'drink' }), pochi({ face: 'smile', act: 'drink' }, [{ u: 0.55, face: 'worried', act: null, hold: 'both' }]), jur({ face: 'surprised' }), ...crowd('surprised')],
      counter: { u0: 0.05, u1: 0.9, from: 10, to: 20, label: 'RONDAS', lin: true },
      fx: [{ kind: 'sweat', u0: 0.6, u1: 1, at: 'pochi.head' }],
      cam3: [{ u: 0, a: 0, r: 3.8, h: 1.3, ax: 0, ay: 0.9, az: 0.35 }, { u: 1, a: 12, r: 3.2, dur: 1 }],
      sounds: [{ u: 0.1, type: 'tick' }, { u: 0.5, type: 'tick' }, { u: 0.6, type: 'lib:suspense_1', gain: 0.5 }] }) });

// 9 mid question
say('Esperá, ¿qué? ¿Un mate que arrancó frío aguanta más?', 'surprised',
  { f: 0.9, direction: 'Snap close-up: Pochi stares into her pale mate, then at Nico; the kid in the crowd scratches his head.',
    anim: patio({ people: [nico({ face: 'smile' }), pochi({ face: 'shock' }), jur({ face: 'confused' }), ...crowd('confused')],
      cam3: [{ u: 0, on: 'pochi.head', a: -10, r: 1.7, h: 0, ax: 0, ay: -0.1, az: 0 }, { u: 1, r: 1.5, dur: 1 }],
      sounds: [{ u: 0.05, type: 'lib:vine_boom_1', gain: 0.6 }] }) });

// 10 mechanism (hot)
say('Viste, la yerba seca es como una esponja: si el primer chorro está hirviendo, la quema y suelta todo el sabor de golpe.', 'warm',
  { f: 1.3, direction: 'Close on Pochi\'s gourd: steaming water hits the dry yerba, it hisses and steams, brown drops burst out; label QUEMADA.',
    anim: patio({ people: [nico({ face: 'smile' }), pochi({ face: 'worried', hold: 'both', pour: 0.6 }), jur(), ...crowd('smile')],
      fx: [{ kind: 'stream', u0: 0.05, u1: 0.5, at: 'pochi.spout', to: 'pochi.mate', color: '#fff4e0', w: 8 }, { kind: 'bubbles', u0: 0.2, u1: 1, at: 'pochi.mate' }, { kind: 'drops', u0: 0.45, u1: 1, at: 'pochi.mate', color: '#6b4a1e', size: 0.02, n: 6 }],
      labels: [{ u0: 0.55, text: 'QUEMADA', at: 'pochi.mate', dy: -160 }],
      cam3: [{ u: 0, on: 'pochi.mate', a: -15, r: 1.4, h: 0.25, ax: 0, ay: 0.05, az: 0 }, { u: 1, r: 1.1, dur: 1 }],
      sounds: [{ u: 0.05, type: 'pour' }, { u: 0.45, type: 'lib:glitch_1', gain: 0.4 }] }) });

// 11 mechanism (cold)
say('Mojada primero con agua fría, se hincha despacio y larga el sabor de a poco.', 'warm',
  { f: 1.1, direction: 'Whip to Nico\'s gourd: green foam, sparkles, calm; Nico sips, happy.',
    anim: patio({ people: [nico({ face: 'happy', act: 'drink' }), pochi({ face: 'worried' }), jur(), ...crowd('smile')],
      fx: [{ kind: 'bubbles', u0: 0.1, u1: 1, at: 'nico.mate' }, { kind: 'sparkle', u0: 0.5, u1: 1, at: 'nico.head' }],
      labels: [{ u0: 0.4, text: 'DE A POCO', at: 'nico.mate', dy: -170 }],
      cam3: [{ u: 0, on: 'nico.mate', a: 40, r: 2.2, h: 0.3, ax: 0, ay: 0.2, az: 0 }, { u: 0.25, a: 15, r: 1.5, dur: 0.25 }, { u: 1, r: 1.3, dur: 0.75 }],
      sounds: [{ u: 0.02, type: 'lib:whoosh_5', gain: 0.6 }, { u: 0.4, type: 'lib:magical_healing_1', gain: 0.4 }] }) });

// 12 climax
say('Ronda treinta: el de Pochi, lavado. Ronda cuarenta: Nico le pasa al jurado un mate verde, espumoso...', 'excited',
  { f: 1.4, direction: 'Counter 30 → 40. The jury drinks Nico\'s mate, his eyes turn to stars; the crowd cheers.',
    anim: patio({ people: [nico({ face: 'proud', hold: 'termo' }), pochi({ face: 'sad', hold: 'both' }), jur({ face: 'smile', hold: 'mate' }, [{ u: 0.55, act: 'drink', face: 'sip' }, { u: 0.8, act: null, face: 'starstruck' }]), ...crowd('surprised', [{ u: 0.8, face: 'happy' }])],
      counter: { u0: 0.02, u1: 0.5, from: 30, to: 40, label: 'RONDAS', lin: true },
      cam3: [{ u: 0, on: 'jur.head', a: 0, r: 4.2, h: 0.1, ax: 0, ay: -0.6, az: 0 }, { u: 0.5, on: 'jur.head', a: 0, r: 4.2, h: 0.1, ax: 0, ay: -0.6, az: 0 }, { u: 0.75, on: 'jur.head', a: 0, r: 1.9, h: 0, ax: 0, ay: -0.2, az: 0, dur: 0.25 }],
      fx: [{ kind: 'stars', u0: 0.8, u1: 1, at: 'jur.head' }],
      sounds: [{ u: 0.05, type: 'tick' }, { u: 0.3, type: 'tick' }, { u: 0.8, type: 'lib:correct_1', gain: 0.6 }] }) });

// 13 payoff at the peak, no outro
say('y Pochi, por primera vez en veinte años, le pide uno.', 'warm',
  { f: 1.2, direction: 'Pochi walks to Nico and holds out her hand, humble; Nico smiles and hands her the mate. Freeze on the handover.',
    anim: patio({ people: [nico({ face: 'happy', hold: 'mate', px: -0.55, pz: 1.0 }), pochi({ face: 'sad', hold: null, walk: true, pose: 'walk', px: 0.9, pz: 1.0 }, [{ u: 0.45, px: 0.15, walk: false, pose: 'shrug', face: 'smile', dur: 0.45 }]), jur({ face: 'starstruck' }), ...crowd('shock')],
      cam3: [{ u: 0, a: 0, r: 3.4, h: 0.4, ax: -0.2, ay: 0.85, az: 1.0 }, { u: 1, a: 0, r: 2.4, h: 0.3, dur: 1 }],
      sounds: [{ u: 0.5, type: 'lib:sonic_ring_1', gain: 0.5 }] }) });

const j = { id: '0046s_agua_fria', title: 'Agua fría', thumb: { lines: ['LE ECHÓ AGUA FRÍA', 'AL MATE'] },
  caption: 'Le echó agua fría al mate… y le ganó a la campeona 🧉🥶', hashtags: ['#mate', '#yerba', '#argentina', '#humor', '#mateargentino'],
  story: { logline: 'At the club mate contest a 15-year-old wets the yerba with cold water first and beats the twenty-year champion who cebas at 80 °C.',
    facts: ['Mate water is best at about 70–80 °C; boiling water burns the yerba.', 'Wetting the yerba with cold or lukewarm water first protects it, so it gives its flavour slowly and lasts more rounds.'],
    places: { patio: 'the club patio with a round table' } },
  cast: { nico: 'Nico, 15, curly hair, green zip jacket, ice-blue termo', pochi: 'doña Pochi, champion: bun, glasses, purple cardigan, red termo', jur: 'the jury: old man, boina, moustache' }, segments: S };
fs.writeFileSync(path.join(__dirname, '0046s_agua_fria.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.map(s => s.text).join(' ').split(/\s+/).length, 'words');
