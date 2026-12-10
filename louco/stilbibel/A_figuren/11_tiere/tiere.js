// Teil 11 der Stil-Bibel: Tiere in Bewegung. Katze, Maus und Vogel (Rigs in ./katze.js, ./maus.js, ./vogel.js).
// Gleiche Regeln wie bei der Figur: Jede Bewegung ist eine Funktion der Zeit und liefert Pose + Gesicht. Nichts ist von Hand gezeichnet,
// alles entsteht aus wenigen Schlüsselposen und wird dazwischen gemischt. Auch ein Tier steht nie starr (katzeLeerlauf, mausLeerlauf, vogelLeerlauf).
// Alle Tiere stehen am Ende in TIERE: gleiche Felder, damit Seiten und Szenen sie gleich behandeln können.
import { mischen, blinzeln } from "../01_figuren/figur.js";
import { katze, katzeSVG, KATZE_POSEN, KATZEN_GESICHTER, KATZE_GROESSE, katzenPose, katzenKopf, katzeReichweite } from "./katze.js";
import { maus, mausSVG, MAUS_POSEN, MAUS_GESICHTER, MAUS_GROESSE, mausPose, mausKopf, mausSchnauze, mausReichweite } from "./maus.js";
import { vogel, vogelSVG, VOGEL_POSEN, VOGEL_GESICHTER, VOGEL_GROESSE, vogelPose, vogelKopf, vogelHuefte, vogelReichweite } from "./vogel.js";

const TAU = Math.PI * 2, weich = (x) => x * x * (3 - 2 * x), klemm = (x) => Math.max(0, Math.min(1, x)), rund = (x) => ((x % 1) + 1) % 1;
const STAND_Y = 1140, S = KATZE_POSEN.stand, SITZ = KATZE_POSEN.sitz;
const zufall = (n) => Math.abs(Math.sin(n * 91.7) * 43758.5453) % 1;

/** Weicher Übergang 0..1 zwischen den Zeiten a und b */
const nach = (t, a, b) => weich(klemm((t - a) / (b - a)));
/** keys: [[Zeit, Pose], ...]. Liefert die Pose zur Zeit t, zwischen den Schlüsseln weich gemischt. */
function folge(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) return mischen(keys[i][1], keys[i + 1][1], weich((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])));
  return keys[keys.length - 1][1];
}

// ================================================================== Katze
// ------------------------------------------------------------------ Immer aktiv
/** Ein Ohr zuckt alle paar Sekunden kurz. Liefert 0..1. */
export function ohrZucken(t, saat = 0) {
  const takt = 2.7, n = Math.floor(t / takt + saat * 0.41), u = t + saat * 0.41 * takt - n * takt - (0.4 + zufall(n + saat) * (takt - 0.9));
  return u < 0 || u > 0.22 ? 0 : Math.sin(Math.PI * u / 0.22);
}
/** Leerlauf für jede Katzen-Pose: Atmen im Körper, Schwanzspitze pendelt, ein Ohr zuckt. tief > 1 = tiefes Atmen (Schlaf). */
export function katzeLeerlauf(p, t, saat = 0, tief = 1) {
  const a = Math.sin((tief > 1 ? 1.5 : 2.3) * t + saat * 1.7);
  return { ...p, dick: p.dick * (1 + 0.022 * tief * a), kopf: { ...p.kopf, dy: p.kopf.dy + 1.1 * tief * a }, zuck: Math.max(p.zuck, ohrZucken(t, saat)),
    schwanz: { ...p.schwanz, welle: p.schwanz.welle + 16 * Math.sin(t * 1.7 + saat), winkel: p.schwanz.winkel + 3 * Math.sin(t * 0.8 + saat * 2) } };
}

