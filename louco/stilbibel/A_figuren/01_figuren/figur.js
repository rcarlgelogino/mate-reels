// Basisfigur als steuerbares Rig (Stil-Bibel Teil 1).
// Eine Figur = Pose + Gesicht + Kleidung. Alles sind Zahlenwerte, damit jede
// Einstellung pro Moment gesetzt und zwischen zwei Einstellungen bewegt werden kann.
//
// Koordinaten: x nach rechts, y nach unten. Kopf-Oberkante bei y = -8,
// Hüfte bei y = 640, Boden bei y = 1155. Kopfbreite = 330.

export const INK = "#2A1D18";      // Kontur, Arme, Beine, Hände
export const INK_HI = "#6B5648";   // Glanzlinie auf Armen und Beinen
export const SKIN = "#F6F3EC";     // Kopf
export const BASE_BODY = "#D9D5CC"; // unbekleideter Körper
export const BODEN = 1155;

const HIP_Y = 640, SH_Y = 372, ARM = 165, BEIN = 250.3;   // Bein = 2 x 251: im Stand genau gestreckt
const n1 = (v) => v.toFixed(1);

// ------------------------------------------------------------------ Posen
// Hände und Füße sind Zielpunkte in Figur-Koordinaten. Ellbogen und Knie
// ergeben sich daraus und knicken von selbst in die natürliche Richtung:
// Ellbogen nach unten und außen, Knie nach außen, in der Seitenansicht Ellbogen
// nach hinten und Knie nach vorn. ellbogenL/R und knieL/R = +1/-1 erzwingen eine Seite.
export const POSEN = {
  stand: {
    neigung: 0, hocke: 0, seit: 0, breite: 1, blick: 0, beineGerade: false, armKnickMax: 0,   // armKnickMax > 0: Ellbogen höchstens so weit neben der Linie Schulter-Hand (Frontalansicht)
    dreh: 0, versatz: [0, 0],        // ganze Figur: Drehung in Grad um den Fußpunkt (0, 1140), danach Verschiebung. Für Kippen, Liegen, Springen
    streck: 0,                       // Rumpf in der Höhe strecken (+) oder stauchen (-), Anteil. Für Atmen, Landen, Lachen
    fussKurz: -1,                    // Fußlänge 0 = voll, 1 = zur Kamera verkürzt. -1 = automatisch (verkürzt, wenn beineGerade)
    fingerL: 0, fingerR: 0,          // Zeigefinger 0..1: verlängert die Hand in Armrichtung
    frisurHub: 0,                    // Frisur oder Hut hebt sich um so viele Einheiten vom Kopf (Schreck)
    kopf: { dx: 0, dy: 0, neigung: 0, dreh: 0 },   // dreh -1..1: Kopf nach links/rechts wenden (Gesicht wandert), ohne dass der Körper sich dreht
    handL: [-180, 692], handR: [180, 692], ellbogenL: 0, ellbogenR: 0,
    armLVorn: false, armRVorn: false, daumenL: [0.75, -0.7], daumenR: [-0.75, -0.7],
    fussL: [-56, 1140], fussR: [58, 1140], knieL: 0, knieR: 0, fussLDir: -1, fussRDir: 1, fussLWinkel: 0, fussRWinkel: 0,
  },
};
const P = (o) => ({ ...POSEN.stand, ...o, kopf: { ...POSEN.stand.kopf, ...(o.kopf || {}) } });

Object.assign(POSEN, {
  huefte: P({ handR: [176, 530], armRVorn: true, daumenR: [-0.2, -0.95], fussR: [84, 1140] }),
  heben: P({ handL: [-150, 300], armLVorn: true, daumenL: [0.5, -0.85], kopf: { neigung: -3 } }),
  zeigen: P({ handR: [400, 330], armRVorn: true, neigung: 3, daumenR: [0, -1], fingerR: 1, handL: [-176, 680] }),   // linke Hand etwas höher: Der Körper lehnt sich weg, der hängende Arm bliebe sonst durchgestreckt
  jubel: P({ handL: [-250, 130], handR: [250, 130], kopf: { dy: -6 } }),
  schulterzucken: P({ handL: [-290, 420], handR: [290, 420], kopf: { neigung: 6, dy: 8 }, daumenL: [-0.3, -0.9], daumenR: [0.3, -0.9] }),
  hocke: P({ hocke: 250, neigung: -14, handL: [-250, 1010], handR: [230, 1060], armRVorn: true,
             fussL: [-150, 1140], fussR: [190, 1140], kopf: { neigung: 8 } }),
});

const lerp = (a, b, t) => a + (b - a) * t;
/** Mischt zwei Posen. t = 0 ergibt a, t = 1 ergibt b. */
export function mischen(a, b, t) {
  const o = {};
  for (const k of Object.keys(a)) {
    const x = a[k], y = b[k] ?? x;
    if (typeof x === "number") o[k] = (k.startsWith("ellbogen") || k.startsWith("knie") || k.endsWith("Dir")) ? (t < 0.5 ? x : y) : lerp(x, y, t);
    else if (Array.isArray(x)) o[k] = x.map((v, i) => lerp(v, y[i], t));
    else if (typeof x === "boolean") o[k] = t < 0.5 ? x : y;
    else if (x && typeof x === "object") o[k] = mischen(x, y, t);
    else o[k] = x;
  }
  return o;
}

/**
 * Gehzyklus von der Seite. phase 0..1 = ein Doppelschritt, richtung -1 = nach links.
 * Schlüsselposen wie im klassischen Gehzyklus: Aufsetzen (beide Beine fast gestreckt,
 * weit auseinander), Durchschwingen (Standbein gestreckt, Schwungbein geknickt).
 * Der Standfuß bleibt am Boden stehen: Die Figur muss pro Doppelschritt um
 * gehWeg() nach vorn verschoben werden.
 */
