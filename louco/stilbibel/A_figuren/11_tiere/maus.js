// Maus als steuerbares Rig (Stil-Bibel Teil 11: Tiere).
// Gleiche Bauweise wie die Katze: Eine Maus = Pose + Gesicht, alles Zahlenwerte, also mischbar mit mischen() aus figur.js.
// Gleiche Koordinaten: x nach rechts, y nach unten, Pfoten stehen auf y = 1140, Boden bei 1155. Grundform schaut nach rechts, richtung: -1 spiegelt.
//
// Aussehen: birnenförmiger Körper in Karamellbraun mit hellem Bauch, tropfenförmiger Kopf mit spitzer Schnauze, zwei große runde Ohren,
// rosa Nase, Schnurrhaare, Stockbeine in Konturfarbe mit rosa Pfoten, langer dünner rosa Schwanz.
// Der Kopf dreht sich mit kopf.dreh: 1 = von der Seite (Schnauze zeigt nach vorn, ein Auge), 0 = zur Kamera (Schnauze zeigt nach unten, zwei Augen).
import { INK, BODEN, ik, knick, schlauch } from "../01_figuren/figur.js";

export const MAUS_FARBEN = { fell: "#C98F5A", fellHell: "#E0B383", fellDunkel: "#A87243", bauch: "#F8E9D0", rosa: "#F2A0B5", ohrInnen: "#F7BDCB", haut: "#F0A7A2", hautHell: "#F8C9C4", maul: "#7A2B3C", futter: "#F6C544", futterDunkel: "#DFA21F" };
const C = MAUS_FARBEN, TAU = Math.PI * 2, n1 = (v) => v.toFixed(1), klemm = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, t) => a + (b - a) * t;
const STAND_Y = 1140;                       // hier stehen die Pfoten
const BEIN = 31, BEIN_DICK = 11;            // zwei Knochen je 31: Bein reicht 61 Einheiten weit
export const MAUS_BEIN_REICH = 2 * BEIN - 0.5;
// Alle Maße unten sind Grundmaße. Gezeichnet wird die Maus um diesen Faktor größer (um den Punkt unter ihr am Boden).
// Sie ist damit viel größer als eine echte Maus (knapp halb so hoch wie die Katze): So bleibt sie im Hochformat lesbar. Einzeln änderbar mit maus({ groesse }).
export const MAUS_GROESSE = 1.1;
const OHR_VORN_AB = 0.55;                  // ab dieser Kopfdrehung (kopf.dreh) gilt die Seitenansicht: Das nahe Ohr kommt vor den Kopf
const KOPF = { r: 52, vor: 16, hoch: 20 };  // Kopfmitte liegt 16 vor und 20 über dem vorderen Körperende

