# Teil 9: Lagen (Figur und Ort)

Ansehen: [C_ort/09_lagen/ansicht.html](ansicht.html) · Bausteine: [C_ort/09_lagen/lagen.js](lagen.js)

**Orte werden nicht vorgebaut.** Jeder Ort entsteht pro Reel aus Bausteinen (Teil 3 und Teil 10). Fest ist nur, wie die Figur zu den Dingen am Ort steht: Das sind die Lagen. Die Test-Orte auf der Ansichtsseite sind absichtlich einfarbig und ohne Texturen, damit man nur die Lage beurteilt.

## 9.1 Der Grundsatz

Verdeckt wird **allein über die Tiefe**. Was näher an der Kamera steht, verdeckt, was weiter weg steht. Die Figur wird nie beschnitten oder zerteilt.
Tiefer stehen heißt „in“, höher stehen heißt „auf“.

## 9.2 Die Lagen

| Lage | Kennung | Regel | Aktionen auf der Seite |
|---|---|---|---|
| Im Graben | `graben` | Figur steht 1,0 m tiefer, der vordere Rand verdeckt Beine und Bauch | steht, geht entlang, duckt sich weg |
| Im Loch | `loch` | wie Graben, aber eng und 1,25 m tief: nur der Kopf schaut heraus | steht, taucht ab |
| Im Wasser | `wasser` | Figur steht tiefer, die Wasserfläche liegt darüber, Ringe an der Wasserlinie | bis zum Knie, zur Hüfte, zum Hals, watet |
| Hinter einem Baum | `baum` | Baum 0,4 bis 0,5 m näher an der Kamera als die Figur | versteckt, schaut hervor, geht vorbei |
| Hinter einem Zaun | `zaun` | dahinter: Zaun näher an der Kamera. Davor: Figur näher | dahinter, davor, geht entlang |
| Im Feld | `feld` | Reihen davor und dahinter, die Figur steht in einer Gasse | steht, geht, duckt sich ganz weg |
| Im Wald | `wald` | Stämme davor und dahinter | steht, geht hindurch |
| Auf etwas | `auf` | Figur steht um die Höhe des Dings höher. Sitzfläche immer 0,4 m, die Figur sitzt davor | steht darauf, sitzt darauf |
| Im Fenster, in der Tür | `oeffnung` | hinter einer Wand mit Öffnung: sichtbar ist nur, was in der Öffnung liegt. Brüstung 0,95 m | im Fenster, in der Tür, geht vorbei |
| Hinter der Ecke | `ecke` | wie hinter dem Baum, aber die Kante ist senkrecht und hart | versteckt, späht, kommt hervor |
| Im Fahrzeug | `auto` | Tür und Blech davor, Sitz und Rückwand dahinter, sichtbar durch das Fenster. Für Fahrer und Mitfahrer im fahrenden Fuhrpark, auf Zweirädern, in Zügen, für Ein- und Aussteigen durch echte Türen und für die Kamera im Auto und im Abteil gilt Teil 4.3 „Figuren im Fahrzeug“ (`B_dinge/04_objekte/insassen.js`). Dort wechselt die Figur beim Einsteigen von vor dem Blech nach hinter das Blech, sobald sie aufrecht im Sitz sitzt | sitzt, schaut heraus, fährt |

## 9.3 Feste Werte

- **Dahinter:** Ding 0,4 bis 0,5 m näher an der Kamera als die Figur.
- **Darin:** Graben 1,0 m, Loch 1,25 m, Wasser 0,45 m (Knie), 0,9 m (Hüfte), 1,33 m (Hals).
- **Dazwischen:** Gasse von mindestens 1 m für die Figur.
- **Kamera bei „darin“:** 0,3 bis 0,5 m höher als sonst, damit man über den Rand hineinsieht.
- **Wasser:** Fläche zu 80 % deckend, zwei helle Ringe laufen an der Wasserlinie nach außen. Waten ist 55 % des Gehtempos.
- **Bewegung:** Gehen hinter Latten, Stämmen oder Halmen ersetzt eine Kamerafahrt. Das Flackern zeigt das Tempo.
- **Getragenes:** nahe Hand vor dem Körper, ferne Hand dahinter (Teil 4).

## 9.4 So benutzt man eine Lage

`LAGEN.graben.bau(gruppe)` baut den Test-Ort, `LAGEN.graben.aktionen.geht.bei(t)` liefert `{ ort: [x, y, z], pose, gesicht }` für die Figur. Im Reel übernimmt man nur die Werte (Tiefe, Abstand, Kamerahöhe) und baut den Ort aus dem Bausatz.

## 9.5 Offen

- Schwimmen und Untertauchen mit Blasen, Klettern (Leiter, Mauer), Liegen unter etwas (Bett, Auto), Hängen an einer Kante.
- Die Lagen sind noch nicht in die Einstellungsliste (`D_film/07_ablauf/reel.js`) eingebaut.
- Geprüft in Einzelbildern, die Bewegung muss live beurteilt werden.
