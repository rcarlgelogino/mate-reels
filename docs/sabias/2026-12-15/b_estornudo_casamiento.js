// Generator for docs/sabias/2026-12-15/2026-12-15_estornudo_casamiento.json — "¿Sabías que…?" type "si", chain reaction:
// "¿Sabías que si estornudás arriba del mate en el casamiento de tu prima Sofía, en Chascomús, la yerba sale volando como papel picado
// y le cae entera en el vestido blanco?" -> the bride is green from head to toe -> red with rage -> the photographer shoots right then ->
// that photo is in the family album forever, with you beside her holding the empty gourd.
// No numbers needed (over-specific situation gag like 0044s / 0045s); Chascomús is a town in Buenos Aires province, by its lagoon.
// Run: node docs/sabias/2026-12-15/b_estornudo_casamiento.js
const fs = require('fs'), path = require('path');
const DAY = '2026-12-15', ID = DAY + '_estornudo_casamiento';
const rad = d => d * Math.PI / 180, at = (r, deg) => ({ x: +(r * Math.sin(rad(deg))).toFixed(3), z: +(r * Math.cos(rad(deg))).toFixed(3) });
const VOS = at(0.95, 165), SOFI = at(1.75, 215); const sofiFace = +(Math.atan2(VOS.x - SOFI.x, VOS.z - SOFI.z) * 180 / Math.PI).toFixed(1);
const TOWARD = [+(SOFI.x - VOS.x).toFixed(2), 0.6, +(SOFI.z - VOS.z).toFixed(2)]; // the sneeze blows the yerba from the gourd to Sofía
const WHITE = '#ffffff', GREEN = '#6f9a3a', YERBA = ['#6f9a3a', '#8fb84a', '#4f7a2a'];
const look = { vos: { skin: '#f6d7bb', hair: '#3a2416', hairStyle: 'short', shirt: '#2b2f3a', pants: '#2b2f3a', scarf: '#d43a3a' },
  sofi: { skin: '#f3d2b4', hair: '#6b3e22', hairStyle: 'bun', shirt: WHITE, dress: WHITE, size: 'woman' } };
const green = { ...look.sofi, shirt: GREEN, dress: GREEN, hair: '#4f7a2a' };
const vos = (k0 = {}, extra = []) => ({ id: 'vos', look: look.vos, keys: [{ u: 0, px: VOS.x, pz: VOS.z, faceTo: 'center', sit: true, s: 520, hold: 'mate', R: [45, -300], L: [-45, -235], face: 'happy', look: 'cam', ...k0 }, ...extra] });
const sofi = (lk, k0 = {}, extra = []) => ({ id: 'sofi', look: lk, keys: [{ u: 0, px: SOFI.x, pz: SOFI.z, faceTo: 'vos', s: 540, face: 'happy', look: 'cam', ...k0 }, ...extra] });
const patio = o => ({ world: 'patio', light: 'sun', seats: [VOS], props: [], fx: [], sounds: [], ...o });
const TWO = [{ u: 0, a: -8, r: 4.6, h: 1.6, ax: -0.4, ay: 0.7, az: -1.0, shot: 'two' }, { u: 1, r: 4.1, h: 1.4, dur: 1 }];
const S = []; const say = (text, emo, ...shots) => S.push({ text, emo, shots });

