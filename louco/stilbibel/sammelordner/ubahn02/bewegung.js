// Sammelordner sammelordner/ubahn02: neue Bewegungen für „Streit in der U-Bahn“. Aufbau wie in A_figuren/02_animation/animation.js.
// AKTIONEN = einmalige Abläufe aus Schlüsselposen ({ dauer, pose(t) }), STIMMUNGEN = Endlos-Schleifen (bei(t) => { pose, gesicht }).
// Alle Kampfbewegungen sind von der Seite gebaut, Blick nach rechts. Für den Gegner gegenüber wird die Pose gespiegelt (im Reel: spiegel: true).
// Bewegungen zu zweit (duellA/duellB, rangelnA/rangelnB) laufen auf derselben Uhr: Im Reel beide mit ab: 0 bzw. imTakt: true starten.
// Eine Aktion darf mitgeben: schub(t) = Strecke in Metern, die sie selbst zurücklegt (Schritte), gesichtBei(t) = Gesicht über die Zeit, winkel(t) = Richtung des gehaltenen Dings (0 = senkrecht).
// Eine Stimmung darf in bei(t) neben pose und gesicht auch winkel liefern.
// Einheiten der Posen: Figur-Einheiten (Füße y = 1140, Hüfte 640, Schulter 372, Kopfmitte etwa 215; rund 686 Einheiten = 1 m).
import { POSEN, GESICHTER, mischen } from "../../A_figuren/01_figuren/figur.js";
import { HALTUNGEN as H0, AKTIONEN as A0 } from "../../A_figuren/02_animation/animation.js";

const P = (o, von = POSEN.stand) => ({ ...von, ...o, kopf: { ...von.kopf, ...(o.kopf || {}) } });
const EASE = { weich: (t) => t * t * (3 - 2 * t), rein: (t) => t * t, raus: (t) => 1 - (1 - t) * (1 - t), linear: (t) => t };
const TAU = Math.PI * 2, welle = (t, hz, versatz = 0) => Math.sin(t * hz * TAU + versatz), sanft = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const stoss = (t, takt, dauer) => { const u = ((t % takt) + takt) % takt; return u < dauer ? Math.sin(Math.PI * u / dauer) : 0; };
function spur(keys) {
  const dauer = keys[keys.length - 1][0];
  const pose = (t) => { if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b, e = "weich"] = keys[i]; return mischen(a, b, EASE[e]((t - t0) / (t1 - t0))); }
    return keys[keys.length - 1][1]; };
  return { dauer, pose };
}
const SS = H0.standSeite, SV = H0.sitzVorn, RU = H0.liegenRuecken;

// ------------------------------------------------------------------ Regel 1: Nichts wird am Bildrand abgeschnitten
// Die Bildfläche einer Figur ist nur ±430 Einheiten breit (RAND in C_ort/03_welt_licht/buehne.js). Was seitlich darüber hinausragt (Kopf bei starker Schräglage, Trittfuß, Schlagfaust), fehlt im Bild.
// mittig() rückt eine zu breite Pose in die Bildmitte und gleicht das über versatz aus. Den versatz setzen Abspieler und Ansicht als Verschiebung der ganzen Fläche um, dort wird nichts abgeschnitten.
// Alle Bewegungen dieser Datei laufen durch mittig(), auch jedes Zwischenbild.
const GRENZE = 388, HUEFTE = 640;
export function breite(p) {
  const r = (p.neigung || 0) * Math.PI / 180, st = 1 + (p.streck || 0), k = p.kopf || {}, seit = p.seit || 0;
  const kx = (k.dx || 0) * Math.cos(r) - (215 + (k.dy || 0) - HUEFTE) * st * Math.sin(r) + seit, sx = -(372 - HUEFTE) * st * Math.sin(r) + seit;
  const fuss = (f, w) => (Math.abs(w || 0) > 45 ? 42 : 78), xs = [kx - 158, kx + 158, sx - 150, sx + 150, seit - 140, seit + 140, p.handL[0] - 42, p.handL[0] + 42, p.handR[0] - 42, p.handR[0] + 42,
    p.fussL[0] - fuss(p.fussL, p.fussLWinkel), p.fussL[0] + fuss(p.fussL, p.fussLWinkel), p.fussR[0] - fuss(p.fussR, p.fussRWinkel), p.fussR[0] + fuss(p.fussR, p.fussRWinkel)];
  return [Math.min(...xs), Math.max(...xs)];
}
export function mittig(p) {
  const [a, b] = breite(p), s = b > GRENZE && a < -GRENZE ? (a + b) / 2 : b > GRENZE ? b - GRENZE : a < -GRENZE ? a + GRENZE : 0;
  if (!s) return p;
  const dr = (p.dreh || 0) * Math.PI / 180, v = p.versatz || [0, 0], x = ([px, py]) => [px - s, py];
  return { ...p, seit: (p.seit || 0) - s, handL: x(p.handL), handR: x(p.handR), fussL: x(p.fussL), fussR: x(p.fussR), versatz: [v[0] + s * Math.cos(dr), v[1] + s * Math.sin(dr)] };
}

