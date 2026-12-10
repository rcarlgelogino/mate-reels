# Arbeitsregeln für die Stil-Bibel

Diese Datei liest Claude Code von allein, in jedem Konto. Sie sagt, wie in diesem Ordner gearbeitet wird.
Was es gibt und wo es liegt, steht in [UEBERSICHT.md](UEBERSICHT.md) und im Verzeichnis [gemeinsam/inhalt.js](gemeinsam/inhalt.js).

## Worum es geht

Ein Baukasten für kurze Hochkant-Videos (1080 × 1920) in einem festen Zeichenstil: Strichfiguren als flache Bilder in einer 3D-Welt, Untertitel mit ein bis drei Wörtern, schnelle Kamera. Ein Reel ist eine Einstellungsliste, aus der das Video gerendert wird.

## Sprache

- Antworten auf Deutsch, in einfacher Sprache, ohne Fachwörter, wo es geht.
- Fragen, die mit Ja oder Nein zu beantworten sind: zuerst „Ja“ oder „Nein“, dann die Begründung.
- Namen im Code und in Dateien sind deutsch (`zeichne`, `halte`, `regeln.md`).

## Ordnung

- Fünf Gruppen: `A_figuren/`, `B_dinge/`, `C_ort/`, `D_film/`, `E_pruefen/`. Darin ein Ordner pro Teil, zum Beispiel `B_dinge/04_objekte/`.
- In jedem Teil-Ordner liegen immer drei Dinge: `regeln.md` (die festen Regeln), der Code, `ansicht.html` (live ansehen).
- **Vor der Arbeit an einem Teil dessen `regeln.md` lesen.** Die Regeln dort gelten.
- `reels/<name>/` enthält die Einstellungsliste `<name>.js`, das fertige Video `<name>.mp4` und, falls vorhanden, die Tonspur.
- `sammelordner/<reel>/` enthält neue Teile, die noch nicht zum Baukasten gehören.
- `gemeinsam/` enthält, was alle Seiten brauchen. `zwischenbilder/` sind Einzelbilder aus dem Rendern und dürfen jederzeit gelöscht werden.
- Jeder Bestandteil braucht eine eigene Ansichtsseite. Neues wird in `gemeinsam/inhalt.js` eingetragen (daraus entstehen Startseite, Sprungleiste und Suche) und in `UEBERSICHT.md`.
- **Nichts löschen, nichts verschieben oder umbenennen**, außer es wurde ausdrücklich verlangt. Es gibt kein Git, also vor größeren Umbauten eine Sicherungskopie anlegen.

## Ansichtsseiten

- Nichts läuft von allein. Jedes Fenster zeigt ein Standbild und hat oben rechts einen Abspiel-Knopf (`spieler()` und `schleife()` in [gemeinsam/seite.js](gemeinsam/seite.js)).
- Ansehen über den lokalen Server: `http://localhost:8765/stilbibel/` (Start über `.claude/launch.json` im Projektordner).
- Eine geänderte Seite im Browser ansehen, bevor sie als fertig gemeldet wird. Keine Fehler in der Konsole.

## Ein Skript schreiben

Wird nur ein Skript verlangt (der gesprochene Text, noch kein Video), gelten die Regeln aus [D_film/07_ablauf/regeln.md](D_film/07_ablauf/regeln.md), Abschnitte 7.1 und 7.2:

- Sechs Abschnitte in dieser Reihenfolge: Hook, Setup, Spott, Eskalation, Auflösung, Schlussbild. Zeiten und Inhalt stehen in der Tabelle 7.1.
- Kurze Sätze (höchstens 18 Wörter), Alltagssprache, eine konkrete Zahl im Hook, auf Deutsch rund 180 Wörter für 60 Sekunden.
- Jede Tatsache vor dem Schreiben prüfen und die Quelle nennen. Erfundenes klar als erfunden kennzeichnen.
- Zu jedem Satz das Bild notieren: Was ist zu sehen, welches Substantiv aus dem Satz steht im Bild?
- Das Skript als `reels/<name>/skript.md` ablegen. Dazu die Liste: Was gibt es im Baukasten schon, was müsste neu gebaut werden?
- Erst nach dem Ja zum Skript wird daraus die Einstellungsliste und das Video (nächster Abschnitt).

