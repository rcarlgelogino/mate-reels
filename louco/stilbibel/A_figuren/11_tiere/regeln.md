# Teil 11: Tiere

Ansehen: [A_figuren/11_tiere/ansicht.html](ansicht.html) (oben das Tier wählen, darunter die Bereiche) · Bausteine: [A_figuren/11_tiere/katze.js](katze.js), [A_figuren/11_tiere/maus.js](maus.js), [A_figuren/11_tiere/vogel.js](vogel.js) (Zeichnung, Posen, Gesichter), [A_figuren/11_tiere/tiere.js](tiere.js) (Bewegung und Verhalten aller Tiere)

Tiere sind Nebenfiguren. Sie sprechen nicht und benutzen keine Hände: Sie reagieren nur mit Haltung, Schwanz, Ohren, Flügeln und Gesicht.
Sie sind gebaut wie die Figur (Teil 1 und 2): Pose + Gesicht aus Zahlen, alles mischbar, jede Bewegung eine Funktion der Zeit.
Es gibt **die Katze**, **die Maus** und **den Vogel**. Alle drei haben dieselbe Konturfarbe und denselben leicht wackeligen Strich wie die Figur, Stockbeine in Konturfarbe und ein einfaches, freundliches Gesicht.

Alle Tiere sind bewusst größer als in echt, damit sie im Hochformat lesbar bleiben:

| Tier | Höhe im Stand | neben der 1,8 m großen Figur | Faktor auf die Grundmaße |
|---|---|---|---|
| Katze | 430 Einheiten bis zu den Ohrspitzen | 0,63 m, bis zum Oberschenkel | 1,25 (`KATZE_GROESSE`) |
| Maus | 197 Einheiten bis zu den Ohren (im Männchen etwa 275) | 0,29 m, knapp halb so hoch wie die Katze | 1,1 (`MAUS_GROESSE`) |
| Vogel | 184 Einheiten | 0,27 m, etwas kleiner als die Maus | 1,15 (`VOGEL_GROESSE`) |

Jedes Tier lässt sich einzeln anders groß zeichnen: `katze({ groesse: 1 })`.

---

# A · Katze

## 11.1 Aussehen der Katze

| Merkmal | Regel |
|---|---|
| Bauweise | Körper von der Seite, Gesicht zur Kamera (wandert mit `kopf.dreh` zur Seite). Grundform schaut nach rechts, `richtung: -1` spiegelt |
| Form | Ovaler Körper, ovaler Kopf (breiter als hoch), zwei Ohren, vier Stockbeine in Konturfarbe mit weißen Pfoten, dicker Schwanz |
| Farben | Weiß `#F6F3EC` (wie der Kopf der Figur) und Grau `#9AA1B2`: graue Ohren, graue Kappe mit weißer Blesse, grauer Sattel auf dem Rücken, grauer Schwanz mit weißer Spitze |
| Rosa | Nase, Wangen und Innenohr `#F2A0B5` / `#F7BDCB` |
| Gesicht | Zwei schwarze Punktaugen mit Glanzpunkt, Mund als kleines w, drei Schnurrhaare je Seite, die über den Kopf hinausragen |
| Beine | Zwei Knochen je 72 Einheiten (Grundmaß). Im Stand sind sie leicht gebeugt, im Flug des Galopps fast ganz gestreckt |

Nicht erlaubt: Gehen auf zwei Beinen, Hände, Sprechen, Krallen, gezeichnetes Fell im Normalzustand.

## 11.2 Haltungen und Gesichter der Katze

Haltungen (`KATZE_POSEN`): `stand`, `sitz`, `lieg`, `lauer`, `flug`, `buckel`, `streck`. Zwischen zwei Haltungen wird mit `mischen()` aus der Figur überblendet.

Gesichter (`KATZEN_GESICHTER`): `neutral`, `froh` (Augen als Bogen nach oben), `schlaf` (Bogen nach unten), `miau`, `neugier` (große runde Augen), `schreck` und `fauchen` (große Augen mit Schlitz), `streng`, `lecken`.
Große weiße Augen gibt es nur bei Neugier, Schreck und Fauchen.

