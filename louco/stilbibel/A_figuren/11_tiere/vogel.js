// Vogel als steuerbares Rig (Stil-Bibel Teil 11: Tiere).
// Gleiche Bauweise wie Katze und Maus: Ein Vogel = Pose + Gesicht, alles Zahlenwerte, also mischbar mit mischen() aus figur.js.
// Gleiche Koordinaten: x nach rechts, y nach unten, Füße stehen auf y = 1140, Boden bei 1155. Grundform schaut nach rechts, richtung: -1 spiegelt.
//
// Aussehen: runder Körper in Rot mit hellem Bauch, runder Kopf, kurzer gelber Schnabel, ein Flügel in dunklerem Rot, kurzer Schwanz,
// zwei dünne Stockbeine in Konturfarbe mit drei Zehen. Immer von der Seite. Nur der Kopf dreht sich:
// kopf.dreh 1 = schaut nach vorn, 0 = zur Kamera (zwei Augen), -1 = nach hinten.
import { INK, BODEN, ik, knick, schlauch } from "../01_figuren/figur.js";

export const VOGEL_FARBEN = { feder: "#E4573F", federHell: "#F0806A", fluegel: "#B93A2E", fluegelHell: "#D2503F", fluegelFern: "#8E2B24", bauch: "#F8EBD3", schnabel: "#F6A91E", schnabelDunkel: "#D8860F", maul: "#7A2B3C", rosa: "#F7B0A8" };
const C = VOGEL_FARBEN, n1 = (v) => v.toFixed(1), lerp = (a, b, t) => a + (b - a) * t;
const STAND_Y = 1140;                       // hier stehen die Füße
const BEIN = 22, BEIN_DICK = 7.5;           // zwei Knochen je 22: Bein reicht 43 Einheiten weit
export const VOGEL_BEIN_REICH = 2 * BEIN - 0.5;
// Alle Maße unten sind Grundmaße. Gezeichnet wird der Vogel um diesen Faktor größer (um den Punkt unter ihm am Boden).
// Er ist damit viel größer als ein echter Singvogel (etwas kleiner als die Maus): So bleibt er im Hochformat lesbar. Einzeln änderbar mit vogel({ groesse }).
export const VOGEL_GROESSE = 1.15;
const KOPF = { r: 38, vor: 36, hoch: 38 };  // Kopfmitte: 36 entlang des Körpers nach vorn, 38 zum Rücken hin

