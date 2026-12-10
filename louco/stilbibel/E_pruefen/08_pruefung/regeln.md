# Teil 8: Qualitätsprüfung

**Status: Entwurf 1, noch nicht abgestimmt.**
Grundsatz: Erst prüft der Rechner die Einstellungsliste gegen Ricks Messwerte, dann prüft ein Mensch das fertige Bild.

Baustein: [E_pruefen/08_pruefung/pruefung.js](pruefung.js) · Ansehen: [E_pruefen/08_pruefung/ansicht.html](ansicht.html) (Demo-Reel und dasselbe Reel mit eingebauten Fehlern)

---

## 8.1 Automatische Prüfung

Drei Ergebnisse: **gut**, **prüfen** (begründen oder ändern), **Fehler** (muss weg).

| Gruppe | Prüfung | Soll | Bei Verstoß |
|---|---|---|---|
| Sprache | Erstes Wort | bei 0,0 s | Fehler |
| Sprache | Ende nach dem letzten Wort | rund 0,3 s | Fehler |
| Sprache | Sprechtempo | Englisch 3,36 bis 4,07, Deutsch 2,7 bis 3,3 Wörter pro Sekunde (Deutsch geschätzt) | prüfen |
| Sprache | Satzlänge | höchstens 18 Wörter | prüfen |
| Sprache | Zuschauerfragen | mindestens eine | prüfen |
| Aufbau | Sechs Abschnitte in Reihenfolge | Hook, Setup, Spott, Eskalation, Auflösung, Schlussbild | Fehler |
| Aufbau | Hook | höchstens 4 bis 5 s | prüfen |
| Aufbau | Spott | Zitat im Text und eine sprechende Figur | Fehler |
| Aufbau | Schlussbild | 2 bis 4 s | prüfen |
| Kamera | Länge einer Einstellung (Median) | 1,3 bis 3 s | prüfen |
| Kamera | Längste Einstellung | höchstens 4,9 s | Fehler |
| Kamera | Längen nicht getaktet | Streuung mindestens 0,25 (Rick: 1,05) | prüfen |
| Kamera | Kein Stillstand | jede Einstellung hat eine Fahrt | Fehler |
| Kamera | Identische Fahrt zweimal hintereinander | nie | Fehler |
| Kamera | Gleicher Fahrt-Typ in Folge | höchstens zweimal | prüfen |
| Kamera | Anteil Zu- und Rückfahrten | 45 bis 85 % (Rick: 72 %) | prüfen |
| Kamera | Reißschwenks | höchstens einer pro 15 s | prüfen |
| Kamera | Ortswechsel | längster Aufenthalt höchstens 12 s | prüfen |
| Wort und Bild | Jede Einstellung nennt, was sie zeigt | Feld `zeigt` gesetzt | Fehler |
| Wort und Bild | Aktionen sitzen auf einem Wort des Satzes | immer | Fehler |
| Wort und Bild | Ohne Aktion | höchstens 6 s | prüfen |
| Wort und Bild | Hero-Objekt | mindestens dreimal im Bild, einmal per Nahfahrt | prüfen |
| Wort und Bild | Gleiche Figur, Pose und Miene | höchstens zweimal in Folge | prüfen |
| Untertitel | Wörter pro Einblendung | 1 bis 3 | Fehler |
| Untertitel | Lesezeit pro Einblendung | mindestens 0,12 s | prüfen |

Grenzen: Die Prüfung liest nur die Liste. Sie sieht kein Bild und hört keinen Ton. Ob `zeigt` wirklich im Bild ist, prüft sie nicht, nur ob es benannt wurde.

## 8.2 Von Hand am fertigen Reel

| Prüfung | Frage |
|---|---|
| Stumm-Test | Ohne Ton und ohne Untertitel: Versteht man, wer was tut und warum es schiefgeht? |
| Erstes Bild | Zeigt Bild 1 schon die Handlung aus dem Hook? |
| Untertitelzone | Verdeckt der Text nie ein Gesicht oder das Hero-Objekt? |
| Figur lesbar | Kopf in jeder Lichtstimmung hell genug, Kontur geschlossen? |
| Füße | Rutscht beim Gehen kein Fuß? |
| Hand und Objekt | Bleibt jedes Objekt in derselben Hand, ohne zu springen? |
| Ton | −14 LUFS, Spitze höchstens −2 dBTP, keine Pause über 0,3 s (mit ffmpeg messen) |
| Vergleich mit Rick | Drei Standbilder neben drei von Rick: Figurgröße im Bild, Farbkraft, Schriftgröße |

Die Vergleichsbilder von Rick liegen in `_reference/` und bleiben intern.

## 8.3 Offen

- Messung am fertigen Video (Bewegung in jedem Bild, Lautheit, Pausen) als Programm. Dafür muss erst die Video-Ausgabe aus Teil 7 stehen.
- Die Grenzwerte für Deutsch (Tempo, Wortmenge) sind geschätzt.
- Faktenprüfung des Skripts ist Handarbeit und steht nicht in der automatischen Prüfung.
