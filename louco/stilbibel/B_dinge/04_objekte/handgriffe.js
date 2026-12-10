// Handgriffe: Figur und Objekt zusammen (Stil-Bibel Teil 4).
// Grundsatz: Das OBJEKT gibt die Bewegung vor, die Hände folgen ihm.
//   1. Jede Schlüsselpose nennt, wo die Führungshand greift und wohin das Arbeitsende des Objekts zeigt (w in Grad:
//      0 = nach oben, 90 = nach rechts, 180 = nach unten).
//   2. Die zweite Hand wird daraus berechnet: Sie sitzt auf dem Stiel, im Abstand z2 von der Führungshand. Reicht der Arm
//      nicht so weit, rutscht sie auf dem Stiel näher heran. Sie hängt nie in der Luft.
//   3. Bei einem Schlag läuft das Arbeitsende den weitesten Bogen und ist der Hand in der Drehung voraus:
//      Es kommt zuerst am Ziel an, und genau dann ist der Treffer.
import { POSEN, GESICHTER, mischen, handPunkte, ARM_REICH, BODEN, gehPose, gehPoseVorn, GEH_DAUER } from "../../A_figuren/01_figuren/figur.js";
import { HALTUNGEN, mitBlick, sprechend, AKTIONEN, STIMMUNGEN, mimik, TRINKEN, trinkWeg, trinkGesicht } from "../../A_figuren/02_animation/animation.js";

const EASE = { weich: (t) => t * t * (3 - 2 * t), rein: (t) => t * t, raus: (t) => 1 - (1 - t) * (1 - t), linear: (t) => t };
const rad = (g) => g * Math.PI / 180;
/** Richtung des Arbeitsendes in Figur-Koordinaten (y zeigt nach unten). */
export const achse = (w) => [Math.sin(rad(w)), -Math.cos(rad(w))];
/** Meter -> Figur-Einheiten (die Figur ist 1,8 m hoch, siehe MASS in buehne.js) */
export const EINHEIT = (BODEN + 80) / 1.8;

const SS = HALTUNGEN.standSeite, SV = POSEN.stand;
const mitKopf = (von, o) => ({ ...von, ...o, kopf: { ...von.kopf, ...(o.kopf || {}) } });
// Seitenansicht mit Schrittstellung: fester Stand für alles, was Schwung hat
// Welcher Arm vor dem Körper liegt, entscheidet in der Seitenansicht allein die globale Regel im Rig (armVorn): naher Arm vorn, ferner dahinter.
// Die Führungshand "R" hängt an der vorderen Schulter und ist damit der FERNE Arm: Einhändig Gehaltenes verschwindet hinter dem Körper, sobald es ihn kreuzt.
// Beidhändige Werkzeuge mit nah: true führt die NAHE Hand ("L", hintere Schulter) am Stielende, die ferne greift weiter vorn zu: Die Arme kreuzen sich nicht.
const SEITE = mitKopf(SS, { fussL: [-74, 1140], fussR: [92, 1140], w: 0, z2: 0, q2: 0, kipp: 0 });
const zurNahen = (p, schub) => ({ ...p, handL: [p.handR[0] + schub, p.handR[1]], handR: p.handL === SEITE.handL ? SEITE.handR : [p.handL[0] + 110, p.handL[1]], daumenL: p.daumenR, daumenR: p.daumenL });
const VORN = mitKopf(SV, { w: 0, z2: 0, q2: 0, kipp: 0 });
const Ps = (o) => mitKopf(SEITE, o), Pv = (o) => mitKopf(VORN, o);

/**
 * Setzt die zweite Hand auf den Stiel. hand = Führungshand ("L" oder "R"), w = Richtung des Objekts,
 * z2 = gewünschter Abstand der zweiten Hand von der Führungshand entlang des Objekts (+ = zum Arbeitsende).
 * q2 = Abstand quer dazu (bei w = 0 nach rechts). Damit greift die zweite Hand auch an breite Dinge: Eimerboden, Stuhllehne.
 */
export function fasse(pose, hand, w, z2, q2 = 0) {
  const andere = hand === "R" ? "L" : "R", h = handPunkte(pose), v = [Math.cos(rad(w)), Math.sin(rad(w))], H = [h[hand][0] + v[0] * q2, h[hand][1] + v[1] * q2], S = h["schulter" + andere], u = achse(w), reich = ARM_REICH - 3;
  const hx = H[0] - S[0], hy = H[1] - S[1], b = hx * u[0] + hy * u[1], c = hx * hx + hy * hy - reich * reich, d = b * b - c;
  let s = z2;
  if (d >= 0) s = Math.min(Math.max(z2, -b - Math.sqrt(d)), -b + Math.sqrt(d));      // auf das erreichbare Stück des Stiels begrenzen
  if (Math.abs(q2) < 48 && Math.abs(s) < 48) s = 48 * Math.sign(z2);                  // Hände nie übereinander
  return { ...pose, ["hand" + andere]: [H[0] + u[0] * s, H[1] + u[1] * s], ["arm" + andere + "Vorn"]: true };
}

/** Punkt auf dem Objekt in Figur-Koordinaten. ort = [quer, längs] in Metern im Objekt (längs = Richtung Arbeitsende). */
export function objektPunkt(pose, hand, w, ort) { const H = handPunkte(pose)[hand], u = achse(w), c = Math.cos(rad(w)), n = Math.sin(rad(w)), q = ort[0] * EINHEIT, l = ort[1] * EINHEIT; return [H[0] + u[0] * l + c * q, H[1] + u[1] * l + n * q]; }

/**
 * Baut einen Handgriff aus Schlüsselposen. keys = [[Sekunde, Pose mit w und z2, Art], ...].
 * Liefert { dauer, bei(t) }. bei(t) gibt { pose, winkel } zurück: Pose für die Figur, Winkel für das Objekt.
 */
function griff(o) {
  const hand = o.hand || (o.nah ? "L" : "R"), zwei = !!o.zwei, keys = o.nah ? o.keys.map(([t, p, e]) => [t, zurNahen(p, o.schub ?? -60), e]) : o.keys, dauer = keys[keys.length - 1][0];
  const roh = (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b, e = "weich"] = keys[i]; return mischen(a, b, EASE[e]((t - t0) / (t1 - t0))); }
    return keys[keys.length - 1][1];
  };
  return { ansicht: "seite", rolle: 0, ...o, hand, zwei, keys, dauer,
    bei(t) {
      const tt = o.schleife ? ((t % dauer) + dauer) % dauer : Math.max(0, t);
      let p = roh(tt); const w = p.w;
      let frei = o.frei ? o.frei(tt, p) : null;
      if (zwei && !frei) p = fasse(p, hand, w, p.z2 || o.z2 || 0, p.q2 || o.q2 || 0);
      if (frei && o.nah) frei = { ...frei, pos: [frei.pos[0] + (o.schub ?? -60), frei.pos[1]] };
      return { pose: p, winkel: w, frei, gesicht: o.gesicht ? o.gesicht(tt, t) : null };
    } };
}
const folge = (liste, t) => { let g = liste[0][1]; for (const [z, n] of liste) if (t >= z) g = n; return g; };
// Trinken: Der Armweg steht EINMAL in Teil 2 (TRINKEN, trinkWeg) und ist für jedes Gefäß derselbe.
const trinkKeys = () => trinkWeg().map(([t, o, e]) => [t, Pv({ ...o, w: 0 }), e]);
/** Griff, der eine Aktion im Sitzen aus Teil 2 zeigt (sitz: true: Die Ansichtsseite stellt einen Hocker dazu). */
const imSitzen = (name, aktion, text) => ({ name, ansicht: "vorn", hand: "R", zwei: false, rolle: 0, sitz: true, dauer: AKTIONEN[aktion].dauer, treffer: AKTIONEN[aktion].treffer, text,
  bei(t) { const tt = Math.max(0, t), A = AKTIONEN[aktion]; return { pose: A.pose(tt), winkel: 0, frei: null, gesicht: A.gesichtBei(tt) || (tt >= A.dauer ? "froh" : "neutral") }; } });

