// Wetter (Stil-Bibel Teil 4): Wind, Regen und Schneien als Effekte, dazu die Schneedecke über der ganzen Welt.
//
// Grundsätze
//   - Wetter-Effekte füllen einen Raum statt eines Punktes: Der Ort des Effekts ist die Mitte am Boden, der Raum reicht von dort nach vorn zur Kamera und nach hinten.
//   - Alles ist eine reine Funktion der Zeit seit dem Start und sieht bei gleicher saat gleich aus (wie alle Effekte).
//   - Angaben: staerke (1 = normal, 0,4 = leicht, 1,6 = heftig), wind in m/s nach rechts (negativ = nach links), breite und tiefe des Raums in Metern.
//   - Die Schneedecke ist kein Effekt, sondern ein Zustand der Welt: schneedecke(B, 0..1) färbt alles weiß, was nach oben zeigt (Boden, Dächer, Kronen, Zaunlatten, Autodächer).
//     Zusammen mit dem Licht "schnee" (LICHT.schnee in buehne.js) ergibt das die Winterszene. Wächst der Wert über die Zeit, schneit die Welt langsam ein.
import * as THREE from "three";

const PI = Math.PI, TAU = PI * 2;
const M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), Z = new THREE.Vector3(0, 0, 1), Q0 = new THREE.Quaternion();
const mod = (a, n) => ((a % n) + n) % n;
/** Fester Zufallswert 0..1 für das Paar (i, n): gleiche Eingabe, gleicher Wert. */
const wurf = (i, n) => { let h = Math.imul(i * 374761393 + n * 668265263 + 1013904223, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const haufen = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; return m; };

export const WETTER = {
  regen: { name: "Regen", dauer: 1.0, schleife: true, fest: true, text: "Schräge helle Striche fallen schnell durch den ganzen Raum, am Boden springen kleine Ringe auf. <code>staerke</code> von Niesel (0,4) bis Wolkenbruch (1,6), <code>wind</code> neigt die Striche. Passt zum Licht Sturm.",
    bau(g, r, farbe, opt = {}) {
      const U = g.userData, st = opt.staerke ?? 1, n = Math.round(300 * st); U.wind = opt.wind ?? 2.5; U.b = opt.breite ?? 16; U.t = opt.tiefe ?? 10; U.h = 9;
      U.tropfen = haufen(new THREE.BoxGeometry(0.014, 1, 0.014), new THREE.MeshBasicMaterial({ color: farbe ?? 0xd4e4ff, transparent: true, opacity: 0.5, depthWrite: false }), n); g.add(U.tropfen);
      U.d = []; for (let i = 0; i < n; i++) U.d.push({ x: r(), z: r(), p: r(), v: 10 + r() * 4, l: 0.35 + r() * 0.45 });
      U.ringe = haufen(new THREE.RingGeometry(0.8, 1, 14).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xeaf3ff, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }), Math.round(70 * st)); g.add(U.ringe);
      U.perlen = haufen(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: 0xeaf3ff, transparent: true, opacity: 0.7, depthWrite: false }), Math.round(70 * st) * 2); g.add(U.perlen);
    },
    zeige(g, k, t) { const U = g.userData, w = Math.atan2(U.wind, 12); Q.setFromAxisAngle(Z, w);
      U.d.forEach((d, i) => { const fall = (t * d.v + d.p * U.h) % U.h; M.compose(P.set(mod(d.x * U.b + fall * U.wind / d.v, U.b) - U.b / 2, U.h - fall, d.z * U.t - U.t * 0.65), Q, S.set(1, d.l, 1)); U.tropfen.setMatrixAt(i, M); });
      U.tropfen.instanceMatrix.needsUpdate = true;
      // Aufschlag: Ein Ring läuft kurz auseinander, zwei Perlen springen hoch. Jeder Platz wechselt nach jedem Aufschlag den Ort.
      for (let j = 0; j < U.ringe.count; j++) { const per = 0.4 + wurf(j, 0) * 0.35, lauf = t / per + wurf(j, 1), n = Math.floor(lauf), ph = lauf - n, an = ph < 0.6, q = ph / 0.6;
        const x = (wurf(j, n * 2 + 5) - 0.5) * U.b * 0.85, z = wurf(j, n * 2 + 6) * U.t - U.t * 0.65, s = an ? 0.02 + 0.11 * q : 0;
        M.compose(P.set(x, 0.03, z), Q0, S.set(s, 1, s)); U.ringe.setMatrixAt(j, M);
        for (let v = 0; v < 2; v++) { const tt = q * 0.22, vx = (v ? 0.5 : -0.4) + (wurf(j, n + 9 + v) - 0.5) * 0.6, y = 1.5 * tt - 4.9 * tt * tt, p = an && y > 0.004 ? 0.011 : 0; M.compose(P.set(x + vx * tt, 0.03 + Math.max(0, y), z), Q0, S.setScalar(p)); U.perlen.setMatrixAt(j * 2 + v, M); } }
      U.ringe.instanceMatrix.needsUpdate = true; U.perlen.instanceMatrix.needsUpdate = true;
    } },
  wind: { name: "Wind", dauer: 1.0, schleife: true, fest: true, text: "Weiße Windlinien ziehen quer durchs Bild, manche drehen eine Schleife. Dazu wirbeln Blätter und flache Staubstriche über den Boden. In Böen wird alles kurz schneller. <code>links: true</code> dreht die Richtung um.",
    bau(g, r, farbe, opt = {}) {
      const U = g.userData, st = opt.staerke ?? 1; U.st = st; U.b = opt.breite ?? 14; if (opt.links) g.scale.x *= -1;
      U.linien = []; const N = 36;
      for (let i = 0; i < Math.round(7 * st); i++) { const geo = new THREE.BufferGeometry(), idx = [];
        geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); for (let j = 0; j < N; j++) idx.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); geo.setIndex(idx);
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: farbe ?? 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false;
        m.userData = { n: N, y0: 0.5 + r() * 3.6, z: -3.5 + r() * 5, ph: r(), per: (1.5 + r() * 1.2) / Math.sqrt(st), lang: 5 + r() * 3.5, x0: (r() - 0.5) * 6, amp: 0.1 + r() * 0.2, welle: r() * 6, rad: 0.22 + r() * 0.3, wo: 0.45 + r() * 0.3, schleife: r() < 0.6 }; g.add(m); U.linien.push(m); }
      const blatt = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), FARBEN = [0x8fbf3a, 0xd9a520, 0xb5651d, 0x6fa03a, 0xc94f1f], c = new THREE.Color();
      U.blaetter = haufen(new THREE.PlaneGeometry(0.17, 0.09), blatt, Math.round(30 * st)); g.add(U.blaetter);
      U.bd = []; for (let i = 0; i < U.blaetter.count; i++) { U.bd.push({ x: r(), y: 0.15 + r() * r() * 3.2, z: -4 + r() * 6, v: 4.5 + r() * 4.5, f: 1.5 + r() * 2.5, a: r() * TAU, d: [3 + r() * 9, 3 + r() * 9, 2 + r() * 6], s: 0.7 + r() * 0.7 }); U.blaetter.setColorAt(i, c.set(FARBEN[Math.floor(r() * FARBEN.length)])); }
      U.blaetter.instanceColor.needsUpdate = true;
      U.staub = haufen(new THREE.BoxGeometry(1, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }), Math.round(18 * st)); g.add(U.staub);
      U.sd = []; for (let i = 0; i < U.staub.count; i++) U.sd.push({ x: r(), y: 0.06 + r() * 1.4, z: -4 + r() * 6, v: 9 + r() * 6, l: 0.3 + r() * 0.5 });
    },
    zeige(g, k, t) { const U = g.userData, lauf = (t + 0.22 * Math.sin(t * 1.7)) * Math.sqrt(U.st);                    // Böen: Die Zeit läuft mal schneller, mal langsamer
      for (const m of U.linien) { const u = m.userData, q = mod(lauf / u.per + u.ph, 1), kopf = Math.min(1, q * 1.5), ende = Math.max(0, q * 1.5 - 0.5), pos = m.geometry.attributes.position, a = pos.array;
        const ort = (s) => { let x = u.x0 + (s - 0.5) * u.lang, y = u.y0 + u.amp * Math.sin(s * 6 + u.welle); if (u.schleife && s > u.wo && s < u.wo + 0.2) { const w = (s - u.wo) / 0.2 * TAU; x += u.rad * Math.sin(w); y += u.rad * (1 - Math.cos(w)); } return [x, y]; };
        for (let j = 0; j <= u.n; j++) { const f = j / u.n, s = ende + (kopf - ende) * f, [x, y] = ort(s), [x2, y2] = ort(s + 0.004), l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l, ny = (x2 - x) / l, b = 0.035 * Math.sin(PI * f);
          a[j * 6] = x + nx * b; a[j * 6 + 1] = y + ny * b; a[j * 6 + 2] = u.z; a[j * 6 + 3] = x - nx * b; a[j * 6 + 4] = y - ny * b; a[j * 6 + 5] = u.z; }
        pos.needsUpdate = true; m.material.opacity = 0.85 * Math.sin(PI * q) ** 0.6; }
      U.bd.forEach((d, i) => { const y = Math.max(0.05, d.y + 0.4 * Math.sin(lauf * d.f + d.a)); M.compose(P.set(mod(d.x * U.b + lauf * d.v, U.b) - U.b / 2, y, d.z), Q.setFromEuler(E.set(lauf * d.d[0], lauf * d.d[1], lauf * d.d[2])), S.setScalar(d.s)); U.blaetter.setMatrixAt(i, M); });
      U.blaetter.instanceMatrix.needsUpdate = true;
      U.sd.forEach((d, i) => { M.compose(P.set(mod(d.x * U.b + lauf * d.v, U.b) - U.b / 2, d.y, d.z), Q0, S.set(d.l, 1, 1)); U.staub.setMatrixAt(i, M); });
      U.staub.instanceMatrix.needsUpdate = true;
    } },
  schnee: { name: "Schneien", dauer: 1.0, schleife: true, fest: true, text: "Weiße Flocken sinken langsam und pendeln dabei leicht hin und her, vorn große, hinten kleine. <code>staerke</code> von einzelnen Flocken (0,4) bis Schneetreiben (1,6), <code>wind</code> lässt sie treiben. Dazu gehören das Licht Schnee und die Schneedecke.",
    bau(g, r, farbe, opt = {}) {
      const U = g.userData, st = opt.staerke ?? 1, n = Math.round(380 * st); U.wind = opt.wind ?? 0.35; U.b = opt.breite ?? 16; U.t = opt.tiefe ?? 10; U.h = 8;
      U.flocken = haufen(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: farbe ?? 0xffffff, transparent: true, opacity: 0.95, depthWrite: false }), n); g.add(U.flocken);
      U.d = []; for (let i = 0; i < n; i++) U.d.push({ x: r(), z: r(), p: r(), v: 0.8 + r() * 0.9, s: 0.014 + r() * r() * 0.03, a: r() * TAU, f: 0.6 + r() });
    },
    zeige(g, k, t) { const U = g.userData;
      U.d.forEach((d, i) => { const fall = (t * d.v + d.p * U.h) % U.h; M.compose(P.set(mod(d.x * U.b + U.wind * t + 0.3 * Math.sin(t * d.f + d.a), U.b) - U.b / 2, U.h - fall, d.z * U.t - U.t * 0.65 + 0.2 * Math.cos(t * d.f * 0.8 + d.a)), Q0, S.setScalar(d.s)); U.flocken.setMatrixAt(i, M); });
      U.flocken.instanceMatrix.needsUpdate = true;
    } },
};

