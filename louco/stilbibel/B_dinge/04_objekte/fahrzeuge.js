// Fuhrpark (Stil-Bibel Teil 4 und Teil 10): Autos, Zweiräder und Züge.
// Gebaut wie das Auto in objekte.js: Seitenriss ausziehen, Scheiben und Details knapp über dem Lack, Räder als eigene Gruppen.
//
// Grundsätze
//   - Alles in Metern. Ursprung = Mitte der Standfläche auf dem Boden. Die Front zeigt nach +X, die Räder drehen um Z.
//   - Jedes Fahrzeug: FUHRPARK.<name>.bau(farbe, optionen) liefert eine THREE.Group mit
//       userData.fahre(weg, nick, hub, brems)   weg = gefahrene Strecke (dreht Räder, Kurbeln, Kuppelstangen), nick = Karosserie nach vorn (+) geneigt,
//                                                hub = Federweg nach oben, brems = Bremslicht 0..1
//       userData.laenge / breite / hoehe        Außenmaße, bei Zügen laenge = Länge über Puffer
//       userData.sitz / griffe                  Plätze und Griffpunkte für eine Figur (wo es sie gibt)
//       userData.reiter                         Zweiräder: Sattel, Griff, Kurbel oder Rasten für den Fahrer (siehe B_dinge/04_objekte/insassen.js, reiter())
//       userData.plaetze / lenkrad              Autos mit bau(farbe, { innen: true }), Cabrio immer: Plätze (ort = Hüftgelenk) und Lenkrad für insasse()
//       userData.tuer(wer, 0..1) / tueren       Autos mit { innen: true }: vordere Türen "fahrer" und "beifahrer" schwenken auf (1 = 69 Grad), tueren[wer].userData.griff = Griffpunkt
//                                               Loks und Personenwagen mit { innen: true }: Fenster als Durchblick, userData.plaetze für Lokführer und Fahrgäste
//       Optionen für Figuren: fahrrad { fahrer: true } senkt den Sattel, pkw und lieferwagen { innen: true } machen die Fenster durchsichtig.
//   - Züge stehen auf der Schienenoberkante (SCHIENE über dem Boden). Mit Option gleis: true liegt ein passendes Gleis darunter.
//   - Nichts ist zufällig: Gleiche Farbe und gleiche Optionen ergeben exakt dasselbe Fahrzeug. Der Bausatz wählt Farbe und Optionen aus der Saat.
//   - Kein Netz hängt an einem anderen Netz und keine Geometrie wird doppelt benutzt: So kann der Bausatz jedes Fahrzeug je Material zusammenführen.
import * as THREE from "three";

const PI = Math.PI, TAU = PI * 2;
export const SCHIENE = 0.44;

// ------------------------------------------------------------------ Material
const stoff = (farbe, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.6, ...o }); m.userData.eigen = true; return m; };
const METALL = { metalness: 0.75, roughness: 0.3 };
/** Lampe, die der Licht-Stimmung folgt, sobald das Fahrzeug im Bausatz angemeldet ist: basis = Stärke bei Nacht, immer = Anteil am Tag. */
const lampe = (farbe, glut, kraft, basis, immer) => { const m = stoff(farbe, { roughness: 0.3, emissive: glut, emissiveIntensity: kraft }); m.userData.basis = basis; m.userData.immer = immer; return m; };
function palette(farbe) {
  const lack = new THREE.MeshPhysicalMaterial({ color: farbe, roughness: 0.32, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }); lack.userData.eigen = true;
  return { lack, licht: lampe(0x222222, 0xfff2c0, 1.7, 3.2, 0.53), bremse: stoff(0x3a0606, { roughness: 0.3, emissive: 0xff2010, emissiveIntensity: 0.5 }), blinker: stoff(0xff9a1a, { roughness: 0.3, emissive: 0xff7a00, emissiveIntensity: 0.5 }),
    glas: stoff(0x1b2b3d, { roughness: 0.05, metalness: 0.85 }), schwarz: stoff(0x17181c, { roughness: 0.55 }), fuge: stoff(0x0c0d10, { roughness: 0.8 }), chrom: stoff(0xd5d9de, METALL), gummi: stoff(0x16161a, { roughness: 0.9 }),
    felge: stoff(0x3a3e46, METALL), schild: stoff(0xf1f1e8, { roughness: 0.5 }), stahl: stoff(0x8b9098, METALL), dunkel: stoff(0x1c1d22, { roughness: 0.7 }),
    klar: stoff(0xbcd6e6, { roughness: 0.06, transparent: true, opacity: 0.2, depthWrite: false }), polster: stoff(0x3b3d45, { roughness: 0.85 }) };
}

// ------------------------------------------------------------------ Bausteine
/** Eigene Gruppe, die beim Zusammenführen erhalten bleibt (Karosserie, Rad, Kurbel). */
function gruppe(eltern, ort = [0, 0, 0]) { const n = new THREE.Group(); n.position.set(...ort); n.userData.frei = true; eltern.add(n); return n; }
/** Zieht einen Umriss (THREE.Shape in X/Y) zu einem Körper aus. tiefe = ganze Dicke in Z (mittig), rund = Kantenrundung. */
function ausziehen(form, tiefe, rund = 0, bogen = 10) {
  const kern = tiefe - 2 * rund;
  return new THREE.ExtrudeGeometry(form, { depth: kern, bevelEnabled: rund > 0, bevelThickness: rund, bevelSize: rund, bevelOffset: -rund, bevelSegments: 2, curveSegments: bogen }).translate(0, 0, -kern / 2);
}
const umriss = (punkte) => new THREE.Shape(punkte.map(([x, y]) => new THREE.Vector2(x, y)));
const rechteck = (x0, y0, x1, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];
/** Fenster als Durchblick quer durch einen Körper (o.innen): Loch im Umriss, durchsichtige Scheiben außen, dunkle Laibung innen. halb = halbe Breite des Körpers. */
function durchblick(k, P, form, e, halb, rund = 0) {
  form.holes.push(new THREE.Path(e.map(([x, y]) => new THREE.Vector2(x, y))));
  const xs = e.map((p) => p[0]), ys = e.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), t = 2 * (halb - rund) - 0.04;
  for (const s of [-1, 1]) teil(k, ausziehen(umriss(e), 0.012), P.klar, [0, 0, s * (halb - rund - 0.03)], false);
  for (const y of [y0 + 0.002, y1 - 0.014]) kasten(k, [x1 - x0, 0.012, t], [(x0 + x1) / 2, y, 0], P.dunkel, false);
  for (const x of [x0 + 0.008, x1 - 0.008]) kasten(k, [0.012, y1 - y0, t], [x, y0, 0], P.dunkel, false);
}
function teil(g, geo, mat, ort = [0, 0, 0], schatten = true) { const m = new THREE.Mesh(geo, mat); m.position.set(...ort); m.castShadow = schatten; m.receiveShadow = true; g.add(m); return m; }
/** Kasten. Ort = Mitte der Grundfläche (y = Unterkante). */
const kasten = (g, [b, h, t], [x, y, z], mat, schatten = true) => teil(g, new THREE.BoxGeometry(b, h, t), mat, [x, y + h / 2, z], schatten);
/** Walze längs einer Achse, Ort = Mitte. r1 liegt am Ende in Plus-Richtung der Achse. */
function walze(g, [r1, r2, l, n = 14], ort, mat, achse = "z", schatten = true) {
  const geo = new THREE.CylinderGeometry(r1, r2, l, n); if (achse === "z") geo.rotateX(PI / 2); else if (achse === "x") geo.rotateZ(-PI / 2);
  return teil(g, geo, mat, ort, schatten);
}
/** Gerader Stab von a nach b. r = Radius oder [Radius bei a, Radius bei b]. */
function stab(g, a, b, r, mat, n = 7, schatten = true) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), [ra, rb] = Array.isArray(r) ? r : [r, r];
  const m = teil(g, new THREE.CylinderGeometry(rb, ra, d.length(), n), mat, A.clone().add(B).multiplyScalar(0.5).toArray(), schatten);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}
/** Gebogenes Rohr durch Punkte. */
function rohr(g, punkte, r, mat, n = 7, schatten = true) {
  const kurve = new THREE.CatmullRomCurve3(punkte.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.3);
  return teil(g, new THREE.TubeGeometry(kurve, (punkte.length - 1) * 6, r, n, false), mat, undefined, schatten);
}
/** Ei: Kugel mit drei Halbachsen. */
const ei = (g, [rx, ry, rz], ort, mat, schatten = true) => teil(g, new THREE.SphereGeometry(1, 18, 12).scale(rx, ry, rz), mat, ort, schatten);
/** Drehteil um die Hochachse aus einem Profil [[Radius, Höhe], ...]. */
const drehteil = (g, profil, ort, mat, n = 16) => teil(g, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0005), y)), n), mat, ort);
/** Körper mit dem Querschnitt [[z, y], ...], längs X ausgezogen (Tonnendach, Schotterbett). */
const laengs = (g, schnitt, laenge, x, mat, rund = 0, schatten = true) => teil(g, ausziehen(umriss(schnitt), laenge, rund).rotateY(PI / 2), mat, [x, 0, 0], schatten);
/** Dünne Platte auf einer Schräge des Seitenrisses von a nach b (Scheiben): anteil = [von, bis] der Strecke, breite in Z. Liegt um "vor" über der Fläche. */
function schraege(g, a, b, [von, bis], breite, mat, dicke = 0.03, vor = 0.008) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), s = dx < 0 ? 1 : -1, nx = s * dy / l, ny = -s * dx / l, m = (von + bis) / 2;
  const p = teil(g, new THREE.BoxGeometry(l * (bis - von), dicke, breite), mat, [a[0] + dx * m + nx * (vor - dicke / 2), a[1] + dy * m + ny * (vor - dicke / 2), 0], false);
  p.rotation.z = Math.atan2(dy, dx); return p;
}
/** Nummernschild ohne Schrift: helle Tafel mit dunklen Blöcken. zeichen = Breiten 0..1. v = Blickrichtung (+1 nach vorn, -1 nach hinten). */
function kennzeichen(k, P, x, y, v, zeichen = [0.5, 0.3, 0.7, 0.4, 0.6, 0.5], b = 0.46, h = 0.1) {
  kasten(k, [0.02, h, b], [x, y, 0], P.schild, false);
  const f = b / 0.46, n = b < 0.3 ? 3 : 6; let z = -b / 2 + 0.05 * f;
  for (const q of zeichen.slice(0, n)) { const w = (0.02 + q * 0.025) * f * (n === 3 ? 1.6 : 1); kasten(k, [0.006, h * 0.5, w], [x + v * 0.011, y + h * 0.25, z + w / 2], P.fuge, false); z += w + 0.015 * f * (n === 3 ? 1.6 : 1); }
}
/** Nummerntafel an der Wagenseite (Züge): läuft durch den Wagen und schaut auf beiden Seiten heraus. halb = halbe Wagenbreite an dieser Stelle. */
function tafel(k, P, x, y, halb, zeichen = [0.5, 0.3, 0.7, 0.4, 0.6, 0.5], b = 0.5, h = 0.13) {
  kasten(k, [b, h, 2 * halb + 0.012], [x, y, 0], P.schild, false);
  let xx = x - b / 2 + 0.05; for (const q of zeichen) { const w = 0.02 + q * 0.025; kasten(k, [w, h * 0.5, 2 * halb + 0.02], [xx + w / 2, y + h * 0.25, 0], P.fuge, false); xx += w + 0.02; }
}

// ------------------------------------------------------------------ Räder
/** Autorad: Reifen mit runder Schulter, dunkle Felge, fünf helle Speichen, Felgenrand und Nabe. */
function autoRad(g, P, x, z, R, breite = 0.24) {
  const r = gruppe(g, [x, R, z]), s = R / 0.33, b = breite / 0.24;
  teil(r, new THREE.LatheGeometry([[0.2, -0.12], [0.3, -0.12], [0.33, -0.085], [0.33, 0.085], [0.3, 0.12], [0.2, 0.12]].map(([q, y]) => new THREE.Vector2(q * s, y * b)), 22).rotateX(PI / 2), P.gummi);
  walze(r, [0.215 * s, 0.215 * s, 0.19 * b, 18], [0, 0, 0], P.felge, "z", false); walze(r, [0.06 * s, 0.06 * s, 0.235 * b, 10], [0, 0, 0], P.chrom, "z", false);
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; teil(r, new THREE.BoxGeometry(0.16 * s, 0.05 * s, 0.215 * b), P.chrom, [Math.cos(a) * 0.125 * s, Math.sin(a) * 0.125 * s, 0], false).rotation.z = a; }
  for (const v of [-1, 1]) teil(r, new THREE.TorusGeometry(0.2 * s, 0.018 * s, 6, 20), P.chrom, [0, 0, v * 0.1 * b], false);
  return r;
}
/** Fahrradrad: schmaler Reifen, Felge, Speichen, Nabe, zwei Reflektoren. */
function speichenRad(eltern, P, x, r, dick, n = 9) {
  const w = gruppe(eltern, [x, r, 0]);
  teil(w, new THREE.TorusGeometry(r - dick, dick, 8, 30), P.gummi); teil(w, new THREE.TorusGeometry(r - 2 * dick - 0.005, 0.008, 5, 30), P.chrom, undefined, false);
  for (let i = 0; i < n; i++) teil(w, new THREE.BoxGeometry(2 * (r - 2 * dick), 0.004, 0.004), P.chrom, [0, 0, (i % 2 ? 1 : -1) * 0.012], false).rotation.z = i / n * PI;
  walze(w, [0.02, 0.02, 0.1, 8], [0, 0, 0], P.chrom, "z", false);
  for (const a of [0.6, 3.7]) teil(w, new THREE.BoxGeometry(0.06, 0.02, 0.012), P.blinker, [Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, 0], false).rotation.z = a + PI / 2;
  return w;
}
/** Motorradrad: dicker Reifen, Gussfelge mit fünf Speichen, Bremsscheibe. */
function gussRad(eltern, P, x, r, dick) {
  const w = gruppe(eltern, [x, r, 0]), ri = r - 2 * dick;
  teil(w, new THREE.TorusGeometry(r - dick, dick, 10, 28), P.gummi); walze(w, [ri + 0.01, ri + 0.01, dick * 1.3, 22], [0, 0, 0], P.felge, "z", false); walze(w, [ri * 0.3, ri * 0.3, dick * 2, 12], [0, 0, 0], P.chrom, "z", false);
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; teil(w, new THREE.BoxGeometry(ri * 0.95, ri * 0.2, dick * 1.42), P.chrom, [Math.cos(a) * ri * 0.5, Math.sin(a) * ri * 0.5, 0], false).rotation.z = a; }
  walze(w, [ri * 0.62, ri * 0.62, 0.008, 18], [0, 0, dick * 0.85], P.stahl, "z", false);
  return w;
}
/** Eisenbahnrad auf der Schiene. speichen > 0: Speichenrad der Dampflok, zapfen = [Kurbelradius, Winkel] setzt den Kurbelzapfen für die Kuppelstange. */
function zugRad(g, P, x, z, r, { speichen = 0, mat = null, zapfen = null } = {}) {
  const w = gruppe(g, [x, SCHIENE + r, z]), v = Math.sign(z) || 1, m = mat || P.stahl; w.userData.radius = r;
  if (speichen) {
    teil(w, new THREE.LatheGeometry([[r * 0.8, -0.065], [r, -0.065], [r, 0.065], [r * 0.8, 0.065], [r * 0.8, -0.065]].map(([q, y]) => new THREE.Vector2(q, y)), 26).rotateX(PI / 2), m);
    for (let i = 0; i < speichen; i++) { const a = i / speichen * TAU; teil(w, new THREE.BoxGeometry(r * 0.72, r * 0.075, 0.07), m, [Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46, 0], false).rotation.z = a; }
    walze(w, [r * 0.2, r * 0.2, 0.17, 12], [0, 0, 0], m, "z", false); walze(w, [r * 0.08, r * 0.08, 0.2, 8], [0, 0, 0], P.stahl, "z", false);
  } else { walze(w, [r, r, 0.13, 24], [0, 0, 0], m, "z"); walze(w, [r * 0.55, r * 0.55, 0.15, 16], [0, 0, 0], P.dunkel, "z", false); walze(w, [r * 0.2, r * 0.2, 0.19, 10], [0, 0, 0], P.stahl, "z", false); }
  walze(w, [r + 0.04, r + 0.04, 0.025, 24], [0, 0, -v * 0.075], P.stahl, "z", false);                                   // Spurkranz innen
  if (zapfen) { const [kr, a] = zapfen; walze(w, [0.05, 0.05, 0.18, 8], [Math.cos(a) * kr, Math.sin(a) * kr, v * 0.12], P.stahl, "z", false);
    teil(w, new THREE.BoxGeometry(r * 0.5, r * 0.22, 0.1), m, [-Math.cos(a) * r * 0.55, -Math.sin(a) * r * 0.55, 0], false).rotation.z = a; }      // Gegengewicht
  return w;
}

