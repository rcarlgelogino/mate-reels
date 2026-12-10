// Katze als steuerbares Rig (Stil-Bibel Teil 11: Tiere).
// Gleiche Bauweise wie die Figur: Eine Katze = Pose + Gesicht, alles Zahlenwerte, also mischbar mit mischen() aus figur.js.
// Gleiche Koordinaten wie die Figur: x nach rechts, y nach unten, Pfoten stehen auf y = 1140, Boden bei 1155.
// Die Katze schaut in der Grundform nach rechts (richtung: 1). richtung: -1 spiegelt sie.
//
// Aussehen: ovaler weißer Körper mit grauem Sattel, runder ovaler Kopf mit grauer Kappe und weißer Blesse, Ohren, rosa Nase,
// Stockbeine in Konturfarbe mit weißen Pfoten, dicker grauer Schwanz mit weißer Spitze.
// Der Körper steht von der Seite, das Gesicht schaut wie bei der Figur zur Kamera und wandert mit kopf.dreh zur Seite.
import { INK, INK_HI, BODEN, ik, knick, schlauch } from "../01_figuren/figur.js";

export const FELL = { weiss: "#F6F3EC", grau: "#9AA1B2", grauHell: "#C3C8D4", grauDunkel: "#6F7689", rosa: "#F2A0B5", ohrInnen: "#F7BDCB", maul: "#7A2B3C", zunge: "#F08CA0" };
const n1 = (v) => v.toFixed(1);
const STAND_Y = 1140;                       // hier stehen die Pfoten
const BEIN = 72, BEIN_DICK = 15;            // zwei Knochen je 72: Bein reicht 143 Einheiten weit
export const KATZE_BEIN_REICH = 2 * BEIN - 0.5;
// Alle Maße unten sind Grundmaße. Gezeichnet wird die Katze um diesen Faktor größer (um den Punkt unter ihr am Boden):
// So bleibt das Gesicht neben einer 1,8 m großen Figur im Hochformat lesbar. Einzeln änderbar mit katze({ groesse }).
export const KATZE_GROESSE = 1.25;
const KOPF = { rx: 76, ry: 66, vor: 14, hoch: 76 };   // Kopfmitte liegt 14 vor und 76 über dem vorderen Körperende

