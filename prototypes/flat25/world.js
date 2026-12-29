/* Don Anselmo in a real 3D world. The world (ground, houses, bench, sun, camera) is three.js, the figure is the flat drawing of turn.js,
   made anew for the angle between him and the camera, on a card that always faces the camera.
     world.html          one picture: he stands on a small square with his mate      ?angle=30 turns the camera round him, ?turn=30 himself
     world.html?eight    the same figure from eight sides (check sheet)
     world.html?orbit    the camera swings round him, live (needs internet for three.js)
   shot(o) draws one picture into #view; window.ready tells when the first one is done. */
import * as THREE from 'three';
const { PI, sin, cos, atan2, hypot, abs, sign, min, max, tan } = Math, Q = new URLSearchParams(location.search), num = (k, d) => Q.has(k) ? +Q.get(k) : d, D = PI / 180;
const wrapPi = a => atan2(sin(a), cos(a)), UNIT = 1.72 / 910;

/* ---------- renderer ---------- */
const view = document.getElementById('view'), R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.setClearColor(0, 0);
const scene = new THREE.Scene(), cam3 = new THREE.PerspectiveCamera(30, 1, .1, 120);
const sun = new THREE.DirectionalLight('#fff1d6', 2.3); sun.position.set(4.2, 9.5, 5.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; sun.shadow.radius = 2.2;
scene.add(sun, sun.target, new THREE.HemisphereLight('#e6dcff', '#ffd9a8', 1.75));

/* ---------- the figure ---------- */
class Figure {
  constructor({ turn = 0, pose = 'rest', x = 0, z = 0 } = {}) {
    Object.assign(this, { turn, pose, light: 1 }); const W = 520, H = 1000, geo = new THREE.PlaneGeometry(W * UNIT, H * UNIT); geo.translate(0, (H / 2 - 30) * UNIT, 0);
    this.cv = document.createElement('canvas'); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    /* light and shade are drawn, so the card mostly shines by itself and only takes a little colour from the scene */
    this.card = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: this.tex, emissiveMap: this.tex, color: '#3c3c3c', emissive: '#ffffff', emissiveIntensity: .95, alphaTest: .4, alphaToCoverage: true, side: THREE.DoubleSide })); this.card.rotation.order = 'YXZ';
    /* a second, invisible card always turns to the sun and throws the shadow */
    this.shade = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: .5, colorWrite: false, depthWrite: false, shadowSide: THREE.DoubleSide })); this.shade.castShadow = true;
    this.shade.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: .5, side: THREE.DoubleSide });
    const c = document.createElement('canvas'), ct = new THREE.CanvasTexture(c); ct.colorSpace = THREE.SRGBColorSpace; c.width = c.height = 128; const q = c.getContext('2d'), f = q.createRadialGradient(64, 64, 4, 64, 64, 64); f.addColorStop(0, 'rgba(70,16,50,.7)'); f.addColorStop(.45, 'rgba(70,16,50,.4)'); f.addColorStop(1, 'rgba(70,16,50,0)'); q.fillStyle = f; q.fillRect(0, 0, 128, 128);
    this.spot = new THREE.Mesh(new THREE.PlaneGeometry(.72, .5), new THREE.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false })); this.spot.rotation.x = -PI / 2; this.spot.position.y = .006;
    this.group = new THREE.Group(); this.group.position.set(x, 0, z); this.group.add(this.card, this.shade, this.spot); scene.add(this.group);
  }
  /* before every picture; the angle to the camera decides what is drawn */
  face(height) {
    const o = this.group.position, dx = cam3.position.x - o.x, dz = cam3.position.z - o.z, far = hypot(dx, dz), to = atan2(dx, dz), high = atan2(cam3.position.y - o.y - .9, far);
    this.card.rotation.set(-clamp(high, -.3, .96), to, 0);
    const t = wrapPi(this.turn - to), l = sun.position, side = l.x * cos(to) - l.z * sin(to); if (abs(side) > .6) this.light = sign(side);
    let w = atan2(l.x, l.z); if (cos(w - to) < 0) w += PI; this.shade.rotation.y = w;
    const px = 1000 * UNIT * height / (2 * far * tan(cam3.fov * D / 2)), H = Math.round(clamp(px * 1.25, 500, 4000)), k = H / 1000, o2 = { turn: t, headTurn: anselmo.headFor(t), light: this.light, high: clamp(high * .8 + .06, 0, .5), pose: anselmo.POSE[this.pose] };
    const key = JSON.stringify([t.toFixed(3), H, this.light, high.toFixed(2), this.pose]); if (key === this.key) return; this.key = key;
    cv.width = Math.round(520 * k); cv.height = H; g.setTransform(k, 0, 0, k, cv.width / 2, 970 * k); anselmo.paint(o2, 8); g.setTransform(1, 0, 0, 1, 0, 0);
    if (this.cv.height !== H) { this.tex.dispose(); this.cv.width = cv.width; this.cv.height = H; } const q = this.cv.getContext('2d'); q.clearRect(0, 0, cv.width, H); q.drawImage(cv, 0, 0); this.tex.needsUpdate = true;
  }
}