// ================================================================== AUTOS
/** Lenkrad mit Speichen und Lenksäule. ort = Mitte des Kranzes, neig = oben nach vorn geneigt. Liefert { kranz, radius }: kranz.rotation.x dreht das Rad. */
function lenkrad(k, P, ort, r = 0.16, neig = 0.4) {
  const n = gruppe(k, ort); n.rotation.z = -neig; const kranz = gruppe(n);
  teil(kranz, new THREE.TorusGeometry(r, 0.018, 6, 20).rotateY(PI / 2), P.schwarz); teil(kranz, new THREE.BoxGeometry(0.02, 0.026, 2 * r), P.schwarz, undefined, false);
  teil(kranz, new THREE.BoxGeometry(0.02, r, 0.026), P.schwarz, [0, -r / 2, 0], false); walze(kranz, [0.045, 0.045, 0.03, 10], [0.005, 0, 0], P.schwarz, "x", false);
  stab(n, [0, 0, 0], [0.26, 0, 0], 0.02, P.schwarz);
  return { kranz, radius: r };
}
/**
 * Hohle Kabine für Autos, in denen eine Figur sitzt (o.innen): Seitenwände mit Fensterlöchern, Dachhaut, durchsichtige Scheiben,
 * dunkler Boden auf Höhe der Gürtellinie, Lehnen mit Kopfstützen, Lenkrad. Trägt userData.plaetze und userData.lenkrad ein.
 * Die Plätze liegen so, dass der Kopf mittig im Seitenfenster sitzt. mass = Maßstab der Figur: In flachen Autos wird sie etwas kleiner, damit der Kopf ins Fenster passt.
 */
