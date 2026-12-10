// Figuren-Animation (Stil-Bibel Teil 2).
// Rick: Puppen-Animation mit harten Wechseln. Gehen, Leerlauf, Mund und Gesichter kommen aus der
// Bibliothek. Aktionen haben immer Ausholen, schnellen Hauptschlag und Nachfedern.
import { POSEN, mischen, GESICHTER, gehPose } from "../01_figuren/figur.js";

const P = (o, von = POSEN.stand) => ({ ...von, ...o, kopf: { ...von.kopf, ...(o.kopf || {}) } });
const EASE = { weich: (t) => t * t * (3 - 2 * t), rein: (t) => t * t, raus: (t) => 1 - (1 - t) * (1 - t), linear: (t) => t };
const TAU = Math.PI * 2;
const welle = (t, hz, versatz = 0) => Math.sin(t * hz * TAU + versatz);
const face = (g) => (typeof g === "string" ? GESICHTER[g] : g);

// ------------------------------------------------------------------ Leerlauf: Die Figur steht nie ganz still
/**
 * Legt Atmen und ein leichtes Kopfwiegen auf eine Pose. saat versetzt mehrere Figuren gegeneinander.
 * Die Beine bleiben dabei ruhig: Geatmet wird im Rumpf (streck), Schultern und Hände heben sich um rund 2 Einheiten.
 */
export function leerlauf(pose, t, saat = 0) {
  const a = Math.sin((t + saat * 1.7) * TAU / 3.4), b = Math.sin((t + saat) * TAU / 5.3 + 1);
  return { ...pose, streck: (pose.streck || 0) + 0.006 * a,
    kopf: { ...pose.kopf, dy: pose.kopf.dy - 1.0 * a, dx: pose.kopf.dx + 2.5 * b, neigung: pose.kopf.neigung + 1.4 * b },
    handL: [pose.handL[0] - 0.6 * a, pose.handL[1] - 2.2 * a], handR: [pose.handR[0] + 0.6 * a, pose.handR[1] - 2.2 * a] };
}