// ------------------------------------------------------------------ Posen
// koerper: Mitte des Körpers. neig: Grad, + = Brust hoch. lang / dick: halbe Länge und halbe Dicke. plus 0..1: aufgeplustert.
// kopf: dx / dy verschieben ihn, neigung kippt ihn (+ = Schnabel nach unten), dreh 1 = nach vorn, 0 = zur Kamera, -1 = nach hinten. schnabel 0..1: offen.
// fluegel: offen 0 = angelegt, 1 = ausgebreitet. winkel = wohin der offene Flügel zeigt (90 = senkrecht hoch, -90 = senkrecht runter),
//          lang = wie lang er dabei erscheint (in der Mitte des Schlags zeigt er zur Kamera und wirkt kurz), breit = Tiefe an der Wurzel.
// fussN / fussF: Zielpunkte der Füße (nah, fern). bein 0..1: Länge der Beine, im Flug angezogen. zehen 0..1: Zehen gespreizt.
// schwanz: winkel (+ = hoch), faecher 0..1 = gespreizt (zum Bremsen), lang.
export const VOGEL_POSEN = {
  stand: {
    koerper: [0, 1072], neig: 24, lang: 56, dick: 44, plus: 0,
    kopf: { dx: 0, dy: 0, neigung: 0, dreh: 1 }, schnabel: 0,
    fluegel: { offen: 0, winkel: 60, lang: 110, breit: 58 },
    fussN: [2, STAND_Y], fussF: [15, STAND_Y], bein: 1, zehen: 1,
    schwanz: { winkel: -8, faecher: 0, lang: 54 },
    dreh: 0, versatz: [0, 0],
  },
};
const P = (o) => ({ ...VOGEL_POSEN.stand, ...o, kopf: { ...VOGEL_POSEN.stand.kopf, ...(o.kopf || {}) }, fluegel: { ...VOGEL_POSEN.stand.fluegel, ...(o.fluegel || {}) }, schwanz: { ...VOGEL_POSEN.stand.schwanz, ...(o.schwanz || {}) } });
export const vogelPose = P;
Object.assign(VOGEL_POSEN, {
  // Sitzen: tief über den Füßen, aufgeplustert, Kopf eingezogen. So sitzt er auf einer Kante oder einem Ast
  sitz: P({ koerper: [-4, 1092], neig: 16, plus: 0.8, kopf: { dx: -4, dy: 6 }, fussN: [0, STAND_Y], fussF: [12, STAND_Y], schwanz: { winkel: -22 } }),
  // Ducken: Beine gebeugt, Körper flach, Flügel leicht gelöst. Die Haltung vor dem Abheben
  duck: P({ koerper: [-2, 1094], neig: 6, kopf: { dx: 2, dy: 6 }, fluegel: { offen: 0.2, winkel: 30, lang: 80 }, schwanz: { winkel: 4 } }),
  // Picken: Brust tief, Schwanz hoch, Schnabel am Boden
  pick: P({ koerper: [10, 1084], neig: -30, kopf: { dx: 6, dy: 14, neigung: 52 }, schwanz: { winkel: 16 } }),
  // Flug, Flügel oben: Beginn des Abschlags
  flugHoch: P({ koerper: [0, 1030], neig: 10, fluegel: { offen: 1, winkel: 78, lang: 122, breit: 62 }, fussN: [-22, 1084], fussF: [-12, 1082], bein: 0.5, zehen: 0.3, kopf: { dx: 4, dy: 4 }, schwanz: { winkel: -4, faecher: 0.3 } }),
  // Flug, Flügel unten: Ende des Abschlags
  flugTief: P({ koerper: [0, 1030], neig: 10, fluegel: { offen: 1, winkel: -68, lang: 112, breit: 62 }, fussN: [-22, 1084], fussF: [-12, 1082], bein: 0.5, zehen: 0.3, kopf: { dx: 4, dy: 4 }, schwanz: { winkel: 4, faecher: 0.3 } }),
  // Landung: Körper steil, Flügel hoch und breit, Schwanz gefächert nach unten, Füße voraus
  landung: P({ koerper: [-8, 1060], neig: 52, fluegel: { offen: 1, winkel: 62, lang: 124, breit: 66 }, fussN: [22, 1126], fussF: [34, 1120], kopf: { dx: 14, dy: -12, neigung: 8 }, schwanz: { winkel: -34, faecher: 1 } }),
});

// ------------------------------------------------------------------ Gesichter
// auge.art: punkt | froh | schlaf | gross. braue: Grad, > 0 = böse. rot: rosa Wange.
export const VOGEL_GESICHTER = {
  neutral: { auge: { art: "punkt" }, braue: 0, rot: true },
  froh: { auge: { art: "froh" }, braue: 0, rot: true },
  schlaf: { auge: { art: "schlaf" }, braue: 0, rot: true },
  wach: { auge: { art: "gross" }, braue: 0, rot: true },
  schreck: { auge: { art: "gross", klein: true }, braue: 0, rot: false },
  streng: { auge: { art: "punkt" }, braue: 22, rot: false },
};

function auge(x, y, a, zu) {
  if (a.art === "froh") return `<path d="M ${n1(x - 8)},${n1(y + 4)} Q ${n1(x)},${n1(y - 9)} ${n1(x + 8)},${n1(y + 4)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  if (a.art === "schlaf" || zu > 0.75) return `<path d="M ${n1(x - 8)},${n1(y - 1)} Q ${n1(x)},${n1(y + 7)} ${n1(x + 8)},${n1(y - 1)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  const auf = 1 - 0.85 * zu;
  if (a.art === "gross") return `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="11.5" ry="${n1(12.5 * auf)}" fill="#fff" stroke="${INK}" stroke-width="4.5"/><circle cx="${n1(x + 1.5)}" cy="${n1(y)}" r="${a.klein ? 4 : 6.5}" fill="${INK}"/>`
    + (a.klein ? "" : `<circle cx="${n1(x + 3.8)}" cy="${n1(y - 3)}" r="2.2" fill="#fff"/>`);
  return `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="7.5" ry="${n1(9 * auf)}" fill="${INK}"/>` + (auf > 0.5 ? `<circle cx="${n1(x + 2.5)}" cy="${n1(y - 3.2)}" r="2.5" fill="#fff"/>` : "");
}