/* ---------- the world: the same plain geometry as he is, box, cylinder, ball ---------- */
const mat = c => new THREE.MeshLambertMaterial({ color: c }), put = (geo, c, x, y, z, r = 0) => { const m = new THREE.Mesh(geo, c.isMaterial ? c : mat(c)); m.position.set(x, y, z); m.rotation.y = r; m.castShadow = m.receiveShadow = true; root.add(m); return m; };
let root = scene; const turned = (x, z, a, fn) => { const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = a; scene.add(o); root = o; fn(); root = scene; };
const cube = (w, h, d, c, x, y, z, r) => put(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, r), cyl = (a, b, h, c, x, y, z) => put(new THREE.CylinderGeometry(a, b, h, 40), c, x, y + h / 2, z);
function ground(a, b, size) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'); q.fillStyle = a; q.fillRect(0, 0, 512, 512); q.fillStyle = b; q.fillRect(0, 0, 256, 256); q.fillRect(256, 256, 256, 256);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60 / size, 60 / size); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ map: t })); m.rotation.x = -PI / 2; m.receiveShadow = true; scene.add(m);
}
function house(x, z, w, h, wall, trim, door, n) {
  cube(w, h, 2.4, wall, x, 0, z); cube(w + .16, .2, 2.56, trim, x, h, z); cube(w + .06, .34, 2.46, trim, x, 0, z); const f = z + 1.2;
  cube(.86, 1.9, .1, door, x - w * .27, 0, f); cube(1.06, .12, .5, trim, x - w * .27, 1.95, f + .16);
  for (let r = 0; r < n; r++) for (const k of r ? [-.27, .22] : [.22]) { const y = .95 + r * 1.75; cube(1, 1.05, .08, '#ffffff', x + w * k, y - .06, f); cube(.82, .88, .12, '#2f3f9e', x + w * k, y + .02, f); cube(.07, .88, .15, '#ffffff', x + w * k, y + .02, f); cube(1.12, .16, .34, trim, x + w * k, y - .2, f + .1); }
}
function plaza() {
  scene.background = new THREE.Color('#ffc93c'); ground('#ff9a76', '#ff8a63', 1.5);
  const s = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.MeshBasicMaterial({ color: '#ffe48a', fog: false })); s.position.set(-1.6, 7.4, -28); scene.add(s);
  /* a street that runs away from us: houses left and right, one row at the end */
  const cream = '#fff0dc', L2 = [['#ff4d8d', '#2a1c63', 4.4, 2], ['#2f7bff', '#ffc21a', 3.4, 1], ['#ffb400', '#0aa9a2', 5, 2]], R2 = [['#10c3b5', '#ff4b2b', 3.5, 1], ['#8a4dff', '#ffc21a', 4.8, 2], ['#ff7a2f', '#2a1c63', 3.6, 1]];
  turned(-3.5, -2.6, PI / 2, () => { cube(16, .14, 1.3, cream, 4, 0, .75); L2.forEach(([c, d, h, n], i) => house(1.2 + i * 3.7, -1.2, 3.6, h, c, cream, d, n)); });
  turned(3.9, -2.6, -PI / 2, () => { cube(16, .14, 1.3, cream, -4, 0, .75); R2.forEach(([c, d, h, n], i) => house(-1.2 - i * 3.7, -1.2, 3.6, h, c, cream, d, n)); });
  [['#10c3b5', -3.4, 2.9, 1], ['#ff4d8d', .1, 4.3, 2], ['#2f7bff', 3.6, 3, 1]].forEach(([c, x, h, n]) => house(x, -17.5, 3.4, h, c, cream, '#2a1c63', n));
  const tree = (x, z, k = 1) => { cyl(.09 * k, .13 * k, 1.5 * k, '#8a4b2f', x, 0, z); put(new THREE.SphereGeometry(.78 * k, 40, 30), '#22b573', x, 2.05 * k, z); put(new THREE.SphereGeometry(.5 * k, 40, 30), '#37d08a', x + .5 * k, 1.75 * k, z + .22 * k); cyl(.42 * k, .32 * k, .34 * k, '#ff4b2b', x, 0, z); };
  tree(-2.05, -5.6, .95); tree(2.3, -8, .95);
  /* bench with thermos and hat of a friend far off: things behind him */
  for (const y of [.42]) cube(1.9, .09, .5, '#fff0dc', 1.55, y, -1.7, -.12); cube(1.9, .4, .07, '#fff0dc', 1.52, .6, -1.96, -.12); for (const k of [-.72, .72]) cube(.09, .44, .42, '#2a1c63', 1.55 + k, 0, -1.7 + k * .12, -.12);
  cyl(.085, .085, .36, '#ff2e8c', 1.05, .51, -1.62); cyl(.06, .085, .06, '#c9c4e8', 1.05, .87, -1.62); cyl(.062, .062, .1, '#2a1c63', 1.05, .93, -1.62);
  /* lamp on the left, flowers close to the camera */
  cyl(.045, .06, 2.7, '#2a1c63', -1.75, 0, -1.5); cyl(.16, .2, .16, '#2a1c63', -1.75, 0, -1.5); put(new THREE.SphereGeometry(.2, 32, 24), new THREE.MeshBasicMaterial({ color: '#fff6cf' }), -1.75, 2.86, -1.5); cyl(.05, .24, .12, '#2a1c63', -1.75, 3.0, -1.5);
  for (const [x, z, c, h] of [[-.98, 2.15, '#ff2e8c', .4], [-.8, 2.3, '#ffffff', .3], [-1.15, 2.35, '#ffd84a', .34]]) { cyl(.012, .012, h, '#1c9c62', x, 0, z); put(new THREE.SphereGeometry(.07, 24, 18), c, x, h + .04, z); }
}

