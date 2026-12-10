// Sammelordner sammelordner/ubahn02: kleine Dinge und Kleidung für „Streit in der U-Bahn“.
// Requisiten wie in B_dinge/04_objekte/objekte.js: Ursprung = Greifpunkt, +Y = Arbeitsende. Maße in Metern, leicht überzeichnet, damit sie im Hochformat lesbar bleiben.
// Alle Aufdrucke sind erfunden, es gibt keine echten Marken.
import { THREE, PI, mat, lack, teil, gruppe, kasten, walze, ring, drehteil, rechteck, rundeck, platte, kissen, bild, tafel, SCHRIFT } from "./bau.js";

const T = {}, einmal = (name, bau) => (T[name] ??= bau());
function geruest() { const g = new THREE.Group(), k = new THREE.Group(), i = new THREE.Group(); g.add(k); k.add(i);
  g.userData.rolle = (grad) => { i.rotation.y = grad * PI / 180; }; g.userData.kippe = (grad) => { k.rotation.x = -grad * PI / 180; }; return [g, i]; }

// ------------------------------------------------------------------ Bierdose
const dosenBild = () => einmal("dose", () => bild(512, 256, (x, b, h) => {
  x.fillStyle = "#1f7a43"; x.fillRect(0, 0, b, h); x.fillStyle = "#17603a"; for (let i = 0; i < b; i += 16) x.fillRect(i, 0, 5, h);                          // feine Längsstreifen
  x.fillStyle = "#e9c24a"; x.fillRect(0, 26, b, 9); x.fillRect(0, h - 36, b, 9);
  for (const m of [128, 384]) { x.fillStyle = "#f6f1df"; x.beginPath(); x.ellipse(m, h / 2, 88, 66, 0, 0, 2 * PI); x.fill(); x.strokeStyle = "#e9c24a"; x.lineWidth = 7; x.stroke();
    x.fillStyle = "#17603a"; x.font = `900 58px ${SCHRIFT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("BIER", m, h / 2 - 6); x.font = `800 22px ${SCHRIFT}`; x.fillStyle = "#b5482c"; x.fillText("extra kalt", m, h / 2 + 40);
    x.fillStyle = "#e9c24a"; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(m + d * 66, h / 2 - 44, 9, 15, d * 0.5, 0, 2 * PI); x.fill(); } }                   // zwei Hopfenblätter
}));
/** Dose allein (ohne Griffgerüst), Boden auf y = 0. offen = Lasche hochgeklappt, Öffnung sichtbar. */
export function dose(offen = false) {
  const g = new THREE.Group(), alu = lack(0xc9ced6, { metalness: 0.75, roughness: 0.28 }), r = 0.041, h = 0.17;
  drehteil(g, [[0, 0.006], [0.024, 0.004], [0.03, 0], [0.036, 0.004], [r, 0.014], [r, h - 0.02], [0.037, h - 0.008], [0.033, h - 0.002], [0.033, h], [0.0305, h], [0.03, h - 0.005], [0, h - 0.005]], [0, 0, 0], alu, 24);
  const m = teil(g, new THREE.CylinderGeometry(r + 0.0006, r + 0.0006, h - 0.04, 28, 1, true), mat(0xffffff, { map: dosenBild(), roughness: 0.42, metalness: 0.25 }), [0, h / 2 - 0.003, 0], false); m.rotation.y = PI / 2;
  // Deckel: Lasche mit Niet, Öffnung
  const oben = gruppe(g, [0, h - 0.0045, 0]); walze(oben, [0.004, 0.004, 0.003, 8], [0, 0, 0], alu, "y", false);
  const lasche = gruppe(oben, [0, 0.002, 0]); kissen(lasche, [0.013, 0.0016, 0.024], [0, 0, -0.008], 0.004, alu, false); if (offen) lasche.rotation.x = 0.5;
  const loch = walze(oben, [0.0085, 0.0085, 0.0012, 14], [0, 0.0002, 0.014], mat(0x0c0d10), "y", false); loch.scale.z = 1.35; loch.visible = offen;
  return g;
}

// ------------------------------------------------------------------ Sechserträger aus Karton
const kartonBild = () => einmal("karton", () => bild(512, 200, (x, b, h) => {
  x.fillStyle = "#1f7a43"; x.fillRect(0, 0, b, h); x.fillStyle = "#e9c24a"; x.fillRect(0, 0, b, 12); x.fillRect(0, h - 12, b, 12);
  x.fillStyle = "#f6f1df"; x.beginPath(); x.roundRect(b / 2 - 150, 34, 300, 132, 26); x.fill(); x.fillStyle = "#17603a"; x.font = `900 84px ${SCHRIFT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("6 × BIER", b / 2, h / 2 + 4, 270);
}));
function traeger() {
  const g = new THREE.Group(), karton = mat(0xb08350, { roughness: 0.95 }), innen = mat(0x8d6a40, { roughness: 1 }), druck = mat(0xffffff, { map: kartonBild(), roughness: 0.85 });
  const LB = 0.3, TB = 0.2, HK = 0.095, D = 0.006;                                                                  // Länge, Tiefe, Höhe der Wanne, Kartonstärke
  kasten(g, [LB, D, TB], [0, 0, 0], innen);
  for (const z of [-1, 1]) { const w = kasten(g, [LB, HK, D], [0, 0, z * (TB / 2 - D / 2)], karton); tafel(g, [LB - 0.01, HK - 0.008], [0, HK / 2, z * (TB / 2 + 0.0008)], kartonBild(), { drehY: z > 0 ? 0 : PI, rau: 0.85 }); }
  for (const x of [-1, 1]) kasten(g, [D, HK, TB], [x * (LB / 2 - D / 2), 0, 0], karton);
  // Mittelsteg mit Griff: oben schmaler, zwei Grifflöcher
  const steg = [[-LB / 2 + D, 0], [-LB / 2 + D, HK], [-0.075, 0.25], [0.075, 0.25], [LB / 2 - D, HK], [LB / 2 - D, 0]];
  platte(g, steg, [rundeck(-0.052, 0.2, -0.008, 0.228, 0.012), rundeck(0.008, 0.2, 0.052, 0.228, 0.012)], D, karton, [0, 0, 0]);
  for (const x of [-0.05, 0.05]) kasten(g, [D * 0.8, HK - 0.01, TB - 2 * D], [x, D, 0], innen, false);                 // Querstege zwischen den Dosen
  let i = 0; const dosen = [];
  for (const x of [-0.098, 0, 0.098]) for (const z of [-0.05, 0.05]) { if (i++ === 5) continue; const d = dose(); d.position.set(x, D, z); d.rotation.y = i * 1.3; g.add(d); dosen.push(d); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); g.userData.dosen = dosen;
  return g;
}
export const HERO = { name: "Sechserträger", text: "Kartonträger mit Griff und fünf Dosen, ein Fach ist leer.", hoehe: 0.27, skala: 1.3, bau: traeger };

// ------------------------------------------------------------------ Bibel
function bibel(i) {
  const leder = mat(0x241c22, { roughness: 0.6 }), papier = mat(0xf3ecd8, { roughness: 0.9 }), gold = lack(0xd9ae3c, { metalness: 0.7, roughness: 0.3 }), rot = mat(0xb3261e);
  const b = 0.19, h = 0.27, d = 0.056, y0 = -0.1;                                                                  // Greifpunkt im unteren Drittel, das Buch ragt nach oben
  for (const z of [-1, 1]) { kissen(i, [b, h, 0.007], [0.006, y0, z * (d / 2 - 0.0035)], 0.003, leder);                                // Buchdeckel
    for (const [cx, cy] of [[1, 0], [1, 1]]) kasten(i, [0.03, 0.03, 0.002], [0.006 + b / 2 - 0.017, y0 + (cy ? h - 0.032 : 0.002), z * (d / 2 + 0.0006)], gold, false); }      // Eckbeschläge
  const ruecken = walze(i, [d / 2, d / 2, h, 14], [-b / 2 + 0.008, y0 + h / 2, 0], leder, "y"); ruecken.scale.x = 0.42;                              // runder Buchrücken
  for (const yy of [0.045, 0.1, 0.17, 0.225]) { const w = walze(i, [d / 2 + 0.0012, d / 2 + 0.0012, 0.006, 14], [-b / 2 + 0.008, y0 + yy, 0], gold, "y", false); w.scale.x = 0.44; }
  kasten(i, [b - 0.016, h - 0.014, d - 0.016], [0.004, y0 + 0.007, 0], papier);                                                          // Buchblock
  kasten(i, [0.0012, h - 0.016, d - 0.018], [0.004 + (b - 0.016) / 2, y0 + 0.008, 0], gold, false);                                      // Goldschnitt vorn, oben, unten
  for (const yy of [y0 + 0.0064, y0 + h - 0.0076]) kasten(i, [b - 0.018, 0.0012, d - 0.018], [0.004, yy, 0], gold, false);
  for (const z of [-1, 1]) { const zz = z * (d / 2 + 0.0008);                                                                             // Kreuz und Rahmenlinie auf beiden Deckeln
    kasten(i, [0.02, 0.12, 0.002], [0.012, y0 + 0.1, zz], gold, false); kasten(i, [0.074, 0.02, 0.002], [0.012, y0 + 0.165, zz], gold, false);
    for (const [bb, hh, px, py] of [[b - 0.05, 0.003, 0.012, 0.022], [b - 0.05, 0.003, 0.012, h - 0.026], [0.003, h - 0.045, 0.012 - (b - 0.05) / 2, 0.022], [0.003, h - 0.045, 0.012 + (b - 0.05) / 2, 0.022]]) kasten(i, [bb, hh, 0.0016], [px, y0 + py, zz], gold, false); }
  kasten(i, [0.012, 0.075, 0.002], [0.03, y0 - 0.06, 0.004], rot, false); kasten(i, [0.012, 0.004, 0.002], [0.03, y0 + h - 0.006, 0.004], rot, false);      // Lesebändchen
}
export const REQUISITEN = {
  // Greifpunkt wie beim Glas im Baukasten: unteres Drittel, leicht seitlich. So umfasst die Hand die Dose unten, Etikett und Rand bleiben frei. seite("L") spiegelt das für die linke Hand.
  bier: { name: "Bierdose", text: "Offene Dose mit Lasche und Rundum-Etikett. Die Hand greift seitlich am unteren Drittel, die Dose sitzt neben der Hand zur Körpermitte hin (wie das Glas im Baukasten) und steht immer senkrecht. Nur zum Trinken kippt sie.", spitze: [-0.09, 0.112], ansicht: "vorn",
    halt: { dreh: 0, folgt: false, vorn: true, tiefe: 0.05 }, bau() { const [g, i] = geruest(), d = dose(true); d.position.set(-0.09, -0.058, 0); i.add(d); g.userData.seite = (s) => { d.position.x = s === "L" ? 0.09 : -0.09; }; return g; } },
  bibel: { name: "Bibel", text: "Dickes Buch mit Lederdeckel, rundem Rücken, Goldschnitt, Kreuz, Eckbeschlägen und Lesebändchen. Wird am unteren Drittel gegriffen, damit man damit ausholen kann.",
    halt: { dreh: 0, folgt: true, vorn: true, tiefe: 0.03 }, bau() { const [g, i] = geruest(); bibel(i); return g; } },
};

// ------------------------------------------------------------------ Kleidung (wird auf den Körper zugeschnitten: x −200 bis 200, y 250 bis 720, Schulter 372, Hüfte 640)
const INK = "#2A1D18";
export const KLEIDER = {
  /** Schwarzer Talar: Falten mit Lichtkante, Schulterpasse, weißer Kragen mit Beffchen, Kreuz an einer Kette. */
  talar: () => {
    let s = `<rect x="-200" y="250" width="400" height="470" fill="#211f29"/>`;
    s += `<path d="M -200,250 L 200,250 L 200,372 Q 0,430 -200,372 Z" fill="#2b2935"/><path d="M -200,372 Q 0,430 200,372" fill="none" stroke="#14131a" stroke-width="6"/>`;                              // Schulterpasse
    for (const [x, b] of [[-132, -10], [-82, -6], [-34, -3], [34, 3], [82, 6], [132, 10]]) s += `<path d="M ${x},${404 - Math.abs(x) * 0.12} Q ${x + b},560 ${x + b * 1.6},720" stroke="#14131a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M ${x + 11},${410 - Math.abs(x) * 0.12} Q ${x + b + 11},560 ${x + b * 1.6 + 11},720" stroke="#3d3b4a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M -60,268 Q 0,318 60,268" fill="none" stroke="#c9ccd2" stroke-width="5"/><path d="M -46,290 Q -30,390 0,452 Q 30,390 46,290" fill="none" stroke="#c9a53a" stroke-width="5"/>`;                // Kette
    s += `<rect x="-10" y="444" width="20" height="92" rx="4" fill="#E9C24A" stroke="${INK}" stroke-width="6"/><rect x="-34" y="466" width="68" height="20" rx="4" fill="#E9C24A" stroke="${INK}" stroke-width="6"/><rect x="-4" y="452" width="6" height="76" rx="2" fill="#f6dc7c"/>`;
    s += `<path d="M -92,262 Q 0,300 92,262 L 92,296 Q 0,338 -92,296 Z" fill="#F4F1E8" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;                                                     // Kragen
    s += `<path d="M -40,322 L -5,326 L -7,408 L -40,404 Z" fill="#F4F1E8" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M 40,322 L 5,326 L 7,408 L 40,404 Z" fill="#F4F1E8" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;   // Beffchen
    s += `<path d="M -30,340 L -14,342 M 30,340 L 14,342" stroke="#d6d1c2" stroke-width="4" stroke-linecap="round"/>`;
    return s;
  },
  /** Kapuzenpulli: Kapuzenrand, zwei Kordeln, Bauchtasche, Bündchen, dunkle Hose. o.farbe, o.dunkel. */
  kapuze: ({ farbe = "#C8453C", dunkel = "#9c3229", hose = "#2B2A33" } = {}) => {
    let s = `<rect x="-200" y="250" width="400" height="470" fill="${farbe}"/>`;
    s += `<path d="M -200,628 Q 0,660 200,628 L 200,720 L -200,720 Z" fill="${hose}"/><path d="M -200,600 Q 0,632 200,600 L 200,628 Q 0,660 -200,628 Z" fill="${dunkel}" stroke="${INK}" stroke-width="7"/>`;
    for (let x = -170; x <= 170; x += 34) s += `<path d="M ${x},${606 + (1 - (x / 200) ** 2) * 30} l 0,24" stroke="${INK}" stroke-width="3" opacity=".45"/>`;                                             // Rippen im Bündchen
    s += `<path d="M -104,478 Q 0,462 104,478 L 128,590 Q 0,606 -128,590 Z" fill="${dunkel}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M -100,488 L -118,576 M 100,488 L 118,576" stroke="${INK}" stroke-width="4" opacity=".5"/>`;   // Bauchtasche
    s += `<path d="M -120,256 Q -70,352 0,366 Q 70,352 120,256 L 150,256 Q 96,392 0,404 Q -96,392 -150,256 Z" fill="${dunkel}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;             // Kapuzenrand
    for (const d of [-1, 1]) s += `<path d="M ${d * 30},392 Q ${d * 38},440 ${d * 32},476" stroke="#F2EEE4" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="${d * 32}" cy="482" r="8" fill="#F2EEE4" stroke="${INK}" stroke-width="4"/><circle cx="${d * 30}" cy="388" r="7" fill="${INK}"/>`;
    return s;
  },
  /** Trainingsjacke: Stehkragen, Reißverschluss, zwei weiße Streifen an der Seite, erfundenes Abzeichen, Jogginghose mit Kordel. */
  trainingsjacke: ({ farbe = "#3f8a58", dunkel = "#2d6a41", hose = "#3a3d47" } = {}) => {
    let s = `<rect x="-200" y="250" width="400" height="470" fill="${farbe}"/>`;
    s += `<path d="M -200,606 Q 0,638 200,606 L 200,720 L -200,720 Z" fill="${hose}"/><path d="M -200,582 Q 0,614 200,582 L 200,606 Q 0,638 -200,606 Z" fill="${dunkel}" stroke="${INK}" stroke-width="7"/>`;
    for (const d of [-1, 1]) for (const k of [0, 1]) s += `<path d="M ${d * (108 - k * 22)},270 Q ${d * (136 - k * 22)},430 ${d * (118 - k * 22)},590" stroke="#F2EEE4" stroke-width="10" fill="none"/>`;      // Streifen
    s += `<path d="M 0,286 L 0,612" stroke="${INK}" stroke-width="7"/><path d="M 0,286 L 0,612" stroke="#c9ccd2" stroke-width="3" stroke-dasharray="5 6"/><rect x="-9" y="336" width="18" height="30" rx="5" fill="#c9ccd2" stroke="${INK}" stroke-width="5"/>`;   // Reißverschluss mit Schieber
    s += `<path d="M -84,256 Q 0,300 84,256 L 92,296 Q 0,344 -92,296 Z" fill="${dunkel}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M -80,276 Q 0,320 80,276" stroke="#F2EEE4" stroke-width="5" fill="none"/>`;                       // Stehkragen
    s += `<circle cx="58" cy="404" r="24" fill="#F2EEE4" stroke="${INK}" stroke-width="6"/><path d="M 45,412 L 58,389 L 71,412 Z" fill="${dunkel}"/>`;                                                 // Abzeichen
    s += `<path d="M -12,640 Q -18,672 -10,694 M 12,640 Q 18,672 10,694" stroke="#F2EEE4" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M -100,650 l 0,70 M 100,650 l 0,70" stroke="#F2EEE4" stroke-width="8" opacity=".8"/>`;
    return s;
  },
};

// ------------------------------------------------------------------ Sternenkranz: fünf Sterne kreisen über einem benommenen Kopf
/** Liefert eine Gruppe. userData.zeige(t, staerke 0..1): Sterne kreisen, hüpfen leicht und blenden mit der Stärke ein und aus. Ursprung = Mitte des Kranzes. */
export function sternenkranz() {
  const g = new THREE.Group(), form = new THREE.Shape(), gelb = new THREE.MeshBasicMaterial({ color: 0xffd23a, fog: false }), rand = new THREE.MeshBasicMaterial({ color: 0x2a1d18, fog: false }), sterne = [];
  for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, r = i % 2 ? 0.42 : 1; form[i ? "lineTo" : "moveTo"](Math.cos(a) * r, -Math.sin(a) * r); } form.closePath();
  const geo = new THREE.ShapeGeometry(form);
  for (let i = 0; i < 5; i++) { const s = new THREE.Group(), a = new THREE.Mesh(geo, rand), b = new THREE.Mesh(geo, gelb); a.scale.setScalar(0.078); b.scale.setScalar(0.056); b.position.z = 0.004; a.renderOrder = 8; b.renderOrder = 9; a.material.depthTest = b.material.depthTest = false; s.add(a, b); g.add(s); sterne.push(s); }
  g.userData.zeige = (t, staerke = 1) => { g.visible = staerke > 0.02; sterne.forEach((s, i) => { const a = t * 5.2 + i * 2 * PI / 5; s.position.set(Math.cos(a) * 0.3, Math.sin(a * 2 + i) * 0.03, Math.sin(a) * 0.12); s.rotation.z = t * 3 + i; s.scale.setScalar(staerke * (0.8 + 0.3 * Math.sin(a))); }); };
  g.userData.zeige(0, 0); return g;
}
