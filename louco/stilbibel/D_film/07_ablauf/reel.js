// Skript und Ablauf pro Reel (Stil-Bibel Teil 7).
// Ein Reel ist eine Liste von Einstellungen (Shots). Jede Einstellung gehört zu genau einem Satz oder
// Satzteil und legt fest: Ort, Licht, Kamerafahrt, Figuren, Aktion auf dem Schlüsselwort, Effekt.
// Aus dieser Liste wird das Bild für jeden Zeitpunkt berechnet. Gleiche Liste = gleiches Reel, auf jedem Rechner.
import { THREE, figur3d, baueWelt, setzeLicht, MASS } from "../../C_ort/03_welt_licht/buehne.js";
import { fahrt, wendeAn } from "../05_kamera/kamera.js";
import { REQUISITEN, HERO, Effekte } from "../../B_dinge/04_objekte/objekte.js";
import { leerlauf, sprechend, ruck, spiegeln, kopfDreh, AKTIONEN, HALTUNGEN, STIMMUNGEN } from "../../A_figuren/02_animation/animation.js";
import { zeiten, gruppen, aktuell, TEMPO } from "../06_untertitel/untertitel.js";
import { POSEN, KLEIDUNG, gehPose, gehPoseVorn, gehWeg, GEH_DAUER, blinzeln } from "../../A_figuren/01_figuren/figur.js";

export const BEATS = {
  hook: { name: "Hook", farbe: "#ff8a6a", soll: [0, 4], text: "Ein Satz, eine widersprüchliche Handlung als Tatsache. Das Bild zeigt genau diese Handlung ab dem ersten Bild." },
  setup: { name: "Setup", farbe: "#f0c060", soll: [4, 12], text: "„Du musst wissen:“ Ort, Einsatz und Problem in zwei bis drei Sätzen." },
  spott: { name: "Spott", farbe: "#9bd18a", soll: [12, 25], text: "Eine Nebenfigur verspottet den Helden in wörtlicher Rede. Hier sprechen Figuren, das Gesicht wechselt." },
  eskalation: { name: "Eskalation", farbe: "#6fb3e8", soll: [25, 45], text: "„Also … Aber … Dann …“ im Präsens. Jede Satzkette steigert. Ein bis zwei Zuschauerfragen („Aber warum?“)." },
  aufloesung: { name: "Auflösung", farbe: "#b79cf0", soll: [45, 57], text: "Der echte Mechanismus, erklärt über einen Alltagsvergleich." },
  punch: { name: "Schlussbild", farbe: "#f08ac0", soll: [57, 61], text: "Ironische Umkehr in 2 bis 4 Sekunden. Danach sofort Ende, kein Abspann." },
};
export const GEH_TEMPO = gehWeg() * MASS / GEH_DAUER;      // Einheiten pro Sekunde, damit die Füße nicht rutschen