// ------------------------------------------------------------------ Gehen und Rennen
/** Geschlossene weiche Bahn durch Stützpunkte [[Phase, x, y], ...]. Phasen aufsteigend in 0..1, der erste Punkt bei Phase 0. */
function bahn(keys, ph) {
  const n = keys.length, K = (j) => { const k = keys[((j % n) + n) % n]; return [k[0] + Math.floor(j / n), k[1], k[2]]; };
  ph = rund(ph); let i = 0; while (i + 1 < n && keys[i + 1][0] <= ph) i++;
  const a = K(i - 1), b = K(i), c = K(i + 1), d = K(i + 2), w = c[0] - b[0], u = (ph - b[0]) / w, u2 = u * u, u3 = u2 * u;
  const h = (k) => { const m0 = (c[k] - a[k]) / (c[0] - a[0]) * w, m1 = (d[k] - b[k]) / (d[0] - b[0]) * w;
    return (2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[k] + (u3 - u2) * m1; };
  return [h(1), h(2)];
}
/** Weg einer Pfote über eine Schrittfolge. q = Phase seit dem Aufsetzen bei x0. Am Boden (q < auf) wandert sie gleichmäßig um weg nach hinten:
 *  Dort rutscht nichts. In der Luft folgt sie den Stützpunkten luft = [[q, x, y], ...]. boden = Höhe, auf der die Pfote steht. */
function pfotenweg(q, auf, x0, weg, luft, boden = STAND_Y) {
  q = rund(q); if (q < auf) return [x0 - weg * q / auf, boden];
  const [x, y] = bahn([[0, x0, boden], [auf, x0 - weg, boden], ...luft], q); return [x, Math.min(boden, y)];
}

// Gehen: Viertakt. Reihenfolge wie bei echten Katzen: hinten nah, vorn nah, hinten fern, vorn fern. Immer mindestens zwei Pfoten am Boden.
// Die Vorderpfote einer Seite hebt ab, kurz bevor die Hinterpfote derselben Seite fast an derselben Stelle aufsetzt.
export const KATZE_GEH_DAUER = 0.64;                                    // Sekunden pro Schrittfolge (alle vier Pfoten einmal)
const SCHRITT = 104, AM_BODEN = 0.64, HUB_V = 46, HUB_H = 38, GEH_HOCH = 995;
export const katzeGehWeg = (groesse = KATZE_GROESSE) => groesse * SCHRITT / AM_BODEN;   // Strecke pro Schrittfolge: so schnell muss die Katze verschoben werden, damit keine Pfote rutscht
/** Wann welche Pfote am Boden steht: [Name, Beginn, Anteil] in Anteilen der Schrittfolge. Für Taktanzeigen und Töne. */
export const KATZE_GEH_TAKT = [["hinten nah", 0, AM_BODEN], ["vorn nah", 0.25, AM_BODEN], ["hinten fern", 0.5, AM_BODEN], ["vorn fern", 0.75, AM_BODEN]];
export function katzeGehPose(phase) {
  const ph = rund(phase), a = AM_BODEN, s = SCHRITT, h = s / 2;
  // vorn: Die Pfote klappt hoch (das Gelenk zeigt nach vorn), schwingt vor, greift aus und setzt auf
  const vorn = (q, x0) => pfotenweg(q, a, x0 + h, s, [[a + 0.09, x0 - h + 2, STAND_Y - 0.72 * HUB_V], [a + 0.2, x0 + 2, STAND_Y - HUB_V], [a + 0.3, x0 + h + 3, STAND_Y - 0.34 * HUB_V]]);
  // hinten: Die Ferse steigt zuerst hoch nach hinten, dann holt die Pfote flach nach vorn
  const hinten = (q, x0) => pfotenweg(q, a, x0 + h, s, [[a + 0.08, x0 - h - 2, STAND_Y - 0.7 * HUB_H], [a + 0.19, x0 - 4, STAND_Y - HUB_H], [a + 0.3, x0 + h + 2, STAND_Y - 0.3 * HUB_H]]);
  const w = Math.cos(2 * TAU * (ph - 0.07));                           // +1, wenn ein Vorderbein senkrecht unter der Schulter steht: Schulter oben, Becken unten
  return katzenPose({ koerper: [0, GEH_HOCH + 1.2 * Math.sin(2 * TAU * ph)], neig: 1.7 * w,
    pfoteHN: hinten(ph, -56), pfoteVN: vorn(ph - 0.25, 56), pfoteHF: hinten(ph - 0.5, -39), pfoteVF: vorn(ph - 0.75, 73),
    kopf: { dy: 5.5 * w, dx: 2 + 1.5 * Math.sin(2 * TAU * (ph - 0.07)), dreh: 0.48 },                // der Kopf nickt gegen die Schultern
    schwanz: { winkel: 46 + 4 * Math.sin(2 * TAU * ph - 1.1), biegung: 54, welle: 22 * Math.sin(TAU * ph - 0.9) } });   // der Schwanz schwingt nach
}

// Rennen: Galopp in vier Abschnitten. 1 Die Hinterpfoten setzen weit vorn unter dem Körper auf (Rücken rund) und stoßen ab.
// 2 Gestreckter Flug: Vorderbeine weit nach vorn, Hinterbeine weit nach hinten, Körper lang und flach, Schwanz in Verlängerung.
// 3 Die Vorderpfoten fangen auf und ziehen den Körper über sich. 4 Gesammelter Flug: Rücken rund, die Hinterpfoten schwingen an den Vorderpfoten vorbei nach vorn.
export const KATZE_RENN_DAUER = 0.42;
const REN = { weg: 550, aufH: 0.24, aufV: 0.22, vorn: 0.5, fernH: 0.05, fernV: 0.06, xH: 22, xV: 136 };   // weg = Strecke pro Sprung in Grundmaßen
export const katzeRennWeg = (groesse = KATZE_GROESSE) => groesse * REN.weg;
export const KATZE_RENN_TAKT = [["hinten nah", 0, REN.aufH], ["hinten fern", REN.fernH, REN.aufH], ["vorn nah", REN.vorn, REN.aufV], ["vorn fern", REN.vorn + REN.fernV, REN.aufV]];
export function katzeRennPose(phase) {
  const ph = rund(phase), R = REN;
  const hinten = (q, dx) => pfotenweg(q, R.aufH, R.xH + dx, R.weg * R.aufH, [[0.36, -190 + dx, 1072], [0.48, -180 + dx, 1062], [0.62, -112 + dx, 1080], [0.76, -34 + dx, 1102], [0.87, 30 + dx, 1112], [0.95, 40 + dx, 1127]]);
  const vorn = (q, dx) => pfotenweg(q, R.aufV, R.xV + dx, R.weg * R.aufV, [[0.32, -16 + dx, 1118], [0.44, -12 + dx, 1106], [0.52, 12 + dx, 1094], [0.66, 92 + dx, 1078], [0.8, 182 + dx, 1082], [0.92, 176 + dx, 1104]]);
  const g = 0.5 + 0.5 * Math.cos(TAU * (ph - 0.9));                    // 1 = ganz gesammelt (kurz vor dem Aufsetzen der Hinterpfoten), 0 = ganz gestreckt
  const lang = 114 - 32 * g, dick = 49 + 8 * g, neig = 7 * Math.sin(TAU * (ph - 0.03)), cy = 1002 + 27 * g;
  const vy = cy - Math.sin(neig * Math.PI / 180) * lang;               // Höhe des vorderen Körperendes: Der Kopf gleicht sie aus und bleibt fast ruhig
  return katzenPose({ koerper: [0, cy], lang, dick, neig, buckel: 0.62 * g ** 1.3 - 0.03 * (1 - g),
    pfoteHN: hinten(ph, 0), pfoteHF: hinten(ph - R.fernH, 14), pfoteVN: vorn(ph - R.vorn, 0), pfoteVF: vorn(ph - R.vorn - R.fernV, 14),
    kopf: { dx: 8 + 6 * (1 - g), dy: 1014 + 5 * Math.sin(TAU * (ph - 0.55)) - vy, neigung: -0.3 * neig, dreh: 0.6 }, ohr: 0.5,
    schwanz: { winkel: 4 - neig + 22 * g, biegung: 6 + 22 * g, welle: 8 * Math.sin(TAU * (ph - 0.2)), lang: 190 } });
}

// ------------------------------------------------------------------ Verhalten
// Jede Aktion: { name, text, dauer, schleife, breit, still, kante, bei(t) -> { pose, gesicht, blinzeln, zeichen } }
// breit: braucht Strecke (das Tier verschiebt sich selbst über versatz). kante: Das Tier sitzt so hoch über dem Boden auf einer Kante (Grundmaße), die Szene stellt sie darunter.
// zeichen: kleine Schriftzeichen neben dem Kopf (z beim Schlafen, ! beim Erschrecken) als [{ text, x, y, groesse, deck }]
const G = KATZEN_GESICHTER;
const zuKamera = (p, k) => ({ ...p, kopf: { ...p.kopf, dreh: p.kopf.dreh * (1 - k) } });   // Gesicht wandert zur Kamera
const PUTZ = katzenPose({ ...SITZ, pfoteVN: [90, 943], kopf: { ...SITZ.kopf, dx: 4, dy: 10, neigung: 12, dreh: 0.5 } });
const MIAU = katzenPose({ ...SITZ, kopf: { ...SITZ.kopf, dy: -8, neigung: -9, dreh: 0.1 } });
const SCHIEF = katzenPose({ ...SITZ, kopf: { ...SITZ.kopf, neigung: 17, dx: 6, dreh: 0 }, schwanz: { ...SITZ.schwanz, biegung: 80 } });
const SCHIEF2 = katzenPose({ ...SITZ, kopf: { ...SITZ.kopf, neigung: -13, dx: -4, dreh: 0 }, schwanz: { ...SITZ.schwanz, biegung: 80 } });
const STEIF = katzenPose({ pfoteVN: [78, STAND_Y - 14], pfoteVF: [96, STAND_Y - 6], pfoteHN: [-80, STAND_Y - 14], pfoteHF: [-62, STAND_Y - 6], fell: 1, ohr: 0.7,
  kopf: { dy: -4, dreh: 0.1 }, schwanz: { winkel: 80, biegung: 16, dick: 1.55 } });
const LANDUNG = katzenPose({ koerper: [0, 1016], neig: -7, dick: 58, kopf: { dy: 10, dreh: 0.5 }, schwanz: { winkel: 62, biegung: 40 } });

export const KATZE_AKTIONEN = {
  steht: { name: "Steht", dauer: 5, schleife: true, still: 2.6, text: "Auch die Katze steht nie starr: Der Körper atmet, die Schwanzspitze pendelt, ein Ohr zuckt. Zwischendurch schaut sie in die Kamera.",
    bei(t) { const u = t % 5, k = nach(u, 1.6, 1.9) - nach(u, 3.6, 3.9); return { pose: katzeLeerlauf(zuKamera(S, k), t), gesicht: "neutral", blinzeln: blinzeln(t, 3) }; } },
  hinsetzen: { name: "Setzt sich", dauer: 3.4, still: 2.4, text: "Das Hinterteil sinkt, der Körper richtet sich auf, die Vorderbeine bleiben gerade. Der Schwanz legt sich auf den Boden. Am Ende ein zufriedener Blick.",
    bei(t) { const k = nach(t, 0.4, 1.0), p = mischen(S, SITZ, k), froh = t > 1.9 && t < 3.0; return { pose: katzeLeerlauf(zuKamera(p, nach(t, 1.3, 1.6)), t), gesicht: froh ? "froh" : "neutral", blinzeln: blinzeln(t, 1) }; } },
  schlafen: { name: "Legt sich hin und schläft", dauer: 6, still: 4.2, text: "Erst ducken, dann liegt der Bauch am Boden und der Kopf sinkt auf die Pfoten. Augen zu, tiefes langsames Atmen, kleine z steigen auf.",
    bei(t) { const p = folge([[0.3, S], [0.8, KATZE_POSEN.lauer], [1.5, KATZE_POSEN.lieg]], t), tief = 1 + 1.6 * nach(t, 1.8, 2.6), kp = katzenKopf(p), zeichen = [];
      if (t > 2.4) for (let i = 0; i < 3; i++) { const q = rund((t - 2.4) / 2.4 + i / 3); zeichen.push({ text: "z", x: kp[0] + 70 + 46 * q + 8 * Math.sin(q * 9 + i), y: kp[1] - 60 - 96 * q, groesse: 26 + 22 * q, deck: Math.sin(Math.PI * q) }); }
      return { pose: katzeLeerlauf(p, t, 0, tief), gesicht: t > 1.9 ? "schlaf" : "neutral", blinzeln: t < 1.9 ? nach(t, 1.5, 1.9) : 0, zeichen }; } },
  putzen: { name: "Putzt sich", dauer: 3.2, schleife: true, still: 1.25, text: "Im Sitzen hebt sie eine Vorderpfote ans Maul und leckt dreimal darüber: Der Kopf nickt, die Zunge ist zu sehen, die Augen bleiben zu.",
    bei(t) { const u = t % 3.2, k = nach(u, 0.2, 0.6) - nach(u, 2.5, 2.9), nick = k * Math.max(0, Math.sin((u - 0.6) * TAU / 0.62)), p = mischen(SITZ, PUTZ, k);
      const q = { ...p, kopf: { ...p.kopf, dy: p.kopf.dy + 7 * nick, neigung: p.kopf.neigung + 5 * nick }, pfoteVN: [p.pfoteVN[0], p.pfoteVN[1] - 8 * nick] };
      return { pose: katzeLeerlauf(q, t), gesicht: k > 0.6 ? (nick > 0.25 ? "lecken" : "schlaf") : "neutral", blinzeln: blinzeln(t, 2) }; } },
  miauen: { name: "Miaut", dauer: 2.6, still: 0.75, text: "Kopf hoch, Maul weit auf, Augen zu. Zweimal: ein langes und ein kurzes Miau. Der Ton dazu kommt später auf genau diese Bilder.",
    bei(t) { const auf = Math.max(nach(t, 0.45, 0.6) - nach(t, 1.1, 1.3), nach(t, 1.6, 1.72) - nach(t, 1.95, 2.1)), k = klemm(auf * 1.4 + nach(t, 0.3, 0.5) - nach(t, 2.1, 2.4)) ;
      return { pose: katzeLeerlauf(mischen(SITZ, MIAU, klemm(k)), t), gesicht: auf > 0.08 ? { ...G.miau, mund: { art: "auf", auf } } : "neutral", blinzeln: blinzeln(t, 4) }; } },
  neugier: { name: "Schaut neugierig", dauer: 3.6, schleife: true, still: 1.0, text: "Große runde Augen, Kopf schief gelegt, erst zur einen, dann zur anderen Seite. Die Ohren stehen steil, der Schwanz rollt sich ein.",
    bei(t) { const u = t % 3.6, p = folge([[0.2, SITZ], [0.5, SCHIEF], [1.6, SCHIEF], [1.9, SCHIEF2], [2.9, SCHIEF2], [3.3, SITZ]], u);
      return { pose: katzeLeerlauf(p, t), gesicht: u > 0.3 && u < 3.1 ? "neugier" : "neutral", blinzeln: blinzeln(t, 5) }; } },
  strecken: { name: "Streckt sich", dauer: 3.2, still: 1.5, text: "Vorderpfoten weit nach vorn, Brust tief, Hinterteil bleibt oben, Schwanz rollt hoch. Kurz halten, dann zurück in den Stand.",
    bei(t) { const p = folge([[0.3, S], [1.0, KATZE_POSEN.streck], [2.1, KATZE_POSEN.streck], [2.8, S]], t), drin = t > 0.8 && t < 2.3;
      return { pose: katzeLeerlauf(p, t), gesicht: drin ? "froh" : "neutral", blinzeln: blinzeln(t, 2) }; } },
  fauchen: { name: "Macht einen Buckel und faucht", dauer: 3.0, still: 1.0, text: "In 0,2 s: Rücken hoch, Beine steif und eng, Fell gesträubt, Schwanz dick und steil, Ohren angelegt, Zähne. Der Körper zittert leicht.",
    bei(t) { const k = nach(t, 0.35, 0.55) - nach(t, 2.1, 2.7), p = mischen(S, KATZE_POSEN.buckel, klemm(k)), z = k > 0.9 ? 1.6 * Math.sin(t * 70) : 0;
      return { pose: { ...p, koerper: [p.koerper[0] + z, p.koerper[1]], schwanz: { ...p.schwanz, welle: 6 * Math.sin(t * 30) * k } }, gesicht: k > 0.5 ? "fauchen" : k > 0.1 ? "streng" : "neutral", blinzeln: k < 0.1 ? blinzeln(t, 1) : 0 }; } },
  erschrecken: { name: "Erschrickt", dauer: 2.4, still: 0.62, text: "Senkrechter Satz in die Luft mit steifen Beinen und dickem Schwanz, dazu ein Ausrufezeichen. Nach der Landung bleibt das Fell noch kurz gesträubt.",
    bei(t) { const k = nach(t, 0.4, 0.48) - nach(t, 1.5, 2.1), flug = klemm((t - 0.42) / 0.42), hoch = t > 0.42 && t < 0.84 ? -84 * Math.sin(Math.PI * flug) : 0;
      const ziel = hoch < -4 ? STEIF : katzenPose({ fell: 1, ohr: 0.7, kopf: { dreh: 0.1 }, schwanz: { winkel: 80, biegung: 16, dick: 1.5 } }), p = mischen(S, ziel, klemm(k)), kp = katzenKopf(p);
      return { pose: { ...p, versatz: [0, hoch] }, gesicht: k > 0.5 ? "schreck" : "neutral", blinzeln: k < 0.1 ? blinzeln(t, 2) : 0,
        zeichen: t > 0.42 && t < 1.1 ? [{ text: "!", x: kp[0] + 112, y: kp[1] + hoch - 4, groesse: 70, deck: 1 - nach(t, 0.9, 1.1) }] : [] }; } },
  springen: { name: "Lauert und springt", dauer: 2.6, breit: true, still: 1.32, text: "Ducken, das Hinterteil wackelt zweimal, dann der Satz: lang gestreckt im Bogen, Vorderpfoten landen zuerst, der Körper federt nach.",
    bei(t) { const A = 0.95, B = 1.5, WEIT = 420, HOCH = 150;             // Absprung, Landung, Sprungweite und Sprunghöhe in Einheiten
      const p = folge([[0.1, S], [0.4, KATZE_POSEN.lauer], [A - 0.08, KATZE_POSEN.lauer], [A + 0.12, KATZE_POSEN.flug], [B - 0.1, KATZE_POSEN.flug], [B + 0.04, LANDUNG], [B + 0.45, S]], t);
      const wackel = t > 0.45 && t < A - 0.1 ? 5 * Math.sin((t - 0.45) * TAU / 0.2) : 0, q = klemm((t - A) / (B - A));
      return { pose: { ...p, koerper: [p.koerper[0] + wackel, p.koerper[1]], dreh: t > A && t < B ? -16 + 34 * q : 0, versatz: [-WEIT / 2 + WEIT * q, -HOCH * Math.sin(Math.PI * q)] },
        gesicht: t > 0.3 && t < B ? "streng" : "neutral", blinzeln: t > B ? blinzeln(t, 2) : 0 }; } },
};

/** Zeichnet die Schriftzeichen einer Aktion (z, !, Noten). Sie stehen außerhalb des Tiers, damit sie beim Spiegeln lesbar bleiben. */
export function tierZeichen(liste = [], richtung = 1, groesse = 1) {
  if (!liste.length) return "";
  return `<g transform="translate(0,${STAND_Y}) scale(${groesse}) translate(0,${-STAND_Y})">` + liste.map((z) => `<text x="${(z.x * richtung).toFixed(1)}" y="${z.y.toFixed(1)}" font-family="'Arial Black', Impact, system-ui, sans-serif" font-weight="900" font-size="${z.groesse.toFixed(1)}" text-anchor="middle" fill="#fff" stroke="#2A1D18" stroke-width="${(z.groesse * 0.22).toFixed(1)}" paint-order="stroke" stroke-linejoin="round" opacity="${klemm(z.deck).toFixed(2)}">${z.text}</text>`).join("") + `</g>`;
}
export const katzenZeichen = (liste, richtung = 1, groesse = KATZE_GROESSE) => tierZeichen(liste, richtung, groesse);

// ================================================================== Maus
const MS = MAUS_POSEN.stand, M_SITZ = MAUS_POSEN.sitz, M_MANN = MAUS_POSEN.maennchen, M_KNAB = MAUS_POSEN.knabber;
const kopfDreh = (p, k, ziel = 0) => ({ ...p, kopf: { ...p.kopf, dreh: p.kopf.dreh + (ziel - p.kopf.dreh) * k } });   // Kopf wandert zur Kamera (ziel 0) oder woandershin

/** Leerlauf für jede Mäuse-Pose: schnelles Atmen, die Nase schnuppert in Schüben, ein Ohr zuckt, durch den Schwanz läuft eine kleine Welle. */
export function mausLeerlauf(p, t, saat = 0) {
  const a = Math.sin(5.2 * t + saat * 1.7), schub = 0.5 + 0.5 * Math.sin(1.3 * t + saat);
  return { ...p, dick: p.dick * (1 + 0.028 * a), schnupper: Math.max(-1, Math.min(1, p.schnupper + schub * Math.sin(19 * t + saat))), zuck: Math.max(p.zuck, ohrZucken(t, saat + 3)),
    schwanz: { ...p.schwanz, welle: p.schwanz.welle + 5, takt: p.schwanz.takt + t * 0.35 } };
}

// Trippeln: kurze schnelle Schritte im Trab (schräg gegenüberliegende Pfoten zusammen), Nase am Boden, der Schwanz schleift mit einer kleinen Welle nach.
export const MAUS_GEH_DAUER = 0.26;
const M_SCHRITT = 44, M_AUF = 0.56;
export const mausGehWeg = (groesse = MAUS_GROESSE) => groesse * M_SCHRITT / M_AUF;
export const MAUS_GEH_TAKT = [["hinten nah", 0, M_AUF], ["vorn fern", 0.02, M_AUF], ["hinten fern", 0.5, M_AUF], ["vorn nah", 0.52, M_AUF]];
export function mausGehPose(phase) {
  const ph = rund(phase), s = M_SCHRITT, h = s / 2, a = M_AUF;
  const pf = (q, x0, hub) => pfotenweg(q, a, x0 + h, s, [[a + 0.12, x0 - h + 4, STAND_Y - 0.8 * hub], [a + 0.24, x0 + 4, STAND_Y - hub], [a + 0.36, x0 + h + 2, STAND_Y - 0.3 * hub]]);
  return mausPose({ koerper: [-6, 1081 + 1.2 * Math.sin(2 * TAU * ph)], neig: 3 + 1.2 * Math.sin(2 * TAU * ph + 1),
    pfoteHN: pf(ph, -42, 13), pfoteVF: pf(ph - 0.02, 46, 12), pfoteHF: pf(ph - 0.5, -30, 13), pfoteVN: pf(ph - 0.52, 36, 12),
    kopf: { dy: 3 + 1.5 * Math.sin(2 * TAU * ph + 2), dreh: 1 }, schnupper: Math.sin(2 * TAU * ph),
    schwanz: { winkel: -4, biegung: 20, welle: 7, takt: ph } });
}

// Huschen: Sprunglauf wie bei der Katze, nur flacher und viel schneller. Die Hinterpfoten stoßen zusammen ab, der Körper streckt sich flach über den Boden,
// die Vorderpfoten fangen auf, der Körper staucht sich zur Kugel. Ohren angelegt, der Schwanz zieht gerade nach, eine Welle läuft durch ihn.
export const MAUS_RENN_DAUER = 0.2;
const MR = { weg: 215, aufH: 0.26, aufV: 0.24, vorn: 0.5, fernH: 0.03, fernV: 0.04, xH: 8, xV: 84 };
export const mausRennWeg = (groesse = MAUS_GROESSE) => groesse * MR.weg;
export const MAUS_RENN_TAKT = [["hinten nah", 0, MR.aufH], ["hinten fern", MR.fernH, MR.aufH], ["vorn nah", MR.vorn, MR.aufV], ["vorn fern", MR.vorn + MR.fernV, MR.aufV]];
export function mausRennPose(phase) {
  const ph = rund(phase), R = MR;
  const hinten = (q, dx) => pfotenweg(q, R.aufH, R.xH + dx, R.weg * R.aufH, [[0.4, -93 + dx, 1122], [0.52, -90 + dx, 1118], [0.68, -50 + dx, 1124], [0.84, 2 + dx, 1127], [0.94, 16 + dx, 1132]]);
  const vorn = (q, dx) => pfotenweg(q, R.aufV, R.xV + dx, R.weg * R.aufV, [[0.36, 22 + dx, 1128], [0.52, 40 + dx, 1121], [0.68, 76 + dx, 1116], [0.82, 100 + dx, 1116], [0.93, 96 + dx, 1128]]);
  const g = 0.5 + 0.5 * Math.cos(TAU * (ph - 0.9));                    // 1 = zur Kugel gestaucht, 0 = ganz gestreckt
  const lang = 82 - 27 * g, dick = 35 + 13 * g, neig = 5 * Math.sin(TAU * (ph - 0.03)), cy = 1085 + 9 * g, vy = cy - Math.sin(neig * Math.PI / 180) * lang;
  return mausPose({ koerper: [0, cy], lang, dick, neig, buckel: 0.6 * g ** 1.3,
    pfoteHN: hinten(ph, 0), pfoteHF: hinten(ph - R.fernH, 10), pfoteVN: vorn(ph - R.vorn, 0), pfoteVF: vorn(ph - R.vorn - R.fernV, 8),
    kopf: { dx: 2 + 4 * (1 - g), dy: 1087 + 2 * Math.sin(TAU * (ph - 0.55)) - vy, dreh: 1 }, ohr: 0.75,
    schwanz: { winkel: 5 - neig, biegung: 4, welle: 15, takt: ph, lang: 230 } });
}

const MG = MAUS_GESICHTER;
const M_WITTER = mausPose({ ...M_SITZ, kopf: { ...M_SITZ.kopf, neigung: -17, dy: 0 } });                                  // Nase in die Luft
const M_PUTZ = mausPose({ ...M_KNAB, futter: 0, kopf: { ...M_KNAB.kopf, dy: 12 } });
const M_STARR = mausPose({ koerper: [-6, 1074], pfoteVN: [40, STAND_Y], pfoteVF: [50, STAND_Y], pfoteHN: [-46, STAND_Y], pfoteHF: [-34, STAND_Y], kopf: { dy: -6, dreh: 0.3 }, schwanz: { winkel: 34, biegung: 8 } });
const pfotenAn = (p, x, y) => ({ ...p, pfoteVN: [x, y], pfoteVF: [x + 8, y - 4] });

export const MAUS_AKTIONEN = {
  steht: { name: "Steht", dauer: 5, schleife: true, still: 2.6, text: "Die Maus steht nie still: Sie atmet schnell, die Nase schnuppert in Schüben, ein Ohr zuckt. Zwischendurch schaut sie in die Kamera.",
    bei(t) { const u = t % 5, k = nach(u, 1.6, 1.8) - nach(u, 3.6, 3.8); return { pose: mausLeerlauf(kopfDreh(MS, k, 0.1), t), gesicht: "neutral", blinzeln: blinzeln(t, 3) }; } },
  schnuppern: { name: "Sitzt und schnuppert", dauer: 4.4, still: 1.9, text: "Das Hinterteil setzt sich, der Rücken wird rund. Dann geht die Nase in die Luft und wittert: Nase und Schnurrhaare wippen schnell. Ein Blick zur Kamera, dann wieder nach vorn.",
    bei(t) { const p = folge([[0.3, MS], [0.8, M_SITZ], [1.3, M_WITTER], [2.3, M_WITTER], [2.6, M_SITZ], [3.6, M_SITZ], [4.1, MS]], t), k = nach(t, 2.6, 2.8) - nach(t, 3.4, 3.6), w = nach(t, 1.0, 1.3) - nach(t, 2.2, 2.5);
      const q = mausLeerlauf(kopfDreh(p, k, 0.15), t); return { pose: { ...q, schnupper: (1 - w) * q.schnupper + w * Math.sin(26 * t) }, gesicht: k > 0.5 ? "neugier" : "neutral", blinzeln: blinzeln(t, 2) }; } },
  maennchen: { name: "Macht Männchen", dauer: 4.2, still: 2.0, text: "Erst sitzen, dann richtet sie sich auf die Hinterpfoten auf. Die Vorderpfoten hängen vor der Brust, die Ohren stehen, der Kopf dreht sich zur Kamera und zurück.",
    bei(t) { const p = folge([[0.2, MS], [0.6, M_SITZ], [1.0, M_MANN], [3.3, M_MANN], [3.8, MS]], t), k = nach(t, 1.5, 1.65) - nach(t, 2.6, 2.75), oben = t > 0.9 && t < 3.4;
      return { pose: mausLeerlauf(kopfDreh(p, k, 0.05), t, 2), gesicht: k > 0.5 ? "neugier" : "neutral", blinzeln: oben && k > 0.5 ? 0 : blinzeln(t, 4) }; } },
  knabbern: { name: "Knabbert", dauer: 3.2, schleife: true, still: 0.9, text: "Sie hockt aufrecht und hält ein Stück Käse in beiden Vorderpfoten unter die Schnauze. Sie nagt in schnellen kleinen Stößen, die Schneidezähne sind zu sehen. Dann kaut sie kurz und schaut hoch.",
    bei(t) { const u = t % 3.2, nagt = u > 0.3 && u < 2.0, n = nagt ? Math.sin(TAU * u * 7) : 0, k = nach(u, 2.1, 2.3) - nach(u, 2.9, 3.1);
      const p = { ...M_KNAB, kopf: { ...M_KNAB.kopf, dy: M_KNAB.kopf.dy + 2 * n - 6 * k, dreh: M_KNAB.kopf.dreh - 0.3 * k }, pfoteVN: [M_KNAB.pfoteVN[0], M_KNAB.pfoteVN[1] - 2 * n], pfoteVF: [M_KNAB.pfoteVF[0], M_KNAB.pfoteVF[1] - 2 * n] };
      return { pose: mausLeerlauf(p, t, 1), gesicht: nagt ? (n > 0 ? "knabber" : "neutral") : k > 0.5 ? "froh" : "neutral", blinzeln: blinzeln(t, 2) }; } },
  putzen: { name: "Putzt sich", dauer: 3.4, schleife: true, still: 1.0, text: "Aufrecht hockend fährt sie mit beiden Vorderpfoten dreimal von der Schnauze über das Gesicht nach oben. Die Augen sind dabei zu, der Kopf geht mit.",
    bei(t) { const u = t % 3.4, k = nach(u, 0.2, 0.5) - nach(u, 2.6, 2.9), w = k * (0.5 - 0.5 * Math.cos(TAU * klemm((u - 0.5) / 2.1) * 3)), basis = mischen(M_SITZ, M_PUTZ, k), sp = mausSchnauze(M_PUTZ);
      const p = k > 0.6 ? pfotenAn({ ...basis, pfotenVorn: 1 }, sp[0] - 4 - 22 * w, sp[1] + 4 - 44 * w) : { ...basis, pfotenVorn: 0 };
      return { pose: mausLeerlauf({ ...p, kopf: { ...p.kopf, neigung: p.kopf.neigung + 8 * w } }, t, 5), gesicht: k > 0.6 ? "schlaf" : "neutral", blinzeln: blinzeln(t, 2) }; } },
  erschrecken: { name: "Erschrickt und huscht davon", dauer: 2.5, breit: true, still: 0.72, text: "Sie erstarrt: kleiner Satz, Schwanz steif nach oben, große Augen, ein Ausrufezeichen. Dann duckt sie sich kurz und huscht mit voller Geschwindigkeit aus dem Bild.",
    bei(t) { const X0 = -300, LOS = 1.25, k = nach(t, 0.5, 0.56) - nach(t, 1.0, 1.12), hoch = t > 0.5 && t < 0.74 ? -20 * Math.sin(Math.PI * (t - 0.5) / 0.24) : 0;
      if (t >= LOS) { const ph = (t - LOS) / MAUS_RENN_DAUER; return { pose: { ...mischen(MAUS_POSEN.duck, mausRennPose(ph), nach(t, LOS, LOS + 0.07)), versatz: [X0 + ph * MR.weg, 0] }, gesicht: "schreck", blinzeln: 0 }; }
      const p = folge([[0, MS], [1.0, MS], [1.14, MAUS_POSEN.duck]], t), q = mischen(p, M_STARR, klemm(k)), kp = mausKopf(q);
      return { pose: { ...(k > 0.1 ? q : mausLeerlauf(q, t)), versatz: [X0, hoch] }, gesicht: t > 0.5 ? "schreck" : "neutral", blinzeln: t < 0.5 ? blinzeln(t, 2) : 0,
        zeichen: t > 0.5 && t < 1.15 ? [{ text: "!", x: X0 + kp[0] + 30, y: kp[1] + hoch - 96, groesse: 62, deck: 1 - nach(t, 1.0, 1.15) }] : [] }; } },
};

// ================================================================== Vogel
const VS = VOGEL_POSEN.stand, V_SITZ = VOGEL_POSEN.sitz, V_DUCK = VOGEL_POSEN.duck, V_PICK = VOGEL_POSEN.pick;

/** Leerlauf für jede Vogel-Pose: Atmen, der Schwanz wippt ab und zu, der Kopf kippt in kleinen Rucken (Vögel bewegen den Kopf nie weich). */
export function vogelLeerlauf(p, t, saat = 0) {
  const a = Math.sin(4.2 * t + saat * 1.7), wipp = Math.max(0, Math.sin(1.9 * t + saat)) ** 6, x = t / 0.9 + saat, n = Math.floor(x);
  const alt = (zufall(n - 1 + saat * 7) - 0.5) * 2, neu = (zufall(n + saat * 7) - 0.5) * 2, k = nach(x - n, 0, 0.12);
  return { ...p, dick: p.dick * (1 + 0.022 * a), kopf: { ...p.kopf, neigung: p.kopf.neigung + 8 * (alt + (neu - alt) * k) }, schwanz: { ...p.schwanz, winkel: p.schwanz.winkel + 16 * wipp } };
}

// Fliegen: ein Flügelschlag. Abschlag (55 % der Zeit): Die Flügel fahren von ganz oben nach ganz unten, lang und breit, der Körper wird hochgedrückt.
// Aufschlag: Die Flügel gehen kürzer und schmaler wieder hoch, der Körper sinkt leicht. In der Mitte zeigen die Flügel zur Kamera und wirken kurz.
// steig: Grad, um die der Körper zusätzlich nach oben zeigt (Steigflug) oder nach unten (Sinkflug).
export const VOGEL_FLUG_DAUER = 0.34;
const FLUG = { weg: 300, ab: 0.55 };
export const vogelFlugWeg = (groesse = VOGEL_GROESSE) => groesse * FLUG.weg;
export const VOGEL_FLUG_TAKT = [["Abschlag", 0, FLUG.ab], ["Aufschlag", FLUG.ab, 1 - FLUG.ab]];
export function vogelFlugPose(phase, steig = 0) {
  const ph = rund(phase), ab = ph < FLUG.ab, k = weich(ab ? ph / FLUG.ab : (ph - FLUG.ab) / (1 - FLUG.ab)), winkel = ab ? 80 - 150 * k : -70 + 150 * k;
  const kraft = Math.cos(TAU * (ph - FLUG.ab / 2)), hoch = -9 * Math.sin(TAU * (ph - 0.4));                   // kraft: +1 mitten im Abschlag, -1 mitten im Aufschlag
  const p = vogelPose({ koerper: [0, 1030], neig: 10 + steig + 3 * Math.sin(TAU * (ph - 0.2)),
    fluegel: { offen: 1, winkel, lang: (114 + 10 * kraft) * (0.34 + 0.66 * Math.abs(Math.sin(winkel * Math.PI / 180)) ** 0.8), breit: 56 + 6 * kraft },
    bein: 0.5, zehen: 0.3, kopf: { dx: 4, dy: 4 - 0.45 * hoch, neigung: -0.4 * steig }, schwanz: { winkel: -2 + 8 * Math.sin(TAU * (ph - 0.5)), faecher: 0.3 }, versatz: [0, hoch] });
  const h = vogelHuefte(p);
  return { ...p, fussN: [h.N[0] - 13, h.N[1] + 13], fussF: [h.F[0] - 11, h.F[1] + 11] };                     // Füße angezogen am Bauch
}

// Hüpfen: Am Boden läuft der Vogel nicht, er hüpft mit beiden Füßen zugleich. Landen, kurz einfedern, abstoßen, kleiner Bogen.
export const VOGEL_HUEPF_DAUER = 0.38;
const HUEPF = { weg: 84, auf: 0.42, hoch: 24 };
export const vogelHuepfWeg = (groesse = VOGEL_GROESSE) => groesse * HUEPF.weg;
export const VOGEL_HUEPF_TAKT = [["Fuß nah", 0, HUEPF.auf], ["Fuß fern", 0, HUEPF.auf]];
export function vogelHuepfPose(phase) {
  const ph = rund(phase), H = HUEPF, s = H.weg * H.auf, luft = ph < H.auf ? 0 : Math.sin(Math.PI * (ph - H.auf) / (1 - H.auf)), feder = ph < H.auf ? Math.sin(Math.PI * ph / H.auf) : 0;
  const fuss = (x0) => pfotenweg(ph, H.auf, x0 + 0.68 * s, s, [[H.auf + 0.1, x0 - 0.32 * s + 3, STAND_Y - 0.72 * H.hoch - 8], [H.auf + 0.3, x0 + 4, STAND_Y - H.hoch - 9], [H.auf + 0.47, x0 + 0.6 * s, STAND_Y - 0.45 * H.hoch - 5]]);
  return vogelPose({ koerper: [0, 1072 + 7 * feder - H.hoch * luft], neig: 24 + 5 * Math.sin(TAU * (ph - 0.15)), fussN: fuss(2), fussF: fuss(15),
    fluegel: { offen: 0.16 * luft, winkel: 30, lang: 80 }, kopf: { dy: 2 * feder }, schwanz: { winkel: -8 + 12 * Math.sin(TAU * (ph - 0.3)) } });
}

const V_SING = vogelPose({ ...V_SITZ, plus: 0.5, kopf: { ...V_SITZ.kopf, dy: 0, neigung: -18 } });
const V_SPRUNG = vogelPose({ koerper: [6, 1073], neig: 38, fussN: [22, STAND_Y], fussF: [33, STAND_Y], fluegel: { offen: 1, winkel: 84, lang: 124, breit: 62 }, kopf: { dx: 10, dy: -4, neigung: -4 }, schwanz: { winkel: -22, faecher: 0.6 } });
const V_AUFSETZ = vogelPose({ koerper: [-4, 1082], neig: 36, fluegel: { offen: 1, winkel: 72, lang: 118, breit: 64 }, kopf: { dx: 9, dy: -2, neigung: 8 }, schwanz: { winkel: -30, faecher: 1 } });
/** Der Kopf springt in 0,1 s von einer Richtung in die nächste. keys: [[Zeit, dreh, neigung], ...] */
const kopfRuck = (keys, t) => { let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++; const a = keys[Math.max(0, i - 1)], b = keys[i], k = i ? nach(t, b[0], b[0] + 0.1) : 1; return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };

export const VOGEL_AKTIONEN = {
  steht: { name: "Steht", dauer: 5, schleife: true, still: 1.2, text: "Auch der Vogel steht nie starr: Er atmet, der Schwanz wippt ab und zu, der Kopf kippt in kleinen Rucken. Vögel bewegen den Kopf nie weich.",
    bei(t) { return { pose: vogelLeerlauf(VS, t), gesicht: "neutral", blinzeln: blinzeln(t, 3) }; } },
  umschauen: { name: "Schaut sich um", dauer: 4.4, schleife: true, still: 1.0, text: "Der Kopf springt von Blick zu Blick: nach vorn, zur Kamera, nach hinten, schief nach oben, wieder nach vorn. Jeder Wechsel dauert nur 0,1 s, dazwischen hält er still.",
    bei(t) { const u = t % 4.4, [dreh, neigung] = kopfRuck([[0, 1, 0], [0.6, 0, 0], [1.4, -1, 4], [2.3, 0, -16], [3.0, 0.6, -22], [3.7, 1, 0]], u), q = vogelLeerlauf(VS, t);
      return { pose: { ...q, kopf: { ...VS.kopf, dreh, neigung } }, gesicht: u > 0.6 && u < 1.4 || u > 2.3 && u < 3.0 ? "wach" : "neutral", blinzeln: blinzeln(t, 2) }; } },
  picken: { name: "Pickt", dauer: 3.0, schleife: true, still: 0.62, text: "Die Brust kippt nach vorn, der Schwanz geht hoch. Dann stößt der Schnabel dreimal schnell auf den Boden. Danach richtet er sich auf und schaut kurz.",
    bei(t) { const u = t % 3.0, unten = nach(u, 0.25, 0.45) - nach(u, 1.5, 1.75), stoss = [0.55, 0.9, 1.25].reduce((m, z) => Math.max(m, u > z && u < z + 0.24 ? Math.sin(Math.PI * Math.min(1, (u - z) / 0.09) / 2) * (1 - klemm((u - z - 0.09) / 0.15)) : 0), 0);
      const p = mischen(VS, V_PICK, unten * (0.5 + 0.5 * stoss)); return { pose: unten > 0.05 ? p : vogelLeerlauf(p, t, 1), gesicht: "neutral", blinzeln: stoss > 0.5 ? 1 : blinzeln(t, 1) }; } },
  singen: { name: "Sitzt auf einer Kante und singt", dauer: 5.0, schleife: true, still: 1.8, kante: 150, text: "Er sitzt tief über den Füßen und ist aufgeplustert. Zum Singen hebt er den Kopf, der Schnabel geht im Takt auf und zu, Noten steigen auf. Danach plustert er sich wieder auf.",
    bei(t) { const u = t % 5.0, k = nach(u, 0.8, 1.05) - nach(u, 3.5, 3.8), ton = k * Math.max(0, Math.sin(TAU * (u - 1.0) * 2.2)) ** 0.6, p = mischen(V_SITZ, V_SING, k), kp = vogelKopf(p), zeichen = [];
      if (k > 0.5) for (let i = 0; i < 3; i++) { const q = rund((u - 1.0) / 1.6 + i / 3); zeichen.push({ text: "♪", x: kp[0] + 62 + 40 * q + 8 * Math.sin(q * 8 + i), y: kp[1] - 20 - 84 * q, groesse: 30 + 14 * q, deck: Math.sin(Math.PI * q) * k }); }
      const q = k > 0.3 ? p : vogelLeerlauf(p, t, 2); return { pose: { ...q, schnabel: ton }, gesicht: k > 0.5 ? "froh" : "neutral", blinzeln: blinzeln(t, 4), zeichen }; } },
  abheben: { name: "Hebt ab", dauer: 2.0, breit: true, still: 0.84, text: "Ducken, die Flügel lösen sich. Dann strecken sich die Beine, der Körper schnellt schräg hoch und die Flügel reißen ganz nach oben. Der erste Abschlag trägt ihn vom Boden weg, er steigt steil aus dem Bild.",
    bei(t) { const X0 = -260, AB = 0.82, q = Math.max(0, t - AB), weg = [X0 + 70 * q + 430 * q * q, -(170 * q + 280 * q * q)];
      if (t < AB) return { pose: { ...folge([[0, VS], [0.42, VS], [0.68, V_DUCK], [AB, V_SPRUNG]], t), versatz: [X0, 0] }, gesicht: t > 0.4 ? "wach" : "neutral", blinzeln: t < 0.4 ? blinzeln(t, 1) : 0 };
      const f = vogelFlugPose(q / VOGEL_FLUG_DAUER, 16), p = mischen(V_SPRUNG, f, nach(t, AB, AB + 0.1));
      return { pose: { ...p, versatz: [weg[0], weg[1] + f.versatz[1]] }, gesicht: "wach", blinzeln: 0 }; } },
  landen: { name: "Landet", dauer: 2.8, breit: true, still: 0.8, text: "Er kommt schräg von oben. Kurz vor dem Boden stellt er den Körper steil, schlägt schnell mit hoch gehaltenen Flügeln, fächert den Schwanz nach unten und streckt die Füße vor. Aufsetzen, einfedern, Flügel anlegen.",
    bei(t) { const AUF = 1.15, q = klemm(t / AUF), weg = [-520 * (1 - q) ** 1.5, -330 * (1 - q) ** 1.7], brems = nach(t, 0.5, 0.78);
      if (t >= AUF) return { pose: folge([[AUF, V_AUFSETZ], [AUF + 0.16, V_DUCK], [AUF + 0.55, VS]], t), gesicht: t > AUF + 0.9 ? "froh" : "neutral", blinzeln: blinzeln(t, 2) };
      const f = vogelFlugPose(t / VOGEL_FLUG_DAUER, -8), schlag = Math.sin(TAU * t / 0.2), L = VOGEL_POSEN.landung;
      const b = { ...L, fluegel: { ...L.fluegel, winkel: 52 + 28 * schlag, lang: 96 + 26 * Math.abs(schlag) } }, p = t > 0.95 ? mischen(b, V_AUFSETZ, nach(t, 0.95, AUF)) : mischen(f, b, brems);
      return { pose: { ...p, versatz: [weg[0], weg[1] + f.versatz[1] * (1 - brems)] }, gesicht: brems > 0.5 ? "wach" : "neutral", blinzeln: 0 }; } },
};

/** Alle Tiere des Bausatzes. Jedes Tier bringt Zeichner, Posen, Gesichter, Fortbewegung und Verhalten mit.
 *  Fortbewegung je Gangart: { name, pose(phase), dauer (Sekunden pro Folge), weg(groesse) (Strecke pro Folge), takt ([Name, Beginn, Anteil] der Bodenzeiten) }. */
export const TIERE = {
  katze: { name: "Katze", zeichne: katze, svg: katzeSVG, groesse: KATZE_GROESSE, posen: KATZE_POSEN, gesichter: KATZEN_GESICHTER, leerlauf: katzeLeerlauf, aktionen: KATZE_AKTIONEN, zeichen: katzenZeichen, reichweite: katzeReichweite,
    gehen: { name: "Gehen", pose: katzeGehPose, dauer: KATZE_GEH_DAUER, weg: katzeGehWeg, takt: KATZE_GEH_TAKT }, rennen: { name: "Rennen", pose: katzeRennPose, dauer: KATZE_RENN_DAUER, weg: katzeRennWeg, takt: KATZE_RENN_TAKT } },
  maus: { name: "Maus", zeichne: maus, svg: mausSVG, groesse: MAUS_GROESSE, posen: MAUS_POSEN, gesichter: MAUS_GESICHTER, leerlauf: mausLeerlauf, aktionen: MAUS_AKTIONEN, zeichen: (l, r = 1, g = MAUS_GROESSE) => tierZeichen(l, r, g), reichweite: mausReichweite,
    gehen: { name: "Trippeln", pose: mausGehPose, dauer: MAUS_GEH_DAUER, weg: mausGehWeg, takt: MAUS_GEH_TAKT }, rennen: { name: "Huschen", pose: mausRennPose, dauer: MAUS_RENN_DAUER, weg: mausRennWeg, takt: MAUS_RENN_TAKT } },
  vogel: { name: "Vogel", zeichne: vogel, svg: vogelSVG, groesse: VOGEL_GROESSE, posen: VOGEL_POSEN, gesichter: VOGEL_GESICHTER, leerlauf: vogelLeerlauf, aktionen: VOGEL_AKTIONEN, zeichen: (l, r = 1, g = VOGEL_GROESSE) => tierZeichen(l, r, g), reichweite: vogelReichweite,
    gehen: { name: "Hüpfen", pose: vogelHuepfPose, dauer: VOGEL_HUEPF_DAUER, weg: vogelHuepfWeg, takt: VOGEL_HUEPF_TAKT }, fliegen: { name: "Fliegen", pose: vogelFlugPose, dauer: VOGEL_FLUG_DAUER, weg: vogelFlugWeg, takt: VOGEL_FLUG_TAKT } },
};
