# Teil 2: Figuren-Animation

**Status: Entwurf 2 (nach Feedback vom 09.12.2026), noch nicht abgestimmt.**
Grundsatz: Die Figur steht **nie** still, und jede Aktion hat drei Phasen (Ausholen, Hauptbewegung, Nachfedern).

Baustein: [A_figuren/02_animation/animation.js](animation.js) · Ansehen: [A_figuren/02_animation/ansicht.html](ansicht.html) (fünf Bereiche: Immer aktiv, Gesten, Ganzer Körper, Stimmungen, Gesichter und Blick)
Gehen, Rennen und Blinzeln stehen in Teil 1 ([A_figuren/01_figuren/regeln.md](../01_figuren/regeln.md), Abschnitt 1.8 und 1.9).

---

## 2.1 Was immer läuft

| Bewegung | Rick | Unser Wert | Funktion |
|---|---|---|---|
| Leerlauf | Figur atmet und wippt, steht nie eingefroren | Geatmet wird **nur im Rumpf** (0,6 % Streckung alle 3,4 s): Schultern und Hände heben sich um rund 2 Einheiten. Die Beine bleiben ruhig. Kopf pendelt alle 5,3 s | `leerlauf(pose, t, saat)` |
| Blinzeln | unregelmäßig | im Schnitt alle 3,2 s, 0,17 s lang | `blinzeln(t, saat)` (Teil 1) |
| Umherschauen | Augen wandern, wenn die Figur wartet | Blick springt alle 0,7 bis 1,9 s auf ein neues Ziel, der Kopf dreht ein Stück nach | `umschauen(t, saat)` |
| Mund beim Sprechen | wechselt 3 bis 5 Mal pro Sekunde, kein echtes Lippenlesen | sechs Mundformen (zu, klein, weit, rund, breit mit Zähnen, schief) in ungleichen Längen von 0,12 bis 0,34 s, im Mittel 0,21 s. Alle 4 bis 9 Silben eine kurze Pause mit geschlossenem Mund | `sprechend(gesicht, t, saat)` |
| Kopf beim Sprechen | Kopf arbeitet mit | etwa jede fünfte Silbe ist betont: Mund weit, Brauen hoch, Kopf nickt 0,24 s | `redeKopf(pose, t, saat)` |

Früher senkte der Leerlauf die Hüfte um 5 Einheiten. Das ließ die Knie sichtbar seitlich wippen und ist deshalb gestrichen.
Jede Figur bekommt eine eigene Startzahl (`saat`), damit zwei Figuren im Bild nicht im Gleichtakt atmen, blinzeln und reden.
Der Mund bewegt sich **nur** bei der Figur, die gerade wörtlich spricht. Der Erzähler ist nie im Bild.
Der Ablauf der Mundformen ist berechnet, nicht zufällig: Gleiche Zeit ergibt immer dasselbe Bild (wichtig für das Rendern).

## 2.2 Ausdruck und Blick

| Regel | Wert |
|---|---|
| Wechsel | hart, von einem Bild aufs nächste. Kein Überblenden zwischen zwei Gesichtern |
| Begleitbewegung | kurzer Ruck des Kopfes über 0,16 s (`ruck(pose, seit)`), damit der Wechsel gesehen wird |
| Zeitpunkt | genau auf dem Wort, das die Reaktion auslöst |
| Menge | pro Einstellung höchstens ein Wechsel pro Figur |
| Blickrichtung | jedes Gesicht kann in neun Richtungen schauen: `mitBlick(gesicht, "links")` oder mit Zahlen `[x, y]` von −1 bis 1 |
| Kopf dreht mit | bei starkem Blick zur Seite: `kopfDreh(pose, 0.45)`. Die Augen gehen voraus, der Kopf folgt ein Stück |

Gesichter (Teil 1, Rig): neutral, streng, wuetend, ueberlegen, froh, schock, nervoes, grimasse, albern.
Neu: **traurig, weinen** (mit laufenden Tränen), **angst, staunen, skeptisch, nachdenklich, verlegen** (rote Wangen), **muede, gaehnen, schmerz, tot** (Kreuz-Augen).

## 2.3 Gesten