/** Kopf-Innenleben (Augen, Wange, Schnabel) in Kopf-Koordinaten. Der Kopfkreis selbst wird mit dem Körper zusammen gezeichnet. */
function gesicht(g, p, zu) {
  const d = Math.max(-1, Math.min(1, p.kopf.dreh)), v = d < 0 ? -1 : 1, k = Math.abs(d), R = KOPF.r, auf = p.schnabel || 0;
  let s = "";
  if (g.rot) s += `<ellipse cx="${n1(v * lerp(-21, 6, k))}" cy="13" rx="9.5" ry="6.5" fill="${C.rosa}" opacity=".7"/>` + (k < 0.9 ? `<ellipse cx="${n1(v * lerp(21, 30, k))}" cy="13" rx="${n1(9.5 * (1 - k))}" ry="6.5" fill="${C.rosa}" opacity=".7"/>` : "");
  const ax = v * lerp(-15, 11, k), bx = v * lerp(15, 11, k);
  s += auge(ax, -5, g.auge, zu) + (k < 0.97 ? auge(bx, -5, g.auge, zu) : "");
  if (g.braue) for (const x of k < 0.97 ? [ax, bx] : [ax]) { const sd = x * v < 6 && k < 0.6 ? -1 : 1, w = g.braue * Math.PI / 180;
    s += `<path d="M ${n1(x - v * sd * 10)},${n1(-17 - 10 * Math.sin(w))} L ${n1(x + v * sd * 10)},${n1(-17 + 10 * Math.sin(w))}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`; }
  // Schnabel: von der Seite ein spitzes Dreieck nach vorn, von vorn ein kleines Dreieck nach unten. Offen klappen Ober- und Unterschnabel auseinander
  const pt = (seite, vorn) => [v * lerp(vorn[0], seite[0], k), lerp(vorn[1], seite[1], k)];
  const dreh = ([x, y], grad) => { const gx = v * lerp(0, R - 8, k), gy = lerp(8, 6, k), w = v * grad * Math.PI / 180, c = Math.cos(w), sn = Math.sin(w); return [gx + (x - gx) * c - (y - gy) * sn, gy + (x - gx) * sn + (y - gy) * c]; };
  const oA = pt([R - 9, -6], [-10, 5]), oB = pt([R - 9, 8], [10, 5]), oT = dreh(pt([R + 25, 7], [0, 17]), -12 * auf * k), uA = pt([R - 10, 6], [-7, 7]), uB = pt([R - 12, 15], [7, 7]), uT = dreh(pt([R + 17, 9], [0, 15 + 9 * auf * (1 - k)]), 26 * auf * k);
  const drei = (a, b, c, f) => `<path d="M ${n1(a[0])},${n1(a[1])} L ${n1(c[0])},${n1(c[1])} L ${n1(b[0])},${n1(b[1])} Z" fill="${f}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`;
  if (auf > 0.05) s += drei(uA, uB, [(oT[0] + uT[0]) / 2 - v * 10 * k, (oT[1] + uT[1]) / 2], C.maul);
  return s + drei(uA, uB, uT, C.schnabelDunkel) + drei(oA, oB, oT, C.schnabel);
}

// ------------------------------------------------------------------ Körper, Flügel, Schwanz, Beine
/** Achsen und Umriss des Körpers: vorn die dicke Brust, nach hinten schmaler. an(s, q): Punkt an Stelle s (0 = hinten, 1 = vorn), q = Anteil zum Bauch (+) oder Rücken (-). */
function koerperForm(p) {
  const [cx, cy] = p.koerper, a = -p.neig * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], o = [u[1], -u[0]], dick = p.dick * (1 + 0.16 * p.plus), lang = p.lang * (1 + 0.04 * p.plus);
  const an = (s, q = 0) => { const l = (2 * s - 1) * lang, hw = dick * Math.sqrt(Math.max(0, 1 - (2 * s - 1) ** 2)) * (0.8 + 0.34 * s); return [cx + u[0] * l - o[0] * q * hw, cy + u[1] * l - o[1] * q * hw]; };
  const N = 22, oben = [], unten = [];
  for (let i = 0; i <= N; i++) { const s = (1 - Math.cos(Math.PI * i / N)) / 2; oben.push(an(s, -1)); unten.push(an(s, 1)); }
  const str = (pts) => pts.map(([x, y]) => `${n1(x)},${n1(y)}`).join(" L ");
  return { an, u, o, dick, lang, pfad: `M ${str(oben)} L ${str(unten.reverse())} Z`, str, kopf: [cx + u[0] * KOPF.vor + o[0] * KOPF.hoch * (1 + 0.1 * p.plus) + p.kopf.dx, cy + u[1] * KOPF.vor + o[1] * KOPF.hoch * (1 + 0.1 * p.plus) + p.kopf.dy] };
}

