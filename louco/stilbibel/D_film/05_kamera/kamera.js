// Kamera-Bibliothek (Stil-Bibel Teil 5), Entwurf 2: nach Auswertung von Ricks Bildern neu geordnet.
// Rick: Die Kamera steht nie still, bewegt sich wie eine Drohne oder Steadicam und erzählt mit.
// Die Einstellungs-TYPEN sind fest, Ziel, Weg und Dauer werden pro Satz neu gesetzt.
// Wichtigste Erkenntnis: Stehende Figuren werden nie senkrecht von oben gezeigt (steilster Blick rund 50 Grad).
// Senkrechte Draufsicht gibt es nur auf liegende Figuren, auf Objekte und auf Landschaft ohne Figuren.
import * as THREE from "three";

export const H = 1.8;                                                    // Figurhöhe in Metern: Alle Abstände unten sind daran gemessen
export const NEIGUNG_MAX = 50;                                           // steilster Blick nach unten (Grad), solange stehende Figuren im Bild sind
export const EASE = {
  linear: (t) => t,
  weich: (t) => t * t * (3 - 2 * t),                                   // Standard: weich anfahren, weich bremsen
  raus: (t) => 1 - (1 - t) * (1 - t),                                  // schnell los, weich ankommen
  rein: (t) => t * t,
  spitze: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),   // Durchflug: Tempo-Spitze in der Mitte
  // Ricks häufigstes Muster: in den ersten 25 % der Zeit schnell heran (70 % des Wegs), danach langsam weitertreiben
  ankunft: (t) => (t < 0.25 ? 0.7 * (1 - Math.pow(1 - t / 0.25, 3)) : 0.7 + 0.3 * (t - 0.25) / 0.75),
};
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const mix = (a, b, t) => a + (b - a) * t;
const aufKreis = (ziel, winkel, radius, hoehe) => new THREE.Vector3(ziel[0] + Math.sin(winkel) * radius, hoehe, ziel[2] + Math.cos(winkel) * radius);
/** Hält den Blick nach unten flacher als NEIGUNG_MAX: Die Kamera wird dafür nach hinten geschoben, nicht abgesenkt. */
const flach = (pos, ziel, grenze = NEIGUNG_MAX) => {
  const dy = pos.y - ziel[1], dx = pos.x - ziel[0], dz = pos.z - ziel[2], weit = Math.hypot(dx, dz), noetig = dy / Math.tan(grenze * Math.PI / 180);
  if (dy > 0 && weit < noetig) { const f = noetig / Math.max(0.001, weit); pos.x = ziel[0] + dx * f; pos.z = ziel[2] + dz * f; }
  return pos;
};

/**
 * Jede Einstellung: (Parameter) => (k von 0 bis 1) => { pos, ziel, fov, roll }.
 * ziel = Punkt, auf den die Kamera schaut. gruppe ordnet die Seite: figur, objekt, raum, wechsel.
 * anteil = wie oft bei Rick (grobe Schätzung aus 60 ausgewerteten Bildern).
 */
