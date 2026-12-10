# Ausgabe: ein Reel als Videodatei rendern

Aus einer Einstellungsliste in `stilbibel/reels/` wird eine MP4-Datei: 1080 × 1920, 30 Bilder pro Sekunde, H.264 (yuv420p).
**Ton:** Nennt das Reel eine Tonspur (`ton`), kommt sie ins Video (AAC, 48 kHz). Ohne Tonspur ist das Video stumm. Eine eigene Stimme, Musik und Geräusche erzeugt die Stil-Bibel noch nicht (Teil 6).

## Der eine Befehl

Im Projektordner (dort, wo der Ordner `stilbibel` liegt):

```powershell
node stilbibel/E_pruefen/ausgabe/render.mjs test10
```

`test10` ist der Name des Reels: der Ordner `stilbibel/reels/test10/` mit der Datei `test10.js`. Ergebnis:

| Was | Wo |
|---|---|
| Video | `stilbibel/reels/test10/test10.mp4` |
| Einzelbilder (PNG, nummeriert ab 000000) | `stilbibel/zwischenbilder/test10/` |

Das Skript zeigt zuerst die Einstellungen und die automatische Prüfung (Teil 8), dann den Fortschritt, am Ende die Maße der fertigen Datei. Es braucht kein Internet und lädt nichts nach.

## Weitere Schalter

| Befehl | Wirkung |
|---|---|
| `node stilbibel/E_pruefen/ausgabe/render.mjs test10 --pruefen` | nur die automatische Prüfung ausgeben, nichts rendern |
| `node stilbibel/E_pruefen/ausgabe/render.mjs test10 --zeit 1.5,3.2` | nur die Bilder bei 1,5 s und 3,2 s rendern, nach `stilbibel/zwischenbilder/test10_einzel/`. Gut zum schnellen Nachsehen |
| `--aufraeumen` | Einzelbilder nach dem Zusammensetzen löschen |
| `--crf 16` | Bildqualität (kleiner = besser und größere Datei, 16 ist sehr gut) |
| `--port 8766` | Port des eingebauten Servers. 8765 gehört den Ansichtsseiten und wird nie benutzt |
| `--browser "C:\Pfad\chrome.exe"` | Browser selbst angeben |

## Ansehen im Browser

[E_pruefen/ausgabe/ansicht.html](./ansicht.html) zeigt dasselbe Bild, das ins Video kommt, mit Regler Bild für Bild, daneben das fertige Video.
Adresse über den lokalen Server: `http://localhost:8765/stilbibel/E_pruefen/ausgabe/ansicht.html?reel=test10`
Nach Änderungen an einer Datei die Seite mit Strg + F5 neu laden, sonst zeigt der Browser gern den alten Stand. Das Render-Skript selbst ist davon nicht betroffen, es startet jedes Mal frisch.

## Ein neues Reel anlegen

1. `stilbibel/reels/test10/test10.js` kopieren, zum Beispiel nach `stilbibel/reels/meinreel/meinreel.js` (Ordner und Datei heißen gleich).
2. Text, Einstellungen und Kamerawerte ändern. Die Felder stehen in [D_film/07_ablauf/regeln.md](../../D_film/07_ablauf/regeln.md), Abschnitt 7.3. Die Datei muss die Liste als `export default` liefern.
3. `node stilbibel/E_pruefen/ausgabe/render.mjs meinreel --pruefen`, dann ein paar Bilder mit `--zeit`, dann der ganze Lauf.

## Ein Reel mit Tonspur (Aufnahme)

Beispiel: [reels/pilot01/pilot01.js](../../reels/pilot01/pilot01.js), fertig als `stilbibel/reels/pilot01/pilot01.mp4`.

| Feld im Reel | Bedeutung |
|---|---|
| `ton` | Tondatei, Pfad ab `stilbibel/`, zum Beispiel `"reels/pilot01/louco-travis.m4a"` |
| `worte` | gemessene Wort-Zeiten der Aufnahme: `[[von, bis], …]` in Sekunden, ein Eintrag je Wort des Textes, in derselben Reihenfolge |
| `dauer` | Ende des Videos in Sekunden. Üblich: letztes Wort plus 0,3 bis 0,4 s |

Dann gilt:

- Schnitt, Aktionen (`aufWort`), Effekte und Untertitel folgen der Stimme, nicht der Schätzung aus dem Sprechtempo. Jeder Schnitt liegt 0,05 s vor dem ersten Wort der Einstellung.
- Stimmt die Zahl der Wörter im Text nicht mit der Zahl der Wort-Zeiten überein, bricht das Rendern mit einer Meldung ab.
- Die Tonspur wird auf die Länge des Videos gekürzt, die letzten 0,3 s werden ausgeblendet.
- Auf der Seite „Bild für Bild“ läuft der Ton beim Abspielen mit.
- Die Wort-Zeiten des Pilot-Reels sind mit faster-whisper (Modell large-v3) auf diesem Rechner gemessen und von Hand in die Datei übertragen. Ein Werkzeug dafür gehört noch nicht zur Stil-Bibel.

