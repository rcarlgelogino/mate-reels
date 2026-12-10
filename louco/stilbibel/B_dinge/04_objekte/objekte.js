// Objekte und Effekte (Stil-Bibel Teil 4).
// Rick: Objekte sind feste 3D-Teile. Was eine Figur hält, hängt an der Hand und bleibt in jeder Einstellung dasselbe.
// Effekte sind wiederkehrende TYPEN, die pro Moment neu platziert werden.
// Wie Figur und Objekt zusammen bewegt werden, steht in handgriffe.js.
import * as THREE from "three";
import { FUHRPARK } from "./fahrzeuge.js";
import { WETTER } from "./wetter.js";
import { kasten, zylinder, kugel, textTextur } from "../../C_ort/03_welt_licht/buehne.js";

const stoff = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.6, ...o });
const METALL = { metalness: 0.75, roughness: 0.3 }, HOLZ = { roughness: 0.75 };
const leucht = (farbe, kraft = 2.5, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe).multiplyScalar(kraft), transparent: true, depthWrite: false, fog: false, ...o });
/** Gruppe mit innerer Gruppe: außen schwingt das Objekt in der Bildebene, innen dreht es sich um die eigene Längsachse (rolle). */
// rolle(grad) dreht das Objekt um seine Längsachse. kippe(grad) neigt es aus der Bildebene: + = Arbeitsende von der Kamera weg (der Boden zeigt zu uns), - = Arbeitsende zur Kamera.
function geruest() { const g = new THREE.Group(), k = new THREE.Group(), i = new THREE.Group(); g.add(k); k.add(i);
  g.userData.rolle = (grad) => { i.rotation.y = grad * Math.PI / 180; }; g.userData.kippe = (grad) => { k.rotation.x = -grad * Math.PI / 180; }; g.userData.kipp = k; return [g, i]; }
