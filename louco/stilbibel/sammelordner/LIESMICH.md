# Sammelordner: neue Teile aus Reels

Hier liegt alles, was für ein Reel neu gebaut wurde und noch **nicht** zum Baukasten gehört.
Ein Unterordner pro Reel. Die Teile sind so gründlich gebaut wie ein Teil des Baukastens und haben eine eigene Ansichtsseite.
In den Baukasten (die Ordner `A_figuren/` bis `E_pruefen/`, mit eigener Seite im Verzeichnis) wandert ein Teil erst, wenn es bestätigt ist.

## Regel für jedes Reel

1. Vor dem Bauen auflisten: Was ist neu, was wird wiederverwendet?
2. Neu bauen, wenn das Vorhandene kaum zu nutzen ist oder nicht ganz zu Kontext und Anwendung passt. Sonst wiederverwenden.
3. Neues kommt in diesen Ordner, mit Ansichtsseite. Nichts läuft von allein, jedes Fenster hat den Abspiel-Knopf.
4. Nach dem Reel wird gefragt, welche Teile in den Baukasten übernommen werden.

## ubahn02: „Streit in der U-Bahn“, zweite Fassung

Ansicht: [sammelordner/ubahn02/ansicht.html](ubahn02/ansicht.html). Reel: [reels/ubahn02/ubahn02.js](../reels/ubahn02/ubahn02.js). Video: [reels/ubahn02/ubahn02.mp4](../reels/ubahn02/ubahn02.mp4).

| Datei | Inhalt |
|---|---|
| [bau.js](ubahn02/bau.js) | Werkzeug: Kasten, Walze, Rohr, Drehteil, Platte mit Löchern, Kissen, gemalte Tafeln |
| [wagen.js](ubahn02/wagen.js) | U-Bahn-Wagen innen und außen: Sitzbänke mit Muster, Haltestangen und Schlaufen, Schiebetüren, Linienband, Werbetafeln, Fahrerstand, Drehgestelle. Dazu der Zug aus drei Wagen. Türen öffnen, Wagen schwingen |
| [station.js](ubahn02/station.js) | Gleis mit Stromschiene, Tunnel mit Kabeln, Lampen und Nischen (läuft endlos), Bahnsteig „Marktplatz“ mit Bänken, Automaten, Fahrplan, Treppe, Anzeige und laufender Uhr |
| [licht.js](ubahn02/licht.js) | Drei Licht-Stimmungen: `ubahn`, `bahnsteig`, `tunnel` |
| [dinge.js](ubahn02/dinge.js) | Bierdose (offen und zu), Sechserträger, Bibel, Sternenkranz. Kleidung: Talar, Kapuzenpulli, Trainingsjacke |
| [bewegung.js](ubahn02/bewegung.js) | Haltungen `kampf` und `sitzDose`. Aktionen: `trittWucht`, `getroffenFlug`, `aufrappeln`, `bibelschlag`, `kopftreffer`, `duellA` und `duellB` (Schlagabtausch zu zweit, mit Schrittfolge), `dosenSchluck` (Dose halten und trinken im Sitzen). Stimmungen: `predigen`, `schimpfen`, `doesen`, `zuschauen`, `singen`, `rangelnA` und `rangelnB`, `purzeln` |
| [teile.js](ubahn02/teile.js), [ansicht.html](ubahn02/ansicht.html) | Ansichtsseite: jedes Teil einzeln, mit Blickwinkeln und Schaltern |

Alle Aufdrucke sind erfunden. Kampfbewegungen sind nach rechts gebaut, der Gegner bekommt `spiegel: true`.
Abstände, die funktionieren: Tritt 0,85 m, Buchschlag und Schlagabtausch 0,95 m, Rangeln 0,6 bis 0,7 m. Der Getroffene steht 0,15 m weiter hinten.

### Stand der Übernahme in den Baukasten

| Teil | Stand |
|---|---|
| Talar | übernommen am 10.12.2026 als Figurentyp „Pfarrer“: Kopie mit eigener Rückansicht in [A_figuren/12_figurentypen/typen.js](../A_figuren/12_figurentypen/typen.js). Das Reel nutzt seitdem diese Fassung. Die Fassung hier bleibt liegen |
| Bibel | übernommen am 10.12.2026 als Requisit `bibel` in [B_dinge/04_objekte/objekte.js](../B_dinge/04_objekte/objekte.js), mit den Griffen „Predigen“ und „Zuschlagen“ und dem Tragen im Gehen in [handgriffe.js](../B_dinge/04_objekte/handgriffe.js). Die Fassung hier bleibt liegen |
| Predigen, Buchschlag | übernommen am 10.12.2026 als Stimmung `predigen` und Aktion `bibelschlag` in [A_figuren/02_animation/animation.js](../A_figuren/02_animation/animation.js). Dazu kam die Hilfe `mittig()` gegen abgeschnittene Posen mit, weil der Buchschlag sie braucht. Die Fassungen hier bleiben liegen, das Reel „Streit in der U-Bahn“ nutzt weiter diese |
| alles andere | wartet auf Bestätigung |

### Vier Regeln aus der Korrektur

1. **Nichts wird am Bildrand abgeschnitten.** Die Bildfläche einer Figur ist nur ±430 Einheiten breit. Jede Bewegung in `bewegung.js` läuft durch `mittig()`: Eine zu breite Pose (Kopf in Schräglage, Trittfuß, Schlagfaust) wird in die Bildmitte gerückt, die ganze Fläche wandert dafür zur Seite. Neue Bewegungen bekommen das von selbst.
2. **Sitzen: 15 cm vor der Polsterkante.** `WAGEN.SITZ_Z` und die Plätze im Wagen und auf dem Bahnsteig liegen 15 cm vor der Sitzkante. Die Bildfläche der Figur dreht sich zur Kamera und kippt nach hinten. Steht sie knapp an der Kante, rutschen Hüfte und Beine in den Sitz.
3. **Dose halten und trinken wie Becher und Glas im Baukasten.** Seit dem 10.12.2026 gibt es für alles Trinken einen einzigen Armweg (`TRINKEN` in [A_figuren/02_animation/animation.js](../A_figuren/02_animation/animation.js)), Vorbild ist der Becher: Die Hand greift seitlich an der Dose und geht neben den Mund, nicht davor. Die Dose sitzt dafür neben der Hand zur Körpermitte hin, steht senkrecht und kippt erst am Mund zu uns. Dabei Augen zu und kleiner runder Mund, danach zufrieden. Im Reel: Haltung `sitzDose`, Aktion `dosenSchluck`. Beide nehmen ihre Werte jetzt aus dem Baukasten (`sitzTrinken`, `trinkenSitz`).
4. **Wer sich im Kampf fortbewegt, macht Schritte.** `duellA` und `duellB` haben eine Schrittfolge (`mitSchritten`): Jeder Fuß steht in der Welt fest oder wandert angehoben zum nächsten Ort, der Körper liegt über der Mitte beider Füße. Die Strecke gibt die Aktion selbst vor (`schub`), im Reel also **kein** `weg` dazu. `duellA` drängt etwa 0,8 m vor, `duellB` weicht zurück. Beim Rangeln bleiben die Füße stehen und heben nur abwechselnd ab.