// ------------------------------------------------------------------ Regel 2: Wer sich im Kampf fortbewegt, macht Schritte. Kein Fuß rutscht.
// Jeder Fuß hat eine eigene Spur in der Welt: Er steht fest oder wandert in einem Schritt (angehoben) zum nächsten Ort. Der Körper liegt immer über der Mitte beider Füße.
// plan = { L: [[von, bis, x], ...], R: [...] }: Der Fuß wandert zwischen von und bis (Sekunden) nach x (Einheiten ab Start, + = in Blickrichtung). hub = wie hoch er dabei abhebt.
// Liefert pose(t) mit den passenden Füßen und schub(t): so viele Meter ist die Figur seit dem Start in Blickrichtung gewandert. Der Abspieler zählt schub zum Standort dazu
// (bei spiegel: true in die Gegenrichtung). Bei weitem Stand geht die Figur von selbst in die Knie, damit die Beine reichen.
const METER = 1.8 / 1235;                                              // eine Figur-Einheit in Metern (MASS in C_ort/03_welt_licht/buehne.js)
function mitSchritten(basis, [startL, startR], plan, hub = 30) {
  const spurF = (start, zuege) => (t) => { let x = start, y = 0;
    for (const [a, b, ziel, h = hub] of zuege) { if (t >= b) { x = ziel; continue; } if (t > a) { const u = (t - a) / (b - a); y = h * Math.sin(Math.PI * u); x += (ziel - x) * sanft(u); } break; }
    return [x, y]; };
  const L = spurF(startL, plan.L), R = spurF(startR, plan.R), m0 = (startL + startR) / 2, weg = (t) => (L(t)[0] + R(t)[0]) / 2 - m0;
  return { dauer: basis.dauer, schub: (t) => weg(t) * METER,
    pose(t) { const p = basis.pose(t), s = weg(t), l = L(t), r = R(t), fl = [l[0] - s, 1140 - l[1]], fr = [r[0] - s, 1140 - r[1]];
      const dx = Math.min(430, Math.max(Math.abs(fl[0] - (p.seit || 0)), Math.abs(fr[0] - (p.seit || 0))) + 24), tief = 500 - Math.sqrt(492 * 492 - dx * dx) + 4;
      return { ...p, fussL: fl, fussR: fr, hocke: Math.max(p.hocke || 0, tief) }; } };
}
// Kampfstellung: leicht in den Knien, Oberkörper vor, beide Fäuste vor dem Kinn
const G = P({ hocke: 28, neigung: 8, handL: [124, 452], handR: [84, 500], kopf: { dx: 20, neigung: 3 }, fussL: [-64, 1140], fussR: [70, 1140] }, SS), g = (o) => P(o, G);

// Dose im Sitzen: Ruhe = Hand über dem rechten Oberschenkel, Ellbogen am Körper (armKnickMax). Hoch = Arm darf weit beugen, die Hand geht zum Mund.
const DOSE_RUHE = { handR: H0.sitzTrinken.handR, armRVorn: true, armKnickMax: 66, kipp: 0 };      // Ruhehaltung aus dem Baukasten (sitzTrinken)
const TRINK = { ...GESICHTER.neutral, braue: { art: "bogen", hoch: 10 }, auge: { art: "zu" }, mund: { art: "o", rx: 10, ry: 11 } };      // wie beim Glas im Baukasten

