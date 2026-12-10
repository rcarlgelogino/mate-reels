// Teil 4 der Stil-Bibel, Ergänzung: Figuren AUF und IN Fahrzeugen.
//
//   reiter(F, fahrzeug, kamera, opt)    Figur fährt Fahrrad, Motorrad oder Roller: Hüfte auf dem Sattel, Hände am Lenker, Füße auf Pedalen oder Rasten
//   insasse(F, fahrzeug, kamera, opt)   Figur sitzt im Auto (bau(farbe, { innen: true }), Cabrio immer) oder im Innenraum-Set: von der Seite, von vorn oder von hinten
//   absteigen(F)                        stellt Maßstab und Bodenfleck der Figur wieder her
//   einsteigen(F, fahrzeug, kamera, t, opt)   Einsteigen ins Auto durch die Tür (raus: true = Aussteigen): Tür auf, Schritte, hinsetzen, Tür zu
//   aufsteigen(F, fahrzeug, kamera, t, opt)   Aufsteigen auf ein stehendes Zweirad (ab: true = Absteigen)
//   innenraum(opt)                      eigenes, hohles Set für die Kamera IM Wagen (für den großen Kopf der Figur bemessen)
//   abteil(opt)                         Zugabteil als Set für die Kamera im Zug: zwei Bänke, Fenster, Gangwand
//   strecke(opt)                        vorbeiziehende Landstraße für Fahrten, bei denen der Wagen im Bild stehen bleibt
//   aufBild(F, kamera, punkt)           Weltpunkt -> Figur-Koordinaten, so wie die Kamera ihn auf der Bildfläche der Figur sieht
//
// reiter() und insasse() stellen Ort, Drehung und Maßstab der Bildfläche selbst ein und liefern die Pose. Gezeichnet wird danach wie immer:
//   const R = reiter(fig, rad, B.kamera); fig.zeichne({ pose: R.pose, gesicht, kleidung, frisur, marke: t });
// Jedes Bild aufrufen, NACHDEM Fahrzeug und Kamera stehen (position, userData.fahre, kamera.position).
// Der Ort der Figur wird sofort gesetzt, nicht über zeichne({ ort }): Sonst fährt das Fahrzeug der Figur ein bis zwei Bilder davon.

import { THREE, MASS, kasten, zylinder, kugel, boden } from "../../C_ort/03_welt_licht/buehne.js";
import { POSEN, BODEN, ARM_REICH } from "../../A_figuren/01_figuren/figur.js";
import { HALTUNGEN, spiegeln } from "../../A_figuren/02_animation/animation.js";

const HUEFTE = 640, STAND = BODEN - HUEFTE, BEIN_REICH = 2 * 250.3 - 3, GRAD = Math.PI / 180, SS = HALTUNGEN.standSeite;
const SCH_X = 128 * SS.breite, SCH_Y = 268;                           // Schulter über dem Hüftgelenk (Seitenansicht)
const KNOECHEL = [-24, -22];                                          // Knöchel liegt hinter und über der Stelle, auf der die Sohle steht
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]], minus = (a, b) => [a[0] - b[0], a[1] - b[1]], mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const achse = (x, y, z, q) => new THREE.Vector3(x, y, z).applyQuaternion(q);

/** Weltpunkt -> Figur-Koordinaten [x, y]: Der Punkt wird entlang des Sehstrahls auf die Bildfläche der Figur gelegt. So greift die Hand im Bild genau an den Griff, auch wenn der näher an der Kamera liegt. */
export function aufBild(F, kamera, punkt) {
  const m = F.mesh; m.updateMatrixWorld();
  const n = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld), o = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld);
  const p = punkt.isVector3 ? punkt.clone() : new THREE.Vector3(...punkt), r = p.clone().sub(kamera.position), d = r.dot(n);
  if (Math.abs(d) > 1e-6) p.copy(kamera.position).addScaledVector(r, o.sub(kamera.position).dot(n) / d);
  return F.zuFigur(p);
}

/** Kleinste Vorneigung (Grad), bei der die kameranahe Hand das Ziel erreicht. Ziel relativ zum Hüftgelenk, x nach vorn, y nach unten. */
function lehne(ziel, reich, von, bis) {
  const weit = (n) => { const r = n * GRAD; return Math.hypot(ziel[0] - (-SCH_X * Math.cos(r) + SCH_Y * Math.sin(r)), ziel[1] - (-SCH_X * Math.sin(r) - SCH_Y * Math.cos(r))) - reich; };
  if (weit(von) <= 0) return von;
  let a = von, b = bis; for (let n = von + 2; n <= bis; n += 2) if (weit(n) <= 0) { a = n - 2; b = n; break; }
  if (weit(b) > 0) return bis;
  for (let i = 0; i < 7; i++) { const c = (a + b) / 2; if (weit(c) <= 0) b = c; else a = c; }
  return b;
}
/** Seitenpose im Sitzen, Blick nach rechts. Alle Punkte relativ zum Hüftgelenk; die Hüfte der Pose liegt bei (seit, 640). */
function seitenPose({ neigung, handNah, handFern, fussNah, fussFern, kopf = 0, winkel = [0, 0] }) {
  const seit = Math.max(-330, -110 - 3.4 * Math.max(0, neigung)), o = [seit, HUEFTE];      // je weiter vorgebeugt, desto weiter links im Bild der Figur, sonst schneidet der Bildrand den Kopf ab
  return { ...SS, seit, hocke: 0, neigung, kopf: { ...SS.kopf, neigung: kopf }, handL: plus(handNah, o), handR: plus(handFern, o), fussR: plus(fussNah, o), fussL: plus(fussFern, o), fussRWinkel: winkel[0], fussLWinkel: winkel[1] };
}
/** Legt die Bildfläche so, dass das Hüftgelenk der Pose auf dem Weltpunkt liegt. seit = Lage der Hüfte im Bild der Figur. */
function lege(F, huefte, seit, mass) {
  const m = F.mesh, c = MASS * mass;
  m.position.copy(huefte).addScaledVector(achse(1, 0, 0, m.quaternion), -seit * c).addScaledVector(achse(0, 1, 0, m.quaternion), -STAND * c); m.updateMatrixWorld();
}

