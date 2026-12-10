# Teil 4: Objekte & Effekte

**Status: Entwurf 1, noch nicht abgestimmt.**
Grundsatz: Jedes Reel hat **ein Hero-Objekt**, das immer wiederkommt. Jede sichtbare Aktion bekommt einen kurzen Effekt genau auf dem Treffer.

Baustein: [B_dinge/04_objekte/objekte.js](objekte.js) · Ansehen: [B_dinge/04_objekte/ansicht.html](ansicht.html)

---

## 4.1 Hero-Objekt

| Regel | Wert |
|---|---|
| Anzahl | genau eines pro Reel, es ist der Gegenstand, um den die Geschichte kreist |
| Größe | bewusst zu groß (Knopf so groß wie ein Kopf), damit es im Hochformat lesbar ist |
| Vorstellung | einmal per Nahfahrt (Teil 5), möglichst im Hook oder direkt danach |
| Wiederkehr | mindestens dreimal im Bild, im Schlussbild wieder |
| Farbe | eine Signalfarbe, die sonst in der Szene kaum vorkommt |
| Bewegung | reagiert sichtbar: Knopf sinkt ein, Tür schwingt auf |

Vorhanden als Muster: `knopf` (roter Knopf auf Sockel, lässt sich drücken), `tresor` (Kasten mit Drehrad, Tür öffnet).
Für jedes neue Reel wird das Hero-Objekt **neu gebaut**. Das ist gewollt: Es ist das Einzige, was ein Reel unverwechselbar macht.

## 4.2 Requisiten in der Hand und Handgriffe

Requisiten (`REQUISITEN` in `B_dinge/04_objekte/objekte.js`): `schaufel`, `hammer`, `pistole`, `eimer`, `ball`, `becher`, `handy`, `schild`, dazu `hamburger`, `teller`, `gabel`, `messer`, `spitzhacke`, `gewehr`, `glas`, `geld`, `mikrofon`, `zigarette`, `buch`, `stuhl`, `kamera`, `bibel`.
Zu jedem gehören fertige Handgriffe (`HANDGRIFFE` in `B_dinge/04_objekte/handgriffe.js`), auf der Ansichtsseite unter jedem Fenster als Knöpfe.

Grundsätze:

1. Der Ursprung jedes Requisits ist sein **Griffpunkt**, `+Y` ist das Arbeitsende (Blatt, Hammerkopf, Mündung, Öffnung).
2. **Das Objekt gibt die Bewegung vor, die Hände folgen ihm.** Jede Schlüsselpose nennt, wo die Führungshand greift und wohin das Arbeitsende zeigt. Die zweite Hand wird daraus berechnet und sitzt immer am Objekt.
3. Bei einem Schlag ist das Arbeitsende der Hand in der Drehung voraus. Es kommt zuerst am Ziel an, genau dann ist der Treffer.
4. **Naher Arm vorn, ferner Arm hinten** (globale Regel, Teil 2). Was die nahe Hand hält, liegt vor dem Körper, was die ferne Hand hält, dahinter. Die Bühne sortiert das selbst (`figur.fuehre`).
5. Höchstens ein Requisit pro Figur, es bleibt während einer Einstellung in derselben Hand.