// ------------------------------------------------------------------ Schaufel (beidhändig, Führungshand rechts am Stielende)
const SCH = { z2: 250 };
const schaufel = {
  schlag: griff({ name: "Zuschlagen", zwei: true, nah: true, rolle: 52, treffer: 0.52, staerke: 1.6, effekt: { typ: "staub", wo: "spitze", groesse: 0.75 }, erschuettert: true,
    text: "Weit über den Kopf ausholen, oben kurz stehen, dann zieht das Blatt den Bogen nach vorn unten und trifft zuerst. Die Hände rutschen dabei am Stiel zusammen.",
    gesicht: (t) => folge([[0, "streng"], [0.3, "wuetend"], [0.9, "streng"]], t),
    keys: [[0, Ps({ handR: [70, 690], w: 28, ...SCH })],
      [0.30, Ps({ handR: [-30, 300], w: -42, ...SCH, neigung: -9, streck: 0.02, kopf: { neigung: -4 } }), "raus"],
      [0.40, Ps({ handR: [-40, 290], w: -48, ...SCH, neigung: -10, streck: 0.025, kopf: { neigung: -5 } }), "linear"],
      [0.47, Ps({ handR: [70, 420], w: 70, ...SCH, neigung: 6, hocke: 14 }), "rein"],
      [0.52, Ps({ handR: [170, 640], w: 132, ...SCH, neigung: 22, hocke: 46, streck: -0.02, kopf: { neigung: 6 } }), "linear"],
      [0.60, Ps({ handR: [165, 612], w: 122, ...SCH, neigung: 19, hocke: 38, kopf: { neigung: 4 } }), "raus"],
      [0.84, Ps({ handR: [112, 588], w: 72, ...SCH, neigung: 8, hocke: 14 }), "weich"],
      [1.2, Ps({ handR: [70, 690], w: 28, ...SCH }), "weich"]] }),
  graben: griff({ name: "Graben", zwei: true, nah: true, rolle: 58, schleife: true, treffer: 0.22, effekt: { typ: "staub", wo: "spitze", groesse: 0.32 }, zweiter: { zeit: 0.95, typ: "splitter", wo: "spitze", farbe: 0x6a4a2e },
    text: "Blatt senkrecht in den Boden stoßen, über das Blatt hebeln, Erde nach vorn oben wegwerfen. Das Blatt dreht um den Punkt im Boden, die Hände gehen mit.",
    gesicht: () => "streng",
    keys: [[0, Ps({ handR: [40, 470], w: 158, z2: 270, neigung: 14, hocke: 20 })],
      [0.22, Ps({ handR: [100, 600], w: 162, z2: 270, neigung: 24, hocke: 60, kopf: { neigung: 5 } }), "rein"],
      [0.5, Ps({ handR: [-36, 668], w: 146, z2: 270, neigung: 20, hocke: 66 }), "weich"],
      [0.76, Ps({ handR: [0, 640], w: 106, z2: 270, neigung: 10, hocke: 34 }), "weich"],
      [0.95, Ps({ handR: [60, 520], w: 62, z2: 270, neigung: -2, hocke: 6, kopf: { neigung: -4 } }), "rein"],
      [1.12, Ps({ handR: [56, 530], w: 70, z2: 270, neigung: 0, hocke: 8 }), "raus"],
      [1.7, Ps({ handR: [40, 470], w: 158, z2: 270, neigung: 14, hocke: 20 }), "weich"]] }),
  stuetzen: griff({ name: "Aufstützen", ansicht: "vorn", schleife: true, text: "Blatt steht auf dem Boden, eine Hand liegt oben auf dem Stiel, die andere in der Hüfte. Ruhepose zwischen zwei Arbeitsgängen.",
    gesicht: () => "ueberlegen",
    keys: [[0, Pv({ handR: [236, 425], w: 180, armRVorn: true, handL: [-176, 530], armLVorn: true, daumenL: [0.2, -0.95], seit: 14, dreh: 2 })],
      [1.6, Pv({ handR: [236, 428], w: 180.8, armRVorn: true, handL: [-176, 530], armLVorn: true, daumenL: [0.2, -0.95], seit: 14, dreh: 2.4 })],
      [3.2, Pv({ handR: [236, 425], w: 180, armRVorn: true, handL: [-176, 530], armLVorn: true, daumenL: [0.2, -0.95], seit: 14, dreh: 2 })]] }),
};

// ------------------------------------------------------------------ Hammer (einhändig)
const hTap = (t, hoch, wOben, lehn) => [[t, Ps({ handR: hoch, w: wOben, neigung: -lehn }), "raus"]];
const HZ = { handR: [242, 565], w: 92 };                                // Lage im Treffer: Stiel waagerecht, die Schlagfläche steht flach auf dem Nagel bei (425, 640)
const hammer = {
  haemmern: griff({ name: "Hämmern", nah: true, schub: -70, rolle: 0, treffer: 1.0, schlaege: [[0.2, 0.5], [0.5, 0.5], [1.0, 1.4]], effekt: { typ: "funken", wo: "spitze" },
    text: "Zwei kurze Schläge aus dem Handgelenk, dann ein großer: Die Hand hebt sich vor dem Körper bis auf Schulterhöhe, der Hammer steht fast senkrecht. Der Hammerkopf kippt jedes Mal vor der Hand nach vorn und landet flach.",
    gesicht: (t) => folge([[0, "streng"], [0.75, "wuetend"], [1.1, "ueberlegen"]], t),
    keys: [[0, Ps({ handR: [215, 520], w: 40 })],
      ...hTap(0.12, [236, 452], 4, 1), [0.2, Ps({ ...HZ, neigung: 3 }), "rein"], [0.26, Ps({ handR: [236, 536], w: 70 }), "raus"],
      ...hTap(0.42, [236, 448], 2, 1), [0.5, Ps({ ...HZ, neigung: 3 }), "rein"], [0.56, Ps({ handR: [236, 534], w: 68 }), "raus"],
      [0.82, Ps({ handR: [286, 306], w: -10, neigung: -5, streck: 0.015, kopf: { neigung: -3 } }), "raus"],
      [0.9, Ps({ handR: [282, 296], w: -16, neigung: -6, streck: 0.018, kopf: { neigung: -3 } }), "linear"],
      [0.96, Ps({ handR: [272, 420], w: 52, neigung: 2 }), "rein"],
      [1.0, Ps({ ...HZ, neigung: 9, hocke: 14, streck: -0.015, kopf: { neigung: 4 } }), "linear"],
      [1.08, Ps({ handR: [236, 528], w: 72, neigung: 6, hocke: 8 }), "raus"],
      [1.5, Ps({ handR: [215, 520], w: 40 }), "weich"]] }),
};

// ------------------------------------------------------------------ Pistole (einhändig, Lauf = Arbeitsende)
const pistole = {
  schiessen: griff({ name: "Ziehen und schießen", treffer: 0.62, effekt: { typ: "schuss", wo: "spitze", richtung: true },
    text: "Aus der Hüfte hoch in die Waagerechte, kurz zielen, Schuss. Der Rückstoß kippt den Lauf nach oben, die Hand geht zurück, der Körper federt nach.",
    gesicht: (t) => folge([[0, "streng"], [0.62, "grimasse"], [0.8, "ueberlegen"]], t),
    keys: [[0, Ps({ handR: [120, 690], w: 172 })],
      [0.22, Ps({ handR: [362, 372], w: 82, neigung: 2 }), "rein"],
      [0.34, Ps({ handR: [370, 386], w: 90, neigung: 1 }), "raus"],
      [0.62, Ps({ handR: [371, 386], w: 90, neigung: 1 }), "linear"],
      [0.67, Ps({ handR: [336, 360], w: 62, neigung: -5, kopf: { neigung: -3 } }), "raus"],
      [0.95, Ps({ handR: [370, 386], w: 90, neigung: 1 }), "weich"],
      [1.35, Ps({ handR: [370, 386], w: 90, neigung: 1 }), "linear"],
      [1.7, Ps({ handR: [120, 690], w: 172 }), "weich"]] }),
};

