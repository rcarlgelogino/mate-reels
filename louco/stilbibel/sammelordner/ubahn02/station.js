// Sammelordner sammelordner/ubahn02: Tunnel und Bahnsteig für die U-Bahn.
// Das Gleis liegt bei beiden mittig auf z = 0, der Wagenboden auf y = 0 (siehe wagen.js). Schienenoberkante auf y = WAGEN.GLEIS.
import { THREE, PI, mat, lack, leucht, glas, schwarz, teil, gruppe, kasten, walze, stab, rohr, ring, laengs, kissen, bild, tafel, SCHRIFT, zufall } from "./bau.js";
import { WAGEN, ledBild, werbeBild } from "./wagen.js";

const G = WAGEN.GLEIS, T = {}, einmal = (name, bau) => (T[name] ??= bau());
const kachel = (textur, rx, ry) => { const t = textur.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return t; };

// ------------------------------------------------------------------ Gemalte Flächen
const betonBild = () => einmal("beton", () => bild(512, 512, (x, b, h) => {
  const R = zufall(21); x.fillStyle = "#3a3d45"; x.fillRect(0, 0, b, h);
  for (let i = 0; i < 9000; i++) { x.fillStyle = R.w(["#434750", "#33363d", "#4a4e58", "#2c2f36"]); const s = 1 + R() * 3; x.fillRect(R() * b, R() * h, s, s); }
  for (let i = 0; i < 26; i++) { const px = R() * b, l = 60 + R() * 260; const v = x.createLinearGradient(0, 0, 0, l); v.addColorStop(0, "rgba(16,17,20,.5)"); v.addColorStop(1, "rgba(16,17,20,0)"); x.fillStyle = v; x.fillRect(px, R() * 120, 6 + R() * 22, l); }      // Wasserläufe
  x.strokeStyle = "rgba(20,21,25,.55)"; x.lineWidth = 3; for (const y of [128, 256, 384]) { x.beginPath(); x.moveTo(0, y); x.lineTo(b, y); x.stroke(); }                                                                          // Schalungsfugen
}));
const schotterBild = () => einmal("schotter", () => bild(256, 256, (x, b, h) => { const R = zufall(4); x.fillStyle = "#2a2b30"; x.fillRect(0, 0, b, h);
  for (let i = 0; i < 1500; i++) { x.fillStyle = R.w(["#3b3d44", "#24252a", "#45413c", "#1d1e22", "#4c4f57"]); x.beginPath(); x.ellipse(R() * b, R() * h, 2 + R() * 5, 2 + R() * 4, R() * PI, 0, 2 * PI); x.fill(); } }));
const fliesenBild = (name, farben, fuge, n = 4) => einmal("fliesen" + name, () => bild(256, 256, (x, b, h) => { const R = zufall(name), s = b / n; x.fillStyle = fuge; x.fillRect(0, 0, b, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = R.w(farben); x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); x.fillStyle = "rgba(255,255,255,.14)"; x.fillRect(i * s + 2, j * s + 2, s - 4, 5); x.fillStyle = "rgba(0,0,0,.08)"; x.fillRect(i * s + 2, j * s + s - 8, s - 4, 6); } }));
const plattenBild = () => einmal("platten", () => bild(512, 512, (x, b, h) => { const R = zufall(33), s = b / 2; x.fillStyle = "#5d6068"; x.fillRect(0, 0, b, h);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = R.w(["#8d9199", "#868a92", "#93979f"]); x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
  for (let i = 0; i < 5200; i++) { x.fillStyle = R.w(["rgba(60,62,70,.5)", "rgba(190,194,202,.45)", "rgba(120,110,96,.4)"]); x.fillRect(R() * b, R() * h, 1 + R() * 2.5, 1 + R() * 2.5); }
  for (let i = 0; i < 7; i++) { x.fillStyle = "rgba(40,40,46,.28)"; x.beginPath(); x.ellipse(R() * b, R() * h, 8 + R() * 16, 6 + R() * 12, R() * PI, 0, 2 * PI); x.fill(); } }));      // Kaugummiflecken