// ------------------------------------------------------------------ Demo-Reel (halbe Länge, zeigt die Form; die Fakten im Text sind nicht geprüft)
const K = [0.42, 0, 0.14];                                  // Platz des Hero-Objekts neben der Figur
export const DEMO = {
  titel: "Der Knopf ohne Kabel", sprache: "de", tempo: TEMPO.de, hero: "knopf",
  rollen: { planer: { kleidung: "hemd", frisur: "kurz" }, chef: { kleidung: "jacke" }, a: { kleidung: "jacke", frisur: "kurz" }, b: { kleidung: "hemd" } },
  shots: [
    { beat: "hook", text: "Er drückte den Knopf an der Ampel 47 Mal,", zeigt: "Knopf", welt: "strasse", licht: "mittag",
      kamera: { typ: "fly_through", von: [-7, 7, 11], durch: [-2, 2.4, 6], nach: [0.6, 1.25, 3.5], zielVon: [0.2, 0.3, 0], zielNach: [0.2, 1.05, 0] },
      hero: K, figuren: [{ rolle: "planer", pos: [0, 0, 0], aktion: "druecken", aufWort: "drückte", gesicht: "streng" }], effekt: { typ: "schockwelle", aufWort: "drückte", pos: "hero" } },
    { beat: "hook", text: "obwohl er wusste, dass kein Kabel dranhing.", zeigt: "Knopf", welt: "strasse", licht: "mittag",
      kamera: { typ: "macro", ziel: [0.42, 0.6, 0.14], abstand: [2.6, 1.7], seite: 0.55 }, hero: K, figuren: [{ rolle: "planer", pos: [0, 0, 0], gesicht: "ueberlegen" }] },
    { beat: "setup", text: "Du musst wissen: Die Stadt hatte ein Problem.", zeigt: "Stadt", welt: "strasse", licht: "mittag",
      kamera: { typ: "crane", ziel: [0, 1, 0], abstand: [5, 12], hoehe: [1.4, 9], seite: -0.3 }, hero: K,
      figuren: [{ rolle: "planer", pos: [0, 0, 0] }, { rolle: "a", pos: [-2.2, 0, -0.6], gesicht: "streng" }, { rolle: "b", pos: [2.4, 0, -0.9], gesicht: "nervoes" }] },
    { beat: "setup", text: "Fußgänger hassten das Warten", zeigt: "Fußgänger", welt: "strasse", licht: "mittag",
      kamera: { typ: "push_in", ziel: [-1.5, 1.15, 0.9], abstand: 4.4, naeher: 0.2, seite: -0.2 },
      figuren: [{ rolle: "a", pos: [-2.1, 0, 0.9], pose: "huefte", gesicht: "streng", gesichtNach: "wuetend", aufWort: "hassten" }, { rolle: "b", pos: [-0.9, 0, 0.7], gesicht: "streng" }] },
    { beat: "setup", text: "und liefen einfach bei Rot los.", zeigt: "Fußgänger", welt: "strasse", licht: "mittag",
      kamera: { typ: "follow", folgt: "a", versatz: [0.9, 0.15, 4.6] }, figuren: [{ rolle: "a", geht: { von: [-2.1, 0, 0.9], richtung: 1 } }, { rolle: "b", pos: [-0.9, 0, 0.2], gesicht: "schock" }] },
    { beat: "spott", text: "Der Chef lachte nur:", zeigt: "Chef", welt: "raum", licht: "mittag", blende: true,
      kamera: { typ: "push_in", ziel: [0.9, 1.2, -1.2], abstand: 4.2, naeher: 0.25, seite: 0.25 },
      figuren: [{ rolle: "chef", pos: [0.9, 0, -1.2], gesicht: "froh", haelt: "becher" }, { rolle: "planer", pos: [-1.1, 0, -1.5], gesicht: "streng" }] },
    { beat: "spott", text: "„Sollen wir ihnen vielleicht Kekse hinstellen?“", zeigt: "Chef", welt: "raum", licht: "mittag",
      kamera: { typ: "orbit", ziel: [0.3, 1.15, -1.3], radius: 4.3, von: 0.35, bis: -0.2, hoehe: 1.3 },
      figuren: [{ rolle: "chef", pos: [0.9, 0, -1.2], gesicht: "ueberlegen", spricht: true, haelt: "becher", aktion: "zucken", aufWort: "Kekse" }, { rolle: "planer", pos: [-1.1, 0, -1.5], gesicht: "streng", gesichtNach: "wuetend", aufWort: "Kekse" }] },
    { beat: "eskalation", text: "Also schraubt der Planer überall Knöpfe an.", zeigt: "Knöpfe", welt: "strasse", licht: "golden", blende: true,
      kamera: { typ: "push_in", ziel: [0.2, 1.0, 0], abstand: 5.2, naeher: 0.22, seite: 0.3, hoehe: 1.15 }, hero: K,
      figuren: [{ rolle: "planer", pos: [0, 0, 0], aktion: "schlag", aufWort: "Knöpfe", gesicht: "streng" }], effekt: { typ: "staub", aufWort: "Knöpfe", pos: "hero" } },
    { beat: "eskalation", text: "Aber er schließt keinen einzigen an.", zeigt: "Knopf", welt: "strasse", licht: "golden",
      kamera: { typ: "macro", ziel: [0.42, 0.45, 0.14], abstand: [1.9, 2.5], seite: -0.5, hoehe: 0.1 }, hero: K, figuren: [{ rolle: "planer", pos: [0, 0, 0], gesicht: "ueberlegen" }] },
    { beat: "eskalation", text: "Dann passiert etwas Seltsames:", zeigt: "Fußgänger", welt: "strasse", licht: "golden",
      kamera: { typ: "pull_out", ziel: [0.3, 1.1, 0.2], abstand: 3.4, weiter: 0.55, seite: 0.2 }, hero: K,
      figuren: [{ rolle: "a", geht: { von: [-3.2, 0, 0.5], richtung: 1 } }, { rolle: "b", pos: [1.5, 0, 0.3], gesicht: "neutral" }] },
    { beat: "eskalation", text: "Alle bleiben stehen.", zeigt: "Fußgänger", welt: "strasse", licht: "golden",
      kamera: { typ: "push_in", ziel: [0.3, 1.1, 0.3], abstand: 5.0, naeher: 0.14, seite: -0.25 }, hero: K,
      figuren: [{ rolle: "a", pos: [-0.9, 0, 0.5], gesicht: "neutral" }, { rolle: "b", pos: [1.5, 0, 0.3], gesicht: "neutral" }] },
    { beat: "eskalation", text: "Aber warum?", zeigt: "Planer", welt: "strasse", licht: "golden",
      kamera: { typ: "whip", pos: [0.3, 1.35, 4.4], zielVon: [-6, 1.6, -3], zielNach: [-2.4, 1.2, -0.8], roll: 0.2 },
      figuren: [{ rolle: "planer", pos: [-2.4, 0, -0.8], aktion: "zucken", aufWort: "warum", gesicht: "ueberlegen" }] },
    { beat: "aufloesung", text: "Nun, wer drückt, glaubt, er hat etwas getan.", zeigt: "Knopf", welt: "strasse", licht: "golden",
      kamera: { typ: "push_in", ziel: [0.25, 1.05, 0], abstand: 4.6, naeher: 0.24, seite: 0.18, hoehe: 1.2 }, hero: K,
      figuren: [{ rolle: "a", pos: [0, 0, 0], aktion: "druecken", aufWort: "drückt", gesicht: "streng", gesichtNach: "froh" }], effekt: { typ: "schockwelle", aufWort: "drückt", pos: "hero" } },
    { beat: "aufloesung", text: "Es ist wie beim Pusten auf heiße Suppe:", zeigt: "Suppe", welt: "raum", licht: "golden", blende: true,
      kamera: { typ: "push_in", ziel: [-0.2, 1.05, -0.9], abstand: 3.3, naeher: 0.28, seite: -0.3, hoehe: 1.2 },
      figuren: [{ rolle: "b", pos: [0, 0, -0.9], gesicht: "nervoes", haelt: "becher" }] },
    { beat: "aufloesung", text: "Es hilft kaum, aber man fühlt sich besser.", zeigt: "Suppe", welt: "raum", licht: "golden",
      kamera: { typ: "pull_out", ziel: [0, 1.15, -0.9], abstand: 2.6, weiter: 0.45, seite: 0.3 },
      figuren: [{ rolle: "b", pos: [0, 0, -0.9], gesicht: "nervoes", gesichtNach: "froh", aufWort: "besser", haelt: "becher" }] },
    { beat: "punch", text: "Und der Chef?", zeigt: "Chef", welt: "strasse", licht: "golden", blende: true,
      kamera: { typ: "whip", pos: [0.4, 1.3, 4.6], zielVon: [5, 1.4, -2], zielNach: [0.2, 1.1, 0], roll: -0.18 }, hero: K,
      figuren: [{ rolle: "chef", pos: [0, 0, 0], gesicht: "nervoes" }] },
    { beat: "punch", text: "Der drückt jetzt selbst. Jeden Morgen.", zeigt: "Knopf", welt: "strasse", licht: "golden",
      kamera: { typ: "pull_out", ziel: [0.2, 1.1, 0], abstand: 3.2, weiter: 0.7, seite: -0.25 }, hero: K,
      figuren: [{ rolle: "chef", pos: [0, 0, 0], aktion: "druecken", aufWort: "drückt", gesicht: "nervoes", gesichtNach: "grimasse" }, { rolle: "planer", pos: [-1.9, 0, -0.9], gesicht: "ueberlegen", haelt: "becher" }],
      effekt: { typ: "schockwelle", aufWort: "drückt", pos: "hero" } },
  ],
};