// ------------------------------------------------------------------ Eimer (einhändig am Rand, der freie Arm hält das Gleichgewicht)
// Griff am Eimer: Die FERNE Hand (von der Figur aus die linke) führt und sitzt am Rand, und zwar an dem Punkt, der beim Schütten oben liegt.
// Die NAHE Hand (die rechte) stützt: im Stand an der Wand unter dem Rand, zum Schütten rutscht sie unter den Boden und hebt ihn an.
// greif = Greifpunkt der Führungshand im Objekt [quer, längs] in Metern: Das Objekt rückt so, dass genau dieser Punkt in der Hand liegt.
const E_WAND = { z2: -93, q2: 10 }, E_BODEN = { z2: -165, q2: 182 };
const eimer = {
  schuetten: griff({ name: "Ausschütten", zwei: true, greif: [-0.15, 0.055], halt: { zweit: true }, treffer: 0.5, effekt: { typ: "schwall", wo: "spitze", richtung: true },
    text: "Die ferne Hand greift oben an den Rand, die nahe stützt von unten den Boden. Eimer kurz nach hinten unten, dann im Bogen nach vorn oben: Die Hand am Boden hebt, die Hand am Rand führt. Das Wasser verlässt den Eimer am höchsten Punkt des Schwungs.",
    gesicht: (t) => folge([[0, "streng"], [0.5, "froh"]], t),
    keys: [[0, Ps({ handR: [14, 562], w: 0, ...E_WAND })],
      [0.3, Ps({ handR: [-89, 645], w: -28, neigung: -6, hocke: 24, z2: -75, q2: 10 }), "raus"],
      [0.5, Ps({ handR: [332, 339], w: 104, neigung: 12, streck: 0.02, ...E_BODEN }), "rein"],
      [0.62, Ps({ handR: [355, 388], w: 124, neigung: 10, ...E_BODEN }), "raus"],
      [1.0, Ps({ handR: [347, 419], w: 132, neigung: 8, ...E_BODEN }), "linear"],
      [1.4, Ps({ handR: [14, 562], w: 0, ...E_WAND }), "weich"]] }),
};

// ------------------------------------------------------------------ Ball (einhändig, verlässt die Hand)
const G = 9.81 * EINHEIT;                                                // Erdbeschleunigung in Figur-Einheiten
const flug = (start, v, t) => [start[0] + v[0] * t, start[1] + v[1] * t + 0.5 * G * t * t];
const ball = {
  hochwerfen: griff({ name: "Hochwerfen und fangen", nah: true, schub: -80, schleife: true, text: "Hand taucht ab, wirft nach oben, wartet offen und gibt beim Fangen nach. Der Ball fliegt eine echte Wurfbahn und landet genau in der Hand.",
    gesicht: (t) => mitBlick("neutral", [0.3, t > 0.3 && t < 1.2 ? -0.9 : 0.2]),
    frei(t) { const T0 = 0.3, T1 = 1.2; if (t < T0 || t > T1) return null; const d = T1 - T0; return { pos: flug([196, 452 - 0.1 * EINHEIT], [0, -0.5 * G * d], t - T0), dreh: (t - T0) * 300 }; },
    keys: [[0, Ps({ handR: [196, 520], w: 0 })], [0.18, Ps({ handR: [192, 590], w: 0, hocke: 16 }), "raus"], [0.3, Ps({ handR: [196, 452], w: 0, streck: 0.015 }), "rein"],
      [0.5, Ps({ handR: [196, 480], w: 0 }), "raus"], [1.2, Ps({ handR: [196, 452], w: 0 }), "weich"], [1.32, Ps({ handR: [194, 560], w: 0, hocke: 12 }), "raus"], [1.6, Ps({ handR: [196, 520], w: 0 }), "weich"]] }),
  werfen: griff({ name: "Werfen", nah: true, schub: -30, treffer: 0.42, text: "Arm weit nach hinten, Gewicht auf das hintere Bein, dann peitscht der Arm nach vorn. Der Ball löst sich am vordersten Punkt und fliegt in der Richtung weiter, in der die Hand ging.",
    gesicht: (t) => folge([[0, "streng"], [0.42, "grimasse"], [0.8, "ueberlegen"]], t),
    frei(t) { return t < 0.42 ? null : { pos: flug([300, 236 - 0.1 * EINHEIT], [5.6 * EINHEIT, -2.6 * EINHEIT], t - 0.42), dreh: -(t - 0.42) * 500 }; },
    keys: [[0, Ps({ handR: [160, 560], w: 0 })],
      [0.3, Ps({ handR: [-236, 330], w: 0, neigung: -14, seit: -20, hocke: 18, handL: [230, 420], armLVorn: true, kopf: { neigung: -4 } }), "raus"],
      [0.42, Ps({ handR: [300, 236], w: 0, neigung: 15, seit: 24, hocke: 10, handL: [-120, 560] }), "rein"],
      [0.56, Ps({ handR: [330, 520], w: 0, neigung: 22, seit: 30, hocke: 26, handL: [-180, 500] }), "raus"],
      [1.3, Ps({ handR: [330, 520], w: 0, neigung: 22, seit: 30, hocke: 26, handL: [-180, 500] }), "linear"],
      [1.31, Ps({ handR: [160, 560], w: 0 }), "linear"]] }),
};

// ------------------------------------------------------------------ Becher (einhändig am Henkel, von vorn)
// Die Hand sitzt am Henkel, der Becher 72 Einheiten daneben zur Körpermitte hin. Sein Rand liegt 65 Einheiten über der Hand.
// kipp neigt den Becher aus dem Bild heraus: Beim Trinken geht der Rand zum Mund (von uns weg), der Boden dreht sich zu uns.
const BR = { armRVorn: true };
const TRINK = { ...GESICHTER.neutral, braue: { art: "bogen", hoch: 10 }, auge: { art: "zu" }, mund: { art: "o", rx: 10, ry: 11 } };
// Ruhehaltung: Hand außen am Henkelbogen, Arm fast lang. armKnickMax hält den Ellbogen nah am Körper (er zeigt leicht zur Kamera statt weit zur Seite).
const BK = { ...BR, armKnickMax: 66 }, BW = { ...BR, armKnickMax: 150 }, B0 = { ...BK, handR: [218, 562], w: 0 };
const becher = {
  halten: griff({ name: "Halten", ansicht: "vorn", schleife: true, text: "Becher am Henkel, locker vor dem Bauch, der Ellbogen bleibt nah am Körper. Er bleibt in jeder Körperbewegung senkrecht: Wer ihn schräg hält, verschüttet.",
    gesicht: () => "ueberlegen",
    keys: [[0, Pv(B0)], [1.5, Pv({ ...BK, handR: [220, 556], w: 1.5 })], [3, Pv(B0)]] }),
  trinken: griff({ name: "Trinken", ansicht: "vorn", treffer: TRINKEN.treffer, text: "Die Hand geht neben den Mund, der Ellbogen steht seitlich ab. Das Gefäß bleibt senkrecht, bis der Rand am Mund ist. Dann kippt es zu uns: Der Rand bleibt am Mund, der Boden dreht sich zur Kamera. Der Mund ist dabei nur einen Spalt offen. Für Becher, Glas und Dose derselbe Arm. Im Reel: aktion: \"trinken\", haelt: \"becher\" oder \"glas\".",
    gesicht: (t) => trinkGesicht(t) || (t >= TRINKEN.dauer ? "froh" : "neutral"), keys: trinkKeys() }),
  trinkenSitz: imSitzen("Im Sitzen trinken", "trinkenSitz", "Dieselbe Bewegung wie im Stehen, nur um die Sitzhöhe tiefer. Im Reel: haltung: \"sitzTrinken\", aktion: \"trinkenSitz\", haelt: \"becher\" oder \"glas\"."),
  prost: griff({ name: "Zuprosten", ansicht: "vorn", text: "Kurz absenken, dann hoch über Schulterhöhe, oben einen Moment stehen lassen.",
    gesicht: (t) => (t > 0.2 ? "froh" : "neutral"),
    keys: [[0, Pv(B0)], [0.12, Pv({ ...BK, handR: [222, 600], w: -4 }), "raus"],
      [0.28, Pv({ ...BW, handR: [304, 224], w: 10, streck: 0.02, kopf: { neigung: 3 } }), "rein"], [0.4, Pv({ ...BW, handR: [298, 250], w: 6, kopf: { neigung: 3 } }), "raus"],
      [0.95, Pv({ ...BW, handR: [298, 250], w: 6, kopf: { neigung: 3 } }), "linear"], [1.3, Pv(B0), "weich"]] }),
};