const rillenBild = () => einmal("rillen", () => bild(64, 64, (x, b, h) => { x.fillStyle = "#e8e6de"; x.fillRect(0, 0, b, h); x.fillStyle = "#b9b6ab"; for (let i = 0; i < 4; i++) x.fillRect(0, i * 16 + 9, b, 6); }));
const namensBild = (name) => einmal("name" + name, () => bild(1024, 220, (x, b, h) => { x.fillStyle = "#1f4fa8"; x.fillRect(0, 0, b, h); x.strokeStyle = "#f6f4ee"; x.lineWidth = 10; x.strokeRect(14, 14, b - 28, h - 28);
  x.fillStyle = "#f6f4ee"; x.font = `800 128px ${SCHRIFT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(name, b / 2, h / 2 + 6, b - 90); }));
const zeichenBild = (text, { grund = "#1f4fa8", farbe = "#f6f4ee", b = 256, h = 256, gross = 0.7 } = {}) => einmal("zeichen" + text + grund + b, () => bild(b, h, (x) => { x.fillStyle = grund; x.fillRect(0, 0, b, h); x.fillStyle = farbe; x.font = `800 ${Math.round(h * gross)}px ${SCHRIFT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, b / 2, h / 2 + h * 0.04, b - 16); }));
const uhrBild = () => einmal("uhr", () => bild(256, 256, (x, b) => { x.fillStyle = "#f6f4ee"; x.beginPath(); x.arc(128, 128, 124, 0, 2 * PI); x.fill(); x.strokeStyle = "#17181c"; x.lineWidth = 9; x.stroke();
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; x.lineWidth = i % 3 ? 5 : 11; x.beginPath(); x.moveTo(128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); x.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); x.stroke(); } }));
const automatBild = () => einmal("automat", () => bild(256, 512, (x, b, h) => { const R = zufall(8); x.fillStyle = "#15171c"; x.fillRect(0, 0, b, h);
  for (let j = 0; j < 5; j++) { x.fillStyle = "#2a2d36"; x.fillRect(10, 20 + j * 92, b - 20, 6); for (let i = 0; i < 5; i++) { x.fillStyle = R.w(["#e9573f", "#f0b429", "#3f9d5c", "#2f7fc4", "#7d5fc4", "#f6f4ee"]); const bb = 30 + R() * 10, hh = 50 + R() * 22; x.fillRect(18 + i * 46 + (40 - bb) / 2, 20 + j * 92 - hh, bb, hh); x.fillStyle = "rgba(255,255,255,.75)"; x.fillRect(18 + i * 46 + (40 - bb) / 2 + 4, 20 + j * 92 - hh + 8, bb - 8, 9); } } }));
const planBild = () => einmal("plan", () => bild(512, 640, (x, b, h) => { x.fillStyle = "#f6f4ee"; x.fillRect(0, 0, b, h); x.fillStyle = "#1f4fa8"; x.fillRect(0, 0, b, 86); x.fillStyle = "#fff"; x.font = `800 46px ${SCHRIFT}`; x.textBaseline = "middle"; x.fillText("Fahrplan  U1", 24, 46);
  x.fillStyle = "#23252c"; x.font = `800 24px ${SCHRIFT}`; for (let i = 0; i < 12; i++) { x.fillText(String(5 + i).padStart(2, "0"), 28, 130 + i * 40); x.fillStyle = "#6a6e78"; for (let k = 0; k < 6; k++) x.fillRect(96 + k * 66, 120 + i * 40, 44, 16); x.fillStyle = "#23252c"; } }));

// ------------------------------------------------------------------ Gleis: Betonbett, Schwellen, Schienen, Stromschiene mit gelber Abdeckung
/** Gleisstück längs X. laenge in Metern. Liefert die Gruppe; ihre Unterkante liegt auf y = GLEIS - 0,3. */
export function gleis(laenge, { stromschiene = true } = {}) {
  const g = new THREE.Group(), stahl = lack(0x9aa0aa, { metalness: 0.7, roughness: 0.3 }), rost = mat(0x4a3a30), holz = mat(0x3a3028, { roughness: 0.95 });
  const bett = kasten(g, [laenge, 0.12, 3.6], [0, G - 0.3, 0], mat(0xffffff, { map: kachel(schotterBild(), laenge / 1.6, 2.2), roughness: 1 }), false);
  kasten(g, [laenge, 0.05, 0.5], [0, G - 0.2, 0], mat(0x202126), false);                                                              // Entwässerungsrinne in der Mitte
  const n = Math.round(laenge / 0.65), geo = new THREE.BoxGeometry(0.24, 0.1, 2.5), schwellen = new THREE.InstancedMesh(geo, holz, n), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { M.makeTranslation(-laenge / 2 + (i + 0.5) * laenge / n, G - 0.14, 0); schwellen.setMatrixAt(i, M); } schwellen.receiveShadow = true; g.add(schwellen);
  for (const z of [-0.74, 0.74]) { kasten(g, [laenge, 0.13, 0.07], [0, G - 0.13, z], stahl, false); kasten(g, [laenge, 0.03, 0.15], [0, G - 0.115, z], rost, false); }
  if (stromschiene) { kasten(g, [laenge, 0.07, 0.07], [0, G - 0.02, -1.14], stahl, false); kasten(g, [laenge, 0.03, 0.16], [0, G + 0.07, -1.16], mat(0xe9b21a), false); kasten(g, [laenge, 0.1, 0.02], [0, G - 0.01, -1.235], mat(0xe9b21a), false);
    const halter = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.18, 0.12), mat(0x2b2d34), Math.round(laenge / 2.6)); for (let i = 0; i < halter.count; i++) { M.makeTranslation(-laenge / 2 + 1.3 + i * 2.6, G - 0.06, -1.3); halter.setMatrixAt(i, M); } g.add(halter); }
  g.userData.bett = bett; return g;
}

// ------------------------------------------------------------------ Tunnel
/**
 * Tunnelstück, in dem der Wagen steht, während die Wand vorbeizieht. Die Seite zur Kamera (z > 0) ist offen.
 * Rückwand aus Beton mit Rippen, Kabeln auf Haltern, Rohr, Lampen mit Lichtfleck, Notausgang-Schildern, Streckentafeln, einem Signal und einer Nische. Decke mit Rohr, Gleis mit Stromschiene, Laufsteg.
 * userData.lauf(weg): schiebt alles um weg Meter gegen die Fahrtrichtung (+X ist vorn) und setzt es nahtlos wieder an.
 */