// ------------------------------------------------------------------ Mund: harte Wechsel, 3 bis 5 pro Sekunde, kein echtes Lippenlesen
// Fester Ablauf aus Mundformen mit ungleichen Längen, kurzen Pausen (Mund zu) und betonten Silben (Mund weit,
// Brauen hoch, Kopf nickt kurz). Der Ablauf ist berechnet, nicht zufällig: gleiche Zeit ergibt gleiches Bild.
function folgeZahl(saat) { let s = saat >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const FORMEN = ["auf", "o", "breit", "schief", "auf", "breit"];
const REDE = (() => {
  const r = folgeZahl(11), a = []; let t = 0, letzte = "", bisPause = 5;
  while (a.length < 60) {
    if (bisPause-- <= 0) { const d = 0.15 + 0.17 * r(); a.push({ t, d, form: "zu", auf: 0, betont: false }); t += d; bisPause = 4 + Math.floor(r() * 6); letzte = "zu"; continue; }
    let form; do form = FORMEN[Math.floor(r() * FORMEN.length)]; while (form === letzte);
    const betont = r() < 0.2, d = betont ? 0.24 + 0.1 * r() : 0.12 + 0.16 * r();
    a.push({ t, d, form: betont ? "auf" : form, auf: betont ? 1 : 0.25 + 0.6 * r(), betont }); t += d; letzte = betont ? "auf" : form;
  }
  a.dauer = t; return a;
})();
function redeTeil(t, saat = 0) {
  const u = (((t + saat * 2.37) % REDE.dauer) + REDE.dauer) % REDE.dauer; let i = 0;
  while (i + 1 < REDE.length && REDE[i + 1].t <= u) i++;
  return { ...REDE[i], seit: u - REDE[i].t };
}
export const MUND_TAKT = Math.round(100 * REDE.dauer / REDE.length) / 100;      // mittlere Länge eines Mundbilds in Sekunden
export function mundAuf(t, saat = 0) { return redeTeil(t, saat).auf; }
/** Gesicht mit Sprechmund. Nur für Figuren, die gerade wörtlich reden. */
export function sprechend(gesicht, t, saat = 0) {
  const g = face(gesicht), m = redeTeil(t, saat);
  if (g.mund.art === "zaehne") return { ...g, mund: { ...g.mund, h: (g.mund.h ?? 38) * (m.form === "zu" ? 0.5 : 0.7 + 0.6 * m.auf) } };   // Zähne klappen auf und zu
  if (["offen", "lachen", "jammer", "zunge"].includes(g.mund.art)) return g;
  return { ...g, braue: m.betont ? { ...g.braue, hoch: (g.braue.hoch ?? 0) + 8 } : g.braue, mund: { art: "sprech", form: m.form, auf: m.auf } };
}
/** Kopfbewegung beim Reden: kurzes Nicken auf jeder betonten Silbe, dazu langsames Wiegen. */
export function redeKopf(pose, t, saat = 0) {
  const m = redeTeil(t, saat), k = m.betont ? Math.sin(Math.PI * Math.min(1, m.seit / 0.24)) : 0;
  return { ...pose, kopf: { ...pose.kopf, dy: pose.kopf.dy + 9 * k, neigung: pose.kopf.neigung + 2.2 * welle(t, 0.21, saat) + 1.5 * k } };
}

// ------------------------------------------------------------------ Blickrichtung
export const BLICKE = { mitte: [0, 0], links: [-1, 0], rechts: [1, 0], oben: [0, -1], unten: [0, 1],
  linksOben: [-0.8, -0.8], rechtsOben: [0.8, -0.8], linksUnten: [-0.8, 0.8], rechtsUnten: [0.8, 0.8] };
/** Setzt die Blickrichtung eines Gesichts. schau = Name aus BLICKE oder [x, y] mit -1..1 (x nach rechts, y nach unten). */
export function mitBlick(gesicht, schau) { const g = face(gesicht); return { ...g, auge: { ...g.auge, schau: typeof schau === "string" ? BLICKE[schau] : schau } }; }
/** Dreht den Kopf mit dem Blick mit (dreh -1..1). Die Augen gehen voraus, der Kopf folgt nur ein Stück. */
export function kopfDreh(pose, dreh) { return { ...pose, kopf: { ...pose.kopf, dreh: (pose.kopf.dreh || 0) + dreh, dx: pose.kopf.dx + 8 * dreh } }; }
const SCHAU_ZIELE = [[0, 0], [-1, 0], [0, 0], [1, 0], [0, 0], [-0.8, -0.7], [0, 0], [0.9, 0.1], [0.7, -0.8], [0, 0], [-0.9, 0.2], [0, 0.9]];
/** Umherschauen im Leerlauf: Blick springt alle 0,7 bis 1,9 s auf ein neues Ziel, der Kopf dreht leicht nach. Liefert { schau, dreh }. */
export function umschauen(t, saat = 0) {
  const T = 15.6, u = (((t + saat * 3.1) % T) + T) % T; let i = 0, t0 = 0;
  for (;;) { const d = 0.7 + 1.2 * (Math.abs(Math.sin((i + saat) * 12.9898) * 43758.5453) % 1); if (t0 + d > u || i > 40) break; t0 += d; i++; }
  const ziel = SCHAU_ZIELE[(i * 5 + saat) % SCHAU_ZIELE.length], vor = SCHAU_ZIELE[((i - 1) * 5 + saat + SCHAU_ZIELE.length * 9) % SCHAU_ZIELE.length];
  const k = EASE.weich(Math.min(1, Math.max(0, (u - t0 - 0.08) / 0.22)));
  return { schau: ziel, dreh: 0.22 * (vor[0] + (ziel[0] - vor[0]) * k) };
}

// ------------------------------------------------------------------ Ausdruckswechsel: harter Tausch auf dem Wort, dazu ein kleiner Kopf-Ruck
/** folge = [[Startzeit, Gesichtsname], ...] aufsteigend. Liefert { name, seit }. */
export function ausdruck(folge, t) {
  let i = 0; while (i + 1 < folge.length && folge[i + 1][0] <= t) i++;
  return { name: folge[i][1], seit: t - folge[i][0] };
}
export const RUCK_DAUER = 0.16;
export function ruck(pose, seit) {
  if (seit < 0 || seit > RUCK_DAUER) return pose;
  const k = 1 - seit / RUCK_DAUER;
  return { ...pose, kopf: { ...pose.kopf, dy: pose.kopf.dy - 16 * k * k } };
}

// ------------------------------------------------------------------ Spiegeln: jede Bewegung nach links statt nach rechts
/** Spiegelt eine Pose an der senkrechten Achse (links und rechts tauschen). */
export function spiegeln(p) {
  const nx = ([x, y]) => [-x, y];
  return { ...p, neigung: -p.neigung, seit: -p.seit, blick: -p.blick, dreh: -(p.dreh || 0), versatz: nx(p.versatz || [0, 0]),
    kopf: { ...p.kopf, dx: -p.kopf.dx, neigung: -p.kopf.neigung, dreh: -(p.kopf.dreh || 0) },
    handL: nx(p.handR), handR: nx(p.handL), ellbogenL: -p.ellbogenR, ellbogenR: -p.ellbogenL, armLVorn: p.armRVorn, armRVorn: p.armLVorn,
    daumenL: nx(p.daumenR), daumenR: nx(p.daumenL), fingerL: p.fingerR || 0, fingerR: p.fingerL || 0,
    fussL: nx(p.fussR), fussR: nx(p.fussL), knieL: -p.knieR, knieR: -p.knieL, fussLDir: -p.fussRDir, fussRDir: -p.fussLDir, fussLWinkel: p.fussRWinkel, fussRWinkel: p.fussLWinkel };
}

// ------------------------------------------------------------------ Grundhaltungen
const S = POSEN.stand;
// Wie der Stand, aber die Beine verkürzen sich beim Absenken zur Kamera hin, statt nach außen zu knicken (keine O-Beine)
const Pg = (o, von) => P({ ...o, beineGerade: true, fussKurz: (o.fussKurz ?? -1) < 0 ? 0 : o.fussKurz }, von);
const Sg = Pg({});
const seite = (d) => P({ breite: 0.62, blick: d * 0.85, kopf: { dx: d * 16 }, fussL: [-d * 14, 1140], fussR: [d * 16, 1140], fussLDir: d, fussRDir: d,
  // Arme hängen locker: Jede Hand bleibt unter ihrer Schulter und so hoch, dass der Ellbogen leicht nach hinten knickt. Nie ganz durchgestreckt, nie beide Hände in der Mitte.
  handL: d > 0 ? [-40, 680] : [-60, 684], handR: d > 0 ? [60, 684] : [40, 680], armLVorn: d > 0, armRVorn: d < 0, daumenL: [d * 0.7, -0.7], daumenR: [d * 0.7, -0.7] });
const SS = seite(1);                                                   // Stand von der Seite, Blick nach rechts
const SITZ_V = Pg({ hocke: 215, fussKurz: 1, fussL: [-70, 1140], fussR: [72, 1140], handL: [-104, 896], handR: [104, 896], armLVorn: true, armRVorn: true });
const SITZ_S = P({ seit: -80, hocke: 246, neigung: -3, fussL: [96, 1140], fussR: [128, 1140], handL: [10, 872], handR: [60, 884] }, SS);   // nahe Hand auf dem Oberschenkel: bis zum Knie reicht der Arm nicht, er wäre steif durchgestreckt
const LIEG_BAUCH = P({ dreh: 90, versatz: [0, -104], fussL: [88, 1128], fussR: [96, 1140], fussLWinkel: -80, fussRWinkel: -80,
  handL: [96, 40], handR: [100, 112], armLVorn: true, kopf: { dx: 0, dy: 0, neigung: -20 } }, SS);
const LIEG_SEITE = P({ dreh: 90, versatz: [0, -166], fussL: [60, 1136], fussR: [150, 1124], fussRWinkel: -80, handL: [-96, 664], handR: [182, 688], armLVorn: true });
const RUECKEN = P({ dreh: -90, versatz: [240, -104], fussL: [34, 1134], fussR: [64, 1140], fussLWinkel: -70, fussRWinkel: -70, handL: [150, 610], handR: [-170, 560], kopf: { dx: 0, dy: 0, neigung: 8 } }, SS);   // auf dem Rücken, Kopf links
/** Fertige Haltungen zum Halten: sitzen, liegen, Stand von der Seite. */

// ------------------------------------------------------------------ Trinken: EIN Armweg für alle Gefäße, im Stehen und im Sitzen
// Es ist der Armweg des Bechers, für jedes Gefäß genau derselbe: Die Hand geht NEBEN den Mund (rechte Wange), nicht davor. Der Ellbogen steht seitlich ab,
// der Unterarm steigt neben dem Körper hoch. So bleiben Gesicht und Gefäß sichtbar. Das Gefäß bleibt senkrecht, bis der Rand am Mund ist, dann kippt es zu uns (kipp).
// Damit das Gefäß dabei am Mund ankommt, sitzt es NEBEN der Hand zur Körpermitte hin (Becher am Henkel, Glas und Dose an der Seitenwand, siehe Teil 4).
// Im Sitzen sitzt der Oberkörper um hocke tiefer, die Hand geht genauso mit. Es gibt keine Abwandlung je Gefäß.
export const TRINKEN = {
  dauer: 1.7, treffer: 0.6,
  ruhe: { handR: [218, 562], armRVorn: true, armKnickMax: 66, kipp: 0 },                                // Gefäß locker vor dem Bauch, Ellbogen nah am Körper
  hoch: { armRVorn: true, armKnickMax: 150 },
  weg: [[0.36, { handR: [83, 290], kipp: 10 }, "weich"],                                               // senkrecht zum Mund geführt
    [0.6, { handR: [83, 262], kipp: 50, kopf: { dy: -3 }, streck: 0.008 }, "weich"],                    // Rand am Mund, es kippt zu uns
    [1.1, { handR: [83, 238], kipp: 76, kopf: { dy: -7 }, streck: 0.014 }, "linear"],                   // langer Zug, Kopf leicht in den Nacken
    [1.3, { handR: [93, 318], kipp: 8 }, "weich"]],                                                    // absetzen
  gesicht: { ...GESICHTER.neutral, braue: { art: "bogen", hoch: 10 }, auge: { art: "zu" }, mund: { art: "o", rx: 10, ry: 11 } },   // Augen zu, Mund nur einen Spalt offen
};
/** Schlüsselstellen des Trinkens als [[Sekunde, Angaben zur Pose, Art], ...]. tiefer = Sitzhöhe (hocke der Sitzhaltung), im Stehen 0. */
export function trinkWeg(tiefer = 0) {
  const setze = (o) => ({ ...o, handR: [o.handR[0], o.handR[1] + tiefer] });
  return [[0, setze(TRINKEN.ruhe)], ...TRINKEN.weg.map(([t, o, e]) => [t, setze({ ...TRINKEN.hoch, ...o }), e]), [TRINKEN.dauer, setze(TRINKEN.ruhe), "weich"]];
}
/** Gesicht beim Trinken: Augen zu am Gefäß, danach zufrieden. null = Gesicht der Einstellung. */
export const trinkGesicht = (t) => (t > 0.4 && t < 1.25 ? TRINKEN.gesicht : t >= 1.25 && t < TRINKEN.dauer ? "froh" : null);
const SITZ_TRINK = P(trinkWeg(SITZ_V.hocke)[0][1], SITZ_V);             // Ruhehaltung im Sitzen mit dem Gefäß in der rechten Hand
function trinkAktionen() {
  const eine = (name, text, basis, extra) => ({ name, text, phasen: [0.36, 0.6, TRINKEN.dauer], treffer: TRINKEN.treffer, winkel: () => 0, gesichtBei: trinkGesicht, ...extra,
    ...spur(trinkWeg(basis.hocke || 0).map(([t, o, e]) => [t, P(o, basis), e])) });
  const WIE = " Die Hand geht neben den Mund, der Ellbogen steht seitlich ab wie beim Becher. Das Gefäß bleibt senkrecht und kippt erst am Mund zu uns. Augen zu, danach zufrieden.";
  return {
    trinken: eine("Trinken", "Von vorn, im Stehen. Für jedes Gefäß in der rechten Hand (haelt): Becher, Glas, Dose." + WIE + " Mit Gefäß: Teil 4, Fenster Trinken.", POSEN.stand, { gruppe: "geste" }),
    trinkenSitz: eine("Im Sitzen trinken", "Sitzt von vorn. Genau die Bewegung wie im Stehen, nur um die Sitzhöhe tiefer." + WIE + " Ruhehaltung dazu: sitzTrinken. Mit Gefäß: Teil 4, Fenster Trinken.", SITZ_V, { gruppe: "koerper", sitz: "vorn" }),
  };
}
export const HALTUNGEN = { standSeite: SS, sitzVorn: SITZ_V, sitzTrinken: SITZ_TRINK, sitzSeite: SITZ_S, liegenBauch: LIEG_BAUCH, liegenSeite: LIEG_SEITE, liegenRuecken: RUECKEN };
/** Sitzhöhe: Oberkante der Sitzfläche in Figur-Einheiten über dem Boden (von vorn / von der Seite). */
export const SITZ = { vorn: { y: 880, x: 0 }, seite: { y: 912, x: -80 } };

// ------------------------------------------------------------------ Aktionen: Schlüsselposen mit Zeiten
// spur = [[Sekunde, Pose, Art der Bewegung dorthin], ...]. Zwischen zwei Schlüsselposen wird gemischt.
function spur(keys) {
  const dauer = keys[keys.length - 1][0];
  const pose = (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b, e = "weich"] = keys[i]; return mischen(a, b, EASE[e]((t - t0) / (t1 - t0))); }
    return keys[keys.length - 1][1];
  };
  return { dauer, pose };
}