// ------------------------------------------------------------------ Posen
// koerper: Mitte des Körpers. neig: Grad, + = Vorderteil hoch (Sitzen), - = Vorderteil tief (Strecken).
// lang / dick: halbe Länge und halbe Dicke des Körper-Ovals. buckel 0..1: Rücken wölbt sich nach oben.
// pfote VN/VF/HN/HF: Zielpunkte der Pfoten. V = vorn, H = hinten, N = kameranah, F = fern.
// knieV / knieH: wohin das Gelenk knickt (+1 nach vorn, -1 nach hinten).
// schwanz: winkel am Ansatz (0 = gerade nach hinten, 90 = senkrecht hoch), biegung über die Länge (+ = rollt nach oben und vorn ein),
//          welle = Ausschlag der Spitze in Grad, lang = Länge, dick = Faktor auf die Dicke.
// ohr 0..1: Ohren anlegen. zuck 0..1: das nahe Ohr zuckt kurz. fell 0..1: gesträubtes Fell an Rücken und Schwanz.
// dreh / versatz: ganze Katze drehen (um den Punkt unter dem Körper) und verschieben, für Sprünge.
export const KATZE_POSEN = {
  stand: {
    koerper: [0, 988], neig: 0, lang: 96, dick: 56, buckel: 0,
    kopf: { dx: 0, dy: 0, neigung: 0, dreh: 0.35 },
    ohr: 0, zuck: 0, fell: 0,
    pfoteVN: [56, STAND_Y], pfoteVF: [73, STAND_Y], pfoteHN: [-56, STAND_Y], pfoteHF: [-39, STAND_Y], knieV: 1, knieH: -1,
    schwanz: { winkel: 52, biegung: 58, welle: 0, lang: 190, dick: 1 },
    dreh: 0, versatz: [0, 0],
  },
};
const P = (o) => ({ ...KATZE_POSEN.stand, ...o, kopf: { ...KATZE_POSEN.stand.kopf, ...(o.kopf || {}) }, schwanz: { ...KATZE_POSEN.stand.schwanz, ...(o.schwanz || {}) } });
export const katzenPose = P;
Object.assign(KATZE_POSEN, {
  // Sitzen: Körper steil, Vorderbeine gerade, Hinterpfoten schauen vorn unter dem Bauch hervor, Schwanz liegt am Boden
  sitz: P({ koerper: [-14, 1050.5], neig: 52, lang: 94, dick: 58, pfoteVN: [46, STAND_Y], pfoteVF: [62, STAND_Y], pfoteHN: [-6, STAND_Y], pfoteHF: [10, STAND_Y], knieH: 1,
    kopf: { dreh: 0.15 }, schwanz: { winkel: 3, biegung: 62, lang: 180 } }),
  // Liegen: Bauch am Boden, Vorderpfoten vorn, Kopf liegt tief
  lieg: P({ koerper: [0, 1090], lang: 102, dick: 45, pfoteVN: [92, STAND_Y], pfoteVF: [108, STAND_Y], pfoteHN: [-34, STAND_Y], pfoteHF: [-18, STAND_Y], knieH: 1,
    kopf: { dx: 2, dy: 42, neigung: 4, dreh: 0.2 }, schwanz: { winkel: 4, biegung: 30, lang: 185 } }),
  // Lauern: tief geduckt, Kopf vorn, Schwanz flach
  lauer: P({ koerper: [-8, 1044], neig: -5, dick: 50, pfoteVN: [70, STAND_Y], pfoteVF: [88, STAND_Y], pfoteHN: [-74, STAND_Y], pfoteHF: [-56, STAND_Y],
    kopf: { dx: 12, dy: 30, dreh: 0.55 }, ohr: 0.25, schwanz: { winkel: 10, biegung: 12 } }),
  // Im Flug: lang gestreckt, Vorderpfoten voraus, Hinterpfoten nach hinten
  flug: P({ koerper: [0, 1000], neig: 10, lang: 108, dick: 50, pfoteVN: [128, 1062], pfoteVF: [142, 1050], pfoteHN: [-132, 1076], pfoteHF: [-118, 1088],
    kopf: { dx: 10, dy: 6, dreh: 0.55 }, ohr: 0.35, schwanz: { winkel: 16, biegung: 18 } }),
  // Buckel: Rücken hoch, Beine steif und eng, Fell gesträubt, Schwanz dick und steil
  buckel: P({ koerper: [0, 1020], lang: 80, dick: 54, buckel: 0.62, pfoteVN: [46, STAND_Y], pfoteVF: [60, STAND_Y], pfoteHN: [-46, STAND_Y], pfoteHF: [-32, STAND_Y],
    kopf: { dx: 4, dy: 16, dreh: 0.5 }, ohr: 1, fell: 1, schwanz: { winkel: 84, biegung: 22, dick: 1.5, lang: 180 } }),
  // Strecken: Vorderteil tief, Vorderpfoten weit voraus, Hinterteil bleibt oben
  streck: P({ koerper: [6, 1016], neig: -22, lang: 100, dick: 50, pfoteVN: [126, STAND_Y], pfoteVF: [140, STAND_Y], pfoteHN: [-62, STAND_Y], pfoteHF: [-46, STAND_Y],
    kopf: { dx: 8, dy: 34, neigung: -10, dreh: 0.45 }, schwanz: { winkel: 78, biegung: 64 } }),
});