/** Kasten mit runden Kanten (Buchdeckel, Polster). Ort = Mitte der Grundfläche. r = Rundung der Ecken. */
function rundKasten(g, [b, h, t], [x, y, z], r, material) {
  const rr = Math.min(r, b / 2 - 0.001, h / 2 - 0.001, t / 2 - 0.001), rund = rr * 0.8, kern = t - 2 * rund, f = new THREE.Shape(), n = 5;
  let erster = true; const ecke = (cx, cy, a0) => { for (let k = 0; k <= n; k++) { const a = a0 + (Math.PI / 2) * k / n, px = cx + rr * Math.cos(a), py = cy + rr * Math.sin(a); if (erster) { f.moveTo(px, py); erster = false; } else f.lineTo(px, py); } };
  ecke(b / 2 - rr, h - rr, 0); ecke(-b / 2 + rr, h - rr, Math.PI / 2); ecke(-b / 2 + rr, rr, Math.PI); ecke(b / 2 - rr, rr, Math.PI * 1.5);
  const geo = new THREE.ExtrudeGeometry(f, { depth: kern, bevelEnabled: rund > 0, bevelThickness: rund, bevelSize: rund, bevelOffset: -rund, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -kern / 2);
  const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}

// ------------------------------------------------------------------ Requisiten für die Hand
// Jedes Objekt: Ursprung = Greifpunkt, +Y = Arbeitsende (Blatt, Hammerkopf, Mündung, Öffnung, Schildfläche).
// halt: vorn = liegt vor der Figur, die Hand wird sichtbar darüber gelegt. tiefe = halbe Dicke. spitze = Arbeitspunkt [quer, längs] in Metern.
export const REQUISITEN = {
  schaufel: { name: "Schaufel", text: "Langes Werkzeug für beide Hände. Das Blatt ist das Arbeitsende und führt jede Bewegung.", spitze: [0, 1.02], ansicht: "seite",
    halt: { folgt: true, vorn: true, zweit: true, tiefe: 0.03 }, bau() {
      const [g, i] = geruest();
      zylinder(i, [0.022, 0.022, 0.92, 10], [0, -0.12, 0], stoff(0x9a6a3c, HOLZ));
      kasten(i, [0.13, 0.04, 0.045], [0, -0.15, 0], stoff(0x5a3c22, HOLZ));
      zylinder(i, [0.03, 0.03, 0.1, 10], [0, 0.72, 0], stoff(0x6f7780, METALL));
      // Blatt aus einem Stück: gerade Schultern, runde Flanken, stumpfe Spitze. Leicht gewölbt wirkt es durch die helle Mittelrippe.
      const u = new THREE.Shape(); u.moveTo(-0.07, 0); u.lineTo(0.07, 0); u.quadraticCurveTo(0.135, 0.01, 0.135, 0.08); u.lineTo(0.125, 0.24); u.quadraticCurveTo(0.1, 0.36, 0, 0.4); u.quadraticCurveTo(-0.1, 0.36, -0.125, 0.24); u.lineTo(-0.135, 0.08); u.quadraticCurveTo(-0.135, 0.01, -0.07, 0);
      const b = new THREE.Mesh(new THREE.ExtrudeGeometry(u, { depth: 0.018, bevelEnabled: false, curveSegments: 8 }), stoff(0x9aa3ad, METALL)); b.position.set(0, 0.78, -0.009); b.castShadow = true; i.add(b);
      kasten(i, [0.03, 0.26, 0.03], [0, 0.8, 0], stoff(0xb9c2cc, METALL));
      g.userData.blatt = b; return g;
    } },
  hammer: { name: "Hammer", text: "Kurzes Werkzeug für eine Hand. Getroffen wird mit der flachen Seite des Kopfes, quer zum Stiel.", spitze: [0.1, 0.27], ansicht: "seite",
    halt: { folgt: true, vorn: true, tiefe: 0.04 }, bau() {
      const [g, i] = geruest();
      zylinder(i, [0.017, 0.02, 0.34, 10], [0, -0.07, 0], stoff(0xa8743c, HOLZ));
      const k = kasten(i, [0.2, 0.075, 0.075], [0, 0.235, 0], stoff(0x5c646e, METALL)); k.position.x = 0.0;
      kasten(i, [0.02, 0.085, 0.085], [0.1, 0.23, 0], stoff(0x848d98, METALL));
      return g;
    } },
  pistole: { name: "Pistole", text: "Der Lauf ist das Arbeitsende. Er zeigt beim Tragen nach unten und nur zum Schuss nach vorn.", spitze: [-0.055, 0.19], ansicht: "seite",
    halt: { folgt: false, vorn: true, tiefe: 0.02 }, bau() {
      const [g, i] = geruest(), dunkel = stoff(0x2a2e36, { metalness: 0.7, roughness: 0.35 });
      kasten(i, [0.05, 0.22, 0.034], [-0.055, -0.04, 0], dunkel);
      const gr = kasten(i, [0.12, 0.048, 0.03], [0.0, -0.045, 0], stoff(0x3a2a20, HOLZ)); gr.rotation.z = -0.22;
      kasten(i, [0.012, 0.03, 0.02], [-0.055, 0.17, 0], stoff(0x111318));
      return g;
    } },
  eimer: { name: "Eimer", text: "Die Öffnung ist das Arbeitsende. Wasser verlässt den Eimer nur in die Richtung, in die die Öffnung schwingt.", spitze: [0, 0.07], ansicht: "seite",
    halt: { folgt: false, vorn: true, tiefe: 0.15 }, bau() {
      const [g, i] = geruest(), blech = stoff(0x8f9aa6, { ...METALL, side: THREE.DoubleSide });
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.115, 0.27, 20, 1, true), blech); w.position.y = -0.075; w.castShadow = true; i.add(w);
      const bo = new THREE.Mesh(new THREE.CircleGeometry(0.115, 20), blech); bo.rotation.x = Math.PI / 2; bo.position.y = -0.21; i.add(bo);
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.012, 8, 24), stoff(0x6f7780, METALL)); r.rotation.x = Math.PI / 2; r.position.y = 0.06; i.add(r);
      const wa = new THREE.Mesh(new THREE.CircleGeometry(0.145, 20), new THREE.MeshStandardMaterial({ color: 0x3f8fd8, roughness: 0.1, metalness: 0.2 })); wa.rotation.x = -Math.PI / 2; wa.position.y = 0.03; i.add(wa);
      g.userData.fuelle = (k) => { wa.visible = k > 0.02; wa.position.y = -0.2 + 0.23 * k; wa.scale.setScalar(0.8 + 0.2 * k); };
      g.userData.greif = ([q, l] = [0, 0]) => { i.position.set(-q, -l, 0); };                               // anderer Greifpunkt [quer, längs]: Beim Schütten sitzt die Hand am Rand statt in der Mitte
      return g;
    } },
  ball: { name: "Ball", text: "Liegt auf der Hand, nicht in ihr. Nach dem Loslassen fliegt er eine echte Wurfbahn.", spitze: [0, 0], ansicht: "seite",
    halt: { folgt: false, vorn: true, tiefe: 0.11, versatz: 0.1 }, bau() {
      const [g, i] = geruest();
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), stoff(0xe2622a, { roughness: 0.55 })); b.castShadow = true; i.add(b);
      for (const [rx, ry] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.111, 0.005, 6, 28), stoff(0x1c1a1a)); t.rotation.set(rx, ry, 0); i.add(t); }
      return g;
    } },
  // Greifpunkt = äußerer Bogen des Henkels. Der Becher selbst sitzt 0,118 m daneben, zur Körpermitte hin (seite("L") spiegelt ihn für die andere Hand).
  becher: { name: "Becher", text: "Kleines Alltagsding. Die Hand greift außen am Henkel, nie über den Becher. Bleibt senkrecht, solange niemand trinkt.", spitze: [-0.118, 0.095], ansicht: "vorn",
    halt: { dreh: 0, folgt: false, vorn: true, tiefe: 0.075 }, bau() {
      const [g, i] = geruest(), weiss = stoff(0xf3f1ea, { roughness: 0.25 }), X = -0.118;
      zylinder(i, [0.075, 0.062, 0.17, 20], [X, -0.075, 0], weiss); zylinder(i, [0.077, 0.071, 0.05, 20], [X, -0.02, 0], stoff(0x2f5fb0, { roughness: 0.3 }));
      zylinder(i, [0.066, 0.066, 0.004, 20], [X, 0.093, 0], stoff(0x4a2c18, { roughness: 0.2 }));                    // Kaffee
      zylinder(i, [0.05, 0.05, 0.006, 20], [X, -0.08, 0], stoff(0xd9d6cc, { roughness: 0.5 }));                      // Standring: Den sieht man, wenn der Becher beim Trinken zu uns kippt
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 16, Math.PI), weiss); h.rotation.z = -Math.PI / 2; h.position.set(X + 0.072, 0.012, 0); h.castShadow = true; i.add(h);
      g.userData.seite = (s) => { g.userData.kipp.scale.x = s === "L" ? -1 : 1; };
      return g;
    } },
  // Greifpunkt = die von uns aus rechte Kante, unten (seite("L") spiegelt das Handy für die andere Hand). Der Bildschirm zeigt zur Figur: Die Kamera sieht nur die Rückseite.
  // Das Gehäuse ist kräftig rot, damit es sich von Arm, Hemd und Kopf abhebt. Den Bildschirm sieht man nie direkt, nur seinen Lichtschein auf allem, was hinter dem Handy liegt.
  handy: { name: "Handy", text: "Wird an der rechten Kante unten gehalten, leicht schräg, Bildschirm zur Figur. Wir sehen die rote Rückseite, der Bildschirm wirft einen leichten Lichtschein auf Bauch und Gesicht. Gut für Reaktionen: Figur schaut drauf, Gesicht wechselt.", spitze: [-0.056, 0.15], ansicht: "vorn",
    halt: { dreh: 0.1, folgt: false, vorn: true, tiefe: 0.012, kipp: -24 }, bau() {
      const [g, i] = geruest(), h = new THREE.Group(), dunkel = stoff(0x1a1c22, { roughness: 0.25, metalness: 0.5 }); h.position.set(-0.056, -0.03, 0); i.add(h);
      kasten(h, [0.104, 0.205, 0.014], [0, -0.025, 0], stoff(0xe2503a, { roughness: 0.35, metalness: 0.15 }));
      kasten(h, [0.108, 0.209, 0.006], [0, -0.027, 0], stoff(0x8a2a20, { roughness: 0.4, metalness: 0.2 }));                                                 // dunkler Rahmen: hält die Form auch vor hellem Grund
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.094, 0.19), new THREE.MeshStandardMaterial({ color: 0x0a1830, emissive: 0x6ab0ff, emissiveIntensity: 1.4 })); s.rotation.y = Math.PI; s.position.set(0, 0.0775, -0.0075); h.add(s);   // Bildschirm, nur von der Figur aus sichtbar
      kasten(h, [0.044, 0.05, 0.006], [-0.022, 0.118, 0.008], dunkel);                                                                                      // Kamerainsel
      for (const y of [0.132, 0.154]) { const l = zylinder(h, [0.012, 0.012, 0.004, 14], [-0.022, 0, 0], stoff(0x0c0e12, { roughness: 0.1, metalness: 0.8 })); l.rotation.x = Math.PI / 2; l.position.set(-0.022, y, 0.015); }
      const logo = zylinder(h, [0.011, 0.011, 0.002, 14], [0, 0, 0], stoff(0xf6c9b8, { roughness: 0.3, metalness: 0.3 })); logo.rotation.x = Math.PI / 2; logo.position.set(0, 0.07, 0.0075);
      for (const m of [...h.children]) m.castShadow = m !== s;
      // Lichtschein des Bildschirms: zwei weiche Scheiben knapp vor der Figur, hinter dem Handy. Sie hellen nur auf (additiv) und laufen zum Rand auf null aus.
      const schein = new THREE.Group(); schein.position.set(-0.056, 0.11, -0.021); g.add(schein);
      for (const [r, kraft] of [[0.15, 0.26], [0.32, 0.14]]) {
        const geo = new THREE.CircleGeometry(r, 40), n = geo.attributes.position.count, f = new Float32Array(n * 3), c = new THREE.Color(0x8fc6ff).multiplyScalar(kraft);
        f[0] = c.r; f[1] = c.g; f[2] = c.b; geo.setAttribute("color", new THREE.BufferAttribute(f, 3));
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.scale.y = 1.25; m.renderOrder = 3; schein.add(m);
      }
      g.userData.schein = schein;
      g.userData.seite = (seite) => { const v = seite === "L" ? -1 : 1; g.userData.kipp.scale.x = v; schein.position.x = -0.056 * v; };
      return g;
    } },
  schild: { name: "Handschild", text: "Schrift in der Welt statt Einblendung. Höchstens zwei kurze Wörter.", spitze: [0, 0.84], ansicht: "vorn",
    halt: { dreh: 0, folgt: false, vorn: true, tiefe: 0.02 }, bau(text = "NEIN") {
      const [g, i] = geruest();
      zylinder(i, [0.018, 0.018, 0.75, 8], [0, -0.2, 0], stoff(0x8a6a48, HOLZ));
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.03), [0, 0, 0, 0, 0, 0].map((_, n) => n === 4 || n === 5 ? new THREE.MeshStandardMaterial({ map: textTextur(text, { b: 512, h: 296, schrift: "900 120px 'Arial Black', Impact, sans-serif" }), roughness: 0.8 }) : stoff(0x4a4038)));
      m.position.y = 0.66; m.castShadow = true; i.add(m);
      return g;
    } },
  // ================================================================ Alltagsdinge. Regel für alle: kräftige oder helle Farben, damit sich das Ding vom dunklen Arm abhebt.
  // Greifpunkt = rechte Seite des Burgers auf halber Höhe, die zweite Hand fasst gegenüber an. +Y = Deckel.
  hamburger: { name: "Hamburger", text: "Wird mit beiden Händen links und rechts gehalten und bleibt waagerecht, sonst rutscht der Belag heraus. Beim Gehen in einer Hand vor der Brust.", spitze: [-0.08, 0.06], ansicht: "vorn",
    halt: { dreh: 0, folgt: false, vorn: true, tiefe: 0.085 }, bau() {
      const [g, i] = geruest(), X = -0.08, brot = stoff(0xd9983f, { roughness: 0.7 });
      zylinder(i, [0.078, 0.07, 0.026, 20], [X, -0.05, 0], brot);                                                       // Boden
      zylinder(i, [0.084, 0.084, 0.02, 20], [X, -0.024, 0], stoff(0x5a2e1a, { roughness: 0.85 }));                      // Fleisch
      const k = kasten(i, [0.15, 0.006, 0.15], [X, -0.004, 0], stoff(0xf4c531, { roughness: 0.5 })); k.rotation.y = Math.PI / 4;   // Käse, die Ecken schauen heraus
      zylinder(i, [0.09, 0.088, 0.008, 12], [X, 0.002, 0], stoff(0x58a83a, { roughness: 0.8 }));                         // Salat
      zylinder(i, [0.08, 0.08, 0.008, 20], [X, 0.01, 0], stoff(0xd8382c, { roughness: 0.5 }));                           // Tomate
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), brot); d.scale.y = 0.62; d.position.set(X, 0.018, 0); d.castShadow = true; i.add(d);   // Deckel
      for (let n = 0; n < 10; n++) { const a = n * 2.4, r = 0.015 + 0.05 * ((n * 7) % 10) / 10, s = kugel(i, 0.005, [X + Math.cos(a) * r, 0.02 + 0.049 * Math.sqrt(Math.max(0, 1 - (r / 0.08) ** 2)), Math.sin(a) * r], stoff(0xf6e6b8), { schatten: false }); s.scale.set(1.3, 0.6, 0.9); }
      return g;
    } },
  // Greifpunkt = Tellerrand, die Hand fasst von unten. +Y = oben: Der Teller liegt waagerecht und reicht von der Hand zur Körpermitte (−X), rolle(180) legt ihn auf die andere Seite.
  teller: { name: "Teller", text: "Die Hand fasst von unten an den Rand. Der Teller bleibt in jeder Bewegung waagerecht, auch beim Gehen: Was kippt, fällt herunter.", spitze: [-0.125, 0.03], ansicht: "seite",
    halt: { dreh: 0, folgt: false, vorn: true, tiefe: 0.14, kipp: -20 }, bau() {
      const [g, i] = geruest(), X = -0.125, weiss = stoff(0xf4f2ec, { roughness: 0.3 });
      zylinder(i, [0.135, 0.085, 0.022, 28], [X, -0.012, 0], weiss);                                                   // Schale
      zylinder(i, [0.14, 0.135, 0.005, 28], [X, 0.01, 0], stoff(0x3f79c9, { roughness: 0.35 }));                        // blauer Rand
      zylinder(i, [0.108, 0.108, 0.004, 28], [X, 0.0125, 0], weiss);                                                   // Spiegel
      kugel(i, 0.05, [X - 0.03, 0.026, 0.012], stoff(0xb8732e, { roughness: 0.8 }), { fein: 1, skala: [1.15, 0.32, 0.85] });           // Schnitzel
      for (const [x, z] of [[0.045, 0.04], [0.06, 0.02], [0.05, 0.062], [0.072, 0.045], [0.035, 0.066], [0.058, 0.04]]) kugel(i, 0.011, [X + x, 0.026, z], stoff(0x5fae3c, { roughness: 0.6 }), { schatten: false });   // Erbsen
      for (const [x, z] of [[0.04, -0.045], [0.072, -0.028]]) kugel(i, 0.024, [X + x, 0.032, z], stoff(0xeed27a, { roughness: 0.7 }), { skala: [1.2, 0.8, 1] });   // Kartoffeln
      return g;
    } },
  // Greifpunkt = hinteres Drittel des Griffs. +Y = Zinken. Comic-Maß: ein Viertel größer als echt, sonst sieht man sie nicht.
  gabel: { name: "Gabel", text: "Wird am Griffende gehalten, die Zinken führen. Beim Gehen zeigen sie nach unten vorn, nie zum eigenen Körper.", spitze: [0, 0.25], ansicht: "vorn",
    halt: { dreh: 0, folgt: false, vorn: true, tiefe: 0.012 }, bau() {
      const [g, i] = geruest(), silber = stoff(0xdfe5ec, METALL); i.scale.setScalar(1.25);
      kasten(i, [0.022, 0.12, 0.008], [0, -0.04, 0], silber); kasten(i, [0.013, 0.05, 0.006], [0, 0.08, 0], silber); kasten(i, [0.04, 0.018, 0.006], [0, 0.128, 0], silber);
      for (const x of [-0.017, -0.0057, 0.0057, 0.017]) kasten(i, [0.006, 0.056, 0.005], [x, 0.144, 0], silber);
      const b = kugel(i, 0.024, [0, 0.19, 0.004], stoff(0xb8732e, { roughness: 0.8 }), { skala: [1.1, 0.8, 0.9] }); b.visible = false;   // Bissen auf den Zinken
      g.userData.fuelle = (k) => { b.visible = k > 0.5; };
      return g;
    } },
  // Greifpunkt = Griff. +Y = Spitze, die Schneide liegt auf der +X-Seite (bei waagerechtem Messer unten), der Rücken ist gerade.
  messer: { name: "Messer", text: "Großes Küchenmesser. Die Hand sitzt am Holzgriff, die Schneide zeigt nach unten, die Spitze immer vom Körper weg. Beim Gehen hängt es mit der Spitze nach unten vorn am Arm.", spitze: [0.024, 0.2], ansicht: "seite",
    halt: { dreh: 0, folgt: false, vorn: true, tiefe: 0.012 }, bau() {
      const [g, i] = geruest(), stahl = stoff(0xe3e8ee, METALL);
      kasten(i, [0.032, 0.13, 0.02], [0.004, -0.05, 0], stoff(0x8a5226, HOLZ));
      for (const y of [-0.022, 0.04]) { const n = zylinder(i, [0.006, 0.006, 0.022, 8], [0, 0, 0], stahl); n.rotation.x = Math.PI / 2; n.position.set(0.004, y, 0); }
      kasten(i, [0.042, 0.012, 0.024], [0.004, 0.08, 0], stoff(0xaab2bc, METALL));
      const u = new THREE.Shape(); u.moveTo(-0.016, 0); u.lineTo(0.026, 0); u.lineTo(0.026, 0.15); u.quadraticCurveTo(0.022, 0.2, -0.016, 0.228); u.lineTo(-0.016, 0);
      const k = new THREE.Mesh(new THREE.ExtrudeGeometry(u, { depth: 0.004, bevelEnabled: false, curveSegments: 8 }), stahl); k.position.set(0, 0.092, -0.002); k.castShadow = true; i.add(k);
      return g;
    } },
  // Greifpunkt = Stielende. +Y = Kopf mit zwei gebogenen Spitzen. Getroffen wird mit der Spitze auf der +X-Seite.
  spitzhacke: { name: "Spitzhacke", text: "Schweres Werkzeug für beide Hände: eine am Stielende, eine weiter oben. Der Kopf führt den Schlag. Beim Gehen liegt sie über der Schulter, der Kopf hinten oben.", spitze: [0.31, 0.76], ansicht: "seite",
    halt: { folgt: true, vorn: true, zweit: true, tiefe: 0.03 }, bau() {
      const [g, i] = geruest(), eisen = stoff(0x7a848f, METALL);
      zylinder(i, [0.02, 0.024, 0.96, 10], [0, -0.1, 0], stoff(0xb07a3e, HOLZ));
      kasten(i, [0.075, 0.085, 0.06], [0, 0.8, 0], eisen);
      for (const s of [-1, 1]) { let x = 0.03 * s, y = 0.845; for (const [l, d, w] of [[0.11, 0.05, 0.12], [0.1, 0.04, 0.3], [0.09, 0.026, 0.5]]) {
        const m = kasten(i, [l, d, d * 0.8], [0, 0, 0], eisen); m.position.set(x + s * Math.cos(w) * l / 2, y - Math.sin(w) * l / 2, 0); m.rotation.z = -s * w; x += s * Math.cos(w) * l; y -= Math.sin(w) * l; } }
      return g;
    } },
  // Greifpunkt = Kolbenhals am Abzug. +Y = Mündung. Der Lauf liegt auf der −X-Seite über dem Griff (bei waagerechtem Gewehr oben). Comic-Requisit: Holz und dunkler Stahl, kein echtes Vorbild.
  gewehr: { name: "Gewehr", text: "Langes Requisit für beide Hände: eine am Kolbenhals, eine vorn am Schaft. Beim Gehen schräg vor dem Körper, Lauf nach oben vorn. Zum Schuss kommt der Kolben an die Schulter.", spitze: [-0.036, 0.68], ansicht: "seite",
    halt: { dreh: 0.6, folgt: false, vorn: true, zweit: true, tiefe: 0.025 }, bau() {
      const [g, i] = geruest(), holz = stoff(0x9a622e, HOLZ), stahl = stoff(0x59626d, { metalness: 0.7, roughness: 0.35 });
      const ko = kasten(i, [0.085, 0.3, 0.036], [0, 0, 0], holz); ko.position.set(0.006, -0.19, 0); ko.rotation.z = -0.1;                 // Kolben, fällt nach hinten leicht ab
      kasten(i, [0.05, 0.1, 0.04], [-0.012, -0.06, 0], holz);                                                                           // Kolbenhals
      kasten(i, [0.05, 0.17, 0.042], [-0.03, 0.03, 0], stahl);                                                                          // System
      kasten(i, [0.04, 0.3, 0.038], [-0.026, 0.2, 0], holz);                                                                            // Vorderschaft
      zylinder(i, [0.011, 0.011, 0.64, 10], [-0.036, 0.04, 0], stahl);                                                                  // Lauf
      kasten(i, [0.012, 0.016, 0.01], [-0.052, 0.655, 0], stahl);                                                                       // Korn
      const b = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 6, 14, Math.PI), stahl); b.rotation.z = -Math.PI / 2; b.position.set(-0.004, 0.06, 0); i.add(b);   // Abzugsbügel
      const kg = zylinder(i, [0.007, 0.007, 0.05, 8], [0, 0, 0], stahl); kg.rotation.x = Math.PI / 2; kg.position.set(-0.04, 0.1, 0.03);   // Kammerstängel
      return g;
    } },
  // Greifpunkt = unterer Teil des Glases, leicht seitlich (seite("L") spiegelt). +Y = Öffnung.
  glas: { name: "Glas", text: "Die Hand greift seitlich an der Wand, unten. Das Glas sitzt neben der Hand zur Körpermitte hin (wie der Becher am Henkel), so bleibt es beim Trinken sichtbar. Es steht immer senkrecht, auch beim Gehen. Nur zum Trinken kippt es.", spitze: [-0.09, 0.105], ansicht: "vorn",
    halt: { dreh: 0, folgt: false, vorn: true, tiefe: 0.05 }, bau() {
      const [g, i] = geruest(), X = -0.09;                                                                             // Greifpunkt = Außenwand, das Glas selbst sitzt daneben
      const saft = zylinder(i, [0.0415, 0.0345, 0.105, 20], [X, -0.047, 0], stoff(0xf39a1e, { roughness: 0.25 }));
      zylinder(i, [0.036, 0.036, 0.008, 20], [X, -0.055, 0], stoff(0xdcecf8, { roughness: 0.1 }));
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.16, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.36, roughness: 0.08, side: THREE.DoubleSide, depthWrite: false })); w.position.set(X, 0.025, 0); w.renderOrder = 2; i.add(w);
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.003, 6, 24), stoff(0xffffff, { roughness: 0.1 })); r.rotation.x = Math.PI / 2; r.position.set(X, 0.105, 0); i.add(r);
      g.userData.fuelle = (k) => { const h = 0.35 + 0.65 * Math.min(1, Math.max(0, k)); saft.scale.y = h; saft.position.y = -0.047 + 0.0525 * h; };
      g.userData.seite = (s) => { g.userData.kipp.scale.x = s === "L" ? -1 : 1; };
      return g;
    } },
  // Greifpunkt = Fuß des Fächers. +Y = die Scheine stehen nach oben.
  geld: { name: "Geld", text: "Scheine als Fächer zwischen Daumen und Fingern. Gefächert liest man sie sofort als Geld, ein glatter Stapel wäre nur ein grünes Rechteck.", spitze: [0, 0.17], ansicht: "vorn",
    halt: { dreh: 0.2, folgt: false, vorn: true, tiefe: 0.012 }, bau() {
      const [g, i] = geruest(), dunkel = stoff(0x3f8a3c, { roughness: 0.7 }), hell = stoff(0x9bd884, { roughness: 0.7 });
      [0.52, 0.18, -0.18, -0.52].forEach((w, n) => { const s = new THREE.Group(); s.rotation.z = w; s.position.z = 0.006 - 0.004 * n; i.add(s);
        kasten(s, [0.078, 0.165, 0.002], [0, 0.005, 0], dunkel); kasten(s, [0.064, 0.151, 0.003], [0, 0.012, 0], hell);
        const m = zylinder(s, [0.021, 0.021, 0.004, 16], [0, 0, 0], dunkel); m.rotation.x = Math.PI / 2; m.position.set(0, 0.088, 0); });
      return g;
    } },
  // Greifpunkt = Schaft. +Y = Korb.
  mikrofon: { name: "Mikrofon", text: "Die Hand hält den hellen Schaft, der Korb zeigt zum Mund und steht dicht darunter. Beim Gehen bleibt es auf Bauchhöhe, der Korb nach oben vorn.", spitze: [0, 0.2], ansicht: "vorn",
    halt: { dreh: 0.15, folgt: false, vorn: true, tiefe: 0.04 }, bau() {
      const [g, i] = geruest();
      zylinder(i, [0.022, 0.016, 0.175, 12], [0, -0.065, 0], stoff(0xcfd5dc, METALL));
      zylinder(i, [0.025, 0.023, 0.02, 12], [0, 0.11, 0], stoff(0xd8382c, { roughness: 0.4 }));
      kugel(i, 0.042, [0, 0.168, 0], stoff(0x8b939e, { metalness: 0.6, roughness: 0.45 }), { fein: 2 });
      zylinder(i, [0.043, 0.043, 0.008, 16], [0, 0.164, 0], stoff(0xeef1f5, METALL));
      kasten(i, [0.009, 0.022, 0.006], [0, 0.02, 0.019], stoff(0x2a2e36));
      return g;
    } },
  // Greifpunkt = kurz vor dem Filter (die Finger). +Y = Glut. Comic-Maß: doppelt so dick wie echt.
  zigarette: { name: "Zigarette", text: "Steckt zwischen den Fingern, die Glut zeigt immer vom Körper weg. Der Filter kommt nur für den Zug an den Mund.", spitze: [0, 0.092], ansicht: "vorn",
    halt: { dreh: -1.9, folgt: false, vorn: true, tiefe: 0.01 }, bau() {
      const [g, i] = geruest();
      zylinder(i, [0.009, 0.009, 0.04, 8], [0, -0.045, 0], stoff(0xd98a3a, { roughness: 0.8 }));
      zylinder(i, [0.009, 0.009, 0.08, 8], [0, -0.005, 0], stoff(0xfbfaf5, { roughness: 0.9 }));
      zylinder(i, [0.0092, 0.0092, 0.009, 8], [0, 0.075, 0], stoff(0x6a655f));
      const glut = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 8, 6), leucht(0xff5a1e, 2.2)); glut.position.set(0, 0.086, 0); i.add(glut);
      return g;
    } },
  // Zwei Zustände: zu (Greifpunkt = Mitte der Unterkante, das Buch steht nach oben) und "offen" (Greifpunkt = rechte untere Ecke, der Rücken liegt links davon, wir sehen den Einband).
  buch: { name: "Buch", text: "Zum Lesen aufgeschlagen in beiden Händen, oben zu uns geneigt: Wir sehen den Einband. Beim Gehen zugeklappt in einer Hand, es liegt am Unterarm an.", spitze: [0, 0.2], ansicht: "vorn",
    halt: { dreh: 0, folgt: false, vorn: true, tiefe: 0.03 }, bau() {
      const [g, i] = geruest(), deckel = stoff(0x2f62b8, { roughness: 0.6 }), seiten = stoff(0xf5f0e2, { roughness: 0.9 }), gold = stoff(0xe9c24a, { roughness: 0.4, metalness: 0.4 });
      const zu = new THREE.Group(), auf = new THREE.Group(); auf.visible = false; i.add(zu, auf);
      for (const z of [-0.0175, 0.0175]) kasten(zu, [0.16, 0.225, 0.005], [0, 0, z], deckel);
      kasten(zu, [0.008, 0.225, 0.04], [-0.078, 0, 0], deckel); kasten(zu, [0.148, 0.211, 0.03], [0.004, 0.007, 0], seiten);
      kasten(zu, [0.1, 0.022, 0.002], [0, 0.15, 0.0205], gold); kasten(zu, [0.066, 0.012, 0.002], [0, 0.122, 0.0205], gold);
      for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.set(-0.155, 0, 0); h.rotation.y = s * 0.24; auf.add(h);
        kasten(h, [0.155, 0.225, 0.005], [s * 0.0775, -0.03, 0.003], deckel); kasten(h, [0.146, 0.211, 0.014], [s * 0.076, -0.023, -0.0065], seiten);
        if (s > 0) { kasten(h, [0.1, 0.022, 0.002], [0.078, 0.12, 0.006], gold); kasten(h, [0.066, 0.012, 0.002], [0.078, 0.092, 0.006], gold); } }
      kasten(auf, [0.014, 0.225, 0.008], [-0.155, -0.03, 0.002], deckel);
      g.userData.zustand = (z) => { auf.visible = z === "offen"; zu.visible = !auf.visible; };
      return g;
    } },
  // Greifpunkt = Mitte der Lehnen-Oberkante. +Y = oben. Die Sitzfläche zeigt zur −X-Seite, rolle(180) dreht sie nach vorn, rolle(90) zur Kamera. greif([q, l]) versetzt den Greifpunkt.
  stuhl: { name: "Stuhl", text: "Schwere, große Sache: immer beide Hände, eine oben an der Lehne, eine tiefer am Pfosten. Getragen wird er dicht am Körper, die Lehne zur Figur geneigt, mit kurzen schweren Schritten.", spitze: [0.21, -0.9], ansicht: "seite",
    halt: { dreh: 0, folgt: false, vorn: true, zweit: true, tiefe: 0.22 }, bau() {
      const [g, i] = geruest(), holz = stoff(0xc98a3c, HOLZ), dunkel = stoff(0xa06a28, HOLZ), H = -0.9;
      for (const z of [-0.19, 0.19]) { kasten(i, [0.04, 0.9, 0.04], [-0.02, H, z], holz); kasten(i, [0.04, 0.45, 0.04], [-0.4, H, z], holz); kasten(i, [0.36, 0.03, 0.025], [-0.21, H + 0.2, z], dunkel); }
      kasten(i, [0.44, 0.04, 0.44], [-0.21, H + 0.45, 0], stoff(0xdba652, HOLZ));
      kasten(i, [0.035, 0.085, 0.42], [-0.02, -0.085, 0], dunkel); kasten(i, [0.03, 0.06, 0.42], [-0.02, -0.26, 0], dunkel); kasten(i, [0.03, 0.03, 0.4], [-0.4, H + 0.2, 0], dunkel);
      g.userData.greif = ([q, l] = [0, 0]) => { i.position.set(-q, -l, 0); };
      return g;
    } },
  // Greifpunkt = unter der Mitte des Gehäuses (eine Hand trägt sie von unten). +Y = oben, das Objektiv zeigt nach +Z (zur Kamera). greif([0.085, 0]) setzt die Hand an die untere Ecke.
  kamera: { name: "Kamera", text: "Zum Fotografieren fassen beide Hände unten an die Ecken, das Objektiv zeigt zum Motiv. Beim Gehen trägt eine Hand sie von unten vor der Brust. takt(t, griff) zündet den Blitz im Treffer.", spitze: [0, 0.07], ansicht: "vorn",
    halt: { dreh: 0, folgt: false, vorn: true, tiefe: 0.05 }, bau() {
      const [g, i] = geruest(), dunkel = stoff(0x23262d, { roughness: 0.4, metalness: 0.4 });
      kasten(i, [0.17, 0.075, 0.055], [0, 0.02, 0], stoff(0xe8b730, { roughness: 0.5 }));                                // gelbes Gehäuse
      kasten(i, [0.174, 0.03, 0.058], [0, 0.095, 0], stoff(0xd3d9e0, METALL));                                           // silbernes Oberteil
      kasten(i, [0.05, 0.022, 0.04], [0, 0.125, 0], dunkel);                                                             // Sucher
      const o = zylinder(i, [0.042, 0.046, 0.05, 20], [0, 0, 0], dunkel); o.rotation.x = Math.PI / 2; o.position.set(0, 0.062, 0.05);
      const ri = zylinder(i, [0.045, 0.045, 0.008, 20], [0, 0, 0], stoff(0xd3d9e0, METALL)); ri.rotation.x = Math.PI / 2; ri.position.set(0, 0.062, 0.072);
      const l = zylinder(i, [0.031, 0.031, 0.004, 20], [0, 0, 0], stoff(0x2a5a8c, { roughness: 0.05, metalness: 0.8 })); l.rotation.x = Math.PI / 2; l.position.set(0, 0.062, 0.078);
      zylinder(i, [0.012, 0.012, 0.008, 10], [0.055, 0.125, 0], stoff(0xd8382c, { roughness: 0.4 }));                    // Auslöser
      kasten(i, [0.032, 0.016, 0.004], [-0.058, 0.1, 0.03], stoff(0xf6f8ff, { roughness: 0.2 }));                         // Blitzfenster
      const geo = new THREE.CircleGeometry(0.3, 32), f = new Float32Array(geo.attributes.position.count * 3); f[0] = f[1] = f[2] = 1.5; geo.setAttribute("color", new THREE.BufferAttribute(f, 3));
      const blitz = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); blitz.position.set(-0.058, 0.108, 0.04); blitz.renderOrder = 6; blitz.visible = false; i.add(blitz);
      g.userData.takt = (t, gr) => { const u = gr && gr.treffer !== undefined ? t - gr.treffer : -1; blitz.visible = u >= 0 && u < 0.13; if (blitz.visible) blitz.scale.setScalar(1.15 - u * 6); };
      g.userData.greif = ([q, l] = [0, 0]) => { i.position.set(-q, -l, 0); };
      return g;
    } },
  // Anders als das Buch oben wird die Bibel nicht gelesen, sondern gehalten, hochgerissen und geschwungen: Greifpunkt im unteren Drittel, sie folgt dem Unterarm.
  bibel: { name: "Bibel", text: "Dickes Buch mit Lederdeckel, rundem Rücken, Goldschnitt, Kreuz, Eckbeschlägen und Lesebändchen. Wird am unteren Drittel gegriffen und folgt dem Unterarm: So kann man damit predigen und ausholen.", spitze: [0.01, 0.17], ansicht: "seite",
    halt: { dreh: 0, folgt: true, vorn: true, tiefe: 0.03 }, bau() {
      const [g, i] = geruest(), ohne = { schatten: false };
      const leder = stoff(0x241c22, { roughness: 0.6 }), papier = stoff(0xf3ecd8, { roughness: 0.9 }), gold = stoff(0xd9ae3c, { metalness: 0.7, roughness: 0.3 }), rot = stoff(0xb3261e, { roughness: 0.72 });
      const b = 0.19, h = 0.27, d = 0.056, y0 = -0.1;                                                                 // Greifpunkt im unteren Drittel, das Buch ragt nach oben
      for (const z of [-1, 1]) { rundKasten(i, [b, h, 0.007], [0.006, y0, z * (d / 2 - 0.0035)], 0.003, leder);                             // Buchdeckel
        for (const oben of [0, 1]) kasten(i, [0.03, 0.03, 0.002], [0.006 + b / 2 - 0.017, y0 + (oben ? h - 0.032 : 0.002), z * (d / 2 + 0.0006)], gold, ohne); }   // Eckbeschläge
      const ruecken = zylinder(i, [d / 2, d / 2, h, 14], [-b / 2 + 0.008, y0, 0], leder); ruecken.scale.x = 0.42;                           // runder Buchrücken
      for (const yy of [0.045, 0.1, 0.17, 0.225]) { const w = zylinder(i, [d / 2 + 0.0012, d / 2 + 0.0012, 0.006, 14], [-b / 2 + 0.008, y0 + yy - 0.003, 0], gold); w.scale.x = 0.44; w.castShadow = false; }   // vier Bünde
      kasten(i, [b - 0.016, h - 0.014, d - 0.016], [0.004, y0 + 0.007, 0], papier);                                                         // Buchblock
      kasten(i, [0.0012, h - 0.016, d - 0.018], [0.004 + (b - 0.016) / 2, y0 + 0.008, 0], gold, ohne);                                      // Goldschnitt vorn, oben, unten
      for (const yy of [y0 + 0.0064, y0 + h - 0.0076]) kasten(i, [b - 0.018, 0.0012, d - 0.018], [0.004, yy, 0], gold, ohne);
      for (const z of [-1, 1]) { const zz = z * (d / 2 + 0.0008);                                                                            // Kreuz und Rahmenlinie auf beiden Deckeln
        kasten(i, [0.02, 0.12, 0.002], [0.012, y0 + 0.1, zz], gold, ohne); kasten(i, [0.074, 0.02, 0.002], [0.012, y0 + 0.165, zz], gold, ohne);
        for (const [bb, hh, px, py] of [[b - 0.05, 0.003, 0.012, 0.022], [b - 0.05, 0.003, 0.012, h - 0.026], [0.003, h - 0.045, 0.012 - (b - 0.05) / 2, 0.022], [0.003, h - 0.045, 0.012 + (b - 0.05) / 2, 0.022]]) kasten(i, [bb, hh, 0.0016], [px, y0 + py, zz], gold, ohne); }
      kasten(i, [0.012, 0.075, 0.002], [0.03, y0 - 0.06, 0.004], rot, ohne); kasten(i, [0.012, 0.004, 0.002], [0.03, y0 + h - 0.006, 0.004], rot, ohne);     // Lesebändchen
      return g;
    } },
};

