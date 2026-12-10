# Teil 10: Bausatz für Orte

**Status: Entwurf 1, noch nicht abgestimmt.**
Grundsatz: Orte werden aus fertigen, detailreichen Teilen zusammengesetzt. Jedes Teil entsteht aus einer **Saat**: gleiche Saat = exakt gleiches Teil, andere Saat = andere Form, Größe und Farbe.

Baustein: [C_ort/10_bausatz/bausatz.js](bausatz.js) · Ansehen: [C_ort/10_bausatz/ansicht.html](ansicht.html)

---

## 10.1 Feste Maße

| Regel | Wert |
|---|---|
| Einheit | Meter. Ursprung = Mitte der Standfläche auf dem Boden (y = 0), +Y nach oben, Vorderseite nach +Z |
| Maßstab | Figur 1,8 m · Tür 2,1 m hoch, 0,95 bis 1,0 m breit · **Sitzfläche 0,4 m** · Tisch 0,75 m · Arbeitsplatte 0,9 m · Fensterbrüstung 0,95 m · Zimmerhöhe 2,7 m |
| Straße | `draussen.strasse` läuft längs x. Fahrbahn y = 0,02, **Gehweg y = 0,14**: Häuser und Figuren am Gehweg auf diese Höhe stellen |
| Zimmer | nach vorn (+Z) offen, Ursprung = Mitte des Fußbodens. Maße in `userData.raum` |
| Wandteile | Bild, Uhr, Spiegel, Pinnwand, Vorhang, Heizkörper: Ursprung am Boden direkt an der Wand, Rückseite bei z = 0 |
| Sitzplätze | Sitzmöbel und Bank nennen ihre Plätze in `userData.sitz` (Punkte auf 0,4 m) |
| Bewegliches | Türblätter, Gartentor und eingesetzte Möbel bleiben eigene Gruppen unter `userData.teile` (z. B. `teile.tuer.rotation.y` öffnet die Tür) |
| Zufall | nur über `opt.saat`. Im Bausatz gibt es kein `Math.random()` |
| Material | `MeshStandardMaterial`, alle Texturen selbst per Canvas gezeichnet. Nichts wird geladen |
| Schatten | Alles wirft und empfängt Schatten. Ausnahme: gestreute Kleinteile (Gras, Kiesel) und die Hülle der Zimmer |

## 10.2 Was es gibt

Aufruf immer `BAUSATZ.<gruppe>.<teil>.bau({ saat, ... })`, Ergebnis ist eine `THREE.Group`. Jeder Eintrag hat `name` und `text` (dort stehen die weiteren Angaben wie `laenge`, `hoehe`, `art`, `farbe`).

| Gruppe | Teile |
|---|---|
| `gras` | kurz, lang, breit, blueten, schilf, klee, farn, getreide, pilze |
| `stein` | kiesel, steinchen, kies, brocken, platte, moosfels, haufen, findling |
| `baum` | laubbaum, tanne, birke, kiefer, obstbaum, toterbaum, busch, hecke, stumpf |
| `haus` | wohnhaus, stadthaus, huette, laden, garage, schuppen |
| `zimmer` | leer, wohnzimmer, kueche, schlafzimmer, buero |
| `moebel` | sofa, sessel, stuhl, hocker, tisch, couchtisch, bett, nachttisch, kleiderschrank, kommode, buecherregal, schreibtisch, buerostuhl, aktenschrank, fernseher, stehlampe, deckenlampe, teppich, bild, uhr, spiegel, pinnwand, vorhang, heizung, pflanze, kuechenzeile, kuehlschrank, muelleimer |
| `draussen` | zaun, gartentor, bank, laterne, muelltonne, briefkasten, hydrant, blumenbeet, holzstapel, kuebel, weg, strasse |
| `boden` | wiese, erde, sand, pflaster, platten, asphalt, dielen, fliesen (`radius` oder `breite` und `tiefe`) |
| `fahrzeug` | kleinwagen, limousine, kombi, gelaendewagen, cabrio, lieferwagen · fahrrad, rennrad, kinderrad, motorrad, chopper, roller · dampflok, diesellok, personenwagen, gueterwagen, zug, gleis (siehe 10.5) |

Fertige Beispiel-Orte: `ORTE.vorgarten`, `ORTE.waldrand`, `ORTE.wohnzimmer`, `ORTE.ladenstrasse`. Jeder hat `bau({ saat, B })`, `kamera` (ort, blick, fov) und `figur` (Standplatz).

## 10.3 So entsteht ein Ort

```js
import { BAUSATZ, ORTE, setze, stelle, streue, anmelden } from "../../C_ort/10_bausatz/bausatz.js";

const ort = new THREE.Group();
setze(ort, "boden.wiese", { breite: 60, tiefe: 60 });
setze(ort, "haus.wohnhaus", { saat: 4 }, [0, 0, -6]);        // Ort [x, y, z], danach Drehung um die Hochachse
setze(ort, "baum.laubbaum", { saat: 2 }, [-5, 0, -2]);
streue(ort, [["gras.kurz", 4], "gras.lang", "gras.blueten"],
  { bereich: [-8, 8, -3, 6], anzahl: 400, saat: 11, frei: [[0, 0, 0.6]], groesse: [0.8, 1.25] });
B.szene.add(ort); anmelden(B, ort);                          // nach baueWelt(B, ...) aufrufen

const zimmer = BAUSATZ.zimmer.leer.bau({ saat: 3, breite: 5, tiefe: 4,
  fenster: [{ wand: "links", x: 0 }], tueren: [{ wand: "hinten", x: 1.6 }] });
stelle(zimmer, "moebel.sofa", { saat: 2 }, "hinten", -0.6);  // Rücken an die Wand
stelle(zimmer, "moebel.couchtisch", { saat: 2 }, "frei", -0.6, { z: 0.2 });
```