// ------------------------------------------------------------------ Gesichter
// auge.art: punkt | froh (Bogen nach oben) | schlaf (Bogen nach unten) | gross (weißes Auge, pupille: schlitz oder rund), schau: [x, y] -1..1
// mund.art: w | auf (auf 0..1) | fauch | o | leck (Zunge)
// braue: Grad, > 0 = böse nach innen unten geneigt. rot: rosa Wangen.
export const KATZEN_GESICHTER = {
  neutral: { auge: { art: "punkt" }, mund: { art: "w" }, braue: 0, rot: true },
  froh: { auge: { art: "froh" }, mund: { art: "w" }, braue: 0, rot: true },
  schlaf: { auge: { art: "schlaf" }, mund: { art: "w" }, braue: 0, rot: true },
  miau: { auge: { art: "froh" }, mund: { art: "auf", auf: 1 }, braue: 0, rot: true },
  neugier: { auge: { art: "gross", pupille: "rund" }, mund: { art: "w" }, braue: 0, rot: true },
  schreck: { auge: { art: "gross", pupille: "schlitz" }, mund: { art: "o" }, braue: 0, rot: false },
  fauchen: { auge: { art: "gross", pupille: "schlitz" }, mund: { art: "fauch" }, braue: 24, rot: false },
  streng: { auge: { art: "punkt" }, mund: { art: "w" }, braue: 20, rot: false },
  lecken: { auge: { art: "schlaf" }, mund: { art: "leck" }, braue: 0, rot: true },
};