| Requisit | Griff | Hände | Besonderheit |
|---|---|---|---|
| Schaufel | Zuschlagen, Graben, Aufstützen | beide: nahe Hand am Stielende, ferne Hand weiter vorn Richtung Blatt | Blatt ist um 52 bis 58 Grad zur Kamera gedreht, damit man es als Fläche sieht. Die Hände kreuzen sich nie |
| Hammer | Hämmern | nahe Hand | Ausholen vor dem Körper: Hand bis Schulterhöhe, Hammer fast senkrecht. Zwei kurze Schläge, dann ein großer |
| Pistole | Ziehen und schießen | ferne Hand | Der Arm liegt gebeugt hinter dem Körper, gestreckt ragt er vorn heraus |
| Eimer | Ausschütten | beide: **ferne Hand oben am Rand** (sie führt), **nahe Hand unter dem Boden** an der unteren Kante | Solange der Eimer aufrecht steht, liegt die nahe Hand an der Wand und rutscht beim Schwung unter den Boden. Das Wasser verlässt den Eimer am höchsten Punkt des Schwungs |
| Ball | Hochwerfen und fangen, Werfen | nahe Hand | echte Wurfbahn, der Ball löst sich am vordersten Punkt |
| Becher (Fenster „Trinken“, zusammen mit dem Glas) | Halten, Trinken, Im Sitzen trinken, Zuprosten | eine, **außen am Henkel** (Hand neben dem Becher, nicht im Henkel). In Ruhe hängt der Arm fast gestreckt, der Ellbogen steht nicht ab | Beim Trinken kippt der Becher **zu uns**: Rand am Mund, Boden zur Kamera. Mund nur einen Spalt offen. **Dieser Armweg ist das Vorbild für alles Trinken**, im Stehen und im Sitzen (Teil 2, `TRINKEN`) |
| Handy | Draufschauen, Telefonieren, Tippen | eine, **an der von uns aus rechten Kante, unten** | Gehäuse rot, damit es sich von Arm und Kopf abhebt. Bildschirm zur Figur, wir sehen nur die Rückseite. Statt eines Lichtsaums liegt ein schwacher bläulicher Schein auf allem hinter dem Handy. **Beim Tippen steht das Handy still**, nur der Zeigefinger der anderen Hand tippt |
| Schild | Hochhalten, Schwenken | eine | Schrift in der Welt, höchstens zwei kurze Wörter |

Neu im Objekt: `rolle(grad)` dreht um die Längsachse, `kippe(grad)` neigt aus der Bildebene (+ = Arbeitsende von der Kamera weg). Eine Pose darf `kipp` tragen, die Bühne gibt den Wert an das Objekt weiter.

**Tragen im Gehen** (`tragen(t, { richtung, seite, objekt })`): Der tragende Arm pendelt nur ein Drittel so weit. Nahe Hand: Objekt vor dem Körper. Ferne Hand: Objekt hinter dem Körper, man sieht nur, was neben Rumpf und Beinen herausschaut. Dreht die Figur um, wechselt die nahe Hand.

Wie ein Ding getragen wird, steht als Regel pro Objekt in `TRAGE_ART` (`B_dinge/04_objekte/handgriffe.js`), nicht in der Seite: `winkel` (wohin das Arbeitsende zeigt), `hoch` und `vor` (Hand angewinkelt vor dem Körper statt hängend), `pendel` und `wippe` (wie stark Arm und Objekt mitschwingen, 0 = ruhig), `rolle`, `kipp`, `spiegel` (Objekt dreht mit der Laufrichtung um), `zwei` (zweite Hand greift mit), `schwer` (kürzere, langsamere Schritte, Oberkörper lehnt zurück), `vorn` (eigene Werte für die Vorderansicht). Grundsatz: **Was ein Mensch ruhig hält, baumelt nicht.** Der Hammer liegt beim Gehen fast waagerecht in der Hand, Kopf nach vorn, so wie vor einem Schlag. `TRAGE_DINGE` ist die Liste für die Ansichtsseite.

**Weitere Requisiten: wo ein Mensch sie anfasst**

