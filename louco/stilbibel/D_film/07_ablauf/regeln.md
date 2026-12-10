# Teil 7: Skript & Ablauf pro Reel

**Status: Entwurf 1, noch nicht abgestimmt.**
Grundsatz: Ein Reel ist eine **Liste von Einstellungen**. Jede Einstellung gehört zu einem Satz oder Satzteil und zeigt wörtlich, wovon er spricht. Aus der Liste wird das Bild berechnet: gleiche Liste, gleiches Reel.

Baustein: [D_film/07_ablauf/reel.js](reel.js) · Ansehen: [D_film/07_ablauf/ansicht.html](ansicht.html) (Demo-Reel mit 17 Einstellungen, 33 s)

---

## 7.1 Sechs Abschnitte

Zeiten für ein Reel von 60 s (Rick: Median 61 s).

| Nr. | Abschnitt | Zeit | Inhalt |
|---|---|---|---|
| 1 | Hook | 0 bis 4 s | Ein Satz. Eine widersprüchliche Handlung als Tatsache. Das erste Bild zeigt genau diese Handlung |
| 2 | Setup | 4 bis 12 s | „Du musst wissen:“ Ort, Einsatz und Problem in zwei bis drei Sätzen |
| 3 | Spott | 12 bis 25 s | Eine Nebenfigur verspottet den Helden in wörtlicher Rede. Hier bewegt sich ein Mund |
| 4 | Eskalation | 25 bis 45 s | „Also … Aber … Dann …“ im Präsens. Ein bis zwei Zuschauerfragen („Aber warum?“) |
| 5 | Auflösung | 45 bis 57 s | Der echte Mechanismus, erklärt über einen Alltagsvergleich |
| 6 | Schlussbild | letzte 2 bis 4 s | Ironische Umkehr. Danach sofort Ende, kein Aufruf |

## 7.2 Sprache

| Regel | Wert |
|---|---|
| Sätze | kurz, höchstens 18 Wörter, Alltagssprache |
| Zeit | Vergangenheit in Hook und Setup, Präsens ab der Eskalation |
| Zahlen | eine konkrete, schräge Zahl im Hook („47 Mal“) |
| Wortmenge | Englisch rund 220 Wörter für 60 s, Deutsch rund 180 (Schätzung, siehe Teil 6) |
| Fakten | jede Aussage wird vor dem Bau geprüft. Das Demo-Reel ist erfunden und **keine** Vorlage |

## 7.3 Eine Einstellung

| Feld | Bedeutung | Beispiel |
|---|---|---|
| `beat` | Abschnitt | `"hook"` |
| `text` | der gesprochene Satzteil | `"Er drückte den Knopf an der Ampel 47 Mal,"` |
| `zeigt` | das Substantiv aus dem Satz, das im Bild ist | `"Knopf"` |
| `welt`, `licht` | Ort und Stimmung (Teil 3) | `"strasse"`, `"mittag"` |
| `kamera` | Fahrt mit Werten (Teil 5) | `{ typ: "macro", ziel: [...], abstand: [2.6, 1.7] }` |
| `hero` | Platz des Hero-Objekts, wenn es im Bild ist | `[0.42, 0, 0.14]` |
| `figuren` | wer wo steht, mit Pose, Gesicht, Aktion, Requisit | siehe unten |
| `effekt` | Effekt und das Wort, auf dem er kommt (Teil 4) | `{ typ: "schockwelle", aufWort: "drückte" }` |
| `blende` | Ortswechsel mit kurzer Blende | `true` |

Felder einer Figur: `rolle`, `pos` oder `geht` (Start und Richtung), `pose`, `gesicht`, `gesichtNach` (Wechsel auf dem Wort), `aktion`, `aufWort`, `spricht`, `haelt`.

Zusätze seit dem Pilot-Reel ([reels/pilot01/pilot01.js](../../reels/pilot01/pilot01.js)):

| Feld | Wo | Bedeutung |
|---|---|---|
| `ton`, `worte`, `dauer` | Reel | Tonspur, gemessene Wort-Zeiten `[[von, bis], …]` und Ende des Videos. Dann folgt alles der Aufnahme (siehe [E_pruefen/ausgabe/regeln.md](../../E_pruefen/ausgabe/regeln.md)) |
| `ort` | Einstellung | eigener Ort des Reels statt `welt`. Die Reel-Datei liefert dafür `ORTE = { name: { bau(B) } }` |
| `effekte` | Einstellung | mehrere Effekte: `[{ typ, aufWort oder nach (Sekunden ab Schnitt), pos, groesse }]` |
| `haltung` | Figur | feste Haltung, zum Beispiel `"sitzVorn"` |
| `stimmung` | Figur | Stimmung als Schleife, bringt ihr Gesicht mit (zum Beispiel `"lachen"`) |
| `schleife`, `huepft` | Figur | die Aktion wiederholt sich (Tanzen, Jubeln), dazu Sprunghöhe in Metern |
| `groesse` | Figur | Maßstab, zum Beispiel `6` für einen Riesen |
| `ruecken` | Figur | von hinten gezeigt |
| `farbe` | Rolle | Farbe der Kleidung, zum Beispiel `"#D9534F"` |

Ein eigenes Hero-Objekt liefert die Reel-Datei als `HERO = { bau(), hoehe, skala }`.

Zusätze seit dem Reel „Streit in der U-Bahn“ ([reels/ubahn01/ubahn01.js](../../reels/ubahn01/ubahn01.js)):