// ------------------------------------------------------------------ Schneedecke
const BESCHNEIT = new WeakSet();
function beschneie(m, U) {
  if (!m || BESCHNEIT.has(m) || m.userData.keinSchnee || m.transparent || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return;
  BESCHNEIT.add(m); const alt = m.onBeforeCompile, altKey = m.customProgramCacheKey;
  m.onBeforeCompile = (s, renderer) => { alt?.call(m, s, renderer);
    s.uniforms.uSchnee = U.staerke; s.uniforms.uSchneeKante = U.kante; s.uniforms.uSchneeFarbe = U.farbe;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSchneeN;")
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n#ifdef USE_INSTANCING\n\tvSchneeN = mat3( modelMatrix ) * mat3( instanceMatrix ) * objectNormal;\n#else\n\tvSchneeN = mat3( modelMatrix ) * objectNormal;\n#endif");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSchneeN;\nuniform float uSchnee;\nuniform float uSchneeKante;\nuniform vec3 uSchneeFarbe;")
      .replace("#include <color_fragment>", "#include <color_fragment>\n\tdiffuseColor.rgb = mix( diffuseColor.rgb, uSchneeFarbe, smoothstep( uSchneeKante, uSchneeKante + 0.22, normalize( vSchneeN ).y ) * uSchnee );"); };
  m.customProgramCacheKey = () => (altKey ? altKey.call(m) : "") + "|schnee"; m.needsUpdate = true;
}
/**
 * Legt Schnee auf alles, was nach oben zeigt. staerke 0 = kein Schnee, 1 = geschlossene Decke; Werte dazwischen zeigen die Farbe darunter noch durch.
 * wurzel: Gruppe (oder Liste von Gruppen), deren Teile Schnee tragen sollen. Beim ersten Aufruf ohne wurzel ist es die ganze Szene.
 * Nach dem Einsetzen neuer Teile noch einmal mit diesen Teilen als wurzel aufrufen. Flächen mit material.userData.keinSchnee = true bleiben frei.
 * opt.kante: ab welcher Neigung Schnee liegen bleibt (0 = auch an steilen Flächen, 0,8 = nur auf fast ebenen). Standard 0,45.
 */
export function schneedecke(B, staerke = 1, wurzel = null, opt = {}) {
  const neu = !B.schnee, U = B.schnee || (B.schnee = { staerke: { value: 0 }, kante: { value: 0.45 }, farbe: { value: new THREE.Color(0xf1f5ff) } });
  U.staerke.value = Math.min(1, Math.max(0, staerke)); if (opt.kante !== undefined) U.kante.value = opt.kante; if (opt.farbe !== undefined) U.farbe.value.set(opt.farbe);
  for (const w of wurzel ? [wurzel].flat() : neu ? [B.szene] : []) w.traverse((o) => { if (!o.isMesh || o.userData.keinSchnee) return; for (const m of [o.material].flat()) beschneie(m, U); });
  return U;
}