Der Schwanz zeigt die Stimmung:

| Schwanz | Bedeutung |
|---|---|
| hoch, Spitze eingerollt | zufrieden, Grundhaltung |
| flach nach hinten | lauert oder rennt |
| dick, steil, gesträubt | Angst und Wut |
| am Boden | sitzt oder schläft |

## 11.3 Fortbewegung der Katze

| Gangart | Ablauf | Dauer | Weg | Tempo |
|---|---|---|---|---|
| Gehen | Viertakt: hinten nah, vorn nah, hinten fern, vorn fern. Jede Pfote steht 64 % der Zeit, immer mindestens zwei am Boden. Die Vorderpfote hebt ab, kurz bevor die Hinterpfote derselben Seite fast an derselben Stelle aufsetzt | 0,64 s pro Schrittfolge | 203 Einheiten | 317 Einheiten/s (0,46 m/s) |
| Rennen | Galopp in vier Abschnitten, siehe unten | 0,42 s pro Sprung | 688 Einheiten | 1637 Einheiten/s (2,39 m/s) |

Gehen im Einzelnen: Die Vorderpfote klappt beim Abheben hoch (das Gelenk zeigt nach vorn), die Hinterpfote hebt zuerst die Ferse (das Gelenk zeigt nach hinten). Knie und Sprunggelenk sind in jeder Schrittfolge klar zu sehen.
Steht ein Vorderbein senkrecht unter der Schulter, ist die Schulter oben und der Kopf nickt leicht nach unten: Kopf und Schultern wippen gegeneinander. Der Schwanz schwingt mit Verzögerung nach.

Galopp im Einzelnen (Anteile eines Sprungs):

| Abschnitt | Zeit | Was zu sehen ist |
|---|---|---|
| 1 Abstoß | 0 bis 29 % | Die Hinterpfoten setzen weit vorn unter dem runden Rücken auf (vor der Stelle, an der die Vorderpfoten abgehoben haben) und stoßen ab. Die Vorderbeine greifen schon nach vorn |
| 2 Gestreckter Flug | 29 bis 50 % | Vorderbeine weit nach vorn, Hinterbeine weit nach hinten, beide fast gerade. Körper lang und flach, Schwanz in Verlängerung, Ohren angelegt |
| 3 Auffangen | 50 bis 78 % | Die Vorderpfoten setzen weit vorn auf und ziehen den Körper über sich. Die Hinterbeine falten sich und kommen nach vorn |
| 4 Gesammelter Flug | 78 bis 100 % | Rücken rund, Körper kurz. Die Hinterpfoten schwingen an den Vorderpfoten vorbei nach vorn, die Beine kreuzen sich unter dem Bauch |

Die Katze wird genau mit dem Tempo der Gangart verschoben, dann rutscht keine Pfote. Die Figur geht mit 1019 Einheiten/s: Neben einer gehenden Figur galoppiert die Katze langsam, der Takt wird auf das Tempo der Figur gestellt (`phase = Zeit × Tempo / katzeRennWeg()`).
Wann welche Pfote am Boden steht, steht in `KATZE_GEH_TAKT` und `KATZE_RENN_TAKT` (für Taktanzeigen und später für Töne).

## 11.4 Verhalten der Katze

| Aktion | Dauer | Was passiert |
|---|---|---|
| Steht | Schleife | Leerlauf, schaut zwischendurch in die Kamera |
| Setzt sich | 3,4 s | Hinterteil sinkt, Körper richtet sich auf, zufriedener Blick |
| Legt sich hin und schläft | 6,0 s | Ducken, Bauch am Boden, Augen zu, tiefes Atmen, kleine z |
| Putzt sich | Schleife 3,2 s | Vorderpfote ans Maul, drei Mal lecken |
| Miaut | 2,6 s | Kopf hoch, Maul auf, ein langes und ein kurzes Miau |
| Schaut neugierig | Schleife 3,6 s | Große Augen, Kopf schief zur einen und zur anderen Seite |
| Streckt sich | 3,2 s | Vorderpfoten weit vor, Brust tief, Hinterteil oben |
| Macht einen Buckel und faucht | 3,0 s | In 0,2 s: Rücken hoch, Fell gesträubt, Schwanz dick, Zähne, Zittern |
| Erschrickt | 2,4 s | Senkrechter Satz mit steifen Beinen, Ausrufezeichen, Fell bleibt kurz gesträubt |
| Lauert und springt | 2,6 s | Ducken, Hinterteil wackelt, Sprung im Bogen (420 Einheiten weit, 150 hoch in Grundmaßen), Vorderpfoten landen zuerst |

