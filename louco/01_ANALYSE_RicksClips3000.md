# Stil-Analyse: RicksClips3000 (YouTube Shorts)

> Grundlage: die letzten 30 Shorts (14.10.–07.12.2026), heruntergeladen in `_reference/videos/` (1080×1920, 30 fps).
> Methode: Schnitt-Erkennung (ffmpeg scene), Kontaktbögen mit 1 fps (`_reference/sheets/`), Bewegungs-Sequenzen mit 5–10 fps (`_reference/motion/`),
> Vollbild-Stills (`_reference/stills/`), Pixel-Bewegungsmessung pro Sekunde (YDIF), Lautheitsmessung (EBU R128), Wort-Transkripte mit Zeitstempeln (`_reference/transcripts/`).

---

## 0. Die eine Erkenntnis, die alles erklärt

**Das ist kein gezeichneter Cartoon und kein KI-Video. Es ist eine echte 3D-Spielengine-Welt, in der flache 2D-Cutout-Figuren stehen, gefilmt von einer frei fliegenden virtuellen Kamera.**

| Ebene | Was es ist | Beweis aus den Frames |
|---|---|---|
| Welt / Objekte | Echte 3D-Geometrie mit PBR-Materialien, Global Illumination, Schatten, Volumetrics, Tiefenschärfe | Kamera fliegt aus der Vogelperspektive durchs Autofenster ins Cockpit (#01, 0–3 s), Parallaxe stimmt, Schatten wandern mit, Lichtkegel/God-Rays (#04) |
| Figuren | **2D-Vektor-Puppen** (Cutout-Rig) auf Flächen in der 3D-Szene | Konstante Konturstärke, flache Füllungen, aber sie übernehmen Szenenlicht (blauer Raum = blaue Figur, #04 24 s) und werfen Schatten |
| Kamera | Virtuelle Kamera auf Spline/Keyframes, nie statisch | In **0 von 61 Sekunden** steht das Bild still (#01, #12). Kaum harte Schnitte (Ø 0–7 pro Video), Übergänge sind Kamerafahrten oder Überblendungen |
| Text | Ein-Wort- bis Drei-Wort-Untertitel, synchron zum Voiceover | Alle 30 Videos identisch |

Deshalb sind deine bisherigen Tests (vermutlich mit KI-Video-Generatoren) gescheitert: **Bewegung, Kamera, Objekt-Handling und Konsistenz sind hier nicht „generiert“, sondern gebaut.** Eine Figur hält dieselbe Schaufel, weil es *dasselbe Asset* ist. Die Kamera fliegt sauber, weil sie *eine Kurve* fährt. Das kann man nur mit derselben Methode reproduzieren. Siehe Abschnitt 9.

---

## 1. Format & technische Eckdaten

| Parameter | Wert (alle 30 Videos) |
|---|---|
| Auflösung | 1080 × 1920 (9:16), 30 fps |
| Länge | 31–78 s, **Median ≈ 61 s**. Ältere Videos (Okt) 31–45 s, neuere fast immer 55–67 s |
| Harte Schnitte | 0–14 pro Video, meist **0–2**. Der Großteil ist eine durchgehende Kamera mit Überblendungen |
| Bewegung | Bild ist **jede Sekunde in Bewegung** (YDIF-Minimum pro Sekunde 0,7–2,3; Mittel 5–12) |
| Lautheit | **−14,1 LUFS integriert**, True Peak −2,2 dBFS (exakt YouTube-Norm), LRA 1,5–3 LU (stark komprimiert) |
| Stille | **Keine** Pause > 0,3 s unter −40 dB, durchgehendes Musikbett unter dem Voiceover |
| Sprache | Englisch, ein männlicher Erzähler („Rick“), YouTube-Autodubbing für DE |
| Upload-Takt | fast täglich, teils 2 pro Tag |

---

## 2. Figuren-Design (der wichtigste Wiedererkennungsfaktor)

**Bauweise (Cutout-Puppe, ca. 8–12 Teile):**
- **Kopf:** großer, leicht ovaler Kreis, **off-white (#F4F1EA)**, ≈ 35–40 % der Figurenhöhe. Haare/Hüte als eigene Ebene obendrauf.
- **Körper:** **Bohnen-/Kapsel-Form** (unten breiter), trägt die gesamte Kleidung als flache Grafik (Uniform, Warnweste, Häftlingsoverall, Rüstung). Leichter Glanzstreifen an einer Kante.
- **Arme & Beine:** **dünne Striche** in Konturfarbe, ohne Gelenke sichtbar, biegen sich weich (Bezier). **Hände = runde „Fäustlinge“** in Konturfarbe.
- **Kontur:** **dunkelbraun-schwarz (#2A1E17)**, nicht reines Schwarz. Gleichmäßig dick, ≈ 6–8 px bei 1080 px Breite für eine Figur auf halber Bildhöhe.
- **Gesicht:** extrem reduziert. Punktaugen oder Strichaugen, **dicke, ausdrucksstarke Augenbrauen**, kleiner Mund. Emotion kommt fast nur aus Brauen + Mund. Extras: Schweißtropfen, rote Wut-Augen, Sonnenbrille als Pointe, „Zahn-Grimasse“ (Rechteck mit Gitter).
- **Proportionen:** Kopf ≈ Körperbreite; Beine ≈ 40 % der Gesamthöhe; Figuren sind schlank und „staksig“.
- **Licht:** Figur wird von der Szene eingefärbt (Nacht = blau, Sonnenuntergang = orange) und bekommt eine **dünne helle Rim-Light-Kante** auf der Lichtseite. Wirft einen weichen Schatten auf den 3D-Boden.

**Rollen werden über Kostüm erklärt, nie über Text:** Polizeimütze, Warnweste, Samurai-Helm, Doktorkittel. Gleiche Grundpuppe, anderes Kostüm. **Nebenfiguren/Menschenmengen** sind dieselbe Puppe in Varianten (Massen-Instanzen, #01 Menge vor dem Büro, #23 Armee).

**Animation (Cutout/Puppet, gemessen bei 10 fps):**
- **Idle:** Kopf wippt minimal, Körper atmet (Squash/Stretch ±2–3 %), nie völlig still.
- **Mund:** wechselt **3–5× pro Sekunde** (Lip-Flap, kein echtes Phonem-Lipsync), nur bei sprechenden Figuren.
- **Ausdruckswechsel:** harte Swaps (kein Morphing) auf dem Beat einer Pointe: neutral → Schock → Grinsen.
- **Aktionen:** Arme rotieren um die Schulter, Objekte hängen an der Hand (Schaufel-Schwung #04: ausholen 0,3 s → Schlag 0,1 s → Rückfederung). Viel **Anticipation + Overshoot**.
- **Gehen:** einfacher 2-Pose-Bein-Zyklus plus Körper-Hüpfer. Meist wird *gegangen, während die Kamera mitfährt*.
- **Figur-Kamera-Bezug:** Figuren drehen sich nie in 3D. Sie stehen frontal oder im ¾-Profil zur Kamera (Billboard-Prinzip), und die Kamera wählt Winkel, in denen das funktioniert.

---

## 3. Welt / Umgebung

- **Stil:** stilisierter Realismus, „Spiel-Optik“: saubere, leicht überzeichnete 3D-Assets (Stadtblöcke, Autos, Burgen, Schützengräben, Pachinko-Halle). Wirkt wie Unreal Engine 5 / Unity mit Asset-Store-Kits.
- **Entwicklung im Zeitraum:** ältere Videos (#21–#30, Okt) haben mehr **Toon-Shading mit Tusche-Konturen** und flachere Farben. Neuere (#1–#12, Nov/Dez) sind **fotorealistischer beleuchtet** (Lumen-artige GI, Gras-Shader, volumetrische Wolken). Die Figuren bleiben identisch.
- **Farbe:** gesättigt, hoher Kontrast, klare Tageszeit-Stimmungen: Mittag (blau/grün), Goldene Stunde (orange/rosa), Nacht (tiefblau + warme Lichtquellen), Neon (magenta/cyan, #28).
- **Licht-Signaturen:** Lichtstrahlen durch Fenster, Bloom auf Lampen, warme Punktlichter gegen kalte Umgebung, Nebel/Dunst für Tiefe.
- **Erklär-Elemente in 3D:** **Schnittansichten** (Erdschichten unter der Stadt #04, Bunker im Boden #02), übergroße „Hero-Objekte“ (Tresortür, Jar mit Drachen, Countdown-Schild), Schilder/Plakate mit kurzen Wörtern („DAYS SINCE LAST CRASH“, „DON’T HIT THIS TREE“). **Diegetischer Text** ersetzt Grafik-Einblendungen.
- **Requisiten** sind 3D, werden aber oft von 2D-Händen gehalten (Becher, Schaufel, Handy).

---

## 4. Kamera (das zweitgrößte Hindernis in deinen Tests)

**Grundregel: Die Kamera bewegt sich immer, ist physisch plausibel (Drohne/Steadicam) und erzählt mit.**

Bewegungs-Vokabular (Häufigkeit über 30 Videos):

| Move | Beschreibung | Typische Dauer | Beispiel |
|---|---|---|---|
| **Slow Push-in** | langsame Fahrt auf Figur/Objekt zu (5–15 % Bildgröße pro Sek.) | 1,5–4 s | Standard unter jedem Satz |
| **Orbit / Arc** | Halbkreis um Figur/Objekt, Blick bleibt auf Zentrum | 2–4 s | Jar im Thronsaal (#23) |
| **Fly-through** | Kamera fliegt *durch* Fenster/Tür/Loch in den nächsten Raum = **Übergang ohne Schnitt** | 0,8–1,5 s, stark beschleunigt (Ease-in-out) | Luft → Autofenster → Cockpit (#01 0–3 s), Erdloch → Tresor (#04) |
| **Crane up / Reveal** | Aufsteigen in die Vogelperspektive, um Ausmaß zu zeigen | 2–3 s | Stadt von oben (#01 4–6 s), Kreis-Stadt (#15) |
| **Top-down Drop** | senkrecht nach unten schauen, dann absinken | 1–2 s | Straßenkarten-Moment |
| **Follow / Tracking** | fährt neben gehender Figur oder fahrendem Objekt mit | 2–5 s | Taxi, Zug |
| **Macro Push** | extreme Nahfahrt auf Detail (Spike im Lenkrad, Pfeil im Loch) | 1–2 s | #01 20–23 s, #08 16–19 s |
| **POV** | Fahrer-/Ich-Perspektive | 2–4 s | Lenkrad bei Nacht (#06 Ende) |
| **Dutch/Whip** | Schräglage + Reißschwenk als Akzent bei Pointe/Chaos | 0,3–0,6 s | Freier Fall (#30) |

- **Objektiv:** eher weitwinklig (≈ 24–35 mm KB-äquivalent), Figuren oft im Vordergrund, Welt dahinter in Perspektive. Bei Detail-Shots **flache Tiefenschärfe** (Hintergrund weich).
- **Höhe:** meist **auf Augenhöhe der Figur oder leicht darunter**, sodass Figuren „heroisch“ und groß wirken.
- **Easing:** Fahrten beginnen und enden weich (ease-in-out), Fly-throughs haben in der Mitte einen Geschwindigkeitspeak (Motion Blur sichtbar).
- **Kadrierung 9:16:** Hauptfigur fast immer in der **mittleren vertikalen Achse**, Kopf im oberen Drittel bis Mitte. Die Untertitelzone (≈ 65–75 % Höhe) bleibt lesbar, oft liegt dort der Körper.
- **Rhythmus:** ein neuer Kamera-„Beat“ alle **1,5–3 s**, jeweils an Satzgrenzen. Wechsel der *Location* alle 5–10 s, meist per Fly-through oder 0,3–0,5 s Überblendung (Kreuzblende sichtbar #01 40 s, #04 12 s).

---

## 5. Objekt-Handling (drittes Hindernis)

- Objekte sind **feste 3D-Assets**, die an einem **Anker an der 2D-Hand** hängen (Parenting). Darum bleiben sie in jeder Einstellung identisch.
- Interaktionen sind **einfach und lesbar:** halten, werfen, darauf zeigen, hineinlegen, ziehen. Komplizierte Fingerarbeit gibt es nie, die Fäustlinge erlauben das auch nicht.
- **Physik-Momente** (Auto crasht, Zug fällt, Explosion) laufen **ohne Figuren-Kontakt** als 3D-Simulation/Animation, und die Figuren *reagieren* danach mit Gesichts-Swap.
- **„Hero-Objekt“-Regel:** Jedes Video hat 1 zentrales Objekt (Spike, Tresor, Jar, Button, Schild), das mehrmals wiederkehrt und per Macro-Push „vorgestellt“ wird.
- Größenverhältnisse sind bewusst übertrieben, wenn es dem Witz dient (Riesen-Countdown, Mega-Schild).

---

## 6. Untertitel / Typografie

- **1–3 Wörter gleichzeitig**, wechseln wortgenau mit dem Voiceover (Pop-in, kein Fade). Satzzeichen bleiben stehen („freedom.“, „see,“).
- **Schrift:** fette geometrische Grotesk (sieht aus wie *Montserrat ExtraBold/Black* bzw. *Poppins Bold*), normale Groß-/Kleinschreibung.
- **Farbe:** Weiß, **schwarze Kontur ≈ 6–8 px** + weicher Schlagschatten.
- **Größe:** Versalhöhe ≈ 55–65 px bei 1080 Breite (≈ 5–6 % der Bildbreite pro Buchstabe).
- **Position:** horizontal zentriert, **vertikal ≈ 70 % der Bildhöhe** (y ≈ 1340 px), immer gleich, nie animiert, keine Hervorhebungsfarben, keine Emojis.
- Keine weiteren Grafik-Overlays (keine Titel-Karte, kein Logo, kein CTA-Screen).

---

## 7. Audio

- **Voiceover:** ein Erzähler, Storyteller-Ton, ruhig-trocken mit Pointen, eng geschnitten (keine Atempausen).
- **Musik:** durchgehendes, leises Bett (verspielt-spannend, Pizzicato/Orchester-Light/Lo-Fi je nach Thema), nie lauter als die Stimme.
- **SFX:** zu fast jeder sichtbaren Aktion (Schaufel, Crash, Pop, Whoosh bei Fly-throughs).
- **Mastering:** −14 LUFS, −2 dBTP, stark komprimiert (LRA < 3 LU).

---

## 8. Erzählstruktur

Gemessen an allen 30 Transkripten (`_reference/transcripts.md`, Wort-Zeitstempel in `_reference/transcripts/*.json`):

| Kennzahl | Wert |
|---|---|
| Wörter pro Video | **≈ 220** bei 60 s (112–295) |
| Sprechtempo | **3,7 Wörter/s ≈ 222 WPM** (3,36–4,07), sehr schnell und gleichmäßig |
| Erstes Wort | **bei 0,00 s, in allen 30 Videos.** Kein Intro, kein Logo, keine Stille |
| Ende | letztes Wort endet **≈ 0,3 s vor Videoende**: Pointe, Schluss, kein CTA |
| Längste Sprechpause | < 1 s (meist 0,3–0,5 s) |

**Die Formel (6 Beats, fast jedes Video):**

1. **HOOK (0–4 s), ein Satz, eine paradoxe Handlung als Fakt.** Meist Vergangenheit, „He/They + absurde Tat“ oder „If you X, [kontraintuitives Y]“.
   - „He dug a tunnel under his prison cell, yet it didn't lead out to freedom.“
   - „He loaded the shotgun with gold and fired it into the walls of the mine.“
   - „If you plant a tree beside an empty road, cars will steer right into it.“
   → Der Satz enthält **einen eingebauten Widerspruch**, und das Bild zeigt *genau diese Handlung* ab Frame 1.
2. **„You see,“ + SETUP (4–12 s):** Ort, Einsatz, Problem in 2–3 Sätzen. („You see“ kommt 26× in 30 Videos vor, das ist Ricks Signatur-Übergang.)
3. **SPOTT (12–25 s):** eine Nebenfigur verspottet den Helden in **wörtlicher Rede**, kurz und witzig. („Are we fighting them or grating cheese?“, „Congrats! You're the first guy to ever break back in.“) Das ist der Moment, in dem Figuren sprechen und das Gesicht wechselt.
4. **ESKALATION mit „So … But … Then …“ (25–45 s):** Erzählung springt ins **Präsens** („he grabs“, „he goes“), jede Satzkette steigert die Absurdität. Ein bis zwei **Zuschauerfragen** halten die Spannung („But why?“, „So how does this keep happening?“, „Wait, what?“). 31 Fragezeichen in 30 Videos.
5. **AUFLÖSUNG „You see / Well, it's called X“ (45–57 s):** der echte Mechanismus, erklärt über eine **Alltags-Analogie** (Suppe pusten = Sturmöl, Handy fängt man reflexhaft = Duell, Rauchmelder = Schmerzmittel).
6. **PUNCH (letzte 2–4 s):** ein ironisches Schlussbild, oft mit Umkehr (der Spötter verliert, der „Verrückte“ gewinnt). Danach sofort Ende.

**Sprachstil:** kurze Hauptsätze, Alltagssprache, Übertreibungs-Vergleiche („lost a race to the milk cart, and it was pulling the milk cart“), konkrete Zahlen (82 Löcher, 39 Fuß, 47 Kratzer), keine Fachbegriffe ohne sofortige Übersetzung.

**Themen-Muster:** „historischer/realer Trick, der verrückt aussieht, aber genial ist“ (Militär, Betrug, Psychologie, Physik, Japan-Kuriositäten), ab und zu Fiktion mit Twist (#15, #17). Konnektor-Häufigkeit über 30 Skripte: „So“ 55×, „But“ 40×, „Then“ 17×, „Well,“ 7×.

**Bild-Text-Kopplung:** Jeder Satz hat *eine* eigene Kamera-Einstellung/-Bewegung, und das Bild illustriert **wörtlich** das gerade gesprochene Substantiv („a sign“ → Schild, „steel spike“ → Macro auf Spike). Wechselrhythmus ≈ alle 1,5–3 s (≈ 6–10 Wörter).

---

## 8b. Prüfung: Bibliothek oder individuell?

Frage: Sind Figuren-Animationen, Kamerafahrten und Bewegungen bei Rick immer gleich (Bibliothek) oder pro Moment gebaut?
Belege liegen in `_reference/sync/`, Kameradaten in `_reference/camera/` (9 Videos, 262 Kamera-Segmente).

| Ebene | Befund | Beleg |
|---|---|---|
| **Inszenierung pro Satz** | **individuell** | Jeder neue Shot zeigt genau das Subjekt/Verb des Satzes, der gerade beginnt (#07: „bangs“ → Mann am Stollenbalken, „swirls“ → Goldpfanne, „pays“ → Geld auf Tisch, „lights it“ → Zündschnur) |
| **Aktion auf dem Schlüsselwort** | **individuell, wortgenau** | „steel spike“ → Spike erscheint auf „steel“ (#01), „slaps“ → rote Schockwelle + fliegender Helm (#08), „chops“ → Axthieb mit Blitz (#06), „rips off“ → Mantel fliegt (#08), „baseball“ → Schläger wird gehoben (#22) |
| **Schnitt-Timing** | **an Sprache gekoppelt** | Harte Schnitte liegen zu **41 % innerhalb 0,3 s eines Satzanfangs (Zufall: 17 %)**, der Rest landet mitten im Satz auf dem Inhaltswort |
| **Kamerafahrten** | **gleiche Typen, individuelle Parameter** | 72 % Push/Pull, 14 % Pan/Track, 10 % Tilt/Crane. Dauer stufenlos verteilt (Median 1,3 s, 10–90 %: 0,5–4,9 s, Variationskoeffizient 1,05). **Keine Häufung bei festen Längen**, wie sie fertige Clips erzeugen würden |
| **Gehen, Idle, Mund, Gesichter** | **Bibliothek** | Gehzyklus in #01, #04, #06, #28 identisch gebaut (2-Posen-Bein, Körper-Hüpfer). Ausdrucks-Set (Zahn-Grimasse, Schweißtropfen, Sonnenbrille, Schockaugen) wiederholt sich in allen 30 Videos. Figuren haben Vorder- und Rückansicht (#28) |
| **Gags/Effekte** | **individuell, aus Effekt-Bausteinen** | Schockwelle, Blitz, Staub, Splitter, „Loch in den Himmel“ (#06) sind wiederkehrende Effekttypen, aber pro Moment platziert |

**Fazit:** Rick arbeitet genau nach dem Prinzip „Bibliothek als Vokabular, Inszenierung pro Moment“:
- **wiederverwendet:** Figuren-Rig, Gang, Idle, Mund-Flap, Gesichts-Set, Kamera-*Typen*, Effekt-*Typen*, Umgebungs-Kits
- **pro Reel neu:** welcher Shot auf welchem Wort, Bildinhalt, Kamera-Ziel/-Weg/-Dauer, Spezial-Aktionen (Graben, Schlagen, Mantel reißen), Hero-Objekt, Gags

Bei nur einem fertigen Clip pro Typ würden sich Dauern häufen und Bild und Wort auseinanderlaufen. Beides ist nicht der Fall.

---

## 9. Konsequenz für den Nachbau: Methode

Die Analyse entscheidet die Methode eindeutig:

| Problem aus deinen Tests | Ursache | Lösung im Nachbau |
|---|---|---|
| Bewegungsabläufe | KI-Video erfindet Bewegung pro Frame neu | **Gerigte 2D-Puppen** mit definierten Posen/Animationen (Keyframes), deterministisch |
| Kameraperspektiven | KI kann keine präzise, wiederholbare Kamerafahrt | **Virtuelle 3D-Kamera auf Spline-Pfaden** mit Easing aus einer Move-Bibliothek (Abschnitt 4) |
| Objekt-Handling | Objekte morphen, verschwinden, wechseln Hand | **Objekte als feste Assets, an Hand-Anker geparentet** |
| Visuelle Konsistenz | jede Generierung variiert | **Gleiche Assets, gleiches Rig, gleiche Licht-Presets, gleicher Code**, also identisch auf jedem Rechner |

**Empfohlene Pipeline (code-basiert, damit Claude oder Evin sie auf jedem Gerät reproduzieren kann):**
1. **3D-Szene in Three.js** (WebGL) mit PBR-Licht, Schatten, Nebel, Bloom, DOF und Tone-Mapping. Umgebungen aus freien CC0-3D-Kits (glTF) und einfacher Eigen-Geometrie.
2. **Figuren als SVG-Cutout-Rigs** (Kopf, Gesichts-Set, Körper, 4 Gliedmaßen-Strokes, Hände, Kostüm-Layer), gerendert auf Flächen in der 3D-Szene, die Szenenlicht + Rim-Light + Schatten bekommen.
3. **Kamera-Bibliothek** (push_in, orbit, fly_through, crane_reveal, follow, macro, pov, whip) als parametrisierte Funktionen.
4. **Shot-Liste als JSON/YAML** (Text → Beats → Location, Kamera-Move, Figuren-Aktion, Hero-Objekt), aus der deterministisch gerendert wird.
5. **Render zu MP4** über HyperFrames/Headless-Browser (1080×1920, 30 fps), Untertitel aus Wort-Zeitstempeln, Audio-Mix auf −14 LUFS.

Alles liegt als Code + Assets in diesem Ordner, ohne Abhängigkeit von einem Account oder einem KI-Generator. Optional später: Upgrade der Render-Qualität über Blender (Python) mit identischer Shot-Liste.

**Wichtig zum „1:1“:** Technik, Kamera-Grammatik, Timing, Typografie und Erzählformel lassen sich 1:1 übernehmen. Die **konkreten Figuren und Gesichter** sollten aber Louco-eigene Designs nach denselben Konstruktionsregeln sein (z. B. andere Kopfform-Details, Louco-Farbakzent, eigenes Maskottchen). Rick's Figuren sind seine Marke. Eine erkennbare Kopie wäre ein rechtliches Risiko und würde Louco auch keinen eigenen Wiedererkennungswert bringen.