// Schlag in drei Stärken. Beginnt und endet im neutralen Stand.
const schlag = (name, text, staerke, k) => ({ name, text, staerke, gruppe: "geste", phasen: [k.aus, k.treffer, k.ende], treffer: k.treffer,
  ...spur([[0, Sg],
    [k.aus, Pg({ handR: k.oben, armRVorn: true, neigung: -k.lehn, streck: 0.012 * staerke, kopf: { neigung: -k.lehn * 0.45 } }), "raus"],
    ...(k.halt ? [[k.aus + k.halt, Pg({ handR: [k.oben[0] - 8, k.oben[1] - 10], armRVorn: true, neigung: -k.lehn - 2, streck: 0.014 * staerke, kopf: { neigung: -k.lehn * 0.5 } }), "linear"]] : []),
    [k.treffer, Pg({ handR: k.unten, armRVorn: true, neigung: k.vor, hocke: k.tief, fussKurz: 0.4, streck: -0.02 * staerke, kopf: { neigung: k.vor * 0.45 } }), "rein"],
    [k.treffer + k.feder, Pg({ handR: [k.unten[0] - 12, k.unten[1] - 80 * Math.min(1.3, staerke)], armRVorn: true, neigung: k.vor * 0.7, hocke: k.tief * 0.68, fussKurz: 0.3, kopf: { neigung: k.vor * 0.2 } }), "raus"],
    ...(k.fang ? [[k.fang, Pg({ handR: [240, 640], armRVorn: true, neigung: 4, hocke: 10 }), "weich"]] : []),
    [k.ende, Sg, "weich"]]) });