export const HALTUNGEN = { kampf: G, sitzDose: P(DOSE_RUHE, SV) };

export const AKTIONEN = {
  trittWucht: { name: "Wuchtiger Tritt", gruppe: "kampf", breit: true, phasen: [0.28, 0.38, 1.0], treffer: 0.38, staerke: 2.4, mimik: [[0.05, "wuetend"], [0.38, "grimasse"], [0.8, "streng"]],
    text: "Ein Schritt zurück in die Knie, das Knie schnellt hoch, der Oberkörper wirft sich nach hinten und das Bein stößt waagerecht durch. Der Tritt bleibt einen Moment stehen, die Arme fliegen als Gegengewicht nach hinten.",
    ...spur([[0, SS],
      [0.14, P({ hocke: 46, neigung: 12, seit: -16, handL: [96, 470], handR: [60, 510], fussL: [-84, 1140], fussR: [10, 1140], kopf: { dx: 20, neigung: 5 } }, SS), "raus"],
      [0.28, P({ hocke: 8, neigung: -10, handL: [-110, 520], handR: [120, 470], fussL: [-40, 1140], fussR: [120, 800], fussRWinkel: -26, kopf: { dx: 16, neigung: -4 } }, SS), "raus"],
      [0.38, P({ hocke: 4, neigung: -17, seit: 22, versatz: [34, -16], handL: [-216, 470], handR: [10, 424], fussL: [-30, 1140], fussR: [512, 556], fussRWinkel: -80, kopf: { dx: 14, neigung: 10 } }, SS), "rein"],
      [0.58, P({ hocke: 8, neigung: -15, seit: 18, versatz: [28, -6], handL: [-200, 492], handR: [24, 440], fussL: [-30, 1140], fussR: [490, 574], fussRWinkel: -76, kopf: { dx: 14, neigung: 8 } }, SS), "raus"],
      [0.8, P({ hocke: 14, neigung: -4, handL: [-60, 600], handR: [80, 560], fussR: [110, 950], fussRWinkel: -16 }, SS), "weich"],
      [1.0, SS, "weich"]]) },
  getroffenFlug: { name: "Getroffen und weggeflogen", gruppe: "kampf", breit: true, phasen: [0.07, 0.74, 1.0], treffer: 0.74, staerke: 2, mimik: [[0, "schock"], [0.74, "schmerz"]],
    text: "Reaktion auf einen Tritt in den Bauch: Der Körper klappt wie ein Taschenmesser zusammen, Hände und Füße fliegen nach vorn, er hebt ab und dreht sich nach hinten, schlägt auf dem Rücken auf und federt einmal. Die Flugstrecke gibt das Reel vor (weg mit bogen).",
    ...spur([[0, SS],
      [0.07, P({ neigung: 30, hocke: 26, seit: -46, streck: -0.07, handL: [210, 520], handR: [190, 560], fussL: [10, 1140], fussR: [50, 1130], kopf: { dx: 34, neigung: 22, dy: 10 } }, SS), "raus"],
      [0.2, P({ dreh: -24, versatz: [20, -90], neigung: 44, seit: -30, streck: -0.04, handL: [270, 600], handR: [250, 650], fussL: [170, 1040], fussR: [220, 990], fussLWinkel: -40, fussRWinkel: -50, frisurHub: 14, kopf: { dx: 36, neigung: 28, dy: 8 } }, SS), "raus"],
      [0.52, P({ dreh: -58, versatz: [110, -210], neigung: 36, seit: -20, handL: [280, 560], handR: [260, 610], fussL: [190, 1020], fussR: [240, 970], fussLWinkel: -50, fussRWinkel: -60, frisurHub: 12, kopf: { dx: 30, neigung: 20 } }, SS), "linear"],
      [0.74, P({ streck: -0.05, fussR: [90, 1090], fussL: [40, 1120] }, RU), "rein"], [0.84, P({ versatz: [240, -150], dreh: -86 }, RU), "raus"], [1.0, RU, "rein"]]) },
  aufrappeln: { name: "Aufrappeln", gruppe: "kampf", breit: true, phasen: [0.5, 0.8, 1.5], mimik: [[0, "schmerz"], [0.8, "wuetend"]],
    text: "Vom Rücken hoch: Kopf heben, auf die Hände stützen und aufsetzen, in die Hocke, hochdrücken, einmal den Kopf schütteln.",
    ...spur([[0, RU], [0.22, P({ handL: [170, 560], kopf: { dx: 0, dy: 0, neigung: 22 } }, RU), "weich"],
      [0.5, P({ dreh: -34, versatz: [110, -20], hocke: 150, neigung: 34, handL: [-150, 1000], handR: [-110, 1040], fussL: [90, 1140], fussR: [150, 1130], kopf: { dx: 20, neigung: 10 } }, SS), "weich"],
      [0.8, P({ hocke: 170, neigung: 26, handL: [80, 900], handR: [-60, 980], fussL: [-40, 1140], fussR: [90, 1140], kopf: { dx: 20, neigung: 8 } }, SS), "weich"],
      [1.05, P({ hocke: 30, neigung: -6, streck: 0.02, handL: [60, 560], handR: [-40, 600], kopf: { dx: 10, neigung: -8 } }, SS), "raus"],
      [1.2, P({ kopf: { dx: 24, neigung: 7 } }, SS), "weich"], [1.32, P({ kopf: { dx: 6, neigung: -5 } }, SS), "weich"], [1.5, SS, "weich"]]) },
  bibelschlag: { name: "Schlag mit dem Buch", gruppe: "kampf", breit: true, phasen: [0.25, 0.34, 0.9], treffer: 0.34, staerke: 2, mimik: [[0.05, "wuetend"], [0.34, "grimasse"], [0.7, "streng"]],
    text: "Das Buch wird weit hinter den Kopf geholt, ein kleiner Sprung, dann kracht es von oben auf den Kopf des Gegners. Der ganze Körper fällt in den Schlag. Das Buch liegt in der rechten Hand (gespiegelt: in der linken).",
    ...spur([[0, SS],
      [0.16, P({ neigung: -12, hocke: 30, streck: 0.02, handR: [-150, 110], armRVorn: true, handL: [170, 500], kopf: { dx: 14, neigung: -6 } }, SS), "raus"],
      [0.25, P({ neigung: -16, hocke: 6, streck: 0.04, versatz: [10, -46], handR: [-120, 40], armRVorn: true, handL: [190, 470], fussL: [-30, 1140], fussR: [30, 1120], kopf: { dx: 14, neigung: -8 } }, SS), "raus"],
      [0.34, P({ neigung: 26, hocke: 44, seit: 34, streck: -0.04, handR: [440, 320], armRVorn: true, handL: [-90, 600], fussR: [90, 1140], kopf: { dx: 24, neigung: 12 } }, SS), "rein"],
      [0.46, P({ neigung: 22, hocke: 40, seit: 30, handR: [430, 430], armRVorn: true, handL: [-80, 610], fussR: [90, 1140], kopf: { dx: 22, neigung: 9 } }, SS), "raus"],
      [0.62, P({ neigung: 20, hocke: 38, seit: 28, handR: [426, 410], armRVorn: true, handL: [-80, 610], fussR: [90, 1140], kopf: { dx: 22, neigung: 9 } }, SS), "weich"],
      [0.9, SS, "weich"]]) },
  kopftreffer: { name: "Treffer auf den Kopf", gruppe: "kampf", breit: true, phasen: [0.06, 0.2, 1.2], treffer: 0.06, mimik: [[0, "schock"], [0.2, "tot"], [1.0, "schmerz"]],
    text: "Reaktion auf einen Schlag von oben: Der Körper wird zusammengestaucht, die Frisur hüpft, dann schwankt er benommen dreimal hin und her.",
    ...spur([[0, SS],
      [0.06, P({ streck: -0.1, hocke: 80, handL: [-150, 610], handR: [160, 600], fussL: [-60, 1140], fussR: [70, 1140], kopf: { dx: 16, dy: 36, neigung: 16 } }, SS), "raus"],
      [0.2, P({ streck: 0.03, hocke: 30, frisurHub: 18, handL: [-170, 520], handR: [180, 500], kopf: { dx: 10, dy: -8, neigung: -6 } }, SS), "raus"],
      [0.42, P({ hocke: 44, neigung: -9, seit: -24, handL: [-120, 690], handR: [90, 700], kopf: { dx: 4, dy: 4, neigung: -12 } }, SS), "weich"],
      [0.66, P({ hocke: 40, neigung: 8, seit: 20, handL: [-60, 700], handR: [130, 690], kopf: { dx: 26, dy: 4, neigung: 12 } }, SS), "weich"],
      [0.9, P({ hocke: 36, neigung: -6, seit: -14, handL: [-110, 695], handR: [80, 700], kopf: { dx: 8, dy: 2, neigung: -9 } }, SS), "weich"],
      [1.2, SS, "weich"]]) },
  // Schlagabtausch zu zweit. duellA drängt vorwärts (im Ganzen etwa 0,8 m), duellB weicht zurück. Füße und Strecke kommen aus der Schrittfolge (mitSchritten), nicht aus den Schlüsselposen.
  duellA: { name: "Schlagabtausch, der Angreifer", gruppe: "kampf", breit: true, phasen: [0.3, 1.2, 2.6], treffer: 0.3, staerke: 1.4, mimik: [[0, "wuetend"], [0.74, "angst"], [1.1, "wuetend"], [1.74, "grimasse"], [2.2, "wuetend"]],
    text: "2,6 Sekunden zu zweit, zusammen mit duellB: Ausfallschritt mit gerader Faust ins Gesicht, nachsetzen, wegducken unter dem Haken, zwei schnelle Schritte und Aufwärtshaken aus der Hocke, weiter nachrücken, den Doppelhammer mit den Armen über dem Kopf abfangen, wegstoßen. Jeder Schlag hat seinen Schritt, kein Fuß rutscht.",
    ...mitSchritten(spur([[0, G],
      [0.2, g({ neigung: 2, handL: [40, 430] }), "raus"],
      [0.3, g({ neigung: 16, seit: 60, handL: [450, 290], handR: [120, 500], kopf: { dx: 26, neigung: 6 } }), "rein"],
      [0.46, g({ neigung: 12, seit: 20, handL: [220, 400] }), "raus"], [0.62, G, "weich"],
      [0.74, g({ hocke: 150, neigung: 16, streck: -0.05, handL: [90, 250], handR: [130, 270], kopf: { dx: 24, dy: 14, neigung: 12 } }), "rein"],
      [0.98, g({ hocke: 150, neigung: 16, streck: -0.05, handL: [90, 250], handR: [130, 270], kopf: { dx: 24, dy: 14, neigung: 12 } }), "linear"],
      [1.1, g({ hocke: 120, neigung: 10, seit: 20, handL: [80, 640], handR: [150, 300] }), "weich"],
      [1.2, g({ hocke: 0, neigung: -4, seit: 70, streck: 0.05, versatz: [0, -30], handL: [440, 200], handR: [150, 480], kopf: { dx: 16, neigung: -6 } }), "rein"],
      [1.4, g({ hocke: 14, seit: 20, handL: [260, 330] }), "raus"], [1.6, G, "weich"],
      [1.74, g({ hocke: 70, streck: -0.06, neigung: 4, handL: [150, 170], handR: [110, 200], kopf: { dx: 18, dy: 16 } }), "rein"],
      [1.95, g({ hocke: 90, streck: -0.09, neigung: 4, handL: [150, 215], handR: [110, 240], kopf: { dx: 18, dy: 22 } }), "raus"],
      [2.2, g({ neigung: 20, seit: 26, handL: [300, 400], handR: [270, 430] }), "rein"],
      [2.36, g({ neigung: -6, seit: -30, handL: [200, 420], handR: [170, 450] }), "raus"],
      [2.6, G, "weich"]]), [-64, 70], {
      R: [[0.18, 0.32, 220], [0.98, 1.1, 380], [1.24, 1.4, 500], [1.6, 1.74, 620]],
      L: [[0.4, 0.58, 80], [1.1, 1.2, 250], [1.44, 1.6, 370], [1.95, 2.15, 490]] }) },
  duellB: { name: "Schlagabtausch, der Zurückweichende", gruppe: "kampf", breit: true, phasen: [0.78, 1.74, 2.6], treffer: 1.74, staerke: 1.4, mimik: [[0, "wuetend"], [0.3, "schmerz"], [0.64, "wuetend"], [1.24, "schock"], [1.58, "wuetend"]],
    text: "Gegenstück zu duellA (im Reel gespiegelt): Der Kopf fliegt vom Treffer nach hinten, zwei Schritte zurück, weiter Haken ins Leere, vom Aufwärtshaken angehoben und im Sprung nach hinten gesetzt, noch ein Schritt, beide Fäuste hoch und als Doppelhammer herunter, weggestoßen zwei Schritte zurück.",
    ...mitSchritten(spur([[0, G], [0.3, G, "linear"],
      [0.36, g({ neigung: -16, seit: -34, handL: [60, 380], handR: [20, 420], frisurHub: 12, kopf: { dx: -4, neigung: -24, dy: -4 } }), "raus"],
      [0.52, g({ neigung: -8, seit: -20, kopf: { dx: 6, neigung: -12 } }), "weich"],
      [0.64, g({ neigung: -10, handR: [-150, 380], armRVorn: true, kopf: { dx: 20, neigung: 0 } }), "raus"],
      [0.78, g({ neigung: 18, seit: 84, handR: [480, 280], handL: [170, 460], armRVorn: true, kopf: { dx: 28, neigung: 8 } }), "rein"],
      [0.94, g({ neigung: 26, seit: 104, handR: [450, 440], handL: [180, 470], armRVorn: true, kopf: { dx: 30, neigung: 12 } }), "raus"],
      [1.14, g({ neigung: 12, seit: 16 }), "weich"],
      [1.24, g({ neigung: -20, seit: -40, streck: 0.05, versatz: [0, -40], handL: [-150, 300], handR: [-190, 360], frisurHub: 16, kopf: { dx: 0, neigung: -30, dy: -10 } }), "raus"],
      [1.44, g({ neigung: -8, seit: -30, hocke: 50, handL: [-60, 560], handR: [-20, 600], kopf: { dx: 8, neigung: -10 } }), "rein"],
      [1.58, g({ neigung: -8, hocke: 10, streck: 0.04, handL: [60, 70], handR: [20, 60], armRVorn: true, kopf: { dx: 14, neigung: -6 } }), "raus"],
      [1.74, g({ neigung: 24, seit: 80, hocke: 50, streck: -0.04, handL: [470, 300], handR: [440, 320], armRVorn: true, kopf: { dx: 26, neigung: 12 } }), "rein"],
      [1.95, g({ neigung: 20, seit: 76, hocke: 44, handL: [466, 340], handR: [436, 360], armRVorn: true }), "raus"],
      [2.2, g({ neigung: 20, seit: 26, handL: [300, 400], handR: [270, 430] }), "rein"],
      [2.36, g({ neigung: -6, seit: -44, handL: [200, 420], handR: [170, 450] }), "raus"],
      [2.6, G, "weich"]]), [-64, 70], {
      L: [[0.32, 0.48, -230], [1.22, 1.46, -430, 60], [1.5, 1.66, -560], [2.36, 2.52, -700]],
      R: [[0.48, 0.64, -90], [1.22, 1.46, -290, 60], [2.22, 2.38, -480]] }) },
  // Handgriff für die Dose im Sitzen, nach der Regel aus B_dinge/04_objekte/handgriffe.js (Glas): Die Hand umfasst den unteren Teil, die Dose steht senkrecht (winkel 0), der Ellbogen bleibt am Körper.
  // Zum Trinken geht der Rand an den Mund, dann kippt die Dose zu uns (kipp), der Boden dreht sich zur Kamera. Dabei Augen zu und kleiner runder Mund, danach zufrieden.
  dosenSchluck: { name: "Im Sitzen trinken (Dose)", gruppe: "koerper", sitz: "vorn", phasen: [0.36, 0.6, 1.7], treffer: 0.6,
    text: "Sitzt von vorn, die Dose steht in der rechten Hand über dem Oberschenkel. Die Hand führt sie senkrecht zum Mund, dann kippt sie zu uns: Der Rand bleibt am Mund, der Boden dreht sich zur Kamera. Augen zu, kleiner runder Mund. Absetzen, zufriedenes Gesicht.",
    winkel: A0.trinkenSitz.winkel, gesichtBei: A0.trinkenSitz.gesichtBei, dauer: A0.trinkenSitz.dauer, pose: A0.trinkenSitz.pose },      // seit 10.12.2026 die Bewegung des Baukastens (Teil 2, trinkenSitz): ein Armweg für alles Trinken
};