const GEH = { schritt: 220, stand: 0.54, vor: 0.05, hub: 80 };
export const gehWeg = () => 2 * GEH.schritt / GEH.stand;   // Strecke pro Doppelschritt
export const GEH_DAUER = 0.8;                               // Sekunden pro Doppelschritt
export function gehPose(phase, richtung = -1, { breite = 0.62 } = {}) {
  const d = richtung, TAU = Math.PI * 2, { schritt: S, stand, vor, hub } = GEH;
  const fuss = (ph) => {
    const q = ((ph % 1) + 1) % 1;
    if (q < stand) {
      const auf = Math.max(0, 1 - q / 0.1), ab = Math.max(0, (q - (stand - 0.16)) / 0.16);   // Aufsetzen, Abrollen
      return [d * S * (vor + 1 - 2 * q / stand), 1140 - 30 * ab, 24 * auf - 38 * ab];
    }
    const u = (q - stand) / (1 - stand), e = u * u * (3 - 2 * u);
    return [d * S * (vor - 1 + 2 * e), 1140 - 30 * (1 - u) - hub * Math.sin(Math.PI * u), -38 + 62 * e];
  };
  const fl = fuss(phase), fr = fuss(phase + 0.5);
  const hocke = 31 + 28 * Math.cos(phase * 2 * TAU);        // tief beim Aufsetzen, hoch über dem Standbein
  const sw = Math.cos(phase * TAU);                          // +1: linkes Bein vorn
  // Arme hängen und pendeln aus der Schulter, gegen das gleiche Bein
  // Arm hängt fast gestreckt (Hand 325 von 330) und pendelt locker aus der Schulter, nicht angewinkelt vorgestreckt
  const hand = (s) => { const w = 0.02 + 0.3 * s * sw, r = 325 - 5 * Math.max(0, s * sw); return [d * r * Math.sin(w), SH_Y + hocke + r * Math.cos(w)]; };
  return P({
    breite, blick: d * 0.85, neigung: d * 3, hocke,
    kopf: { dx: d * 16, dy: 0, neigung: 0 },
    fussL: [fl[0], fl[1]], fussR: [fr[0], fr[1]], fussLDir: d, fussRDir: d, fussLWinkel: fl[2], fussRWinkel: fr[2],
    handL: hand(-1), handR: hand(1), armLVorn: d > 0, armRVorn: d < 0,   // der kameranahe Arm hängt an der hinteren Schulter
    daumenL: [d * 0.7, -0.7], daumenR: [d * 0.7, -0.7],
  });
}

/** Rennen von der Seite: Körper nach vorn geneigt, Knie hoch, Arme angewinkelt, kurze Flugphase. */
export const RENN_DAUER = 0.5, rennWeg = () => 2 * 250 / 0.36 * 0.72;
export function rennPose(phase, richtung = -1, { breite = 0.62 } = {}) {
  const d = richtung, TAU = Math.PI * 2, S = 250, stand = 0.36;
  const flug = 30 * Math.max(0, Math.sin(phase * 2 * TAU - 1.2));          // beide Füße kurz in der Luft
  const fuss = (ph) => {
    const q = ((ph % 1) + 1) % 1;
    if (q < stand) return [d * S * (0.55 - 1.45 * q / stand), 1140 - flug];
    const u = (q - stand) / (1 - stand), e = u * u * (3 - 2 * u);
    // erst Ferse hinten hoch, dann Knie nach vorn oben
    return [d * S * (-0.9 + 1.45 * e), 1140 - flug - 250 * Math.sin(Math.PI * Math.pow(u, 0.8))];
  };
  const hocke = 62 + 18 * Math.cos(phase * 2 * TAU) - flug;
  const sw = Math.cos(phase * TAU);
  // Arme im Ellbogen deutlich geknickt (rund 90 Grad: Hand 232 von der Schulter), schlagen kräftig nach vorn aus
  const hand = (s) => { const w = 0.38 + 0.68 * s * sw;   // Ausschlag vor allem nach vorn (bis 60°), nach hinten nur 17°
    return [d * 232 * Math.sin(w), SH_Y + hocke + 232 * Math.cos(w)]; };
  return P({
    breite, blick: d * 0.85, neigung: d * 11, hocke,
    kopf: { dx: d * 10, dy: 0, neigung: -d * 5 },
    fussL: fuss(phase), fussR: fuss(phase + 0.5), fussLDir: d, fussRDir: d,
    handL: hand(-1), handR: hand(1), armLVorn: d > 0, armRVorn: d < 0,   // der kameranahe Arm hängt an der hinteren Schulter
    daumenL: [d * 0.6, -0.8], daumenR: [d * 0.6, -0.8],
  });
}

/**
 * Gehen von vorn (auf die Kamera zu). Gleicher Schrittablauf wie von der Seite, nur
 * von vorn gesehen: Das Bein, das nach vorn schwingt, erscheint verkürzt (Fuß höher),
 * der vordere Fuß steht etwas tiefer im Bild als der hintere, die Hüfte wandert über
 * das Standbein, die Arme pendeln als leichtes Heben und Senken der Hände.
 */
export function gehPoseVorn(phase) {
  const TAU = Math.PI * 2, stand = 0.48;   // Fuß etwas länger in der Luft als von der Seite: wirkt ruhiger
  const fuss = (ph, seite) => {
    const q = ((ph % 1) + 1) % 1;
    let z, hub = 0;                                   // z: +1 = vorn (zur Kamera), -1 = hinten
    if (q < stand) z = 1 - 2 * q / stand;
    else { const u = (q - stand) / (1 - stand); z = -1 + 2 * u * u * (3 - 2 * u); hub = Math.sin(Math.PI * u); }
    return [seite * (20 + 5 * hub), 1136 + 9 * z - 55 * hub, z];
  };
  const fl = fuss(phase, -1), fr = fuss(phase + 0.5, 1);
  const wieg = Math.sin(phase * TAU);                 // +1: linkes Bein trägt
  // Schwingen von vorn: Der Arm, der gerade nach vorn schwingt, wird minimal kürzer, der andere ist lang.
  // z: +1 = Arm vorn, -1 = Arm hinten. Die Arme wechseln sich ab wie in der Seitenansicht.
  const hand = (seite, z) => [seite * (173 - 2 * z), 686 - 8 * z];
  return P({
    beineGerade: true, armKnickMax: 20, hocke: 10 + 9 * Math.cos(phase * 2 * TAU), seit: -13 * wieg, neigung: -1.2 * wieg,
    kopf: { dx: 3 * wieg, dy: 0, neigung: 1.2 * wieg },
    fussL: [fl[0], fl[1]], fussR: [fr[0], fr[1]],
    handL: hand(-1, fr[2]), handR: hand(1, fl[2]),     // linker Arm folgt exakt dem rechten Bein, rechter Arm dem linken
  });
}

/**
 * Rennen von vorn. Gleiches Prinzip wie Gehen von vorn, nur kräftiger: Beine bleiben
 * gerade und werden beim Vorschwingen stark verkürzt (Knie hoch), kurze Flugphase,
 * jeder Arm läuft exakt mit dem gegenüberliegenden Bein und wird dabei deutlich kürzer.
 * Takt und Aufsetzen sind identisch mit rennPose (RENN_DAUER).
 */