// ------------------------------------------------------------------ Zeitplan: aus Text und Sprechtempo, oder aus einer Aufnahme
export const SCHNITT_VOR_WORT = 0.05;                        // Mit Aufnahme: Der Schnitt liegt ein bis zwei Bilder vor dem ersten Wort der Einstellung
/**
 * Ergänzt jede Einstellung um von, bis und ihre Wörter. Liefert { woerter, gruppen, dauer }.
 * Ohne Aufnahme werden die Wort-Zeiten aus dem Text geschätzt (reel.tempo).
 * Mit Aufnahme stehen sie im Reel: reel.worte = [[von, bis], ...], ein Eintrag je Wort des Textes, in derselben Reihenfolge.
 * Dann folgen Schnitt, Aktionen, Effekte und Untertitel genau der Stimme. reel.ton nennt die Tondatei, reel.dauer das Ende des Videos.
 */
export function zeitplan(reel) {
  const text = reel.shots.map((s) => s.text).join(" "); let w;
  if (reel.worte) {
    const wort = text.trim().split(/\s+/);
    if (wort.length !== reel.worte.length) throw new Error(`Reel „${reel.titel}“: Der Text hat ${wort.length} Wörter, die Aufnahme ${reel.worte.length} Wort-Zeiten.`);
    w = wort.map((x, i) => ({ wort: x, von: reel.worte[i][0], bis: reel.worte[i][1], i }));
  } else w = zeiten(text, { tempo: reel.tempo });
  let i = 0;
  for (const s of reel.shots) { const n = s.text.trim().split(/\s+/).length; s.woerter = w.slice(i, i + n); s.von = s.woerter[0].von; i += n; }
  if (reel.worte) reel.shots.forEach((s, j) => { s.von = j ? Math.max(reel.shots[j - 1].von + 0.2, s.von - SCHNITT_VOR_WORT) : 0; });
  const ende = reel.dauer ?? w[w.length - 1].bis + 0.3;
  reel.shots.forEach((s, j) => { s.bis = j + 1 < reel.shots.length ? reel.shots[j + 1].von : ende; s.nr = j + 1; });
  const g = gruppen(w); if (reel.worte && g.length) g[g.length - 1].bis = ende;      // die letzte Einblendung bleibt bis zum Schluss stehen
  return { woerter: w, gruppen: g, dauer: ende };
}
/** Zeitpunkt, an dem ein Wort der Einstellung beginnt (Aktionen und Effekte sitzen wortgenau). */
export function wortZeit(shot, wort) {
  const x = wort && shot.woerter.find((w) => w.wort.toLowerCase().includes(wort.toLowerCase()));
  return x ? x.von : shot.von;
}