for (const A of Object.values(AKTIONEN)) { const roh = A.pose; A.pose = (t) => mittig(roh(t)); }      // Regel 1 gilt für jede Aktion

const SCHLAF = { braue: { art: "bogen", hoch: 4, neig: -4 }, auge: { art: "zu" }, mund: { art: "linie", bogen: -3 } }, SCHNARCH = { ...SCHLAF, mund: { art: "o", rx: 11, ry: 13 } };
const SING = [{ braue: { art: "bogen", hoch: 24 }, auge: { art: "bogen" }, mund: { art: "offen" } }, { braue: { art: "bogen", hoch: 20 }, auge: { art: "bogen" }, mund: { art: "o", rx: 20, ry: 24 } }];
const rangel = (t, vz) => { const p = vz * welle(t, 1.1), q = welle(t, 2.2), tritt = (ph) => { const u = (((t * 2.2 + ph) % 1) + 1) % 1; return u < 0.4 ? Math.sin(Math.PI * u / 0.4) : 0; };
  return P({ neigung: 16 + 6 * p, hocke: 34 + 8 * q, seit: 26 * p, handL: [206 + 16 * p, 392 + 8 * q], handR: [180 + 16 * p, 430 - 8 * q], kopf: { dx: 22, neigung: 12 + 4 * q, dy: 6 },
    fussL: [-70, 1140 - 22 * tritt(0)], fussR: [70, 1140 - 22 * tritt(0.5)] }, SS); };