export function rennPoseVorn(phase) {
  const TAU = Math.PI * 2, stand = 0.36;
  const flug = 30 * Math.max(0, Math.sin(phase * 2 * TAU - 1.2));
  const fuss = (ph, seite) => {
    const q = ((ph % 1) + 1) % 1;
    let z, hub = 0;                                   // z: +1 = vorn (zur Kamera), -1 = hinten
    if (q < stand) z = 1 - 2 * q / stand;
    else { const u = (q - stand) / (1 - stand); z = -1 + 2 * u * u * (3 - 2 * u); hub = Math.sin(Math.PI * Math.pow(u, 0.8)); }
    return [seite * (18 + 7 * hub), 1136 + 9 * z - flug - 150 * hub, z, hub];
  };
  const fl = fuss(phase, -1), fr = fuss(phase + 0.5, 1);
  const wieg = Math.sin(phase * TAU);
  // Arm ist an das sichtbare Knieheben des gegenüberliegenden Beins gekoppelt (k = 0..1):
  // Knie oben = Faust oben und leicht vor dem Körper, Bein am Boden = Arm lang neben dem Körper.
  const hand = (seite, k) => [seite * (176 - 68 * k), 674 - 112 * k];
  return P({
    beineGerade: true, armKnickMax: 46, hocke: 34 + 12 * Math.cos(phase * 2 * TAU) - flug, seit: -9 * wieg, neigung: -1.5 * wieg,
    kopf: { dx: 2 * wieg, dy: 0, neigung: 1.5 * wieg },
    fussL: [fl[0], fl[1]], fussR: [fr[0], fr[1]],
    handL: hand(-1, fr[3]), handR: hand(1, fl[3]),     // linker Arm hebt mit dem rechten Knie, rechter Arm mit dem linken
    armLVorn: true, armRVorn: true,                    // beide Arme immer vor dem Körper, nie dahinter verschwinden
  });
}

// ------------------------------------------------------------------ Glieder
function ik(S, T, a, b, s) {
  let dx = T[0] - S[0], dy = T[1] - S[1];
  let dist = Math.hypot(dx, dy) || 1;
  const max = a + b - 0.5;
  if (dist > max) { dx *= max / dist; dy *= max / dist; dist = max; }
  const th = Math.atan2(dy, dx);
  const A = Math.acos(Math.min(1, Math.max(-1, (a * a + dist * dist - b * b) / (2 * a * dist))));
  return { J: [S[0] + a * Math.cos(th + s * A), S[1] + a * Math.sin(th + s * A)], E: [S[0] + dx, S[1] + dy] };
}

function bez(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
          u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]];
}

// Punkte entlang Start -> Gelenk -> Ende, am Gelenk abgerundet (rund = Anteil der Segmentlänge)
function knick(S, J, E, rund) {
  const A = [J[0] + (S[0] - J[0]) * rund, J[1] + (S[1] - J[1]) * rund];
  const B = [J[0] + (E[0] - J[0]) * rund, J[1] + (E[1] - J[1]) * rund];
  const pts = [];
  for (let i = 0; i < 8; i++) pts.push([S[0] + (A[0] - S[0]) * i / 8, S[1] + (A[1] - S[1]) * i / 8]);
  for (let i = 0; i < 10; i++) { const t = i / 10, u = 1 - t; pts.push([u * u * A[0] + 2 * u * t * J[0] + t * t * B[0], u * u * A[1] + 2 * u * t * J[1] + t * t * B[1]]); }
  for (let i = 0; i <= 8; i++) pts.push([B[0] + (E[0] - B[0]) * i / 8, B[1] + (E[1] - B[1]) * i / 8]);
  return pts;
}
function kurve(p0, p1, p2, p3, n = 8) { const a = []; for (let i = 0; i <= n; i++) a.push(bez(p0, p1, p2, p3, i / n)); return a; }

function schlauch(pts, w0, w1, hiSide, farbe = INK, glanz = INK_HI) {
  const n = pts.length - 1;
  const L = [], R = [], H = [];
  pts.forEach(([x, y], i) => {
    const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, n)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, w = (w0 + (w1 - w0) * i / n) / 2;
    L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]);
    H.push([x + hiSide * nx * w * 0.42, y + hiSide * ny * w * 0.42]);
  });
  const str = (a) => a.map(([x, y]) => `${n1(x)},${n1(y)}`).join(" L ");
  const e = pts[n], k = Math.min(3, Math.floor(n / 4));
  return `<path d="M ${str(L.concat(R.reverse()))} Z" fill="${farbe}" stroke="${farbe}" stroke-width="3" stroke-linejoin="round"/>`
    + `<circle cx="${n1(pts[0][0])}" cy="${n1(pts[0][1])}" r="${n1(w0 / 2)}" fill="${farbe}"/>`
    + `<circle cx="${n1(e[0])}" cy="${n1(e[1])}" r="${n1(w1 / 2)}" fill="${farbe}"/>`
    + `<path d="M ${str(H.slice(k, n + 1 - k))}" fill="none" stroke="${glanz}" stroke-width="${n1(Math.max(w1 * 0.2, 2.5))}" stroke-linecap="round" opacity=".55"/>`;
}