export const FAHRTEN = {
  // ---------------------------------------------------------------- Figuren (rund zwei Drittel aller Bilder)
  push_in: { name: "Zufahrt auf Augenhöhe", gruppe: "figur", dauer: [1.5, 3], anteil: "sehr oft",
    text: "Standard unter fast jedem Satz. Ganze Figur oder zwei Figuren, Kamera auf Brusthöhe, kommt 8 bis 15 % näher. Mit ease „ankunft“: erst schnell heran, dann langsam weiter.",
    werte: "Höhe 0,5 bis 0,75 H · Abstand 1,8 bis 2,4 H · Neigung −3 bis +8° · Bildwinkel 50 bis 55°",
    bau: ({ ziel = [0, 1.1, 0], abstand = 4.2, naeher = 0.14, hoehe = 1.15, seite = 0.12, fov = 52, ease = "linear" } = {}) => (k) => {
      const e = EASE[ease](k); return { pos: aufKreis(ziel, seite, abstand * (1 - naeher * e), hoehe), ziel: V(ziel), fov, roll: 0 };
    } },
  hoch: { name: "Leichte Aufsicht", gruppe: "figur", dauer: [1.5, 3], anteil: "sehr oft",
    text: "Kamera etwas über Kopfhöhe, schaut leicht hinunter. Zeigt Figur und Boden um sie herum. Genauso häufig wie die Augenhöhe.",
    werte: "Höhe 1,1 bis 1,4 H · Abstand 2 bis 2,8 H · Neigung −12 bis −22° · Bildwinkel 50 bis 55°",
    bau: ({ ziel = [0, 0.95, 0], abstand = 4.6, naeher = 0.1, hoehe = 2.3, seite = -0.2, fov = 52 } = {}) => (k) =>
      ({ pos: aufKreis(ziel, seite, abstand * (1 - naeher * k), hoehe), ziel: V(ziel), fov, roll: 0 }) },
  held: { name: "Untersicht", gruppe: "figur", dauer: [1.5, 3], anteil: "oft",
    text: "Kamera knapp über dem Boden, schaut zur Figur hinauf. Macht sie groß und wichtig, zeigt viel Himmel. Leichter Bogen oder kleine Zufahrt.",
    werte: "Höhe 0,15 bis 0,35 H · Abstand 1,3 bis 1,8 H · Neigung +12 bis +25° · Bildwinkel 55 bis 65°",
    bau: ({ ziel = [0, 1.25, 0], abstand = 2.9, naeher = 0.08, hoehe = 0.42, von = -0.3, bis = 0.15, fov = 60 } = {}) => (k) => {
      const e = EASE.weich(k); return { pos: aufKreis(ziel, mix(von, bis, e), abstand * (1 - naeher * e), hoehe), ziel: V(ziel), fov, roll: 0 };
    } },
  gesicht: { name: "Schnelle Zufahrt aufs Gesicht", gruppe: "figur", dauer: [1.2, 2.5], anteil: "selten, als Akzent",
    text: "Für die Reaktion: in gut einer halben Sekunde von der ganzen Figur auf Kopf und Schultern, dann langsam weiter. Enger Bildwinkel, Hintergrund tritt zurück.",
    werte: "Höhe 0,8 H · Abstand 2,2 → 1,0 H in 0,5 bis 0,9 s, dann 3 % pro Sekunde · Neigung 0 bis +5° · Bildwinkel 40 bis 45°",
    bau: ({ ziel = [0, 1.45, 0], abstand = [4.0, 1.9], hoehe = 1.42, seite = 0.1, fov = 42, schnell = 0.3 } = {}) => (k) => {
      const e = k < schnell ? 0.92 * EASE.raus(k / schnell) : 0.92 + 0.08 * (k - schnell) / (1 - schnell);
      return { pos: aufKreis(ziel, seite, mix(abstand[0], abstand[1], e), hoehe), ziel: V(ziel), fov, roll: 0 };
    } },
  schulter: { name: "Über die Schulter", gruppe: "figur", dauer: [2, 4], anteil: "gelegentlich",
    text: "Für Gespräche: Kamera steht hinter Figur A, deren Kopf und Schulter füllen eine Bildecke, Figur B steht dahinter im Blick. Nur leichtes Treiben.",
    werte: "Höhe 0,9 H · 0,3 bis 0,5 H hinter A (hier 0,8 H, weil das Hochformat schmal ist) · B in 1,5 bis 2,5 H Abstand · Neigung 0° · Bildwinkel 35 bis 45°",
    bau: ({ a = [-0.9, 0, 0.9], b = [0.8, 0, -1.0], hinter = 1.5, seitlich = 0.26, hoehe = 1.6, treiben = 0.1, fov = 42 } = {}) => (k) => {
      const r = new THREE.Vector3(a[0] - b[0], 0, a[2] - b[2]).normalize(), q = new THREE.Vector3(r.z, 0, -r.x);
      const pos = new THREE.Vector3(a[0], hoehe, a[2]).addScaledVector(r, hinter).addScaledVector(q, seitlich + treiben * (k - 0.5));
      return { pos, ziel: new THREE.Vector3(b[0], 1.3, b[2]), fov, roll: 0 };
    } },
  vordergrund: { name: "Kopf im Vordergrund, Weite dahinter", gruppe: "figur", dauer: [2, 4], anteil: "gelegentlich",
    text: "Die Figur steht angeschnitten unten in der Ecke und schaut mit uns in die Landschaft oder auf das Geschehen. Zeigt, was sie sieht, ohne Ich-Perspektive.",
    werte: "Höhe 1,0 bis 1,2 H · Kopf in der unteren Bildecke · Neigung −10 bis −20° · Bildwinkel 55°",
    bau: ({ figur = [0, 0, 0], blick = [0.5, 0.3, -9], hinter = 1.5, seitlich = -0.5, hoehe = 2.05, steigen = 0.25, fov = 55 } = {}) => (k) => {
      const r = new THREE.Vector3(figur[0] - blick[0], 0, figur[2] - blick[2]).normalize(), q = new THREE.Vector3(r.z, 0, -r.x);
      return { pos: new THREE.Vector3(figur[0], hoehe + steigen * EASE.weich(k), figur[2]).addScaledVector(r, hinter).addScaledVector(q, seitlich), ziel: V(blick), fov, roll: 0 };
    } },
  follow: { name: "Mitfahrt", gruppe: "figur", dauer: [2, 3], anteil: "gelegentlich",
    text: "Kamera fährt mit der gehenden Figur mit: von der Seite oder schräg von vorn, mit engem Bildwinkel. Die Figur bleibt an ihrem Platz im Bild, die Welt zieht vorbei.",
    werte: "Höhe 0,6 bis 0,8 H · Abstand 2 bis 2,5 H · Neigung 0° · Bildwinkel 30 bis 40° · Weg 1,5 bis 3 H in 2 bis 3 s",
    bau: ({ von = [-3, 1.1, 0], nach = [3, 1.1, 0], versatz = [1.3, 0.1, 5.4], fov = 36 } = {}) => (k) => {
      const z = V(von).lerp(V(nach), k); return { pos: z.clone().add(V(versatz)), ziel: z, fov, roll: 0 };
    } },
  top_liegend: { name: "Draufsicht auf liegende Figur", gruppe: "figur", dauer: [1.5, 3], anteil: "selten",
    text: "Der einzige senkrechte Blick auf eine Figur: wenn sie liegt oder gefallen ist. Die Figur liegt dann flach auf dem Boden. Kamera leicht verdreht, sinkt langsam.",
    werte: "1,5 bis 2,5 H über der Figur · Neigung −75 bis −90° · Bildwinkel 45 bis 50° · 10 bis 30° verdreht · 10 % näher",
    bau: ({ ziel = [0, 0, 0.9], hoehe = [4.4, 3.9], roll = 0.3, fov = 48 } = {}) => (k) =>
      ({ pos: new THREE.Vector3(ziel[0], mix(hoehe[0], hoehe[1], EASE.weich(k)), ziel[2] + 0.3), ziel: V(ziel), fov, roll: roll * (1 - 0.3 * k) }) },

  // ---------------------------------------------------------------- Objekte (rund ein Sechstel)
  macro: { name: "Nahfahrt auf ein Detail", gruppe: "objekt", dauer: [1, 2], anteil: "oft",
    text: "Extreme Nähe auf das Hero-Objekt. Enger Bildwinkel, Hintergrund tritt zurück. So wird das Objekt „vorgestellt“.",
    werte: "Abstand 1 bis 1,7 H · leicht über dem Objekt · Bildwinkel 30°",
    bau: ({ ziel = [0.9, 0.9, 0.9], abstand = [3.0, 1.9], hoehe = 0.25, seite = 0.5, fov = 30 } = {}) => (k) => {
      const e = EASE.raus(k); return { pos: aufKreis(ziel, mix(seite, seite * 0.4, e), mix(abstand[0], abstand[1], e), ziel[1] + hoehe), ziel: V(ziel), fov, roll: 0 };
    } },
  top_objekt: { name: "Steiler Blick auf ein Objekt", gruppe: "objekt", dauer: [1, 2], anteil: "oft",
    text: "Objekt von steil oben, füllt das Bild: Karte, Knopf, Teller, Plan. Ohne Figur im Bild, höchstens eine Hand. Langsame Zufahrt.",
    werte: "0,4 bis 0,8 H über dem Objekt · Neigung −55 bis −90° · Bildwinkel 30 bis 40°",
    bau: ({ ziel = [0.9, 0.85, 0.9], hoehe = [1.5, 1.15], versatz = 0.45, fov = 36 } = {}) => (k) => {
      const h = mix(hoehe[0], hoehe[1], EASE.raus(k)); return { pos: new THREE.Vector3(ziel[0], ziel[1] + h, ziel[2] + versatz * h), ziel: V(ziel), fov, roll: 0 };
    } },
  orbit: { name: "Bogen um das Ziel", gruppe: "objekt", dauer: [1.5, 4], anteil: "oft",
    text: "Bogen um Figur oder Objekt, der Blick bleibt auf der Mitte. Um Figuren 30 bis 90° in 1,5 bis 2,5 s (nur der Hintergrund dreht sich), um Objekte 120 bis 180° in 3 bis 5 s.",
    werte: "Figur: Radius 2 bis 2,8 H, Höhe 0,8 H · Objekt: Radius 1 bis 2 H",
    bau: ({ ziel = [0, 1.1, 0], radius = 4.6, von = -0.5, bis = 0.5, hoehe = 1.45, fov = 50 } = {}) => (k) =>
      ({ pos: aufKreis(ziel, mix(von, bis, EASE.weich(k)), radius, hoehe), ziel: V(ziel), fov, roll: 0 }) },
  boden_folge: { name: "Verfolgung am Boden", gruppe: "objekt", dauer: [1, 2.5], anteil: "gelegentlich",
    text: "Kamera klebt knapp über dem Boden hinter einem fahrenden oder rollenden Objekt (Auto, Ball, Geschoss). Sehr weiter Bildwinkel, der Boden rast vorbei.",
    werte: "Höhe 0,05 bis 0,15 H · 0,5 bis 1 H hinter dem Objekt · Neigung 0° · Bildwinkel 60 bis 70°",
    bau: ({ von = [-4, 0.3, 2], nach = [4, 0.3, 2], hinter = 1.5, hoehe = 0.24, seitlich = 0.35, fov = 66 } = {}) => (k) => {
      const z = V(von).lerp(V(nach), k), r = V(nach).sub(V(von)).setY(0).normalize();
      return { pos: new THREE.Vector3(z.x, hoehe, z.z).addScaledVector(r, -hinter).add(new THREE.Vector3(r.z, 0, -r.x).multiplyScalar(seitlich)), ziel: z.clone().addScaledVector(r, 1.5), fov, roll: 0 };
    } },

  // ---------------------------------------------------------------- Raum und Ausmaß
  pull_out: { name: "Rückfahrt mit Steigen", gruppe: "raum", dauer: [1.5, 4], anteil: "oft",
    text: "Gibt den Raum frei, zeigt, was um die Figur herum ist. Die Kamera steigt dabei immer mit (0,3 bis 1 H).",
    werte: "Abstand 1,5 → 3 H · steigt 0,3 bis 1 H · Bildwinkel 50°",
    bau: ({ ziel = [0, 1.1, 0], abstand = 3.2, weiter = 0.7, hoehe = 1.3, steigen = 1.1, seite = -0.15, fov = 50 } = {}) => (k) =>
      ({ pos: aufKreis(ziel, seite, abstand * (1 + weiter * EASE.raus(k)), hoehe + steigen * EASE.raus(k)), ziel: V(ziel), fov, roll: 0 }) },
  crane: { name: "Kranfahrt", gruppe: "raum", dauer: [1.2, 2.5], anteil: "gelegentlich",
    text: "Aufsteigen, um das Ausmaß zu zeigen (ganze Straße, ganze Armee). Nie steiler als 50°, solange Figuren stehen: Die Kamera weicht dafür nach hinten aus. Mit richtung „ab“ als Herabsinken zur Figur.",
    werte: "Höhe 0,7 → 4 bis 8 H · Abstand 1,5 → 6 bis 12 H · Neigung 0 → −35 bis −50° · Bildwinkel 55 bis 60°",
    bau: ({ ziel = [0, 1, 0], abstand = [3.6, 13], hoehe = [1.3, 10], seite = 0.25, fov = 56, richtung = "auf" } = {}) => (k) => {
      const e = EASE.weich(richtung === "ab" ? 1 - k : k); return { pos: flach(aufKreis(ziel, seite, mix(abstand[0], abstand[1], e), mix(hoehe[0], hoehe[1], e)), ziel), ziel: V(ziel), fov, roll: 0 };
    } },
  luft: { name: "Luftbild ohne Figuren", gruppe: "raum", dauer: [2, 4], anteil: "gelegentlich",
    text: "Ort vorstellen: schräger Blick aus großer Höhe, langsamer Flug nach vorn. Figuren sind hier höchstens Punkte, deshalb werden sie ausgeblendet oder durch Massen ersetzt.",
    werte: "Höhe 15 bis 60 H · Neigung −20 bis −50° · Bildwinkel 55 bis 60°",
    bau: ({ ziel = [0, 0, -4], hoehe = 30, abstand = 44, vor = 9, seite = 0.35, fov = 56 } = {}) => (k) =>
      ({ pos: aufKreis(ziel, seite, abstand - vor * k, hoehe - 2 * k), ziel: V(ziel), fov, roll: 0 }) },
  schnitt: { name: "Schnittansicht", gruppe: "raum", dauer: [2, 4], anteil: "gelegentlich",
    text: "Blick genau von der Seite auf einen aufgeschnittenen Ort (Tunnel, Haus, Schiff, Erdreich) wie in ein Puppenhaus. Kamera fährt senkrecht oder waagerecht, ohne sich zu drehen.",
    werte: "genau senkrecht zur Schnittwand · Neigung 0° · Bildwinkel 40 bis 50° · Fahrt 2 bis 6 H",
    bau: ({ mitte = [0, 0, 0], abstand = 11, von = 2.2, bis = -2.6, fov = 45 } = {}) => (k) => {
      const y = mix(von, bis, EASE.weich(k)); return { pos: new THREE.Vector3(mitte[0], y, mitte[2] + abstand), ziel: new THREE.Vector3(mitte[0], y, mitte[2]), fov, roll: 0 };
    } },

  // ---------------------------------------------------------------- Wechsel und Akzente (ersetzen den Schnitt)
  fly_through: { name: "Durchflug", gruppe: "wechsel", dauer: [0.8, 1.5], anteil: "oft",
    text: "Kamera fliegt durch Fenster, Tür oder Loch in den nächsten Ort. Ersetzt den Schnitt. Stark beschleunigt, Tempo-Spitze in der Mitte.",
    werte: "rund die Hälfte aller Wechsel bei Rick passiert in der Kamera, nicht im Schnitt",
    bau: ({ von = [-7, 7, 11], durch = [-1.5, 2.2, 5], nach = [0.4, 1.3, 3.2], zielVon = [0, 0.5, 0], zielNach = [0, 1.15, 0], fov = 55 } = {}) => {
      const kurve = new THREE.CatmullRomCurve3([V(von), V(durch), V(nach)]);
      return (k) => { const e = EASE.spitze(k); return { pos: kurve.getPoint(e), ziel: V(zielVon).lerp(V(zielNach), e), fov: mix(fov, 50, e), roll: 0 }; };
    } },
  whip: { name: "Reißschwenk", gruppe: "wechsel", dauer: [0.2, 0.4], anteil: "etwa einer alle 5 bis 10 s",
    text: "Sehr schneller Schwenk von einem Motiv zum nächsten, Kamera bleibt am Ort und waagerecht. Verbindet zwei Dinge, die gleichzeitig passieren.",
    werte: "60 bis 120° Schwenk in 0,2 bis 0,4 s · keine Schräglage",
    bau: ({ pos = [0.5, 1.4, 5.5], zielVon = [-6, 1.2, -2], zielNach = [0, 1.15, 0], roll = 0, fov = 52 } = {}) => (k) => {
      const e = EASE.spitze(k); return { pos: V(pos), ziel: V(zielVon).lerp(V(zielNach), e), fov, roll: roll * Math.sin(Math.PI * k) };
    } },
  pov: { name: "Ich-Perspektive", gruppe: "wechsel", dauer: [2, 4], anteil: "selten",
    text: "Blick durch die Augen der Figur. Nur mit einem Rahmen im Vordergrund, der erklärt, wessen Blick das ist (Armaturenbrett, Türspion, Fernglas, Zielfernrohr). Leichtes Schwanken.",
    werte: "Augenhöhe 0,85 H · Bildwinkel 60 bis 65°",
    bau: ({ pos = [0, 1.5, 0.3], blickVon = [-2.5, 1.2, -6], blickNach = [2, 1.3, -6], fov = 62 } = {}) => (k) => {
      const e = EASE.weich(k); return { pos: new THREE.Vector3(pos[0], pos[1] + Math.sin(k * 14) * 0.03, pos[2] - e * 0.6), ziel: V(blickVon).lerp(V(blickNach), e), fov, roll: Math.sin(k * 7) * 0.012 };
    } },
};
export const GRUPPEN = { figur: "Figuren", objekt: "Objekte", raum: "Raum und Ausmaß", wechsel: "Wechsel und Akzente" };