// ------------------------------------------------------------------ Posen
// koerper: Mitte des Körpers. neig: Grad, + = Vorderteil hoch (Männchen). lang / dick: halbe Länge und halbe Dicke. buckel 0..1: Rücken wölbt sich.
// pfote VN/VF/HN/HF: Zielpunkte der Pfoten (V = vorn, H = hinten, N = kameranah, F = fern). knieV / knieH: wohin das Gelenk knickt (+1 vorn, -1 hinten).
// pfotenVorn 1: Die Vorderpfoten liegen vor dem Kopf (beim Knabbern und Putzen). futter 1: zwischen den Vorderpfoten steckt ein Stück Käse.
// kopf.dreh 0..1: 0 = Gesicht zur Kamera, 1 = von der Seite. ohr 0..1: Ohren anlegen. zuck 0..1: das nahe Ohr zuckt. schnupper -1..1: Nase und Schnurrhaare wippen.
// schwanz: winkel am Ansatz (0 = gerade nach hinten, + = hoch), biegung über die Länge, welle = Ausschlag einer Welle, takt = wo die Welle gerade steht (0..1), lang.
export const MAUS_POSEN = {
  stand: {
    koerper: [-6, 1076], neig: 4, lang: 66, dick: 44, buckel: 0.12,
    kopf: { dx: 0, dy: 0, neigung: 0, dreh: 1 },
    ohr: 0, zuck: 0, schnupper: 0, pfotenVorn: 0, futter: 0,
    pfoteVN: [40, STAND_Y], pfoteVF: [52, STAND_Y], pfoteHN: [-42, STAND_Y], pfoteHF: [-30, STAND_Y], knieV: 1, knieH: -1,
    schwanz: { winkel: -5, biegung: 26, welle: 0, takt: 0, lang: 230 },
    dreh: 0, versatz: [0, 0],
  },
};
const P = (o) => ({ ...MAUS_POSEN.stand, ...o, kopf: { ...MAUS_POSEN.stand.kopf, ...(o.kopf || {}) }, schwanz: { ...MAUS_POSEN.stand.schwanz, ...(o.schwanz || {}) } });
export const mausPose = P;
Object.assign(MAUS_POSEN, {
  // Sitzen: Hinterteil am Boden, Rücken rund, Vorderpfoten bleiben unten
  sitz: P({ koerper: [-10, 1089], neig: 24, lang: 58, dick: 47, buckel: 0.24, pfoteVN: [30, STAND_Y], pfoteVF: [39, STAND_Y], pfoteHN: [-2, STAND_Y], pfoteHF: [10, STAND_Y], knieH: 1,
    kopf: { dx: -4, dy: 4, dreh: 0.8 }, schwanz: { winkel: -4, biegung: 8 } }),
  // Männchen: steht aufrecht auf den Hinterpfoten, Vorderpfoten hängen vor der Brust
  maennchen: P({ koerper: [-8, 1067], neig: 74, lang: 62, dick: 42, buckel: 0, pfoteVN: [42, 1062], pfoteVF: [50, 1054], pfoteHN: [6, STAND_Y], pfoteHF: [18, STAND_Y], knieH: 1,
    kopf: { dx: -8, dy: 2, dreh: 0.75 }, schwanz: { winkel: 2, biegung: 12 } }),
  // Knabbern: hockt aufrecht, Kopf gesenkt, beide Vorderpfoten halten das Futter unter die Schnauze
  knabber: P({ koerper: [-8, 1072], neig: 60, lang: 60, dick: 45, buckel: 0.2, pfoteVN: [62, 1076], pfoteVF: [70, 1072], pfoteHN: [4, STAND_Y], pfoteHF: [16, STAND_Y], knieH: 1, pfotenVorn: 1, futter: 1,
    kopf: { dx: -26, dy: 8, dreh: 0.45 }, schwanz: { winkel: 0, biegung: 18 } }),
  // Ducken: flach an den Boden gedrückt, Ohren angelegt. Die Haltung vor dem Losrennen
  duck: P({ koerper: [-10, 1090], neig: -2, lang: 68, dick: 38, buckel: 0.05, pfoteVN: [42, STAND_Y], pfoteVF: [54, STAND_Y], pfoteHN: [-36, STAND_Y], pfoteHF: [-24, STAND_Y],
    kopf: { dx: 2, dy: 10 }, ohr: 0.8, schwanz: { winkel: -2, biegung: 6 } }),
  // Im Sprung: lang gestreckt, Vorderpfoten voraus, Hinterpfoten nach hinten. Nur in der Luft
  sprung: P({ koerper: [0, 1078], neig: 6, lang: 78, dick: 37, buckel: 0, pfoteVN: [102, 1112], pfoteVF: [110, 1104], pfoteHN: [-98, 1118], pfoteHF: [-82, 1122],
    kopf: { dx: 4, dy: 2 }, ohr: 0.7, schwanz: { winkel: 6, biegung: 6 } }),
});