/**
 * Setzt die Figur als Fahrer auf ein Zweirad (Fahrrad mit bau(farbe, { fahrer: true }), Motorrad, Chopper, Roller). Ansicht von der Seite.
 * Die Hüfte liegt auf dem Sattel und rutscht so weit nach vorn, dass die Beine die Pedale erreichen. Der Oberkörper beugt sich gerade so weit vor,
 * dass die kameranahe Hand den Griff erreicht. Die Füße folgen den Pedalen (Fahrrad) oder stehen auf Rasten und Trittbrett.
 *   ruck   -1..1: Oberkörper geht beim Bremsen nach vorn (+), beim Anfahren zurück (-)
 *   fussAb 0..1: kameranaher Fuß steht am Boden (im Stand), die Hüfte sinkt dafür vom Sattel
 *   mass   Maßstab der Figur (1 = normal)
 * Liefert { pose, neigung, richtung }. Beim Fahrrad dreht fahre() die Kurbel: Wer es genau nimmt, stellt userData.reiter.kurbel auf den Stand,
 * zu dem das sichtbare Bild der Figur gehört (F.gezeigt.marke), siehe B_dinge/04_objekte/ansicht.html.
 */
export function reiter(F, fz, kamera, { ruck = 0, fussAb = 0, mass = 1 } = {}) {
  const R = fz.userData.reiter, k = R.koerper, m = F.mesh; fz.updateMatrixWorld(true);
  const nah = Math.sign(k.worldToLocal(kamera.position.clone()).z) || 1;              // Seite des Fahrzeugs, die zur Kamera zeigt
  const welt = (x, y, z = 0) => k.localToWorld(new THREE.Vector3(x, y, z)), normale = new THREE.Vector3(0, 0, nah).transformDirection(k.matrixWorld);
  F.fleck.visible = false; m.scale.setScalar(mass); m.rotation.set(0, Math.atan2(normale.x, normale.z), 0);
  m.position.copy(welt(R.sattel[0], R.sattel[1], nah * R.ebene)); m.updateMatrixWorld();
  const d = new THREE.Vector3(1, 0, 0).transformDirection(k.matrixWorld).dot(achse(1, 0, 0, m.quaternion)) >= 0 ? 1 : -1;   // Fahrtrichtung im Bild: +1 nach rechts
  const fig = (p) => { const [x, y] = aufBild(F, kamera, p); return [d * x, y]; };
  // Fußpunkte: Pedale (kreisen um das Tretlager) oder Rasten
  let nahFuss, fernFuss, mitte, radius = 0;
  if (R.kurbel) { const [r, z] = R.pedal, pk = (v) => plus(fig(R.kurbel.localToWorld(new THREE.Vector3(v * r, 0, v * z))), KNOECHEL);
    nahFuss = pk(nah); fernFuss = pk(-nah); mitte = mix(nahFuss, fernFuss, 0.5); radius = Math.hypot(nahFuss[0] - fernFuss[0], nahFuss[1] - fernFuss[1]) / 2; }
  else { nahFuss = plus(fig(welt(R.rasten[0], R.rasten[1], nah * R.rasten[2])), KNOECHEL); fernFuss = plus(fig(welt(R.rasten[0] + 0.03, R.rasten[1], -nah * R.rasten[2])), KNOECHEL); mitte = nahFuss; }
  // Hüfte: rutscht auf dem Sattel nach vorn, bis die Beine reichen und der Oberkörper sich nicht mehr als 30 Grad vorbeugen muss
  const sitzBei = (u) => plus(fig(welt(R.sattel[0] + u, R.sattel[1], 0)), [0, -27]), griffBild = fig(welt(R.griff[0], R.griff[1], nah * R.griff[2])), reich = ARM_REICH * 0.96;
  let u = 0, hue = sitzBei(0);
  while (u < R.vor - 1e-6 && (Math.hypot(mitte[0] - hue[0] + 31, mitte[1] - hue[1]) + radius > BEIN_REICH || lehne(minus(griffBild, hue), reich, 0, 62) > 30)) { u += 0.02; hue = sitzBei(u); }
  // Fuß am Boden: Die Hüfte sinkt, bis das Bein reicht
  let ab = R.stuetze ? 0 : Math.max(0, Math.min(1, fussAb)), bodenFuss = null;
  if (ab > 0) { const g = fz.localToWorld(new THREE.Vector3(0, 0, 0)), s = welt(R.sattel[0] + 0.3, R.sattel[1], nah * (R.ebene + 0.1)); s.y = g.y; bodenFuss = plus(fig(s), [KNOECHEL[0], KNOECHEL[1] - 3]);
    const dx = bodenFuss[0] - hue[0] - 31, tief = bodenFuss[1] - hue[1] - Math.sqrt(Math.max(1, (BEIN_REICH - 6) ** 2 - dx * dx)); if (tief > 0) hue = [hue[0] + 0.25 * tief * ab, hue[1] + tief * ab]; }
  const rel = (p) => minus(p, hue), griff = rel(griffBild), griffFern = rel(fig(welt(R.griff[0], R.griff[1], -nah * R.griff[2])));
  const neigung = lehne(griff, reich, 0, 62) + 9 * ruck;
  const fussNah = bodenFuss ? mix(rel(nahFuss), rel(bodenFuss), ab * ab * (3 - 2 * ab)) : rel(nahFuss);
  let pose = seitenPose({ neigung, handNah: griff, handFern: plus(griffFern, [5, -3]), fussNah, fussFern: rel(fernFuss), kopf: -0.78 * neigung, winkel: R.kurbel ? [-8 * (1 - ab), -8] : [0, 0] });
  const seit = pose.seit; if (d < 0) pose = spiegeln(pose);
  // Hüftgelenk in der Welt: aus den Figur-Koordinaten zurück auf die Bildfläche
  const c = MASS * mass, hw = m.position.clone().addScaledVector(achse(1, 0, 0, m.quaternion), d * hue[0] * c).addScaledVector(achse(0, 1, 0, m.quaternion), (BODEN - hue[1]) * c);
  lege(F, hw, d * seit, mass);
  return { pose, neigung, richtung: d };
}

