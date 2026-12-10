# Teil 1: Figuren

**Status: vorerst fertig (Stand nach den Korrekturen an Gehen und Rennen).**
Grundsatz: Es gibt **eine Basisfigur**. Jede Rolle entsteht, indem diese Figur eingekleidet wird.

Die Figur ist ein **steuerbares Rig**: [A_figuren/01_figuren/figur.js](figur.js). Pose, Gesicht und Kleidung sind Zahlenwerte.
Prüfblatt mit allen Posen, Gesichtern und Bewegung: [A_figuren/01_figuren/ansicht.html](ansicht.html)
(Ansehen: im Projektordner `python -m http.server 8765` starten, dann `http://localhost:8765/stilbibel/A_figuren/01_figuren/ansicht.html` öffnen.)

Vermessen an Originalfiguren in voller Auflösung (`_reference/stills/`, `_reference/poses/`, `_reference/faces/`).
Vergleich Rick gegen Rig (nur intern): `_reference/vergleich/posen.html` und `gesichter.html`.

---

## 1.1 Schichten-Aufbau

Von hinten nach vorn:

| Nr. | Schicht | Gehört zu | Wechselt pro Rolle? |
|---|---|---|---|
| 1 | Bodenschatten | Basis | nein |
| 2 | Beine | Basis | nein |
| 3 | Arm hinten | Basis | nein (nur Pose) |
| 4 | Körper-Grundform (Kontur + Fläche) | Basis | nein (nur Breite) |
| 5 | **Kleidung**, auf die Körperfläche beschnitten | Kleidung | **ja** |
| 6 | Stoffstruktur + Schattierung + Schatten unter dem Kinn | Basis | nein |
| 7 | Kopf (Kontur + Fläche + Schattierung) | Basis | nein |
| 8 | **Frisur oder Hut**, mit Schlagschatten auf den Kopf | Kleidung | **ja** |
| 9 | Gesicht | Basis | nein (nur Ausdruck) |
| 10 | Arm vorn, Gegenstand in der Hand | Basis | nein (nur Pose) |

Wichtig: Schicht 6 liegt **über** der Kleidung. Dadurch bekommt jedes Kleidungsstück automatisch dasselbe Volumen, dieselbe Stoffstruktur und denselben Schatten. Kleidung muss nur flach gezeichnet werden.

## 1.2 Maße der Basisfigur

Einheit: Kopfbreite = 330. Gesamthöhe Scheitel bis Sohle = 1160.

| Teil | Maß | Anteil | Regel |
|---|---|---|---|
| Kopf | 338 breit × 316 hoch (Außenform) | 27 % der Höhe | Leicht breites Oval |
| Körper | y 292–668, größte Breite 320 bei y ≈ 545 | 32 % | Bohne: oben schmal unter dem Kopf, unten breit und rund. Breite 0,6–1,0 × Kopfbreite je Typ, Standard 0,95 |
| Beine | y 640–1155 | **45 %** | Schläuche, oben 27 breit, unten 17. Locker gebogen, nie zwei gerade parallele Striche |
| Füße | 44 lang, 15–17 dick | – | Kurzer, nach außen gedrehter Stummel |
| Arme | Länge 330 (Hand hängt knapp unter dem Körperrand, wie bei Rick), an der Schulter 23, am Handgelenk 19 | – | Schläuche, entspringen hinter dem Körper |
| Hände | Kreis mit Radius 27 + Daumenhöcker (Radius 11) | – | Faust ohne Finger |

## 1.3 Linie (Pinselwirkung)

Die Kontur ist **keine Linie mit fester Stärke**, sondern entsteht aus zwei Formen:
- **Außenform** in Konturfarbe
- **Innenform** in Flächenfarbe, etwas kleiner und um (+5, −6) nach **oben rechts versetzt**

| Stelle | Linienstärke |
|---|---|
| unten links | ≈ 24 (dick) |
| oben rechts | ≈ 8 (dünn) |
| Mittel | ≈ 16 (≈ 5 % der Kopfbreite, also rund 40 % kräftiger als in Entwurf 1) |