// ------------------------------------------------------------------ Handy (einhändig, von vorn)
// Die Hand greift an der von uns aus rechten Kante, unten. Das Handy steht von dort nach oben und zur Körpermitte. Der Bildschirm zeigt zur Figur,
// wir sehen die Rückseite. Den Bildschirm selbst sieht man nie, nur seinen Lichtschein auf allem, was dahinter liegt (Bauch, Brust, Gesicht).
// kipp -26 = Oberkante zu uns geneigt: So hält man ein Handy, auf das man hinunterschaut.
const HK = { ...BR, kipp: -26 }, H0 = { ...BR, handR: [190, 604], w: 12, kipp: -8 };
const TIPP = { ...HK, handR: [62, 488], w: 0, armLVorn: true, fingerL: 1, daumenL: [0.2, -0.95], kopf: { dy: 12 } };   // das Handy steht beim Tippen völlig still
const handy = {
  schauen: griff({ name: "Draufschauen", ansicht: "vorn", text: "Handy mittig vor den Bauch, die Hand an der rechten Kante unten, leicht schräg. Kopf senkt sich, Augen gehen nach unten. Nach kurzem Lesen kommt die Reaktion als harter Gesichtswechsel.",
    gesicht: (t) => t < 0.25 ? "neutral" : t < 1.5 ? mitBlick("neutral", [0.1, 0.95]) : mitBlick("schock", [0.1, 0.85]),
    keys: [[0, Pv(H0)],
      [0.3, Pv({ ...HK, handR: [82, 486], w: -4, kopf: { dy: 12, neigung: 1 } }), "weich"],
      [1.5, Pv({ ...HK, handR: [82, 488], w: -4, kopf: { dy: 14, neigung: 1 } }), "linear"],
      [1.58, Pv({ ...HK, handR: [78, 468], w: -6, kipp: -22, kopf: { dy: 2, neigung: 0 }, streck: 0.02 }), "raus"],
      [2.4, Pv({ ...HK, handR: [80, 474], w: -6, kipp: -22, kopf: { dy: 6, neigung: 0 } }), "linear"],
      [2.8, Pv(H0), "weich"]] }),
  telefonieren: griff({ name: "Telefonieren", ansicht: "vorn", schleife: true, text: "Hand außen unten am Handy, das Handy liegt zwischen Hand und Ohr, Kopf leicht zur Hand geneigt, der Mund läuft. Die freie Hand redet mit.",
    gesicht: (t, zeit) => sprechend("neutral", zeit),
    keys: [[0, Pv({ ...BR, handR: [216, 240], w: 4, kopf: { neigung: 5 }, handL: [-200, 640] })],
      [0.6, Pv({ ...BR, handR: [216, 238], w: 4, kopf: { neigung: 6 }, handL: [-250, 470], daumenL: [-0.3, -0.9] }), "weich"],
      [1.2, Pv({ ...BR, handR: [217, 241], w: 5, kopf: { neigung: 4 }, handL: [-236, 500], daumenL: [-0.3, -0.9] }), "weich"],
      [2.0, Pv({ ...BR, handR: [216, 240], w: 4, kopf: { neigung: 5 }, handL: [-200, 640] }), "weich"]] }),
  tippen: griff({ name: "Tippen", ansicht: "vorn", schleife: true, text: "Die Haltehand an der rechten Kante hält das Handy völlig still. Nur die andere Hand arbeitet: Der Zeigefinger stößt von links in kurzen Stößen hinter das Handy auf den Bildschirm und kommt wieder heraus. Der Blick bleibt unten.",
    gesicht: () => mitBlick("streng", [0, 0.95]),
    keys: [[0, Pv({ ...TIPP, handL: [-66, 522] })],
      ...[[0.14, [-30, 494]], [0.42, [-36, 470]], [0.7, [-26, 508]]].flatMap(([t, ziel]) => [[t, Pv({ ...TIPP, handL: ziel }), "rein"], [t + 0.14, Pv({ ...TIPP, handL: [-66, 522] }), "raus"]]),
      [1.3, Pv({ ...TIPP, handL: [-66, 522] }), "linear"]] }),
};

// ------------------------------------------------------------------ Handschild (einhändig, von vorn)
const schild = {
  hochhalten: griff({ name: "Hochhalten", ansicht: "vorn", text: "Schild mit einem Ruck über den Kopf, oben ruhig stehen lassen, damit man es lesen kann.",
    gesicht: (t) => (t > 0.2 ? "wuetend" : "streng"),
    keys: [[0, Pv({ ...BR, handR: [214, 600], w: 0 })], [0.14, Pv({ ...BR, handR: [220, 640], w: -3 }), "raus"],
      [0.3, Pv({ ...BR, handR: [226, 296], w: 4, streck: 0.025 }), "rein"], [0.44, Pv({ ...BR, handR: [222, 330], w: 0 }), "raus"],
      [1.5, Pv({ ...BR, handR: [222, 330], w: 0 }), "linear"], [1.9, Pv({ ...BR, handR: [214, 600], w: 0 }), "weich"]] }),
  wedeln: griff({ name: "Schwenken", ansicht: "vorn", schleife: true, text: "Schild oben, pendelt aus dem Handgelenk hin und her. Für Protest und Jubel.",
    gesicht: () => "wuetend",
    keys: [[0, Pv({ ...BR, handR: [222, 320], w: -11 })], [0.3, Pv({ ...BR, handR: [236, 316], w: 12 }), "weich"], [0.6, Pv({ ...BR, handR: [222, 320], w: -11 }), "weich"]] }),
};

// ================================================================== Alltagsdinge: Essen, Werkzeug, Kleinkram, Schweres
// Für jedes Ding gilt dieselbe Frage: Wo fasst ein Mensch es an, und was hält er dabei ruhig? Volles bleibt waagerecht oder senkrecht,
// Spitzes zeigt vom Körper weg, Schweres liegt in beiden Händen nah am Körper.
const KAU = (t) => ({ ...GESICHTER.froh, mund: Math.floor(t / 0.17) % 2 ? { art: "linie", bogen: 4, b: 30 } : { art: "o", rx: 13, ry: 8 } });
const BISS = { ...GESICHTER.staunen, braue: { art: "bogen", hoch: 12 }, auge: { art: "zu" }, mund: { art: "offen" } };

// ------------------------------------------------------------------ Hamburger (beidhändig, von vorn): je eine Hand links und rechts
const HB = { ...BR, armLVorn: true, armKnickMax: 118, q2: -110, w: 0 };
const hamburger = {
  abbeissen: griff({ name: "Abbeißen", ansicht: "vorn", zwei: true, halt: { zweit: true }, treffer: 0.45,
    text: "Beide Hände halten den Burger links und rechts vor der Brust. Hoch zum Mund, Mund weit auf, Augen zu, Biss. Dann ein Stück absetzen und kauen: Der Burger bleibt dabei waagerecht.",
    gesicht: (t) => t < 0.22 ? "froh" : t < 0.47 ? BISS : t < 1.5 ? KAU(t) : "froh",
    keys: [[0, Pv({ ...HB, handR: [55, 505] })],
      [0.32, Pv({ ...HB, handR: [55, 264], kipp: -12, kopf: { dy: 4 } }), "weich"],
      [0.45, Pv({ ...HB, handR: [55, 248], kipp: -18, kopf: { dy: 8 } }), "rein"],
      [0.62, Pv({ ...HB, handR: [55, 352] }), "raus"],
      [1.5, Pv({ ...HB, handR: [55, 358] }), "linear"],
      [1.9, Pv({ ...HB, handR: [55, 505] }), "weich"]] }),
};

// ------------------------------------------------------------------ Teller (einhändig, von der Seite): Hand von unten am Rand, immer waagerecht
const teller = {
  reichen: griff({ name: "Reichen", nah: true, rolle: 180, text: "Die Hand fasst von unten an den Rand, der Teller liegt waagerecht und leicht zu uns geneigt, damit man das Essen sieht. Beim Reichen streckt sich nur der Arm, der Teller kippt nie.",
    gesicht: (t) => t > 0.3 && t < 1.3 ? "froh" : "neutral",
    keys: [[0, Ps({ handR: [170, 560], w: 0, kipp: -20 })],
      [0.4, Ps({ handR: [300, 500], w: 0, kipp: -20, neigung: 8 }), "weich"],
      [1.2, Ps({ handR: [300, 502], w: 0, kipp: -20, neigung: 8 }), "linear"],
      [1.6, Ps({ handR: [170, 560], w: 0, kipp: -20 }), "weich"]] }),
};