Immer aktiv (`katzeLeerlauf`): Körper atmet (2 % dicker und dünner), Schwanzspitze pendelt, ein Ohr zuckt alle 2 bis 4 s, Blinzeln wie bei der Figur.

---

# B · Maus

## 11.5 Aussehen der Maus

| Merkmal | Regel |
|---|---|
| Bauweise | Körper von der Seite. Der Kopf dreht sich mit `kopf.dreh`: 1 = von der Seite (Schnauze zeigt nach vorn, ein Auge), 0 = zur Kamera (Schnauze zeigt nach unten, zwei Augen). `richtung: -1` spiegelt |
| Form | Birnenförmiger Körper (hinten dick), tropfenförmiger Kopf mit spitzer Schnauze, zwei große runde Ohren, vier kurze Stockbeine in Konturfarbe, lange Hinterpfoten, langer dünner Schwanz |
| Farben | Karamellbraun `#C98F5A`, Bauch und Schnauze hell `#F8E9D0`. Nase und Innenohr rosa, Pfoten und Schwanz hautrosa `#F0A7A2` |
| Warum Braun | Grau ist schon die Farbe der Katze. Braun hebt sich von ihr ab und bleibt auf Himmel, Wiese und Boden lesbar |
| Gesicht | Schwarze Punktaugen mit Glanzpunkt, rosa Nasenkugel an der Schnauzenspitze, kleiner Mund unter der Schnauze. Beim Knabbern sind zwei Schneidezähne zu sehen |
| Schnurrhaare | Immer ein Büschel aus drei Haaren nach links und eins nach rechts im Bild, in jeder Haltung und Blickrichtung. Von der Seite ragt das vordere Büschel über die Nasenspitze hinaus. Auch gespiegelt bleiben beide Seiten sichtbar |
| Ohren, Schicht | Gleiche Regel wie bei den Armen der Figur (Teil 1): Von der Seite liegt das kameranahe Ohr **vor** dem Kopf, das ferne **dahinter**. Schaut die Maus zur Kamera, liegen beide Ohren hinter dem Kopf. Die Seitenansicht gilt ab `kopf.dreh` 0,55. Beim Kopfdrehen blendet das nahe Ohr in einem kurzen Stück (0,55 bis 0,7) über, damit die Schicht nicht springt. Feste Haltungen liegen nie in diesem Stück |

Nicht erlaubt: Sprechen, Kleidung, Gehen auf zwei Beinen (das Männchen steht nur). Die Pfoten halten höchstens ein Stück Futter.

## 11.6 Haltungen und Gesichter der Maus

Haltungen (`MAUS_POSEN`): `stand`, `sitz`, `maennchen` (aufrecht auf den Hinterpfoten), `knabber` (hockt und hält Futter unter die Schnauze), `duck` (flach am Boden, vor dem Losrennen), `sprung` (lang gestreckt, nur in der Luft).

Gesichter (`MAUS_GESICHTER`): `neutral`, `froh`, `schlaf`, `neugier` (große Augen), `schreck` (große Augen mit kleiner Pupille, Mund als o), `knabber` (Schneidezähne), `fiep` (Mund offen).

Ohren und Schwanz zeigen den Zustand: Ohren stehen = wach · Ohren angelegt = rennt oder duckt sich · Schwanz steif nach oben = Schreck · Schwanz flach mit Welle = unterwegs.

## 11.7 Fortbewegung der Maus