function kabine(g, k, P, A, { dach, buchten, VORN, HINTEN, KB, yb, yt, xF, tuer = null }) {
  const { G, H } = A, [ws0, ws1] = A.ws, [hs0, hs1] = A.hs, steil = A.heck === "steil", zw = KB / 2 - 0.03, loch = (e) => new THREE.Path(e.map(([x, y]) => new THREE.Vector2(x, y)));
  let wand = dach, fest = buchten;
  if (tuer) {      // Die vordere Fensterbucht gehört zur Tür: Die feste Wand ist dort ausgeklinkt, der Fensterrahmen schwenkt mit dem Türblatt.
    const vorn = buchten[buchten.length - 1], y0 = HINTEN[0][1], y1 = yt + 0.03, D = [[tuer.hinten + 0.004, y0], [tuer.hinten + 0.004, y1], [xF(y1) + 0.035, y1], [xF(y0) + 0.035, y0]];
    wand = new THREE.Shape(); wand.moveTo(...HINTEN[0]); wand.lineTo(...HINTEN[1]); wand.quadraticCurveTo(hs1 + 0.04, H, hs1 + 0.14, H); wand.lineTo(ws1 - 0.18, H); wand.quadraticCurveTo(ws1 - 0.06, H, ...VORN[1]); wand.lineTo(...VORN[0]);
    for (const p of [D[3], D[2], D[1], D[0]]) wand.lineTo(...p); wand.closePath(); fest = buchten.slice(0, -1);
    const rahmen = umriss(D); rahmen.holes.push(loch(vorn));
    for (const t of Object.values(tuer.blaetter)) { const dz = t.userData.seite * (zw - A.HB);
      teil(t, ausziehen(rahmen, 0.05).translate(-t.position.x, 0, 0), P.lack, [0, 0, dz]); teil(t, ausziehen(umriss(vorn), 0.012).translate(-t.position.x, 0, 0), P.klar, [0, 0, dz], false); }
  }
  for (const e of fest) wand.holes.push(loch(e));
  for (const s of [-1, 1]) { teil(k, ausziehen(wand, 0.06, tuer ? 0.015 : 0.025), P.lack, [0, 0, s * zw]); for (const e of fest) teil(k, ausziehen(umriss(e), 0.012), P.klar, [0, 0, s * zw], false); }
  const haut = new THREE.Shape(); haut.moveTo(hs1, H - 0.04); haut.quadraticCurveTo(hs1 + 0.04, H, hs1 + 0.14, H); haut.lineTo(ws1 - 0.18, H); haut.quadraticCurveTo(ws1 - 0.06, H, ws1, H - 0.05); haut.lineTo(ws1 - 0.03, H - 0.1); haut.lineTo(hs1 + 0.04, H - 0.09); haut.closePath();
  teil(k, ausziehen(haut, KB - 0.1), P.lack);
  for (const s of [-1, 1]) for (const kante of [VORN, HINTEN]) schraege(k, kante[0], kante[1], [0, 1], 0.1, P.lack, 0.05, 0.004).position.z = s * (KB / 2 - 0.08);      // Säulen neben Front- und Heckscheibe
  const tief = steil ? 0.36 : 0.14; schraege(k, HINTEN[0], HINTEN[1], [0, tief], KB - 0.12, P.lack, 0.05, 0.004);
  schraege(k, VORN[0], VORN[1], [0.02, 0.98], KB - 0.2, P.klar, 0.02, 0); schraege(k, HINTEN[0], HINTEN[1], [tief, 0.98], KB - 0.2, P.klar, 0.02, 0);
  // dunkler Boden: verdeckt den Lack unter den Fenstern. Über dem Türausschnitt fehlt er, dort schaut man in den Fußraum.
  for (const [a, b] of tuer ? [[hs0 + 0.03, tuer.hinten + tuer.rand], [tuer.vorn - tuer.rand, ws0 - 0.03]] : [[hs0 + 0.03, ws0 - 0.03]]) kasten(k, [b - a, 0.012, KB - 0.12], [(a + b) / 2, G - 0.004, 0], P.dunkel, false);
  const mass = Math.min(1, Math.max(0.84, (yt - yb) / 0.44)), yh = (yb + yt) / 2 - 0.714 * mass, mitte = (e) => e.reduce((s, p) => s + p[0], 0) / 4;
  const xs = mitte(buchten[buchten.length - 1]) - 0.06, zs = Math.min(0.37, KB / 2 - 0.33), plaetze = [{ ort: [xs, yh, -zs], rolle: "fahrer", mass }, { ort: [xs, yh, zs], rolle: "beifahrer", mass }];
  if (buchten.length > 1) { const xr = Math.max(mitte(buchten[buchten.length - 2]), xs - 0.9); plaetze.push({ ort: [xr, yh, -zs], rolle: "hinten", mass }, { ort: [xr, yh, zs], rolle: "hinten", mass }); }
  for (const p of plaetze) { const [x, , z] = p.ort; kasten(k, [0.1, 0.24, 0.4], [x - 0.25 * mass, G, z], P.polster, false); kasten(k, [0.08, Math.min(0.15, H - 0.12 - G - 0.26), 0.22], [x - 0.26 * mass, G + 0.26, z], P.polster, false); }
  if (tuer) for (const p of plaetze.slice(0, 2)) { const [x, y, z] = p.ort, sitz = y - 0.07;      // Vordersitze im Türausschnitt: Polster bis zum Boden, Lehne bis zur Gürtellinie, Füße im Fußraum
    kasten(k, [0.46, Math.max(0.03, sitz - tuer.boden), 0.42], [x + 0.03, tuer.boden, z], P.polster, false); kasten(k, [0.1, G - sitz, 0.4], [x - 0.25 * mass, sitz, z], P.polster, false);
    p.tuer = z < 0 ? "fahrer" : "beifahrer"; p.fuss = [Math.min(x + 0.42 * mass, tuer.vorn - tuer.rand - 0.08), tuer.boden + 0.012]; }
  kasten(k, [0.3, 0.05, KB - 0.14], [ws0 - 0.2, G, 0], P.dunkel, false);                                                    // Armaturenbrett
  Object.assign(g.userData, { plaetze, lenkrad: lenkrad(k, P, [xs + 0.22 * mass + 0.02, G - 0.03, -zs]) });
}
const PKW = {
  kleinwagen: { L: 3.62, HB: 0.82, RAD: 0.3, UNTEN: 0.25, G: 0.92, H: 1.47, vorn: 0.66, hinten: 0.62, nase: 0.74, ws: [0.98, 0.42], hs: [-1.73, -1.45], saeulen: [-0.14], tueren: 2, heck: "steil" },
  limousine: { L: 4.5, HB: 0.89, RAD: 0.32, UNTEN: 0.24, G: 0.9, H: 1.4, vorn: 0.86, hinten: 0.96, nase: 0.7, ws: [1.0, 0.36], hs: [-1.36, -0.76], saeulen: [-0.2], tueren: 4, heck: "stufe" },
  kombi: { L: 4.56, HB: 0.89, RAD: 0.32, UNTEN: 0.24, G: 0.9, H: 1.45, vorn: 0.86, hinten: 0.98, nase: 0.7, ws: [1.03, 0.4], hs: [-2.2, -1.9], saeulen: [-0.18, -1.2], tueren: 4, heck: "steil" },
  gelaendewagen: { L: 4.4, HB: 0.93, RAD: 0.38, UNTEN: 0.36, G: 1.1, H: 1.74, vorn: 0.84, hinten: 0.86, nase: 0.96, ws: [1.02, 0.56], hs: [-2.12, -1.92], saeulen: [-0.08, -1.12], tueren: 4, heck: "steil", gelaende: true },
  cabrio: { L: 4.05, HB: 0.86, RAD: 0.31, UNTEN: 0.23, G: 0.84, H: 1.24, vorn: 0.8, hinten: 0.82, nase: 0.68, ws: [0.78, 0.44], hs: [-1.05, -1.05], saeulen: [], tuerEnde: -0.3, tueren: 2, heck: "stufe", offen: true },
};
/** Personenwagen aus einem Maßblatt A (siehe PKW). o.dach: "nichts", "traeger", "box", "taxi". o.zeichen: Blöcke auf dem Nummernschild. */
function pkw(farbe, A, o = {}) {
  const g = new THREE.Group(), k = gruppe(g), P = palette(farbe), { L, HB, RAD, UNTEN, G, H } = A, B2 = 2 * HB;
  const x1 = L / 2, x0 = -x1, xv = x1 - A.vorn, xh = x0 + A.hinten, KASTEN = RAD + 0.1, d = Math.asin((RAD - UNTEN) / KASTEN), [ws0, ws1] = A.ws, [hs0, hs1] = A.hs;
  // Vordere Tür: von der B-Säule xB bis zur vorderen Fuge xT0. Mit o.innen ist sie ein eigenes Blatt in einem echten Ausschnitt und geht auf (userData.tuer).
  // RUND = Kantenrundung der Karosserie. Sie zieht die Außenhaut ringsum um RUND ein, deshalb bleibt vor dem Radkasten mit Tür mehr Blech stehen.
  const TUER = !!o.innen, RUND = 0.06, xT0 = Math.min(ws0 - 0.12, xv - KASTEN - (TUER ? 0.1 : 0.06)), xB = A.saeulen.length ? Math.max(...A.saeulen) : A.tuerEnde, yT = UNTEN + 0.1;
  // Karosserie: ein Seitenriss mit Heck, Gürtellinie, Motorhaube und zwei ausgeschnittenen Radkästen
  const heck = (r) => { r.moveTo(x0 + 0.02, UNTEN);
    if (A.heck === "stufe") { r.lineTo(x0, G - 0.36); r.quadraticCurveTo(x0, G - 0.08, x0 + 0.16, G - 0.05); r.lineTo(hs0 - 0.12, G); }
    else { r.lineTo(x0, G - 0.3); r.quadraticCurveTo(x0, G, x0 + 0.1, G); } };
  const bug = (r) => { r.lineTo(ws0 + 0.1, G); r.quadraticCurveTo(x1 - 0.55, G - 0.03, x1 - 0.28, A.nase + 0.07); r.quadraticCurveTo(x1 - 0.02, A.nase, x1, A.nase - 0.2); r.lineTo(x1 - 0.02, UNTEN); r.absarc(xv, RAD, KASTEN, -d, PI + d, false); };
  if (!TUER) { const riss = new THREE.Shape(); heck(riss); bug(riss); riss.absarc(xh, RAD, KASTEN, -d, PI + d, false); riss.closePath(); teil(k, ausziehen(riss, B2, RUND), P.lack); }
  else {
    // Mit Tür: Die Karosserie besteht aus Heckteil und Bugteil, dazwischen ist der Wagen von der B-Säule bis zur vorderen Türkante ganz offen, unten schließt ein eigener Schweller.
    // Ein Ausschnitt in einem einzigen Umriss geht nicht: Die Kantenrundung zieht den schmalen Steg unter der Tür durch sich selbst, und die Seitenfläche füllt die Öffnung wieder zu.
    // Die Umrisse enden um RUND vor der Türkante, weil die Rundung die Außenhaut genau um RUND zurücknimmt. So liegt die Kante außen auf xB und xT0, innen ist der Türrahmen angeschrägt.
    const hinten = new THREE.Shape(); heck(hinten); hinten.lineTo(xB + RUND, G); hinten.lineTo(xB + RUND, UNTEN); hinten.absarc(xh, RAD, KASTEN, -d, PI + d, false); hinten.closePath();
    const vorn = new THREE.Shape(); vorn.moveTo(xT0 - RUND, UNTEN); vorn.lineTo(xT0 - RUND, G); bug(vorn); vorn.closePath();
    teil(k, ausziehen(hinten, B2, RUND), P.lack); teil(k, ausziehen(vorn, B2, RUND), P.lack);
    kasten(k, [xT0 - xB, yT - UNTEN, B2 - 0.004], [(xT0 + xB) / 2, UNTEN, 0], P.lack, false);                               // Schweller unter der Tür
  }
  for (const [a, b] of TUER ? [[x0 + 0.19, xB], [xT0, x1 - 0.19]] : [[x0 + 0.19, x1 - 0.19]]) kasten(k, [b - a, G - UNTEN - 0.1, B2 - 0.54], [(a + b) / 2, UNTEN - 0.07, 0], P.schwarz, false);      // Unterboden und Innenseite der Radkästen
  if (TUER) kasten(k, [xT0 - xB, yT - UNTEN + 0.06, B2 - 0.54], [(xT0 + xB) / 2, UNTEN - 0.07, 0], P.schwarz, false);          // Unterboden unter dem Türausschnitt
  let tueren = null;
  if (TUER) {
    kasten(k, [xT0 - xB - 2 * RUND, 0.012, B2 - 0.1], [(xT0 + xB) / 2, yT, 0], P.dunkel, false); for (const x of [xB + RUND + 0.008, xT0 - RUND - 0.008]) kasten(k, [0.012, G - yT - 0.02, B2 - 0.14], [x, yT, 0], P.dunkel, false);      // Boden und Stirnwände des Ausschnitts: Hinter der offenen Tür ist alles dunkel, nur Rahmen und Schweller zeigen Lack
    // Türblatt: hängt an der vorderen Kante und schwenkt nach außen. s = -1 Fahrerseite, +1 Beifahrerseite. Die geschlossene Tür deckt den Ausschnitt samt Rundung ab.
    const blatt = (s) => { const lang = xT0 - xB + 0.1, t = gruppe(k, [xT0 + 0.05, 0, s * HB]);
      teil(t, ausziehen(umriss([[-lang, yT - 0.05], [-lang, G - 0.02], [0, G - 0.02], [0, yT - 0.05]]), 0.07, 0.03), P.lack, [0, 0, -s * 0.03]);
      kasten(t, [lang - 0.1, G - yT - 0.1, 0.02], [-lang / 2, yT, -s * 0.07], P.polster, false); kasten(t, [lang - 0.02, 0.02, 0.07], [-lang / 2, G - 0.035, -s * 0.09], P.lack, false);      // Innenverkleidung, Brüstung
      kasten(t, [0.14, 0.03, 0.03], [-lang + 0.18, G - 0.15, s * 0.012], P.chrom, false); kasten(t, [0.16, 0.04, 0.03], [-lang + 0.3, G - 0.2, -s * 0.085], P.schwarz, false);                  // Griff außen, Zuziehgriff innen
      const griff = new THREE.Object3D(); griff.position.set(-lang + 0.18, G - 0.15, 0); t.add(griff); Object.assign(t.userData, { griff, lang, seite: s }); return t; };
    tueren = { fahrer: blatt(-1), beifahrer: blatt(1) };
  }
  for (const x of [xv, xh]) { const f = new THREE.Shape(); f.absarc(0, 0, KASTEN + 0.006, -d, PI + d, false); f.absarc(0, 0, KASTEN - (A.gelaende ? 0.075 : 0.035), PI + d, -d, true); f.closePath();
    teil(k, ausziehen(f, A.gelaende ? B2 + 0.05 : B2 - 0.1), P.schwarz, [x, RAD, 0], false); }                         // Futter im Radkasten, beim Geländewagen als breite Kotflügel
  // Kabine: Dach mit schräger Front- und Heckscheibe, Seitenscheiben zwischen den Säulen
  const VORN = [[ws0, G - 0.04], [ws1, H - 0.05]], HINTEN = [[hs0, G - 0.04], [hs1, H - 0.04]], KB = B2 - 0.18;
  if (!A.offen) {
    const dach = new THREE.Shape(); dach.moveTo(...HINTEN[0]); dach.lineTo(...HINTEN[1]); dach.quadraticCurveTo(hs1 + 0.04, H, hs1 + 0.14, H); dach.lineTo(ws1 - 0.18, H); dach.quadraticCurveTo(ws1 - 0.06, H, ...VORN[1]); dach.lineTo(...VORN[0]); dach.closePath();
    if (!o.innen) teil(k, ausziehen(dach, KB, 0.07), P.lack);
    const yb = G + 0.04, yt = H - 0.09, xF = (y) => ws0 + (ws1 - ws0) * (y - VORN[0][1]) / (VORN[1][1] - VORN[0][1]) - 0.1, xR = (y) => hs0 + (hs1 - hs0) * (y - HINTEN[0][1]) / (HINTEN[1][1] - HINTEN[0][1]) + 0.1;
    const kanten = [null, ...[...A.saeulen].sort((a, b) => a - b), null], buchten = [];
    for (let i = 0; i < kanten.length - 1; i++) { const li = kanten[i], re = kanten[i + 1], l = li === null ? xR : () => li + 0.05, r = re === null ? xF : () => re - 0.05;
      buchten.push([[l(yb), yb], [l(yt), yt], [r(yt), yt], [r(yb), yb]]); if (!o.innen) teil(k, ausziehen(umriss(buchten[i]), KB + 0.014), P.glas, undefined, false); }
    if (o.innen) kabine(g, k, P, A, { dach, buchten, VORN, HINTEN, KB, yb, yt, xF, tuer: { hinten: xB, vorn: xT0, boden: yT, rand: RUND, blaetter: tueren } });      // hohl, mit Plätzen für Figuren und Türen, die aufgehen
    else { schraege(k, VORN[0], VORN[1], [0.1, 0.9], KB - 0.22, P.glas); schraege(k, HINTEN[0], HINTEN[1], A.heck === "steil" ? [0.36, 0.9] : [0.14, 0.86], KB - 0.22, P.glas); }
    schraege(k, HINTEN[0], HINTEN[1], [0.92, 0.97], 0.4, P.bremse, 0.03, 0.014);                                       // dritte Bremsleuchte
    for (const s of [-1, 1]) schraege(k, VORN[0], VORN[1], [0.1, 0.135], 0.5, P.schwarz, 0.03, 0.022).position.z = s * 0.31;      // Scheibenwischer
    kasten(k, [0.13, 0.045, 0.03], [hs1 + 0.3, H - 0.005, 0], P.schwarz);                                              // Antenne
  } else {
    // Offen: Scheibe im Rahmen, darunter Sitze, Lenkrad und das gefaltete Verdeck. Die Figur sitzt auf userData.sitz und schaut oben heraus.
    const leder = stoff(o.leder ?? 0x6b4630, { roughness: 0.75 }), xs = ws0 - 1.0, zr = KB / 2 - 0.03, GS = TUER ? G - 0.24 : G;      // mit Türen sitzt man tiefer im Wagen (GS = Höhe der Sitzfläche)
    schraege(k, VORN[0], VORN[1], [0.06, 0.94], KB - 0.1, P.glas, 0.025, 0.012);
    for (const s of [-1, 1]) stab(k, [ws0, G - 0.04, s * zr], [ws1, H - 0.05, s * zr], 0.03, P.lack); stab(k, [ws1, H - 0.05, -zr], [ws1, H - 0.05, zr], 0.03, P.lack);
    if (TUER) { kasten(k, [xB - hs0 - 0.15, 0.03, KB - 0.1], [(xB + hs0 + 0.15) / 2, G - 0.015, 0], P.schwarz, false); kasten(k, [0.26, 0.34, KB - 0.12], [ws0 - 0.24, G - 0.26, 0], P.schwarz); }
    else { kasten(k, [ws0 - hs0 - 0.3, 0.03, KB - 0.1], [(ws0 + hs0) / 2, G - 0.015, 0], P.schwarz, false); kasten(k, [0.26, 0.1, KB - 0.12], [ws0 - 0.24, G - 0.02, 0], P.schwarz); }
    for (const s of [-1, 1]) { teil(k, ausziehen(umriss([[xs - 0.1, GS - 0.1], [xs - 0.22, GS + 0.36], [xs - 0.08, GS + 0.38], [xs + 0.06, GS - 0.1]]), 0.46, 0.04), leder, [0, 0, s * 0.37]);
      kasten(k, [0.1, 0.17, 0.26], [xs - 0.2, GS + 0.36, s * 0.37], leder); kasten(k, [0.46, 0.07, 0.46], [xs + 0.24, GS - 0.03, s * 0.37], leder);
      if (TUER) kasten(k, [0.44, GS - 0.03 - yT, 0.44], [xs + 0.24, yT, s * 0.37], P.schwarz, false); }
    g.userData.lenkrad = lenkrad(k, P, TUER ? [ws0 - 0.56, GS + 0.2, -0.37] : [ws0 - 0.52, G + 0.13, -0.37]);
    teil(k, ausziehen(umriss([[hs0 - 0.2, G], [hs0 - 0.12, G + 0.13], [hs0 + 0.22, G + 0.13], [hs0 + 0.3, G]]), KB - 0.06, 0.04), stoff(0x2a2622, { roughness: 0.95 }));
    g.userData.sitz = [[xs + 0.1, G - 0.35, -0.37], [xs + 0.1, G - 0.35, 0.37]];
    const fuss = TUER ? [Math.min(xs + 0.61, xT0 - RUND - 0.08), yT + 0.012] : undefined;
    g.userData.plaetze = [{ ort: [xs + 0.19, GS + 0.085, -0.37], rolle: "fahrer", mass: 1, fuss, tuer: TUER ? "fahrer" : undefined }, { ort: [xs + 0.19, GS + 0.085, 0.37], rolle: "beifahrer", mass: 1, fuss, tuer: TUER ? "beifahrer" : undefined }];      // ort = Hüftgelenk der sitzenden Figur
  }
  kasten(k, [0.07, 0.014, B2 - 0.34], [ws0 + 0.03, G - 0.008, 0], P.schwarz, false);                                   // Lüftungsleiste vor der Scheibe
  // Front und Heck: Stoßstangen, Kühlergrill mit Chromleisten, Lichter um die Ecke, Blinker, Nummernschilder
  for (const v of [-1, 1]) kasten(k, [0.15, 0.17, B2 + 0.06], [v * (x1 - 0.045), UNTEN + 0.02, 0], P.schwarz);
  kasten(k, [0.06, 0.15, 0.7], [x1 - 0.012, A.nase - 0.37, 0], P.schwarz, false); for (let i = 0; i < 3; i++) kasten(k, [0.066, 0.014, 0.64], [x1 - 0.01, A.nase - 0.347 + i * 0.045, 0], P.chrom, false);
  kennzeichen(k, P, x1 + 0.035, UNTEN + 0.05, 1, o.zeichen); kasten(k, [0.02, 0.15, 0.56], [x0 - 0.005, G - 0.5, 0], P.schwarz, false); kennzeichen(k, P, x0 - 0.013, G - 0.48, -1, o.zeichen);
  for (const s of [-1, 1]) {
    kasten(k, [0.175, 0.13, 0.32], [x1 - 0.072, A.nase - 0.33, s * (HB - 0.145)], P.licht, false); kasten(k, [0.165, 0.14, 0.34], [x0 + 0.067, G - 0.32, s * (HB - 0.155)], P.bremse, false);
    kasten(k, [0.03, 0.05, 0.2], [x1 + 0.025, UNTEN + 0.08, s * 0.6], P.blinker, false);
    kasten(k, [0.11, 0.09, 0.14], [ws0 - 0.18, G + 0.01, s * (HB + 0.03)], P.lack); kasten(k, [0.012, 0.07, 0.11], [ws0 - 0.24, G + 0.02, s * (HB + 0.035)], P.glas, false);      // Außenspiegel
  }
  // Seiten: Schweller, Türfugen, Türgriffe. Die Teile laufen durch den Wagen und schauen auf beiden Seiten heraus.
  kasten(k, [xv - xh - 2 * KASTEN + 0.1, 0.08, B2 + 0.03], [(xv + xh) / 2, UNTEN - 0.02, 0], P.schwarz);
  const fugen = [xT0, xB]; if (A.tueren === 4) fugen.push(xh + KASTEN + 0.04);      // mit Türblättern (TUER) zeichnen deren Kanten die vorderen Fugen
  fugen.forEach((x, i) => { if (!TUER || i > 1) kasten(k, [0.014, G - UNTEN - 0.2, B2 + 0.012], [x, UNTEN + 0.1, 0], P.fuge, false); });
  const xl = fugen[fugen.length - 1], xr = TUER ? xB - 0.05 : xT0; if (xr > xl) kasten(k, [xr - xl, 0.014, B2 + 0.012], [(xr + xl) / 2, UNTEN + 0.1, 0], P.fuge, false);
  for (let i = TUER ? 2 : 1; i < fugen.length; i++) kasten(k, [0.14, 0.03, B2 + 0.03], [fugen[i] + 0.13, G - 0.15, 0], P.chrom, false);
  walze(k, [0.04, 0.04, 0.2, 10], [x0 + 0.04, UNTEN - 0.035, 0.48], P.chrom, "x");                                     // Auspuff
  // Aufbauten auf dem Dach
  const xm = (hs1 + ws1) / 2;
  if (A.gelaende) for (const s of [-1, 1]) { stab(k, [hs1 + 0.2, H + 0.05, s * (KB / 2 - 0.12)], [ws1 - 0.25, H + 0.05, s * (KB / 2 - 0.12)], 0.02, P.schwarz); for (const x of [hs1 + 0.25, ws1 - 0.3]) kasten(k, [0.06, 0.06, 0.04], [x, H - 0.01, s * (KB / 2 - 0.12)], P.schwarz); kasten(k, [xv - xh - 2 * KASTEN, 0.04, 0.16], [(xv + xh) / 2, UNTEN - 0.04, s * (HB + 0.06)], P.chrom); }
  if (!A.offen && (o.dach === "traeger" || o.dach === "box")) { for (const dx of [-0.35, 0.35]) { kasten(k, [0.05, 0.035, KB - 0.1], [xm + dx, H + 0.05, 0], P.schwarz); for (const s of [-1, 1]) kasten(k, [0.07, 0.07, 0.05], [xm + dx, H - 0.015, s * (KB / 2 - 0.14)], P.schwarz); }
    if (o.dach === "box") teil(k, ausziehen(umriss([[xm - 0.85, H + 0.09], [xm - 0.8, H + 0.36], [xm + 0.5, H + 0.36], [xm + 0.9, H + 0.2], [xm + 0.9, H + 0.09]]), 0.78, 0.07), P.schwarz); }
  if (!A.offen && o.dach === "taxi") kasten(k, [0.16, 0.13, 0.5], [xm + 0.2, H, 0], lampe(0xf2c81e, 0xffd24a, 0.4, 1.6, 0.25));
  // Räder
  const raeder = []; for (const [x, z] of [[xh, 1], [xv, 1], [xh, -1], [xv, -1]]) raeder.push(autoRad(g, P, x, z * (HB - 0.11), RAD, A.gelaende ? 0.28 : 0.24));
  g.userData.fahre = (weg, nick = 0, hub = 0, brems = 0) => { for (const r of raeder) r.rotation.z = -weg / RAD; k.rotation.z = -nick; k.position.y = hub; P.bremse.emissiveIntensity = 0.5 + 3 * brems; };
  Object.assign(g.userData, { laenge: L, breite: B2, hoehe: H, achsen: [xh, xv] });
  // Türen: tuer("fahrer" | "beifahrer", 0..1) schwenkt das Blatt auf (1 = 69 Grad). tueren[name].userData.griff ist der Griffpunkt für die Hand.
  if (TUER) Object.assign(g.userData, { tueren, tuerMass: { hinten: xB, vorn: xT0, boden: yT, guertel: G, halb: HB },
    tuer(wer, wert) { const t = tueren[wer]; if (t) t.rotation.y = t.userData.seite * 1.2 * Math.min(1, Math.max(0, wert)); } });
  return g;
}
/** Lieferwagen: Fahrerhaus und Laderaum in einem Körper. o.akzent = Farbe des Streifens, o.zeichen = Nummernschild. */
function lieferwagen(farbe, o = {}) {
  const g = new THREE.Group(), k = gruppe(g), P = palette(farbe), L = 5.0, HB = 0.98, B2 = 2 * HB, RAD = 0.35, UNTEN = 0.3, H = 2.3, x1 = L / 2, x0 = -x1, xv = x1 - 0.95, xh = x0 + 1.15, KASTEN = RAD + 0.1, d = Math.asin((RAD - UNTEN) / KASTEN);
  const akzent = stoff(o.akzent ?? 0x2f5f9a, { roughness: 0.4 }), WS = [[x1 - 0.5, 1.2], [x1 - 1.05, H - 0.1]];
  const riss = new THREE.Shape(); riss.moveTo(x0 + 0.02, UNTEN); riss.lineTo(x0, 0.6); riss.lineTo(x0, H - 0.1); riss.quadraticCurveTo(x0, H, x0 + 0.1, H); riss.lineTo(x1 - 1.3, H); riss.quadraticCurveTo(x1 - 1.14, H, ...WS[1]); riss.lineTo(...WS[0]);
  riss.quadraticCurveTo(x1 - 0.1, 1.1, x1 - 0.04, 0.85); riss.lineTo(x1, 0.55); riss.lineTo(x1 - 0.02, UNTEN); riss.absarc(xv, RAD, KASTEN, -d, PI + d, false); riss.absarc(xh, RAD, KASTEN, -d, PI + d, false); riss.closePath();
  const FENSTER = [[x1 - 0.66, 1.3], [x1 - 1.12, 2.02], [x1 - 1.62, 2.02], [x1 - 1.62, 1.3]];
  if (o.innen) riss.holes.push(new THREE.Path(FENSTER.map(([x, y]) => new THREE.Vector2(x, y))));      // Seitenfenster als Durchblick quer durchs Fahrerhaus
  teil(k, ausziehen(riss, B2, 0.07), P.lack);
  kasten(k, [L - 0.4, 0.6, B2 - 0.56], [0, UNTEN - 0.07, 0], P.schwarz, false);
  for (const x of [xv, xh]) { const f = new THREE.Shape(); f.absarc(0, 0, KASTEN + 0.006, -d, PI + d, false); f.absarc(0, 0, KASTEN - 0.04, PI + d, -d, true); f.closePath(); teil(k, ausziehen(f, B2 - 0.1), P.schwarz, [x, RAD, 0], false); }
  // Fahrerhaus: Frontscheibe, Seitenscheiben, Türfuge, Spiegel an Armen
  schraege(k, WS[0], WS[1], [0.14, 0.88], B2 - 0.5, P.glas); for (const s of [-1, 1]) schraege(k, WS[0], WS[1], [0.14, 0.17], 0.56, P.schwarz, 0.03, 0.022).position.z = s * 0.34;
  if (!o.innen) teil(k, ausziehen(umriss(FENSTER), B2 + 0.014), P.glas, undefined, false);
  else {
    for (const s of [-1, 1]) teil(k, ausziehen(umriss(FENSTER), 0.012), P.klar, [0, 0, s * (HB - 0.012)], false);
    kasten(k, [0.98, 0.012, B2 - 0.16], [x1 - 1.13, 1.3, 0], P.dunkel, false); kasten(k, [0.012, 0.72, B2 - 0.16], [x1 - 1.612, 1.3, 0], P.dunkel, false); kasten(k, [0.52, 0.012, B2 - 0.16], [x1 - 1.37, 2.008, 0], P.dunkel, false);
    const xs = x1 - 1.3, yh = 0.95, plaetze = [{ ort: [xs, yh, -0.42], rolle: "fahrer", mass: 1 }, { ort: [xs, yh, 0.42], rolle: "beifahrer", mass: 1 }];
    for (const p of plaetze) { kasten(k, [0.1, 0.3, 0.42], [xs - 0.26, 1.3, p.ort[2]], P.polster, false); kasten(k, [0.08, 0.16, 0.24], [xs - 0.27, 1.63, p.ort[2]], P.polster, false); }
    Object.assign(g.userData, { plaetze, lenkrad: lenkrad(k, P, [xs + 0.24, 1.33, -0.42], 0.17, 0.5) });
  }
  for (const x of [x1 - 0.58, x1 - 1.72]) kasten(k, [0.014, 1.5, B2 + 0.012], [x, 0.6, 0], P.fuge, false); kasten(k, [0.14, 0.03, B2 + 0.03], [x1 - 1.56, 1.16, 0], P.chrom, false);
  for (const s of [-1, 1]) { stab(k, [x1 - 0.72, 1.5, s * HB], [x1 - 0.66, 1.55, s * (HB + 0.2)], 0.015, P.schwarz); kasten(k, [0.06, 0.28, 0.16], [x1 - 0.66, 1.42, s * (HB + 0.2)], P.schwarz); }
  // Laderaum: Schiebetür mit Laufschiene, Hecktüren, Dachsicken, farbiger Streifen
  for (const x of [x1 - 1.82, x1 - 3.05]) kasten(k, [0.014, 1.65, B2 + 0.012], [x, 0.55, 0], P.fuge, false); kasten(k, [1.5, 0.03, B2 + 0.02], [x1 - 2.6, 2.0, 0], P.schwarz, false); kasten(k, [0.03, 0.14, B2 + 0.03], [x1 - 1.95, 1.2, 0], P.chrom, false);
  kasten(k, [0.014, H - 0.8, 0.014], [x0 - 0.002, 0.6, 0], P.fuge, false); kasten(k, [0.03, 0.2, 0.03], [x0 - 0.012, 1.15, 0.08], P.chrom, false);
  kasten(k, [L * 0.44, 0.3, B2 + 0.01], [x0 + 0.3 + L * 0.22, 1.22, 0], akzent, false); kasten(k, [L * 0.44, 0.05, B2 + 0.01], [x0 + 0.3 + L * 0.22, 1.57, 0], akzent, false);
  for (const z of [-0.5, 0, 0.5]) kasten(k, [L - 1.7, 0.025, 0.1], [x0 + 0.15 + (L - 1.7) / 2, H - 0.005, z], P.lack);
  // Front und Heck
  for (const v of [-1, 1]) kasten(k, [0.16, 0.2, B2 + 0.06], [v * (x1 - 0.05), UNTEN + 0.02, 0], P.schwarz);
  kasten(k, [0.06, 0.16, 0.9], [x1 - 0.012, 0.62, 0], P.schwarz, false); for (let i = 0; i < 3; i++) kasten(k, [0.066, 0.014, 0.84], [x1 - 0.008, 0.645 + i * 0.045, 0], P.chrom, false);
  kennzeichen(k, P, x1 + 0.04, UNTEN + 0.07, 1, o.zeichen); kennzeichen(k, P, x0 - 0.012, 0.64, -1, o.zeichen);
  for (const s of [-1, 1]) { kasten(k, [0.16, 0.16, 0.3], [x1 - 0.07, 0.66, s * (HB - 0.15)], P.licht, false); kasten(k, [0.06, 0.4, 0.14], [x0 + 0.02, 0.9, s * (HB - 0.08)], P.bremse, false); kasten(k, [0.03, 0.05, 0.2], [x1 + 0.03, UNTEN + 0.1, s * 0.7], P.blinker, false); }
  kasten(k, [xv - xh - 2 * KASTEN + 0.1, 0.08, B2 + 0.03], [(xv + xh) / 2, UNTEN - 0.02, 0], P.schwarz); walze(k, [0.045, 0.045, 0.2, 10], [x0 + 0.04, UNTEN - 0.04, 0.55], P.chrom, "x");
  const raeder = []; for (const [x, z] of [[xh, 1], [xv, 1], [xh, -1], [xv, -1]]) raeder.push(autoRad(g, P, x, z * (HB - 0.12), RAD, 0.26));
  g.userData.fahre = (weg, nick = 0, hub = 0, brems = 0) => { for (const r of raeder) r.rotation.z = -weg / RAD; k.rotation.z = -nick; k.position.y = hub; P.bremse.emissiveIntensity = 0.5 + 3 * brems; };
  Object.assign(g.userData, { laenge: L, breite: B2, hoehe: H, achsen: [xh, xv] });
  return g;
}

