// Teil 9 der Stil-Bibel: Lagen. Wo steht die Figur im Verhältnis zu den Dingen am Ort?
// Orte selbst werden pro Reel gebaut. Fest ist nur, WIE eine Figur in, hinter, auf oder zwischen etwas steht.
// Jede Lage ist ein Test-Ort ohne Texturen (einfarbige Klötze) mit Figur, Kamera und zwei bis vier Aktionen.
//
// Grundsatz: Die Figur ist eine flache Bildfläche auf der Tiefe z ihres Standpunkts. Verdeckt wird allein über die Tiefe:
//   dahinter = das Ding steht näher an der Kamera (größeres z) als die Figur
//   darin    = die Figur steht tiefer (y unter 0), der Rand davor verdeckt den unteren Teil
//   darauf   = die Figur steht höher (y über 0)
//   dazwischen = Dinge davor UND dahinter
// Nie wird die Figur beschnitten oder zerteilt. Was man nicht sieht, ist wirklich verdeckt.
import * as THREE from "three";
import { MASS } from "../03_welt_licht/buehne.js";
import { POSEN, gehPose, gehWeg, GEH_DAUER, mischen } from "../../A_figuren/01_figuren/figur.js";
import { leerlauf, umschauen, mitBlick, kopfDreh, HALTUNGEN } from "../../A_figuren/02_animation/animation.js";

export const FARBE = { gras: 0x79b356, erde: 0x8a6a42, tief: 0x6e5334, holz: 0x9a7a52, stein: 0xb9bcc2, wasser: 0x3f8fd0, laub: 0x4d9648, laub2: 0x3c7c3a, korn: 0xd9b24a, wand: 0xd8cdb4, blech: 0xc8453a, dunkel: 0x3a3f4a };
const mat = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.95, ...o });

/** Klotz. Ort = Mitte der Grundfläche (y = Unterkante). */
export function block(g, [b, h, t], [x, y, z], farbe, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), farbe.isMaterial ? farbe : mat(farbe, o.mat));
  m.position.set(x, y + h / 2, z); m.castShadow = o.schatten !== false; m.receiveShadow = true; g.add(m); return m;
}
export function saeule(g, [r1, r2, h, n = 10], [x, y, z], farbe, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), mat(farbe, o.mat)); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
export function knolle(g, r, [x, y, z], farbe) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(farbe, { flatShading: true })); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
/** Boden mit Oberkante y = 0. loch = { x0, x1, z0, z1, tiefe }: Grube mit Erdwänden und dunklem Grund. */
export function grund(g, loch = null, farbe = FARBE.gras) {
  const W = 160;
  if (!loch) return block(g, [W, 1, W], [0, -1, 0], farbe, { schatten: false });
  const { x0, x1, z0, z1, tiefe } = loch, h = tiefe + 1, y = -h, S = { schatten: false };
  block(g, [W, h, W / 2 + z0], [0, y, (z0 - W / 2) / 2], farbe, S);                       // hinten
  block(g, [W, h, W / 2 - z1], [0, y, (z1 + W / 2) / 2], farbe, S);                       // vorn
  if (x0 > -W / 2) block(g, [x0 + W / 2, h, z1 - z0], [(x0 - W / 2) / 2, y, (z0 + z1) / 2], farbe, S);
  if (x1 < W / 2) block(g, [W / 2 - x1, h, z1 - z0], [(x1 + W / 2) / 2, y, (z0 + z1) / 2], farbe, S);
  const xa = Math.max(x0, -W / 2), xb = Math.min(x1, W / 2), b = xb - xa, mx = (xa + xb) / 2, rand = 0.07;
  block(g, [b, 0.2, z1 - z0], [mx, -tiefe - 0.2, (z0 + z1) / 2], FARBE.tief, S);          // Grund
  block(g, [b, tiefe - rand, 0.03], [mx, -tiefe, z0 + 0.015], FARBE.erde, S); block(g, [b, tiefe - rand, 0.03], [mx, -tiefe, z1 - 0.015], FARBE.erde, S);
  if (x0 > -W / 2) block(g, [0.03, tiefe - rand, z1 - z0], [x0 + 0.015, -tiefe, (z0 + z1) / 2], FARBE.erde, S);
  if (x1 < W / 2) block(g, [0.03, tiefe - rand, z1 - z0], [x1 - 0.015, -tiefe, (z0 + z1) / 2], FARBE.erde, S);
}
export function baum(g, [x, z], s = 1, dick = 0.18) {
  saeule(g, [dick * 0.85 * s, dick * 1.15 * s, 2.0 * s, 10], [x, 0, z], FARBE.holz);
  [[0, 2.6, 0, 1.05], [0.65, 2.25, 0.2, 0.72], [-0.65, 2.3, -0.1, 0.78], [0.1, 3.25, -0.2, 0.72]].forEach(([a, b, c, r], i) => knolle(g, r * s, [x + a * s, b * s, z + c * s], i % 2 ? FARBE.laub : FARBE.laub2));
}