| Gangart | Ablauf | Dauer | Weg | Tempo |
|---|---|---|---|---|
| Trippeln | Trab mit kurzen schnellen Schritten: schräg gegenüberliegende Pfoten setzen zusammen auf, jede steht 56 % der Zeit. Nase am Boden, der Schwanz schleift mit einer kleinen Welle nach | 0,26 s pro Schrittfolge | 86 Einheiten | 332 Einheiten/s (0,48 m/s) |
| Huschen | Sprunglauf, flach über den Boden: Die Hinterpfoten stoßen zusammen ab, der Körper streckt sich lang, die Vorderpfoten fangen auf, der Körper staucht sich zur Kugel. Ohren angelegt, der Schwanz zieht gerade nach, eine Welle läuft durch ihn | 0,20 s pro Sprung | 237 Einheiten | 1183 Einheiten/s (1,72 m/s) |

Die huschende Maus ist schneller als die gehende Figur (1019 Einheiten/s) und langsamer als die galoppierende Katze (1637): Die Katze holt sie ein.

## 11.8 Verhalten der Maus

| Aktion | Dauer | Was passiert |
|---|---|---|
| Steht | Schleife | Leerlauf auf vier Pfoten, schaut zwischendurch in die Kamera |
| Sitzt und schnuppert | 4,4 s | Hinterteil setzt sich, Nase geht in die Luft und wittert schnell, Blick zur Kamera |
| Macht Männchen | 4,2 s | Richtet sich auf die Hinterpfoten auf, Vorderpfoten vor der Brust, Kopf dreht zur Kamera und zurück |
| Knabbert | Schleife 3,2 s | Hält ein Stück Käse unter die Schnauze, nagt in schnellen kleinen Stößen, kaut, schaut hoch |
| Putzt sich | Schleife 3,4 s | Fährt mit beiden Vorderpfoten dreimal von der Schnauze über das Gesicht, Augen zu |
| Erschrickt und huscht davon | 2,5 s | Erstarrt mit kleinem Satz, Schwanz steif, große Augen, Ausrufezeichen. Duckt sich kurz und huscht aus dem Bild |

Immer aktiv (`mausLeerlauf`): schnelles Atmen (3 % dicker und dünner), Nase und Schnurrhaare wippen in Schüben, ein Ohr zuckt, durch den Schwanz läuft eine kleine Welle.

---

# C · Vogel

## 11.9 Aussehen des Vogels

| Merkmal | Regel |
|---|---|
| Bauweise | Immer von der Seite. Nur der Kopf dreht sich mit `kopf.dreh`: 1 = nach vorn, 0 = zur Kamera (zwei Augen), -1 = nach hinten. `richtung: -1` spiegelt |
| Form | Runder Körper mit dicker Brust, runder Kopf ohne Hals, kurzer spitzer Schnabel, ein Flügel auf der Seite, kurzer Schwanz, zwei dünne Stockbeine in Konturfarbe mit drei Zehen |
| Farben | Rot `#E4573F`, Bauch hell `#F8EBD3`, Flügel und Schwanz dunkelrot `#B93A2E`, Schnabel gelb `#F6A91E`, Wange rosa |
| Warum Rot | Rot hebt sich vom blauen Himmel ab (ein blauer Vogel würde darin verschwinden) und ist weder mit der Katze noch mit der Maus zu verwechseln |
| Gesicht | Ein schwarzes Punktauge mit Glanzpunkt, rosa Wange, Schnabel. Der Schnabel öffnet sich mit `schnabel` 0 bis 1 |
| Flügel | Angelegt liegt der Flügel am Körper. Offen zeigt er nach oben oder unten (`fluegel.winkel`), die vordere Kante bleibt immer vorn. Offen ist hinter dem Körper auch der zweite Flügel zu sehen |

Nicht erlaubt: Sprechen, Hände, Gehen Schritt für Schritt (am Boden wird gehüpft). Flügel greifen nichts.

## 11.10 Haltungen und Gesichter des Vogels

Haltungen (`VOGEL_POSEN`): `stand`, `sitz` (tief über den Füßen, aufgeplustert), `duck` (vor dem Abheben), `pick` (Schnabel am Boden), `flugHoch` und `flugTief` (Flügel oben und unten), `landung` (Körper steil, Schwanz gefächert, Füße voraus).