// ================================================================== ZWEIRÄDER
/** Fahrrad. o.art: "stadt" (Schutzbleche, Gepäckträger, Korb, Licht), "renn" (Rennlenker, schmale Reifen), "kinder" (klein, Stützräder, Wimpel).
 *  o.rahmen: "herren" oder "damen" (tiefer Einstieg), o.korb: false = ohne Korb, o.sattel = Sattelhöhe in Metern mehr oder weniger. */
function fahrrad(farbe, o = {}) {
  const art = o.art || "stadt", kind = art === "kinder", renn = art === "renn", s = kind ? 0.62 : 1, g = new THREE.Group(), k = gruppe(g); k.scale.setScalar(s);
  const P = palette(farbe), R = renn ? 0.335 : kind ? 0.31 : 0.34, dick = renn ? 0.013 : kind ? 0.03 : 0.02, XH = -0.52, XV = 0.54, sat = o.fahrer && !kind ? -0.15 : (renn ? 0.06 : 0) + (o.sattel ?? 0);      // fahrer: Sattel 15 cm tiefer, sonst erreichen die Beine der Figur die Pedale nicht
  const BB = [-0.06, 0.28, 0], ST = [-0.2, 0.8, 0], HO = [0.365, renn ? 0.84 : 0.88, 0], HU = [0.4, 0.7, 0], AH = [XH, R, 0], AV = [XV, R, 0], z = (p, zz) => [p[0], p[1], zz];
  // Rahmen: Sitzrohr, Unterrohr, Steuerrohr, Oberrohr (oder tiefer Einstieg), Streben, Gabel
  stab(k, BB, ST, 0.017, P.lack); stab(k, BB, [0.395, 0.72, 0], 0.019, P.lack); stab(k, HU, [HO[0] - 0.006, HO[1] + 0.03, 0], 0.022, P.lack);
  if (o.rahmen === "damen" && !renn) rohr(k, [[0.385, 0.78, 0], [0.12, 0.53, 0], [-0.13, 0.5, 0]], 0.017, P.lack); else stab(k, [-0.19, 0.77, 0], [0.37, renn ? 0.82 : 0.84, 0], 0.016, P.lack);
  for (const v of [-1, 1]) { stab(k, z(ST, v * 0.02), z(AH, v * 0.05), 0.009, P.lack); stab(k, z(BB, v * 0.03), z(AH, v * 0.05), 0.01, P.lack); stab(k, z(HU, v * 0.04), z(AV, v * 0.05), 0.011, P.lack); }
  kasten(k, [0.05, 0.03, 0.11], [0.4, 0.685, 0], P.lack);
  // Sattel, Vorbau, Lenker mit Griffen
  stab(k, ST, [-0.228, 0.9 + sat, 0], 0.012, P.chrom);
  teil(k, ausziehen(umriss([[-0.37, 0.9], [-0.36, 0.95], [-0.16, 0.948], [-0.07, 0.93], [-0.08, 0.905]]), kind ? 0.2 : renn ? 0.11 : 0.16, 0.025), P.schwarz, [0, sat, 0]);
  const LY = renn ? 0.93 : kind ? 1.06 : 1.0, LX = renn ? 0.43 : 0.41;
  stab(k, [HO[0] - 0.006, HO[1] + 0.03, 0], [0.35, LY - 0.01, 0], 0.012, P.chrom); stab(k, [0.35, LY - 0.01, 0], [LX, LY, 0], 0.012, P.chrom);
  if (renn) { stab(k, [LX, LY, -0.2], [LX, LY, 0.2], 0.011, P.chrom); for (const v of [-1, 1]) rohr(k, [[LX, LY, v * 0.2], [LX + 0.09, LY, v * 0.2], [LX + 0.13, LY - 0.07, v * 0.2], [LX + 0.09, LY - 0.14, v * 0.2], [LX, LY - 0.15, v * 0.2]], 0.013, P.schwarz); }
  else { rohr(k, [[0.2, LY + 0.01, -0.29], [0.33, LY + 0.005, -0.2], [LX, LY, 0], [0.33, LY + 0.005, 0.2], [0.2, LY + 0.01, 0.29]], 0.011, P.chrom); for (const v of [-1, 1]) stab(k, [0.2, LY + 0.01, v * 0.29], [0.1, LY + 0.01, v * 0.3], 0.017, P.schwarz); }
  // Antrieb: Kurbel mit Kettenblatt und Pedalen dreht sich mit, Kette, Ritzel
  const kurbel = gruppe(k, BB); walze(kurbel, [0.085, 0.085, 0.006, 18], [0, 0, 0.05], P.chrom, "z", false);
  for (const v of [-1, 1]) { stab(kurbel, [0, 0, v * 0.065], [v * 0.165, 0, v * 0.065], 0.011, P.chrom); kasten(kurbel, [0.09, 0.02, 0.09], [v * 0.165, -0.01, v * 0.12], P.schwarz); }
  walze(k, [0.02, 0.02, 0.14, 8], BB, P.chrom, "z", false); walze(k, [0.035, 0.035, 0.008, 12], [XH, R, 0.05], P.chrom, "z", false);
  stab(k, [BB[0], BB[1] + 0.085, 0.05], [XH, R + 0.035, 0.05], 0.004, P.fuge); stab(k, [BB[0], BB[1] - 0.085, 0.05], [XH, R - 0.035, 0.05], 0.004, P.fuge);
  if (!renn) {
    for (const [x, start, bogen] of [[XH, 0.35, 2.95], [XV, 0.6, 2.3]]) teil(k, new THREE.TorusGeometry(R + 0.03, 0.013, 4, 16, bogen).scale(1, 1, 2.4).rotateZ(start), kind ? P.lack : P.chrom, [x, R, 0]);      // Schutzbleche
    teil(k, ausziehen(umriss([[-0.5, 0.31], [-0.5, 0.39], [0.0, 0.4], [0.07, 0.29], [0.0, 0.18], [-0.2, 0.22]]), 0.012), P.lack, [0, 0, 0.064], false);                                              // Kettenschutz
    if (!kind) stab(k, [-0.3, 0.3, -0.05], [-0.38, 0.0, -0.2], 0.008, P.chrom);                                                                                                               // Ständer
    walze(k, [0.03, 0.036, 0.05, 10], [0.475, 0.8, 0], P.chrom, "x", false); walze(k, [0.03, 0.03, 0.008, 10], [0.503, 0.8, 0], P.licht, "x", false); kasten(k, [0.02, 0.045, 0.06], [-0.885, 0.45, 0], P.bremse, false);
  }
  if (art === "stadt") {
    kasten(k, [0.36, 0.012, 0.13], [-0.56, 0.735, 0], P.schwarz); for (const v of [-1, 1]) { stab(k, [-0.72, 0.738, v * 0.055], z(AH, v * 0.055), 0.006, P.schwarz); stab(k, [-0.4, 0.738, v * 0.055], [-0.215, 0.76, v * 0.02], 0.006, P.schwarz); }
    teil(k, new THREE.SphereGeometry(0.024, 10, 8), P.chrom, [0.3, LY + 0.03, 0.17], false);                                                                                                  // Klingel
    if (o.korb !== false) { kasten(k, [0.26, 0.2, 0.34], [0.63, 0.86, 0], stoff(0xb58a52, { roughness: 0.95 })); kasten(k, [0.22, 0.01, 0.3], [0.63, 1.056, 0], P.fuge, false); stab(k, [0.52, 0.9, 0], [0.4, 0.92, 0], 0.008, P.chrom); for (const v of [-1, 1]) stab(k, [0.6, 0.86, v * 0.1], z(AV, v * 0.06), 0.005, P.chrom); }
  }
  if (kind) { for (const v of [-1, 1]) { walze(k, [0.075, 0.075, 0.03, 14], [XH, 0.075, v * 0.21], P.gummi); walze(k, [0.035, 0.035, 0.034, 10], [XH, 0.075, v * 0.21], P.schild, "z", false); stab(k, z(AH, v * 0.06), [XH, 0.075, v * 0.19], 0.008, P.chrom); }
    stab(k, [XH, R, 0.06], [-0.66, 1.75, 0.06], 0.005, P.schild); teil(k, ausziehen(umriss([[-0.66, 1.75], [-0.652, 1.6], [-0.4, 1.675]]), 0.004), stoff(0xff7a1a, { roughness: 0.7, side: THREE.DoubleSide }), [0, 0, 0.06]); }
  const rh = speichenRad(k, P, XH, R, dick), rv = speichenRad(k, P, XV, R, dick);
  g.userData.fahre = (weg, nick = 0, hub = 0) => { rh.rotation.z = rv.rotation.z = -weg / (R * s); kurbel.rotation.z = -weg / (R * s * 2.4); k.rotation.z = -nick * 0.4; k.position.y = hub; };
  Object.assign(g.userData, { laenge: 1.76 * s, breite: 0.6 * s, hoehe: (kind ? 1.75 : LY + 0.05) * s, sitz: [[-0.25 * s, (0.95 + sat) * s, 0]],
    griffe: (renn ? [[LX + 0.09, LY, 0.2], [LX + 0.09, LY, -0.2]] : [[0.15, LY + 0.01, 0.295], [0.15, LY + 0.01, -0.295]]).map((p) => p.map((q) => q * s)), tretlager: BB.map((q) => q * s),
    // Für B_dinge/04_objekte/insassen.js: alles in Koordinaten der Karosserie-Gruppe. sattel = Sitzfläche, vor = so weit darf die Hüfte nach vorn rutschen, griff = kameranaher Griff (z > 0), ebene = z der Figurfläche
    reiter: { koerper: k, sattel: [-0.22, 0.95 + sat], vor: 0.12, griff: renn ? [LX, LY + 0.012, 0.2] : [0.15, LY + 0.01, 0.295], kurbel, pedal: [0.165, 0.12], ebene: 0.085, stuetze: kind } });
  return g;
}
/** Motorrad. o.art: "strasse" oder "chopper" (lange Gabel, tiefer Sitz, hoher Lenker, Sissybar). */
function motorrad(farbe, o = {}) {
  const ch = o.art === "chopper", g = new THREE.Group(), k = gruppe(g), P = palette(farbe);
  const RH = ch ? 0.33 : 0.31, RV = ch ? 0.34 : 0.31, XH = -0.72, XV = ch ? 1.04 : 0.74, SY = ch ? 0.62 : 0.78, LY = ch ? 1.2 : 1.02, KX = ch ? 0.42 : 0.47, KY = 0.9;
  // Motor: Block, Zylinder mit Kühlrippen, runde Seitendeckel
  kasten(k, [0.46, 0.28, 0.3], [0.02, 0.2, 0], P.felge); walze(k, [0.13, 0.13, 0.36, 16], [-0.02, 0.33, 0], P.chrom);
  for (const w of ch ? [-0.42, 0.42] : [0.2]) { const z = new THREE.Group(); z.position.set(0.04, 0.44, 0); z.rotation.z = -w; k.add(z); kasten(z, [0.19, 0.24, 0.22], [0, 0, 0], P.felge); for (let i = 0; i < 5; i++) kasten(z, [0.25, 0.014, 0.28], [0, 0.03 + i * 0.042, 0], P.chrom, false); kasten(z, [0.21, 0.04, 0.24], [0, 0.24, 0], P.chrom); }
  // Rahmen, Schwinge, Federbeine
  rohr(k, [[KX, KY, 0], [0.1, SY + 0.06, 0], [-0.3, SY - 0.04, 0], [-0.64, SY + 0.0, 0]], 0.022, P.schwarz); stab(k, [KX, KY - 0.05, 0], [0.26, 0.24, 0], 0.02, P.schwarz); stab(k, [0.26, 0.24, 0], [-0.22, 0.2, 0], 0.02, P.schwarz); stab(k, [-0.22, 0.2, 0], [-0.3, SY - 0.04, 0], 0.02, P.schwarz);
  for (const v of [-1, 1]) { stab(k, [-0.16, 0.34, v * 0.1], [XH, RH, v * 0.1], 0.022, P.schwarz); stab(k, [-0.44, SY - 0.05, v * 0.13], [XH + 0.06, RH + 0.03, v * 0.13], [0.026, 0.02], P.chrom); }
  // Tank, Sitzbank, Heck mit Rücklicht und Schild, Schutzbleche
  ei(k, ch ? [0.27, 0.11, 0.13] : [0.3, 0.135, 0.17], [0.1, SY + (ch ? 0.25 : 0.17), 0], P.lack);
  teil(k, ausziehen(umriss([[-0.72, SY + 0.03], [-0.7, SY + (ch ? 0.16 : 0.12)], [-0.42, SY + 0.1], [-0.14, SY + 0.08], [-0.1, SY], [-0.62, SY - 0.02]]), ch ? 0.3 : 0.28, 0.04), P.schwarz);
  teil(k, new THREE.TorusGeometry(RH + 0.045, 0.02, 4, 16, 2.3).scale(1, 1, 4.2).rotateZ(0.9), P.lack, [XH, RH, 0]); teil(k, new THREE.TorusGeometry(RV + 0.04, 0.018, 4, 14, ch ? 1.3 : 2.0).scale(1, 1, 3.4).rotateZ(ch ? 0.9 : 0.5), P.lack, [XV, RV, 0]);
  kasten(k, [0.05, 0.06, 0.12], [XH - 0.34, RH + 0.17, 0], P.bremse, false); kennzeichen(k, P, XH - 0.39, RH - 0.02, -1, o.zeichen, 0.2, 0.14);
  if (ch) rohr(k, [[-0.6, SY + 0.02, -0.13], [-0.82, SY + 0.5, -0.11], [-0.86, SY + 0.62, 0], [-0.82, SY + 0.5, 0.11], [-0.6, SY + 0.02, 0.13]], 0.012, P.chrom);
  // Gabel, Lenker, Scheinwerfer, Instrumente, Spiegel
  for (const v of [-1, 1]) { stab(k, [KX - 0.02, KY + 0.06, v * 0.11], [XV, RV, v * 0.11], 0.022, P.chrom); if (!ch) stab(k, [KX + 0.14, 0.56, v * 0.11], [XV, RV, v * 0.11], 0.03, P.felge); }
  kasten(k, [0.08, 0.03, 0.28], [KX - 0.02, KY + 0.045, 0], P.schwarz); kasten(k, [0.08, 0.03, 0.28], [KX + (XV - KX) * 0.22, KY - (KY - RV) * 0.22, 0], P.schwarz);
  if (ch) { rohr(k, [[KX - 0.3, LY, -0.38], [KX - 0.14, LY + 0.02, -0.36], [KX - 0.05, KY + 0.12, -0.2], [KX - 0.02, KY + 0.08, 0], [KX - 0.05, KY + 0.12, 0.2], [KX - 0.14, LY + 0.02, 0.36], [KX - 0.3, LY, 0.38]], 0.013, P.chrom); for (const v of [-1, 1]) stab(k, [KX - 0.3, LY, v * 0.38], [KX - 0.43, LY - 0.01, v * 0.38], 0.019, P.schwarz); }
  else { rohr(k, [[KX - 0.1, LY, -0.36], [KX - 0.04, LY - 0.02, -0.14], [KX - 0.02, LY - 0.04, 0], [KX - 0.04, LY - 0.02, 0.14], [KX - 0.1, LY, 0.36]], 0.013, P.chrom); stab(k, [KX - 0.02, KY + 0.06, 0], [KX - 0.02, LY - 0.04, 0], 0.016, P.chrom);
    for (const v of [-1, 1]) { stab(k, [KX - 0.1, LY, v * 0.3], [KX - 0.1, LY, v * 0.42], 0.019, P.schwarz); walze(k, [0.045, 0.045, 0.04, 12], [KX + 0.02, KY + 0.12, v * 0.06], P.schwarz, "y", false); } }
  for (const v of [-1, 1]) { const mx = ch ? KX - 0.26 : KX - 0.09, mz = v * (ch ? 0.36 : 0.3); stab(k, [mx, LY, mz], [mx - 0.02, LY + 0.14, mz * 1.08], 0.006, P.chrom); ei(k, [0.014, 0.045, 0.065], [mx - 0.02, LY + 0.17, mz * 1.08], P.chrom, false); }
  walze(k, [0.085, 0.1, 0.13, 16], [KX + 0.14, KY - 0.03, 0], P.chrom, "x"); walze(k, [0.082, 0.082, 0.014, 16], [KX + 0.21, KY - 0.03, 0], P.licht, "x", false);
  // Auspuff, Fußrasten, Seitenständer
  rohr(k, [[0.14, 0.44, -0.16], [0.22, 0.26, -0.19], [-0.1, 0.19, -0.2], [-0.5, 0.24, -0.21]], 0.028, P.chrom); stab(k, [-0.46, 0.235, -0.21], [ch ? -1.1 : -0.98, 0.33, -0.22], [0.045, 0.058], P.chrom, 10);
  if (ch) stab(k, [-0.2, 0.3, -0.2], [-1.05, 0.43, -0.22], [0.03, 0.045], P.chrom, 10);
  stab(k, [ch ? 0.36 : -0.12, 0.3, -0.24], [ch ? 0.36 : -0.12, 0.3, 0.24], 0.012, P.chrom); stab(k, [-0.05, 0.22, 0.14], [-0.14, 0.0, 0.3], 0.01, P.chrom);
  const rh = gussRad(k, P, XH, RH, ch ? 0.085 : 0.07), rv = ch ? speichenRad(k, P, XV, RV, 0.04, 12) : gussRad(k, P, XV, RV, 0.055);
  g.userData.fahre = (weg, nick = 0, hub = 0, brems = 0) => { rh.rotation.z = -weg / RH; rv.rotation.z = -weg / RV; k.rotation.z = -nick * 0.5; k.position.y = hub; P.bremse.emissiveIntensity = 0.5 + 3 * brems; };
  Object.assign(g.userData, { laenge: XV + RV - XH + RH, breite: 0.8, hoehe: LY + 0.2, sitz: [[-0.36, SY + 0.1, 0]], griffe: ch ? [[KX - 0.36, LY, 0.38], [KX - 0.36, LY, -0.38]] : [[KX - 0.1, LY, 0.36], [KX - 0.1, LY, -0.36]],
    reiter: { koerper: k, sattel: [-0.4, SY + 0.09], vor: 0.3, griff: ch ? [KX - 0.36, LY, 0.38] : [KX - 0.1, LY, 0.36], rasten: [ch ? 0.36 : -0.12, 0.3, 0.24], ebene: 0.19 } });
  return g;
}
/** Motorroller: Beinschild, Trittbrett, runde Heckschale, kleine Räder. o.leder = Farbe der Sitzbank. */
function roller(farbe, o = {}) {
  const g = new THREE.Group(), k = gruppe(g), P = palette(farbe), R = 0.21, XH = -0.56, XV = 0.6, leder = stoff(o.leder ?? 0x3a2a22, { roughness: 0.8 });
  teil(k, ausziehen(umriss([[-0.2, 0.13], [0.42, 0.13], [0.5, 0.26], [0.42, 0.24], [-0.2, 0.24]]), 0.36, 0.03), P.lack); kasten(k, [0.5, 0.01, 0.3], [0.1, 0.24, 0], P.schwarz, false);                       // Trittbrett mit Matte
  teil(k, ausziehen(umriss([[0.4, 0.2], [0.5, 0.22], [0.46, 0.84], [0.38, 0.88], [0.34, 0.84], [0.38, 0.3]]), 0.46, 0.06), P.lack); kasten(k, [0.012, 0.08, 0.06], [0.487, 0.62, 0], P.chrom, false);          // Beinschild mit Zeichen
  ei(k, [0.25, 0.12, 0.1], [XV - 0.02, R + 0.14, 0], P.lack); stab(k, [0.47, 0.5, 0.07], [XV, R, 0.07], 0.018, P.chrom); stab(k, [0.42, 0.84, 0], [0.38, 1.02, 0], 0.03, P.lack);                              // Schutzblech vorn, Gabel, Lenksäule
  walze(k, [0.055, 0.055, 0.46, 12], [0.38, 1.04, 0], P.lack); for (const v of [-1, 1]) stab(k, [0.38, 1.04, v * 0.23], [0.38, 1.04, v * 0.33], 0.02, P.schwarz);
  walze(k, [0.06, 0.075, 0.1, 14], [0.45, 1.04, 0], P.lack, "x"); walze(k, [0.058, 0.058, 0.012, 14], [0.503, 1.04, 0], P.licht, "x", false);
  for (const v of [-1, 1]) { stab(k, [0.38, 1.06, v * 0.2], [0.36, 1.24, v * 0.27], 0.006, P.chrom); ei(k, [0.014, 0.05, 0.05], [0.36, 1.27, v * 0.27], P.chrom, false); }
  ei(k, [0.46, 0.27, 0.2], [-0.42, 0.44, 0], P.lack); kasten(k, [0.36, 0.42, 0.27], [-0.14, 0.24, 0], P.lack);                                                                                             // Heckschale und Sockel unter dem Sitz
  teil(k, ausziehen(umriss([[-0.72, 0.66], [-0.7, 0.76], [-0.1, 0.76], [-0.02, 0.7], [-0.06, 0.64], [-0.7, 0.64]]), 0.3, 0.05), leder);
  walze(k, [0.1, 0.1, 0.42, 14], [-0.5, 0.3, 0], P.chrom); stab(k, [-0.3, 0.2, -0.17], [-0.8, 0.22, -0.18], [0.035, 0.05], P.chrom, 10);
  kasten(k, [0.04, 0.06, 0.1], [-0.885, 0.5, 0], P.bremse, false); kennzeichen(k, P, -0.9, 0.32, -1, o.zeichen, 0.18, 0.13); rohr(k, [[-0.6, 0.72, -0.12], [-0.86, 0.74, -0.12], [-0.92, 0.74, 0], [-0.86, 0.74, 0.12], [-0.6, 0.72, 0.12]], 0.009, P.chrom);
  for (const v of [-1, 1]) stab(k, [-0.12, 0.2, v * 0.1], [-0.2, 0.0, v * 0.17], 0.01, P.chrom);
  const rh = gussRad(k, P, XH, R, 0.055), rv = gussRad(k, P, XV, R, 0.05);
  g.userData.fahre = (weg, nick = 0, hub = 0, brems = 0) => { rh.rotation.z = rv.rotation.z = -weg / R; k.rotation.z = -nick * 0.5; k.position.y = hub; P.bremse.emissiveIntensity = 0.5 + 3 * brems; };
  Object.assign(g.userData, { laenge: 1.74, breite: 0.66, hoehe: 1.3, sitz: [[-0.3, 0.78, 0]], griffe: [[0.38, 1.04, 0.28], [0.38, 1.04, -0.28]],
    reiter: { koerper: k, sattel: [-0.36, 0.76], vor: 0.26, griff: [0.38, 1.04, 0.28], rasten: [0.14, 0.25, 0.17], ebene: 0.21 } });
  return g;
}