// ------------------------------------------------------------------ Gesichter
// auge.art: punkt | froh | schlaf | gross. mund.art: zu | auf (auf 0..1) | zahn (zwei Schneidezähne) | o. rot: rosa Wangen.
export const MAUS_GESICHTER = {
  neutral: { auge: { art: "punkt" }, mund: { art: "zu" }, rot: true },
  froh: { auge: { art: "froh" }, mund: { art: "zu" }, rot: true },
  schlaf: { auge: { art: "schlaf" }, mund: { art: "zu" }, rot: true },
  neugier: { auge: { art: "gross" }, mund: { art: "zu" }, rot: true },
  schreck: { auge: { art: "gross", klein: true }, mund: { art: "o" }, rot: false },
  knabber: { auge: { art: "punkt" }, mund: { art: "zahn" }, rot: true },
  fiep: { auge: { art: "froh" }, mund: { art: "auf", auf: 1 }, rot: true },
};

function auge(x, y, a, zu, k = 1) {
  if (k < 0.08) return "";
  if (a.art === "froh") return `<path d="M ${n1(x - 9 * k)},${n1(y + 4)} Q ${n1(x)},${n1(y - 10)} ${n1(x + 9 * k)},${n1(y + 4)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  if (a.art === "schlaf" || zu > 0.75) return `<path d="M ${n1(x - 9 * k)},${n1(y - 1)} Q ${n1(x)},${n1(y + 7)} ${n1(x + 9 * k)},${n1(y - 1)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  const auf = 1 - 0.85 * zu;
  if (a.art === "gross") { const r = a.klein ? 4.5 : 7.5;
    return `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(13 * k)}" ry="${n1(14.5 * auf)}" fill="#fff" stroke="${INK}" stroke-width="4.5"/><circle cx="${n1(x + 2 * k)}" cy="${n1(y)}" r="${n1(r * Math.min(1, k + 0.2))}" fill="${INK}"/>`
      + (a.klein ? "" : `<circle cx="${n1(x + 4.5 * k)}" cy="${n1(y - 3.5)}" r="2.4" fill="#fff"/>`); }
  return `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(9 * k)}" ry="${n1(11 * auf)}" fill="${INK}"/>` + (auf > 0.5 ? `<circle cx="${n1(x + 3 * k)}" cy="${n1(y - 4)}" r="2.8" fill="#fff"/>` : "");
}

/** Richtung und Länge der Schnauze im Kopf: Bei dreh 0 zeigt sie nach unten (kleines spitzes Kinn), bei dreh 1 nach vorn und leicht nach unten. */
function schnauze(p) {
  const d = klemm(p.kopf.dreh), w = (90 - 80 * d) * Math.PI / 180, a = 0.2 + 0.44 * d;
  return { d, w, a, dir: [Math.cos(w) * 1.05, Math.sin(w) * 0.95], weit: KOPF.r * (1 + a) };
}

