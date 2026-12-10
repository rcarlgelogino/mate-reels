# Stil-Bibel: Übersicht

Verbindliche Regeln für alle Reels in diesem Stil. Grundlage ist [../01_ANALYSE_RicksClips3000.md](../01_ANALYSE_RicksClips3000.md).
Wir legen die Teile **nacheinander** an: ein Teil wird entworfen, abgestimmt und erst dann als „fest“ markiert. Teil 2 bis 8 sind in einem Zug als erster Entwurf entstanden und warten auf die Durchsicht. Teil 9 bis 11 kamen später dazu.

## So findet man sich zurecht

1. **Startseite öffnen:** [index.html](index.html) über den lokalen Server (`http://localhost:8765/stilbibel/`). Dort stehen alle Teile in fünf Gruppen, dazu eine Suche „Wo finde ich …?“ nach Stichwort (Auto, Schnee, Sitzen, Katze …).
2. **Jeder Teil besteht aus drei Dingen:** einer Ansichtsseite (live ansehen), einer Textdatei mit den festen Regeln (`regeln.md`) und den Bausteinen im Code. Alle drei liegen zusammen im Ordner des Teils, zum Beispiel `A_figuren/11_tiere/`.
3. **Oben auf jeder Ansichtsseite** steht dieselbe Sprungleiste mit allen Teilen. Rechts in der Leiste führt „Regeln lesen“ zum Text des Teils, lesbar im Browser ([gemeinsam/regeln.html](gemeinsam/regeln.html)).
4. **Die Nummer eines Teils ist sein Name, nicht seine Reihenfolge.** Die Ordner heißen danach (`04_objekte`). Geordnet wird über die Gruppen A bis E, die Ordner tragen denselben Buchstaben.
5. **Eine Stelle für das Verzeichnis:** [gemeinsam/inhalt.js](gemeinsam/inhalt.js). Daraus entstehen Startseite, Sprungleiste, Suche und die Liste der Regeltexte. Kommt etwas Neues dazu, wird es dort eingetragen (und hier in der Tabelle).

## Die Teile nach Gruppen

### A · Figuren und Tiere (Wer spielt mit?)

| Nr. | Teil | Inhalt | Ansehen | Bausteine | Status |
|---|---|---|---|---|---|
| 1 | [Figuren](A_figuren/01_figuren/regeln.md) | Bauplan, Maße, Farben, Gesichter, Kostüme, Gehen, Rennen, Blinzeln | [Prüfblatt](A_figuren/01_figuren/ansicht.html) | [A_figuren/01_figuren/figur.js](A_figuren/01_figuren/figur.js) | **vorerst fertig** |
| 2 | [Figuren-Animation](A_figuren/02_animation/regeln.md) | Leerlauf, Mund, Ausdruckswechsel, Aktionen, Zeitregeln | [Seite](A_figuren/02_animation/ansicht.html) | [A_figuren/02_animation/animation.js](A_figuren/02_animation/animation.js) | Entwurf 1 |
| 11 | [Tiere](A_figuren/11_tiere/regeln.md) | Katze, Maus und Vogel: Aussehen, Haltungen, Gesichter, Fortbewegung (Gehen, Galopp, Trippeln, Huschen, Hüpfen, Fliegen) und Verhalten, oben umschaltbar nach Tier | [Seite](A_figuren/11_tiere/ansicht.html) | [A_figuren/11_tiere/tiere.js](A_figuren/11_tiere/tiere.js), [A_figuren/11_tiere/katze.js](A_figuren/11_tiere/katze.js), [A_figuren/11_tiere/maus.js](A_figuren/11_tiere/maus.js), [A_figuren/11_tiere/vogel.js](A_figuren/11_tiere/vogel.js) | Entwurf 1 |
| 12 | [Figurentypen](A_figuren/12_figurentypen/regeln.md) | Wiederkehrende Figuren mit festem Aussehen: Kleidung, Frisur, typische Gesichter. Bisher der Pfarrer | [Seite](A_figuren/12_figurentypen/ansicht.html) | [A_figuren/12_figurentypen/typen.js](A_figuren/12_figurentypen/typen.js) | Entwurf 1 |