// ------------------------------------------------------------------ Abspieler
const SEITE = { becher: "L", handy: "L", schaufel: "R", schild: "R" };      // alles andere: rechte Hand
const dunkler = (hex, f = 0.74) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
/**
 * Abspieler. Zusätze für Reels mit eigenen Orten (siehe reels/pilot01/pilot01.js):
 *   orte:  { name: { bau(B) => Gruppe } }. Eine Einstellung mit ort: "name" zeigt diese Gruppe statt einer Welt aus buehne.js.
 *          Die Gruppe darf userData.zeige({ t, lokal, k, shot, B }) haben: wird in jedem Bild gerufen (Bewegung am Ort, z. B. Lichtkegel).
 *   hero:  { bau(), hoehe, skala } als eigenes Hero-Objekt, wenn es keines aus objekte.js ist.
 * Zusätze je Figur einer Einstellung:
 *   haltung: Name aus HALTUNGEN (sitzVorn, sitzSeite …) · stimmung: Name aus STIMMUNGEN (läuft als Schleife, bringt ihr Gesicht mit)
 *   schleife: true = die Aktion wiederholt sich (Tanzen, Jubeln) · huepft: Höhe in Metern, im Takt der Aktion
 *   groesse: Maßstab der Figur (Riese) · ruecken: true = von hinten · Rolle mit farbe: "#rrggbb" färbt die Kleidung
 * Zusätze je Einstellung: effekte: [{ typ, aufWort | nach, pos, groesse }] für mehrere Effekte.
 *
 * Zusätze seit dem Reel „Streit in der U-Bahn“ (reels/ubahn01/ubahn01.js):
 *   requisiten: { name: { halt, bau() } } und kleider: { name: () => SVG } als eigene Requisiten und Kleidung des Reels.
 *   Je Figur:
 *     spiegel: true      Pose gespiegelt (schaut, schlägt, tritt nach links statt nach rechts)
 *     kopf: -1..1        Kopf nach links oder rechts gewendet
 *     hand: "L" | "R"    in welcher Hand das Requisit liegt (bei spiegel: true ist die Schlaghand die linke)
 *     reaktion: true     die Aktion BEGINNT auf dem Wort (Getroffener), statt dort ihren Treffer zu haben (Schläger). Davor gilt haltung oder pose.
 *     ab: Sekunden       die Aktion beginnt so lange nach dem Schnitt, ohne Schlüsselwort (für Abläufe zu zweit: beide mit demselben ab)
 *     imTakt: true       Stimmung oder Schleife läuft ab dem Schnitt, ohne den kleinen Versatz je Figur (für Bewegungen zu zweit; ab verschiebt den Einstieg)
 *     sichtbarAb         "Wort" oder Sekunden: Die Figur erscheint erst dann (Rauswurf, Auftritt mitten im Satz)
 *   Eigene Bewegungen eines Reels: aktionen, stimmungen, haltungen (Aufbau wie in A_figuren/02_animation/animation.js) werden zu denen des Baukastens dazugenommen.
 *     Eine Aktion darf mitbringen: schub(t) = Meter, die sie selbst in Blickrichtung zurücklegt (Schrittfolge; bei spiegel: true in die Gegenrichtung, die Kamera „mit“ folgt),
 *     gesichtBei(t) = Gesicht über die Zeit (null = Gesicht der Einstellung), winkel(t) = Richtung des gehaltenen Requisits in Grad (0 = senkrecht, siehe figur.halte).
 *     Eine Stimmung darf in bei(t) neben pose und gesicht auch winkel liefern.
 *     weg: { nach: [x, y, z], aufWort | ab, dauer, bogen, art, gang }
 *                        Die Figur bewegt sich von pos nach nach. Start auf dem Wort oder ab Sekunden nach dem Schnitt, sonst sofort.
 *                        bogen = Flughöhe in Metern, art = "linear" | "raus" (schnell los, bremst) | "weich", gang = "vorn" | "seite" (Gehbewegung dazu).
 *   Je Kamera: mit: "rolle"  Die Kamera fährt mit dieser Figur mit (gleiche Strecke wie ihr weg), anteil: 0..1 dämpft das.
 *   Der Ort bekommt in zeige() zusätzlich rollen: { name: Figur-Mesh } und kann so auf Figuren reagieren (Staubwolke um die Kämpfenden).
 */