function hand(x, y, daumen, r = 27, finger = 0, richtung = [0, 1]) {
  // Zeigefinger: kurzer runder Strich in Armrichtung. Er sitzt am Rand der Faust direkt neben dem Daumen und ist dünner als die Faust,
  // nicht mittig: Ein Finger aus der Mitte der Faust liest sich als Mittelfinger.
  let f = "";
  if (finger > 0.02) {
    const dot = daumen[0] * richtung[0] + daumen[1] * richtung[1]; let qx = daumen[0] - dot * richtung[0], qy = daumen[1] - dot * richtung[1]; const ql = Math.hypot(qx, qy);
    if (ql < 0.15) { qx = -richtung[1]; qy = richtung[0]; } else { qx /= ql; qy /= ql; }
    const bx = x + qx * r * 0.5, by = y + qy * r * 0.5, l = r * (0.7 + 1.15 * finger);
    f = `<path d="M ${n1(bx)},${n1(by)} L ${n1(bx + richtung[0] * l)},${n1(by + richtung[1] * l)}" stroke="${INK}" stroke-width="${n1(r * 0.56)}" stroke-linecap="round" fill="none"/>`;
  }
  return f + `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${INK}"/>`
    + `<circle cx="${n1(x + daumen[0] * r)}" cy="${n1(y + daumen[1] * r)}" r="${n1(r * 0.42)}" fill="${INK}"/>`
    + `<path d="M ${n1(x + r * 0.15)},${n1(y - r * 0.62)} A ${n1(r * 0.66)} ${n1(r * 0.66)} 0 0 1 ${n1(x + r * 0.64)},${n1(y - r * 0.1)}" fill="none" stroke="${INK_HI}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
}

const ARM_DICK = 21, BEIN_DICK = 21;

// Wählt die natürliche Knickseite, wenn keine erzwungen ist.
function wahl(S, T, len, fest, wert) {
  if (fest) return ik(S, T, len, len, fest);
  const a = ik(S, T, len, len, 1), b = ik(S, T, len, len, -1);
  return wert(a.J) >= wert(b.J) ? a : b;
}

// seite: -1 = linkes Glied, +1 = rechtes. sicht: 0 = von vorn, sonst Blickrichtung.
function arm(S, T, fest, daumen, seite, sicht, knickMax = 0, finger = 0) {
  // Ellbogen: nach unten und außen; von der Seite gesehen nach hinten
  const halb = Math.hypot(T[0] - S[0], T[1] - S[1]) / 2;
  const len = knickMax ? Math.min(ARM, Math.hypot(halb, knickMax)) : ARM;   // Arm zeigt teils zur Kamera: verkürzt, Ellbogen nur wenig außen
  const { J, E } = wahl(S, T, len, fest, (J) => J[1] + (sicht ? -sicht * 1.5 * J[0] : seite * J[0]));
  const ul = Math.hypot(E[0] - J[0], E[1] - J[1]) || 1;
  return schlauch(knick(S, J, E, 0.3), ARM_DICK, ARM_DICK, E[0] >= S[0] ? 1 : -1) + hand(E[0], E[1], daumen, 27, finger, [(E[0] - J[0]) / ul, (E[1] - J[1]) / ul]);
}

function bein(S, T, fest, dir, seite, sicht, winkel = 0, gerade = false, kurz = -1) {
  // Knie: nach außen; von der Seite gesehen nach vorn
  // gerade: Bein zeigt zur Kamera und erscheint verkürzt statt geknickt (Frontalansicht)
  const len = gerade ? Math.min(BEIN, Math.max(120, Math.hypot(T[0] - S[0], T[1] - S[1]) / 2 + 0.3)) : BEIN;
  const { J, E } = wahl(S, T, len, fest, (J) => (sicht ? sicht * J[0] : seite * J[0]));
  return schlauch(knick(S, J, E, 0.34), BEIN_DICK, BEIN_DICK, -1)
    + schlauch(kurve(E, ...[[8, 10], [26, 14], [44, 12]].map(([x, y]) => {
        x *= 1 - 0.5 * (kurz < 0 ? (gerade ? 1 : 0) : kurz);
        const w = winkel * Math.PI / 180, c = Math.cos(w), n = Math.sin(w);
        return [E[0] + dir * (x * c + y * n), E[1] + (y * c - x * n)];          // Fuß um den Knöchel drehen
      })), BEIN_DICK - 2, BEIN_DICK - 3, 1);
}

// ------------------------------------------------------------------ Körper
const bodyPath = (w) => {
  const q = [[-92, 292], [-130, 340], [-164, 440], [-160, 545], [-156, 640], [-106, 668], [0, 668],
             [106, 668], [156, 640], [160, 545], [164, 440], [130, 340], [92, 292]].map(([x, y]) => `${n1(x * w)},${y}`);
  return `M ${q[0]} C ${q[1]} ${q[2]} ${q[3]} C ${q[4]} ${q[5]} ${q[6]} C ${q[7]} ${q[8]} ${q[9]} C ${q[10]} ${q[11]} ${q[12]} Z`;
};
const BODY_INNER = "translate(4,-5) translate(0,480) scale(0.895,0.93) translate(0,-480)";
const HEAD = { cx: 0, cy: 150, out: [169, 158], inn: [152, 143], hx: 5, hy: 144 };

function defs(u, w) {
  return `<defs>
<filter id="wobble${u}" x="-20%" y="-10%" width="140%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="cloth${u}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 0.95"/></filter>
<filter id="soft${u}" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="14"/></filter>
<clipPath id="bodyclip${u}"><path d="${bodyPath(w)}" transform="${BODY_INNER}"/></clipPath>
<clipPath id="headclip${u}"><ellipse cx="${HEAD.hx}" cy="${HEAD.hy}" rx="${HEAD.inn[0]}" ry="${HEAD.inn[1]}"/></clipPath>
<linearGradient id="bodyshade${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1B1030" stop-opacity=".5"/><stop offset=".2" stop-color="#1B1030" stop-opacity=".2"/><stop offset=".42" stop-color="#1B1030" stop-opacity="0"/><stop offset=".68" stop-color="#FFFFFF" stop-opacity=".13"/><stop offset=".88" stop-color="#FFFFFF" stop-opacity=".03"/><stop offset="1" stop-color="#1B1030" stop-opacity=".12"/></linearGradient>
<linearGradient id="bodybottom${u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#1B1030" stop-opacity="0"/><stop offset="1" stop-color="#1B1030" stop-opacity=".42"/></linearGradient>
<radialGradient id="headshade${u}" cx=".64" cy=".34" r=".78"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset=".45" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".78" stop-color="#7C86A8" stop-opacity=".2"/><stop offset="1" stop-color="#5B6488" stop-opacity=".5"/></radialGradient>
</defs>`;
}

// ------------------------------------------------------------------ Kleidung
export const KLEIDUNG = {
  hemd: ({ farbe = "#2E8F8A", dunkel = "#1F6A68", hose = "#2B2A33" } = {}) => {
    let s = `<rect x="-200" y="250" width="400" height="460" fill="${farbe}"/>`;
    s += `<path d="M -200,600 Q 0,632 200,600 L 200,720 L -200,720 Z" fill="${hose}"/><path d="M -200,600 Q 0,632 200,600" fill="none" stroke="${INK}" stroke-width="9"/>`;
    s += `<rect x="-24" y="606" width="48" height="30" rx="6" fill="#C9A24A" stroke="${INK}" stroke-width="6"/>`;
    s += `<path d="M -17,300 L -13,610 M 17,300 L 13,610" stroke="${dunkel}" stroke-width="5" fill="none"/>`;
    for (const y of [372, 432, 492, 552]) s += `<circle cx="0" cy="${y}" r="11" fill="#F2EEE4" stroke="${INK}" stroke-width="5"/><circle cx="-3" cy="${y - 3}" r="3.2" fill="#FFF"/>`;
    s += `<path d="M -4,300 L -70,292 L -58,352 Z" fill="${farbe}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M 4,300 L 70,292 L 58,352 Z" fill="${farbe}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
    s += `<rect x="44" y="408" width="62" height="66" rx="7" fill="${farbe}" stroke="${INK}" stroke-width="7"/><path d="M 44,428 H 106" stroke="${INK}" stroke-width="6"/><path d="M 48,484 H 102" stroke="${dunkel}" stroke-width="3" stroke-dasharray="7 5"/><rect x="80" y="384" width="12" height="40" rx="4" fill="#E0544A" stroke="${INK}" stroke-width="5"/>`;
    s += `<path d="M -128,470 Q -110,560 -96,598" stroke="${dunkel}" stroke-width="4" stroke-dasharray="9 7" fill="none"/>`;
    s += `<path d="M -96,400 q 26,14 40,44 M 92,520 q -22,18 -30,52" stroke="${dunkel}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`;
    return s;
  },
  jacke: ({ farbe = "#8E7BC8", dunkel = "#6A58A6" } = {}) => {
    let s = `<rect x="-200" y="250" width="400" height="460" fill="${farbe}"/>`;
    s += `<path d="M 0,296 V 668" stroke="${INK}" stroke-width="7"/><path d="M -10,300 V 668 M 10,300 V 668" stroke="#F2EEE4" stroke-width="6"/>`;
    s += `<path d="M -200,640 H 200" stroke="${dunkel}" stroke-width="16"/>`;
    return s;
  },
};

