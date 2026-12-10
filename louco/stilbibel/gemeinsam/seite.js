// Kleine Helfer für alle Ansichtsseiten
import { GRUPPEN, TEILE, titel } from "./inhalt.js";
const q = new URLSearchParams(location.search);
export const param = (name, sonst = null) => q.get(name) ?? sonst;

/** Reihe von Umschaltknöpfen. eintraege = [[id, Beschriftung], ...]. Liefert eine Funktion zum Setzen. */
export function knoepfe(el, eintraege, aktiv, wahl) {
  const setze = (id, melden = true) => { for (const b of el.children) b.classList.toggle("an", b.dataset.id === id); if (melden) wahl(id); };
  for (const [id, text] of eintraege) { const b = document.createElement("button"); b.textContent = text; b.dataset.id = id; b.onclick = () => setze(id); el.appendChild(b); }
  setze(aktiv, false);
  return setze;
}

// ------------------------------------------------------------------ Abspielen nur nach Klick
// Grundsatz aller Ansichtsseiten: Nichts läuft von allein. Jedes Fenster zeigt ein Standbild und hat oben rechts einen Knopf.
// Erst nach dem Klick läuft es, ein zweiter Klick hält es an. So bleibt auch eine Seite mit dreißig Fenstern flüssig.
const FEST = q.has("t") ? parseFloat(q.get("t")) : null;                // ?t=Sekunden: alles steht an dieser Stelle (zum Prüfen), ohne Knöpfe
const SPIELER = [];
let stilDa = false;
function stil() {
  if (stilDa) return; stilDa = true;
  const s = document.createElement("style");
  s.textContent = `.spiel { position: absolute; top: 6px; right: 6px; z-index: 6; width: 30px; height: 30px; padding: 0; border-radius: 50%; background: #1c2030d9; border: 1px solid #ffffff80; color: #fff; cursor: pointer; display: grid; place-items: center; line-height: 0; }
.spiel:hover { border-color: #fff; background: #1c2030; }
.spiel.an { background: #e8e8ee; border-color: #e8e8ee; color: #1c2030; }
.spiel svg { width: 12px; height: 12px; fill: currentColor; display: block; }
.spiel.klein { width: 22px; height: 22px; top: 4px; right: 4px; } .spiel.klein svg { width: 9px; height: 9px; }`;
  document.head.appendChild(s);
}
const ZEICHEN = { los: '<svg viewBox="0 0 12 12"><path d="M2.5 1 L11 6 L2.5 11 Z"/></svg>', halt: '<svg viewBox="0 0 12 12"><path d="M2 1 H5 V11 H2 Z M7 1 H10 V11 H7 Z"/></svg>' };

/** Nur der Knopf oben rechts im Fenster. beiKlick() wird beim Klick gerufen. Liefert setze(laeuft) für das Aussehen. */
export function spielKnopf(fenster, beiKlick) {
  stil();
  if (getComputedStyle(fenster).position === "static") fenster.style.position = "relative";
  const k = document.createElement("button"); k.type = "button"; k.className = "spiel" + (fenster.clientWidth && fenster.clientWidth < 190 ? " klein" : "");
  const setze = (laeuft) => { k.classList.toggle("an", laeuft); k.innerHTML = laeuft ? ZEICHEN.halt : ZEICHEN.los; k.title = laeuft ? "Anhalten" : "Abspielen"; k.setAttribute("aria-label", k.title); };
  k.onclick = (e) => { e.stopPropagation(); beiKlick(); };
  setze(false); fenster.appendChild(k);
  return setze;
}