function auge(sd, a, zu) {
  const x = sd * 27, y = 0, [sx, sy] = a.schau ?? [0, 0];
  if (a.art === "froh") return `<path d="M ${x - 10},${y + 4} Q ${x},${y - 11} ${x + 10},${y + 4}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
  if (a.art === "schlaf" || zu > 0.75) return `<path d="M ${x - 10},${y - 1} Q ${x},${y + 8} ${x + 10},${y - 1}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
  const auf = 1 - 0.85 * zu;
  if (a.art === "gross") {
    const p = a.pupille === "rund" ? `<circle cx="${n1(x + sx * 4)}" cy="${n1(y + sy * 4)}" r="7" fill="${INK}"/><circle cx="${n1(x + sx * 4 + 2.5)}" cy="${n1(y + sy * 4 - 3)}" r="2.4" fill="#fff"/>`
      : `<ellipse cx="${n1(x + sx * 5)}" cy="${n1(y + sy * 3)}" rx="3.4" ry="${n1(10 * auf)}" fill="${INK}"/>`;
    return `<ellipse cx="${x}" cy="${y}" rx="13.5" ry="${n1(14.5 * auf)}" fill="#fff" stroke="${INK}" stroke-width="4.5"/>` + p;
  }
  return `<ellipse cx="${n1(x + sx * 4)}" cy="${n1(y + sy * 3)}" rx="8.5" ry="${n1(10 * auf)}" fill="${INK}"/>`
    + (auf > 0.5 ? `<circle cx="${n1(x + sx * 4 + 2.8)}" cy="${n1(y + sy * 3 - 3.6)}" r="2.7" fill="#fff"/>` : "");
}
function mund(m) {
  const lippe = `<path d="M 0,24 V 29 M -13,27 Q -7,37 0,29 Q 7,37 13,27" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (m.art === "auf") { const h = 3 + 9 * (m.auf ?? 1);
    return `<ellipse cx="0" cy="${n1(31 + h * 0.8)}" rx="${n1(7 + 3 * (m.auf ?? 1))}" ry="${n1(h)}" fill="${FELL.maul}" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="${n1(32 + h * 1.25)}" rx="5" ry="${n1(h * 0.42)}" fill="${FELL.zunge}"/>` + lippe; }
  if (m.art === "fauch") return `<path d="M -15,29 Q 0,24 15,29 Q 13,50 0,52 Q -13,50 -15,29 Z" fill="${FELL.maul}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`
    + `<path d="M -10,29 L -7,39 L -4,28 Z M 10,29 L 7,39 L 4,28 Z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="0" cy="46" rx="6" ry="3.6" fill="${FELL.zunge}"/>`;
  if (m.art === "o") return `<ellipse cx="0" cy="34" rx="5.5" ry="6.5" fill="${FELL.maul}" stroke="${INK}" stroke-width="4"/>`;
  if (m.art === "leck") return lippe + `<path d="M -5,31 Q -6,45 0,46 Q 6,45 5,31 Z" fill="${FELL.zunge}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
  return lippe;
}

function kopf(u, g, p, zu) {
  const d = p.kopf.dreh, R = KOPF;
  let s = "";
  // Ohren: sitzen hinter dem Kopf, wandern beim Drehen leicht gegen das Gesicht. ohr legt sie an, zuck kippt das nahe Ohr kurz
  for (const sd of [-1, 1]) {
    const kipp = (p.ohr * 46 + (sd > 0 ? p.zuck * 26 : 0)) * sd * Math.PI / 180, kurz = 1 - 0.28 * p.ohr;
    const bx = sd * 46 - d * 9, by = -44, dreh = ([x, y]) => [bx + (x * Math.cos(kipp) - y * Math.sin(kipp)), by + (x * Math.sin(kipp) + y * Math.cos(kipp))];
    const A = dreh([sd * 29, 14]), B = dreh([-sd * 27, -6]), T = dreh([sd * 14, -64 * kurz]);
    const a = dreh([sd * 17, 4]), b = dreh([-sd * 13, -6]), t = dreh([sd * 10, -44 * kurz]);
    s += `<path d="M ${n1(A[0])},${n1(A[1])} L ${n1(T[0])},${n1(T[1])} L ${n1(B[0])},${n1(B[1])} Z" fill="${FELL.grau}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`
      + `<path d="M ${n1(a[0])},${n1(a[1])} L ${n1(t[0])},${n1(t[1])} L ${n1(b[0])},${n1(b[1])} Z" fill="${FELL.ohrInnen}" stroke="${FELL.ohrInnen}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  s += `<ellipse cx="0" cy="0" rx="${R.rx + 5}" ry="${R.ry + 5}" fill="${INK}"/><ellipse cx="2.5" cy="-3" rx="${R.rx - 3}" ry="${R.ry - 2.5}" fill="${FELL.weiss}"/>`;
  // graue Kappe links und rechts, dazwischen die weiße Blesse. Dazu das Licht wie am Kopf der Figur
  s += `<g clip-path="url(#kkopf${u})"><g transform="translate(${n1(d * 24)},0)">`
    + `<path d="M -110,-90 H -9 Q -13,-50 -34,-22 Q -70,-2 -110,6 Z" fill="${FELL.grau}"/><path d="M 110,-90 H 9 Q 13,-50 34,-22 Q 70,-2 110,6 Z" fill="${FELL.grau}"/></g>`
    + `<ellipse cx="2.5" cy="-3" rx="${R.rx - 3}" ry="${R.ry - 2.5}" fill="url(#klicht${u})"/></g>`;
  s += `<g transform="translate(${n1(d * 30)},0) scale(${(1 - 0.18 * Math.abs(d)).toFixed(3)},1)">`;
  if (g.rot) s += `<ellipse cx="-45" cy="24" rx="13" ry="8" fill="${FELL.rosa}" opacity=".5"/><ellipse cx="45" cy="24" rx="13" ry="8" fill="${FELL.rosa}" opacity=".5"/>`;
  for (const sd of [-1, 1]) for (const [x, y] of [[98, 6], [103, 22], [96, 38]])   // Schnurrhaare
    s += `<path d="M ${sd * 42},${20 + (y - 22) * 0.25} L ${sd * x},${y}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>`;
  if (g.braue) for (const sd of [-1, 1]) { const w = g.braue * Math.PI / 180, c = Math.cos(w), n = Math.sin(w);
    s += `<path d="M ${n1(sd * (27 + 14 * c))},${n1(-17 - 14 * n)} L ${n1(sd * (27 - 14 * c))},${n1(-17 + 14 * n)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`; }
  s += auge(-1, g.auge, zu) + auge(1, g.auge, zu);
  s += `<path d="M -8.5,13.5 Q 0,10.5 8.5,13.5 Q 6,21.5 0,24 Q -6,21.5 -8.5,13.5 Z" fill="${FELL.rosa}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
  return s + mund(g.mund) + `</g>`;
}

// ------------------------------------------------------------------ Körper, Beine, Schwanz
/** Rückgrat und Umriss des Körpers. Liefert Punkte auf dem Rückgrat samt halber Dicke an jeder Stelle. */
function koerperForm(p) {
  const [cx, cy] = p.koerper, a = -p.neig * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), ox = uy, oy = -ux;   // u = entlang des Körpers nach vorn, o = zum Rücken
  const H = [cx - ux * p.lang, cy - uy * p.lang], V = [cx + ux * p.lang, cy + uy * p.lang], hub = p.buckel * p.dick * 1.9;
  const C = [cx + ox * hub, cy + oy * hub];
  /** Punkt an Stelle s (0 = hinten, 1 = vorn), q = Anteil der halben Dicke zum Bauch (+) oder zum Rücken (-) */
  const an = (s, q = 0) => {
    const v = 1 - s, x = v * v * H[0] + 2 * v * s * C[0] + s * s * V[0], y = v * v * H[1] + 2 * v * s * C[1] + s * s * V[1];
    let tx = 2 * v * (C[0] - H[0]) + 2 * s * (V[0] - C[0]), ty = 2 * v * (C[1] - H[1]) + 2 * s * (V[1] - C[1]); const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const hw = p.dick * Math.sqrt(Math.max(0, 1 - (2 * s - 1) ** 2));
    return [x - ty * q * hw, y + tx * q * hw];                          // Bauchseite = im Uhrzeigersinn zur Laufrichtung
  };
  const N = 22, oben = [], unten = [];
  for (let i = 0; i <= N; i++) { const s = (1 - Math.cos(Math.PI * i / N)) / 2; oben.push(an(s, -1)); unten.push(an(s, 1)); }
  const str = (pts) => pts.map(([x, y]) => `${n1(x)},${n1(y)}`).join(" L ");
  return { an, H, V, pfad: `M ${str(oben)} L ${str(unten.reverse())} Z`, str, o: [ox, oy] };
}

function bein(S, T, knie) {
  const a = ik(S, T, BEIN, BEIN, 1), b = ik(S, T, BEIN, BEIN, -1), g = (knie > 0 ? a.J[0] >= b.J[0] : a.J[0] < b.J[0]) ? a : b, E = g.E;
  return schlauch(knick(S, g.J, E, 0.4), BEIN_DICK, BEIN_DICK - 1, -1)
    + `<ellipse cx="${n1(E[0] + 6)}" cy="${n1(E[1] + 1)}" rx="15" ry="10" fill="${FELL.weiss}" stroke="${INK}" stroke-width="6"/>`;
}

function schwanz(p, B) {
  const z = p.schwanz, N = 16, pts = [B], schritt = z.lang / N;
  for (let i = 1; i <= N; i++) { const s = i / N, w = (z.winkel + z.biegung * s + z.welle * s * Math.sin(Math.PI * 0.9 * s)) * Math.PI / 180, q = pts[i - 1];
    pts.push([q[0] - Math.cos(w) * schritt, q[1] - Math.sin(w) * schritt]); }
  const d0 = 31 * z.dick * (1 + 0.35 * p.fell), d1 = 27 * z.dick * (1 + 0.45 * p.fell), spitze = pts.slice(N - 4);
  let s = schlauch(pts, d0 + 12, d1 + 12, 1, INK, INK) + schlauch(pts, d0, d1, 1, FELL.grau, FELL.grauHell)
    + schlauch(spitze, d0 + (d1 - d0) * (N - 4) / N, d1, 1, FELL.weiss, "#ffffff");
  if (p.fell > 0.05) for (let i = 2; i < N; i += 2) {                  // gesträubt: Zacken auf beiden Seiten
    const a = pts[i - 1], b = pts[i + 1], q = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, h = d0 / 2 + 3;
    for (const sd of [-1, 1]) s += `<path d="M ${n1(a[0] + sd * nx * h)},${n1(a[1] + sd * ny * h)} L ${n1(q[0] + sd * nx * (h + 15 * p.fell))},${n1(q[1] + sd * ny * (h + 15 * p.fell))} L ${n1(b[0] + sd * nx * h)},${n1(b[1] + sd * ny * h)} Z" fill="${FELL.grau}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  }
  return s;
}