const A = {
  // ---------------------------------------------------------------- Gesten
  zeigen: { name: "Zeigen", text: "Arm holt kurz nach hinten aus, schnellt vor, federt nach. Der Zeigefinger streckt sich aus der Hand.", phasen: [0.14, 0.24, 0.5],
    ...spur([[0, S], [0.14, P({ handR: [150, 640], neigung: -2 }), "raus"], [0.24, P({ ...POSEN.zeigen, handR: [432, 312], neigung: 5, fingerR: 1 }), "rein"], [0.5, P({ ...POSEN.zeigen, fingerR: 1 }), "raus"]]) },
  winken: { name: "Winken", text: "Gruß: Hand schnell hoch, zweimal hin und her, wieder runter. Ersetzt das bloße Armheben.", phasen: [0.12, 0.3, 1.0], mimik: [[0.2, "froh"], [1.12, "neutral"]],
    ...spur([[0, S], [0.12, P({ handR: [196, 716] }), "raus"],
      [0.3, P({ handR: [246, 146], armRVorn: true, daumenR: [-0.8, -0.5], kopf: { neigung: 4 } }), "rein"], [0.44, P({ handR: [326, 178], armRVorn: true, daumenR: [-0.8, -0.5], kopf: { neigung: 5 } }), "weich"],
      [0.58, P({ handR: [240, 148], armRVorn: true, daumenR: [-0.8, -0.5], kopf: { neigung: 3 } }), "weich"], [0.72, P({ handR: [326, 178], armRVorn: true, daumenR: [-0.8, -0.5], kopf: { neigung: 5 } }), "weich"],
      [0.86, P({ handR: [240, 148], armRVorn: true, daumenR: [-0.8, -0.5], kopf: { neigung: 3 } }), "weich"], [1.0, P({ handR: [284, 160], armRVorn: true, daumenR: [-0.8, -0.5], kopf: { neigung: 4 } }), "weich"],
      [1.3, S, "weich"]]) },
  einfall: { name: "Finger hoch", text: "Einfall oder Einwand: Zeigefinger schnellt nach oben, kleiner Ruck durch den Körper. „Moment!“", phasen: [0.1, 0.2, 0.42], mimik: [[0.12, "staunen"], [0.5, "froh"]],
    ...spur([[0, S], [0.1, P({ handR: [204, 704], streck: -0.02, kopf: { dy: 3 } }), "raus"],
      [0.2, P({ handR: [272, 108], armRVorn: true, fingerR: 1, streck: 0.03, daumenR: [-0.9, 0.3], kopf: { dy: -8 } }), "rein"],
      [0.42, P({ handR: [262, 150], armRVorn: true, fingerR: 1, daumenR: [-0.9, 0.3] }), "raus"]]) },
  jubel: { name: "Jubeln", text: "In die Knie, dann Streckung mit beiden Armen nach oben und kleiner Hüpfer.", phasen: [0.18, 0.3, 0.6], mimik: [[0.2, "froh"]],
    ...spur([[0, Sg], [0.18, Pg({ hocke: 46, fussKurz: 0.5, streck: -0.03, handL: [-200, 760], handR: [200, 760], kopf: { dy: 6 } }), "raus"],
      [0.3, Pg({ ...POSEN.jubel, versatz: [0, -26], streck: 0.03, handL: [-262, 96], handR: [262, 96] }), "rein"], [0.6, Pg({ ...POSEN.jubel }), "raus"]]) },
  zucken: { name: "Schulterzucken", text: "Hände und Schultern hoch, kurz halten, wieder fallen lassen.", phasen: [0.1, 0.24, 0.5],
    ...spur([[0, S], [0.1, P({ streck: -0.02 }), "raus"], [0.24, P({ ...POSEN.schulterzucken, streck: 0.03, handL: [-300, 392], handR: [300, 392] }), "rein"], [0.5, POSEN.schulterzucken, "raus"], [0.95, POSEN.schulterzucken, "linear"], [1.2, S, "weich"]]) },
  schreck: { name: "Erschrecken", text: "Kein Ausholen: sofort hoch, Hände weg vom Körper. Frisur oder Hut hüpft kurz vom Kopf und landet einen Moment später.", phasen: [0, 0.1, 0.38], mimik: [[0.02, "schock"]],
    ...spur([[0, S], [0.1, P({ versatz: [0, -24], streck: 0.03, handL: [-290, 300], handR: [290, 300], frisurHub: 10, kopf: { dy: -10 } }), "rein"],
      [0.17, P({ versatz: [0, -20], streck: 0.02, handL: [-292, 296], handR: [292, 296], frisurHub: 22, kopf: { dy: -8 } }), "raus"],
      [0.28, P({ streck: -0.025, handL: [-276, 340], handR: [276, 340], frisurHub: 3, kopf: { dy: 2 } }), "rein"],
      [0.38, P({ handL: [-270, 350], handR: [270, 350], kopf: { dy: -4 } }), "raus"]]) },
  nicken: { name: "Nicken", text: "Zwei kurze Kopfbewegungen nach unten. Für Zustimmung ohne Worte.", phasen: [0, 0.12, 0.6],
    ...spur([[0, S], [0.12, P({ kopf: { dy: 16, neigung: 4 } }), "rein"], [0.26, P({ kopf: { dy: -4 } }), "raus"], [0.4, P({ kopf: { dy: 13, neigung: 3 } }), "rein"], [0.6, S, "raus"]]) },
  kopfschuetteln: { name: "Kopfschütteln", text: "Kopf dreht zweimal hin und her, jedes Mal etwas weniger. Für Ablehnung ohne Worte.", phasen: [0, 0.12, 0.84], mimik: [[0, "streng"]],
    ...spur([[0, S], [0.12, P({ kopf: { dreh: -0.6, dx: -9 } }), "raus"], [0.3, P({ kopf: { dreh: 0.6, dx: 9 } }), "weich"], [0.48, P({ kopf: { dreh: -0.48, dx: -7 } }), "weich"],
      [0.66, P({ kopf: { dreh: 0.34, dx: 5 } }), "weich"], [0.84, S, "weich"]]) },
  klatschen: { name: "Klatschen", text: "Hände vor der Brust, dreimal schnell zusammen. Jeder Treffer ist ein Geräusch.", phasen: [0.14, 0.2, 0.72], treffer: 0.2, mimik: [[0.1, "froh"]],
    ...spur([[0, S], [0.14, P({ handL: [-150, 474], handR: [150, 474], armLVorn: true, armRVorn: true }), "raus"],
      ...[0.2, 0.38, 0.56].flatMap((t) => [[t, P({ handL: [-22, 462], handR: [22, 462], armLVorn: true, armRVorn: true, kopf: { dy: 3 } }), "rein"], [t + 0.1, P({ handL: [-112, 480], handR: [112, 480], armLVorn: true, armRVorn: true }), "raus"]]),
      [1.0, S, "weich"]]) },
  facepalm: { name: "Hand vors Gesicht", text: "Fassungslos: Hand klatscht an die Stirn, Kopf sinkt. Kurz halten, dann lösen.", phasen: [0.14, 0.26, 1.0], treffer: 0.26, mimik: [[0.2, "grimasse"], [1.16, "muede"]],
    ...spur([[0, S], [0.14, P({ handR: [236, 566], armRVorn: true }), "raus"], [0.26, P({ handR: [40, 132], armRVorn: true, daumenR: [-0.9, 0.3], kopf: { dy: 8, neigung: 4 } }), "rein"],
      [0.38, P({ handR: [34, 146], armRVorn: true, daumenR: [-0.9, 0.3], kopf: { dy: 18, neigung: 6 } }), "raus"], [1.0, P({ handR: [34, 148], armRVorn: true, daumenR: [-0.9, 0.3], kopf: { dy: 20, neigung: 6 } }), "linear"], [1.3, S, "weich"]]) },
  druecken: { name: "Knopf drücken", text: "Hand hebt sich, fällt auf das Objekt, bleibt kurz liegen.", phasen: [0.2, 0.3, 0.6], treffer: 0.3,
    ...spur([[0, Sg], [0.2, Pg({ handR: [250, 420], armRVorn: true, neigung: -3 }), "raus"], [0.3, Pg({ handR: [300, 700], handL: [-166, 682], armRVorn: true, neigung: 8, hocke: 14, fussKurz: 0.2 }), "rein"], [0.6, Pg({ handR: [296, 684], handL: [-170, 682], armRVorn: true, neigung: 6, hocke: 10, fussKurz: 0.2 }), "raus"]]) },
  schlag_leicht: schlag("Schlag leicht", "Antippen: kaum Ausholen, kurzer Schlag aus dem Unterarm. Für beiläufige Handgriffe.", 0.5,
    { aus: 0.16, treffer: 0.24, feder: 0.08, ende: 0.56, oben: [276, 430], unten: [318, 770], lehn: 2, vor: 5, tief: 10 }),
  schlag: schlag("Schlag mittel", "Wie Ricks Schaufel: 0,3 s ausholen, 0,1 s Schlag, Rückfedern, zurück in den Stand.", 1,
    { aus: 0.3, treffer: 0.4, feder: 0.12, ende: 0.86, oben: [300, 150], unten: [330, 880], lehn: 9, vor: 13, tief: 44 }),
  schlag_stark: schlag("Schlag stark", "Volle Wucht: weit über den Kopf ausholen, oben kurz stehen, dann mit dem ganzen Körper hinein. Braucht länger zum Erholen.", 1.7,
    { aus: 0.4, halt: 0.12, treffer: 0.62, feder: 0.14, fang: 0.98, ende: 1.24, oben: [150, 30], unten: [338, 960], lehn: 17, vor: 25, tief: 92 }),
  schlag_beide: { name: "Schlag mit beiden Armen", text: "Beide Fäuste hoch neben den Kopf, kurz stehen, dann gemeinsam herunter. Der ganze Körper geht mit in die Knie. Für Tisch, Boden, Gegner.", phasen: [0.22, 0.34, 0.9], treffer: 0.34, staerke: 1.5, mimik: [[0.1, "wuetend"], [0.34, "grimasse"], [0.7, "streng"]],
    ...spur([[0, Sg], [0.1, Pg({ hocke: 20, fussKurz: 0.3, handL: [-120, 560], handR: [120, 560], armLVorn: true, armRVorn: true, streck: -0.02 }), "raus"],
      [0.22, Pg({ handL: [-196, 76], handR: [196, 76], armLVorn: true, armRVorn: true, streck: 0.04, versatz: [0, -10], kopf: { dy: -8, neigung: 0 } }), "raus"],
      [0.27, Pg({ handL: [-190, 62], handR: [190, 62], armLVorn: true, armRVorn: true, streck: 0.045, versatz: [0, -12], kopf: { dy: -9 } }), "linear"],
      [0.34, Pg({ hocke: 78, fussKurz: 0.7, handL: [-40, 772], handR: [40, 772], armLVorn: true, armRVorn: true, streck: -0.06, kopf: { dy: 14 } }), "rein"],
      [0.44, Pg({ hocke: 52, fussKurz: 0.5, handL: [-42, 716], handR: [42, 716], armLVorn: true, armRVorn: true, streck: -0.02, kopf: { dy: 6 } }), "raus"],
      [0.62, Pg({ hocke: 58, fussKurz: 0.5, handL: [-42, 742], handR: [42, 742], armLVorn: true, armRVorn: true, streck: -0.03, kopf: { dy: 8 } }), "weich"], [0.9, Sg, "weich"]]) },
  tritt: { name: "Tritt", breit: true, text: "Von der Seite, Blick nach rechts: Knie hochziehen, Oberkörper lehnt zurück, das Bein schnellt auf Brusthöhe gerade nach vorn, die Sohle trifft. Kurz stehen lassen, zurückziehen, absetzen. Nach links: Pose spiegeln.", phasen: [0.16, 0.26, 0.78], treffer: 0.26, staerke: 1.6, mimik: [[0.06, "wuetend"], [0.26, "grimasse"], [0.62, "streng"]],
    ...spur([[0, SS],
      [0.16, P({ neigung: -8, hocke: 16, fussR: [84, 900], fussRWinkel: -20, handL: [-96, 548], handR: [112, 500], kopf: { dx: 16, neigung: -4 } }, SS), "raus"],
      [0.26, P({ neigung: -17, seit: 14, hocke: 6, fussR: [462, 512], fussRWinkel: -72, handL: [-176, 500], handR: [40, 452], kopf: { dx: 16, neigung: 7 } }, SS), "rein"],
      [0.42, P({ neigung: -14, seit: 10, hocke: 10, fussR: [436, 534], fussRWinkel: -66, handL: [-160, 520], handR: [52, 470], kopf: { dx: 16, neigung: 5 } }, SS), "raus"],
      [0.6, P({ neigung: -4, hocke: 10, fussR: [96, 960], fussRWinkel: -14, handL: [-60, 600], handR: [70, 560] }, SS), "weich"],
      [0.78, SS, "weich"]]) },
  springen: { name: "Springen", text: "Tief in die Knie, abdrücken, Arme hoch, weich landen. Die Landung ist der Treffer (Staub, Ton).", phasen: [0.16, 0.4, 0.8], treffer: 0.54,
    ...spur([[0, Sg], [0.16, Pg({ hocke: 54, fussKurz: 0.5, streck: -0.04, handL: [-215, 744], handR: [215, 744], kopf: { dy: 4 } }), "raus"],
      [0.26, Pg({ versatz: [0, -120], streck: 0.05, handL: [-240, 220], handR: [240, 220] }), "rein"],
      [0.4, Pg({ versatz: [0, -196], fussL: [-70, 1104], fussR: [72, 1104], fussKurz: 0.3, handL: [-252, 160], handR: [252, 160] }), "raus"],
      [0.54, Pg({ hocke: 50, fussKurz: 0.5, streck: -0.05, handL: [-246, 560], handR: [246, 560], kopf: { dy: 5 } }), "rein"], [0.66, Pg({ hocke: 8, streck: 0.012 }), "raus"], [0.8, Sg, "weich"]]) },
  ducken: { name: "Ducken", text: "Sofort runter, Kopf einziehen, Hände über den Kopf. Halten, dann vorsichtig wieder hoch.", phasen: [0, 0.1, 0.9], mimik: [[0.02, "angst"], [1.0, "nervoes"]],
    ...spur([[0, Sg], [0.1, Pg({ hocke: 176, fussKurz: 0.8, streck: -0.08, handL: [-104, 258], handR: [104, 258], armLVorn: true, armRVorn: true, kopf: { dy: 28 } }), "rein"],
      [0.22, Pg({ hocke: 156, fussKurz: 0.8, streck: -0.05, handL: [-108, 236], handR: [108, 236], armLVorn: true, armRVorn: true, kopf: { dy: 22 } }), "raus"],
      [0.9, Pg({ hocke: 158, fussKurz: 0.8, streck: -0.05, handL: [-108, 238], handR: [108, 238], armLVorn: true, armRVorn: true, kopf: { dy: 22 } }), "linear"], [1.2, Sg, "weich"]]) },

  // ---------------------------------------------------------------- Ganzer Körper
  setzen: { name: "Hinsetzen von vorn", gruppe: "koerper", sitz: "vorn", text: "Kurz strecken, fallen lassen, auf dem Sitz nachfedern. Die Beine verkürzen sich zur Kamera hin.", phasen: [0.16, 0.42, 0.76], treffer: 0.42,
    ...spur([[0, Sg], [0.16, Pg({ streck: 0.02, handL: [-190, 680], handR: [190, 680], kopf: { dy: -4 } }), "raus"],
      [0.42, P({ hocke: 232, streck: -0.05, kopf: { dy: 8 } }, SITZ_V), "rein"], [0.56, P({ hocke: 208, streck: 0.015, kopf: { dy: -3 } }, SITZ_V), "raus"], [0.76, SITZ_V, "weich"]]) },
  aufstehen: { name: "Aufstehen", gruppe: "koerper", sitz: "vorn", text: "Erst etwas tiefer und nach vorn, dann hochdrücken, oben kurz überstrecken.", phasen: [0.18, 0.4, 0.58],
    ...spur([[0, SITZ_V], [0.18, P({ hocke: 228, streck: -0.035, kopf: { dy: 8 } }, SITZ_V), "raus"], [0.4, Pg({ streck: 0.03, kopf: { dy: -5 } }), "rein"], [0.58, Sg, "raus"]]) },
  ...trinkAktionen(),
  setzenSeite: { name: "Hinsetzen von der Seite", gruppe: "koerper", sitz: "seite", text: "Oberkörper nach vorn, Gesäß nach hinten unten, auf dem Sitz zurücklehnen.", phasen: [0.18, 0.46, 0.8], treffer: 0.46,
    ...spur([[0, SS], [0.18, P({ hocke: 26, neigung: 9, handL: [-40, 704], handR: [-22, 706], kopf: { dx: 18, dy: 2 } }, SS), "raus"],
      [0.46, P({ hocke: 262, neigung: 12, streck: -0.04 }, SITZ_S), "rein"], [0.6, P({ hocke: 240, neigung: -8, streck: 0.01 }, SITZ_S), "raus"], [0.8, SITZ_S, "weich"]]) },
  stolpern: { name: "Stolpern", gruppe: "koerper", text: "Im Gehen bleibt ein Fuß hängen: Oberkörper kippt vor, Arme rudern, ein großer Ausfallschritt fängt den Sturz ab.", phasen: [0.2, 0.52, 1.05], mimik: [[0.28, "schock"], [0.8, "nervoes"]],
    ...spur([[0, gehPose(0, 1)], [0.2, gehPose(0.25, 1), "linear"],
      [0.34, P({ hocke: 70, neigung: 30, fussL: [-40, 1140], fussLWinkel: -28, fussR: [-190, 1100], fussRWinkel: -40, handL: [250, 420], handR: [290, 330], kopf: { dx: 26, neigung: -8 } }, SS), "rein"],
      [0.52, P({ hocke: 120, neigung: 38, fussR: [330, 1140], fussL: [-170, 1118], fussLWinkel: -45, handL: [380, 560], handR: [-150, 470], kopf: { dx: 30, neigung: -12 } }, SS), "raus"],
      [0.78, P({ hocke: 36, neigung: 10, fussR: [150, 1140], fussL: [-30, 1140], handL: [230, 540], handR: [-170, 560], kopf: { dx: 18 } }, SS), "weich"], [1.05, SS, "weich"]]) },
  hinfallen: { name: "Hinfallen nach vorn", gruppe: "koerper", breit: true, text: "Stolpern ohne Abfangen: Der Körper kippt um die Füße nach vorn, schlägt lang hin, federt einmal nach und bleibt liegen.", phasen: [0.2, 0.64, 0.88], treffer: 0.64, mimik: [[0.28, "schock"], [0.64, "schmerz"]],
    ...spur([[0, gehPose(0, 1)], [0.2, gehPose(0.25, 1), "linear"],
      [0.34, P({ hocke: 60, neigung: 30, fussL: [-30, 1140], fussR: [-150, 1110], fussRWinkel: -40, handL: [250, 420], handR: [290, 330], kopf: { dx: 26, neigung: -8 } }, SS), "rein"],
      [0.5, P({ dreh: 46, neigung: 22, hocke: 20, fussL: [10, 1138], fussR: [-40, 1132], handL: [230, 330], handR: [280, 250], armLVorn: true, kopf: { dx: 20, neigung: -16 } }, SS), "linear"],
      [0.64, P({ streck: -0.04 }, LIEG_BAUCH), "rein"], [0.74, P({ dreh: 85, versatz: [0, -136], handL: [130, 80], handR: [140, 150] }, LIEG_BAUCH), "raus"], [0.88, LIEG_BAUCH, "rein"]]) },
  umfallen: { name: "Umfallen wie ein Brett", gruppe: "koerper", breit: true, text: "Steif zur Seite kippen: erst ein kleiner Wackler in die Gegenrichtung, dann immer schneller, Aufschlag, einmal nachfedern.", phasen: [0.4, 0.86, 1.1], treffer: 0.86, mimik: [[0.2, "schock"], [0.86, "grimasse"]],
    ...spur([[0, S], [0.22, P({ dreh: -6, handL: [-196, 664], handR: [196, 664], kopf: { dy: -4 } }), "raus"], [0.4, P({ dreh: 5, handL: [-190, 680], handR: [190, 680] }), "weich"],
      [0.86, P({ streck: -0.02 }, LIEG_SEITE), "rein"], [0.97, P({ dreh: 83, versatz: [0, -196] }, LIEG_SEITE), "raus"], [1.1, LIEG_SEITE, "rein"]]) },
  zusammenbrechen: { name: "Sterben: zusammenbrechen", gruppe: "koerper", breit: true, text: "Treffer, Griff an die Brust, die Knie knicken nach innen ein, der Körper sackt auf die Knie, Kopf und Arme fallen herunter. Kurz hängen, dann kippt er langsam zur Seite um.", phasen: [0.14, 1.75, 2.3], treffer: 1.75, mimik: [[0.08, "schock"], [0.3, "schmerz"], [0.85, "tot"]],
    ...(() => {
      const knie = { hocke: 236, fussKurz: 1, fussL: [-66, 1140], fussR: [66, 1140] };
      const xb = { knieL: -1, knieR: 1 };   // X-Beine: Füße auseinander, Knie fallen nach innen zusammen
      return spur([[0, Sg], [0.14, Pg({ versatz: [0, -10], streck: 0.03, frisurHub: 10, handL: [-200, 640], handR: [200, 640], kopf: { dy: -8 } }), "rein"],
        [0.34, P({ ...xb, fussL: [-150, 1140], fussR: [152, 1140], hocke: 30, streck: -0.02, handL: [-40, 480], handR: [52, 492], armLVorn: true, armRVorn: true, kopf: { dy: 4, neigung: -5 } }), "raus"],
        [0.52, P({ ...xb, fussL: [-172, 1140], fussR: [174, 1140], hocke: 60, dreh: -2, streck: -0.03, handL: [-120, 640], handR: [70, 520], armRVorn: true, kopf: { dy: 10, neigung: 7 } }), "weich"],
        [0.56, Pg({ hocke: 130, fussKurz: 0.6, fussL: [-120, 1140], fussR: [122, 1140], streck: -0.04, handL: [-140, 760], handR: [110, 700], kopf: { dy: 12, neigung: 7 } }), "linear"],
        [0.68, Pg({ ...knie, streck: -0.05, handL: [-150, 900], handR: [150, 900], kopf: { dy: 16, neigung: 6 } }), "rein"],
        [0.78, Pg({ ...knie, hocke: 226, streck: -0.03, handL: [-158, 960], handR: [158, 960], kopf: { dy: 10, neigung: 4 } }), "raus"],
        [1.2, Pg({ ...knie, streck: -0.075, dreh: 4, handL: [-150, 1010], handR: [166, 1010], kopf: { dy: 30, neigung: 14 } }), "weich"],
        [1.75, P({ streck: -0.02 }, LIEG_SEITE), "rein"], [1.86, P({ dreh: 85, versatz: [0, -186] }, LIEG_SEITE), "raus"], [1.98, LIEG_SEITE, "rein"], [2.3, LIEG_SEITE, "linear"]]);
    })() },
  sturz: { name: "Harter Sturz mit Flug", gruppe: "koerper", breit: true, text: "Die Füße werden nach vorn weggerissen, der Körper liegt kurz waagerecht in der Luft (0,25 s), schlägt mit dem Rücken auf, federt einmal und bleibt liegen. Für Ausrutschen, Explosion, Tritt.", phasen: [0.24, 0.74, 1.0], treffer: 0.74, staerke: 1.8, mimik: [[0.2, "schock"], [0.74, "schmerz"]],
    ...spur([[0, gehPose(0, 1)], [0.16, gehPose(0.22, 1), "linear"],
      [0.24, P({ dreh: -16, versatz: [30, -20], fussR: [230, 1090], fussRWinkel: -50, fussL: [60, 1136], handL: [150, 380], handR: [-190, 430], kopf: { dx: 10, neigung: -8 } }, SS), "rein"],
      [0.4, P({ dreh: -62, versatz: [130, -250], fussR: [150, 1040], fussRWinkel: -60, fussL: [70, 1090], fussLWinkel: -50, handL: [190, 300], handR: [-230, 330], frisurHub: 12, kopf: { dx: 6, neigung: -14 } }, SS), "raus"],
      [0.54, P({ dreh: -84, versatz: [190, -330], fussR: [110, 1030], fussRWinkel: -70, fussL: [60, 1070], fussLWinkel: -60, handL: [210, 330], handR: [-240, 380], frisurHub: 10, kopf: { dx: 4, neigung: -10 } }, SS), "linear"],
      [0.74, P({ streck: -0.05, fussR: [90, 1090], fussL: [40, 1120] }, RUECKEN), "rein"], [0.84, P({ versatz: [240, -150], dreh: -86 }, RUECKEN), "raus"], [1.0, RUECKEN, "rein"]]) },
  sterben: { name: "Sterben: steif umkippen", gruppe: "koerper", breit: true, text: "Übertrieben wie im Trickfilm: Treffer, Griff an die Brust, zweimal schwanken, Augen werden zu Kreuzen, steif umkippen, ein letztes Zucken im Bein.", phasen: [0.1, 1.78, 2.6], treffer: 1.78, mimik: [[0.06, "schock"], [0.32, "schmerz"], [1.02, "tot"]],
    ...(() => {
      const brust = { handL: [-38, 474], handR: [58, 490], armLVorn: true, armRVorn: true }, L = spiegeln(LIEG_SEITE);
      return spur([[0, S], [0.1, P({ ...brust, versatz: [0, -14], streck: 0.03, frisurHub: 12, kopf: { dy: -8 } }), "rein"],
        [0.32, P({ ...brust, dreh: -3, kopf: { neigung: -6 } }), "raus"], [0.74, P({ ...brust, dreh: 5, streck: -0.02, kopf: { neigung: 8, dy: 6 } }), "weich"],
        [1.16, P({ handL: [-156, 640], handR: [164, 652], dreh: -6, streck: -0.03, kopf: { neigung: -10, dy: 8 } }), "weich"],
        [1.78, P({ streck: -0.02 }, L), "rein"], [1.9, P({ dreh: -83, versatz: [0, -196] }, L), "raus"], [2.02, L, "rein"],
        [2.34, L, "linear"], [2.42, P({ fussR: [L.fussR[0] - 60, L.fussR[1] - 30] }, L), "raus"], [2.6, L, "rein"]]);
    })() },
};

