// Sammelordner sammelordner/ubahn02: Bau-Helfer für die neuen Teile des Reels „Streit in der U-Bahn“ (zweite Fassung).
// Diese Teile sind noch NICHT Teil des Baukastens (Ordner A_figuren/ bis E_pruefen/). Sie kommen erst dorthin, wenn sie bestätigt sind.
// Schreibweise wie in B_dinge/04_objekte/fahrzeuge.js: kleine Bausteine, Ort eines Kastens = Mitte der Grundfläche (y = Unterkante).
import { THREE } from "../../C_ort/03_welt_licht/buehne.js";
export { THREE };
export const PI = Math.PI;

// ------------------------------------------------------------------ Material
/** Matter Werkstoff. */
export const mat = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.72, ...o });
/** Lack und Metall: glatter, spiegelt etwas. */
export const lack = (farbe, o = {}) => mat(farbe, { roughness: 0.36, metalness: 0.18, ...o });
/** Fläche, die selbst leuchtet (Lichtband, Anzeige). kraft bis 1: Darüber überstrahlt das Bild. */
export const leucht = (farbe, kraft = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe).multiplyScalar(kraft), fog: false });
/** Fensterglas: durchsichtig, leicht getönt. */
export const glas = (farbe = 0xbfd8e4, dicht = 0.16) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.06, transparent: true, opacity: dicht, depthWrite: false });
/** Schwarz, das kein Licht annimmt (Tunnelschwärze, Schnittflächen). */
export const schwarz = (farbe = 0x0b0c10) => new THREE.MeshBasicMaterial({ color: farbe, fog: false });

// ------------------------------------------------------------------ Körper
export function teil(g, geo, material, ort = [0, 0, 0], schatten = true) { const m = new THREE.Mesh(geo, material); m.position.set(...ort); m.castShadow = schatten; m.receiveShadow = true; g.add(m); return m; }
export const gruppe = (eltern, ort = [0, 0, 0]) => { const n = new THREE.Group(); n.position.set(...ort); eltern.add(n); return n; };
/** Kasten. Ort = Mitte der Grundfläche. */
export const kasten = (g, [b, h, t], [x, y, z], material, schatten = true) => teil(g, new THREE.BoxGeometry(b, h, t), material, [x, y + h / 2, z], schatten);
/** Walze längs einer Achse ("x", "y", "z"), Ort = Mitte. */
export function walze(g, [r1, r2, l, n = 16], ort, material, achse = "y", schatten = true) {
  const geo = new THREE.CylinderGeometry(r1, r2, l, n); if (achse === "z") geo.rotateX(PI / 2); else if (achse === "x") geo.rotateZ(-PI / 2);
  return teil(g, geo, material, ort, schatten);
}
/** Gerader Stab von a nach b. */
export function stab(g, a, b, r, material, n = 8, schatten = true) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = teil(g, new THREE.CylinderGeometry(r, r, d.length(), n), material, A.clone().add(B).multiplyScalar(0.5).toArray(), schatten);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}
/** Gebogenes Rohr durch Punkte. */
export function rohr(g, punkte, r, material, n = 8, schatten = true, straff = 0.3) {
  const kurve = new THREE.CatmullRomCurve3(punkte.map((p) => new THREE.Vector3(...p)), false, "catmullrom", straff);
  return teil(g, new THREE.TubeGeometry(kurve, (punkte.length - 1) * 8, r, n, false), material, undefined, schatten);
}
/** Drehteil um die Hochachse aus einem Profil [[Radius, Höhe], ...]. */
export const drehteil = (g, profil, ort, material, n = 20) => teil(g, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0004), y)), n), material, ort);
export const ring = (g, [r, dick, n = 18], ort, material, schatten = false) => teil(g, new THREE.TorusGeometry(r, dick, 7, n), material, ort, schatten);

