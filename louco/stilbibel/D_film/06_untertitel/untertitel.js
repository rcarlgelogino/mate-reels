// Untertitel (Stil-Bibel Teil 6).
// Rick: 1 bis 3 Wörter gleichzeitig, wechseln wortgenau mit der Stimme, springen ohne Blende ins Bild.
// Weiß mit schwarzer Kontur, immer an derselben Stelle (70 % der Bildhöhe), nie animiert, keine Farben, keine Emojis.

export const UT = {
  maxWoerter: 3, maxZeichen: 16,      // pro Einblendung
  position: 0.70,                     // Anteil der Bildhöhe, Textmitte
  groesse: 0.074,                     // Schriftgröße als Anteil der Bildbreite (80 px bei 1080)
  kontur: 0.095,                      // Konturstärke je Seite als Anteil der Schriftgröße (≈ 7,5 px bei 1080)
  schrift: "Montserrat ExtraBold (800), liegt in stilbibel/schrift/",
};
export const TEMPO = { en: 3.7, de: 3.0 };   // Wörter pro Sekunde. Englisch gemessen bei Rick, Deutsch geschätzt (längere Wörter)

const SATZZEICHEN = /[.!?:;,…“”"]$/;
/**
 * Schätzt Wort-Zeiten aus dem Text, solange es noch keine Sprachaufnahme gibt.
 * Lange Wörter dauern länger, nach Satzzeichen folgt eine kurze Zäsur. Im fertigen Reel kommen
 * die Zeiten aus der Aufnahme (Wort-Zeitstempel) und ersetzen diese Schätzung.
 */
export function zeiten(text, { tempo = TEMPO.de, start = 0 } = {}) {
  const w = text.trim().split(/\s+/);
  const gewicht = w.map((x) => 2.2 + Math.min(12, x.replace(/[^\p{L}\p{N}]/gu, "").length) * 0.55 + (/[.!?]/.test(x) ? 1.6 : /[,:;]/.test(x) ? 0.7 : 0));
  const summe = gewicht.reduce((a, b) => a + b, 0), gesamt = w.length / tempo;
  let t = start; return w.map((wort, i) => { const d = gesamt * gewicht[i] / summe, o = { wort, von: t, bis: t + d, i }; t += d; return o; });
}

/** Fasst Wörter zu Einblendungen zusammen: höchstens 3 Wörter und 16 Zeichen, Umbruch nach jedem Satzzeichen. */
export function gruppen(woerter) {
  const g = []; let a = [];
  const ende = () => { if (a.length) { g.push({ text: a.map((x) => x.wort).join(" "), von: a[0].von, bis: a[a.length - 1].bis, woerter: a }); a = []; } };
  for (const w of woerter) {
    const laenge = a.reduce((n, x) => n + x.wort.length + 1, 0) + w.wort.length;
    if (a.length >= UT.maxWoerter || (a.length && laenge > UT.maxZeichen)) ende();
    a.push(w); if (SATZZEICHEN.test(w.wort)) ende();
  }
  ende();
  for (let i = 0; i + 1 < g.length; i++) g[i].bis = g[i + 1].von;      // bleibt stehen, bis die nächste Einblendung kommt
  return g;
}
export function aktuell(gr, t) { for (const g of gr) if (t >= g.von && t < g.bis) return g; return null; }
