// Gemeinsame 3D-Bühne für alle Teile der Stil-Bibel (Teil 3: Welt & Licht).
// Prinzip wie bei Rick: echte 3D-Welt, flache gezeichnete Figuren als Bildflächen darin,
// gefilmt von einer frei beweglichen Kamera. Format 9:16.
// Gemessen an Ricks Bildern: Die Welt wird echt beleuchtet, die Figuren fast gar nicht. Ein weißer Kopf bleibt bei Tag,
// Abend und Nacht nahezu gleich hell (Helligkeit 221 bis 249 von 255) und bekommt nur einen leichten Farbstich der Szene.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { figurSVG, handPunkte, armVorn, BODEN, INK } from "../../A_figuren/01_figuren/figur.js";

export { THREE };
export const FORMAT = { b: 1080, h: 1920, fps: 30 };

// ------------------------------------------------------------------ Bühne
export function buehne(ziel, { breite = 405, hoehe = Math.round(breite * FORMAT.h / FORMAT.b) } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(breite, hoehe);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  ziel.appendChild(renderer.domElement);

  const szene = new THREE.Scene();
  szene.fog = new THREE.FogExp2(0xffffff, 0.012);
  const kamera = new THREE.PerspectiveCamera(50, breite / hoehe, 0.05, 400);
  kamera.position.set(0, 1.5, 7);

  // Himmel: ein Shader für alles. Verlauf (oben schon ab 22 Grad Höhe erreicht), heller Dunststreifen am Horizont,
  // Sonne oder Mond als Scheibe mit Schein, weiche Wolken aus Rauschen mit dunkler Unterseite, Sterne. Folgt der Kamera.
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { oben: { value: new THREE.Color() }, horizont: { value: new THREE.Color() }, band: { value: new THREE.Color() }, unten: { value: new THREE.Color() },
      sonneR: { value: new THREE.Vector3(0, 1, 0) }, sonneF: { value: new THREE.Color() }, sonneG: { value: 0.02 }, glut: { value: 0.5 }, scheibe: { value: 1 },
      wolkeHell: { value: new THREE.Color() }, wolkeDunkel: { value: new THREE.Color() }, deckung: { value: 0.4 }, weich: { value: 0.16 }, sterne: { value: 0 }, zeit: { value: 0 } },
    vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 p;
      uniform vec3 oben, horizont, band, unten, sonneR, sonneF, wolkeHell, wolkeDunkel; uniform float sonneG, glut, scheibe, deckung, weich, sterne, zeit;
      float hash(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
      float rausch(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 q){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * rausch(q); q = q * 2.03 + vec2(17.0, 9.0); a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(p);
        vec3 c = mix(horizont, oben, pow(clamp(d.y * 2.6, 0.0, 1.0), 0.45));
        c = mix(band, c, smoothstep(-0.01, 0.13, d.y));
        c = mix(c, unten, smoothstep(0.0, -0.25, d.y));
        float s = max(dot(d, sonneR), 0.0);
        c += sonneF * glut * (pow(s, 6.0) * 0.22 + pow(s, 48.0) * 0.5) * smoothstep(-0.08, 0.05, d.y);
        if (sterne > 0.0 && d.y > 0.03) {
          vec2 g = d.xz / (d.y + 0.4) * 42.0, id = floor(g); float r = hash(id);
          vec2 o = fract(g) - 0.5 - (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.6;
          c += vec3(0.9, 0.95, 1.0) * step(0.965, r) * smoothstep(0.11, 0.0, length(o)) * sterne * (1.2 + 2.2 * hash(id + 1.3)) * smoothstep(0.03, 0.3, d.y) * (0.75 + 0.25 * sin(zeit * 2.0 + r * 40.0));
        }
        c += sonneF * 3.0 * scheibe * smoothstep(cos(sonneG), cos(sonneG * 0.86), dot(d, sonneR));
        if (deckung > 0.0 && d.y > 0.01) {
          vec2 q = d.xz / (d.y + 0.18) * 1.5 + vec2(zeit * 0.012, 3.7);
          float n = fbm(q), n2 = fbm(q + sonneR.xz * 0.25), schw = 0.74 - 0.42 * deckung;
          float w = smoothstep(schw, schw + weich, n) * smoothstep(0.015, 0.14, d.y);
          float li = clamp(0.95 - (n - schw) * 2.2 + (n - n2) * 3.0, 0.0, 1.0);
          c = mix(c, mix(wolkeDunkel, wolkeHell, li) + sonneF * glut * pow(s, 10.0) * 0.25, w * 0.96);
        }
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  szene.add(himmel);
  // Die Umgebung spiegelt sich in glatten Flächen (Lack, Metall, nasse Straße): Sie wird aus genau diesem Himmel berechnet.
  const pmrem = new THREE.PMREMGenerator(renderer), himmelSzene = new THREE.Scene(); himmelSzene.add(new THREE.Mesh(himmel.geometry, himmel.material));
  let umgebung = null;
  const scheibe = new THREE.Object3D(), wolken = new THREE.Group(), wolkenMat = new THREE.MeshBasicMaterial();      // früher eigene Körper, jetzt Teil des Himmels (bleiben für alte Aufrufe da)

  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); szene.add(hemi);
  const sonne = new THREE.DirectionalLight(0xffffff, 1); szene.add(sonne, sonne.target);
  sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = 0.03; sonne.shadow.radius = 3;   // weiche Schattenkante
  Object.assign(sonne.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.5, far: 80 });
  const fuell = new THREE.DirectionalLight(0xffffff, 0); szene.add(fuell);             // zweite Farbe ohne Schatten (Neon)

  const groesse = new THREE.Vector2(breite, hoehe);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(breite, hoehe, { type: THREE.HalfFloatType, samples: 4 }));
  composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(breite, hoehe);
  composer.addPass(new RenderPass(szene, kamera));
  // Bloom erst ab Helligkeit 1,1: Nur echte Lichtquellen strahlen über (Sonne, Mond, Lampen, Feuer), die hellen Figuren nicht.
  const bloom = new UnrealBloomPass(groesse, 0.3, 0.4, 1.1); composer.addPass(bloom);
  const vignette = new ShaderPass({ uniforms: { tDiffuse: { value: null }, staerke: { value: 0.1 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform sampler2D tDiffuse; uniform float staerke; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 q = vUv - 0.5; gl_FragColor = vec4(c.rgb * (1.0 - staerke * 2.4 * dot(q, q)), c.a); }" });
  composer.addPass(vignette);
  composer.addPass(new OutputPass());

  const B = {
    renderer, szene, kamera, composer, bloom, vignette, himmel, scheibe, wolken, wolkenMat, hemi, sonne, fuell, breite, hoehe,
    lampen: [], leuchtend: [], nass: [], figuren: [], welt: null, orte: {}, licht: null, lampenStaerke: 0, figurLeucht: 0.9, figurTon: new THREE.Color(0xffffff),
    /** Zeit für ziehende Wolken und funkelnde Sterne (Sekunden). 0 = Himmel steht still. */
    himmelZeit: 0,
    /** Berechnet die Spiegelung neu. Nötig nach jedem Wechsel der Licht-Stimmung (macht setzeLicht selbst). */
    spiegle(staerke) { umgebung?.dispose(); umgebung = pmrem.fromScene(himmelSzene, 0.04, 0.1, 400); szene.environment = umgebung.texture; szene.environmentIntensity = staerke; },
    render() { himmel.position.copy(kamera.position); himmel.material.uniforms.zeit.value = B.himmelZeit; composer.render(); },
  };
  return B;
}

// ------------------------------------------------------------------ Licht-Stimmungen (Rick: klare Tageszeiten, gesättigt, hoher Kontrast)
// himmel [oben, Horizont, Dunststreifen], nebel = Dichte, hemi [Himmel, Boden, Stärke], sonne [Farbe, Stärke, Richtung],
// gestirn [Farbe, Größe (Winkel in rad), Schein] = Sonne oder Mond am Himmel, wolken [hell, dunkel, Deckung 0..1, Kante (klein = scharf)],
// lampen = Stärke der warmen Lichtquellen in der Welt, spiegel = Stärke der Spiegelungen, nass = Rauheit nasser Flächen (klein = glänzt),
// figur [Eigenhelligkeit, Farbstich]: Die Figur leuchtet fast unabhängig vom Szenenlicht und nimmt nur einen leichten Ton der Szene an.
export const LICHT = {
  mittag: { name: "Mittag", text: "Tiefblauer Himmel mit weichen Wolken, harte klare Schatten. Standard für Außenszenen.",
    himmel: [0x2559bd, 0x7fb4ea, 0xd2e3f4], nebel: 0.010, hemi: [0xd4e6ff, 0x8a9a6a, 0.9], sonne: [0xfff3dc, 3.0, [-6, 10, 7]], gestirn: [0xfff6d8, 0.024, 0.5],
    wolken: [0xffffff, 0xa9b5d9, 0.42, 0.16], sterne: 0, lampen: 0, bloom: 0.12, spiegel: 0.5, nass: 0.9, vignette: 0.07, figur: [0.90, 0xffffff] },
  golden: { name: "Goldene Stunde", text: "Malve oben, Orange am Horizont, tiefe Sonne, lange blauviolette Schatten. Für Auflösung und Schlussbild.",
    himmel: [0x91506e, 0xfb9b84, 0xffc188], nebel: 0.016, hemi: [0x9aa0ff, 0x6a5a8a, 0.7], sonne: [0xffb060, 3.5, [-9, 3.4, 5]], gestirn: [0xfff5d5, 0.05, 1.3],
    wolken: [0xffc9a0, 0x8a5a7a, 0.3, 0.22], sterne: 0, lampen: 0.35, bloom: 0.35, spiegel: 0.45, nass: 0.9, vignette: 0.10, figur: [0.88, 0xffe6c8] },
  nacht: { name: "Nacht", text: "Tiefblau mit hellerem Horizont, Mond und Sterne, dazu warme Lichtquellen als Gegenfarbe. Nasse Straße spiegelt.",
    himmel: [0x142359, 0x264ba1, 0x2c54ac], nebel: 0.020, hemi: [0x5f7ad0, 0x141830, 0.6], sonne: [0x9db6ff, 1.1, [6, 9, 5]], gestirn: [0xd7e4ff, 0.034, 0.4],
    wolken: [0x56689e, 0x18224a, 0.26, 0.2], sterne: 1, lampen: 1, bloom: 0.30, spiegel: 0.3, nass: 0.28, vignette: 0.12, figur: [0.85, 0xeef0ff] },
  neon: { name: "Neon", text: "Magenta gegen Cyan, dunkle Umgebung, starkes Leuchten, spiegelnder Boden. Für Stadt bei Nacht, Spielhalle.",
    himmel: [0x0a0520, 0x3c1466, 0x4a1a78], nebel: 0.022, hemi: [0x7a4ad8, 0x10102c, 0.5], sonne: [0xff4fd8, 1.0, [-5, 6, 6]], fuell: [0x3fe0ff, 1.0, [7, 3, 5]], gestirn: [0x000000, 0.02, 0],
    wolken: [0x3a1a66, 0x120828, 0.2, 0.25], sterne: 0.5, lampen: 1.2, bloom: 0.50, spiegel: 0.35, nass: 0.22, vignette: 0.12, figur: [0.72, 0xc0b8ff] },
  sturm: { name: "Sturm", text: "Geschlossene graublaue Wolkendecke, flaches Licht, dichter Dunst, nasser Boden. Für Gefahr, Krieg, schlechtes Wetter.",
    himmel: [0x596399, 0x9abac4, 0x9abac4], nebel: 0.032, hemi: [0xaeb8c4, 0x50545a, 0.85], sonne: [0xdfe6f0, 0.9, [3, 9, 6]], gestirn: [0x000000, 0.02, 0],
    wolken: [0xd4e0f6, 0x4a5570, 0.9, 0.3], sterne: 0, lampen: 0.5, bloom: 0.15, spiegel: 0.4, nass: 0.35, vignette: 0.10, figur: [0.85, 0xe8ecf2] },
  schnee: { name: "Schnee", text: "Helle, geschlossene Wolkendecke, weiches kühles Licht von überall, blasse blaue Schatten, heller Dunst. Gehört zur Schneedecke und zum Schneien. Warme Lampen wirken als Gegenfarbe.",
    himmel: [0x8a9dc0, 0xd3deec, 0xe6edf6], nebel: 0.017, hemi: [0xeaf1ff, 0xc4d0e6, 1.2], sonne: [0xf3f6ff, 1.25, [-5, 9, 6]], gestirn: [0x000000, 0.02, 0],
    wolken: [0xffffff, 0xa4b1ca, 0.95, 0.32], sterne: 0, lampen: 0.45, bloom: 0.2, spiegel: 0.3, nass: 0.7, vignette: 0.08, figur: [0.9, 0xf0f5ff] },
};

export function setzeLicht(B, name) {
  const L = LICHT[name], u = B.himmel.material.uniforms; B.licht = name;
  u.oben.value.set(L.himmel[0]); u.horizont.value.set(L.himmel[1]); u.band.value.set(L.himmel[2]); u.unten.value.set(L.hemi[1]);
  u.sonneR.value.set(...L.sonne[2]).normalize(); u.sonneF.value.set(L.gestirn[0]); u.sonneG.value = L.gestirn[1]; u.glut.value = L.gestirn[2]; u.scheibe.value = L.gestirn[0] ? 1 : 0;
  u.wolkeHell.value.set(L.wolken[0]); u.wolkeDunkel.value.set(L.wolken[1]); u.deckung.value = L.wolken[2]; u.weich.value = L.wolken[3]; u.sterne.value = L.sterne;
  B.szene.fog.color.set(L.himmel[2]); B.szene.fog.density = L.nebel;
  B.hemi.color.set(L.hemi[0]); B.hemi.groundColor.set(L.hemi[1]); B.hemi.intensity = L.hemi[2];
  B.sonne.color.set(L.sonne[0]); B.sonne.intensity = L.sonne[1]; B.sonne.position.set(...L.sonne[2]).normalize().multiplyScalar(30);
  B.fuell.intensity = L.fuell ? L.fuell[1] : 0; if (L.fuell) { B.fuell.color.set(L.fuell[0]); B.fuell.position.set(...L.fuell[2]); }
  B.bloom.strength = L.bloom; B.vignette.uniforms.staerke.value = L.vignette;
  B.lampenStaerke = L.lampen; B.figurLeucht = L.figur[0]; B.figurTon.set(L.figur[1]);
  for (const l of B.lampen) l.intensity = l.userData.basis * Math.max(L.lampen, l.userData.immer || 0);
  for (const m of B.leuchtend) m.emissiveIntensity = m.userData.basis * Math.max(L.lampen, m.userData.immer || 0);
  for (const m of B.nass) m.roughness = L.nass;
  for (const f of B.figuren) { f.mesh.material.emissiveIntensity = L.figur[0]; f.mesh.material.emissive.copy(B.figurTon); }
  B.spiegle(L.spiegel);
}

// ------------------------------------------------------------------ Figur als Bildfläche
const RAND = 430, OBEN = 80, PXW = RAND * 2, PXH = BODEN + OBEN + 45;
export const MASS = 1.8 / (BODEN + OBEN);            // Figur ist 1,8 Einheiten hoch (1 Einheit = 1 m)

let fleckBild = null;
function fleckTextur() {
  if (fleckBild) return fleckBild;
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), v = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  v.addColorStop(0, "rgba(0,0,0,1)"); v.addColorStop(0.55, "rgba(0,0,0,0.55)"); v.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = v; x.fillRect(0, 0, 64, 64);
  return (fleckBild = new THREE.CanvasTexture(c));
}
/**
 * Flache Bildfläche mit Figur in der 3D-Welt. bild: Zeichner, der wie figurSVG(opt, { rand, oben }) ein SVG liefert.
 * Damit stehen auch Tiere auf der Bühne: figur3d(B, { bild: katzeSVG }). Sie halten nichts in der Hand.
 */
export function figur3d(B, { schaerfe = 0.75, bild = figurSVG } = {}) {
  const tier = bild !== figurSVG;
  const c = document.createElement("canvas"); c.width = Math.round(PXW * schaerfe); c.height = Math.round(PXH * schaerfe);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  // Nur rund 15 % der Helligkeit kommen vom Szenenlicht (color), der Rest ist Eigenhelligkeit (emissive) mit dem Farbstich der Stimmung.
  const mat = new THREE.MeshLambertMaterial({ map: tex, color: 0x6e6e6e, alphaTest: 0.5, side: THREE.DoubleSide, emissive: B.figurTon.clone(), emissiveMap: tex, emissiveIntensity: B.figurLeucht });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PXW * MASS, PXH * MASS), mat);
  mesh.geometry.translate(0, (BODEN - (PXH / 2 - OBEN)) * MASS, 0);                      // Fußpunkt = Ursprung
  mesh.receiveShadow = true; mesh.rotation.order = "YXZ";
  // Den Schatten wirft eine zweite, unsichtbare Fläche, die immer senkrecht steht: Die sichtbare Figur kippt zur Kamera (siehe zuKamera),
  // ihr Schatten auf dem Boden bleibt trotzdem der einer stehenden Figur.
  const schatten = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); schatten.castShadow = true;
  schatten.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }); mesh.add(schatten);   // Schatten in Figurform
  B.szene.add(mesh);
  // Weicher dunkler Fleck unter den Füßen: hält die Figur auch dort am Boden, wo kein Sonnenschatten fällt (Nacht, Innenraum)
  const fleck = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), new THREE.MeshBasicMaterial({ map: fleckTextur(), transparent: true, depthWrite: false, opacity: 0.38, fog: false }));
  fleck.rotation.x = -Math.PI / 2; fleck.position.y = 0.012; fleck.renderOrder = 1; mesh.add(fleck);
  let laedt = false, wartet = null, pose = null, letztes = null;
  // Das Bild der Figur braucht ein bis zwei Bilder, bis es gezeichnet ist. Was sie in der Hand hält, wird deshalb
  // erst im selben Moment nachgeführt, in dem das neue Bild erscheint. Sonst läuft das Objekt der Hand voraus.
  const male = (auftrag) => {
    if (laedt) { wartet = auftrag; return; }
    laedt = true;
    const img = new Image(), url = URL.createObjectURL(new Blob([auftrag.svg], { type: "image/svg+xml" }));
    img.onload = () => {
      const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); tex.needsUpdate = true; laedt = false; if (auftrag.ort) mesh.position.set(...auftrag.ort); F.fuehre(auftrag.pose, auftrag.winkel, auftrag.frei); F.gezeigt = auftrag;
      if (wartet) { const s = wartet; wartet = null; male(s); }
    };
    img.src = url;
  };
  const handMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(INK).multiplyScalar(0.155), emissive: INK, emissiveIntensity: 0.3 });
  const handScheibe = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(28 * MASS, 20), handMat); m.visible = false; mesh.add(m); return m; };
  const F = {
    mesh, fleck, schatten, liegt: false,
    /** opt wie bei figur(): { pose, gesicht, kleidung, frisur, blinzeln } */
    zeichne(opt) { pose = tier ? null : opt.pose || null; letztes = bild({ ...opt, schatten: false }, { rand: RAND, oben: OBEN }); male({ svg: letztes, pose, winkel: opt.winkel || null, frei: opt.frei || null, marke: opt.marke ?? null, ort: opt.ort || null }); },
    /** zeichne({ ort: [x, y, z] }): Standort, der zu dieser Pose gehört. Er wird erst gesetzt, wenn das Bild der Pose erscheint: So ruckelt nichts, wenn Pose und Ort sich gegenseitig ausgleichen. */
    /** true, wenn das zuletzt verlangte Bild der Figur auch zu sehen ist (für Standbilder: erst dann ist das Fenster fertig) */
    get ruhig() { return letztes === null || F.gezeigt?.svg === letztes; },
    /** Zuletzt wirklich gezeigter Stand { pose, winkel }: passt immer zum sichtbaren Bild */
    gezeigt: null,
    /** Punkt in Figur-Koordinaten -> Weltkoordinaten (vor = Abstand vor der Bildfläche) */
    punkt(x, y, vor = 0.03) { return mesh.localToWorld(new THREE.Vector3(x * MASS, (BODEN - y) * MASS, vor)); },
    /** Greifpunkt der Hand ("L" oder "R") in Weltkoordinaten */
    hand(seite, p = pose) { const h = handPunkte(p || undefined)[seite]; mesh.updateMatrixWorld(); return F.punkt(h[0], h[1]); },
    /**
     * Hängt ein 3D-Objekt an die Hand. Es bleibt in jeder Pose am Greifpunkt und folgt der Armrichtung.
     * dreh = zusätzliche Drehung (rad), hinten = Objekt liegt hinter der Figur (die Hand greift sichtbar davor).
     */
    /**
     * Neu: vorn = Objekt liegt VOR der Figur, die Hand wird darüber noch einmal gezeichnet (sie umgreift es sichtbar).
     * In der Seitenansicht gilt das nur für die kameranahe Hand. In der fernen Hand (Arm hinter dem Körper) rutscht das Objekt von selbst hinter die Figur.
     * zweit = auch die andere Hand greift an dieses Objekt. tiefe = halbe Dicke des Objekts.
     * Die Richtung des Objekts kommt aus zeichne({ winkel: { R: Grad } }): 0 = Arbeitsende (+Y des Objekts) zeigt nach oben, 90 = nach rechts.
     * Ohne Winkel gilt wie bisher: aufrecht (folgt = false) oder als Verlängerung des Arms (folgt = true).
     * kipp = Grundneigung aus der Bildebene in Grad (+ = Arbeitsende von der Kamera weg). Eine Pose mit kipp überschreibt sie: So kippt der Becher beim Trinken zu uns.
     * versatz = Objekt sitzt um so viele Meter in Richtung Arbeitsende neben der Hand (Ball liegt auf der Hand).
     * zeichne({ frei: { R: { pos: [x, y], dreh } } }): Objekt hat die Hand verlassen und liegt an diesem Punkt (Figur-Koordinaten).
     */
    halte(seite, obj, { dreh = 0, hinten = true, folgt = true, vorn = false, zweit = false, tiefe = 0.03, versatz = 0, kipp = 0 } = {}) {
      F.loslassen(seite); mesh.add(obj); obj.userData.seite?.(seite); obj.userData.halt = { seite, dreh, hinten: vorn ? false : hinten, folgt, vorn, zweit, tiefe, versatz, kipp }; F.inHand[seite] = obj; F.fuehre(); return obj; },
    /** Punkt der Welt -> Figur-Koordinaten [x, y]. Damit greift die Hand genau an ein Objekt, das in der Welt steht. */
    zuFigur(v) { mesh.updateMatrixWorld(); const l = mesh.worldToLocal(v.clone()); return [l.x / MASS, BODEN - l.y / MASS]; },
    loslassen(seite) { const o = F.inHand[seite]; if (o) { mesh.remove(o); F.inHand[seite] = null; } for (const m of Object.values(F.haende)) if (m) m.visible = false; return o; },
    inHand: { L: null, R: null }, haende: { L: null, R: null },
    fuehre(p = pose, winkel = null, frei = null) {
      const h = handPunkte(p || undefined); let zeigL = false, zeigR = false;
      // Seitenansicht: Was die ferne Hand trägt, liegt HINTER dem Körper, was die nahe Hand trägt, davor. Maßgeblich ist, ob die Pose den Arm vor den Körper legt (armLVorn / armRVorn).
      const seitlich = Math.abs(p?.blick || 0) > 0.3, av = p ? armVorn(p) : { L: true, R: true };
      for (const s of ["L", "R"]) { const o = F.inHand[s]; if (!o) continue; const a = o.userData.halt, sch = h["schulter" + s], hd = h[s], w = winkel?.[s];
        const dahinter = a.vorn && !a.zweit && seitlich && !av[s], vorZ = a.vorn ? 0.02 + a.tiefe : a.hinten ? -0.05 : 0.05;
        const z = dahinter ? -(0.03 + a.tiefe) : vorZ; a.dahinter = dahinter;
        o.position.set(hd[0] * MASS, (BODEN - hd[1]) * MASS, z);
        o.rotation.z = w !== undefined && w !== null ? -w * Math.PI / 180 : a.dreh + (a.folgt ? Math.atan2(-(hd[0] - sch[0]), -(hd[1] - sch[1])) : 0);
        o.userData.kippe?.(p?.kipp ?? a.kipp);                                   // aus der Bildebene neigen: Pose (kipp) vor Grundhaltung des Objekts
        if (a.versatz) { o.position.x -= Math.sin(o.rotation.z) * a.versatz; o.position.y += Math.cos(o.rotation.z) * a.versatz; }
        const fr = frei?.[s]; if (fr) { o.position.set(fr.pos[0] * MASS, (BODEN - fr.pos[1]) * MASS, vorZ); o.rotation.z = -(fr.dreh || 0) * Math.PI / 180; continue; }
        if (a.vorn && !dahinter) { if (s === "L" || a.zweit) zeigL = true; if (s === "R" || a.zweit) zeigR = true; a.vorZ = z + a.tiefe + 0.012; }
      }
      handMat.emissiveIntensity = Math.max(0.12, mat.emissiveIntensity);
      for (const [s, an] of [["L", zeigL], ["R", zeigR]]) {
        if (!an) { if (F.haende[s]) F.haende[s].visible = false; continue; }
        const m = (F.haende[s] ||= handScheibe()), o = F.inHand[s] || F.inHand[s === "L" ? "R" : "L"];
        m.visible = true; m.position.set(h[s][0] * MASS, (BODEN - h[s][1]) * MASS, o.userData.halt.vorZ);
      }
    },
    /** Bildfläche dreht sich um die Hochachse zur Kamera (Figuren drehen sich nie in 3D) */
    /**
     * Wie bei Rick zeigt die Figur immer ganz zur Kamera: Schaut die Kamera von oben, kippt die Fläche nach hinten (bis 55 Grad),
     * der Kopf bleibt rund statt flach zu werden. Die Füße bleiben am Boden, der Schatten bleibt aufrecht.
     * F.liegt = true: Figur liegt flach auf dem Boden, Kopf zeigt bei mesh.rotation.y = 0 von der Kamera weg in die Tiefe (für die Draufsicht auf Gefallene).
     */
    zuKamera(kamera, kippen = true) {
      const dx = kamera.position.x - mesh.position.x, dz = kamera.position.z - mesh.position.z;
      if (!F.liegt) mesh.rotation.y = Math.atan2(dx, dz);          // Liegende drehen sich nicht mit: Ihre Richtung am Boden (mesh.rotation.y) legt die Szene fest
      const hoch = Math.atan2(kamera.position.y - (mesh.position.y + 0.9), Math.hypot(dx, dz));
      const a = F.liegt ? -Math.PI / 2 : kippen ? -Math.max(-0.3, Math.min(0.96, hoch)) : 0;
      mesh.rotation.x = a; schatten.rotation.x = -a; fleck.rotation.x = -Math.PI / 2 - a; schatten.visible = fleck.visible = !F.liegt;
    },
    entferne() { B.szene.remove(mesh); B.figuren.splice(B.figuren.indexOf(F), 1); tex.dispose(); mat.dispose(); mesh.geometry.dispose(); },
  };
  B.figuren.push(F);
  return F;
}