export function tunnel({ periode = 24, sicht = 44 } = {}) {
  const g = new THREE.Group(), fest = gruppe(g), lauf = gruppe(g), ZW = -2.25, HD = 3.15, R = zufall(77);
  const beton = (rx, ry) => mat(0xffffff, { map: kachel(betonBild(), rx, ry), roughness: 0.95 }), kabel = mat(0x0f1013, { roughness: 0.6 }), halter = mat(0x555a64, { metalness: 0.5, roughness: 0.5 });
  const lang = 2 * sicht + periode, n = Math.ceil(lang / periode);
  // Fest (ohne Muster in X): nichts. Alles läuft mit, in Stücken von einer Periode.
  for (let i = 0; i < n; i++) { const s = gruppe(lauf, [-sicht + i * periode, 0, 0]), P = periode;
    kasten(s, [P, HD - G + 0.6, 0.4], [P / 2, G - 0.5, ZW - 0.2], beton(P / 6, 1), false);                                           // Rückwand
    kasten(s, [P, 0.4, 16], [P / 2, HD, 5.5], beton(P / 6, 3), false);                                                              // Decke
    kasten(s, [P, 0.5, 12], [P / 2, G - 0.8, 7.6], schwarz(0x0b0c10), false);                                                       // Boden zur Kamera hin: dunkel
    kasten(s, [P, 0.34, 0.5], [P / 2, G - 0.3, ZW + 0.25], beton(P / 3, 0.2), false);                                               // Laufsteg an der Wand
    for (let k = 0; k < P; k += 3) { kasten(s, [0.26, HD - G + 0.3, 0.14], [k + 0.4, G - 0.3, ZW + 0.07], beton(0.1, 1.5), false); kasten(s, [0.3, 0.16, 16], [k + 0.4, HD - 0.16, 5.5], beton(0.1, 4), false); }      // Rippen an Wand und Decke
    // Kabel auf Haltern, leicht durchhängend
    for (const [y, r, z] of [[2.55, 0.03, 0.11], [2.43, 0.022, 0.1], [2.33, 0.026, 0.12], [2.2, 0.018, 0.1], [0.42, 0.05, 0.12]]) for (let k = 0; k < P; k += 3) rohr(s, [[k + 0.4, y, ZW + z], [k + 1.9, y - (r < 0.04 ? 0.045 : 0), ZW + z], [k + 3.4, y, ZW + z]], r, y < 1 ? halter : kabel, 6, false);
    for (let k = 0; k < P; k += 3) { kasten(s, [0.05, 0.5, 0.2], [k + 0.4, 2.14, ZW + 0.17], halter, false); for (const y of [2.5, 2.38, 2.28, 2.16]) kasten(s, [0.05, 0.02, 0.2], [k + 0.4, y, ZW + 0.17], halter, false); }
    rohr(s, [[0, HD - 0.3, 0.9], [P / 2, HD - 0.3, 0.9], [P, HD - 0.3, 0.9]], 0.07, halter, 8, false);                                 // Rohr unter der Decke
    // Lampen: Gehäuse, Leuchtröhre, heller Fleck auf der Wand
    for (const k of [3.4, 15.4]) { kasten(s, [0.9, 0.1, 0.14], [k, 1.86, ZW + 0.07], halter, false); kasten(s, [0.8, 0.06, 0.06], [k, 1.83, ZW + 0.15], leucht(0xffe0a8, 1), false);
      const fleck = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.8), new THREE.MeshBasicMaterial({ map: lichtfleck(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.4 })); fleck.position.set(k, 1.5, ZW + 0.16); s.add(fleck); }
    // Schilder: Notausgang (grün), Streckentafel mit Zahl, Signal, Nische mit Warnmarkierung
    tafel(s, [0.5, 0.25], [9.4, 1.7, ZW + 0.02], zeichenBild("→", { grund: "#1e9a4a", b: 256, h: 128, gross: 0.9 }), { hell: 0.8 });
    tafel(s, [0.34, 0.22], [19.6, 1.3, ZW + 0.02], zeichenBild(String(120 + i * 2 + Math.floor(R() * 2)) + "," + Math.floor(R() * 9), { grund: "#f6f4ee", farbe: "#17181c", b: 256, h: 160, gross: 0.5 }), {});
    if (i % 2 === 0) { const sx = 21.6; stab(s, [sx, G - 0.3, ZW + 0.5], [sx, 1.4, ZW + 0.5], 0.035, halter, 8, false); kasten(s, [0.2, 0.52, 0.12], [sx, 1.2, ZW + 0.5], mat(0x17181c), false);
      walze(s, [0.055, 0.055, 0.03, 14], [sx, 1.58, ZW + 0.57], leucht(0x24e06a, 1), "z", false); walze(s, [0.055, 0.055, 0.03, 14], [sx, 1.38, ZW + 0.57], mat(0x3a1512), "z", false); }
    else { kasten(s, [1.1, 2.0, 0.06], [11.6, G - 0.3 + 0.34, ZW + 0.02], schwarz(0x050506), false); for (const dx of [-0.6, 0.6]) kasten(s, [0.1, 2.0, 0.03], [11.6 + dx, G + 0.04, ZW + 0.03], mat(0xffffff, { map: kachel(warnStreifen(), 1, 5) }), false); }
    const gl = gleis(P); gl.position.x = P / 2; s.add(gl);
  }
  g.userData.lauf = (weg) => { lauf.position.x = -((((weg % periode) + periode) % periode)); };
  g.userData.lauf(0); return g;
}
const lichtfleck = () => einmal("fleck", () => bild(256, 256, (x) => { const v = x.createRadialGradient(128, 110, 4, 128, 128, 128); v.addColorStop(0, "rgba(255,214,150,.75)"); v.addColorStop(0.45, "rgba(255,190,120,.22)"); v.addColorStop(1, "rgba(255,180,110,0)"); x.fillStyle = v; x.fillRect(0, 0, 256, 256); }));
const warnStreifen = () => einmal("warnS", () => bild(64, 64, (x) => { x.fillStyle = "#f0c020"; x.fillRect(0, 0, 64, 64); x.fillStyle = "#17181c"; x.beginPath(); x.moveTo(0, 64); x.lineTo(64, 0); x.lineTo(64, 32); x.lineTo(32, 64); x.closePath(); x.fill(); x.beginPath(); x.moveTo(0, 32); x.lineTo(32, 0); x.lineTo(0, 0); x.closePath(); x.fill(); }));