/** Ein Flügel. W = Wurzel (vordere Kante am Körper). Die vordere Kante bleibt immer vorn, die Federn zeigen nach hinten. */
function fluegel(K, p, W, fern) {
  const f = p.fluegel, k = Math.max(0, Math.min(1, f.offen)), e = f.winkel * Math.PI / 180, { u, o } = K;
  const zu = [-u[0] * 80 - o[0] * 10, -u[1] * 80 - o[1] * 10];                                  // angelegt: liegt am Körper und zeigt zum Schwanz
  const auf = [o[0] * Math.sin(e) * f.lang - u[0] * (0.2 * f.lang + 12), o[1] * Math.sin(e) * f.lang - u[1] * (0.2 * f.lang + 12)];
  const T = [W[0] + lerp(zu[0], auf[0], k), W[1] + lerp(zu[1], auf[1], k)], tiefe = lerp(34, f.breit, k), H = [W[0] - u[0] * tiefe - o[0] * 6 * (1 - k), W[1] - u[1] * tiefe - o[1] * 6 * (1 - k)];
  const sx = T[0] - W[0], sy = T[1] - W[1], l = Math.hypot(sx, sy) || 1, bug = 0.14 * l * k, V1 = [(W[0] + T[0]) / 2 + u[0] * bug, (W[1] + T[1]) / 2 + u[1] * bug];
  // hintere Kante: drei Federbögen von der Spitze zurück zur Wurzel
  const Q = (t) => { const c = [(T[0] + H[0]) / 2 - u[0] * tiefe * 0.3 * k + sx * 0.1, (T[1] + H[1]) / 2 - u[1] * tiefe * 0.3 * k + sy * 0.1], w = 1 - t; return [w * w * T[0] + 2 * w * t * c[0] + t * t * H[0], w * w * T[1] + 2 * w * t * c[1] + t * t * H[1]]; };
  const mx = (W[0] + T[0] + H[0]) / 3, my = (W[1] + T[1] + H[1]) / 3;
  let d = `M ${n1(W[0])},${n1(W[1])} Q ${n1(V1[0])},${n1(V1[1])} ${n1(T[0])},${n1(T[1])}`, striche = "";
  for (let i = 0; i < 3; i++) { const A = Q(i / 3), B = Q((i + 1) / 3), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], r = Math.hypot(M[0] - mx, M[1] - my) || 1, raus = 5 + 8 * k;
    d += ` Q ${n1(M[0] + (M[0] - mx) / r * raus)},${n1(M[1] + (M[1] - my) / r * raus)} ${n1(B[0])},${n1(B[1])}`;
    if (i < 2 && !fern) striche += `<path d="M ${n1(B[0])},${n1(B[1])} L ${n1(lerp(B[0], W[0], 0.45))},${n1(lerp(B[1], W[1], 0.45))}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>`; }
  return `<path d="${d} Z" fill="${fern ? C.fluegelFern : C.fluegel}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`
    + (fern ? "" : `<path d="M ${n1(W[0])},${n1(W[1])} Q ${n1(V1[0])},${n1(V1[1])} ${n1(T[0])},${n1(T[1])}" fill="none" stroke="${C.fluegelHell}" stroke-width="5" stroke-linecap="round" transform="translate(${n1(-u[0] * 7 * 1)},${n1(-u[1] * 7)})" opacity=".8"/>`) + striche;
}

