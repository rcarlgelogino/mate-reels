# Louco Viral-Animationsstil

Ziel: ein in sich geschlossener Ordner, aus dem Louco-Shorts im Stil von RicksClips3000 reproduzierbar erzeugt werden können, auf jedem Gerät und von jedem Account (z. B. Evin).

## Stand

| Schritt | Status | Datei |
|---|---|---|
| 1. Tiefenanalyse der letzten 30 Videos | ✅ fertig | [01_ANALYSE_RicksClips3000.md](01_ANALYSE_RicksClips3000.md) |
| 2. Stil-Bibel (verbindliche Regeln, Teil für Teil) | 12 Teile, Stand je Teil in der Übersicht | [stilbibel/UEBERSICHT.md](stilbibel/UEBERSICHT.md) |
| 3. Pipeline (3D-Szene + 2D-Puppen + Kamera-Bibliothek + Render) | offen | – |
| 4. Pilot-Video für Louco | offen | – |

## Ordner

- `_reference/`: Rohmaterial der Analyse, **nur intern, nicht weitergeben**
  - `videos/`: die 30 Original-Shorts + Metadaten
  - `sheets/`: Kontaktbögen mit 1 Bild/Sekunde
  - `motion/`: Bewegungssequenzen mit 5–10 fps, Hook/Ende-Streifen
  - `stills/`: Einzelbilder in voller Auflösung (Figur, Untertitel)
  - `scenes/`: erkannte Schnittzeitpunkte
  - `transcripts/` + `transcripts.md`: Wort-genaue Transkripte (faster-whisper)