// ------------------------------------------------------------------ Nichts wird am Bildrand abgeschnitten
// Die Bildfläche einer Figur ist nur ±430 Einheiten breit (RAND in C_ort/03_welt_licht/buehne.js). Was seitlich darüber hinausragt (Schlagfaust, Trittfuß, Kopf in Schräglage), fehlt im Bild.
// mittig() rückt eine zu breite Pose in die Bildmitte und gleicht das über versatz aus. Den versatz setzt der Abspieler als Verschiebung der ganzen Fläche um, dort wird nichts abgeschnitten.
const GRENZE = 388, sanft = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
/** Wie weit eine Pose nach links und rechts reicht: [kleinstes x, größtes x] in Figur-Einheiten. */
export function breite(p) {
  const r = (p.neigung || 0) * Math.PI / 180, st = 1 + (p.streck || 0), k = p.kopf || {}, seit = p.seit || 0, HUEFTE = 640;
  const kx = (k.dx || 0) * Math.cos(r) - (215 + (k.dy || 0) - HUEFTE) * st * Math.sin(r) + seit, sx = -(372 - HUEFTE) * st * Math.sin(r) + seit;
  const fuss = (w) => (Math.abs(w || 0) > 45 ? 42 : 78), xs = [kx - 158, kx + 158, sx - 150, sx + 150, seit - 140, seit + 140, p.handL[0] - 42, p.handL[0] + 42, p.handR[0] - 42, p.handR[0] + 42,
    p.fussL[0] - fuss(p.fussLWinkel), p.fussL[0] + fuss(p.fussLWinkel), p.fussR[0] - fuss(p.fussRWinkel), p.fussR[0] + fuss(p.fussRWinkel)];
  return [Math.min(...xs), Math.max(...xs)];
}
/** Rückt eine zu breite Pose in die Bildmitte. Die Verschiebung steht danach in versatz. Passt die Pose ins Bild, bleibt sie unverändert. */
export function mittig(p) {
  const [a, b] = breite(p), s = b > GRENZE && a < -GRENZE ? (a + b) / 2 : b > GRENZE ? b - GRENZE : a < -GRENZE ? a + GRENZE : 0;
  if (!s) return p;
  const dr = (p.dreh || 0) * Math.PI / 180, v = p.versatz || [0, 0], x = ([px, py]) => [px - s, py];
  return { ...p, seit: (p.seit || 0) - s, handL: x(p.handL), handR: x(p.handR), fussL: x(p.fussL), fussR: x(p.fussR), versatz: [v[0] + s * Math.cos(dr), v[1] + s * Math.sin(dr)] };
}