### B · Dinge, Fahrzeuge, Effekte, Wetter (Womit passiert etwas?)

| Nr. | Teil | Inhalt | Ansehen | Bausteine | Status |
|---|---|---|---|---|---|
| 4 | [Objekte & Effekte](B_dinge/04_objekte/regeln.md) | Hero-Objekt, Requisiten in der Hand, Fahrzeuge in Fahrt samt Unfall, Figuren in Fahrzeugen und Innenansicht im Auto, Effekt-Bausteine, Wetter (Regen, Wind, Schneien, Schneedecke) | [Seite](B_dinge/04_objekte/ansicht.html) | [B_dinge/04_objekte/objekte.js](B_dinge/04_objekte/objekte.js), [B_dinge/04_objekte/handgriffe.js](B_dinge/04_objekte/handgriffe.js), [B_dinge/04_objekte/fahrzeuge.js](B_dinge/04_objekte/fahrzeuge.js), [B_dinge/04_objekte/insassen.js](B_dinge/04_objekte/insassen.js), [B_dinge/04_objekte/wetter.js](B_dinge/04_objekte/wetter.js) | Entwurf 1 |

Bereiche der Seite: [In der Hand](B_dinge/04_objekte/ansicht.html?bereich=hand) · [In der Welt und Fahrzeuge](B_dinge/04_objekte/ansicht.html?bereich=gross) · [Effekte und Wetter](B_dinge/04_objekte/ansicht.html?bereich=eff) · [Regeln](B_dinge/04_objekte/ansicht.html?bereich=regeln)

### C · Ort und Licht (Wo spielt es?)

| Nr. | Teil | Inhalt | Ansehen | Bausteine | Status |
|---|---|---|---|---|---|
| 3 | [Welt & Licht](C_ort/03_welt_licht/regeln.md) | 3D-Bühne, Welten, Lichtstimmungen, Schnittansicht | [Seite](C_ort/03_welt_licht/ansicht.html), [Lichttest (alt)](A_figuren/01_figuren/lichttest.html) | [C_ort/03_welt_licht/buehne.js](C_ort/03_welt_licht/buehne.js) | Entwurf 1 |
| 10 | [Bausatz für Orte](C_ort/10_bausatz/regeln.md) | Gras, Steine, Bäume, Häuser, Zimmer, Möbel, Dinge für draußen, Fahrzeuge, Streuen mit Startzahl | [Seite](C_ort/10_bausatz/ansicht.html) | [C_ort/10_bausatz/bausatz.js](C_ort/10_bausatz/bausatz.js), [B_dinge/04_objekte/fahrzeuge.js](B_dinge/04_objekte/fahrzeuge.js) | Entwurf 1 |
| 9 | [Lagen: Figur und Ort](C_ort/09_lagen/regeln.md) | Wie die Figur zu den Dingen am Ort steht (in, hinter, auf, zwischen, durch), elf Test-Orte | [Seite](C_ort/09_lagen/ansicht.html) | [C_ort/09_lagen/lagen.js](C_ort/09_lagen/lagen.js) | Entwurf 1 |

### D · Film: Kamera, Text, Ablauf (Wie wird daraus ein Reel?)

| Nr. | Teil | Inhalt | Ansehen | Bausteine | Status |
|---|---|---|---|---|---|
| 5 | [Kamera](D_film/05_kamera/regeln.md) | Fahrt-Typen mit Werten, Kadrierung 9:16, Übergänge | [Seite](D_film/05_kamera/ansicht.html) | [D_film/05_kamera/kamera.js](D_film/05_kamera/kamera.js) | Entwurf 1 |
| 6 | [Untertitel & Audio](D_film/06_untertitel/regeln.md) | Schrift, Position, Wort-Zeiten, Stimme, Musik, Abmischung | [Seite](D_film/06_untertitel/ansicht.html) | [D_film/06_untertitel/untertitel.js](D_film/06_untertitel/untertitel.js) | Entwurf 1, Ton nur als Regelwerk |
| 7 | [Skript & Ablauf pro Reel](D_film/07_ablauf/regeln.md) | Sechs Abschnitte, Einstellungsliste, Abspieler, Arbeitsablauf | [Seite](D_film/07_ablauf/ansicht.html) | [D_film/07_ablauf/reel.js](D_film/07_ablauf/reel.js) | Entwurf 1 |