// ================================================================== ZÜGE
/** Gleis längs X: Schotterbett, Holzschwellen, zwei Schienen (Spurweite 1,435 m). Schienenoberkante = SCHIENE. o.laenge, o.versatz = Schräglage je Schwelle. */
function gleis(farbe = 0x8d8983, o = {}) {
  const g = new THREE.Group(), L = o.laenge ?? 12, schotter = stoff(farbe, { roughness: 1 }), holz = stoff(0x4f3b2c, { roughness: 0.9 }), rost = stoff(0x5c4a3e, { metalness: 0.5, roughness: 0.6 }), blank = stoff(0xc9ced6, METALL), versatz = o.versatz || [];
  laengs(g, [[-1.75, 0], [1.75, 0], [1.3, 0.24], [-1.3, 0.24]], L, 0, schotter).castShadow = false;
  const n = Math.round(L / 0.62); for (let i = 0; i < n; i++) kasten(g, [0.26, 0.1, 2.5], [-L / 2 + (i + 0.5) * L / n, 0.21, 0], holz, false).rotation.y = (versatz[i % (versatz.length || 1)] ?? 0) * 0.04;
  for (const v of [-1, 1]) { kasten(g, [L, 0.12, 0.07], [0, 0.31, v * 0.7175], rost, false); kasten(g, [L, 0.012, 0.062], [0, SCHIENE - 0.012, v * 0.7175], blank, false); }
  Object.assign(g.userData, { laenge: L, breite: 3.5, hoehe: SCHIENE, fahre() {} });
  return g;
}
/** Pufferbohle mit zwei Puffern und Kupplungshaken am Wagenende x. v = +1 vorn, -1 hinten. Die Pufferteller stehen 0,385 m über x hinaus. */
function puffer(k, P, x, v, bohle) {
  kasten(k, [0.16, 0.4, 2.6], [x - v * 0.08, 1.3, 0], bohle); kasten(k, [0.28, 0.09, 0.07], [x + v * 0.13, 1.42, 0], P.dunkel);
  for (const s of [-1, 1]) { walze(k, [0.07, 0.07, 0.34, 10], [x + v * 0.17, 1.5, s * 0.875], P.stahl, "x"); walze(k, [0.21, 0.21, 0.05, 16], [x + v * 0.36, 1.5, s * 0.875], P.stahl, "x"); }
}
/** Drehgestell mit zwei Achsen um x. Rahmen und Federn hängen am Wagenkasten k, die Räder an g. Liefert die vier Räder. */
function drehgestell(g, k, P, x, r) {
  const y = SCHIENE + r, raeder = [];
  kasten(k, [0.5, 0.3, 1.9], [x, y - 0.05, 0], P.dunkel);
  for (const s of [-1, 1]) { kasten(k, [2.7, 0.28, 0.12], [x, y - 0.1, s * 0.98], P.dunkel); for (const dx of [-0.95, 0.95]) { kasten(k, [0.3, 0.3, 0.14], [x + dx, y - 0.15, s * 1.0], P.stahl); raeder.push(zugRad(g, P, x + dx, s * 0.74, r)); }
    for (const dx of [-0.42, 0.42]) walze(k, [0.09, 0.09, 0.3, 10], [x + dx, y + 0.3, s * 0.98], P.stahl, "y"); }
  return raeder;
}
/** Zwei feste Achsen des Güterwagens mit Achshaltern und Blattfedern. */
function achsen(g, k, P, xs, r) {
  const raeder = [];
  for (const x of xs) for (const s of [-1, 1]) { raeder.push(zugRad(g, P, x, s * 0.74, r)); kasten(k, [0.5, 0.55, 0.06], [x, SCHIENE + r - 0.12, s * 0.93], P.dunkel); kasten(k, [0.24, 0.24, 0.12], [x, SCHIENE + r - 0.12, s * 0.97], P.stahl); kasten(k, [1.1, 0.07, 0.09], [x, SCHIENE + r + 0.2, s * 0.95], P.stahl); }
  return raeder;
}
const zugFahre = (g, raeder, extra = null) => { g.userData.fahre = (weg) => { for (const r of raeder) r.rotation.z = -weg / r.userData.radius; extra?.(weg); }; g.userData.fahre(0); };
const mitGleis = (g, o, L) => { if (o.gleis) g.add(gleis(undefined, { laenge: o.gleisLaenge ?? L + 2.4, versatz: o.versatz })); return g; };