| Objekt | Griffstelle | Haltung im Stand (Handgriff) | Haltung beim Gehen |
|---|---|---|---|
| Hamburger | seitlich am Brötchen | Abbeißen: beide Hände links und rechts, hoch zum Mund, der Burger bleibt waagerecht | eine Hand, angewinkelt vor dem Bauch, waagerecht, schwingt nicht |
| Teller | unten am Rand | Reichen: flach auf der Hand, leicht zu uns geneigt, nur der Arm streckt sich | flach vor dem Körper, bleibt waagerecht, Arm ruhig |
| Gabel | am Griffende | Essen: Bissen auf den Zinken, im Bogen zum Mund, danach ist die Gabel leer | hängt locker an der Seite, Zinken nach unten |
| Messer | am Griff, Schneide nach unten | Schneiden: ferne Hand sägt in langen Zügen, nahe Hand hält das Brett (Ziel `brot`), Spitze vom Körper weg | an der Seite, **Spitze nach unten**, nie nach vorn |
| Spitzhacke | unten am Stiel, zweite Hand weiter oben | Hacken: beidhändig über den Kopf, Spitze trifft den Fels (Ziel `fels`), Funken und Splitter | über der Schulter, Kopf der Hacke hinter dem Kopf, pendelt kaum |
| Gewehr | am Kolbenhals, zweite Hand am Vorderschaft | Anlegen und schießen: Kolben an die Schulter, Lauf waagerecht, Rückstoß | beidhändig schräg vor der Brust, Lauf nach oben vorn. Bleibt ein neutrales Comic-Requisit |
| Glas | seitlich an der Wand, untere Hälfte. Das Glas sitzt neben der Hand zur Körpermitte hin (0,09 m), wie der Becher am Henkel | keine eigenen Griffe: Es steht im Fenster „Trinken“ neben dem Becher und nutzt dessen Griffe (Halten, Trinken, Im Sitzen trinken, Zuprosten). Beim Trinken wird der Saft weniger | aufrecht vor dem Körper, schwappt nicht, Arm ruhig |
| Geld | unten am Fächer | Wedeln (Schleife), Bezahlen: Fächer nach vorn reichen | Fächer aufrecht vor dem Bauch |
| Mikrofon | am Schaft unter dem roten Ring | Sprechen: Kopf des Mikrofons knapp unter dem Mund, freie Hand gestikuliert | angewinkelt vor dem Körper, Kopf nach oben |
| Zigarette | zwischen den Fingern am Filter | Rauchen: zum Mund, Glut leuchtet, danach Rauch | hängende Hand, Glut zeigt von der Figur weg |
| Buch | unten am Rücken, offen an beiden Außenkanten | Lesen: beide Hände, Buch offen (`zustand("offen")`), Seite umblättern | geschlossen in der hängenden Hand an der Seite |
| Stuhl (schwer, groß) | oben an der Lehne, zweite Hand an der Sitzkante | Hinstellen: beidhändig absetzen, Staub, loslassen, der Stuhl steht allein | beidhändig vor dem Körper, Sitz nach vorn. Kürzere, langsamere Schritte, Oberkörper lehnt zurück. Von vorn: beide Hände außen an der Lehne |
| Bibel | im unteren Drittel, das Buch ragt nach oben und folgt dem Unterarm | Predigen (von vorn): Buch vor der Brust, Zeigefinger sticht im Takt, alle 3,2 s reißen beide Arme hoch. Zuschlagen (Seite): weit hinter den Kopf, kleiner Sprung, von oben herunter. Die Bewegungen stehen in Teil 2 (`predigen`, `bibelschlag`) | hängt am gestreckten Arm nach unten |
| Kamera | unter dem Gehäuse, zum Fotografieren beidseitig | Fotografieren: beide Hände, ans Auge, Blitz zum Auslösen | eine Hand, vor der Brust, Objektiv nach vorn |

Neue Haken am Objekt: `greif([quer, längs])` verschiebt die Griffstelle (Eimerrand, Stuhllehne, Kamera), `zustand(name)` schaltet Formen um (Buch offen oder zu), `takt(t, griff)` zeigt zeitgesteuerte Teile (Kamerablitz), `fuelle(0..1)` leert Glas und Gabel. Am Handgriff: `q2` setzt die zweite Hand quer zum Objekt (Eimerboden, Burger, Buch), `frei` stellt das Objekt ab und lässt es los (Stuhl). Neue Ziele in `ZIELE`: `brot` (Tisch, Brett, Brot, die Scheibe kippt beim letzten Zug) und `fels`.

**Griffe an Dingen in der Welt** (`WELTGRIFFE`): Knopf drücken, Hebel umlegen, Tresor öffnen. Der Greifpunkt kommt in jedem Bild vom Objekt, die Hand bleibt daran, bis es eingerastet ist.