// Aktionen mit einem Ding in der Hand. Das Ding selbst und der Griff stehen in Teil 4 (B_dinge/04_objekte).
Object.assign(A, {
  bibelschlag: { name: "Schlag mit dem Buch", breit: true, phasen: [0.25, 0.34, 0.9], treffer: 0.34, staerke: 2, mimik: [[0.05, "wuetend"], [0.34, "grimasse"], [0.7, "streng"]],
    text: "Das Buch wird weit hinter den Kopf geholt, ein kleiner Sprung, dann kracht es von oben auf den Kopf des Gegners. Der ganze Körper fällt in den Schlag. Das Buch liegt in der rechten Hand (gespiegelt: in der linken). Hier ohne Buch gezeigt, die Faust liegt im Treffer hinter dem Kopf. Mit Buch: Teil 4, Objekt Bibel, Griff Zuschlagen.",
    ...spur([[0, SS],
      [0.16, P({ neigung: -12, hocke: 30, streck: 0.02, handR: [-150, 110], armRVorn: true, handL: [170, 500], kopf: { dx: 14, neigung: -6 } }, SS), "raus"],
      [0.25, P({ neigung: -16, hocke: 6, streck: 0.04, versatz: [10, -46], handR: [-120, 40], armRVorn: true, handL: [190, 470], fussL: [-30, 1140], fussR: [30, 1120], kopf: { dx: 14, neigung: -8 } }, SS), "raus"],
      [0.34, P({ neigung: 26, hocke: 44, seit: 34, streck: -0.04, handR: [440, 320], armRVorn: true, handL: [-90, 600], fussR: [90, 1140], kopf: { dx: 24, neigung: 12 } }, SS), "rein"],
      [0.46, P({ neigung: 22, hocke: 40, seit: 30, handR: [430, 430], armRVorn: true, handL: [-80, 610], fussR: [90, 1140], kopf: { dx: 22, neigung: 9 } }, SS), "raus"],
      [0.62, P({ neigung: 20, hocke: 38, seit: 28, handR: [426, 410], armRVorn: true, handL: [-80, 610], fussR: [90, 1140], kopf: { dx: 22, neigung: 9 } }, SS), "weich"],
      [0.9, SS, "weich"]]) },
});
{ const roh = A.bibelschlag.pose; A.bibelschlag.pose = (t) => mittig(roh(t)); }                              // die Schlagfaust reicht weit nach vorn