function kopf(u, g, p, zu) {
  const { d, w, a, dir, weit } = schnauze(p), R = KOPF.r, sn = p.schnupper || 0;
  let s = "";
  // Ohren: große Scheiben. Von der Seite rücken sie zusammen und nach hinten. ohr legt sie an, zuck kippt das nahe Ohr kurz.
  // Schichtregel wie bei den Armen der Figur: Von der Seite liegt das kameranahe Ohr VOR dem Kopf, das ferne DAHINTER.
  // Schaut die Maus zur Kamera, liegen beide Ohren hinter dem Kopf. Beim Kopfdrehen blendet das nahe Ohr kurz über (kein Springen der Schicht).
  const ohr = (fern, deck = 1) => {
    const ex = (fern ? 48 - 30 * d : -48 + 14 * d) - 12 * p.ohr, ey = (fern ? -40 - 12 * d : -40 - 8 * d) + 14 * p.ohr, kipp = -(24 * p.ohr + (fern ? 0 : 14 * p.zuck) + 10 * d), ry = 40 * (1 - 0.32 * p.ohr);
    return `<g transform="translate(${n1(ex)},${n1(ey)}) rotate(${n1(kipp)})"${deck < 1 ? ` opacity="${deck.toFixed(2)}"` : ""}><ellipse rx="43" ry="${n1(ry + 5)}" fill="${INK}"/><ellipse rx="38" ry="${n1(ry)}" fill="${C.fell}"/>`
      + `<ellipse cx="${fern ? 2 : -2}" cy="3" rx="25" ry="${n1(ry * 0.66)}" fill="${C.ohrInnen}"/>` + (fern ? `<ellipse rx="38" ry="${n1(ry)}" fill="#3A2416" opacity="${(0.2 * d).toFixed(2)}"/>` : "") + `</g>`;
  };
  const ohrVorn = klemm((d - OHR_VORN_AB) / 0.15);                          // 0 = nahes Ohr hinter dem Kopf, 1 = davor
  s += ohr(true) + (ohrVorn < 1 ? ohr(false) : "");
  // Kopfumriss: ein Kreis, der zur Schnauze hin spitz ausläuft
  const pts = [];
  for (let i = 0; i < 56; i++) { const th = i / 56 * TAU, dl = Math.atan2(Math.sin(th - w), Math.cos(th - w)), r = R * (1 + a * Math.exp(-((dl / 0.5) ** 2)));
    pts.push(`${n1(r * 1.05 * Math.cos(th))},${n1(r * 0.95 * Math.sin(th))}`); }
  const pfad = `M ${pts.join(" L ")} Z`, T = [dir[0] * weit, dir[1] * weit + 3 * sn * d];                       // Schnauzenspitze
  s += `<path d="${pfad}" fill="${C.fell}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
  s += `<clipPath id="mkopf${u}"><path d="${pfad}"/></clipPath><g clip-path="url(#mkopf${u})">`
    + `<ellipse cx="${n1(dir[0] * weit * 0.86)}" cy="${n1(dir[1] * weit * 0.86 + 6)}" rx="${n1(34 + 6 * d)}" ry="${n1(30 - 4 * d)}" fill="${C.bauch}"/>`
    + `<path d="${pfad}" fill="url(#mlicht${u})"/></g>`;
  if (g.rot) s += `<ellipse cx="${n1(lerp(-33, -8, d))}" cy="${n1(lerp(16, 20, d))}" rx="12" ry="7.5" fill="${C.rosa}" opacity=".55"/>`
    + `<ellipse cx="${n1(lerp(33, 46, d))}" cy="16" rx="${n1(12 * (1 - d))}" ry="7.5" fill="${C.rosa}" opacity="${(0.55 * (1 - d)).toFixed(2)}"/>`;
  if (ohrVorn > 0) s += ohr(false, ohrVorn);
  s += auge(lerp(-21, 8, d), -8 - 4 * d, g.auge, zu) + auge(lerp(21, 46, d), -8 - 5 * d, g.auge, zu, klemm((1 - d) / 0.45));
  // Nase, Mund und Schnurrhaare sitzen an der Schnauze
  const nase = [T[0] * lerp(0.7, 0.97, d), T[1] * lerp(0.7, 0.97, d)], qx = -dir[1], qy = dir[0];        // q = quer zur Schnauze, zeigt von der Seite nach unten
  const mx = T[0] * lerp(0.92, 0.78, d) + qx * 15 * d, my = T[1] * lerp(0.92, 0.78, d) + qy * 15 * d;
  // Schnurrhaare: immer ein Büschel nach links und eins nach rechts im Bild, in jeder Blickrichtung. Von der Seite ragt das vordere Büschel über die Nasenspitze hinaus
  const haar = (von, seite, lang) => [-14, 0, 14].map((dw) => { const ww = (seite < 0 ? 180 : 0) + seite * (dw - 4 + 7 * sn), wr = ww * Math.PI / 180;
    return `<path d="M ${n1(von[0])},${n1(von[1])} l ${n1(Math.cos(wr) * lang)},${n1(Math.sin(wr) * lang)}" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`; }).join("");
  s += haar([nase[0] - 9 - 3 * d, nase[1] + 5 - 2 * d], -1, 40) + haar([nase[0] + 9 - 3 * d, nase[1] + 5 - 2 * d], 1, 40 - 8 * d);
  const m = g.mund;
  if (m.art === "auf") s += `<ellipse cx="${n1(mx)}" cy="${n1(my + 3)}" rx="${n1(5 + 2 * (m.auf ?? 1))}" ry="${n1(3 + 5 * (m.auf ?? 1))}" fill="${C.maul}" stroke="${INK}" stroke-width="3.5"/>`;
  else if (m.art === "o") s += `<ellipse cx="${n1(mx)}" cy="${n1(my + 3)}" rx="4.5" ry="5.5" fill="${C.maul}" stroke="${INK}" stroke-width="3.5"/>`;
  else if (m.art === "zahn") s += `<path d="M ${n1(mx - 5)},${n1(my - 2)} h 10 v 9 q -5,3 -10,0 Z M ${n1(mx)},${n1(my - 2)} v 9" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  else s += `<path d="M ${n1(mx - 7)},${n1(my - 1)} Q ${n1(mx)},${n1(my + 6)} ${n1(mx + 7)},${n1(my - 1)}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  return s + `<circle cx="${n1(nase[0])}" cy="${n1(nase[1])}" r="9" fill="${C.rosa}" stroke="${INK}" stroke-width="3.6"/><circle cx="${n1(nase[0] + 2.5)}" cy="${n1(nase[1] - 3)}" r="2.2" fill="#fff" opacity=".8"/>`;
}

// ------------------------------------------------------------------ Körper, Beine, Schwanz
/** Rückgrat und Umriss des Körpers: hinten dick, vorn schmaler (Birne). an(s, q): Punkt an Stelle s (0 = hinten, 1 = vorn), q = Anteil zum Bauch (+) oder Rücken (-). */
function koerperForm(p) {
  const [cx, cy] = p.koerper, a = -p.neig * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), ox = uy, oy = -ux;
  const H = [cx - ux * p.lang, cy - uy * p.lang], V = [cx + ux * p.lang, cy + uy * p.lang], hub = p.buckel * p.dick * 1.9, M = [cx + ox * hub, cy + oy * hub];
  const an = (s, q = 0) => {
    const v = 1 - s, x = v * v * H[0] + 2 * v * s * M[0] + s * s * V[0], y = v * v * H[1] + 2 * v * s * M[1] + s * s * V[1];
    let tx = 2 * v * (M[0] - H[0]) + 2 * s * (V[0] - M[0]), ty = 2 * v * (M[1] - H[1]) + 2 * s * (V[1] - M[1]); const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const hw = p.dick * Math.sqrt(Math.max(0, 1 - (2 * s - 1) ** 2)) * (1.12 - 0.26 * s);
    return [x - ty * q * hw, y + tx * q * hw];
  };
  const N = 22, oben = [], unten = [];
  for (let i = 0; i <= N; i++) { const s = (1 - Math.cos(Math.PI * i / N)) / 2; oben.push(an(s, -1)); unten.push(an(s, 1)); }
  const str = (pts) => pts.map(([x, y]) => `${n1(x)},${n1(y)}`).join(" L ");
  return { an, H, V, pfad: `M ${str(oben)} L ${str(unten.reverse())} Z`, str };
}

function bein(S, T, knie, hinten) {
  const a = ik(S, T, BEIN, BEIN, 1), b = ik(S, T, BEIN, BEIN, -1), g = (knie > 0 ? a.J[0] >= b.J[0] : a.J[0] < b.J[0]) ? a : b, E = g.E;
  return [schlauch(knick(S, g.J, E, 0.4), BEIN_DICK, BEIN_DICK - 1, -1),
    `<ellipse cx="${n1(E[0] + (hinten ? 7 : 4))}" cy="${n1(E[1] + 1)}" rx="${hinten ? 15 : 10.5}" ry="${hinten ? 8 : 7.5}" fill="${C.haut}" stroke="${INK}" stroke-width="5"/>`];
}

function schwanz(p, B) {
  const z = p.schwanz, N = 24, pts = [B], schritt = z.lang / N;
  for (let i = 1; i <= N; i++) { const s = i / N, w = (z.winkel + z.biegung * s + z.welle * s * Math.sin(TAU * (0.85 * s - z.takt))) * Math.PI / 180, q = pts[i - 1];
    pts.push([q[0] - Math.cos(w) * schritt, Math.min(STAND_Y + 2, q[1] - Math.sin(w) * schritt)]); }
  return schlauch(pts, 19, 14, 1, INK, INK) + schlauch(pts, 9.5, 5, 1, C.haut, C.hautHell);
}

// ------------------------------------------------------------------ Maus
const ANSATZ = [["VN", 0.8, 0.5], ["VF", 0.86, 0.45], ["HN", 0.22, 0.5], ["HF", 0.3, 0.45]];   // wo die Beine am Körper sitzen
const kopfMitte = (p, K) => [K.V[0] + KOPF.vor + p.kopf.dx, K.V[1] - KOPF.hoch + p.kopf.dy];
let zaehler = 0;
/** Wo der Kopf einer Pose sitzt (Grundmaße, Blick nach rechts). Für Dinge, die am Kopf hängen (Ausrufezeichen). */
export function mausKopf(p = MAUS_POSEN.stand) { const m = kopfMitte(p, koerperForm(p)); return [m[0] + p.versatz[0], m[1] + p.versatz[1]]; }
/** Wo die Schnauzenspitze einer Pose liegt (Grundmaße, ohne versatz). Dorthin greifen die Pfoten beim Knabbern und Putzen. */
export function mausSchnauze(p = MAUS_POSEN.stand) {
  const m = kopfMitte(p, koerperForm(p)), S = schnauze(p), w = p.kopf.neigung * Math.PI / 180, x = S.dir[0] * S.weit + 16, y = S.dir[1] * S.weit - 18;   // Drehpunkt des Kopfes liegt bei (-16, 18)
  return [m[0] - 16 + x * Math.cos(w) - y * Math.sin(w), m[1] + 18 + x * Math.sin(w) + y * Math.cos(w)];
}

/**
 * Liefert die Maus als SVG-Gruppe (Text).
 * opt: { pose, gesicht (Name oder Objekt), blinzeln 0..1, richtung (1 = schaut nach rechts, -1 = nach links), schatten, groesse (Faktor, sonst MAUS_GROESSE) }
 */
export function maus(opt = {}) {
  const p = opt.pose || MAUS_POSEN.stand, g = typeof opt.gesicht === "object" ? opt.gesicht : MAUS_GESICHTER[opt.gesicht || "neutral"];
  const u = "m" + (zaehler++), K = koerperForm(p), [vx, vy] = p.versatz, r = opt.richtung === -1 ? -1 : 1, [hx, hy] = kopfMitte(p, K);
  let s = `<defs>
<filter id="mwackel${u}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="mweich${u}" x="-60%" y="-160%" width="220%" height="420%"><feGaussianBlur stdDeviation="7"/></filter>
<clipPath id="mleib${u}"><path d="${K.pfad}"/></clipPath>
<radialGradient id="mlicht${u}" cx=".6" cy=".3" r=".85"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".34"/><stop offset=".45" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".8" stop-color="#5A3418" stop-opacity=".14"/><stop offset="1" stop-color="#4A2A14" stop-opacity=".36"/></radialGradient>
<linearGradient id="mbauch${u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#2B1408" stop-opacity="0"/><stop offset="1" stop-color="#2B1408" stop-opacity=".3"/></linearGradient>
</defs>`;
  const G = opt.groesse ?? MAUS_GROESSE;
  s += `<g transform="${r < 0 ? "scale(-1,1) " : ""}translate(0,${STAND_Y}) scale(${G}) translate(0,${-STAND_Y})">`;
  if (opt.schatten !== false) { const luft = Math.max(0.5, 1 - Math.max(0, -vy) / 300);
    s += `<ellipse cx="${n1(p.koerper[0] + vx + 14)}" cy="${BODEN - 6}" rx="${n1((p.lang + 44) * luft)}" ry="${n1(11 * luft)}" fill="#141024" opacity=".34" filter="url(#mweich${u})"/>`; }
  const ganz = p.dreh || vx || vy;
  if (ganz) s += `<g transform="translate(${n1(vx)},${n1(vy)}) rotate(${n1(p.dreh)} ${n1(p.koerper[0])} ${STAND_Y})">`;
  s += `<g filter="url(#mwackel${u})">`;
  s += schwanz(p, K.an(0.04, 0.15));
  const beine = Object.fromEntries(ANSATZ.map(([name, st, q]) => [name, bein(K.an(st, q), p["pfote" + name], name[0] === "V" ? p.knieV : p.knieH, name[0] === "H")]));
  const vorn = p.pfotenVorn > 0.5;
  const ganzesBein = (n) => beine[n][0] + (vorn && n[0] === "V" ? "" : beine[n][1]);
  s += ganzesBein("VF") + ganzesBein("HF") + ganzesBein("VN") + ganzesBein("HN");                // alle Beine hinter dem Körper: So kommen sie sauber aus dem Bauch
  s += `<path d="${K.pfad}" fill="${C.fell}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
  // heller Bauch mit weichem Rand, unten ein leichter Schatten
  const bauch = []; for (let i = 0; i <= 12; i++) bauch.push(K.an(0.1 + 0.88 * i / 12, 1.3));
  for (let i = 12; i >= 0; i--) bauch.push(K.an(0.1 + 0.88 * i / 12, 0.3 + 0.1 * Math.sin(i * 1.4)));
  s += `<g clip-path="url(#mleib${u})"><path d="M ${K.str(bauch)} Z" fill="${C.bauch}"/><path d="${K.pfad}" fill="url(#mbauch${u})"/></g>`;
  s += `<path d="${K.pfad}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
  s += `<g transform="translate(${n1(hx)},${n1(hy)}) rotate(${n1(p.kopf.neigung)} -16 18)">` + kopf(u, g, p, opt.blinzeln || 0) + `</g>`;
  if (vorn) {                                                             // Pfoten vor dem Kopf, dazwischen das Futter
    s += beine.VF[1];
    if (p.futter > 0.5) { const fx = (p.pfoteVN[0] + p.pfoteVF[0]) / 2 + 4, fy = (p.pfoteVN[1] + p.pfoteVF[1]) / 2 - 9;
      s += `<path d="M ${n1(fx - 15)},${n1(fy + 9)} L ${n1(fx + 15)},${n1(fy + 9)} L ${n1(fx + 13)},${n1(fy - 11)} Z" fill="${C.futter}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="${n1(fx + 6)}" cy="${n1(fy + 2)}" r="3.2" fill="${C.futterDunkel}"/>`; }
    s += beine.VN[1];
  }
  return s + `</g>` + (ganz ? `</g>` : "") + `</g>`;
}