| Feld | Wo | Bedeutung |
|---|---|---|
| `spiegel` | Figur | Pose gespiegelt: schaut, schlägt, tritt nach links statt nach rechts |
| `kopf` | Figur | Kopf gewendet, −1 (links) bis 1 (rechts) |
| `hand` | Figur | `"L"` oder `"R"`: in welcher Hand das Requisit liegt. Bei `spiegel` ist die Schlaghand die linke |
| `reaktion` | Figur | Die Aktion beginnt auf dem Wort (der Getroffene), statt dort ihren Treffer zu haben (der Schläger) |
| `weg` | Figur | `{ nach: [x, y, z], aufWort oder ab, dauer, bogen, art, gang }`: Die Figur bewegt sich von `pos` nach `nach`. `bogen` = Flughöhe, `art` = `"raus"` (schnell los, bremst), `gang` = `"vorn"` oder `"seite"` für Gehen |
| `mit`, `anteil` | Kamera | Die Kamera fährt mit dieser Figur mit. `anteil` über 1 lässt sie vorauseilen |

Eine Figur darf jetzt kippen, fliegen und liegen (`sturz`, `hinfallen`, `liegenRuecken` …): Der Abspieler dreht dafür die ganze Bildfläche der Figur, nichts wird abgeschnitten. Ein liegender Körper ragt rund 1,8 m zur Seite, das muss ins Bild passen.
Eigene Requisiten und Kleidung liefert die Reel-Datei als `REQUISITEN = { name: { halt, bau() } }` und `KLEIDER = { name: () => SVG }`.

Zusätze seit der zweiten Fassung ([reels/ubahn02/ubahn02.js](../../reels/ubahn02/ubahn02.js)):

| Feld | Wo | Bedeutung |
|---|---|---|
| `ab` | Figur | Die Aktion beginnt so viele Sekunden nach dem Schnitt, ohne Wort. Zusammen mit `stimmung` und `imTakt` verschiebt es den Einsatz der Schleife |
| `imTakt` | Figur | Stimmung oder Schleife läuft ohne den zufälligen Versatz pro Figur. Nötig, wenn zwei Figuren zusammenpassen müssen (Rangeln) oder ein Höhepunkt auf einem Wort liegen soll (Ausruf beim Predigen) |
| `sichtbarAb` | Figur | Die Figur erscheint erst ab diesem Wort (`"flogen"`) oder nach so vielen Sekunden |

Eine Reel-Datei darf außerdem eigene Bewegungen und eigenes Licht mitbringen: `AKTIONEN`, `STIMMUNGEN`, `HALTUNGEN` (gleicher Aufbau wie in [A_figuren/02_animation/animation.js](../../A_figuren/02_animation/animation.js)) und `LICHTER` (gleicher Aufbau wie `LICHT` in [C_ort/03_welt_licht/buehne.js](../../C_ort/03_welt_licht/buehne.js)). Gleiche Namen überschreiben nichts im Baukasten, sie gelten nur für dieses Reel.

Eine Aktion darf drei Zusätze mitbringen, der Abspieler ([D_film/07_ablauf/reel.js](reel.js)) wertet sie aus:

| Zusatz | Bedeutung |
|---|---|
| `schub(t)` | Meter, die die Figur in der Aktion selbst zurücklegt (Schrittfolge). Wird zum Standort gezählt, bei `spiegel: true` in die Gegenrichtung. Die Kamera mit `mit` folgt. Dann kein `weg` für dieselbe Strecke |
| `gesichtBei(t)` | Gesicht über die Zeit der Aktion (zum Beispiel Augen zu beim Trinken). `null` = Gesicht der Einstellung |
| `winkel(t)` | Richtung des gehaltenen Dings in Grad, 0 = senkrecht. Eine Stimmung liefert dasselbe als `winkel` in `bei(t)` |

## 7.4 Regeln für die Liste

1. Dauer jeder Einstellung ergibt sich aus ihren Wörtern. Niemand stellt Längen von Hand ein.
2. Aktion, Gesichtswechsel und Effekt hängen an **einem Wort** des Satzes (`aufWort`).
3. Jede Einstellung hat eine Kamerafahrt, keine zwei gleichen hintereinander.
4. Hero-Objekt: im Hook zeigen, mindestens dreimal im Bild, im Schlussbild wieder.
5. Ortswechsel alle 5 bis 10 s.
6. Nie länger als 6 s ohne Aktion, Gang, Rede oder Gesichtswechsel.
7. Bausteine wiederverwenden, die Inszenierung für jeden Satz neu setzen.

## 7.5 Arbeitsablauf

| Schritt | Ergebnis |
|---|---|
| 1. Thema und Fakten prüfen | Kernaussage in einem Satz, Quellen |
| 2. Skript in sechs Abschnitten | Text mit Wortzahl |
| 3. Hero-Objekt und Orte festlegen | fehlende Bausteine bauen |
| 4. Einstellungsliste schreiben | Datei wie `DEMO` in `D_film/07_ablauf/reel.js` |
| 5. Automatische Prüfung | Teil 8, alles grün oder begründet |
| 6. Ansehen im Abspieler, Stumm-Test | Korrekturen an der Liste |
| 7. Stimme aufnehmen | echte Wort-Zeiten ersetzen die Schätzung |
| 8. Musik, Geräusche, Abmischung | Teil 6 |
| 9. Ausgabe als Video | 1080 × 1920, 30 Bilder pro Sekunde |

## 7.6 Offen

- Die Ausgabe als Videodatei gibt es inzwischen: [E_pruefen/ausgabe/regeln.md](../../E_pruefen/ausgabe/regeln.md).
- Echte Wort-Zeiten aus einer Aufnahme kann ein Reel inzwischen nutzen (Feld `worte`). Das Messen selbst geschieht noch außerhalb der Stil-Bibel.
- Eine Einstellung kennt nur einen Ort. Überblenden zweier Orte fehlt (Teil 5).
- Figuren stehen fest oder gehen geradeaus. Wege mit Kurve und Hinsetzen fehlen.