// ------------------------------------------------------------------ Katze
let zaehler = 0;
/** Wo der Kopf einer Pose sitzt (Grundmaße, Blick nach rechts). Für Dinge, die am Kopf hängen (z, Ausrufezeichen). */
export function katzenKopf(p = KATZE_POSEN.stand) { const K = koerperForm(p); return [K.V[0] + KOPF.vor + p.kopf.dx + p.versatz[0], K.V[1] - KOPF.hoch + p.kopf.dy + p.versatz[1]]; }

/**
 * Liefert die Katze als SVG-Gruppe (Text).
 * opt: { pose, gesicht (Name oder Objekt), blinzeln 0..1, richtung (1 = schaut nach rechts, -1 = nach links), schatten, groesse (Faktor, sonst KATZE_GROESSE) }
 */
export function katze(opt = {}) {
  const p = opt.pose || KATZE_POSEN.stand, g = typeof opt.gesicht === "object" ? opt.gesicht : KATZEN_GESICHTER[opt.gesicht || "neutral"];
  const u = "k" + (zaehler++), K = koerperForm(p), [vx, vy] = p.versatz, r = opt.richtung === -1 ? -1 : 1;
  const hx = K.V[0] + KOPF.vor + p.kopf.dx, hy = K.V[1] - KOPF.hoch + p.kopf.dy;
  let s = `<defs>
<filter id="kwackel${u}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="kweich${u}" x="-60%" y="-160%" width="220%" height="420%"><feGaussianBlur stdDeviation="9"/></filter>
<clipPath id="kleib${u}"><path d="${K.pfad}"/></clipPath>
<clipPath id="kkopf${u}"><ellipse cx="2.5" cy="-3" rx="${KOPF.rx - 3}" ry="${KOPF.ry - 2.5}"/></clipPath>
<radialGradient id="klicht${u}" cx=".64" cy=".32" r=".8"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".5"/><stop offset=".45" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".8" stop-color="#7C86A8" stop-opacity=".18"/><stop offset="1" stop-color="#5B6488" stop-opacity=".45"/></radialGradient>
<linearGradient id="kbauch${u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#1B1030" stop-opacity="0"/><stop offset="1" stop-color="#1B1030" stop-opacity=".34"/></linearGradient>
</defs>`;
  const G = opt.groesse ?? KATZE_GROESSE;
  s += `<g transform="${r < 0 ? "scale(-1,1) " : ""}translate(0,${STAND_Y}) scale(${G}) translate(0,${-STAND_Y})">`;
  if (opt.schatten !== false) { const luft = Math.max(0.5, 1 - Math.max(0, -vy) / 420);
    s += `<ellipse cx="${n1(p.koerper[0] + vx + 16)}" cy="${BODEN - 5}" rx="${n1((p.lang + 62) * luft)}" ry="${n1(15 * luft)}" fill="#141024" opacity=".36" filter="url(#kweich${u})"/>`; }
  const ganz = p.dreh || vx || vy;
  if (ganz) s += `<g transform="translate(${n1(vx)},${n1(vy)}) rotate(${n1(p.dreh)} ${n1(p.koerper[0])} ${STAND_Y})">`;
  s += `<g filter="url(#kwackel${u})">`;
  s += schwanz(p, K.an(0.07, -0.25));
  // Beine: die fernen zuerst, alle hinter dem Körper. So kommen sie sauber aus dem Bauch
  s += bein(K.an(0.86, 0.4), p.pfoteVF, p.knieV) + bein(K.an(0.3, 0.4), p.pfoteHF, p.knieH) + bein(K.an(0.78, 0.45), p.pfoteVN, p.knieV) + bein(K.an(0.22, 0.45), p.pfoteHN, p.knieH);
  if (p.fell > 0.05) for (let i = 0; i < 6; i++) {                     // gesträubtes Fell: Zacken auf dem Rücken
    const s0 = 0.16 + i * 0.105, A = K.an(s0, -0.9), M = K.an(s0 + 0.05, -1), Bp = K.an(s0 + 0.1, -0.9), h = 20 * p.fell, l = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) || 1;
    s += `<path d="M ${n1(A[0])},${n1(A[1])} L ${n1(M[0] + (Bp[1] - A[1]) / l * h)},${n1(M[1] - (Bp[0] - A[0]) / l * h)} L ${n1(Bp[0])},${n1(Bp[1])} Z" fill="${FELL.grau}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
  }
  s += `<path d="${K.pfad}" fill="${FELL.weiss}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
  // grauer Sattel auf dem Rücken mit welligem Rand, Bauch und Brust bleiben weiß. Unten ein weicher Schatten
  const sattel = []; for (let i = 0; i <= 12; i++) sattel.push(K.an(0.03 + 0.6 * i / 12, -1.3));
  for (let i = 12; i >= 0; i--) sattel.push(K.an(0.03 + 0.6 * i / 12, -0.12 + 0.22 * Math.sin(i * 1.9)));
  s += `<g clip-path="url(#kleib${u})"><path d="M ${K.str(sattel)} Z" fill="${FELL.grau}"/><path d="${K.pfad}" fill="url(#kbauch${u})"/></g>`;
  s += `<path d="${K.pfad}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
  s += `<g transform="translate(${n1(hx)},${n1(hy)}) rotate(${n1(p.kopf.neigung)} 0 46)">` + kopf(u, g, p, opt.blinzeln || 0) + `</g>`;
  return s + `</g>` + (ganz ? `</g>` : "") + `</g>`;
}

/** Eigenständiges SVG mit durchsichtigem Hintergrund, gleicher Rahmen wie figurSVG. Fußpunkt = unten Mitte. */
export function katzeSVG(opt = {}, { rand = 430, oben = 80 } = {}) {
  const W = rand * 2, H = BODEN + oben + 45;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-rand} ${-oben} ${W} ${H}" width="${W}" height="${H}">${katze(opt)}</svg>`;
}