Zeiten in Sekunden ab Start der Aktion. „Treffer“ ist der Moment, an dem Effekt und Geräusch ausgelöst werden.

| Aktion | Kennung | Ausholen bis | Hauptbewegung bis | Ende | Treffer |
|---|---|---|---|---|---|
| Zeigen (mit gestrecktem Zeigefinger) | `zeigen` | 0,14 | 0,24 | 0,50 | |
| Winken | `winken` | 0,12 | 0,30 | 1,30 | |
| Finger hoch („Moment!“) | `einfall` | 0,10 | 0,20 | 0,42 | |
| Jubeln | `jubel` | 0,18 | 0,30 | 0,60 | |
| Schulterzucken | `zucken` | 0,10 | 0,24 | 1,20 | |
| Erschrecken (Frisur hüpft) | `schreck` | kein Ausholen | 0,10 | 0,38 | |
| Nicken | `nicken` | kein Ausholen | 0,12 | 0,60 | |
| Kopfschütteln | `kopfschuetteln` | kein Ausholen | 0,12 | 0,84 | |
| Klatschen | `klatschen` | 0,14 | 0,20 | 1,00 | 0,20 |
| Hand vors Gesicht | `facepalm` | 0,14 | 0,26 | 1,30 | 0,26 |
| Knopf drücken | `druecken` | 0,20 | 0,30 | 0,60 | 0,30 |
| Schlag leicht | `schlag_leicht` | 0,16 | 0,24 | 0,56 | 0,24 |
| Schlag mittel | `schlag` | 0,30 | 0,40 | 0,86 | 0,40 |
| Schlag stark | `schlag_stark` | 0,40 (oben 0,12 halten) | 0,62 | 1,24 | 0,62 |
| Springen | `springen` | 0,16 | 0,40 | 0,80 | 0,54 (Landung) |
| Ducken | `ducken` | kein Ausholen | 0,10 | 1,20 | |

- **Arm heben ist gestrichen.** Ein gehobener Arm ohne Zweck sagt nichts. Dafür gibt es Winken (Gruß) und Finger hoch (Einfall, Einwand).
- **Alle drei Schläge enden wieder im neutralen Stand.** Je stärker, desto weiter wird ausgeholt, desto tiefer geht der Körper mit und desto länger dauert das Erholen. `staerke` (0,5 / 1 / 1,7) steht an der Aktion und kann Effekte skalieren.
- **Erschrecken:** Frisur oder Hut hebt sich um bis zu 22 Einheiten vom Kopf und landet 0,1 s nach dem Körper (`frisurHub`).
- Manche Aktionen bringen ihr Gesicht mit (`mimik(name, t)`), zum Beispiel Schock beim Erschrecken.
- Im Reel wird die Aktion so gestartet, dass der **Treffer auf dem Schlüsselwort** liegt (nicht der Beginn).
- `spiegeln(pose)` dreht jede Pose auf die andere Seite (Zeigen nach links, Fallen nach links).
- **Schlag mit beiden Armen** (`schlag_beide`, 0,9 s, Treffer 0,34): beide Fäuste neben dem Kopf, dann gemeinsam nach unten, der Körper geht in die Hocke mit.
- **Tritt** (`tritt`, 0,78 s, Treffer 0,26): von der Seite, Blick nach rechts. Knie hochziehen, Oberkörper lehnt zurück, das Bein schnellt auf Brusthöhe gerade nach vorn, kurz stehen lassen, zurückziehen. Nach links: Pose spiegeln. Der Getroffene beginnt seinen Sturz (`sturz`) genau auf dem Treffer.
- **Trinken: ein Armweg für alles** (`TRINKEN` und `trinkWeg()` in `animation.js`, 1,7 s, am Mund ab 0,6). Es ist der Arm des Bechers, für jedes Gefäß genau derselbe: Die Hand geht **neben** den Mund (rechte Wange), nie davor, der Ellbogen steht seitlich ab. Gesicht und Gefäß bleiben sichtbar. Das Gefäß bleibt senkrecht, bis der Rand am Mund ist, dann kippt es zu uns. Augen zu, danach zufrieden.
  - Es gibt genau zwei Aktionen: `trinken` (im Stehen) und `trinkenSitz` (im Sitzen, dazu die Ruhehaltung `sitzTrinken`). Sitzen ist dieselbe Bewegung, nur um die Sitzhöhe tiefer.
  - Kein eigener Armweg je Gefäß. Damit ein Gefäß am Mund ankommt, sitzt es neben der Hand zur Körpermitte hin (Teil 4): Becher am Henkel, Glas und Dose an der Seitenwand.