## 4.3 Effekte

| Kennung | Name | Dauer | Wofür |
|---|---|---|---|
| `schockwelle` | Schockwelle | 0,45 s | Schlag, Treffer, lautes Wort |
| `blitz` | Blitz | 0,28 s | Hieb, Einschlag, Idee |
| `staub` | Staubwolke | 0,90 s | Aufprall, Graben, Bremsen |
| `splitter` | Splitter | 1,00 s | Zerbrechen, Einschlag |
| `funken`, `feuer`, `rauch`, `schuss`, `explosion` | Funken, Feuer, Rauch, Schuss, Explosion | siehe Ansichtsseite | Metall auf Metall, Brand, Abgas, Waffe, großer Knall |
| `spritzer` | Wasserspritzer | 1,0 s | etwas fällt ins Wasser: Krone, Mittelsäule, Tropfen, Lichtblitzer, Ringe |
| `schwall` | Wasserschwall | 1,2 s | Eimer ausschütten: zusammenhängendes Band, landet mit Schaum, Pfütze und Ringen |
| `strahl` | Wasserstrahl | Dauerlauf | Schlauch, Leck: dunkler Mantel, heller Kern, reißt am Ende in Tropfen auf |

| `regen` | Regen | Dauerlauf | schräge Striche im ganzen Raum, kleine Ringe und Tropfen am Boden. `staerke` 0,4 bis 1,6, `wind` kippt die Striche |
| `wind` | Wind | Dauerlauf | weiße Windlinien mit Schleifen, wirbelnde Blätter, Staubstriche am Boden, alles in Böen. `links: true` dreht die Richtung |
| `schnee` | Schneien | Dauerlauf | Flocken sinken und pendeln, vorn groß, hinten klein. `staerke` 0,4 bis 1,6, `wind` lässt sie treiben |

**Wetter** (`B_dinge/04_objekte/wetter.js`): Regen, Wind und Schneien sind Effekte wie alle anderen, füllen aber einen Raum (16 m breit, 10 m tief) statt eines Punktes. Sie werden einmal pro Einstellung gestartet und laufen durch. Zum Wetter gehören drei Dinge, die zusammen gesetzt werden:

| Wetter | Effekt | Licht (Teil 3.4) | Schneedecke |
|---|---|---|---|
| Regen | `regen` | `sturm` | 0 |
| Sturm | `regen` mit `wind: 7` und `staerke: 1.6`, dazu `wind` | `sturm` | 0 |
| Wind | `wind` | bleibt, wie es ist | 0 |
| Es schneit ein | `schnee` | `schnee` | wächst von 0 auf 1 |
| Winter | `schnee` mit `staerke: 0.5` | `schnee` | 1 |
| Winternacht | `schnee` | `nacht` | 1 |

**Schneedecke**: `schneedecke(B, staerke)` färbt alles weiß, was nach oben zeigt: Boden, Straße, Dächer, Baumkronen, Zaunlatten, Motorhauben. Wände und Stämme bleiben frei. Es ist eine Färbung, keine eigene Form: Der Schnee hat keine Dicke, und Figuren hinterlassen keine Spuren. `staerke` von 0 bis 1 lässt die Welt einschneien. Teile, die erst später dazukommen, meldet man mit `schneedecke(B, staerke, teil)` an. Im Bausatz (Teil 10) schaltet der Knopf „Schneedecke“ sie für alle Kulissenteile ein.

Wasser hat immer drei Schichten: tiefes Blau, helles Blau und weiße Lichtblitzer obenauf. `farbe` färbt es um, `weite` ändert die Wurfweite.

**Fahrzeuge** (`FAHRZEUGE`): Auto (`fahre(weg, nick, hub, brems)`) und Propellerflugzeug (`fliege(t, nase, roll)`), beide mit Scheiben, Lichtern, Rädern mit Felgen und Details wie Spiegel, Griffe, Stoßstangen und Positionslichter. Lichter leuchten bei Nacht.