const ANSATZ = [["VN", 0.78, 0.45], ["VF", 0.86, 0.4], ["HN", 0.22, 0.45], ["HF", 0.3, 0.4]];   // wo die Beine am Körper sitzen (Stelle am Rückgrat, Anteil zum Bauch)
/** Wie weit jede Pfote über die Reichweite ihres Beins hinaus läge (0 = erreichbar). Zum Prüfen neuer Posen. */
export function katzeReichweite(p) {
  const K = koerperForm(p), o = {};
  for (const [name, s, q] of ANSATZ) { const S = K.an(s, q), T = p["pfote" + name]; o[name] = Math.max(0, Math.hypot(T[0] - S[0], T[1] - S[1]) - KATZE_BEIN_REICH); }
  return o;
}
/** Wie gestreckt jedes Bein ist: 1 = ganz gerade, 0.5 = stark geknickt. Dazu die Ansatzpunkte. Zum Prüfen von Gangarten. */
export function katzeStreckung(p) {
  const K = koerperForm(p), o = {};
  for (const [name, s, q] of ANSATZ) { const S = K.an(s, q), T = p["pfote" + name]; o[name] = { ansatz: S, streck: Math.hypot(T[0] - S[0], T[1] - S[1]) / KATZE_BEIN_REICH }; }
  return o;
}