/**
 * Setzt die Figur auf einen Platz im Auto. fahrzeug.userData.plaetze[platz] = { ort (Hüftgelenk in Koordinaten der Karosserie), rolle, mass, fuss }.
 * Die Ansicht ergibt sich aus dem Standort der Kamera: von der Seite (Seitenpose, Blick in Fahrtrichtung), von vorn (frontal, durch die Frontscheibe)
 * oder von hinten (frontal mit ruecken: true, also Hinterkopf). Der Fahrer hält das Lenkrad und folgt ihm, wenn es sich dreht.
 *   ruck    0..1 wirft den Oberkörper nach vorn (Bremsen, Aufprall), negativ drückt ihn in den Sitz
 *   versatz Meter in Fahrtrichtung, nur für das Bild: rückt eine Figur vor oder zurück, wenn zwei nebeneinander sitzen und sich sonst verdecken
 * Liefert { pose, ansicht, ruecken }. ruecken gibt man an zeichne() weiter.
 */
export function insasse(F, fz, kamera, { platz = 0, ruck = 0, versatz = 0, ansicht = null } = {}) {
  const U = fz.userData, k = fz.children[0], P = U.plaetze[platz], mass = P.mass ?? 1, m = F.mesh; fz.updateMatrixWorld(true);
  const hw = k.localToWorld(new THREE.Vector3(P.ort[0] + versatz, P.ort[1], P.ort[2])), rel = k.worldToLocal(kamera.position.clone()).sub(new THREE.Vector3(...P.ort));
  const sicht = ansicht || (Math.abs(rel.x) > Math.abs(rel.z) * 1.2 ? (rel.x > 0 ? "vorn" : "hinten") : "seite");
  const lenkt = P.rolle === "fahrer" && U.lenkrad, rand = (phi) => U.lenkrad.kranz.localToWorld(new THREE.Vector3(0, U.lenkrad.radius * Math.cos(phi), U.lenkrad.radius * Math.sin(phi)));
  F.fleck.visible = false; m.scale.setScalar(mass);
  if (sicht === "seite") {
    const nah = Math.sign(rel.z) || 1, normale = new THREE.Vector3(0, 0, nah).transformDirection(k.matrixWorld);
    m.rotation.set(0, Math.atan2(normale.x, normale.z), 0); m.position.copy(hw); m.updateMatrixWorld();
    const d = new THREE.Vector3(1, 0, 0).transformDirection(k.matrixWorld).dot(achse(1, 0, 0, m.quaternion)) >= 0 ? 1 : -1;
    const fig = (p) => { const [x, y] = aufBild(F, kamera, p); return [d * x, y - BODEN]; };          // relativ zum Hüftgelenk (die Fläche steht gerade mit dem Fußpunkt auf der Hüfte)
    const r = Math.max(-0.5, Math.min(1.2, ruck)), vor = Math.max(0, r);
    let neigung = 2, handNah = mix([128, -28], [250, -150], vor), handFern = mix([164, -22], [280, -120], vor);
    if (lenkt) { handNah = fig(rand(nah * 0.95)); handFern = fig(rand(-nah * 0.3)); neigung = lehne(handNah, ARM_REICH * 0.95, 2, 16); }
    neigung += 24 * r;
    let fussNah = [400, 190], fussFern = [368, 196];                       // Beine nach vorn in den Fußraum: bleiben im Wagenkörper und schauen unten nicht heraus
    if (P.fuss) { fussNah = plus(fig(k.localToWorld(new THREE.Vector3(P.fuss[0], P.fuss[1], P.ort[2]))), KNOECHEL); fussFern = plus(fussNah, [-46, 2]); }
    let pose = seitenPose({ neigung, handNah, handFern, fussNah, fussFern, kopf: -0.5 * neigung + 22 * vor });
    const seit = pose.seit; if (d < 0) pose = spiegeln(pose);
    lege(F, hw, d * seit, mass);
    return { pose, ansicht: sicht, ruecken: false, richtung: d };
  }
  // Von vorn oder von hinten: Die Fläche schaut zur Kamera, die Figur sitzt frontal. Von hinten zeigt sie den Hinterkopf, die Arme liegen hinter dem Körper.
  const hinten = sicht === "hinten", duck = Math.max(0, ruck);
  m.position.copy(hw); m.rotation.set(0, Math.atan2(kamera.position.x - hw.x, kamera.position.z - hw.z), 0); m.updateMatrixWorld();
  let handL = [-104, HUEFTE + 41], handR = [104, HUEFTE + 41];
  if (lenkt) { const a = aufBild(F, kamera, rand(0.95)), b = aufBild(F, kamera, rand(-0.95)), l = a[0] < b[0] ? a : b, r = a[0] < b[0] ? b : a; handL = [l[0], l[1] - STAND]; handR = [r[0], r[1] - STAND]; }
  const pose = { ...POSEN.stand, beineGerade: true, fussKurz: 1, fussL: [-70, HUEFTE + 285], fussR: [72, HUEFTE + 285], handL, handR, armLVorn: !hinten, armRVorn: !hinten, armKnickMax: 60,
    streck: -0.07 * duck, kopf: { ...POSEN.stand.kopf, dy: 16 * duck } };
  lege(F, hw, 0, mass);
  return { pose, ansicht: sicht, ruecken: hinten, richtung: 0 };
}

/** Nach dem Absteigen oder Aussteigen: Figur wieder in normaler Größe, aufrecht, mit Bodenfleck. */
export function absteigen(F) { F.mesh.scale.setScalar(1); F.mesh.rotation.set(0, 0, 0); F.fleck.visible = true; F.fleck.material.opacity = 0.38; F.fleck.position.x = 0; }