- **Schlag mit dem Buch** (`bibelschlag`, 0,9 s, Treffer 0,34): von der Seite, mit `haelt: "bibel"` (Teil 4). Das Buch wird weit hinter den Kopf geholt, ein kleiner Sprung, dann kracht es von oben herunter, der ganze Körper fällt in den Schlag. Abstand zum Gegner rund 0,95 m.
- **Gestreckter Finger ist immer der Zeigefinger:** dünner als die Faust, setzt am Faustrand neben dem Daumen an.

## 2.4 Ganzer Körper

| Aktion | Kennung | Dauer | Treffer | Ansicht |
|---|---|---|---|---|
| Hinsetzen | `setzen` | 0,76 | 0,42 | von vorn |
| Aufstehen | `aufstehen` | 0,58 | | von vorn |
| Hinsetzen | `setzenSeite` | 0,80 | 0,46 | von der Seite |
| Stolpern (fängt sich) | `stolpern` | 1,05 | | von der Seite |
| Hinfallen nach vorn | `hinfallen` | 0,88 | 0,64 | von der Seite |
| Umfallen wie ein Brett | `umfallen` | 1,10 | 0,86 | von vorn |
| Sterben: steif umkippen | `sterben` | 2,60 | 1,78 | von vorn |
| Sterben: zusammenbrechen | `zusammenbrechen` | 2,30 | 1,75 | von vorn, Knie knicken nach innen, auf die Knie, dann zur Seite |
| Harter Sturz mit Flug | `sturz` | 1,00 | 0,74 | von der Seite, kurze Flugphase, landet auf dem Rücken |
| Krabbeln (Kreislauf) | `krabbelPose(phase, richtung)` | 0,9 je Doppelschritt, 267 Einheiten Weg | | von der Seite |

Haltungen zum Halten (`HALTUNGEN`): `sitzVorn`, `sitzSeite`, `liegenBauch`, `liegenSeite`, `liegenRuecken`, `standSeite`. `SITZ` nennt die Höhe der Sitzfläche.

Dafür kann das Rig jetzt die ganze Figur drehen und verschieben (`dreh`, `versatz`), den Rumpf strecken und stauchen (`streck`) und die Füße zur Kamera verkürzen (`fussKurz`).
Von vorn knicken die Beine beim Absenken **nicht** nach außen, sie werden kürzer (keine O-Beine).

**Globale Arm-Regel für jede Seitenansicht:** Der Arm, der näher an der Kamera ist, liegt vor dem Körper, der ferne Arm dahinter.
Schaut die Figur aus ihrer Sicht nach rechts, ist ihr linker Arm vorn, schaut sie nach links, ihr rechter.
Das Rig entscheidet das selbst aus der Blickrichtung (`armVorn(pose)` in `A_figuren/01_figuren/figur.js`). Die Angaben `armLVorn` und `armRVorn` einer Pose zählen nur noch von vorn. Wer die Regel bewusst brechen muss, setzt `armFrei: true`.

## 2.5 Stimmungen

Haltung und Gesicht zusammen, als Schleife. Ersetzen den Leerlauf, solange die Stimmung gilt: `STIMMUNGEN.wut.bei(t)` liefert Pose und Gesicht.