/* ---------- one picture: near things and far things softly out of focus, he and what is around him sharp ---------- */
let figures = [];
function shot({ w = 1080, h = 1350, pos, look, fov = 30, focus, blur = 1, fine = 2 }) {
  if (view.width !== w || view.height !== h) { view.width = w; view.height = h; } R.setSize(w * fine, h * fine, false); cam3.aspect = w / h; cam3.fov = fov; cam3.position.set(...pos); cam3.lookAt(...look); cam3.near = .1; cam3.far = 120; cam3.updateProjectionMatrix(); cam3.updateMatrixWorld();
  figures.forEach(f => f.face(h)); const q = view.getContext('2d'), bg = scene.background, d = focus ?? figures[0].group.position.clone().setY(.9).applyMatrix4(cam3.matrixWorldInverse).z * -1, k = h / 1350 * blur;
  const layer = (near, far, soft, back) => { figures.forEach(f => f.card.visible = f.spot.visible = !soft); cam3.near = near; cam3.far = far; cam3.updateProjectionMatrix(); scene.background = back ? bg : null; R.render(scene, cam3); q.filter = soft && blur ? `blur(${soft * k}px)` : 'none'; if (soft && back) q.drawImage(R.domElement, -8, -8, w + 16, h + 16); else q.drawImage(R.domElement, 0, 0, w, h); q.filter = 'none'; }; q.imageSmoothingQuality = 'high';
  if (!blur) layer(.1, 120, 0, true); else { layer(.1, 120, 6, true); layer(.1, d + 4.4, 3.5); layer(.1, d + 2.6, 1.6); layer(.1, d + 1.1, 0); layer(.1, d - 1.2, 4); }
  scene.background = bg;
}
await document.fonts.load('700 60px Barlow');
if (Q.has('eight')) {
  scene.background = new THREE.Color('#1f6bff'); ground('#3f82ff', '#3f82ff', 1);
  const names = ['Von vorn', 'Schräg vorn', 'Seite', 'Schräg hinten', 'Von hinten', 'Schräg hinten', 'Seite', 'Schräg vorn'];
  figures = [new Figure()]; const w = 2400, h = 2300, all = document.createElement('canvas'); all.width = w; all.height = h; const q = all.getContext('2d');
  for (let i = 0; i < 8; i++) { figures[0].turn = i * 45 * D; shot({ w: 600, h: 1100, pos: [0, 1.75, 7.2], look: [0, .84, 0], fov: 18.5, blur: 0 }); q.drawImage(view, i % 4 * 600, (i >> 2) * 1150, 600, 1150); }
  q.font = '700 50px Barlow'; q.textAlign = 'center'; q.fillStyle = '#fff'; names.forEach((n, i) => q.fillText(n, i % 4 * 600 + 300, (i >> 2) * 1150 + 1110));
  view.width = w; view.height = h; view.getContext('2d').drawImage(all, 0, 0);
} else {
  plaza(); figures = [new Figure({ pose: Q.get('pose') ?? 'mate', turn: num('turn', 34) * D })];
  const at = a => shot({ pos: [5.4 * sin(a), num('height', 1.55), 5.4 * cos(a)], look: [0, 1.12, 0], fov: 30 });
  if (Q.has('orbit')) { const run = ms => { at(.62 * sin(ms / 1000 * .6)); requestAnimationFrame(run); }; run(0); } else at(num('angle', 0) * D);
}
window.shot = shot; window.figures = figures; window.ready = true;