for (const a of Object.values(A)) a.gruppe ??= "geste";
export const AKTIONEN = A;

/** Pose einer Aktion zur Zeit t seit ihrem Start. Vor dem Start die Anfangspose, danach die Endpose. */
export const aktionsPose = (name, t) => A[name].pose(Math.max(0, t));
/** Gesicht, das zu einer Aktion gehört, zur Zeit t. null = das Gesicht der Szene bleibt. */
export function mimik(name, t) { const m = A[name].mimik; if (!m || t < m[0][0]) return null; return ausdruck(m, t).name; }

// ------------------------------------------------------------------ Krabbeln: Kreislauf wie Gehen
/**
 * Krabbeln von der Seite auf Händen und Knien. phase 0..1 = ein Doppelschritt, richtung +1 = nach rechts.
 * Hand und gegenüberliegendes Knie gehen gemeinsam vor. Pro Doppelschritt um krabbelWeg() verschieben.
 */
const KRABBEL = { schritt: 160, stand: 0.6 };
export const KRABBEL_DAUER = 0.9, krabbelWeg = () => KRABBEL.schritt / KRABBEL.stand;
export function krabbelPose(phase, richtung = 1) {
  const { schritt, stand } = KRABBEL;
  const lauf = (ph) => { const q = ((ph % 1) + 1) % 1; if (q < stand) return [0.5 - q / stand, 0]; const u = (q - stand) / (1 - stand); return [-0.5 + u * u * (3 - 2 * u), Math.sin(Math.PI * u)]; };   // [Lage -0,5..0,5, Heben 0..1]
  const [a, ha] = lauf(phase), [b, hb] = lauf(phase + 0.5);
  const wipp = Math.cos(phase * 2 * TAU);
  const p = P({ hocke: 262 + 5 * wipp, neigung: 80 + 1.5 * wipp, armLVorn: true, armRVorn: false,
    kopf: { dx: 0, dy: 0, neigung: -56 + 2 * wipp },
    handL: [330 + schritt * a, 1128 - 44 * ha], handR: [350 + schritt * b, 1128 - 44 * hb],          // linke Hand läuft mit dem rechten Knie
    fussL: [-250 + schritt * b, 1126 - 20 * hb], fussR: [-222 + schritt * a, 1128 - 20 * ha], fussLWinkel: -62, fussRWinkel: -62 }, SS);
  return richtung < 0 ? spiegeln(p) : p;
}