// ------------------------------------------------------------------ Gabel (einhändig, von vorn): am Griffende, Zinken führen zum Mund
const gabel = {
  essen: griff({ name: "Essen", ansicht: "vorn", treffer: 0.5, text: "Gabel am Griffende, der Bissen steckt auf den Zinken. Die Zinken führen im Bogen zum Mund, der Ellbogen geht dabei nach außen. Nach dem Biss ist die Gabel leer, es wird gekaut.",
    gesicht: (t) => t < 0.3 ? "neutral" : t < 0.52 ? BISS : t < 1.4 ? KAU(t) : "froh",
    keys: [[0, Pv({ ...BW, handR: [204, 540], w: -8 })],
      [0.36, Pv({ ...BW, handR: [152, 324], w: -56, kopf: { dy: 3 } }), "weich"],
      [0.5, Pv({ ...BW, handR: [144, 313], w: -58, kopf: { dy: 5 } }), "rein"],
      [0.7, Pv({ ...BW, handR: [176, 410], w: -30 }), "raus"],
      [1.4, Pv({ ...BW, handR: [180, 418], w: -28 }), "linear"],
      [1.8, Pv({ ...BW, handR: [204, 540], w: -8 }), "weich"]] }),
};

// ------------------------------------------------------------------ Messer (einhändig, von der Seite): ferne Hand schneidet, nahe Hand hält das Brett
const MS = { neigung: 18, hocke: 12, handL: [200, 620] };
const messer = {
  schneiden: griff({ name: "Schneiden", treffer: 1.05, text: "Die freie Hand hält das Brett fest, das Messer liegt fast waagerecht, Schneide nach unten, quer über dem Brot. Gesägt wird in langen Zügen vor und zurück, bei jedem Zug ein Stück tiefer. Die Spitze zeigt immer vom Körper weg.",
    gesicht: (t) => folge([[0, "streng"], [1.1, "froh"]], t),
    keys: [[0, Ps({ ...MS, handR: [170, 490], w: 96 })],
      [0.2, Ps({ ...MS, handR: [198, 516], w: 100 }), "weich"],
      [0.38, Ps({ ...MS, handR: [154, 532], w: 101 }), "weich"],
      [0.56, Ps({ ...MS, handR: [200, 548], w: 100 }), "weich"],
      [0.74, Ps({ ...MS, handR: [156, 564], w: 101 }), "weich"],
      [0.92, Ps({ ...MS, handR: [198, 578], w: 100 }), "weich"],
      [1.05, Ps({ ...MS, handR: [176, 588], w: 100 }), "rein"],
      [1.3, Ps({ ...MS, handR: [170, 520], w: 92 }), "raus"],
      [1.8, Ps({ ...MS, handR: [170, 490], w: 96 }), "weich"]] }),
};

// ------------------------------------------------------------------ Spitzhacke (beidhändig, wie die Schaufel: nahe Hand am Stielende)
const SP = { z2: 250 };
const spitzhacke = {
  hacken: griff({ name: "Hacken", zwei: true, nah: true, treffer: 0.52, staerke: 1.6, effekt: { typ: "funken", wo: "spitze" }, zweiter: { zeit: 0.52, typ: "splitter", wo: "spitze", farbe: 0x8d939b }, erschuettert: true,
    text: "Weit über den Kopf ausholen, oben kurz stehen. Dann zieht der schwere Kopf den Bogen nach vorn unten, die Spitze trifft zuerst, der Körper geht in die Knie. Die Hände rutschen am Stiel zusammen.",
    gesicht: (t) => folge([[0, "streng"], [0.3, "wuetend"], [0.9, "streng"]], t),
    keys: [[0, Ps({ handR: [70, 680], w: 30, ...SP })],
      [0.30, Ps({ handR: [-30, 300], w: -42, ...SP, neigung: -9, streck: 0.02, kopf: { neigung: -4 } }), "raus"],
      [0.40, Ps({ handR: [-40, 290], w: -48, ...SP, neigung: -10, streck: 0.025, kopf: { neigung: -5 } }), "linear"],
      [0.47, Ps({ handR: [80, 400], w: 62, ...SP, neigung: 6, hocke: 12 }), "rein"],
      [0.52, Ps({ handR: [176, 560], w: 112, ...SP, neigung: 20, hocke: 40, streck: -0.02, kopf: { neigung: 6 } }), "linear"],
      [0.60, Ps({ handR: [170, 540], w: 104, ...SP, neigung: 17, hocke: 32, kopf: { neigung: 4 } }), "raus"],
      [0.84, Ps({ handR: [112, 580], w: 66, ...SP, neigung: 8, hocke: 14 }), "weich"],
      [1.2, Ps({ handR: [70, 680], w: 30, ...SP }), "weich"]] }),
};

// ------------------------------------------------------------------ Gewehr (beidhändig): nahe Hand am Abzug, ferne Hand vorn am Schaft. Comic-Requisit, neutral gehalten.
const GW = { z2: 192 };
const gewehr = {
  zielen: griff({ name: "Anlegen und schießen", zwei: true, nah: true, treffer: 0.8, effekt: { typ: "schuss", wo: "spitze", richtung: true },
    text: "Aus der Tragehaltung (schräg vor dem Körper, Lauf nach oben vorn) an die Schulter: Der Kolben sitzt an der nahen Schulter, der Kopf neigt sich an den Schaft. Schuss, der Rückstoß schiebt Schulter und Lauf kurz nach hinten oben.",
    gesicht: (t) => folge([[0, "streng"], [0.8, "grimasse"], [1.0, "ueberlegen"]], t),
    keys: [[0, Ps({ handR: [150, 610], w: 40, ...GW })],
      [0.3, Ps({ handR: [196, 404], w: 86, ...GW, neigung: 3, kopf: { neigung: 5, dy: 6 } }), "weich"],
      [0.42, Ps({ handR: [200, 410], w: 90, ...GW, neigung: 3, kopf: { neigung: 6, dy: 8 } }), "raus"],
      [0.8, Ps({ handR: [200, 410], w: 90, ...GW, neigung: 3, kopf: { neigung: 6, dy: 8 } }), "linear"],
      [0.86, Ps({ handR: [176, 398], w: 80, ...GW, neigung: -4, kopf: { neigung: 1, dy: 4 } }), "raus"],
      [1.15, Ps({ handR: [200, 410], w: 90, ...GW, neigung: 3, kopf: { neigung: 6, dy: 8 } }), "weich"],
      [1.5, Ps({ handR: [200, 410], w: 90, ...GW, neigung: 3 }), "linear"],
      [1.9, Ps({ handR: [150, 610], w: 40, ...GW }), "weich"]] }),
};

// Das Glas hat keine eigenen Griffe mehr: Es wird gehalten und getrunken wie der Becher und steht im selben Fenster (FENSTER.becher).

// ------------------------------------------------------------------ Geld (einhändig): Scheine als Fächer zwischen Daumen und Fingern
const geld = {
  wedeln: griff({ name: "Wedeln", ansicht: "vorn", schleife: true, text: "Der Fächer steht neben dem Kopf und wackelt aus dem Handgelenk. Die Scheine bleiben gefächert, damit man sie als Geld liest.",
    gesicht: () => "froh",
    keys: [[0, Pv({ ...BR, handR: [232, 318], w: -14 })], [0.25, Pv({ ...BR, handR: [244, 312], w: 16 }), "weich"], [0.5, Pv({ ...BR, handR: [232, 318], w: -14 }), "weich"]] }),
  bezahlen: griff({ name: "Bezahlen", nah: true, text: "Aus der Hüfte nach vorn reichen: Der Arm streckt sich, der Fächer zeigt zum Gegenüber, der Körper lehnt leicht mit. Kurz stehen lassen, dann zurück.",
    gesicht: (t) => t > 0.3 && t < 1.2 ? "froh" : "neutral",
    keys: [[0, Ps({ handR: [150, 600], w: 30 })],
      [0.35, Ps({ handR: [318, 470], w: 62, neigung: 7 }), "weich"],
      [1.1, Ps({ handR: [318, 472], w: 62, neigung: 7 }), "linear"],
      [1.5, Ps({ handR: [150, 600], w: 30 }), "weich"]] }),
};

// ------------------------------------------------------------------ Mikrofon (einhändig, von vorn): am Schaft, Kopf dicht unter dem Mund
const MI = { ...BW, handR: [52, 374], w: -12, handL: [-200, 640] };
const mikrofon = {
  sprechen: griff({ name: "Sprechen", ansicht: "vorn", schleife: true, text: "Die Hand hält den Schaft, der Korb steht dicht unter dem Mund und verdeckt ihn nicht. Das Mikrofon bleibt ruhig, der Mund läuft, die freie Hand redet mit.",
    gesicht: (t, zeit) => sprechend("neutral", zeit),
    keys: [[0, Pv(MI)],
      [0.6, Pv({ ...MI, handR: [52, 370], w: -13, handL: [-262, 440], daumenL: [-0.3, -0.9], kopf: { neigung: -2 } }), "weich"],
      [1.3, Pv({ ...MI, handR: [53, 375], w: -11, handL: [-240, 520], daumenL: [-0.3, -0.9] }), "weich"],
      [2.0, Pv(MI), "weich"]] }),
};