Dazu der Fuhrpark aus `B_dinge/04_objekte/fahrzeuge.js`, ebenfalls in `FAHRZEUGE` und mit derselben Schnittstelle `bau(farbe, optionen)` und `fahre(weg, nick, hub, brems)`:

| Gruppe | Fahrzeuge | Fahrbewegungen auf der Seite |
|---|---|---|
| Autos | kleinwagen, limousine (auch als Taxi), kombi, gelaendewagen, cabrio, lieferwagen | Vorbeifahren, Bremsen, Anfahren (wie beim Auto), Unfall, Einsteigen, Aussteigen |
| Zweiräder | fahrrad (Herren- und Damenrahmen), rennrad, kinderrad, motorrad, chopper, roller | Vorbeifahren, Bremsen, Anfahren, Aufsteigen, Absteigen. Die Tretkurbel dreht mit |
| Züge | dampflok, diesellok, personenwagen, gueterwagen (gedeckt, offen, kessel, holz), zug, gleis | Vorbeifahren, Einfahren und Halten, Anfahren, leer oder mit Lokführer und Fahrgästen. Die Dampflok zieht eine Dampffahne |

**Unfall** (Fahrbewegung `unfall`, bei „Auto“ und bei „Autos“): Der Wagen rast mit 13 m/s an, die Bremslichter kommen 0,16 s vor dem Aufprall. Im Treffer wird die Front in 0,07 s um 13 Prozent der Länge eingedrückt (`stauche(fahrzeug, anteil)` aus `B_dinge/04_objekte/fahrzeuge.js`: Das Heck bleibt, die Karosserie wird kürzer, die Vorderräder rücken mit), das Heck steigt hoch, der Wagen prallt einen halben Meter zurück und wippt aus. Auf den Treffer kommen Funken, Splitter, Staub und Schockwelle, 0,3 s später Rauch aus der Haube. Der Betonklotz ruckt 0,3 m und kippt leicht. Die Stauchung ist eine Verkürzung, keine echte Beule: Motorhaube und Scheiben verformen sich nicht einzeln.

`weg` ist immer die gefahrene Strecke in Metern: Räder, Kurbeln und Kuppelstangen drehen genau passend dazu. Züge nicken nicht, sie bremsen und beschleunigen lang und weich. Als Kulisse mit Farbe und Ausstattung aus der Saat stehen dieselben Fahrzeuge im Bausatz (Teil 10.5).

**Figuren im Fahrzeug** (`B_dinge/04_objekte/insassen.js`): Die Figur ist ein flaches Bild, das Fahrzeug ein 3D-Körper. Deshalb wird die Bildfläche jedes Bild neu genau in die Längsachse des Fahrzeugs gelegt, und Hände und Füße werden entlang des Sehstrahls auf Griff und Pedal gerechnet (`aufBild`). So sitzt die Hand im Bild am Lenker, auch wenn der näher an der Kamera liegt.