// ------------------------------------------------------------------ Ziele: Dinge, auf die ein Handgriff wirkt. zeige(g, t, schlaege) stellt den Zustand zur Zeit t ein.
const nach = (t, t0, dauer) => Math.min(1, Math.max(0, (t - t0) / dauer));
export const ZIELE = {
  kuerbis: { name: "Kürbis", bau() { const g = new THREE.Group(); const k = kugel(g, 0.2, [0, 0.17, 0], stoff(0xe8862a, { roughness: 0.5 }), { fein: 2, skala: [1.15, 0.85, 1.1] }); zylinder(g, [0.02, 0.03, 0.07, 6], [0, 0.33, 0], stoff(0x4c6a2a)); g.userData.k = k; return g; },
    zeige(g, t, treffer) { const k = nach(t, treffer - 0.012, 0.03), f = k > 0 ? 1 - 0.14 * Math.exp(-(t - treffer) * 9) * Math.cos((t - treffer) * 40) : 1; g.scale.set(1 + 0.55 * k * f, (1 - 0.68 * k) * (2 - f), 1 + 0.4 * k); } },
  nagel: { name: "Pfahl mit Nagel", bau() { const g = new THREE.Group(); kasten(g, [0.16, 0.6, 0.16], [0, 0, 0], stoff(0x8a6238, HOLZ)); const n = new THREE.Group(); g.add(n); zylinder(n, [0.012, 0.012, 0.13, 8], [0, 0.6, 0], stoff(0xaab2bc, METALL)); zylinder(n, [0.03, 0.03, 0.012, 10], [0, 0.73, 0], stoff(0xaab2bc, METALL)); g.userData.n = n; return g; },
    // Der Nagel steht anfangs 0,13 über dem Pfahl. Jeder Schlag treibt ihn so weit hinein, dass der Hammerkopf am Ende genau aufliegt.
    zeige(g, t, schlaege = []) { let tief = 0; for (const [z, st] of schlaege) tief += 0.03 * st * nach(t, z, 0.03); g.userData.n.position.y = -Math.min(0.125, tief); } },
  huegel: { name: "Erde", bau() { const g = new THREE.Group(); const l = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), stoff(0x2a1c12, { roughness: 1 })); l.rotation.x = -Math.PI / 2; l.position.y = 0.012; g.add(l);
      const h = kugel(g, 0.3, [1.0, 0, 0], stoff(0x6a4a2e, { roughness: 1 }), { fein: 2, skala: [1, 0.45, 0.9] }); g.userData.l = l; g.userData.h = h; return g; },
    zeige(g, t, runde = 0) { const s = 0.7 + 0.3 * Math.min(1, runde / 3); g.userData.l.scale.setScalar(s); g.userData.h.scale.set(s, 0.45 * s, 0.9 * s); } },
  dose: { name: "Dose auf dem Pfahl", bau() { const g = new THREE.Group(); kasten(g, [0.14, 1.12, 0.14], [0, 0, 0], stoff(0x8a6238, HOLZ)); const d = new THREE.Group(); d.position.y = 1.12; g.add(d); zylinder(d, [0.055, 0.055, 0.15, 14], [0, 0, 0], stoff(0xc8ccd2, METALL)); zylinder(d, [0.056, 0.056, 0.07, 14], [0, 0.04, 0], stoff(0xd8202a, { roughness: 0.4 })); g.userData.d = d; return g; },
    zeige(g, t, treffer) { const d = g.userData.d, u = t - treffer; if (u <= 0) { d.position.set(0, 1.12, 0); d.rotation.z = 0; d.visible = true; return; } d.position.set(3.4 * u, 1.12 + 2.6 * u - 4.9 * u * u, -0.4 * u); d.rotation.z = -u * 16; d.visible = d.position.y > 0.02; } },
  // Für das Messer: Tisch mit Brett und Brot. Das Brot liegt quer zum Messer (Längsachse zur Kamera), wir sehen die Schnittfläche.
  // Ursprung = Mitte der Klinge (x) am Boden, Schnittebene knapp vor z = 0,02. Mit dem letzten Zug kippt die Scheibe nach vorn auf das Brett.
  brot: { name: "Brot auf dem Tisch", bau() { const g = new THREE.Group(), holz = stoff(0x9a6a3c, HOLZ), kruste = stoff(0xb9762c, { roughness: 0.8 }), krume = stoff(0xf2deb0, { roughness: 0.9 });
      kasten(g, [0.62, 0.05, 0.5], [0.11, 0.7, 0], holz); for (const [x, z] of [[-0.15, -0.2], [-0.15, 0.2], [0.37, -0.2], [0.37, 0.2]]) kasten(g, [0.05, 0.7, 0.05], [x, 0, z], holz);
      kasten(g, [0.36, 0.015, 0.34], [0, 0.75, 0], stoff(0xd9b27a, HOLZ));
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.24, 18), [kruste, krume, krume]); l.rotation.x = Math.PI / 2; l.scale.z = 0.86; l.position.set(0, 0.822, -0.1); l.castShadow = true; g.add(l);
      kugel(g, 0.066, [0, 0.822, -0.22], kruste, { fein: 2, skala: [1, 0.86, 0.6] });
      const s = new THREE.Group(); s.position.set(0, 0.765, 0.022); g.add(s);
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.022, 18), [kruste, krume, krume]); sc.rotation.x = Math.PI / 2; sc.scale.z = 0.86; sc.position.set(0, 0.057, 0.011); sc.castShadow = true; s.add(sc);
      g.userData.s = s; return g; },
    zeige(g, t, treffer) { const k = nach(t, treffer, 0.25); g.userData.s.rotation.x = 1.52 * k * k; g.userData.s.position.z = 0.022 + 0.02 * k; } },
  // Für die Spitzhacke: Felsbrocken, der beim Treffer kurz nachgibt.
  fels: { name: "Felsbrocken", bau() { const g = new THREE.Group(), st = (f) => stoff(f, { roughness: 0.95, flatShading: true });
      kugel(g, 0.3, [0.1, 0.13, 0], st(0x8d939b), { fein: 1, skala: [1.25, 0.72, 1] }); kugel(g, 0.17, [-0.22, 0.07, 0.14], st(0x7b8189), { skala: [1.1, 0.7, 1] }); kugel(g, 0.1, [0.42, 0.04, 0.16], st(0x9aa0a8), { skala: [1.1, 0.7, 1] });
      return g; },
    zeige(g, t, treffer) { const u = t - treffer, k = u > 0 ? Math.exp(-u * 12) * Math.cos(u * 55) : 0; g.scale.set(1 + 0.05 * k, 1 - 0.07 * k, 1); } },
};