// ------------------------------------------------------------------ Zigarette (einhändig, von vorn): zwischen den Fingern, Glut zeigt nach außen
const ZUG = { ...GESICHTER.neutral, auge: { art: "lid", lid: 0.6 }, mund: { art: "o", rx: 7, ry: 7 } }, AUS = { ...GESICHTER.neutral, auge: { art: "lid", lid: 0.5 }, mund: { art: "o", rx: 11, ry: 9 } };
const Z0 = { ...BW, handR: [200, 590], w: 105 };
const zigarette = {
  rauchen: griff({ name: "Rauchen", ansicht: "vorn", treffer: 1.3, effekt: { typ: "rauch", wo: "spitze", groesse: 0.22 },
    text: "Arm locker unten, die Glut zeigt vom Körper weg. Zum Zug geht die Hand an den Mund, der Filter liegt an den Lippen, kurz halten. Dann sinkt die Hand auf Brusthöhe, der Rauch steigt von der Glut auf.",
    gesicht: (t) => t > 0.4 && t < 0.95 ? ZUG : t >= 1.05 && t < 1.6 ? AUS : "ueberlegen",
    keys: [[0, Pv(Z0)],
      [0.4, Pv({ ...BW, handR: [30, 211], w: 68, kopf: { dy: 2 } }), "weich"],
      [0.9, Pv({ ...BW, handR: [30, 210], w: 68, kopf: { dy: 2 } }), "linear"],
      [1.2, Pv({ ...BW, handR: [176, 430], w: 60, kopf: { neigung: -3, dy: -4 } }), "weich"],
      [2.0, Pv({ ...BW, handR: [178, 436], w: 62, kopf: { neigung: -3, dy: -4 } }), "linear"],
      [2.4, Pv(Z0), "weich"]] }),
};

// ------------------------------------------------------------------ Buch (beidhändig, von vorn): aufgeschlagen an den unteren Ecken, Rücken zu uns
const BU = { ...BR, armLVorn: true, armKnickMax: 110, kipp: -24, w: 0, q2: -182, handR: [92, 520], kopf: { dy: 12, neigung: 1 } };
const buch = {
  lesen: griff({ name: "Lesen und umblättern", ansicht: "vorn", zwei: true, zustand: "offen", halt: { zweit: true }, schleife: true,
    text: "Aufgeschlagen in beiden Händen vor der Brust, oben zu uns geneigt: Wir sehen den Einband, die Figur die Seiten. Der Kopf ist gesenkt, die Augen wandern. Zum Umblättern greift die linke Hand an die rechte Seite und zieht sie herüber.",
    gesicht: (t) => mitBlick(t > 1.6 && t < 2.2 ? "ueberlegen" : "neutral", [-0.5 + ((t % 0.8) / 0.8), 0.95]),
    keys: [[0, Pv(BU)], [1.5, Pv({ ...BU, handR: [92, 522] }), "linear"],
      [1.72, Pv({ ...BU, q2: -40, z2: 96 }), "weich"],
      [1.95, Pv({ ...BU, q2: -150, z2: 70 }), "weich"],
      [2.2, Pv(BU), "weich"], [3.0, Pv(BU), "linear"]] }),
};

// ------------------------------------------------------------------ Stuhl (schwer und groß, beidhändig): nahe Hand oben an der Lehne, ferne Hand tiefer am Pfosten
const ST = { z2: -226 }, ST_AB = { handL: [196, 538], w: 0, neigung: 14, hocke: 32, ...ST, handR: [196, 730] }, ST_TRAG = { handL: [110, 450], w: -16, neigung: -5, hocke: 8, ...ST };
const stuhl = {
  hinstellen: griff({ name: "Hinstellen", hand: "L", zwei: true, rolle: 180, halt: { zweit: true }, treffer: 0.6, effekt: { typ: "staub", wo: "spitze", groesse: 0.35 },
    frei: (t) => t > 0.6 && t < 1.9 ? { pos: [196, 538], dreh: 0 } : null,
    text: "Getragen wird der Stuhl dicht am Körper: Lehne zur Figur geneigt, Beine in der Luft, der Oberkörper lehnt dagegen. Zum Abstellen geht die Figur in die Knie und beugt sich vor, erst dann lassen die Hände los. Zum Aufheben dasselbe rückwärts.",
    gesicht: (t) => t < 0.6 ? "streng" : t < 1.9 ? "froh" : "streng",
    keys: [[0, Ps(ST_TRAG)],
      [0.42, Ps({ handL: [180, 472], w: -6, neigung: 8, hocke: 22, ...ST }), "weich"],
      [0.6, Ps(ST_AB), "rein"],
      [0.95, Ps({ neigung: -2, kopf: { neigung: -2 } }), "raus"],
      [1.55, Ps({ neigung: -2, kopf: { neigung: -2 } }), "linear"],
      [1.9, Ps(ST_AB), "weich"],
      [2.4, Ps(ST_TRAG), "weich"]] }),
};

// ------------------------------------------------------------------ Kamera (beidhändig, von vorn): unten an beiden Ecken, Objektiv zu uns
const KA = { ...BR, armLVorn: true, armKnickMax: 112, q2: -118, w: 0 };
const kamera = {
  fotografieren: griff({ name: "Fotografieren", ansicht: "vorn", zwei: true, greif: [0.085, 0.0], halt: { zweit: true }, treffer: 0.95,
    text: "Beide Hände fassen unten an die Ecken, die Kamera geht vor das Gesicht, Objektiv zu uns. Kurz ruhig halten, dann der Blitz: ein kleiner Ruck nach oben. Danach sinkt die Kamera, das Gesicht kommt wieder hervor.",
    gesicht: (t) => t > 1.35 ? "froh" : "neutral",
    keys: [[0, Pv({ ...KA, handR: [60, 500] })],
      [0.4, Pv({ ...KA, handR: [60, 214], kopf: { dy: 4 } }), "weich"],
      [0.95, Pv({ ...KA, handR: [60, 212], kopf: { dy: 4 } }), "linear"],
      [1.02, Pv({ ...KA, handR: [60, 205], kopf: { dy: 1 } }), "raus"],
      [1.3, Pv({ ...KA, handR: [60, 212] }), "weich"],
      [1.7, Pv({ ...KA, handR: [60, 430] }), "weich"],
      [2.3, Pv({ ...KA, handR: [60, 500] }), "weich"]] }),
};

// ------------------------------------------------------------------ Bibel (einhändig): Predigen von vorn, Zuschlagen von der Seite
// Die Bewegungen selbst stehen in Teil 2 (animation.js: Stimmung predigen, Aktion bibelschlag). Hier hängen sie am Buch, damit man beides zusammen sieht.
// Das Buch bekommt keinen eigenen Winkel: Es folgt dem Unterarm (halt.folgt), so wie im Reel mit haelt: "bibel".
// Zum Zuschlagen steht die Figur 60 Einheiten weiter hinten in ihrer Bildfläche, damit die Schlagfaust nicht am Rand abgeschnitten wird.
const rueck = (p, dx) => ({ ...p, seit: (p.seit || 0) + dx, handL: [p.handL[0] + dx, p.handL[1]], handR: [p.handR[0] + dx, p.handR[1]], fussL: [p.fussL[0] + dx, p.fussL[1]], fussR: [p.fussR[0] + dx, p.fussR[1]], versatz: [0, p.versatz?.[1] || 0] });
const bibel = {
  predigen: { name: "Predigen", ansicht: "vorn", hand: "R", zwei: false, rolle: 0, dauer: 6.4, schleife: true, treffer: 2.45,
    text: "Von vorn: Der Zeigefinger der linken Hand sticht im Takt nach oben, die rechte hält das Buch vor die Brust. Alle gut drei Sekunden ein großer Ausruf: beide Arme reißen hoch, das Buch ragt in die Luft, ein kleiner Hüpfer. Im Reel: stimmung: \"predigen\", haelt: \"bibel\", spricht: true.",
    bei(t) { return { pose: STIMMUNGEN.predigen.bei(t).pose, winkel: null, frei: null, gesicht: sprechend("froh", t, 1) }; } },
  zuschlagen: { name: "Zuschlagen", ansicht: "seite", hand: "R", zwei: false, rolle: 0, dauer: AKTIONEN.bibelschlag.dauer, treffer: AKTIONEN.bibelschlag.treffer, staerke: 2,
    text: "Das Buch wird weit hinter den Kopf geholt, ein kleiner Sprung, dann kracht es von oben herunter. Der ganze Körper fällt in den Schlag. Im Reel: aktion: \"bibelschlag\", haelt: \"bibel\". Abstand zum Gegner rund 0,95 m.",
    bei(t) { const tt = Math.max(0, t), p = AKTIONEN.bibelschlag.pose(tt); return { pose: rueck(p, (p.versatz?.[0] || 0) - 60), winkel: null, frei: null, gesicht: mimik("bibelschlag", tt) }; } },
};