/** Neigung des Blicks in Grad (negativ = nach unten). Zum Prüfen der 50-Grad-Regel. */
export function neigung(z) { const d = z.ziel.clone().sub(z.pos); return Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180 / Math.PI; }

/** Setzt den Kamera-Zustand. t (Sekunden) erzeugt ein kaum sichtbares Schweben: Das Bild steht nie ganz still. */
export function wendeAn(kamera, z, t = 0, schweben = 1) {
  kamera.position.copy(z.pos);
  kamera.position.x += Math.sin(t * 0.9) * 0.018 * schweben; kamera.position.y += Math.sin(t * 1.3 + 1) * 0.014 * schweben;
  const r = z.roll || 0, steil = Math.abs(neigung(z)) > 75;
  if (steil) kamera.up.set(Math.sin(r), 0, -Math.cos(r)); else kamera.up.set(Math.sin(r), Math.cos(r), 0);       // fast senkrecht: „oben“ im Bild ist die Tiefe der Welt
  kamera.lookAt(z.ziel);
  if (kamera.fov !== z.fov) { kamera.fov = z.fov; kamera.updateProjectionMatrix(); }
}

/** Baut eine Fahrt aus { typ, ...Parameter }. */
export const fahrt = ({ typ, ...p }) => FAHRTEN[typ].bau(p);