// ------------------------------------------------------------------ Große Objekte: Hero-Objekte und Fahrzeuge
// kontakt(obj) = Punkt, an dem eine Hand anfasst (Weltkoordinaten). Die Hand folgt diesem Punkt, nicht umgekehrt.
const welt = (o) => o.getWorldPosition(new THREE.Vector3());
export const HERO = {
  knopf: { name: "Roter Knopf", text: "Übergroßer Knopf auf einem Sockel. Bewusst zu groß, damit er im Hochformat lesbar ist.", hoehe: 0.95, bau() {
    const g = new THREE.Group();
    zylinder(g, [0.3, 0.36, 0.72, 20], [0, 0, 0], stoff(0x4c5560, { metalness: 0.5, roughness: 0.4 }));
    zylinder(g, [0.34, 0.34, 0.06, 20], [0, 0.72, 0], stoff(0xd9b24a, METALL));
    const k = zylinder(g, [0.24, 0.27, 0.16, 24], [0, 0.78, 0], new THREE.MeshStandardMaterial({ color: 0xd8202a, roughness: 0.18, emissive: 0xff2030, emissiveIntensity: 0.35 }));
    const oben = new THREE.Object3D(); oben.position.y = 0.08; k.add(oben);
    g.userData.knopf = k; g.userData.druecke = (tiefe) => { k.position.y = 0.86 - 0.09 * tiefe; k.material.emissiveIntensity = 0.35 + 2.2 * tiefe; };
    g.userData.kontakt = () => welt(oben);
    return g;
  } },
  tresor: { name: "Tresor", text: "Schwerer Kasten mit Drehrad. Erst dreht das Rad, dann schwingt die Tür auf.", hoehe: 0.75, bau() {
    const g = new THREE.Group();
    kasten(g, [1.1, 1.3, 0.9], [0, 0, 0], stoff(0x4c5560, { metalness: 0.55, roughness: 0.4 }));
    const t = new THREE.Group(); t.position.set(0.5, 0, 0.46); g.add(t);                       // Scharnier rechts: Die Tür schwingt von der Figur weg, die links davor steht
    kasten(t, [1.0, 1.2, 0.08], [-0.5, 0.05, 0], stoff(0x5e6874, { metalness: 0.6, roughness: 0.35 }));
    const rad = new THREE.Group(); rad.position.set(-0.5, 0.65, 0.07); t.add(rad);
    rad.add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 20), stoff(0xd9b24a, METALL)));
    for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.03), stoff(0xd9b24a, METALL)); s.rotation.z = i * Math.PI / 3; rad.add(s); }
    const griff = new THREE.Object3D(); griff.position.set(0.17, 0, 0.03); rad.add(griff);
    for (let i = 0; i < 6; i++) kasten(g, [0.3, 0.1, 0.15], [-0.32 + (i % 3) * 0.32, 0.12 + Math.floor(i / 3) * 0.11, 0.1], stoff(0xe2b62e, { metalness: 0.85, roughness: 0.22, emissive: 0x6a4a00, emissiveIntensity: 0.4 }));
    g.userData.oeffne = (k) => { t.rotation.y = 1.9 * k; }; g.userData.drehe = (winkel) => { rad.rotation.z = winkel; }; g.userData.kontakt = () => welt(griff);
    return g;
  } },
  hebel: { name: "Hebel", text: "Großer Schalthebel. Die Hand fasst den Knauf, der Körper schiebt ihn mit seinem Gewicht herum.", hoehe: 1.05, bau() {
    const g = new THREE.Group();
    kasten(g, [0.5, 0.36, 0.4], [0, 0, 0], stoff(0x4c5560, { metalness: 0.5, roughness: 0.4 })); kasten(g, [0.1, 0.05, 0.42], [0, 0.36, 0], stoff(0x1c1f26));
    const arm = new THREE.Group(); arm.position.y = 0.3; g.add(arm);
    zylinder(arm, [0.03, 0.03, 0.74, 10], [0, 0, 0], stoff(0xb8c0ca, METALL));
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), new THREE.MeshStandardMaterial({ color: 0xd8202a, roughness: 0.2, emissive: 0xff2030, emissiveIntensity: 0.2 })); kn.position.y = 0.78; kn.castShadow = true; arm.add(kn);
    const la = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x38ff6a, emissiveIntensity: 0 })); la.position.set(0, 0.2, 0.21); g.add(la);
    /** k = -1 (zur Figur links gekippt) bis +1 (nach rechts), an = Lampe */
    g.userData.stelle = (k, an = 0) => { arm.rotation.z = -k * 0.32; la.material.emissiveIntensity = 3 * an; }; g.userData.kontakt = () => welt(kn);
    return g;
  } },
};