| Helfer | Wirkung |
|---|---|
| `setze(gruppe, "gruppe.teil", opt, [x, y, z], drehY, merk)` | baut ein Teil und setzt es als eigene Untergruppe ein |
| `stelle(zimmer, pfad, opt, wand, u, { z, dreh, y, merk })` | rückt ein Teil an `"hinten"`, `"links"`, `"rechts"` oder `"frei"` in den Raum |
| `streue(gruppe, was, { bereich: [x0, x1, z0, z1], anzahl, saat, frei: [[x, z, radius]], groesse: [min, max] })` | streut viele Teile als Instanzen. Kreise in `frei` bleiben leer (dort stehen Figuren). `was` = ein Pfad oder eine Liste, `["gras.kurz", 4]` gewichtet. Weitere Angaben: `varianten`, `abstand`, `dichte(x, z)`, `hoehe(x, z)` |
| `anmelden(B, teil)` | meldet Fenster und Lampen an die Bühne: Sie folgen dann `setzeLicht(B, ...)`. Etwa zwei von drei Fenstern sind nachts hell |
| `entferne(B, teil)` | nimmt ein Teil samt Lampen wieder heraus |

## 10.4 Prüfen

| Was | Wie |
|---|---|
| Ansehen | Seite öffnen, Reiter wählen, je Kästchen „andere Saat“, oben die Licht-Stimmung |
| Bewegung | Nichts läuft von allein. Jedes Fenster zeigt ein Standbild. Der Knopf oben rechts dreht das Teil (bei Zimmern und Orten schwenkt die Kamera), ein zweiter Klick hält an |
| Zeit festlegen | `?t=Sekunden` (ohne Knöpfe) · `?uhr=1` lässt die Schleife per Uhr laufen (Prüfung im Hintergrund-Tab) |
| Durchlauf ohne Bildschirm | `?folge=gras` (auch baum, haus, zimmer, draussen, fahrzeug, orte), dazu `&saat=N`, `&licht=nacht`, `&schnee=1` (Schneedecke aus `B_dinge/04_objekte/wetter.js`, auf der Seite der Knopf „Schneedecke“; drinnen liegt nie Schnee), `&nur=id1,id2`. Am Ende steht `document.title = "fertig"` |
| Gleiche Saat | in der Konsole `pruefeSaat(3)`: baut jedes Teil zweimal gleich und einmal anders und vergleicht |

## 10.5 Fahrzeuge

Die Fahrzeuge sind in `B_dinge/04_objekte/fahrzeuge.js` gebaut (`FUHRPARK`). Im Bausatz stehen sie als Kulisse, bei den Objekten (Teil 4) fahren sie.

| Regel | Inhalt |
|---|---|
| Richtung | Die Front zeigt nach **+X** (wie die Straße längs x läuft). Für die Gegenrichtung um 180° drehen |
| Saat | wählt Farbe, Nummernschild und Ausstattung: Dachträger oder Dachbox, Taxi-Schild, Leder im Cabrio, Herren- oder Damenrahmen, Korb, Art des Güterwagens und Ladung, Lok und Wagen des Zugs. Mit `farbe` und den Angaben aus dem Text des Eintrags legt man es fest |
| Bewegung | Jedes Fahrzeug behält `userData.fahre(weg, nick, hub, brems)`: `weg` ist die gefahrene Strecke in Metern und dreht Räder, Tretkurbel und Kuppelstangen passend dazu. Kein Rad dreht ohne Strecke |
| Licht | Scheinwerfer, Rücklichter, Taxi-Schild und die Fenster des Personenwagens folgen der Licht-Stimmung, sobald das Fahrzeug mit `anmelden(B, teil)` gemeldet ist (im Bausatz mit `B` in den Angaben automatisch) |
| Autos | etwa 3,6 bis 5,0 m lang. Auf `draussen.strasse` auf die Fahrbahn stellen (y = 0,02), geparkt dicht an den Gehweg |
| Zweiräder | stehen auf dem Ständer gerade. `userData.sitz` und `userData.griffe` sind die Plätze für eine Figur |
| Züge | stehen auf der Schienenoberkante (0,44 m über dem Boden). `gleis: true` legt das passende Gleis darunter, sonst ein eigenes `fahrzeug.gleis` mit `laenge` auslegen. Spurweite 1,435 m. Lok und Wagen sind kürzer als echte (Lok 9,5 m, Personenwagen 10,3 m, Güterwagen 7,9 m), damit ein Zug ins Hochformat passt |
| Zug | `lok: "dampf"` oder `"diesel"`, `wagen: ["personen", "gedeckt", "offen", "kessel", "holz"]` in beliebiger Folge. Die Einzelteile stehen in `userData.teile` |

Der Baumstumpf (`baum.stumpf`) ist ein geschlossener Körper: Rinde, Wurzelanläufe und Schnittfläche sind ein Stück, die Wurzeln beginnen unterhalb der Schnittfläche. Nichts ragt mehr durch die Schnittfläche.

Offen: Figuren sitzen noch nicht in oder auf den Fahrzeugen. Türen und Hauben öffnen nicht. Kurvenfahrt und Lenkeinschlag fehlen.