Gesichter (`VOGEL_GESICHTER`): `neutral`, `froh`, `schlaf`, `wach` (großes Auge), `schreck`, `streng`.

Der Kopf sitzt immer oben auf dem vorderen Ende des Körpers, auch wenn der Körper steil steht (Landung, Absprung). Auge und Schnabel sitzen fest am Kopf: `kopf.neigung` dreht sie zusammen um die Kopfmitte.
Starke Neigung nach unten (über 15 Grad) gibt es nur beim Picken. Bei steilem Körper wird der Kopf mit `kopf.dx` nach vorn und `kopf.dy` nach oben nachgeführt, sonst versinkt er hinter der Brust und das Gesicht wirkt nach unten verrutscht.

## 11.11 Fortbewegung des Vogels

| Gangart | Ablauf | Dauer | Weg | Tempo |
|---|---|---|---|---|
| Hüpfen | Beide Füße zugleich: landen, kurz einfedern, abstoßen, kleiner Bogen (24 Einheiten hoch in Grundmaßen). Die Füße stehen 42 % der Zeit. Der Schwanz wippt dagegen | 0,38 s pro Sprung | 97 Einheiten | 254 Einheiten/s (0,37 m/s) |
| Fliegen | Ein Flügelschlag, siehe unten. Füße angezogen am Bauch | 0,34 s pro Schlag | 345 Einheiten | 1015 Einheiten/s (1,48 m/s) |

Flügelschlag im Einzelnen:

| Abschnitt | Zeit | Was zu sehen ist |
|---|---|---|
| Abschlag | 0 bis 55 % | Die Flügel fahren von ganz oben nach ganz unten, lang und breit. Der Körper wird hochgedrückt |
| Aufschlag | 55 bis 100 % | Die Flügel gehen kürzer und schmaler wieder hoch. Der Körper sinkt leicht |

In der Mitte jedes Schlags zeigen die Flügel zur Kamera und wirken kurz. Der Körper steigt und sinkt um 9 Einheiten, der Kopf gleicht das halb aus.
Der Vogel fliegt fast genau so schnell, wie die Figur geht: Er kann sie auf Schulterhöhe begleiten. Die Flughöhe bestimmt die Szene (in 2D über `versatz`, auf der 3D-Bühne über die Höhe der Bildfläche). `vogelFlugPose(phase, steig)` kippt den Körper für Steig- und Sinkflug.

## 11.12 Verhalten des Vogels

| Aktion | Dauer | Was passiert |
|---|---|---|
| Steht | Schleife | Leerlauf: atmet, Schwanz wippt, der Kopf kippt in kleinen Rucken |
| Schaut sich um | Schleife 4,4 s | Der Kopf springt von Blick zu Blick: vorn, Kamera, hinten, schief nach oben, vorn |
| Pickt | Schleife 3,0 s | Brust kippt vor, Schwanz hoch, drei schnelle Stöße auf den Boden, aufrichten |
| Sitzt auf einer Kante und singt | Schleife 5,0 s | Aufgeplustert, Kopf hoch, Schnabel geht im Takt auf und zu, Noten steigen auf |
| Hebt ab | 2,0 s | Ducken, Flügel lösen sich, Beine strecken sich, Flügel reißen ganz hoch, erster Abschlag, steigt steil aus dem Bild |
| Landet | 2,8 s | Kommt schräg von oben, stellt den Körper steil, schlägt schnell mit hoch gehaltenen Flügeln, Schwanz gefächert, Füße voraus, aufsetzen, einfedern, Flügel anlegen |

Immer aktiv (`vogelLeerlauf`): Körper atmet, der Schwanz wippt ab und zu. Der Kopf kippt in kleinen Rucken: Vögel bewegen den Kopf nie weich, jeder Wechsel dauert 0,1 s.
Sitzt ein Tier auf einer Kante, nennt die Aktion die Höhe (`kante`, in Grundmaßen). Die Szene stellt die Kante selbst darunter.

---