// ------------------------------------------------------------------ Fahrzeuge: Bausteine (Umriss ausziehen, Drehkörper, Flügel)
/** Zieht einen Umriss (THREE.Shape in X/Y) zu einem Körper aus. tiefe = ganze Dicke in Z (mittig), rund = Kantenrundung. */
function ausziehen(form, tiefe, rund = 0, bogen = 10) {
  const kern = tiefe - 2 * rund;
  return new THREE.ExtrudeGeometry(form, { depth: kern, bevelEnabled: rund > 0, bevelThickness: rund, bevelSize: rund, bevelOffset: -rund, bevelSegments: 2, curveSegments: bogen }).translate(0, 0, -kern / 2);
}
const umriss = (punkte) => new THREE.Shape(punkte.map(([x, y]) => new THREE.Vector2(x, y)));
/** Hängt eine fertige Geometrie als Teil an die Gruppe. */
function teil(g, geo, mat, ort = [0, 0, 0], schatten = true) { const m = new THREE.Mesh(geo, mat); m.position.set(...ort); m.castShadow = schatten; m.receiveShadow = true; g.add(m); return m; }
/** Dünne Platte auf einer Schräge des Seitenrisses von a nach b (Scheiben): anteil = [von, bis] der Strecke, breite in Z. Liegt um "vor" über der Fläche. */
function schraege(g, a, b, [von, bis], breite, mat, dicke = 0.03, vor = 0.008) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), s = dx < 0 ? 1 : -1, nx = s * dy / l, ny = -s * dx / l, m = (von + bis) / 2;
  const p = teil(g, new THREE.BoxGeometry(l * (bis - von), dicke, breite), mat, [a[0] + dx * m + nx * (vor - dicke / 2), a[1] + dy * m + ny * (vor - dicke / 2), 0], false);
  p.rotation.z = Math.atan2(dy, dx); return p;
}
/** Drehkörper längs der X-Achse aus Stationen [x, Radius]. Die Naht liegt unten. hoch und breit formen den Querschnitt, heck hebt das Ende an. */
const heckHub = (x, heck) => x < -0.3 ? heck * ((-0.3 - x) / 2) ** 1.6 : 0;
function drehKoerper(stationen, { n = 18, hoch = 1, breit = 1, heck = 0 } = {}) {
  const geo = new THREE.LatheGeometry(stationen.map(([x, r]) => new THREE.Vector2(r, x)), n, Math.PI / 2).rotateZ(-Math.PI / 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x, p.getY(i) * hoch + heckHub(x, heck), p.getZ(i) * breit); }
  geo.computeVertexNormals(); return geo;
}
/** Tragfläche oder Leitwerk: Grundriss [x, z] einer Hälfte (Vorderkante Mitte, Vorderkante Spitze, Hinterkante Spitze, Hinterkante Mitte), wird gespiegelt. v = Anstieg zur Spitze. */
function fluegel(halb, dicke, v = 0, rund = 0.02) {
  const geo = ausziehen(umriss([...halb, ...halb.slice(1, -1).reverse().map(([x, z]) => [x, -z])]), dicke, rund, 4).rotateX(Math.PI / 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.abs(p.getZ(i)) * v);
  geo.computeVertexNormals(); return geo;
}
/** Bemalung des Flugzeugrumpfs: Grundfarbe, Zierstreifen auf beiden Seiten, Fensterreihe, feine Blechstöße. u läuft um den Rumpf (0,5 = oben), v vom Heck zur Nase. */
function rumpfBild(farbe, streifen, [x0, x1], fenster) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 1024; const z = c.getContext("2d"), B = c.width, H = c.height, hex = (f) => "#" + new THREE.Color(f).getHexString();
  const y = (x) => H * (1 - (x - x0) / (x1 - x0));
  /** Rechteck auf beiden Rumpfseiten: d = Abstand vom Scheitel im Umlauf (0,25 = Mitte der Seite, größer = tiefer), xa bis xb längs */
  const beide = (d1, d2, xa, xb, male) => { for (const s of [-1, 1]) { const u1 = 0.5 + s * d1, u2 = 0.5 + s * d2; male(Math.min(u1, u2) * B, y(xb), Math.abs(u2 - u1) * B, y(xa) - y(xb)); } };
  z.fillStyle = hex(farbe); z.fillRect(0, 0, B, H);
  z.fillStyle = "rgba(20,24,40,0.10)"; for (const x of [-1.62, -1.05, 0.72, 1.1]) z.fillRect(0, y(x), B, 2);                    // Blechstöße
  z.fillStyle = hex(streifen); beide(0.262, 0.312, x0, x1, (a, b, w, h) => z.fillRect(a, b, w, h));                                  // breiter Zierstreifen knapp unter der Mitte
  z.fillStyle = "#2a2e36"; beide(0.326, 0.336, x0, x1, (a, b, w, h) => z.fillRect(a, b, w, h));                                      // schmaler Begleitstrich
  for (const [xa, xb] of fenster) beide(0.158, 0.232, xa, xb, (a, b, w, h) => {
    z.fillStyle = "#cfd4da"; z.beginPath(); z.roundRect(a - 3, b - 3, w + 6, h + 6, 11); z.fill();                                 // Rahmen
    z.fillStyle = "#17222e"; z.beginPath(); z.roundRect(a, b, w, h, 9); z.fill();                                                    // Glas
    z.fillStyle = "rgba(150,200,240,0.55)"; z.beginPath(); z.roundRect(a + 3, b + 3, w - 6, h * 0.28, 6); z.fill();                  // Himmel spiegelt sich oben
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export const FAHRZEUGE = {
  auto: { name: "Auto", text: "Kleiner Zweitürer mit geformter Karosserie: Motorhaube, Kabine, Heck, Radkästen, Felgen, Scheiben und Lichter. Die Karosserie nickt beim Bremsen nach vorn und setzt sich beim Anfahren hinten ab.", bau(farbe = 0xc22a2a) {
    const g = new THREE.Group(), k = new THREE.Group(); g.add(k);
    const lack = new THREE.MeshPhysicalMaterial({ color: farbe, roughness: 0.32, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 });
    const glas = stoff(0x1b2b3d, { roughness: 0.05, metalness: 0.85 }), schwarz = stoff(0x17181c, { roughness: 0.55 }), fuge = stoff(0x0c0d10, { roughness: 0.8 }), chrom = stoff(0xd5d9de, METALL);
    const licht = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xfff2c0, emissiveIntensity: 1.7 });
    const bremse = new THREE.MeshStandardMaterial({ color: 0x3a0606, roughness: 0.3, emissive: 0xff2010, emissiveIntensity: 0.5 });
    const blinker = new THREE.MeshStandardMaterial({ color: 0xff9a1a, roughness: 0.3, emissive: 0xff7a00, emissiveIntensity: 0.5 });
    const HB = 0.84, RAD = 0.33, ACHSE = 1.12, UNTEN = 0.27, KASTEN = 0.43, d = Math.asin((RAD - UNTEN) / KASTEN);      // halbe Breite, Radgröße, Achsabstand von der Mitte, Radkasten
    // Karosserie: ein Seitenriss mit Heck, Gürtellinie, Motorhaube und zwei ausgeschnittenen Radkästen, über die Wagenbreite ausgezogen
    const riss = new THREE.Shape(); riss.moveTo(-1.74, UNTEN); riss.lineTo(-1.76, 0.6); riss.quadraticCurveTo(-1.76, 0.88, -1.62, 0.9); riss.lineTo(-1.2, 0.94); riss.lineTo(0.66, 0.94);
    riss.quadraticCurveTo(1.3, 0.9, 1.5, 0.82); riss.quadraticCurveTo(1.74, 0.76, 1.76, 0.58); riss.lineTo(1.74, UNTEN);
    riss.absarc(ACHSE, RAD, KASTEN, -d, Math.PI + d, false); riss.absarc(-ACHSE, RAD, KASTEN, -d, Math.PI + d, false); riss.closePath();
    teil(k, ausziehen(riss, 2 * HB, 0.06), lack);
    kasten(k, [3.14, 0.57, 1.14], [0, 0.2, 0], schwarz, { schatten: false });                                         // Unterboden und Innenseite der Radkästen
    const futter = new THREE.Shape(); futter.absarc(0, 0, KASTEN + 0.006, -d, Math.PI + d, false); futter.absarc(0, 0, KASTEN - 0.035, Math.PI + d, -d, true); futter.closePath();
    const futterGeo = ausziehen(futter, 2 * HB - 0.1); for (const s of [-1, 1]) teil(k, futterGeo, schwarz, [s * ACHSE, RAD, 0], false);      // dunkles Futter im Radkasten
    // Kabine: schräge Frontscheibe, Dach, Heckscheibe. Die Scheiben sitzen knapp über dem Lack, dazwischen bleiben die Säulen stehen.
    const VORN = [[0.74, 0.9], [0.14, 1.32]], HINTEN = [[-1.3, 0.9], [-0.82, 1.33]];
    const dach = new THREE.Shape(); dach.moveTo(...HINTEN[0]); dach.lineTo(...HINTEN[1]); dach.quadraticCurveTo(-0.78, 1.37, -0.7, 1.37); dach.lineTo(-0.02, 1.37); dach.quadraticCurveTo(0.08, 1.37, ...VORN[1]); dach.lineTo(...VORN[0]); dach.closePath();
    teil(k, ausziehen(dach, 1.5, 0.07), lack);
    for (const f of [[[0.506, 0.98], [0.063, 1.29], [-0.3, 1.29], [-0.3, 0.98]], [[-0.4, 0.98], [-0.4, 1.29], [-0.745, 1.29], [-1.09, 0.98]]]) teil(k, ausziehen(umriss(f), 1.514), glas, undefined, false);      // Seitenscheiben
    schraege(k, VORN[0], VORN[1], [0.1, 0.9], 1.28, glas); schraege(k, HINTEN[0], HINTEN[1], [0.14, 0.86], 1.28, glas);
    schraege(k, HINTEN[0], HINTEN[1], [0.89, 0.96], 0.4, bremse, 0.03, 0.014);                                         // dritte Bremsleuchte
    kasten(k, [0.07, 0.014, 1.34], [0.77, 0.932, 0], schwarz, { schatten: false }); kasten(k, [0.13, 0.045, 0.03], [-0.62, 1.365, 0], schwarz);      // Lüftungsleiste vor der Scheibe, Antenne
    for (const s of [-1, 1]) schraege(k, VORN[0], VORN[1], [0.1, 0.135], 0.5, schwarz, 0.03, 0.022).position.z = s * 0.31;                           // Scheibenwischer
    kasten(k, [0.5, 0.012, 0.84], [-0.36, 1.362, 0], glas, { schatten: false });                                       // Glasdach
    // Front: Stoßstange, Kühlergrill mit Chromleisten, Scheinwerfer, Blinker, Nummernschild (ohne Schrift)
    kasten(k, [0.15, 0.17, 2 * HB + 0.06], [1.715, 0.29, 0], schwarz); kasten(k, [0.15, 0.17, 2 * HB + 0.06], [-1.715, 0.29, 0], schwarz);
    kasten(k, [0.06, 0.15, 0.7], [1.748, 0.5, 0], schwarz, { schatten: false }); for (let i = 0; i < 3; i++) kasten(k, [0.066, 0.014, 0.64], [1.75, 0.523 + i * 0.045, 0], chrom, { schatten: false });
    const schild = stoff(0xf1f1e8, { roughness: 0.5 });
    kasten(k, [0.02, 0.1, 0.46], [1.795, 0.322, 0], schild, { schatten: false }); kasten(k, [0.02, 0.15, 0.56], [-1.765, 0.45, 0], schwarz, { schatten: false }); kasten(k, [0.02, 0.11, 0.46], [-1.773, 0.47, 0], schild, { schatten: false });
    for (const s of [-1, 1]) {                                                                                         // Lichter greifen um die Ecke, damit man sie auch von der Seite sieht
      kasten(k, [0.175, 0.13, 0.32], [1.688, 0.53, s * (HB - 0.145)], licht, { schatten: false });
      kasten(k, [0.165, 0.14, 0.34], [-1.693, 0.62, s * (HB - 0.155)], bremse, { schatten: false });
      kasten(k, [0.03, 0.05, 0.2], [1.785, 0.35, s * 0.6], blinker, { schatten: false });
      kasten(k, [0.11, 0.09, 0.14], [0.56, 0.95, s * (HB + 0.03)], lack); kasten(k, [0.012, 0.07, 0.11], [0.5, 0.96, s * (HB + 0.035)], glas, { schatten: false });      // Außenspiegel
    }
    // Seiten: Schweller, Türfugen, Türgriff. Die Teile laufen durch den Wagen und schauen auf beiden Seiten heraus.
    kasten(k, [1.4, 0.08, 2 * HB + 0.03], [0, 0.25, 0], schwarz);
    for (const x of [0.6, -0.35]) kasten(k, [0.014, 0.5, 2 * HB + 0.012], [x, 0.37, 0], fuge, { schatten: false });
    kasten(k, [0.964, 0.014, 2 * HB + 0.012], [0.125, 0.37, 0], fuge, { schatten: false }); kasten(k, [0.14, 0.03, 2 * HB + 0.03], [-0.17, 0.79, 0], chrom, { schatten: false });
    const rohr = teil(k, new THREE.CylinderGeometry(0.04, 0.04, 0.2, 10), chrom, [-1.72, 0.235, 0.48]); rohr.rotation.z = Math.PI / 2;      // Auspuff
    // Räder: Reifen mit runder Schulter, dunkle Felge, fünf helle Speichen, Felgenrand und Nabe
    const reifenGeo = new THREE.LatheGeometry([[0.2, -0.12], [0.3, -0.12], [RAD, -0.085], [RAD, 0.085], [0.3, 0.12], [0.2, 0.12]].map(([r, y]) => new THREE.Vector2(r, y)), 22).rotateX(Math.PI / 2);
    const felgeGeo = new THREE.CylinderGeometry(0.215, 0.215, 0.19, 18).rotateX(Math.PI / 2), speicheGeo = new THREE.BoxGeometry(0.16, 0.05, 0.215), randGeo = new THREE.TorusGeometry(0.2, 0.018, 6, 20), nabeGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.235, 10).rotateX(Math.PI / 2);
    const gummi = stoff(0x16161a, { roughness: 0.9 }), felge = stoff(0x3a3e46, METALL), raeder = [];
    for (const [x, z] of [[-ACHSE, 0.73], [ACHSE, 0.73], [-ACHSE, -0.73], [ACHSE, -0.73]]) { const r = new THREE.Group(); r.position.set(x, RAD, z); g.add(r); raeder.push(r);
      teil(r, reifenGeo, gummi); teil(r, felgeGeo, felge, undefined, false); teil(r, nabeGeo, chrom, undefined, false);
      for (let i = 0; i < 5; i++) { const a = i * 1.2566, s = teil(r, speicheGeo, chrom, [Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0], false); s.rotation.z = a; }
      for (const s of [-1, 1]) teil(r, randGeo, chrom, [0, 0, s * 0.1], false); }
    /** weg = gefahrene Strecke (dreht die Räder), nick = Karosserie nach vorn (+) oder hinten (-) geneigt, hub = Federweg, brems = Bremslicht 0..1 */
    g.userData.fahre = (weg, nick = 0, hub = 0, brems = 0) => { for (const r of raeder) r.rotation.z = -weg / RAD; k.rotation.z = -nick; k.position.y = hub; bremse.emissiveIntensity = 0.5 + 3 * brems; };
    return g;
  } },
  flugzeug: { name: "Flugzeug", text: "Kleine Propellermaschine: runder Rumpf, Kabinenhaube, Tragflächen mit Winglets, Leitwerk, Dreibeinfahrwerk, Positionslichter. Die Nase führt jede Richtungsänderung, die Flügel legen sich in die Kurve.", bau(farbe = 0xf0e6d0) {
    const g = new THREE.Group(), k = new THREE.Group(); g.add(k);
    const ROT = 0xc22a2a, rot = stoff(ROT, { roughness: 0.3, metalness: 0.4 }), haut = stoff(farbe, { roughness: 0.3, metalness: 0.35 }), dunkel = stoff(0x2a2e36, METALL), chrom = stoff(0xd5d9de, METALL), gummi = stoff(0x16161a, { roughness: 0.9 }), glas = stoff(0x16222e, { roughness: 0.05, metalness: 0.85 });
    const lampe = (f, kraft) => new THREE.MeshStandardMaterial({ color: 0x202020, emissive: f, emissiveIntensity: kraft });
    const QUER = { hoch: 1.04, breit: 0.9, heck: 0.17 }, hub = (x) => heckHub(x, QUER.heck), X0 = -2.32, X1 = 1.32;
    // Rumpf: Drehkörper, der sich zum Heck verjüngt und dort leicht ansteigt. Zierstreifen und Fenster sind aufgemalt.
    const stationen = [0.03, 0.09, 0.135, 0.18, 0.225, 0.265, 0.3, 0.33, 0.35, 0.36, 0.36, 0.355, 0.34, 0.31].map((r, i) => [X0 + i * (X1 - X0) / 13, r]);
    teil(k, drehKoerper(stationen, QUER), stoff(0xffffff, { map: rumpfBild(farbe, ROT, [X0, X1], [[-0.56, -0.36], [-0.88, -0.68]]), roughness: 0.3, metalness: 0.35 }));
    teil(k, drehKoerper([[1.3, 0.32], [1.45, 0.302], [1.53, 0.258], [1.56, 0.2]], QUER), rot);                               // Motorhaube
    const maul = teil(k, new THREE.CircleGeometry(0.2, 16).rotateY(Math.PI / 2), dunkel, [1.561, 0, 0], false); maul.scale.set(1, QUER.hoch, QUER.breit);      // Lufteinlass
    const auspuff = teil(k, new THREE.CylinderGeometry(0.028, 0.028, 0.14, 8), dunkel, [1.16, -0.365, 0.13]); auspuff.rotation.z = 1.25;
    // Kabinenhaube aus dunklem Glas mit zwei Spanten
    const haube = teil(k, new THREE.SphereGeometry(1, 18, 12), glas, [0.18, 0.27, 0]); haube.scale.set(0.52, 0.27, 0.26);
    for (const [x, r] of [[0.4, 0.248], [-0.02, 0.252]]) teil(k, new THREE.TorusGeometry(r, 0.014, 6, 14, Math.PI).rotateY(Math.PI / 2), haut, [x, 0.27, 0], false);
    kasten(k, [0.02, 0.15, 0.012], [-0.7, hub(-0.7) + 0.3, 0], dunkel);                                                    // Antenne
    // Tragflächen mit V-Stellung, Winglets, Querruder-Fugen und Positionslichtern (grün rechts, rot links)
    const V = 0.07, FY = -0.14, SPITZE = 2.3, endeY = FY + SPITZE * V;
    teil(k, fluegel([[0.82, 0], [0.6, SPITZE], [0.2, SPITZE], [-0.12, 0]], 0.09, V), rot, [0, FY, 0]);
    const wingletGeo = ausziehen(umriss([[0.2, 0], [0.6, 0], [0.36, 0.32], [0.2, 0.32]]), 0.035, 0.01);
    for (const s of [-1, 1]) {
      const w = teil(k, wingletGeo, rot, [0, endeY - 0.03, s * (SPITZE - 0.01)]); w.rotation.x = s * 0.2;
      const ruder = kasten(k, [0.012, 0.006, 1.6], [0.2, FY + 0.045 + 1.25 * V, s * 1.25], dunkel, { schatten: false }); ruder.rotation.set(-s * Math.atan(V), s * 0.139, 0);
      const band = kasten(k, [0.36, 0.006, 0.16], [0.42, FY + 0.044 + 1.95 * V, s * 1.95], haut, { schatten: false }); band.rotation.x = -s * Math.atan(V);      // heller Streifen vor der Flügelspitze
      teil(k, new THREE.SphereGeometry(0.04, 10, 8), lampe(s > 0 ? 0x20ff60 : 0xff2020, 3), [0.56, endeY, s * (SPITZE + 0.03)], false);
    }
    // Leitwerk: Höhenflosse und Seitenflosse mit Ruderfuge, oben das rote Blinklicht, am Heck das weiße Licht
    teil(k, fluegel([[-1.76, 0], [-1.96, 0.86], [-2.22, 0.86], [-2.28, 0]], 0.06, 0.02, 0.015), rot, [0, hub(-2.0) + 0.03, 0]);
    teil(k, ausziehen(umriss([[-1.5, 0.2], [-2.0, 0.82], [-2.28, 0.82], [-2.34, 0.16]]), 0.06, 0.015), rot);
    const fuge = kasten(k, [0.012, 0.56, 0.064], [-2.13, 0.24, 0], dunkel, { schatten: false }); fuge.rotation.z = 0.08;
    const blink = lampe(0xff2020, 0.3); teil(k, new THREE.SphereGeometry(0.035, 10, 8), blink, [-2.14, 0.835, 0], false);
    teil(k, new THREE.SphereGeometry(0.045, 10, 8), lampe(0xffffff, 2.0), [X0 - 0.01, hub(X0), 0], false);
    // Propeller: drei Blätter mit gelben Spitzen, Haube, dazu eine blasse Scheibe für die Drehung
    const prop = new THREE.Group(); prop.position.x = 1.58; k.add(prop);
    const nabe = teil(prop, new THREE.CylinderGeometry(0.085, 0.085, 0.08, 12), dunkel, [0.02, 0, 0], false); nabe.rotation.z = Math.PI / 2;
    const kappe = teil(prop, new THREE.ConeGeometry(0.085, 0.24, 12), chrom, [0.18, 0, 0], false); kappe.rotation.z = -Math.PI / 2;
    const gelb = stoff(0xf2c21a, { roughness: 0.4 });
    for (let i = 0; i < 3; i++) { const arm = new THREE.Group(); arm.rotation.x = i * 2.0944; prop.add(arm);
      const b = kasten(arm, [0.025, 0.6, 0.12], [0, 0.05, 0], dunkel); b.rotation.y = 0.35; const sp = kasten(arm, [0.027, 0.07, 0.122], [0, 0.63, 0], gelb, { schatten: false }); sp.rotation.y = 0.35; }
    const scheibe = new THREE.Mesh(new THREE.CircleGeometry(0.7, 28), new THREE.MeshBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })); scheibe.rotation.y = Math.PI / 2; prop.add(scheibe);
    // Fahrwerk: zwei Haupträder mit Radschuh unter den Flügeln, ein Bugrad
    const bein = (x, z, oben, r, schuh) => { const unten = -0.76 + r;
      const st = teil(k, new THREE.CylinderGeometry(0.025, 0.025, oben - unten, 8), dunkel, [x, (oben + unten) / 2, z]);
      const rad = teil(k, new THREE.CylinderGeometry(r, r, 0.1, 16).rotateX(Math.PI / 2), gummi, [x, unten, z + Math.sign(z) * 0.03]); teil(rad, new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.11, 10).rotateX(Math.PI / 2), chrom, undefined, false);
      if (schuh) { const s = teil(k, new THREE.SphereGeometry(1, 14, 10), rot, [x - 0.03, unten + 0.07, z + Math.sign(z) * 0.03]); s.scale.set(0.27, 0.115, 0.075); }
      return st; };
    bein(0.25, 0.62, FY, 0.16, true); bein(0.25, -0.62, FY, 0.16, true); bein(1.12, 0, -0.3, 0.12, false);
    /** t = Zeit (dreht den Propeller, lässt das rote Licht blinken), nase = Nase hoch (+) in rad, roll = Schräglage in rad */
    g.userData.fliege = (t, nase = 0, roll = 0) => { prop.rotation.x = t * 38; scheibe.visible = true; k.rotation.set(roll, 0, nase); blink.emissiveIntensity = (t % 1.1 + 1.1) % 1.1 < 0.14 ? 5 : 0.3; };
    return g;
  } },
};