/** Eigenständiges SVG mit durchsichtigem Hintergrund, gleicher Rahmen wie figurSVG. Fußpunkt = unten Mitte. */
export function mausSVG(opt = {}, { rand = 430, oben = 80 } = {}) {
  const W = rand * 2, H = BODEN + oben + 45;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-rand} ${-oben} ${W} ${H}" width="${W}" height="${H}">${maus(opt)}</svg>`;
}

/** Wie weit jede Pfote über die Reichweite ihres Beins hinaus läge (0 = erreichbar). Zum Prüfen neuer Posen. */
export function mausReichweite(p) {
  const K = koerperForm(p), o = {};
  for (const [name, s, q] of ANSATZ) { const S = K.an(s, q), T = p["pfote" + name]; o[name] = Math.max(0, Math.hypot(T[0] - S[0], T[1] - S[1]) - MAUS_BEIN_REICH); }
  return o;
}
/** Wie gestreckt jedes Bein ist (1 = ganz gerade), dazu die Ansatzpunkte. Zum Prüfen von Gangarten. */
export function mausStreckung(p) {
  const K = koerperForm(p), o = {};
  for (const [name, s, q] of ANSATZ) { const S = K.an(s, q), T = p["pfote" + name]; o[name] = { ansatz: S, streck: Math.hypot(T[0] - S[0], T[1] - S[1]) / MAUS_BEIN_REICH }; }
  return o;
}