// ------------------------------------------------------------------ Bausteine für Aktionen
const TEMPO = gehWeg() * MASS / GEH_DAUER;                             // Gehtempo in Metern pro Sekunde
const Sg = { ...POSEN.stand, beineGerade: true, fussKurz: 0 };
const HOCKE = { ...Sg, hocke: 300, fussKurz: 1, streck: -0.04, handL: [-150, 1010], handR: [150, 1010], kopf: { ...POSEN.stand.kopf, dy: 10 } };
const weich = (k) => k * k * (3 - 2 * k);
/**
 * Die Bildfläche der Figur ist nur 860 Einheiten breit (±430 um den Standpunkt). Lehnt sich die Figur weit heraus, schneidet der Rand
 * der Fläche den Kopf gerade ab. mittig() schiebt die ganze Pose um d Einheiten zurück in die Fläche und den Standort um dasselbe Stück
 * nach vorn: Im Bild steht alles am selben Platz, aber nichts ragt mehr über den Rand.
 */
function mittig(pose, ort, d) {
  const r = (q) => [q[0] - d, ...q.slice(1)];
  return { pose: { ...pose, seit: (pose.seit || 0) - d, fussL: r(pose.fussL), fussR: r(pose.fussR), handL: r(pose.handL), handR: r(pose.handR) }, ort: [ort[0] + d * MASS, ort[1], ort[2]] };
}

/** Steht und schaut sich um. o: { ort, pose, gesicht, name, text } */
const steht = (o = {}) => ({ name: "Steht", dauer: 4, schleife: true, ...o,
  bei(t) { const u = umschauen(t, o.saat ?? 1); return { ort: o.ort || [0, 0, 0], pose: kopfDreh(leerlauf(o.pose || POSEN.stand, t), u.dreh), gesicht: mitBlick(o.gesicht || "neutral", u.schau) }; } });
/** Geht von x0 nach x1 und beginnt von vorn. o: { y, z, tempo (1 = normal) } */
const geht = (x0, x1, o = {}) => { const v = TEMPO * (o.tempo || 1), dauer = (x1 - x0) / v;
  return { name: "Geht durch", dauer, schleife: true, ...o,
    bei(t) { const u = ((t % dauer) + dauer) % dauer; return { ort: [x0 + v * u, o.y || 0, o.z || 0], pose: gehPose((v * u / (gehWeg() * MASS)) % 1, 1), gesicht: o.gesicht || "neutral" }; } }; };
/** Taucht ab und wieder auf: 1,5 s stehen, abtauchen, 1 s unten, auftauchen. senke = zusätzlich so viele Meter tiefer (kauern, wo man die Füße nicht sieht). */
const duckt = (o = {}) => ({ name: "Duckt sich", dauer: 3.4, schleife: true, ...o,
  bei(t) { const u = ((t % 3.4) + 3.4) % 3.4, k = u < 1.5 ? 0 : u < 1.75 ? weich((u - 1.5) / 0.25) : u < 2.8 ? 1 : u < 3.1 ? 1 - weich((u - 2.8) / 0.3) : 0;
    const [ox, oy, oz] = o.ort || [0, 0, 0];
    return { ort: [ox, oy - (o.senke || 0) * k, oz], pose: k ? mischen(Sg, { ...HOCKE, hocke: o.hocke || 300 }, k) : leerlauf(Sg, t), gesicht: k > 0.5 ? "nervoes" : u > 1.3 && u < 1.5 ? "schock" : "neutral" }; } });

