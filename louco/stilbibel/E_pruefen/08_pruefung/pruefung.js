// Qualitätsprüfung (Stil-Bibel Teil 8).
// Prüft ein Reel (Liste von Einstellungen mit Zeitplan) gegen die bei Rick gemessenen Werte.
// Jede Prüfung liefert: ok | warn | fehler, den gemessenen Wert und den Sollwert.
import { zeitplan } from "../../D_film/07_ablauf/reel.js";
import { UT } from "../../D_film/06_untertitel/untertitel.js";

const rund = (x, n = 1) => x.toFixed(n).replace(".", ",");
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const BEAT_FOLGE = ["hook", "setup", "spott", "eskalation", "aufloesung", "punch"];

export function pruefe(reel) {
  const plan = zeitplan(reel), S = reel.shots, W = plan.woerter, D = plan.dauer, E = [];
  const add = (gruppe, name, stand, ist, soll, hinweis = "") => E.push({ gruppe, name, stand, ist, soll, hinweis });
  const dauern = S.map((s) => s.bis - s.von), text = S.map((s) => s.text).join(" ");

  // ---- Sprache und Takt
  add("Sprache", "Erstes Wort", W[0].von <= 0.05 ? "ok" : "fehler", rund(W[0].von, 2) + " s", "0,00 s", "Kein Vorspann, kein Logo, keine Stille.");
  const rest = D - W[W.length - 1].bis;
  add("Sprache", "Ende nach dem letzten Wort", rest <= 0.4 ? "ok" : "fehler", rund(rest, 2) + " s", "≈ 0,3 s", "Schlussbild, dann sofort Ende. Kein Abspann.");
  const tempo = W.length / (W[W.length - 1].bis - W[0].von), sollT = reel.sprache === "en" ? [3.36, 4.07] : [2.7, 3.3];
  add("Sprache", "Sprechtempo", tempo >= sollT[0] && tempo <= sollT[1] ? "ok" : "warn", rund(tempo, 2) + " Wörter/s", rund(sollT[0], 2) + " bis " + rund(sollT[1], 2), reel.sprache === "en" ? "Bei Rick gemessen." : "Für Deutsch geschätzt (Rick, Englisch: 3,7).");
  const saetze = text.split(/(?<=[.!?][“”"»]?)\s+/), laengen = saetze.map((x) => x.split(/\s+/).length), lang = saetze.filter((x, i) => laengen[i] > 18);
  add("Sprache", "Satzlänge", lang.length ? "warn" : "ok", "längster Satz " + Math.max(...laengen) + " Wörter", "höchstens 18", lang[0] ? "Zu lang: „" + lang[0].slice(0, 60) + "…“" : "Kurze Hauptsätze, Alltagssprache.");
  const fragen = (text.match(/\?/g) || []).length;
  add("Sprache", "Zuschauerfragen", fragen >= 1 ? "ok" : "warn", String(fragen), "mindestens 1", "„Aber warum?“ hält die Spannung (Rick: rund eine pro Reel).");

  // ---- Aufbau
  const folge = S.map((s) => s.beat).filter((b, i, a) => b !== a[i - 1]);
  add("Aufbau", "Sechs Abschnitte in Reihenfolge", JSON.stringify(folge) === JSON.stringify(BEAT_FOLGE) ? "ok" : "fehler", folge.join(" → "), BEAT_FOLGE.join(" → "));
  const hookEnde = S.filter((s) => s.beat === "hook").at(-1)?.bis ?? 99;
  add("Aufbau", "Hook", hookEnde <= 5.5 ? "ok" : "warn", rund(hookEnde) + " s", "höchstens 4 bis 5 s", "Ein Satz mit eingebautem Widerspruch.");
  const spott = S.filter((s) => s.beat === "spott"), rede = spott.some((s) => /[„"«]/.test(s.text)) && spott.some((s) => s.figuren.some((f) => f.spricht));
  add("Aufbau", "Spott in wörtlicher Rede", rede ? "ok" : "fehler", rede ? "Zitat vorhanden, Figur spricht" : "fehlt", "Zitat und sprechende Figur");
  const punch = S.filter((s) => s.beat === "punch"), pd = punch.length ? punch.at(-1).bis - punch[0].von : 0;
  add("Aufbau", "Schlussbild", pd >= 1.5 && pd <= 4.5 ? "ok" : "warn", rund(pd) + " s", "2 bis 4 s");

  // ---- Kamera und Schnitt
  add("Kamera", "Länge einer Einstellung (Median)", median(dauern) >= 1.0 && median(dauern) <= 3 ? "ok" : "warn", rund(median(dauern)) + " s", "1,3 bis 3 s", "Rick: Median 1,3 s je Kamerabewegung, neuer Moment alle 1,5 bis 3 s.");
  const zuLang = S.filter((s) => s.bis - s.von > 4.9);
  add("Kamera", "Längste Einstellung", zuLang.length ? "fehler" : "ok", rund(Math.max(...dauern)) + " s", "höchstens 4,9 s", zuLang[0] ? "Einstellung " + zuLang[0].nr + " teilen." : "");
  const mittel = dauern.reduce((a, b) => a + b, 0) / dauern.length, vk = Math.sqrt(dauern.reduce((a, b) => a + (b - mittel) ** 2, 0) / dauern.length) / mittel;
  add("Kamera", "Längen wirken nicht getaktet", vk >= 0.25 ? "ok" : "warn", "Streuung " + rund(vk, 2), "mindestens 0,25", "Gleich lange Einstellungen sehen nach Baukasten aus (Rick: 1,05).");
  const still = S.filter((s) => !s.kamera?.typ);
  add("Kamera", "Kein Stillstand", still.length ? "fehler" : "ok", still.length ? "Einstellung " + still.map((s) => s.nr).join(", ") + " ohne Fahrt" : "jede Einstellung hat eine Fahrt", "0 stehende Einstellungen");
  const gleich = []; for (let i = 1; i < S.length; i++) if (JSON.stringify(S[i].kamera) === JSON.stringify(S[i - 1].kamera)) gleich.push(S[i].nr);
  add("Kamera", "Keine identische Fahrt zweimal hintereinander", gleich.length ? "fehler" : "ok", gleich.length ? "Einstellung " + gleich.join(", ") : "keine", "keine");
  let serie = 1, maxSerie = 1; for (let i = 1; i < S.length; i++) { serie = S[i].kamera?.typ === S[i - 1].kamera?.typ ? serie + 1 : 1; maxSerie = Math.max(maxSerie, serie); }
  add("Kamera", "Gleicher Fahrt-Typ in Folge", maxSerie <= 2 ? "ok" : "warn", maxSerie + "×", "höchstens 2×");
  const zuRueck = S.filter((s) => ["push_in", "pull_out", "macro"].includes(s.kamera?.typ)).length / S.length;
  add("Kamera", "Anteil Zu- und Rückfahrten", zuRueck >= 0.45 && zuRueck <= 0.85 ? "ok" : "warn", Math.round(zuRueck * 100) + " %", "45 bis 85 %", "Rick: 72 %. Akzente (Reißschwenk, Durchflug) bleiben selten.");
  const akzent = S.filter((s) => s.kamera?.typ === "whip").length;
  add("Kamera", "Reißschwenks", akzent <= Math.max(2, D / 15) ? "ok" : "warn", String(akzent), "höchstens 1 pro 15 s");
  const orte = []; S.forEach((s) => { const wo = s.ort ?? s.welt; if (!orte.length || orte.at(-1).welt !== wo) orte.push({ welt: wo, von: s.von, bis: s.bis }); else orte.at(-1).bis = s.bis; });
  const ortMax = Math.max(...orte.map((o) => o.bis - o.von));
  add("Kamera", "Ortswechsel", ortMax <= 12 ? "ok" : "warn", "längster Aufenthalt " + rund(ortMax) + " s", "alle 5 bis 10 s", "Per Durchflug oder Blende von 0,3 s.");

  // ---- Wort und Bild
  const ohne = S.filter((s) => !s.zeigt);
  add("Wort und Bild", "Jede Einstellung zeigt etwas aus ihrem Satz", ohne.length ? "fehler" : "ok", ohne.length ? "fehlt bei " + ohne.map((s) => s.nr).join(", ") : "überall benannt", "Feld „zeigt“ gesetzt");
  const aktion = S.filter((s) => s.figuren.some((f) => (f.aktion && !f.schleife) || f.gesichtNach) || s.effekt);      // Schleifen (Tanzen) brauchen kein Wort
  const daneben = aktion.filter((s) => { const w = s.effekt?.aufWort ?? s.figuren.find((f) => f.aufWort)?.aufWort; return !w || !s.text.toLowerCase().includes(w.toLowerCase()); });
  add("Wort und Bild", "Aktionen sitzen auf einem Wort des Satzes", daneben.length ? "fehler" : "ok", daneben.length ? "Einstellung " + daneben.map((s) => s.nr).join(", ") : aktion.length + " Aktionen, alle wortgenau", "jede Aktion hat ihr Wort");
  const ruhig = []; let seit = 0;
  S.forEach((s) => { const lebt = s.figuren.some((f) => f.aktion || f.geht || f.spricht || f.gesichtNach) || s.effekt; if (lebt) seit = 0; else { seit += s.bis - s.von; if (seit > 6) ruhig.push(s.nr); } });
  add("Wort und Bild", "Nie länger als 6 s ohne Aktion", ruhig.length ? "warn" : "ok", ruhig.length ? "ab Einstellung " + ruhig[0] : "eingehalten", "höchstens 6 s");
  const hero = S.filter((s) => s.hero).length, nah = S.filter((s) => s.kamera?.typ === "macro").length;
  add("Wort und Bild", "Hero-Objekt kehrt wieder", hero >= 3 && nah >= 1 ? "ok" : "warn", hero + "× im Bild, " + nah + "× per Nahfahrt", "mindestens 3× im Bild, 1× Nahfahrt");
  const kenn = (s) => s.figuren.map((f) => f.rolle + (f.pose || "") + (f.aktion || "") + (f.gesicht || "")).join("|"), posen = [];
  for (let i = 2; i < S.length; i++) if (kenn(S[i]) === kenn(S[i - 1]) && kenn(S[i]) === kenn(S[i - 2])) posen.push(S[i].nr);
  add("Wort und Bild", "Wiederholungs-Prüfer: gleiche Figur, Pose und Miene", posen.length ? "warn" : "ok", posen.length ? "dreimal in Folge bis Einstellung " + posen.join(", ") : "keine dreifache Wiederholung", "höchstens 2× in Folge");

  // ---- Untertitel
  const zuViel = plan.gruppen.filter((g) => g.woerter.length > UT.maxWoerter), kurz = plan.gruppen.filter((g) => g.bis - g.von < 0.12);
  add("Untertitel", "Wörter pro Einblendung", zuViel.length ? "fehler" : "ok", "höchstens " + Math.max(...plan.gruppen.map((g) => g.woerter.length)), "1 bis 3");
  add("Untertitel", "Lesezeit pro Einblendung", kurz.length ? "warn" : "ok", "kürzeste " + rund(Math.min(...plan.gruppen.map((g) => g.bis - g.von)), 2) + " s", "mindestens 0,12 s");

  const zahl = { ok: 0, warn: 0, fehler: 0 }; for (const e of E) zahl[e.stand]++;
  return { ergebnisse: E, zahl, dauer: D, woerter: W.length, einstellungen: S.length };
}

/** Von Hand zu prüfen, weil es nur am fertigen Bild und Ton zu sehen ist. */
export const HANDPRUEFUNG = [
  ["Stumm-Test", "Ohne Ton und ohne Untertitel ansehen: Versteht man, wer was tut und warum es schiefgeht?"],
  ["Erstes Bild", "Zeigt Bild 1 schon die Handlung aus dem Hook? Kein leerer Einstieg."],
  ["Untertitelzone", "Verdeckt der Text bei 70 % der Höhe nie ein Gesicht oder das Hero-Objekt?"],
  ["Figur lesbar", "Ist der Kopf in jeder Lichtstimmung hell genug, die Kontur geschlossen?"],
  ["Füße", "Rutscht beim Gehen kein Fuß über den Boden?"],
  ["Hand und Objekt", "Bleibt jedes gehaltene Objekt in derselben Hand, ohne zu springen?"],
  ["Ton", "Integrierte Lautheit −14 LUFS, Spitze höchstens −2 dBTP, keine Pause über 0,3 s."],
  ["Vergleich mit Rick", "Drei Standbilder neben drei Standbilder aus Ricks Reels legen: Figurgröße im Bild, Farbkraft, Schriftgröße."],
];

/** Dasselbe Reel mit eingebauten Fehlern, um zu zeigen, was der Prüfer findet. */
export function schlechtesBeispiel(reel) {
  const r = structuredClone(reel);
  r.shots = r.shots.filter((s) => s.beat !== "spott");
  r.shots.forEach((s, i) => { if (i > 1 && i < 8) s.kamera = { typ: "push_in", ziel: [0, 1.1, 0] }; if (i % 3 === 0) delete s.zeigt; if (s.effekt) s.effekt.aufWort = "Banane"; });
  r.shots[1].text = "obwohl er eigentlich ganz genau wusste, dass an diesem einen Knopf schon seit vielen Jahren überhaupt kein einziges Kabel mehr dranhing und auch nie wieder eines dranhängen würde.";
  r.shots[1].kamera = null; r.tempo = 4.2;
  return r;
}