// ------------------------------------------------------------------ Bausteine für Welten
const stoff = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.9, ...o });
export function kasten(g, [b, h, t], [x, y, z], farbe, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), farbe.isMaterial ? farbe : stoff(farbe, o.mat));
  m.position.set(x, y + h / 2, z); m.castShadow = o.schatten !== false; m.receiveShadow = true; if (o.drehY) m.rotation.y = o.drehY; g.add(m); return m;
}
export function zylinder(g, [r1, r2, h, n = 16], [x, y, z], farbe, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), farbe.isMaterial ? farbe : stoff(farbe, o.mat));
  m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
export function kugel(g, r, [x, y, z], farbe, o = {}) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, o.fein ?? 1), farbe.isMaterial ? farbe : stoff(farbe, { flatShading: true, ...o.mat }));
  m.position.set(x, y, z); m.castShadow = o.schatten !== false; m.receiveShadow = true; if (o.skala) m.scale.set(...o.skala); g.add(m); return m;
}
export function boden(g, farbe, groesse = 120, y = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(groesse, groesse), stoff(farbe)); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); return m;
}
/** Warme Lichtquelle: Punktlicht plus leuchtende Kugel (wird vom Bloom überstrahlt). Stärke folgt der Licht-Stimmung. */
export function lampe(B, g, [x, y, z], { farbe = 0xffb45a, staerke = 26, weite = 11, immer = 0, r = 0.11 } = {}) {
  const l = new THREE.PointLight(farbe, 0, weite, 1.6); l.position.set(x, y, z); l.userData = { basis: staerke, immer }; g.add(l); B.lampen.push(l);
  const k = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: farbe, emissiveIntensity: 0 }));
  k.material.userData = { basis: 3, immer }; k.position.set(x, y, z); g.add(k); B.leuchtend.push(k.material);
  return l;
}
/** Beschriftete Fläche. Diegetischer Text ersetzt Grafik-Einblendungen. */
export function textTextur(text, { b = 512, h = 256, bg = "#f4e9c8", fg = "#2a1d18", rand = "#2a1d18", schrift = "900 92px 'Arial Black', Impact, sans-serif", zeilen = null } = {}) {
  const c = document.createElement("canvas"); c.width = b; c.height = h; const x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, b, h);
  if (rand) { x.strokeStyle = rand; x.lineWidth = 18; x.strokeRect(9, 9, b - 18, h - 18); }
  x.fillStyle = fg; x.font = schrift; x.textAlign = "center"; x.textBaseline = "middle";
  const z = zeilen || text.split("\n"), px = parseInt(schrift.match(/(\d+)px/)[1]);
  z.forEach((t, i) => { let s = 1; const w = x.measureText(t).width; if (w > b - 60) s = (b - 60) / w; x.save(); x.translate(b / 2, h / 2 + (i - (z.length - 1) / 2) * px * 1.05); x.scale(s, 1); x.fillText(t, 0, 4); x.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function schild(g, text, [x, y, z], { b = 1.4, h = 0.7, pfahl = true, drehY = 0, ...tex } = {}) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = drehY; g.add(gr);
  if (pfahl) zylinder(gr, [0.04, 0.04, y, 8], [0, 0, -0.03], 0x6a6f78);
  const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, 0.05), [0, 0, 0, 0, 0, 0].map((_, i) => i === 4 ? new THREE.MeshStandardMaterial({ map: textTextur(text, { b: 512, h: Math.round(512 * h / b), ...tex }), roughness: 0.8 }) : stoff(0x4a4038)));
  m.position.set(0, y + (pfahl ? 0 : 0), 0); m.castShadow = true; gr.add(m); return gr;
}
function fassade(farbe, spalten, reihen, licht = "#ffd27a") {
  const c = document.createElement("canvas"), e = document.createElement("canvas"); c.width = e.width = 256; c.height = e.height = 256;
  const x = c.getContext("2d"), y = e.getContext("2d");
  x.fillStyle = farbe; x.fillRect(0, 0, 256, 256); y.fillStyle = "#000"; y.fillRect(0, 0, 256, 256);
  const fb = 256 / spalten, fh = 256 / reihen;
  for (let i = 0; i < spalten; i++) for (let j = 0; j < reihen; j++) {
    const an = (i * 7 + j * 13) % 5 < 3;
    x.fillStyle = "#1c2836"; x.fillRect(i * fb + fb * 0.22, j * fh + fh * 0.2, fb * 0.56, fh * 0.55);
    x.fillStyle = "rgba(160,200,235,.55)"; x.fillRect(i * fb + fb * 0.22, j * fh + fh * 0.2, fb * 0.56, fh * 0.2);
    if (an) { y.fillStyle = licht; y.fillRect(i * fb + fb * 0.22, j * fh + fh * 0.2, fb * 0.56, fh * 0.55); }
  }
  const t = new THREE.CanvasTexture(c), u = new THREE.CanvasTexture(e); t.colorSpace = u.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, emissiveMap: u, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.85 });
}
function haus(B, g, [b, h, t], [x, z], farbe, sp, rh) {
  const m = fassade(farbe, sp, rh); m.userData = { basis: 1.3 }; B.leuchtend.push(m);
  kasten(g, [b, h, t], [x, 0, z], m); kasten(g, [b + 0.3, 0.25, t + 0.3], [x, h, z], 0x3a3f4a);
}
function baum(g, [x, z], s = 1, farbe = 0x3f8f3a) {
  zylinder(g, [0.14 * s, 0.2 * s, 1.5 * s, 8], [x, 0, z], 0x6a4a30);
  [[0, 2.2, 0, 1.0], [0.6, 1.9, 0.2, 0.7], [-0.6, 1.95, -0.1, 0.75], [0.1, 2.8, -0.2, 0.7]].forEach(([a, b, c, r], i) =>
    kugel(g, r * s, [x + a * s, b * s, z + c * s], i % 2 ? farbe : new THREE.Color(farbe).multiplyScalar(0.85).getHex()));
}
function laterne(B, g, [x, z], seite = 1) {
  zylinder(g, [0.05, 0.07, 3.6, 8], [x, 0, z], 0x2c3038); kasten(g, [0.9, 0.06, 0.06], [x + seite * 0.42, 3.55, z], 0x2c3038);
  lampe(B, g, [x + seite * 0.85, 3.45, z], { staerke: 16, weite: 12 });
}
function auto(g, [x, z], farbe = 0xc22a2a, drehY = 0) {
  const a = new THREE.Group(); a.position.set(x, 0, z); a.rotation.y = drehY; g.add(a);
  kasten(a, [3.6, 0.55, 1.6], [0, 0.32, 0], farbe, { mat: { roughness: 0.35, metalness: 0.3 } });
  kasten(a, [1.9, 0.5, 1.4], [-0.15, 0.87, 0], 0x1c2530, { mat: { roughness: 0.2 } });
  kasten(a, [3.62, 0.08, 0.3], [0, 0.6, 0], 0x1a1a1a, { schatten: false });
  for (const [wx, wz] of [[-1.15, 0.78], [1.15, 0.78], [-1.15, -0.78], [1.15, -0.78]]) { const w = zylinder(a, [0.34, 0.34, 0.24, 16], [wx, 0, wz], 0x16161a); w.rotation.x = Math.PI / 2; w.position.y = 0.34; }
  return a;
}
function weltUV(mesh, sx = 8, sy = 6) {                    // Textur an Weltkoordinaten ausrichten (Erdschichten laufen durch)
  const p = mesh.geometry.attributes.position, uv = mesh.geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + mesh.position.x) / sx, (p.getY(i) + mesh.position.y + 6) / sy);
  uv.needsUpdate = true;
}