/** Alle Handgriffe, nach Objekt geordnet. */
export const HANDGRIFFE = { schaufel, hammer, pistole, eimer, ball, becher, handy, schild, hamburger, teller, gabel, messer, spitzhacke, gewehr, geld, mikrofon, zigarette, buch, stuhl, kamera, bibel };
/** Fenster der Ansichtsseite, die anders heißen als ihr Objekt oder mehrere Objekte zeigen: { griffe: { titel, dinge } }. */
export const FENSTER = { becher: { titel: "Trinken", dinge: ["becher", "glas"] } };

// ------------------------------------------------------------------ Tragen im Gehen
// Regel: Die Figur zeigt in der Seitenansicht eine nahe und eine ferne Körperseite. Was die nahe Hand trägt, liegt VOR dem Körper
// und verdeckt ihn. Was die ferne Hand trägt, liegt HINTER dem Körper und wird von ihm verdeckt. Die Bühne macht das von selbst
// (figur.fuehre), sobald das Objekt in der richtigen Hand hängt. Der tragende Arm pendelt kaum, der freie Arm schwingt normal weiter.
// Trageart je Objekt: So trägt ein Mensch das Ding beim Gehen. Ohne Eintrag hängt es senkrecht am fast gestreckten Arm.
//   winkel = Richtung des Arbeitsendes für den Gang nach rechts (nach links gespiegelt). hoch / vor = Hand so viele Einheiten höher und weiter vorn
//   (Unterarm angewinkelt). pendel = Anteil des Armschwungs, der bleibt (0 = ruhig). wippe = wie stark das Objekt im Schritt mitkippt.
//   kipp = aus der Bildebene geneigt. rolle = um die Längsachse gedreht, spiegel = nach links um 180 Grad weitergedreht (Arbeitsseite bleibt vorn bzw. unten).
//   zwei = { z2, q2 }: zweite Hand fasst mit an, dann führt immer die nahe Hand. schwer = kurze, langsame Schritte, Körper lehnt dagegen.
//   zustand = Zustand des Objekts (Buch zugeklappt). vorn = eigene Werte für den Gang auf die Kamera zu: { winkel, hoch, x, kipp, rolle, zwei, greif }.
export const TRAGE_ART = {
  schaufel: { winkel: 22 }, pistole: { winkel: 172 },
  hammer: { winkel: 76, hoch: 96, vor: 62, pendel: 0.12, wippe: 0.01, spiegel: true, vorn: { winkel: 0, kipp: -64, rolle: -90, hoch: 77 } },   // wie zum Schlag: Stiel fast waagerecht, Kopf vorn, Schlagfläche unten
  hamburger: { winkel: 0, hoch: 150, vor: 70, pendel: 0.05, wippe: 0, rolle: 180, spiegel: true, vorn: { hoch: 150, x: 90 } },             // in einer Hand vor der Brust, waagerecht
  teller: { winkel: 0, hoch: 132, vor: 88, pendel: 0.04, wippe: 0, kipp: -20, rolle: 180, spiegel: true, vorn: { hoch: 140, x: 120, kipp: -22 } },   // flach vor dem Bauch, nichts kippt
  gabel: { winkel: 150, hoch: 30, pendel: 0.25, vorn: { winkel: 172 } },                                                                   // Zinken nach unten vorn
  messer: { winkel: 155, hoch: 30, pendel: 0.2, spiegel: true, vorn: { winkel: 176 } },                                                    // Spitze nach unten vorn, Schneide zum Boden
  spitzhacke: { winkel: -40, hoch: 250, vor: 40, pendel: 0.05, wippe: 0.01, vorn: { winkel: 8, kipp: 55, hoch: 235, x: 150 } },            // über der Schulter, Kopf hinten oben
  gewehr: { winkel: 38, hoch: 110, vor: 10, pendel: 0.04, wippe: 0.005, spiegel: true, zwei: { z2: 192 }, vorn: { winkel: -42, hoch: 120, x: 60, rolle: 180, zwei: { z2: 192 } } },   // schräg vor dem Körper, Lauf nach oben vorn
  glas: { winkel: 0, hoch: 124, vor: 60, pendel: 0.04, wippe: 0, vorn: { hoch: 130, x: 130 } },                                            // senkrecht vor dem Bauch, damit nichts schwappt
  geld: { winkel: 25, hoch: 90, vor: 40, pendel: 0.1, vorn: { winkel: 10, hoch: 100 } },
  mikrofon: { winkel: 20, hoch: 110, vor: 45, pendel: 0.08, wippe: 0.01, vorn: { winkel: -8, hoch: 120, x: 140 } },
  zigarette: { winkel: 115, hoch: 24, pendel: 0.3, vorn: { winkel: 110 } },                                                                // Arm locker unten, Glut vom Körper weg
  buch: { winkel: -4, hoch: 14, pendel: 0.2, wippe: 0.03, zustand: "", vorn: { winkel: 0, rolle: 90 } },                                   // zugeklappt an der Hand, liegt am Unterarm an
  bibel: { winkel: 174, pendel: 0.3, wippe: 0.02, vorn: { winkel: 180 } },                                                                 // hängt am gestreckten Arm nach unten, wie eine Tasche
  stuhl: { winkel: -16, hoch: 240, vor: 88, pendel: 0.03, wippe: 0, rolle: 180, spiegel: true, schwer: true, zwei: { z2: -226 }, vorn: { winkel: 0, hoch: 215, x: 113, rolle: 90, greif: [0.2, 0], zwei: { q2: -274 } } },
  kamera: { winkel: 0, hoch: 150, vor: 55, pendel: 0.04, wippe: 0, rolle: 90, spiegel: true, vorn: { hoch: 150, x: 110 } },                // in einer Hand vor der Brust, Objektiv nach vorn
};
/** Alles, was die Trage-Karte zeigt (Reihenfolge der Auswahl) */
export const TRAGE_DINGE = ["eimer", "hammer", "schaufel", "ball", "schild", "hamburger", "teller", "gabel", "messer", "spitzhacke", "gewehr", "glas", "geld", "mikrofon", "zigarette", "buch", "stuhl", "kamera", "bibel"];
export const TRAGEN = {
  nah: { name: "Nahe Hand", ansicht: "seite", richtung: 1, seite: "nah", dauer: GEH_DAUER, schleife: true, text: "Gang nach rechts, Objekt in der kameranahen Hand: Es liegt vor dem Körper und verdeckt ihn, die Hand greift sichtbar darüber." },
  fern: { name: "Ferne Hand", ansicht: "seite", richtung: 1, seite: "fern", dauer: GEH_DAUER, schleife: true, text: "Gleicher Gang, Objekt in der fernen Hand: Es liegt hinter dem Körper. Man sieht nur, was neben Rumpf und Beinen herausschaut." },
  linksNah: { name: "Nach links, nah", ansicht: "seite", richtung: -1, seite: "nah", dauer: GEH_DAUER, schleife: true, text: "Dreht die Figur um, wechselt auch die nahe Hand. Das Objekt bleibt vor dem Körper, weil es wieder in der kameranahen Hand hängt." },
  linksFern: { name: "Nach links, fern", ansicht: "seite", richtung: -1, seite: "fern", dauer: GEH_DAUER, schleife: true, text: "Gang nach links, Objekt in der fernen Hand: wieder hinter dem Körper." },
  vorn: { name: "Von vorn", ansicht: "vorn", richtung: 0, seite: "nah", dauer: GEH_DAUER, schleife: true, text: "Von vorn gibt es keine ferne Hand: Das Objekt hängt neben dem Körper und liegt immer davor." },
};
/**
 * Gang mit Objekt. Liefert { pose, hand ("L" oder "R"), winkel, rolle, zwei, zustand, greif }. objekt = Name aus REQUISITEN (für die Trageart).
 * rolle gehört an objekt.userData.rolle(), zustand an userData.zustand(), greif an userData.greif(). zwei = die Bühne zeigt beide Hände am Objekt (halte mit zweit).
 */