// ------------------------------------------------------------------ Einsteigen und Aussteigen, Aufsteigen und Absteigen
// Grundsatz: Die ganze Bewegung wird auf EINER Bildfläche gebaut, der Fläche des Sitzes. Füße am Boden, Türgriff und Lenker werden entlang des
// Sehstrahls auf diese Fläche gelegt (aufBild) und bleiben so im Bild an ihrer Stelle stehen: Kein Fuß rutscht, die Hand bleibt am Griff.
// Solange die Figur beim Auto noch draußen ist, wird die fertige Fläche zur Kamera hin vor die Karosserie gezogen (gleiches Bild, nur davor).
const sanft = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const schulter = (n) => { const r = n * GRAD; return [-SCH_X * Math.cos(r) + SCH_Y * Math.sin(r), -SCH_X * Math.sin(r) - SCH_Y * Math.cos(r)]; };
const haengt = (n, fern = false) => plus(schulter(n), fern ? [78, 318] : [88, 318]);                       // locker hängende Hand
const bein = (p) => { const l = Math.hypot(p[0] + 31, p[1]); return l > 503 ? [(p[0] + 31) * 503 / l - 31, p[1] * 503 / l] : p; };   // Fuß nie weiter weg, als das Bein lang ist
const bogen = (a, b, k, hub) => { const p = mix(a, b, k); return [p[0], p[1] - hub * Math.sin(Math.PI * k)]; };
const mal = (p, f) => [p[0] * f, p[1] * f], FLECK = 0.38;
function fleckUnter(F, gewicht, x = 0) { const f = F.fleck; f.visible = gewicht > 0.02; f.material.opacity = FLECK * Math.min(1, gewicht); f.position.x = x; }
/** Liest aus einer Seitenpose von reiter() oder insasse() die Punkte relativ zum Hüftgelenk zurück (Blick nach rechts). */
function lies(r) { const p = r.richtung < 0 ? spiegeln(r.pose) : r.pose, o = [p.seit, HUEFTE];
  return { d: r.richtung, seit: p.seit, neigung: p.neigung, handNah: minus(p.handL, o), handFern: minus(p.handR, o), fussNah: minus(p.fussR, o), fussFern: minus(p.fussL, o), winkel: [p.fussRWinkel, p.fussLWinkel] }; }

/** Ablauf des Einsteigens in Sekunden. drin = ab hier sitzt die Figur aufrecht im Sitz und liegt hinter Blech und Türblatt: Erst danach greift sie zur Tür. */
export const EINSTIEG = { dauer: 3.8, drin: 2.55 };
/** Stand der Tür (0 zu, 1 offen) zur Zeit t des Einsteigens, mit raus: true des Aussteigens. */
export function tuerBei(t, raus = false) { const u = raus ? EINSTIEG.dauer - t : t; return sanft(u, 0.35, 0.9) * (1 - sanft(u, 2.85, 3.35)); }
/**
 * Einsteigen ins Auto durch die Tür des Platzes (fahrzeug mit bau(farbe, { innen: true })). Die Tür muss zur Kamera zeigen: Für die Fahrertür
 * steht der Wagen mit der Front nach links (rotation.y = Math.PI). Der Wagen steht still.
 *   t     Sekunden seit Beginn, 0 .. EINSTIEG.dauer
 *   raus  true = Aussteigen: derselbe Ablauf rückwärts
 *   versatz wie bei insasse(): rückt die Figur im Sitz vor oder zurück (Zweisitzer mit Mitfahrer)
 * Ablauf: Hand an den Griff (0,35 s), Tür auf (bis 0,9 s), drei Schritte zur Öffnung, das wagennahe Bein zuerst hinein (bis 1,9 s),
 * hinsetzen mit vorgebeugtem Oberkörper (bis 2,25 s), das zweite Bein nachziehen (bis 2,5 s), Hand an den Zuziehgriff, Tür zu (bis 3,35 s), Hände ans Lenkrad.
 * Stellt die Tür selbst (userData.tuer) und liefert { pose, tuer, drin, richtung }. Ohne Tür an diesem Platz: null.
 */
export function einsteigen(F, fz, kamera, t, { platz = 0, raus = false, versatz = 0 } = {}) {
  const U = fz.userData, k = fz.children[0], P = U.plaetze?.[platz], T = P && U.tueren?.[P.tuer]; if (!T) return null;
  const u = Math.max(0, Math.min(EINSTIEG.dauer, raus ? EINSTIEG.dauer - t : t)), auf = tuerBei(u), mass = P.mass ?? 1, m = F.mesh, M = U.tuerMass, s = T.userData.seite;
  U.tuer(P.tuer, auf);
  const S1 = lies(insasse(F, fz, kamera, { platz, ansicht: "seite", versatz })), d = S1.d;      // Ziel: die Sitzpose. Stellt auch die Drehung der Bildfläche ein
  const hw = k.localToWorld(new THREE.Vector3(P.ort[0] + versatz, P.ort[1], P.ort[2])), X = achse(1, 0, 0, m.quaternion), n = achse(0, 0, 1, m.quaternion);
  m.scale.setScalar(1); m.position.copy(hw); m.updateMatrixWorld();
  const E = (p) => { const [x, y] = aufBild(F, kamera, p); return [d * x, y - BODEN]; };                    // Weltpunkt auf der Sitzfläche, relativ zum Hüftgelenk im Sitz, x in Blickrichtung, y nach unten
  const tief = (p) => p.clone().sub(kamera.position).dot(n), grund = (x) => fz.localToWorld(new THREE.Vector3(x, 0, s * (M.halb + 0.34)));
  const xG = T.position.x - T.userData.lang + 0.18, xS = xG - 0.34, xP = P.ort[0] + versatz;                           // Griff, Standort hinter der Türkante, Sitz
  const m0 = tief(hw) / tief(grund(xS)), STEH = STAND * m0;                                                // draußen steht die Figur näher an der Kamera: auf der Sitzfläche entsprechend größer
  const g = (x) => { const p = E(grund(x)); return [p[0], p[1] - 15 * m0]; };                              // Knöchel über einem Punkt am Boden
  const N0 = g(xS + 0.025), F0 = g(xS - 0.02), N1 = g(xP + 0.1), FA = g((xS + xP + 0.1) / 2), NE = mal(S1.fussNah, mass), FE = mal(S1.fussFern, mass);
  // Hüfte: geht mit den Schritten nach vorn, dann auf den Sitz. Der Maßstab geht dabei vom Stehen auf den Maßstab des Platzes.
  const xh = xS + (xP - 0.06 - xS) * sanft(u, 0.85, 1.75), gh = E(grund(xh)), ks = sanft(u, 1.75, 2.25);
  const H = mix([gh[0], gh[1] - STEH], [0, 0], ks), ms = m0 + (mass - m0) * ks, rel = (p) => mal(minus(p, H), 1 / ms);
  // Füße: fernes Bein Schritt, nahes Bein Schritt, fernes Bein in den Wagen, hinsetzen, nahes Bein nachziehen
  const kC = sanft(u, 1.45, 1.88), kD = sanft(u, 1.98, 2.5);
  const fern = kC > 0 ? bogen(FA, FE, kC, 70) : bogen(F0, FA, sanft(u, 0.85, 1.2), 55), nah = kD > 0 ? bogen(N1, NE, kD, 60) : bogen(N0, N1, sanft(u, 1.15, 1.5), 55);
  // Hände: außen am Griff, solange die Tür aufgeht; innen am Zuziehgriff, solange sie zugeht; am Ende wie im Sitz
  const gR = rel(E(T.userData.griff.getWorldPosition(new THREE.Vector3()))), zR = rel(E(T.localToWorld(new THREE.Vector3(-T.userData.lang + 0.3, M.guertel - 0.18, -s * 0.085))));
  const hg = sanft(u, 0.05, 0.35) * (1 - sanft(u, 0.5, 0.76)), hz = sanft(u, 2.56, 2.86) * (1 - sanft(u, 3.1, 3.4)), hs = sanft(u, 2.0, 2.45);
  let neigung = lehne(gR, ARM_REICH * 0.98, 0, 24) * hg + 3 * sanft(u, 0.85, 1.0) * (1 - ks) + 30 * Math.sin(Math.PI * sanft(u, 1.6, 2.4)) + S1.neigung * sanft(u, 2.0, 2.4);
  if (hz > 0) neigung += (Math.max(neigung, lehne(zR, ARM_REICH * 0.96, S1.neigung, 34)) - neigung) * hz;
  const handNah = mix(mix(mix(haengt(neigung), S1.handNah, hs), gR, hg), zR, hz), handFern = mix(haengt(neigung, true), S1.handFern, hs);
  let pose = seitenPose({ neigung, handNah, handFern, fussNah: bein(rel(nah)), fussFern: bein(rel(fern)), kopf: -0.5 * neigung });
  const seit = pose.seit; if (d < 0) pose = spiegeln(pose);
  m.scale.setScalar(ms); lege(F, hw.clone().addScaledVector(X, d * H[0] * MASS).addScaledVector(new THREE.Vector3(0, 1, 0), -H[1] * MASS), d * seit, ms);
  const drin = u >= EINSTIEG.drin;
  if (!drin) { m.position.sub(kamera.position).multiplyScalar(1 / m0).add(kamera.position); m.scale.multiplyScalar(1 / m0); m.updateMatrixWorld(); }      // vor die Karosserie ziehen: Im Bild ändert sich nichts
  fleckUnter(F, drin ? 0 : 1 - sanft(u, 1.7, 2.0), d * seit * MASS);
  return { pose, tuer: auf, drin, ruecken: false, richtung: d, ansicht: "seite" };
}