| Stimmung | Woran man sie erkennt |
|---|---|
| `lachen` | Bauch hüpft schnell, Kopf im Nacken, Hände am Bauch |
| `weinen` | Kopf gesenkt, Faust am Auge, Schultern zucken, Tränen laufen |
| `wut` | Fäuste nach unten, zittern, ein Fuß stampft, Gesicht läuft rot an |
| `angst` | geduckt, Hände vor dem Kinn, beide Ellbogen innen unten, alles zittert, Augen springen, Gesicht bläulich blass |
| `nachdenken` | Hand am Kinn, Blick nach oben, Finger tippt |
| `traurig` | Kopf und Schultern hängen, alle 3,6 s ein Seufzer |
| `stolz` | Hände in den Hüften, Brust raus, Kinn hoch |
| `verlegen` | Hand am Kinn, Blick weicht aus, rote Wangen, Gesicht leicht rosa |
| `muede` | Kopf sinkt, dann langes Gähnen mit Hand vor dem Mund |
| `uebel` | eine Hand am Bauch, eine vor dem Mund, der Körper schwankt, Backen blähen sich, Gesicht grünlich |
| `predigen` | von vorn: linker Zeigefinger sticht im Takt nach oben, die rechte Hand hält das Buch vor die Brust (`haelt: "bibel"`), alle 3,2 s reißen beide Arme hoch mit kleinem Hüpfer. Bringt kein Gesicht mit: Das Gesicht kommt aus dem Reel, mit `spricht: true` bewegt sich der Mund |

**Farbton bei extremen Stimmungen:** Ein Gesicht darf `ton: [Farbe, Deckkraft]` tragen. Der Ton liegt nur über dem Kopf, höchstens 30 % deckend: rot bei Wut, bläulich bei Angst, rosa bei Verlegenheit, grün bei Übelkeit. Normale Stimmungen bleiben ohne Ton.

## 2.6 Regeln für neue Aktionen

1. Gegenbewegung zuerst: 0,1 bis 0,3 s in die falsche Richtung.
2. Hauptbewegung schnell: 0,1 bis 0,15 s.
3. Über das Ziel hinaus, dann zurück in die Endpose.
4. Ausnahme Schreck und Ducken: ohne Ausholen, dafür sofort und groß.
5. Arme und Beine behalten Farbe und Breite, Ellbogen leicht nach außen (Regeln aus Teil 1).
6. Eine Geste ohne Aussage wird gestrichen. Jede Aktion muss ohne Ton verständlich sein.
7. Gesten enden im neutralen Stand oder in einer benannten Haltung, nie irgendwo dazwischen.
8. Seitenansicht: naher Arm vor dem Körper, ferner dahinter (globale Arm-Regel, Abschnitt 2.4).
9. Der Blick wandert nur mit den Augen. Der Kopf dreht dabei nicht mit, sonst ändern sich die Größen im Gesicht.
10. **Nichts wird am Bildrand abgeschnitten.** Die Bildfläche einer Figur ist nur ±430 Einheiten breit. Reicht eine Pose seitlich weiter als ±388 (Schlagfaust, Trittfuß, Kopf in Schräglage), läuft sie durch `mittig(pose)`: Die Pose rückt in die Bildmitte, die Verschiebung steht danach in `versatz`, und der Abspieler schiebt dafür die ganze Fläche. `breite(pose)` sagt, wie weit eine Pose reicht. Bisher nutzt das `bibelschlag`.
11. **Hängende Arme sind locker, nie durchgestreckt.** In jeder Ausgangs- und Endhaltung bleibt die Hand unter ihrer Schulter und so hoch, dass der Ellbogen leicht knickt (Abstand Schulter zu Hand höchstens rund 320 von 330 Einheiten). Nie beide Hände in der Körpermitte: Das ergibt zwei steife Striche quer über den Rumpf. Der Stand von der Seite (`HALTUNGEN.standSeite`) macht es vor, alle Bewegungen von der Seite beginnen und enden dort.

## 2.7 Offen

- Liegende Figuren sind breiter als die Bildfläche der Figur in der 3D-Bühne. Fallen, Liegen und Krabbeln laufen deshalb bisher nur auf der Ansichtsseite, noch nicht im Reel.
- Die Kopfbewegung beim Sprechen (`redeKopf`) und die neuen Aktionen sind im Reel-Ablauf noch nicht eingebaut.
- Umdrehen (braucht die Rückansicht aus Teil 1). Tragen und Werfen stehen jetzt in Teil 4.
- Zwei Figuren, die sich berühren (Händeschütteln, Schubsen).
- Es gibt nur eine Frisur und noch keinen Hut. Der Hüpfer beim Erschrecken gilt für alles, was später auf dem Kopf sitzt.
- Alles wurde bisher nur in Standbildern geprüft, die Bewegung selbst muss live beurteilt werden.