Dazu kommt ein **leichtes Hand-Wackeln** über die ganze Figur (Verzerrung um bis zu 7 Einheiten, sehr niedrige Frequenz), damit keine Form geometrisch perfekt ist.

- Konturfarbe: **#2A1D18** (dunkles Braun, nie reines Schwarz)
- Kopf, Körper und Frisur verwenden dieselbe Technik und denselben Versatz

## 1.4 Volumen und Schatten

| Element | Umsetzung |
|---|---|
| **Kopf** | Radialer Verlauf: heller Punkt oben rechts (64 % / 34 %), zum Rand unten links graublau (#5B6488, bis 50 %). Grundfarbe #F6F3EC |
| **Schlagschatten Hut/Frisur** | Weicher, bläulicher Schatten auf dem oberen Kopfbereich, 26 % Deckkraft |
| **Körper seitlich** | Dunkel am linken Rand (bis 50 %), heller Streifen bei ≈ 68 % der Breite, leicht dunkel am rechten Rand |
| **Körper unten** | Dunkler Verlauf im unteren Drittel (bis 42 %) |
| **Schatten unter dem Kinn** | Weiche dunkle Ellipse am oberen Körperrand |
| **Stoffstruktur** | Feines Rauschen über dem ganzen Körper, 30 % Deckkraft |
| **Arme, Beine, Hände** | Aufgehellte Glanzlinie (#6B5648) entlang einer Seite, dadurch Schlauchwirkung |
| **Boden** | Weicher dunkler Schatten unter den Füßen. In der 3D-Szene wird daraus der echte Schlagschatten |

### Fest gezeichnet oder vom Szenenlicht gesteuert?

Geprüft an acht Lichtsituationen bei Rick (`_reference/light/`, vor allem `Z1.png` und `z_day.png`):

| Element | Bei Rick | Bei uns |
|---|---|---|
| Pinselkontur, Glanzkante am Körper, weiche Verläufe auf Kopf und Körper | **fest gezeichnet**, drehen sich nicht mit dem Licht | fest, Licht von oben rechts |
| Helligkeit und Farbe der ganzen Figur | **reaktiv**: Figur übernimmt Farbe und Stärke des Szenenlichts (blau in der Nacht, warm am Feuer) | kommt aus der 3D-Szene |
| Licht- und Schattenflächen *auf* der Figur | **reaktiv**: Schatten von Türrahmen, Wänden, Hüten fallen als gerade Kanten quer über Kopf und Körper (#28, Polizist im Türlicht) | kommt aus der 3D-Szene |
| Schatten der Figur am Boden | **reaktiv**: echter Schlagschatten in Form der Figur, Richtung und Länge nach Sonnenstand (#15) | kommt aus der 3D-Szene |

Folge: Die Figur ist eine **flache, fertig gezeichnete Fläche, die in der 3D-Szene beleuchtet wird**. Die gezeichneten Schatten bleiben dezent, damit das Szenenlicht die Hauptarbeit macht. Der Bodenschatten im Vergleichsblatt ist nur ein Platzhalter und entfällt in der Szene.

## 1.5 Gesicht

| Element | Form | Maß |
|---|---|---|
| **Brauen** | Gefüllter Keil: innen dick, außen spitz | Länge 86, Dicke 27. Tragen die meiste Emotion |
| **Augen** | Stehendes Oval, oben von einer Lidlinie abgeschnitten. Die Lidlinie ragt links und rechts über das Auge hinaus | Oval 34 × 48, Lidlinie 72 lang und 10 dick, kleiner weißer Glanzpunkt |
| **Mund** | Kurzer Bogen oder gefüllte Form | Stärke 10 |
| Nase, Ohren | keine | – |

Lage: Brauen bei ≈ 30 % der Kopfhöhe, Augen bei ≈ 50 %, Mund bei ≈ 73 %. Augenabstand zur Mitte ±58.

Der Ausdruck wird über drei Werte gesteuert: **Brauenneigung**, **Lidhöhe** (wie weit das Auge geschlossen ist) und **Mundform**. Bisher gebaut: neutral, streng, überlegen. Das volle Set (froh, Schock, nervös, Grimasse, cool) folgt nach Freigabe der Basis.

## 1.6 Kleidung

- Kleidung wird **flach** auf einer Fläche gezeichnet, die größer ist als der Körper, und automatisch auf die Körperform beschnitten.
- Details (Kragen, Knopfleiste, Taschen, Gürtel) haben eine **eigene dünnere Kontur** (Stärke 5–9) in Konturfarbe.
- Jedes Kleidungsstück hat mindestens: eine Hauptfarbe, eine dunklere Nahtfarbe, 3–5 Details. Typische Details aus dem Original: Knöpfe mit Glanzpunkt, gestrichelte Nähte, Taschen mit Klappe, Revers, Kette, Abzeichen, Hosenbund am unteren Rand.
- Frisur und Hut werden wie der Kopf aus Außen- und Innenform gebaut und werfen einen Schatten auf den Kopf.

## 1.7 Verboten

- Linien mit gleichmäßiger Stärke und geometrisch perfekte Kreise
- Finger, Nasen, Ohren, Hälse
- Gerade, parallele Beine
- Reines Schwarz oder reines Weiß
- Kleidung ohne Details oder ohne die gemeinsame Schattierung (Schicht 6)

## 1.8 Posen und Bewegung (Stand: gebaut, mit Rick verglichen)

Eine Pose ist ein Satz Werte in `POSEN` (`A_figuren/01_figuren/figur.js`):

| Wert | Bedeutung |
|---|---|
| `handL`, `handR`, `fussL`, `fussR` | Zielpunkte. Ellbogen und Knie ergeben sich automatisch |
| `ellbogenL/R`, `knieL/R` | Normal 0 = automatisch (siehe Gelenkregeln). +1 oder −1 erzwingt eine Seite |
| `neigung`, `hocke` | Körper kippen, Körper absenken (Füße bleiben stehen) |
| `kopf` | Verschiebung und Neigung des Kopfes |
| `blick` | −1 bis 1: Gesicht wandert zur Seite (Dreiviertel-Wirkung) |
| `breite` | Körperbreite, 0,62 = Seitenansicht |
| `armLVorn`, `armRVorn` | Arm vor oder hinter dem Körper |

- Gebaut: stand, huefte, heben, zeigen, jubel, schulterzucken, hocke.
- `mischen(a, b, t)` bewegt weich von einer Pose zur nächsten.
- Gelenke sind **Knicke mit kleiner Rundung**, keine weichen Bögen (bei Rick sind Knie und Ellbogen klar zu sehen).

**Arme und Beine:** immer in Konturfarbe (fast schwarz), über die ganze Länge gleich dick (21), nie zulaufend, nie in Kleidungsfarbe.

**Gelenkregeln (natürlicher Bewegungsumfang):**

| Gelenk | Von vorn | Von der Seite |
|---|---|---|
| Ellbogen | nach unten und außen, nie zur Körpermitte | nach hinten |
| Knie | leicht nach außen | nach vorn |

Das Rig wählt die Knickseite selbst nach diesen Regeln. Hände nie hinter den Kopf oder durch den Körper führen.

**Stand:** Beine gerade und senkrecht unter der Hüfte, Füße 114 auseinander, keine nach außen gebogenen Knie. Arme hängen fast gestreckt mit leicht nach außen zeigendem Ellbogen.

**Gehen von der Seite** `gehPose(phase, richtung)`. Aufbau nach dem klassischen Gehzyklus (Vorlage: Schlüsselposen von webneel.com „Human Walk Cycle“, Vergleich mit Rick #06 in `_reference/vergleich/gehen.html`):

| Merkmal | Wert |
|---|---|
| Standfuß | steht fest am Boden, rutscht nie. Die Figur wird pro Doppelschritt um `gehWeg()` (≈ 815) verschoben |
| Aufsetzen | beide Beine fast gestreckt und weit auseinander. Vorn setzt die Ferse zuerst auf (Zehen 24° hoch), hinten rollt der Fuß über die Zehen ab (Ferse hoch) |
| Durchschwingen | Standbein gestreckt, Schwungbein im Knie geknickt, Fuß hebt 80 ab |
| Auf und Ab | Körper beim Aufsetzen 56 tiefer als über dem Standbein (≈ 5 % der Höhe) |
| Körper | 3° nach vorn geneigt, Kopf leicht vorgeschoben |
| Arme | hängen **fast gestreckt** (Hand 325 von 330 Armlänge) und pendeln locker aus der Schulter (±17°), gegen das gleiche Bein. Kein angewinkeltes Vorstrecken, der Ellbogen gibt nur minimal nach |
| Dauer | 0,8 s pro Doppelschritt |

Unterschied zu Rick: Sein Läufer in #06 hält die Arme angewinkelt auf Brusthöhe und sackt stärker ab (≈ 9 %). Die pendelnden Arme und das kleinere Auf und Ab wirken natürlicher und sind der Standard. Ricks Variante bleibt als Stil für eilige oder trotzige Figuren möglich.

**Rennen von der Seite** `rennPose(phase, richtung)` (Vorlage: Renn-Zyklus aus dem zweiten Pin): Körper 11° nach vorn, Knie hoch, Ferse schlägt hinten hoch, Arme im Ellbogen deutlich geknickt (rund 90°), schlagen kräftig gegenläufig aus, vor allem **nach vorn** (bis 60° vor, nur 17° zurück), kurze Flugphase, 0,5 s pro Doppelschritt.

**Gehen von vorn** `gehPoseVorn(phase)`: derselbe Schrittablauf wie von der Seite, nur von vorn gesehen.

| Merkmal | Wert |
|---|---|
| Beine | bleiben gerade. Das Bein, das zur Kamera schwingt, erscheint **verkürzt** (Fuß hebt nur 55 ab und bleibt etwas länger in der Luft, sonst wirkt es von vorn hastig), es knickt nicht zur Seite. Knie höchstens 10 außerhalb der Linie Hüfte–Fuß |
| Füße | dicht an der Mittellinie (±20), Fußspitzen kurz, weil sie zur Kamera zeigen. Der vordere Fuß steht 9 tiefer im Bild als der hintere |
| Hüfte | wandert 13 über das Standbein, Körper kippt dabei 1,2° |
| Auf und Ab | 18, tief beim Aufsetzen |
| Arme | hängen gestreckt. Sie schwingen **abwechselnd**, wie von der Seite: Jeder Arm läuft **exakt synchron mit dem gegenüberliegenden Bein** (linker Arm mit rechtem Bein, rechter Arm mit linkem). Schwingt das Bein vor, schwingt der Arm vor und wird minimal kürzer (8), sonst minimal länger |
| Dauer | wie von der Seite, 0,8 s pro Doppelschritt |

**Rennen von vorn** `rennPoseVorn(phase)`: gleiches Prinzip wie Gehen von vorn, nur kräftiger. Takt und Aufsetzen identisch mit dem Rennen von der Seite (0,5 s pro Doppelschritt).

| Merkmal | Wert |
|---|---|
| Beine | bleiben gerade, das vorschwingende Bein wird stark verkürzt (Fuß hebt 150 ab) |
| Füße | dicht an der Mittellinie (±18) |
| Flugphase | beide Füße kurz 30 über dem Boden |
| Körper | sitzt tiefer als beim Gehen (34), Hüfte wandert 9 über das Standbein |
| Arme | an das **sichtbare Knieheben** des gegenüberliegenden Beins gekoppelt: Hebt sich das rechte Knie, hebt sich im selben Moment die linke Faust (112 hoch, 68 nach innen) und liegt dabei **leicht vor dem Körper**. Steht das Bein am Boden, hängt der Arm lang neben dem Körper. Beide Arme werden **immer vor dem Körper** gezeichnet, kein Arm verschwindet dahinter. Ellbogen höchstens 46 außen |

## 1.9 Gesichter (Stand: gebaut, mit Rick verglichen)

Ein Gesicht ist ein Satz Werte in `GESICHTER`: Braue (Art keil/bogen, Neigung, Höhe, Dicke), Auge (Art lid/ring/bogen/zu, Lidhöhe, Blickrichtung), Mund (Art linie/keil/grinsen/zaehne/lachen/offen/wellig/sprech).

- Gebaut: neutral, streng, wuetend, ueberlegen, froh, schock, nervoes, grimasse, albern.
- Sprechen: `mund: {art: "sprech", auf: 0..1}`. Der Wert `auf` folgt später der Lautstärke der Stimme.
- Bei Rick gemessen: Ring-Augen (weiß, dicker Rand, kleine Pupille) für Schock, Angst und Albernheit; Lid-Augen für ruhig, streng, wütend; Bogen-Augen für Freude; Zahnreihe als Gitter für Grimasse und Lachen; Schweißtropfen als Zusatz.

**Blinzeln** `blinzeln(t, saat)` liefert 0 (offen) bis 1 (zu) und wird als `figur({ blinzeln })` übergeben.

| Merkmal | Wert |
|---|---|
| Häufigkeit | unregelmäßig, im Schnitt alle 3,2 s. Nie im festen Takt |
| Dauer | 0,17 s: 0,06 s zu, 0,11 s auf |
| Form | Das Lid senkt sich, ganz geschlossen ist das Auge ein nach unten gewölbter Strich |
| Mehrere Figuren | jede bekommt eine eigene `saat`, damit nie zwei gleichzeitig blinzeln |
| Ausnahme | Lachaugen (Bogen) und zugekniffene Augen blinzeln nicht |

**Lichttest in 3D** (`A_figuren/01_figuren/lichttest.html`): Die Figur wird als flache Bildfläche in eine 3D-Szene gestellt und dreht sich um die Hochachse immer zur Kamera. Bestätigt ist:

| Was | Ergebnis |
|---|---|
| Tönung und Helligkeit | kommen vom Szenenlicht (Tag, Nacht blau, Alarm rot), die Kontur bleibt lesbar |
| Bodenschatten | hat die Form der Figur, nicht des Rechtecks, und folgt jeder Pose. Die gezeichnete Schatten-Ellipse entfällt in 3D (`schatten: false`) |
| Lichtkanten | Fällt Licht durch eine Öffnung, läuft die gerade Kante über Boden und Figur |
| Schatten auf Figuren | Welt und andere Figuren werfen Schatten auf die Figur |
| Grenze | Licht genau von der Seite trifft die flache Fläche kaum. Hauptlicht deshalb immer aus der vorderen Hälfte setzen |

## 1.10 Noch offen

| Nr. | Baustein | Stand |
|---|---|---|
| 1 | Gelenkpunkte und Posen | **fertig** |
| 2 | Gesichts-Steuerung, Sprech-Münder, Blinzeln | **fertig** |
| 3 | Ansichten: Rücken, Sitzen, echte Seitenansicht mit Frisur | offen (Dreiviertel-Wirkung über `blick` vorhanden) |
| 4 | Greifpunkte an den Händen | offen |
| 5 | Figur als Bildfläche in 3D mit Licht und Schatten | **Prinzip bestätigt** (`A_figuren/01_figuren/lichttest.html`, Three.js 0.187 in `gemeinsam/vendor/three/`). Feinschliff der Lichtstimmungen gehört zu Teil Welt/Licht |
| 6 | Kleider-Plätze (Körper, Kopf, Gesicht, Hand) | Körper und Frisur vorhanden, Rest offen |
| 7 | Körperbreiten und Beinlängen | `breite` vorhanden; Beinlänge offen (Ricks Läufer hat längere Beine: 50 % statt 43 %) |
| 9 | Weitere Bewegungen von Rick: Umdrehen mit Rückansicht (#28), Hände am Kopf (#04), Bücken (#05) | offen |
| 8 | Prüfblatt | **fertig**, wächst mit |

Bekannte Abweichungen zu Rick: Beim Mischen zweier Posen springt der Ellbogen, wenn er die Knickseite wechselt. Die Hocke wirkt steifer als Ricks gebückte Dreiviertel-Pose.