/** Dauer des Aufsteigens in Sekunden. */
export const AUFSTIEG = { dauer: 1.9 };
/**
 * Aufsteigen auf ein Zweirad, das steht. Die Figur steht neben dem Rad, beide Hände am Lenker, schwingt das ferne Bein hinten über den Sattel
 * und setzt sich. Der kameranahe Fuß bleibt die ganze Zeit an derselben Stelle am Boden, am Ende sitzt die Figur wie bei reiter() mit fussAb: 1.
 *   t   Sekunden seit Beginn, 0 .. AUFSTIEG.dauer
 *   ab  true = Absteigen: derselbe Ablauf rückwärts
 * Liefert { pose, neigung, richtung }.
 */
export function aufsteigen(F, fz, kamera, t, { ab = false, mass = 1 } = {}) {
  const R = fz.userData.reiter, k = R.koerper, m = F.mesh, u = Math.max(0, Math.min(AUFSTIEG.dauer, ab ? AUFSTIEG.dauer - t : t));
  const S1 = lies(reiter(F, fz, kamera, { fussAb: 1, mass })), d = S1.d, c = MASS * mass, X = achse(1, 0, 0, m.quaternion), Y = new THREE.Vector3(0, 1, 0);
  const hw = m.position.clone().addScaledVector(X, d * S1.seit * c).addScaledVector(Y, STAND * c);          // Hüftgelenk im Sattel
  m.position.copy(hw); m.updateMatrixWorld();
  const nah = Math.sign(k.worldToLocal(kamera.position.clone()).z) || 1, welt = (x, y, z = 0) => k.localToWorld(new THREE.Vector3(x, y, z));
  const E = (p) => { const [x, y] = aufBild(F, kamera, p); return [d * x, y - BODEN]; };
  const gw = welt(R.sattel[0] + 0.3, R.sattel[1], nah * (R.ebene + 0.1)); gw.y = fz.localToWorld(new THREE.Vector3(0, 0, 0)).y;
  const G = E(gw), N0 = [G[0] + KNOECHEL[0], G[1] + KNOECHEL[1] - 3], Hs = [N0[0] + 55, G[1] - STAND + 8], F0 = [N0[0] - 80, N0[1]], sat = E(welt(R.sattel[0], R.sattel[1]));
  const kb = sanft(u, 0.25, 1.05), kh = sanft(u, 0.5, 1.2), kn = sanft(u, 1.25, 1.7);
  const H = [Hs[0] * (1 - kh), Hs[1] * (1 - kh) - 25 * Math.sin(Math.PI * kh)], rel = (p) => minus(p, H);
  const C = [sat[0] - 260, sat[1] - 480], fern = [(1 - kb) ** 2 * F0[0] + 2 * kb * (1 - kb) * C[0] + kb * kb * S1.fussFern[0], (1 - kb) ** 2 * F0[1] + 2 * kb * (1 - kb) * C[1] + kb * kb * S1.fussFern[1]];   // fernes Bein: hinten hoch über den Sattel
  const nahFuss = bogen(N0, S1.fussNah, kn, Math.min(40, 0.3 * Math.hypot(S1.fussNah[0] - N0[0], S1.fussNah[1] - N0[1])));
  const gN = rel(E(welt(R.griff[0], R.griff[1], nah * R.griff[2]))), gF = plus(rel(E(welt(R.griff[0], R.griff[1], -nah * R.griff[2]))), [5, -3]);
  const neigung = Math.min(lehne(gN, ARM_REICH * 0.98, 0, 62), 40 + (S1.neigung - 40) * kh) + 8 * Math.sin(Math.PI * kb);      // im Stehen höchstens 40 Grad vorgebeugt
  let pose = seitenPose({ neigung, handNah: gN, handFern: gF, fussNah: bein(rel(nahFuss)), fussFern: bein(rel(fern)), kopf: -0.78 * neigung, winkel: [S1.winkel[0] * kh, S1.winkel[1] * kh] });
  const seit = pose.seit; if (d < 0) pose = spiegeln(pose);
  lege(F, hw.clone().addScaledVector(X, d * H[0] * c).addScaledVector(Y, -H[1] * c), d * seit, mass);
  fleckUnter(F, 1 - kh, d * seit * MASS);
  return { pose, neigung, richtung: d };
}

