# Teil 12 · Figurentypen

Ein Figurentyp ist eine wiederkehrende Figur mit festem Aussehen: der Pfarrer, später zum Beispiel Polizist, Koch oder Arzt.
Die Basisfigur bleibt immer dieselbe ([Teil 1](../01_figuren/regeln.md)). Ein Typ zieht ihr nur etwas an und legt fest, was zu ihm gehört.

Ansehen: [ansicht.html](ansicht.html). Code: [typen.js](typen.js).

## Was ein Typ festlegt

| Feld | Bedeutung |
|---|---|
| `name`, `text` | Anzeigename und zwei Sätze: Woran erkennt man ihn, wie tritt er auf |
| `kleidung`, `kleid` | Name der Kleidung und ihre Zeichnung (Funktion, die SVG liefert) |
| `frisur` | Frisur aus Teil 1 oder keine |
| `gesichter` | Gesichter aus Teil 1, die zu ihm passen. Das erste ist sein Ruhegesicht |
| `raum` | Requisit und Bewegung, die die Ansichtsseite ihm im Raum mitgibt. Darf fehlen |
| `dazu` | Liste: Was gehört sonst zu ihm (Requisit, Bewegungen), in welcher Datei, mit welchem Stand |

## Regeln

1. **Ein Typ ist am Umriss und an zwei, drei Merkmalen erkennbar.** Beim Pfarrer: schwarzer Talar, weißer Kragen mit Beffchen, goldenes Kreuz. Kein Text auf der Kleidung, keine echten Marken, kein Abbild einer echten Person.
2. **Die Kleidung wird auf den Körper zugeschnitten.** Zeichenfläche: x −200 bis 200, y 250 bis 720, Schulter bei 372, Hüfte bei 640. Arme und Beine bleiben die dunklen Linien der Basisfigur.
3. **So gründlich wie die Kleidung aus Teil 1:** Grundfläche, Falten mit dunkler Linie und heller Kante, Nähte oder Säume, mindestens ein Merkmal mit Kontur.
4. **Ein Typ bringt nichts Eigenes an Bewegung mit.** Er nennt nur, was zu ihm passt (`dazu`). Bewegungen stehen in Teil 2, Requisiten in Teil 4, Neues zuerst im Sammelordner.
5. **Jeder Typ erscheint auf der Ansichtsseite:** von vorn, von beiden Seiten, von hinten, mit seinen Gesichtern, im Gehen, im Reden und im Raum. Wer in `FIGURENTYPEN` steht, erscheint dort von allein.

## So kommt ein Typ ins Reel

```js
import { rolle, kleider } from "../../A_figuren/12_figurentypen/typen.js";

export const KLEIDER = { ...kleider("pfarrer") };          // Kleidung des Typs für das Reel bereitstellen

export const MEINREEL = {
  rollen: { pastor: rolle("pfarrer") },                    // ergibt { kleidung: "talar", frisur: "kurz" }
  shots: [ /* … */ ],
};
```

Einzelne Werte lassen sich überschreiben: `rolle("pfarrer", { frisur: undefined })`.

## Die Typen

| Typ | Aussehen | Dazu gehört |
|---|---|---|
| `pfarrer` | schwarzer Talar mit Schulterpasse und Falten, weißer Kragen mit Beffchen, goldenes Kreuz an einer Kette, kurze braune Haare | Bibel ([Teil 4](../../B_dinge/04_objekte/regeln.md)), Predigen und Buchschlag ([Teil 2](../02_animation/regeln.md)), alle drei seit dem 10.12.2026 im Baukasten |

## Neuen Typ anlegen

1. Kleidung als Funktion in [typen.js](typen.js) schreiben (Vorbild: `talar`).
2. Den Typ in `FIGURENTYPEN` eintragen.
3. Die Ansichtsseite öffnen und alle Fenster ansehen, auch von der Seite und von hinten.
4. Hier in der Tabelle „Die Typen“ eine Zeile ergänzen.