// ------------------------------------------------------------------ Effekte
function zufall(saat) { let a = saat >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const raus = (k) => 1 - (1 - k) * (1 - k);
const FEUER = [new THREE.Color(0xfff2a8), new THREE.Color(0xffa420), new THREE.Color(0xe0320c), new THREE.Color(0x40100a)];
const feuerFarbe = (ziel, k, kraft = 2.4) => { const x = Math.min(2.999, Math.max(0, k * 3)), i = Math.floor(x); return ziel.copy(FEUER[i]).lerp(FEUER[i + 1], x - i).multiplyScalar(kraft * (1 - 0.6 * k)); };
const ballen = (g, r, n, groesse, mat) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(groesse * (0.7 + r() * 0.6), 1), mat()); m.userData = { a: r() * 6.283, b: r(), c: r(), d: r() }; g.add(m); } };
const rauchMat = (farbe) => () => new THREE.MeshLambertMaterial({ color: farbe, transparent: true, depthWrite: false });
const tropfenMat = () => new THREE.MeshStandardMaterial({ color: 0x8fd0ff, roughness: 0.08, metalness: 0.1, emissive: 0x2a6ab0, emissiveIntensity: 0.55, transparent: true, opacity: 0.92 });

/**
 * Jeder Effekt: dauer in Sekunden, bau(Gruppe, Zufall, Farbe, opt) legt die Teile an, zeige(Gruppe, k 0..1, t Sekunden seit Start) stellt den Zeitpunkt ein.
 * schleife: true = läuft endlos (Feuer, Rauch, Wasserstrahl), k läuft dann immer wieder von 0 bis 1.
 */
