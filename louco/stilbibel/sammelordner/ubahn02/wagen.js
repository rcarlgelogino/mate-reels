// Sammelordner sammelordner/ubahn02: U-Bahn-Wagen, innen und außen ein einziges Modell.
// Maße in Metern. Ursprung = Mitte des Wagenbodens (Fußboden auf y = 0), Wagen längs X. Schienenoberkante auf y = WAGEN.GLEIS.
// Für Innenaufnahmen wird die Seite zur Kamera ausgeblendet (userData.vorn.visible = false): Man schaut wie in ein Puppenhaus.
import { THREE, PI, mat, lack, leucht, glas, schwarz, teil, gruppe, kasten, walze, stab, rohr, ring, umriss, rechteck, rundeck, ausziehen, platte, laengs, kissen, bild, tafel, SCHRIFT, zufall } from "./bau.js";

export const WAGEN = { L: 16.4, B: 2.64, H: 2.14, HW: 2.2, TUER: [-5.2, 0, 5.2], TB: 1.36, TH: 1.96, GLEIS: -1.04, SITZ: 0.4,
  /** z einer Figur, die auf der hinteren Bank sitzt, und einer, die im Gang steht. Die Sitzfigur steht 15 cm VOR der Polsterkante (die liegt bei -0,755):
   *  Ihre Bildfläche dreht sich zur Kamera und kippt nach hinten. Stünde sie knapp an der Kante, rutschten Hüfte und Beine in den Sitz. */
  SITZ_Z: -0.6, GANG_Z: -0.12, ABSTAND: 0.56 };
const { L, B, H, HW, TUER, TB, TH } = WAGEN, ZI = -B / 2 + 0.09;       // ZI = Innenfläche der hinteren Wand