| Aufruf | Wofür | Regel |
|---|---|---|
| `reiter(F, fahrzeug, kamera, { ruck, fussAb })` | Fahrer auf Fahrrad, Damenrad, Rennrad, Kinderrad, Motorrad, Chopper, Roller | Hüfte auf dem Sattel, rutscht nach vorn, bis die Beine reichen. Der Oberkörper beugt sich nur so weit vor, wie die nahe Hand zum Griff braucht (Stadtrad fast aufrecht, Rennrad tief). Füße folgen den Pedalen oder stehen auf Rasten und Trittbrett. Im Stand (`fussAb` 1) steht der nahe Fuß am Boden |
| `insasse(F, fahrzeug, kamera, { platz, ruck, versatz })` | Fahrer und Mitfahrer im Auto | Die Ansicht folgt der Kamera: von der Seite Seitenpose, von vorn frontal, von hinten Hinterkopf (`ruecken` an `zeichne()` weitergeben). Der Fahrer hält das Lenkrad und folgt ihm. `ruck` wirft den Oberkörper beim Bremsen und im Aufprall nach vorn |
| `innenraum()` und `strecke()` | Kamera im Auto | Eigenes Set, für die Figur bemessen und nicht maßstäblich zum Fuhrpark. Der Wagen steht, die Landstraße läuft mit `lauf(tempo * t)` darunter durch. Für den Blick von der Seite blendet man die rechte Wand und den rechten Sitz aus (`userData.wandRechts`, `sitzRechts`) |
| `einsteigen(F, fahrzeug, kamera, t, { platz, raus, versatz })` | Ein- und Aussteigen am Auto, 3,8 s (`EINSTIEG.dauer`) | Die Figur steht hinter der Türkante, greift den Griff, zieht die Tür auf, geht zwei Schritte zur Öffnung, setzt das wagennahe Bein hinein, setzt sich, zieht das zweite Bein nach, zieht die Tür am Innengriff zu und legt die Hände ans Lenkrad. `raus: true` spielt dasselbe rückwärts. Der Aufruf stellt die Tür selbst (`tuerBei(t, raus)`). Gibt `null` zurück, wenn der Platz keine Tür hat |
| `aufsteigen(F, fahrzeug, kamera, t, { ab })` | Auf- und Absteigen am Zweirad, 1,9 s (`AUFSTIEG.dauer`) | Beide Hände bleiben die ganze Zeit an den Griffen, der nahe Fuß bleibt auf demselben Fleck am Boden. Das ferne Bein schwingt hinten hoch über den Sattel, dann sinkt die Hüfte auf den Sattel. Ende ist die Standpose von `reiter()` mit `fussAb` 1, von dort fährt man an. `ab: true` spielt rückwärts |
| `abteil()` | Kamera im Zugabteil | Eigenes Set wie `innenraum()`: zwei Bänke einander gegenüber, Fenster mit Klapptisch, Gepäckablagen, Gangwand mit Schiebetür. Jede Bank ist ein „Fahrzeug“ für `insasse()` (`userData.baenke[i]`, Platz 0 am Fenster). Draußen läuft `strecke({ strasse: false })` vorbei |

Dafür baut man das Fahrzeug mit Optionen: `fahrer: true` senkt beim Fahrrad den Sattel um 15 cm, damit die kurzen Beine die Pedale erreichen. `innen: true` macht beim Auto die Scheiben durchsichtig und setzt Sitze, Armaturenbrett und Lenkrad hinein. Ohne Option sehen alle Fahrzeuge aus wie bisher. Jedes Fahrzeug bringt seine Sitzpunkte mit: `userData.reiter` (Sattel, Griff, Pedal oder Rasten) und `userData.plaetze` (Hüftpunkt je Platz, Platz 0 ist der Fahrer).

**Türen** sind ein eigener Baustein am Auto: Mit `innen: true` haben Kleinwagen, Limousine, Taxi, Kombi, Geländewagen und Cabrio zwei echte Vordertüren. `fahrzeug.userData.tuer("fahrer" | "beifahrer", wert)` stellt sie, 0 ist zu, 1 ist ganz auf (69 Grad, vorn angeschlagen). Hinter der Tür ist der Wagen wirklich offen: Man sieht dunkel in den Innenraum mit Sitz, Boden und der Verkleidung der Tür gegenüber, nur Türrahmen und Schweller zeigen Lack. Dafür besteht die Karosserie mit Tür aus Heckteil, Bugteil und eigenem Schweller. Ein Ausschnitt in einem einzigen Umriss geht nicht, weil die Kantenrundung den schmalen Steg unter der Tür zerstört und die Öffnung dann wieder mit Blech gefüllt ist. `userData.tueren` gibt die Türblätter (mit Außen- und Innengriff), `userData.tuerMass` die Maße der Öffnung. Geschlossen sieht der Wagen aus wie vorher. Die Türen hängen an der Karosserie, sie wippen und stauchen also mit.