// 1 — the situation, very specific
say('¿Sabías que si estornudás arriba del mate en el casamiento de tu prima Sofía, en Chascomús,', 'tense',
  { f: 1.1, direction: 'Wide on a family patio decorated for a wedding party, sunny afternoon: you (Tomás, dark suit, red scarf) sit at the round table with a full gourd; your cousin Sofía, the bride, in a long white dress with her hair in a bun, stands beside you smiling at the camera. Labels CASAMIENTO DE SOFÍA, then CHASCOMÚS. Slow push-in.',
    anim: patio({ people: [vos({ face: 'happy' }), sofi(look.sofi, { face: 'love', look: 'cam' })],
      labels: [{ u0: 0.15, text: 'CASAMIENTO DE SOFÍA', xy: [520, 560], big: true }, { u0: 0.55, text: 'CHASCOMÚS', xy: [520, 660] }],
      cam3: [{ u: 0, a: -6, r: 5.4, h: 2.2, ax: -0.4, ay: 0.7, az: -1.0, shot: 'wide' }, { u: 1, r: 4.6, h: 1.8, dur: 1 }],
      sounds: [{ u: 0.15, type: 'lib:party_horn_1', gain: 0.5 }, { u: 0.55, type: 'lib:pop_1' }] }) },
  { f: 1, direction: 'Close on Tomás over his gourd: his nose twitches, his head tips back, eyes squeezed... a-a-a... Tense pause.',
    anim: patio({ people: [vos({ face: 'derp', look: 'cam' }, [{ u: 0.3, face: "pain", dur: 0.4 }]), sofi(look.sofi, { face: 'happy', look: 'vos' })],
      cam3: [{ u: 0, on: 'vos.head', a: -10, r: 2.6, h: 0, ax: 0, ay: -0.25, az: 0, shot: 'close' }, { u: 1, r: 2.2, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:hells_kitchen_suspense_1', gain: 0.6 }] }) });
// 2 — the sneeze
say('la yerba sale volando como papel picado', 'excited',
  { f: 1, direction: 'ACHÍS: Tomás bends forward over the gourd and sneezes; all the yerba blasts out of the mate in a green cloud of flakes, like confetti, straight towards Sofía. Small shake. Label ¡ACHÍS! big.',
    anim: patio({ people: [vos({ face: 'scream', look: 'center' }, [{ u: 0.1, bow: 0.25, dur: 0.08 }, { u: 0.2, mateEmpty: true }]), sofi(look.sofi, { face: 'happy', look: 'vos' }, [{ u: 0.3, face: 'surprised' }])],
      fx: [{ kind: 'burst', u0: 0.15, u1: 1, at: 'vos.mate', n: 120, speed: 2.0, secs: 1.4, colors: YERBA, dir: TOWARD }, { kind: 'puff', u0: 0.12, u1: 0.6, at: 'vos.mouth', size: 0.12, n: 4 }],
      labels: [{ u0: 0.12, text: '¡ACHÍS!', at: 'vos.head', dy: -170, big: true }], shake: [{ u0: 0.12, u1: 0.35, a: 4 }],
      cam3: TWO, sounds: [{ u: 0.12, type: 'lib:boom_2', gain: 0.5 }, { u: 0.14, type: 'lib:whoosh_5' }, { u: 0.4, type: 'lib:party_horn_1', gain: 0.5 }] }) });
// 3 — it lands on the dress
say('y le cae entera en el vestido blanco?', 'surprised',
  { f: 1.1, direction: 'Full shot on Sofía: the green flakes rain down over her, the white dress turns green in one go, even her hair bun. She freezes, mouth open. Label VESTIDO BLANCO, crossed out by VESTIDO VERDE.',
    anim: patio({ people: [vos({ face: 'shock', look: 'sofi', mateEmpty: true }), sofi(look.sofi, { face: 'shock', look: 'cam' })],
      fx: [{ kind: 'drops', u0: 0, u1: 1, at: 'sofi.head', n: 10, color: GREEN, size: 0.03, fall: 140 }, { kind: 'burst', u0: 0, u1: 0.6, at: 'sofi.head', n: 40, speed: 0.6, secs: 1.2, colors: YERBA, dir: [0, -0.6, 0.2] }],
      labels: [{ u0: 0.1, text: 'VESTIDO BLANCO', at: 'sofi.head', dy: -190 }],
      cam3: [{ u: 0, on: 'sofi.head', a: sofiFace + 25, r: 3.6, h: -0.3, ax: 0, ay: -0.6, az: 0, shot: 'full' }, { u: 1, r: 3.3, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:pop_2' }, { u: 0.5, type: 'lib:glass_crack_1', gain: 0.5 }] }) });
// 4 — green bride, red face
say('Sofía queda verde de la cabeza a los pies, y roja de furia.', 'funny',
  { f: 1, direction: 'Same frame, now Sofía stands completely green, dress and hair, flakes still falling. Label VERDE YERBA. Beat.',
    anim: patio({ people: [vos({ face: 'worried', look: 'sofi', mateEmpty: true }), sofi(green, { face: 'derp', look: 'cam' })],
      fx: [{ kind: 'drops', u0: 0, u1: 1, at: 'sofi.head', n: 4, color: GREEN, size: 0.025, fall: 120 }],
      labels: [{ u0: 0.1, text: 'VERDE YERBA', at: 'sofi.head', dy: -190, big: true }],
      cam3: [{ u: 0, on: 'sofi.head', a: sofiFace + 25, r: 3.3, h: -0.3, ax: 0, ay: -0.6, az: 0, shot: 'full' }],
      sounds: [{ u: 0.1, type: 'lib:huh_cat_1', gain: 0.6 }] }) },
  { f: 1, direction: 'Close-up punchline on Sofía: her face goes bright red with rage, steam out of her ears, she clenches her fists. Label ROJA DE FURIA. Push-in.',
    anim: patio({ people: [vos({ face: 'scared', look: 'sofi', mateEmpty: true }), sofi(green, { face: 'rage', look: 'cam' }, [{ u: 0.3, jump: 0.04, pose: 'arms_up' }])],
      fx: [{ kind: 'smoke', u0: 0.2, u1: 1, at: 'sofi.head', size: 0.35, color: '#e8e8e8' }],
      labels: [{ u0: 0.25, text: 'ROJA DE FURIA', at: 'sofi.head', dy: -180, big: true }], shake: [{ u0: 0.25, u1: 0.5, a: 3 }],
      cam3: [{ u: 0, on: 'sofi.head', a: sofiFace + 25, r: 2.6, h: 0, ax: 0, ay: -0.15, az: 0, shot: 'close' }, { u: 0.25, r: 2.6 }, { u: 0.5, r: 2.1, dur: 0.25 }],
      sounds: [{ u: 0.25, type: 'lib:vine_boom_1', gain: 0.9 }] }) });
// 5 — the photographer
say('Y justo en ese momento, el fotógrafo saca la foto.', 'tense',
  { f: 1.1, direction: 'Two-shot of Tomás with the empty gourd and green, furious Sofía beside him, both facing the camera: white flash, shutter click, the image freezes like a photo. Label CLIC.',
    anim: patio({ people: [vos({ face: 'scared', look: 'cam', mateEmpty: true }), sofi(green, { face: 'rage', look: 'cam' })], flash: 0.45, freeze: 0.5,
      labels: [{ u0: 0.48, text: 'CLIC', xy: [520, 560], big: true }],
      cam3: TWO, sounds: [{ u: 0.45, type: 'lib:camera_shutter_1' }] }) });
// 6 — forever
say('Y esa foto queda en el álbum de la familia para siempre, con vos al costado y cara de culpa.', 'funny',
  { f: 1.1, direction: 'The frozen photo: slow push-in on it while labels appear: ÁLBUM FAMILIAR, then PARA SIEMPRE. Sofía green and red-faced, Tomás tiny beside her.',
    anim: patio({ people: [vos({ face: 'scared', look: 'cam', mateEmpty: true }), sofi(green, { face: 'rage', look: 'cam' })], freeze: 0,
      labels: [{ u0: 0.1, text: 'ÁLBUM FAMILIAR', xy: [520, 560], big: true }, { u0: 0.5, text: 'PARA SIEMPRE', xy: [520, 660] }],
      cam3: [{ u: 0, a: -8, r: 4.1, h: 1.4, ax: -0.4, ay: 0.7, az: -1.0, shot: 'two' }, { u: 1, r: 3.6, dur: 1 }],
      sounds: [{ u: 0.1, type: 'lib:pop_1' }, { u: 0.5, type: 'lib:undertaker_bell_1', gain: 0.5 }] }) },
  { f: 1, direction: 'Close on Tomás in the photo: guilty face, holding up the empty gourd with no yerba in it. Label CARA DE CULPA.',
    anim: patio({ people: [vos({ face: 'worried', look: 'cam', mateEmpty: true }), sofi(green, { face: 'rage', look: 'vos' })],
      fx: [{ kind: 'sweat', u0: 0.1, u1: 1, at: 'vos.head' }],
      labels: [{ u0: 0.2, text: 'CARA DE CULPA', at: 'vos.head', dy: -170 }],
      cam3: [{ u: 0, on: 'vos.head', a: 0, r: 2.6, h: 0, ax: 0, ay: -0.25, az: 0, shot: 'close' }, { u: 1, r: 2.3, dur: 1 }],
      sounds: [{ u: 0.2, type: 'lib:awkward_pause_3', gain: 0.6 }] }) });
// 7 — call to action
say('Seguime para más datos de mate.', 'funny',
  { f: 1, direction: 'Wide on the patio: green Sofía glares at Tomás, who sips from the empty gourd as if nothing happened; green flakes everywhere on the bricks. Slow pull back.',
    anim: patio({ people: [vos({ face: 'sip', act: 'drink', look: 'cam', mateEmpty: true }), sofi(green, { face: 'angry', look: 'vos' })],
      fx: [{ kind: 'drops', u0: 0, u1: 1, at: 'sofi.head', n: 3, color: GREEN, size: 0.025, fall: 120 }],
      labels: [{ u0: 0.1, text: 'NO ESTORNUDES EN EL MATE', xy: [520, 560] }],
      cam3: [{ u: 0, a: -6, r: 4.4, h: 1.6, ax: -0.4, ay: 0.7, az: -1.0, shot: 'wide' }, { u: 1, r: 5.2, h: 2.1, dur: 1 }],
      sounds: [{ u: 0.02, type: 'lib:record_scratch_1', gain: 0.6 }, { u: 0.4, type: 'suck' }, { u: 0.7, type: 'lib:bruh_1', gain: 0.7 }] }) });

const j = { id: ID, title: 'Estornudo en el casamiento', thumb: { lines: ['NUNCA ESTORNUDES', 'ARRIBA DEL MATE'] },
  caption: '¿Sabías que si estornudás arriba del mate en el casamiento de tu prima, la yerba le cae entera en el vestido blanco? 🧉🤧👰\nSeguime para más datos de mate.', hashtags: ['#mate', '#casamiento', '#argentina', '#humor', '#sabiasque'],
  story: { logline: 'Over-specific chain gag: you sneeze over your mate at cousin Sofía\'s wedding in Chascomús, the yerba flies like confetti onto her white dress, she turns green and red with rage, the photographer shoots, and that photo stays in the family album forever.',
    timeline: ['A wedding party on a sunny afternoon in a family patio in Chascomús; one continuous moment.'],
    links: ['1 the situation, the sneeze builds', '2 the sneeze blows the yerba out of the gourd towards Sofía', '3 it lands on the white dress', '4 green dress, red face', '5 the flash at that exact moment', '6 the photo forever, you beside her', '7 call to action'],
    objects: ['mate: Tomás\' right hand; full -> empty from 2 on', 'dress: white until 3, green from 4'],
    facts: ['Chascomús is a town in Buenos Aires province, by the Chascomús lagoon.', 'Dry yerba is light, loose flakes: a strong blow scatters it.'],
    places: { patio: 'family patio dressed for a wedding party' } },
  cast: { vos: 'Tomás, about 25, short dark hair, dark suit, red scarf', sofi: 'Sofía, his cousin, the bride: long white dress, brown hair in a bun' },
  segments: S };
fs.writeFileSync(path.join(__dirname, ID + '.json'), JSON.stringify(j, null, 2) + '\n'); console.log('written', S.length, 'segments,', S.reduce((a, s) => a + s.shots.length, 0), 'shots');