export const STIMMUNGEN = {
  predigen: { name: "Predigen", text: "Von vorn: Der Zeigefinger der linken Hand sticht im Takt nach oben, die rechte hält das Buch vor die Brust. Alle gut drei Sekunden ein großer Ausruf: beide Arme reißen hoch, das Buch ragt in die Luft, ein kleiner Hüpfer. Gesicht kommt aus dem Reel (mit spricht: true bewegt sich der Mund).",
    bei(t) { const u = t % 3.2, ruf = sanft((u - 2.1) / 0.22) * (1 - sanft((u - 2.9) / 0.25)), w = welle(t, 1.9), k = stoss(t, 0.53, 0.2), d = 0.4 * welle(t, 0.31);
      return { pose: P({ streck: 0.015 + 0.02 * ruf + 0.008 * w, neigung: 2.5 * welle(t, 0.62), versatz: [0, -16 * ruf * Math.abs(welle(t, 3.6))],
        handL: [-236 + 30 * w - 10 * ruf, 70 - 34 * k - 40 * ruf], fingerL: 1 - ruf, armLVorn: true, handR: [176 + 12 * w + 60 * ruf, 470 - 16 * k - 400 * ruf], armRVorn: true,
        kopf: { dy: -6 - 6 * ruf, neigung: -4 * ruf + 3 * welle(t, 0.62), dreh: d, dx: 8 * d } }) }; } },
  schimpfen: { name: "Schimpfen", text: "Von der Seite: vorgebeugt, der Zeigefinger sticht im schnellen Takt auf den anderen ein, die zweite Faust liegt an der Hüfte, der Kopf stößt bei jedem Wort mit.",
    bei(t) { const k = stoss(t, 0.46, 0.2);
      return { pose: P({ neigung: 9 + 5 * k, hocke: 8, seit: 10 + 8 * k, handL: [176 + 84 * k, 420 - 30 * k], fingerL: 1, handR: [-44, 612], fussR: [52, 1140], kopf: { dx: 20 + 8 * k, neigung: 3 + 4 * k } }, SS) }; } },
  doesen: { name: "Dösen im Sitzen", text: "Sitzt von vorn mit verschränkten Armen. Der Kopf sinkt langsam zur Seite, der Mund schnarcht, dann schreckt er kurz hoch und sinkt wieder.",
    bei(t) { const u = t % 4.2, sink = sanft(u / 2.9) * (1 - sanft((u - 3.05) / 0.14)), hoch = stoss(u - 3.05, 100, 0.34) * (u >= 3.05 ? 1 : 0);
      return { gesicht: sink > 0.45 && welle(t, 0.7) > 0 ? SCHNARCH : SCHLAF,
        pose: P({ streck: -0.015 + 0.012 * welle(t, 0.28) + 0.03 * hoch, handL: [46, 770], handR: [-52, 784], armLVorn: true, armRVorn: true, kopf: { dy: 6 + 24 * sink - 10 * hoch, neigung: 5 + 13 * sink, dx: 10 * sink } }, SV) }; } },
  zuschauen: { name: "Zuschauen im Sitzen", text: "Sitzt von vorn, die Dose in der rechten Hand über dem Oberschenkel, senkrecht, Ellbogen am Körper. Der Kopf wandert wie beim Tennis hin und her, alle zwei Sekunden ein kleiner Hüpfer vor Vergnügen.",
    bei(t) { const d = 0.55 * welle(t, 0.42), k = stoss(t, 1.9, 0.3);
      return { winkel: 0, pose: P({ streck: -0.01 + 0.025 * k, ...DOSE_RUHE, handR: [DOSE_RUHE.handR[0], DOSE_RUHE.handR[1] - 10 * k], kopf: { dreh: d, dx: 8 * d, dy: 4 - 6 * k, neigung: 2 * d } }, SV) }; } },
  singen: { name: "Singen im Sitzen", text: "Schunkelt im Sitzen, die Dose in der rechten Hand hoch erhoben, die linke dirigiert, Kopf im Nacken, Mund weit offen.",
    bei(t) { const w = welle(t, 0.75), k = Math.abs(welle(t, 1.5));
      return { winkel: 0, gesicht: SING[Math.floor(t * 3) % 2], pose: P({ neigung: 5 * w, streck: 0.01 + 0.02 * k, handR: [168 + 26 * w, 430 - 30 * k], armRVorn: true, armKnickMax: 150,
        handL: [-176 + 40 * welle(t, 1.5, 0.8), 600 + 46 * welle(t, 1.5)], armLVorn: true, kopf: { neigung: 7 * w, dy: -6 - 4 * k, dx: 6 * w } }, SV) }; } },
  rangelnA: { name: "Rangeln, linker Kämpfer", text: "Zu zweit mit rangelnB (im Reel gespiegelt, beide mit imTakt: true): Hände an den Schultern des anderen, Köpfe zusammen, beide schieben sich hin und her und trippeln dabei.",
    bei(t) { return { pose: rangel(t, 1) }; } },
  rangelnB: { name: "Rangeln, rechter Kämpfer", text: "Gegenstück zu rangelnA: Wenn der eine schiebt, weicht der andere zurück.", bei(t) { return { pose: rangel(t, -1) }; } },
  purzeln: { name: "Durch die Luft purzeln", text: "Für Rauswurf und Flug: Der Körper dreht sich um seine Mitte (anderthalb Umdrehungen pro Sekunde), Arme und Beine weit gespreizt und rudernd. Die Flugbahn gibt das Reel vor.",
    bei(t) { const grad = t * 520, a = grad * Math.PI / 180, w = welle(t, 3.1);
      return { gesicht: "schock", pose: P({ dreh: grad % 360, versatz: [-480 * Math.sin(a), -480 * (1 - Math.cos(a))], streck: 0.02, frisurHub: 10,
        handL: [-236, 330 + 70 * w], handR: [236, 330 - 70 * w], armLVorn: true, fussL: [-150, 1090 + 30 * w], fussR: [150, 1090 - 30 * w] }) }; } },
};
for (const S of Object.values(STIMMUNGEN)) { const roh = S.bei; S.bei = (t) => { const m = roh(t); return { ...m, pose: mittig(m.pose) }; }; }      // Regel 1 gilt für jede Stimmung
