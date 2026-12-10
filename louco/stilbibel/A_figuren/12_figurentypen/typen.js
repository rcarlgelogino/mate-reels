// Teil 12 · Figurentypen: wiederkehrende Figuren mit festem Aussehen (Pfarrer und alle, die noch dazukommen).
// Ein Typ legt fest: Kleidung, Frisur, typische Gesichter. Dazu nennt er Requisit und Bewegung, die zu ihm gehören.
// Die Basisfigur bleibt dieselbe (Teil 1). Ein Typ zieht ihr nur etwas an.
//
// So kommt ein Typ ins Reel:
//   import { rolle, kleider } from "../../A_figuren/12_figurentypen/typen.js";
//   export const KLEIDER = { ...kleider("pfarrer") };                  // die Kleidung des Typs für das Reel bereitstellen
//   rollen: { pastor: rolle("pfarrer") }                               // die Rolle bekommt Kleidung und Frisur des Typs
// Einzelne Werte lassen sich überschreiben: rolle("pfarrer", { frisur: undefined }).
//
// Neuer Typ: Kleidung als Funktion schreiben (liefert SVG, wird auf den Körper zugeschnitten: x -200 bis 200, y 250 bis 720,
// Schulter 372, Hüfte 640). Sie bekommt { ruecken: true }, wenn die Figur von hinten gezeigt wird. Unten in FIGURENTYPEN eintragen. Er erscheint dann von allein auf der Ansichtsseite.
import { INK } from "../01_figuren/figur.js";

// ------------------------------------------------------------------ Kleidung der Typen
/** Schwarzer Talar: Falten mit Lichtkante, Schulterpasse, weißer Kragen mit Beffchen, Kreuz an einer Kette. Von hinten: Mittelfalte und Kragenrand. */
function talar({ ruecken = false } = {}) {
  let s = `<rect x="-200" y="250" width="400" height="470" fill="#211f29"/>`;
  s += `<path d="M -200,250 L 200,250 L 200,372 Q 0,430 -200,372 Z" fill="#2b2935"/><path d="M -200,372 Q 0,430 200,372" fill="none" stroke="#14131a" stroke-width="6"/>`;                              // Schulterpasse
  for (const [x, b] of [[-132, -10], [-82, -6], [-34, -3], [34, 3], [82, 6], [132, 10]]) s += `<path d="M ${x},${404 - Math.abs(x) * 0.12} Q ${x + b},560 ${x + b * 1.6},720" stroke="#14131a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M ${x + 11},${410 - Math.abs(x) * 0.12} Q ${x + b + 11},560 ${x + b * 1.6 + 11},720" stroke="#3d3b4a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (ruecken) {                                                                                             // von hinten: kein Kreuz, kein Beffchen. Mittelfalte, Kragenrand im Nacken, Aufhänger
    s += `<path d="M 0,402 Q 2,560 0,720" stroke="#14131a" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M 12,408 Q 14,560 12,720" stroke="#3d3b4a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M -84,262 Q 0,288 84,262 L 84,284 Q 0,312 -84,284 Z" fill="#F4F1E8" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    s += `<path d="M -12,318 Q 0,338 12,318" fill="none" stroke="#3d3b4a" stroke-width="6" stroke-linecap="round"/>`;
    return s;
  }
  s += `<path d="M -60,268 Q 0,318 60,268" fill="none" stroke="#c9ccd2" stroke-width="5"/><path d="M -46,290 Q -30,390 0,452 Q 30,390 46,290" fill="none" stroke="#c9a53a" stroke-width="5"/>`;                // Kette
  s += `<rect x="-10" y="444" width="20" height="92" rx="4" fill="#E9C24A" stroke="${INK}" stroke-width="6"/><rect x="-34" y="466" width="68" height="20" rx="4" fill="#E9C24A" stroke="${INK}" stroke-width="6"/><rect x="-4" y="452" width="6" height="76" rx="2" fill="#f6dc7c"/>`;
  s += `<path d="M -92,262 Q 0,300 92,262 L 92,296 Q 0,338 -92,296 Z" fill="#F4F1E8" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;                                                     // Kragen
  s += `<path d="M -40,322 L -5,326 L -7,408 L -40,404 Z" fill="#F4F1E8" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M 40,322 L 5,326 L 7,408 L 40,404 Z" fill="#F4F1E8" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;   // Beffchen
  s += `<path d="M -30,340 L -14,342 M 30,340 L 14,342" stroke="#d6d1c2" stroke-width="4" stroke-linecap="round"/>`;
  return s;
}

// ------------------------------------------------------------------ Die Typen
// kleidung = Name, unter dem das Reel die Kleidung kennt.  kleid = die Zeichnung dazu.
// gesichter = Gesichter aus Teil 1, die zu diesem Typ passen (das erste ist sein Ruhegesicht).
// raum = was die Ansichtsseite ihm im Raum mitgibt: Requisit (aus REQUISITEN einer Datei) und Schleife (aus STIMMUNGEN einer Datei). Darf fehlen.
// dazu = was sonst zu ihm gehört: [Art, Name, Datei ab stilbibel/, Stand]. Stand "sammelordner" heißt: noch nicht im Baukasten.
export const FIGURENTYPEN = {
  pfarrer: {
    name: "Pfarrer",
    text: "Schwarzer Talar mit Schulterpasse und Falten, weißer Kragen mit Beffchen, goldenes Kreuz an einer Kette, kurze braune Haare. "
      + "Tritt freundlich und überzeugt auf, wird streng, wenn ihm jemand widerspricht.",
    kleidung: "talar", kleid: talar, frisur: "kurz",
    gesichter: ["froh", "streng", "wuetend", "nervoes", "schock"],
    raum: { requisit: { datei: "B_dinge/04_objekte/objekte.js", name: "bibel" }, stimmung: { datei: "A_figuren/02_animation/animation.js", name: "predigen" } },
    dazu: [
      ["Requisit", "Bibel", "B_dinge/04_objekte/objekte.js", "baukasten"],
      ["Bewegung", "Predigen (Schleife, von vorn)", "A_figuren/02_animation/animation.js", "baukasten"],
      ["Bewegung", "Buchschlag", "A_figuren/02_animation/animation.js", "baukasten"],
    ],
  },
};

/** Rolle für ein Reel: Kleidung und Frisur des Typs. extra überschreibt einzelne Werte. */
export function rolle(typ, extra = {}) {
  const T = FIGURENTYPEN[typ]; if (!T) throw new Error("Figurentyp gibt es nicht: " + typ);
  return { kleidung: T.kleidung, frisur: T.frisur, ...extra };
}
/** Kleidung der genannten Typen für ein Reel (export const KLEIDER = { ...kleider("pfarrer") }). Ohne Namen: alle. */
export function kleider(...typen) {
  return Object.fromEntries((typen.length ? typen : Object.keys(FIGURENTYPEN)).map((t) => { const T = FIGURENTYPEN[t]; if (!T) throw new Error("Figurentyp gibt es nicht: " + t); return [T.kleidung, T.kleid]; }));
}
/** Zum direkten Zeichnen mit figur() oder figur3d().zeichne(): { kleidung: Funktion, frisur }. */
export function aussehen(typ) { const T = FIGURENTYPEN[typ]; return { kleidung: T.kleid, frisur: T.frisur }; }