// ------------------------------------------------------------------ Einrichtung des Bahnsteigs
function sitzbank(g, P, [x, z], dreh = 0) {      // Drahtgitterbank mit drei Sitzschalen und Armlehnen
  const b = gruppe(g, [x, 0, z]); b.rotation.y = dreh;
  for (const dx of [-0.75, 0.75]) { stab(b, [dx, 0, 0.18], [dx, 0.4, 0.14], 0.022, P.stahl); stab(b, [dx, 0, -0.18], [dx, 0.4, -0.12], 0.022, P.stahl); kasten(b, [0.3, 0.02, 0.5], [dx, 0, 0], P.stahl, false); }
  kasten(b, [1.7, 0.04, 0.06], [0, 0.38, 0], P.stahl);
  for (const dx of [-0.55, 0, 0.55]) { kissen(b, [0.5, 0.035, 0.42], [dx, 0.4, 0.02], 0.015, P.gitter); const l = kissen(b, [0.5, 0.42, 0.03], [dx, 0.47, -0.2], 0.012, P.gitter); l.rotation.x = -0.16;
    for (let i = 0; i < 5; i++) kasten(b, [0.44, 0.012, 0.012], [dx, 0.437, -0.14 + i * 0.08], P.dunkel, false); }
  for (const dx of [-0.82, -0.275, 0.275, 0.82]) rohr(b, [[dx, 0.4, 0.2], [dx, 0.6, 0.18], [dx, 0.62, -0.12], [dx, 0.5, -0.2]], 0.016, P.stahl, 6, false);
  return b;
}
function abfalleimer(g, P, [x, z]) {             // Zwei Tonnen mit Haube an einem Pfosten
  const b = gruppe(g, [x, 0, z]); stab(b, [0, 0, 0], [0, 1.15, 0], 0.03, P.stahl); kasten(b, [0.3, 0.02, 0.3], [0, 0, 0], P.stahl, false);
  for (const [dx, f] of [[-0.24, 0x2f7fc4], [0.24, 0x8a8f9a]]) { walze(b, [0.2, 0.17, 0.62, 16], [dx, 0.62, 0], lack(f)); walze(b, [0.21, 0.21, 0.04, 16], [dx, 0.93, 0], P.dunkel); walze(b, [0.17, 0.21, 0.12, 16], [dx, 1.01, 0], P.stahl); kasten(b, [0.24, 0.08, 0.02], [dx, 0.82, 0.19], P.dunkel, false); }
  return b;
}
function automat(g, P, [x, z], dreh = 0) {       // Snackautomat: Gehäuse, Scheibe mit Fächern, Bedienfeld, Ausgabeklappe
  const b = gruppe(g, [x, 0, z]); b.rotation.y = dreh;
  kissen(b, [0.95, 1.86, 0.78], [0, 0.04, 0], 0.03, lack(0xd0271d)); kasten(b, [0.9, 0.04, 0.74], [0, 0, 0], P.dunkel, false);
  tafel(b, [0.58, 1.2], [-0.13, 1.18, 0.3945], automatBild(), { hell: 0.75 }); kasten(b, [0.62, 1.24, 0.02], [-0.13, 0.56, 0.383], P.dunkel, false); kasten(b, [0.6, 1.22, 0.012], [-0.13, 0.57, 0.403], glas(0xdfeef4, 0.12), false);
  kasten(b, [0.2, 0.62, 0.02], [0.31, 1.0, 0.39], P.stahl, false); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) kasten(b, [0.036, 0.036, 0.012], [0.26 + j * 0.05, 1.2 + i * 0.055, 0.402], P.dunkel, false);
  tafel(b, [0.16, 0.07], [0.31, 1.5, 0.402], ledBild("2,50", { b: 128, h: 56, farbe: "#39e06a" }), { hell: 1 }); kasten(b, [0.07, 0.012, 0.014], [0.31, 1.1, 0.402], P.dunkel, false);
  kasten(b, [0.56, 0.2, 0.02], [-0.13, 0.24, 0.39], P.dunkel, false); kasten(b, [0.5, 0.03, 0.03], [-0.13, 0.4, 0.4], P.stahl, false);
  tafel(b, [0.9, 0.2], [0, 1.78, 0.392], zeichenBild("SNACKS", { grund: "#d0271d", b: 512, h: 128, gross: 0.56 }), { hell: 0.5 });
  return b;
}
function notrufsaeule(g, P, [x, z]) {            // Notruf und Auskunft: Säule mit Lautsprecher, rotem und blauem Knopf, Leuchte obenauf
  const b = gruppe(g, [x, 0, z]); kissen(b, [0.34, 1.9, 0.24], [0, 0, 0], 0.04, lack(0xe9e6de)); kasten(b, [0.36, 0.14, 0.26], [0, 0, 0], P.dunkel, false);
  tafel(b, [0.3, 0.22], [0, 1.64, 0.122], zeichenBild("SOS", { grund: "#d0271d", b: 256, h: 180, gross: 0.62 }), { hell: 0.4 }); tafel(b, [0.3, 0.14], [0, 1.02, 0.122], zeichenBild("Info", { grund: "#1f4fa8", b: 256, h: 120, gross: 0.62 }), { hell: 0.3 });
  walze(b, [0.05, 0.05, 0.03, 16], [0, 1.4, 0.125], lack(0xd0271d), "z", false); walze(b, [0.05, 0.05, 0.03, 16], [0, 0.84, 0.125], lack(0x1f4fa8), "z", false); for (let i = 0; i < 4; i++) kasten(b, [0.2, 0.012, 0.01], [0, 1.2 + i * 0.03, 0.122], P.dunkel, false);
  walze(b, [0.06, 0.08, 0.12, 12], [0, 1.96, 0], leucht(0x3f8fff, 0.9)); return b;
}
function entwerter(g, P, [x, z]) { const b = gruppe(g, [x, 0, z]); stab(b, [0, 0, 0], [0, 1.0, 0], 0.03, P.stahl); kissen(b, [0.2, 0.3, 0.14], [0, 0.98, 0], 0.025, lack(0xf2bc12)); kasten(b, [0.12, 0.02, 0.1], [0, 1.08, 0.03], P.dunkel, false); tafel(b, [0.12, 0.06], [0, 1.2, 0.072], ledBild("OK", { b: 96, h: 48, farbe: "#39e06a" }), { hell: 1 }); return b; }
function schaukasten(g, P, [x, z], textur, dreh = 0) {      // Vitrine auf zwei Beinen
  const b = gruppe(g, [x, 0, z]); b.rotation.y = dreh; for (const dx of [-0.5, 0.5]) stab(b, [dx, 0, 0], [dx, 1.9, 0], 0.028, P.stahl); kasten(b, [1.1, 1.3, 0.07], [0, 0.6, 0], P.dunkel);
  tafel(b, [1.0, 1.2], [0, 1.25, 0.04], textur, { hell: 0.45 }); kasten(b, [1.02, 1.22, 0.01], [0, 0.64, 0.05], glas(0xdfeef4, 0.1), false); return b;
}
function treppe(g, P, [x, z], stufen = 14) {     // Treppe nach oben (weg von der Kamera nicht nötig: Sie steht seitlich und führt in -X-Richtung hinauf)
  const b = gruppe(g, [x, 0, z]), stein = mat(0x8d9199);
  for (let i = 0; i < stufen; i++) { kasten(b, [0.3, 0.17, 2.2], [-i * 0.3, i * 0.17, 0], stein); kasten(b, [0.05, 0.012, 2.2], [-i * 0.3 + 0.125, (i + 1) * 0.17, 0], mat(0xe9b21a), false); }
  for (const dz of [-1.14, 1.14]) { kasten(b, [stufen * 0.3 + 0.3, 0.12, 0.08], [0, 0, 0], P.stahl, false).visible = false; stab(b, [0.2, 0.95, dz], [-stufen * 0.3 + 0.2, 0.95 + stufen * 0.17, dz], 0.025, P.stahl, 8, false);
    for (let i = 0; i <= stufen; i += 3) stab(b, [-i * 0.3 + 0.2, i * 0.17, dz], [-i * 0.3 + 0.2, 0.95 + i * 0.17, dz], 0.018, P.stahl, 6, false); }
  kasten(b, [stufen * 0.3 + 0.6, 0.3, 2.5], [-stufen * 0.15, stufen * 0.17, 0], schwarz(0x0b0c10), false).position.y += 1.6;
  return b;
}