**Züge** nehmen dieselbe Option: `zug({ innen: true })` oder die einzelne Lok und der einzelne Personenwagen mit `innen: true` bekommen durchsichtige Fenster und Sitzpunkte. Der Lokführer ist im Führerstand am Seitenfenster zu sehen (Dampflok hinten, Diesellok vorn), im Personenwagen sitzen die Fahrgäste an den Fenstern (12 Plätze, gerade Nummern auf der Seite zur Kamera bei Fahrt nach rechts). Man setzt sie mit `insasse()` wie im Auto. Güterwagen bleiben leer.

Feste Regeln:

1. **Zweirad immer von der Seite.** Von vorn oder hinten gibt es den Fahrer noch nicht.
2. **Im geschlossenen Auto zeigt das Fenster nur Kopf und Schultern.** Die Karosserie bleibt unten massiv und verdeckt den Rest. In flachen Autos wird die Figur auf 84 bis 100 Prozent verkleinert, damit der Kopf ins Fenster passt.
3. **Mitfahrer sitzt hinten rechts**, dann verdeckt er den Fahrer nicht. Im Zweisitzer (Cabrio, Lieferwagen) sitzt er daneben, beide rücken im Bild um gut 0,1 m auseinander (`versatz`).
4. **Gesicht im Auto:** Fahrer neutral bis streng, 0,28 s vor dem Aufprall Schock. Mitfahrer redet oder grinst.
5. **Drei Innenansichten im Auto:** durch die Frontscheibe (Kamera auf der Haube, 35 Grad, beide Gesichter), vom Rücksitz (Hinterköpfe, Straße voraus), von der Seite aufgeschnitten (ganzer Fahrer mit Lenkrad und Beinen).
6. **Einsteigen zeigt man von der Türseite.** Die Tür, durch die die Figur steigt, zeigt zur Kamera. Für die Fahrertür steht der Wagen also mit der Front nach links (auf der Seite: `wende`). Der Wagen steht dabei still und federt nur beim Hinsetzen kurz ein.
7. **Eine Bildfläche für die ganze Bewegung.** Stehen, Schritte, Hinsetzen und Sitzen werden auf derselben Fläche gerechnet (der Sitzfläche). Füße am Boden, Türgriff und Lenkergriff werden entlang des Sehstrahls darauf gelegt, deshalb rutschen die Füße nicht und die Hand bleibt am Griff. Solange die Figur draußen ist, wird die fertige Fläche zur Kamera hin vor das Blech gezogen, ohne dass sich das Bild ändert. Der Wechsel hinter das Blech passiert in dem Moment, in dem die Figur aufrecht im Sitz sitzt (2,55 s), nie während sie sich zur Tür streckt.
8. **Beim Aufsteigen bleibt der nahe Fuß stehen.** Er ist der feste Punkt, alles andere dreht sich um ihn. Die stehende Figur neigt sich höchstens 40 Grad zum Lenker.
9. **Figur erst zeigen, wenn ihr Bild zum Zustand gehört.** Das Figurenbild wird ein bis zwei Bilder verspätet fertig. Nach jedem Umschalten (Ansicht, Fahrzeug, Besetzung, Aktion) bleibt die Figur deshalb unsichtbar, bis ihr neues Bild da ist (Marke am Bild, `F.gezeigt.marke`). Sonst blitzt beim Wechsel von „Frontscheibe“ auf „Vom Rücksitz“ ein Gesicht statt des Hinterkopfs auf.
10. **Drei Ansichten im Abteil:** von der Seite aufgeschnitten (beide Fahrgäste, Fenster in der Mitte, Gangwand ausgeblendet), gegenüber (die Kamera sitzt auf dem Platz der ersten Figur, diese ist ausgeblendet), über die Schulter (Hinterkopf vorn, Gegenüber im Blick, hintere Trennwand ausgeblendet). Der Zug steht, die Landschaft läuft.
11. **Im Zug zeigt das Fenster nur Kopf und Schultern**, wie im geschlossenen Auto. Der Lokführer trägt ein dunkelblaues Hemd, die Fahrgäste wechseln Kleidung und Gesicht.