function schwanz(K, p) {
  const z = p.schwanz, w = z.winkel * Math.PI / 180, { u, o } = K, B = K.an(0.06, -0.1);
  const r = [-u[0] * Math.cos(w) + o[0] * Math.sin(w), -u[1] * Math.cos(w) + o[1] * Math.sin(w)], q = [-r[1], r[0]], b0 = 10, b1 = 13 + 17 * z.faecher, E = [B[0] + r[0] * z.lang, B[1] + r[1] * z.lang];
  const pt = (c, sd, b) => `${n1(c[0] + q[0] * sd * b)},${n1(c[1] + q[1] * sd * b)}`, sp = [E[0] + r[0] * 9, E[1] + r[1] * 9];
  let s = `<path d="M ${pt(B, 1, b0)} L ${pt(E, 1, b1)} Q ${pt(sp, 0.5, b1)} ${pt(E, 0, 0)} Q ${pt(sp, -0.5, b1)} ${pt(E, -1, b1)} L ${pt(B, -1, b0)} Z" fill="${C.fluegel}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`;
  return s + `<path d="M ${pt(E, 0, 0)} L ${n1(lerp(E[0], B[0], 0.55))},${n1(lerp(E[1], B[1], 0.55))}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>`;
}

function bein(S, T, p) {
  const L = BEIN * (0.3 + 0.7 * p.bein), a = ik(S, T, L, L, 1), b = ik(S, T, L, L, -1), g = a.J[0] < b.J[0] ? a : b, E = g.E, z = (8 + 8 * p.zehen) * (0.5 + 0.5 * p.bein);   // das Gelenk knickt nach hinten
  const zeh = (dx, dy) => `<path d="M ${n1(E[0])},${n1(E[1])} l ${n1(dx)},${n1(dy)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  return schlauch(knick(S, g.J, E, 0.3), BEIN_DICK, BEIN_DICK - 0.5, -1) + zeh(z, 1) + zeh(z * 0.82, -5 * p.zehen - 1) + zeh(-z * 0.6, 1);
}

// ------------------------------------------------------------------ Vogel
const HUEFTE = [["N", 0.44, 0.9], ["F", 0.54, 0.86]];                    // wo die Beine am Körper sitzen
let zaehler = 0;
/** Wo der Kopf einer Pose sitzt (Grundmaße, Blick nach rechts). Für Dinge, die am Kopf hängen (Noten, Ausrufezeichen). */
export function vogelKopf(p = VOGEL_POSEN.stand) { const m = koerperForm(p).kopf; return [m[0] + p.versatz[0], m[1] + p.versatz[1]]; }
/** Wo die Beine am Körper sitzen (Grundmaße, ohne versatz): { N: [x, y], F: [x, y] }. Damit lassen sich die Füße im Flug an den Bauch legen. */
export function vogelHuefte(p = VOGEL_POSEN.stand) { const K = koerperForm(p); return Object.fromEntries(HUEFTE.map(([n, s, q]) => [n, K.an(s, q)])); }

/**
 * Liefert den Vogel als SVG-Gruppe (Text).
 * opt: { pose, gesicht (Name oder Objekt), blinzeln 0..1, richtung (1 = schaut nach rechts, -1 = nach links), schatten, groesse (Faktor, sonst VOGEL_GROESSE) }
 */
export function vogel(opt = {}) {
  const p = opt.pose || VOGEL_POSEN.stand, g = typeof opt.gesicht === "object" ? opt.gesicht : VOGEL_GESICHTER[opt.gesicht || "neutral"];
  const u = "v" + (zaehler++), K = koerperForm(p), [vx, vy] = p.versatz, r = opt.richtung === -1 ? -1 : 1, [hx, hy] = K.kopf, R = KOPF.r;
  let s = `<defs>
<filter id="vwackel${u}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="vweich${u}" x="-60%" y="-160%" width="220%" height="420%"><feGaussianBlur stdDeviation="7"/></filter>
<clipPath id="vleib${u}"><path d="${K.pfad}"/><circle cx="${n1(hx)}" cy="${n1(hy)}" r="${R}"/></clipPath>
<radialGradient id="vlicht${u}" cx=".62" cy=".3" r=".85"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".3"/><stop offset=".45" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".8" stop-color="#5A1410" stop-opacity=".12"/><stop offset="1" stop-color="#4A100C" stop-opacity=".34"/></radialGradient>
<linearGradient id="vbauch${u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#2B0808" stop-opacity="0"/><stop offset="1" stop-color="#2B0808" stop-opacity=".28"/></linearGradient>
</defs>`;
  const G = opt.groesse ?? VOGEL_GROESSE;
  s += `<g transform="${r < 0 ? "scale(-1,1) " : ""}translate(0,${STAND_Y}) scale(${G}) translate(0,${-STAND_Y})">`;
  if (opt.schatten !== false) { const hoch = STAND_Y - Math.max(p.fussN[1], p.fussF[1]) - vy, luft = Math.max(0.35, 1 - Math.max(0, hoch) / 420);
    s += `<ellipse cx="${n1(p.koerper[0] + vx + 8)}" cy="${BODEN - 6}" rx="${n1((p.lang + 26) * luft)}" ry="${n1(10 * luft)}" fill="#141024" opacity="${(0.34 * luft).toFixed(2)}" filter="url(#vweich${u})"/>`; }
  const ganz = p.dreh || vx || vy;
  if (ganz) s += `<g transform="translate(${n1(vx)},${n1(vy)}) rotate(${n1(p.dreh)} ${n1(p.koerper[0])} ${n1(p.koerper[1])})">`;
  s += `<g filter="url(#vwackel${u})">`;
  const offen = p.fluegel.offen > 0.3, W = K.an(0.66, -0.42);
  if (offen) s += fluegel(K, p, [W[0] + K.u[0] * 9 - K.o[0] * 2, W[1] + K.u[1] * 9 - K.o[1] * 2], true);     // der ferne Flügel schaut hinter dem Körper hervor
  s += schwanz(K, p);
  for (const [n, st, q] of [...HUEFTE].reverse()) s += bein(K.an(st, q), p["fuss" + n], p);
  // Körper und Kopf als eine Form: erst die Kontur von beiden, dann die Füllung von beiden. So gibt es zwischen Kopf und Körper keinen Strich
  s += `<path d="${K.pfad}" fill="${INK}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><circle cx="${n1(hx)}" cy="${n1(hy)}" r="${R + 5}" fill="${INK}"/>`;
  s += `<path d="${K.pfad}" fill="${C.feder}"/><circle cx="${n1(hx)}" cy="${n1(hy)}" r="${R}" fill="${C.feder}"/>`;
  const bauch = []; for (let i = 0; i <= 12; i++) bauch.push(K.an(0.12 + 0.86 * i / 12, 1.3));
  for (let i = 12; i >= 0; i--) bauch.push(K.an(0.12 + 0.86 * i / 12, 0.18 + 0.1 * Math.sin(i * 1.3)));
  s += `<g clip-path="url(#vleib${u})"><clipPath id="vnurleib${u}"><path d="${K.pfad}"/></clipPath><path d="M ${K.str(bauch)} Z" fill="${C.bauch}" clip-path="url(#vnurleib${u})"/><path d="${K.pfad}" fill="url(#vbauch${u})"/>`
    + `<circle cx="${n1(hx)}" cy="${n1(hy)}" r="${R}" fill="url(#vlicht${u})"/></g>`;
  s += `<g transform="translate(${n1(hx)},${n1(hy)}) rotate(${n1(p.kopf.neigung)})">` + gesicht(g, p, opt.blinzeln || 0) + `</g>`;
  s += fluegel(K, p, W, false);
  return s + `</g>` + (ganz ? `</g>` : "") + `</g>`;
}

/** Eigenständiges SVG mit durchsichtigem Hintergrund, gleicher Rahmen wie figurSVG. Fußpunkt = unten Mitte. */
export function vogelSVG(opt = {}, { rand = 430, oben = 80 } = {}) {
  const W = rand * 2, H = BODEN + oben + 45;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-rand} ${-oben} ${W} ${H}" width="${W}" height="${H}">${vogel(opt)}</svg>`;
}

/** Wie weit jeder Fuß über die Reichweite seines Beins hinaus läge (0 = erreichbar). Zum Prüfen neuer Posen. */
export function vogelReichweite(p) {
  const K = koerperForm(p), o = {}, reich = 2 * BEIN * (0.3 + 0.7 * p.bein) - 0.5;
  for (const [n, s, q] of HUEFTE) { const S = K.an(s, q), T = p["fuss" + n]; o[n] = Math.max(0, Math.hypot(T[0] - S[0], T[1] - S[1]) - reich); }
  return o;
}
