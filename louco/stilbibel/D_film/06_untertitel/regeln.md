# Teil 6: Untertitel & Audio

**Status: Entwurf 1, noch nicht abgestimmt. Der Ton ist nur als Regelwerk und Platzhalter vorhanden.**
Grundsatz: Der Text springt wortgenau mit der Stimme ins Bild, immer an derselben Stelle. Die Stimme beginnt bei 0,0 s und läuft ohne Pause durch.

Baustein: [D_film/06_untertitel/untertitel.js](untertitel.js) · Ansehen: [D_film/06_untertitel/ansicht.html](ansicht.html)

---

## 6.1 Untertitel

| Merkmal | Rick (bei 1080 × 1920) | Unser Wert |
|---|---|---|
| Menge | 1 bis 3 Wörter gleichzeitig | höchstens 3 Wörter und 16 Zeichen |
| Umbruch | Satzzeichen bleiben stehen | nach jedem Satzzeichen beginnt eine neue Einblendung |
| Wechsel | springt ins Bild, keine Blende | gleich |
| Schrift | fette runde Grotesk | Montserrat ExtraBold (Schnitt 800), liegt im Ordner `gemeinsam/schrift/`. Ricks genaue Schrift ist nicht belegt, Montserrat kommt ihr im Vergleichsbild sehr nahe |
| Schreibweise | normal, keine Großbuchstaben-Schrift | gleich |
| Farbe | Weiß, schwarze Kontur 6 bis 8 px, weicher Schatten | Weiß, Kontur 7,5 px |
| Größe | Großbuchstaben 55 bis 65 px hoch | Schriftgröße 80 px (7,4 % der Bildbreite) |
| Position | mittig, bei 70 % der Bildhöhe, immer gleich | gleich |
| Verboten | Farben, Emojis, Bewegung, Hervorhebung einzelner Wörter | gleich |

Sonst steht **kein** Text über dem Bild: keine Titelkarte, kein Logo, kein Aufruf am Ende.

## 6.2 Wort-Zeiten

| Schritt | Regel |
|---|---|
| Vor der Aufnahme | Zeiten werden aus dem Text geschätzt: lange Wörter dauern länger, nach Satzzeichen eine kurze Zäsur (`zeiten(text, { tempo })`) |
| Nach der Aufnahme | die echten Wort-Zeitstempel der Stimme ersetzen die Schätzung. Bild und Untertitel richten sich danach |
| Einblendung | bleibt stehen, bis die nächste kommt (`gruppen(woerter)`) |

## 6.3 Stimme

| Merkmal | Rick | Für uns |
|---|---|---|
| Sprecher | ein Erzähler, ruhig und trocken | gleich |
| Tempo | 3,7 Wörter pro Sekunde (3,36 bis 4,07), Englisch | Deutsch rund 3,0. **Das ist meine Schätzung**, weil deutsche Wörter länger sind. An einer echten Aufnahme prüfen |
| Menge | rund 220 Wörter bei 60 s | Deutsch rund 180 Wörter bei 60 s |
| Start | erstes Wort bei 0,0 s | gleich |
| Ende | letztes Wort rund 0,3 s vor dem Ende | gleich |
| Pausen | keine über 0,3 s | gleich |
| Figurenstimmen | es gibt nur eine Stimme: auch wörtliche Rede spricht der Erzähler | gleich |

## 6.4 Musik und Geräusche

| Spur | Regel |
|---|---|
| Musik | durchgehendes leises Bett, verspielt bis spannend, nie lauter als die Stimme |
| Geräusche | zu fast jeder sichtbaren Aktion, genau auf dem Treffer (Teil 2) |
| Durchflug, Reißschwenk | Rauschen über die Dauer der Fahrt |
| Untertitel | kein Geräusch beim Einblenden |

## 6.5 Abmischung

| Wert | Ziel |
|---|---|
| Lautheit gesamt | −14 LUFS |
| Spitze | höchstens −2 dBTP |
| Schwankung | unter 3 LU (stark verdichtet) |
| Prüfen | mit ffmpeg messen (Filter `ebur128`), ffmpeg ist im Projekt schon in Gebrauch |

## 6.6 Offen (braucht Entscheidungen von dir)

- **Schrift:** erledigt. Montserrat liegt lokal vor (SIL Open Font License, Lizenztext in `schrift/LICENSE`). Der fettere Schnitt Black (900) liegt daneben, falls ExtraBold zu dünn wirkt.
- **Stimme:** selbst sprechen oder künstliche Stimme, und welche. Daran hängen die echten Wort-Zeiten.
- **Musik und Geräusche:** Quelle festlegen. Auf der Ansichtsseite gibt es nur Platzhaltertöne aus dem Rechner.
- **Sprache:** Deutsch oder Englisch. Das ändert Tempo und Wortmenge.