Prüfen: `B_dinge/04_objekte/ansicht.html?bereich=gross&folge=zweiraeder&akt=vorbei&zweiraeder=rennrad`, `...&folge=autos&akt=unfall&autos=cabrio&autos_wer=beide`, `...&folge=innen&akt=vorn,hinten,schnitt&gross=1`, `...&folge=autos&akt=einsteigen&autos=kleinwagen&n=8`, `...&folge=zweiraeder&akt=aufsteigen&zweiraeder=motorrad&n=8`, `...&folge=zuege&akt=vorbei&zuege=personenzug`, `...&folge=abteil&akt=seite,gegenueber,schulter&gross=1`. Mit `&lupe=fx,fy,zoom` vergrößert man einen Ausschnitt, mit `&tuer=0..1` hält man in den Fahraktionen beide Türen offen. Auf der Seite wählt eine eigene Knopfzeile „Ohne Fahrer / Mit Fahrer“, „Leer / Mit Fahrer / Fahrer und Mitfahrer“ und bei den Zügen „Leer / Mit Lokführer und Fahrgästen“. Ein- und Aufsteigen zeigt immer eine Figur, auch wenn „Leer“ gewählt ist.

Regeln:

1. Effekt startet im **Treffer-Moment** der Aktion (Teil 2), nicht am Anfang.
2. Kurz: unter einer Sekunde. Der Effekt unterstreicht, er erzählt nicht.
3. Jeder Effekt ist aus Zeit und Startzahl berechnet. Gleiche Zahl ergibt exakt dasselbe Bild, auf jedem Rechner.
4. Zu jedem Effekt gehört ein Geräusch (Teil 6).

## 4.4 Offen

- Weitere Requisiten und Effekte nach Bedarf (Feuer, Rauch, Wasser, Funken, Geld, Papier).
- Schaum und Sprühnebel sind glatte weiße Kugeln und wirken aus der Nähe wie Watte. Ringe und Glanzstriche sind nachts zu hell.
- Figuren im Fahrzeug: Zweirad-Fahrer nur von der Seite. Das ferne Bein liegt vor dem Rahmen statt dahinter, auch beim Aufsteigen. Lieferwagen nur von der Seite (kein Blick durch die Frontscheibe) und ohne Tür: Dort gibt es kein Einsteigen. Das alte Einzelfenster „Auto“ fährt weiter leer und ohne Türen.
- Türen und Einsteigen: Nur die beiden Vordertüren gehen auf, Hintertüren, Kofferraum und Motorhaube nicht. Einsteigen gibt es nur von der Seite mit der Tür zur Kamera, die Figur steht schon am Wagen (das Herangehen fehlt). Beim Hineinbeugen liegt der Kopf vor der Dachkante statt darunter. Im Cabrio streckt sich der Fahrer zum Türgriff weit hinaus. Die Beifahrertür ist gebaut, das Einsteigen dort ist nicht im Bild geprüft. In den Zug steigt noch niemand ein: Wagentüren gehen nicht auf, es gibt keinen Bahnsteig.
- Züge: Der Lokführer schaut nur aus dem Fenster, er bedient nichts. Fahrgäste sitzen nur auf der Seite zur Kamera. Im Abteil sitzen zwei Figuren am Fenster, der Gang dahinter ist leer.
- Unfall nur gegen ein festes Hindernis. Auto gegen Auto, Überschlag, abfallende Teile und Unfälle mit Zweirad oder Zug fehlen.
- Wetter: Der Regen macht Boden und Figur nicht nass, der Wind bewegt Bäume, Haare und Kleidung nicht, der Schnee hat keine Dicke und keine Fußspuren.
- Objekte, die von Hand zu Hand gehen.
- Die Hand umschließt das Objekt nicht wirklich: Sie wird als Scheibe über den Griffpunkt gelegt.
- Handgriffe wurden in Einzelbildern geprüft, die Bewegung selbst muss live beurteilt werden.
