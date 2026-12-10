# Teil 3: Welt & Licht

**Status: Entwurf 1, noch nicht abgestimmt.**
Grundsatz: Die Welt ist **echtes 3D**, die Figuren sind **flache Bildflächen**, die in dieser Welt stehen und von ihrem Licht beleuchtet werden.

Baustein: [C_ort/03_welt_licht/buehne.js](buehne.js) · Ansehen: [C_ort/03_welt_licht/ansicht.html](ansicht.html) · erster Prinzip-Test: [A_figuren/01_figuren/lichttest.html](../../A_figuren/01_figuren/lichttest.html)

---

## 3.1 Technik

| Punkt | Festlegung |
|---|---|
| Format | 1080 × 1920, 30 Bilder pro Sekunde |
| Programm | Three.js 0.187, liegt im Ordner `gemeinsam/vendor/three/` (kein Internet nötig) |
| Figur | Fläche, dreht sich um die senkrechte Achse zur Kamera. Bild wird in jedem Bild neu aus dem Rig gezeichnet |
| Figurgröße | 1,8 Einheiten hoch (1 Einheit ≈ 1 Meter) |
| Schatten | Figur wirft einen Schatten in ihrer eigenen Form |
| Nachbearbeitung | Leuchten um helle Lichtquellen, neutrale Tonwertkurve, Dunst mit der Entfernung |
| Bildwinkel | 50° als Standard (weit, wie bei Rick) |

## 3.2 Bauweise der Welt

| Regel | Wert |
|---|---|
| Formen | einfach und kantig, wenige Flächen, leicht übergroße Details |
| Farben | kräftig und satt, eine Farbe pro Fläche, kaum Muster |
| Boden | immer eine klare Standfläche für Figuren, der Vordergrund bleibt frei |
| Schrift | als Schild **in der Welt**, höchstens zwei bis drei kurze Wörter. Keine Texteinblendungen |
| Tiefe | drei Ebenen: Vordergrund (Figur, Objekt), Mitte (Straße, Möbel), Hintergrund (Häuser, Hügel, Himmel) |
| Orte pro Welt | jede Welt nennt feste Plätze: Mitte, links, rechts, Platz für das Hero-Objekt, Laufweg |

## 3.3 Vorhandene Welten

| Kennung | Name | Inhalt |
|---|---|---|
| `strasse` | Straße | Gehweg, Fahrbahn, Häuserzeile, Schild, Laterne, Auto |
| `wiese` | Landstraße | Wiese, Landstraße, Bäume, Zaun, Hügel |
| `raum` | Innenraum | Büro mit Fenster, Tür, Schreibtisch, Hängelampe, Wandschild |
| `schnitt` | Schnittansicht | aufgeschnittener Boden mit Erdschichten und Raum darunter |

Die Schnittansicht ist Ricks Mittel, um Verborgenes zu zeigen (Bunker im Boden, Schichten unter der Stadt).

## 3.4 Lichtstimmungen

| Kennung | Name | Himmel | Hauptlicht | Einsatz | Grundhelligkeit Figur |
|---|---|---|---|---|---|
| `mittag` | Mittag | Blau, klar | warmweiß von vorn oben, harte Schatten | Standard außen | 0,10 |
| `golden` | Goldene Stunde | Blau nach Orange | tiefe orange Sonne, lange Schatten | Auflösung, Schlussbild | 0,12 |
| `nacht` | Nacht | Tiefblau | bläuliches Mondlicht, dazu warme Lampen | Geheimnis, Einbruch | 0,34 |
| `neon` | Neon | Violett, dunkel | Magenta gegen Cyan | Stadt bei Nacht | 0,30 |
| `sturm` | Sturm | Grau | flach, dichter Dunst | Gefahr, schlechtes Wetter | 0,16 |
| `schnee` | Schnee | Hellgrau, geschlossene Wolkendecke | weich und kühl von überall, blasse blaue Schatten, heller Dunst | Winter, gehört zur Schneedecke und zum Schneien (Teil 4.3) | wie Sturm |

Regeln:

1. Die Figur wird vom Szenenlicht eingefärbt (nachts bläulich, abends orange), bleibt aber **immer hell genug zum Lesen**. Dafür sorgt die Grundhelligkeit.
2. Das Hauptlicht kommt immer aus der vorderen Hälfte. Reines Seitenlicht beleuchtet eine flache Figur kaum.
3. Nachts gibt es mindestens eine warme Lichtquelle als Gegenfarbe zum Blau (Fenster, Laterne).
4. Ein Reel wechselt die Stimmung mit der Geschichte: Start meist `mittag`, zum Ende `golden`.

## 3.5 Abweichungen von Rick und Offenes

| Punkt | Rick | Stand hier |
|---|---|---|
| Umgebungen | detailreiche 3D-Modelle | selbst gebaut aus einfachen Formen. Fertige freie Modell-Sammlungen wären ein Download und brauchen deine Freigabe |
| Helle Kante an der Figur | dünne Lichtkante auf der Lichtseite | fehlt noch |
| Unschärfe im Hintergrund | bei Nahaufnahmen weich | fehlt noch |
| Lichtstrahlen im Dunst | vorhanden | fehlt noch |
| Weitere Orte | Wald, Wüste, Fabrik, Meer, Weltall … | nur vier Welten als Muster |
| Wetter | Regen, Schnee | fehlt noch |