export const EFFEKTE = {
  schockwelle: { name: "Schockwelle", dauer: 0.45, text: "Ring, der sich schnell ausdehnt. Für Schläge, Treffer, laute Worte.",
    bau(g, r, farbe = 0xff3b30) {
      for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 40), new THREE.MeshBasicMaterial({ color: i ? 0xffffff : farbe, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.userData.i = i; g.add(m); }
    },
    zeige(g, k) { g.children.forEach((m) => { const kk = Math.max(0, k - m.userData.i * 0.18) / (1 - m.userData.i * 0.18); m.scale.setScalar(0.15 + 2.6 * raus(kk)); m.material.opacity = (1 - kk) * (m.userData.i ? 0.7 : 1); }); } },
  blitz: { name: "Blitz", dauer: 0.28, text: "Gezackte helle Linie plus kurzer Lichtstoß. Für Hiebe, Einschläge, Ideen.",
    bau(g, r) {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff6b0).multiplyScalar(3), transparent: true, fog: false });
      let x = 0, y = 2.6; const pts = [[x, y]]; while (y > 0.05) { x += (r() - 0.5) * 0.7; y -= 0.3 + r() * 0.3; pts.push([x, Math.max(0, y)]); }
      for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.09, l + 0.04), mat); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); m.rotation.z = -Math.atan2(b[0] - a[0], b[1] - a[1]); g.add(m); }
      const l = new THREE.PointLight(0xfff0a0, 0, 9, 1.6); l.position.set(0, 1.4, 0.8); g.add(l); g.userData.licht = l; g.userData.mat = mat;
    },
    zeige(g, k) { const an = k < 0.2 || (k > 0.35 && k < 0.55) ? 1 : Math.max(0, 1 - k) * 0.5; g.userData.mat.opacity = an; g.userData.licht.intensity = 7 * an; } },
  staub: { name: "Staubwolke", dauer: 0.9, text: "Weiche Ballen, die nach außen quellen und verblassen. Für Aufprall, Graben, Bremsen.",
    bau(g, r, farbe = 0xcbb89a) {
      for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16 + r() * 0.14, 1), new THREE.MeshLambertMaterial({ color: farbe, transparent: true, depthWrite: false })); const a = r() * 6.283; m.userData.v = [Math.cos(a) * (0.5 + r() * 0.8), 0.25 + r() * 0.7, Math.sin(a) * 0.4]; g.add(m); }
    },
    zeige(g, k) { const e = raus(k); g.children.forEach((m) => { m.position.set(m.userData.v[0] * e, 0.1 + m.userData.v[1] * e, m.userData.v[2] * e); m.scale.setScalar(0.5 + 1.6 * e); m.material.opacity = 0.85 * (1 - k); }); } },
  splitter: { name: "Splitter", dauer: 1.0, text: "Kleine Brocken fliegen im Bogen weg und fallen. Für Zerbrechen, Einschlag, geworfene Erde.",
    bau(g, r, farbe = 0x7a5a3a) {
      for (let i = 0; i < 12; i++) { const s = 0.05 + r() * 0.07; const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.6, s * 0.8), new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.8 })); const a = r() * 6.283; m.userData = { v: [Math.cos(a) * (1 + r() * 2.2), 2.5 + r() * 2.5, Math.sin(a) * 0.8], dreh: [r() * 9, r() * 9] }; m.castShadow = true; g.add(m); }
    },
    zeige(g, k) { const t = k * 1.0, tief = -g.position.y + 0.03; g.children.forEach((m) => { const y = m.userData.v[1] * t - 4.9 * t * t * 2.2; m.position.set(m.userData.v[0] * t, Math.max(tief, 0.1 + y), m.userData.v[2] * t); m.rotation.set(m.userData.dreh[0] * t, m.userData.dreh[1] * t, 0); m.visible = k < 0.98; }); } },
  funken: { name: "Funken", dauer: 0.5, text: "Kurze helle Striche, die wegspritzen und sofort verglühen. Für Metall auf Metall, Hammer, Einschuss.",
    bau(g, r, farbe = 0xffc860) {
      for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.11 + r() * 0.1, 0.014, 0.014), leucht(farbe, 3.5)); const a = r() * 6.283; m.userData.v = [Math.cos(a) * (1.4 + r() * 2.4), 1.2 + r() * 3.2, Math.sin(a) * 0.6]; g.add(m); }
      const l = new THREE.PointLight(farbe, 0, 4, 1.8); g.add(l); g.userData.licht = l;
    },
    zeige(g, k) { const t = k * 0.5; g.children.forEach((m) => { if (m.isLight) { m.intensity = 5 * Math.max(0, 1 - k * 4); return; } const v = m.userData.v, vy = v[1] - 9.8 * t; m.position.set(v[0] * t, v[1] * t - 4.9 * t * t, v[2] * t); m.rotation.z = Math.atan2(vy, v[0]); m.material.opacity = 1 - k; m.scale.x = 1 - 0.6 * k; }); } },
  feuer: { name: "Feuer", dauer: 1.0, schleife: true, text: "Flammen steigen, werden kleiner und dunkler, unten hell, oben rot. Flackerndes Licht färbt alles in der Nähe.",
    bau(g, r) {
      for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), leucht(0xffffff, 1, { blending: THREE.AdditiveBlending })); m.userData = { a: r() * 6.283, v: 0.7 + r() * 0.6, x: (r() - 0.5) * 0.5, z: (r() - 0.5) * 0.3, s: 0.7 + r() * 0.7 }; g.add(m); }
      for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), leucht(0xffc860, 3.5)); m.userData = { funke: true, a: r(), x: (r() - 0.5) * 0.6, v: 0.6 + r() * 0.5 }; g.add(m); }
      const l = new THREE.PointLight(0xff8a30, 0, 8, 1.7); l.position.set(0, 0.6, 0.5); g.add(l); g.userData.licht = l;
    },
    zeige(g, k, t) { g.children.forEach((m) => { const u = m.userData;
      if (m.isLight) { m.intensity = 9 + 3 * Math.sin(t * 23) + 2 * Math.sin(t * 37 + 1); return; }
      if (u.funke) { const a = (t * u.v * 0.55 + u.a) % 1; m.position.set(u.x + 0.35 * Math.sin(a * 9 + u.a * 6), 0.4 + 2.1 * a, 0); m.material.opacity = 1 - a; return; }
      const a = (t * u.v * 1.25 + u.a) % 1; m.position.set(u.x * (1 - 0.75 * a) + 0.09 * Math.sin(t * 7 + u.a), 0.1 + 1.25 * a * u.s, u.z * (1 - a)); m.scale.set((1 - 0.8 * a) * u.s, (1.5 - 0.9 * a) * u.s, (1 - 0.8 * a) * u.s * 0.7);
      feuerFarbe(m.material.color, a * a * 0.95 + 0.05 * Math.abs(u.x) * 4); m.material.opacity = a < 0.08 ? a / 0.08 : 1 - a * a * 0.6; }); } },
  rauch: { name: "Rauch", dauer: 1.0, schleife: true, text: "Dunkle Ballen steigen langsam, werden größer und heller und ziehen mit dem Wind. Für Brand, Auspuff, Wrack.",
    bau(g, r, farbe = 0x4a4a50) { ballen(g, r, 14, 0.2, rauchMat(farbe)); },
    zeige(g, k, t) { g.children.forEach((m) => { const u = m.userData, a = (t * 0.32 * (0.7 + u.b * 0.5) + u.c) % 1; m.position.set(0.25 * Math.sin(u.a) * (0.3 + a) + 0.9 * a * a, 0.1 + 3.0 * a, 0.2 * Math.cos(u.a) * a); m.scale.setScalar(0.5 + 2.2 * a); m.material.opacity = a < 0.1 ? a * 7.5 : 0.75 * (1 - a) * (1 - a); m.rotation.y = u.a + t * 0.4; }); } },
  spritzer: { name: "Wasserspritzer", dauer: 1.0, text: "Eine gezackte Krone aus Wasser springt hoch und fällt zusammen, in der Mitte steigt eine Säule nach. Tropfen in zwei Blautönen fliegen im Bogen weg, einzelne blitzen kurz auf. Unten weißer Schaum und Ringe, die nach außen laufen. Für alles, was ins Wasser fällt.",
    bau(g, r, farbe) {
      const W = wasserFarben(g, farbe), U = g.userData; U.tropfen = []; U.blitze = []; U.schaum = []; U.ringe = [];
      const kg = new THREE.CylinderGeometry(1, 0.6, 1, 18, 1, true).translate(0, 0.5, 0), p = kg.attributes.position;
      for (let i = 0; i < 18; i++) p.setY(i, i % 2 ? 0.82 + r() * 0.18 : 0.5 + r() * 0.16);                              // Zacken am oberen Rand, jede anders hoch
      p.setY(18, p.getY(0)); kg.computeVertexNormals();
      U.krone = new THREE.Mesh(kg, wasserMat(W.hell.color, 0.45, { side: THREE.DoubleSide })); U.innen = new THREE.Mesh(kg, wasserMat(W.tief.color, 0.4, { side: THREE.DoubleSide })); U.innen.rotation.y = 0.6; g.add(U.innen, U.krone);
      U.saeule = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1, 1, 10).translate(0, 0.5, 0), W.hell); g.add(U.saeule); U.kopf = tropfen(g, W, 0.08, {}, true);
      for (let i = 0; i < 28; i++) { const a = r() * 6.283, s = 0.6 + r() * 1.5; U.tropfen.push(tropfen(g, W, 0.026 + r() * 0.04, { v: [Math.cos(a) * s, 2.8 + r() * 3, Math.sin(a) * s * 0.55], d: r() * 0.07 }, i % 3 === 0)); }
      for (let i = 0; i < 7; i++) { const a = r() * 6.283, s = 0.5 + r() * 1.3; U.blitze.push(blitzer(g, W, { v: [Math.cos(a) * s, 3.2 + r() * 2.6, Math.sin(a) * s * 0.5], wann: 0.1 + r() * 0.45, s: 0.17 + r() * 0.13 })); }
      for (let i = 0; i < 12; i++) U.schaum.push(schaumBall(g, { a: r() * 6.283, b: 0.4 + r() * 0.6, c: r(), s: 0.05 + r() * 0.05 }));
      for (let i = 0; i < 3; i++) U.ringe.push(wasserRing(g, { d: i * 0.16 }));
    },
    zeige(g, k) { const t = k * 1.0, U = g.userData, G = 7.84;
      const kk = t / 0.45, R = 0.2 + 0.48 * raus(Math.min(1, kk)), hoch = 0.02 + 0.8 * Math.sin(Math.PI * Math.min(1, kk) ** 0.6);
      U.krone.visible = U.innen.visible = kk < 1; U.krone.scale.set(R, hoch, R); U.innen.scale.set(R * 0.7, hoch * 0.72, R * 0.7); U.krone.material.opacity = 0.5 * (1 - kk * kk); U.innen.material.opacity = 0.42 * (1 - kk * kk);
      // Säule: steigt mit ihrem Kopftropfen, schnürt sich ab und sinkt zurück, der Tropfen fliegt allein weiter
      const ts = t - 0.14, hy = 4.6 * ts - G * ts * ts, q = Math.min(1, Math.max(0, ts) / 0.36), oben = hy * (1 - q * q), dick = 0.09 * (1 - 0.55 * q);
      U.saeule.visible = ts > 0 && oben > 0.01; U.saeule.scale.set(dick, Math.max(0.01, oben), dick); setzeTropfen(U.kopf, ts > 0 && hy > 0, 0, hy + 0.04, 0, 0, (4.6 - 2 * G * ts) * 0.5);
      for (const m of U.tropfen) { const u = m.userData, v = u.v, tt = t - u.d, y = v[1] * tt - G * tt * tt; setzeTropfen(m, tt > 0 && y > 0, v[0] * (tt + 0.12), y, v[2] * (tt + 0.12), v[0], v[1] - 2 * G * tt); }
      for (const b of U.blitze) { const u = b.userData, v = u.v, y = v[1] * t - G * t * t, p = aufblitzen(t, u.wann, 0.09); b.visible = p > 0 && y > 0; b.position.set(v[0] * t, y, v[2] * t + 0.05); b.scale.setScalar(u.s * p + 0.0001); }
      const e = raus(Math.min(1, t / 0.55));
      for (const m of U.schaum) { const u = m.userData, f = u.s * (0.7 + 0.9 * e); m.position.set(Math.cos(u.a) * (0.12 + 0.5 * u.b * e), 0.03 + 0.07 * u.c * Math.sin(Math.PI * Math.min(1, t / 0.6)), Math.sin(u.a) * (0.1 + 0.36 * u.b * e)); m.scale.set(f, f * 0.6, f); m.material.opacity = 0.9 * Math.min(1, t / 0.05) * (1 - k) ** 1.6; }
      for (const m of U.ringe) { const d = m.userData.d, kr = (t - d) / (1.0 - d); m.visible = kr > 0; m.scale.setScalar(0.14 + (1.3 - d) * raus(Math.max(0, kr))); m.material.opacity = 0.75 * (1 - kr); }
    } },
  schwall: { name: "Wasserschwall", dauer: 1.2, text: "Zusammenhängender Schwung Wasser: ein Band mit dickem Kopf und dünnem Schweif, unten tiefblau, oben hell mit Glanzstrichen, außen feine Gischt mit Tropfen, die aufblitzen. Beim Aufkommen weißer Schaum, eine Pfütze und Ringe am Boden. Richtung kommt vom Gefäß.",
    bau(g, r, farbe, opt = {}) {
      const W = wasserFarben(g, farbe), U = g.userData, kraft = opt.weite ? Math.sqrt(opt.weite / 2.2) : 1; U.knoten = []; U.band = []; U.tropfen = []; U.blitze = []; U.schaum = []; U.ringe = [];
      for (let i = 0; i < 12; i++) { const f = i / 11; U.knoten.push({ v: (4.3 - 0.9 * f + (r() - 0.5) * 0.25) * kraft, w: (r() - 0.5) * 0.07, d: 0.015 + 0.1 * f, dick: 0.14 - 0.07 * f + r() * 0.02 }); }      // Kette vom Kopf zum Schweif, zwischen den Knoten liegt das Band
      for (let i = 0; i < 11; i++) { const a = new THREE.Mesh(W_KUGEL, W.tief), b = new THREE.Mesh(W_KUGEL, W.hell), h = i % 2 ? null : new THREE.Mesh(W_KUGEL, W.glanz); g.add(a, b); if (h) g.add(h); U.band.push([a, b, h]); }
      U.kopf = tropfen(g, W, 0.15, {}, true);
      for (let i = 0; i < 20; i++) U.tropfen.push(tropfen(g, W, 0.022 + r() * 0.032, { v: (2.8 + r() * 2.2) * kraft, w: (r() - 0.5) * 0.6, z: (r() - 0.5) * 0.6, d: r() * 0.14 }, i % 2 === 0));      // Gischt
      for (let i = 0; i < 6; i++) U.blitze.push(blitzer(g, W, { v: (3 + r() * 1.8) * kraft, w: (r() - 0.3) * 0.5, z: (r() - 0.5) * 0.4, d: r() * 0.1, wann: 0.12 + r() * 0.5, s: 0.17 + r() * 0.13 }));
      for (let i = 0; i < 14; i++) U.schaum.push(schaumBall(g, { v: (3.4 + r() * 0.9) * kraft, w: 0, d: 0.02 + r() * 0.1, a: r() * 6.283, b: r(), c: r(), s: 0.05 + r() * 0.05 }));
      for (let i = 0; i < 2; i++) U.ringe.push(wasserRing(g, { d: i * 0.12 }));
      U.pfuetze = new THREE.Mesh(W_KUGEL, wasserMat(W.tief.color, 0.6)); g.add(U.pfuetze); U.mitte = { v: 3.85 * kraft, w: 0, d: 0.065 };
    },
    // Die Gruppe ist so gedreht, dass +X die Wurfrichtung ist. Die Schwerkraft wirkt trotzdem nach unten in der Welt.
    zeige(g, k) { const t0 = k * 1.2, U = g.userData, ro = g.rotation.z, c = Math.cos(ro), n = Math.sin(ro), tief = (-g.position.y + 0.04) / g.scale.x, G = 9.8, vor = Math.sign(c) || 1;
      /** Flug eines Teils in der Welt, zurückgerechnet in die gedrehte Gruppe: [x, y, vx, vy, gelandet, Landezeit]. Nach der Landung bleibt der Ort am Boden stehen. */
      const flug = (u, t) => { const vx = (c - n * u.w) * u.v, vy = (n + c * u.w) * u.v, tl = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * G * tief))) / G, tt = Math.min(t, tl), wx = vx * tt, wy = vy * tt - 0.5 * G * tt * tt, wvy = vy - G * tt;
        return [c * wx + n * wy, -n * wx + c * wy, c * vx + n * wvy, -n * vx + c * wvy, t >= tl, tl]; };
      const K = U.knoten.map((u) => flug(u, Math.max(0, t0 - u.d)));
      for (let i = 0; i < U.band.length; i++) { const A = K[i], B = K[i + 1], [a, b, h] = U.band[i], an = t0 > U.knoten[i].d && !(A[4] && B[4]); a.visible = b.visible = an; if (h) h.visible = an; if (!an) continue;      // Stück zwischen zwei Knoten: unten tief, oben hell
        const dx = A[0] - B[0], dy = A[1] - B[1], l = Math.hypot(dx, dy), w = Math.atan2(dy, dx), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dick = (U.knoten[i].dick + U.knoten[i + 1].dick) / 2, [qx, qy] = querOben(dx, dy, c, n);
        a.position.set(mx, my, 0); a.rotation.z = w; a.scale.set(l * 0.5 + dick, dick, dick * 0.9);
        b.position.set(mx + qx * dick * 0.42, my + qy * dick * 0.42, 0.04); b.rotation.z = w; b.scale.set(l * 0.5 + dick * 0.6, dick * 0.45, dick * 0.5);
        if (h) { h.position.set(mx + qx * dick * 0.6, my + qy * dick * 0.6, 0.1); h.rotation.z = w; h.scale.set(l * 0.3 + 0.025, 0.013, 0.013); } }
      setzeTropfen(U.kopf, t0 > U.knoten[0].d && !K[0][4], K[0][0], K[0][1], 0, K[0][2], K[0][3], c, n);
      for (const m of U.tropfen) { const u = m.userData, t = t0 - u.d, [x, y, vx, vy, unten] = flug(u, Math.max(0, t)); setzeTropfen(m, t > 0 && !unten, x, y, u.z * t, vx, vy, c, n); }
      for (const b of U.blitze) { const u = b.userData, t = t0 - u.d, [x, y, , , unten] = flug(u, Math.max(0, t)), p = aufblitzen(t0, u.wann, 0.09); b.visible = p > 0 && t > 0 && !unten; b.position.set(x, y, u.z * t + 0.05); b.scale.setScalar(u.s * p + 0.0001); b.rotation.z = -ro; }
      for (const m of U.schaum) { const u = m.userData, [x, y, , , , tl] = flug(u, 99), q = (t0 - u.d - tl) / 0.4; m.visible = q > 0 && q < 1; if (!m.visible) continue;       // Schaum quillt dort auf, wo sein Teil des Wassers aufkommt
        const e = raus(q), wx = Math.cos(u.a) * (0.08 + 0.3 * u.b) * e + vor * 0.3 * u.b * e, wy = 0.04 + 0.2 * u.c * Math.sin(Math.PI * q), f = u.s * (0.7 + 1.2 * e);
        m.position.set(x + c * wx + n * wy, y - n * wx + c * wy, Math.sin(u.a) * 0.32 * e); m.scale.set(f, f * 0.65, f); m.material.opacity = 0.9 * (1 - q); }
      const [mx, my, , , , ml] = flug(U.mitte, 99), seit = t0 - U.mitte.d - ml, rest = Math.max(0.1, 1.2 - U.mitte.d - ml);
      for (const m of U.ringe) { const q = (seit - m.userData.d) / Math.max(0.1, rest - m.userData.d); m.visible = q > 0 && q <= 1; m.position.set(mx + n * 0.012, my + c * 0.012, 0); m.rotation.set(-Math.PI / 2, 0, -ro); m.scale.setScalar(0.15 + 0.7 * raus(Math.max(0, q))); m.material.opacity = 0.75 * (1 - q); }
      const q = seit / rest, e = raus(Math.min(1, Math.max(0, q))); U.pfuetze.visible = q > 0 && q <= 1; U.pfuetze.position.set(mx, my, 0); U.pfuetze.rotation.z = -ro; U.pfuetze.scale.set(0.2 + 0.55 * e, 0.012, 0.15 + 0.3 * e); U.pfuetze.material.opacity = 0.6 * Math.min(1, (1 - q) * 3);
    } },
  strahl: { name: "Wasserstrahl", dauer: 1.0, schleife: true, text: "Dauernder Strahl in einem Bogen: Schlauch, Brunnen, Leck. Außen tiefblau, innen ein heller Kern, Lichter laufen mit dem Wasser. Weiter hinten reißt der Strahl in Tropfen auf, am Ende Schaum, Ringe und feiner Sprühnebel.",
    bau(g, r, farbe, opt = {}) {
      const W = wasserFarben(g, farbe), U = g.userData, kernMat = leucht(0xe4f5ff, 1.0, { opacity: 0.9 }); U.kraft = opt.weite ? Math.sqrt(opt.weite / 1.7) : 1;
      U.mantel = []; U.kern = []; U.lichter = []; U.tropfen = []; U.blitze = []; U.schaum = []; U.nebel = []; U.perlen = []; U.ringe = [];
      for (let i = 0; i < 14; i++) { const a = new THREE.Mesh(W_KUGEL, W.tief), b = new THREE.Mesh(W_KUGEL, kernMat); g.add(a, b); U.mantel.push(a); U.kern.push(b); }
      for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(W_KUGEL, W.glanz); m.userData = { a: i / 5 + r() * 0.1 }; g.add(m); U.lichter.push(m); }
      for (let i = 0; i < 24; i++) U.tropfen.push(tropfen(g, W, 0.03 + r() * 0.03, { a: (i + r() * 0.6) / 24, w: (r() - 0.5) * 0.5, z: (r() - 0.5) * 0.3 }, i % 2 === 0));
      for (let i = 0; i < 5; i++) U.blitze.push(blitzer(g, W, { a: r(), w: (r() - 0.5) * 0.5, z: (r() - 0.5) * 0.3, wann: 0.3 + r() * 0.6, s: 0.16 + r() * 0.1 }));
      for (let i = 0; i < 10; i++) U.schaum.push(schaumBall(g, { a: r() * 6.283, b: r(), c: r(), s: 0.045 + r() * 0.04 }));
      for (let i = 0; i < 12; i++) U.nebel.push(schaumBall(g, { a: r() * 6.283, b: r(), c: 0.5 + r() * 0.5, s: 0.05 + r() * 0.05 }));
      for (let i = 0; i < 9; i++) { const a = r() * 6.283; U.perlen.push(tropfen(g, W, 0.02 + r() * 0.018, { b: r(), v: [Math.cos(a) * (0.4 + r()), 1.2 + r() * 0.85, Math.sin(a) * 0.6] }, i % 2 === 0, false)); }
      for (let i = 0; i < 2; i++) U.ringe.push(wasserRing(g, { b: i / 2 }));
      U.pfuetze = new THREE.Mesh(W_KUGEL, wasserMat(W.tief.color, 0.55)); g.add(U.pfuetze);
    },
    // Die Gruppe ist um die Richtung gedreht, die Schwerkraft wirkt nach unten in der Welt. Der Strahl endet, wo er den Boden trifft.
    zeige(g, k, t) { const U = g.userData, ro = g.rotation.z, c = Math.cos(ro), n = Math.sin(ro), G = 9.8, vx = (c * 2.5 - n * 3.4) * U.kraft, vy = (n * 2.5 + c * 3.4) * U.kraft, h = (g.position.y - 0.04) / g.scale.x, vor = Math.sign(vx) || 1;
      let T = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * G * h))) / G; const trifft = T > 0.05 && T < 1.5; T = Math.min(1.5, Math.max(0.3, T));
      /** Ort und Richtung auf dem Bogen zur Flugzeit tau, in der gedrehten Gruppe: [x, y, vx, vy] */
      const bogen = (tau) => { const wx = vx * tau, wy = vy * tau - 0.5 * G * tau * tau, wvy = vy - G * tau; return [c * wx + n * wy, -n * wx + c * wy, c * vx + n * wvy, -n * vx + c * wvy]; };
      const FEST = 0.62, N = U.mantel.length;                                                                           // bis hierhin ist der Strahl geschlossen, danach reißt er in Tropfen auf
      for (let i = 0; i < N; i++) { const tau = (i + 0.5) / N * FEST * T, [x, y, bx, by] = bogen(tau), l = Math.hypot(bx, by) * FEST * T / N, w = Math.atan2(by, bx), an = tau < t, f = i / (N - 1);
        const dick = (0.05 + 0.02 * f) * (1 + 0.12 * Math.sin(i * 1.9 - t * 24)) * (1 - 0.35 * f * f), a = U.mantel[i], b = U.kern[i];
        a.visible = an; a.position.set(x, y, 0); a.rotation.z = w; a.scale.set(l, dick, dick); b.visible = an && f < 0.9; b.position.set(x, y, 0.02); b.rotation.z = w; b.scale.set(l, dick * 0.4, dick * 0.4); }
      for (const m of U.lichter) { const a = (t / (FEST * T) * 0.9 + m.userData.a) % 1, tau = a * FEST * T, [x, y, bx, by] = bogen(tau), [qx, qy] = querOben(bx, by, c, n); m.visible = tau < t; m.position.set(x + qx * 0.034, y + qy * 0.034, 0.06); m.rotation.z = Math.atan2(by, bx); m.scale.set(0.09, 0.012, 0.012); }
      for (const m of U.tropfen) { const u = m.userData, a = (t / (0.55 * T) + u.a) % 1, tau = (0.45 + 0.55 * a) * T, [x, y, bx, by] = bogen(tau), tempo = Math.hypot(bx, by), ab = u.w * (0.05 + a * 0.22); setzeTropfen(m, tau < t, x - by / tempo * ab, y + bx / tempo * ab, u.z * a, bx, by, c, n, 0.6 + 0.6 * a); }
      for (const b of U.blitze) { const u = b.userData, a = (t / (0.55 * T) + u.a) % 1, tau = (0.45 + 0.55 * a) * T, [x, y, bx, by] = bogen(tau), tempo = Math.hypot(bx, by), p = aufblitzen(a, u.wann, 0.12); b.visible = p > 0 && tau < t; b.position.set(x - by / tempo * u.w * 0.2, y + bx / tempo * u.w * 0.2, u.z * a + 0.08); b.scale.setScalar(u.s * p + 0.0001); b.rotation.z = -ro; }
      // Auftreffstelle: Schaum quillt, Perlen springen weg, Ringe laufen am Boden, darüber steht feiner Nebel
      const [px, py] = bogen(T), da = t > T, lokal = (wx, wy) => [px + c * wx + n * wy, py - n * wx + c * wy];
      for (const m of U.schaum) { const u = m.userData, b = (t * 1.7 + u.b) % 1, e = raus(b), [x, y] = lokal(Math.cos(u.a) * 0.26 * e + vor * 0.1 * e, 0.03 + 0.12 * u.c * Math.sin(Math.PI * b)), f = u.s * (0.6 + 1.1 * e); m.visible = da && trifft; m.position.set(x, y, Math.sin(u.a) * 0.2 * e); m.scale.set(f, f * 0.65, f); m.material.opacity = 0.9 * (1 - b); }
      for (const m of U.nebel) { const u = m.userData, b = (t * 0.85 + u.b) % 1, [x, y] = lokal(vor * (0.05 + 0.5 * b) * u.c + Math.cos(u.a) * 0.2 * b, 0.08 + 0.6 * b * u.c - 0.25 * b * b); m.visible = da; m.position.set(x, y, Math.sin(u.a) * 0.3 * b); m.scale.setScalar(u.s * (0.7 + 1.8 * b)); m.material.opacity = 0.3 * Math.sin(Math.PI * Math.min(1, b * 1.15)); }
      for (const m of U.perlen) { const u = m.userData, v = u.v, b = (t * 1.9 + u.b) % 1, tt = b * 0.42, wy = v[1] * tt - 0.5 * G * tt * tt, wvy = v[1] - G * tt, [x, y] = lokal(v[0] * tt + vor * 0.5 * tt, Math.max(0, wy)); setzeTropfen(m, da && trifft && wy > 0, x, y, v[2] * tt, c * v[0] + n * wvy, -n * v[0] + c * wvy, c, n); }
      for (const m of U.ringe) { const b = (t * 1.2 + m.userData.b) % 1; m.visible = da && trifft; m.position.set(px + n * 0.012, py + c * 0.012, 0); m.rotation.set(-Math.PI / 2, 0, -ro); m.scale.setScalar(0.12 + 0.6 * b); m.material.opacity = 0.7 * (1 - b); }
      U.pfuetze.visible = da && trifft; U.pfuetze.position.set(px, py, 0); U.pfuetze.rotation.z = -ro; U.pfuetze.scale.set(0.46, 0.012, 0.3);
    } },
  schuss: { name: "Schuss", dauer: 0.5, text: "Mündungsfeuer für zwei Bilder, Leuchtspur, Funken am Einschlag, danach ein Rauchfaden. Richtung kommt von der Waffe.",
    bau(g, r, farbe, opt = {}) {
      const weite = opt.weite ?? 3;
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42 - (i ? 0.16 : 0), 6), leucht(i ? 0xffb030 : 0xfff2b0, 3.5, { blending: THREE.AdditiveBlending })); m.rotation.z = -Math.PI / 2 + (i ? (i - 2) * 0.75 : 0); m.position.set(i ? 0.08 : 0.2, 0, 0); m.userData.feuer = true; g.add(m); }
      const spur = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.022, 0.022), leucht(0xfff2b0, 3.5)); spur.userData.spur = weite; g.add(spur);
      const l = new THREE.PointLight(0xffc870, 0, 6, 1.6); l.position.set(0.1, 0, 0.4); g.add(l);
      for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.012), leucht(0xffc860, 3.5)); const a = Math.PI * (0.55 + r() * 0.9); m.userData.funke = [Math.cos(a) * (1 + r() * 2), Math.sin(a) * (1 + r() * 2) + 1, weite]; g.add(m); }
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 1), rauchMat(0x9a9aa0)()); m.userData.rauch = i; g.add(m); }
    },
    zeige(g, k) { const t = k * 0.5; g.children.forEach((m) => { const u = m.userData;
      if (m.isLight) { m.intensity = t < 0.07 ? 14 : 0; return; }
      if (u.feuer) { m.visible = t < 0.07; m.scale.setScalar(0.7 + t * 8); return; }
      if (u.spur) { const x = t * u.spur / 0.09; m.visible = x < u.spur; m.position.x = Math.min(u.spur, x) - 0.35; return; }
      if (u.funke) { const tt = t - 0.09; m.visible = tt > 0 && tt < 0.3; if (tt > 0) { m.position.set(u.funke[2] + u.funke[0] * tt, u.funke[1] * tt - 4.9 * tt * tt, 0); m.rotation.z = Math.atan2(u.funke[1] - 9.8 * tt, u.funke[0]); m.material.opacity = 1 - tt / 0.3; } return; }
      const tt = t - 0.05 - u.rauch * 0.03; m.visible = tt > 0; if (tt > 0) { m.position.set(0.1 + 0.25 * tt + u.rauch * 0.02, 0.9 * tt, 0); m.scale.setScalar(1 + tt * 5); m.material.opacity = 0.6 * Math.max(0, 1 - tt / 0.42); } }); } },
  explosion: { name: "Explosion", dauer: 1.6, text: "Weißer Blitz, Feuerball quillt in 0,15 s auf, kippt in schwarzen Rauch, der aufsteigt. Dazu Druckring am Boden und Trümmer.",
    bau(g, r) {
      for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), leucht(0xffffff, 1)); const a = r() * 6.283, h = r(); m.userData = { feuer: true, v: [Math.cos(a) * (0.5 + r() * 0.9), 0.3 + h * 1.3, Math.sin(a) * (0.4 + r() * 0.5)], s: 0.7 + r() * 0.7, d: r() * 0.08 }; g.add(m); }
      for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 1), rauchMat(0x1e1c20)()); const a = r() * 6.283; m.userData = { rauch: true, v: [Math.cos(a) * (0.4 + r() * 0.8), 0.5 + r() * 1.2, Math.sin(a) * 0.5], s: 0.8 + r() * 0.6, a }; g.add(m); }
      for (let i = 0; i < 14; i++) { const s = 0.06 + r() * 0.1; const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.6, s * 0.8), stoff(0x2a2622, { roughness: 0.9 })); const a = r() * 6.283; m.userData = { brocken: true, v: [Math.cos(a) * (2 + r() * 4), 4 + r() * 5, Math.sin(a) * 1.5], dreh: r() * 14 }; m.castShadow = true; g.add(m); }
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.userData.ring = true; g.add(ring);
      const l = new THREE.PointLight(0xffa040, 0, 22, 1.5); l.position.set(0, 1.2, 1); g.add(l);
    },
    zeige(g, k) { const t = k * 1.6; g.children.forEach((m) => { const u = m.userData;
      if (m.isLight) { m.intensity = 90 * Math.max(0, 1 - t / 0.5) ** 2; return; }
      if (u.ring) { const kk = Math.min(1, t / 0.4); m.scale.setScalar(0.3 + 5 * raus(kk)); m.material.opacity = 0.9 * (1 - kk); return; }
      if (u.feuer) { const tt = Math.max(0, t - u.d), e = raus(Math.min(1, tt / 0.16)), a = Math.min(1, tt / 0.62); m.visible = a < 1 && tt > 0; m.position.set(u.v[0] * e, 0.3 + u.v[1] * e + 0.6 * tt, u.v[2] * e); m.scale.setScalar(u.s * (0.3 + 1.2 * e) * (1 - 0.5 * a)); feuerFarbe(m.material.color, a * 0.9, tt < 0.05 ? 6 : 3); m.material.opacity = 1 - a * a; return; }
      if (u.rauch) { const tt = t - 0.12, e = raus(Math.min(1, Math.max(0, tt) / 0.3)); m.visible = tt > 0; m.position.set(u.v[0] * e + 0.5 * Math.max(0, tt - 0.4), 0.5 + u.v[1] * e + 0.9 * Math.max(0, tt), u.v[2] * e); m.scale.setScalar(u.s * (0.5 + 1.2 * e + 0.5 * Math.max(0, tt))); m.material.opacity = 0.9 * Math.min(1, Math.max(0, tt) * 8) * Math.max(0, 1 - Math.max(0, tt - 0.5) / 0.95); m.rotation.y = u.a + tt; return; }
      const y = u.v[1] * t - 4.9 * t * t * 1.5; m.position.set(u.v[0] * t, Math.max(0.03, 0.2 + y), u.v[2] * t); m.rotation.set(u.dreh * t, u.dreh * t * 0.7, 0); }); } },
};