## 11.13 So benutzt man die Tiere

```js
import { katze, katzeSVG } from "../../A_figuren/11_tiere/katze.js";
import { TIERE, katzeGehPose, KATZE_GEH_DAUER, KATZE_AKTIONEN, mausRennPose, vogelFlugPose } from "../../A_figuren/11_tiere/tiere.js";

katze({ pose: katzeGehPose(t / KATZE_GEH_DAUER), gesicht: "neutral", richtung: 1 });   // gehend, als SVG-Gruppe
const a = KATZE_AKTIONEN.fauchen.bei(t); katze({ pose: a.pose, gesicht: a.gesicht });   // Verhalten zur Zeit t
const kat = figur3d(B, { bild: katzeSVG });                                              // auf der 3D-Bühne wie eine Figur

const T = TIERE.vogel;                                                                   // alle Tiere haben dieselben Felder
T.zeichne({ pose: T.fliegen.pose(t / T.fliegen.dauer), gesicht: "neutral" });            // Verschieben mit T.fliegen.weg() pro Schlag
```

`TIERE.katze`, `TIERE.maus`, `TIERE.vogel` haben dieselben Felder: `zeichne`, `svg`, `groesse`, `posen`, `gesichter`, `leerlauf`, `aktionen`, `zeichen`, `reichweite` und die Gangarten.
Gangarten: Katze `gehen` und `rennen`, Maus `gehen` (Trippeln) und `rennen` (Huschen), Vogel `gehen` (Hüpfen) und `fliegen`. Jede Gangart hat `name`, `pose(phase)`, `dauer`, `weg(groesse)` und `takt`.

Zeichen neben dem Kopf (`tierZeichen`, je Tier unter `zeichen`): kleine z beim Schlafen, Ausrufezeichen beim Erschrecken, Noten beim Singen. Sie bleiben lesbar, auch wenn das Tier gespiegelt ist.
Neue Haltungen prüft `reichweite(pose)`: Der Wert sagt, wie weit eine Pfote oder ein Fuß außerhalb der Reichweite des Beins läge (0 = in Ordnung). `katzeStreckung(pose)` und `mausStreckung(pose)` sagen, wie gerade jedes Bein ist.
Prüfen im Browser: `A_figuren/11_tiere/ansicht.html?folge=rennen&tier=maus&n=8` zeigt Einzelbilder nebeneinander (`gehen`, `rennen`, `fliegen` oder der Name einer Aktion, dazu `von=`, `bis=`, `b=`).

## 11.14 Offen

- Nur die Seitenansicht. Es fehlen: Tiere von vorn und von hinten, Katze auf dem Arm der Figur, Streicheln, Vogel auf der Hand oder Schulter.
- Töne (Miauen, Fauchen, Schnurren, Fiepen, Zwitschern, Flügelschlag) sind nur als Zeitpunkte vorbereitet.
- Katze: Im gesammelten Flug des Galopps liegen die vier Beine als enges Bündel unter dem Bauch, das ist in kleiner Darstellung schwer zu lesen. Neben einer gehenden Figur galoppiert sie in langsamem Takt, das wirkt etwas schwebend: Ein Trab als mittlere Gangart fehlt.
- Maus: Der Kopf ist im Verhältnis zum Körper sehr groß, dadurch fällt das Strecken und Stauchen beim Huschen kleiner aus als bei einer echten Maus. Beim Losrennen rutschen die Pfoten für 0,07 s (Übergang vom Ducken in den Lauf).
- Vogel: Die Flügel sind eine flache Form, die sich nicht in sich biegt. Es gibt kein Gleiten, kein Kurvenfliegen und kein Fliegen auf die Kamera zu. Abheben und Landen haben feste Bahnen (eine Richtung, eine Steilheit).
- Die Tiere reagieren noch nicht aufeinander (Katze jagt Maus, Vogel flieht vor Katze): Dafür gibt es nur die Einzelteile.
- Weitere Tiere (zum Beispiel Hund) gibt es noch nicht. `TIERE` in `A_figuren/11_tiere/tiere.js` ist dafür vorbereitet.