// ------------------------------------------------------------------ Innenraum-Set
const mat = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.85, ...o });
/** Kasten zwischen zwei Punkten des Seitenrisses (für schräge Säulen, Scheiben, Lehnen). */
function balken(g, a, b, [dick, tief], z, material, schatten = true) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = new THREE.Mesh(new THREE.BoxGeometry(dick, l, tief), material);
  n.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); n.rotation.z = Math.atan2(-dx, dy); n.castShadow = schatten; n.receiveShadow = true; g.add(n); return n;
}
/**
 * Innenraum eines Autos als eigenes Set für die Kamera im Wagen. Er ist für die Figur bemessen (großer Kopf, kurze Arme), nicht maßstäblich zum Fuhrpark.
 * Front = +X, Fahrer links (-Z), Boden bei y = 0. Vorn schaut ein Stück Motorhaube heraus, damit der Blick durch die Frontscheibe ein Auto zeigt.
 * userData: plaetze (0 Fahrer, 1 Beifahrer, 2 und 3 hinten), lenkrad, und zum Ausblenden für den Schnitt: dach, wandRechts, sitzRechts.
 */
export function innenraum({ farbe = 0xc22a2a, polster = 0x565b6e, verkleidung = 0x9a9ca6 } = {}) {
  const g = new THREE.Group(), k = new THREE.Group(); g.add(k);
  // Innen liegt alles im Schatten des Dachs: Die Teile leuchten deshalb ein wenig selbst, sonst säuft der Innenraum blau-schwarz ab.
  const hell = (f, k) => mat(f, { emissive: f, emissiveIntensity: k });
  const lack = mat(farbe, { roughness: 0.35, metalness: 0.25 }), innen = hell(verkleidung, 0.3), stoff = hell(polster, 0.32), dunkel = hell(0x3a3d47, 0.25), himmel = hell(0xd9d6cc, 0.5);
  const glas = new THREE.MeshStandardMaterial({ color: 0xbcd6e6, roughness: 0.06, transparent: true, opacity: 0.16, depthWrite: false });
  const teil = (eltern) => { const n = new THREE.Group(); eltern.add(n); return n; }, ZS = 0.39, W = 0.83, FENSTER = [0.78, 1.4], DACH = 1.46;
  kasten(k, [3.4, 0.06, 2 * W + 0.1], [-0.3, -0.06, 0], dunkel);                                                      // Boden
  // Sitze: vorn zwei Einzelsitze (der rechte in eigener Gruppe), hinten eine Bank
  const sitz = (eltern, z) => { kasten(eltern, [0.46, 0.24, 0.42], [0.04, 0, z], dunkel); kasten(eltern, [0.54, 0.12, 0.5], [0.06, 0.24, z], stoff);
    balken(eltern, [-0.26, 0.3], [-0.36, 0.9], [0.12, 0.46], z, stoff); balken(eltern, [-0.37, 0.93], [-0.39, 1.1], [0.09, 0.22], z, stoff); };
  sitz(k, -ZS); const sitzRechts = teil(k); sitz(sitzRechts, ZS);
  kasten(k, [0.5, 0.12, 2 * W - 0.1], [-0.92, 0.24, 0], stoff); kasten(k, [0.46, 0.24, 2 * W - 0.1], [-0.94, 0, 0], dunkel); balken(k, [-1.22, 0.3], [-1.34, 0.92], [0.12, 2 * W - 0.1], 0, stoff);
  for (const z of [-ZS, ZS]) balken(k, [-1.35, 0.95], [-1.37, 1.1], [0.09, 0.22], z, stoff);
  // Armaturenbrett, Mittelkonsole, Lenkrad
  kasten(k, [0.42, 0.72, 2 * W], [0.85, 0, 0], dunkel); kasten(k, [0.46, 0.035, 2 * W], [0.85, 0.72, 0], innen); kasten(k, [0.16, 0.07, 0.38], [0.69, 0.755, -ZS], dunkel);
  kasten(k, [0.02, 0.12, 0.5], [0.635, 0.5, ZS], innen, { schatten: false }); kasten(k, [0.62, 0.3, 0.2], [0.33, 0, 0], dunkel); zylinder(k, [0.018, 0.018, 0.16, 8], [0.36, 0.3, 0], dunkel); kugel(k, 0.035, [0.36, 0.48, 0], dunkel);
  const saeule = teil(k); saeule.position.set(0.34, 0.74, -ZS); saeule.rotation.z = -0.42; const kranz = teil(saeule), RAD = 0.17;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(RAD, 0.02, 8, 24).rotateY(Math.PI / 2), dunkel); ring.castShadow = true; kranz.add(ring);
  for (const [b, h, y] of [[2 * RAD, 0.03, 0], [0.03, RAD, -RAD / 2]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.022, h, b), dunkel); s.position.y = y; kranz.add(s); }
  const nabe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12).rotateZ(Math.PI / 2), dunkel); kranz.add(nabe);
  const rohr = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8).rotateZ(Math.PI / 2), dunkel); rohr.position.x = 0.2; saeule.add(rohr);
  // Seitenwände: Türverkleidung, Säulen, Fensterrahmen, Glas, außen Lack. Die rechte Wand (+Z) lässt sich für den Schnitt ausblenden.
  const wand = (eltern, v) => { const z = v * W;
    kasten(eltern, [3.25, FENSTER[0], 0.05], [-0.28, 0, z], innen); kasten(eltern, [3.25, FENSTER[0] + 0.02, 0.02], [-0.28, -0.02, z + v * 0.035], lack);
    kasten(eltern, [1.0, 0.05, 0.07], [0.0, 0.5, z - v * 0.04], dunkel, { schatten: false });                         // Armlehne
    kasten(eltern, [0.1, FENSTER[1] - FENSTER[0], 0.07], [-0.44, FENSTER[0], z], lack); kasten(eltern, [0.3, FENSTER[1] - FENSTER[0], 0.07], [-1.55, FENSTER[0], z], lack);
    kasten(eltern, [2.25, DACH - FENSTER[1], 0.07], [-0.52, FENSTER[1], z], lack); balken(eltern, [1.02, FENSTER[0] - 0.02], [0.6, DACH], [0.1, 0.08], z, lack);
    kasten(eltern, [2.6, FENSTER[1] - FENSTER[0], 0.01], [-0.4, FENSTER[0], z], glas, { schatten: false });
    kasten(eltern, [0.1, 0.12, 0.16], [0.92, 0.84, z + v * 0.13], lack); };
  wand(k, -1); const wandRechts = teil(k); wand(wandRechts, 1);
  // Dach mit Himmel und Rückspiegel, Scheiben, Heck
  const dach = teil(k); kasten(dach, [2.3, 0.06, 2 * W + 0.06], [-0.55, DACH, 0], lack); kasten(dach, [2.2, 0.015, 2 * W - 0.06], [-0.55, DACH - 0.015, 0], himmel, { schatten: false }); kasten(dach, [0.03, 0.07, 0.24], [0.56, DACH - 0.13, 0], dunkel);
  balken(k, [1.02, FENSTER[0] - 0.02], [0.6, DACH], [0.012, 2 * W - 0.1], 0, glas, false); balken(k, [-1.82, 0.84], [-1.66, DACH], [0.012, 2 * W - 0.1], 0, glas, false);
  for (const v of [-1, 1]) balken(k, [-1.82, 0.84], [-1.66, DACH], [0.1, 0.09], v * W, lack);
  kasten(k, [0.06, 0.86, 2 * W + 0.06], [-1.87, -0.02, 0], lack); kasten(k, [0.34, 0.03, 2 * W - 0.06], [-1.68, 0.81, 0], dunkel);
  kasten(k, [0.5, 0.14, 2 * W + 0.06], [-2.12, 0.68, 0], lack);                                                         // Kofferraumdeckel
  // Motorhaube, Lüftungsleiste, Scheibenwischer
  kasten(k, [1.05, 0.12, 2 * W + 0.06], [1.58, 0.64, 0], lack); kasten(k, [0.1, 0.02, 2 * W - 0.1], [1.06, 0.755, 0], dunkel, { schatten: false });
  for (const v of [-1, 1]) kasten(k, [0.02, 0.02, 0.52], [1.03, 0.775, v * 0.36 - 0.04], dunkel, { schatten: false, drehY: 0.05 });
  const fuss = [0.6, 0.02];
  Object.assign(g.userData, { plaetze: [{ ort: [0, 0.4, -ZS], rolle: "fahrer", mass: 1, fuss }, { ort: [0, 0.4, ZS], rolle: "beifahrer", mass: 1, fuss }, { ort: [-0.96, 0.4, -ZS], rolle: "hinten", mass: 1, fuss: [-0.42, 0.02] }, { ort: [-0.96, 0.4, ZS], rolle: "hinten", mass: 1, fuss: [-0.42, 0.02] }],
    lenkrad: { kranz, radius: RAD }, dach, wandRechts, sitzRechts, laenge: 4.2, breite: 2 * W + 0.1, hoehe: DACH + 0.06 });
  return g;
}