/**
 * Verwaltet Effekte nach Zeit. Jeder Effekt hängt nur von (t - Start) ab und sieht bei gleicher
 * saat immer gleich aus: Das Bild ist an jeder Stelle wiederholbar.
 */
export class Effekte {
  constructor(B, eltern = null) { this.B = B; this.eltern = eltern || B.szene; this.liste = []; }
  /**
   * pos = [x, y, z], t0 = Startzeit in Sekunden.
   * opt: { farbe, saat, groesse, liegend, bis (Endzeit für Schleifen), richtung (Winkel in rad in der Bildebene: 0 = nach rechts, + = nach oben), weite }
   */
  starte(typ, pos, t0, opt = {}) {
    const g = new THREE.Group(); g.position.set(...pos); g.scale.setScalar(opt.groesse || 1); if (opt.liegend) g.rotation.x = -Math.PI / 2;
    const fest = opt.richtung !== undefined || EFFEKTE[typ].fest || ["staub", "splitter", "feuer", "rauch", "spritzer", "schwall", "strahl", "schuss", "explosion", "funken"].includes(typ);
    if (opt.richtung !== undefined) g.rotation.z = opt.richtung;
    EFFEKTE[typ].bau(g, zufall(opt.saat ?? 7), opt.farbe, opt); g.visible = false; this.eltern.add(g);
    this.liste.push({ typ, g, t0, bis: opt.bis ?? Infinity, zurKamera: !opt.liegend && !fest }); return g;
  }
  zeige(t) {
    for (const e of this.liste) { const E = EFFEKTE[e.typ], seit = t - e.t0; let k = seit / E.dauer;
      e.g.visible = E.schleife ? seit >= 0 && t <= e.bis : k >= 0 && k <= 1; if (!e.g.visible) continue;
      if (E.schleife) k = k % 1;
      if (e.zurKamera) e.g.quaternion.copy(this.B.kamera.quaternion); E.zeige(e.g, k, seit); }
  }
  verstecke() { for (const e of this.liste) e.g.visible = false; }
  leere() { for (const e of this.liste) this.eltern.remove(e.g); this.liste.length = 0; }
}

// ------------------------------------------------------------------ Wasser: Bausteine für Spritzer, Schwall und Strahl
// Wasser liest sich über vier Dinge: zwei Blautöne (helle und tiefe Tropfen), weiße Glanzpunkte, einzelne Tropfen, die kurz aufblitzen,
// und weißer Schaum mit Ringen dort, wo es auftrifft. Alles bleibt eine reine Funktion der Zeit.
const W_HELL = 0xa6e0ff, W_TIEF = 0x2f82dc, W_WEISS = 0xf2faff;
const W_KUGEL = new THREE.SphereGeometry(1, 12, 8), W_BALLEN = new THREE.IcosahedronGeometry(1, 1), W_RING = new THREE.RingGeometry(0.945, 1, 44), W_STRICH = new THREE.BoxGeometry(1, 0.13, 0.13);
/** Halbtransparentes, glattes Wasser: spiegelt den Himmel und leuchtet leicht selbst, damit es im Schatten nicht grau wird. */
function wasserMat(farbe, deck, o = {}) { return new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.05, metalness: 0.2, emissive: farbe, emissiveIntensity: 0.3, transparent: true, opacity: deck, depthWrite: false, ...o }); }
/** Materialien eines Wasser-Effekts: helle und tiefe Tropfen, weißer Glanzpunkt, Blitz (heller als 1,1: glüht leicht). farbe färbt das Wasser um (Schlamm, Gift). */
function wasserFarben(g, farbe) {
  const tief = new THREE.Color(farbe ?? W_TIEF), hell = farbe === undefined ? new THREE.Color(W_HELL) : tief.clone().lerp(new THREE.Color(0xffffff), 0.55);
  return g.userData.W = { hell: wasserMat(hell, 0.8), tief: wasserMat(tief, 0.74), glanz: leucht(0xffffff, 1.05, { opacity: 0.95 }), blitz: leucht(0xeaf6ff, 2.6, { blending: THREE.AdditiveBlending }) };
}
/** Ein Tropfen in hell oder tief. Die größeren tragen einen weißen Glanzpunkt. daten = eigene Werte für zeige. */
function tropfen(g, W, groesse, daten, tief = false, glanz = groesse > 0.042) {
  const m = new THREE.Mesh(W_KUGEL, tief ? W.tief : W.hell); m.userData = { ...daten, s: groesse }; g.add(m);
  if (glanz) { const h = new THREE.Mesh(W_KUGEL, W.glanz); g.add(h); m.userData.glanz = h; }
  return m;
}
/** Quer zur Richtung (dx, dy), und zwar zu der Seite, die in der Welt oben liegt. c, n = Kosinus und Sinus der Gruppendrehung. */
function querOben(dx, dy, c, n) { const l = Math.hypot(dx, dy) || 1, s = (-dy * n + dx * c) < 0 ? -1 : 1; return [-dy / l * s, dx / l * s]; }
/** Stellt einen Tropfen an seinen Ort, gestreckt in Flugrichtung (vx, vy). Der Glanz ist ein kurzer weißer Strich an der Oberkante. */
function setzeTropfen(m, an, x, y, z, vx, vy, c = 1, n = 0, dick = 1) {
  const u = m.userData, s = u.s * dick; m.visible = an; if (u.glanz) u.glanz.visible = an; if (!an) return;
  const tempo = Math.hypot(vx, vy) || 1, l = 1 + Math.min(1.4, tempo * 0.2), w = Math.atan2(vy, vx), d = s / Math.sqrt(l);
  m.position.set(x, y, z); m.rotation.z = w; m.scale.set(s * l, d, s);
  if (u.glanz) { const [qx, qy] = querOben(vx, vy, c, n), vor = s * l * 0.15 / tempo; u.glanz.position.set(x + qx * d * 0.45 + vx * vor, y + qy * d * 0.45 + vy * vor, z + s * 0.8); u.glanz.rotation.z = w; u.glanz.scale.set(s * l * 0.32, d * 0.2, d * 0.2); }
}
/** Kurzes Aufblitzen: kleiner Stern aus zwei gekreuzten Strichen mit Kern. */
function blitzer(g, W, daten) {
  const b = new THREE.Group(); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(W_STRICH, W.blitz); m.rotation.z = i * Math.PI / 2; b.add(m); }
  const kern = new THREE.Mesh(W_KUGEL, W.blitz); kern.scale.setScalar(0.2); b.add(kern); b.userData = daten; g.add(b); return b;
}
/** Verlauf eines Blitzes: 0 → 1 → 0 um den Zeitpunkt wann */
const aufblitzen = (t, wann, lang) => Math.max(0, 1 - Math.abs(t - wann) / lang);
/** Weißer Ballen für Schaum und Sprühnebel. Jeder hat sein eigenes Material, weil jeder einzeln verblasst. */
function schaumBall(g, daten) {
  const m = new THREE.Mesh(W_BALLEN, new THREE.MeshLambertMaterial({ color: W_WEISS, emissive: 0xbcdcf2, emissiveIntensity: 0.55, transparent: true, depthWrite: false }));
  m.userData = daten; m.rotation.set(daten.a, daten.a * 2, 0); g.add(m); return m;
}
/** Flacher Ring auf der Wasserfläche oder am Boden. Die Drehfolge ZYX erlaubt, ihn in einer gedrehten Gruppe waagerecht zu halten: rotation.set(-90°, 0, -Gruppendrehung). */
function wasserRing(g, daten) {
  const m = new THREE.Mesh(W_RING, new THREE.MeshBasicMaterial({ color: W_WEISS, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.order = "ZYX"; m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.userData = daten; g.add(m); return m;
}

// Der Fuhrpark aus fahrzeuge.js (Autos, Zweiräder, Züge) gehört zu den Fahrzeugen: gleiche Schnittstelle bau(farbe, optionen) und userData.fahre(weg, nick, hub, brems).
Object.assign(FAHRZEUGE, FUHRPARK);
export { FUHRPARK };
// Wetter aus wetter.js (Wind, Regen, Schneien) gehört zu den Effekten: gleiche Schnittstelle, füllt aber einen Raum statt eines Punktes.
Object.assign(EFFEKTE, WETTER);