// ------------------------------------------------------------------ Die Lagen
const KAM = { ort: [0, 1.45, 4.4], blick: [0, 0.8, 0], fov: 50 };
export const LAGEN = {
  graben: { name: "Im Graben", regel: "Figur steht tiefer, der vordere Rand verdeckt Beine und Bauch",
    text: "Der Graben ist 1 m tief. Die Figur steht auf dem Grund, also 1 m tiefer als der Boden. Den unteren Teil verdeckt der vordere Grabenrand, nichts wird abgeschnitten.",
    kamera: { ort: [0, 1.75, 3.9], blick: [0, 0.3, 0], fov: 48 },
    bau(g) { grund(g, { x0: -99, x1: 99, z0: -0.75, z1: 0.75, tiefe: 1.0 }); block(g, [1.6, 0.35, 0.7], [-2.6, 0, -1.5], FARBE.erde); block(g, [1.1, 0.22, 0.6], [2.2, 0, -1.6], FARBE.erde); },
    aktionen: { steht: steht({ ort: [0, -1, 0], text: "Kopf und Schultern schauen heraus. Die Kamera steht etwas höher, damit man in den Graben sieht." }),
      geht: geht(-2.6, 2.6, { y: -1, text: "Geht im Graben entlang. Der Kopf wippt über der Kante, die Füße sieht man nie." }),
      duckt: duckt({ ort: [0, -1, 0], hocke: 330, text: "In die Hocke: Die Figur verschwindet ganz hinter dem Rand und kommt wieder hoch." }) } },
  loch: { name: "Im Loch", regel: "Wie Graben, aber eng: nur der Kopf schaut heraus",
    text: "Enges Loch, 1,25 m tief. Nur der Kopf ist über dem Boden. Gut für Fallen, Verstecke, Gräber.",
    kamera: { ort: [0, 1.7, 3.6], blick: [0, 0.15, 0], fov: 46 },
    bau(g) { grund(g, { x0: -0.55, x1: 0.55, z0: -0.5, z1: 0.5, tiefe: 1.3 }); knolle(g, 0.32, [-1.2, 0.05, -0.3], FARBE.erde); knolle(g, 0.22, [-0.85, 0.02, 0.15], FARBE.erde); },
    aktionen: { steht: steht({ ort: [0, -1.25, 0], name: "Schaut heraus", text: "Der Kopf sitzt wie ein Ball auf dem Boden und schaut sich um." }),
      duckt: duckt({ ort: [0, -1.25, 0], hocke: 330, text: "Abtauchen und wieder auftauchen." }) } },
  wasser: { name: "Im Wasser", regel: "Figur steht tiefer, die Wasserfläche liegt darüber. Ringe an der Wasserlinie",
    text: "Die Wasserfläche ist leicht durchsichtig und liegt über allem, was tiefer ist. Je tiefer die Figur steht, desto weniger schaut heraus. Um den Körper laufen Ringe.",
    kamera: { ort: [0, 1.75, 4.9], blick: [0, 0.2, 0], fov: 50 },
    bau(g) {
      grund(g, { x0: -99, x1: 99, z0: -7, z1: 1.5, tiefe: 1.7 });
      const w = new THREE.Mesh(new THREE.PlaneGeometry(160, 8.5), new THREE.MeshStandardMaterial({ color: FARBE.wasser, transparent: true, opacity: 0.8, roughness: 0.12, metalness: 0.15, depthWrite: false }));
      w.rotation.x = -Math.PI / 2; w.position.set(0, -0.08, -2.75); w.renderOrder = 5; g.add(w);
      const ringe = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.renderOrder = 6; g.add(r); return r; });
      g.userData.lauf = (t, ort) => ringe.forEach((r, i) => { const k = ((t * 0.7 + i * 0.5) % 1); r.visible = ort[1] < -0.2 && ort[1] > -1.6; r.position.set(ort[0], -0.07, ort[2]); r.scale.setScalar(0.3 + 0.5 * k); r.material.opacity = 0.55 * (1 - k); });
    },
    aktionen: { knie: steht({ ort: [0, -0.45, 0], name: "Bis zum Knie", text: "0,45 m tief. Die Unterschenkel schimmern durch das Wasser." }),
      huefte: steht({ ort: [0, -0.9, 0], name: "Bis zur Hüfte", text: "0,9 m tief. Arme hängen ins Wasser." }),
      hals: steht({ ort: [0, -1.33, 0], name: "Bis zum Hals", text: "1,33 m tief. Nur der Kopf ist über Wasser." }),
      watet: geht(-2.4, 2.4, { y: -0.9, tempo: 0.55, name: "Watet", text: "Gehen im Wasser ist langsamer: etwas mehr als halbes Tempo." }) } },
  baum: { name: "Hinter einem Baum", regel: "Das Ding steht näher an der Kamera als die Figur",
    text: "Der Stamm steht 0,5 m vor der Figur. Sie ist nie Teil des Baums: Sie steht dahinter und schaut seitlich heraus.",
    kamera: KAM,
    bau(g) { grund(g); baum(g, [0, 0.5], 1.1, 0.25); baum(g, [-3.4, -2.2], 1.0); baum(g, [3.2, -3], 1.2); },
    aktionen: { versteckt: steht({ ort: [-0.2, 0, 0], pose: { ...HALTUNGEN.standSeite, handL: [0, 690], handR: [6, 690] }, name: "Versteckt", text: "Seitlich und schmal hinter dem Stamm. Nur ein Stück Rücken und Hinterkopf sind zu sehen." }),
      schaut: { name: "Schaut hervor", dauer: 3.2, schleife: true, text: "Der Oberkörper lehnt sich heraus, die Füße bleiben hinter dem Stamm. Kurz schauen, wieder zurück.",
        bei(t) { const u = t % 3.2, k = u < 0.6 ? 0 : u < 0.9 ? weich((u - 0.6) / 0.3) : u < 2.3 ? 1 : u < 2.6 ? 1 - weich((u - 2.3) / 0.3) : 0, S = { ...HALTUNGEN.standSeite, handL: [0, 690], handR: [6, 690] };
          return { ...mittig(mischen(S, { ...S, seit: 150, neigung: 16, handR: [210, 560], kopf: { ...S.kopf, dx: 40, neigung: 6 } }, k), [0.05, 0, 0], 230 * k), gesicht: k > 0.5 ? mitBlick("skeptisch", [0.9, 0]) : "neutral" }; } },
      vorbei: geht(-2.6, 2.6, { name: "Geht dahinter vorbei", text: "Die Figur verschwindet hinter dem Stamm und kommt auf der anderen Seite wieder heraus." }) } },
  zaun: { name: "Hinter einem Zaun", regel: "Dahinter: Zaun näher an der Kamera. Davor: Figur näher an der Kamera",
    text: "Der Lattenzaun ist 1 m hoch. Zwischen den Latten sieht man die Figur durch. Ob sie davor oder dahinter steht, entscheidet allein die Tiefe.",
    kamera: KAM,
    bau(g) { grund(g); for (let i = -30; i <= 30; i++) block(g, [0.13, i % 6 ? 1.0 : 1.12, i % 6 ? 0.03 : 0.1], [i * 0.2, 0, 0.5], FARBE.holz); block(g, [12.2, 0.08, 0.04], [0, 0.72, 0.47], FARBE.holz); block(g, [12.2, 0.08, 0.04], [0, 0.3, 0.47], FARBE.holz); },
    aktionen: { dahinter: steht({ ort: [0, 0, 0], name: "Dahinter", text: "Der Zaun verdeckt Beine und Bauch in Streifen." }),
      davor: steht({ ort: [0, 0, 1.0], name: "Davor", text: "Gleiche Figur, 1 m näher an der Kamera: Jetzt verdeckt sie den Zaun." }),
      entlang: geht(-2.6, 2.6, { name: "Geht dahinter entlang", text: "Die Beine flackern hinter den Latten. Das zeigt Tempo ohne Kamerafahrt." }) } },
  feld: { name: "Im Feld", regel: "Dazwischen: Reihen davor und dahinter, die Figur steht in einer Gasse",
    text: "Halme stehen in Reihen, 1 m hoch. Die Figur steht in einer Lücke zwischen zwei Reihen. Die Reihen vor ihr verdecken alles bis zum Bauch.",
    kamera: { ort: [0, 1.6, 4.4], blick: [0, 0.75, 0], fov: 50 },
    bau(g) {
      grund(g, null, FARBE.erde);
      const reihen = [-3.6, -3.1, -2.6, -2.1, -1.6, -1.1, -0.6, 0.45, 0.9, 1.35], proReihe = 90, n = reihen.length * proReihe;
      const halm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1, 0.05), mat(FARBE.korn), n), m = new THREE.Matrix4(); let i = 0;
      for (const z of reihen) for (let k = 0; k < proReihe; k++) { const x = -8 + k * 0.18 + ((k * 7 + z * 13) % 5) * 0.012, h = 0.92 + ((k * 13 + Math.round(z * 10)) % 7) * 0.035;
        m.makeScale(1, h, 1); m.setPosition(x, h / 2, z + ((k * 5) % 3) * 0.03); halm.setMatrixAt(i++, m); }
      halm.castShadow = true; halm.receiveShadow = true; g.add(halm);
    },
    aktionen: { steht: steht({ ort: [0, 0, 0], text: "Ab dem Bauch sichtbar. Die Hände verschwinden in den Halmen." }),
      geht: geht(-2.6, 2.6, { text: "Geht in der Gasse. Die Beine sieht man nicht, der Oberkörper gleitet über den Halmen." }),
      duckt: duckt({ ort: [0, 0, 0], hocke: 330, senke: 0.42, text: "In der Hocke ist die Figur ganz weg. Gut für Verstecken und Auftauchen." }) } },
  wald: { name: "Im Wald", regel: "Dazwischen: Stämme davor und dahinter",
    text: "Bäume stehen vor und hinter der Figur. Sie läuft durch eine Schneise, vordere Stämme verdecken sie kurz. So wirkt ein Wald tief, ohne dass er dicht sein muss.",
    kamera: { ort: [0, 1.5, 5.2], blick: [0, 1.0, 0], fov: 50 },
    bau(g) { grund(g, null, 0x5d9148);
      [[-1.7, 1.2, 1.0], [1.3, 0.8, 0.9], [3.3, 1.7, 1.1], [-3.6, 0.9, 1.0]].forEach(([x, z, s]) => baum(g, [x, z], s, 0.2));
      [[-0.9, -1.4, 1.1], [1.9, -1.2, 1.2], [-2.8, -2.2, 1.3], [0.4, -2.8, 1.25], [3.6, -2.4, 1.1], [-4.6, -3.4, 1.4], [2.2, -4.2, 1.5], [-1.4, -4.6, 1.4], [5.4, -4.8, 1.5], [-6.5, -1.6, 1.2], [6.6, -0.8, 1.1], [0, -6.5, 1.6], [-4, -7, 1.6], [4.5, -7.5, 1.6]].forEach(([x, z, s]) => baum(g, [x, z], s, 0.2)); },
    aktionen: { steht: steht({ ort: [0.2, 0, 0], text: "Steht frei in der Schneise, links und rechts vorn je ein Stamm als Rahmen." }),
      geht: geht(-3.2, 3.2, { text: "Geht durch. Zwei vordere Stämme wischen über die Figur." }) } },
  auf: { name: "Auf etwas", regel: "Figur steht höher. Sitzen: Figur davor, Sitzfläche auf Gesäßhöhe (0,4 m)",
    text: "Stehen: Die Figur steht um die Höhe der Kiste höher. Sitzen: Sie bleibt am Boden, sitzt vor der Kiste, und die Kistenoberkante liegt genau auf Gesäßhöhe.",
    kamera: KAM,
    bau(g) { grund(g); block(g, [1.2, 0.4, 0.8], [0, 0, -0.42], FARBE.holz); block(g, [1.24, 0.05, 0.84], [0, 0.4, -0.42], 0x7d6240); },
    aktionen: { oben: steht({ ort: [0, 0.45, -0.42], name: "Steht oben", text: "Füße auf der Kiste, der Schatten fällt auf die Kiste." }),
      sitzt: steht({ ort: [0, 0, 0.0], pose: HALTUNGEN.sitzVorn, name: "Sitzt darauf", text: "Die Beine hängen vor der Kiste herunter." }) } },
  oeffnung: { name: "Im Fenster, in der Tür", regel: "Hinter einer Wand mit Öffnung: sichtbar ist nur, was in der Öffnung liegt",
    text: "Die Wand steht vor der Figur und hat ein Fenster und eine Tür. Im Fenster sieht man die Figur ab der Brust. In der Tür steht sie in der Wandebene und ist ganz zu sehen.",
    kamera: { ort: [0, 1.45, 5.0], blick: [0, 1.15, 0], fov: 50 },
    bau(g) { grund(g, null, FARBE.stein); const W = FARBE.wand, z = 0.4, T = 0.2;
      block(g, [4.3, 2.7, T], [-3.85, 0, z], W); block(g, [1.2, 2.7, T], [-0.1, 0, z], W); block(g, [4.5, 2.7, T], [3.75, 0, z], W);
      block(g, [1.2, 0.95, T], [-1.1, 0, z], W); block(g, [1.2, 0.65, T], [-1.1, 2.05, z], W); block(g, [1.0, 0.6, T], [1.0, 2.1, z], W);
      block(g, [1.3, 0.06, 0.3], [-1.1, 0.92, z], FARBE.holz); block(g, [12.6, 0.15, 0.5], [0, 2.7, z], FARBE.dunkel); block(g, [14, 0.02, 6], [0, 0, -2.6], 0x9a8f80, { schatten: false }); },
    aktionen: { fenster: steht({ ort: [-1.1, 0, 0], name: "Im Fenster", text: "Steht 0,4 m hinter der Wand. Die Brüstung (0,95 m) verdeckt alles unter der Brust." }),
      tuer: steht({ ort: [1.0, 0, 0.42], name: "In der Tür", text: "Steht in der Türöffnung. Der Rahmen fasst die Figur ein." }),
      vorbei: geht(-2.8, 2.6, { z: -0.2, name: "Geht innen vorbei", text: "Erscheint im Fenster, verschwindet hinter der Wand, erscheint in der Tür." }) } },
  ecke: { name: "Hinter der Ecke", regel: "Wie hinter dem Baum, aber die Kante ist senkrecht und hart",
    text: "Das Haus steht links und reicht bis vor die Figur. Sie steht hinter der Hauskante und ist nur so weit zu sehen, wie sie darüber hinausragt.",
    kamera: { ort: [0.9, 1.45, 4.6], blick: [0.5, 0.95, 0], fov: 50 },
    bau(g) { grund(g, null, FARBE.stein); block(g, [6, 3.4, 4], [-3, 0, -1.5], FARBE.wand); block(g, [6.3, 0.2, 4.3], [-3, 3.4, -1.5], FARBE.dunkel); },
    aktionen: { spaeht: { name: "Späht um die Ecke", dauer: 3.2, schleife: true, text: "Erst nur der Kopf, dann wieder weg. Die Füße bleiben hinter der Kante.",
        bei(t) { const u = t % 3.2, k = u < 0.6 ? 0 : u < 0.9 ? weich((u - 0.6) / 0.3) : u < 2.3 ? 1 : u < 2.6 ? 1 - weich((u - 2.3) / 0.3) : 0, S = HALTUNGEN.standSeite;
          return { ...mittig(mischen(S, { ...S, seit: 170, neigung: 18, handR: [230, 540], kopf: { ...S.kopf, dx: 44, neigung: 6 } }, k), [-0.32, 0, 0], 250 * k), gesicht: k > 0.5 ? mitBlick("skeptisch", [0.9, 0]) : "neutral" }; } },
      halb: steht({ ort: [0.02, 0, 0], name: "Halb verdeckt", text: "Die Hauskante teilt die Figur senkrecht. Wirkt lauernd." }),
      hervor: geht(-1.4, 2.4, { name: "Kommt hervor", text: "Tritt hinter der Kante heraus und geht ins Bild." }) } },
  auto: { name: "Im Fahrzeug", regel: "Dazwischen: Tür und Blech davor, Sitz und Rückwand dahinter. Sichtbar durch das Fenster",
    text: "Die Figur sitzt im Wagen. Die Tür verdeckt alles unter der Brust, durch die Fensteröffnung sieht man Kopf und Schultern. Das Dach ist bewusst hoch, weil der Kopf groß ist.",
    kamera: { ort: [0, 1.4, 5.2], blick: [0, 0.95, 0], fov: 50 },
    bau(g) { grund(g, null, 0x6a6d75); const a = new THREE.Group(); g.add(a); g.userData.wagen = a; const R = FARBE.blech;
      block(a, [3.9, 0.75, 0.06], [0, 0.3, 0.8], R); block(a, [3.9, 0.75, 0.06], [0, 0.3, -0.8], R); block(a, [3.9, 0.08, 1.6], [0, 0.3, 0], FARBE.dunkel);
      block(a, [0.06, 0.75, 1.6], [1.95, 0.3, 0], R); block(a, [0.06, 0.75, 1.6], [-1.95, 0.3, 0], R); block(a, [1.1, 0.06, 1.6], [1.4, 1.02, 0], R); block(a, [0.7, 0.06, 1.6], [-1.6, 1.02, 0], R);
      for (const [x, z] of [[0.82, 0.77], [-1.22, 0.77], [0.82, -0.77], [-1.22, -0.77]]) block(a, [0.09, 0.85, 0.09], [x, 1.05, z], R);
      block(a, [2.25, 0.08, 1.7], [-0.2, 1.9, 0], R); block(a, [2.0, 0.85, 0.05], [-0.2, 1.05, -0.78], 0x39424d); block(a, [0.5, 0.5, 1.3], [-0.72, 0.38, 0], FARBE.dunkel);
      for (const [x, z] of [[1.25, 0.83], [-1.3, 0.83], [1.25, -0.83], [-1.3, -0.83]]) { const w = saeule(a, [0.36, 0.36, 0.22, 18], [x, 0, z], 0x1c1c20); w.rotation.x = Math.PI / 2; w.position.y = 0.36; }
      g.userData.lauf = (t, ort, akt) => { a.position.y = akt === "faehrt" ? 0.012 * Math.sin(t * 19) : 0; };
    },
    aktionen: { sitzt: steht({ ort: [-0.3, 0.24, 0], pose: HALTUNGEN.sitzSeite, name: "Sitzt", text: "Von der Seite, Blick in Fahrtrichtung." }),
      schaut: steht({ ort: [-0.3, 0.3, 0], pose: HALTUNGEN.sitzVorn, name: "Schaut heraus", text: "Körper zur Kamera gedreht, für Sätze aus dem Fenster." }),
      faehrt: { name: "Fährt", dauer: 2, schleife: true, text: "Der Wagen zittert leicht, die Figur wippt mit einem Bild Verzögerung nach.",
        bei(t) { return { ort: [-0.3, 0.24 + 0.012 * Math.sin((t - 0.04) * 19), 0], pose: leerlauf(HALTUNGEN.sitzSeite, t), gesicht: "streng" }; } } } },
};