// ------------------------------------------------------------------ Abteil-Set
/**
 * Zugabteil als eigenes Set für die Kamera im Zug, für die Figur bemessen wie innenraum(). Der Zug fährt nach +X, das Fenster liegt auf der Seite -Z,
 * der Gang auf +Z, Boden bei y = 0. Zwei Bänke stehen sich gegenüber: baenke[0] schaut in Fahrtrichtung, baenke[1] dagegen.
 * Jede Bank ist für insasse() ein eigenes Fahrzeug: insasse(F, abteil.userData.baenke[1], kamera, { platz: 0 }). Platz 0 = am Fenster, 1 = am Gang.
 * userData: baenke, und zum Ausblenden für die Kamera: wandGang (Schnitt von der Seite), wandHinten (Blick über die Schulter), decke.
 */
export function abteil({ farbe = 0x2f5f9a, polster = 0x8a3f3f, verkleidung = 0xcfc6b0 } = {}) {
  const g = new THREE.Group(), k = new THREE.Group(); g.add(k);
  const hell = (f, s) => mat(f, { emissive: f, emissiveIntensity: s });
  const lack = mat(farbe, { roughness: 0.35, metalness: 0.25 }), wand = hell(verkleidung, 0.34), stoff = hell(polster, 0.32), dunkel = hell(0x3a3d47, 0.25), himmel = hell(0xe4e0d4, 0.5), holz = hell(0x8a6a48, 0.3), metall = hell(0xb9bec6, 0.3);
  const glas = new THREE.MeshStandardMaterial({ color: 0xbcd6e6, roughness: 0.06, transparent: true, opacity: 0.16, depthWrite: false });
  const teil = (eltern) => { const n = new THREE.Group(); eltern.add(n); return n; }, W = 1.0, L = 1.15, H = 2.0, F0 = 0.82, F1 = 1.56, FB = 0.66;
  kasten(k, [2 * L + 0.1, 0.6, 2 * W + 0.1], [0, -0.6, 0], dunkel);                                                      // Boden, dick: Von der Seite sieht man darunter nicht ins Freie
  const decke = teil(k); kasten(decke, [2 * L + 0.1, 0.06, 2 * W + 0.1], [0, H, 0], lack); kasten(decke, [2 * L, 0.015, 2 * W - 0.04], [0, H - 0.015, 0], himmel, { schatten: false });
  // Fensterwand: Brüstung, Sturz, zwei Pfosten, Scheibe, Fensterbank und Klapptisch
  kasten(k, [2 * L + 0.1, F0, 0.06], [0, 0, -W], wand); kasten(k, [2 * L + 0.1, H - F1, 0.06], [0, F1, -W], wand);
  for (const v of [-1, 1]) kasten(k, [L + 0.05 - FB, F1 - F0, 0.06], [v * (L + 0.05 + FB) / 2, F0, -W], wand);
  kasten(k, [2 * FB, F1 - F0, 0.01], [0, F0, -W], glas, { schatten: false }); kasten(k, [2 * FB + 0.08, 0.04, 0.1], [0, F0 - 0.04, -W + 0.06], holz);
  kasten(k, [0.5, 0.03, 0.3], [0, 0.68, -W + 0.2], holz); kasten(k, [0.04, 0.16, 0.04], [0, 0.52, -W + 0.07], metall, { schatten: false });
  // Trennwände an den Enden (die hintere lässt sich ausblenden) und Gangwand mit Schiebetür
  const wandHinten = teil(k); kasten(wandHinten, [0.05, H, 2 * W], [-L - 0.025, 0, 0], wand); kasten(k, [0.05, H, 2 * W], [L + 0.025, 0, 0], wand);
  const wandGang = teil(k); for (const v of [-1, 1]) kasten(wandGang, [0.75, H, 0.05], [v * (L - 0.375), 0, W], wand);
  kasten(wandGang, [2 * L - 1.5, H - 1.78, 0.05], [0, 1.78, W], wand); kasten(wandGang, [2 * L - 1.5, 1.78, 0.012], [0, 0, W], glas, { schatten: false }); kasten(wandGang, [0.03, 0.2, 0.05], [-0.3, 0.9, W - 0.03], metall, { schatten: false });
  // Bänke: jede in ihrem eigenen Rahmen, die Sitzrichtung ist dort +X
  const bank = (dreh) => { const b = teil(k), r = teil(b); b.rotation.y = dreh; const fenster = dreh ? 1 : -1, T = 2 * W - 0.12;
    kasten(r, [0.5, 0.24, T], [-0.8, 0, 0], dunkel); kasten(r, [0.56, 0.12, T], [-0.78, 0.24, 0], stoff); balken(r, [-1.0, 0.3], [-1.08, 1.05], [0.12, T], 0, stoff);
    for (const z of [-0.5, 0.36]) balken(r, [-1.085, 1.07], [-1.1, 1.26], [0.09, 0.32], fenster * z * -1, stoff);
    kasten(r, [0.36, 0.02, T], [-0.95, 1.62, 0], metall); kasten(r, [0.3, 0.22, 0.52], [-0.95, 1.64, -fenster * 0.3], 0x9a6a44); kasten(r, [0.31, 0.03, 0.08], [-0.95, 1.86, -fenster * 0.3], dunkel, { schatten: false });
    const fuss = [-0.36, 0.02]; b.userData.plaetze = [{ ort: [-0.76, 0.4, fenster * 0.5], rolle: "fahrgast", mass: 1, fuss }, { ort: [-0.76, 0.4, -fenster * 0.36], rolle: "fahrgast", mass: 1, fuss }]; return b; };
  Object.assign(g.userData, { baenke: [bank(0), bank(Math.PI)], wandGang, wandHinten, decke, laenge: 2 * L + 0.1, breite: 2 * W + 0.1, hoehe: H + 0.06 });
  return g;
}