Ein Reel darf außerdem eigene Orte und ein eigenes Hero-Objekt mitbringen: Die Datei liefert neben der Liste (`export default`) die Baupläne `ORTE` und `HERO`. Eine Einstellung nennt dann `ort: "name"` statt `welt`. Näheres in [D_film/07_ablauf/regeln.md](../../D_film/07_ablauf/regeln.md), Abschnitt 7.3.
Genauso gehen eigene Requisiten (`REQUISITEN`) und eigene Kleidung (`KLEIDER`). Beispiel: [reels/ubahn01/ubahn01.js](../../reels/ubahn01/ubahn01.js) bringt Wagen, Bahnsteig, Tunnel, Sechserträger, Bierdose, Bibel und Talar selbst mit.
Auch eigene Bewegungen (`AKTIONEN`, `STIMMUNGEN`, `HALTUNGEN`) und eigenes Licht (`LICHTER`) kann die Datei liefern. Beispiel: [reels/ubahn02/ubahn02.js](../../reels/ubahn02/ubahn02.js) holt alles Neue aus dem Sammelordner [sammelordner/ubahn02/](../../sammelordner/LIESMICH.md). Aktionen können dabei eigene Schritte (`schub`), ein Gesicht über die Zeit (`gesichtBei`) und die Richtung des gehaltenen Dings (`winkel`) mitgeben, siehe [D_film/07_ablauf/regeln.md](../../D_film/07_ablauf/regeln.md).

## So arbeitet die Ausgabe

| Schritt | Was passiert |
|---|---|
| 1 | `render.mjs` startet einen kleinen Server, der nur auf diesem Rechner erreichbar ist, und öffnet `E_pruefen/ausgabe/ansicht.html` unsichtbar in Chrome (oder Edge) |
| 2 | Die Seite baut die Bühne mit genau 1080 × 1920 Pixeln und ruft für jedes Bild `Reel.zeige(Bildnummer / 30)` auf |
| 3 | Sie wartet, bis jede Figur fertig in ihre Textur gezeichnet ist, und rendert erst dann. Sonst käme die Figur ein Bild zu spät |
| 4 | Blende und Untertitel werden ins Bild gemalt: Montserrat 800, 79,9 px, schwarze Kontur 7,6 px je Seite, Textmitte bei 70 % der Höhe |
| 5 | Jedes Bild geht als PNG an den Server und wird gespeichert |
| 6 | ffmpeg setzt die Bilder zusammen und legt die Tonspur darunter, wenn das Reel eine nennt. Danach wird die Datei nachgemessen (Größe, Bildrate, Bildzahl) |

Gleiche Liste ergibt dasselbe Video: Nichts hängt von der Uhr oder vom Zufall ab.

## Was vorhanden sein muss

| Werkzeug | Stand auf diesem Rechner |
|---|---|
| Node | vorhanden (Version 24) |
| Chrome oder Edge | Chrome vorhanden, wird selbst gefunden |
| ffmpeg und ffprobe | vorhanden (über winget), werden selbst gefunden |

## Bekannte Grenzen

- **Ton nur aus einer fertigen Aufnahme.** Ohne Aufnahme sind die Wort-Zeiten aus dem Text geschätzt (3,0 Wörter pro Sekunde) und das Video ist stumm. Musik und Geräusche mischt die Ausgabe nicht dazu.
- **Untertitel bleiben während der Blende lesbar.** Im Abspieler (`ablauf.html`) liegt die schwarze Blende über dem Text, im Video liegt der Text oben. Wer es wie im Abspieler will: in `render.mjs` an die Adresse `&utUnterBlende=1` anhängen.
- **Schatten der Untertitel:** Im Video hat die schwarze Kontur einen weichen Schatten, wie in Teil 6 beschrieben. Im Abspieler ist dieser Schatten fast nicht zu sehen, weil er dort unter der Kontur liegt. Schrift, Größe, Kontur und Position sind gleich.
- **Zu breite Untertitel** werden nicht umbrochen. Das Skript meldet sie am Ende.
- **Schwarze Bilder** meldet das Skript am Ende als Warnung. Ob ein Bild gut aussieht, prüft es nicht: dafür einzelne Bilder ansehen.
- **Die Türe des Tresors** kann der Abspieler noch nicht öffnen (das Hero-Objekt `tresor` hat die Bewegung, `Reel.zeige` ruft sie aber nicht auf).
- **Warten auf die Figuren:** Die Renderseite zählt dafür die Bilder mit, die `figur3d()` in `C_ort/03_welt_licht/buehne.js` lädt. Zeichnet die Bühne Figuren später einmal auf anderem Weg, muss das Warten in `render.html` angepasst werden.
- **Tempo:** Das Testvideo (319 Bilder) brauchte auf diesem Rechner 70 s: 47 s für die Bilder (rund 0,15 s pro Bild, mit Grafikkarte), 21 s für das Zusammensetzen. Ein Reel von 60 s dauert danach rund 7 Minuten. Ohne Grafikkarte rechnet der Browser trotzdem richtig, nur langsamer. Das Skript nennt die benutzte Grafik in der ersten Zeile.
- **Platz:** Die Einzelbilder des Testvideos belegen 190 MB. Mit `--aufraeumen` werden sie nach dem Zusammensetzen gelöscht.
- **Die Bilder des Videos** sehen etwas anders aus als die kleine Vorschau im Abspieler: mehr Auflösung, das Leuchten (Bloom) fällt bei gleicher Einstellung feiner aus.