export function tragen(t, { richtung = 1, seite = "nah", objekt = "" } = {}) {
  const A = TRAGE_ART[objekt] || {}, phase = (((t * (A.schwer ? 0.75 : 1) / GEH_DAUER) % 1) + 1) % 1, w0 = A.winkel ?? 0, zustand = A.zustand || "";
  if (!richtung) {
    const V = A.vorn || {}, p = gehPoseVorn(phase), [x, y] = p.handR, w = V.winkel ?? w0;
    let pose = { ...p, handR: [x * 0.4 + 0.6 * (V.x ?? 176), y - 14 - (V.hoch ?? 0)], armRVorn: true, ...(V.kipp !== undefined ? { kipp: V.kipp } : {}) };
    if (V.zwei) pose = fasse(pose, "R", w, V.zwei.z2 || 0, V.zwei.q2 || 0);
    return { pose, hand: "R", winkel: w, rolle: V.rolle ?? 0, zwei: !!V.zwei, zustand, greif: V.greif };
  }
  const d = richtung, hoch = A.hoch ?? 20, vor = A.vor ?? 0, pendel = A.pendel ?? 0.3, wippe = A.wippe ?? 0.02;
  let p = gehPose(phase, d); const nah = d > 0 ? "L" : "R", s = A.zwei || seite === "nah" ? nah : nah === "L" ? "R" : "L";
  if (A.schwer) p = { ...p, fussL: [p.fussL[0] * 0.6, p.fussL[1]], fussR: [p.fussR[0] * 0.6, p.fussR[1]], neigung: (p.neigung || 0) - 5 * d, hocke: (p.hocke || 0) + 8 };   // kurze schwere Schritte, Oberkörper lehnt dagegen
  const [x, y] = p["hand" + s], ruhe = d * (22 + vor), winkel = d * w0 + wippe * (x - ruhe);    // tragender Arm: leicht gebeugt, pendelt nur ein Drittel so weit
  let pose = { ...p, ["hand" + s]: [ruhe + (x - ruhe) * pendel, y - hoch], ...(A.kipp !== undefined ? { kipp: A.kipp } : {}) };
  if (A.zwei) pose = fasse(pose, s, winkel, A.zwei.z2 || 0, d * (A.zwei.q2 || 0));
  return { pose, hand: s, winkel, rolle: (A.rolle ?? 0) + (A.spiegel && d < 0 ? 180 : 0), zwei: !!A.zwei, zustand, greif: undefined };
}

// ------------------------------------------------------------------ Griffe an Objekten, die in der Welt stehen
// Hier kommt der Greifpunkt K vom Objekt: [x, y] in Figur-Koordinaten, in jedem Bild neu gemessen (figur.zuFigur(objekt.userData.kontakt())).
// objekt(obj, t) stellt das Objekt ein, bei(t, K) liefert die Pose dazu. Bewegt sich das Objekt, geht die Hand mit.
const zwischen = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const spurK = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b, e = "weich"] = keys[i]; return mischen(a, b, EASE[e]((t - t0) / (t1 - t0))); } return keys[keys.length - 1][1]; };
const Vg = (o) => mitKopf(VORN, { beineGerade: true, fussKurz: 0, ...o });
export const WELTGRIFFE = {
  knopf: {
    druecken: { name: "Drücken", ansicht: "vorn", dauer: 1.3, treffer: 0.34, abstand: 0.6, effekt: { typ: "schockwelle", hoch: 0.05, groesse: 0.3 },
      text: "Hand hebt sich über den Knopf, fällt darauf und geht mit ihm nach unten. Solange der Knopf unten ist, liegt die Hand auf.",
      tiefe: (t) => (t < 0.3 ? 0 : t < 0.34 ? (t - 0.3) / 0.04 : t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) / 0.12)),
      objekt(obj, t) { obj.userData.druecke(this.tiefe(t)); },
      gesicht: (t) => folge([[0, "streng"], [0.34, "grimasse"], [0.9, "ueberlegen"]], t),
      bei(t, K) { const auf = [K[0] - 6, K[1] - 24];
        return { pose: spurK([[0, Vg({})], [0.2, Vg({ handR: [K[0] - 40, K[1] - 250], armRVorn: true, neigung: -3, streck: 0.015 }), "raus"],
          [0.3, Vg({ handR: [K[0] - 6, K[1] - 24], armRVorn: true, neigung: 7, hocke: 8, fussKurz: 0.2 }), "rein"],
          [0.34, Vg({ handR: auf, armRVorn: true, neigung: 9, hocke: 16, fussKurz: 0.2, streck: -0.015 }), "linear"],
          [0.7, Vg({ handR: auf, armRVorn: true, neigung: 8, hocke: 14, fussKurz: 0.2 }), "linear"],
          [0.86, Vg({ handR: [K[0] - 30, K[1] - 110], armRVorn: true, neigung: 3, hocke: 4 }), "raus"], [1.3, Vg({}), "weich"]], t), gesicht: this.gesicht(t) }; } },
  },
  hebel: {
    umlegen: { name: "Umlegen", ansicht: "seite", dauer: 1.5, treffer: 0.66, abstand: 0.43, effekt: { typ: "funken", hoch: 0.25 },
      text: "Hand an den Knauf, kurz dagegenlehnen, dann schiebt der ganze Körper den Hebel herum. Die Hand bleibt am Knauf, bis er eingerastet ist.",
      stand: (t) => (t < 0.42 ? -1 - 0.06 * zwischen(t, 0.28, 0.42) : t < 0.66 ? -1.06 + 2.14 * EASE.rein(zwischen(t, 0.42, 0.66)) : 1 + 0.08 * Math.exp(-(t - 0.66) * 14) * Math.cos((t - 0.66) * 36)),
      objekt(obj, t) { obj.userData.stelle(this.stand(t), t >= 0.66 ? 1 : 0); },
      gesicht: (t) => folge([[0, "streng"], [0.42, "wuetend"], [0.7, "ueberlegen"]], t),
      bei(t, K) { const am = { handR: [K[0] - 20, K[1]], armRVorn: true };
        return { pose: spurK([[0, Ps({})], [0.28, Ps({ ...am, neigung: 2 }), "weich"], [0.42, Ps({ ...am, neigung: -5, hocke: 16 }), "raus"],
          [0.66, Ps({ ...am, neigung: 19, hocke: 30, seit: 55, kopf: { neigung: 4 } }), "rein"], [0.95, Ps({ ...am, neigung: 12, hocke: 16, seit: 45 }), "raus"],
          [1.5, Ps({}), "weich"]], t), gesicht: this.gesicht(t) }; } },
  },
  tresor: {
    oeffnen: { name: "Öffnen", ansicht: "vorn", dauer: 2.6, treffer: 1.3, abstand: 0.4, sockel: 0.35,
      text: "Hand ans Drehrad, eine ganze Umdrehung: Die Hand läuft auf dem Radkranz mit. Dann loslassen, die Tür schwingt auf, die Figur weicht zurück.",
      rad: (t) => -2 * Math.PI * EASE.weich(zwischen(t, 0.35, 1.25)),
      objekt(obj, t) { obj.userData.drehe(this.rad(t)); const k = zwischen(t, 1.3, 1.75); obj.userData.oeffne(0.63 * (raus2(k) + 0.05 * Math.sin(k * 9) * (1 - k))); },
      gesicht: (t) => folge([[0, "streng"], [1.3, "staunen"], [1.8, "froh"]], t),
      bei(t, K) { const am = { handR: [K[0], K[1]], armRVorn: true, neigung: 6 };
        return { pose: spurK([[0, Vg({})], [0.35, Vg(am), "weich"], [1.25, Vg(am), "linear"], [1.42, Vg({ handR: [K[0] - 70, K[1] - 30], armRVorn: true, seit: -40, neigung: -4 }), "raus"],
          [1.8, Vg({ handL: [-250, 330], handR: [210, 330], seit: -70, neigung: -5, streck: 0.02 }), "weich"], [2.6, Vg({ handL: [-250, 330], handR: [210, 330], seit: -70, neigung: -5 }), "linear"]], t), gesicht: this.gesicht(t) }; } },
  },
};
function raus2(k) { return 1 - (1 - k) * (1 - k); }