/**
 * Ein Fenster mit eigener Uhr und Abspiel-Knopf oben rechts.
 *   still:  Zeit des Standbilds, solange noch nie abgespielt wurde (am besten der Moment, der die Bewegung zeigt)
 *   traege: so viele Millisekunden wird ein Standbild nachgezeichnet. 3D-Figuren brauchen ein paar Bilder, bis ihr Bild geladen ist. 0 = ein Bild genügt.
 *   bereit: () => true, sobald das Standbild fertig ist (z. B. alle Figuren gezeichnet)
 * Liefert { laeuft, zeit(), braucht(), frisch(), zeige(still), neu() }.
 *   braucht(): Muss das Fenster in diesem Bild gezeichnet werden? Nur für sichtbare Fenster fragen.
 *   frisch():  Standbild neu zeichnen (etwas wurde umgestellt)
 *   zeige(t):  anderes Standbild (z. B. andere Aktion gewählt). Läuft das Fenster gerade, beginnt es stattdessen von vorn.
 */
export function spieler(fenster, { still = 0, traege = 0, bereit = null } = {}) {
  let basis = still, ab = 0, offen = true, seit = 0, nie = true, setze = () => {};
  const P = {
    fenster, laeuft: false,
    zeit: () => (FEST !== null ? FEST : P.laeuft ? basis + (performance.now() - ab) / 1000 : basis),
    braucht() {
      if (FEST !== null || P.laeuft) return true;
      if (!offen) return false;
      const jetzt = performance.now(); if (!seit) seit = jetzt;
      if (jetzt - seit >= traege && (!bereit || bereit() || jetzt - seit > 3000)) { offen = false; seit = 0; }
      return true;
    },
    frisch() { offen = true; seit = 0; },
    zeige(t = 0) { if (P.laeuft) { basis = 0; ab = performance.now(); } else { basis = t; nie = true; } P.frisch(); },
    neu() { P.zeige(0); },
    starte() { if (P.laeuft) return; if (nie) basis = 0; nie = false; ab = performance.now(); P.laeuft = true; setze(true); },
    halte() { if (!P.laeuft) return; basis = P.zeit(); P.laeuft = false; setze(false); P.frisch(); },
  };
  if (FEST === null) setze = spielKnopf(fenster, () => (P.laeuft ? P.halte() : P.starte()));
  SPIELER.push(P);
  return P;
}
// Wird irgendwo etwas umgestellt (Knopf, Regler), zeichnen die betroffenen Standbilder neu: innerhalb einer Karte nur diese, sonst alle.
for (const art of ["click", "input", "change"]) document.addEventListener(art, (e) => {
  if (e.target.closest?.(".spiel")) return;
  const k = e.target.closest?.(".karte");
  for (const P of SPIELER) if (!k || k.contains(P.fenster)) P.frisch();
}, true);

/**
 * Bildschleife. Mit ?t=Sekunden in der Adresse steht das Bild an dieser Stelle still (zum Prüfen).
 * Seiten mit einem großen Bild (#bild): Die Schleife legt den Abspiel-Knopf selbst an, bild(t) wird nur gerufen, wenn es läuft oder etwas umgestellt wurde.
 * Seiten mit vielen Fenstern: Jedes Fenster hat seinen eigenen spieler(), bild() fragt dessen braucht() und zeit().
 */
export function schleife(bild, { fenster = document.getElementById("bild"), still = 0, traege = 500 } = {}) {
  const P = fenster ? spieler(fenster, { still, traege }) : null;
  const api = { spieler: P, zeit: () => (P ? P.zeit() : FEST ?? 0), neu: () => P?.neu(), frisch: () => P?.frisch() };
  if (FEST !== null) { let n = 0; const w = () => { bild(FEST); if (n++ < 25) setTimeout(w, 120); }; w(); }
  else { const weiter = q.has("uhr") ? (f) => setTimeout(f, 33) : (f) => requestAnimationFrame(f);     // ?uhr: Takt aus der Uhr statt aus dem Bildschirm, läuft auch im Hintergrund-Tab (zum Prüfen)
    const f = () => { if (!P || P.braucht()) bild(api.zeit()); weiter(f); }; weiter(f); }
  return api;
}