/** Dampflok: Tenderlok mit drei Treibachsen, Kuppelstangen, Kessel mit Domen, Führerhaus und Kohlenkasten. */
function dampflok(farbe, o = {}) {
  const g = new THREE.Group(), k = gruppe(g), P = palette(farbe), rot = stoff(0xb3261e, { roughness: 0.5 }), messing = stoff(0xc9a13b, METALL), kohle = stoff(0x121316, { roughness: 1, flatShading: true });
  const RT = 0.62, YA = SCHIENE + RT, YK = 2.62, RK = 0.78, KR = 0.26;                                                // Treibrad, Achshöhe, Kesselmitte, Kesselradius, Kurbelradius
  kasten(k, [8.6, 0.34, 1.16], [0, YA - 0.1, 0], P.dunkel); kasten(k, [6.3, 0.07, 2.66], [0.85, SCHIENE + 2 * RT + 0.06, 0], rot); kasten(k, [3.2, 0.85, 0.95], [0.6, YA + 0.2, 0], P.dunkel); kasten(k, [0.9, 0.95, 1.05], [3.75, YA + 0.2, 0], P.dunkel);
  // Kessel mit Messingbändern, Rauchkammer mit Tür, Schornstein, Dampfdom, Sanddom, Pfeife, Handläufe
  walze(k, [RK, RK, 4.5, 24], [1.15, YK, 0], P.lack, "x"); for (const x of [-0.7, 0.4, 1.5, 2.6]) walze(k, [RK + 0.012, RK + 0.012, 0.07, 24], [x, YK, 0], messing, "x", false);
  walze(k, [RK + 0.03, RK + 0.03, 0.75, 24], [3.775, YK, 0], P.dunkel, "x"); walze(k, [0.5, 0.68, 0.1, 22], [4.2, YK, 0], P.dunkel, "x", false); walze(k, [0.05, 0.05, 0.06, 8], [4.27, YK, 0], messing, "x", false); stab(k, [4.26, YK - 0.3, 0.3], [4.26, YK + 0.3, -0.3], 0.015, P.stahl);
  drehteil(k, [[0.21, 0], [0.17, 0.14], [0.18, 0.5], [0.25, 0.6], [0.25, 0.66], [0.16, 0.66]], [3.775, YK + RK - 0.04, 0], P.dunkel);
  drehteil(k, [[0.3, 0], [0.3, 0.22], [0.25, 0.36], [0.12, 0.45], [0, 0.47]], [1.9, YK + RK - 0.06, 0], messing); drehteil(k, [[0.26, 0], [0.26, 0.16], [0.2, 0.28], [0, 0.33]], [0.5, YK + RK - 0.06, 0], P.lack);
  walze(k, [0.03, 0.04, 0.26, 8], [-0.55, YK + RK + 0.1, 0.25], messing, "y"); for (const s of [-1, 1]) stab(k, [-0.95, YK + 0.38, s * (RK + 0.02)], [3.35, YK + 0.38, s * (RK + 0.02)], 0.015, P.chrom);
  // Führerhaus mit Tonnendach, Fenstern und Einstieg, dahinter der Kohlenkasten
  // Führerhaus: mit o.innen ist das Seitenfenster ein Durchblick, dahinter steht der Lokführer (userData.plaetze, siehe B_dinge/04_objekte/insassen.js)
  if (o.innen) { const haus = umriss(rechteck(-2.825, 1.72, -1.075, 3.67)); durchblick(k, P, haus, rechteck(-2.03, 2.75, -1.41, 3.3), 1.31); teil(k, ausziehen(haus, 2.62), P.lack);
    g.userData.plaetze = [{ ort: [-1.74, 2.31, 0.85], rolle: "lokfuehrer", mass: 1 }, { ort: [-1.74, 2.31, -0.85], rolle: "heizer", mass: 1 }]; }
  else kasten(k, [1.75, 1.95, 2.62], [-1.95, 1.72, 0], P.lack);
  laengs(k, [[-1.42, 3.6], [-1.0, 3.8], [0, 3.87], [1.0, 3.8], [1.42, 3.6], [1.42, 3.54], [-1.42, 3.54]], 2.15, -1.95, P.dunkel);
  if (!o.innen) kasten(k, [0.62, 0.55, 2.64], [-1.72, 2.75, 0], P.glas, false);
  kasten(k, [0.5, 1.3, 2.635], [-2.5, 1.8, 0], P.dunkel, false); for (const s of [-1, 1]) { walze(k, [0.2, 0.2, 0.02, 16], [-1.07, 3.2, s * 0.95], P.glas, "x", false); for (const y of [0.92, 1.32]) kasten(k, [0.42, 0.04, 0.26], [-2.5, y, s * 1.36], P.stahl); }
  kasten(k, [1.35, 1.45, 2.5], [-3.5, 1.72, 0], P.lack); ei(k, [0.6, 0.24, 1.05], [-3.5, 3.15, 0], kohle); for (const [x, y, z, r] of [[-3.8, 3.3, 0.4, 0.2], [-3.2, 3.32, -0.5, 0.22], [-3.45, 3.38, 0.1, 0.19], [-3.75, 3.28, -0.6, 0.17], [-3.15, 3.27, 0.7, 0.18]]) teil(k, new THREE.IcosahedronGeometry(r, 0), kohle, [x, y, z]);
  kasten(k, [1.3, 0.05, 2.54], [-3.5, 3.17, 0], P.dunkel, false);
  // Zylinder mit Kolbenstange, Puffer, Lampen
  for (const s of [-1, 1]) { walze(k, [0.3, 0.3, 0.95, 16], [3.3, YA, s * 1.1], P.lack, "x"); for (const dx of [-0.5, 0.5]) walze(k, [0.32, 0.32, 0.05, 16], [3.3 + dx, YA, s * 1.1], P.chrom, "x", false); stab(k, [2.8, YA, s * 1.1], [2.0, YA, s * 1.0], 0.03, P.chrom); }
  puffer(k, P, 4.38, 1, rot); puffer(k, P, -4.38, -1, rot);
  for (const [x, y, z, m] of [[4.4, 1.8, 0.85, P.licht], [4.4, 1.8, -0.85, P.licht], [4.12, YK + RK + 0.13, 0, P.licht], [-4.4, 1.8, 0.85, P.bremse], [-4.4, 1.8, -0.85, P.bremse]]) { const v = Math.sign(x); walze(k, [0.12, 0.12, 0.14, 12], [x, y, z], P.dunkel, "x"); walze(k, [0.095, 0.095, 0.02, 12], [x + v * 0.075, y, z], m, "x", false); }
  // Räder: drei rote Treibachsen mit Kurbelzapfen, Laufachse vorn, Schleppachse hinten. Die Kuppelstangen hängen an den Zapfen.
  const raeder = [], stangen = [];
  for (const s of [-1, 1]) { const phase = s > 0 ? 0 : PI / 2; for (const x of [-0.9, 0.55, 2.0]) raeder.push(zugRad(g, P, x, s * 0.74, RT, { speichen: 10, mat: rot, zapfen: [KR, phase] }));
    raeder.push(zugRad(g, P, 3.55, s * 0.74, 0.34, { speichen: 8, mat: rot }), zugRad(g, P, -2.75, s * 0.74, 0.4, { speichen: 8, mat: rot }));
    const st = gruppe(g); kasten(st, [3.3, 0.1, 0.05], [0, -0.05, 0], P.stahl); for (const x of [-1.45, 0, 1.45]) walze(st, [0.09, 0.09, 0.07, 10], [x, 0, 0], P.stahl, "z", false); stangen.push({ st, z: s * 0.9, phase }); }
  zugFahre(g, raeder, (weg) => { for (const s of stangen) { const a = -weg / RT + s.phase; s.st.position.set(0.55 + Math.cos(a) * KR, YA + Math.sin(a) * KR, s.z); } });
  Object.assign(g.userData, { laenge: 9.53, breite: 2.8, hoehe: 4.0 });
  return mitGleis(g, o, 9.53);
}
/** Diesellok: zwei Führerstände mit schrägen Stirnseiten, Lüftergitter, Zierstreifen, zwei Drehgestelle. o.akzent = Farbe des Streifens. */
function diesellok(farbe, o = {}) {
  const g = new THREE.Group(), k = gruppe(g), P = palette(farbe), akzent = stoff(o.akzent ?? 0xf2ead8, { roughness: 0.4 }), rot = stoff(0xb3261e, { roughness: 0.5 });
  const kasteD = umriss([[-4.3, 1.66], [4.3, 1.66], [4.5, 2.5], [4.05, 3.7], [-4.05, 3.7], [-4.5, 2.5]]);
  if (o.innen) { for (const v of [-1, 1]) durchblick(k, P, kasteD, rechteck(v * 3.45 - 0.375, 2.75, v * 3.45 + 0.375, 3.35), 1.4, 0.1);      // Seitenfenster der Führerstände als Durchblick
    g.userData.plaetze = [{ ort: [3.43, 2.34, 0.9], rolle: "lokfuehrer", mass: 1 }, { ort: [3.43, 2.34, -0.9], rolle: "beimann", mass: 1 }]; }
  teil(k, ausziehen(kasteD, 2.8, 0.1), P.lack); kasten(k, [8.6, 0.28, 2.5], [0, 1.4, 0], P.dunkel); walze(k, [0.5, 0.5, 2.2, 16], [0, 1.02, 0], P.dunkel, "x");
  kasten(k, [8.7, 0.2, 2.82], [0, 2.22, 0], akzent, false); kasten(k, [8.5, 0.05, 2.82], [0, 2.5, 0], akzent, false);
  schraege(k, [4.5, 2.5], [4.05, 3.7], [0.3, 0.9], 2.3, P.glas); schraege(k, [-4.5, 2.5], [-4.05, 3.7], [0.3, 0.9], 2.3, P.glas);
  for (const v of [-1, 1]) { if (!o.innen) kasten(k, [0.75, 0.6, 2.82], [v * 3.45, 2.75, 0], P.glas, false); kasten(k, [0.014, 1.75, 2.815], [v * 2.9, 1.75, 0], P.fuge, false); kasten(k, [0.03, 0.2, 2.83], [v * 3.0, 2.4, 0], P.chrom, false);
    for (const s of [-1, 1]) kasten(k, [0.1, 0.16, 0.3], [v * 4.4, 2.0, s * 0.95], v > 0 ? P.licht : P.bremse, false); kasten(k, [0.1, 0.1, 0.26], [v * 4.1, 3.5, 0], v > 0 ? P.licht : P.bremse, false);
    walze(k, [0.42, 0.42, 0.1, 18], [v * 1.2, 3.74, 0], P.dunkel, "y"); walze(k, [0.36, 0.36, 0.02, 18], [v * 1.2, 3.8, 0], P.stahl, "y", false); for (const s of [-1, 1]) walze(k, [0.04, 0.07, 0.3, 8], [v * 3.5, 3.76, s * 0.3], P.chrom, "x"); }
  for (const x of [-1.8, -0.6, 0.6, 1.8]) { kasten(k, [0.95, 0.65, 2.815], [x, 2.75, 0], P.dunkel, false); for (let i = 0; i < 4; i++) kasten(k, [0.95, 0.03, 2.83], [x, 2.85 + i * 0.14, 0], P.lack, false); }
  kasten(k, [0.5, 0.16, 0.4], [0, 3.7, 0], P.dunkel); tafel(k, P, 0, 1.86, 1.4, o.zeichen);
  puffer(k, P, 4.38, 1, rot); puffer(k, P, -4.38, -1, rot);
  const raeder = [...drehgestell(g, k, P, 2.6, 0.46), ...drehgestell(g, k, P, -2.6, 0.46)]; zugFahre(g, raeder);
  Object.assign(g.userData, { laenge: 9.53, breite: 2.8, hoehe: 3.85 });
  return mitGleis(g, o, 9.53);
}
/** Personenwagen: Fensterband, Türen an beiden Enden, Tonnendach, Übergänge, zwei Drehgestelle. Die Fenster leuchten am Abend. o.akzent = Farbe des Fensterbands. */
function personenwagen(farbe, o = {}) {
  const g = new THREE.Group(), k = gruppe(g), P = palette(farbe), akzent = stoff(o.akzent ?? 0xf2ead8, { roughness: 0.4 }), dach = stoff(0x8f949c, { roughness: 0.8 }), rot = stoff(0xb3261e, { roughness: 0.5 }), fenster = lampe(0x1b2b3d, 0xffd9a0, 0, 1.3, 0);
  kasten(k, [9.4, 0.98, 2.8], [0, 1.58, 0], P.lack); if (!o.innen) kasten(k, [9.4, 0.8, 2.8], [0, 2.56, 0], akzent); kasten(k, [9.4, 0.22, 2.8], [0, 3.36, 0], P.lack); kasten(k, [9.42, 0.05, 2.812], [0, 2.48, 0], P.chrom, false);
  laengs(k, [[-1.42, 3.56], [-1.2, 3.82], [-0.6, 3.96], [0.6, 3.96], [1.2, 3.82], [1.42, 3.56]], 9.5, 0, dach); for (const x of [-2.5, 0, 2.5]) kasten(k, [0.5, 0.1, 0.5], [x, 3.94, 0], P.stahl);
  if (!o.innen) for (let i = 0; i < 6; i++) kasten(k, [0.95, 0.62, 2.82], [-3.1 + i * 1.24, 2.64, 0], fenster, false);
  else {      // Fensterband hohl: zwei dünne Wände mit echten Fenstern, dazwischen der Fahrgastraum mit Sitzlehnen. Die Fahrgäste sitzen auf userData.plaetze (gerade Nummern = Seite +Z).
    const band = umriss(rechteck(-4.7, 2.56, 4.7, 3.36)), buchten = [], plaetze = [];
    for (let i = 0; i < 6; i++) { const x = -3.1 + i * 1.24, e = rechteck(x - 0.475, 2.64, x + 0.475, 3.26); buchten.push(e); band.holes.push(new THREE.Path(e.map(([a, b]) => new THREE.Vector2(a, b))));
      for (const s of [1, -1]) { kasten(k, [0.1, 0.56, 0.95], [x - 0.5, 2.56, s * 0.85], P.polster, false); plaetze.push({ ort: [x - 0.16, 2.24, s * 0.85], rolle: "fahrgast", mass: 1 }); } }
    for (const s of [-1, 1]) { teil(k, ausziehen(band, 0.08), akzent, [0, 0, s * 1.36]); for (const e of buchten) teil(k, ausziehen(umriss(e), 0.012), P.klar, [0, 0, s * 1.36], false); }
    for (const v of [-1, 1]) kasten(k, [0.9, 0.8, 2.64], [v * 4.25, 2.56, 0], akzent);
    kasten(k, [7.6, 0.02, 2.64], [0, 2.56, 0], P.dunkel, false); kasten(k, [7.6, 0.03, 2.64], [0, 3.33, 0], lampe(0x8f949c, 0xffd9a0, 0, 1.3, 0), false);
    g.userData.plaetze = plaetze;
  }
  for (const v of [-1, 1]) { kasten(k, [0.75, 1.92, 2.816], [v * 4.2, 1.62, 0], P.schwarz, false); kasten(k, [0.69, 1.86, 2.824], [v * 4.2, 1.65, 0], P.lack, false); kasten(k, [0.4, 0.6, 2.84], [v * 4.2, 2.64, 0], fenster, false);
    kasten(k, [0.03, 0.3, 2.85], [v * 3.92, 2.3, 0], P.chrom, false); kasten(k, [0.85, 0.05, 3.0], [v * 4.2, 1.32, 0], P.stahl); kasten(k, [0.16, 2.0, 1.0], [v * 4.76, 1.6, 0], P.dunkel); }
  kasten(k, [9.0, 0.22, 2.4], [0, 1.38, 0], P.dunkel); for (const [x, s] of [[0.6, 1], [-0.7, -1]]) kasten(k, [1.6, 0.5, 0.7], [x, 0.88, s * 0.8], P.dunkel);
  tafel(k, P, -1.5, 1.74, 1.4, o.zeichen); puffer(k, P, 4.74, 1, rot); puffer(k, P, -4.74, -1, rot);
  const raeder = [...drehgestell(g, k, P, 3.0, 0.42), ...drehgestell(g, k, P, -3.0, 0.42)]; zugFahre(g, raeder);
  Object.assign(g.userData, { laenge: 10.25, breite: 2.8, hoehe: 3.96 });
  return mitGleis(g, o, 10.25);
}
/** Güterwagen mit zwei Achsen. o.art: "gedeckt" (Bretterwände, Schiebetür), "offen" (o.ladung: "kohle", "sand", "schotter"), "kessel", "holz" (Rungen und Stämme). */
function gueterwagen(farbe, o = {}) {
  const g = new THREE.Group(), k = gruppe(g), P = palette(farbe), art = o.art || "gedeckt", rot = stoff(0xb3261e, { roughness: 0.5 }), wand = stoff(farbe, { roughness: 0.85 }), Y0 = 1.66;
  kasten(k, [7.0, 0.26, 2.5], [0, 1.4, 0], P.dunkel); for (const s of [-1, 1]) kasten(k, [6.6, 0.16, 0.1], [0, 1.26, s * 1.1], P.dunkel);
  if (art === "gedeckt") {
    kasten(k, [6.9, 2.2, 2.7], [0, Y0, 0], wand); for (let i = 0; i < 6; i++) kasten(k, [6.9, 0.012, 2.708], [0, Y0 + 0.3 + i * 0.32, 0], P.fuge, false);
    for (let x = -3.4; x <= 3.41; x += 0.85) kasten(k, [0.07, 2.2, 2.75], [x, Y0, 0], P.lack); for (const y of [Y0, Y0 + 2.12]) kasten(k, [6.92, 0.08, 2.75], [0, y, 0], P.lack);
    kasten(k, [1.7, 2.02, 2.79], [0, Y0 + 0.06, 0], P.lack); kasten(k, [1.6, 0.012, 2.8], [0, Y0 + 1.05, 0], P.fuge, false); kasten(k, [3.6, 0.05, 2.82], [0.9, Y0 + 2.1, 0], P.stahl, false); kasten(k, [0.04, 0.3, 2.83], [-0.7, Y0 + 0.9, 0], P.stahl, false);
    laengs(k, [[-1.42, Y0 + 2.2], [-1.0, Y0 + 2.42], [0, Y0 + 2.5], [1.0, Y0 + 2.42], [1.42, Y0 + 2.2], [1.42, Y0 + 2.14], [-1.42, Y0 + 2.14]], 7.1, 0, stoff(0x8f949c, { roughness: 0.8 }));
  } else if (art === "offen") {
    const F = { kohle: 0x15161a, sand: 0xcfb27a, schotter: 0x8d8983 }, last = stoff(F[o.ladung] ?? F.kohle, { roughness: 1, flatShading: true });
    kasten(k, [6.9, 0.12, 2.6], [0, Y0, 0], wand); for (const s of [-1, 1]) { kasten(k, [6.9, 1.25, 0.1], [0, Y0, s * 1.3], wand); kasten(k, [6.94, 0.08, 0.14], [0, Y0 + 1.2, s * 1.3], P.lack); for (let x = -3.4; x <= 3.41; x += 0.85) kasten(k, [0.07, 1.25, 0.06], [x, Y0, s * 1.37], P.lack); kasten(k, [0.1, 1.25, 2.6], [s * 3.4, Y0, 0], wand); }
    ei(k, [3.15, 0.55, 1.18], [0, Y0 + 1.0, 0], last); for (const [x, y, z, r] of [[-2.1, 1.45, 0.4, 0.3], [-0.9, 1.6, -0.5, 0.34], [0.3, 1.62, 0.3, 0.36], [1.5, 1.5, -0.3, 0.32], [2.3, 1.36, 0.5, 0.26], [-1.6, 1.42, -0.7, 0.24], [0.9, 1.5, 0.75, 0.25]]) teil(k, new THREE.IcosahedronGeometry(r, 0), last, [x, Y0 + y - 0.2, z]);
  } else if (art === "kessel") {
    const YT = Y0 + 1.22; walze(k, [1.12, 1.12, 5.6, 26], [0, YT, 0], P.lack, "x"); for (const v of [-1, 1]) { ei(k, [0.45, 1.12, 1.12], [v * 2.8, YT, 0], P.lack); kasten(k, [0.3, 0.6, 2.0], [v * 1.9, Y0, 0], P.dunkel); walze(k, [1.135, 1.135, 0.1, 26], [v * 1.2, YT, 0], P.stahl, "x", false); }
    walze(k, [0.36, 0.36, 0.3, 16], [0, YT + 1.2, 0], P.lack, "y"); walze(k, [0.4, 0.4, 0.05, 16], [0, YT + 1.36, 0], P.stahl, "y"); kasten(k, [1.8, 0.04, 0.5], [0, YT + 1.1, 0.42], P.stahl);
    for (const x of [0.75, 1.15]) stab(k, [x, Y0, 1.2], [x, YT + 1.12, 0.75], 0.02, P.stahl); for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7; stab(k, [0.75, Y0 + (YT + 1.12 - Y0) * t, 1.2 - 0.45 * t], [1.15, Y0 + (YT + 1.12 - Y0) * t, 1.2 - 0.45 * t], 0.014, P.stahl); }
    for (const s of [-1, 1]) kasten(k, [0.42, 0.3, 0.02], [-1.9, YT - 0.2, s * 1.115], stoff(0xff8a1a, { roughness: 0.5 }), false);
  } else {
    const rinde = stoff(0x6b4a32, { roughness: 0.95 }), hell = stoff(0xd9b98a, { roughness: 0.85 });
    kasten(k, [6.9, 0.12, 2.6], [0, Y0, 0], wand); for (const x of [-2.9, -1.0, 1.0, 2.9]) for (const s of [-1, 1]) kasten(k, [0.09, 1.55, 0.09], [x, Y0, s * 1.28], P.lack);
    for (const [y, zs, r] of [[0.42, [-0.9, -0.3, 0.3, 0.9], 0.3], [0.93, [-0.6, 0, 0.6], 0.29], [1.42, [-0.3, 0.3], 0.27]]) for (const z of zs) { walze(k, [r, r * 0.92, 6.4, 10], [0, Y0 + y, z], rinde, "x"); for (const v of [-1, 1]) walze(k, [r * 0.9, r * 0.9, 0.012, 10], [v * 3.2, Y0 + y, z], hell, "x", false); }
  }
  tafel(k, P, 2.4, 1.47, 1.25, o.zeichen); puffer(k, P, 3.56, 1, rot); puffer(k, P, -3.56, -1, rot);
  zugFahre(g, achsen(g, k, P, [-2.3, 2.3], 0.46));
  Object.assign(g.userData, { laenge: 7.89, breite: 2.8, hoehe: 4.2 });
  return mitGleis(g, o, 7.89);
}
/** Ganzer Zug: Lok vorn, dahinter die Wagen, alles gekuppelt. o.lok: "dampf" oder "diesel". o.wagen: Liste aus "personen", "gedeckt", "offen", "kessel", "holz".
 *  o.wagenFarben = Farbe je Wagen. Die Einzelteile stehen in userData.teile. */