// ------------------------------------------------------------------ Vorbeiziehende Strecke
/**
 * Landstraße, die unter dem stehenden Fahrzeug durchläuft: Fahrbahn längs X, Mittelstreifen, Leitpfosten, Bäume und Büsche auf beiden Seiten.
 * spur = Abstand des Fahrzeugs von der Mittellinie (das Fahrzeug fährt rechts). strasse: false lässt Fahrbahn und Leitpfosten weg (Blick aus dem Zug: nur Wiese, Bäume, Büsche). userData.lauf(weg) schiebt alles um weg Meter nach hinten
 * und setzt es am vorderen Ende nahtlos wieder an: weg = Tempo mal Zeit. userData.zeigeRechts(false) räumt den rechten Straßenrand.
 */
export function strecke({ laenge = 160, saat = 3, spur = 1.7, strasse = true } = {}) {
  const g = new THREE.Group(), zieht = []; let z0 = saat * 7919 + 13; const zufall = () => (z0 = (z0 * 16807) % 2147483647) / 2147483647;
  const gras = boden(g, 0x5fae3f, 600); gras.position.z = -spur;
  if (strasse) { kasten(g, [600, 0.02, 7], [0, 0, -spur], 0x4b4e57, { schatten: false }); for (const v of [-1, 1]) kasten(g, [600, 0.024, 0.14], [0, 0, -spur + v * 3.2], 0xf2f2ee, { schatten: false }); }
  const rechts = [], stueck = (x, v = 0) => { const n = new THREE.Group(); n.userData.x0 = x; g.add(n); zieht.push(n); if (v > 0) rechts.push(n); return n; };
  if (strasse) for (let x = -laenge / 2; x < laenge / 2; x += 8) kasten(stueck(x), [3, 0.026, 0.16], [0, 0, -spur], 0xf2f2ee, { schatten: false });
  if (strasse) for (let x = -laenge / 2; x < laenge / 2; x += 16) for (const v of [-1, 1]) { const n = stueck(x + (v > 0 ? 0 : 8), v); kasten(n, [0.1, 0.9, 0.05], [0, 0, -spur + v * 4.0], 0xf2f2ee); kasten(n, [0.104, 0.16, 0.054], [0, 0.62, -spur + v * 4.0], 0x23252c, { schatten: false }); }
  for (let i = 0; i < Math.round(laenge / 5); i++) {
    const x = -laenge / 2 + zufall() * laenge, v = zufall() < 0.5 ? -1 : 1, n = stueck(x, v), z = -spur + v * (6.5 + zufall() * 16), h = 2.2 + zufall() * 2.2;
    if (zufall() < 0.3) { kugel(n, 0.6 + zufall() * 0.4, [0, 0.4, z], 0x4d9a3a, { skala: [1.3, 0.8, 1.1] }); continue; }
    zylinder(n, [0.14, 0.2, h, 7], [0, 0, z], 0x6b4a2f); const farbe = [0x3f8f3a, 0x4fa040, 0x357f38][i % 3];
    kugel(n, 1.2 + zufall() * 0.6, [0, h + 0.7, z], farbe); kugel(n, 0.9, [0.6, h + 0.2, z + 0.4], farbe); kugel(n, 0.8, [-0.6, h + 0.3, z - 0.3], farbe);
  }
  g.userData.laenge = laenge;
  /** Blendet alles am rechten Straßenrand (+Z) aus: für Kameras, die dort stehen und sonst Pfosten und Bäume vor der Linse hätten. */
  g.userData.zeigeRechts = (an) => { for (const n of rechts) n.visible = an; };
  g.userData.lauf = (weg) => { for (const n of zieht) { const x = (((n.userData.x0 - weg + laenge / 2) % laenge) + laenge) % laenge - laenge / 2; n.position.x = x; n.scale.y = Math.min(1, (laenge / 2 - Math.abs(x)) / 8 + 0.02); } };      // am fernen Ende wächst alles aus dem Boden, statt aufzuspringen
  g.userData.lauf(0);
  return g;
}