### E · Prüfen und Ausgeben (Ist es gut, und wie wird es ein Video?)

| Nr. | Teil | Inhalt | Ansehen | Bausteine | Status |
|---|---|---|---|---|---|
| 8 | [Qualitätsprüfung](E_pruefen/08_pruefung/regeln.md) | Automatische Prüfung, Handprüfung, Vergleichswerte | [Seite](E_pruefen/08_pruefung/ansicht.html) | [E_pruefen/08_pruefung/pruefung.js](E_pruefen/08_pruefung/pruefung.js) | Entwurf 1 |
| – | [Video-Ausgabe](E_pruefen/ausgabe/regeln.md) | Ein Reel als MP4 rendern (1080 × 1920, 30 Bilder pro Sekunde), mit Ton, wenn das Reel eine Tonspur nennt. Erstes Pilot-Reel mit echter Stimme (33 s) | [Bild für Bild](E_pruefen/ausgabe/ansicht.html?reel=test10), [Testvideo](reels/test10/test10.mp4), [zweites Testvideo](reels/test11/test11.mp4), [Pilot-Reel mit Ton](reels/pilot01/pilot01.mp4), [Pilot-Reel Bild für Bild](E_pruefen/ausgabe/ansicht.html?reel=pilot01), [Streit in der U-Bahn, neue Fassung](reels/ubahn02/ubahn02.mp4), [neue Fassung Bild für Bild](E_pruefen/ausgabe/ansicht.html?reel=ubahn02), [erste Fassung](reels/ubahn01/ubahn01.mp4), [erste Fassung Bild für Bild](E_pruefen/ausgabe/ansicht.html?reel=ubahn01) | [E_pruefen/ausgabe/render.mjs](E_pruefen/ausgabe/render.mjs), [reels/test10/test10.js](reels/test10/test10.js), [reels/test11/test11.js](reels/test11/test11.js), [reels/pilot01/pilot01.js](reels/pilot01/pilot01.js), [reels/ubahn01/ubahn01.js](reels/ubahn01/ubahn01.js) | Entwurf 1 |

## Alle Teile nach Nummer

| Nr. | Teil | Gruppe |
|---|---|---|
| 1 | [Figuren](A_figuren/01_figuren/regeln.md) | A |
| 2 | [Figuren-Animation](A_figuren/02_animation/regeln.md) | A |
| 3 | [Welt & Licht](C_ort/03_welt_licht/regeln.md) | C |
| 4 | [Objekte & Effekte](B_dinge/04_objekte/regeln.md) | B |
| 5 | [Kamera](D_film/05_kamera/regeln.md) | D |
| 6 | [Untertitel & Audio](D_film/06_untertitel/regeln.md) | D |
| 7 | [Skript & Ablauf pro Reel](D_film/07_ablauf/regeln.md) | D |
| 8 | [Qualitätsprüfung](E_pruefen/08_pruefung/regeln.md) | E |
| 9 | [Lagen: Figur und Ort](C_ort/09_lagen/regeln.md) | C |
| 10 | [Bausatz für Orte](C_ort/10_bausatz/regeln.md) | C |
| 11 | [Tiere](A_figuren/11_tiere/regeln.md) | A |
| 12 | [Figurentypen](A_figuren/12_figurentypen/regeln.md) | A |

## Grundsätze

**Ansichtsseiten:** Jeder Teil bekommt eine eigene HTML-Seite zum Live-Ansehen und Prüfen. Die Startseite [index.html](index.html) verlinkt alle (über den lokalen Server öffnen: `http://localhost:8765/stilbibel/`).