const FRISUR = {
  kurz: () => `<path d="M -176,168 C -204,-44 200,-58 180,150 C 172,150 166,146 160,138 C 138,98 104,84 54,84 C 6,84 -50,118 -104,110 C -136,106 -152,128 -160,160 C -164,168 -170,170 -176,168 Z" fill="${INK}"/>`
    + `<path d="M -160,128 C -166,-18 172,-32 164,112 C 142,76 100,62 52,62 C 4,62 -52,96 -104,88 C -132,84 -150,100 -160,128 Z" fill="#6F4D35"/>`
    + `<path d="M -160,128 C -166,-18 172,-32 164,112 C 150,60 60,20 -40,34 C -110,44 -150,80 -160,128 Z" fill="#8A6344" opacity=".55"/>`
    + `<path d="M -96,22 C -40,-6 50,-10 112,22" stroke="#A97F5B" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>`
    + `<path d="M -132,84 C -96,62 -52,58 -8,56 M 40,50 C 80,50 116,60 142,84" stroke="#4A3120" stroke-width="6" fill="none" stroke-linecap="round" opacity=".75"/>`,
};

// ------------------------------------------------------------------ Gesicht
// Jedes Gesicht ist ein Satz Werte. Brauen: neig = innen tiefer (+) oder höher (-),
// hoch = Verschiebung nach oben, art "keil" oder "bogen". Augen: art + lid/blick.
export const GESICHTER = {
  neutral:    { braue: { art: "keil", neig: 4 },  auge: { art: "lid", lid: 0.32 }, mund: { art: "linie", bogen: -8 } },
  streng:     { braue: { art: "keil", neig: 17, hoch: -10 }, auge: { art: "lid", lid: 0.48 }, mund: { art: "keil" } },
  wuetend:    { braue: { art: "keil", neig: 26, hoch: -24, dick: 36 }, auge: { art: "lid", lid: 0.55 }, mund: { art: "zaehne", b: 74, h: 34 } },
  ueberlegen: { braue: { art: "keil", neig: 14, neigR: -5, hochR: 10 }, auge: { art: "lid", lid: 0.5, lidR: 0.4 }, mund: { art: "grinsen" } },
  froh:       { braue: { art: "bogen", hoch: 14 }, auge: { art: "bogen" }, mund: { art: "lachen", b: 96 } },
  schock:     { braue: { art: "bogen", hoch: 26, neig: -6 }, auge: { art: "ring", r: 40 }, mund: { art: "offen" } },
  nervoes:    { braue: { art: "bogen", hoch: 16, neig: -14 }, auge: { art: "ring", r: 37, blick: [7, 2] }, mund: { art: "wellig" }, schweiss: true },
  grimasse:   { braue: { art: "bogen", hoch: 4, neig: -8 }, auge: { art: "zu" }, mund: { art: "zaehne", b: 84, h: 40 } },
  albern:     { braue: { art: "bogen", hoch: 22 }, auge: { art: "ring", r: 38, blick: [-11, 9] }, mund: { art: "lachen", b: 104 } },
  traurig:    { braue: { art: "bogen", hoch: 8, neig: -22 }, auge: { art: "lid", lid: 0.5, schau: [0, 0.6] }, mund: { art: "linie", bogen: -26 } },
  weinen:     { braue: { art: "bogen", hoch: 14, neig: -26 }, auge: { art: "kneif" }, mund: { art: "jammer" }, traenen: 0 },
  angst:      { braue: { art: "bogen", hoch: 28, neig: -18 }, auge: { art: "ring", r: 35, pupille: 0.2 }, mund: { art: "zaehne", b: 70, h: 28 }, schweiss: true },
  staunen:    { braue: { art: "bogen", hoch: 30 }, auge: { art: "ring", r: 33 }, mund: { art: "o" } },
  skeptisch:  { braue: { art: "keil", neig: 12, neigR: -10, hochR: 16 }, auge: { art: "lid", lid: 0.52, lidR: 0.3, schau: [0.8, 0] }, mund: { art: "linie", bogen: -6, dx: 10 } },
  nachdenklich: { braue: { art: "keil", neig: 6, neigR: -8, hochR: 10 }, auge: { art: "lid", lid: 0.3, schau: [0.6, -0.9] }, mund: { art: "linie", bogen: 0, dx: -12, b: 18 } },
  verlegen:   { braue: { art: "bogen", hoch: 12, neig: -12 }, auge: { art: "lid", lid: 0.36, schau: [-0.8, 0.6] }, mund: { art: "wellig" }, rot: true },
  muede:      { braue: { art: "keil", neig: -4, hoch: -4, dick: 22 }, auge: { art: "lid", lid: 0.7 }, mund: { art: "linie", bogen: -4 } },
  gaehnen:    { braue: { art: "bogen", hoch: 18, neig: -8 }, auge: { art: "zu" }, mund: { art: "offen" } },
  schmerz:    { braue: { art: "keil", neig: 22, hoch: -14 }, auge: { art: "kneif" }, mund: { art: "zaehne", b: 80, h: 36 } },
  tot:        { braue: { art: "bogen", hoch: 10, neig: -6 }, auge: { art: "kreuz" }, mund: { art: "zunge" } },
};
// Sprech-Münder: werden über das laufende Gesicht gelegt (mund: {art:"sprech", auf: 0..1})