function zug(farbe, o = {}) {
  const g = new THREE.Group(), wagen = o.wagen ?? ["personen", "personen"], WF = { personen: 0x9a2a26, gedeckt: 0x7a4a32, offen: 0x5a5f66, kessel: 0xd8d4c8, holz: 0x4a5a48 };
  const teile = [(o.lok === "diesel" ? diesellok : dampflok)(farbe, { zeichen: o.zeichen, akzent: o.akzent, innen: o.innen })];
  wagen.forEach((w, i) => teile.push(w === "personen" ? personenwagen(o.wagenFarben?.[i] ?? WF.personen, { zeichen: o.zeichen, akzent: o.akzent, innen: o.innen }) : gueterwagen(o.wagenFarben?.[i] ?? WF[w] ?? WF.gedeckt, { art: w, ladung: o.ladung, zeichen: o.zeichen })));
  const L = teile.reduce((s, t) => s + t.userData.laenge, 0); let x = L / 2;
  for (const t of teile) { t.userData.frei = true; t.position.x = x - t.userData.laenge / 2; x -= t.userData.laenge; g.add(t); }
  Object.assign(g.userData, { laenge: L, breite: 2.8, hoehe: 4.2, teile, fahre(weg, nick, hub, brems) { for (const t of teile) t.userData.fahre(weg, nick, hub, brems); } });
  return mitGleis(g, o, L);
}