**Orte werden nicht vorgebaut.** Sie entstehen pro Reel aus Bausteinen. Fest sind nur die Lagen (Teil 9) und die Bausteine selbst.

**Grundsatz für alle Teile:** Bausteine werden wiederverwendet, die Inszenierung wird pro Satz neu gebaut (Analyse, Abschnitt 8b).

**Branding:** vorerst neutral, ohne Louco-Elemente.

## Aufbau des Ordners

| Ordner | Inhalt |
|---|---|
| `index.html` | Startseite: Gruppen, Suche, Direktlinks |
| `UEBERSICHT.md` | diese Datei |
| `A_figuren/` | [01_figuren](A_figuren/01_figuren/regeln.md) (die Figur selbst, Prüfblatt), [02_animation](A_figuren/02_animation/regeln.md) (Bewegungen), [11_tiere](A_figuren/11_tiere/regeln.md) (Katze, Maus, Vogel), [12_figurentypen](A_figuren/12_figurentypen/regeln.md) (fertige Typen wie der Pfarrer) |
| `B_dinge/` | [04_objekte](B_dinge/04_objekte/regeln.md): Requisiten und Effekte, Handgriffe (Figur und Objekt zusammen), Fahrzeuge, Figuren in Fahrzeugen, Wetter |
| `C_ort/` | [03_welt_licht](C_ort/03_welt_licht/regeln.md) (Bühne, Welten, Licht, Figur in 3D), [09_lagen](C_ort/09_lagen/regeln.md) (Figur und Ort), [10_bausatz](C_ort/10_bausatz/regeln.md) (Kulissenteile) |
| `D_film/` | [05_kamera](D_film/05_kamera/regeln.md), [06_untertitel](D_film/06_untertitel/regeln.md), [07_ablauf](D_film/07_ablauf/regeln.md) (Einstellungsliste und Abspieler) |
| `E_pruefen/` | [08_pruefung](E_pruefen/08_pruefung/regeln.md) (automatische Prüfung), [ausgabe](E_pruefen/ausgabe/regeln.md) (Render-Skript: aus einem Reel wird ein Video) |
| `reels/` | ein Ordner pro Reel: die Einstellungsliste (`name.js`), das fertige Video (`name.mp4`) und, falls vorhanden, die Tonspur |
| `sammelordner/` | Teile, die für ein Reel neu gebaut wurden und noch nicht im Baukasten sind, ein Unterordner pro Reel, jeweils mit Ansichtsseite ([sammelordner/LIESMICH.md](sammelordner/LIESMICH.md)) |
| `gemeinsam/` | was alle Seiten brauchen: [inhalt.js](gemeinsam/inhalt.js) (das Verzeichnis), [seite.js](gemeinsam/seite.js) und `seite.css` (Seitengerüst, Abspiel-Knopf), [regeln.html](gemeinsam/regeln.html) (Regeltexte im Browser lesen), `schrift/` (Montserrat mit Lizenztext), `vendor/` (Three.js) |
| `zwischenbilder/` | Einzelbilder aus dem Rendern. Sie werden bei jedem Rendern neu erzeugt und können jederzeit gelöscht werden |

In jedem Teil-Ordner liegen immer dieselben drei Dinge: `regeln.md` (die festen Regeln), der Code des Teils und `ansicht.html` (live ansehen). Nichts läuft von allein: Jedes Fenster hat oben rechts einen Abspiel-Knopf.

## Was für ein fertiges Reel noch fehlt

1. Die Videodatei gibt es: `node stilbibel/E_pruefen/ausgabe/render.mjs <reel>`. Mit Ton, wenn das Reel eine fertige Tonspur nennt (Pilot-Reel).
2. Eigene Stimme erzeugen, Musik, Geräusche (Teil 6). Bisher kommt der Ton nur aus einer fertigen Aufnahme.
3. Weitere Welten, Requisiten und pro Reel ein eigenes Hero-Objekt (Teil 3 und 4).