function braue(side, b) {
  const neig = (side > 0 && b.neigR !== undefined) ? b.neigR : (b.neig ?? 4);
  const hoch = (b.hoch ?? 0) + (side > 0 ? (b.hochR ?? 0) : 0);
  const cx = side * 62, cy = 94 - hoch;
  if (b.art === "bogen") {
    const xi = cx - side * 36, xo = cx + side * 40;
    return `<path d="M ${xi},${cy + 6 + neig * 0.6} Q ${cx},${cy - 20} ${xo},${cy + 8 - neig * 0.6}" fill="none" stroke="${INK}" stroke-width="${b.dick ?? 11}" stroke-linecap="round"/>`;
  }
  const len = 86, th = b.dick ?? 27;
  const xi = cx - side * len * 0.45, xo = cx + side * len * 0.55, yi = cy + neig, yo = cy - neig * 0.6;
  return `<path d="M ${n1(xi)},${n1(yi - th / 2)} Q ${cx},${n1(cy - th * 0.75)} ${n1(xo)},${n1(yo)} Q ${cx},${n1(cy + th * 0.2)} ${n1(xi)},${n1(yi + th / 2)} Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
}

/**
 * Blinzeln: liefert 0 (Auge offen) bis 1 (zu) für die Zeit t in Sekunden. Unregelmäßig, im Schnitt alle 3,2 s,
 * ein Lidschlag dauert 0,17 s (schnell zu, etwas langsamer auf). `saat` versetzt mehrere Figuren gegeneinander.
 */
export function blinzeln(t, saat = 0) {
  const takt = 3.2, n = Math.floor(t / takt + saat * 0.37), r = Math.abs(Math.sin((n + saat) * 127.1) * 43758.5453) % 1;
  const u = (t + saat * 0.37 * takt) - n * takt - (0.3 + r * (takt - 0.6));
  if (u < 0 || u > 0.17) return 0;
  return u < 0.06 ? u / 0.06 : 1 - (u - 0.06) / 0.11;
}

function auge(side, a, u, zu = 0) {
  if (zu > 0 && (a.art === "ring" ? zu > 0.5 : a.art === "lid" && zu > 0.8)) a = { art: "zu" };
  else if (zu > 0 && a.art === "lid") a = { ...a, lid: (a.lid ?? 0.32) + (0.9 - (a.lid ?? 0.32)) * zu, lidR: a.lidR === undefined ? undefined : a.lidR + (0.9 - a.lidR) * zu };
  // schau = Blickrichtung [-1..1 nach rechts, -1..1 nach unten]
  const [sx, sy] = a.schau ?? [0, 0];
  let cx = side * 58, cy = 156;
  if (a.art === "ring") {
    cx = side * 64;
    const r = a.r ?? 32, [bx, by] = a.blick ?? [0, 0], pr = r * (a.pupille ?? 0.3), weg = r - pr - 7;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/><circle cx="${n1(cx + bx + sx * weg)}" cy="${n1(cy + by + sy * weg)}" r="${n1(pr)}" fill="${INK}"/>`;
  }
  if (a.art === "kreuz") { const d = 22; return `<path d="M ${cx - d},${cy - d} L ${cx + d},${cy + d} M ${cx + d},${cy - d} L ${cx - d},${cy + d}" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>`; }
  if (a.art === "kneif") return `<path d="M ${cx - side * 26},${cy - 20} L ${cx + side * 22},${cy} L ${cx - side * 26},${cy + 20}" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  if (a.art === "bogen") return `<path d="M ${cx - 30},${cy + 8} Q ${cx},${cy - 30} ${cx + 30},${cy + 8}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>`;
  if (a.art === "zu") return `<path d="M ${cx - 32},${cy - 2} Q ${cx},${cy + 12} ${cx + 32},${cy - 2}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`;
  cx += sx * 13; cy += sy * 8;                                         // Punktauge wandert in Blickrichtung
  const lid = Math.min(0.92, Math.max(0.05, ((side > 0 && a.lidR !== undefined) ? a.lidR : (a.lid ?? 0.32)) + 0.07 * sy));   // nach unten: Lid tiefer, nach oben: Auge weiter auf
  const rx = 17, ry = 24, top = cy - ry + 2 * ry * lid, id = `e${u}${side > 0 ? "r" : "l"}`;
  return `<clipPath id="${id}"><rect x="${cx - 40}" y="${n1(top)}" width="80" height="80"/></clipPath>`
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" clip-path="url(#${id})"/>`
    + `<circle cx="${n1(cx + 5 + sx * 4)}" cy="${n1(Math.max(cy - 4 + sy * 4, top + 6))}" r="3.6" fill="#FFF" opacity=".9" clip-path="url(#${id})"/>`
    + `<path d="M ${cx - 36},${n1(top + 1)} Q ${cx},${n1(top - 4)} ${cx + 36},${n1(top)}" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
}

function mund(m) {
  const y = 234;
  switch (m.art) {
    case "linie": { const b = m.b ?? 26, dx = m.dx ?? 0; return `<path d="M ${dx - b},${y} Q ${dx},${y + (m.bogen ?? 0)} ${dx + b},${y}" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>`; }
    case "o": return `<ellipse cx="0" cy="${y + 2}" rx="${m.rx ?? 15}" ry="${m.ry ?? 18}" fill="#4A1F22" stroke="${INK}" stroke-width="8"/>`;
    case "jammer": return `<path d="M -44,${y + 26} Q -40,${y - 22} 0,${y - 22} Q 40,${y - 22} 44,${y + 26} Q 22,${y + 14} 0,${y + 14} Q -22,${y + 14} -44,${y + 26} Z" fill="#4A1F22" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M -18,${y + 12} Q 0,${y - 2} 18,${y + 12}" fill="#E8798A"/>`;
    case "zunge": return `<path d="M -28,${y} Q 0,${y - 8} 28,${y}" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M 2,${y - 2} L 2,${y + 22} Q 14,${y + 36} 26,${y + 22} L 26,${y - 2} Z" fill="#E8798A" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    case "keil": return `<path d="M -24,${y + 6} Q 0,${y - 20} 24,${y + 6} Q 0,${y - 6} -24,${y + 6} Z" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    case "grinsen": return `<path d="M -34,222 Q 6,262 46,210 Q 10,236 -34,222 Z" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M -12,235 Q 8,243 28,228" stroke="#FFF" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case "zaehne": {
      const b = m.b ?? 80, h = m.h ?? 38, x0 = -b / 2, y0 = y - h / 2;
      let s = `<rect x="${x0}" y="${y0}" width="${b}" height="${h}" rx="9" fill="#FFFFFF" stroke="${INK}" stroke-width="9"/><path d="M ${x0},${y} H ${-x0}`;
      for (let i = 1; i < 5; i++) s += ` M ${n1(x0 + b * i / 5)},${y0} V ${y0 + h}`;
      return s + `" stroke="${INK}" stroke-width="6" fill="none"/>`;
    }
    case "lachen": {
      const b = (m.b ?? 96) / 2;
      let s = `<path d="M ${-b},${y - 16} Q 0,${y - 6} ${b},${y - 16} Q ${b * 0.7},${y + 34} 0,${y + 34} Q ${-b * 0.7},${y + 34} ${-b},${y - 16} Z" fill="#FFFFFF" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`;
      s += `<path d="M ${-b * 0.86},${y + 8} Q 0,${y + 18} ${b * 0.86},${y + 8}`;
      for (const k of [-0.5, -0.17, 0.17, 0.5]) s += ` M ${n1(b * k)},${y - 12} V ${y + 30}`;
      return s + `" stroke="${INK}" stroke-width="5" fill="none"/>`;
    }
    case "offen": return `<ellipse cx="0" cy="${y + 4}" rx="30" ry="42" fill="#4A1F22" stroke="${INK}" stroke-width="9"/><ellipse cx="2" cy="${y + 24}" rx="17" ry="14" fill="#E8798A"/>`;
    case "wellig": return `<path d="M -30,${y + 4} q 8,-16 16,-2 q 7,12 14,0 q 7,-12 14,0 q 6,10 14,2" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    case "sprech": {
      const a = m.auf ?? 0.5;
      // Formen: zu, o (rund, klein), breit (flach mit Zahnreihe), schief (seitlich verzogen), sonst Oval nach "auf"
      if (m.form === "zu") return `<path d="M -22,${y} Q 0,${y + 3} 22,${y}" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
      if (m.form === "o") return `<ellipse cx="0" cy="${y + 2}" rx="${n1(11 + 5 * a)}" ry="${n1(13 + 8 * a)}" fill="#4A1F22" stroke="${INK}" stroke-width="8"/>`;
      if (m.form === "breit") { const b = 30 + 8 * a, h = 9 + 9 * a; return `<path d="M ${n1(-b)},${n1(y - h * 0.5)} Q 0,${n1(y - h * 0.9)} ${n1(b)},${n1(y - h * 0.5)} Q ${n1(b * 0.75)},${n1(y + h * 1.5)} 0,${n1(y + h * 1.5)} Q ${n1(-b * 0.75)},${n1(y + h * 1.5)} ${n1(-b)},${n1(y - h * 0.5)} Z" fill="#4A1F22" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M ${n1(-b * 0.78)},${n1(y - h * 0.42)} Q 0,${n1(y - h * 0.75)} ${n1(b * 0.78)},${n1(y - h * 0.42)} L ${n1(b * 0.7)},${n1(y + h * 0.15)} Q 0,${n1(y - h * 0.1)} ${n1(-b * 0.7)},${n1(y + h * 0.15)} Z" fill="#FFFFFF"/>`; }
      if (m.form === "schief") return `<path d="M -24,${y - 4} Q 2,${n1(y - 14 - 6 * a)} 30,${n1(y - 12)} Q 24,${n1(y + 12 + 14 * a)} 4,${n1(y + 12 + 12 * a)} Q -14,${n1(y + 10 + 8 * a)} -24,${y - 4} Z" fill="#4A1F22" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
      if (a < 0.12) return `<path d="M -22,${y} Q 0,${y + 3} 22,${y}" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
      return `<ellipse cx="0" cy="${y + 2}" rx="${n1(20 + 6 * a)}" ry="${n1(6 + 22 * a)}" fill="#4A1F22" stroke="${INK}" stroke-width="8"/>` + (a > 0.55 ? `<ellipse cx="1" cy="${n1(y + 6 + 14 * a)}" rx="12" ry="${n1(9 * a)}" fill="#E8798A"/>` : "");
    }
  }
  return "";
}