/**
 * Staucht ein Auto beim Aufprall von vorn: s = Anteil der Länge (0 = heil, 0,12 = deutlich eingedrückt). Das Heck bleibt, wo es ist,
 * die Karosserie wird kürzer, die Vorderräder rücken mit nach hinten. Geht mit jedem Fahrzeug, dessen Karosserie die erste Untergruppe ist
 * (alle Autos hier und das Auto aus objekte.js). Nach fahre() aufrufen.
 */
export function stauche(fahrzeug, s) {
  const k = fahrzeug.children[0], L = fahrzeug.userData.laenge ?? 3.7; if (!k) return;
  k.scale.x = 1 - s; k.position.x = -s * L / 2;
  for (const r of fahrzeug.children) { if (r === k) continue; r.userData.x0 ??= r.position.x; r.position.x = r.userData.x0 > 0 ? r.userData.x0 * (1 - s) - s * L / 2 : r.userData.x0; }
}

// ================================================================== FUHRPARK
const AUTOFARBEN = [0xc22a2a, 0x2f5f9a, 0xf1f0ea, 0xb9bec6, 0x24262b, 0xe8b820, 0x3f7a55, 0xe0702a, 0x7fb3d6, 0x6a2f5a];
const RADFARBEN = [0xc22a2a, 0x2f5f9a, 0x24262b, 0x3f7a55, 0xe8b820, 0xe0702a, 0x4fb0b8, 0xd9d6cc];
const auto = (name, text, art, farbe) => ({ name, text, gruppe: "auto", farben: AUTOFARBEN, bau: (f = farbe, o = {}) => pkw(f, PKW[art], o) });
export const FUHRPARK = {
  kleinwagen: auto("Kleinwagen", "Kurzer Zweitürer mit steilem Heck. Wie alle Autos: Radkästen, Felgen, Scheiben, Lichter, Spiegel, Türfugen, Griffe, Nummernschilder. Dach je Wahl frei, mit Träger oder Dachbox.", "kleinwagen", 0xe8b820),
  limousine: auto("Limousine", "Viertürer mit Stufenheck und Kofferraum. Als Taxi mit <code>dach: \"taxi\"</code> (leuchtendes Schild).", "limousine", 0x2f5f9a),
  kombi: auto("Kombi", "Viertürer mit langem Dach und drei Seitenscheiben je Seite.", "kombi", 0xb9bec6),
  gelaendewagen: auto("Geländewagen", "Hoch, mit großen Rädern, breiten Kotflügeln, Dachreling und Trittbrettern.", "gelaendewagen", 0x3f7a55),
  cabrio: auto("Cabrio", "Offener Zweisitzer: Scheibe im Rahmen, Ledersitze, Lenkrad, gefaltetes Verdeck. Eine Figur auf <code>userData.sitz</code> schaut oben heraus.", "cabrio", 0xc22a2a),
  lieferwagen: { name: "Lieferwagen", text: "Kastenwagen mit Fahrerhaus, Schiebetür, Hecktüren und farbigem Streifen (<code>akzent</code>).", gruppe: "auto", farben: [0xf1f0ea, 0xe8b820, 0xd8d4c8, 0x2f5f9a, 0xc22a2a], bau: (f = 0xf1f0ea, o = {}) => lieferwagen(f, o) },
  fahrrad: { name: "Fahrrad", text: "Stadtrad mit Schutzblechen, Gepäckträger, Kettenschutz, Licht, Klingel, Ständer und Korb. Rahmen <code>herren</code> oder <code>damen</code>. Kurbel und Pedale drehen mit.", gruppe: "zweirad", farben: RADFARBEN, bau: (f = 0x2f5f9a, o = {}) => fahrrad(f, { ...o, art: "stadt" }) },
  rennrad: { name: "Rennrad", text: "Schmale Reifen, Rennlenker mit schwarzem Band, hoher Sattel, keine Anbauten.", gruppe: "zweirad", farben: RADFARBEN, bau: (f = 0xc22a2a, o = {}) => fahrrad(f, { ...o, art: "renn" }) },
  kinderrad: { name: "Kinderrad", text: "Kleines Rad mit dicken Reifen, Stützrädern, bunten Schutzblechen und Wimpel.", gruppe: "zweirad", farben: [0xe0447a, 0xe8b820, 0x4fb0b8, 0xc22a2a, 0x6fb04a], bau: (f = 0xe0447a, o = {}) => fahrrad(f, { ...o, art: "kinder" }) },
  motorrad: { name: "Motorrad", text: "Straßenmaschine: Motor mit Kühlrippen, Tank, Sitzbank, Gabel, Lenker mit Spiegeln, Scheinwerfer, Auspuff, Federbeine, Gussräder mit Bremsscheibe.", gruppe: "zweirad", farben: AUTOFARBEN, bau: (f = 0xc22a2a, o = {}) => motorrad(f, { ...o, art: "strasse" }) },
  chopper: { name: "Chopper", text: "Lange Gabel, tiefer Sitz, hoher Lenker, V-Motor, zwei Auspuffrohre, Sissybar, schmales Speichenrad vorn.", gruppe: "zweirad", farben: [0x24262b, 0x6a2f5a, 0xc22a2a, 0x2f5f9a, 0xe0702a], bau: (f = 0x24262b, o = {}) => motorrad(f, { ...o, art: "chopper" }) },
  roller: { name: "Motorroller", text: "Roller mit Beinschild, Trittbrett, runder Heckschale, Sitzbank, Spiegeln und kleinen Rädern.", gruppe: "zweirad", farben: [0x8fc7b4, 0xf1e6c8, 0xe58a8a, 0x7fb3d6, 0xe8b820, 0xc22a2a], bau: (f = 0x8fc7b4, o = {}) => roller(f, o) },
  dampflok: { name: "Dampflok", text: "Tenderlok mit drei roten Treibachsen. Die Kuppelstangen laufen an den Kurbelzapfen mit. Kessel mit Messingbändern, Domen, Schornstein, Führerhaus, Kohlenkasten, Puffer, Lampen.", gruppe: "zug", farben: [0x1f3d2e, 0x23262b, 0x1f3550, 0x5a1f1f], bau: (f = 0x1f3d2e, o = {}) => dampflok(f, o) },
  diesellok: { name: "Diesellok", text: "Zwei Führerstände mit schrägen Stirnseiten, Lüftergitter, Dachlüfter, Zierstreifen, zwei Drehgestelle. Vorn weiße, hinten rote Lichter.", gruppe: "zug", farben: [0xb8322a, 0x2f5f9a, 0xe0702a, 0x3f7a55], bau: (f = 0xb8322a, o = {}) => diesellok(f, o) },
  personenwagen: { name: "Personenwagen", text: "Wagen mit Fensterband, Türen an beiden Enden, Tonnendach und Übergängen. Die Fenster leuchten am Abend.", gruppe: "zug", farben: [0x9a2a26, 0x2f5a3f, 0x2f4f7a, 0x6a2f3a], bau: (f = 0x9a2a26, o = {}) => personenwagen(f, o) },
  gueterwagen: { name: "Güterwagen", text: "Zweiachser in vier Arten (<code>art</code>): gedeckt mit Schiebetür, offen mit Kohle, Sand oder Schotter, Kesselwagen mit Leiter, Holzwagen mit Stämmen.", gruppe: "zug", farben: [0x7a4a32, 0x5a5f66, 0x4a5a48, 0x8a3a2a], bau: (f = 0x7a4a32, o = {}) => gueterwagen(f, o) },
  zug: { name: "Zug", text: "Lok mit gekuppelten Wagen: <code>lok: \"dampf\"</code> oder <code>\"diesel\"</code>, <code>wagen: [\"personen\", \"offen\", ...]</code>. Mit <code>gleis: true</code> liegt das Gleis darunter.", gruppe: "zug", farben: [0x1f3d2e, 0x23262b, 0xb8322a, 0x2f5f9a], bau: (f = 0x1f3d2e, o = {}) => zug(f, o) },
  gleis: { name: "Gleis", text: "Gerades Gleisstück längs x (<code>laenge</code>): Schotterbett, Holzschwellen, zwei Schienen. Schienenoberkante auf 0,44 m.", gruppe: "zug", farben: [0x8d8983, 0x847f78, 0x96928b], bau: (f = 0x8d8983, o = {}) => gleis(f, o) },
};