/**
 * Bahnsteig einer U-Bahn-Station. Kante bei z = 1,42, Bahnsteig bis z = 10. Die Kamera steht auf dem Bahnsteig und schaut zum Gleis.
 * o.name = Stationsname (Standard „Marktplatz“), o.laenge = Länge (Standard 64 m).
 * Boden aus Platten mit Blindenleitstreifen und weißer Linie, Bahnsteigkante, Gleis mit Stromschiene, geflieste Rückwand mit Farbband, Stationsschildern und Plakaten,
 * Decke mit Unterzügen und Lichtbändern, hängende Zuganzeige mit Uhr, geflieste Stützen, Bänke, Abfalleimer, Snackautomat, Notrufsäule, Entwerter, Fahrplan-Vitrine, Treppe, Tunnelmünder mit Signal.
 * userData: zeige(t) (Uhr läuft), anzeige(text), plaetze = Sitzplätze auf den Bänken [[x, z], ...].
 */
export function bahnsteig(B, o = {}) {
  const g = new THREE.Group(), name = o.name || "Marktplatz", LA = o.laenge ?? 64, K = 1.42, TIEF = 10, ZW = -2.45, HD = 3.55, R = zufall("station" + name);
  const P = { stahl: lack(0xb9bec6, { metalness: 0.55, roughness: 0.34 }), dunkel: mat(0x24262d), gitter: lack(0x9aa0aa, { metalness: 0.5, roughness: 0.45 }), band: mat(0x1f8f8a), weiss: mat(0xf0eee6) };
  const fl = fliesenBild("wand", ["#e9e4d2", "#e3decb", "#ece8d8", "#dfd9c6"], "#b9b3a0"), flBand = fliesenBild("band", ["#1f8f8a", "#1b827d", "#23998f"], "#12605c");
  // Bahnsteig: Platten, Kantenstein, weiße Linie, Leitstreifen mit Rillen, Stirnfläche zum Gleis mit Sicherheitsraum
  kasten(g, [LA, 0.2, TIEF - K], [0, -0.2, (TIEF + K) / 2], mat(0xffffff, { map: kachel(plattenBild(), LA / 1.2, (TIEF - K) / 1.2), roughness: 0.85 }), false);
  kasten(g, [LA, 0.07, 0.34], [0, -0.06, K + 0.17], mat(0xc9c6bc, { roughness: 0.7 }), false); kasten(g, [LA, 0.012, 0.1], [0, 0.002, K + 0.44], P.weiss, false);
  kasten(g, [LA, 0.014, 0.3], [0, 0, K + 0.75], mat(0xffffff, { map: kachel(rillenBild(), LA / 0.3, 1), roughness: 0.8 }), false);
  kasten(g, [LA, -G - 0.2 + 0.3, 0.2], [0, G - 0.3, K + 0.3], mat(0x33363d), false); kasten(g, [LA, 0.5, 0.5], [0, G - 0.3, K + 0.65], schwarz(0x08090c), false); kasten(g, [LA, 0.06, 0.03], [0, -0.42, K + 0.19], mat(0xd0271d), false);
  kasten(g, [LA, 1.0, TIEF - K - 0.4], [0, G - 0.3, (TIEF + K) / 2 + 0.2], mat(0x2a2c33), false);
  // Gleis
  const gl = gleis(LA + 30); g.add(gl);
  // Rückwand hinter dem Gleis: Fliesen, Farbband in Augenhöhe, Sockel, Kabelkanal, Stationsschilder, Plakate in Rahmen, Wandlampen
  kasten(g, [LA, HD - G + 0.3, 0.3], [0, G - 0.3, ZW - 0.15], mat(0xffffff, { map: kachel(fl, LA / 0.8, (HD - G + 0.3) / 0.8), roughness: 0.55 }), false);
  kasten(g, [LA, 0.42, 0.02], [0, 1.72, ZW + 0.011], mat(0xffffff, { map: kachel(flBand, LA / 0.84, 0.5), roughness: 0.5 }), false); kasten(g, [LA, 0.9, 0.05], [0, G - 0.3, ZW + 0.025], mat(0x4a4e58), false);
  kasten(g, [LA, 0.14, 0.12], [0, 3.05, ZW + 0.06], P.dunkel, false);
  for (let i = 0, x = -LA / 2 + 5; x < LA / 2 - 3; x += 8.5, i++) {
    if (i % 2 === 0) { tafel(g, [3.3, 0.71], [x, 2.45, ZW + 0.03], namensBild(name), { hell: 0.35 }); kasten(g, [3.4, 0.81, 0.03], [x, 2.045, ZW + 0.01], P.stahl, false); }
    else { tafel(g, [3.0, 1.0], [x, 1.05 + 0.5 - 0.25, ZW + 0.05], werbeBild(i + 1), { hell: 0.4 }); kasten(g, [3.14, 1.14, 0.05], [x, 0.73, ZW + 0.02], P.stahl, false);
      for (const dx of [-1.2, 1.2]) { kasten(g, [0.3, 0.05, 0.1], [x + dx, 1.9, ZW + 0.1], P.dunkel, false); kasten(g, [0.26, 0.025, 0.04], [x + dx, 1.895, ZW + 0.12], leucht(0xfff4d8, 1), false); } }
  }
  // Decke: Platte, Unterzüge, zwei Reihen Lichtbänder, Kabelpritsche. Stirnwände mit Tunnelmund und Signal.
  kasten(g, [LA, 0.3, TIEF - ZW + 0.3], [0, HD, (TIEF + ZW) / 2], mat(0xc9ccd2), false);
  for (let x = -LA / 2 + 2; x < LA / 2; x += 4) kasten(g, [0.4, 0.34, TIEF - ZW], [x, HD - 0.34, (TIEF + ZW) / 2], mat(0xb4b7be), false);
  for (const z of [K + 1.3, 6.4]) for (let x = -LA / 2 + 4; x < LA / 2 - 2; x += 4) { kasten(g, [2.5, 0.06, 0.24], [x, HD - 0.46, z], P.dunkel, false); kasten(g, [2.4, 0.03, 0.16], [x, HD - 0.485, z], leucht(0xf8fbff, 1), false); for (const dx of [-1.1, 1.1]) stab(g, [x + dx, HD - 0.4, z], [x + dx, HD, z], 0.012, P.stahl, 6, false); }
  kasten(g, [LA, 0.05, 0.4], [0, HD - 0.5, 9.6], P.gitter, false);
  for (const v of [-1, 1]) { const ex = v * LA / 2; kasten(g, [0.5, HD - G + 0.3, TIEF - ZW], [ex + v * 0.25, G - 0.3, (TIEF + ZW) / 2], mat(0xffffff, { map: kachel(fl, 1, (HD - G) / 0.8), roughness: 0.6 }), false);
    kasten(g, [0.1, 3.3 - G, 3.7], [ex - v * 0.01, G - 0.3, -0.45], schwarz(0x030304), false);                                         // Tunnelmund
    for (const [yy, f, an] of [[1.9, 0x24e06a, v > 0 ? 1 : 0.2], [1.68, 0xe0281e, v > 0 ? 0.2 : 1]]) walze(g, [0.07, 0.07, 0.04, 14], [ex - v * 0.1, yy, K - 0.25], leucht(f, an), "x", false);
    kasten(g, [0.1, 0.6, 0.26], [ex - v * 0.06, 1.5, K - 0.25], P.dunkel, false); }
  // Zuganzeige mit Uhr, hängt über der Bahnsteigkante
  const anz = gruppe(g, [o.anzeigeX ?? 3.2, 2.5, K + 1.0]); for (const dx of [-0.8, 0.8]) stab(anz, [dx, 0.4, 0], [dx, HD - 2.5, 0], 0.02, P.stahl, 6, false);
  kissen(anz, [2.1, 0.5, 0.2], [0, -0.05, 0], 0.03, P.dunkel, false); const led = [];
  for (const [zz, dr] of [[0.102, 0], [-0.102, PI]]) led.push(tafel(anz, [1.96, 0.36], [0, 0.2, zz], ledBild(o.anzeige || "U1  Hafen     2 min", { b: 768, h: 140 }), { drehY: dr, hell: 1 }));
  const uhr = gruppe(g, [(o.anzeigeX ?? 3.2) + 1.75, 2.72, K + 1.0]); stab(uhr, [0, 0.3, 0], [0, HD - 2.72, 0], 0.02, P.stahl, 6, false); walze(uhr, [0.32, 0.32, 0.12, 24], [0, 0, 0], P.dunkel, "z", false); const zeiger = [];
  for (const [zz, dr] of [[0.062, 0], [-0.062, PI]]) { const blatt = gruppe(uhr, [0, 0, zz]); blatt.rotation.y = dr; tafel(blatt, [0.6, 0.6], [0, 0, 0], uhrBild(), { hell: 0.7 });
    const st = gruppe(blatt, [0, 0, 0.004]), mi = gruppe(blatt, [0, 0, 0.006]), se = gruppe(blatt, [0, 0, 0.008]); kasten(st, [0.03, 0.17, 0.004], [0, -0.02, 0], schwarz(0x17181c), false); kasten(mi, [0.02, 0.26, 0.004], [0, -0.02, 0], schwarz(0x17181c), false); kasten(se, [0.008, 0.27, 0.004], [0, -0.04, 0], leucht(0xd0271d, 1), false); zeiger.push([st, mi, se]); }
  // Stützenreihe: gefliest, mit Farbband, Stationsschild, Gleisnummer
  const stuetzen = [];
  for (let x = -LA / 2 + 5; x < LA / 2 - 2; x += 6) { const s = gruppe(g, [x, 0, 5.5]); stuetzen.push(x);
    kasten(s, [0.56, HD, 0.56], [0, 0, 0], mat(0xffffff, { map: kachel(fl, 0.7, HD / 0.8), roughness: 0.55 }), false); kasten(s, [0.6, 0.42, 0.6], [0, 1.72, 0], mat(0xffffff, { map: kachel(flBand, 0.7, 0.5), roughness: 0.5 }), false); kasten(s, [0.62, 0.16, 0.62], [0, 0, 0], mat(0x4a4e58), false);
    tafel(s, [0.5, 0.5], [0, 2.6, 0.31], zeichenBild("U", { grund: "#1f4fa8" }), { hell: 0.4 }); tafel(s, [0.5, 0.5], [0, 2.6, -0.31], zeichenBild("U", { grund: "#1f4fa8" }), { drehY: PI, hell: 0.4 }); }
  // Einrichtung
  const plaetze = [];
  for (const x of [-10.2, 3.6, 12.8]) { sitzbank(g, P, [x, 4.6], PI); for (const dx of [-0.55, 0, 0.55]) plaetze.push([x + dx, 4.22]); }      // 15 cm vor der Sitzkante (4,37): gleiche Regel wie im Wagen
  abfalleimer(g, P, [-6.4, 4.9]); abfalleimer(g, P, [9.6, 4.9]); automat(g, P, [-3.6, 8.8], PI); automat(g, P, [15.2, 8.8], PI); notrufsaeule(g, P, [5.6, 4.9]); entwerter(g, P, [-13.2, 3.4]); entwerter(g, P, [17.5, 3.4]);
  schaukasten(g, P, [-17.0, 4.8], planBild(), PI); schaukasten(g, P, [7.6, 8.9], werbeBild(2), PI);
  treppe(g, P, [-21, 7.6]); tafel(g, [1.5, 0.4], [-19.6, 2.75, 6.4], zeichenBild("Ausgang ↑", { grund: "#1e9a4a", b: 512, h: 136, gross: 0.62 }), { drehY: PI / 2, hell: 0.9 });
  // Rückwand des Bahnsteigs (hinter der Kamera): gefliest, mit Farbband und Plakaten
  kasten(g, [LA, HD, 0.3], [0, 0, TIEF + 0.15], mat(0xffffff, { map: kachel(fl, LA / 0.8, HD / 0.8), roughness: 0.55 }), false); kasten(g, [LA, 0.42, 0.02], [0, 1.72, TIEF - 0.011], mat(0xffffff, { map: kachel(flBand, LA / 0.84, 0.5), roughness: 0.5 }), false);
  for (const [x, i] of [[-9, 3], [3.5, 5], [11, 0]]) { tafel(g, [3.0, 1.0], [x, 1.2, TIEF - 0.03], werbeBild(i), { drehY: PI, hell: 0.4 }); kasten(g, [3.14, 1.14, 0.04], [x, 0.63, TIEF - 0.02], P.stahl, false); }
  // Kleinkram: Kamera an der Decke, Lautsprecher, Feuerlöscherkasten an einer Stütze, weggeworfene Zeitung, Becher
  for (const x of [-8, 10]) { stab(g, [x, HD, K + 2.4], [x, HD - 0.3, K + 2.4], 0.02, P.stahl, 6, false); kasten(g, [0.26, 0.1, 0.1], [x + 0.1, HD - 0.42, K + 2.4], P.weiss, false); walze(g, [0.035, 0.035, 0.04, 10], [x + 0.25, HD - 0.37, K + 2.4], P.dunkel, "x", false); }
  for (let x = -LA / 2 + 6; x < LA / 2; x += 12) walze(g, [0.16, 0.12, 0.14, 14], [x, HD - 0.14, 3.6], P.weiss, "y", false);
  kasten(g, [0.34, 0.5, 0.16], [-3, 0.75, 5.5 + 0.36], lack(0xd0271d), false); tafel(g, [0.2, 0.2], [-3, 1.0, 5.5 + 0.445], zeichenBild("F", { grund: "#f6f4ee", farbe: "#d0271d" }), {});
  const zeitung = kasten(g, [0.34, 0.012, 0.26], [4.9, 0.0, 3.6], mat(0xe9e6de), false); zeitung.rotation.y = 0.5; kasten(g, [0.3, 0.004, 0.05], [4.9, 0.012, 3.6], mat(0x6a6e78), false).rotation.y = 0.5;
  walze(g, [0.04, 0.03, 0.1, 12], [-4.9, 0.03, 6.2], mat(0xe9573f), "x"); walze(g, [0.03, 0.03, 0.2, 10], [13.7, 0.03, 4.9], glas(0x3f9d5c, 0.6), "z");
  // Punktlichter: wenige, sie geben dem Boden Glanzstellen
  for (const x of [-12, 0, 12]) { const l = new THREE.PointLight(0xf4f8ff, 0, 14, 1.6); l.position.set(x, HD - 0.7, K + 1.3); l.userData = { basis: 9, immer: 1 }; g.add(l); B?.lampen.push(l); }
  Object.assign(g.userData, { plaetze, stuetzen, kante: K, laenge: LA,
    zeige(t) { const s = 10 * 3600 + 8 * 60 + 12 + t; for (const [st, mi, se] of zeiger) { st.rotation.z = -(s / 43200) * 2 * PI; mi.rotation.z = -(s / 3600) * 2 * PI; se.rotation.z = -Math.floor(s) / 60 * 2 * PI; } },
    anzeige(text) { const tx = ledBild(text, { b: 768, h: 140 }); for (const m of led) { m.material.map = tx; m.material.needsUpdate = true; } } });
  g.userData.zeige(0); return g;
}