function kopf(u, g, frisur, blick, zu = 0, hub = 0, ruecken = false) {
  let s = `<ellipse cx="${HEAD.cx}" cy="${HEAD.cy}" rx="${HEAD.out[0]}" ry="${HEAD.out[1]}" fill="${INK}"/>`;
  s += `<ellipse cx="${HEAD.hx}" cy="${HEAD.hy}" rx="${HEAD.inn[0]}" ry="${HEAD.inn[1]}" fill="${SKIN}"/>`;
  s += `<g clip-path="url(#headclip${u})"><ellipse cx="${HEAD.hx}" cy="${HEAD.hy}" rx="${HEAD.inn[0]}" ry="${HEAD.inn[1]}" fill="url(#headshade${u})"/>`;
  // ton: [Farbe, Deckkraft 0..1] färbt den Kopf leicht ein (rot vor Wut, blass-blau vor Angst, grün bei Übelkeit)
  if (g.ton) s += `<ellipse cx="${HEAD.hx}" cy="${HEAD.hy}" rx="${HEAD.inn[0]}" ry="${HEAD.inn[1]}" fill="${g.ton[0]}" opacity="${(+g.ton[1]).toFixed(2)}"/>`;
  if (frisur) s += `<ellipse cx="0" cy="64" rx="190" ry="46" fill="#3A3F66" opacity=".26" filter="url(#soft${u})"/>`;
  s += `</g>`;
  if (frisur) s += hub ? `<g transform="translate(0,${n1(-hub)})">${FRISUR[frisur]()}</g>` : FRISUR[frisur]();
  // Rückenansicht (für den Blick über die Schulter): Hinterkopf voller Haare, kein Gesicht, unten ein Streifen Nacken
  if (ruecken) return s + `<g clip-path="url(#headclip${u})"><path d="M -300,-120 H 300 V 204 Q 0,262 -300,204 Z" fill="${INK}"/></g>`;
  s += `<g transform="translate(${n1(blick * 52)},0) scale(${(1 - 0.2 * Math.abs(blick)).toFixed(3)},1)">`;
  const [sx, sy] = g.auge.schau ?? [0, 0];
  if (g.rot) s += `<ellipse cx="-104" cy="206" rx="30" ry="17" fill="#F0808A" opacity=".55"/><ellipse cx="108" cy="206" rx="30" ry="17" fill="#F0808A" opacity=".55"/>`;
  s += (sx || sy ? `<g transform="translate(${n1(sx * 4)},${n1(sy * 4)})">` + braue(-1, g.braue) + braue(1, g.braue) + `</g>` : braue(-1, g.braue) + braue(1, g.braue)) + auge(-1, g.auge, u, zu) + auge(1, g.auge, u, zu) + mund(g.mund);
  if (g.traenen !== undefined && g.traenen !== false) {                 // Tränen: Bahn unter jedem Auge, dazu ein Tropfen, der mit traenen 0..1 herabläuft
    const ph = g.traenen === true ? 0.4 : ((g.traenen % 1) + 1) % 1;
    for (const sd of [-1, 1]) { const x = sd * 62, q = (ph + (sd > 0 ? 0.45 : 0)) % 1;
      s += `<path d="M ${x},182 Q ${x + sd * 10},214 ${x + sd * 4},246" stroke="#7FC4EE" stroke-width="11" stroke-linecap="round" fill="none" opacity=".9"/>`
        + `<path d="M ${x + sd * 5},${n1(196 + 74 * q)} q 11,17 0,26 q -11,-9 0,-26 Z" fill="#7FC4EE" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; }
  }
  if (g.schweiss) s += `<path d="M 108,58 q 18,26 0,40 q -18,-14 0,-40 Z" fill="#7FC4EE" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  return s + `</g>`;
}

// ------------------------------------------------------------------ Figur
let zaehler = 0;
/**
 * Liefert die Figur als SVG-Gruppe (Text).
 * opt: { pose, gesicht, kleidung, frisur, schatten, blinzeln (0..1, siehe blinzeln(t)) }. Arme und Beine sind immer in Konturfarbe und gleich dick.
 */
export function figur(opt = {}) {
  const p = opt.pose || POSEN.stand;
  const g = typeof opt.gesicht === "object" ? opt.gesicht : GESICHTER[opt.gesicht || "neutral"];
  const u = "f" + (zaehler++);
  const w = p.breite, rad = p.neigung * Math.PI / 180;
  // Punkt am Körper -> Figur-Koordinaten (Neigung um die Hüfte, dann Absenken)
  const streck = 1 + (p.streck || 0), dreh = p.dreh || 0, [vx, vy] = p.versatz || [0, 0];
  const k2f = ([x, y]) => {
    const dx = x, dy = (y - HIP_Y) * streck;
    return [dx * Math.cos(rad) - dy * Math.sin(rad) + p.seit, HIP_Y + dx * Math.sin(rad) + dy * Math.cos(rad) + p.hocke];
  };
  const schL = k2f([-128 * w, SH_Y]), schR = k2f([128 * w, SH_Y]);
  const hueL = k2f([-50 * w, HIP_Y]), hueR = k2f([50 * w, HIP_Y]);
  const sicht = Math.abs(p.blick) > 0.3 ? Math.sign(p.blick) : 0;
  const armL = arm(schL, p.handL, p.ellbogenL, p.daumenL, -1, sicht, p.armKnickMax, p.fingerL || 0), armR = arm(schR, p.handR, p.ellbogenR, p.daumenR, 1, sicht, p.armKnickMax, p.fingerR || 0);

  let s = defs(u, w);
  const ganz = dreh || vx || vy;
  if (opt.schatten !== false) {
    if (!ganz) s += `<ellipse cx="20" cy="${BODEN + 3}" rx="${n1(170 * w + 50)}" ry="28" fill="#141024" opacity=".38" filter="url(#soft${u})"/>`;
    else {   // Schatten bleibt am Boden: breiter, wenn die Figur kippt oder liegt, kleiner, wenn sie in der Luft ist
      const sn = Math.sin(dreh * Math.PI / 180), lieg = Math.abs(sn), luft = Math.max(0.55, 1 - Math.max(0, -vy - 190 * lieg) / 500);
      s += `<ellipse cx="${n1(20 + vx + 560 * sn)}" cy="${BODEN + 3}" rx="${n1(((170 * w + 50) * (1 - lieg) + 600 * lieg) * luft)}" ry="${n1(28 * luft)}" fill="#141024" opacity=".38" filter="url(#soft${u})"/>`;
    }
  }
  if (ganz) s += `<g transform="translate(${n1(vx)},${n1(vy)}) rotate(${n1(dreh)} 0 1140)">`;
  s += `<g filter="url(#wobble${u})">`;
  s += bein(hueL, p.fussL, p.knieL, p.fussLDir, -1, sicht, p.fussLWinkel, p.beineGerade, p.fussKurz ?? -1) + bein(hueR, p.fussR, p.knieR, p.fussRDir, 1, sicht, p.fussRWinkel, p.beineGerade, p.fussKurz ?? -1);
  const av = armVorn(p);
  if (!av.L) s += armL;
  if (!av.R) s += armR;
  s += `<g transform="translate(${n1(p.seit)},${n1(p.hocke)}) rotate(${n1(p.neigung)} 0 ${HIP_Y})${streck !== 1 ? ` translate(0,${HIP_Y}) scale(1,${streck.toFixed(4)}) translate(0,${-HIP_Y})` : ""}">`;
  s += `<path d="${bodyPath(w)}" fill="${INK}"/><path d="${bodyPath(w)}" transform="${BODY_INNER}" fill="${BASE_BODY}"/>`;
  s += `<g clip-path="url(#bodyclip${u})">`;
  if (opt.kleidung) s += typeof opt.kleidung === "function" ? opt.kleidung({ ruecken: !!opt.ruecken }) : KLEIDUNG[opt.kleidung]();
  s += `<rect x="-200" y="250" width="400" height="460" fill="#000" filter="url(#cloth${u})" opacity=".3"/>`;
  s += `<rect x="${n1(-165 * w)}" y="280" width="${n1(330 * w)}" height="400" fill="url(#bodyshade${u})"/><rect x="${n1(-165 * w)}" y="280" width="${n1(330 * w)}" height="400" fill="url(#bodybottom${u})"/>`;
  s += `<ellipse cx="-10" cy="296" rx="${n1(150 * w)}" ry="52" fill="#1B1030" opacity=".5" filter="url(#soft${u})"/></g>`;
  s += `<g transform="translate(${n1(p.kopf.dx)},${n1(p.kopf.dy)}) rotate(${n1(p.kopf.neigung)} 0 300)">` + kopf(u, g, opt.frisur, p.blick + (p.kopf.dreh || 0) * 0.9, opt.blinzeln || 0, p.frisurHub || 0, !!opt.ruecken) + `</g>`;
  s += `</g>`;
  if (av.L) s += armL;
  if (av.R) s += armR;
  return s + `</g>` + (ganz ? `</g>` : "");
}

/**
 * Wo die Hände einer Pose tatsächlich landen (Figur-Koordinaten). Liegt das Ziel außer Reichweite,
 * endet die Hand am gestreckten Arm. Daran werden Requisiten aufgehängt (Greifpunkt = Handmitte).
 */
/** Reichweite eines Arms von der Schulter bis zur Handmitte (Figur-Einheiten). */
/**
 * Globale Regel für jede Seitenansicht: Der kameranahe Arm liegt VOR dem Körper, der ferne DAHINTER.
 * Schaut die Figur im Bild nach rechts, ist der nahe Arm der an der hinteren (linken) Schulter im Bild, also ihr eigener rechter Arm.
 * Schaut sie nach links, ist es umgekehrt. Die Posenwerte armLVorn / armRVorn gelten nur von vorn (blick = 0).
 * armFrei: true in einer Pose hebt die Regel auf (Sonderfälle, in denen der ferne Arm sichtbar vor die Brust greift).
 */
export function armVorn(p) {
  const sicht = Math.abs(p.blick) > 0.3 ? Math.sign(p.blick) : 0;
  if (!sicht || p.armFrei) return { L: !!p.armLVorn, R: !!p.armRVorn };
  return { L: sicht > 0, R: sicht < 0 };
}
export const ARM_REICH = 2 * ARM - 0.5;
export function handPunkte(p = POSEN.stand) {
  const w = p.breite, rad = p.neigung * Math.PI / 180;
  const st = 1 + (p.streck || 0), dr = (p.dreh || 0) * Math.PI / 180, [vx, vy] = p.versatz || [0, 0];
  const k2f = ([x, y]) => [x * Math.cos(rad) - (y - HIP_Y) * st * Math.sin(rad) + p.seit, HIP_Y + x * Math.sin(rad) + (y - HIP_Y) * st * Math.cos(rad) + p.hocke];
  const ende = (S, T) => { const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 1, f = Math.min(1, (2 * ARM - 0.5) / d); return [S[0] + dx * f, S[1] + dy * f]; };
  const welt = ([x, y]) => dr || vx || vy ? [x * Math.cos(dr) - (y - 1140) * Math.sin(dr) + vx, 1140 + x * Math.sin(dr) + (y - 1140) * Math.cos(dr) + vy] : [x, y];   // Ganzkörper-Drehung um den Fußpunkt
  const sL = k2f([-128 * w, SH_Y]), sR = k2f([128 * w, SH_Y]);
  return { L: welt(ende(sL, p.handL)), R: welt(ende(sR, p.handR)), schulterL: welt(sL), schulterR: welt(sR), kopf: welt(k2f([0, 150])) };
}

/** Eigenständiges SVG mit durchsichtigem Hintergrund. Fußpunkt = unten Mitte. */
export function figurSVG(opt = {}, { rand = 430, oben = 80 } = {}) {
  const W = rand * 2, H = BODEN + oben + 45;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-rand} ${-oben} ${W} ${H}" width="${W}" height="${H}">${figur(opt)}</svg>`;
}

// Bausteine für weitere Rigs im selben Strich (Tiere): Zwei-Knochen-Gelenk, runder Knick, Schlauch mit Glanzlinie
export { ik, knick, schlauch };