// ------------------------------------------------------------------ Stimmungen: Haltung plus Gesicht, die als Schleife laufen
const stoss = (t, takt, dauer) => { const u = ((t % takt) + takt) % takt; return u < dauer ? Math.sin(Math.PI * u / dauer) : 0; };   // kurzer Buckel am Anfang jedes Takts
/** Jede Stimmung: bei(t) liefert { pose, gesicht } für die Zeit t. Läuft endlos, ersetzt den Leerlauf. */
export const STIMMUNGEN = {
  lachen: { name: "Lachen", text: "Bauch hüpft schnell, Kopf im Nacken, Hände am Bauch.",
    bei(t) { const s = Math.abs(welle(t, 2.7)); return { gesicht: "froh", pose: P({ streck: 0.01 - 0.04 * s, handL: [-66, 566 + 9 * s], handR: [76, 574 + 9 * s], armLVorn: true, armRVorn: true, kopf: { dy: 8 * s - 8, neigung: -5 + 2.5 * welle(t, 0.45) } }) }; } },
  weinen: { name: "Weinen", text: "Kopf gesenkt, eine Faust am Auge, Schultern zucken im Schluchzen, Tränen laufen.",
    bei(t) { const k = stoss(t, 0.85, 0.22); return { gesicht: { ...GESICHTER.weinen, traenen: t * 1.1 }, pose: P({ streck: -0.03 + 0.04 * k, handR: [86 + 5 * welle(t, 1.2), 204 - 8 * k], armRVorn: true, daumenR: [-0.9, 0.2], handL: [-152, 704 - 6 * k], kopf: { dy: 14 - 7 * k, neigung: 3 } }) }; } },
  wut: { name: "Wut", text: "Fäuste nach unten gestreckt und zitternd, ein Fuß stampft im Takt. Der Kopf läuft rot an, bei jedem Stampfen etwas stärker.",
    bei(t) { const z = welle(t, 11) * 2.5, u = (t % 0.9) / 0.9, hub = u < 0.22 ? Math.sin(Math.PI * u / 0.22) : 0, schlagK = u >= 0.22 && u < 0.36 ? 1 - (u - 0.22) / 0.14 : 0;
      return { gesicht: { ...face("wuetend"), ton: ["#E2382C", 0.2 + 0.1 * schlagK + 0.03 * welle(t, 1.1)] }, pose: Pg({ fussR: [84, 1140 - 52 * hub], fussKurz: 0.5 * hub, streck: -0.03 * schlagK, handL: [-208 + z, 646], handR: [208 - z, 646], kopf: { dy: 6 * schlagK, dx: z * 0.5, neigung: 1.5 } }) }; } },
  angst: { name: "Angst", text: "Geduckt, Knie zusammen, Hände vor dem Kinn, beide Ellbogen eng nach innen unten, alles zittert, die Augen springen hin und her. Gesicht wird blass-blau.",
    bei(t) { const z = welle(t, 9) * 3, g = GESICHTER.angst;
      return { gesicht: { ...g, ton: ["#8FB4E8", 0.26], auge: { ...g.auge, schau: [welle(t, 0.45) > 0 ? 0.75 : -0.75, 0.1] }, mund: { ...g.mund, h: 22 + 10 * Math.abs(welle(t, 6)) } },
        pose: Pg({ hocke: 18, fussKurz: 0.3, streck: -0.03, fussL: [-34 + z * 0.6, 1140], fussR: [36 - z * 0.6, 1140], handL: [-62 + z, 326], handR: [62 - z, 332], armLVorn: true, armRVorn: true, ellbogenL: 1, ellbogenR: -1, kopf: { dy: 12 + z * 0.5, dx: z * 0.7 } }) }; } },
  nachdenken: { name: "Nachdenken", text: "Hand am Kinn, anderer Arm stützt, Blick wandert langsam nach oben, ein Finger tippt.",
    bei(t) { const tipp = stoss(t, 0.7, 0.16);
      return { gesicht: mitBlick("nachdenklich", [0.7 * welle(t, 0.14), -0.85]), pose: P({ handR: [54, 326 - 7 * tipp], armRVorn: true, daumenR: [-0.8, -0.5], handL: [98, 542], armLVorn: true, kopf: { dy: 2, neigung: 5 + 1.5 * welle(t, 0.2) } }) }; } },
  traurig: { name: "Traurig", text: "Kopf und Schultern hängen, Arme schlaff. Alle paar Sekunden ein Seufzer.",
    bei(t) { const k = stoss(t, 3.6, 1.2); return { gesicht: "traurig", pose: P({ streck: -0.035 + 0.035 * k, handL: [-150, 706 - 5 * k], handR: [150, 706 - 5 * k], kopf: { dy: 18 - 8 * k, neigung: 5 } }) }; } },
  stolz: { name: "Stolz", text: "Hände in die Hüften, Brust raus, Kinn hoch, langsames Wiegen.",
    bei(t) { return { gesicht: "ueberlegen", pose: P({ dreh: 1.2 * welle(t, 0.22), streck: 0.025 + 0.006 * welle(t, 0.3), handL: [-176, 530], handR: [176, 530], armLVorn: true, armRVorn: true, daumenL: [0.2, -0.95], daumenR: [-0.2, -0.95], kopf: { dy: -8, neigung: -3 } }) }; } },
  verlegen: { name: "Verlegen", text: "Hand am Kinn, Finger tippt unsicher, Blick weicht aus, rote Wangen und leicht rosa Gesicht, Körper wiegt unruhig.",
    bei(t) { const g = GESICHTER.verlegen; return { gesicht: { ...g, ton: ["#F08A9A", 0.14], auge: { ...g.auge, schau: welle(t, 0.3) > 0 ? [-0.8, 0.6] : [0.8, 0.5] } },
      pose: P({ dreh: 1.4 * welle(t, 0.3), handR: [46, 322 - 5 * stoss(t, 0.9, 0.2)], armRVorn: true, daumenR: [-0.8, -0.5], handL: [-170, 692], kopf: { neigung: -6, dx: -4, dy: 4 } }) }; } },
  uebel: { name: "Übel", text: "Gesicht wird grün, eine Hand am Bauch, eine vor dem Mund, der Körper schwankt langsam, die Backen blähen sich.",
    bei(t) { const k = stoss(t, 2.2, 0.7); return { gesicht: { ...face("schmerz"), auge: { art: "lid", lid: 0.55, schau: [0, 0.4] }, braue: { art: "bogen", hoch: 10, neig: -16 }, mund: { art: "wellig" }, ton: ["#7FB84A", 0.3 + 0.12 * k], schweiss: true },
      pose: P({ dreh: 2.5 * welle(t, 0.22), streck: -0.03 - 0.02 * k, handL: [-40, 600], armLVorn: true, handR: [30, 262 + 6 * k], armRVorn: true, daumenR: [-0.9, 0.2], kopf: { dy: 8 + 6 * k, neigung: 4 } }) }; } },
  muede: { name: "Müde", text: "Kopf sinkt langsam, Lider halb zu. Dann ein langes Gähnen mit Hand vor dem Mund und Strecken.",
    bei(t) { const u = t % 4.4, g = u > 2.3 && u < 3.5, k = g ? Math.sin(Math.PI * (u - 2.3) / 1.2) : 0, sink = Math.min(1, u / 2.3) * (g || u >= 3.5 ? 0 : 1);
      return { gesicht: g ? "gaehnen" : "muede", pose: P({ streck: -0.02 + 0.05 * k, handR: g ? [42, 252 - 8 * k] : [180, 694], armRVorn: g, daumenR: g ? [-0.9, 0.2] : [-0.75, -0.7], kopf: { dy: 4 + 12 * sink - 8 * k, neigung: 2 + 4 * sink - 8 * k } }) }; } },
  predigen: { name: "Predigen", text: "Von vorn: Der Zeigefinger der linken Hand sticht im Takt nach oben, die rechte hält das Buch vor die Brust. Alle gut drei Sekunden ein großer Ausruf: beide Arme reißen hoch, das Buch ragt in die Luft, ein kleiner Hüpfer. Gesicht kommt aus dem Reel (mit spricht: true bewegt sich der Mund). Hier ohne Buch gezeigt. Mit Buch: Teil 4, Objekt Bibel, Griff Predigen.",
    bei(t) { const u = t % 3.2, ruf = sanft((u - 2.1) / 0.22) * (1 - sanft((u - 2.9) / 0.25)), w = welle(t, 1.9), k = stoss(t, 0.53, 0.2), d = 0.4 * welle(t, 0.31);
      return { pose: P({ streck: 0.015 + 0.02 * ruf + 0.008 * w, neigung: 2.5 * welle(t, 0.62), versatz: [0, -16 * ruf * Math.abs(welle(t, 3.6))],
        handL: [-236 + 30 * w - 10 * ruf, 70 - 34 * k - 40 * ruf], fingerL: 1 - ruf, armLVorn: true, handR: [176 + 12 * w + 60 * ruf, 470 - 16 * k - 400 * ruf], armRVorn: true,
        kopf: { dy: -6 - 6 * ruf, neigung: -4 * ruf + 3 * welle(t, 0.62), dreh: d, dx: 8 * d } }) }; } },
};