/** Hilfslinien für die Kadrierung 9:16: Mittelachse, Kopfzone, Untertitelzone bei 70 %. */
export function hilfslinien(bildEl) {
  const d = document.createElement("div"); d.id = "linien";
  d.innerHTML = '<b></b><i style="top:33.3%">oberes Drittel: Kopf</i><i style="top:50%">Mitte</i><u></u><i style="top:75%;border:0">Untertitelzone 65–75 %</i>';
  bildEl.appendChild(d);
  return (an) => d.classList.toggle("an", an);
}

/** Untertitel-Ebene über dem Bild. */
export function untertitelEbene(bildEl, breite) {
  const d = document.createElement("div"); d.id = "ut"; d.style.fontSize = (breite * 0.074).toFixed(1) + "px"; bildEl.appendChild(d);
  return (text) => { if (d.textContent !== text) d.textContent = text; };
}

// ------------------------------------------------------------------ Sprungleiste: auf jeder Ansichtsseite oben dieselbe Zeile
// Sie zeigt die fünf Gruppen aus inhalt.js mit allen Teilen, hebt die aktuelle Seite hervor und führt zu deren Regeln.
// Die Seiten selbst müssen dafür nichts tun: Wer seite.js lädt, bekommt die Leiste. Nicht beim Rendern (?auto) und nicht mit ?ohneleiste.
function sprungleiste() {
  if (q.has("auto") || q.has("ohneleiste") || document.getElementById("sprungleiste")) return;
  const WURZEL = new URL("../", import.meta.url), hin = (p) => new URL(p, WURZEL).href, pfad = (p) => new URL(p.split("?")[0], WURZEL).pathname;
  const istRegeln = location.pathname === pfad("gemeinsam/regeln.html");
  const hier = istRegeln ? TEILE.find((t) => t.regeln === q.get("datei")) : TEILE.find((t) => pfad(t.seite) === location.pathname);
  const s = document.createElement("style");
  s.textContent = `#sprungleiste { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; padding: 7px 20px; background: #151827; border-bottom: 1px solid #343b58; font: 13px/1.4 system-ui, sans-serif; color: #e8e8ee; }
#sprungleiste a { color: #c9d2ee; text-decoration: none; padding: 2px 7px; border-radius: 5px; font-weight: 400; }
#sprungleiste a:hover { background: #343b58; color: #fff; }
#sprungleiste a.an { background: #e8e8ee; color: #1c2030; font-weight: 600; }
#sprungleiste a.heim { font-weight: 700; color: #fff; padding-left: 0; }
#sprungleiste .gr { display: flex; align-items: center; gap: 1px; white-space: nowrap; }
#sprungleiste .gr b { color: #e2b84a; font-weight: 700; margin-right: 3px; }
#sprungleiste .re { margin-left: auto; border: 1px solid #5a6388; }`;
  document.head.appendChild(s);
  const n = document.createElement("nav"); n.id = "sprungleiste"; n.setAttribute("aria-label", "Stil-Bibel");
  n.innerHTML = `<a class="heim" href="${hin("index.html")}" title="Zur Übersicht mit Suche">Stil-Bibel</a>`
    + GRUPPEN.map((g) => `<span class="gr" title="${g.name}: ${g.frage}"><b>${g.buchstabe}</b>${g.teile.map((t) => `<a href="${hin(t.seite)}" class="${hier && !istRegeln && t.regeln === hier.regeln ? "an" : ""}" title="${titel(t)}">${t.kurz}</a>`).join("")}</span>`).join("")
    + (hier ? (istRegeln ? `<a class="re" href="${hin(hier.seite)}">${hier.kurz} ansehen</a>` : `<a class="re" href="${hin("gemeinsam/regeln.html")}?datei=${encodeURIComponent(hier.regeln)}">Regeln lesen</a>`) : "");
  document.body.insertBefore(n, document.body.firstChild);
}
if (document.body) sprungleiste(); else document.addEventListener("DOMContentLoaded", sprungleiste);