// ------------------------------------------------------------------ Umrisse
export const umriss = (punkte) => new THREE.Shape(punkte.map(([x, y]) => new THREE.Vector2(x, y)));
export const loch = (punkte) => new THREE.Path(punkte.map(([x, y]) => new THREE.Vector2(x, y)));
export const rechteck = (x0, y0, x1, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];
/** Rechteck mit runden Ecken als Punktliste. */
export function rundeck(x0, y0, x1, y1, r, n = 5) {
  const p = [], ecke = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + (PI / 2) * i / n; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  ecke(x1 - r, y1 - r, 0); ecke(x0 + r, y1 - r, PI / 2); ecke(x0 + r, y0 + r, PI); ecke(x1 - r, y0 + r, PI * 1.5); return p;
}
/** Zieht einen Umriss (in X/Y) zu einem Körper aus. tiefe = ganze Dicke in Z, mittig. rund = Kantenrundung. */
export function ausziehen(form, tiefe, rund = 0, bogen = 8) {
  const kern = tiefe - 2 * rund;
  return new THREE.ExtrudeGeometry(form, { depth: kern, bevelEnabled: rund > 0, bevelThickness: rund, bevelSize: rund, bevelOffset: -rund, bevelSegments: 2, curveSegments: bogen }).translate(0, 0, -kern / 2);
}
/** Platte aus einem Umriss mit Löchern, steht in der X/Y-Ebene. */
export function platte(g, aussen, loecher, dicke, material, ort = [0, 0, 0], schatten = true) {
  const f = umriss(aussen); for (const l of loecher) f.holes.push(loch(l)); return teil(g, ausziehen(f, dicke), material, ort, schatten);
}
/** Körper mit dem Querschnitt [[z, y], ...], längs X ausgezogen (Dach, Tunnelröhre, Bahnsteigkante). */
export const laengs = (g, schnitt, laenge, x, material, schatten = true) => teil(g, ausziehen(umriss(schnitt.map(([z, y]) => [-z, y])), laenge).rotateY(PI / 2), material, [x, 0, 0], schatten);
/** Kissen: Kasten mit runden Kanten (Polster, Gehäuse). Ort = Mitte der Grundfläche. */
export function kissen(g, [b, h, t], [x, y, z], r, material, schatten = true) {
  const rr = Math.min(r, b / 2 - 0.001, h / 2 - 0.001, t / 2 - 0.001);
  return teil(g, ausziehen(umriss(rundeck(-b / 2, 0, b / 2, h, rr)), t, rr * 0.8), material, [x, y, z], schatten);
}

// ------------------------------------------------------------------ Gemalte Flächen
/** Zeichnet eine Fläche auf eine Leinwand: male(x, b, h) bekommt den 2D-Zeichner. */
export function bild(b, h, male, { wiederholt = null } = {}) {
  const c = document.createElement("canvas"); c.width = b; c.height = h; male(c.getContext("2d"), b, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (wiederholt) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...wiederholt); }
  return t;
}
/** Flache Tafel mit einem Bild. Sie schaut nach +Z, drehY dreht sie. hell = Eigenhelligkeit (Anzeige, Leuchtkasten). */
export function tafel(g, [b, h], [x, y, z], textur, { drehY = 0, drehX = 0, hell = 0, rau = 0.6 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), hell >= 1 ? new THREE.MeshBasicMaterial({ map: textur, fog: false })
    : new THREE.MeshStandardMaterial({ map: textur, roughness: rau, emissive: 0xffffff, emissiveMap: textur, emissiveIntensity: hell }));
  m.position.set(x, y, z); m.rotation.set(drehX, drehY, 0); m.receiveShadow = hell < 1; g.add(m); return m;
}
export const SCHRIFT = "Montserrat, 'Arial Black', Arial, sans-serif";
/** Zufall mit fester Saat: gleiche Saat = gleiches Ergebnis. R() 0..1, R.b(a, b) Bereich, R.w(liste) Auswahl. */
export function zufall(saat = 1) {
  let s = (typeof saat === "string" ? [...saat].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) : saat) >>> 0 || 1;
  const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  R.b = (a, b) => a + (b - a) * R(); R.w = (l) => l[Math.floor(R() * l.length)]; return R;
}
export const sanft = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
/** Schaltet für eine ganze Gruppe den Schattenwurf ab (Decken, Wände: Das Licht kommt von oben durch sie hindurch). */
export const ohneSchatten = (g) => { g.traverse((m) => { if (m.isMesh) m.castShadow = false; }); return g; };