## Ein Reel bauen

1. **Vor dem Bauen auflisten:** Was ist neu, was wird wiederverwendet?
2. **Neu bauen**, wenn das Vorhandene kaum zu nutzen ist oder nicht ganz zu Kontext und Anwendung passt. Sonst wiederverwenden.
3. **Neues so gründlich bauen wie die Teile des Baukastens** (Details, Kanten, Licht, eigene Ansichtsseite). Keine Platzhalter.
4. **Neues kommt zuerst in den Sammelordner** (`sammelordner/<reel>/`, mit Ansichtsseite, eingetragen in [sammelordner/LIESMICH.md](sammelordner/LIESMICH.md)).
5. **In den Baukasten kommt ein Teil erst nach ausdrücklicher Bestätigung.** Schweigen oder „sieht gut aus“ ist kein Ja. Nach dem Reel fragen, welche Teile übernommen werden. Übernehmen heißt: in den passenden Teil-Ordner kopieren, mit Ansichtsseite und Eintrag im Verzeichnis.
6. Regeln, die jedes Reel treffen (aus Korrekturen gelernt):
   - Nichts wird am Bildrand der Figur abgeschnitten (Kopf, Fuß, Faust).
   - Wer sitzt, sitzt vor der Polsterkante. Beine gehen nicht durch Möbel.
   - Wer etwas hält oder trinkt, nutzt die Handgriffe aus [B_dinge/04_objekte/handgriffe.js](B_dinge/04_objekte/handgriffe.js): Das Objekt gibt die Bewegung vor, die Hände folgen.
   - Wer trinkt, nutzt `trinken` (im Stehen) oder `trinkenSitz` (im Sitzen) aus Teil 2. Beide haben den Arm des Bechers: Hand neben dem Mund, Ellbogen seitlich. Kein eigener Armweg pro Gefäß, das Gefäß sitzt neben der Hand.
   - Wer sich fortbewegt, macht Schritte. Keine Figur gleitet über den Boden.
   - Hängende Arme sind locker: leicht gebeugt, jede Hand unter ihrer Schulter. Kein steif durchgestreckter Arm in der Ausgangs- oder Endhaltung (Teil 2, Regel 11).

## Rendern und prüfen

Aus dem Projektordner (eine Ebene über `stilbibel/`):

```
node stilbibel/E_pruefen/ausgabe/render.mjs <name> --pruefen        nur die automatische Prüfung
node stilbibel/E_pruefen/ausgabe/render.mjs <name> --zeit 1.5,3.2   einzelne Bilder zum Nachsehen
node stilbibel/E_pruefen/ausgabe/render.mjs <name>                  das ganze Video (rund 6 Minuten für 40 Sekunden)
```

- Reihenfolge: erst die Prüfung, dann Einzelbilder ansehen, dann der ganze Lauf.
- Ehrlich berichten: Was wurde geprüft (Einzelbilder, Übersicht) und was nicht (zum Beispiel die Bewegung in Echtzeit, der Ton).
- Gebraucht werden Node.js, Chrome oder Edge und ffmpeg. Dateien, die den Baustein „three“ laden, laufen nur im Browser, nicht direkt in Node.

## Inhalt und Grenzen

- Vorerst kein Louco-Branding in den Bildern.
- Keine echten Marken (nur erfundene Aufdrucke), kein Abbild echter Personen.
- Der Stil ist an einem YouTube-Kanal ausgerichtet. Dessen Figuren, Texte und Bauten werden nicht eins zu eins nachgebaut.
- `_reference/` im Projektordner ist nur für die interne Analyse: nichts daraus kopieren, weitergeben oder hochladen.
- Nichts aus dem Netz herunterladen, ohne vorher zu fragen.

## Zusammenarbeit

- Rückmeldung läuft im Wechsel: Ein Bereich wird geprüft, während der nächste gebaut wird. Was nicht erwähnt wird, gilt als in Ordnung. Das gilt nicht für die Übernahme in den Baukasten (siehe oben).
- Fertige Videos und neue Ansichtsseiten immer mit Pfad nennen, damit man sie öffnen kann.