// ------------------------------------------------------------------ Welten (Bausätze aus einfacher Geometrie, kräftige Farben)
export const WELT = {
  strasse: { name: "Straße", text: "Stadt mit Gehweg, Fahrbahn, Häuserzeile, Schild und Auto.", bau(B, g) {
    B.nass.push(boden(g, 0x4b4e57).material);                 // Fahrbahn glänzt bei Nacht, Neon und Sturm
    kasten(g, [60, 0.04, 9.6], [0, 0, -2.9], 0xc9c7c0, { schatten: false }); kasten(g, [60, 0.1, 0.18], [0, 0, 1.95], 0x9c9a94, { schatten: false });
    for (let i = -6; i <= 6; i++) kasten(g, [1.6, 0.012, 0.14], [i * 4, 0, 4.4], 0xf2f2ee, { schatten: false });
    [[5.5, 5.2, 6, -9, "#2fa89a", 5, 5], [4.5, 6.8, 6, -3.4, "#b5553c", 4, 6], [6, 4.4, 6, 2.6, "#e6d3a8", 5, 4], [5, 7.6, 6, 8.6, "#6f86a8", 4, 7], [6, 5.6, 6, -15.5, "#d9a441", 5, 5], [6, 6.2, 6, 14.6, "#8c6fb0", 5, 6]]
      .forEach(([b, h, t, x, f, sp, rh]) => haus(B, g, [b, h, t], [x, -10.6], f, sp, rh));
    [[-14, 22], [-4, 30], [9, 26], [19, 34]].forEach(([x, h]) => kasten(g, [5, h, 5], [x, 0, -34], 0x7d8ca6, { schatten: false }));
    laterne(B, g, [-4.6, -3.2]); laterne(B, g, [4.8, -3.2], -1);
    const s = new THREE.Group(); s.position.set(-2.7, 0, -1.6); g.add(s);
    zylinder(s, [0.04, 0.04, 2.4, 8], [0, 0, 0], 0x8a8f98);
    const st = zylinder(s, [0.42, 0.42, 0.05, 8], [0, 2.4, 0.03], new THREE.MeshStandardMaterial({ map: textTextur("STOP", { b: 256, h: 256, bg: "#c8202a", fg: "#ffffff", rand: "#ffffff", schrift: "900 84px 'Arial Black', Impact, sans-serif" }), roughness: 0.6 }));
    st.rotation.x = Math.PI / 2; st.rotation.y = Math.PI / 8;
    auto(g, [5.4, 3.1], 0xc22a2a); auto(g, [-7.5, 5.6], 0xe2b62e, Math.PI);
    zylinder(g, [0.03, 0.16, 0.5, 12], [1.2, 0, 1.5], 0xe8641e); baum(g, [-8.3, -5.6], 1.3); baum(g, [9, -5.7], 1.2); baum(g, [-12.5, -6.2], 1.1);
    B.orte = { mitte: [0, 0, 0], links: [-1.7, 0, -0.5], rechts: [1.8, 0, -0.4], hero: [0.9, 0, 0.9], blick: [0, 1.1, 0], weg: [-4.2, 4.2, 0.2] };
  } },
  wiese: { name: "Landstraße", text: "Wiese mit Landstraße, Bäumen, Zaun und Hügeln.", bau(B, g) {
    boden(g, 0x5fae3f);
    kasten(g, [80, 0.02, 3.2], [0, 0, 3.4], 0x5a5c62, { schatten: false }); kasten(g, [80, 0.025, 0.1], [0, 0, 3.4], 0xf0f0ea, { schatten: false });
    [[-5, -3, 1.3], [4.5, -4.5, 1.6], [-11, -7, 1.8], [10, -2.5, 1.1], [15, -9, 2], [-17, -3, 1.5], [0.5, -12, 2.2]].forEach(([x, z, s]) => baum(g, [x, z], s));
    for (let i = -14; i <= 14; i++) { kasten(g, [0.1, 0.9, 0.1], [i * 1.6, 0, -1.9], 0x8a6a48); }
    kasten(g, [46, 0.08, 0.06], [0, 0.7, -1.9], 0x8a6a48); kasten(g, [46, 0.08, 0.06], [0, 0.4, -1.9], 0x8a6a48);
    [[-30, -55, 26], [10, -70, 34], [48, -50, 22]].forEach(([x, z, r]) => kugel(g, r, [x, -r * 0.55, z], 0x4f9a3a, { fein: 2, schatten: false, mat: { flatShading: false } }));
    schild(g, "KEIN\nDURCHGANG", [2.6, 1.5, -1.3], { b: 1.3, h: 0.8, bg: "#f4e9c8", schrift: "900 70px 'Arial Black', Impact, sans-serif" });
    // Lagerfeuer als warme Lichtquelle für Nacht und Abend
    for (let i = 0; i < 5; i++) { const a = i * 1.257; kasten(g, [0.5, 0.08, 0.08], [-2.6 + Math.cos(a) * 0.12, 0.02, 1.2 + Math.sin(a) * 0.12], 0x4a3020, { drehY: a }); }
    lampe(B, g, [-2.6, 0.3, 1.2], { farbe: 0xff8a2a, staerke: 12, weite: 9, r: 0.16 });
    B.orte = { mitte: [0, 0, 0], links: [-1.7, 0, -0.4], rechts: [1.8, 0, -0.3], hero: [0.9, 0, 0.9], blick: [0, 1.1, 0], weg: [-4.2, 4.2, 0.4] };
  } },
  raum: { name: "Innenraum", text: "Büro mit Fenster, Tür, Schreibtisch, Hängelampe und Wandschild.", bau(B, g) {
    boden(g, 0x4b4e57); kasten(g, [12, 0.04, 9], [0, 0, -0.5], 0x9a6a44, { schatten: false });
    const wand = 0xd8cdb4, W = { schatten: false };
    kasten(g, [3.2, 4.4, 0.2], [-4.4, 0, -5], wand, W); kasten(g, [5.4, 4.4, 0.2], [3.3, 0, -5], wand, W);
    kasten(g, [3.4, 1.0, 0.2], [-1.1, 0, -5], wand, W); kasten(g, [3.4, 1.2, 0.2], [-1.1, 3.2, -5], wand, W);
    kasten(g, [0.2, 4.4, 9], [-6, 0, -0.5], 0xcfc3a8, W); kasten(g, [0.2, 4.4, 9], [6, 0, -0.5], 0xcfc3a8, W);
    kasten(g, [12.4, 0.2, 9.4], [0, 4.4, -0.5], 0x8c8474, W);
    kasten(g, [3.4, 0.08, 0.3], [-1.1, 1.0, -4.9], 0x7a5a3a, W); kasten(g, [0.08, 2.2, 0.12], [-1.1, 1.0, -4.95], 0x7a5a3a, W);
    kasten(g, [1.3, 2.5, 0.1], [4.2, 0, -4.88], 0x7a4a2c, W); kugel(g, 0.06, [3.75, 1.2, -4.8], 0xd9b24a, { fein: 2 });
    kasten(g, [2.4, 0.1, 1.1], [-3.4, 0.9, -3.2], 0x7a5230);
    for (const [x, z] of [[-4.5, -3.65], [-2.3, -3.65], [-4.5, -2.75], [-2.3, -2.75]]) kasten(g, [0.1, 0.9, 0.1], [x, 0, z], 0x5a3c22);
    kasten(g, [0.7, 0.5, 0.05], [-3.4, 1.0, -3.3], 0x20242c); kasten(g, [1.2, 3.0, 0.5], [5.2, 0, -2.2], 0x6a4a30);
    for (let i = 0; i < 4; i++) kasten(g, [1.0, 0.5, 0.36], [5.2, 0.15 + i * 0.7, -2.2], [0x3d7ab0, 0xb04a3d, 0x4aa06a, 0xd9a441][i]);
    zylinder(g, [0.012, 0.012, 1.2, 6], [0, 3.2, -1.6], 0x222222); zylinder(g, [0.1, 0.34, 0.26, 16], [0, 2.95, -1.6], 0x2c6a5a);
    lampe(B, g, [0, 2.9, -1.6], { staerke: 14, weite: 12, immer: 0.55 });
    const t = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshStandardMaterial({ map: textTextur("TAGE OHNE\nPANNE: 0", { b: 512, h: 256, bg: "#fff8e2", schrift: "900 78px 'Arial Black', Impact, sans-serif" }), roughness: 0.8 }));
    t.position.set(1.6, 2.4, -4.88); g.add(t);
    B.orte = { mitte: [0, 0, -0.6], links: [-1.7, 0, -1.2], rechts: [1.8, 0, -1.0], hero: [0.9, 0, 0.2], blick: [0, 1.1, -0.6], weg: [-3.6, 3.6, -0.3] };
  } },
  schnitt: { name: "Schnittansicht", text: "Aufgeschnittener Boden mit Erdschichten und einem Raum darunter. Ricks Mittel, um Verborgenes zu erklären.", bau(B, g) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d");
    [["#3b2a1e", 0, 80], ["#6b4a2f", 80, 110], ["#8a6a42", 190, 90], ["#5e5a57", 280, 232]].forEach(([f, y, h]) => { x.fillStyle = f; x.fillRect(0, y, 512, h); });
    for (let i = 0; i < 260; i++) { const px = (i * 97) % 512, py = (i * 61 + (i * i) % 37) % 512; x.fillStyle = py > 280 ? "rgba(140,138,134,.8)" : "rgba(40,26,16,.5)"; x.beginPath(); x.ellipse(px, py, 3 + (i % 5), 2 + (i % 3), 0, 0, 7); x.fill(); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
    const erde = new THREE.MeshStandardMaterial({ map: tex, roughness: 1 });
    const gras = kasten(g, [40, 0.3, 30], [0, -0.3, -14], 0x5fae3f); gras.castShadow = true;
    for (const [b, h, xx, yy] of [[17.5, 15.7, -11.25, -16], [17.5, 15.7, 11.25, -16], [5, 1.9, 0, -2.2], [5, 11.4, 0, -16]]) weltUV(kasten(g, [b, h, 30], [xx, yy, -14], erde));
    kasten(g, [5, 2.4, 0.2], [0, -4.6, -3.2], 0x8f9499, { schatten: false }); kasten(g, [5, 0.05, 4.2], [0, -4.6, -1.1], 0x70757b, { schatten: false });
    kasten(g, [1.0, 0.9, 0.8], [1.7, -4.55, -2.4], 0x4c5560, { mat: { metalness: 0.5, roughness: 0.4 } }); kugel(g, 0.1, [1.7, -4.05, -1.95], 0xd9b24a, { fein: 2 });
    for (let i = 0; i < 6; i++) kasten(g, [0.34, 0.12, 0.16], [-1.7 + (i % 3) * 0.37, -4.55 + Math.floor(i / 3) * 0.13, -2.3], 0xe2b62e, { mat: { metalness: 0.7, roughness: 0.3 } });
    lampe(B, g, [0, -2.5, -1.4], { staerke: 9, weite: 8, immer: 1 });
    zylinder(g, [0.5, 0.5, 2.0, 12], [-1.6, -2.2, -1.2], 0x2a1d18, { mat: { roughness: 1 } });       // Schacht nach oben
    baum(g, [-4.5, -4], 1.3); baum(g, [5, -6], 1.6); haus(B, g, [4, 3.4, 3.6], [3.6, -9], "#e6d3a8", 3, 3);
    B.orte = { mitte: [0.3, 0, -1.8], links: [-1.4, 0, -2.2], rechts: [2.0, 0, -2.4], hero: [0, -4.55, -1.6], unten: [0.2, -4.55, -1.3], blick: [0, -1.9, -1], weg: [-3.5, 3.5, -1.8] };
  } },
};

/** Stellt eine Welt auf die Bühne. Einmal gebaute Welten bleiben erhalten und werden nur ein- und ausgeblendet. */
export function baueWelt(B, name) {
  B.cache ??= {};
  if (B.welt) B.welt.visible = false;
  if (!B.cache[name]) {
    const g = new THREE.Group(); g.name = name; B.szene.add(g);
    B.lampen = []; B.leuchtend = []; B.nass = []; B.orte = {};
    WELT[name].bau(B, g);
    B.cache[name] = { g, lampen: B.lampen, leuchtend: B.leuchtend, nass: B.nass, orte: B.orte };
  }
  const c = B.cache[name];
  B.welt = c.g; B.welt.visible = true; B.lampen = c.lampen; B.leuchtend = c.leuchtend; B.nass = c.nass || []; B.orte = c.orte; B.weltName = name;
  if (B.licht) setzeLicht(B, B.licht);
  return B.welt;
}
