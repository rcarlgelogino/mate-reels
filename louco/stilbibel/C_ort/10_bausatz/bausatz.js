// Teil 10 der Stil-Bibel: Bausatz für Orte. Detailreiche Kulissenteile, aus denen Orte pro Reel zusammengesetzt werden.
// Regeln: C_ort/10_bausatz/regeln.md · Ansehen: C_ort/10_bausatz/ansicht.html
//
// Grundsätze
//   - Alles in Metern. Ursprung jedes Teils = Mitte der Standfläche auf dem Boden (y = 0), +Y nach oben, Vorderseite zeigt nach +Z.
//   - Maßstab: Figur 1,8 m · Tür 2,1 m · Sitzfläche 0,4 m · Tisch 0,75 m · Arbeitsplatte 0,9 m · Fensterbrüstung 0,95 m.
//   - Jedes Teil: BAUSATZ.<gruppe>.<teil>.bau({ saat, ... }) liefert eine THREE.Group. Gleiche Saat = exakt gleiches Teil (kein Math.random).
//   - Farbe sitzt in den Eckpunkten, Muster in wenigen gemeinsamen Canvas-Texturen. Am Ende wird jedes Teil je Material zu einem Netz
//     zusammengeführt: Ein Haus kostet so rund ein Dutzend Zeichenaufrufe statt mehrerer hundert.
//   - Leuchtende Fenster und Lampen folgen der Licht-Stimmung der Bühne, sobald das Teil mit anmelden(B, teil) gemeldet ist.
import * as THREE from "three";
import { FUHRPARK, SCHIENE } from "../../B_dinge/04_objekte/fahrzeuge.js";
export { THREE, FUHRPARK, SCHIENE };

const V3 = THREE.Vector3, PI = Math.PI, TAU = Math.PI * 2;
const klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const misch = (a, b, k) => a + (b - a) * k;
const stufe = (a, b, x) => { const k = klemme((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// ------------------------------------------------------------------ Zufall mit Startwert (mulberry32)
/** Zufallsgenerator. saat = Zahl oder Text. r() liefert 0..1, r.b(a, b) Bereich, r.i(a, b) ganze Zahl, r.w(liste) Auswahl, r.ja(p) Münzwurf, r.vz() Vorzeichen. */
export function zufall(saat = 1) {
  if (typeof saat === "string") { let h = 2166136261; for (let i = 0; i < saat.length; i++) h = Math.imul(h ^ saat.charCodeAt(i), 16777619); saat = h; }
  let a = Math.floor(saat) | 0;
  const r = () => { let t = (a = (a + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r(); r();
  r.b = (min, max) => min + (max - min) * r();
  r.i = (min, max) => Math.min(max, Math.floor(min + (max - min + 1) * r()));
  r.w = (liste) => liste[Math.min(liste.length - 1, Math.floor(r() * liste.length))];
  r.ja = (p = 0.5) => r() < p;
  r.vz = () => (r() < 0.5 ? -1 : 1);
  r.neu = () => zufall(Math.floor(r() * 4294967296));
  return r;
}
/** Weiches Rauschen im Raum (0..1), fest je Saat. Für Beulen in Steinen und Laub. */
function rauschen(saat) {
  const s = Math.floor(saat) | 0;
  const h = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683) ^ Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const w = (t) => t * t * (3 - 2 * t);
  return (x, y, z) => { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = w(x - xi), v = w(y - yi), q = w(z - zi);
    return misch(misch(misch(h(xi, yi, zi), h(xi + 1, yi, zi), u), misch(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
      misch(misch(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), misch(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), q); };
}

// ------------------------------------------------------------------ Farben
const farbe = (f) => (f && f.isColor ? f.clone() : new THREE.Color(f));
/** Farbe mit kleiner Abweichung je Saat (Helligkeit, Sättigung, Farbton). */
function ton(f, R, dl = 0.04, ds = 0.05, dh = 0.012) {
  const c = farbe(f); if (!R) return c; const h = {}; c.getHSL(h, THREE.SRGBColorSpace);
  return c.setHSL((h.h + R.b(-dh, dh) + 1) % 1, klemme(h.s + R.b(-ds, ds)), klemme(h.l + R.b(-dl, dl)), THREE.SRGBColorSpace);
}
/** heller (k > 0, Richtung Weiß) oder dunkler (k < 0). */
const hell = (f, k) => { const c = farbe(f); return k >= 0 ? c.lerp(new THREE.Color(0xffffff), k) : c.multiplyScalar(1 + k); };

// ------------------------------------------------------------------ Texturen: selbst gezeichnet, fast weiß (die Farbe kommt aus den Eckpunkten)
const rgba = (v, a) => `rgba(${v},${v},${v},${a})`;
function linieWelle(x, b, y, amp, per, ph) { x.beginPath(); for (let px = 0; px <= b; px += 16) { const py = y + Math.sin(px / b * TAU * per + ph) * amp; px ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
function sprenkel(x, b, h, R, n, a0, a1, r0 = 0.5, r1 = 1.6) { for (let i = 0; i < n; i++) { x.fillStyle = rgba(R.ja() ? 0 : 255, R.b(a0, a1)); x.beginPath(); x.arc(R() * b, R() * h, R.b(r0, r1), 0, TAU); x.fill(); } }
function flecken(x, b, h, R, n, a, r0, r1) {
  for (let i = 0; i < n; i++) { const px = R() * b, py = R() * h, r = R.b(r0, r1), v = R.ja() ? 0 : 255, al = R.b(a * 0.5, a);
    for (const dx of [-b, 0, b]) for (const dy of [-h, 0, h]) { if (px + dx + r < 0 || px + dx - r > b || py + dy + r < 0 || py + dy - r > h) continue;
      const gr = x.createRadialGradient(px + dx, py + dy, 0, px + dx, py + dy, r); gr.addColorStop(0, rgba(v, al)); gr.addColorStop(1, rgba(v, 0)); x.fillStyle = gr; x.fillRect(px + dx - r, py + dy - r, r * 2, r * 2); } }
}
/** Steine im Läuferverband. stein(R) liefert die Füllfarbe eines Steins. */
function verband(x, b, h, R, { reihen, spalten, fuge, fugenF, stein, rund = 3 }) {
  x.fillStyle = fugenF; x.fillRect(0, 0, b, h); const rh = h / reihen, sb = b / spalten;
  for (let r = 0; r < reihen; r++) { const fl = []; for (let s = 0; s < spalten; s++) fl.push(stein(R));
    for (let s = -1; s < spalten; s++) { x.fillStyle = fl[(s + spalten) % spalten]; x.beginPath(); x.roundRect(s * sb + (r % 2) * sb / 2 + fuge / 2, r * rh + fuge / 2, sb - fuge, rh - fuge, rund); x.fill(); } }
}
const MALE = {
  holz(x, b, h, R) {
    x.fillStyle = "#f0f0f0"; x.fillRect(0, 0, b, h);
    for (let i = 0; i < 80; i++) { const y = R() * h, a = R.b(0.04, 0.15), amp = R.b(1, 6), ph = R() * TAU, per = R.i(1, 3);
      x.strokeStyle = R.ja(0.3) ? `rgba(255,255,255,${a * 1.6})` : `rgba(45,25,10,${a})`; x.lineWidth = R.b(0.6, 2.4); for (const dy of [-h, 0, h]) linieWelle(x, b, y + dy, amp, per, ph); }
    for (let i = 0; i < 3; i++) { const kx = R.b(40, b - 40), ky = R.b(30, h - 30); for (let r = 9; r > 1; r -= 2.5) { x.strokeStyle = `rgba(45,25,10,${0.1 + 0.03 * (9 - r)})`; x.lineWidth = 1.2; x.beginPath(); x.ellipse(kx, ky, r * 1.8, r * 0.8, 0, 0, TAU); x.stroke(); } }
  },
  bretter(x, b, h, R) {
    const n = 8, ph = h / n; x.fillStyle = "#eeeeee"; x.fillRect(0, 0, b, h);
    for (let i = 0; i < n; i++) { const y0 = i * ph; x.fillStyle = rgba(R.ja() ? 0 : 255, R.b(0, 0.11)); x.fillRect(0, y0, b, ph);
      for (let k = 0; k < 9; k++) { x.strokeStyle = `rgba(45,25,10,${R.b(0.04, 0.13)})`; x.lineWidth = R.b(0.6, 1.8); linieWelle(x, b, y0 + R.b(5, ph - 5), R.b(0.5, 2.5), 2, R() * TAU); }
      x.fillStyle = "rgba(20,10,5,0.6)"; x.fillRect(0, y0, b, 2.5); x.fillStyle = "rgba(255,255,255,0.3)"; x.fillRect(0, y0 + 2.5, b, 1.5);
      x.fillStyle = "rgba(20,10,5,0.5)"; x.fillRect(R.b(0.1, 0.9) * b, y0, 2, ph); }
  },
  putz(x, b, h, R) { x.fillStyle = "#f4f4f4"; x.fillRect(0, 0, b, h); flecken(x, b, h, R, 14, 0.05, 30, 80); sprenkel(x, b, h, R, 1600, 0.02, 0.07); },
  ziegel(x, b, h, R) {
    verband(x, b, h, R, { reihen: 8, spalten: 4, fuge: 6, fugenF: "#d6cfc2", stein: (Z) => `hsl(${Z.b(7, 19)},${Z.b(44, 58)}%,${Z.b(36, 49)}%)` });
    sprenkel(x, b, h, R, 900, 0.03, 0.09);
  },
  pflaster(x, b, h, R) { verband(x, b, h, R, { reihen: 8, spalten: 4, fuge: 5, fugenF: "#8a8a8a", stein: (Z) => rgba(Z.i(198, 246), 1), rund: 5 }); sprenkel(x, b, h, R, 900, 0.03, 0.08); },
  platten(x, b, h, R) { verband(x, b, h, R, { reihen: 2, spalten: 2, fuge: 4, fugenF: "#8e8e8e", stein: (Z) => rgba(Z.i(222, 246), 1), rund: 2 }); flecken(x, b, h, R, 8, 0.05, 20, 50); sprenkel(x, b, h, R, 700, 0.03, 0.07); },
  fliesen(x, b, h, R) { verband(x, b, h, R, { reihen: 4, spalten: 4, fuge: 3, fugenF: "#c4c4c4", stein: (Z) => rgba(Z.i(243, 255), 1), rund: 1 }); },
  mauer(x, b, h, R) {
    x.fillStyle = "#858585"; x.fillRect(0, 0, b, h); const reihen = 6, rh = h / reihen;
    for (let r = 0; r < reihen; r++) { let px = R.b(0, 90); const ende = px + b;
      while (px < ende - 1) { let w = R.b(70, 150); if (px + w > ende - 50) w = ende - px; x.fillStyle = rgba(R.i(188, 246), 1);
        for (const dx of [0, -b]) { x.beginPath(); x.roundRect(px + dx + 3, r * rh + 3, w - 6, rh - 6, 11); x.fill(); } px += w; } }
    flecken(x, b, h, R, 20, 0.07, 20, 60); sprenkel(x, b, h, R, 1200, 0.03, 0.08);
  },
  dach(x, b, h, R) {
    const n = 4, zh = h / n, zb = b / n; x.fillStyle = "#777"; x.fillRect(0, 0, b, h);
    for (let r = n; r >= -1; r--) for (let i = -1; i <= n; i++) { const x0 = i * zb + (((r % 2) + 2) % 2) * zb / 2, y0 = r * zh, v = R.i(-14, 14);
      const gr = x.createLinearGradient(0, y0, 0, y0 + zh + 10); gr.addColorStop(0, rgba(120 + v, 1)); gr.addColorStop(0.3, rgba(238 + v, 1)); gr.addColorStop(0.85, rgba(214 + v, 1)); gr.addColorStop(1, rgba(170 + v, 1));
      x.fillStyle = gr; x.beginPath(); x.roundRect(x0 + 1.5, y0 - 4, zb - 3, zh + 14, [0, 0, zb * 0.42, zb * 0.42]); x.fill(); x.strokeStyle = "rgba(0,0,0,0.45)"; x.lineWidth = 2; x.stroke(); }
  },
  stoff(x, b, h, R) { x.fillStyle = "#f0f0f0"; x.fillRect(0, 0, b, h); for (let i = 0; i < b; i += 4) { x.fillStyle = rgba(0, 0.07); x.fillRect(0, i, b, 1.5); x.fillStyle = rgba(0, 0.045); x.fillRect(i, 0, 1.5, h); x.fillStyle = rgba(255, 0.2); x.fillRect(i + 2, 0, 1, h); } sprenkel(x, b, h, R, 300, 0.02, 0.06, 0.4, 0.9); },
  rinde(x, b, h, R) {
    x.fillStyle = "#e6e6e6"; x.fillRect(0, 0, b, h);
    for (let i = 0; i < 70; i++) { const x0 = R() * b, amp = R.b(2, 9), ph = R() * TAU, per = R.i(1, 2), dunkel = R.ja(0.7); x.strokeStyle = dunkel ? `rgba(30,18,10,${R.b(0.12, 0.34)})` : rgba(255, R.b(0.15, 0.4)); x.lineWidth = dunkel ? R.b(2, 6) : R.b(1, 3);
      for (const dx of [-b, 0, b]) { x.beginPath(); for (let py = 0; py <= h; py += 16) { const px = x0 + dx + Math.sin(py / h * TAU * per + ph) * amp; py ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } }
  },
  birke(x, b, h, R) {
    x.fillStyle = "#f6f5f0"; x.fillRect(0, 0, b, h); flecken(x, b, h, R, 10, 0.06, 20, 60);
    for (let i = 0; i < 34; i++) { const px = R() * b, py = R() * h, l = R.b(8, 44), w = R.b(1.5, 5); x.fillStyle = `rgba(25,22,20,${R.b(0.45, 0.9)})`; for (const dx of [-b, 0, b]) for (const dy of [-h, 0, h]) { x.beginPath(); x.ellipse(px + dx, py + dy, l / 2, w / 2, R.b(-0.08, 0.08), 0, TAU); x.fill(); } }
    for (let i = 0; i < 26; i++) { x.strokeStyle = rgba(60, R.b(0.08, 0.2)); x.lineWidth = 1; linieWelle(x, b, R() * h, R.b(0.5, 2), 2, R() * TAU); }
  },
  stein(x, b, h, R) { x.fillStyle = "#ececec"; x.fillRect(0, 0, b, h); flecken(x, b, h, R, 40, 0.1, 16, 60); sprenkel(x, b, h, R, 1100, 0.03, 0.1); },
  asphalt(x, b, h, R) { x.fillStyle = "#e2e2e2"; x.fillRect(0, 0, b, h); flecken(x, b, h, R, 12, 0.06, 30, 80); sprenkel(x, b, h, R, 3200, 0.04, 0.16, 0.4, 1.4); },
  wiese(x, b, h, R) {
    x.fillStyle = "#e4e4e4"; x.fillRect(0, 0, b, h); flecken(x, b, h, R, 46, 0.09, 30, 95);
    for (let i = 0; i < 2600; i++) { const px = R() * b, py = R() * h, l = R.b(4, 10), a = R.b(-0.5, 0.5); x.strokeStyle = rgba(R.ja(0.55) ? 0 : 255, R.b(0.06, 0.17)); x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.sin(a) * l, py - Math.cos(a) * l); x.stroke(); }
  },
  laub(x, b, h, R) {
    x.fillStyle = "#e2e2e2"; x.fillRect(0, 0, b, h); flecken(x, b, h, R, 26, 0.1, 18, 50);
    for (let i = 0; i < 520; i++) { const px = R() * b, py = R() * h, a = R() * PI; x.fillStyle = rgba(R.ja(0.5) ? 0 : 255, R.b(0.07, 0.2)); for (const dx of [-b, 0, b]) for (const dy of [-h, 0, h]) { if (Math.abs(px + dx - b / 2) > b / 2 + 9 || Math.abs(py + dy - h / 2) > h / 2 + 9) continue; x.beginPath(); x.ellipse(px + dx, py + dy, 7, 3.4, a, 0, TAU); x.fill(); } }
  },
  ringe(x, b, h, R) {
    x.fillStyle = "#9a9a9a"; x.fillRect(0, 0, b, h); const m = b / 2; x.fillStyle = "#f2f2f2"; x.beginPath(); x.arc(m, m, m * 0.9, 0, TAU); x.fill();
    const vx = R.b(-10, 10), vy = R.b(-10, 10);
    for (let r = m * 0.86; r > 4; r -= R.b(5, 11)) { x.strokeStyle = `rgba(60,35,15,${R.b(0.14, 0.32)})`; x.lineWidth = R.b(1, 2.6); x.beginPath(); x.ellipse(m + vx * (1 - r / m), m + vy * (1 - r / m), r, r * R.b(0.95, 1), 0, 0, TAU); x.stroke(); }
    for (let i = 0; i < 4; i++) { const a = R() * TAU; x.strokeStyle = "rgba(40,22,10,0.4)"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(m + vx, m + vy); x.lineTo(m + Math.cos(a) * m * R.b(0.4, 0.85), m + Math.sin(a) * m * R.b(0.4, 0.85)); x.stroke(); }
  },
  fensterTag(x, b, h) {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#4f7396"); gr.addColorStop(1, "#8fb4cc"); x.fillStyle = gr; x.fillRect(0, 0, b, h);
    x.fillStyle = "rgba(255,255,255,0.13)"; x.beginPath(); x.moveTo(b * 0.15, h); x.lineTo(b * 0.55, 0); x.lineTo(b * 0.8, 0); x.lineTo(b * 0.4, h); x.fill();
    x.fillStyle = "rgba(236,231,220,0.88)"; for (const s of [0, 1]) { x.save(); if (s) { x.translate(b, 0); x.scale(-1, 1); } x.beginPath(); x.moveTo(0, 0); x.lineTo(b * 0.4, 0); x.quadraticCurveTo(b * 0.34, h * 0.5, b * 0.06, h * 0.72); x.lineTo(b * 0.1, h); x.lineTo(0, h); x.fill(); x.restore(); }
    x.fillStyle = "rgba(236,231,220,0.9)"; x.fillRect(0, 0, b, h * 0.07);
  },
  fensterNacht(x, b, h) {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#c97a22"); gr.addColorStop(1, "#ffd27a"); x.fillStyle = gr; x.fillRect(0, 0, b, h);
    const rg = x.createRadialGradient(b * 0.5, h * 0.35, 4, b * 0.5, h * 0.35, b * 0.6); rg.addColorStop(0, "rgba(255,244,200,0.9)"); rg.addColorStop(1, "rgba(255,244,200,0)"); x.fillStyle = rg; x.fillRect(0, 0, b, h);
    x.fillStyle = "rgba(255,226,170,0.75)"; for (const s of [0, 1]) { x.save(); if (s) { x.translate(b, 0); x.scale(-1, 1); } x.beginPath(); x.moveTo(0, 0); x.lineTo(b * 0.4, 0); x.quadraticCurveTo(b * 0.34, h * 0.5, b * 0.06, h * 0.72); x.lineTo(b * 0.1, h); x.lineTo(0, h); x.fill(); x.restore(); }
    x.fillStyle = "rgba(70,40,10,0.35)"; x.fillRect(0, 0, b, h * 0.07);
  },
  /** Blick aus dem Fenster von innen: Himmel, Wolken, ferne Hügel. */
  ausblick(x, b, h, R) {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#6fa8dc"); gr.addColorStop(0.7, "#cfe6f4"); x.fillStyle = gr; x.fillRect(0, 0, b, h);
    x.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 5; i++) { const px = R() * b, py = R.b(0.1, 0.5) * h; for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(px + k * 12 - 18, py + R.b(-4, 4), R.b(12, 20), R.b(7, 11), 0, 0, TAU); x.fill(); } }
    x.fillStyle = "#7fb069"; x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * 0.8); x.quadraticCurveTo(b * 0.3, h * 0.68, b * 0.6, h * 0.8); x.quadraticCurveTo(b * 0.8, h * 0.86, b, h * 0.76); x.lineTo(b, h); x.fill();
    x.fillStyle = "#4f8f4a"; x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * 0.9); x.quadraticCurveTo(b * 0.5, h * 0.8, b, h * 0.92); x.lineTo(b, h); x.fill();
  },
  spiegel(x, b, h) {
    const gr = x.createLinearGradient(0, 0, b, h); gr.addColorStop(0, "#dfeaf0"); gr.addColorStop(0.5, "#b9ccd8"); gr.addColorStop(1, "#d3e0e8"); x.fillStyle = gr; x.fillRect(0, 0, b, h);
    x.fillStyle = "rgba(255,255,255,0.45)"; for (const [a, w] of [[0.1, 0.16], [0.36, 0.06]]) { x.beginPath(); x.moveTo(b * a, h); x.lineTo(b * (a + 0.5), 0); x.lineTo(b * (a + 0.5 + w), 0); x.lineTo(b * (a + w), h); x.fill(); }
  },
  /** Bildschirm eines Rechners: Fenster, Zeilen, Balken. Keine Schrift. */
  bildschirm(x, b, h, R) {
    x.fillStyle = "#1d2a44"; x.fillRect(0, 0, b, h); x.fillStyle = "#2f4a7a"; x.fillRect(0, 0, b, h * 0.09);
    x.fillStyle = "#f2f4f8"; x.fillRect(b * 0.05, h * 0.16, b * 0.56, h * 0.72); x.fillStyle = "#e0e6ef"; x.fillRect(b * 0.65, h * 0.16, b * 0.3, h * 0.34); x.fillStyle = "#283a5e"; x.fillRect(b * 0.65, h * 0.56, b * 0.3, h * 0.32);
    for (let i = 0; i < 9; i++) { x.fillStyle = i % 4 === 0 ? "#3f7ad0" : "#9aa6ba"; x.fillRect(b * 0.08, h * (0.22 + i * 0.068), b * R.b(0.2, 0.5), h * 0.028); }
    for (let i = 0; i < 5; i++) { x.fillStyle = ["#e8643a", "#f2c81e", "#4aa06a", "#3f7ad0", "#c85ab0"][i]; const bh = R.b(0.06, 0.26) * h; x.fillRect(b * (0.675 + i * 0.054), h * 0.47 - bh, b * 0.036, bh); }
    for (let i = 0; i < 4; i++) { x.fillStyle = "#7f9ad0"; x.fillRect(b * 0.68, h * (0.61 + i * 0.062), b * R.b(0.1, 0.24), h * 0.024); }
  },
  /** Fernsehbild: Abendlandschaft mit Sonne. */
  fernsehbild(x, b, h) {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3a6ab0"); gr.addColorStop(0.55, "#f2a65a"); gr.addColorStop(0.62, "#f6d08a"); x.fillStyle = gr; x.fillRect(0, 0, b, h);
    x.fillStyle = "#fff2c0"; x.beginPath(); x.arc(b * 0.64, h * 0.5, h * 0.11, 0, TAU); x.fill();
    x.fillStyle = "#5a4a7a"; x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * 0.62); x.lineTo(b * 0.22, h * 0.4); x.lineTo(b * 0.4, h * 0.62); x.lineTo(b * 0.58, h * 0.5); x.lineTo(b * 0.8, h * 0.66); x.lineTo(b, h * 0.56); x.lineTo(b, h); x.fill();
    x.fillStyle = "#2f5a4a"; x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * 0.78); x.quadraticCurveTo(b * 0.4, h * 0.66, b, h * 0.8); x.lineTo(b, h); x.fill();
  },
};
const TEX_MASS = { ausblick: [256, 256, false], spiegel: [128, 192, false], bildschirm: [256, 160, false], fernsehbild: [256, 144, false], holz: [512, 512], bretter: [512, 512], putz: [256, 256], ziegel: [512, 512], pflaster: [512, 512], platten: [256, 256], fliesen: [256, 256], mauer: [512, 512], dach: [256, 256], stoff: [64, 64],
  rinde: [256, 256], birke: [256, 256], stein: [256, 256], asphalt: [256, 256], wiese: [512, 512], laub: [256, 256], ringe: [256, 256, false], fensterTag: [128, 192, false], fensterNacht: [128, 192, false] };
const TEXTUREN = {};
function alsTextur(c, wdh = true) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (wdh) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function tex(name) {
  if (TEXTUREN[name]) return TEXTUREN[name];
  const [b, h, wdh = true] = TEX_MASS[name], c = document.createElement("canvas"); c.width = b; c.height = h; MALE[name](c.getContext("2d"), b, h, zufall("textur " + name));
  return (TEXTUREN[name] = alsTextur(c, wdh));
}
/** Eigene Leinwand für ein einzelnes Teil (Bild, Teppich, Zifferblatt). male(x, b, h) zeichnet. */
function eigenMat(b, h, male, o = {}) {
  const c = document.createElement("canvas"); c.width = b; c.height = h; male(c.getContext("2d"), b, h); const t = alsTextur(c, false);
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, ...o }); if (o.emissive !== undefined) m.emissiveMap = t; m.userData.eigen = true; return m;
}

// ------------------------------------------------------------------ Materialien: wenige, von allen Teilen geteilt. r = Rauheit, me = Metall, t = Textur, k = Meter je Texturkachel,
// uv = wie die Textur aufliegt: "welt" (am Teil ausgerichtet, Fugen laufen durch), "lokal" (am Einzelstück), "laengs" (Maserung längs der längsten Kante), "eigen"
const MATDEF = {
  matt: { r: 0.9 }, glatt: { r: 0.55 }, lack: { r: 0.25 }, metall: { r: 0.4, me: 0.85 }, chrom: { r: 0.14, me: 1 },
  holz: { r: 0.72, t: "holz", k: 0.9, uv: "laengs", bump: 0.5 }, bretter: { r: 0.75, t: "bretter", k: 1.2, uv: "welt", bump: 1 }, planken: { r: 0.8, t: "bretter", k: 1.5, uv: "lokal", bump: 1.2 },
  putz: { r: 0.95, t: "putz", k: 1.6, uv: "welt" }, ziegel: { r: 0.9, t: "ziegel", k: 1.05, uv: "welt", bump: 1.5 }, mauer: { r: 0.95, t: "mauer", k: 1.5, uv: "welt", bump: 2 },
  dach: { r: 0.78, t: "dach", k: 0.95, uv: "lokal", bump: 2 }, stoff: { r: 1, t: "stoff", k: 0.09, uv: "lokal" },
  rinde: { r: 0.95, t: "rinde", k: 0.7, uv: "eigen", bump: 2 }, birke: { r: 0.8, t: "birke", k: 0.7, uv: "eigen" }, ringe: { r: 0.85, t: "ringe", uv: "eigen" },
  stein: { r: 0.95, t: "stein", k: 0.8, uv: "lokal" }, pflaster: { r: 0.9, t: "pflaster", k: 1.0, uv: "welt", bump: 1 }, platten: { r: 0.9, t: "platten", k: 1.3, uv: "welt", bump: 0.8 },
  fliesen: { r: 0.3, t: "fliesen", k: 0.6, uv: "welt" }, asphalt: { r: 0.95, t: "asphalt", k: 1.8, uv: "welt" }, wiese: { r: 1, t: "wiese", k: 3.5, uv: "welt" }, erde: { r: 1, t: "stein", k: 1.4, uv: "welt" },
  laub: { r: 0.9, t: "laub", k: 0.75, uv: "lokal" }, blatt: { r: 0.82 },
};
const leuchtMat = (o, basis, immer = 0) => { const m = new THREE.MeshStandardMaterial({ emissiveIntensity: 0, ...o }); m.userData.basis = basis; m.userData.immer = immer; return m; };
const SONDER = {
  fensterAn: () => leuchtMat({ map: tex("fensterTag"), emissiveMap: tex("fensterNacht"), emissive: 0xffffff, roughness: 0.22 }, 1.7),
  fensterAus: () => new THREE.MeshStandardMaterial({ map: tex("fensterTag"), color: 0xc4cad6, roughness: 0.18 }),
  glas: () => new THREE.MeshStandardMaterial({ color: 0xc4dcea, roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false }),
  leucht: () => leuchtMat({ color: 0xfff3d6, emissive: 0xffc46b, roughness: 0.4 }, 3),
  leuchtInnen: () => leuchtMat({ color: 0xfff3d6, emissive: 0xffc46b, roughness: 0.4 }, 2.0, 0.5),
  schirm: () => leuchtMat({ vertexColors: true, emissive: 0xffa94e, roughness: 0.9, side: THREE.DoubleSide }, 0.85, 0.35),
  innenlicht: () => leuchtMat({ vertexColors: true, emissive: 0xffdca6, roughness: 0.9 }, 0.5, 0.18),
  spiegel: () => new THREE.MeshStandardMaterial({ map: tex("spiegel"), roughness: 0.12 }),
  ausblick: () => new THREE.MeshStandardMaterial({ map: tex("ausblick"), emissiveMap: tex("ausblick"), emissive: 0xffffff, emissiveIntensity: 0.22, roughness: 0.6 }),
  bildschirm: () => leuchtMat({ color: 0x8a94a8, map: tex("bildschirm"), emissiveMap: tex("bildschirm"), emissive: 0xffffff, roughness: 0.3 }, 1.0, 0.7),
  fernsehbild: () => leuchtMat({ color: 0x8a94a8, map: tex("fernsehbild"), emissiveMap: tex("fernsehbild"), emissive: 0xffffff, roughness: 0.3 }, 1.2, 0.65),
  decke: () => leuchtMat({ color: 0xb8b4aa, emissive: 0xe8e2d4, roughness: 1 }, 0.3, 1),
  schwarzglas: () => new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: 0.08 }),
};
const MATS = {};
/** Gemeinsames Material einer Art (siehe MATDEF und SONDER). */
export function material(art) {
  if (MATS[art]) return MATS[art];
  let m; const d = MATDEF[art];
  if (d) { m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: d.r ?? 0.9, metalness: d.me ?? 0 }); if (d.t) { m.map = tex(d.t); if (d.bump) { m.bumpMap = m.map; m.bumpScale = d.bump; } } m.userData.uv = d.uv; m.userData.kachel = d.k || 1; }
  else if (SONDER[art]) m = SONDER[art]();
  else throw new Error("Bausatz: unbekanntes Material " + art);
  m.name = art; return (MATS[art] = m);
}

// ------------------------------------------------------------------ Geometrie-Helfer
function faerbe(geo, f) { const c = farbe(f), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute("color", new THREE.BufferAttribute(a, 3)); return geo; }
/** Farbverlauf über die Höhe: unten f0, oben f1. */
function verlaufY(geo, f0, f1, y0, y1) { const c0 = farbe(f0), c1 = farbe(f1), p = geo.attributes.position, a = new Float32Array(p.count * 3), t = new THREE.Color(); for (let i = 0; i < p.count; i++) { t.copy(c0).lerp(c1, stufe(y0, y1, p.getY(i))); a[i * 3] = t.r; a[i * 3 + 1] = t.g; a[i * 3 + 2] = t.b; } geo.setAttribute("color", new THREE.BufferAttribute(a, 3)); return geo; }
/** Glatte Normalen für ein Netz ohne Index: Eckpunkte am selben Ort teilen sich die Normale. schluessel = Orte vor dem Verformen. */
function glaette(geo, schluessel = null) {
  const p = geo.attributes.position, n = p.count, sum = new Map(), key = new Array(n), a = new V3(), b = new V3(), c = new V3(), fn = new V3(), q = schluessel || p.array;
  for (let i = 0; i < n; i++) key[i] = Math.round(q[i * 3] * 2000) + "," + Math.round(q[i * 3 + 1] * 2000) + "," + Math.round(q[i * 3 + 2] * 2000);
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); fn.crossVectors(b.sub(a), c.sub(a));
    for (let k = 0; k < 3; k++) { let s = sum.get(key[i + k]); if (!s) sum.set(key[i + k], (s = new V3())); s.add(fn); } }
  const arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = sum.get(key[i]); fn.copy(s).normalize(); arr[i * 3] = fn.x; arr[i * 3 + 1] = fn.y; arr[i * 3 + 2] = fn.z; }
  geo.setAttribute("normal", new THREE.BufferAttribute(arr, 3)); return geo;
}
/** Kasten mit runden Kanten (Radius r). Alle Unterteilungen liegen in den Rundungen, die Flächen bleiben eben. */
function rundKasten(b, h, t, r, s = 1) {
  const n = s * 2 + 1; r = Math.min(r, b / 2, h / 2, t / 2) * 0.999;
  const geo = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), p = geo.attributes.position, nr = geo.attributes.normal, v = new V3(), m = new V3(), hs = 0.5 / n, bx = b / 2 - r, by = h / 2 - r, bz = t / 2 - r;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); m.set(v.x - Math.sign(v.x) * hs, v.y - Math.sign(v.y) * hs, v.z - Math.sign(v.z) * hs).normalize();
    p.setXYZ(i, bx * Math.sign(v.x) + m.x * r, by * Math.sign(v.y) + m.y * r, bz * Math.sign(v.z) + m.z * r); nr.setXYZ(i, m.x, m.y, m.z); }
  return geo;
}
/** Rohr entlang einer Punktfolge mit eigenem Radius je Punkt (Liste oder Funktion von 0..1). Für Stämme, Äste, Rohre, Bügel. */
function rohrGeo(P, rad, n = 8, kappe = true, kachel = 0.7) {
  const m = P.length, T = new V3(), N = new V3(1, 0, 0), Bn = new V3(), ringe = [], pos = [], nor = [], uv = []; let len = 0, rm = 0;
  for (let i = 0; i < m; i++) rm += (typeof rad === "function" ? rad(i / (m - 1)) : rad[i]) / m;
  const uW = Math.max(1, Math.round(TAU * rm / kachel));
  for (let i = 0; i < m; i++) {
    T.copy(P[Math.min(i + 1, m - 1)]).sub(P[Math.max(i - 1, 0)]).normalize(); if (i === 0 && Math.abs(T.x) > 0.9) N.set(0, 0, 1);
    N.addScaledVector(T, -N.dot(T)).normalize(); Bn.crossVectors(T, N); if (i) len += P[i].distanceTo(P[i - 1]);
    const r = typeof rad === "function" ? rad(i / (m - 1)) : rad[i], ring = [];
    for (let j = 0; j <= n; j++) { const a = j / n * TAU, c = Math.cos(a), s = Math.sin(a), nx = N.x * c + Bn.x * s, ny = N.y * c + Bn.y * s, nz = N.z * c + Bn.z * s; ring.push([P[i].x + nx * r, P[i].y + ny * r, P[i].z + nz * r, nx, ny, nz, j / n * uW, len / kachel]); }
    ringe.push(ring);
  }
  const eck = (q) => { pos.push(q[0], q[1], q[2]); nor.push(q[3], q[4], q[5]); uv.push(q[6], q[7]); };
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const A = ringe[i][j], B = ringe[i][j + 1], C = ringe[i + 1][j + 1], D = ringe[i + 1][j]; eck(A); eck(B); eck(C); eck(A); eck(C); eck(D); }
  if (kappe) for (const [i, vz] of [[0, -1], [m - 1, 1]]) { const ring = ringe[i]; T.copy(P[Math.min(i + 1, m - 1)]).sub(P[Math.max(i - 1, 0)]).normalize().multiplyScalar(vz); const mi = [P[i].x, P[i].y, P[i].z, T.x, T.y, T.z, 0.5, 0.5];
    for (let j = 0; j < n; j++) { const a = [...ring[j]], b = [...ring[j + 1]]; a[3] = b[3] = T.x; a[4] = b[4] = T.y; a[5] = b[5] = T.z; eck(mi); if (vz > 0) { eck(a); eck(b); } else { eck(b); eck(a); } } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); return geo;
}
/** Unregelmäßiger Klumpen aus einem verformten Icosaeder: Stein (kantig, mit schnitte = abgeschlagenen Flächen) oder Laubmasse (glatt). */
function klumpen(r, saat, { fein = 2, kraft = 0.25, freq = 1.2, skala = [1, 1, 1], schnitte = 0, kantig = false } = {}) {
  const geo = new THREE.IcosahedronGeometry(1, fein), p = geo.attributes.position, N = rauschen(saat), v = new V3(), vor = Float32Array.from(p.array), eb = [];
  if (schnitte) { const Rs = zufall(saat + 17); for (let i = 0; i < schnitte; i++) eb.push([new V3(Rs.b(-1, 1), Rs.b(-0.5, 1), Rs.b(-1, 1)).normalize(), Rs.b(0.55, 0.88)]); }
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
    v.multiplyScalar(1 + kraft * ((N(v.x * freq + 5.2, v.y * freq + 1.3, v.z * freq + 9.7) - 0.5) * 2 + (N(v.x * freq * 2.7 + 3, v.y * freq * 2.7 + 4, v.z * freq * 2.7) - 0.5) * 0.8));
    for (const [n, d] of eb) { const u = v.dot(n) - d; if (u > 0) v.addScaledVector(n, -u); }
    p.setXYZ(i, v.x * r * skala[0], v.y * r * skala[1], v.z * r * skala[2]); }
  if (kantig) geo.computeVertexNormals(); else glaette(geo, vor);
  return geo;
}
/** Wand in der XY-Ebene, Außenfläche bei z = 0, Dicke nach -z. loecher = Fenster { x, y, b, h }, tueren = Öffnungen ab Boden { x, b, h }, oben = eigene Oberkante von rechts nach links. */
function wandGeo(b, h, d, { loecher = [], tueren = [], oben = null } = {}) {
  const s = new THREE.Shape(), l = -b / 2, r = b / 2; s.moveTo(l, 0);
  for (const t of [...tueren].sort((p, q) => p.x - q.x)) { s.lineTo(t.x - t.b / 2, 0); s.lineTo(t.x - t.b / 2, t.h); s.lineTo(t.x + t.b / 2, t.h); s.lineTo(t.x + t.b / 2, 0); }
  s.lineTo(r, 0); if (oben) for (const [x, y] of oben) s.lineTo(x, y); else { s.lineTo(r, h); s.lineTo(l, h); }
  for (const o of loecher) { const p = new THREE.Path(); p.moveTo(o.x - o.b / 2, o.y); p.lineTo(o.x + o.b / 2, o.y); p.lineTo(o.x + o.b / 2, o.y + o.h); p.lineTo(o.x - o.b / 2, o.y + o.h); p.closePath(); s.holes.push(p); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 }); geo.translate(0, 0, -d); return geo;
}
/** Flache Form aus Punkten [[x, y], ...] in der XY-Ebene, Dicke d nach +z. */
function formGeo(punkte, d) { const s = new THREE.Shape(); punkte.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 }); }
/** Dreht alle Dreiecke um (Innenseite wird Außenseite): für Nischen, in die man hineinsieht. */
function stuelpe(geo) {
  if (geo.index) geo = geo.toNonIndexed();
  for (const name of Object.keys(geo.attributes)) { const at = geo.attributes[name], k = at.itemSize, a = at.array; for (let i = 0; i < at.count; i += 3) for (let j = 0; j < k; j++) { const t = a[(i + 1) * k + j]; a[(i + 1) * k + j] = a[(i + 2) * k + j]; a[(i + 2) * k + j] = t; } if (name === "normal") for (let i = 0; i < a.length; i++) a[i] = -a[i]; }
  return geo;
}
/** Dreieckssammlung für Halme, Blätter und andere freie Formen. Farbe je Eckpunkt. */
class Sammlung {
  constructor() { this.p = []; this.n = []; this.c = []; }
  /** Dreieck mit vorgegebenen Normalen. beid = von beiden Seiten sichtbar und gleich beleuchtet. */
  tri(a, b, c, na, nb, nc, ca, cb, cc, beid = false) {
    this.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); this.n.push(na.x, na.y, na.z, nb.x, nb.y, nb.z, nc.x, nc.y, nc.z); this.c.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
    if (beid) this.tri(a, c, b, na, nc, nb, ca, cc, cb, false);
  }
  /** Ebenes Dreieck, Normale zeigt vom Punkt innen weg. */
  flach(a, b, c, ca, cb, cc, innen) {
    const n = new V3().crossVectors(new V3().subVectors(b, a), new V3().subVectors(c, a)).normalize();
    if (innen && n.dot(new V3().addVectors(a, b).add(c).multiplyScalar(1 / 3).sub(innen)) < 0) { n.negate(); this.tri(a, c, b, n, n, n, ca, cc, cb); } else this.tri(a, b, c, n, n, n, ca, cb, cc);
  }
  viereck(a, b, c, d, f, innen) { this.flach(a, b, c, f, f, f, innen); this.flach(a, c, d, f, f, f, innen); }
  get leer() { return !this.p.length; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3)); return g; }
}

// ------------------------------------------------------------------ Bauteile setzen. f = Farbe (Zahl oder THREE.Color), o.m = Materialart
function M(g, geo, f, o = {}) {
  if (geo.index) { const alt = geo; geo = geo.toNonIndexed(); alt.dispose(); }
  if (f !== null && f !== undefined) faerbe(geo, f);
  const m = new THREE.Mesh(geo, o.m && o.m.isMaterial ? o.m : material(o.m || "matt"));
  if (o.pos) m.position.set(o.pos[0], o.pos[1], o.pos[2]); if (o.dreh) m.rotation.set(o.dreh[0], o.dreh[1], o.dreh[2]); if (o.skala) (typeof o.skala === "number" ? m.scale.setScalar(o.skala) : m.scale.set(o.skala[0], o.skala[1], o.skala[2]));
  m.castShadow = o.schatten !== false; m.receiveShadow = o.empfang !== false; if (o.uv !== undefined) m.userData.uv = o.uv; g.add(m); return m;
}
/** Kasten. Ort = Mitte der Grundfläche (y = Unterkante). o.rund = Kantenradius. */
const K = (g, [b, h, t], [x, y, z], f, o = {}) => M(g, o.rund ? rundKasten(b, h, t, o.rund, o.seg ?? 1) : new THREE.BoxGeometry(b, h, t), f, { ...o, pos: [x, y + h / 2, z] });
/** Zylinder [Radius oben, Radius unten, Höhe, Ecken]. Stehend: y = Unterkante. o.achse "x" oder "z": liegend, Ort = Mitte. */
const Z = (g, [ro, ru, h, n = 12], [x, y, z], f, o = {}) => M(g, new THREE.CylinderGeometry(ro, ru, h, n, 1, !!o.offen), f, { ...o, pos: [x, o.achse ? y : y + h / 2, z], dreh: o.dreh || (o.achse === "x" ? [0, 0, PI / 2] : o.achse === "z" ? [PI / 2, 0, 0] : undefined) });
/** Kugel. Ort = Mitte. */
const KU = (g, r, [x, y, z], f, o = {}) => M(g, new THREE.SphereGeometry(r, o.n ?? 12, o.n2 ?? 8), f, { ...o, pos: [x, y, z] });
/** Drehkörper aus einem Profil [[Radius, Höhe], ...] von unten nach oben. Doppelte Punkte ergeben eine scharfe Kante. */
const D = (g, profil, [x, y, z], f, o = {}) => M(g, new THREE.LatheGeometry(profil.map(([r, yy]) => new THREE.Vector2(Math.max(r, 0.0001), yy)), o.n ?? 16), f, { ...o, pos: [x, y, z] });
/** Rohr durch Punkte [[x, y, z], ...]. */
const RO = (g, punkte, rad, f, o = {}) => M(g, rohrGeo(punkte.map((p) => (p.isVector3 ? p : new V3(p[0], p[1], p[2]))), rad, o.n ?? 8, o.kappe !== false, o.kachel), f, o);
/** Untergruppe an einem Ort mit Drehung um die Hochachse. frei = bleibt als eigene Gruppe erhalten (zum Bewegen). */
function gruppe(g, [x, y, z] = [0, 0, 0], drehY = 0, frei = false) { const n = new THREE.Group(); n.position.set(x, y, z); n.rotation.y = drehY; if (frei) n.userData.frei = true; g.add(n); return n; }
/** Warme Lichtquelle. Stärke folgt der Licht-Stimmung der Bühne (siehe anmelden). immer = Mindeststärke auch am Tag (0..1). */
function licht(g, [x, y, z], { farbe: f = 0xffb45a, staerke = 10, weite = 8, immer = 0 } = {}) { const l = new THREE.PointLight(f, 0, weite, 1.6); l.position.set(x, y, z); l.userData = { basis: staerke, immer }; g.add(l); return l; }

// ------------------------------------------------------------------ Textur auflegen und zusammenführen
function uvKiste(geo, kachel, laengs, sk, versatz) {
  const p = geo.attributes.position.array, n = p.length / 9, uv = new Float32Array(n * 6), s = sk ? [sk.x, sk.y, sk.z] : [1, 1, 1]; let L = -1;
  if (laengs) { geo.computeBoundingBox(); const q = geo.boundingBox.getSize(new V3()); q.x *= s[0]; q.y *= s[1]; q.z *= s[2]; L = q.x >= q.y && q.x >= q.z ? 0 : q.y >= q.z ? 1 : 2; }
  const ou = versatz ? versatz[0] : 0, ov = versatz ? versatz[1] : 0;
  for (let f = 0; f < n; f++) { const i = f * 9, ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
    const nx = Math.abs((ay * bz - az * by) * s[1] * s[2]), ny = Math.abs((az * bx - ax * bz) * s[0] * s[2]), nz = Math.abs((ax * by - ay * bx) * s[0] * s[1]);
    let a, b, vz = 1; if (nx >= ny && nx >= nz) { a = 2; b = 1; } else if (ny >= nz) { a = 0; b = 2; vz = -1; } else { a = 0; b = 1; }
    if (L >= 0 && b === L) { const t = a; a = b; b = t; vz = 1; }
    for (let k = 0; k < 3; k++) { uv[f * 6 + k * 2] = p[i + k * 3 + a] * s[a] / kachel + ou; uv[f * 6 + k * 2 + 1] = vz * p[i + k * 3 + b] * s[b] / kachel + ov; } }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}
function wende(geo) { for (const at of Object.values(geo.attributes)) { const k = at.itemSize, a = at.array; for (let i = 0; i < at.count; i += 3) for (let j = 0; j < k; j++) { const t = a[(i + 1) * k + j]; a[(i + 1) * k + j] = a[(i + 2) * k + j]; a[(i + 2) * k + j] = t; } } }
/**
 * Führt alle Netze einer Gruppe je Material zu einem Netz zusammen und legt dabei die Texturen auf. Macht jedes bau() am Ende selbst.
 * Untergruppen mit userData.frei bleiben eigene Gruppen (Türblatt, eingesetzte Möbel) und werden für sich zusammengeführt.
 */
export function fertig(g) {
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), m4 = new THREE.Matrix4(), stapel = new Map(), alt = [];
  const sammle = (o) => { for (const c of o.children) { if (c.userData.frei) { if (!c.userData.fertig) fertig(c); continue; } if (c.isMesh && !c.isInstancedMesh && !c.userData.fest) alt.push(c); else sammle(c); } };
  sammle(g);
  for (const c of alt) {
    const geo = c.geometry, mat = c.material, modus = c.userData.uv ?? mat.userData.uv, k = mat.userData.kachel || 1, w = c.matrixWorld.elements;
    if (modus === "lokal" || modus === "laengs") uvKiste(geo, k, modus === "laengs", c.scale, modus === "laengs" ? [(w[12] * 0.731 + w[13] * 0.317 + w[14] * 0.553) % 1, (w[12] * 0.413 + w[13] * 0.877 + w[14] * 0.239) % 1] : null);
    m4.multiplyMatrices(inv, c.matrixWorld); geo.applyMatrix4(m4); if (m4.determinant() < 0) wende(geo);
    if (modus === "welt") uvKiste(geo, k, false);
    const n = geo.attributes.position.count; if (!geo.attributes.normal) geo.computeVertexNormals();
    if (!geo.attributes.uv) geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    if (!geo.attributes.color) geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    const key = mat.uuid + (c.castShadow ? "s" : "-") + (c.receiveShadow ? "e" : "-"); let e = stapel.get(key); if (!e) stapel.set(key, (e = { mat, wirft: c.castShadow, empf: c.receiveShadow, geos: [], n: 0 })); e.geos.push(geo); e.n += n;
    c.parent.remove(c);
  }
  const putze = (o) => { for (const c of [...o.children]) { if (c.userData.frei || c.isMesh || c.isLight) continue; putze(c); if (!c.children.length) o.remove(c); } };
  putze(g);
  for (const e of stapel.values()) {
    const pos = new Float32Array(e.n * 3), nor = new Float32Array(e.n * 3), col = new Float32Array(e.n * 3), uv = new Float32Array(e.n * 2); let o = 0;
    for (const geo of e.geos) { const a = geo.attributes; pos.set(a.position.array, o * 3); nor.set(a.normal.array, o * 3); col.set(a.color.array, o * 3); uv.set(a.uv.array, o * 2); o += a.position.count; geo.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const m = new THREE.Mesh(geo, e.mat); m.name = e.mat.name; m.castShadow = e.wirft; m.receiveShadow = e.empf; m.userData.uv = "eigen"; g.add(m);
  }
  g.userData.fertig = true; return g;
}

// ------------------------------------------------------------------ Licht: leuchtende Flächen und Lampen an die Bühne melden
/** Meldet Lampen und leuchtende Materialien eines Teils an die Bühne B. Danach folgen sie setzeLicht(B, ...). Nach baueWelt(B, ...) aufrufen. */
export function anmelden(B, g) {
  const s = B.lampenStaerke || 0;
  g.traverse((o) => {
    if (o.isLight && o.userData.basis !== undefined) { if (!B.lampen.includes(o)) B.lampen.push(o); o.intensity = o.userData.basis * Math.max(s, o.userData.immer || 0); }
    else if (o.isMesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m.userData.basis !== undefined) { if (!B.leuchtend.includes(m)) B.leuchtend.push(m); m.emissiveIntensity = m.userData.basis * Math.max(s, m.userData.immer || 0); }
  });
  return g;
}
/** Nimmt die Lampen eines Teils wieder aus der Bühne und gibt seine Netze frei (gemeinsame Materialien bleiben). */
export function entferne(B, g) {
  g.traverse((o) => { if (o.isLight && B) { const i = B.lampen.indexOf(o); if (i >= 0) B.lampen.splice(i, 1); } if (o.isMesh) { o.geometry.dispose(); for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m.userData.eigen) { m.map?.dispose(); m.dispose(); if (B) { const i = B.leuchtend.indexOf(m); if (i >= 0) B.leuchtend.splice(i, 1); } } } });
  g.parent?.remove(g);
}
/** Setzt die Helligkeit aller gemeldeten Lampen und Flächen neu. Nötig, wenn zwei Bühnen dieselben Materialien mit verschiedener Stimmung zeigen. */
export function lichtAuffrischen(B) { const s = B.lampenStaerke || 0; for (const l of B.lampen) l.intensity = l.userData.basis * Math.max(s, l.userData.immer || 0); for (const m of B.leuchtend) m.emissiveIntensity = m.userData.basis * Math.max(s, m.userData.immer || 0); }

// ------------------------------------------------------------------ Rahmen für alle Teile
/** Eintrag im Bausatz. baue(g, R, opt) füllt die Gruppe g, R = Zufall aus opt.saat. extra: klein (Streuteil ohne Schatten), ansicht (Hinweise für die Ansichtsseite). */
function teil(name, text, baue, extra = {}) {
  return { name, text, ...extra, bau(opt = {}) {
    const saat = opt.saat ?? 1, g = new THREE.Group(); g.name = name; baue(g, zufall(name + "|" + saat), opt); fertig(g);
    g.userData.saat = saat; if (opt.B) anmelden(opt.B, g); return g; } };
}
/** Setzt ein fertiges Teil des Bausatzes in eine Gruppe ("gruppe.teil"). Es bleibt eine eigene Untergruppe; merk = Name unter g.userData.teile. */
export function setze(g, pfad, opt = {}, [x, y, z] = [0, 0, 0], drehY = 0, merk = null) {
  const [gr, id] = pfad.split("."), e = BAUSATZ[gr]?.[id]; if (!e) throw new Error("Bausatz: Teil " + pfad + " gibt es nicht");
  const t = e.bau(opt); t.position.set(x, y, z); t.rotation.y = drehY; t.userData.frei = true; g.add(t); if (merk) (g.userData.teile ||= {})[merk] = t; return t;
}

// ================================================================== GRAS
/** Ein Halm oder Blatt: Band aus seg Abschnitten, das sich in Richtung gier neigt (neig) und weiter biegt (bieg). Liefert die Spitze. */
function halm(S, { x = 0, y = 0, z = 0, gier = 0, lang = 0.15, breit = 0.015, neig = 0, bieg = 0.5, seg = 3, c0, c1, form = "spitz" }) {
  const dx = Math.sin(gier), dz = Math.cos(gier), sx = dz, sz = -dx, sl = lang / seg; let px = x, py = y, pz = z, L = null, Rr = null, Nv = null, Cv = null;
  for (let i = 0; i <= seg; i++) { const t = i / seg, th = neig + bieg * t, st = Math.sin(th), ct = Math.cos(th);
    const w = i === seg ? 0 : (form === "blatt" ? Math.pow(Math.sin(PI * (0.12 + 0.88 * t)), 0.7) : form === "band" ? 1 : 1 - Math.pow(t, 1.5)) * breit / 2;
    const l = new V3(px - sx * w, py, pz - sz * w), r = new V3(px + sx * w, py, pz + sz * w), n = new V3(-ct * dx * 0.5, st * 0.5 + 0.9, -ct * dz * 0.5).normalize(), cc = c0.clone().lerp(c1, Math.pow(t, 0.8));
    if (L) { S.tri(L, Rr, r, Nv, Nv, n, Cv, Cv, cc, true); if (w > 0) S.tri(L, r, l, Nv, n, n, Cv, cc, cc, true); }
    L = l; Rr = r; Nv = n; Cv = cc; if (i < seg) { px += st * dx * sl; py += ct * sl; pz += st * dz * sl; } }
  return new V3(px, py, pz);
}
/** Büschel: n Halme in einem Kreis, außen stärker nach außen geneigt. Bereiche als [min, max]. */
function bueschel(S, R, { n, radius, lang, breit, neig = [0, 0.35], bieg = [0.2, 0.8], seg = 3, form = "spitz", farben, x = 0, z = 0 }) {
  for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * radius, [c0, c1] = farben();
    halm(S, { x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, gier: Math.atan2(Math.cos(a), Math.sin(a)) + R.b(-0.9, 0.9), lang: R.b(lang[0], lang[1]), breit: R.b(breit[0], breit[1]), neig: d / radius * 0.45 + R.b(neig[0], neig[1]), bieg: R.b(bieg[0], bieg[1]), seg, form, c0, c1 }); }
}
const GRUEN = [0x4f9a36, 0x62ad3e, 0x78b944, 0x8fc04a, 0x5aa648, 0x6aa33a];
/** Farbgeber für Halme: unten dunkel, oben der Ton des Büschels mit kleiner Abweichung je Halm. */
function grasTon(R, f) { const basis = ton(f ?? R.w(GRUEN), R, 0.03, 0.05, 0.015); return () => { const c1 = ton(basis, R, 0.07, 0.08, 0.02); return [c1.clone().multiplyScalar(0.42), c1]; }; }
const OBEN = new V3(0, 1, 0);
function bluete(g, S, R, p, art, f) {
  const c = farbe(f), cd = c.clone().multiplyScalar(0.75), O = { n: 8, n2: 6, schatten: false, m: "glatt" };
  if (art === "margerite") { KU(g, 0.015, [p.x, p.y + 0.003, p.z], 0xf2c230, { ...O, skala: [1, 0.6, 1] });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, ca = Math.cos(a), sa = Math.sin(a); const sp = new V3(p.x + ca * 0.044, p.y + 0.006, p.z + sa * 0.044), l = new V3(p.x + ca * 0.024 - sa * 0.01, p.y, p.z + sa * 0.024 + ca * 0.01), r = new V3(p.x + ca * 0.024 + sa * 0.01, p.y, p.z + sa * 0.024 - ca * 0.01); S.tri(p, l, sp, OBEN, OBEN, OBEN, cd, c, c, true); S.tri(p, sp, r, OBEN, OBEN, OBEN, cd, c, c, true); } }
  else if (art === "mohn") { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + R.b(-0.2, 0.2), ca = Math.cos(a), sa = Math.sin(a), n = new V3(-ca * 0.45, 0.85, -sa * 0.45).normalize();
      const sp = new V3(p.x + ca * 0.045, p.y + 0.034, p.z + sa * 0.045), l = new V3(p.x + ca * 0.03 - sa * 0.032, p.y + 0.024, p.z + sa * 0.03 + ca * 0.032), r = new V3(p.x + ca * 0.03 + sa * 0.032, p.y + 0.024, p.z + sa * 0.03 - ca * 0.032); S.tri(p, l, sp, n, n, n, cd, c, c, true); S.tri(p, sp, r, n, n, n, cd, c, c, true); }
    KU(g, 0.011, [p.x, p.y + 0.012, p.z], 0x2b2a20, O); }
  else if (art === "glocke") KU(g, 0.017, [p.x, p.y - 0.008, p.z], c, { ...O, skala: [1, 1.4, 1] });
  else KU(g, 0.021, [p.x, p.y, p.z], c, { ...O, skala: [1, 0.7, 1] });
}
const BLUETEN = [["margerite", 0xfafafa], ["mohn", 0xd8322a], ["glocke", 0x7a5ad0], ["knopf", 0xf2c81e], ["knopf", 0xe86aa8], ["margerite", 0xf6d94a], ["glocke", 0x4a8ae0]];
const GRAS_OPT = { klein: true, ansicht: { boden: "gras" } };
const GRAS_T = {
  kurz: teil("Kurze Halme", "Dichtes kurzes Büschel, 8 bis 16 cm. Die Grundfüllung jeder Wiese.", (g, R, o) => { const S = new Sammlung(), hm = o.hoehe ?? 1, h = R.b(0.09, 0.16) * hm;
    bueschel(S, R, { n: R.i(16, 28), radius: R.b(0.05, 0.1), lang: [h * 0.55, h * 1.15], breit: [0.012, 0.02], farben: grasTon(R, o.farbe) }); M(g, S.geo(), null, { m: "blatt" }); }, GRAS_OPT),
  lang: teil("Lange gebogene Halme", "Hohes Gras, 30 bis 60 cm, die Halme hängen im Bogen über. Mit einzelnen Rispen.", (g, R, o) => { const S = new Sammlung(), hm = o.hoehe ?? 1, h = R.b(0.32, 0.58) * hm, f = grasTon(R, o.farbe);
    bueschel(S, R, { n: R.i(14, 24), radius: R.b(0.05, 0.09), lang: [h * 0.6, h * 1.1], breit: [0.014, 0.023], bieg: [0.7, 1.7], seg: 5, farben: f });
    for (let i = 0, n = R.i(0, 3); i < n; i++) { const [c0] = f(), stroh = ton(0xcdb96a, R, 0.05), gier = R() * TAU, sp = halm(S, { x: R.b(-0.03, 0.03), z: R.b(-0.03, 0.03), gier, lang: h * R.b(1.1, 1.35), breit: 0.006, neig: R.b(0, 0.2), bieg: R.b(0.2, 0.5), seg: 4, c0, c1: stroh, form: "band" });
      halm(S, { x: sp.x, y: sp.y - 0.01, z: sp.z, gier, lang: R.b(0.06, 0.1), breit: 0.02, neig: 0.5, bieg: 0.5, seg: 3, c0: stroh, c1: hell(stroh, 0.25), form: "blatt" }); }
    M(g, S.geo(), null, { m: "blatt" }); }, GRAS_OPT),
  breit: teil("Breite Blätter", "Rosette aus breiten Blättern am Boden (Wegerich, Ampfer).", (g, R, o) => { const S = new Sammlung(), hm = o.hoehe ?? 1;
    bueschel(S, R, { n: R.i(7, 12), radius: 0.03, lang: [0.14 * hm, 0.3 * hm], breit: [0.05, 0.09], neig: [0.35, 1.0], bieg: [0.3, 0.9], seg: 5, form: "blatt", farben: grasTon(R, o.farbe ?? R.w([0x4f9a3c, 0x5fa844, 0x3f8a3a])) });
    M(g, S.geo(), null, { m: "blatt" }); }, GRAS_OPT),
  blueten: teil("Büschel mit Blüten", "Gras mit drei bis sieben Blüten an Stielen. Art und Farbe der Blüten je Saat.", (g, R, o) => { const S = new Sammlung(), f = grasTon(R, o.farbe), [art, bf] = o.bluete ? [o.bluete, o.bluetenfarbe ?? 0xfafafa] : R.w(BLUETEN);
    bueschel(S, R, { n: R.i(12, 20), radius: R.b(0.06, 0.1), lang: [0.07, 0.17], breit: [0.012, 0.02], farben: f });
    for (let i = 0, n = R.i(3, 7); i < n; i++) { const [c0, c1] = f(), a = R() * TAU, d = R.b(0, 0.08), sp = halm(S, { x: Math.cos(a) * d, z: Math.sin(a) * d, gier: R() * TAU, lang: R.b(0.14, 0.3), breit: 0.007, neig: R.b(0, 0.25), bieg: R.b(0, 0.3), seg: 3, c0, c1, form: "band" }); bluete(g, S, R, sp, art, ton(bf, R, 0.04)); }
    M(g, S.geo(), null, { m: "blatt" }); }, GRAS_OPT),
  schilf: teil("Schilf", "Hohe Halme mit braunen Kolben und langen Blättern, 1 bis 1,7 m. Für Ufer und Gräben.", (g, R, o) => { const S = new Sammlung(), hm = o.hoehe ?? 1, f = grasTon(R, o.farbe ?? R.w([0x6a9a3a, 0x7fa64a, 0x86a04a]));
    for (let i = 0, n = R.i(5, 9); i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 0.16, x = Math.cos(a) * d, z = Math.sin(a) * d, h = R.b(1.0, 1.7) * hm, lx = R.b(-0.14, 0.14), lz = R.b(-0.14, 0.14), pk = (t) => [x + lx * t * t, h * t, z + lz * t * t];
      RO(g, [pk(0), pk(0.5), pk(1)], [0.01, 0.008, 0.004], ton(0x8a9a4a, R), { n: 5, m: "blatt" });
      if (R.ja(0.75)) RO(g, [pk(0.74), pk(0.78), pk(0.9), pk(0.93)], [0.008, 0.024, 0.024, 0.008], ton(0x6b4226, R, 0.03), { n: 7, m: "matt" });
      for (let k = 0; k < 2; k++) { const [c0, c1] = f(); halm(S, { x, z, gier: R() * TAU, lang: h * R.b(0.5, 0.9), breit: R.b(0.022, 0.032), neig: R.b(0.08, 0.3), bieg: R.b(0.4, 1.0), seg: 6, c0, c1 }); } }
    M(g, S.geo(), null, { m: "blatt" }); }, { ansicht: { boden: "gras", figur: true } }),
  klee: teil("Klee und Bodendecker", "Flacher Teppich aus dreiteiligen Blättchen, dazu ein paar weiße Blütenköpfe.", (g, R, o) => { const S = new Sammlung(), rad = R.b(0.12, 0.2), gr = ton(o.farbe ?? R.w([0x4f9a3c, 0x5aa648, 0x3f8f3f]), R);
    for (let i = 0, n = R.i(22, 40); i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * rad, x = Math.cos(a) * d, z = Math.sin(a) * d, h = R.b(0.025, 0.07), rr = R.b(0.014, 0.022), c = ton(gr, R, 0.06), cd = c.clone().multiplyScalar(0.55), ch = hell(c, 0.3), dreh = R() * TAU;
      halm(S, { x, z, gier: 0, lang: h, breit: 0.005, seg: 1, bieg: 0, c0: cd, c1: cd, form: "band" });
      for (let k = 0; k < 3; k++) { const b = dreh + k / 3 * TAU, cx = x + Math.cos(b) * rr * 0.95, cz = z + Math.sin(b) * rr * 0.95, mi = new V3(cx, h + 0.005, cz), n = new V3(Math.cos(b) * 0.3, 1, Math.sin(b) * 0.3).normalize();
        for (let j = 0; j < 6; j++) { const p1 = new V3(cx + Math.cos(j / 6 * TAU) * rr, h, cz + Math.sin(j / 6 * TAU) * rr), p2 = new V3(cx + Math.cos((j + 1) / 6 * TAU) * rr, h, cz + Math.sin((j + 1) / 6 * TAU) * rr); S.tri(mi, p1, p2, n, n, n, ch, c, c, true); } } }
    for (let i = 0, n = R.i(1, 4); i < n; i++) { const a = R() * TAU, d = R() * rad * 0.8, cd = gr.clone().multiplyScalar(0.6), sp = halm(S, { x: Math.cos(a) * d, z: Math.sin(a) * d, gier: R() * TAU, lang: R.b(0.07, 0.11), breit: 0.005, neig: R.b(0, 0.2), bieg: 0.1, seg: 2, c0: cd, c1: cd, form: "band" }); KU(g, 0.015, [sp.x, sp.y, sp.z], ton(0xf3e9f0, R, 0.02), { n: 8, n2: 6, schatten: false }); }
    M(g, S.geo(), null, { m: "blatt" }); }, GRAS_OPT),
  farn: teil("Farn", "Wedel mit Fiederblättchen, die im Bogen nach außen fallen. Für Waldboden und Schatten.", (g, R, o) => { const S = new Sammlung(), n = R.i(6, 10), a0 = R() * TAU, gr = ton(o.farbe ?? R.w([0x3f8a3a, 0x4a9640, 0x357a3a]), R), hm = o.hoehe ?? 1;
    for (let i = 0; i < n; i++) { const gier = a0 + i / n * TAU + R.b(-0.25, 0.25), L = R.b(0.35, 0.6) * hm, neig = R.b(0.3, 0.7), bieg = R.b(0.7, 1.3), seg = 10, dx = Math.sin(gier), dz = Math.cos(gier), c = ton(gr, R, 0.05), cd = c.clone().multiplyScalar(0.5), s = new V3(dz, 0, -dx); let p = new V3(dx * 0.02, 0, dz * 0.02);
      for (let k = 0; k <= seg; k++) { const t = k / seg, th = neig + bieg * t, T = new V3(Math.sin(th) * dx, Math.cos(th), Math.sin(th) * dz), q = p.clone().addScaledVector(T, L / seg), nrm = new V3(-Math.cos(th) * dx * 0.4, Math.sin(th) * 0.4 + 0.9, -Math.cos(th) * dz * 0.4).normalize();
        if (k < seg) S.tri(p.clone().addScaledVector(s, 0.004), p.clone().addScaledVector(s, -0.004), q, nrm, nrm, nrm, cd, cd, cd, true);
        if (k > 0 && k < seg) { const fl = L * 0.3 * Math.sin(PI * (0.12 + 0.85 * t)), fc = cd.clone().lerp(c, 0.4 + 0.6 * t); for (const vz of [-1, 1]) { const sp = p.clone().addScaledVector(s, vz * fl).addScaledVector(T, fl * 0.3); sp.y -= fl * 0.18; S.tri(p.clone().addScaledVector(T, -L / seg * 0.42), p.clone().addScaledVector(T, L / seg * 0.42), sp, nrm, nrm, nrm, fc, fc, c, true); } }
        p = q; } }
    M(g, S.geo(), null, { m: "blatt" }); }, GRAS_OPT),
  getreide: teil("Getreide", "Goldene Halme mit Ähren, 80 cm bis 1 m. Dicht gestreut ergibt das ein Kornfeld.", (g, R, o) => { const S = new Sammlung(), hm = o.hoehe ?? 1, gold = ton(o.farbe ?? R.w([0xd9b24a, 0xe0bd58, 0xcfa53c]), R);
    for (let i = 0, n = R.i(8, 14); i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 0.12, x = Math.cos(a) * d, z = Math.sin(a) * d, gier = R() * TAU, c1 = ton(gold, R, 0.05), c0 = c1.clone().multiplyScalar(0.55), neig = R.b(0, 0.14), bieg = R.b(0.1, 0.4), lang = R.b(0.72, 0.98) * hm;
      const sp = halm(S, { x, z, gier, lang, breit: 0.009, neig, bieg, seg: 4, c0, c1, form: "band" }), th = neig + bieg, dir = new V3(Math.sin(th) * Math.sin(gier), Math.cos(th), Math.sin(th) * Math.cos(gier));
      RO(g, [sp.clone().addScaledVector(dir, -0.01), sp.clone().addScaledVector(dir, 0.02), sp.clone().addScaledVector(dir, 0.07), sp.clone().addScaledVector(dir, 0.1)], [0.006, 0.015, 0.012, 0.003], ton(0xc99a34, R, 0.04), { n: 6, schatten: false });
      halm(S, { x, z, gier: R() * TAU, lang: lang * R.b(0.35, 0.6), breit: 0.018, neig: R.b(0.2, 0.5), bieg: R.b(0.6, 1.2), seg: 4, c0, c1 }); }
    M(g, S.geo(), null, { m: "blatt" }); }, { ansicht: { boden: "gras", figur: true } }),
  pilze: teil("Pilze", "Zwei bis fünf Pilze: rot mit weißen Punkten, braun oder gelb, je Saat.", (g, R, o) => { const [hut, stiel, punkte] = R.w([[0xd4302a, 0xf4efe2, true], [0x8a5a34, 0xe9dcc2, false], [0xe8a02c, 0xf0d9a0, false], [0xc9bfae, 0xf2ece0, false]]);
    for (let i = 0, n = R.i(2, 5); i < n; i++) { const a = R() * TAU, d = i ? R.b(0.05, 0.14) : 0, h = R.b(0.05, 0.11), rs = h * R.b(0.14, 0.2), rc = h * R.b(0.42, 0.62), s = gruppe(g, [Math.cos(a) * d, 0, Math.sin(a) * d]); s.rotation.set(R.b(-0.2, 0.2), 0, R.b(-0.2, 0.2));
      D(s, [[rs * 1.3, 0], [rs, h * 0.3], [rs * 0.85, h]], [0, 0, 0], ton(stiel, R, 0.02), { n: 8 }); const hf = ton(hut, R, 0.04);
      M(s, new THREE.SphereGeometry(rc, 12, 5, 0, TAU, 0, PI / 2), hf, { pos: [0, h - rc * 0.1, 0], skala: [1, 0.72, 1], m: "glatt" }); M(s, new THREE.CircleGeometry(rc, 12), hell(stiel, -0.1), { pos: [0, h - rc * 0.1, 0], dreh: [PI / 2, 0, 0] });
      if (punkte) for (let k = 0; k < 7; k++) { const th = R.b(0.15, 1.2), ph = R() * TAU; KU(s, rc * R.b(0.07, 0.13), [Math.sin(th) * Math.cos(ph) * rc, h - rc * 0.1 + Math.cos(th) * rc * 0.72, Math.sin(th) * Math.sin(ph) * rc], 0xfaf6ea, { n: 6, n2: 4, schatten: false }); } } }, GRAS_OPT),
};

// ================================================================== STEINE
const GRAU = [0x9a9690, 0x8b9098, 0xb3aa99, 0x7f7c78, 0xa69886, 0x8f8a80, 0x9c8f86];
/** Ein Stein: verformter Klumpen, gefleckt, unten dunkler, auf Wunsch mit Moos auf den Flächen nach oben. sink = Anteil, der im Boden steckt. */
function stein(g, R, r, [x, y, z], { f = null, moos = 0, sink = 0.14, ...ko } = {}) {
  const geo = klumpen(r, R.i(1, 999999), ko); geo.computeBoundingBox(); const bb = geo.boundingBox, hoch = bb.max.y - bb.min.y || 1; geo.translate(0, -bb.min.y - hoch * sink, 0);
  const p = geo.attributes.position, nr = geo.attributes.normal, n = p.count, col = new Float32Array(n * 3), N = rauschen(R.i(1, 999999)), basis = ton(f ?? R.w(GRAU), R, 0.04, 0.03), gruen = ton(0x5f8f3a, R, 0.03), c = new THREE.Color(), fq = 2.2 / r;
  for (let i = 0; i < n; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i); c.copy(basis).multiplyScalar((0.78 + 0.4 * N(px * fq, py * fq, pz * fq)) * misch(0.7, 1.05, stufe(0, hoch * 0.55, py)));
    if (moos) c.lerp(gruen, stufe(0.3, 0.8, nr.getY(i)) * stufe(0.62 - moos * 0.45, 0.82 - moos * 0.35, N(px * fq * 0.6 + 9, py * fq * 0.6, pz * fq * 0.6 + 4) + moos * 0.25));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); const m = M(g, geo, null, { m: "stein", pos: [x, y, z], dreh: [0, R() * TAU, 0] }); m.userData.hoch = hoch * (1 - sink); return m;
}
const flachSk = (R) => [R.b(0.9, 1.3), R.b(0.45, 0.7), R.b(0.7, 1.05)];
const STEIN_OPT = { klein: true, ansicht: { boden: "gras" } }, FELS_OPT = { ansicht: { boden: "gras", figur: true } };
const STEIN_T = {
  kiesel: teil("Kiesel", "Ein einzelner runder Kiesel, 6 bis 14 cm.", (g, R, o) => { stein(g, R, R.b(0.03, 0.07) * (o.groesse ?? 1), [0, 0, 0], { fein: 2, kraft: 0.12, skala: flachSk(R), f: o.farbe }); }, STEIN_OPT),
  steinchen: teil("Steinchen-Gruppe", "Fünf bis zehn kleine Steine dicht beieinander, verschieden groß und getönt.", (g, R, o) => { for (let i = 0, n = R.i(5, 10); i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 0.2; stein(g, R, R.b(0.014, 0.05) * (o.groesse ?? 1), [Math.cos(a) * d, 0, Math.sin(a) * d], { fein: 1, kraft: 0.14, skala: flachSk(R), f: o.farbe }); } }, STEIN_OPT),
  kies: teil("Kiesfleck", "40 bis 70 flache Kiesel auf knapp einem Meter. Für Wege, Ufer, Gleisbett.", (g, R, o) => { for (let i = 0, n = R.i(40, 70); i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 0.45; stein(g, R, R.b(0.012, 0.032), [Math.cos(a) * d, 0, Math.sin(a) * d], { fein: 1, kraft: 0.12, skala: flachSk(R), f: o.farbe, sink: 0.25 }); } }, STEIN_OPT),
  brocken: teil("Brocken", "Kantiger Felsbrocken, 50 cm bis 1 m, mit abgeschlagenen Flächen und ein, zwei Begleitern.", (g, R, o) => { const r = R.b(0.28, 0.5) * (o.groesse ?? 1), f = o.farbe ?? R.w(GRAU);
    stein(g, R, r, [0, 0, 0], { fein: 2, kraft: 0.2, schnitte: R.i(5, 9), kantig: true, skala: [R.b(0.9, 1.3), R.b(0.65, 0.95), R.b(0.8, 1.1)], f });
    for (let i = 0, n = R.i(1, 3); i < n; i++) { const a = R() * TAU; stein(g, R, r * R.b(0.18, 0.34), [Math.cos(a) * r * 1.35, 0, Math.sin(a) * r * 1.35], { fein: 1, kraft: 0.2, schnitte: 4, kantig: true, f }); } }, FELS_OPT),
  platte: teil("Flache Platten", "Ein bis drei flache Steinplatten übereinander. Gut als Trittstein oder Sitzstein.", (g, R, o) => { const f = o.farbe ?? R.w(GRAU); let y = 0, r = R.b(0.34, 0.52) * (o.groesse ?? 1);
    for (let i = 0, n = o.anzahl ?? R.i(1, 3); i < n; i++) { const m = stein(g, R, r, [i ? R.b(-0.06, 0.06) : 0, y, i ? R.b(-0.06, 0.06) : 0], { fein: 2, kraft: 0.14, schnitte: 6, kantig: true, skala: [R.b(1.05, 1.3), R.b(0.14, 0.2), R.b(0.85, 1.05)], f, sink: i ? 0.05 : 0.15 }); y += m.userData.hoch * 0.92; r *= R.b(0.72, 0.88); } }, FELS_OPT),
  moosfels: teil("Moosiger Fels", "Runder Fels mit Moos auf der Oberseite, Moospolstern und Gras am Fuß.", (g, R, o) => { const r = R.b(0.45, 0.72) * (o.groesse ?? 1), sk = [R.b(1, 1.3), R.b(0.7, 0.9), R.b(0.85, 1.1)], S = new Sammlung();
    stein(g, R, r, [0, 0, 0], { fein: 3, kraft: 0.24, schnitte: 3, skala: sk, moos: 0.75, f: o.farbe });
    for (let i = 0, n = R.i(3, 6); i < n; i++) { const th = R.b(0.1, 0.9), ph = R() * TAU, rr = r * R.b(0.12, 0.24); M(g, faerbe(klumpen(rr, R.i(1, 9999), { fein: 1, kraft: 0.2, skala: [1, 0.5, 1] }), ton(0x5f9a3c, R, 0.05)), null, { m: "laub", pos: [Math.sin(th) * Math.cos(ph) * r * sk[0] * 0.86, Math.cos(th) * r * sk[1] * 1.5, Math.sin(th) * Math.sin(ph) * r * sk[2] * 0.86] }); }
    for (let i = 0; i < 4; i++) { const a = R() * TAU; bueschel(S, R, { n: 9, radius: 0.06, lang: [0.08, 0.2], breit: [0.012, 0.02], farben: grasTon(R), x: Math.cos(a) * r * sk[0] * 1.02, z: Math.sin(a) * r * sk[2] * 1.02 }); }
    M(g, S.geo(), null, { m: "blatt", schatten: false }); }, FELS_OPT),
  haufen: teil("Steinhaufen", "Sieben bis zwölf Steine zu einem Haufen geschichtet.", (g, R, o) => { const f = o.farbe ?? R.w(GRAU), gr = o.groesse ?? 1, n0 = R.i(5, 7), a0 = R() * TAU, O = () => ({ fein: 2, kraft: 0.2, schnitte: 5, kantig: true, skala: [R.b(0.9, 1.25), R.b(0.6, 0.85), R.b(0.8, 1.05)], f, sink: 0.1 });
    for (let i = 0; i < n0; i++) { const a = a0 + i / n0 * TAU; stein(g, R, R.b(0.13, 0.2) * gr, [Math.cos(a) * 0.27 * gr, 0, Math.sin(a) * 0.27 * gr], O()); }
    for (let i = 0, n = R.i(2, 4); i < n; i++) { const a = R() * TAU; stein(g, R, R.b(0.12, 0.17) * gr, [Math.cos(a) * 0.11 * gr, 0.15 * gr, Math.sin(a) * 0.11 * gr], O()); }
    stein(g, R, R.b(0.1, 0.14) * gr, [R.b(-0.03, 0.03), 0.3 * gr, R.b(-0.03, 0.03)], O()); }, FELS_OPT),
  findling: teil("Findling", "Großer runder Stein, 1,6 bis 2,4 m breit. Dahinter kann sich eine Figur verstecken.", (g, R, o) => { const r = R.b(0.8, 1.15) * (o.groesse ?? 1);
    stein(g, R, r, [0, 0, 0], { fein: 3, kraft: 0.2, schnitte: 2, skala: [R.b(1.05, 1.3), R.b(0.72, 0.9), R.b(0.85, 1.05)], moos: 0.25, f: o.farbe, sink: 0.18 });
    const a = R() * TAU; stein(g, R, r * R.b(0.2, 0.3), [Math.cos(a) * r * 1.3, 0, Math.sin(a) * r * 1.3], { fein: 2, kraft: 0.18, schnitte: 3, f: o.farbe }); }, FELS_OPT),
};

// ================================================================== BÄUME
const RINDE = [0x6b4a32, 0x5c4534, 0x7a5a3c, 0x66503e];
const LAUB = { fruehling: [0x4f9a3c, 0x72b646, 0x3d7f38], sommer: [0x3f8a3a, 0x5aa648, 0x2f6f34], hell: [0x74b648, 0x9ccc52, 0x559c3c], herbst: [0xd98a2b, 0xe8b53a, 0xb5532a], dunkel: [0x2f6b4f, 0x3f8560, 0x234f3c] };
const richtung = (gier, steil) => new V3(Math.sin(gier) * Math.sin(steil), Math.cos(steil), Math.cos(gier) * Math.sin(steil));     // steil = Winkel zur Senkrechten
function entlang(P, t) { const f = klemme(t) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)); return new V3().lerpVectors(P[i], P[i + 1], f - i); }
/** Punktfolge eines Asts: startet in Richtung dir, richtet sich auf (hoch) und wackelt. */
function ast(R, start, dir, lang, { hoch = 0.5, wackel = 0.25, seg = 5 } = {}) { const P = [start.clone()], d = dir.clone().normalize(), p = start.clone(); for (let i = 0; i < seg; i++) { p.addScaledVector(d, lang / seg); P.push(p.clone()); d.y += hoch / seg; d.x += R.b(-wackel, wackel) * 2 / seg; d.z += R.b(-wackel, wackel) * 2 / seg; d.normalize(); } return P; }
function stammPfad(R, h, drift, n = 7) { const ax = R.b(-1, 1) * drift, az = R.b(-1, 1) * drift, bx = R.b(-1, 1) * drift * 0.5, bz = R.b(-1, 1) * drift * 0.5, P = []; for (let i = 0; i < n; i++) { const t = i / (n - 1); P.push(new V3(ax * t * t + bx * Math.sin(t * PI), -0.1 + (h + 0.1) * t, az * t * t + bz * Math.sin(t * PI))); } return P; }
/** Stamm mit Wurzelansatz: unten deutlich breiter, nach oben verjüngt (spitz = Anteil des Radius an der Spitze). */
function stamm(g, P, r, f, m = "rinde", spitz = 0.6, n = 9) { const h = P[P.length - 1].y; return M(g, rohrGeo(P, (t) => r * misch(1, spitz, t) * (1 + 0.75 * Math.exp(-t * h / 0.2)), n, true), f, { m }); }
function wurzeln(g, R, r, f, m = "rinde") { const n = R.i(4, 6), a0 = R() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU + R.b(-0.3, 0.3), c = Math.cos(a), s = Math.sin(a), L = r * R.b(2.2, 3.4);
  RO(g, [[c * r * 0.5, r * 1.9, s * r * 0.5], [c * r * 1.05, r * 0.85, s * r * 1.05], [c * r * 1.8, r * 0.22, s * r * 1.8], [c * L, -0.06, s * L]], [r * 0.42, r * 0.38, r * 0.25, r * 0.08], f, { m, n: 6, kappe: false }); } }
/** Ein Blatt als kleine Karte, von beiden Seiten gleich beleuchtet. aussen = Richtung weg von der Kronenmitte. */
/** Baumstumpf als ein geschlossener Körper. Der Umriss weitet sich nach unten zu Wurzelanläufen (wz = [{ a: Richtung, k: Stärke, p: Schärfe }]).
 *  Oben schließen ein Rindenrand und die Schnittfläche bündig ab, beide liegen in einer Ebene (kipp = Schräge in Richtung ka). Liefert { rinde, holz, rad(a, y) }. */
function stumpfKoerper(r, h, wz, N, kipp, ka) {
  const n = 44, US = [-0.14, 0, 0.07, 0.16, 0.28, 0.44, 0.62, 0.8, 0.93, 1], ck = Math.cos(ka), sk = Math.sin(ka);
  const anlauf = (a) => { let s = 0; for (const w of wz) s = Math.max(s, w.k * Math.pow(Math.max(0, Math.cos(a - w.a)), w.p)); return s; };
  const rad = (a, y) => r * (1 + 0.1 * (N(Math.cos(a) * 1.4 + 3, Math.sin(a) * 1.4 + 7, 0.5) - 0.5) - 0.02 * Math.abs(Math.sin(a * 11 + 1.3))) * (1 + Math.exp(-Math.max(y, 0) / (0.55 * r)) * (0.2 + anlauf(a)));
  const oben = [], ring = [], innen = [], mitte = new V3(0, h, 0);
  for (let j = 0; j < n; j++) { const a = j / n * TAU, q = rad(a, h), x = Math.cos(a) * q, z = Math.sin(a) * q; oben.push(new V3(x, h + kipp * (x * ck + z * sk), z)); innen.push(new V3().lerpVectors(mitte, oben[j], 0.88)); }
  for (const u of US) { const reihe = []; for (let j = 0; j < n; j++) { if (u === 1) { reihe.push(oben[j]); continue; } const a = j / n * TAU, y = u * oben[j].y, q = rad(a, y) * (u < 0 ? 1.06 : 1); reihe.push(new V3(Math.cos(a) * q, y, Math.sin(a) * q)); } ring.push(reihe); }
  const pos = [], uv = [], hp = [], huv = [], uW = Math.max(2, Math.round(TAU * r * 1.3 / 0.7));
  const eck = (p, s) => { pos.push(p.x, p.y, p.z); uv.push(s, p.y / 0.7); };
  for (let k = 0; k < ring.length - 1; k++) for (let j = 0; j < n; j++) { const j1 = (j + 1) % n, A = ring[k][j], B = ring[k][j1], C = ring[k + 1][j1], E = ring[k + 1][j], s0 = j / n * uW, s1 = (j + 1) / n * uW; eck(A, s0); eck(C, s1); eck(B, s1); eck(A, s0); eck(E, s0); eck(C, s1); }
  for (let j = 0; j < n; j++) { const j1 = (j + 1) % n, s0 = j / n * uW, s1 = (j + 1) / n * uW; eck(oben[j], s0); eck(innen[j], s0); eck(innen[j1], s1); eck(oben[j], s0); eck(innen[j1], s1); eck(oben[j1], s1);
    for (const p of [mitte, innen[j1], innen[j]]) { hp.push(p.x, p.y, p.z); huv.push(0.5 + p.x / (2.3 * r), 0.5 + p.z / (2.3 * r)); } }
  const rinde = new THREE.BufferGeometry(); rinde.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); rinde.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); glaette(rinde);
  const holz = new THREE.BufferGeometry(); holz.setAttribute("position", new THREE.Float32BufferAttribute(hp, 3)); holz.setAttribute("uv", new THREE.Float32BufferAttribute(huv, 2)); holz.computeVertexNormals();
  return { rinde, holz, rad };
}
function blattKarte(S, R, pos, aussen, lang, f, haeng = 0) {
  const t = new V3(R.b(-1, 1), R.b(-1, 1) - haeng * 1.6, R.b(-1, 1)); t.addScaledVector(aussen, -t.dot(aussen) * 0.7); if (t.lengthSq() < 1e-4) t.set(0, -1, 0); t.normalize();
  const s = new V3().crossVectors(aussen, t).normalize().multiplyScalar(lang * 0.3), sp = pos.clone().addScaledVector(t, lang), mi = pos.clone().addScaledVector(t, lang * 0.45).addScaledVector(aussen, lang * 0.12);
  const n = new V3(aussen.x + R.b(-0.3, 0.3), aussen.y + R.b(-0.2, 0.4), aussen.z + R.b(-0.3, 0.3)).normalize(), fd = f.clone().multiplyScalar(0.8);
  S.tri(pos, mi.clone().add(s), sp, n, n, n, fd, f, f, true); S.tri(pos, sp, mi.clone().sub(s), n, n, n, fd, f, f, true);
}
/** Blattmasse: dunkler Kern (Klumpen, unten dunkel, oben hell, Flecken im dritten Ton) und rundum Blattkarten in den drei Tönen der Palette. */
function krone(g, S, R, mitte, r, pal, { skala = [1, 0.85, 1], blaetter = 100, gr = 0.15, haeng = 0, kraft = 0.22, fein = 2 } = {}) {
  const geo = klumpen(r * 0.88, R.i(1, 999999), { fein, kraft, freq: 1.5, skala }), p = geo.attributes.position, col = new Float32Array(p.count * 3), N = rauschen(R.i(1, 999999));
  const dunkel = farbe(pal[2]).multiplyScalar(0.6), mittel = farbe(pal[0]).multiplyScalar(0.92), licht_ = farbe(pal[1]), c = new THREE.Color(), ry = r * skala[1], fq = 2.2 / r, u = new V3();
  for (let i = 0; i < p.count; i++) { const k = stufe(-0.9, 0.7, p.getY(i) / ry), fl = N(p.getX(i) * fq + 3, p.getY(i) * fq, p.getZ(i) * fq + 7); c.copy(dunkel).lerp(mittel, k); if (fl > 0.5) c.lerp(licht_, (fl - 0.5) * 1.5 * k); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); M(g, geo, null, { m: "laub", pos: [mitte.x, mitte.y, mitte.z] });
  for (let i = 0; i < blaetter; i++) { do u.set(R.b(-1, 1), R.b(-0.8, 1), R.b(-1, 1)); while (u.lengthSq() > 1 || u.lengthSq() < 0.05); u.normalize();
    const d = R.b(0.84, 1.08), f = ton(R.w(pal), R, 0.05, 0.06, 0.015).multiplyScalar(misch(0.6, 1.08, stufe(-0.7, 0.7, u.y)));
    blattKarte(S, R, new V3(mitte.x + u.x * r * skala[0] * d, mitte.y + u.y * ry * d, mitte.z + u.z * r * skala[2] * d), u, gr * R.b(0.75, 1.3), f, haeng); }
}
/** Etage einer Tanne: Kegel mit gezacktem, hängendem Rand. */
function etage(S, R, [ox, y, oz], rU, hT, n, cOben, cRand, cSpitz) {
  const a0 = R() * TAU, oben = [], unten = [], innen = new V3(ox, y + hT * 0.4, oz), dach = new V3(ox, y + hT * 1.06, oz), kern = new V3(ox, y + hT * 0.2, oz), cU = cOben.clone().multiplyScalar(0.55), ueber = new V3(ox, y + hT, oz);
  for (let j = 0; j < n; j++) { const a = a0 + j / n * TAU, rr = rU * (j % 2 ? 1 : R.b(0.66, 0.8)) * R.b(0.93, 1.07); oben.push(new V3(ox + Math.cos(a) * rU * 0.15, y + hT, oz + Math.sin(a) * rU * 0.15)); unten.push(new V3(ox + Math.cos(a) * rr, y - (j % 2 ? rU * R.b(0.1, 0.22) : 0), oz + Math.sin(a) * rr)); }
  for (let j = 0; j < n; j++) { const k = (j + 1) % n, fa = j % 2 ? cSpitz : cRand, fb = k % 2 ? cSpitz : cRand;
    S.flach(oben[j], unten[j], unten[k], cOben, fa, fb, innen); S.flach(oben[j], unten[k], oben[k], cOben, fb, cOben, innen); S.flach(dach, oben[j], oben[k], cOben, cOben, cOben, innen); S.flach(kern, unten[k], unten[j], cU, cU, cU, ueber); }
}
const FRUECHTE = { apfel: [0xd0342c, 0.055], birne: [0xc9c23a, 0.055], orange: [0xf08a1c, 0.06], pflaume: [0x6a3a8a, 0.045], kirsche: [0xb01828, 0.032], zitrone: [0xf2d21e, 0.05] };
const BAUM_OPT = { ansicht: { boden: "gras", figur: true } };
/** Gemeinsamer Aufbau für Laub- und Obstbaum. Liefert die Kronenteile [Mitte, Radius]. */
function laubGeruest(g, S, R, { h, r, drift, nA, astL, kr, pal, rinde, blaetter = 110, gr = 0.15, flach = 0.85 }) {
  const P = stammPfad(R, h, drift), enden = [], gier0 = R() * TAU; stamm(g, P, r, rinde); wurzeln(g, R, r, rinde);
  for (let i = 0; i < nA; i++) { const mitte = i === 0, st = entlang(P, mitte ? 1 : R.b(0.6, 0.97)), gier = gier0 + i / nA * TAU + R.b(-0.4, 0.4), L = R.b(astL[0], astL[1]) * (mitte ? 0.75 : 1), A = ast(R, st, richtung(gier, mitte ? R.b(0, 0.25) : R.b(0.6, 1.1)), L), ra = r * (mitte ? 0.55 : R.b(0.34, 0.46));
    M(g, rohrGeo(A, (t) => misch(ra, 0.03, t), 7, true), rinde, { m: "rinde" }); enden.push([A[A.length - 1], R.b(kr[0], kr[1])]);
    for (let k = 0, nk = R.i(1, 2); k < nk; k++) { const j = R.i(2, 3), A2 = ast(R, A[j], richtung(gier + R.vz() * R.b(0.6, 1.3), R.b(0.5, 1.0)), L * R.b(0.45, 0.7), { seg: 4 }); M(g, rohrGeo(A2, (t) => misch(ra * 0.5, 0.022, t), 6, true), rinde, { m: "rinde" }); enden.push([A2[A2.length - 1], R.b(kr[0], kr[1]) * 0.75]); } }
  const sp = P[P.length - 1]; enden.push([new V3(sp.x, sp.y + astL[0] * 0.55, sp.z), kr[1] * R.b(0.95, 1.1)]);
  for (const [p, rr] of enden) krone(g, S, R, p, rr, pal, { blaetter: Math.round(blaetter * rr / kr[1]), gr, skala: [1, flach, 1] });
  return enden;
}
const BAUM_T = {
  laubbaum: teil("Laubbaum", "Stamm mit Wurzelansatz, vier bis sechs Äste mit Nebenästen, Krone aus zehn und mehr Blattmassen in drei Grüntönen. laub: fruehling, sommer, hell, herbst.", (g, R, o) => {
    const gr = o.groesse ?? 1, S = new Sammlung(), pal = LAUB[o.laub || R.w(["fruehling", "sommer", "sommer", "hell"])];
    laubGeruest(g, S, R, { h: R.b(2.0, 2.9) * gr, r: R.b(0.15, 0.22) * gr, drift: 0.3 * gr, nA: R.i(4, 6), astL: [1.2 * gr, 2.0 * gr], kr: [0.8 * gr, 1.15 * gr], pal, rinde: ton(R.w(RINDE), R) });
    M(g, S.geo(), null, { m: "blatt" }); }, BAUM_OPT),
  tanne: teil("Tanne", "Sieben bis zwölf gezackte Etagen, nach oben schmaler, unten ein Stück kahler Stamm. Rand der Etagen heller.", (g, R, o) => {
    const gr = o.groesse ?? 1, H = R.b(5, 7.5) * gr, r = R.b(0.13, 0.18) * gr, lx = R.b(-0.15, 0.15), lz = R.b(-0.15, 0.15), S = new Sammlung(), y0 = R.b(0.7, 1.2) * gr, n = Math.round((H - y0) / (0.6 * gr)), R0 = H * R.b(0.2, 0.26);
    const [dunkel, hellG] = R.w([[0x2a6340, 0x3f8a55], [0x2a5a36, 0x3d7d44], [0x2f6a55, 0x4a9070], [0x34703c, 0x56984a]]), cO = ton(dunkel, R, 0.02).multiplyScalar(0.7), cR = ton(hellG, R, 0.03), cS = hell(cR, 0.22), rinde = ton(R.w(RINDE), R);
    const P = [0, 0.25, 0.5, 0.75, 1].map((t) => new V3(lx * t, -0.1 + (H * 0.92 + 0.1) * t, lz * t)); stamm(g, P, r, rinde, "rinde", 0.25, 8); wurzeln(g, R, r * 0.9, rinde);
    for (let i = 0; i < n; i++) { const t = i / n, y = y0 + (H - y0) * Math.pow(t, 0.95), rU = (R0 * Math.pow(1 - t, 0.85) + 0.16 * gr) * R.b(0.92, 1.08); etage(S, R, [lx * y / H + R.b(-0.03, 0.03), y, lz * y / H + R.b(-0.03, 0.03)], rU, (H - y0) / n * 2.2, 14, cO, cR, cS); }
    M(g, S.geo(), null, { m: "laub" }); }, BAUM_OPT),
  birke: teil("Birke", "Ein bis drei schlanke weiße Stämme mit dunklen Marken, dünne dunkle Äste, lichte hellgrüne Krone mit hängenden Blättern.", (g, R, o) => {
    const gr = o.groesse ?? 1, S = new Sammlung(), pal = LAUB[o.laub || "hell"], nS = o.staemme ?? R.w([1, 1, 2, 3]), a0 = R() * TAU, weiss = ton(0xf3f1ea, R, 0.02), dunkelA = ton(0x3a2f2a, R, 0.02);
    for (let s = 0; s < nS; s++) { const h = R.b(4.4, 6) * gr * (s ? R.b(0.75, 0.95) : 1), r = R.b(0.075, 0.105) * gr, a = a0 + s / nS * TAU, aus = nS > 1 ? R.b(0.5, 0.9) : R.b(0, 0.3), P = [];
      for (let i = 0; i < 7; i++) { const t = i / 6; P.push(new V3(Math.cos(a) * (nS > 1 ? 0.12 : 0) + Math.cos(a) * aus * t * t + R.b(-0.04, 0.04), -0.1 + (h + 0.1) * t, Math.sin(a) * (nS > 1 ? 0.12 : 0) + Math.sin(a) * aus * t * t + R.b(-0.04, 0.04))); }
      const geo = rohrGeo(P, (t) => r * misch(1, 0.35, t) * (1 + 0.6 * Math.exp(-t * h / 0.15)), 8, true); verlaufY(geo, 0x6a6258, weiss, 0, 0.5); M(g, geo, null, { m: "birke" });
      for (let i = 0, n = R.i(5, 8); i < n; i++) { const t = R.b(0.45, 1), A = ast(R, entlang(P, t), richtung(R() * TAU, R.b(0.5, 0.95)), R.b(0.8, 1.4) * gr, { hoch: 0.25, seg: 4 }); M(g, rohrGeo(A, (u) => misch(r * 0.3, 0.012, u), 5, true), dunkelA, { m: "rinde" });
        krone(g, S, R, A[A.length - 1], R.b(0.42, 0.68) * gr, pal, { blaetter: 70, gr: 0.11, haeng: 0.8, skala: [1, 1.05, 1] }); }
      const sp = P[6]; krone(g, S, R, new V3(sp.x, sp.y + 0.2, sp.z), R.b(0.5, 0.7) * gr, pal, { blaetter: 80, gr: 0.11, haeng: 0.8, skala: [1, 1.2, 1] }); }
    M(g, S.geo(), null, { m: "blatt" }); }, BAUM_OPT),
  kiefer: teil("Kiefer", "Hoher, leicht geschwungener Stamm, oben rötlich, mit flachen dunklen Schirmen und ein paar toten Aststummeln.", (g, R, o) => {
    const gr = o.groesse ?? 1, S = new Sammlung(), h = R.b(4.5, 6.5) * gr, r = R.b(0.13, 0.18) * gr, P = stammPfad(R, h, 0.55 * gr), pal = LAUB.dunkel, braun = ton(0x5c4534, R), rot = ton(0xa2603a, R);
    const geo = rohrGeo(P, (t) => r * misch(1, 0.5, t) * (1 + 0.7 * Math.exp(-t * h / 0.2)), 9, true); verlaufY(geo, braun, rot, h * 0.3, h * 0.75); M(g, geo, null, { m: "rinde" }); wurzeln(g, R, r, braun);
    for (let i = 0, n = R.i(2, 3); i < n; i++) { const A = ast(R, entlang(P, R.b(0.35, 0.62)), richtung(R() * TAU, R.b(1.0, 1.4)), R.b(0.25, 0.5) * gr, { hoch: 0, seg: 2 }); M(g, rohrGeo(A, (u) => misch(r * 0.22, 0.02, u), 5, true), braun, { m: "rinde" }); }
    const gier0 = R() * TAU, nA = R.i(4, 6);
    for (let i = 0; i < nA; i++) { const A = ast(R, entlang(P, i ? R.b(0.7, 0.98) : 1), richtung(gier0 + i / nA * TAU + R.b(-0.4, 0.4), i ? R.b(0.95, 1.35) : 0.2), (i ? R.b(1.0, 1.8) : 0.5) * gr, { hoch: 0.3 }), e = A[A.length - 1]; M(g, rohrGeo(A, (u) => misch(r * 0.36, 0.03, u), 6, true), rot, { m: "rinde" });
      krone(g, S, R, new V3(e.x, e.y + 0.15 * gr, e.z), R.b(0.8, 1.2) * gr, pal, { skala: [1.2, 0.42, 1.2], blaetter: 110, gr: 0.12, haeng: -0.7 }); }
    M(g, S.geo(), null, { m: "blatt" }); }, BAUM_OPT),
  obstbaum: teil("Obstbaum", "Kurzer Stamm, runde Krone, 20 bis 40 Früchte und ein paar am Boden. frucht: apfel, birne, orange, pflaume, kirsche, zitrone.", (g, R, o) => {
    const gr = o.groesse ?? 1, S = new Sammlung(), art = o.frucht || R.w(Object.keys(FRUECHTE)), [ff, fr] = FRUECHTE[art];
    const enden = laubGeruest(g, S, R, { h: R.b(1.3, 1.7) * gr, r: R.b(0.11, 0.15) * gr, drift: 0.2 * gr, nA: R.i(4, 5), astL: [0.8 * gr, 1.2 * gr], kr: [0.62 * gr, 0.88 * gr], pal: LAUB[o.laub || R.w(["fruehling", "sommer"])], rinde: ton(R.w(RINDE), R), blaetter: 90, flach: 0.9 });
    const O = { n: 10, n2: 7, m: "glatt" }, viel = art === "kirsche" ? 2 : 1, u = new V3();
    for (const [p, rr] of enden) for (let i = 0, n = R.i(3, 5) * viel; i < n; i++) { do u.set(R.b(-1, 1), R.b(-0.9, 0.35), R.b(-1, 1)); while (u.lengthSq() > 1 || u.lengthSq() < 0.1); u.normalize(); KU(g, fr * R.b(0.85, 1.15), [p.x + u.x * rr * 0.97, p.y + u.y * rr * 0.86, p.z + u.z * rr * 0.97], ton(ff, R, 0.05, 0.05, 0.02), O); }
    for (let i = 0, n = R.i(3, 6) * viel; i < n; i++) { const a = R() * TAU, d = R.b(0.5, 1.7) * gr; KU(g, fr, [Math.cos(a) * d, fr * 0.8, Math.sin(a) * d], ton(ff, R, 0.05, 0.05, 0.02), O); }
    M(g, S.geo(), null, { m: "blatt" }); }, BAUM_OPT),
  toterbaum: teil("Kahler toter Baum", "Grauer Stamm mit verzweigten kahlen Ästen in drei Stufen, abgebrochenem Stummel und Astloch. Kein Laub.", (g, R, o) => {
    const gr = o.groesse ?? 1, h = R.b(2.4, 3.4) * gr, r = R.b(0.2, 0.28) * gr, P = stammPfad(R, h, 0.4 * gr), f = ton(o.farbe ?? R.w([0x8a8278, 0x7a7068, 0x938676]), R, 0.03), fd = hell(f, -0.15);
    stamm(g, P, r, f, "rinde", 0.5); wurzeln(g, R, r, fd);
    const zweig = (st, dir, L, ra, tiefe) => { const A = ast(R, st, dir, L, { hoch: R.b(-0.1, 0.45), wackel: 0.5, seg: 4 }); M(g, rohrGeo(A, (t) => misch(ra, ra * 0.5, t), tiefe > 0 ? 7 : 5, true), tiefe > 1 ? f : fd, { m: "rinde" }); if (tiefe <= 0) return;
      for (let k = 0, nk = R.i(2, 3); k < nk; k++) { const j = k === 0 ? 4 : R.i(2, 4), d0 = new V3().subVectors(A[j], A[j - 1]).normalize(); d0.x += R.b(-0.9, 0.9); d0.y += R.b(-0.2, 0.6); d0.z += R.b(-0.9, 0.9); zweig(A[j], d0, L * R.b(0.5, 0.72), ra * misch(1, 0.5, j / 4) * 0.7, tiefe - 1); } };
    const gier0 = R() * TAU, nA = R.i(3, 4); for (let i = 0; i < nA; i++) zweig(entlang(P, i ? R.b(0.6, 0.95) : 1), richtung(gier0 + i / nA * TAU + R.b(-0.4, 0.4), i ? R.b(0.5, 1.0) : 0.15), R.b(1.1, 1.7) * gr, r * (i ? 0.42 : 0.5), 2);
    const st = ast(R, entlang(P, R.b(0.35, 0.5)), richtung(R() * TAU, 1.1), 0.35 * gr, { hoch: 0, seg: 2 }); M(g, rohrGeo(st, [r * 0.3, r * 0.26, r * 0.22], 6, true), fd, { m: "rinde" });
    const lo = entlang(P, 0.45), la = R() * TAU; KU(g, r * 0.36, [lo.x + Math.cos(la) * r * 0.82, lo.y, lo.z + Math.sin(la) * r * 0.82], 0x2a221c, { skala: [1, 1.4, 1], n: 8, n2: 6 }); }, BAUM_OPT),
  busch: teil("Busch", "Fünf bis neun Blattmassen dicht am Boden, je Saat mit Beeren oder Blüten.", (g, R, o) => {
    const gr = o.groesse ?? 1, S = new Sammlung(), pal = LAUB[o.laub || R.w(["fruehling", "sommer", "hell"])], n = R.i(5, 9), a0 = R() * TAU, B = R.w([null, null, [0xc8202a, 0.03], [0xf6f2ea, 0.04], [0xe86aa8, 0.045], [0x3a4aa0, 0.028]]), u = new V3(), teile = [];
    for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU + R.b(-0.3, 0.3), d = i ? R.b(0.25, 0.55) * gr : 0, rr = (i ? R.b(0.3, 0.48) : R.b(0.42, 0.55)) * gr, p = new V3(Math.cos(a) * d, rr * R.b(0.6, 0.85) + (i ? 0 : 0.25 * gr), Math.sin(a) * d); teile.push([p, rr]); krone(g, S, R, p, rr, pal, { blaetter: 60, gr: 0.11 * gr, kraft: 0.25 }); }
    for (let i = 0; i < 3; i++) RO(g, [[R.b(-0.06, 0.06), -0.03, R.b(-0.06, 0.06)], [R.b(-0.2, 0.2) * gr, 0.3 * gr, R.b(-0.2, 0.2) * gr]], [0.03, 0.018], ton(R.w(RINDE), R), { m: "rinde", n: 5 });
    if (B && o.beeren !== false) for (const [p, rr] of teile) for (let i = 0; i < 5; i++) { do u.set(R.b(-1, 1), R.b(-0.3, 1), R.b(-1, 1)); while (u.lengthSq() > 1 || u.lengthSq() < 0.1); u.normalize(); KU(g, B[1] * gr, [p.x + u.x * rr, p.y + u.y * rr * 0.85, p.z + u.z * rr], ton(B[0], R, 0.03), { n: 8, n2: 6, m: "glatt", schatten: false }); }
    M(g, S.geo(), null, { m: "blatt" }); }, BAUM_OPT),
  hecke: teil("Hecke", "Geschnittene Hecke mit runden Kanten und Blattkarten rundum. laenge, hoehe, tiefe in Metern.", (g, R, o) => {
    const L = o.laenge ?? 2.4, H = o.hoehe ?? 1.2, T = o.tiefe ?? 0.6, S = new Sammlung(), pal = LAUB[o.laub || R.w(["sommer", "fruehling", "dunkel"])], rr = Math.min(0.16, T / 2.5, H / 2.5), N = rauschen(R.i(1, 99999));
    const geo = new THREE.BoxGeometry(L, H, T, Math.max(2, Math.ceil(L / 0.22)), Math.max(2, Math.ceil(H / 0.22)), 3).toNonIndexed(), p = geo.attributes.position, vor = Float32Array.from(p.array), v = new V3(), q = new V3(), col = new Float32Array(p.count * 3), c = new THREE.Color(), dunkel = farbe(pal[2]).multiplyScalar(0.6), mittel = farbe(pal[0]), lichtF = farbe(pal[1]);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); q.set(klemme(v.x, -L / 2 + rr, L / 2 - rr), klemme(v.y, -H / 2 + rr, H / 2 - rr), klemme(v.z, -T / 2 + rr, T / 2 - rr)); v.sub(q); const l = v.length() || 1, nn = N(q.x * 3 + v.x * 9, q.y * 3 + v.y * 9, q.z * 3 + v.z * 9);
      v.multiplyScalar((rr + (nn - 0.5) * 0.12) / l).add(q); p.setXYZ(i, v.x, v.y + H / 2 - 0.03, v.z); const k = stufe(0, H, v.y + H / 2); c.copy(dunkel).lerp(mittel, k); if (nn > 0.5) c.lerp(lichtF, (nn - 0.5) * 1.4 * k); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    glaette(geo, vor); geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); M(g, geo, null, { m: "laub" });
    const karte = (pos, aus) => blattKarte(S, R, pos, aus, 0.1 * R.b(0.8, 1.3), ton(R.w(pal), R, 0.05, 0.06, 0.015).multiplyScalar(misch(0.62, 1.08, pos.y / H)));
    for (let i = 0, n = Math.round(L * T * 60); i < n; i++) karte(new V3(R.b(-L / 2, L / 2) * 0.96, H - 0.02, R.b(-T / 2, T / 2) * 0.9), new V3(R.b(-0.2, 0.2), 1, R.b(-0.2, 0.2)).normalize());
    for (const vz of [-1, 1]) { for (let i = 0, n = Math.round(L * H * 34); i < n; i++) karte(new V3(R.b(-L / 2, L / 2) * 0.96, R.b(0.06, H - 0.08), vz * (T / 2 + 0.01)), new V3(0, 0.15, vz).normalize());
      for (let i = 0, n = Math.round(T * H * 34); i < n; i++) karte(new V3(vz * (L / 2 + 0.01), R.b(0.06, H - 0.08), R.b(-T / 2, T / 2) * 0.9), new V3(vz, 0.15, 0).normalize()); }
    M(g, S.geo(), null, { m: "blatt" }); }, BAUM_OPT),
  stumpf: teil("Baumstumpf", "Ein geschlossener Stumpf: Der Stamm läuft unten in Wurzelanläufe aus, die als Wurzeln im Boden verschwinden. Schnittfläche mit Jahresringen und Rindenrand, je Saat leicht schräg, mit Rissen, Bruchleiste, Moos, Pilzen oder einer Axt.", (g, R, o) => {
    const gr = o.groesse ?? 1, r = R.b(0.22, 0.36) * gr, h = R.b(0.3, 0.55) * gr, f = ton(R.w(RINDE), R), holzF = ton(0xd9b98a, R, 0.03), kipp = R.b(-0.07, 0.07), ka = R() * TAU;
    const nW = R.i(4, 6), a0 = R() * TAU, wz = []; for (let i = 0; i < nW; i++) wz.push({ a: a0 + i / nW * TAU + R.b(-0.25, 0.25), k: R.b(0.55, 1.05), p: R.b(5, 10), lang: R.b(2.3, 3.4) });
    const S = stumpfKoerper(r, h, wz, rauschen(R.i(1, 99999)), kipp, ka);
    M(g, S.rinde, f, { m: "rinde" }); M(g, S.holz, holzF, { m: "ringe", uv: "eigen" });
    // Wurzeln: beginnen tief im Wurzelanlauf (immer unter der Schnittfläche) und tauchen in den Boden
    for (const w of wz) { const c = Math.cos(w.a), s = Math.sin(w.a), b = w.a + R.b(-0.25, 0.25), cb = Math.cos(b), sb = Math.sin(b), L = r * w.lang;
      RO(g, [[c * r * 1.15, r * 0.3, s * r * 1.15], [c * r * 1.75, r * 0.15, s * r * 1.75], [cb * L * 0.78, r * 0.03, sb * L * 0.78], [cb * L, -0.07, sb * L]], [r * 0.3 * w.k, r * 0.24 * w.k, r * 0.14, r * 0.04], f, { m: "rinde", n: 7, kappe: false }); }
    // Alles auf der Schnittfläche liegt in einer Gruppe, die so schräg steht wie der Schnitt
    const T = gruppe(g, [0, h, 0]); T.quaternion.setFromUnitVectors(new V3(0, 1, 0), new V3(-kipp * Math.cos(ka), 1, -kipp * Math.sin(ka)).normalize());
    for (let i = 0, n = R.i(1, 3); i < n; i++) { const a = R() * TAU, L = r * R.b(0.35, 0.7); M(T, new THREE.BoxGeometry(L, 0.004, r * R.b(0.015, 0.03)), hell(holzF, -0.55), { pos: [Math.cos(a) * L * 0.55, 0.001, Math.sin(a) * L * 0.55], dreh: [0, -a, 0], schatten: false }); }
    if (R.ja(0.55)) { const d = r * R.b(0.3, 0.5), wn = R() * TAU, halb = Math.sqrt(r * r * 0.6 - d * d) * 0.9, n = R.i(6, 10), hf = hell(holzF, 0.12);
      for (let i = 0; i < n; i++) { const t = (i / (n - 1) * 2 - 1) * halb + R.b(-0.01, 0.01), hh = r * R.b(0.1, 0.3); M(T, new THREE.ConeGeometry(r * R.b(0.035, 0.06), hh, 4), ton(hf, R, 0.03), { pos: [Math.cos(wn) * d - Math.sin(wn) * t, hh / 2 - 0.004, Math.sin(wn) * d + Math.cos(wn) * t], dreh: [R.b(-0.2, 0.2), R() * TAU, R.b(-0.2, 0.2)] }); } }
    for (let i = 0, n = R.i(1, 2); i < n; i++) { const a = R() * TAU; M(T, faerbe(klumpen(r * R.b(0.16, 0.26), R.i(1, 9999), { fein: 1, kraft: 0.2, skala: [1, 0.4, 1] }), ton(0x5f9a3c, R, 0.05)), null, { m: "laub", pos: [Math.cos(a) * r * 0.82, 0, Math.sin(a) * r * 0.82] }); }
    for (let i = 0, n = R.i(1, 3); i < n; i++) { const a = R() * TAU, y = R.b(0.04, h * 0.5), q = S.rad(a, y); M(g, faerbe(klumpen(r * R.b(0.18, 0.3), R.i(1, 9999), { fein: 1, kraft: 0.2, skala: [1, 0.75, 1] }), ton(0x5f9a3c, R, 0.05)), null, { m: "laub", pos: [Math.cos(a) * q, y, Math.sin(a) * q] }); }
    const zier = o.zier ?? R.w(["pilze", "axt", "nichts", "pilze"]);
    if (zier === "pilze") { const sort = wz.map((w) => w.a).sort((x, y) => x - y), i = R.i(0, sort.length - 1), a = (sort[i] + (i + 1 < sort.length ? sort[i + 1] : sort[0] + TAU)) / 2, q = S.rad(a, 0) + 0.07 * gr, pz = GRAS_T.pilze.bau({ saat: R.i(1, 999) }); pz.position.set(Math.cos(a) * q, 0, Math.sin(a) * q); pz.scale.setScalar(1.3); g.add(pz); }
    if (zier === "axt") { const s = gruppe(T, [r * 0.1, 0, 0], R() * TAU); s.rotation.z = -0.5; Z(s, [0.016, 0.02, 0.6, 8], [0, 0.05, 0], 0xb98a52, { m: "holz" }); K(s, [0.17, 0.11, 0.03], [0.04, -0.01, 0], 0x8a9098, { m: "metall" }); K(s, [0.05, 0.13, 0.034], [0.135, -0.02, 0], 0xc8ced6, { m: "chrom" }); } }, BAUM_OPT),
};

// ================================================================== BÖDEN
// Standfläche mit Oberkante y = 0. radius = runde Scheibe, sonst breite × tiefe. Wirft keinen Schatten, empfängt ihn.
const bodenTeil = (name, text, m, f0, dicke = 0.3) => teil(name, text, (g, R, o) => { const f = ton(o.farbe ?? f0, R, 0.012, 0.02, 0.004), d = o.dicke ?? dicke;
  if (o.radius) Z(g, [o.radius, o.radius, d, 48], [0, -d, 0], f, { m, schatten: false, uv: "welt" }); else K(g, [o.breite ?? 20, d, o.tiefe ?? 20], [0, -d, 0], f, { m, schatten: false, uv: "welt" }); }, { ansicht: { boden: "keiner", radius: 2.2, hoch: 0.45, opt: { radius: 2.2 } } });
const BODEN_T = {
  wiese: bodenTeil("Wiese", "Grasboden mit leichten Flecken. Darauf werden Büschel gestreut.", "wiese", 0x5fa83e),
  erde: bodenTeil("Erde", "Brauner Erdboden für Beete, Feldwege, Baustellen.", "erde", 0x8a6a48),
  sand: bodenTeil("Sand und Feldweg", "Heller Sandboden für Wege und Plätze.", "erde", 0xd9bf8a),
  pflaster: bodenTeil("Pflaster", "Pflastersteine im Verband, für Höfe und Gassen.", "pflaster", 0xb8b2a8),
  platten: bodenTeil("Gehwegplatten", "Große Betonplatten für Gehweg und Terrasse.", "platten", 0xc6c3bc),
  asphalt: bodenTeil("Asphalt", "Dunkle Fahrbahn.", "asphalt", 0x5a5d66),
  dielen: bodenTeil("Dielen", "Holzboden aus Brettern für Zimmer.", "bretter", 0xc8935a),
  fliesen: bodenTeil("Fliesen", "Helle Bodenfliesen für Küche und Bad.", "fliesen", 0xe6e2d8),
};

// ================================================================== STREUEN
const M4 = new THREE.Matrix4(), QU = new THREE.Quaternion(), SK = new V3(), PO = new V3(), ACHSE_Y = new V3(0, 1, 0);
/**
 * Verteilt Teile fest nach Saat auf einer Fläche. was = "gras.kurz" oder Liste davon (auch mit Gewicht: ["gras.kurz", 3]).
 *   bereich [x0, x1, z0, z1] · anzahl · saat · frei [[x, z, radius], ...] bleibt leer (Figuren, Wege) · groesse [min, max] Maßstab
 *   varianten = so viele verschiedene Formen je Art (Rest sind Drehung und Größe) · abstand = Mindestabstand der Teile
 *   dichte(x, z) liefert 0..1 (Wahrscheinlichkeit, dass der Platz bleibt) · hoehe(x, z) liefert die Bodenhöhe · opt = Optionen für bau()
 *   schatten: Vorgabe ist nein für kleine Teile (Gras, Kiesel), ja für alles andere.
 * Gleiche Formen werden als THREE.InstancedMesh gezeichnet: Einige hundert Büschel kosten nur wenige Zeichenaufrufe.
 */
export function streue(ziel, was, { bereich = [-5, 5, -5, 5], anzahl = 100, saat = 1, frei = [], groesse = [0.8, 1.25], varianten = 5, abstand = 0, dichte = null, hoehe = null, opt = {}, schatten = null, B = null } = {}) {
  const R = zufall("streue|" + saat), arten = [];
  for (const w of Array.isArray(was) ? was : [was]) { const [pfad, gew = 1] = Array.isArray(w) ? w : [w], [gr, id] = pfad.split("."), e = BAUSATZ[gr]?.[id]; if (!e) throw new Error("Bausatz: Teil " + pfad + " gibt es nicht"); for (let i = 0; i < gew; i++) arten.push({ pfad, e }); }
  const [x0, x1, z0, z1] = bereich, orte = [];
  for (let v = 0; orte.length < anzahl && v < anzahl * 40; v++) { const x = R.b(x0, x1), z = R.b(z0, z1), s = R.b(groesse[0], groesse[1]), a = R() * TAU, art = R.i(0, arten.length - 1), vr = R.i(0, varianten - 1), wurf = R(), hellig = R.b(0.88, 1.1);
    if (frei.some(([fx, fz, fr]) => (x - fx) ** 2 + (z - fz) ** 2 < fr * fr)) continue; if (dichte && wurf > dichte(x, z)) continue;
    if (abstand && orte.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < abstand * abstand)) continue; orte.push({ x, z, s, a, art, vr, hellig }); }
  const g = new THREE.Group(), tint = new THREE.Color(); g.name = "streu"; g.userData.frei = g.userData.fertig = true; g.userData.orte = orte;
  for (const pfad of new Set(arten.map((a) => a.pfad))) { const e = arten.find((a) => a.pfad === pfad).e;
    for (let vr = 0; vr < varianten; vr++) { const liste = orte.filter((o) => arten[o.art].pfad === pfad && o.vr === vr); if (!liste.length) continue;
      const muster = e.bau({ ...opt, saat: saat + "|" + pfad + "|" + vr }), einfach = muster.children.every((c) => c.isMesh);
      const setzeM = (o) => { PO.set(o.x, hoehe ? hoehe(o.x, o.z) : 0, o.z); QU.setFromAxisAngle(ACHSE_Y, o.a); SK.setScalar(o.s); M4.compose(PO, QU, SK); };
      if (!einfach) { liste.forEach((o, i) => { const t = i ? e.bau({ ...opt, saat: saat + "|" + pfad + "|" + vr }) : muster; t.position.set(o.x, hoehe ? hoehe(o.x, o.z) : 0, o.z); t.rotation.y = o.a; t.scale.setScalar(o.s); t.userData.frei = true; g.add(t); }); continue; }
      for (const m of muster.children) { const im = new THREE.InstancedMesh(m.geometry, m.material, liste.length); im.name = pfad;
        liste.forEach((o, i) => { setzeM(o); im.setMatrixAt(i, M4); im.setColorAt(i, tint.setScalar(m.material.vertexColors ? o.hellig : 1)); });
        im.castShadow = (schatten ?? !e.klein) && m.castShadow; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.computeBoundingBox(); g.add(im); } } }
  ziel.add(g); if (B) anmelden(B, g); return g;
}

// ================================================================== HÄUSER (außen)
const WEISS = 0xf4f1ea, ZINK = 0x8a9098, EISEN = 0x2c3038, MESSING = 0xc9a24a;
const WANDF = [0xf2e6c8, 0xf6f1e4, 0xf4d98a, 0xe9b08a, 0xbcd4e0, 0xc9d8b4, 0xe8c9a0, 0xdad5cc];
const DACHF = [0xb5482f, 0xa33d2a, 0x4a4f58, 0x7a4a36, 0x5a6a5a, 0xc0603a];
const TUERF = [0xb0342c, 0x2f5f8a, 0x2f6b4a, 0x7a4a2c, 0x3a3f4a, 0xd9a441];
const BLUMEN = [0xe8452c, 0xf2c81e, 0xe86aa8, 0xfafafa, 0x8a5ad0, 0xf08a1c];
/** Fenster in einer Wandöffnung. Ursprung = Mitte der Unterkante der Öffnung auf der Außenfläche (z = 0), +z zeigt nach außen. an = nachts erleuchtet. */
function fenster(g, [x, y, z], drehY, { b = 1.0, h = 1.3, an = true, rahmen = WEISS, nx = 1, ny = 1, tief = 0.1, bank = true, fasche = WEISS, laeden = null, kasten = false, sturz = false, glas = null, R = null } = {}) {
  const s = gruppe(g, [x, y, z], drehY), rb = 0.055, zr = -tief, O = { m: "glatt" };
  M(s, new THREE.PlaneGeometry(b, h), null, { m: glas ?? (an ? "fensterAn" : "fensterAus"), pos: [0, h / 2, zr], schatten: false });
  for (const vz of [-1, 1]) K(s, [rb, h, 0.07], [vz * (b / 2 - rb / 2), 0, zr + 0.035], rahmen, O);
  K(s, [b - rb * 2, rb, 0.07], [0, 0, zr + 0.035], rahmen, O); K(s, [b - rb * 2, rb, 0.07], [0, h - rb, zr + 0.035], rahmen, O);
  for (let i = 1; i <= nx; i++) K(s, [nx === 1 ? 0.06 : 0.035, h - rb * 2, 0.06], [-b / 2 + b * i / (nx + 1), rb, zr + 0.03], rahmen, O);
  for (let i = 1; i <= ny; i++) K(s, [b - rb * 2, 0.03, 0.045], [0, h * i / (ny + 1) - 0.015, zr + 0.025], rahmen, O);
  if (fasche !== null) { for (const vz of [-1, 1]) K(s, [0.1, h + 0.1, 0.025], [vz * (b / 2 + 0.05), 0, 0.0125], fasche); K(s, [b + 0.2, 0.1, 0.025], [0, h, 0.0125], fasche); }
  if (bank) K(s, [b + 0.26, 0.05, tief + 0.11], [0, -0.05, (0.11 - tief) / 2], hell(fasche ?? rahmen, -0.07), O);
  if (sturz) { K(s, [b + 0.36, 0.1, 0.13], [0, h + 0.1, 0.065], fasche ?? rahmen); K(s, [b + 0.24, 0.05, 0.09], [0, h + 0.2, 0.045], fasche ?? rahmen); K(s, [0.16, 0.2, 0.05], [0, h - 0.02, 0.04], hell(fasche ?? rahmen, -0.06)); }
  if (laeden !== null) { const lw = b / 2 - 0.01, lf = farbe(laeden), n = Math.max(4, Math.round(h / 0.15));
    for (const vz of [-1, 1]) { const xl = vz * (b / 2 + (fasche !== null ? 0.1 : 0) + lw / 2 + 0.02); K(s, [lw, h, 0.025], [xl, 0, 0.0125], hell(lf, -0.25));
      for (const v2 of [-1, 1]) K(s, [0.05, h, 0.045], [xl + v2 * (lw / 2 - 0.025), 0, 0.0225], lf, O); K(s, [lw, 0.06, 0.045], [xl, 0, 0.0225], lf, O); K(s, [lw, 0.06, 0.045], [xl, h - 0.06, 0.0225], lf, O);
      for (let i = 0; i < n; i++) K(s, [lw - 0.1, 0.035, 0.02], [xl, 0.09 + i * (h - 0.2) / n, 0.035], lf, { ...O, dreh: [0.5, 0, 0] }); } }
  if (kasten) { const Z0 = R || zufall(7), bf = Z0.w(BLUMEN); K(s, [b + 0.12, 0.17, 0.19], [0, -0.24, 0.2], 0x7a5232, { m: "holz" }); K(s, [b + 0.04, 0.03, 0.13], [0, -0.085, 0.2], 0x3a2a1e);
    for (let i = 0, n = Math.round(b / 0.11); i < n; i++) { const fx = -b / 2 + b * (i + 0.5) / n; if (i % 2) KU(s, Z0.b(0.045, 0.065), [fx, Z0.b(-0.03, 0.03), 0.2 + Z0.b(-0.03, 0.05)], ton(bf, Z0, 0.05), { n: 8, n2: 6 }); else KU(s, 0.07, [fx, -0.04, 0.2], ton(0x4f9a3c, Z0, 0.05), { n: 8, n2: 6, skala: [1, 0.8, 1] }); } }
  return s;
}
/** Haustür in einer Wandöffnung. Ursprung = Mitte der Schwelle auf der Außenfläche. Liefert { gruppe, blatt }: blatt.rotation.y öffnet die Tür (Angel bei seite = 1 links). */
function tuer(g, [x, y, z], drehY, { b = 1.0, h = 2.1, f = 0xb0342c, rahmen = WEISS, art = "kassette", tief = 0.12, seite = 1, fasche = WEISS, oberlicht = 0, flur = true, griff = MESSING, R = null } = {}) {
  const s = gruppe(g, [x, y, z], drehY), zb = 0.07, zr = -tief, hg = h + oberlicht, O = { m: "glatt" }, cf = farbe(f), bw = b - zb * 2 - 0.012, hb = h - (oberlicht ? 0.03 : zb) - 0.012;
  for (const vz of [-1, 1]) K(s, [zb, hg, 0.1], [vz * (b / 2 - zb / 2), 0, zr + 0.03], rahmen, O); K(s, [b, zb, 0.1], [0, hg - zb, zr + 0.03], rahmen, O);
  if (oberlicht) { K(s, [b - zb * 2, 0.06, 0.08], [0, h - 0.03, zr + 0.03], rahmen, O); M(s, new THREE.PlaneGeometry(b - zb * 2, oberlicht - zb - 0.03), null, { m: "fensterAn", pos: [0, h + (oberlicht - zb + 0.03) / 2, zr + 0.01], schatten: false }); K(s, [0.035, oberlicht - zb, 0.05], [0, h, zr + 0.03], rahmen, O); }
  if (fasche !== null) { for (const vz of [-1, 1]) K(s, [0.1, hg + 0.1, 0.025], [vz * (b / 2 + 0.05), 0, 0.0125], fasche); K(s, [b + 0.2, 0.1, 0.025], [0, hg, 0.0125], fasche); }
  if (flur) { const ft = flur === true ? 1.2 : flur; M(s, stuelpe(new THREE.BoxGeometry(b - zb * 2, h, ft)), 0x6a5444, { m: "innenlicht", pos: [0, h / 2, zr - 0.03 - ft / 2], schatten: false }); }
  const blatt = gruppe(s, [-seite * bw / 2, 0.006, zr + 0.02], 0, true), mx = seite * bw / 2, P = (bb, hh, px, py, c = cf, tt = 0.014) => K(blatt, [bb, hh, tt], [px, py, 0.02 + tt / 2], c, O);
  if (art === "bretter") { const n = 5; K(blatt, [bw, hb, 0.02], [mx, 0, 0], hell(cf, -0.3)); for (let i = 0; i < n; i++) K(blatt, [bw / n - 0.006, hb, 0.022], [mx - bw / 2 + bw * (i + 0.5) / n, 0, 0.02], ton(cf, R, 0.03), { m: "holz" });
    for (const py of [hb * 0.16, hb * 0.76]) P(bw * 0.96, 0.1, mx, py, hell(cf, -0.12), 0.02); const dl = Math.hypot(bw * 0.86, hb * 0.5); M(blatt, new THREE.BoxGeometry(dl, 0.09, 0.02), hell(cf, -0.12), { pos: [mx, hb * 0.51, 0.04], dreh: [0, 0, seite * Math.atan2(hb * 0.5, bw * 0.86)], m: "glatt" });
    for (const py of [hb * 0.2, hb * 0.8]) K(blatt, [0.32, 0.04, 0.012], [seite * 0.16, py - 0.02, 0.058], EISEN, { m: "metall" }); }
  else { const st = 0.115, obenGlas = art === "glas", ym = hb * 0.42; K(blatt, [bw, hb, 0.04], [mx, 0, 0], hell(cf, -0.22), O);
    for (const vz of [-1, 1]) P(st, hb, mx + vz * (bw / 2 - st / 2), 0); P(bw, 0.2, mx, 0); P(bw, 0.12, mx, hb - 0.12); P(bw, 0.11, mx, ym);
    if (obenGlas) { M(blatt, new THREE.PlaneGeometry(bw - st * 2, hb - ym - 0.23), null, { m: "fensterAn", pos: [mx, (ym + 0.11 + hb - 0.12) / 2, 0.022], schatten: false }); P(0.03, hb - ym - 0.23, mx, ym + 0.11, cf, 0.01); P(bw - st * 2, 0.03, mx, (ym + 0.11 + hb - 0.12) / 2, cf, 0.01); P(0.09, ym - 0.2, mx, 0.2); }
    else { P(0.09, hb, mx, 0); P(bw, 0.1, mx, hb * 0.72); K(blatt, [0.24, 0.042, 0.01], [mx, ym + 0.034, 0.036], griff, { m: "metall" }); } }
  const gx = seite * (bw - 0.07); K(blatt, [0.05, 0.2, 0.012], [gx, 0.94, 0.036], griff, { m: "metall" }); Z(blatt, [0.011, 0.011, 0.05, 8], [gx, 1.06, 0.06], griff, { m: "metall", achse: "z" }); Z(blatt, [0.012, 0.012, 0.13, 8], [gx - seite * 0.05, 1.06, 0.082], griff, { m: "metall", achse: "x" });
  return { gruppe: s, blatt };
}
function stufen(g, [x, y, z], drehY, { b = 1.4, n = 2, tiefe = 0.3, hoch = 0.16, f = 0xb9b5ad, m = "stein" } = {}) { const s = gruppe(g, [x, y, z], drehY); for (let i = 0; i < n; i++) K(s, [b, hoch, tiefe * (n - i)], [0, i * hoch, tiefe * (n - i) / 2], f, { m }); return s; }
/** Halbrohr (Regenrinne) längs x, oben offen. */
function rinneGeo(L, r, n = 6) { const S = new Sammlung(), c = new THREE.Color(1, 1, 1), p = (a, x) => new V3(x, Math.sin(a) * r, Math.cos(a) * r), nn = (a) => new V3(0, Math.sin(a), Math.cos(a));
  for (let k = 0; k < n; k++) { const a0 = PI + k / n * PI, a1 = PI + (k + 1) / n * PI; S.tri(p(a0, -L / 2), p(a0, L / 2), p(a1, L / 2), nn(a0), nn(a0), nn(a1), c, c, c, true); S.tri(p(a0, -L / 2), p(a1, L / 2), p(a1, -L / 2), nn(a0), nn(a1), nn(a1), c, c, c, true); }
  return S.geo(); }
/** Satteldach über einem Rechteck b × t, First längs x, y = Wandhöhe an der Traufe. Mit Ortgang, Traufbrett, Firstziegeln, Rinnen und Fallrohren. Liefert { first }. */
function satteldach(g, { b, t, y, neigung = 0.7, ueber = 0.4, giebel = 0.3, f, m = "dach", dicke = 0.1, rinne = true, zier = WEISS }) {
  const lauf = t / 2 + ueber, steig = Math.tan(neigung), sl = lauf / Math.cos(neigung) + 0.03, first = y + t / 2 * steig, L = b + giebel * 2, ny = Math.cos(neigung), nz = Math.sin(neigung), yT = y - ueber * steig;
  for (const dreh of [0, PI]) { const s = gruppe(g, [0, 0, 0], dreh), cy = (first + yT) / 2 + ny * dicke / 2, cz = lauf / 2 + nz * dicke / 2, k = dicke / 2 + 0.08;
    M(s, new THREE.BoxGeometry(L, dicke, sl), f, { m, pos: [0, cy, cz], dreh: [neigung, 0, 0] });
    for (const vz of [-1, 1]) M(s, new THREE.BoxGeometry(0.04, 0.2, sl), zier, { m: "glatt", pos: [vz * (L / 2 - 0.02), cy - ny * k, cz - nz * k], dreh: [neigung, 0, 0] });
    K(s, [L, 0.15, 0.035], [0, yT - 0.13, lauf - 0.02], zier, { m: "glatt" });
    if (rinne) { M(s, rinneGeo(L + 0.08, 0.075), ZINK, { m: "metall", pos: [0, yT + 0.03, lauf + 0.08] }); const xr = -b / 2 + 0.28;
      RO(s, [[xr, yT - 0.03, lauf + 0.08], [xr, yT - 0.2, lauf + 0.06], [xr, yT - 0.2 - (lauf - t / 2) * 0.9, t / 2 + 0.07], [xr, 0.32, t / 2 + 0.07], [xr, 0.1, t / 2 + 0.24]], () => 0.042, ZINK, { m: "metall", n: 8 });
      for (const hy of [0.9, (yT - 0.6 + 0.9) / 2, yT - 0.7]) if (hy > 0.6) K(s, [0.12, 0.03, 0.06], [xr, hy, t / 2 + 0.03], ZINK, { m: "metall" }); } }
  const yF = first + dicke / ny - 0.03, ff = hell(f, -0.14); Z(g, [0.095, 0.095, L + 0.04, 10], [0, yF, 0], ff, { achse: "x", m: "glatt" });
  for (let i = 0, n = Math.round(L / 0.36); i <= n; i++) Z(g, [0.108, 0.108, 0.045, 10], [-L / 2 + L * i / n, yF, 0], ff, { achse: "x", m: "glatt" });
  return { first: first + dicke / ny, steig };
}
function schornstein(g, [x, y, z], h, { b = 0.52, f = 0xffffff, m = "ziegel", toepfe = 2 } = {}) {
  K(g, [b, h, b], [x, y, z], f, { m }); K(g, [b + 0.14, 0.07, b + 0.14], [x, y + h, z], 0x9a968e); K(g, [b + 0.06, 0.05, b + 0.06], [x, y + h - 0.3, z], hell(0x9a968e, -0.1));
  for (let i = 0; i < toepfe; i++) D(g, [[0.085, 0], [0.07, 0.2], [0.082, 0.22], [0.082, 0.25], [0.06, 0.25], [0.055, 0.05]], [x + (toepfe > 1 ? (i - 0.5) * b * 0.46 : 0), y + h + 0.07, z], 0xb5603a, { n: 10 });
}
/** Wandleuchte mit Schirm, Birne und Licht. */
function wandlampe(g, [x, y, z], drehY, { staerke = 4, weite = 6, immer = 0, f = EISEN } = {}) {
  const s = gruppe(g, [x, y, z], drehY); K(s, [0.09, 0.16, 0.03], [0, -0.08, 0.015], f, { m: "metall" }); RO(s, [[0, 0, 0.02], [0, 0.08, 0.1], [0, 0.04, 0.19]], () => 0.012, f, { m: "metall", n: 6 });
  D(s, [[0.11, -0.1], [0.03, 0], [0.026, -0.005], [0.1, -0.1]], [0, 0.04, 0.19], f, { m: "metall", n: 12 }); KU(s, 0.045, [0, -0.045, 0.19], null, { m: immer ? "leuchtInnen" : "leucht", schatten: false });
  licht(s, [0, -0.12, 0.34], { staerke, weite, immer }); return s;
}
function wandBriefkasten(g, [x, y, z], f = 0x2f5f8a) { K(g, [0.34, 0.26, 0.11], [x, y, z + 0.055], f, { m: "lack", rund: 0.012 }); K(g, [0.36, 0.03, 0.14], [x, y + 0.25, z + 0.07], hell(f, -0.2), { m: "lack", dreh: [0.25, 0, 0] }); K(g, [0.24, 0.018, 0.01], [x, y + 0.19, z + 0.112], 0x15171c); Z(g, [0.055, 0.055, 0.3, 10], [x, y - 0.07, z + 0.06], hell(f, -0.1), { m: "lack", achse: "x", offen: true }); }
function hausnummer(g, [x, y, z], R) { K(g, [0.22, 0.17, 0.014], [x, y, z + 0.007], 0x26477a, { m: "lack" }); K(g, [0.19, 0.14, 0.004], [x, y + 0.015, z + 0.015], 0x2f5f9a, { m: "lack" });
  const n = R ? R.i(1, 2) : 2; for (let i = 0; i < n; i++) { const px = x + (i - (n - 1) / 2) * 0.075; if (R && R.ja()) { K(g, [0.018, 0.09, 0.004], [px, y + 0.04, z + 0.019], WEISS); } else { Z(g, [0.03, 0.03, 0.004, 10], [px, y + 0.085, z + 0.019], WEISS, { achse: "z" }); Z(g, [0.016, 0.016, 0.005, 10], [px, y + 0.085, z + 0.02], 0x2f5f9a, { achse: "z" }); } } }
/** Hauswand mit echten Öffnungen. oeffn = [{ x, y, b, h, ...Angaben für fenster() }] oder { x, b, h, tuer: true }. leer = Öffnung ohne Fenster. */
function hausWand(g, [x, y, z], drehY, b, h, d, f, m, oeffn = [], oben = null) {
  const s = gruppe(g, [x, y, z], drehY); M(s, wandGeo(b, h, d, { loecher: oeffn.filter((o) => !o.tuer), tueren: oeffn.filter((o) => o.tuer), oben }), f, { m });
  for (const o of oeffn) if (!o.tuer && !o.leer) fenster(s, [o.x, o.y, 0], 0, o); return s;
}
const HAUS_OPT = { ansicht: { boden: "gras", figur: true } };
const HAUS_T = {
  wohnhaus: teil("Wohnhaus mit Satteldach", "Ein oder zwei Stockwerke (stockwerke), Ziegeldach mit First, Ortgang, Rinnen und Fallrohren, Schornstein, Sockel, Fenster mit Faschen, je Saat Läden und Blumenkästen, Tür mit Stufen, Lampe, Briefkasten, Hausnummer.", (g, R, o) => {
    const st = o.stockwerke ?? R.w([1, 2, 2]), b = o.breite ?? R.b(7.6, 9.2), t = o.tiefe ?? R.b(6, 7), d = 0.24, sh = 0.32, eh = 2.75, H = st * eh, neig = R.b(0.64, 0.8), achsen = b > 8.3 ? 4 : 3;
    const wf = ton(o.farbe ?? R.w(WANDF), R, 0.02), df = ton(o.dach ?? R.w(DACHF), R, 0.03), tf = o.tuer ?? R.w(TUERF), lf = R.ja(0.55) ? R.w([tf, 0x3f6f4a, 0x2f5f8a, 0x7a4a2c, 0x8a2f2a]) : null, kasten = R.ja(0.6);
    const xs = Array.from({ length: achsen }, (_, i) => -b / 2 + b * (i + 0.5) / achsen), ti = o.tuerAchse ?? R.i(0, achsen - 1), F = { b: 1.05, h: 1.3, laeden: lf };
    K(g, [b + 0.08, sh, t + 0.08], [0, 0, 0], 0xa8a29a, { m: "mauer" });
    const vorn = []; for (let k = 0; k < st; k++) xs.forEach((x, i) => { if (k === 0 && i === ti) vorn.push({ x, b: 1.0, h: 2.1, tuer: true }); else vorn.push({ x, y: k * eh + 0.95, an: R.ja(0.62), kasten: k === 0 && kasten, R, ...F }); });
    const wv = hausWand(g, [0, sh, t / 2], 0, b, H, d, wf, "putz", vorn), tx = xs[ti];
    const T = tuer(wv, [tx, 0, 0], 0, { f: tf, art: o.tuerArt ?? R.w(["kassette", "kassette", "glas", "bretter"]), R }); g.userData.teile = { tuer: T.blatt };
    stufen(g, [tx, 0, t / 2], 0, { b: 1.5, n: 2 }); K(g, [0.8, 0.02, 0.4], [tx, sh, t / 2 + 0.24], 0x7a5a3a, { m: "stoff" }); g.userData.eingang = [tx, 0, t / 2 + 0.6]; g.userData.mass = [b, t];
    wandlampe(wv, [tx + 0.84, 1.98, 0], 0); wandBriefkasten(wv, [tx - 0.86, 1.05, 0], R.w([0x2f5f8a, 0xd9a441, 0x3a3f4a, 0xb0342c])); hausnummer(wv, [tx + 0.84, 1.42, 0], R);
    if (R.ja(0.6)) { K(wv, [1.75, 0.07, 0.9], [tx, 2.3, 0.44], df, { m: "dach", dreh: [0.16, 0, 0] }); for (const vz of [-1, 1]) RO(wv, [[tx + vz * 0.78, 1.75, 0.02], [tx + vz * 0.78, 2.18, 0.75]], () => 0.022, WEISS, { n: 6 }); }
    const hinten = []; for (let k = 0; k < st; k++) for (const x of xs) hinten.push({ x, y: k * eh + 0.95, an: R.ja(0.6), b: 1.05, h: 1.3 });
    hausWand(g, [0, sh, -t / 2], PI, b, H, d, wf, "putz", hinten);
    const steig = Math.tan(neig), giebel = [[t / 2, H], [0, H + t / 2 * steig], [-t / 2, H]];
    for (const vz of [1, -1]) { const oe = []; for (let k = 0; k < st; k++) for (const x of [-t / 4, t / 4]) if (R.ja(0.8)) oe.push({ x, y: k * eh + 0.95, an: R.ja(0.6), b: 0.95, h: 1.3, laeden: lf });
      oe.push({ x: 0, y: H + t / 2 * steig * 0.28, b: 0.7, h: 0.7, an: R.ja(0.5) }); hausWand(g, [vz * b / 2, sh, 0], vz * PI / 2, t, H, d, wf, "putz", oe, giebel); }
    if (st > 1) K(g, [b + 0.05, 0.09, t + 0.05], [0, sh + eh - 0.045, 0], hell(wf, 0.35));
    const D0 = satteldach(g, { b, t, y: sh + H, neigung: neig, f: df }), cx = R.b(-b / 4, b / 4), cz = -t * 0.2;
    schornstein(g, [cx, sh + H, cz], D0.first - sh - H + 0.35, { f: R.w([0xffffff, 0xe8d8c0, 0xc8c0c0]) });
    if (R.ja(0.5)) { const ax = cx + 0.9, ay = D0.first - 0.05; Z(g, [0.014, 0.014, 1.3, 6], [ax, ay, 0], ZINK, { m: "metall" }); for (let i = 0; i < 4; i++) K(g, [0.7 - i * 0.12, 0.014, 0.014], [ax, ay + 0.75 + i * 0.16, 0], ZINK, { m: "metall" }); }
  }, HAUS_OPT),
  stadthaus: teil("Stadthaus", "Drei oder vier Stockwerke (stockwerke) aus Ziegel oder Putz, helles Erdgeschoss, Gesimse, Balkon mit Geländer, Eingang mit Treppe und Oberlicht, Flachdach mit Brüstung, Schornsteinen und Aufbau.", (g, R, o) => {
    const st = o.stockwerke ?? R.i(3, 4), b = o.breite ?? R.b(6.6, 7.6), t = o.tiefe ?? 7, d = 0.3, sh = 0.48, e0 = 3.3, eh = 3.0, H = e0 + (st - 1) * eh;
    const [m, wf0] = R.w([["ziegel", 0xffffff], ["ziegel", 0xf2dcb4], ["ziegel", 0xc0b6c0], ["putz", 0xe6c9a0], ["putz", 0xbcd0dc], ["putz", 0xe9b9a0]]), wf = ton(o.farbe ?? wf0, R, 0.015), ef = ton(R.w([0xe9e2d2, 0xd9d2c4, 0xe6dcc6]), R, 0.02), zier = ton(R.w([0xf4f1ea, 0xe9e2d2, 0xd9d0bc]), R, 0.01), tf = o.tuer ?? R.w(TUERF);
    const xs = [-b / 3, 0, b / 3], ti = o.tuerAchse ?? R.w([0, 2]), bi = 1, F0 = { b: 1.3, h: 1.85, nx: 1, ny: 1, fasche: zier, sturz: true }, F1 = { b: 1.1, h: 1.7, nx: 1, ny: 2, fasche: zier };
    K(g, [b + 0.1, sh, t + 0.1], [0, 0, 0], 0x8f8a84, { m: "mauer" });
    // vorn: Erdgeschoss
    const wv = hausWand(g, [0, sh, t / 2], 0, b, e0, d, ef, "putz", xs.map((x, i) => (i === ti ? { x, b: 1.15, h: 2.75, tuer: true } : { x, y: 0.85, an: R.ja(0.6), ...F0 })));
    for (let i = 1; i < 6; i++) K(wv, [b, 0.035, 0.012], [0, i * 0.52, 0.002], hell(ef, -0.22), { schatten: false });
    const T = tuer(wv, [xs[ti], 0, 0], 0, { b: 1.15, h: 2.3, oberlicht: 0.45, f: tf, art: R.w(["kassette", "glas"]), fasche: zier, R }); g.userData.teile = { tuer: T.blatt };
    stufen(g, [xs[ti], 0, t / 2], 0, { b: 1.8, n: 3 });
    for (const vz of [-1, 1]) { const gx = xs[ti] + vz * 0.84, z0 = t / 2; RO(g, [[gx, 0, z0 + 0.86], [gx, 0.92, z0 + 0.86], [gx, 0.92 + sh, z0 + 0.06]], () => 0.022, EISEN, { m: "metall", n: 6 }); RO(g, [[gx, sh, z0 + 0.1], [gx, sh + 0.9, z0 + 0.1]], () => 0.018, EISEN, { m: "metall", n: 6 }); RO(g, [[gx, 0.32, z0 + 0.5], [gx, 0.32 + 0.9, z0 + 0.5]], () => 0.014, EISEN, { m: "metall", n: 6 }); }
    wandlampe(wv, [xs[ti], 3.0, 0], 0, { staerke: 4.5 }); hausnummer(wv, [xs[ti] + 0.82, 1.6, 0], R); K(wv, [0.13, 0.26, 0.02], [xs[ti] - 0.82, 1.25, 0.01], 0xb8bcc4, { m: "metall" }); for (let i = 0; i < 4; i++) K(wv, [0.04, 0.03, 0.008], [xs[ti] - 0.82, 1.29 + i * 0.055, 0.024], 0x2c3038);
    xs.forEach((x, i) => { if (i !== ti) { K(g, [0.8, 0.24, 0.04], [x, 0.13, t / 2 + 0.045], 0x15171c, { m: "lack" }); K(g, [0.9, 0.04, 0.06], [x, 0.37, t / 2 + 0.05], 0x77736e); } });
    // vorn: Obergeschosse, Balkon im ersten
    const og = []; for (let k = 1; k < st; k++) xs.forEach((x, i) => og.push(k === 1 && i === bi ? { x, y: (k - 1) * eh + 0.12, b: 1.15, h: 2.35, nx: 1, ny: 3, fasche: zier, bank: false, an: true } : { x, y: (k - 1) * eh + 0.85, an: R.ja(0.62), sturz: k === 1, ...F1, h: k === st - 1 ? 1.5 : 1.7 }));
    const wo = hausWand(g, [0, sh + e0, t / 2], 0, b, H - e0, d, wf, m, og);
    { const s = gruppe(wo, [xs[bi], 0, 0]), bb = 2.1, bt = 0.95; K(s, [bb, 0.13, bt], [0, -0.08, bt / 2], zier); for (const vz of [-1, 1]) K(s, [0.13, 0.3, bt * 0.7], [vz * (bb / 2 - 0.2), -0.38, bt * 0.35], zier);
      const stab = (px, pz) => Z(s, [0.013, 0.013, 0.95, 6], [px, 0.05, pz], EISEN, { m: "metall" }); for (let i = 0; i <= 16; i++) stab(-bb / 2 + 0.04 + (bb - 0.08) * i / 16, bt - 0.04); for (let i = 1; i < 7; i++) for (const vz of [-1, 1]) stab(vz * (bb / 2 - 0.04), bt - 0.04 - (bt - 0.08) * i / 7);
      K(s, [bb, 0.04, 0.06], [0, 1.0, bt - 0.04], EISEN, { m: "metall" }); K(s, [bb, 0.03, 0.03], [0, 0.12, bt - 0.04], EISEN, { m: "metall" }); for (const vz of [-1, 1]) { K(s, [0.06, 0.04, bt], [vz * (bb / 2 - 0.04), 1.0, bt / 2], EISEN, { m: "metall" }); K(s, [0.03, 0.03, bt], [vz * (bb / 2 - 0.04), 0.12, bt / 2], EISEN, { m: "metall" }); }
      for (const px of [-0.7, 0.72]) { D(s, [[0.09, 0], [0.13, 0.22], [0.14, 0.22], [0.12, 0.2], [0.02, 0.18]], [px, 0.05, bt - 0.25], 0xb5603a, { n: 10 }); KU(s, 0.16, [px, 0.4, bt - 0.25], ton(0x4f9a3c, R), { skala: [1, 0.9, 1], n: 8, n2: 6 }); KU(s, 0.06, [px + 0.06, 0.52, bt - 0.2], R.w(BLUMEN), { n: 6, n2: 5 }); } }
    // Seiten und Rückseite
    for (const [px, pz, dr, bw] of [[b / 2, 0, PI / 2, t], [-b / 2, 0, -PI / 2, t], [0, -t / 2, PI, b]]) { const ax = bw > 6.9 ? [-bw / 3, 0, bw / 3] : [-bw / 4, bw / 4], rueck = dr === PI;
      hausWand(g, [px, sh, pz], dr, bw, e0, d, ef, "putz", ax.filter(() => R.ja(0.7)).map((x) => ({ x, y: 0.95, b: 1.1, h: 1.6, an: R.ja(0.5), fasche: zier })));
      const oe = []; for (let k = 1; k < st; k++) for (const x of ax) if (rueck || R.ja(0.75)) oe.push({ x, y: (k - 1) * eh + 0.85, b: 1.05, h: 1.6, ny: 2, an: R.ja(0.55), fasche: zier }); hausWand(g, [px, sh + e0, pz], dr, bw, H - e0, d, wf, m, oe); }
    // Gesimse, Kranz, Brüstung, Dach
    K(g, [b + 0.16, 0.16, t + 0.16], [0, sh + e0 - 0.08, 0], zier); for (let k = 2; k < st; k++) K(g, [b + 0.09, 0.07, t + 0.09], [0, sh + e0 + (k - 1) * eh - 0.035, 0], zier);
    const yk = sh + H; K(g, [b + 0.3, 0.2, t + 0.3], [0, yk - 0.1, 0], zier); K(g, [b + 0.52, 0.1, t + 0.52], [0, yk + 0.1, 0], zier);
    for (let i = 0, n = Math.floor(b / 0.3); i <= n; i++) K(g, [0.13, 0.13, 0.11], [-b / 2 + 0.1 + (b - 0.2) * i / n, yk - 0.23, t / 2 + 0.08], hell(zier, -0.05));
    const yd = yk + 0.2; K(g, [b - 0.3, 0.05, t - 0.3], [0, yd, 0], 0x55585f, { m: "asphalt" });
    for (const vz of [-1, 1]) { K(g, [b + 0.1, 0.5, 0.22], [0, yd, vz * (t / 2 - 0.06)], wf, { m }); K(g, [b + 0.16, 0.06, 0.3], [0, yd + 0.5, vz * (t / 2 - 0.06)], zier); K(g, [0.22, 0.5, t - 0.3], [vz * (b / 2 - 0.06), yd, 0], wf, { m }); K(g, [0.3, 0.06, t - 0.2], [vz * (b / 2 - 0.06), yd + 0.5, 0], zier); }
    schornstein(g, [-b / 2 + 0.7, yd, -t / 4], 1.5, { b: 0.6, toepfe: 2 }); schornstein(g, [b / 2 - 0.9, yd, t / 6], 1.2, { b: 0.5, toepfe: 1 });
    const ax = R.b(-0.6, 0.8); K(g, [1.7, 2.1, 2.0], [ax, yd, -t / 2 + 1.6], ef, { m: "putz" }); K(g, [1.9, 0.1, 2.2], [ax, yd + 2.1, -t / 2 + 1.6], 0x55585f); K(g, [0.8, 1.85, 0.05], [ax, yd + 0.03, -t / 2 + 2.62], 0x6a7078, { m: "metall" });
    if (R.ja(0.6)) { const s = gruppe(g, [b / 2 - 1.5, yd, -t / 2 + 1.4]); for (const [lx, lz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) K(s, [0.08, 1.1, 0.08], [lx, 0, lz], EISEN, { m: "metall" }); D(s, [[0.72, 1.1], [0.72, 2.5], [0.76, 2.5], [0.02, 3.05]], [0, 0, 0], 0x8a5a34, { m: "holz", n: 14, uv: "eigen" }); for (const hy of [1.3, 1.85, 2.35]) Z(s, [0.735, 0.735, 0.05, 14], [0, hy, 0], EISEN, { m: "metall" }); }
    else { Z(g, [0.018, 0.018, 2.2, 6], [b / 2 - 1.4, yd, -t / 2 + 1.2], ZINK, { m: "metall" }); for (let i = 0; i < 5; i++) K(g, [0.9 - i * 0.12, 0.016, 0.016], [b / 2 - 1.4, yd + 1.3 + i * 0.2, -t / 2 + 1.2], ZINK, { m: "metall" }); }
    RO(g, [[b / 2 - 0.25, yk - 0.3, t / 2 + 0.08], [b / 2 - 0.25, 0.3, t / 2 + 0.08], [b / 2 - 0.25, 0.1, t / 2 + 0.24]], () => 0.05, ZINK, { m: "metall" });
  }, HAUS_OPT),
  huette: teil("Holzhütte", "Blockhaus aus runden Stämmen mit überstehenden Ecken, Steinsockel, Schindeldach, Veranda mit Pfosten und Geländer, Steinkamin, Fensterläden, Blumenkasten, Holzstapel und Laterne.", (g, R, o) => {
    const b = o.breite ?? R.b(4.8, 5.8), t = o.tiefe ?? R.b(3.8, 4.4), dm = 0.27, nL = 10, sh = 0.3, st = dm * 0.9, hW = sh + nL * st + dm * 0.1, holzF = ton(R.w([0x9a6a3c, 0x8a5a30, 0xa9763f, 0x7a5232]), R), akz = R.w([0x8a2f2a, 0x2f6b4a, 0x2f5f8a, 0xd9a441]), df = ton(R.w([0x6a4a36, 0x5a6a5a, 0x4a4f58, 0x7a5a3c]), R, 0.03), neig = R.b(0.62, 0.76);
    K(g, [b + 0.24, sh, t + 0.24], [0, 0, 0], 0xa39a8e, { m: "mauer" });
    const tx = R.b(-b * 0.12, b * 0.12), fx = tx + (tx > 0 ? -1 : 1) * R.b(1.5, 1.8), fb = 0.9, fh = 0.9, fy = sh + 1.0;
    const oeff = { vorn: [[tx, sh, sh + 2.0, 1.0], [fx, fy, fy + fh, fb]], hinten: [[0, fy, fy + fh, fb]], rechts: [], links: [[0, fy, fy + fh, fb]] };
    const stammReihe = (laenge, achse, quer, liste, versatz) => { for (let k = 0; k < nL; k++) { const y = sh + dm / 2 + k * st + versatz; let teile = [[-laenge / 2 - 0.26, laenge / 2 + 0.26]];
      for (const [c, y0, y1, w] of liste) if (y + dm * 0.3 > y0 && y - dm * 0.3 < y1) teile = teile.flatMap(([a, e]) => (c + w / 2 <= a || c - w / 2 >= e ? [[a, e]] : [[a, c - w / 2], [c + w / 2, e]].filter(([p, q]) => q - p > 0.05)));
      for (const [a, e] of teile) { const f = ton(holzF, R, 0.035, 0.03), mitte = (a + e) / 2, L = e - a; Z(g, [dm / 2, dm / 2, L, 10], achse === "x" ? [mitte, y, quer] : [quer, y, mitte], f, { achse, m: "holz" });
        for (const [p, vz] of [[a, -1], [e, 1]]) if (Math.abs(p) > laenge / 2) M(g, new THREE.CircleGeometry(dm / 2 * 0.96, 10), hell(holzF, 0.35), { m: "ringe", uv: "eigen", pos: achse === "x" ? [p + vz * 0.002, y, quer] : [quer, y, p + vz * 0.002], dreh: achse === "x" ? [0, vz * PI / 2, 0] : [0, vz > 0 ? 0 : PI, 0] }); } } };
    stammReihe(b, "x", t / 2 - dm / 2, oeff.vorn, 0); stammReihe(b, "x", -t / 2 + dm / 2, oeff.hinten.map(([c, ...r]) => [-c, ...r]), 0);
    stammReihe(t, "z", b / 2 - dm / 2, oeff.rechts, st / 2); stammReihe(t, "z", -b / 2 + dm / 2, oeff.links, st / 2);
    K(g, [b - dm * 1.6, hW - sh, t - dm * 1.6], [0, sh, 0], 0x4a382a, { schatten: false });
    const dunkel = hell(holzF, -0.35), zv = t / 2 - dm / 2, F = { b: fb, h: fh, rahmen: dunkel, fasche: null, laeden: akz, tief: 0.06 };
    const T = tuer(g, [tx, sh, zv + 0.1], 0, { b: 1.0, h: 2.0, f: hell(holzF, 0.12), rahmen: dunkel, fasche: null, art: "bretter", griff: EISEN, tief: 0.1, R }); g.userData.teile = { tuer: T.blatt };
    for (const vz of [-1, 1]) K(g, [0.1, 2.08, 0.34], [tx + vz * 0.55, sh, zv], dunkel, { m: "holz" }); K(g, [1.3, 0.1, 0.34], [tx, sh + 2.0, zv], dunkel, { m: "holz" });
    const fensterRahmen = (px, pz, dr) => { const s = gruppe(g, [px, fy, pz], dr); M(s, new THREE.PlaneGeometry(fb, fh), null, { m: "fensterAus", pos: [0, fh / 2, -0.2], schatten: false }); for (const vz of [-1, 1]) K(s, [0.09, fh + 0.18, 0.34], [vz * (fb / 2 + 0.045), -0.09, -0.1], dunkel, { m: "holz" }); K(s, [fb, 0.09, 0.34], [0, -0.09, -0.1], dunkel, { m: "holz" }); K(s, [fb, 0.09, 0.34], [0, fh, -0.1], dunkel, { m: "holz" }); return s; };
    fenster(fensterRahmen(fx, zv + 0.08, 0), [0, 0, 0], 0, { ...F, an: true, kasten: true, R }); fenster(fensterRahmen(0, -zv - 0.08, PI), [0, 0, 0], 0, { ...F, an: R.ja(0.6), laeden: null }); fenster(fensterRahmen(-b / 2 + dm / 2 - 0.08, 0, -PI / 2), [0, 0, 0], 0, { ...F, an: R.ja(0.6) });
    // Giebel aus Brettern, Dach
    const steig = Math.tan(neig), gh = (t / 2) * steig; for (const vz of [-1, 1]) M(g, formGeo([[-t / 2 - 0.1, 0], [t / 2 + 0.1, 0], [0, gh + 0.1 * steig]], 0.08), hell(holzF, -0.12), { m: "planken", pos: [vz * (b / 2 - dm / 2) - (vz > 0 ? 0.04 : -0.04), hW - 0.05, 0], dreh: [0, vz * PI / 2, 0] });
    const D0 = satteldach(g, { b, t, y: hW, neigung: neig, ueber: 0.55, giebel: 0.45, f: df, zier: dunkel, rinne: false });
    // Veranda
    const vb = b * 0.72, vt = 1.5, vz0 = t / 2 + vt / 2; K(g, [vb, 0.14, vt], [tx * 0.3, sh - 0.14, vz0], hell(holzF, 0.1), { m: "planken" }); for (const px of [-vb / 2 + 0.1, vb / 2 - 0.1]) for (const pz of [0.2, vt - 0.15]) K(g, [0.14, sh - 0.14, 0.14], [tx * 0.3 + px, 0, t / 2 + pz], 0x8a8278, { m: "stein" });
    const py = hW - 0.55 * steig - 0.2; for (const vz of [-1, 1]) { const px = tx * 0.3 + vz * (vb / 2 - 0.12); K(g, [0.13, py - sh + 0.1, 0.13], [px, sh, t / 2 + vt - 0.14], dunkel, { m: "holz" });
      for (const hy of [0.45, 0.9]) K(g, [0.06, 0.07, vt - 0.3], [px, sh + hy, t / 2 + vt / 2 - 0.06], dunkel, { m: "holz" }); for (let i = 1; i < 4; i++) K(g, [0.045, 0.9, 0.045], [px, sh, t / 2 + 0.1 + (vt - 0.3) * i / 4], dunkel, { m: "holz" }); }
    K(g, [vb, 0.12, 0.12], [tx * 0.3, py + 0.1, t / 2 + vt - 0.14], dunkel, { m: "holz" });
    M(g, new THREE.BoxGeometry(vb + 0.5, 0.08, vt + 0.35), df, { m: "dach", pos: [tx * 0.3, py + 0.36, t / 2 + vt / 2 + 0.25], dreh: [0.3, 0, 0] });
    stufen(g, [tx, 0, t / 2 + vt], 0, { b: 1.3, n: 2, hoch: (sh) / 2, tiefe: 0.3, f: hell(holzF, 0.05), m: "planken" });
    D(g, [[0.2, 0], [0.26, 0.3], [0.26, 0.5], [0.2, 0.8], [0.18, 0.8], [0.02, 0.76]], [tx * 0.3 + (tx > 0 ? 1 : -1) * (vb / 2 - 0.45), sh, t / 2 + 0.45], 0x8a5a34, { m: "holz", n: 12, uv: "eigen" });
    wandlampe(g, [tx + (tx > fx ? 0.8 : -0.8), sh + 1.85, zv + dm / 2], 0, { staerke: 4 });
    // Steinkamin außen am rechten Giebel
    K(g, [0.7, 1.7, 1.3], [b / 2 + 0.3, 0, -t * 0.1], 0xb0a898, { m: "mauer" }); K(g, [0.6, D0.first + 0.5 - 1.7, 0.8], [b / 2 + 0.25, 1.7, -t * 0.1], 0xb0a898, { m: "mauer" }); K(g, [0.74, 0.08, 0.94], [b / 2 + 0.25, D0.first + 0.5, -t * 0.1], 0x8a8278, { m: "stein" });
    if (o.holz !== false && BAUSATZ.draussen?.holzstapel) { const hs = BAUSATZ.draussen.holzstapel.bau({ saat: R.i(1, 999), laenge: 1.6, block: false }); hs.position.set(-b / 2 - 0.5, 0, 0.3); hs.rotation.y = PI / 2; g.add(hs); }
  }, HAUS_OPT),
  laden: teil("Laden", "Geschäft mit Schaufenster samt Auslage, gestreifter Markise, Schild (text frei wählbar, sonst nur Zeichen), Glastür, Obstkisten, Aufsteller, Leuchten über dem Schild und Klimagerät auf dem Flachdach.", (g, R, o) => {
    const b = o.breite ?? R.b(6, 7), t = o.tiefe ?? 5.5, h = 3.5, d = 0.25, sh = 0.12, hF = h + 0.75, wf = ton(o.farbe ?? R.w([0xf2e6c8, 0xe9b08a, 0xbcd4e0, 0xf6f1e4, 0xd9c2a0, 0xc9d8b4]), R, 0.02), akz = farbe(o.akzent ?? R.w([0xc8322a, 0x2f6f9a, 0x2f7a52, 0xd98a1e, 0x8a3f7a, 0x1f7a7a])), dunkel = hell(akz, -0.45), creme = farbe(0xf6efdc);
    const sb = b - 3.0, sx = -b / 2 + 0.5 + sb / 2, tx = b / 2 - 1.15, l = -b / 2, r = b / 2;
    K(g, [b + 0.06, sh, t + 0.06], [0, 0, 0], 0x77736e, { m: "stein" });
    const wv = hausWand(g, [0, sh, t / 2], 0, b, hF, d, wf, "putz", [{ x: sx, y: 0.6, b: sb, h: 1.9, leer: true }, { x: tx, b: 1.05, h: 2.15, tuer: true }], [[r, hF - 0.3], [r - 0.9, hF - 0.3], [r - 0.9, hF], [l + 0.9, hF], [l + 0.9, hF - 0.3], [l, hF - 0.3]]);
    K(wv, [b - 1.7, 0.07, d + 0.1], [0, hF, -d / 2], hell(wf, -0.15)); for (const vz of [-1, 1]) K(wv, [0.95, 0.07, d + 0.1], [vz * (b / 2 - 0.45), hF - 0.3, -d / 2], hell(wf, -0.15));
    // Schaufenster mit Auslage
    { const s = gruppe(wv, [sx, 0.6, 0]), rb = 0.07, O = { m: "glatt" }; for (const vz of [-1, 1]) K(s, [rb, 1.9, 0.1], [vz * (sb / 2 - rb / 2), 0, -0.06], dunkel, O); K(s, [sb, rb, 0.1], [0, 0, -0.06], dunkel, O); K(s, [sb, rb, 0.1], [0, 1.9 - rb, -0.06], dunkel, O);
      for (let i = 1; i < 3; i++) K(s, [0.045, 1.9, 0.08], [-sb / 2 + sb * i / 3, 0, -0.06], dunkel, O); K(s, [sb, 0.04, 0.07], [0, 1.45, -0.06], dunkel, O);
      M(s, new THREE.PlaneGeometry(sb - rb * 2, 1.9 - rb * 2), null, { m: "glas", pos: [0, 0.95, -0.07], schatten: false });
      M(s, stuelpe(new THREE.BoxGeometry(sb, 1.9, 0.9)), creme, { m: "innenlicht", pos: [0, 0.95, -0.56], schatten: false }); K(s, [sb - 0.1, 0.28, 0.35], [0, 0, -0.8], hell(akz, 0.55)); K(s, [sb + 0.3, 0.06, 0.16], [0, -0.06, 0.03], hell(wf, -0.2));
      const ware = (px, py, pz) => { const art = R.i(0, 5), f = ton(R.w([0xd8322a, 0xf2c81e, 0x2f7ab0, 0x4aa06a, 0xe86aa8, 0xf08a1c, 0x8a5ad0, 0xf6efdc]), R, 0.04);
        if (art === 0) D(s, [[0.045, 0], [0.045, 0.16], [0.018, 0.24], [0.018, 0.3], [0.001, 0.3]], [px, py, pz], f, { n: 10, m: "lack" }); else if (art === 1) Z(s, [0.06, 0.06, 0.13, 12], [px, py, pz], f, { m: "lack" }); else if (art === 2) K(s, [0.14, 0.2, 0.08], [px, py, pz], f, { dreh: [0, R.b(-0.4, 0.4), 0] });
        else if (art === 3) KU(s, 0.09, [px, py + 0.06, pz], 0xc98a4a, { skala: [1.4, 0.7, 1], n: 10, n2: 6 }); else if (art === 4) { Z(s, [0.1, 0.1, 0.08, 14], [px, py, pz], 0xf2e2c0); Z(s, [0.1, 0.1, 0.02, 14], [px, py + 0.08, pz], f); KU(s, 0.02, [px, py + 0.11, pz], 0xd8322a, { n: 6, n2: 5 }); } else { D(s, [[0.05, 0], [0.07, 0.1], [0.06, 0.1], [0.001, 0.09]], [px, py, pz], 0xb5603a, { n: 10 }); KU(s, 0.08, [px, py + 0.16, pz], ton(0x4f9a3c, R), { n: 8, n2: 6 }); } };
      for (let i = 0, n = Math.floor((sb - 0.3) / 0.27); i < n; i++) { const px = -sb / 2 + 0.3 + (sb - 0.6) * i / (n - 1); ware(px, rb, -0.45); ware(px + 0.05, 0.28, -0.8); }
      for (const px of [-sb / 4, sb / 4]) { Z(s, [0.006, 0.006, 0.35, 5], [px, 1.5, -0.5], EISEN); D(s, [[0.11, 0], [0.03, 0.09], [0.028, 0.085], [0.105, 0]], [px, 1.42, -0.5], akz, { n: 12 }); KU(s, 0.04, [px, 1.42, -0.5], null, { m: "leuchtInnen", schatten: false }); }
      licht(s, [0, 1.3, -0.45], { staerke: 2.2, weite: 4.5, immer: 0.4 }); K(wv, [sb + 0.1, 0.5, 0.035], [sx, 0.05, 0.0175], dunkel); for (let i = 0; i < 3; i++) K(wv, [sb / 3 - 0.14, 0.36, 0.012], [sx - sb / 3 + sb / 3 * i, 0.12, 0.04], hell(dunkel, 0.12)); }
    const T = tuer(wv, [tx, 0, 0], 0, { b: 1.05, h: 2.15, f: dunkel, rahmen: dunkel, fasche: null, art: "glas", griff: 0xc8ced6, R }); g.userData.teile = { tuer: T.blatt }; stufen(g, [tx, 0, t / 2], 0, { b: 1.3, n: 1, hoch: sh, tiefe: 0.35 });
    // Markise: gestreift, mit Zackenrand
    { const S = new Sammlung(), mb = sb + 0.5, yA = sh + 2.68, yB = yA - 0.5, zA = t / 2 + 0.03, zB = t / 2 + 1.15, n = Math.round(mb / 0.24), nrm = new V3(0, zB - zA, yA - yB).normalize(), vorn_ = new V3(0, 0.3, 1).normalize();
      for (let i = 0; i < n; i++) { const x0 = sx - mb / 2 + mb * i / n, x1 = sx - mb / 2 + mb * (i + 1) / n, c = i % 2 ? creme : akz, cd = c.clone().multiplyScalar(0.85), A = new V3(x0, yA, zA), Bv = new V3(x1, yA, zA), C = new V3(x1, yB, zB), Dv = new V3(x0, yB, zB);
        S.tri(A, Dv, C, nrm, nrm, nrm, c, c, c, true); S.tri(A, C, Bv, nrm, nrm, nrm, c, c, c, true);
        const E = new V3(x0, yB - 0.13, zB), Fv = new V3(x1, yB - 0.13, zB), G = new V3((x0 + x1) / 2, yB - 0.21, zB); S.tri(Dv, E, Fv, vorn_, vorn_, vorn_, c, cd, cd, true); S.tri(Dv, Fv, C, vorn_, vorn_, vorn_, c, cd, c, true); S.tri(E, G, Fv, vorn_, vorn_, vorn_, cd, cd, cd, true); }
      M(g, S.geo(), null, { m: "blatt" }); K(g, [mb + 0.06, 0.09, 0.1], [sx, yA - 0.03, zA + 0.04], 0xb8bcc4, { m: "metall" }); for (const vz of [-1, 1]) { RO(g, [[sx + vz * (mb / 2 - 0.03), yA - 0.5, zA], [sx + vz * (mb / 2 - 0.03), yB - 0.02, zB - 0.02]], () => 0.015, 0xb8bcc4, { m: "metall", n: 6 }); RO(g, [[sx + vz * (mb / 2 - 0.03), yA, zA], [sx + vz * (mb / 2 - 0.03), yB, zB]], () => 0.012, 0xb8bcc4, { m: "metall", n: 6 }); } }
    // Schild
    { const yS = 2.88, bS = b - 1.0, hS = 0.62; K(wv, [bS + 0.1, hS + 0.1, 0.05], [0, yS - 0.05, 0.025], dunkel); K(wv, [bS, hS, 0.03], [0, yS, 0.055], akz, { m: "glatt" });
      if (o.text) { const tm = eigenMat(1024, Math.round(1024 * hS / bS), (x, cb, ch) => { x.fillStyle = "#" + akz.getHexString(); x.fillRect(0, 0, cb, ch); x.fillStyle = "#f6efdc"; x.font = `900 ${Math.round(ch * 0.62)}px 'Arial Black', Impact, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; const w = x.measureText(o.text).width; x.save(); x.translate(cb / 2, ch / 2 + ch * 0.04); x.scale(Math.min(1, (cb - 60) / w), 1); x.fillText(o.text, 0, 0); x.restore(); }, { roughness: 0.6 }); M(wv, new THREE.PlaneGeometry(bS, hS), null, { m: tm, pos: [0, yS + hS / 2, 0.072], schatten: false }); }
      else { Z(wv, [0.2, 0.2, 0.02, 20], [-bS / 2 + 0.42, yS + hS / 2, 0.08], creme, { achse: "z" }); Z(wv, [0.12, 0.12, 0.022, 20], [-bS / 2 + 0.42, yS + hS / 2, 0.082], akz, { achse: "z" }); let px = -bS / 2 + 0.85; while (px < bS / 2 - 0.5) { const w = R.b(0.16, 0.5); K(wv, [w, R.b(0.2, 0.3), 0.016], [px + w / 2, yS + 0.17, 0.078], creme, { rund: 0.03 }); px += w + R.b(0.07, 0.16); } }
      for (const px of [-bS / 3, 0, bS / 3]) { RO(wv, [[px, yS + hS + 0.12, 0.02], [px, yS + hS + 0.32, 0.25], [px, yS + hS + 0.2, 0.42]], () => 0.014, EISEN, { m: "metall", n: 6 }); D(wv, [[0.11, -0.1], [0.03, 0], [0.026, -0.005], [0.1, -0.1]], [px, yS + hS + 0.2, 0.42], EISEN, { m: "metall", n: 12 }); KU(wv, 0.04, [px, yS + hS + 0.13, 0.42], null, { m: "leucht", schatten: false }); }
      licht(wv, [0, yS + hS + 0.1, 0.7], { staerke: 5, weite: 6 });
      const as = gruppe(wv, [r - 0.3, 2.55, 0]); RO(as, [[0, 0.5, 0.02], [0, 0.5, 0.75]], () => 0.016, EISEN, { m: "metall", n: 6 }); RO(as, [[0, 0.15, 0.02], [0, 0.5, 0.45]], () => 0.012, EISEN, { m: "metall", n: 6 }); Z(as, [0.26, 0.26, 0.04, 20], [0, 0.18, 0.48], akz, { achse: "x", m: "glatt" }); Z(as, [0.19, 0.19, 0.046, 20], [0, 0.18, 0.48], creme, { achse: "x" }); Z(as, [0.09, 0.09, 0.05, 16], [0, 0.18, 0.48], akz, { achse: "x" }); }
    // Seiten, Rückseite, Dach
    for (const vz of [1, -1]) hausWand(g, [vz * b / 2, sh, 0], vz * PI / 2, t, h, d, wf, "putz", [{ x: R.b(-0.8, 0.8), y: 1.0, b: 1.0, h: 1.2, an: R.ja(0.7) }]);
    const wh = hausWand(g, [0, sh, -t / 2], PI, b, h, d, wf, "putz", [{ x: b / 4, b: 0.95, h: 2.05, tuer: true }, { x: -b / 5, y: 1.2, b: 0.9, h: 0.9, an: R.ja(0.5) }]); tuer(wh, [b / 4, 0, 0], 0, { b: 0.95, h: 2.05, f: 0x6a7078, art: "kassette", griff: 0xc8ced6, R });
    K(g, [b + 0.24, 0.16, t + 0.1], [0, sh + h, -0.12], 0x5a5d66); K(g, [b + 0.3, 0.1, 0.1], [0, sh + h + 0.02, -t / 2 - 0.1], hell(wf, -0.2));
    const kx = R.b(-b / 4, b / 4); K(g, [1.0, 0.62, 0.75], [kx, sh + h + 0.16, -t / 5], 0xc4c8ce, { m: "metall", rund: 0.03 }); Z(g, [0.26, 0.26, 0.03, 18], [kx, sh + h + 0.78, -t / 5], 0x3a3f4a); Z(g, [0.08, 0.08, 0.7, 10], [kx + 1.3, sh + h + 0.16, -t / 3], ZINK, { m: "metall" }); D(g, [[0.14, 0], [0.02, 0.1]], [kx + 1.3, sh + h + 0.9, -t / 3], ZINK, { m: "metall", n: 10 });
    // Obstkisten und Aufsteller
    { const s = gruppe(g, [sx, 0, t / 2 + 0.5]); for (const [px, f] of [[-0.55, R.w([0xd8322a, 0xf08a1c])], [0.1, R.w([0x7ab03a, 0xf2c81e])], [0.75, R.w([0xf08a1c, 0xd8322a, 0x8a3f7a])]]) { const k = gruppe(s, [px, 0.5, 0]); k.rotation.x = 0.3;
        K(k, [0.6, 0.025, 0.42], [0, 0, 0], 0xc79a5e, { m: "holz" }); for (const vz of [-1, 1]) { K(k, [0.6, 0.16, 0.02], [0, 0, vz * 0.2], 0xc79a5e, { m: "holz" }); K(k, [0.02, 0.16, 0.42], [vz * 0.29, 0, 0], 0xb98a52, { m: "holz" }); }
        for (let i = 0; i < 12; i++) KU(k, 0.055, [-0.2 + (i % 4) * 0.135, 0.08 + (i > 7 ? 0.05 : 0), -0.12 + Math.floor(i / 4) % 2 * 0.2 + (i > 7 ? 0.1 : 0)], ton(f, R, 0.05), { n: 8, n2: 6, m: "glatt" }); }
      for (const px of [-0.85, 1.05]) for (const pz of [-0.2, 0.2]) K(s, [0.05, 0.62 - pz * 0.5, 0.05], [px, 0, pz], 0x8a5a34, { m: "holz" }); K(s, [2.0, 0.04, 0.5], [0.1, 0.44, 0], 0x8a5a34, { m: "holz", dreh: [0.3, 0, 0] }); }
    { const s = gruppe(g, [sx + sb / 2 + 0.45, 0, t / 2 + 1.0], R.b(-0.3, 0.3)); for (const vz of [-1, 1]) { K(s, [0.55, 0.95, 0.03], [0, 0, vz * 0.16], 0x8a5a34, { m: "holz", dreh: [vz * 0.17, 0, 0] }); K(s, [0.45, 0.72, 0.012], [0, 0.14, vz * 0.176], 0x24282e, { dreh: [vz * 0.17, 0, 0] }); for (let i = 0; i < 4; i++) K(s, [R.b(0.15, 0.36), 0.03, 0.006], [R.b(-0.04, 0.04), 0.3 + i * 0.13, vz * (0.186 - (0.3 + i * 0.13 - 0.47) * 0.17)], WEISS, { dreh: [vz * 0.17, 0, 0], schatten: false }); } }
  }, HAUS_OPT),
  garage: teil("Garage", "Garage mit Sektionaltor aus vier Feldern, Seitentür, Fenster, Lampe, Flach- oder Satteldach je Saat, Fallrohr, Pflaster davor und Reifenstapel.", (g, R, o) => {
    const b = o.breite ?? R.b(3.5, 4.1), t = o.tiefe ?? R.b(5.6, 6.4), h = 2.55, d = 0.2, wf = ton(o.farbe ?? R.w(WANDF), R, 0.02), tf = ton(o.tor ?? R.w([0xf0eee8, 0x8a9098, 0x2f6b4a, 0x7a4a2c, 0x2f5f8a, 0xb0342c]), R, 0.02), art = o.dach ?? R.w(["flach", "flach", "sattel"]), tb = b - 0.8, th = 2.15, neig = 0.5, steig = Math.tan(neig);
    const giebel = art === "sattel" ? [[b / 2, h], [0, h + b / 2 * steig], [-b / 2, h]] : null;
    K(g, [b + 0.06, 0.12, t + 0.06], [0, 0, 0], 0x8f8a84, { m: "stein" });
    const wv = hausWand(g, [0, 0, t / 2], 0, b, h, d, wf, "putz", [{ x: 0, b: tb, h: th, tuer: true }], giebel);
    for (const vz of [-1, 1]) K(wv, [0.09, th + 0.09, 0.04], [vz * (tb / 2 + 0.045), 0, 0.02], WEISS); K(wv, [tb + 0.18, 0.09, 0.04], [0, th, 0.02], WEISS);
    for (let i = 0; i < 4; i++) { const y0 = i * th / 4; K(wv, [tb - 0.02, th / 4 - 0.014, 0.05], [0, y0 + 0.007, -0.09], tf, { m: "glatt" }); for (const fy of [0.18, 0.36]) K(wv, [tb - 0.16, 0.014, 0.006], [0, y0 + fy, -0.062], hell(tf, -0.2), { schatten: false });
      if (i === 3 && R.ja(0.45)) for (let k = 0; k < 4; k++) K(wv, [tb / 4 - 0.2, 0.2, 0.01], [-tb / 2 + tb * (k + 0.5) / 4, y0 + 0.18, -0.063], 0x1c222c, { m: "lack" }); }
    K(wv, [0.22, 0.04, 0.04], [0, 0.55, -0.05], 0x2c3038, { m: "metall" }); M(wv, stuelpe(new THREE.BoxGeometry(tb, th, 1)), 0x3a342e, { pos: [0, th / 2, -0.62], schatten: false });
    wandlampe(wv, [0, 2.42, 0], 0);
    const ws = hausWand(g, [b / 2, 0, 0], PI / 2, t, h, d, wf, "putz", [{ x: t / 4, b: 0.95, h: 2.05, tuer: true }, { x: -t / 5, y: 1.1, b: 0.9, h: 0.8, an: R.ja(0.5) }]); const T = tuer(ws, [t / 4, 0, 0], 0, { b: 0.95, h: 2.05, f: tf, art: R.w(["kassette", "bretter"]), griff: 0xc8ced6, R }); g.userData.teile = { tuer: T.blatt }; K(g, [0.4, 0.1, 1.2], [b / 2 + 0.22, 0, -t / 4], 0xb9b5ad, { m: "stein" });
    hausWand(g, [-b / 2, 0, 0], -PI / 2, t, h, d, wf, "putz", R.ja(0.6) ? [{ x: 0, y: 1.1, b: 1.0, h: 0.8, an: false }] : []); hausWand(g, [0, 0, -t / 2], PI, b, h, d, wf, "putz", [], giebel ? [[b / 2, h], [0, h + b / 2 * steig], [-b / 2, h]] : null);
    if (art === "sattel") { const s = gruppe(g, [0, 0, 0], PI / 2); satteldach(s, { b: t, t: b, y: h, neigung: neig, ueber: 0.3, giebel: 0.25, f: ton(R.w(DACHF), R, 0.03) }); }
    else { K(g, [b + 0.36, 0.2, t + 0.36], [0, h, 0], WEISS, { m: "glatt" }); K(g, [b + 0.2, 0.04, t + 0.2], [0, h + 0.2, 0], 0x4a4f58, { m: "asphalt" }); K(g, [b + 0.4, 0.03, t + 0.4], [0, h + 0.2, 0], 0x9aa0a8, { m: "metall" });
      RO(g, [[-b / 2 + 0.2, h, -t / 2 - 0.08], [-b / 2 + 0.2, 0.3, -t / 2 - 0.08], [-b / 2 + 0.2, 0.1, -t / 2 - 0.24]], () => 0.042, ZINK, { m: "metall" }); }
    K(g, [tb + 0.8, 0.05, 1.8], [0, 0, t / 2 + 0.9], 0xb8b2a8, { m: "pflaster", schatten: false });
    if (R.ja(0.6)) { const px = -b / 2 - 0.45, pz = R.b(-1, 1); for (let i = 0, n = R.i(2, 4); i < n; i++) M(g, new THREE.TorusGeometry(0.24, 0.1, 8, 16), 0x1c1d20, { pos: [px + R.b(-0.03, 0.03), 0.1 + i * 0.19, pz + R.b(-0.03, 0.03)], dreh: [PI / 2, 0, 0] }); }
  }, HAUS_OPT),
  schuppen: teil("Schuppen", "Gartenschuppen aus senkrechten Brettern mit Pultdach, Brettertür mit Riegel und Schloss, Sprossenfenster, Regentonne mit Fallrohr und angelehntem Werkzeug.", (g, R, o) => {
    const b = o.breite ?? R.b(2.4, 3), t = o.tiefe ?? R.b(1.8, 2.3), hV = 2.2, hH = 1.9, holzF = ton(o.farbe ?? R.w([0xb98a52, 0x9a6a3c, 0x8a5a34, 0x6f8f6a, 0xa9482f, 0x5f7f9a, 0xd9c9a0]), R), dunkel = hell(holzF, -0.35), tx = R.b(-b * 0.15, b * 0.15), tb = 0.85, th = 1.85;
    K(g, [b + 0.1, 0.1, t + 0.1], [0, 0, 0], 0x8f8a84, { m: "stein" }); M(g, formGeo([[-t / 2 + 0.03, 0.1], [t / 2 - 0.03, 0.1], [t / 2 - 0.03, hV - 0.02], [-t / 2 + 0.03, hH - 0.02]], b - 0.06), 0x3a2f26, { pos: [b / 2 - 0.03, 0, 0], dreh: [0, -PI / 2, 0], schatten: false });
    const bretter = (laenge, hoch, setze_) => { const n = Math.round(laenge / 0.17); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; setze_(-laenge / 2 + laenge * u, laenge / n - 0.008, hoch(u), ton(holzF, R, 0.04, 0.04)); } };
    bretter(b, () => hV - 0.1, (x, w, h, f) => { if (Math.abs(x - tx) < tb / 2) return; K(g, [w, h, 0.028], [x, 0.1, t / 2 - 0.014], f, { m: "holz" }); }); bretter(b, () => hH - 0.1, (x, w, h, f) => K(g, [w, h, 0.028], [x, 0.1, -t / 2 + 0.014], f, { m: "holz" }));
    for (const vz of [-1, 1]) bretter(t, (u) => misch(hH, hV, u) - 0.1, (z, w, h, f) => K(g, [0.028, h, w], [vz * (b / 2 - 0.014), 0.1, z], f, { m: "holz" }));
    for (const vx of [-1, 1]) for (const vz of [-1, 1]) K(g, [0.08, (vz > 0 ? hV : hH) - 0.1, 0.08], [vx * (b / 2 - 0.02), 0.1, vz * (t / 2 - 0.02)], dunkel, { m: "holz" });
    K(g, [tb, hV - 0.1 - th, 0.028], [tx, 0.1 + th, t / 2 - 0.014], holzF, { m: "holz" });
    const T = tuer(g, [tx, 0.1, t / 2 + 0.03], 0, { b: tb + 0.14, h: th + 0.07, f: hell(holzF, 0.1), rahmen: dunkel, fasche: null, art: "bretter", griff: EISEN, tief: 0.05, flur: false, R }); g.userData.teile = { tuer: T.blatt };
    K(g, [0.07, 0.09, 0.03], [tx + (tb / 2 - 0.02), 1.3, t / 2 + 0.05], MESSING, { m: "metall" });
    { const fx = tx + (tx > 0 ? -1 : 1) * (tb / 2 + 0.55), s = gruppe(g, [fx, 1.05, t / 2]); M(s, new THREE.PlaneGeometry(0.55, 0.6), null, { m: "fensterAus", pos: [0, 0.3, 0.03], schatten: false }); for (const vz of [-1, 1]) K(s, [0.06, 0.72, 0.04], [vz * 0.305, -0.06, 0.03], WEISS); K(s, [0.67, 0.06, 0.04], [0, -0.06, 0.03], WEISS); K(s, [0.67, 0.06, 0.04], [0, 0.6, 0.03], WEISS); K(s, [0.03, 0.6, 0.03], [0, 0, 0.035], WEISS); K(s, [0.55, 0.03, 0.03], [0, 0.285, 0.035], WEISS); }
    const nd = Math.atan2(hV - hH, t), sl = Math.hypot(t, hV - hH) + 0.5; M(g, new THREE.BoxGeometry(b + 0.4, 0.05, sl), 0x3f444c, { m: "asphalt", pos: [0, (hV + hH) / 2 + 0.03, 0], dreh: [-nd, 0, 0] });
    for (const vz of [-1, 1]) M(g, new THREE.BoxGeometry(0.03, 0.12, sl), dunkel, { m: "holz", pos: [vz * (b / 2 + 0.2), (hV + hH) / 2 - 0.01, 0], dreh: [-nd, 0, 0] }); K(g, [b + 0.4, 0.12, 0.03], [0, hV + 0.25 * Math.tan(nd) - 0.06, t / 2 + 0.25], dunkel, { m: "holz" });
    M(g, rinneGeo(b + 0.3, 0.06), ZINK, { m: "metall", pos: [0, hH - 0.25 * Math.tan(nd) - 0.02, -t / 2 - 0.3] }); const rx = b / 2 - 0.1; RO(g, [[rx, hH - 0.15, -t / 2 - 0.3], [rx, 1.1, -t / 2 - 0.3]], () => 0.035, ZINK, { m: "metall" });
    D(g, [[0.26, 0], [0.31, 0.35], [0.31, 0.6], [0.27, 0.92], [0.25, 0.92], [0.02, 0.86]], [rx, 0, -t / 2 - 0.32], R.w([0x2f6b4a, 0x3a5f8a, 0x6a4a36]), { n: 14 }); for (const hy of [0.2, 0.72]) Z(g, [0.3, 0.3, 0.03, 14], [rx, hy, -t / 2 - 0.32], EISEN, { m: "metall" });
    { const s = gruppe(g, [-b / 2 - 0.12, 0, R.b(-0.3, 0.3)]); s.rotation.z = -0.13; Z(s, [0.017, 0.017, 1.45, 8], [0, 0, 0], 0xc79a5e, { m: "holz" }); K(s, [0.02, 0.28, 0.2], [0, -0.02, 0], 0x8a9098, { m: "metall" });
      const s2 = gruppe(g, [-b / 2 - 0.14, 0, R.b(0.4, 0.7)]); s2.rotation.z = -0.16; Z(s2, [0.016, 0.016, 1.5, 8], [0, 0, 0], 0xb98a52, { m: "holz" }); K(s2, [0.03, 0.03, 0.36], [0, 0, 0], 0x6a7078, { m: "metall" }); for (let i = 0; i < 7; i++) K(s2, [0.012, 0.09, 0.012], [0.02, -0.07, -0.16 + i * 0.053], 0x6a7078, { m: "metall" }); }
    D(g, [[0.1, 0], [0.14, 0.22], [0.15, 0.22], [0.13, 0.2], [0.02, 0.18]], [tx + (tx > 0 ? 1 : -1) * (tb / 2 + 0.35), 0, t / 2 + 0.28], 0xb5603a, { n: 12 }); KU(g, 0.17, [tx + (tx > 0 ? 1 : -1) * (tb / 2 + 0.35), 0.38, t / 2 + 0.28], ton(0x4f9a3c, R), { n: 8, n2: 6 }); for (let i = 0; i < 5; i++) KU(g, 0.045, [tx + (tx > 0 ? 1 : -1) * (tb / 2 + 0.35) + R.b(-0.12, 0.12), 0.46 + R.b(-0.05, 0.08), t / 2 + 0.28 + R.b(-0.12, 0.12)], R.w(BLUMEN), { n: 6, n2: 5 });
  }, HAUS_OPT),
};

// ================================================================== MÖBEL UND KLEINTEILE (innen)
// Standmöbel: Ursprung = Mitte der Standfläche, Vorderseite nach +Z. Wandteile (Bild, Uhr, Vorhang, Spiegel, Heizung, Pinnwand): Ursprung am Boden direkt an der Wand, Rückseite bei z = 0.
const HOLZF = [0xc8935a, 0x9a6a3c, 0x7a5232, 0xd9b98a, 0x5a3d28, 0xb98a52], STOFFF = [0x3f6f8a, 0x8a3f3a, 0x4a7a52, 0xd9a441, 0x6a6f7a, 0xb9a48a, 0x7a4a7a, 0xd97a4a, 0x2f4a5f, 0x5f8a8a];
const BUCHF = [0x8a2f2a, 0x2f5f8a, 0x2f6b4a, 0xd9a441, 0x3a3f4a, 0xe8dcc6, 0x7a4a7a, 0xc8642a, 0x1f7a7a, 0x5a3d28, 0xb0342c, 0x4a7a9a];
const GROSS = { ansicht: { boden: "dielen", figur: true } }, KLEINM = { ansicht: { boden: "dielen" } }, WANDT = { ansicht: { wand: true, figur: true } };
// ---- Kleinkram, der auf Möbeln steht
function vase(g, R, [x, y, z], s = 1) {
  const f = ton(R.w([0xf4f1ea, 0x2f5f8a, 0xd9a441, 0x8a3f3a, 0x4a7a52, 0xb5603a]), R), h = R.b(0.18, 0.26) * s, r = R.b(0.045, 0.06) * s, bf = R.w(BLUMEN);
  D(g, [[r * 0.6, 0], [r, h * 0.35], [r * 0.45, h * 0.8], [r * 0.62, h], [r * 0.5, h], [r * 0.35, h * 0.8]], [x, y, z], f, { m: "lack", n: 12 });
  for (let i = 0, n = R.i(3, 5); i < n; i++) { const a = R() * TAU, d = R.b(0.03, 0.09) * s, hh = h + R.b(0.1, 0.22) * s, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
    RO(g, [[x, y + h * 0.8, z], [px, y + hh, pz]], () => 0.004 * s, 0x4f8a3c, { n: 5 }); KU(g, R.b(0.024, 0.036) * s, [px, y + hh, pz], ton(bf, R, 0.05), { n: 8, n2: 6 }); KU(g, 0.012 * s, [px, y + hh + 0.022 * s, pz], 0xf2c81e, { n: 6, n2: 4 }); }
}
function schale(g, R, [x, y, z]) {
  D(g, [[0.05, 0], [0.13, 0.07], [0.14, 0.07], [0.12, 0.05], [0.02, 0.012]], [x, y, z], ton(R.w([0xf4f1ea, 0x8a5a34, 0x2f5f8a, 0xd9a441]), R), { m: "lack", n: 14 });
  for (let i = 0, n = R.i(3, 5); i < n; i++) { const a = i / n * TAU + R(), d = i ? 0.06 : 0; KU(g, R.b(0.032, 0.04), [x + Math.cos(a) * d, y + 0.062, z + Math.sin(a) * d], ton(R.w([0xd8322a, 0xf2c81e, 0xf08a1c, 0x7ab03a]), R, 0.04), { n: 8, n2: 6, m: "glatt" }); }
}
function tasse(g, R, [x, y, z]) { const f = ton(R.w([0xf4f1ea, 0xd8322a, 0x2f5f8a, 0xf2c81e, 0x4a7a52]), R); D(g, [[0.028, 0], [0.036, 0.08], [0.031, 0.08], [0.025, 0.012]], [x, y, z], f, { m: "lack", n: 10 }); Z(g, [0.03, 0.03, 0.004, 10], [x, y + 0.062, z], 0x4a2f1e); M(g, new THREE.TorusGeometry(0.022, 0.006, 5, 8, PI), f, { m: "lack", pos: [x + 0.034, y + 0.042, z], dreh: [0, 0, -PI / 2] }); }
/** Buchreihe von x0 bis x1, Rücken nach vorn (zv = Vorderkante). */
function buecher(g, R, x0, x1, y, zv, hMax, t = 0.2) {
  let x = x0; while (x < x1 - 0.02) { const d = R.b(0.018, 0.05); if (x + d > x1) break; const h = R.b(hMax * 0.62, hMax), f = ton(R.w(BUCHF), R, 0.05), tt = R.b(t * 0.75, t);
    if (R.ja(0.07) && x + d + h * 0.32 < x1) { const s = gruppe(g, [x + d + h * 0.3, y, zv - tt / 2]); s.rotation.z = 0.3; K(s, [d, h, tt], [-d / 2, 0, 0], f, { m: "glatt" }); x += d + h * 0.32; continue; }
    K(g, [d, h, tt], [x + d / 2, y, zv - tt / 2], f, { m: "glatt" }); if (d > 0.026) { K(g, [d + 0.002, 0.016, 0.004], [x + d / 2, y + h * R.b(0.15, 0.3), zv - 0.001], R.ja() ? 0xf4f1ea : 0xd9a441); if (R.ja()) K(g, [d + 0.002, 0.05, 0.004], [x + d / 2, y + h * 0.62, zv - 0.001], hell(f, 0.45)); }
    x += d + 0.002; }
}
function buchStapel(g, R, [x, y, z], n = 3) { let yy = y; for (let i = 0; i < n; i++) { const d = R.b(0.022, 0.045), b = R.b(0.17, 0.23), f = ton(R.w(BUCHF), R, 0.05), s = gruppe(g, [x, yy, z], R.b(-0.4, 0.4)); K(s, [b, d, b * 0.7], [0, 0, 0], f, { m: "glatt" }); K(s, [b - 0.008, d - 0.008, b * 0.7 - 0.004], [0.006, 0.004, 0.004], 0xf2ecdc); yy += d; } return yy; }
function tischlampe(g, R, [x, y, z], s = 1, staerke = 1.4) {
  const f = ton(R.w([0xf2e2c0, 0xe8d0a0, 0xd9a441, 0xc8d8c0, 0xe6b8a0]), R, 0.03), fb = ton(R.w([0x3a3f4a, 0xc9a24a, 0xf4f1ea, 0x2f5f8a, 0x8a3f3a]), R);
  D(g, [[0.055 * s, 0], [0.06 * s, 0.012 * s], [0.02 * s, 0.03 * s], [0.035 * s, 0.1 * s], [0.012 * s, 0.17 * s], [0.008 * s, 0.26 * s]], [x, y, z], fb, { m: "lack", n: 12 });
  D(g, [[0.11 * s, 0], [0.075 * s, 0.15 * s]], [x, y + 0.2 * s, z], f, { m: "schirm", n: 16, schatten: false }); KU(g, 0.03 * s, [x, y + 0.27 * s, z], null, { m: "leuchtInnen", schatten: false, n: 8, n2: 6 });
  licht(g, [x, y + 0.28 * s, z], { staerke, weite: 4.5, immer: 0.25 });
}
function bilderrahmen(g, R, [x, y, z], drehY = 0) { const s = gruppe(g, [x, y, z], drehY), b = R.b(0.11, 0.16), h = R.b(0.14, 0.2); s.rotation.x = -0.18; K(s, [b, h, 0.014], [0, 0, 0], R.w([0x2c3038, 0xc9a24a, 0xf4f1ea, 0x7a5232]), { m: "glatt" }); K(s, [b - 0.03, h - 0.03, 0.004], [0, 0.015, 0.008], ton(R.w([0x9cc4e0, 0xe8c9a0, 0xb8d8a0, 0xe6b8c0]), R)); K(s, [b * 0.4, h * 0.35, 0.002], [0, 0.03, 0.011], ton(R.w(STOFFF), R)); }
function topf(g, R, [x, y, z], s = 1) { const f = ton(R.w([0xb5603a, 0xf4f1ea, 0x3a3f4a, 0x6a8a9a, 0xd9c9a0]), R); D(g, [[0.075 * s, 0], [0.11 * s, 0.2 * s], [0.12 * s, 0.2 * s], [0.12 * s, 0.225 * s], [0.1 * s, 0.225 * s], [0.095 * s, 0.19 * s], [0.01, 0.19 * s]], [x, y, z], f, { n: 14 }); return y + 0.19 * s; }
/** Griff an einer Front (Fläche zeigt nach +z). art: "bar" quer, "stab" senkrecht, "knopf". */
function griff(g, [x, y, z], art, f = 0xc8ced6, L = 0.12) {
  if (art === "knopf") { Z(g, [0.006, 0.006, 0.02, 6], [x, y, z + 0.01], f, { m: "metall", achse: "z" }); KU(g, 0.016, [x, y, z + 0.024], f, { m: "metall", n: 8, n2: 6 }); return; }
  const q = art === "stab"; for (const v of [-1, 1]) Z(g, [0.005, 0.005, 0.024, 6], q ? [x, y + v * L * 0.4, z + 0.012] : [x + v * L * 0.4, y, z + 0.012], f, { m: "metall", achse: "z" });
  Z(g, [0.006, 0.006, L, 8], [x, q ? y - L / 2 : y, z + 0.026], f, { m: "metall", achse: q ? undefined : "x" });
}
/** Gepolsterter Korpus für Sofa und Sessel. Sitzfläche oben auf 0,40 m. */
function polster(g, R, o, sitze) {
  const f = ton(o.farbe ?? R.w(STOFFF), R, 0.03), sw = sitze === 1 ? 0.6 : 0.63, al = sitze === 1 ? 0.17 : 0.2, b = sitze * sw + al * 2, t = sitze === 1 ? 0.84 : 0.9, fd = hell(f, -0.14), holz = ton(R.w(HOLZF), R), S = { m: "stoff" }, xs = [];
  for (const vx of [-1, 1]) for (const vz of [-1, 1]) Z(g, [0.03, 0.02, 0.1, 8], [vx * (b / 2 - 0.08), 0, vz * (t / 2 - 0.08)], holz, { m: "holz" });
  K(g, [b - 0.02, 0.17, t - 0.02], [0, 0.1, 0], fd, { ...S, rund: 0.03 }); K(g, [b - al * 2 + 0.04, 0.66, 0.2], [0, 0.2, -t / 2 + 0.1], fd, { ...S, rund: 0.06, seg: 2 });
  for (let i = 0; i < sitze; i++) { const x = (i - (sitze - 1) / 2) * sw; xs.push(x); K(g, [sw - 0.012, 0.14, t - 0.26], [x, 0.26, 0.11], f, { ...S, rund: 0.05, seg: 2 }); K(g, [sw - 0.03, 0.44, 0.17], [x, 0.4, -t / 2 + 0.27], f, { ...S, rund: 0.075, seg: 2, dreh: [-0.2, 0, 0] }); }
  for (const vx of [-1, 1]) K(g, [al, 0.5, t], [vx * (b / 2 - al / 2), 0.1, 0], f, { ...S, rund: 0.075, seg: 2 });
  g.userData.sitz = xs.map((x) => [x, 0.4, t / 2 - 0.1]); return { b, t, xs, f, al };
}
const zierkissen = (g, R, x, z, vx) => K(g, [0.38, 0.38, 0.13], [x, 0.41, z], ton(R.w(STOFFF), R), { m: "stoff", rund: 0.06, seg: 2, dreh: [-0.5, -vx * 0.35, R.b(-0.12, 0.12)] });
const MOEBEL_A = {
  sofa: teil("Sofa", "Zwei oder drei Plätze (sitze), Sitzkissen auf 0,4 m, Rückenkissen, runde Armlehnen, Holzfüße, Zierkissen, je Saat eine Decke über der Lehne. Plätze in <code>userData.sitz</code>.", (g, R, o) => {
    const P = polster(g, R, o, o.sitze ?? R.w([2, 3, 3])); zierkissen(g, R, -(P.b / 2 - P.al - 0.2), -0.06, -1); if (R.ja(0.7)) zierkissen(g, R, P.b / 2 - P.al - 0.2, -0.06, 1);
    if (R.ja(0.5)) { const df = ton(R.w(STOFFF), R, 0.04), x = P.b / 2 - P.al / 2; K(g, [P.al + 0.05, 0.025, 0.5], [x, 0.6, 0.05], df, { m: "stoff", rund: 0.01 }); K(g, [0.025, 0.32, 0.5], [x + P.al / 2 + 0.015, 0.3, 0.05], df, { m: "stoff", rund: 0.01 }); for (let i = 0; i < 12; i++) K(g, [0.006, 0.04, 0.012], [x + P.al / 2 + 0.015, 0.265, -0.18 + i * 0.042], hell(df, 0.3), { schatten: false }); } }, GROSS),
  sessel: teil("Sessel", "Ein Platz, Sitzfläche 0,4 m, dicke Armlehnen, Zierkissen, je Saat mit Fußhocker.", (g, R, o) => {
    const P = polster(g, R, o, 1); zierkissen(g, R, R.b(-0.05, 0.05), -0.04, R.vz());
    if (o.hocker ?? R.ja(0.5)) { const s = gruppe(g, [R.b(-0.1, 0.1), 0, P.t / 2 + 0.45]); for (const vx of [-1, 1]) for (const vz of [-1, 1]) Z(s, [0.025, 0.018, 0.1, 8], [vx * 0.2, 0, vz * 0.15], 0x7a5232, { m: "holz" }); K(s, [0.52, 0.26, 0.42], [0, 0.1, 0], P.f, { m: "stoff", rund: 0.07, seg: 2 }); } }, GROSS),
  stuhl: teil("Stuhl", "Holzstuhl mit Sitz auf 0,4 m, je Saat Sprossen-, Brett- oder Leiterlehne, mit oder ohne Sitzkissen.", (g, R, o) => {
    const holz = ton(o.farbe ?? R.w(HOLZF), R), sb = 0.42, st = 0.41, art = o.art ?? R.w(["sprossen", "brett", "leiter"]), kf = (o.kissen ?? R.ja(0.5)) ? ton(R.w(STOFFF), R) : null, sy = kf ? 0.345 : 0.37, H = { m: "holz" }, zb = -st / 2 + 0.025;
    K(g, [sb, 0.03, st], [0, sy, 0], holz, { ...H, rund: 0.008 }); if (kf) K(g, [sb - 0.04, 0.03, st - 0.04], [0, 0.372, 0], kf, { m: "stoff", rund: 0.014, seg: 2 });
    for (const vx of [-1, 1]) { const x = vx * (sb / 2 - 0.03); RO(g, [[x * 1.06, 0, st / 2 - 0.02], [x, sy, st / 2 - 0.035]], [0.015, 0.02], holz, { ...H, n: 8 }); RO(g, [[x * 1.06, 0, zb - 0.03], [x, sy, zb]], [0.015, 0.02], holz, { ...H, n: 8 }); K(g, [0.02, 0.025, st - 0.09], [x, 0.16, 0], holz, H); }
    K(g, [sb - 0.08, 0.025, 0.02], [0, 0.22, st / 2 - 0.03], holz, H); K(g, [sb - 0.06, 0.05, 0.02], [0, sy - 0.05, st / 2 - 0.04], holz, H); K(g, [sb - 0.06, 0.05, 0.02], [0, sy - 0.05, zb], holz, H);
    const L = gruppe(g, [0, sy + 0.03, zb]); L.rotation.x = -0.16; for (const vx of [-1, 1]) Z(L, [0.016, 0.019, 0.5, 8], [vx * (sb / 2 - 0.03), -0.03, 0], holz, H);
    if (art === "sprossen") { K(L, [sb - 0.02, 0.07, 0.03], [0, 0.42, 0], holz, { ...H, rund: 0.012 }); K(L, [sb - 0.07, 0.03, 0.018], [0, 0.1, 0], holz, H); for (let i = 0; i < 4; i++) Z(L, [0.008, 0.008, 0.3, 6], [-0.12 + i * 0.08, 0.125, 0], holz, H); }
    else if (art === "brett") { K(L, [sb - 0.02, 0.06, 0.03], [0, 0.43, 0], holz, { ...H, rund: 0.012 }); K(L, [sb - 0.07, 0.03, 0.018], [0, 0.08, 0], holz, H); K(L, [0.13, 0.33, 0.014], [0, 0.105, 0], holz, H); }
    else for (let i = 0; i < 3; i++) K(L, [sb - 0.07, 0.055, 0.016], [0, 0.12 + i * 0.125, 0], holz, { ...H, rund: 0.006 });
    g.userData.sitz = [[0, 0.4, st / 2 - 0.08]]; }, GROSS),
  hocker: teil("Hocker", "Runder Hocker mit Sitz auf 0,4 m, drei oder vier gespreizte Beine und Fußring.", (g, R, o) => {
    const holz = ton(o.farbe ?? R.w(HOLZF), R), n = R.w([3, 4]), kf = R.ja(0.5) ? ton(R.w(STOFFF), R) : null; Z(g, [0.17, 0.165, 0.035, 20], [0, kf ? 0.335 : 0.365, 0], holz, { m: "holz" }); if (kf) D(g, [[0.16, 0], [0.165, 0.015], [0.12, 0.03], [0.001, 0.03]], [0, 0.37, 0], kf, { m: "stoff", n: 18 });
    for (let i = 0; i < n; i++) { const a = i / n * TAU + PI / n; RO(g, [[Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], [Math.cos(a) * 0.11, kf ? 0.34 : 0.37, Math.sin(a) * 0.11]], [0.014, 0.019], holz, { m: "holz", n: 8 }); }
    M(g, new THREE.TorusGeometry(0.165, 0.008, 6, 20), 0x8a9098, { m: "metall", pos: [0, 0.13, 0], dreh: [PI / 2, 0, 0] }); g.userData.sitz = [[0, 0.4, 0.05]]; }, KLEINM),
  tisch: teil("Tisch", "Esstisch 0,75 m hoch (laenge, tiefe), Zarge und konische Beine oder je Saat rund mit Mittelfuß. Darauf Läufer, Vase oder Obstschale.", (g, R, o) => {
    const holz = ton(o.farbe ?? R.w(HOLZF), R), rund = o.rund ?? R.ja(0.25), L = o.laenge ?? R.b(1.3, 1.7), T = o.tiefe ?? R.b(0.78, 0.9), H = { m: "holz" };
    if (rund) { const r = (o.laenge ?? 1.1) / 2; Z(g, [r, r, 0.035, 32], [0, 0.715, 0], holz, H); Z(g, [r - 0.03, r - 0.05, 0.02, 32], [0, 0.695, 0], hell(holz, -0.1), H);
      D(g, [[0.3, 0], [0.3, 0.03], [0.08, 0.07], [0.05, 0.3], [0.07, 0.6], [0.14, 0.695]], [0, 0, 0], hell(holz, -0.08), { ...H, n: 16, uv: "eigen" }); if (o.deko !== false) (R.ja() ? vase : schale)(g, R, [0, 0.75, 0]); return; }
    K(g, [L, 0.04, T], [0, 0.71, 0], holz, { ...H, rund: 0.01 }); for (const vz of [-1, 1]) K(g, [L - 0.18, 0.08, 0.022], [0, 0.63, vz * (T / 2 - 0.08)], hell(holz, -0.1), H); for (const vx of [-1, 1]) K(g, [0.022, 0.08, T - 0.18], [vx * (L / 2 - 0.08), 0.63, 0], hell(holz, -0.1), H);
    for (const vx of [-1, 1]) for (const vz of [-1, 1]) RO(g, [[vx * (L / 2 - 0.075), 0, vz * (T / 2 - 0.075)], [vx * (L / 2 - 0.075), 0.71, vz * (T / 2 - 0.075)]], [0.022, 0.034], holz, { ...H, n: 4 });
    if (o.deko === false) return; if (R.ja(0.6)) { const lf = ton(R.w(STOFFF), R); K(g, [0.36, 0.004, T + 0.3], [0, 0.75, 0], lf, { m: "stoff", schatten: false }); for (const vz of [-1, 1]) K(g, [0.36, 0.15, 0.004], [0, 0.604, vz * (T / 2 + 0.006)], lf, { m: "stoff" }); }
    (R.ja() ? vase : schale)(g, R, [R.b(-0.1, 0.1), 0.754, 0]); }, GROSS),
  couchtisch: teil("Couchtisch", "Niedriger Tisch (0,42 m) mit Ablage, Büchern, Tasse oder Schale. Je Saat Holz oder Glasplatte auf Metall.", (g, R, o) => {
    const holz = ton(o.farbe ?? R.w(HOLZF), R), L = o.laenge ?? R.b(0.95, 1.2), T = 0.56, glas = R.ja(0.3), H = { m: "holz" };
    if (glas) { K(g, [L, 0.012, T], [0, 0.408, 0], null, { m: "glas", schatten: false }); K(g, [L, 0.012, 0.012], [0, 0.396, T / 2 - 0.006], 0x2c3038, { m: "metall" }); K(g, [L, 0.012, 0.012], [0, 0.396, -T / 2 + 0.006], 0x2c3038, { m: "metall" });
      for (const vx of [-1, 1]) { K(g, [0.012, 0.012, T], [vx * (L / 2 - 0.006), 0.396, 0], 0x2c3038, { m: "metall" }); for (const vz of [-1, 1]) K(g, [0.02, 0.396, 0.02], [vx * (L / 2 - 0.01), 0, vz * (T / 2 - 0.01)], 0x2c3038, { m: "metall" }); } }
    else { K(g, [L, 0.035, T], [0, 0.385, 0], holz, { ...H, rund: 0.01 }); for (const vx of [-1, 1]) for (const vz of [-1, 1]) K(g, [0.045, 0.385, 0.045], [vx * (L / 2 - 0.05), 0, vz * (T / 2 - 0.05)], holz, H); }
    K(g, [L - 0.12, 0.02, T - 0.12], [0, 0.13, 0], glas ? 0x2c3038 : hell(holz, -0.08), glas ? { m: "metall" } : H);
    const y = glas ? 0.42 : 0.42; buchStapel(g, R, [-L * 0.25, y, R.b(-0.08, 0.08)], R.i(2, 3)); if (R.ja()) tasse(g, R, [L * 0.1, y, 0.12]); (R.ja() ? schale : vase)(g, R, [L * 0.28, y, -0.06]); buchStapel(g, R, [R.b(-0.2, 0.2), 0.15, 0], 2);
    K(g, [0.16, 0.012, 0.045], [L * 0.02, y, -0.14], 0x24282e, { rund: 0.005, dreh: [0, R.b(-0.6, 0.6), 0] }); }, KLEINM),
  bett: teil("Bett", "Bett (breite 0,9 bis 1,8) mit Kopfteil je Saat (Brett, Sprossen, Polster), Matratze mit Oberkante 0,4 m, Decke mit Umschlag, Kissen, Tagesdecke am Fußende.", (g, R, o) => {
    const b = o.breite ?? R.w([0.9, 1.4, 1.6]), L = 2.05, holz = ton(o.farbe ?? R.w(HOLZF), R), f = ton(o.bezug ?? R.w(STOFFF), R, 0.03), art = o.kopf ?? R.w(["brett", "sprossen", "polster"]), H = { m: "holz" }, S = { m: "stoff" }, weiss = 0xf4f1ea;
    for (const vx of [-1, 1]) { K(g, [0.04, 0.2, L], [vx * (b / 2 + 0.02), 0.1, 0], holz, H); for (const vz of [-1, 1]) K(g, [0.07, 0.1, 0.07], [vx * (b / 2 - 0.02), 0, vz * (L / 2 - 0.04)], holz, H); }
    K(g, [b + 0.08, 0.32, 0.04], [0, 0.1, L / 2], holz, { ...H, rund: 0.008 }); K(g, [b, 0.03, L - 0.04], [0, 0.17, 0], hell(holz, -0.2), H);
    const zk = -L / 2 - 0.005; if (art === "sprossen") { for (const vx of [-1, 1]) K(g, [0.06, 1.0, 0.05], [vx * (b / 2 + 0.01), 0, zk], holz, H); K(g, [b + 0.08, 0.07, 0.05], [0, 0.95, zk], holz, { ...H, rund: 0.012 }); K(g, [b, 0.05, 0.035], [0, 0.45, zk], holz, H); for (let i = 0, n = Math.round(b / 0.12); i < n; i++) Z(g, [0.012, 0.012, 0.46, 6], [-b / 2 + b * (i + 0.5) / n, 0.5, zk], holz, H); }
    else if (art === "polster") { K(g, [b + 0.1, 1.0, 0.09], [0, 0.08, zk - 0.02], hell(f, -0.2), { ...S, rund: 0.03 }); for (let i = 0, n = Math.round(b / 0.34); i < n; i++) for (let k = 0; k < 2; k++) K(g, [b / n - 0.015, 0.27, 0.06], [-b / 2 + b * (i + 0.5) / n, 0.5 + k * 0.285, zk + 0.035], hell(f, -0.08), { ...S, rund: 0.028, seg: 2 }); }
    else { K(g, [b + 0.08, 0.95, 0.05], [0, 0.08, zk], holz, { ...H, rund: 0.012 }); K(g, [b - 0.16, 0.36, 0.012], [0, 0.52, zk + 0.03], hell(holz, -0.1), H); K(g, [b + 0.12, 0.05, 0.08], [0, 1.03, zk], hell(holz, -0.06), { ...H, rund: 0.012 }); }
    K(g, [b - 0.01, 0.2, L - 0.05], [0, 0.2, 0], weiss, { ...S, rund: 0.05, seg: 2 });
    const dl = L * 0.64, dz = L / 2 - dl / 2 - 0.035; K(g, [b + 0.07, 0.075, dl], [0, 0.375, dz], f, { ...S, rund: 0.035, seg: 2 }); K(g, [b + 0.075, 0.05, 0.26], [0, 0.41, dz - dl / 2 + 0.1], hell(f, 0.55), { ...S, rund: 0.024, seg: 2 });
    for (const vx of [-1, 1]) K(g, [0.03, 0.22, dl - 0.1], [vx * (b / 2 + 0.035), 0.2, dz + 0.03], f, { ...S, rund: 0.014 });
    const nk = b > 1.2 ? 2 : 1; for (let i = 0; i < nk; i++) K(g, [Math.min(0.66, b / nk - 0.1), 0.13, 0.4], [(i - (nk - 1) / 2) * b / nk, 0.4, -L / 2 + 0.26], weiss, { ...S, rund: 0.06, seg: 2, dreh: [0.12, R.b(-0.06, 0.06), 0] });
    if (R.ja(0.6)) K(g, [b + 0.1, 0.028, 0.5], [0, 0.445, L / 2 - 0.34], ton(R.w(STOFFF), R), { ...S, rund: 0.012 }); if (nk === 2 && R.ja(0.5)) K(g, [0.36, 0.3, 0.12], [0, 0.44, -L / 2 + 0.5], ton(R.w(STOFFF), R), { ...S, rund: 0.055, seg: 2, dreh: [-0.4, 0, 0] });
    g.userData.sitz = [[b / 2 - 0.08, 0.4, 0.2], [-b / 2 + 0.08, 0.4, 0.2]]; }, GROSS),
  nachttisch: teil("Nachttisch", "Kleiner Schrank mit Schublade und offenem Fach, darauf Lampe, Buch oder Wecker.", (g, R, o) => {
    const holz = ton(o.farbe ?? R.w(HOLZF), R), b = 0.45, h = 0.5, t = 0.38, H = { m: "holz" };
    for (const vx of [-1, 1]) for (const vz of [-1, 1]) Z(g, [0.018, 0.012, 0.1, 8], [vx * (b / 2 - 0.04), 0, vz * (t / 2 - 0.04)], holz, H);
    for (const vx of [-1, 1]) K(g, [0.02, h - 0.1, t], [vx * (b / 2 - 0.01), 0.1, 0], holz, H); K(g, [b, 0.02, t], [0, 0.1, 0], holz, H); K(g, [b + 0.02, 0.022, t + 0.015], [0, h, 0], holz, { ...H, rund: 0.006 }); K(g, [b - 0.04, h - 0.1, 0.012], [0, 0.1, -t / 2 + 0.006], hell(holz, -0.15), H); K(g, [b - 0.04, 0.018, t - 0.02], [0, h - 0.19, 0], holz, H);
    K(g, [b - 0.05, 0.15, 0.018], [0, h - 0.165, t / 2 - 0.009], hell(holz, 0.08), H); griff(g, [0, h - 0.09, t / 2], "knopf", MESSING);
    buchStapel(g, R, [0, 0.12, 0.02], 2); if (o.lampe !== false) tischlampe(g, R, [-0.08, h + 0.022, -0.04], 1.1); const yy = buchStapel(g, R, [0.1, h + 0.022, 0.06], 1);
    if (R.ja()) { K(g, [0.07, 0.07, 0.04], [0.1, yy, 0.06], R.w([0xd8322a, 0x2f5f8a, 0xf4f1ea]), { m: "lack", rund: 0.012 }); Z(g, [0.026, 0.026, 0.004, 12], [0.1, yy + 0.035, 0.082], 0xf4f1ea, { achse: "z" }); } }, KLEINM),
  kleiderschrank: teil("Kleiderschrank", "Schrank 2,05 m hoch (breite 1,2 bis 1,8) mit Rahmentüren, Griffen, Kranz und Sockel, je Saat Spiegeltür und Schubladen unten.", (g, R, o) => {
    const b = o.breite ?? R.w([1.2, 1.5, 1.8]), h = 2.05, t = 0.6, holz = ton(o.farbe ?? R.w([...HOLZF, 0xf0ece2, 0xdfe4e6]), R), front = hell(holz, 0.07), H = { m: "holz" }, n = Math.round(b / 0.6), dw = b / n, spiegel = R.ja(0.5) ? R.i(0, n - 1) : -1, laden = R.ja(0.5) ? 0.44 : 0, zf = t / 2;
    K(g, [b - 0.04, 0.08, t - 0.06], [0, 0, 0], hell(holz, -0.3), H); K(g, [b, h - 0.08, t], [0, 0.08, 0], holz, H); K(g, [b + 0.07, 0.05, t + 0.04], [0, h, 0.01], holz, { ...H, rund: 0.012 }); K(g, [b + 0.03, 0.03, t + 0.02], [0, h - 0.03, 0.005], hell(holz, -0.1), H);
    for (let i = 0; i < n; i++) { const x = -b / 2 + dw * (i + 0.5), y0 = 0.1 + laden, dh = h - y0 - 0.06, vz = i % 2 ? -1 : 1; K(g, [dw - 0.008, dh, 0.022], [x, y0, zf + 0.011], front, H);
      if (i === spiegel) M(g, new THREE.PlaneGeometry(dw - 0.14, dh - 0.16), null, { m: "spiegel", pos: [x, y0 + dh / 2, zf + 0.0235], schatten: false });
      else for (const [py, ph] of [[y0 + 0.08, dh * 0.36], [y0 + 0.14 + dh * 0.36, dh * 0.64 - 0.22]]) { K(g, [dw - 0.15, ph, 0.006], [x, py, zf + 0.025], hell(front, -0.07), H); K(g, [dw - 0.2, ph - 0.05, 0.006], [x, py + 0.025, zf + 0.029], front, H); }
      griff(g, [x + vz * (dw / 2 - 0.05), y0 + dh * 0.45, zf + 0.022], "stab", 0xc8ced6, 0.16);
      if (laden) for (let k = 0; k < 2; k++) { K(g, [dw - 0.008, 0.21, 0.022], [x, 0.095 + k * 0.218, zf + 0.011], front, H); griff(g, [x, 0.2 + k * 0.218, zf + 0.022], "bar", 0xc8ced6, 0.14); } }
    if (R.ja(0.6)) { K(g, [0.5, 0.22, 0.36], [R.b(-0.2, 0.2), h + 0.05, -0.05], ton(R.w([0xb98a52, 0x6a6f7a, 0xd9c9a0]), R), { m: "stoff", rund: 0.02 }); if (R.ja()) K(g, [0.34, 0.14, 0.28], [b / 2 - 0.3, h + 0.05, 0], ton(R.w(STOFFF), R), { m: "stoff", rund: 0.02 }); } }, GROSS),
  kommode: teil("Kommode", "Kommode mit drei oder vier Schubladenreihen, Knöpfen oder Griffen, Füßen. Darauf Lampe, Vase oder Bilderrahmen.", (g, R, o) => {
    const b = o.breite ?? R.b(0.9, 1.2), h = 0.85, t = 0.45, holz = ton(o.farbe ?? R.w([...HOLZF, 0xf0ece2]), R), front = hell(holz, 0.08), H = { m: "holz" }, rows = R.w([3, 4]), spalten = R.ja(0.4) ? 2 : 1, ga = R.w(["knopf", "bar"]), gf = R.w([MESSING, 0xc8ced6, 0x2c3038]), zf = t / 2;
    for (const vx of [-1, 1]) for (const vz of [-1, 1]) Z(g, [0.022, 0.014, 0.1, 8], [vx * (b / 2 - 0.05), 0, vz * (t / 2 - 0.05)], hell(holz, -0.2), H);
    K(g, [b, h - 0.12, t], [0, 0.1, 0], holz, H); K(g, [b + 0.03, 0.025, t + 0.02], [0, h - 0.025, 0.005], holz, { ...H, rund: 0.008 });
    const rh = (h - 0.16) / rows; for (let r = 0; r < rows; r++) { const sp = r === rows - 1 ? spalten : 1; for (let c = 0; c < sp; c++) { const w = (b - 0.03) / sp, x = -b / 2 + 0.015 + w * (c + 0.5), y = 0.115 + r * rh; K(g, [w - 0.01, rh - 0.012, 0.02], [x, y, zf + 0.01], front, H);
      if (ga === "knopf" && sp === 1) for (const vx of [-1, 1]) griff(g, [x + vx * w * 0.27, y + rh / 2, zf + 0.02], "knopf", gf); else griff(g, [x, y + rh / 2, zf + 0.02], ga, gf, 0.14); } }
    if (o.deko === false) return; const art = R.i(0, 2); if (art === 0) tischlampe(g, R, [-b * 0.28, h, 0], 1.3); else vase(g, R, [-b * 0.28, h, 0], 1.1); bilderrahmen(g, R, [b * 0.12, h, -0.05], R.b(-0.3, 0.3)); if (R.ja()) buchStapel(g, R, [b * 0.34, h, 0.02], 2); else bilderrahmen(g, R, [b * 0.32, h, 0.02], -0.4); }, GROSS),
  buecherregal: teil("Bücherregal", "Regal (breite, hoehe) voller Bücher in vielen Farben und Höhen, dazwischen liegende Stapel, Pflanze, Vase, Kisten.", (g, R, o) => {
    const b = o.breite ?? R.b(0.8, 1.1), h = o.hoehe ?? R.w([1.9, 1.9, 1.3]), t = 0.3, holz = ton(o.farbe ?? R.w([...HOLZF, 0xf0ece2, 0x3a3f4a]), R), H = { m: "holz" }, n = Math.round((h - 0.08) / 0.36), fh = (h - 0.08 - 0.022) / n;
    for (const vx of [-1, 1]) K(g, [0.024, h, t], [vx * (b / 2 - 0.012), 0, 0], holz, H); K(g, [b - 0.048, 0.07, t - 0.03], [0, 0, 0], hell(holz, -0.2), H); K(g, [b - 0.048, h - 0.06, 0.01], [0, 0.06, -t / 2 + 0.005], hell(holz, -0.18), H); K(g, [b + 0.03, 0.022, t + 0.015], [0, h - 0.022, 0.005], holz, H);
    for (let i = 0; i < n; i++) { const y = 0.06 + i * fh, yo = y + 0.02, x0 = -b / 2 + 0.03, x1 = b / 2 - 0.03, frei = fh - 0.045; K(g, [b - 0.048, 0.02, t - 0.012], [0, y, 0.003], holz, H); const art = R.i(0, 5);
      if (art <= 2) buecher(g, R, x0, x1, yo, t / 2 - 0.03, Math.min(frei, 0.29), 0.2);
      else if (art === 3) { const m = x0 + (x1 - x0) * R.b(0.45, 0.65); buecher(g, R, x0, m, yo, t / 2 - 0.03, Math.min(frei, 0.28), 0.2); const yy = buchStapel(g, R, [m + 0.14, yo, 0], R.i(2, 4)); if (R.ja() && yy + 0.1 < yo + frei) KU(g, 0.045, [m + 0.14, yy + 0.045, 0], ton(R.w([0xd9a441, 0x2f5f8a, 0xf4f1ea]), R), { m: "lack", n: 10, n2: 8 }); }
      else if (art === 4) { const m = x0 + (x1 - x0) * R.b(0.35, 0.5); buecher(g, R, m, x1, yo, t / 2 - 0.03, Math.min(frei, 0.28), 0.2); if (R.ja()) { const yt = topf(g, R, [x0 + 0.12, yo, 0], 0.5); for (let k = 0; k < 7; k++) KU(g, R.b(0.035, 0.05), [x0 + 0.12 + R.b(-0.05, 0.05), yt + R.b(0.03, 0.1), R.b(-0.04, 0.04)], ton(0x4f9a3c, R, 0.06), { n: 7, n2: 5 }); } else vase(g, R, [x0 + 0.12, yo, 0], 0.8); }
      else { for (let k = 0, m = R.i(2, 3); k < m; k++) K(g, [(x1 - x0) / m - 0.03, Math.min(frei - 0.03, 0.2), 0.22], [x0 + (x1 - x0) * (k + 0.5) / m, yo, 0.01], ton(R.w([0xb98a52, 0xd9c9a0, 0x6a6f7a, 0x8a3f3a, 0x3f6f8a]), R), { m: "stoff", rund: 0.012 }); } } }, GROSS),
  schreibtisch: teil("Schreibtisch", "Schreibtisch 0,75 m mit Schubladenblock, Bildschirm (leuchtet), Tastatur, Maus, Lampe, Stiftebecher, Papier und Tasse. Die Sitzseite zeigt nach +Z.", (g, R, o) => {
    const L = o.laenge ?? R.b(1.3, 1.6), T = 0.7, holz = ton(o.farbe ?? R.w([...HOLZF, 0xf0ece2]), R), H = { m: "holz" }, vs = R.vz(), kx = vs * (L / 2 - 0.24), dunkel = 0x24282e;
    K(g, [L, 0.035, T], [0, 0.715, 0], holz, { ...H, rund: 0.008 }); K(g, [0.42, 0.7, T - 0.08], [kx, 0.015, 0], hell(holz, -0.06), H); for (let i = 0; i < 3; i++) { K(g, [0.4, 0.215, 0.018], [kx, 0.04 + i * 0.225, T / 2 - 0.04 + 0.009], hell(holz, 0.06), H); griff(g, [kx, 0.15 + i * 0.225, T / 2 - 0.022], "bar", 0xc8ced6, 0.12); }
    K(g, [0.03, 0.715, T - 0.08], [-vs * (L / 2 - 0.04), 0, 0], holz, H); K(g, [L - 0.5, 0.3, 0.018], [-vs * 0.2, 0.4, -T / 2 + 0.06], hell(holz, -0.1), H);
    const y = 0.75, mx = -vs * 0.1; Z(g, [0.1, 0.11, 0.012, 20], [mx, y, -0.2], dunkel, { m: "lack" }); K(g, [0.04, 0.13, 0.025], [mx, y, -0.21], dunkel, { m: "lack" }); K(g, [0.58, 0.345, 0.024], [mx, y + 0.11, -0.19], dunkel, { m: "lack", rund: 0.008 }); if (o.an === false) M(g, new THREE.PlaneGeometry(0.55, 0.31), null, { m: "schwarzglas", pos: [mx, y + 0.287, -0.1775], schatten: false }); else M(g, new THREE.PlaneGeometry(0.55, 0.31), null, { m: "bildschirm", pos: [mx, y + 0.287, -0.1775], schatten: false });
    K(g, [0.4, 0.014, 0.13], [mx, y, 0.08], 0x3a3f4a, { rund: 0.005 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) K(g, [0.026, 0.005, 0.022], [mx - 0.18 + c * 0.0327, y + 0.014, 0.036 + r * 0.029], 0xd8dce2, { schatten: false }); KU(g, 0.03, [mx + 0.3, y + 0.008, 0.09], 0x3a3f4a, { skala: [0.8, 0.45, 1.25], n: 10, n2: 6 });
    const lx = -vs * (L / 2 - 0.16), lf = ton(R.w([0xd8322a, 0x2c3038, 0xf2c81e, 0x2f6b4a, 0xf4f1ea]), R); Z(g, [0.07, 0.075, 0.018, 16], [lx, y, -0.2], lf, { m: "lack" }); RO(g, [[lx, y + 0.01, -0.2], [lx + vs * 0.02, y + 0.26, -0.24], [lx + vs * 0.14, y + 0.42, -0.12]], () => 0.009, lf, { m: "lack", n: 6 });
    { const s = gruppe(g, [lx + vs * 0.16, y + 0.42, -0.1]); s.rotation.set(0.5, 0, -vs * 0.5); D(s, [[0.075, -0.09], [0.025, 0], [0.02, -0.004], [0.068, -0.09]], [0, 0, 0], lf, { m: "lack", n: 14 }); KU(s, 0.028, [0, -0.05, 0], null, { m: "leuchtInnen", schatten: false, n: 8, n2: 6 }); } licht(g, [lx + vs * 0.2, y + 0.3, -0.02], { staerke: 1.4, weite: 3.5, immer: 0.25 });
    const bx = kx + R.b(-0.08, 0.08); D(g, [[0.035, 0], [0.038, 0.1], [0.033, 0.1], [0.03, 0.01]], [bx, y, -0.2], ton(R.w([0x2f5f8a, 0x3a3f4a, 0xd9a441, 0x8a3f3a]), R), { m: "lack", n: 10 }); for (let i = 0; i < 4; i++) { const s = gruppe(g, [bx + R.b(-0.015, 0.015), y + 0.01, -0.2 + R.b(-0.015, 0.015)]); s.rotation.set(R.b(-0.2, 0.2), 0, R.b(-0.2, 0.2)); Z(s, [0.0045, 0.0045, R.b(0.13, 0.17), 5], [0, 0, 0], R.w([0xf2c81e, 0xd8322a, 0x2f5f8a, 0x2c3038])); }
    for (let i = 0; i < 3; i++) K(g, [0.21, 0.002, 0.297], [kx + R.b(-0.03, 0.03), y + i * 0.002, 0.1], i === 2 ? 0xfafafa : 0xf2ecdc, { dreh: [0, R.b(-0.25, 0.25), 0], schatten: i === 0 }); for (let i = 0; i < 6; i++) K(g, [0.14, 0.0005, 0.008], [kx + R.b(-0.01, 0.01), y + 0.0062, 0.0 + i * 0.03], 0x8a94a8, { schatten: false });
    tasse(g, R, [mx - 0.34, y, 0.12]); g.userData.sitz = [[mx, 0.4, T / 2 + 0.25]]; }, GROSS),
  buerostuhl: teil("Bürostuhl", "Drehstuhl mit Fünfsternfuß, Rollen, Gasfeder, gepolstertem Sitz auf 0,4 m, Rückenlehne und Armlehnen.", (g, R, o) => {
    const f = ton(o.farbe ?? R.w([0x2c3038, 0x3f6f8a, 0x8a3f3a, 0x4a7a52, 0x6a6f7a]), R, 0.03), dunkel = 0x24282e, S = { m: "stoff" };
    for (let i = 0; i < 5; i++) { const s = gruppe(g, [0, 0, 0], i / 5 * TAU + 0.3); K(s, [0.045, 0.03, 0.3], [0, 0.065, 0.15], dunkel, { m: "lack", rund: 0.01 }); KU(s, 0.032, [0, 0.032, 0.29], 0x15171c, { n: 8, n2: 6, skala: [0.7, 1, 1] }); }
    Z(g, [0.05, 0.055, 0.05, 12], [0, 0.06, 0], dunkel, { m: "lack" }); Z(g, [0.022, 0.022, 0.2, 10], [0, 0.1, 0], 0xc8ced6, { m: "metall" }); Z(g, [0.032, 0.032, 0.09, 10], [0, 0.1, 0], dunkel, { m: "lack" }); K(g, [0.22, 0.035, 0.22], [0, 0.285, 0], dunkel, { m: "lack" });
    K(g, [0.48, 0.08, 0.46], [0, 0.32, 0.02], f, { ...S, rund: 0.038, seg: 2 }); RO(g, [[0, 0.3, -0.1], [0, 0.3, -0.27], [0, 0.55, -0.3]], () => 0.018, dunkel, { m: "lack", n: 6 });
    K(g, [0.44, 0.5, 0.07], [0, 0.48, -0.27], f, { ...S, rund: 0.034, seg: 2, dreh: [-0.1, 0, 0] }); K(g, [0.4, 0.42, 0.02], [0, 0.52, -0.31], dunkel, { m: "lack", rund: 0.008, dreh: [-0.1, 0, 0] });
    if (o.armlehnen ?? R.ja(0.75)) for (const vx of [-1, 1]) { RO(g, [[vx * 0.2, 0.31, 0], [vx * 0.28, 0.33, 0], [vx * 0.28, 0.58, 0]], () => 0.013, dunkel, { m: "lack", n: 6 }); K(g, [0.06, 0.03, 0.26], [vx * 0.28, 0.58, 0.02], dunkel, { rund: 0.012 }); }
    g.userData.sitz = [[0, 0.4, 0.16]]; }, GROSS),
  aktenschrank: teil("Aktenschrank", "Metallschrank mit drei oder vier Auszügen, Griffleisten und Etikettenhaltern, obenauf Ordner oder Ablage.", (g, R, o) => {
    const n = o.laden ?? R.w([3, 4]), b = 0.46, t = 0.6, h = 0.1 + n * 0.3, f = ton(o.farbe ?? R.w([0x9aa0a8, 0x6a7078, 0xd8dce2, 0x5f7f9a, 0x4a6a5a]), R), zf = t / 2;
    K(g, [b - 0.03, 0.05, t - 0.04], [0, 0, 0], 0x24282e); K(g, [b, h - 0.05, t], [0, 0.05, 0], f, { m: "glatt", rund: 0.008 });
    for (let i = 0; i < n; i++) { const y = 0.075 + i * 0.3; K(g, [b - 0.03, 0.28, 0.016], [0, y, zf + 0.008], hell(f, 0.08), { m: "glatt" }); K(g, [0.2, 0.022, 0.02], [0, y + 0.2, zf + 0.022], 0xc8ced6, { m: "metall" }); K(g, [0.1, 0.045, 0.004], [0, y + 0.12, zf + 0.018], 0xf4f1ea); K(g, [0.11, 0.055, 0.002], [0, y + 0.115, zf + 0.0165], 0xc8ced6, { m: "metall" }); }
    Z(g, [0.012, 0.012, 0.006, 8], [b / 2 - 0.05, h - 0.06, zf + 0.018], 0xc8ced6, { m: "metall", achse: "z" });
    if (R.ja(0.7)) for (let i = 0, m = R.i(2, 4); i < m; i++) { const of = ton(R.w(BUCHF), R); K(g, [0.065, 0.31, 0.27], [-b / 2 + 0.07 + i * 0.07, h, -0.05], of, { m: "glatt" }); K(g, [0.04, 0.1, 0.003], [-b / 2 + 0.07 + i * 0.07, h + 0.15, 0.086], 0xf4f1ea); Z(g, [0.012, 0.012, 0.004, 8], [-b / 2 + 0.07 + i * 0.07, h + 0.06, 0.087], 0x24282e, { achse: "z" }); } else buchStapel(g, R, [0, h, 0], 3); }, GROSS),
};

/** Malt ein Wandbild: Landschaft, Formen oder Stillleben. Kein Text, kein fremdes Motiv. */
function maleBild(x, b, h, R) {
  const art = R.i(0, 2), pal = R.w([["#f2e6c8", "#d8643a", "#2f5f8a", "#f2c81e", "#3a6a4a"], ["#e8eef2", "#2f4a6a", "#d9a441", "#8a3f3a", "#5f8a8a"], ["#f6efe0", "#e86a5a", "#4a7a9a", "#f2b84a", "#6a4a7a"]]);
  if (art === 0) { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, pal[2]); gr.addColorStop(0.7, pal[0]); x.fillStyle = gr; x.fillRect(0, 0, b, h); x.fillStyle = pal[3]; x.beginPath(); x.arc(b * R.b(0.25, 0.75), h * R.b(0.25, 0.4), h * 0.09, 0, TAU); x.fill();
    for (let i = 0; i < 3; i++) { x.fillStyle = [pal[4], pal[1], pal[4]][i]; x.globalAlpha = 0.6 + i * 0.2; const y0 = h * (0.5 + i * 0.14); x.beginPath(); x.moveTo(0, h); x.lineTo(0, y0 + R.b(-0.05, 0.05) * h); x.bezierCurveTo(b * 0.3, y0 - R.b(0.02, 0.16) * h, b * 0.6, y0 + R.b(0, 0.1) * h, b, y0 - R.b(0, 0.1) * h); x.lineTo(b, h); x.fill(); } x.globalAlpha = 1; }
  else if (art === 1) { x.fillStyle = pal[0]; x.fillRect(0, 0, b, h); for (let i = 0; i < 8; i++) { x.fillStyle = pal[1 + (i % 4)]; x.globalAlpha = R.b(0.7, 1); const px = R() * b, py = R() * h, s = R.b(0.12, 0.34) * b; if (R.ja(0.4)) { x.beginPath(); x.arc(px, py, s / 2, 0, TAU); x.fill(); } else { x.save(); x.translate(px, py); x.rotate(R.b(-0.4, 0.4)); x.fillRect(-s / 2, -s / 3, s, s * R.b(0.3, 0.8)); x.restore(); } } x.globalAlpha = 1; }
  else { x.fillStyle = pal[0]; x.fillRect(0, 0, b, h); x.fillStyle = pal[4]; x.fillRect(0, h * 0.72, b, h * 0.28); x.fillStyle = pal[2]; x.beginPath(); x.moveTo(b * 0.4, h * 0.78); x.quadraticCurveTo(b * 0.3, h * 0.56, b * 0.44, h * 0.5); x.lineTo(b * 0.56, h * 0.5); x.quadraticCurveTo(b * 0.7, h * 0.56, b * 0.6, h * 0.78); x.fill();
    for (let i = 0; i < 7; i++) { const px = b * R.b(0.28, 0.72), py = h * R.b(0.16, 0.42); x.strokeStyle = "#3a6a4a"; x.lineWidth = 3; x.beginPath(); x.moveTo(b * 0.5, h * 0.52); x.lineTo(px, py); x.stroke(); x.fillStyle = pal[1 + (i % 3)]; x.beginPath(); x.arc(px, py, b * 0.06, 0, TAU); x.fill(); x.fillStyle = pal[3]; x.beginPath(); x.arc(px, py, b * 0.022, 0, TAU); x.fill(); } }
}
function maleTeppich(x, b, h, R, f) {
  const c = farbe(f), hex = (k) => "#" + hell(c, k).getHexString(), zweit = "#" + ton(R.w(STOFFF), R).getHexString(), art = R.i(0, 2); x.fillStyle = hex(0); x.fillRect(0, 0, b, h);
  x.strokeStyle = hex(0.55); x.lineWidth = b * 0.012; x.strokeRect(b * 0.04, h * 0.06, b * 0.92, h * 0.88); x.strokeStyle = zweit; x.lineWidth = b * 0.02; x.strokeRect(b * 0.075, h * 0.11, b * 0.85, h * 0.78);
  if (art === 0) for (let i = 0; i < 5; i++) { const px = b * (0.2 + i * 0.15), s = h * 0.2; x.fillStyle = i % 2 ? zweit : hex(0.5); x.beginPath(); x.moveTo(px, h / 2 - s); x.lineTo(px + s * 0.55, h / 2); x.lineTo(px, h / 2 + s); x.lineTo(px - s * 0.55, h / 2); x.fill(); x.fillStyle = hex(-0.25); x.beginPath(); x.arc(px, h / 2, s * 0.16, 0, TAU); x.fill(); }
  else if (art === 1) for (let i = 0; i < 9; i++) { x.fillStyle = [hex(0.4), zweit, hex(-0.2)][i % 3]; x.fillRect(b * (0.13 + i * 0.085), h * 0.17, b * 0.045, h * 0.66); }
  else { x.strokeStyle = hex(0.5); x.lineWidth = h * 0.025; for (let r = 0; r < 4; r++) { x.beginPath(); for (let i = 0; i <= 16; i++) { const px = b * (0.12 + i * 0.0475), py = h * (0.24 + r * 0.17) + (i % 2 ? -1 : 1) * h * 0.045; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } }
  for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${R.ja() ? 0 : 255},${R.ja() ? 0 : 255},${R.ja() ? 0 : 255},0.05)`; x.fillRect(R() * b, R() * h, 2, 2); }
}
const GRUENP = [0x3f8a3a, 0x2f6f34, 0x4f9a3c, 0x5aa648, 0x2f6b4f];
const MOEBEL_B = {
  fernseher: teil("Fernseher auf Lowboard", "Lowboard (breite) mit Türen, offenem Fach und Geräten, darauf ein Fernseher mit leuchtendem Bild (an: false = aus), dazu Lautsprecher oder Pflanze.", (g, R, o) => {
    const b = o.breite ?? R.b(1.5, 1.9), h = 0.44, t = 0.4, holz = ton(o.farbe ?? R.w([...HOLZF, 0xf0ece2, 0x3a3f4a]), R), front = hell(holz, 0.08), H = { m: "holz" }, zf = t / 2, fw = b * 0.3, dunkel = 0x15171c;
    for (const vx of [-1, 1]) for (const vz of [-1, 1]) Z(g, [0.02, 0.014, 0.1, 8], [vx * (b / 2 - 0.07), 0, vz * (t / 2 - 0.06)], hell(holz, -0.25), H);
    K(g, [b, 0.022, t], [0, 0.1, 0], holz, H); K(g, [b + 0.02, 0.024, t + 0.015], [0, h - 0.024, 0.004], holz, { ...H, rund: 0.008 }); K(g, [b, h - 0.14, 0.012], [0, 0.12, -t / 2 + 0.006], hell(holz, -0.3), H);
    for (const x of [-b / 2 + 0.011, -b / 2 + fw, b / 2 - fw, b / 2 - 0.011]) K(g, [0.022, h - 0.146, t], [x, 0.122, 0], holz, H);
    for (const vx of [-1, 1]) { K(g, [fw - 0.012, h - 0.156, 0.02], [vx * (b / 2 - fw / 2), 0.127, zf + 0.01], front, H); griff(g, [vx * (b / 2 - fw + 0.05), 0.27, zf + 0.02], "stab", 0xc8ced6, 0.12); }
    K(g, [b - fw * 2 - 0.03, 0.016, t - 0.03], [0, 0.27, 0], holz, H); K(g, [0.36, 0.06, 0.26], [-0.06, 0.122, 0], dunkel, { m: "lack" }); KU(g, 0.006, [-0.2, 0.15, 0.131], null, { m: "leuchtInnen", schatten: false, n: 6, n2: 4 }); K(g, [0.26, 0.05, 0.2], [0.05, 0.286, 0], 0xd8dce2, { m: "lack", rund: 0.01 }); buchStapel(g, R, [b / 2 - fw - 0.16, 0.286, 0], 2);
    const tb = o.bild ?? Math.min(b - 0.3, R.b(1.05, 1.3)), th = tb * 0.57, y0 = h + 0.07; K(g, [0.42, 0.014, 0.2], [0, h, -0.02], dunkel, { m: "lack", rund: 0.005 }); K(g, [0.1, 0.09, 0.03], [0, h, -0.03], dunkel, { m: "lack" });
    K(g, [tb, th, 0.035], [0, y0, -0.02], dunkel, { m: "lack", rund: 0.008 }); M(g, new THREE.PlaneGeometry(tb - 0.03, th - 0.03), null, { m: o.an === false ? "schwarzglas" : "fernsehbild", pos: [0, y0 + th / 2, -0.0015], schatten: false });
    if (o.an !== false) licht(g, [0, y0 + th / 2, 0.5], { farbe: 0xa8c8ff, staerke: 1.2, weite: 4.5, immer: 0.5 });
    if (R.ja()) for (const vx of [-1, 1]) { K(g, [0.12, 0.2, 0.12], [vx * (tb / 2 + 0.1), h, -0.04], dunkel, { rund: 0.01 }); Z(g, [0.04, 0.04, 0.004, 12], [vx * (tb / 2 + 0.1), h + 0.07, 0.022], 0x3a3f4a, { achse: "z" }); Z(g, [0.02, 0.02, 0.004, 10], [vx * (tb / 2 + 0.1), h + 0.15, 0.022], 0x3a3f4a, { achse: "z" }); }
    else { const yt = topf(g, R, [b / 2 - 0.12, h, 0], 0.55); for (let k = 0; k < 8; k++) KU(g, R.b(0.04, 0.06), [b / 2 - 0.12 + R.b(-0.06, 0.06), yt + R.b(0.03, 0.14), R.b(-0.05, 0.05)], ton(0x4f9a3c, R, 0.06), { n: 7, n2: 5 }); bilderrahmen(g, R, [-b / 2 + 0.12, h, 0], 0.3); } }, GROSS),
  stehlampe: teil("Stehlampe", "Stehlampe mit Stoffschirm und Licht, je Saat gerade oder als Bogenlampe. Leuchtet am Abend.", (g, R, o) => {
    const mf = ton(R.w([0x2c3038, 0xc9a24a, 0xc8ced6, 0x7a5232]), R), sf = ton(o.farbe ?? R.w([0xf2e2c0, 0xe8d0a0, 0xf4f1ea, 0xd9a441, 0xc8d8c0, 0xe6b8a0]), R, 0.03), bogen = o.bogen ?? R.ja(0.35), Mm = { m: "metall" };
    if (bogen) { K(g, [0.3, 0.05, 0.3], [0, 0, 0], 0xd8d4cc, { m: "stein", rund: 0.012 }); const P = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 2.0; P.push([0.02 + (1 - Math.cos(a)) * 0.62, 0.05 + Math.sin(a) * 1.75 * (a < PI / 2 ? 1 : 1) , 0]); }
      RO(g, P, () => 0.013, mf, { ...Mm, n: 8 }); const [ex, ey] = P[12]; D(g, [[0.19, -0.2], [0.05, 0], [0.045, -0.005], [0.18, -0.2]], [ex, ey, 0], sf, { m: "schirm", n: 18, schatten: false }); KU(g, 0.045, [ex, ey - 0.12, 0], null, { m: "leuchtInnen", schatten: false }); licht(g, [ex, ey - 0.2, 0], { staerke: o.staerke ?? 3.2, weite: 6.5, immer: 0.22 }); return; }
    D(g, [[0.15, 0], [0.16, 0.012], [0.03, 0.035], [0.014, 0.05]], [0, 0, 0], mf, { ...Mm, n: 20 }); Z(g, [0.011, 0.011, 1.4, 8], [0, 0.04, 0], mf, Mm); KU(g, 0.02, [0, 1.0, 0], mf, { ...Mm, n: 8, n2: 6 });
    D(g, [[0.2, 0], [0.13, 0.27]], [0, 1.36, 0], sf, { m: "schirm", n: 20, schatten: false }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; RO(g, [[0, 1.44, 0], [Math.cos(a) * 0.155, 1.53, Math.sin(a) * 0.155]], () => 0.003, mf, { ...Mm, n: 4, schatten: false }); }
    KU(g, 0.045, [0, 1.47, 0], null, { m: "leuchtInnen", schatten: false }); RO(g, [[0, 1.3, 0.012], [0, 1.18, 0.02]], () => 0.002, mf, { n: 4, schatten: false }); KU(g, 0.008, [0, 1.17, 0.02], mf, { ...Mm, n: 6, n2: 4 });
    licht(g, [0, 1.45, 0], { staerke: o.staerke ?? 3.2, weite: 6.5, immer: 0.22 }); }, GROSS),
  deckenlampe: teil("Deckenlampe", "Pendelleuchte. Ursprung am Boden unter der Lampe, sie hängt an der Decke (hoehe, Vorgabe 2,7) am Kabel (laenge). Je Saat Metallschirm, Stoffzylinder oder Kugel.", (g, R, o) => {
    const Hd = o.hoehe ?? 2.7, lang = o.laenge ?? R.b(0.55, 0.8), art = o.art ?? R.w(["metall", "stoff", "kugel"]), f = ton(o.farbe ?? R.w([0x2c3038, 0xd8322a, 0xf2c81e, 0x2f6b4a, 0xf4f1ea, 0xc9a24a]), R), y = Hd - lang;
    Z(g, [0.05, 0.06, 0.025, 14], [0, Hd - 0.025, 0], 0xf4f1ea); Z(g, [0.004, 0.004, lang - 0.02, 5], [0, y, 0], 0x24282e, { schatten: false });
    if (art === "metall") { D(g, [[0.2, -0.16], [0.14, -0.06], [0.03, 0], [0.025, 0.04], [0.02, 0.04], [0.02, 0], [0.13, -0.065], [0.19, -0.16]], [0, y, 0], f, { m: "lack", n: 20 }); KU(g, 0.045, [0, y - 0.08, 0], null, { m: "leuchtInnen", schatten: false }); }
    else if (art === "stoff") { D(g, [[0.22, -0.22], [0.22, 0]], [0, y, 0], ton(R.w([0xf2e2c0, 0xe8d0a0, 0xf4f1ea]), R), { m: "schirm", n: 24, schatten: false }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; RO(g, [[0, y, 0], [Math.cos(a) * 0.22, y - 0.01, Math.sin(a) * 0.22]], () => 0.003, 0x24282e, { n: 4, schatten: false }); } KU(g, 0.045, [0, y - 0.1, 0], null, { m: "leuchtInnen", schatten: false }); }
    else { KU(g, 0.16, [0, y - 0.15, 0], null, { m: "leuchtInnen", schatten: false, n: 18, n2: 12 }); Z(g, [0.035, 0.035, 0.04, 10], [0, y - 0.01, 0], f, { m: "metall" }); }
    licht(g, [0, y - 0.25, 0], { staerke: o.staerke ?? 4.5, weite: 9, immer: 0.15 }); }, { ansicht: { boden: "dielen", figur: true } }),
  teppich: teil("Teppich", "Teppich (breite, tiefe) mit eigenem Muster je Saat: Rauten, Streifen oder Zickzack, dazu Fransen an den Enden.", (g, R, o) => {
    const b = o.breite ?? R.b(1.8, 2.4), t = o.tiefe ?? R.b(1.2, 1.6), f = ton(o.farbe ?? R.w(STOFFF), R, 0.03), RT = R.neu(), m = eigenMat(512, Math.round(512 * t / b), (x, cb, ch) => maleTeppich(x, cb, ch, RT, f), { roughness: 1 });
    M(g, new THREE.BoxGeometry(b, 0.012, t), null, { m, pos: [0, 0.006, 0], schatten: false, uv: "eigen" }); for (const vx of [-1, 1]) for (let i = 0, n = Math.round(t / 0.035); i < n; i++) K(g, [0.07, 0.004, 0.012], [vx * (b / 2 + 0.035), 0.002, -t / 2 + t * (i + 0.5) / n], 0xf2ecdc, { schatten: false }); }, { ansicht: { boden: "dielen", hoch: 0.6 } }),
  bild: teil("Bild an der Wand", "Gerahmtes Bild mit Passepartout, je Saat gemalt (Landschaft, Formen, Stillleben). Ursprung am Boden an der Wand, Bildmitte auf 1,55 m (y).", (g, R, o) => {
    const b = o.breite ?? R.b(0.45, 0.9), h = o.hoehe ?? R.b(0.45, 0.8), y = (o.y ?? 1.55) - h / 2, rf = ton(R.w([0x2c3038, 0xc9a24a, 0x7a5232, 0xf4f1ea, 0x5a3d28]), R), rb = 0.035, pp = R.ja(0.7) ? 0.06 : 0, RB = R.neu();
    for (const vx of [-1, 1]) K(g, [rb, h, 0.03], [vx * (b / 2 - rb / 2), y, 0.015], rf, { m: "glatt" }); K(g, [b - rb * 2, rb, 0.03], [0, y, 0.015], rf, { m: "glatt" }); K(g, [b - rb * 2, rb, 0.03], [0, y + h - rb, 0.015], rf, { m: "glatt" });
    K(g, [b - rb * 2, h - rb * 2, 0.012], [0, y + rb, 0.006], 0xf6f2e8); const bb = b - rb * 2 - pp * 2, bh = h - rb * 2 - pp * 2;
    M(g, new THREE.PlaneGeometry(bb, bh), null, { m: eigenMat(256, Math.round(256 * bh / bb), (x, cb, ch) => maleBild(x, cb, ch, RB), { roughness: 0.7 }), pos: [0, y + h / 2, 0.0135], schatten: false }); }, WANDT),
  uhr: teil("Wanduhr", "Runde Uhr mit zwölf Strichen und Zeigern (zeit in Stunden, sonst je Saat). Ursprung am Boden an der Wand, Mitte auf 2,0 m (y).", (g, R, o) => {
    const r = o.radius ?? R.b(0.14, 0.19), y = o.y ?? 2.0, f = ton(R.w([0x2c3038, 0xd8322a, 0xc9a24a, 0x2f5f8a, 0xf4f1ea, 0x7a5232]), R), zeit = o.zeit ?? R.b(0, 12), s = gruppe(g, [0, y, 0]);
    Z(s, [r, r, 0.04, 28], [0, 0, 0.02], f, { achse: "z", m: "lack" }); Z(s, [r * 0.88, r * 0.88, 0.006, 28], [0, 0, 0.041], 0xfaf8f2, { achse: "z" });
    for (let i = 0; i < 12; i++) { const t = gruppe(s, [0, 0, 0.045]); t.rotation.z = i / 12 * TAU; K(t, [i % 3 ? 0.008 : 0.016, i % 3 ? r * 0.1 : r * 0.17, 0.003], [0, r * (i % 3 ? 0.73 : 0.66), 0], 0x24282e, { schatten: false }); }
    const zh = gruppe(s, [0, 0, 0.049]); zh.rotation.z = -zeit / 12 * TAU; K(zh, [0.016, r * 0.48, 0.003], [0, -r * 0.06, 0], 0x15171c, { schatten: false }); const zm = gruppe(s, [0, 0, 0.053]); zm.rotation.z = -(zeit % 1) * TAU; K(zm, [0.01, r * 0.74, 0.003], [0, -r * 0.08, 0], 0x15171c, { schatten: false });
    Z(s, [0.014, 0.014, 0.012, 10], [0, 0, 0.055], 0xd8322a, { achse: "z" }); }, { ansicht: { wand: true } }),
  spiegel: teil("Standspiegel", "Hoher Spiegel im Rahmen, leicht an die Wand gelehnt. Ursprung am Boden an der Wand.", (g, R, o) => {
    const b = o.breite ?? R.b(0.45, 0.6), h = o.hoehe ?? R.b(1.5, 1.75), rf = ton(R.w([0x2c3038, 0xc9a24a, 0x7a5232, 0xf4f1ea]), R), s = gruppe(g, [0, 0, 0.19]); s.rotation.x = -0.1;
    for (const vx of [-1, 1]) K(s, [0.04, h, 0.035], [vx * (b / 2 - 0.02), 0, 0], rf, { m: "glatt" }); K(s, [b - 0.08, 0.04, 0.035], [0, 0, 0], rf, { m: "glatt" }); K(s, [b - 0.08, 0.04, 0.035], [0, h - 0.04, 0], rf, { m: "glatt" }); K(s, [b - 0.08, h - 0.08, 0.012], [0, 0.04, -0.008], 0x6a7078);
    M(s, new THREE.PlaneGeometry(b - 0.08, h - 0.08), null, { m: "spiegel", pos: [0, h / 2, 0.0], schatten: false }); }, WANDT),
  pinnwand: teil("Pinnwand", "Korktafel im Holzrahmen mit bunten Zetteln, Fotos und Nadeln. Ursprung am Boden an der Wand, Mitte auf 1,5 m (y).", (g, R, o) => {
    const b = o.breite ?? R.b(0.8, 1.1), h = o.hoehe ?? 0.6, y = (o.y ?? 1.5) - h / 2, rf = ton(R.w(HOLZF), R);
    K(g, [b, h, 0.018], [0, y, 0.009], 0xc79a62, { m: "stein" }); for (const vx of [-1, 1]) K(g, [0.03, h, 0.028], [vx * (b / 2 - 0.015), y, 0.014], rf, { m: "holz" }); for (const vy of [0, 1]) K(g, [b, 0.03, 0.028], [0, y + vy * (h - 0.03), 0.014], rf, { m: "holz" });
    for (let i = 0, n = R.i(6, 10); i < n; i++) { const w = R.b(0.09, 0.16), hh = R.b(0.09, 0.15), px = R.b(-b / 2 + 0.12, b / 2 - 0.12), py = y + R.b(0.08, h - 0.2), s = gruppe(g, [px, py, 0.019 + i * 0.0012]); s.rotation.z = R.b(-0.18, 0.18);
      K(s, [w, hh, 0.001], [0, 0, 0], R.w([0xfaf6e8, 0xf6e27a, 0xf2a6b8, 0xa8d8f0, 0xb8e0a0, 0xfaf6e8]), { schatten: false }); if (R.ja(0.6)) for (let k = 0; k < 3; k++) K(s, [w * R.b(0.4, 0.7), 0.006, 0.0006], [0, hh * (0.3 + k * 0.2), 0.001], 0x6a7078, { schatten: false }); KU(s, 0.008, [0, hh - 0.015, 0.006], R.w([0xd8322a, 0x2f5f8a, 0xf2c81e, 0x2f6b4a]), { n: 6, n2: 4, m: "lack" }); } }, WANDT),
  vorhang: teil("Vorhang", "Zwei Stoffbahnen mit Falten an einer Stange mit Ringen und Knäufen (breite, hoehe, offen 0 bis 1, lang = Länge der Bahnen). Ursprung am Boden an der Wand, Mitte = Fenstermitte.", (g, R, o) => {
    const b = o.breite ?? 1.9, Hs = o.hoehe ?? 2.3, offen = o.offen ?? 0.75, lang = o.lang ?? Hs - 0.04, f = ton(o.farbe ?? R.w([...STOFFF, 0xf2ecdc, 0xe8d8c0]), R, 0.03), mf = ton(R.w([0x2c3038, 0xc9a24a, 0x7a5232, 0xc8ced6]), R), S = new Sammlung(), zs = 0.09, pw = b / 2 * misch(1, 0.3, offen), nF = Math.max(3, Math.round(pw / 0.11)), amp = 0.03, N = nF * 8;
    Z(g, [0.013, 0.013, b + 0.2, 8], [0, Hs, zs], mf, { achse: "x", m: "metall" }); for (const vx of [-1, 1]) { KU(g, 0.028, [vx * (b / 2 + 0.11), Hs, zs], mf, { m: "metall", n: 10, n2: 8 }); K(g, [0.02, 0.05, zs], [vx * (b / 2 + 0.03), Hs - 0.025, zs / 2], mf, { m: "metall" }); }
    for (const vx of [-1, 1]) { let pl = null; const ph = R() * TAU;
      for (let i = 0; i <= N; i++) { const u = i / N, x = vx * (b / 2 - u * pw), w = Math.sin(u * nF * TAU + ph), dz = Math.cos(u * nF * TAU + ph) * amp * nF * TAU / pw * -vx, n = new V3(-dz, 0, 1).normalize(), c = f.clone().multiplyScalar(0.8 + 0.2 * (w + 1) / 2), cu = c.clone().multiplyScalar(0.9);
        const oben = new V3(x, Hs - 0.035, zs + w * amp * 0.5), unten = new V3(x + vx * (1 - u) * -0.0, Hs - 0.035 - lang, zs + w * amp * 1.3), p = { oben, unten, n, c, cu };
        if (pl) { S.tri(pl.unten, p.unten, p.oben, pl.n, p.n, p.n, pl.cu, p.cu, p.c, true); S.tri(pl.unten, p.oben, pl.oben, pl.n, p.n, pl.n, pl.cu, p.c, pl.c, true); } pl = p; }
      for (let k = 0; k <= nF; k++) M(g, new THREE.TorusGeometry(0.019, 0.004, 5, 10), mf, { m: "metall", pos: [vx * (b / 2 - (k / nF) * pw), Hs - 0.005, zs], dreh: [0, PI / 2, 0], schatten: false }); }
    M(g, S.geo(), null, { m: "blatt" }); }, WANDT),
  heizung: teil("Heizkörper", "Rippenheizkörper mit Rohren und Thermostat, passt unter ein Fenster (breite). Ursprung am Boden an der Wand.", (g, R, o) => {
    const b = o.breite ?? 1.0, n = Math.round(b / 0.065), f = ton(o.farbe ?? 0xf4f1ea, R, 0.01);
    for (let i = 0; i < n; i++) K(g, [0.05, 0.58, 0.1], [-b / 2 + b * (i + 0.5) / n, 0.14, 0.1], f, { m: "lack", rund: 0.02 }); for (const y of [0.2, 0.66]) Z(g, [0.02, 0.02, b, 8], [0, y, 0.1], f, { achse: "x", m: "lack" });
    RO(g, [[b / 2 + 0.06, 0.2, 0.1], [b / 2 + 0.06, 0, 0.1]], () => 0.011, 0xc8ced6, { m: "metall", n: 6 }); Z(g, [0.012, 0.012, 0.07, 6], [b / 2 + 0.03, 0.2, 0.1], 0xc8ced6, { achse: "x", m: "metall" }); Z(g, [0.026, 0.026, 0.06, 10], [b / 2 + 0.05, 0.66, 0.1], 0xf4f1ea, { achse: "x" }); RO(g, [[-b / 2 - 0.03, 0.2, 0.1], [-b / 2 - 0.03, 0, 0.1]], () => 0.011, 0xc8ced6, { m: "metall", n: 6 });
    for (const vx of [-1, 1]) K(g, [0.03, 0.04, 0.06], [vx * b * 0.3, 0.6, 0.03], 0xc8ced6, { m: "metall" }); }, { ansicht: { wand: true } }),
  pflanze: teil("Zimmerpflanze", "Topfpflanze, je Saat eine von vier Arten: große Blätter an Stielen, Schwertblätter, Palmwedel oder Bäumchen (art, groesse).", (g, R, o) => {
    const gr = o.groesse ?? 1, art = o.art ?? R.w(["blatt", "schwert", "palme", "baum"]), yt = topf(g, R, [0, 0, 0], 1.3 * gr), S = new Sammlung(), gf = ton(R.w(GRUENP), R, 0.03), c0 = gf.clone().multiplyScalar(0.55);
    Z(g, [0.12 * gr, 0.12 * gr, 0.01, 14], [0, yt - 0.005, 0], 0x4a3628);
    if (art === "blatt") for (let i = 0, n = R.i(7, 10); i < n; i++) { const gier = i / n * TAU + R.b(-0.3, 0.3), neig = R.b(0.15, 0.7), c1 = ton(gf, R, 0.06, 0.06), tip = halm(S, { x: 0, y: yt, z: 0, gier, lang: R.b(0.3, 0.7) * gr, breit: 0.012, neig, bieg: 0.3, seg: 3, c0, c1: c0, form: "band" }); halm(S, { x: tip.x, y: tip.y, z: tip.z, gier, lang: R.b(0.22, 0.34) * gr, breit: R.b(0.13, 0.2) * gr, neig: neig + 0.5, bieg: 0.7, seg: 5, c0: c1.clone().multiplyScalar(0.75), c1, form: "blatt" }); }
    else if (art === "schwert") for (let i = 0, n = R.i(9, 13); i < n; i++) { const c1 = ton(gf, R, 0.05, 0.05); halm(S, { x: R.b(-0.04, 0.04) * gr, y: yt, z: R.b(-0.04, 0.04) * gr, gier: R() * TAU, lang: R.b(0.45, 0.9) * gr, breit: R.b(0.05, 0.075) * gr, neig: R.b(0, 0.25), bieg: R.b(0, 0.2), seg: 4, c0, c1: R.ja(0.4) ? hell(c1, 0.3) : c1 }); }
    else if (art === "palme") { RO(g, [[0, yt, 0], [0.01, yt + 0.25 * gr, 0], [0, yt + 0.5 * gr, 0.01]], [0.035 * gr, 0.028 * gr, 0.022 * gr], 0x7a5a3c, { m: "rinde", n: 8 }); for (let i = 0, n = R.i(8, 11); i < n; i++) { const gier = i / n * TAU + R.b(-0.2, 0.2), c1 = ton(gf, R, 0.05, 0.05), neig = R.b(0.3, 0.9), L = R.b(0.5, 0.75) * gr;
        for (const dv of [-0.16, 0, 0.16]) halm(S, { x: 0, y: yt + 0.5 * gr, z: 0, gier: gier + dv, lang: L * (dv ? 0.9 : 1), breit: 0.07 * gr, neig, bieg: 1.3, seg: 6, c0, c1 }); } }
    else { const P = [[0, yt, 0], [R.b(-0.03, 0.03), yt + 0.4 * gr, R.b(-0.03, 0.03)], [R.b(-0.04, 0.04), yt + 0.85 * gr, R.b(-0.04, 0.04)]]; RO(g, P, [0.022 * gr, 0.017 * gr, 0.012 * gr], 0x7a5a3c, { m: "rinde", n: 7 }); const top = new V3(...P[2]);
      for (let i = 0, n = R.i(4, 6); i < n; i++) { const p = top.clone().add(new V3(R.b(-0.16, 0.16), R.b(-0.08, 0.2), R.b(-0.16, 0.16)).multiplyScalar(gr)), r = R.b(0.13, 0.19) * gr; M(g, verlaufY(klumpen(r, R.i(1, 9999), { fein: 1, kraft: 0.25 }), c0, ton(gf, R, 0.05), -r, r), null, { m: "laub", pos: [p.x, p.y, p.z] });
        for (let k = 0; k < 18; k++) { const d = new V3(R.b(-1, 1), R.b(-0.6, 1), R.b(-1, 1)).normalize(); blattKarte(S, R, p.clone().addScaledVector(d, r * 0.95), d, 0.07 * gr, ton(gf, R, 0.07, 0.06)); } } }
    if (!S.leer) M(g, S.geo(), null, { m: "blatt" }); }, GROSS),
  kuechenzeile: teil("Küchenzeile", "Unterschränke mit Arbeitsplatte auf 0,9 m (laenge in Schritten von 0,6), Herd mit Backofen und Kochfeld, Spüle mit Becken und Hahn, Oberschränke, Dunstabzug, Fliesenspiegel, Licht unter den Schränken, dazu Topf, Kessel, Brett und Besteck.", (g, R, o) => {
    const n = Math.max(3, Math.round((o.laenge ?? 2.4) / 0.6)), L = n * 0.6, fc = ton(o.farbe ?? R.w([0xf0ece2, 0x5f8a8a, 0x3f6f8a, 0x8fae8a, 0xd9c9a0, 0x9a6a3c, 0x3a3f4a, 0xe6b8a0]), R, 0.02), pf = ton(R.w([0xd8d4cc, 0x3a3f4a, 0xc8935a, 0xb9b5ad]), R, 0.02), pm = pf.r > 0.7 && pf.b < 0.5 ? "holz" : "stein", gf = R.w([0xc8ced6, 0x2c3038, MESSING]), stahl = 0xc4c8ce, dunkel = 0x15171c;
    const hi = o.herd ?? R.i(0, n - 1); let si = o.spuele ?? R.i(0, n - 2); if (si >= hi) si++; if (Math.abs(si - hi) > 1 && n > 3 && R.ja()) si = hi + (si > hi ? 2 : -2); si = klemme(si, 0, n - 1); if (si === hi) si = hi ? hi - 1 : 1;
    const ux = (i) => -L / 2 + 0.3 + i * 0.6, zf = 0.27, yp = 0.9;
    K(g, [L, 0.1, 0.5], [0, 0, -0.04], 0x24282e); K(g, [L, 0.76, 0.57], [0, 0.1, -0.015], hell(fc, -0.12), { m: "glatt" });
    M(g, wandGeo(L, 0.63, 0.04, { loecher: [{ x: ux(si), y: 0.13, b: 0.44, h: 0.34 }] }), pf, { m: pm, pos: [0, yp, 0.31], dreh: [-PI / 2, 0, 0], uv: "lokal" });
    M(g, stuelpe(new THREE.BoxGeometry(0.44, 0.17, 0.34)), stahl, { m: "metall", pos: [ux(si), yp - 0.085, 0.01], schatten: false }); Z(g, [0.022, 0.022, 0.004, 10], [ux(si), yp - 0.168, 0.01], dunkel);
    K(g, [0.5, 0.006, 0.02], [ux(si), yp, -0.19], stahl, { m: "metall" }); RO(g, [[ux(si), yp, -0.21], [ux(si), yp + 0.24, -0.21], [ux(si), yp + 0.29, -0.16], [ux(si), yp + 0.25, -0.06], [ux(si), yp + 0.2, -0.05]], () => 0.012, stahl, { m: "chrom", n: 8 }); K(g, [0.012, 0.012, 0.07], [ux(si) + 0.06, yp + 0.04, -0.2], stahl, { m: "chrom" }); Z(g, [0.016, 0.016, 0.05, 8], [ux(si) + 0.06, yp, -0.21], stahl, { m: "chrom" });
    for (let i = 0; i < n; i++) { const x = ux(i);
      if (i === hi) { K(g, [0.58, 0.09, 0.02], [x, 0.765, zf + 0.01], stahl, { m: "metall" }); for (let k = 0; k < 5; k++) { Z(g, [0.017, 0.02, 0.022, 10], [x - 0.2 + k * 0.1, 0.81, zf + 0.03], dunkel, { achse: "z", m: "lack" }); K(g, [0.004, 0.014, 0.004], [x - 0.2 + k * 0.1, 0.815, zf + 0.042], 0xf4f1ea, { schatten: false }); }
        K(g, [0.58, 0.54, 0.024], [x, 0.215, zf + 0.012], stahl, { m: "metall" }); M(g, new THREE.PlaneGeometry(0.44, 0.3), null, { m: "schwarzglas", pos: [x, 0.47, zf + 0.0245], schatten: false }); Z(g, [0.012, 0.012, 0.48, 8], [x, 0.7, zf + 0.055], stahl, { achse: "x", m: "chrom" }); for (const vx of [-1, 1]) K(g, [0.016, 0.016, 0.04], [x + vx * 0.21, 0.692, zf + 0.03], stahl, { m: "chrom" }); K(g, [0.58, 0.1, 0.02], [x, 0.108, zf + 0.01], stahl, { m: "metall" });
        K(g, [0.57, 0.008, 0.5], [x, yp + 0.04, 0.03], dunkel, { m: "lack" }); for (const [px, pz, pr] of [[-0.14, -0.1, 0.085], [0.14, -0.1, 0.07], [-0.14, 0.14, 0.07], [0.14, 0.14, 0.085]]) { M(g, new THREE.RingGeometry(pr - 0.008, pr, 20), 0x8a3a30, { pos: [x + px, yp + 0.0485, 0.03 + pz], dreh: [-PI / 2, 0, 0], schatten: false }); M(g, new THREE.RingGeometry(pr * 0.5 - 0.005, pr * 0.5, 16), 0x5a5d66, { pos: [x + px, yp + 0.0485, 0.03 + pz], dreh: [-PI / 2, 0, 0], schatten: false }); }
        const tf = ton(R.w([0xd8322a, 0x2f5f8a, 0xc4c8ce, 0xf2c81e, 0x2c3038]), R); Z(g, [0.085, 0.08, 0.11, 16], [x - 0.14, yp + 0.048, -0.07], tf, { m: "lack" }); D(g, [[0.088, 0], [0.06, 0.02], [0.001, 0.028]], [x - 0.14, yp + 0.158, -0.07], tf, { m: "lack", n: 16 }); KU(g, 0.014, [x - 0.14, yp + 0.196, -0.07], dunkel, { n: 8, n2: 6 }); for (const vx of [-1, 1]) K(g, [0.04, 0.012, 0.03], [x - 0.14 + vx * 0.1, yp + 0.13, -0.07], dunkel); continue; }
      if (i === si || R.ja(0.6)) { const zwei = R.ja(0.4) && i !== si; for (let k = 0; k < (zwei ? 2 : 1); k++) { const w = zwei ? 0.29 : 0.58, px = zwei ? x + (k - 0.5) * 0.295 : x; K(g, [w - 0.008, 0.74, 0.02], [px, 0.11, zf + 0.01], fc, { m: "glatt" }); K(g, [w - 0.09, 0.62, 0.005], [px, 0.17, zf + 0.021], hell(fc, 0.1), { m: "glatt" }); griff(g, [px + (zwei ? (k ? -1 : 1) : 1) * (w / 2 - 0.045), 0.72, zf + 0.02], "stab", gf, 0.14); } }
      else for (let k = 0; k < 3; k++) { const dh = k === 2 ? 0.16 : 0.285, y = 0.11 + (k === 0 ? 0 : k === 1 ? 0.29 : 0.58); K(g, [0.572, dh, 0.02], [x, y, zf + 0.01], fc, { m: "glatt" }); griff(g, [x, y + dh - 0.05, zf + 0.02], "bar", gf, 0.18); } }
    K(g, [L, 0.55, 0.012], [0, yp + 0.04, -0.294], 0xf4f1ea, { m: "fliesen", uv: "lokal" });
    for (let i = 0; i < n; i++) { const x = ux(i); if (i === hi) { M(g, formGeo([[-0.3, 0], [0.3, 0], [0.3, 0.05], [0.14, 0.16], [-0.14, 0.16], [-0.3, 0.05]], 0.46), stahl, { m: "metall", pos: [x, 1.5, -0.3] }); K(g, [0.26, 0.5, 0.24], [x, 1.66, -0.18], stahl, { m: "metall" }); K(g, [0.5, 0.004, 0.3], [x, 1.498, -0.07], 0x8a9098, { m: "metall", schatten: false }); continue; }
      const zwei = R.ja(0.5); K(g, [0.598, 0.72, 0.33], [x, 1.45, -0.135], hell(fc, -0.12), { m: "glatt" }); for (let k = 0; k < (zwei ? 2 : 1); k++) { const w = zwei ? 0.295 : 0.59, px = zwei ? x + (k - 0.5) * 0.298 : x; K(g, [w - 0.006, 0.71, 0.02], [px, 1.455, 0.04], fc, { m: "glatt" }); K(g, [w - 0.09, 0.59, 0.005], [px, 1.515, 0.051], hell(fc, 0.1), { m: "glatt" }); griff(g, [px + (zwei ? (k ? -1 : 1) : -1) * (w / 2 - 0.045), 1.55, 0.05], "stab", gf, 0.12); } }
    K(g, [L, 0.03, 0.34], [0, 2.17, -0.13], hell(fc, -0.2), { m: "glatt" });
    for (let i = 0; i < n; i++) if (i !== hi) K(g, [0.4, 0.012, 0.04], [ux(i), 1.438, -0.1], null, { m: "leuchtInnen", schatten: false }); licht(g, [ux(si), 1.35, -0.05], { staerke: 1.8, weite: 3.5, immer: 0.25 });
    const frei = []; for (let i = 0; i < n; i++) if (i !== hi && i !== si) frei.push(ux(i)); let k = 0;
    for (const x of frei) { const art = (k++ + R.i(0, 3)) % 4;
      if (art === 0) { const kf = ton(R.w([0xc4c8ce, 0xd8322a, 0xf4f1ea, 0x2f5f8a]), R); D(g, [[0.075, 0], [0.085, 0.06], [0.06, 0.16], [0.03, 0.17], [0.001, 0.18]], [x, yp + 0.04, -0.08], kf, { m: "lack", n: 14 }); RO(g, [[x - 0.05, yp + 0.19, -0.08], [x - 0.03, yp + 0.25, -0.08], [x + 0.03, yp + 0.25, -0.08], [x + 0.05, yp + 0.19, -0.08]], () => 0.008, dunkel, { n: 6 }); RO(g, [[x + 0.07, yp + 0.1, -0.08], [x + 0.13, yp + 0.15, -0.08]], [0.016, 0.009], kf, { m: "lack", n: 6 }); }
      else if (art === 1) { K(g, [0.3, 0.02, 0.42], [x - 0.1, yp + 0.045, -0.27], 0xc8935a, { m: "holz", dreh: [1.32, 0, 0] }); D(g, [[0.045, 0], [0.05, 0.13], [0.044, 0.13], [0.04, 0.01]], [x + 0.15, yp + 0.04, -0.14], ton(R.w([0xf4f1ea, 0x2f5f8a, 0xb5603a]), R), { m: "lack", n: 12 }); for (let q = 0; q < 4; q++) { const s = gruppe(g, [x + 0.15 + R.b(-0.02, 0.02), yp + 0.05, -0.14 + R.b(-0.02, 0.02)]); s.rotation.set(R.b(-0.2, 0.2), 0, R.b(-0.2, 0.2)); Z(s, [0.005, 0.005, R.b(0.2, 0.26), 5], [0, 0, 0], R.w([0xc8935a, 0xc4c8ce, 0x2c3038])); if (q < 2) K(s, [0.04, 0.05, 0.008], [0, 0.2, 0], 0xc8935a, { m: "holz" }); } }
      else if (art === 2) schale(g, R, [x, yp + 0.04, 0.02]);
      else { for (let q = 0; q < 3; q++) D(g, [[0.035, 0], [0.04, 0.14 + q * 0.03], [0.03, 0.15 + q * 0.03], [0.001, 0.15 + q * 0.03]], [x - 0.14 + q * 0.11, yp + 0.04, -0.2], ton(R.w([0xf4f1ea, 0xd9c9a0, 0x8fae8a, 0xe6b8a0]), R), { m: "lack", n: 12 }); tasse(g, R, [x + 0.05, yp + 0.04, 0.08]); } } }, GROSS),
  kuehlschrank: teil("Kühlschrank", "Kühl-Gefrier-Kombination mit zwei Türen, Griffen, Füßen, Magneten und Zetteln.", (g, R, o) => {
    const f = ton(o.farbe ?? R.w([0xf4f1ea, 0xc4c8ce, 0xbcd4e0, 0xe6b8a0, 0xc9d8b4, 0xd8322a, 0x3a3f4a]), R, 0.02), b = 0.62, h = 1.82, t = 0.6, zf = t / 2, stahl = 0xc8ced6, oben = R.ja(0.6), hk = 0.5, m = "lack";
    for (const vx of [-1, 1]) for (const vz of [-1, 1]) Z(g, [0.02, 0.02, 0.03, 8], [vx * (b / 2 - 0.06), 0, vz * (t / 2 - 0.06)], 0x24282e); K(g, [b, h - 0.03, t], [0, 0.03, 0], hell(f, -0.08), { m, rund: 0.02 });
    const y1 = oben ? h - hk - 0.01 : 0.04 + hk + 0.01, T1 = [0.04, y1 - 0.045], T2 = [y1 + 0.005, h - y1 - 0.015];
    for (const [y, dh] of [T1, T2]) { K(g, [b - 0.006, dh, 0.045], [0, y, zf + 0.0225], f, { m, rund: 0.018 }); const lang = Math.min(0.5, dh * 0.5), gy = dh > 0.8 ? (oben ? y + dh - 0.12 - lang : y + 0.12) : (oben ? y + 0.08 : y + dh - 0.08 - lang); RO(g, [[-b / 2 + 0.06, gy, zf + 0.045], [-b / 2 + 0.06, gy, zf + 0.085], [-b / 2 + 0.06, gy + lang, zf + 0.085], [-b / 2 + 0.06, gy + lang, zf + 0.045]], () => 0.011, stahl, { m: "chrom", n: 6 }); }
    const [my, mh] = T1[1] > T2[1] ? T1 : T2; for (let i = 0, n = R.i(3, 6); i < n; i++) { const px = R.b(-0.05, b / 2 - 0.1), py = my + mh * R.b(0.45, 0.9); if (R.ja(0.5)) { const s = gruppe(g, [px, py, zf + 0.046]); s.rotation.z = R.b(-0.15, 0.15); K(s, [0.09, 0.11, 0.001], [0, -0.1, 0], R.w([0xfaf6e8, 0xf6e27a, 0xa8d8f0]), { schatten: false }); Z(s, [0.014, 0.014, 0.008, 10], [0, 0, 0.004], R.w([0xd8322a, 0x2f5f8a, 0xf2c81e]), { achse: "z", m: "lack" }); } else K(g, [0.035, 0.035, 0.008], [px, py, zf + 0.049], R.w([0xd8322a, 0x2f5f8a, 0xf2c81e, 0x2f6b4a, 0xe86aa8]), { m: "lack", rund: 0.003 }); }
    if (R.ja(0.5)) { const yt = topf(g, R, [0.1, h, -0.05], 0.6); for (let k = 0; k < 7; k++) KU(g, R.b(0.04, 0.06), [0.1 + R.b(-0.06, 0.06), yt + R.b(0.02, 0.12), -0.05 + R.b(-0.05, 0.05)], ton(0x4f9a3c, R, 0.06), { n: 7, n2: 5 }); } else K(g, [0.32, 0.12, 0.24], [0, h, 0], ton(R.w([0xb98a52, 0xd9c9a0]), R), { m: "stoff", rund: 0.012 }); }, GROSS),
  muelleimer: teil("Mülleimer", "Treteimer mit Deckel und Pedal oder je Saat offener Papierkorb aus Gitter mit Papierknäueln.", (g, R, o) => {
    const art = o.art ?? R.w(["tret", "tret", "papier"]), f = ton(o.farbe ?? R.w([0xc4c8ce, 0xf4f1ea, 0x2c3038, 0xd8322a, 0x5f8a8a]), R, 0.02);
    if (art === "papier") { const S = new Sammlung(), c = farbe(0x3a3f4a), nn = 18; for (let i = 0; i < nn; i++) { const a0 = i / nn * TAU, a1 = (i + 0.35) / nn * TAU, p = (a, r, y) => new V3(Math.cos(a) * r, y, Math.sin(a) * r), nr = new V3(Math.cos(a0), 0, Math.sin(a0)); S.tri(p(a0, 0.11, 0.01), p(a1, 0.11, 0.01), p(a1, 0.145, 0.33), nr, nr, nr, c, c, c, true); S.tri(p(a0, 0.11, 0.01), p(a1, 0.145, 0.33), p(a0, 0.145, 0.33), nr, nr, nr, c, c, c, true); }
      M(g, S.geo(), null, { m: "blatt" }); Z(g, [0.112, 0.112, 0.012, 18], [0, 0, 0], 0x3a3f4a); M(g, new THREE.TorusGeometry(0.146, 0.007, 6, 20), 0x3a3f4a, { pos: [0, 0.33, 0], dreh: [PI / 2, 0, 0] }); M(g, new THREE.TorusGeometry(0.128, 0.005, 6, 20), 0x3a3f4a, { pos: [0, 0.17, 0], dreh: [PI / 2, 0, 0] });
      for (let i = 0, n = R.i(3, 5); i < n; i++) M(g, faerbe(klumpen(R.b(0.04, 0.055), R.i(1, 9999), { fein: 1, kraft: 0.3, kantig: true }), 0xf6f2e8), null, { pos: [R.b(-0.05, 0.05), 0.06 + i * 0.055, R.b(-0.05, 0.05)] }); return; }
    D(g, [[0.125, 0], [0.135, 0.015], [0.14, 0.36], [0.143, 0.36], [0.143, 0.375]], [0, 0, 0], f, { m: "lack", n: 20 }); Z(g, [0.137, 0.137, 0.02, 20], [0, 0, 0], 0x24282e); D(g, [[0.146, 0], [0.146, 0.02], [0.1, 0.055], [0.001, 0.065]], [0, 0.375, 0], hell(f, -0.1), { m: "lack", n: 20 });
    K(g, [0.1, 0.012, 0.07], [0, 0.012, 0.16], 0x24282e, { rund: 0.004, dreh: [0.2, 0, 0] }); K(g, [0.05, 0.03, 0.03], [0, 0.36, -0.145], 0x24282e); }, KLEINM),
};
const MOEBEL_T = (() => { const A = MOEBEL_A, Bm = MOEBEL_B; return { sofa: A.sofa, sessel: A.sessel, stuhl: A.stuhl, hocker: A.hocker, tisch: A.tisch, couchtisch: A.couchtisch, bett: A.bett, nachttisch: A.nachttisch, kleiderschrank: A.kleiderschrank, kommode: A.kommode, buecherregal: A.buecherregal,
  schreibtisch: A.schreibtisch, buerostuhl: A.buerostuhl, aktenschrank: A.aktenschrank, fernseher: Bm.fernseher, stehlampe: Bm.stehlampe, deckenlampe: Bm.deckenlampe, teppich: Bm.teppich, bild: Bm.bild, uhr: Bm.uhr, spiegel: Bm.spiegel, pinnwand: Bm.pinnwand, vorhang: Bm.vorhang, heizung: Bm.heizung,
  pflanze: Bm.pflanze, kuechenzeile: Bm.kuechenzeile, kuehlschrank: Bm.kuehlschrank, muelleimer: Bm.muelleimer }; })();

// ================================================================== ZIMMER (innen, nach vorn offen)
// Ursprung = Mitte des Fußbodens. Die Rückwand steht bei z = -tiefe / 2, die offene Seite zeigt nach +Z zur Kamera. Wände und Decke werfen keinen Schatten.
const WANDI = [0xf2ead8, 0xe6eef0, 0xf0e0c8, 0xdfe8d8, 0xf2dcd0, 0xe4e0ec, 0xf6f2ea, 0xcfe0e6, 0xf0d8a8];
const BODENI = { dielen: ["bretter", 0xc8935a], parkett: ["bretter", 0x9a6a3c], fliesen: ["fliesen", 0xe6e2d8], teppich: ["stoff", 0x8a94a8], stein: ["platten", 0xc6c3bc] };
/**
 * Hülle eines Zimmers: Boden, Rückwand, zwei Seitenwände, Fußleisten, Fenster, Türen, wahlweise Decke.
 *   breite, tiefe, hoehe · wand (Farbe) · boden "dielen" | "parkett" | "fliesen" | "teppich" | "stein" · bodenFarbe · decke (ja/nein) · vor = Boden und Decke so weit nach vorn verlängern
 *   fenster [{ wand: "hinten" | "links" | "rechts", x = Platz längs der Wand (bei den Seiten der z-Wert), b, h, y }] · tueren [{ wand, x, b, h, offen (Winkel), seite, farbe, art }]
 */
function zimmerHuelle(g, R, o = {}) {
  const b = o.breite ?? 5, t = o.tiefe ?? 4, h = o.hoehe ?? 2.7, d = 0.14, wf = ton(o.wand ?? R.w(WANDI), R, 0.012, 0.02, 0.005), [bm, bf0] = BODENI[o.boden ?? "dielen"] || BODENI.dielen, bf = ton(o.bodenFarbe ?? bf0, R, 0.015), vor = o.vor ?? 0, lf = o.leiste ?? WEISS;
  const fen = o.fenster ?? [{ wand: "hinten", x: 0 }], tue = o.tueren ?? [{ wand: "rechts", x: t / 2 - 0.8 }], teile = (g.userData.teile ||= {}); let nT = 0;
  g.userData.raum = { breite: b, tiefe: t, hoehe: h };
  K(g, [b + d * 2, 0.12, t + d + vor], [0, -0.12, -d / 2 + vor / 2], bf, { m: bm, schatten: false });
  if (o.decke) K(g, [b + d * 2, 0.1, t + d + vor], [0, h, -d / 2 + vor / 2], null, { m: "decke", schatten: false });
  const W = { hinten: [[0, 0, -t / 2], 0, b + d * 2, b], links: [[-b / 2, 0, 0], PI / 2, t, t], rechts: [[b / 2, 0, 0], -PI / 2, t, t] }, lx = (wand, u) => (wand === "links" ? -u : u);
  for (const [name, [pos, dreh, bw, innen]] of Object.entries(W)) {
    const s = gruppe(g, pos, dreh), F = fen.filter((f) => (f.wand ?? "hinten") === name).map((f) => ({ x: lx(name, f.x ?? 0), y: f.y ?? 0.95, b: f.b ?? 1.3, h: f.h ?? 1.3 })), T = tue.filter((q) => (q.wand ?? "rechts") === name).map((q) => ({ ...q, x: lx(name, q.x ?? 0), b: q.b ?? 0.95, h: q.h ?? 2.1 })).sort((p, q) => p.x - q.x);
    M(s, wandGeo(bw, h, d, { loecher: F, tueren: T }), wf, { m: "putz", schatten: false });
    for (const f of F) fenster(s, [f.x, f.y, 0], 0, { b: f.b, h: f.h, glas: "ausblick", tief: 0.09, nx: f.b > 1 ? 1 : 0, ny: 1, fasche: lf });
    let x0 = -innen / 2; const leiste = (xa, xb) => { if (xb - xa > 0.03) K(s, [xb - xa, 0.09, 0.016], [(xa + xb) / 2, 0, 0.008], lf, { m: "glatt", schatten: false }); };
    for (const q of T) { const seite = q.seite ?? 1, tr = tuer(s, [q.x, 0, 0], 0, { b: q.b, h: q.h, f: q.farbe ?? 0xf0ece2, art: q.art ?? "kassette", seite, griff: 0xc8ced6, fasche: lf, R, tief: 0.1, flur: 0.8 }); tr.blatt.rotation.y = -seite * (q.offen ?? 0); teile[nT ? "tuer" + (nT + 1) : "tuer"] = tr.blatt; nT++;
      for (const vx of [-1, 1]) K(s, [0.04, q.h + 0.045, 0.83], [q.x + vx * (q.b / 2 - 0.045), 0, -0.555], wf, { m: "putz", schatten: false }); K(s, [q.b - 0.05, 0.04, 0.83], [q.x, q.h + 0.005, -0.555], wf, { m: "putz", schatten: false }); K(s, [q.b - 0.05, q.h + 0.045, 0.04], [q.x, 0, -0.955], wf, { m: "putz", schatten: false });
      const sx = q.x + seite * (q.b / 2 + 0.24); K(s, [0.085, 0.085, 0.01], [sx, 1.05, 0.005], 0xf4f1ea, { m: "glatt", schatten: false }); K(s, [0.05, 0.055, 0.006], [sx, 1.065, 0.012], 0xfaf8f2, { m: "lack", schatten: false });
      leiste(x0, q.x - q.b / 2 - 0.1); x0 = q.x + q.b / 2 + 0.1; }
    leiste(x0, innen / 2);
    if (name === "hinten") { K(s, [0.085, 0.085, 0.01], [innen / 2 - 0.45, 0.28, 0.005], 0xf4f1ea, { m: "glatt", schatten: false }); for (const vx of [-1, 1]) Z(s, [0.006, 0.006, 0.004, 6], [innen / 2 - 0.45 + vx * 0.012, 0.3225, 0.011], 0x24282e, { achse: "z", schatten: false }); }
  }
  return g.userData.raum;
}
/**
 * Stellt ein Teil in ein Zimmer. wand "hinten" | "links" | "rechts": mit dem Rücken an diese Wand, u = Platz längs der Wand (x bei hinten, z bei den Seiten).
 * wand "frei": Ort [u, z] im Raum, dreh = Drehung um die Hochachse. merk = Name unter zimmer.userData.teile.
 */
export function stelle(g, pfad, opt = {}, wand = "hinten", u = 0, { ab = null, y = 0, z = 0, dreh = 0, merk = null } = {}) {
  const { breite: b, tiefe: t } = g.userData.raum, T = setze(g, pfad, opt, [0, y, 0], 0, merk), box = new THREE.Box3().setFromObject(T), hinten = -box.min.z + (ab ?? (box.min.z > -0.005 ? 0.002 : 0.02));
  if (wand === "hinten") T.position.set(u, y, -t / 2 + hinten); else if (wand === "links") { T.position.set(-b / 2 + hinten, y, u); T.rotation.y = PI / 2; } else if (wand === "rechts") { T.position.set(b / 2 - hinten, y, u); T.rotation.y = -PI / 2; } else { T.position.set(u, y, z); T.rotation.y = dreh; }
  return T;
}
const ZIMMER_AN = (fx, fz) => ({ ansicht: { boden: "keiner", fest: true, figur: [fx, 0, fz], hoch: 0.34, schwenk: 0.5 } });
const ZIMMER_T = {
  leer: teil("Leeres Zimmer", "Boden, Rückwand, zwei Seitenwände, Fußleisten, Fenster mit Ausblick, Tür mit beweglichem Blatt, Lichtschalter, Steckdose. Angaben: breite, tiefe, hoehe, wand, boden, decke, fenster, tueren.", (g, R, o) => { zimmerHuelle(g, R, o); }, ZIMMER_AN(0, 0.3)),
  wohnzimmer: teil("Wohnzimmer", "Fertig eingerichtet: Sofa, Sessel, Couchtisch auf Teppich, Fernseher, Bücherregal, Stehlampe, Bilder, Vorhang, Heizkörper, Pflanze, Uhr, Deckenlampe. Die Möbel bleiben einzeln greifbar (<code>userData.teile</code>).", (g, R, o) => {
    const b = o.breite ?? 5.2, t = o.tiefe ?? 4.2, s = () => R.i(1, 99999); zimmerHuelle(g, R, { ...o, breite: b, tiefe: t, fenster: [{ wand: "links", x: -0.3, b: 1.5 }], tueren: [{ wand: "rechts", x: t / 2 - 0.75, offen: o.tuerOffen ?? 0 }] }); const h = g.userData.raum.hoehe;
    stelle(g, "moebel.teppich", { saat: s(), breite: 2.8, tiefe: 1.9 }, "frei", -0.6, { z: -0.45 }); stelle(g, "moebel.sofa", { saat: s(), sitze: 3 }, "hinten", -0.6, { merk: "sofa", ab: 0.12 }); stelle(g, "moebel.couchtisch", { saat: s() }, "frei", -0.6, { z: -0.5, merk: "couchtisch" });
    stelle(g, "moebel.sessel", { saat: s(), hocker: false }, "frei", -2.0, { z: 0.45, dreh: PI / 2 + 0.3, merk: "sessel" }); stelle(g, "moebel.fernseher", { saat: s(), breite: 1.6 }, "rechts", -0.55, { merk: "fernseher" });
    stelle(g, "moebel.buecherregal", { saat: s(), breite: 1.0, hoehe: 1.9 }, "hinten", 1.95, { merk: "regal" }); stelle(g, "moebel.stehlampe", { saat: s(), bogen: false }, "frei", 1.05, { z: -t / 2 + 0.3, merk: "stehlampe" }); stelle(g, "moebel.pflanze", { saat: s(), groesse: 1.2 }, "frei", -2.25, { z: -t / 2 + 0.4 });
    stelle(g, "moebel.bild", { saat: s(), breite: 0.75, hoehe: 0.55, y: 1.62 }, "hinten", -1.15); stelle(g, "moebel.bild", { saat: s(), breite: 0.5, hoehe: 0.65, y: 1.62 }, "hinten", -0.25); stelle(g, "moebel.bild", { saat: s(), breite: 0.4, hoehe: 0.4, y: 1.7 }, "hinten", 0.42);
    stelle(g, "moebel.vorhang", { saat: s(), breite: 2.0 }, "links", -0.3); stelle(g, "moebel.heizung", { saat: s(), breite: 0.85 }, "links", -0.3); stelle(g, "moebel.uhr", { saat: s(), y: 2.05 }, "rechts", -0.55); stelle(g, "moebel.deckenlampe", { saat: s(), hoehe: h }, "frei", -0.6, { z: -0.3, merk: "deckenlampe" }); }, ZIMMER_AN(0.9, 0.6)),
  kueche: teil("Küche", "Fertig eingerichtet: Küchenzeile mit Herd und Spüle, Kühlschrank, Esstisch mit vier Stühlen, Mülleimer, Uhr, Bild, kurzer Vorhang, Pflanze, Deckenlampe über dem Tisch. Fliesenboden.", (g, R, o) => {
    const b = o.breite ?? 4.4, t = o.tiefe ?? 3.6, s = () => R.i(1, 99999), tx = 0.55, tz = 0.5; zimmerHuelle(g, R, { ...o, breite: b, tiefe: t, boden: o.boden ?? "fliesen", fenster: [{ wand: "links", x: 0.1, b: 1.2, h: 1.1, y: 1.05 }], tueren: [{ wand: "rechts", x: t / 2 - 0.75, offen: o.tuerOffen ?? 0 }] }); const h = g.userData.raum.hoehe;
    stelle(g, "moebel.kuechenzeile", { saat: s(), laenge: 2.4 }, "hinten", -0.8, { merk: "kuechenzeile", ab: 0.002 }); stelle(g, "moebel.kuehlschrank", { saat: s() }, "hinten", 0.76, { merk: "kuehlschrank" }); stelle(g, "moebel.muelleimer", { saat: s(), art: "tret" }, "hinten", 1.4); stelle(g, "moebel.uhr", { saat: s(), y: 2.05 }, "hinten", 1.6);
    const stuhlSaat = s(), holz = R.w(HOLZF); stelle(g, "moebel.tisch", { saat: s(), laenge: 1.3, tiefe: 0.8, rund: false, farbe: holz }, "frei", tx, { z: tz, merk: "tisch" });
    [[0, -0.6, 0], [0, 0.6, PI], [-0.92, 0, PI / 2], [0.92, 0, -PI / 2]].forEach(([dx, dz, dr], i) => stelle(g, "moebel.stuhl", { saat: stuhlSaat, farbe: holz }, "frei", tx + dx, { z: tz + dz, dreh: dr + R.b(-0.12, 0.12), merk: "stuhl" + (i + 1) }));
    stelle(g, "moebel.deckenlampe", { saat: s(), hoehe: h, laenge: 0.9 }, "frei", tx, { z: tz, merk: "deckenlampe" }); stelle(g, "moebel.pflanze", { saat: s() }, "frei", -b / 2 + 0.4, { z: 1.35 }); stelle(g, "moebel.bild", { saat: s(), breite: 0.6, hoehe: 0.45 }, "rechts", -0.7); stelle(g, "moebel.vorhang", { saat: s(), breite: 1.6, lang: 1.5, hoehe: 2.3, offen: 0.85 }, "links", 0.1); }, ZIMMER_AN(-0.9, 0.9)),
  schlafzimmer: teil("Schlafzimmer", "Fertig eingerichtet: Doppelbett mit zwei Nachttischen und Lampen, Kleiderschrank, Kommode, Standspiegel, Teppich, Bild, Vorhang, Heizkörper, Pflanze, Deckenlampe.", (g, R, o) => {
    const b = o.breite ?? 4.6, t = o.tiefe ?? 3.9, s = () => R.i(1, 99999), holz = R.w(HOLZF); zimmerHuelle(g, R, { ...o, breite: b, tiefe: t, boden: o.boden ?? R.w(["dielen", "parkett", "teppich"]), fenster: [{ wand: "links", x: -0.45, b: 1.3 }], tueren: [{ wand: "rechts", x: t / 2 - 0.7, offen: o.tuerOffen ?? 0 }] }); const h = g.userData.raum.hoehe;
    stelle(g, "moebel.teppich", { saat: s(), breite: 2.4, tiefe: 1.4 }, "frei", -0.35, { z: 0.75 }); stelle(g, "moebel.bett", { saat: s(), breite: 1.6, farbe: holz }, "hinten", -0.35, { merk: "bett" });
    const ns = s(); stelle(g, "moebel.nachttisch", { saat: ns, farbe: holz }, "hinten", -1.5, { merk: "nachttisch" }); stelle(g, "moebel.nachttisch", { saat: ns + 1, farbe: holz }, "hinten", 0.8, { merk: "nachttisch2" });
    stelle(g, "moebel.kleiderschrank", { saat: s(), breite: 1.5 }, "rechts", -0.95, { merk: "schrank" }); stelle(g, "moebel.kommode", { saat: s(), farbe: holz }, "links", 1.15, { merk: "kommode" }); stelle(g, "moebel.spiegel", { saat: s() }, "rechts", 0.25);
    stelle(g, "moebel.bild", { saat: s(), breite: 0.95, hoehe: 0.5, y: 1.72 }, "hinten", -0.35); stelle(g, "moebel.vorhang", { saat: s(), breite: 1.8 }, "links", -0.45); stelle(g, "moebel.heizung", { saat: s(), breite: 0.8 }, "links", -0.45); stelle(g, "moebel.pflanze", { saat: s(), groesse: 0.8 }, "frei", -b / 2 + 0.33, { z: -t / 2 + 0.33 });
    stelle(g, "moebel.deckenlampe", { saat: s(), hoehe: h, laenge: 0.5 }, "frei", -0.35, { z: 0.1, merk: "deckenlampe" }); }, ZIMMER_AN(0.9, 0.9)),
  buero: teil("Büro", "Fertig eingerichtet: Schreibtisch mit Bildschirm und Bürostuhl, Aktenschrank, Bücherregal, Pinnwand, Papierkorb, Stehlampe, Teppich, Uhr, Bild, Vorhang, Heizkörper, Pflanze, Deckenlampe.", (g, R, o) => {
    const b = o.breite ?? 4.4, t = o.tiefe ?? 3.6, s = () => R.i(1, 99999); zimmerHuelle(g, R, { ...o, breite: b, tiefe: t, boden: o.boden ?? R.w(["parkett", "teppich", "dielen"]), fenster: [{ wand: "links", x: -0.3, b: 1.3 }], tueren: [{ wand: "rechts", x: t / 2 - 0.75, offen: o.tuerOffen ?? 0 }] }); const h = g.userData.raum.hoehe;
    stelle(g, "moebel.teppich", { saat: s(), breite: 2.3, tiefe: 1.5 }, "frei", -0.5, { z: 0.1 }); stelle(g, "moebel.schreibtisch", { saat: s(), laenge: 1.5 }, "hinten", -0.75, { merk: "schreibtisch" }); stelle(g, "moebel.buerostuhl", { saat: s() }, "frei", -0.7, { z: -t / 2 + 1.2, dreh: PI + 0.35, merk: "stuhl" });
    stelle(g, "moebel.pinnwand", { saat: s(), breite: 1.0, y: 1.78 }, "hinten", -0.75); stelle(g, "moebel.aktenschrank", { saat: s() }, "hinten", 0.5, { merk: "aktenschrank" }); stelle(g, "moebel.buecherregal", { saat: s(), breite: 1.0, hoehe: 1.9 }, "hinten", 1.45, { merk: "regal" }); stelle(g, "moebel.uhr", { saat: s(), y: 2.1 }, "hinten", 0.5);
    stelle(g, "moebel.muelleimer", { saat: s(), art: "papier" }, "frei", -1.85, { z: -t / 2 + 0.3 }); stelle(g, "moebel.stehlampe", { saat: s() }, "frei", b / 2 - 0.4, { z: -t / 2 + 0.45, dreh: PI, merk: "stehlampe" }); stelle(g, "moebel.pflanze", { saat: s(), groesse: 1.15 }, "frei", b / 2 - 0.42, { z: -0.25 });
    stelle(g, "moebel.bild", { saat: s(), breite: 0.6, hoehe: 0.6 }, "rechts", -0.9); stelle(g, "moebel.vorhang", { saat: s(), breite: 1.8 }, "links", -0.3); stelle(g, "moebel.heizung", { saat: s(), breite: 0.8 }, "links", -0.3); stelle(g, "moebel.deckenlampe", { saat: s(), hoehe: h }, "frei", -0.2, { z: 0, merk: "deckenlampe" }); }, ZIMMER_AN(0.6, 0.7)),
};

// ================================================================== DRAUSSEN
const DR_GROSS = { ansicht: { boden: "gras", figur: true } }, DR_PFL = { ansicht: { boden: "pflaster", figur: true } };
function latte(g, x, z, w, h, f, spitz = true, d = 0.02) { M(g, formGeo(spitz ? [[-w / 2, 0], [w / 2, 0], [w / 2, h - w * 0.6], [0, h], [-w / 2, h - w * 0.6]] : [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], d), f, { m: "holz", pos: [x, 0.04, z - d / 2], uv: "laengs" }); }
function pfosten(g, x, h, f, kappe = true, w = 0.09) { K(g, [w, h, w], [x, 0, 0], f, { m: "holz" }); if (kappe) D(g, [[w * 0.8, 0], [w * 0.8, 0.012], [0.001, 0.05]], [x, h, 0], hell(f, -0.1), { n: 4, dreh: [0, PI / 4, 0] }); }
/** Zaunfeld zwischen x0 und x1 in der Art des Zauns. */
function zaunFeld(g, R, art, x0, x1, h, f) {
  const L = x1 - x0, mx = (x0 + x1) / 2;
  if (art === "latten") { for (const y of [0.22, h - 0.25]) K(g, [L, 0.07, 0.03], [mx, y, -0.025], hell(f, -0.08), { m: "holz" }); for (let i = 0, n = Math.max(1, Math.round(L / 0.125)); i < n; i++) latte(g, x0 + L * (i + 0.5) / n, 0.01, 0.075, h - 0.04 + R.b(-0.006, 0.006), ton(f, R, 0.03, 0.02)); }
  else if (art === "jaeger") { K(g, [L, 0.06, 0.03], [mx, 0.1, 0], hell(f, -0.08), { m: "holz" }); K(g, [L, 0.06, 0.03], [mx, h - 0.14, 0], hell(f, -0.08), { m: "holz" }); const n = Math.max(2, Math.round(L / 0.24)), hh = h - 0.2, lang = Math.hypot(L / n * 2, hh);
    for (let i = -1; i < n; i++) for (const vz of [-1, 1]) { const xa = x0 + L * (i + (vz > 0 ? 0 : 2)) / n, xb = x0 + L * (i + (vz > 0 ? 2 : 0)) / n, ka = klemme(xa, x0, x1), kb = klemme(xb, x0, x1), ya = 0.12 + hh * 0 + (ka - xa) / (xb - xa) * hh, yb = 0.12 + (kb - xa) / (xb - xa) * hh; if (Math.abs(kb - ka) < 0.02) continue;
        RO(g, [[ka, ya, vz * 0.02], [kb, yb, vz * 0.02]], () => 0.016, ton(f, R, 0.03, 0.02), { m: "holz", n: 5, kappe: false }); } }
  else if (art === "bretter") { for (const y of [0.3, h - 0.3]) K(g, [L, 0.08, 0.035], [mx, y, -0.03], hell(f, -0.1), { m: "holz" }); for (let i = 0, n = Math.max(1, Math.round(L / 0.15)); i < n; i++) latte(g, x0 + L * (i + 0.5) / n, 0.01, L / n - 0.008, h - 0.06 + R.b(-0.01, 0.01), ton(f, R, 0.035, 0.03), false, 0.022); K(g, [L, 0.035, 0.09], [mx, h - 0.02, 0], hell(f, -0.12), { m: "holz" }); }
  else { for (const y of [0.16, h - 0.2]) K(g, [L, 0.03, 0.03], [mx, y, 0], f, { m: "metall" }); for (let i = 0, n = Math.max(1, Math.round(L / 0.12)); i < n; i++) { const x = x0 + L * (i + 0.5) / n; Z(g, [0.009, 0.009, h - 0.08, 6], [x, 0.06, 0], f, { m: "metall" }); D(g, [[0.001, 0], [0.022, 0.03], [0.001, 0.1]], [x, h - 0.03, 0], f, { m: "metall", n: 4 }); if (i % 2 === 0 && i + 1 < n) M(g, new THREE.TorusGeometry(0.04, 0.006, 5, 12), f, { m: "metall", pos: [x + L / n / 2, h - 0.3, 0] }); } }
}
const ZAUNF = { latten: [0xf4f1ea, 0xe8dcc6, 0x8fae8a, 0xb98a52], jaeger: [0x8a5a34, 0x9a6a3c, 0x6f4a2c], bretter: [0x9a6a3c, 0x7a5232, 0xb98a52, 0x6a7a6a], metall: [0x24282e, 0x2f3a34, 0x3a3f4a] };
const DRAUSSEN_T = {
  zaun: teil("Zaunstück", "Zaun (laenge, hoehe) in vier Arten je Saat oder nach art: Latten mit Spitzen, Jägerzaun, hoher Bretterzaun, Eisenzaun mit Spitzen. Pfosten alle 1,5 bis 2 m. Läuft längs x.", (g, R, o) => {
    const art = o.art ?? R.w(["latten", "latten", "jaeger", "bretter", "metall"]), L = o.laenge ?? 3, h = o.hoehe ?? (art === "bretter" ? 1.7 : art === "metall" ? 1.25 : 1.0), f = ton(o.farbe ?? R.w(ZAUNF[art]), R), n = Math.max(1, Math.round(L / (art === "bretter" ? 1.9 : 1.6)));
    for (let i = 0; i <= n; i++) { const x = -L / 2 + L * i / n; if (art === "metall") { K(g, [0.06, h + 0.1, 0.06], [x, 0, 0], f, { m: "metall" }); KU(g, 0.05, [x, h + 0.14, 0], f, { m: "metall", n: 8, n2: 6 }); } else pfosten(g, x, h + 0.1, hell(f, -0.06)); if (i < n) zaunFeld(g, R, art, x + 0.045, -L / 2 + L * (i + 1) / n - 0.045, h, f); }
    g.userData.art = art; }, DR_GROSS),
  gartentor: teil("Gartentor", "Tor zwischen zwei Pfosten, passend zum Zaun (art, hoehe, breite). Der Flügel hängt an Bändern, hat Riegel und Querstrebe und bleibt beweglich: <code>userData.teile.tor</code>.", (g, R, o) => {
    const art = o.art ?? R.w(["latten", "bretter", "metall"]), b = o.breite ?? 1.0, h = o.hoehe ?? (art === "bretter" ? 1.7 : art === "metall" ? 1.25 : 1.0), f = ton(o.farbe ?? R.w(ZAUNF[art]), R), me = art === "metall";
    for (const vx of [-1, 1]) { if (me) { K(g, [0.08, h + 0.15, 0.08], [vx * (b / 2 + 0.04), 0, 0], f, { m: "metall" }); KU(g, 0.06, [vx * (b / 2 + 0.04), h + 0.2, 0], f, { m: "metall", n: 8, n2: 6 }); } else pfosten(g, vx * (b / 2 + 0.055), h + 0.18, hell(f, -0.06), true, 0.11); }
    const T = gruppe(g, [-b / 2 + 0.01, 0, 0], 0, true); zaunFeld(T, R, art === "jaeger" ? "latten" : art, 0.01, b - 0.03, h, f); if (!me) { const dl = Math.hypot(b - 0.1, h - 0.5); M(T, new THREE.BoxGeometry(dl, 0.06, 0.028), hell(f, -0.08), { m: "holz", pos: [b / 2, h / 2, -0.026], dreh: [0, 0, Math.atan2(h - 0.5, b - 0.1)] }); }
    for (const y of [0.24, h - 0.24]) K(T, [0.16, 0.04, 0.012], [0.07, y - 0.02, 0.03], EISEN, { m: "metall" }); K(T, [0.12, 0.03, 0.02], [b - 0.08, h * 0.62, 0.035], EISEN, { m: "metall" }); KU(T, 0.02, [b - 0.13, h * 0.62 + 0.015, 0.055], EISEN, { m: "metall", n: 8, n2: 6 });
    T.rotation.y = -(o.offen ?? 0); g.userData.teile = { tor: T }; }, DR_GROSS),
  bank: teil("Bank", "Parkbank mit Holzlatten auf zwei Seitenteilen, Sitz auf 0,4 m, geneigte Lehne, Armlehnen. Plätze in <code>userData.sitz</code>.", (g, R, o) => {
    const L = o.laenge ?? R.b(1.5, 1.8), holz = ton(o.farbe ?? R.w([0x9a6a3c, 0x7a5232, 0xb98a52, 0x3f6f4a, 0x8a2f2a]), R), ef = ton(R.w([0x24282e, 0x2f3a34, 0x3a3f4a]), R), stein = R.ja(0.25), Mm = { m: "metall" };
    for (const vx of [-1, 1]) { const x = vx * (L / 2 - 0.14); if (stein) { K(g, [0.1, 0.36, 0.5], [x, 0, 0], 0xb9b5ad, { m: "stein" }); K(g, [0.1, 0.5, 0.09], [x, 0.36, -0.22], 0xb9b5ad, { m: "stein", dreh: [-0.2, 0, 0] }); }
      else { RO(g, [[x, 0, 0.24], [x, 0.3, 0.2], [x, 0.37, 0.16], [x, 0.37, -0.12], [x, 0.5, -0.2], [x, 0.86, -0.29]], () => 0.022, ef, { ...Mm, n: 6 }); RO(g, [[x, 0, -0.26], [x, 0.36, -0.14]], () => 0.022, ef, { ...Mm, n: 6 }); RO(g, [[x, 0.37, 0.2], [x, 0.58, 0.22], [x, 0.62, 0.16], [x, 0.62, -0.2]], () => 0.018, ef, { ...Mm, n: 6 }); K(g, [0.07, 0.03, 0.3], [x, 0.63, -0.03], holz, { m: "holz", rund: 0.01 }); K(g, [0.1, 0.012, 0.08], [x, 0, 0.24], ef, Mm); K(g, [0.1, 0.012, 0.08], [x, 0, -0.26], ef, Mm); } }
    for (let i = 0; i < 4; i++) K(g, [L, 0.03, 0.085], [0, 0.37, 0.17 - i * 0.1], ton(holz, R, 0.025, 0.02), { m: "holz", rund: 0.008 });
    const s = gruppe(g, [0, 0.42, -0.2]); s.rotation.x = -0.24; for (let i = 0; i < 3; i++) K(s, [L, 0.085, 0.03], [0, 0.06 + i * 0.125, 0], ton(holz, R, 0.025, 0.02), { m: "holz", rund: 0.008 });
    g.userData.sitz = [[-L / 4, 0.4, 0.14], [L / 4, 0.4, 0.14]]; }, DR_PFL),
  laterne: teil("Straßenlaterne", "Laterne mit Sockel, Mast und leuchtendem Kopf, je Saat alte Form mit Glaslaterne oder moderner Bogenmast (hoehe). Leuchtet am Abend und wirft Licht.", (g, R, o) => {
    const art = o.art ?? R.w(["alt", "alt", "modern"]), h = o.hoehe ?? (art === "alt" ? 3.4 : 4.6), f = ton(o.farbe ?? R.w([0x24282e, 0x2f3a34, 0x3a4a5a, 0x5a5d66]), R), Mm = { m: "metall" };
    if (art === "alt") { D(g, [[0.17, 0], [0.17, 0.05], [0.11, 0.1], [0.1, 0.5], [0.07, 0.62], [0.085, 0.66], [0.05, 0.74]], [0, 0, 0], f, { ...Mm, n: 12 }); RO(g, [[0, 0.7, 0], [0, h - 0.6, 0]], [0.045, 0.032], f, { ...Mm, n: 10, kappe: false }); for (const y of [1.2, h - 0.75]) D(g, [[0.04, 0], [0.065, 0.03], [0.04, 0.06]], [0, y, 0], f, { ...Mm, n: 10 });
      for (const vx of [-1, 1]) RO(g, [[0, h - 0.85, 0], [vx * 0.28, h - 0.8, 0]], () => 0.014, f, { ...Mm, n: 6 }); const y0 = h - 0.6; D(g, [[0.04, 0], [0.13, 0.06], [0.13, 0.08]], [0, y0, 0], f, { ...Mm, n: 4, dreh: [0, PI / 4, 0] });
      D(g, [[0.12, 0], [0.19, 0.36]], [0, y0 + 0.08, 0], 0xffffff, { m: "glas", n: 4, dreh: [0, PI / 4, 0], schatten: false }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + PI / 4; RO(g, [[Math.cos(a) * 0.12, y0 + 0.08, Math.sin(a) * 0.12], [Math.cos(a) * 0.19, y0 + 0.44, Math.sin(a) * 0.19]], () => 0.009, f, { ...Mm, n: 4 }); }
      D(g, [[0.25, 0], [0.22, 0.03], [0.06, 0.16], [0.05, 0.2], [0.001, 0.26]], [0, y0 + 0.44, 0], f, { ...Mm, n: 4, dreh: [0, PI / 4, 0] }); KU(g, 0.085, [0, y0 + 0.24, 0], null, { m: "leucht", schatten: false, skala: [1, 1.3, 1] }); licht(g, [0, y0 + 0.25, 0], { staerke: o.staerke ?? 22, weite: 14 }); }
    else { D(g, [[0.14, 0], [0.14, 0.03], [0.08, 0.06], [0.075, 0.6], [0.06, 0.64]], [0, 0, 0], f, { ...Mm, n: 12 }); const P = [[0, 0.6, 0]]; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; P.push([0.9 * (1 - Math.cos(a)), h - 0.9 + Math.sin(a) * 0.9, 0]); } P.push([1.25, h, 0]); RO(g, P, (t) => misch(0.055, 0.032, t), f, { ...Mm, n: 10 });
      K(g, [0.6, 0.07, 0.22], [1.5, h - 0.04, 0], f, { ...Mm, rund: 0.03 }); K(g, [0.46, 0.012, 0.15], [1.52, h - 0.048, 0], null, { m: "leucht", schatten: false }); K(g, [0.14, 0.2, 0.02], [0, 1.3, 0.07], 0xc8ced6, Mm); licht(g, [1.5, h - 0.3, 0], { farbe: 0xffe2b0, staerke: o.staerke ?? 36, weite: 17 }); } }, DR_PFL),
  muelltonne: teil("Mülltonne", "Tonne mit Deckel, Griff und zwei Rädern, je Saat in anderer Farbe, oder öffentlicher Abfallkorb am Pfosten (art).", (g, R, o) => {
    const art = o.art ?? R.w(["tonne", "tonne", "korb"]), f = ton(o.farbe ?? R.w([0x3a3f4a, 0x2f6b4a, 0x2f5f8a, 0x6a4a36, 0xd9a441]), R, 0.02);
    if (art === "korb") { Z(g, [0.035, 0.04, 1.05, 8], [0, 0, -0.2], 0x5a5d66, { m: "metall" }); D(g, [[0.15, 0], [0.19, 0.42], [0.2, 0.42], [0.2, 0.45], [0.18, 0.45], [0.14, 0.02], [0.001, 0.02]], [0, 0.5, 0], f, { m: "lack", n: 16 }); for (let i = 0; i < 3; i++) M(g, new THREE.TorusGeometry(0.165 + i * 0.012, 0.006, 5, 18), hell(f, -0.25), { pos: [0, 0.6 + i * 0.11, 0], dreh: [PI / 2, 0, 0], schatten: false });
      D(g, [[0.21, 0], [0.19, 0.03], [0.001, 0.06]], [0, 1.02, 0], hell(f, -0.15), { m: "lack", n: 16 }); for (const vx of [-1, 1]) Z(g, [0.01, 0.01, 0.08, 5], [vx * 0.15, 0.95, 0], 0x5a5d66, { m: "metall" }); K(g, [0.04, 0.06, 0.2], [0, 0.72, -0.12], 0x5a5d66, { m: "metall" }); return; }
    const lf = R.ja(0.4) ? ton(R.w([0xf2c81e, 0x2f5f8a, 0x8a5a34, 0x3a3f4a]), R) : f, b0 = 0.24, b1 = 0.29;
    Z(g, [b1 * Math.SQRT2, b0 * Math.SQRT2, 0.93, 4], [0, 0.07, 0.02], f, { m: "glatt", dreh: [0, PI / 4, 0] }); for (const y of [0.55, 0.85]) Z(g, [(misch(b0, b1, (y - 0.07) / 0.93) + 0.008) * Math.SQRT2, (misch(b0, b1, (y - 0.09) / 0.93) + 0.008) * Math.SQRT2, 0.03, 4], [0, y, 0.02], hell(f, -0.1), { m: "glatt", dreh: [0, PI / 4, 0] });
    { const s = gruppe(g, [0, 1.0, -b1 + 0.01]); s.rotation.x = 0.05; K(s, [b1 * 2 + 0.05, 0.05, b1 * 2 + 0.08], [0, 0, b1 + 0.02], lf, { m: "glatt", rund: 0.02 }); K(s, [b1 * 1.4, 0.03, b1 * 1.2], [0, 0.045, b1 + 0.02], hell(lf, -0.06), { m: "glatt", rund: 0.012 }); }
    Z(g, [0.018, 0.018, b1 * 2 - 0.06, 8], [0, 0.98, -b1 - 0.07], hell(f, -0.2), { achse: "x" }); for (const vx of [-1, 1]) { K(g, [0.03, 0.03, 0.1], [vx * (b1 - 0.05), 0.965, -b1 - 0.03], hell(f, -0.2)); Z(g, [0.1, 0.1, 0.045, 14], [vx * (b0 + 0.035), 0.1, -b0 + 0.02], 0x15171c, { achse: "x" }); Z(g, [0.045, 0.045, 0.05, 10], [vx * (b0 + 0.035), 0.1, -b0 + 0.02], 0x8a9098, { achse: "x" }); }
    Z(g, [0.012, 0.012, b0 * 2, 6], [0, 0.1, -b0 + 0.02], 0x5a5d66, { achse: "x", m: "metall" }); K(g, [0.2, 0.14, 0.004], [0, 0.6, misch(b0, b1, 0.6) + 0.022], hell(f, 0.2), { schatten: false, dreh: [-0.054, 0, 0] }); }, DR_PFL),
  briefkasten: teil("Briefkasten", "Frei stehender Briefkasten: Kasten mit Klappe, Fähnchen und Zeitungsrohr auf einem Holzpfosten oder je Saat eine runde Postsäule mit Einwurf (art).", (g, R, o) => {
    const art = o.art ?? R.w(["pfosten", "pfosten", "saeule"]), f = ton(o.farbe ?? R.w([0xd8322a, 0xf2c81e, 0x2f5f8a, 0x2f6b4a, 0x3a3f4a, 0xf4f1ea]), R, 0.02);
    if (art === "saeule") { D(g, [[0.2, 0], [0.2, 0.08], [0.17, 0.1], [0.17, 1.05], [0.19, 1.07], [0.19, 1.12], [0.15, 1.2], [0.001, 1.26]], [0, 0, 0], f, { m: "lack", n: 18 }); K(g, [0.2, 0.03, 0.02], [0, 0.9, 0.165], 0x15171c); K(g, [0.24, 0.015, 0.05], [0, 0.94, 0.165], hell(f, -0.15), { m: "lack" }); K(g, [0.16, 0.22, 0.008], [0, 0.5, 0.17], 0xf4f1ea, { schatten: false }); for (let i = 0; i < 4; i++) K(g, [0.11, 0.012, 0.004], [0, 0.55 + i * 0.035, 0.176], 0x6a7078, { schatten: false }); Z(g, [0.21, 0.21, 0.03, 18], [0, 0.32, 0], hell(f, -0.2), { m: "lack" }); return; }
    const holz = ton(R.w(HOLZF), R); K(g, [0.09, 1.05, 0.09], [0, 0, 0], holz, { m: "holz" }); M(g, new THREE.BoxGeometry(0.06, 0.34, 0.06), holz, { m: "holz", pos: [0, 0.9, 0.11], dreh: [0.75, 0, 0] });
    const y = 1.05; K(g, [0.2, 0.012, 0.46], [0, y, 0.06], hell(holz, -0.1), { m: "holz" }); K(g, [0.19, 0.13, 0.44], [0, y + 0.012, 0.06], f, { m: "lack" }); Z(g, [0.095, 0.095, 0.44, 14], [0, y + 0.142, 0.06], f, { m: "lack", achse: "z" });
    Z(g, [0.097, 0.097, 0.012, 14], [0, y + 0.142, 0.286], hell(f, -0.15), { m: "lack", achse: "z" }); K(g, [0.192, 0.13, 0.012], [0, y + 0.012, 0.286], hell(f, -0.15), { m: "lack" }); KU(g, 0.014, [0, y + 0.2, 0.296], 0xc8ced6, { m: "metall", n: 6, n2: 4 });
    { const s = gruppe(g, [0.1, y + 0.08, 0.16]); s.rotation.x = o.fahne ?? R.w([0, -PI / 2]); K(s, [0.008, 0.24, 0.02], [0, 0, 0], 0xd8322a, { m: "lack" }); K(s, [0.008, 0.07, 0.09], [0, 0.17, 0.035], 0xd8322a, { m: "lack" }); }
    Z(g, [0.06, 0.06, 0.36, 12], [0, y - 0.075, 0.04], 0x8a9098, { m: "metall", achse: "z", offen: true }); Z(g, [0.035, 0.035, 0.42, 8], [0, y - 0.085, 0.07], 0xf2ecdc, { achse: "z" }); hausnummer(g, [0, y + 0.03, 0.287], R); }, DR_GROSS),
  hydrant: teil("Hydrant", "Hydrant mit Haube, drei Anschlüssen mit Sechskantkappen, Kette und Sockel mit Schrauben, je Saat rot, gelb oder blau.", (g, R, o) => {
    const f = ton(o.farbe ?? R.w([0xd8322a, 0xd8322a, 0xf2c81e, 0x2f5f8a]), R, 0.02), kf = R.ja(0.4) ? ton(R.w([0xc8ced6, 0xf2c81e, 0x2f6b4a]), R) : f, L = { m: "lack" };
    D(g, [[0.16, 0], [0.16, 0.035], [0.1, 0.05], [0.1, 0.12], [0.115, 0.13], [0.115, 0.15], [0.09, 0.17], [0.09, 0.52], [0.11, 0.53], [0.11, 0.56], [0.09, 0.6], [0.05, 0.68], [0.001, 0.7]], [0, 0, 0], f, { ...L, n: 16 }); Z(g, [0.03, 0.03, 0.05, 6], [0, 0.69, 0], kf, L);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; Z(g, [0.012, 0.012, 0.02, 6], [Math.cos(a) * 0.135, 0.035, Math.sin(a) * 0.135], 0x8a9098, { m: "metall" }); }
    for (const [a, r, lang] of [[0, 0.06, 0.26], [PI / 2, 0.045, 0.3], [-PI / 2, 0.045, 0.3]]) { const s = gruppe(g, [0, a ? 0.4 : 0.34, 0], a); Z(s, [r, r, lang / 2, 12], [0, 0, lang / 4], f, { ...L, achse: "z" }); Z(s, [r + 0.012, r + 0.012, 0.035, 12], [0, 0, lang / 2 - 0.01], kf, { ...L, achse: "z" }); Z(s, [r * 0.5, r * 0.5, 0.03, 6], [0, 0, lang / 2 + 0.02], kf, { ...L, achse: "z" }); }
    RO(g, [[0.06, 0.37, 0.14], [0.11, 0.26, 0.11], [0.14, 0.36, 0.03], [0.1, 0.42, 0]], () => 0.005, 0x8a9098, { m: "metall", n: 4 }); }, DR_PFL),
  blumenbeet: teil("Blumenbeet", "Beet (laenge, tiefe) mit Einfassung aus Steinen oder Holz, lockerer Erde, vielen Blumen in zwei bis drei Farben, Blattbüscheln und kleinen Büschen.", (g, R, o) => {
    const L = o.laenge ?? R.b(1.8, 2.6), T = o.tiefe ?? R.b(0.7, 1.0), rand = o.rand ?? R.w(["stein", "holz"]), S = new Sammlung(), farben = [R.w(BLUMEN), R.w(BLUMEN), R.w(BLUMEN)], gf = grasTon(R);
    M(g, verlaufY(rundKasten(L, 0.16, T, 0.07, 2), 0x5a4030, 0x6f5038, -0.08, 0.08), null, { m: "erde", pos: [0, 0.03, 0], schatten: false });
    if (rand === "stein") { const um = 2 * (L + T), n = Math.round(um / 0.17); for (let i = 0; i < n; i++) { let u = i / n * um, x, z; if (u < L) { x = -L / 2 + u; z = T / 2; } else if (u < L + T) { x = L / 2; z = T / 2 - (u - L); } else if (u < 2 * L + T) { x = L / 2 - (u - L - T); z = -T / 2; } else { x = -L / 2; z = -T / 2 + (u - 2 * L - T); } stein(g, R, R.b(0.075, 0.1), [x + R.b(-0.015, 0.015), 0, z + R.b(-0.015, 0.015)], { fein: 1, kraft: 0.2, skala: [1, 0.75, 1] }); } }
    else { const hf = ton(R.w(HOLZF), R); for (const vz of [-1, 1]) K(g, [L + 0.06, 0.14, 0.03], [0, 0, vz * (T / 2 + 0.005)], hf, { m: "holz" }); for (const vx of [-1, 1]) K(g, [0.03, 0.14, T], [vx * (L / 2 + 0.015), 0, 0], hf, { m: "holz" }); for (const vx of [-1, 1]) for (const vz of [-1, 1]) K(g, [0.05, 0.2, 0.05], [vx * (L / 2 + 0.01), 0, vz * (T / 2)], hell(hf, -0.1), { m: "holz" }); }
    for (let i = 0, n = Math.round(L * T * 26); i < n; i++) { const x = R.b(-L / 2 + 0.12, L / 2 - 0.12), z = R.b(-T / 2 + 0.12, T / 2 - 0.12), hh = R.b(0.16, 0.42), f = ton(farben[i % 3], R, 0.05), [c0, c1] = gf(), gier = R() * TAU, tip = halm(S, { x, y: 0.1, z, gier, lang: hh, breit: 0.012, neig: R.b(0, 0.18), bieg: R.b(0, 0.25), seg: 3, c0, c1, form: "band" });
      for (let k = 0; k < 3; k++) halm(S, { x, y: 0.1, z, gier: gier + k * 2.1 + R.b(-0.4, 0.4), lang: R.b(0.08, 0.16), breit: 0.035, neig: R.b(0.5, 1.0), bieg: 0.5, seg: 3, c0, c1, form: "blatt" });
      const art = i % 3; if (art === 0) { KU(g, R.b(0.03, 0.045), [tip.x, tip.y, tip.z], f, { n: 8, n2: 6 }); KU(g, 0.014, [tip.x, tip.y + 0.03, tip.z], 0xf2c81e, { n: 6, n2: 4 }); } else if (art === 1) D(g, [[0.008, 0], [0.035, 0.03], [0.03, 0.075], [0.012, 0.06], [0.001, 0.02]], [tip.x, tip.y - 0.015, tip.z], f, { n: 7 }); else for (let k = 0; k < 5; k++) KU(g, 0.02, [tip.x + R.b(-0.025, 0.025), tip.y - k * 0.03, tip.z + R.b(-0.025, 0.025)], f, { n: 6, n2: 4 }); }
    for (let i = 0, n = R.i(2, 4); i < n; i++) { const r = R.b(0.12, 0.2); M(g, verlaufY(klumpen(r, R.i(1, 9999), { fein: 1, kraft: 0.25, skala: [1, 0.8, 1] }), 0x2f6f34, ton(0x5aa648, R, 0.05), -r, r), null, { m: "laub", pos: [R.b(-L / 2 + 0.25, L / 2 - 0.25), 0.1 + r * 0.6, R.b(-T / 2 + 0.2, 0)] }); }
    M(g, S.geo(), null, { m: "blatt", schatten: false }); }, { ansicht: { boden: "gras" } }),
  holzstapel: teil("Holzstapel", "Gestapelte Scheite mit Rinde und Jahresringen zwischen zwei Pfosten (laenge, hoehe), je Saat mit Hackklotz, Axt und Scheiten daneben (block).", (g, R, o) => {
    const L = o.laenge ?? R.b(1.4, 2.0), H = o.hoehe ?? R.b(0.8, 1.1), T = 0.5, rf = ton(R.w(RINDE), R), hf = ton(0xd9b98a, R, 0.03);
    const scheit = (gr, x, y, z, r, lang, drehY = 0) => { const s = gruppe(gr, [x, y, z], drehY); Z(s, [r, r, lang, 8], [0, 0, 0], ton(rf, R, 0.04, 0.03), { m: "rinde", achse: "z" }); for (const vz of [-1, 1]) M(s, new THREE.CircleGeometry(r * 0.98, 8), ton(hf, R, 0.04), { m: "ringe", uv: "eigen", pos: [0, 0, vz * (lang / 2 + 0.001)], dreh: [0, vz > 0 ? 0 : PI, 0] }); };
    for (const vx of [-1, 1]) { K(g, [0.07, H + 0.12, 0.07], [vx * (L / 2 + 0.04), 0, 0], 0x7a5232, { m: "holz" }); } K(g, [L + 0.15, 0.05, 0.07], [0, 0, -0.14], 0x7a5232, { m: "holz" }); K(g, [L + 0.15, 0.05, 0.07], [0, 0, 0.14], 0x7a5232, { m: "holz" });
    let y = 0.05, reihe = 0; while (y < H - 0.06) { const r0 = R.b(0.065, 0.085); let x = -L / 2 + (reihe % 2 ? r0 * 1.6 : r0 * 0.8); while (x < L / 2 - r0 * 0.6) { const r = r0 * R.b(0.85, 1.12); scheit(g, x + r * 0.3, y + r, R.b(-0.03, 0.03), r, T * R.b(0.9, 1.04)); x += r * 2 + 0.004; } y += r0 * 1.78; reihe++; }
    if (o.block ?? R.ja(0.6)) { const s = gruppe(g, [L / 2 + 0.6, 0, 0.25]); RO(s, [[0, 0, 0], [0, 0.42, 0]], [0.2, 0.19], rf, { m: "rinde", n: 12, kappe: false }); M(s, new THREE.CircleGeometry(0.19, 12), hf, { m: "ringe", uv: "eigen", pos: [0, 0.42, 0], dreh: [-PI / 2, 0, 0] });
      const a = gruppe(s, [0.03, 0.42, 0], R.b(0, TAU)); a.rotation.z = -0.55; Z(a, [0.015, 0.019, 0.62, 8], [0, 0.03, 0], 0xb98a52, { m: "holz" }); K(a, [0.17, 0.1, 0.028], [0.04, -0.03, 0], 0x8a9098, { m: "metall" }); K(a, [0.05, 0.12, 0.032], [0.135, -0.04, 0], 0xc8ced6, { m: "chrom" });
      for (let i = 0; i < 3; i++) scheit(s, R.b(-0.5, 0.5), 0.07, R.b(0.3, 0.6), 0.07, 0.4, R() * TAU); } }, DR_GROSS),
  kuebel: teil("Pflanzkübel", "Großer Kübel aus Ton, Holz oder Beton mit Busch, Blüten und überhängendem Grün. Für Eingänge, Gehwege und Terrassen.", (g, R, o) => {
    const art = o.art ?? R.w(["ton", "holz", "beton"]), gr = o.groesse ?? 1, S = new Sammlung(), pal = LAUB[R.w(["sommer", "fruehling", "dunkel"])]; let yt, rt;
    if (art === "ton") { D(g, [[0.2 * gr, 0], [0.3 * gr, 0.45 * gr], [0.33 * gr, 0.45 * gr], [0.33 * gr, 0.52 * gr], [0.28 * gr, 0.52 * gr], [0.27 * gr, 0.46 * gr], [0.01, 0.46 * gr]], [0, 0, 0], ton(0xb5603a, R), { n: 18 }); yt = 0.46 * gr; rt = 0.27 * gr; }
    else if (art === "holz") { const hf = ton(R.w(HOLZF), R), w = 0.58 * gr; for (let i = 0; i < 4; i++) { const s = gruppe(g, [0, 0, 0], i * PI / 2); for (let k = 0; k < 4; k++) K(s, [w / 4 - 0.006, 0.5 * gr, 0.025], [-w / 2 + w / 4 * (k + 0.5), 0.03, w / 2 - 0.0125], ton(hf, R, 0.03), { m: "holz" }); K(s, [w + 0.03, 0.05, 0.035], [0, 0.4 * gr, w / 2 + 0.005], hell(hf, -0.15), { m: "holz" }); K(s, [0.06, 0.56 * gr, 0.06], [w / 2 - 0.01, 0, w / 2 - 0.01], hell(hf, -0.15), { m: "holz" }); } K(g, [w - 0.05, 0.03, w - 0.05], [0, 0.44 * gr, 0], 0x4a3628); yt = 0.47 * gr; rt = 0.26 * gr; }
    else { K(g, [0.6 * gr, 0.5 * gr, 0.6 * gr], [0, 0, 0], 0xb9b5ad, { m: "stein", rund: 0.03 }); K(g, [0.5 * gr, 0.02, 0.5 * gr], [0, 0.49 * gr, 0], 0x4a3628); yt = 0.51 * gr; rt = 0.26 * gr; }
    krone(g, S, R, new V3(0, yt + 0.3 * gr, 0), 0.33 * gr, pal, { blaetter: 90, gr: 0.09 * gr, skala: [1, 0.95, 1] }); const bf = R.w(BLUMEN);
    for (let i = 0, n = R.i(8, 14); i < n; i++) { const d = new V3(R.b(-1, 1), R.b(-0.1, 1), R.b(-1, 1)).normalize(); KU(g, R.b(0.03, 0.045) * gr, [d.x * 0.34 * gr, yt + 0.3 * gr + d.y * 0.32 * gr, d.z * 0.34 * gr], ton(bf, R, 0.05), { n: 7, n2: 5 }); }
    const [c0, c1] = grasTon(R)(); for (let i = 0, n = R.i(6, 9); i < n; i++) { const a = R() * TAU; halm(S, { x: Math.cos(a) * rt * 0.9, y: yt, z: Math.sin(a) * rt * 0.9, gier: PI / 2 - a, lang: R.b(0.25, 0.45) * gr, breit: 0.03 * gr, neig: 1.2, bieg: 1.4, seg: 5, c0, c1 }); }
    M(g, S.geo(), null, { m: "blatt" }); }, DR_PFL),
  weg: teil("Trittplatten-Weg", "Weg aus unregelmäßigen Steinplatten (laenge, breite), leicht versetzt, mit Moos in den Fugen. Läuft längs z, damit er vom Tor zur Haustür führt.", (g, R, o) => {
    const L = o.laenge ?? 4, b = o.breite ?? 0.9, n = Math.round(L / 0.55), f0 = R.w(GRAU);
    for (let i = 0; i < n; i++) { const z = -L / 2 + L * (i + 0.5) / n, zwei = b > 0.7 && R.ja(0.55), m = zwei ? 2 : 1; for (let k = 0; k < m; k++) { const w = (b / m) * R.b(0.82, 0.98), x = m === 2 ? (k - 0.5) * b / 2 * R.b(0.95, 1.1) : R.b(-0.08, 0.08);
        M(g, faerbe(klumpen(1, R.i(1, 99999), { fein: 1, kraft: 0.16, skala: [w / 2, 0.035, L / n * 0.44], schnitte: 2 }), ton(f0, R, 0.05, 0.02)), null, { m: "stein", pos: [x, 0.012, z + R.b(-0.03, 0.03)], dreh: [0, R.b(-0.25, 0.25), 0], schatten: false }); }
      if (R.ja(0.5)) M(g, faerbe(klumpen(R.b(0.05, 0.09), R.i(1, 9999), { fein: 1, kraft: 0.3, skala: [1, 0.3, 1] }), ton(0x5f9a3c, R, 0.05)), null, { m: "laub", pos: [R.b(-b / 2, b / 2), 0.01, z + L / n / 2], schatten: false }); } }, { ansicht: { boden: "gras", figur: true, hoch: 0.5 } }),
  strasse: teil("Straße mit Gehweg", "Straßenstück längs x (laenge, breite der Fahrbahn, gehweg): Asphalt mit Mittelstreifen, Bordsteine, Gehwegplatten auf beiden Seiten, Kanaldeckel, Gully. Fahrbahn auf y = 0,02, Gehweg auf y = 0,14 (<code>userData.gehweg</code>).", (g, R, o) => {
    const L = o.laenge ?? 14, b = o.breite ?? 6, gw = o.gehweg ?? 2, hg = 0.14;
    K(g, [L, 0.3, b], [0, -0.28, 0], 0x55585f, { m: "asphalt", schatten: false }); for (let x = -L / 2 + 1; x < L / 2 - 1; x += 3) K(g, [1.5, 0.004, 0.13], [x + 0.75, 0.02, 0], 0xf0f0ea, { schatten: false });
    for (const vz of [-1, 1]) { K(g, [L, 0.004, 0.1], [0, 0.02, vz * (b / 2 - 0.35)], 0xe6e6e0, { schatten: false }); for (let x = -L / 2; x < L / 2 - 0.01; x += 1) K(g, [0.985, hg + 0.3, 0.16], [x + 0.5, -0.3, vz * (b / 2 + 0.08)], ton(0xb9b5ad, R, 0.025, 0.01), { m: "stein", schatten: false });
      K(g, [L, hg + 0.3, gw - 0.16], [0, -0.3, vz * (b / 2 + 0.16 + (gw - 0.16) / 2)], 0xc6c3bc, { m: "platten", schatten: false }); const gx = R.b(-L / 3, L / 3); K(g, [0.5, 0.006, 0.3], [gx, 0.02, vz * (b / 2 - 0.16)], 0x2c3038, { m: "metall", schatten: false }); for (let i = 0; i < 5; i++) K(g, [0.04, 0.004, 0.24], [gx - 0.18 + i * 0.09, 0.025, vz * (b / 2 - 0.16)], 0x15171c, { schatten: false }); }
    const dx = R.b(-L / 4, L / 4), dz = R.b(-b / 5, b / 5); Z(g, [0.33, 0.33, 0.008, 24], [dx, 0.018, dz], 0x4a4f58, { m: "metall", schatten: false }); M(g, new THREE.RingGeometry(0.2, 0.26, 24), 0x2c3038, { pos: [dx, 0.028, dz], dreh: [-PI / 2, 0, 0], schatten: false }); M(g, new THREE.CircleGeometry(0.1, 16), 0x2c3038, { pos: [dx, 0.028, dz], dreh: [-PI / 2, 0, 0], schatten: false });
    for (let i = 0, n = Math.round(L / 3); i < n; i++) K(g, [R.b(0.5, 1.6), 0.003, R.b(0.3, 0.9)], [R.b(-L / 2 + 1, L / 2 - 1), 0.02, R.b(-b / 2 + 1, b / 2 - 1)], 0x4a4d55, { m: "asphalt", schatten: false, dreh: [0, R.b(-0.3, 0.3), 0] });
    g.userData.gehweg = hg; g.userData.mass = { laenge: L, breite: b, gehweg: gw }; }, { ansicht: { boden: "keiner", figur: [0, 0.14, 3.9], hoch: 0.45, radius: 5.4, opt: { laenge: 10 } } }),
};

// ================================================================== BEISPIEL-ORTE: nur aus Teilen des Bausatzes zusammengesetzt
/**
 * Fertige Orte als Vorlage. Jeder Eintrag: { name, text, kamera: { ort, blick, fov, schwenk }, figur: [x, y, z] (freier Platz für die Figur), bau({ saat, B }) }.
 * bau liefert eine THREE.Group. Mit B (Bühne) sind Fenster und Lampen gleich angemeldet.
 */
export const ORTE = {
  vorgarten: { name: "Vorgarten mit Haus", text: "Wohnhaus hinter Lattenzaun mit offenem Tor, Plattenweg zur Tür, Beete, Hecke, Bäume, Bank, Briefkasten, Laterne, Straße mit Gehweg, dazu 500 gestreute Büschel. Nachts leuchten Fenster, Hauslampe und Laterne.",
    kamera: { ort: [2.2, 1.7, 9.4], blick: [0.2, 2.9, -4], fov: 60, schwenk: 1.2 }, figur: [1.3, 0.14, 4.3],
    bau({ saat = 1, B = null } = {}) {
      const g = new THREE.Group(), R = zufall("ort vorgarten|" + saat), s = () => R.i(1, 99999), hz = -5.5, zz = 3.2; g.name = "Vorgarten";
      setze(g, "boden.wiese", { saat: s(), breite: 80, tiefe: 80 });
      const haus = setze(g, "haus.wohnhaus", { saat: s() }, [0, 0, hz], 0, "haus"), [ex, , ez] = haus.userData.eingang, [hb, ht] = haus.userData.mass, tx = 0, hx = -ex, vorn = hz + ht / 2; haus.position.x = hx;
      setze(g, "draussen.weg", { saat: s(), laenge: zz - (hz + ez) - 0.3, breite: 1.0 }, [tx, 0, (zz + hz + ez) / 2 - 0.05]);
      const zf = R.w(ZAUNF.latten), l0 = -10, l1 = tx - 0.62, r0 = tx + 0.62, r1 = 10;
      setze(g, "draussen.zaun", { saat: s(), art: "latten", laenge: l1 - l0, farbe: zf }, [(l0 + l1) / 2, 0, zz]); setze(g, "draussen.zaun", { saat: s(), art: "latten", laenge: r1 - r0, farbe: zf }, [(r0 + r1) / 2, 0, zz]); setze(g, "draussen.gartentor", { saat: s(), art: "latten", farbe: zf, offen: 1.25 }, [tx, 0, zz], 0, "tor");
      for (const vx of [-1, 1]) setze(g, "baum.hecke", { saat: s(), laenge: 9, hoehe: 1.5, tiefe: 0.8 }, [vx * 10, 0, zz - 4.6], PI / 2);
      setze(g, "baum.laubbaum", { saat: s() }, [-6.4, 0, -1.6]); setze(g, "baum.obstbaum", { saat: s() }, [6.3, 0, 0.3]); setze(g, "baum.birke", { saat: s() }, [8.2, 0, -12]); setze(g, "baum.tanne", { saat: s() }, [-8.5, 0, -13.5]); setze(g, "baum.laubbaum", { saat: s(), groesse: 1.15 }, [2.5, 0, -15.5]); setze(g, "baum.tanne", { saat: s(), groesse: 0.8 }, [-13.5, 0, -9]);
      const frei = [[-0.95, 1.7, 0.6]], beete = []; for (const vx of [-1, 1]) { const bx = tx + vx * 2.7; if (Math.abs(bx - hx) < hb / 2 - 0.4) { setze(g, "draussen.blumenbeet", { saat: s(), laenge: 2.2, tiefe: 0.8 }, [bx, 0, vorn + 0.6]); beete.push(bx); } }
      setze(g, "draussen.kuebel", { saat: s() }, [tx + 1.25, 0, vorn + 0.55]); setze(g, "draussen.bank", { saat: s() }, [-5.3, 0, 0.3], 0.5, "bank"); setze(g, "draussen.briefkasten", { saat: s(), art: "pfosten" }, [tx + 1.3, 0, zz + 0.35]); setze(g, "draussen.muelltonne", { saat: s(), art: "tonne" }, [hx + hb / 2 + 0.7, 0, hz + 1.2], -PI / 2);
      setze(g, "stein.findling", { saat: s(), groesse: 0.7 }, [7.6, 0, 2.0]); setze(g, "baum.busch", { saat: s() }, [-8.6, 0, 1.9]); setze(g, "baum.busch", { saat: s() }, [hx - hb / 2 - 1.5, 0, vorn - 0.4]);
      const st = setze(g, "draussen.strasse", { saat: s(), laenge: 60, breite: 5, gehweg: 1.7 }, [0, 0, zz + 0.25 + 1.7 + 2.5]); setze(g, "draussen.laterne", { saat: s(), art: "alt" }, [-3.4, st.userData.gehweg, zz + 1.5], 0, "laterne"); setze(g, "draussen.hydrant", { saat: s() }, [4.4, st.userData.gehweg, zz + 1.45]);
      for (let z = hz + ez - 0.3; z < zz + 0.4; z += 0.5) frei.push([tx, z, 0.72]); for (const bx of beete) for (const dx of [-0.7, 0, 0.7]) frei.push([bx + dx, vorn + 0.6, 0.62]); frei.push([-5.3, 0.3, 1.1], [tx + 1.25, vorn + 0.55, 0.5], [-6.4, -1.6, 0.6], [6.3, 0.3, 0.5], [7.6, 2.0, 0.9]);
      const garten = (x, z) => (Math.abs(x - hx) < hb / 2 + 0.35 && Math.abs(z - hz) < ht / 2 + 0.35 ? 0 : Math.abs(x) > 9.5 || z > zz - 0.25 ? 0 : 1);
      streue(g, [["gras.kurz", 6], ["gras.lang", 2], ["gras.blueten", 2], "gras.klee", "gras.breit"], { bereich: [-9.5, 9.5, hz - ht / 2 - 4, zz], anzahl: 520, saat: s(), frei, dichte: garten });
      streue(g, [["gras.kurz", 3], "gras.lang", "gras.blueten"], { bereich: [-30, 30, -30, hz - ht / 2 - 4], anzahl: 260, saat: s(), groesse: [1, 1.6] }); streue(g, ["stein.kiesel", "stein.steinchen"], { bereich: [-9, 9, -3, zz], anzahl: 16, saat: s(), frei, dichte: garten });
      if (B) anmelden(B, g); return g; } },
  waldrand: { name: "Wiese mit Waldrand", text: "Blumenwiese mit Feldweg, dahinter ein Wald aus rund 35 gestreuten Bäumen mit Büschen am Rand, Farn und Pilzen im Schatten, Findling, Baumstumpf, Holzstapel und Bank. 900 gestreute Büschel, der Weg und der Platz der Figur bleiben frei.",
    kamera: { ort: [0.8, 1.6, 8.8], blick: [0, 2.9, -5], fov: 54, schwenk: 1.6 }, figur: [-0.5, 0, 3.0],
    bau({ saat = 1, B = null } = {}) {
      const g = new THREE.Group(), R = zufall("ort waldrand|" + saat), s = () => R.i(1, 99999), wx = (z) => -0.5 + Math.sin(z * 0.16 + 0.4) * 1.3, rand = (x) => -7 - Math.sin(x * 0.33) * 1.6, amWeg = (x, z) => Math.abs(x - wx(z)) < 1.05; g.name = "Waldrand";
      setze(g, "boden.wiese", { saat: s(), breite: 90, tiefe: 90 });
      for (let z = 12, i = 0; z > -10; z -= 1.5, i++) setze(g, "boden.sand", { saat: 1, breite: 1.5, tiefe: 1.8, dicke: 0.05 }, [wx(z), 0.012 + (i % 2) * 0.004, z], Math.atan2(wx(z + 0.75) - wx(z - 0.75), 1.5));
      streue(g, [["baum.tanne", 3], ["baum.laubbaum", 2], "baum.birke", "baum.kiefer"], { bereich: [-26, 26, -30, -6], anzahl: 36, saat: s(), abstand: 3.3, varianten: 3, groesse: [0.85, 1.25], dichte: (x, z) => (z < rand(x) && !(amWeg(x, z) && z > -12) ? 1 : 0) });
      streue(g, ["baum.busch"], { bereich: [-22, 22, -9.5, -5], anzahl: 13, saat: s(), abstand: 2.0, varianten: 3, groesse: [0.8, 1.3], dichte: (x, z) => (Math.abs(z - rand(x) - 1) < 1.2 && !amWeg(x, z) ? 1 : 0) });
      setze(g, "baum.laubbaum", { saat: s(), groesse: 1.1 }, [6.2, 0, -1.2]); setze(g, "baum.birke", { saat: s() }, [-6.8, 0, -3.4]); setze(g, "draussen.bank", { saat: s() }, [4.4, 0, 0.2], -0.5, "bank"); setze(g, "stein.findling", { saat: s() }, [-4.3, 0, -1.6]); setze(g, "baum.stumpf", { saat: s() }, [2.6, 0, 3.6]); setze(g, "draussen.holzstapel", { saat: s(), laenge: 2 }, [9, 0, -4.6], -0.3); setze(g, "stein.moosfels", { saat: s() }, [-9.5, 0, -5.8]);
      const frei = [[-0.5, 3.0, 0.6], [4.4, 0.2, 1.2], [-4.3, -1.6, 1.3], [2.6, 3.6, 0.6], [6.2, -1.2, 0.5], [-6.8, -3.4, 0.4]], wiese = (x, z) => (amWeg(x, z) ? 0 : 1);
      streue(g, [["gras.kurz", 5], ["gras.lang", 3], ["gras.blueten", 3], "gras.klee", "gras.breit"], { bereich: [-13, 13, -7, 10], anzahl: 760, saat: s(), frei, dichte: wiese });
      streue(g, [["gras.farn", 3], ["gras.lang", 2], "gras.pilze", "gras.breit"], { bereich: [-20, 20, -18, -6], anzahl: 180, saat: s(), dichte: wiese, groesse: [0.9, 1.5] }); streue(g, [["gras.lang", 2], "gras.kurz", "gras.blueten"], { bereich: [-34, 34, -6, 12], anzahl: 240, saat: s(), groesse: [1, 1.6], dichte: (x, z) => (Math.abs(x) > 12 ? 1 : 0) });
      streue(g, [["stein.kiesel", 2], ["stein.steinchen", 2], "stein.kies"], { bereich: [-3.5, 2.5, -8, 9], anzahl: 34, saat: s(), frei, dichte: (x, z) => (Math.abs(x - wx(z)) < 0.95 ? 1 : 0) }); streue(g, ["stein.brocken", "stein.platte"], { bereich: [-12, 12, -6, 6], anzahl: 5, saat: s(), frei, abstand: 3, varianten: 3, groesse: [0.5, 0.9], dichte: wiese });
      if (B) anmelden(B, g); return g; } },
  wohnzimmer: { name: "Wohnzimmer", text: "Das eingerichtete Wohnzimmer aus dem Bausatz mit Decke. Die Möbel bleiben einzeln greifbar (<code>userData.teile</code>). Abends leuchten Stehlampe, Deckenlampe und Fernseher.",
    kamera: { ort: [0.25, 1.5, 5.6], blick: [-0.25, 1.05, -1.5], fov: 43, schwenk: 0.7 }, figur: [0.75, 0, 0.1],
    bau({ saat = 1, B = null } = {}) { const g = new THREE.Group(), z = BAUSATZ.zimmer.wohnzimmer.bau({ saat, decke: true, vor: 3.6 }); g.name = "Wohnzimmer"; z.userData.frei = true; g.add(z); g.userData.teile = z.userData.teile; if (B) anmelden(B, g); return g; } },
  ladenstrasse: { name: "Straße mit Laden", text: "Straße mit Gehweg, Laden mit Markise und Auslage, Stadthäuser, Garage, Laterne, Abfallkorb, Hydrant, Bank, Kübel und Straßenbaum. Die Häuser stehen auf Gehweghöhe (0,14 m). Nachts leuchten Schaufenster, Schild, Fenster und Laterne.",
    kamera: { ort: [-2.0, 1.7, 8.4], blick: [-2.6, 3.0, -6], fov: 56, schwenk: 1.4 }, figur: [-0.9, 0.14, -3.8],
    bau({ saat = 1, B = null } = {}) {
      const g = new THREE.Group(), R = zufall("ort ladenstrasse|" + saat), s = () => R.i(1, 99999), hg = 0.14, zv = -5.25; g.name = "Ladenstraße";
      setze(g, "boden.pflaster", { saat: s(), breite: 90, tiefe: 90 }, [0, -0.01, 0]); setze(g, "draussen.strasse", { saat: s(), laenge: 70, breite: 6, gehweg: 2.2 }); setze(g, "boden.platten", { saat: s(), breite: 70, tiefe: 16, dicke: 0.5 }, [0, hg, zv - 8 + 0.06]);
      setze(g, "haus.laden", { saat: s(), breite: 6.4, tiefe: 5.5 }, [-3.5, hg, zv - 2.75], 0, "laden"); setze(g, "haus.stadthaus", { saat: s(), breite: 7, tiefe: 7 }, [3.5, hg, zv - 3.5], 0, "stadthaus"); setze(g, "haus.stadthaus", { saat: s(), breite: 7, tiefe: 7 }, [-10.6, hg, zv - 3.5]); setze(g, "haus.garage", { saat: s(), breite: 3.8 }, [9.4, hg, zv - 3.3]); setze(g, "haus.wohnhaus", { saat: s(), stockwerke: 2 }, [17.5, hg, zv - 4.2]);
      setze(g, "draussen.laterne", { saat: s(), art: "alt" }, [-0.1, hg, -3.45], 0, "laterne"); setze(g, "draussen.laterne", { saat: s(), art: "alt" }, [-13, hg, -3.45]); setze(g, "draussen.muelltonne", { saat: s(), art: "korb" }, [-0.75, hg, -4.85], 0); setze(g, "draussen.hydrant", { saat: s() }, [5.6, hg, -3.5]);
      setze(g, "draussen.bank", { saat: s() }, [-8.2, hg, -4.75], 0, "bank"); setze(g, "draussen.kuebel", { saat: s() }, [0.55, hg, -4.8]); setze(g, "draussen.kuebel", { saat: s() }, [7.1, hg, -4.8]); setze(g, "baum.laubbaum", { saat: s(), groesse: 0.85 }, [-6.6, hg, -3.7]); setze(g, "baum.laubbaum", { saat: s(), groesse: 0.8 }, [12.6, hg, -3.7]);
      setze(g, "draussen.muelltonne", { saat: s(), art: "tonne" }, [7.6, hg, zv - 0.5], 0); setze(g, "draussen.laterne", { saat: s(), art: "modern" }, [8, hg, 3.5], PI / 2);
      if (B) anmelden(B, g); return g; } },
};
// ==ENDE==
// ================================================================== FAHRZEUGE
// Gebaut in fahrzeuge.js (FUHRPARK). Dort fahren sie auch, siehe Teil 4. Hier stehen sie als Kulisse: Die Saat wählt Farbe, Nummernschild und Ausstattung.
// Front zeigt nach +X. Jedes Fahrzeug behält userData.fahre(weg, nick, hub, brems): Räder, Kurbeln und Kuppelstangen bleiben eigene Gruppen.
// Züge stehen auf der Schienenoberkante (SCHIENE = 0,44 m). Mit gleis: true liegt das Gleis darunter.
function fz(id, wahl = () => ({}), an = {}) {
  const E = FUHRPARK[id];
  return { name: E.name, text: E.text, ansicht: { boden: "asphalt", figur: true, ...an }, bau(opt = {}) {
    const saat = opt.saat ?? 1, R = zufall(E.name + "|" + saat), f0 = ton(R.w(E.farben), R, 0.02, 0.04, 0.008).getHex(), zeichen = [0, 0, 0, 0, 0, 0].map(() => R()), w = wahl(R);
    const g = E.bau(opt.farbe ?? w.farbe ?? f0, { zeichen, ...w, ...opt }); g.name = E.name;
    g.traverse((o) => { if (o.isMesh && o.geometry.index) { const alt = o.geometry; o.geometry = alt.toNonIndexed(); alt.dispose(); } });
    fertig(g); g.userData.saat = saat; if (opt.B) anmelden(opt.B, g); return g; } };
}
const DACH = (R) => ({ dach: R.w(["nichts", "nichts", "nichts", "traeger", "box"]) }), ZWEIRAD = { boden: "pflaster" }, AUF_GLEIS = { boden: "gras", opt: { gleis: true } }, VERSATZ = (R) => [0, 0, 0, 0, 0, 0, 0].map(() => R.b(-1, 1));
const HELL = [0xf2ead8, 0xe8dcc0, 0xd9dde2, 0xf2c81e], WAGEN = ["personen", "gedeckt", "offen", "kessel", "holz"];
const FAHRZEUG_T = {
  kleinwagen: fz("kleinwagen", DACH), kombi: fz("kombi", DACH), gelaendewagen: fz("gelaendewagen", DACH),
  limousine: fz("limousine", (R) => (R.ja(0.2) ? { dach: "taxi", farbe: 0xe9dcae } : DACH(R))),
  cabrio: fz("cabrio", (R) => ({ leder: R.w([0x6b4630, 0x1c1c20, 0xc9b28a, 0x7a2a22]) })),
  lieferwagen: fz("lieferwagen", (R) => ({ akzent: R.w([0x2f5f9a, 0xc22a2a, 0x3f7a55, 0xe0702a, 0x24262b]) })),
  fahrrad: fz("fahrrad", (R) => ({ rahmen: R.w(["herren", "damen"]), korb: R.ja(0.6), sattel: R.b(-0.03, 0.03) }), ZWEIRAD),
  rennrad: fz("rennrad", (R) => ({ sattel: R.b(-0.03, 0.03) }), ZWEIRAD), kinderrad: fz("kinderrad", (R) => ({ sattel: R.b(-0.02, 0.03) }), ZWEIRAD),
  motorrad: fz("motorrad"), chopper: fz("chopper"), roller: fz("roller", (R) => ({ leder: R.w([0x3a2a22, 0x1c1c20, 0xc9b28a, 0x7a2a22]) }), ZWEIRAD),
  dampflok: fz("dampflok", (R) => ({ versatz: VERSATZ(R) }), AUF_GLEIS), diesellok: fz("diesellok", (R) => ({ akzent: R.w(HELL), versatz: VERSATZ(R) }), AUF_GLEIS),
  personenwagen: fz("personenwagen", (R) => ({ akzent: R.w(HELL), versatz: VERSATZ(R) }), AUF_GLEIS),
  gueterwagen: fz("gueterwagen", (R) => ({ art: R.w(["gedeckt", "offen", "kessel", "holz"]), ladung: R.w(["kohle", "sand", "schotter"]), versatz: VERSATZ(R) }), AUF_GLEIS),
  zug: fz("zug", (R) => ({ lok: R.w(["dampf", "diesel"]), wagen: [0, 0, 0].slice(0, R.i(2, 3)).map(() => R.w(WAGEN)), ladung: R.w(["kohle", "sand", "schotter"]), akzent: R.w(HELL), versatz: VERSATZ(R) }), AUF_GLEIS),
  gleis: fz("gleis", (R) => ({ versatz: VERSATZ(R) }), { boden: "gras" }),
};

/** Alle Teile: BAUSATZ.<gruppe>.<teil> = { name, text, bau(opt) }. */
export const BAUSATZ = { gras: GRAS_T, stein: STEIN_T, baum: BAUM_T, haus: HAUS_T, zimmer: ZIMMER_T, moebel: MOEBEL_T, draussen: DRAUSSEN_T, boden: BODEN_T, fahrzeug: FAHRZEUG_T };