export class Reel {
  constructor(B, reel, { untertitel = null, blende = null, orte = null, hero = null, requisiten = null, kleider = null, aktionen = null, stimmungen = null, haltungen = null } = {}) {
    Object.assign(this, { B, reel, untertitel, blendeEl: blende, orte: orte || {}, ortGr: {}, requisiten: { ...REQUISITEN, ...(requisiten || {}) },
      aktionen: { ...AKTIONEN, ...(aktionen || {}) }, stimmungen: { ...STIMMUNGEN, ...(stimmungen || {}) }, haltungen: { ...HALTUNGEN, ...(haltungen || {}) } });
    Object.assign(this, zeitplan(reel));
    this.fig = {}; let saat = 1;
    for (const [id, r] of Object.entries(reel.rollen)) { const { farbe, ...rest } = r, eigen = kleider?.[r.kleidung];
      this.fig[id] = { f: figur3d(B), r: eigen ? { ...rest, kleidung: eigen } : farbe ? { ...rest, kleidung: () => KLEIDUNG[r.kleidung || "hemd"]({ farbe, dunkel: dunkler(farbe) }) } : rest, saat: saat++, haelt: null }; }
    const H = hero || (reel.hero ? HERO[reel.hero] : null), skala = hero ? hero.skala ?? 1 : 0.74;
    this.hero = H ? H.bau() : new THREE.Group(); this.hero.scale.setScalar(skala); this.hero.visible = false; B.szene.add(this.hero);
    this.effekte = new Effekte(B); this.druck = []; this.hilf = new THREE.Vector3();
    for (const s of reel.shots) {
      for (const e of [s.effekt, ...(s.effekte || [])]) { if (!e) continue;
        const t0 = e.aufWort ? wortZeit(s, e.aufWort) : s.von + (e.nach || 0), p = e.pos === "hero" ? [s.hero[0], s.hero[1] + (H?.hoehe ?? 0) * skala, s.hero[2] + 0.05] : e.pos;
        this.effekte.starte(e.typ, p, t0, { saat: s.nr, groesse: e.groesse ?? 0.8 }); }
      for (const f of s.figuren) if (f.aktion === "druecken") this.druck.push(wortZeit(s, f.aufWort));
    }
  }
  /** Zeigt eine Welt aus buehne.js (welt) oder einen eigenen Ort des Reels (ort). Eigene Orte werden beim ersten Mal gebaut. */
  stelleOrt(s) {
    const { B } = this;
    if (!s.ort) { for (const g of Object.values(this.ortGr)) g.visible = false; if (B.weltName !== s.welt) baueWelt(B, s.welt); B.welt.visible = true; return null; }
    if (!B.welt) baueWelt(B, this.reel.welt || "wiese");                   // Himmel und Lampenlisten hängen an einer Welt; sie selbst bleibt unsichtbar
    B.welt.visible = false;
    if (!this.ortGr[s.ort]) { const O = this.orte[s.ort]; if (!O) throw new Error("Ort „" + s.ort + "“ fehlt in den Orten des Reels");
      const g = O.bau(B); g.name = "ort " + s.ort; B.szene.add(g); this.ortGr[s.ort] = g; if (B.licht) setzeLicht(B, B.licht); }
    for (const [n, g] of Object.entries(this.ortGr)) g.visible = n === s.ort;
    return this.ortGr[s.ort];
  }
  shotBei(t) { const S = this.reel.shots; let i = 0; while (i + 1 < S.length && S[i + 1].von <= t) i++; return S[i]; }
  zeige(t) {
    const { B } = this, s = this.shotBei(Math.max(0, Math.min(t, this.dauer - 0.001))), k = Math.min(1, Math.max(0, (t - s.von) / (s.bis - s.von)));
    const ort = this.stelleOrt(s);
    if (B.licht !== s.licht) setzeLicht(B, s.licht);
    // Hero-Objekt
    this.hero.visible = !!s.hero; if (s.hero) this.hero.position.set(...s.hero);
    this.hero.userData.zeige?.(t);
    let tief = 0; for (const d of this.druck) if (t >= d && t < d + 0.45) tief = 1 - (t - d) / 0.45; this.hero.userData.druecke?.(tief);
    // Figuren
    const imBild = {}; let folgt = null, mit = null;
    for (const f of s.figuren) {
      const F = this.fig[f.rolle], lokal = t - s.von; imBild[f.rolle] = true;
      const ausloeser = f.aufWort ? wortZeit(s, f.aufWort) : null;
      let pose, pos, stimm = null, wink = null, schub = 0;
      const gr = f.groesse || 1;
      if (f.geht) { pos = [f.geht.von[0] + f.geht.richtung * GEH_TEMPO * gr * lokal, f.geht.von[1], f.geht.von[2]]; pose = gehPose((lokal / GEH_DAUER) % 1, f.geht.richtung); }
      else {
        pos = f.pos;
        if (f.stimmung) { const m = this.stimmungen[f.stimmung].bei(f.imTakt ? lokal + (f.ab || 0) : t + F.saat * 0.7); pose = m.pose; stimm = m.gesicht; wink = m.winkel ?? null; }      // imTakt: Zeit ab dem Schnitt, ohne Versatz je Figur (für Bewegungen zu zweit)
        else if (f.aktion) { const A = this.aktionen[f.aktion]; let ta = null;
          if (f.schleife) { const takt = A.dauer + 0.12, u = (lokal + (f.imTakt ? 0 : F.saat * 0.37 * takt)) % takt; pose = A.pose(u);       // jede Figur leicht versetzt: Eine Menge bewegt sich nie im Gleichschritt
            if (f.huepft) pos = [pos[0], pos[1] + f.huepft * gr * Math.max(0, Math.sin(Math.PI * Math.min(1, u / A.dauer))), pos[2]]; }
          else if (f.ab !== undefined) { ta = Math.max(0, lokal - f.ab); pose = A.pose(ta); }                                                // ab: Die Aktion beginnt so viele Sekunden nach dem Schnitt (ohne Schlüsselwort)
          else if (f.reaktion) { if (t >= ausloeser) ta = t - ausloeser; pose = ta === null ? (f.haltung ? this.haltungen[f.haltung] : POSEN[f.pose || "stand"]) : A.pose(ta); }
          else { const start = Math.max(s.von, ausloeser - (A.treffer ?? A.phasen[1])); ta = Math.max(0, t - start); pose = A.pose(ta); }
          if (ta !== null) { stimm = A.gesichtBei?.(ta) ?? null; wink = A.winkel?.(ta) ?? null; schub = A.schub?.(ta) || 0; } }      // Zusätze der Aktion: Gesicht über die Zeit, Richtung des Requisits, eigene Strecke
        else if (f.haltung) pose = this.haltungen[f.haltung];
        else pose = POSEN[f.pose || "stand"];
        if (!f.stimmung) pose = leerlauf(pose, t, F.saat);
        if (f.weg) { const W = f.weg, t0 = W.aufWort ? wortZeit(s, W.aufWort) : s.von + (W.ab || 0), d = W.dauer ?? Math.max(0.1, s.bis - t0), u = Math.min(1, Math.max(0, (t - t0) / d));
          const e = W.art === "raus" ? 1 - (1 - u) * (1 - u) : W.art === "weich" ? u * u * (3 - 2 * u) : u;
          pos = [pos[0] + (W.nach[0] - pos[0]) * e, pos[1] + (W.nach[1] - pos[1]) * e + (W.bogen || 0) * Math.sin(Math.PI * u), pos[2] + (W.nach[2] - pos[2]) * e];
          if (W.gang && u > 0 && u < 1) pose = W.gang === "vorn" ? gehPoseVorn(((t - t0) / GEH_DAUER) % 1) : gehPose(((t - t0) / GEH_DAUER) % 1, Math.sign(W.nach[0] - f.pos[0]) || 1); }
      }
      if (schub) pos = [pos[0] + (f.spiegel ? -schub : schub) * gr, pos[1], pos[2]];                   // Schrittfolge der Aktion: Die Figur wandert, die Füße stehen in der Welt fest
      if (f.spiegel) { pose = spiegeln(pose); if (wink !== null) wink = -wink; }
      if (f.kopf) pose = kopfDreh(pose, f.kopf);
      // Kippen, Fliegen, Liegen: Die Bildfläche der Figur ist nur so breit wie eine stehende Figur. Eine gedrehte Pose (dreh, versatz) würde am Rand abgeschnitten.
      // Darum wird die Figur aufrecht gezeichnet und die ganze Fläche gedreht und verschoben (unten, nach zuKamera). Was sie hält, dreht sich mit.
      F.lage = pose.dreh || pose.versatz?.[0] || pose.versatz?.[1] ? { dreh: pose.dreh || 0, versatz: pose.versatz || [0, 0], gr } : null;
      if (F.lage) pose = { ...pose, dreh: 0, versatz: [0, 0] };
      const nach = ausloeser !== null && t >= ausloeser, gName = nach && f.gesichtNach ? f.gesichtNach : (stimm ?? f.gesicht ?? "neutral");
      if (f.gesichtNach && !f.geht) pose = ruck(pose, t - ausloeser);
      F.f.mesh.position.set(...pos); F.f.mesh.scale.setScalar(gr);
      F.f.mesh.visible = f.sichtbarAb === undefined || t >= (typeof f.sichtbarAb === "string" ? wortZeit(s, f.sichtbarAb) : s.von + f.sichtbarAb);      // sichtbarAb: Die Figur erscheint erst auf diesem Wort oder nach so vielen Sekunden
      const hand = f.haelt ? f.hand || SEITE[f.haelt] || "R" : "", inHand = f.haelt ? f.haelt + "|" + hand : null;
      if (F.haelt !== inHand) { F.f.loslassen("L"); F.f.loslassen("R"); if (f.haelt) F.f.halte(hand, this.requisiten[f.haelt].bau(), this.requisiten[f.haelt].halt); F.haelt = inHand; }
      const still = typeof gName === "string" && ["neutral", "streng", "ueberlegen"].includes(gName);
      F.f.zeichne({ pose, gesicht: f.spricht && typeof gName === "string" ? sprechend(gName, t, F.saat) : gName, ...F.r, ruecken: !!f.ruecken, blinzeln: still ? blinzeln(t, F.saat) : 0, winkel: wink !== null && hand ? { [hand]: wink } : null });
      if (s.kamera.folgt === f.rolle) folgt = { pos, f };
      if (s.kamera.mit === f.rolle) mit = [pos[0] - f.pos[0], pos[2] - f.pos[2]];
    }
    for (const [id, F] of Object.entries(this.fig)) if (!imBild[id]) F.f.mesh.visible = false;
    // Kamera
    let kam = s.kamera;
    if (kam.typ === "follow" && folgt) { const v = folgt.f.geht.von, d = (s.bis - s.von) * GEH_TEMPO * folgt.f.geht.richtung; kam = { ...kam, von: [v[0], 1.1, v[2]], nach: [v[0] + d, 1.1, v[2]] }; }
    const { folgt: _, mit: _m, anteil = 1, ...werte } = kam, bild = fahrt(werte)(k);
    if (mit) { bild.pos.x += mit[0] * anteil; bild.ziel.x += mit[0] * anteil; bild.pos.z += mit[1] * anteil; bild.ziel.z += mit[1] * anteil; }
    wendeAn(B.kamera, bild, t);
    for (const F of Object.values(this.fig)) { F.f.zuKamera(B.kamera); const m = F.f.mesh, l = F.lage; m.rotation.z = 0; F.f.fleck.visible = !l || Math.abs(l.dreh) < 20;
      if (l && m.visible) { m.position.add(this.hilf.set(l.versatz[0] * MASS * l.gr, -l.versatz[1] * MASS * l.gr, 0).applyEuler(m.rotation)); m.rotation.z = -l.dreh * Math.PI / 180; } }
    ort?.userData.zeige?.({ t, lokal: t - s.von, k, shot: s, B, rollen: this.meshes ??= Object.fromEntries(Object.entries(this.fig).map(([id, F]) => [id, F.f.mesh])) });          // nach der Kamera: Der Ort darf auf ihren Standort reagieren (die Menge macht ihr Platz)
    this.effekte.zeige(t);
    B.render();
    // Untertitel und Blende
    const g = aktuell(this.gruppen, t); this.untertitel?.(g ? g.text : "");
    if (this.blendeEl) {
      const naechster = this.reel.shots[s.nr]; let a = 0;
      if (s.blende) a = Math.max(a, 1 - (t - s.von) / 0.16);
      if (naechster?.blende) a = Math.max(a, 1 - (naechster.von - t) / 0.14);
      this.blendeEl.style.opacity = Math.max(0, Math.min(1, a)).toFixed(2);
    }
    return { shot: s, k, gruppe: g };
  }
}