// ------------------------------------------------------------------ Gemalte Flächen (einmal je Seite gebaut, von allen Wagen geteilt)
const T = {}, einmal = (name, bau) => (T[name] ??= bau());
const STATIONEN = ["Hafen", "Fischmarkt", "Rathaus", "Marktplatz", "Zoo", "Stadtpark", "Messe", "Nordring"];
const polsterBild = () => einmal("polster", () => bild(256, 256, (x, b, h) => {
  const R = zufall(5), F = ["#e2574c", "#f0c23c", "#3fb6a8", "#f4f1e8", "#8a6fd0"];
  x.fillStyle = "#24427a"; x.fillRect(0, 0, b, h);
  for (let i = 0; i < 5200; i++) { x.fillStyle = R() < 0.5 ? "#2b4d8c" : "#1f3a6c"; x.fillRect(R() * b, R() * h, 2, 2); }                     // Gewebe
  for (let i = 0; i < 44; i++) { x.save(); x.translate(16 + R() * (b - 32), 16 + R() * (h - 32)); x.rotate(R() * PI); x.fillStyle = R.w(F); const art = R();
    if (art < 0.4) x.fillRect(-9, -3, 18, 6); else if (art < 0.7) { x.beginPath(); x.arc(0, 0, 5, 0, 2 * PI); x.fill(); } else { x.beginPath(); x.moveTo(-8, 6); x.lineTo(0, -8); x.lineTo(8, 6); x.closePath(); x.fill(); }
    x.restore(); }
}, { wiederholt: [2.4, 2.4] }));
const bodenBild = () => einmal("boden", () => bild(256, 256, (x, b, h) => {
  const R = zufall(9); x.fillStyle = "#666b75"; x.fillRect(0, 0, b, h);
  for (let i = 0; i < 2600; i++) { x.fillStyle = R.w(["#7c818b", "#565b65", "#8b9099", "#4b4f58", "#9a8f7a"]); const s = 1 + R() * 2.4; x.fillRect(R() * b, R() * h, s, s); }
}, { wiederholt: [L / 0.7, B / 0.7] }));
const warnBild = () => einmal("warn", () => bild(256, 32, (x, b, h) => { x.fillStyle = "#f0c020"; x.fillRect(0, 0, b, h); x.fillStyle = "#1b1c20"; for (let i = -2; i < 12; i++) { x.beginPath(); x.moveTo(i * 32, h); x.lineTo(i * 32 + 16, h); x.lineTo(i * 32 + 32, 0); x.lineTo(i * 32 + 16, 0); x.closePath(); x.fill(); } }));
/** Linienplan über der Tür. naechste = Name der nächsten Station (rot markiert). */
export const linienBild = (naechste = "Marktplatz") => einmal("linie" + naechste, () => bild(1024, 128, (x, b, h) => {
  x.fillStyle = "#f6f4ee"; x.fillRect(0, 0, b, h); x.fillStyle = "#1f4fa8"; x.fillRect(14, 34, 88, 62); x.fillStyle = "#fff"; x.font = `800 46px ${SCHRIFT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("U1", 58, 67);
  x.strokeStyle = "#1f4fa8"; x.lineWidth = 10; x.beginPath(); x.moveTo(134, 88); x.lineTo(b - 34, 88); x.stroke();
  STATIONEN.forEach((n, i) => { const px = 160 + i * (b - 224) / (STATIONEN.length - 1), rot = n === naechste;
    x.fillStyle = rot ? "#e2382c" : "#fff"; x.strokeStyle = rot ? "#e2382c" : "#1f4fa8"; x.lineWidth = 6; x.beginPath(); x.arc(px, 88, rot ? 14 : 11, 0, 2 * PI); x.fill(); x.stroke();
    x.fillStyle = rot ? "#e2382c" : "#23252c"; x.font = `800 ${rot ? 25 : 21}px ${SCHRIFT}`; x.fillText(n, px, 46); });
}));
/** Leuchtschrift (Punktraster). */
export const ledBild = (text, { b = 512, h = 96, farbe = "#ffb020" } = {}) => bild(b, h, (x) => {
  x.fillStyle = "#08080a"; x.fillRect(0, 0, b, h); x.fillStyle = farbe; x.font = `800 ${Math.round(h * 0.58)}px ${SCHRIFT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, b / 2, h / 2 + 2, b - 24);
  x.fillStyle = "rgba(0,0,0,.42)"; for (let i = 0; i < b; i += 4) x.fillRect(i, 0, 1, h); for (let j = 0; j < h; j += 4) x.fillRect(0, j, b, 1);
});
// Werbetafeln: erfundene Anzeigen ohne echte Marken
const WERBUNG = [["#e9573f", "KAFFEE", "to go 2,50", "becher"], ["#2f7fc4", "SPRACHKURS", "in 3 Wochen", "blase"], ["#3f9d5c", "ZOO", "neu: Pinguine", "berg"], ["#f0b429", "PIZZA", "bis 3 Uhr früh", "pizza"], ["#7d5fc4", "ZAHNWEH?", "Dr. Bohr hilft", "zahn"], ["#2a2d36", "FAHRRAD", "leihen statt kaufen", "rad"]];
export const werbeBild = (i) => einmal("werbung" + i, () => bild(512, 170, (x, b, h) => {
  const [grund, gross, klein, art] = WERBUNG[i % WERBUNG.length]; x.fillStyle = grund; x.fillRect(0, 0, b, h); x.fillStyle = "rgba(255,255,255,.12)"; x.beginPath(); x.arc(b - 90, h + 20, 150, 0, 2 * PI); x.fill();
  x.fillStyle = "#fff"; x.textBaseline = "middle"; x.font = `800 62px ${SCHRIFT}`; x.fillText(gross, 26, 66, 310); x.font = `800 30px ${SCHRIFT}`; x.fillStyle = "rgba(255,255,255,.88)"; x.fillText(klein, 28, 124, 310);
  x.translate(b - 96, h / 2); x.fillStyle = "#fff"; x.strokeStyle = "#fff"; x.lineWidth = 9; x.lineJoin = "round";
  if (art === "becher") { x.beginPath(); x.moveTo(-34, -40); x.lineTo(34, -40); x.lineTo(24, 48); x.lineTo(-24, 48); x.closePath(); x.fill(); x.fillStyle = grund; x.fillRect(-30, -18, 60, 22); }
  else if (art === "blase") { x.beginPath(); x.roundRect(-52, -44, 104, 68, 18); x.fill(); x.beginPath(); x.moveTo(-20, 20); x.lineTo(-34, 52); x.lineTo(8, 22); x.fill(); x.fillStyle = grund; for (const d of [-24, 0, 24]) { x.beginPath(); x.arc(d, -10, 8, 0, 2 * PI); x.fill(); } }
  else if (art === "berg") { x.beginPath(); x.ellipse(0, 6, 26, 44, 0, 0, 2 * PI); x.fill(); x.fillStyle = grund; x.beginPath(); x.ellipse(0, 14, 14, 30, 0, 0, 2 * PI); x.fill(); x.fillStyle = "#f0b429"; x.beginPath(); x.moveTo(-8, -22); x.lineTo(8, -22); x.lineTo(0, -10); x.fill(); }
  else if (art === "pizza") { x.beginPath(); x.moveTo(0, -50); x.lineTo(46, 44); x.lineTo(-46, 44); x.closePath(); x.fill(); x.fillStyle = "#e2382c"; for (const [a, c] of [[0, -8], [-16, 24], [18, 22]]) { x.beginPath(); x.arc(a, c, 9, 0, 2 * PI); x.fill(); } }
  else if (art === "zahn") { x.beginPath(); x.moveTo(-36, -30); x.quadraticCurveTo(0, -54, 36, -30); x.quadraticCurveTo(44, 10, 24, 50); x.quadraticCurveTo(12, 30, 0, 14); x.quadraticCurveTo(-12, 30, -24, 50); x.quadraticCurveTo(-44, 10, -36, -30); x.fill(); }
  else { for (const d of [-34, 34]) { x.beginPath(); x.arc(d, 20, 26, 0, 2 * PI); x.stroke(); } x.beginPath(); x.moveTo(-34, 20); x.lineTo(-8, -26); x.lineTo(22, -26); x.lineTo(34, 20); x.moveTo(-8, -26); x.lineTo(6, 20); x.lineTo(-34, 20); x.stroke(); }
}));
const netzBild = () => einmal("netz", () => bild(512, 384, (x, b, h) => {
  x.fillStyle = "#f6f4ee"; x.fillRect(0, 0, b, h); x.fillStyle = "#23252c"; x.font = `800 30px ${SCHRIFT}`; x.fillText("Liniennetz", 22, 40);
  const linien = [["#1f4fa8", [[30, 300], [150, 300], [250, 200], [480, 200]]], ["#e2382c", [[60, 90], [200, 90], [250, 200], [250, 350]]], ["#3f9d5c", [[30, 180], [140, 180], [300, 300], [480, 300]]], ["#f0b429", [[380, 70], [380, 200], [300, 300], [180, 350]]]];
  for (const [f, p] of linien) { x.strokeStyle = f; x.lineWidth = 10; x.lineJoin = "round"; x.beginPath(); p.forEach(([a, c], i) => (i ? x.lineTo(a, c) : x.moveTo(a, c))); x.stroke(); x.fillStyle = "#fff"; x.lineWidth = 4; for (const [a, c] of p) { x.beginPath(); x.arc(a, c, 8, 0, 2 * PI); x.fill(); x.stroke(); } }
}));
const schildBild = (text, { grund = "#23252c", farbe = "#f6f4ee", b = 256, h = 96 } = {}) => einmal("schild" + text + grund, () => bild(b, h, (x) => { x.fillStyle = grund; x.fillRect(0, 0, b, h); x.fillStyle = farbe; x.font = `800 ${Math.round(h * 0.62)}px ${SCHRIFT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, b / 2, h / 2 + 3, b - 16); }));

// ------------------------------------------------------------------ Werkstoffe eines Wagens
function palette(farbe) {
  return { lack: lack(farbe), lack2: lack(new THREE.Color(farbe).multiplyScalar(0.86).getHex()), innen: mat(0xe7e3d7), innen2: mat(0xcfcabb), decke: mat(0xf2f0e8, { emissive: 0xf2f0e8, emissiveIntensity: 0.3 }), schale: mat(0x9aa0aa, { roughness: 0.55 }), sockel: mat(0x3a3d47),
    dunkel: mat(0x24262d), gummi: mat(0x17181c, { roughness: 0.9 }), stahl: lack(0xb9bec6, { metalness: 0.55, roughness: 0.32 }), gelb: lack(0xf2b90f, { metalness: 0.1, roughness: 0.38 }), gelbMatt: mat(0xe9b21a),
    rot: lack(0xd0271d), glas: glas(), glasFest: glas(0xc8dfe8, 0.22), nacht: mat(0x0d1016, { roughness: 0.12, metalness: 0.4 }), dach: mat(0x8f949c, { roughness: 0.8 }), unter: mat(0x2b2d34, { roughness: 0.85 }), rad: lack(0x6a6e78, { metalness: 0.6, roughness: 0.4 }),
    polster: mat(0xffffff, { map: polsterBild(), roughness: 0.95 }), boden: mat(0xffffff, { map: bodenBild(), roughness: 0.8 }), warn: mat(0xffffff, { map: warnBild(), roughness: 0.6 }),
    licht: leucht(0xfff8ea, 1), knopf: new THREE.MeshStandardMaterial({ color: 0x1d7a3a, emissive: 0x39e06a, emissiveIntensity: 0.9, roughness: 0.4 }), orange: new THREE.MeshStandardMaterial({ color: 0x8a4a10, emissive: 0xff8a1e, emissiveIntensity: 0.25 }) };
}

// ------------------------------------------------------------------ Eine Wagenseite (die hintere, z < 0). Die vordere ist dieselbe, um 180 Grad gedreht.
function seite(k, P, o, kabine, fluegel, schlaufen, plaetze) {
  const zw = -B / 2, weiss = mat(0xf6f4ee), FY0 = 0.9, FY1 = 1.74, kontur = [[-L / 2, 0], [-L / 2, HW], [L / 2, HW], [L / 2, 0]], loecher = [], scheiben = [];
  for (const x of [...TUER].reverse()) kontur.push([x + TB / 2, 0], [x + TB / 2, TH], [x - TB / 2, TH], [x - TB / 2, 0]);
  const fenster = (x0, x1, y0 = FY0, y1 = FY1, klapp = true) => { loecher.push(rundeck(x0, y0, x1, y1, 0.09)); scheiben.push([x0, x1, y0, y1, klapp]); };
  // Längsbank: Konsole an der Wand, Sitzschale, einzelne Polster (Oberkante 0,40 m), Rückenpolster, Heizungsgitter darunter
  const bank = (a, b) => { const l = b - a, m = (a + b) / 2, n = Math.round(l / 0.49), sb = l / n;
    kasten(k, [l, 0.2, 0.38], [m, 0.09, ZI + 0.19], P.sockel); kasten(k, [l, 0.03, 0.5], [m, 0.275, ZI + 0.25], P.schale); kasten(k, [l, 0.56, 0.035], [m, 0.4, ZI + 0.018], P.schale, false);
    if (!o.einfach) for (let i = 0; i < 5; i++) kasten(k, [l - 0.12, 0.01, 0.006], [m, 0.115 + i * 0.032, ZI + 0.383], P.dunkel, false);
    for (let i = 0; i < n; i++) { const x = a + sb * (i + 0.5);
      kissen(k, [sb - 0.035, 0.1, 0.44], [x, 0.3, ZI + 0.255], 0.035, P.polster);
      kissen(k, [sb - 0.035, 0.5, 0.085], [x, 0.43, ZI + 0.085], 0.035, P.polster, false).rotation.x = -0.1;
      plaetze.push([x, ZI + 0.63]); } };
  // Trennwand am Bankende zur Tür: Schale unten, Glas oben, Haltestange vom Boden bis zur Decke
  const trenner = (x) => { kasten(k, [0.045, 0.94, 0.56], [x, 0.02, ZI + 0.28], P.schale); kasten(k, [0.014, 0.76, 0.5], [x, 0.97, ZI + 0.27], P.glasFest, false); kasten(k, [0.03, 0.026, 0.56], [x, 1.73, ZI + 0.28], P.stahl, false);
    walze(k, [0.019, 0.019, H - 0.01, 12], [x, H / 2, ZI + 0.585], P.gelb); for (const y of [0.012, H - 0.02]) walze(k, [0.034, 0.034, 0.024, 12], [x, y, ZI + 0.585], P.stahl, "y", false); };
  // Handlauf unter der Decke mit Halteschlaufen
  const handlauf = (a, b) => { const l = b - a, z = ZI + 0.585; walze(k, [0.017, 0.017, l, 10], [(a + b) / 2, 1.88, z], P.gelb, "x", false);
    for (let x = a + 0.75; x < b - 0.4; x += 1.25) { stab(k, [x, 1.88, z], [x, H, z], 0.011, P.stahl, 6, false); }
    if (!o.einfach) for (let x = a + 0.42; x < b - 0.3; x += 0.62) { const s = gruppe(k, [x, 1.862, z]); kasten(s, [0.028, 0.17, 0.006], [0, -0.17, 0], P.dunkel, false); ring(s, [0.052, 0.011], [0, -0.215, 0], P.schale); schlaufen.push(s); } };
  // Werbetafel in der Dachschräge über den Fenstern
  let werbeNr = o.saat || 0;
  const werbung = (x) => { tafel(k, [0.92, 0.3], [x, 1.994, ZI + 0.2454], werbeBild(werbeNr++), { drehX: 0.52, hell: 0.25 });
    const r = kasten(k, [0.97, 0.35, 0.008], [0, 0, 0], P.stahl, false); r.position.set(x, 1.997, ZI + 0.2402); r.rotation.x = 0.52; };

  const segs = [[-L / 2, TUER[0] - TB / 2], [TUER[0] + TB / 2, TUER[1] - TB / 2], [TUER[1] + TB / 2, TUER[2] - TB / 2], [TUER[2] + TB / 2, L / 2]];
  segs.forEach(([a, b], i) => { const ende = i === 0 ? -1 : i === 3 ? 1 : 0, m = (a + b) / 2, l = b - a;
    kasten(k, [l, 0.3, 0.012], [m, 0, ZI + 0.004], P.innen2, false);                                                                       // Fußleiste innen
    const schraeg = kasten(k, [l, 0.02, 0.5], [0, 0, 0], P.decke, false); schraeg.position.set(m, 2.0, ZI + 0.235); schraeg.rotation.x = 0.52 - PI / 2;      // Dachschräge über den Fenstern
    for (const x of [a, b]) if (Math.abs(x) < L / 2 - 0.1) kasten(k, [0.02, 0.46, 0.26], [x + (x === a ? 0.01 : -0.01), 1.76, ZI + 0.13], P.decke, false);                   // Abschluss der Schräge zur Tür
    kasten(k, [l, 0.05, 0.012], [m, 0.78, zw - 0.004], weiss, false); kasten(k, [l, 0.1, 0.012], [m, 0, zw - 0.004], P.dunkel, false);      // außen: Zierstreifen, dunkler Sockel
    if (!ende) { fenster(a + 0.2, a + 1.82); fenster(a + 2.02, b - 0.2); bank(a + 0.12, b - 0.12); trenner(a + 0.075); trenner(b - 0.075); handlauf(a + 0.075, b - 0.075); if (!o.einfach) { werbung(a + 1.0); werbung(m); werbung(b - 1.0); } }
    else if (ende === kabine) {      // Führerstand: Seitenfenster und Tür des Fahrers, dahinter ein kurzer Stehplatz
      const k0 = ende > 0 ? b - 1.62 : a + 1.62, f0 = ende > 0 ? b - 1.12 : a + 0.27; fenster(f0, f0 + 0.85, 1.0, 1.7, false);
      for (const dx of [0.12, 0.86]) kasten(k, [0.014, 1.9, 0.012], [k0 + ende * dx, 0.06, zw - 0.004], P.gummi, false);                    // Türfuge des Fahrers
      stab(k, [k0 + ende * 0.05, 0.9, zw - 0.03], [k0 + ende * 0.05, 1.35, zw - 0.03], 0.012, P.stahl, 6, false);
      trenner(ende > 0 ? a + 0.075 : b - 0.075); }
    else { const tuer = ende < 0 ? b : a, wand = ende < 0 ? a : b;                                                                       // Wagenende: ein Fenster, kurze Bank, Geräteschrank an der Stirnwand
      fenster(m - 0.82 - ende * 0.18, m + 0.82 - ende * 0.18); const b0 = Math.min(tuer - ende * 0.12, wand + (ende < 0 ? 0.56 : -0.56)), b1 = Math.max(tuer - ende * 0.12, wand + (ende < 0 ? 0.56 : -0.56));
      bank(b0, b1); trenner(tuer - ende * 0.075); handlauf(b0, b1); if (!o.einfach) werbung(m - ende * 0.2);
      kasten(k, [0.5, H, 0.52], [wand - ende * 0.27, 0, ZI + 0.26], P.innen2, false); kasten(k, [0.012, 1.5, 0.4], [wand - ende * 0.525, 0.3, ZI + 0.26], P.schale, false); kasten(k, [0.02, 0.08, 0.02], [wand - ende * 0.535, 1.05, ZI + 0.1], P.stahl, false); }
  });
  // Wand aus zwei Schichten: außen Lack, innen Verkleidung. Fenster sind echte Löcher mit Gummirahmen und Scheibe.
  platte(k, kontur, loecher, 0.05, P.lack, [0, 0, zw + 0.025], false); platte(k, kontur, loecher, 0.04, P.innen, [0, 0, zw + 0.07], false);
  for (const [x0, x1, y0, y1, klapp] of scheiben) {
    platte(k, rundeck(x0 - 0.035, y0 - 0.035, x1 + 0.035, y1 + 0.035, 0.12), [rundeck(x0 + 0.012, y0 + 0.012, x1 - 0.012, y1 - 0.012, 0.08)], 0.115, P.gummi, [0, 0, zw + 0.045], false);
    teil(k, ausziehen(umriss(rundeck(x0, y0, x1, y1, 0.09)), 0.012), P.glas, [0, 0, zw + 0.045], false);
    if (klapp) kasten(k, [x1 - x0 - 0.02, 0.03, 0.05], [(x0 + x1) / 2, y1 - 0.25, zw + 0.045], P.gummi, false); }                         // Klappfenster oben
  kasten(k, [L, 0.035, 0.04], [0, HW - 0.03, zw - 0.012], P.dunkel, false);                                                               // Regenrinne, Wagennummer
  tafel(k, [0.42, 0.15], [-L / 2 + 0.75, 0.55, zw - 0.012], schildBild(o.nummer || "4127", { grund: "#23252c" }), { drehY: PI });
  // Türen: zwei Flügel mit Fenster, Gummilippe, Trittblech, Griff und grünem Knopf. Sie fahren nach außen und zur Seite.
  for (const [nr, x] of TUER.entries()) {
    for (const w of [-1, 1]) { const f = gruppe(k, [x + w * TB / 4, 0, zw + 0.035]), bl = TB / 2 - 0.012, fl = rundeck(-bl / 2 + 0.1, 0.74, bl / 2 - 0.1, 1.74, 0.08), blatt = rechteck(-bl / 2, 0.015, bl / 2, TH - 0.01);
      platte(f, blatt, [fl], 0.03, P.lack2, [0, 0, -0.014], false); platte(f, blatt, [fl], 0.026, P.schale, [0, 0, 0.014], false);
      platte(f, rundeck(-bl / 2 + 0.07, 0.71, bl / 2 - 0.07, 1.77, 0.1), [fl], 0.07, P.gummi, [0, 0, 0], false); teil(f, ausziehen(umriss(fl), 0.012), P.glas, [0, 0, 0], false);
      kasten(f, [bl - 0.05, 0.24, 0.006], [0, 0.05, 0.029], P.stahl, false); kasten(f, [0.028, TH - 0.04, 0.07], [-w * (bl / 2 - 0.01), 0.02, 0], P.gummi, false);
      stab(f, [-w * (bl / 2 - 0.13), 0.95, 0.06], [-w * (bl / 2 - 0.13), 1.32, 0.06], 0.013, P.gelb, 8, false);
      for (const z of [0.03, -0.031]) { walze(f, [0.036, 0.036, 0.012, 16], [-w * (bl / 2 - 0.13), 0.62, z], P.knopf, "z", false); ring(f, [0.044, 0.008], [-w * (bl / 2 - 0.13), 0.62, z], P.stahl); }
      fluegel.push({ f, x0: x + w * TB / 4, z0: zw + 0.035, w, nr, k }); }
    // Türrahmen, Schwelle mit Warnstreifen, gelbe Noppenmatte, Linienplan, Türleuchte, Notbremse
    for (const w of [-1, 1]) kasten(k, [0.035, TH, 0.1], [x + w * (TB / 2 + 0.017), 0, ZI - 0.03], P.stahl, false);
    kasten(k, [TB + 0.07, 0.035, 0.1], [x, TH, ZI - 0.03], P.stahl, false); kasten(k, [TB, 0.012, 0.13], [x, 0, zw + 0.075], P.warn, false); kasten(k, [TB + 0.36, 0.008, 0.52], [x, 0, ZI + 0.27], P.gelbMatt, false);
    if (!o.einfach) for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) walze(k, [0.022, 0.022, 0.008, 8], [x - 0.63 + i * 0.18, 0.012, ZI + 0.12 + j * 0.15], P.gelbMatt, "y", false);
    tafel(k, [TB - 0.04, 0.135], [x, TH + 0.108, ZI + 0.004], linienBild(o.naechste), { hell: 0.3 });
    walze(k, [0.02, 0.02, 0.014, 12], [x, TH + 0.018, ZI + 0.026], P.orange, "z", false);
    kasten(k, [0.1, 0.15, 0.035], [x - TB / 2 - 0.16, 1.5, ZI], P.rot, false); stab(k, [x - TB / 2 - 0.16, 1.53, ZI + 0.045], [x - TB / 2 - 0.16, 1.62, ZI + 0.045], 0.011, mat(0xf6f4ee), 6, false);
    walze(k, [0.022, 0.022, 0.03, 10], [x, TH + 0.13, zw - 0.012], P.orange, "z", false);                                                 // Türleuchte außen
  }
  // Decke dieser Seite: Lichtband, Schräge
  kasten(k, [L - 0.3, 0.018, 0.15], [0, H - 0.02, ZI + 0.72], P.licht, false); kasten(k, [L - 0.3, 0.03, 0.2], [0, H - 0.012, ZI + 0.72], P.stahl, false);
}

// ------------------------------------------------------------------ Stirnwand: Übergang zum nächsten Wagen oder Führerstand
function stirn(k, P, o, v) {
  const x = v * L / 2, innenX = x - v * 0.07;
  if (o.kopf === v) {      // Führerstand: Trennwand mit Tür, dahinter die Nase mit Frontscheibe, Scheinwerfern und Zielanzeige
    const tw = x - v * 1.62; kasten(k, [0.06, H, B - 0.18], [tw, 0, 0], P.innen, false); kasten(k, [0.02, 1.92, 0.7], [tw - v * 0.035, 0.02, 0], P.schale, false); kasten(k, [0.012, 0.6, 0.42], [tw - v * 0.046, 1.05, 0], P.nacht, false);
    stab(k, [tw - v * 0.06, 0.95, 0.27], [tw - v * 0.06, 1.1, 0.27], 0.012, P.stahl, 6, false); tafel(k, [0.9, 0.15], [tw - v * 0.036, 2.02, 0], ledBild("Nächster Halt: " + (o.naechste || "Marktplatz")), { drehY: -v * PI / 2, hell: 1 });
    kasten(k, [1.56, 0.02, B - 0.2], [x - v * 0.82, 0.02, 0], P.dunkel, false); kasten(k, [0.5, 0.8, 0.9], [x - v * 0.3, 0.02, 0], P.dunkel, false);                    // Boden und Fahrpult (dunkel)
    const nase = [[0, -0.22], [0.3, -0.22], [0.37, 0.86], [0.14, HW], [0, HW]].map(([a, c]) => [x + v * a, c]);
    teil(k, ausziehen(umriss(nase), B, 0.03), P.lack, [0, 0, 0], false);
    const dx = 0.14 - 0.37, dy = HW - 0.86, w = Math.atan2(dx, dy), scheibe = kasten(k, [0.03, 1.0, B - 0.34], [0, 0, 0], P.nacht, false); scheibe.position.set(x + v * 0.262, 1.5, 0); scheibe.rotation.z = -v * w;
    const maske = kasten(k, [0.024, 1.2, B - 0.2], [0, 0, 0], P.dunkel, false); maske.position.set(x + v * 0.255, 1.5, 0); maske.rotation.z = -v * w;
    tafel(k, [1.2, 0.17], [x + v * 0.2, 2.05, 0], ledBild("U1  " + (o.ziel || "Hafen"), { b: 512, h: 80 }), { drehY: v * PI / 2, hell: 1 });
    for (const z of [-0.88, 0.88]) { walze(k, [0.085, 0.085, 0.03, 16], [x + v * 0.345, 0.42, z], leucht(0xfff6dc, 1), "x", false); ring(k, [0.092, 0.012], [x + v * 0.355, 0.42, z], P.stahl).rotation.y = PI / 2;
      walze(k, [0.05, 0.05, 0.03, 14], [x + v * 0.34, 0.42, z * 0.72], leucht(0xe0281e, o.rueck ? 1 : 0.45), "x", false); }
    walze(k, [0.06, 0.06, 0.03, 14], [x + v * 0.2, 2.16, 0], leucht(0xfff6dc, 1), "x", false);                                              // drittes Spitzenlicht
    stab(k, [x + v * 0.395, 0.92, -0.2], [x + v * 0.3, 1.45, 0.3], 0.011, P.stahl, 5, false); stab(k, [x + v * 0.395, 0.92, 0.5], [x + v * 0.3, 1.45, 1.0], 0.011, P.stahl, 5, false);
    kasten(k, [0.05, 0.09, B - 0.1], [x + v * 0.335, 0.08, 0], P.dunkel, false); kasten(k, [0.02, 0.05, B - 0.06], [x + v * 0.372, 0.8, 0], mat(0xf6f4ee), false);                                                // Scheibenwischer
    kasten(k, [0.34, 0.5, B - 0.3], [x + v * 0.2, -0.72, 0], P.unter, false); walze(k, [0.07, 0.09, 0.34, 10], [x + v * 0.5, -0.5, 0], P.rad, "x", false);
    tafel(k, [0.3, 0.3], [x + v * 0.345, 0.95, 0], schildBild("U", { grund: "#1f4fa8", b: 128, h: 128 }), { drehY: v * PI / 2 });
    return;
  }
  kasten(k, [0.07, HW, B - 0.16], [innenX + v * 0.035, 0, 0], P.innen, false); kasten(k, [0.03, HW, B], [x - v * 0.015, 0, 0], P.lack, false);
  kasten(k, [0.02, 1.94, 0.82], [innenX - v * 0.006, 0.02, 0], P.schale, false); kasten(k, [0.012, 0.74, 0.5], [innenX - v * 0.016, 0.98, 0], P.nacht, false); kasten(k, [0.03, 1.94, 0.03], [innenX - v * 0.014, 0.02, 0.41], P.gummi, false);
  stab(k, [innenX - v * 0.045, 0.92, -0.3], [innenX - v * 0.045, 1.12, -0.3], 0.012, P.stahl, 6, false);
  tafel(k, [0.9, 0.15], [innenX - v * 0.006, 2.03, 0], ledBild("Nächster Halt: " + (o.naechste || "Marktplatz")), { drehY: -v * PI / 2, hell: 1 });
  if (!o.einfach) {
    if (v < 0) {      // Feuerlöscher in der Halterung, darüber das Schild
      const z = 0.86, fx = innenX + 0.1; walze(k, [0.065, 0.065, 0.4, 14], [fx, 0.75, z], P.rot); walze(k, [0.03, 0.055, 0.07, 12], [fx, 0.985, z], P.rot); walze(k, [0.022, 0.022, 0.05, 8], [fx, 1.04, z], P.dunkel); stab(k, [fx + 0.02, 1.05, z], [fx + 0.1, 1.0, z], 0.012, P.dunkel, 6, false);
      rohr(k, [[fx, 1.03, z + 0.03], [fx + 0.02, 0.95, z + 0.1], [fx + 0.01, 0.75, z + 0.085], [fx, 0.6, z + 0.07]], 0.011, P.gummi, 6, false); kasten(k, [0.02, 0.05, 0.2], [innenX + 0.012, 0.72, z], P.stahl, false); kasten(k, [0.02, 0.05, 0.2], [innenX + 0.012, 0.9, z], P.stahl, false);
      tafel(k, [0.2, 0.2], [innenX + 0.004, 1.32, z], schildBild("F", { grund: "#d0271d", b: 128, h: 128 }), { drehY: PI / 2 });
      tafel(k, [0.62, 0.46], [innenX + 0.004, 1.3, -0.86], netzBild(), { drehY: PI / 2, hell: 0.2 }); kasten(k, [0.012, 0.5, 0.66], [innenX + 0.001, 1.05, -0.86], P.stahl, false);
    } else {          // Notrufsäule: Lautsprecher, roter Knopf, daneben ein Werbeplakat
      const z = -0.86; kasten(k, [0.03, 0.34, 0.22], [innenX - 0.016, 1.12, z], P.stahl, false); for (let i = 0; i < 4; i++) kasten(k, [0.006, 0.012, 0.14], [innenX - 0.034, 1.34 + i * 0.026, z], P.dunkel, false);
      walze(k, [0.032, 0.032, 0.02, 14], [innenX - 0.04, 1.22, z], P.rot, "x", false); tafel(k, [0.18, 0.06], [innenX - 0.033, 1.15, z], schildBild("SOS", { grund: "#d0271d" }), { drehY: -PI / 2 });
      tafel(k, [0.6, 0.2], [innenX - 0.004, 1.35, 0.86], werbeBild(4), { drehY: -PI / 2, hell: 0.2 });
    }
  }
  // Außen: Faltenbalg und Kupplung
  for (let i = 0; i < 3; i++) kasten(k, [0.05, 2.02, 1.02 - i * 0.04], [x + v * (0.05 + i * 0.085), 0, 0], i % 2 ? P.gummi : P.dunkel, false);
  kasten(k, [0.3, 0.14, 0.2], [x + v * 0.16, -0.58, 0], P.unter, false); walze(k, [0.06, 0.06, 0.2, 10], [x + v * 0.26, -0.51, 0], P.rad, "x", false);
}

// ------------------------------------------------------------------ Fahrwerk: Drehgestell mit vier Rädern, Federn, Achslagern
function drehgestell(k, P, x, raeder) {
  const r = 0.42, y = WAGEN.GLEIS + r;
  for (const z of [-0.9, 0.9]) { kasten(k, [2.3, 0.13, 0.1], [x, y + 0.02, z], P.unter); kasten(k, [0.7, 0.2, 0.12], [x, y + 0.1, z], P.unter);
    for (const dx of [-0.82, 0.82]) { kasten(k, [0.22, 0.2, 0.14], [x + dx, y - 0.1, z + Math.sign(z) * 0.02], P.rad); walze(k, [0.06, 0.06, 0.03, 10], [x + dx, y, z + Math.sign(z) * 0.1], P.stahl, "z", false); }
    for (const dx of [-0.34, 0.34]) { walze(k, [0.055, 0.055, 0.2, 10], [x + dx, y + 0.25, z], P.rad); for (let i = 0; i < 4; i++) ring(k, [0.058, 0.009, 10], [x + dx, y + 0.17 + i * 0.045, z], P.stahl).rotation.x = PI / 2; } }
  kasten(k, [0.5, 0.16, 1.9], [x, y + 0.06, 0], P.unter); kasten(k, [1.0, 0.07, 0.09], [x, y - 0.12, -1.06], mat(0x7a5a3c), false); kasten(k, [0.2, 0.05, 0.12], [x, y - 0.17, -1.1], P.stahl, false);      // Querträger, Stromabnehmer für die Stromschiene
  for (const dx of [-0.82, 0.82]) { walze(k, [0.05, 0.05, 1.62, 8], [x + dx, y, 0], P.rad, "z", false);
    for (const z of [-0.74, 0.74]) { const rad = gruppe(k, [x + dx, y, z]); walze(rad, [r, r, 0.12, 22], [0, 0, 0], P.rad, "z"); walze(rad, [r + 0.035, r + 0.035, 0.025, 22], [0, 0, -Math.sign(z) * 0.07], P.rad, "z", false);
      walze(rad, [0.16, 0.16, 0.14, 12], [0, 0, 0], P.unter, "z", false); for (let i = 0; i < 4; i++) { const a = i * PI / 2; walze(rad, [0.035, 0.035, 0.13, 8], [Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0], P.unter, "z", false); }
      rad.userData.radius = r; raeder.push(rad); } }
}

/**
 * Ein U-Bahn-Wagen. o: farbe (Lack), kopf: 1 oder -1 = Führerstand an diesem Ende (+X oder -X), einfach: true = ohne Kleinteile (Nachbarwagen),
 * naechste / ziel = Texte der Anzeigen, nummer = Wagennummer, saat = Reihenfolge der Werbetafeln.
 * userData: vorn (Seite zur Kamera, z > 0: ausblenden für Innenaufnahmen), tuer(offen 0..1, { seite: "vorn" | "hinten", nr }), fahre(weg), schwinge(t, staerke),
 *   plaetze { hinten: [[x, z], ...], vorn }, laenge, breite, hoehe.
 */
export function ubahnWagen(o = {}) {
  const g = new THREE.Group(), P = palette(o.farbe ?? 0xf2bc12), fluegel = [], schlaufen = [], raeder = [], plaetze = { hinten: [], vorn: [] };
  const hinten = gruppe(g), vorn = gruppe(g), mitte = gruppe(g); vorn.rotation.y = PI;
  seite(hinten, P, o, o.kopf || 0, fluegel, schlaufen, plaetze.hinten); seite(vorn, P, { ...o, saat: (o.saat || 0) + 3 }, -(o.kopf || 0), fluegel, schlaufen, plaetze.vorn);
  plaetze.vorn = plaetze.vorn.map(([x, z]) => [-x, -z]);
  // Boden, Decke, Lüftungsgitter, Lautsprecher, Kamera
  kasten(mitte, [L - 0.06, 0.05, B - 0.16], [0, -0.05, 0], P.boden, false); kasten(mitte, [L - 0.04, 0.03, 1.62], [0, H, 0], P.decke, false);
  for (let x = -6.5; x <= 6.5; x += 2.6) { kasten(mitte, [1.3, 0.012, 0.24], [x, H - 0.012, 0], P.dunkel, false); for (let i = 0; i < 9; i++) kasten(mitte, [0.012, 0.016, 0.22], [x - 0.56 + i * 0.14, H - 0.018, 0], P.stahl, false); }
  if (!o.einfach) { for (let x = -5.2; x <= 5.2; x += 2.6) { walze(mitte, [0.07, 0.07, 0.012, 14], [x, H - 0.008, 0.42], P.dunkel, "y", false); walze(mitte, [0.07, 0.07, 0.012, 14], [x, H - 0.008, -0.42], P.dunkel, "y", false); }
    for (const x of [-7.4, 7.4 - (o.kopf ? 1.7 * o.kopf : 0)]) teil(mitte, new THREE.SphereGeometry(0.07, 14, 8, 0, 2 * PI, PI / 2, PI / 2), P.nacht, [x, H, 0], false); }
  stirn(mitte, P, o, -1); stirn(mitte, P, o, 1);
  // Dach: gewölbt, mit zwei Klimageräten
  laengs(mitte, [[-B / 2, HW], [-B / 2 + 0.05, HW + 0.17], [-0.98, HW + 0.3], [-0.45, HW + 0.36], [0.45, HW + 0.36], [0.98, HW + 0.3], [B / 2 - 0.05, HW + 0.17], [B / 2, HW]], L, 0, P.dach, false);
  for (const x of [-3.4, 3.4]) { kasten(mitte, [2.3, 0.15, 1.5], [x, HW + 0.34, 0], mat(0xa3a8b0), false); for (let i = 0; i < 7; i++) kasten(mitte, [0.03, 0.02, 1.3], [x - 0.9 + i * 0.3, HW + 0.49, 0], P.dunkel, false); walze(mitte, [0.3, 0.3, 0.02, 18], [x, HW + 0.5, 0], P.dunkel, "y", false); }
  // Untergestell: Bodenplatte, Schürzen, Gerätekästen, zwei Drehgestelle
  kasten(mitte, [L, 0.17, B - 0.04], [0, -0.22, 0], P.unter, false);
  for (const z of [-B / 2 + 0.03, B / 2 - 0.03]) kasten(mitte, [6.6, 0.3, 0.03], [0, -0.52, z], P.dunkel, false);
  for (const [x, b, z] of [[-2.2, 1.7, -0.75], [0, 2.0, 0.72], [2.3, 1.5, -0.7], [-0.4, 1.4, -0.72], [2.1, 1.2, 0.74]]) { kasten(mitte, [b, 0.46, 0.62], [x, -0.72, z], P.unter); kasten(mitte, [b - 0.2, 0.3, 0.012], [x, -0.64, z + Math.sign(z) * 0.316], P.dunkel, false);
    for (let i = 0; i < 5; i++) kasten(mitte, [b - 0.3, 0.012, 0.012], [x, -0.6 + i * 0.05, z + Math.sign(z) * 0.324], P.stahl, false); }
  drehgestell(mitte, P, -5.5, raeder); drehgestell(mitte, P, 5.5, raeder);
  Object.assign(g.userData, { vorn, hinten, plaetze, laenge: L, breite: B, hoehe: HW + 0.5,
    tuer(offen, { seite = null, nr = null } = {}) { for (const d of fluegel) { const istVorn = d.k === vorn; if ((seite && (istVorn ? "vorn" : "hinten") !== seite) || (nr !== null && (istVorn ? 2 - d.nr : d.nr) !== nr)) continue;
      d.f.position.x = d.x0 + d.w * Math.max(0, offen - 0.12) / 0.88 * (TB / 2 - 0.03); d.f.position.z = d.z0 - 0.062 * Math.min(1, offen / 0.12); } },
    fahre(weg) { for (const r of raeder) r.rotation.z = -weg / r.userData.radius; },
    schwinge(t, staerke = 1) { schlaufen.forEach((s, i) => { s.rotation.x = 0.16 * staerke * Math.sin(t * 3.1 + i * 0.9); s.rotation.z = 0.05 * staerke * Math.sin(t * 2.3 + i * 1.7); }); } });
  g.userData.tuer(0); return g;
}

/**
 * Zug aus mehreren Wagen. o.wagen = Anzahl (Standard 3), o.kopf = 1: Führerstand am vorderen Ende (+X), der mittlere Wagen ist voll ausgestattet, die anderen einfach.
 * userData wie beim Wagen (tuer, fahre, schwinge wirken auf alle), dazu wagen = Liste, mitte = der voll ausgestattete Wagen.
 */
export function ubahnZug(o = {}) {
  const g = new THREE.Group(), n = o.wagen ?? 3, liste = [], schritt = L + WAGEN.ABSTAND, mi = Math.floor((n - 1) / 2);
  for (let i = 0; i < n; i++) { const w = ubahnWagen({ ...o, kopf: i === n - 1 ? (o.kopf ?? 1) : i === 0 ? -(o.schluss ?? 1) : 0, einfach: o.alleVoll ? false : i !== mi, nummer: String(4127 + i * 2), saat: i * 2 });
    w.position.x = (i - mi) * schritt; g.add(w); liste.push(w); }
  Object.assign(g.userData, { wagen: liste, mitte: liste[mi], laenge: n * schritt,
    tuer: (offen, wo) => liste.forEach((w) => w.userData.tuer(offen, wo)), fahre: (weg) => liste.forEach((w) => w.userData.fahre(weg)), schwinge: (t, s) => liste.forEach((w) => w.userData.schwinge(t, s)),
    zeigeVorn: (an) => liste.forEach((w) => { w.userData.vorn.visible = an; }) });
  return g;
}
