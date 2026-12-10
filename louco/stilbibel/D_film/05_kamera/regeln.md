# Teil 5: Kamera

**Status: Entwurf 1, noch nicht abgestimmt.**
Grundsatz: Die Kamera steht **nie** still. Die Fahrt-Typen sind fest, ihre Werte werden für jeden Satz neu gesetzt.

Baustein: [D_film/05_kamera/kamera.js](kamera.js) · Ansehen: [D_film/05_kamera/ansicht.html](ansicht.html)

---

## 5.1 Gemessen bei Rick

| Merkmal | Wert |
|---|---|
| Verteilung | 72 % Zu- und Rückfahrten, 14 % Schwenk und Mitfahrt, 10 % Neigen und Kran |
| Dauer einer Bewegung | Median 1,3 s, meist zwischen 0,5 und 4,9 s, stufenlos verteilt |
| Neuer Kamera-Moment | alle 1,5 bis 3 s, an der Satzgrenze |
| Ortswechsel | alle 5 bis 10 s, per Durchflug oder Überblendung von 0,3 bis 0,5 s |
| Objektiv | eher weit, bei Details eng mit weichem Hintergrund |

## 5.2 Fahrt-Typen

| Kennung | Name | Übliche Dauer | Einsatz |
|---|---|---|---|
| `push_in` | Langsame Zufahrt | 1,5 bis 4 s | Standard unter fast jedem Satz |
| `pull_out` | Rückfahrt | 1,5 bis 4 s | gibt den Raum frei, zeigt das Umfeld |
| `orbit` | Bogen um das Ziel | 2 bis 4 s | Tiefe zeigen, Dialog |
| `fly_through` | Durchflug | 0,8 bis 1,5 s | Ortswechsel statt Schnitt, Einstieg ins Reel |
| `crane` | Kranfahrt nach oben | 2 bis 3 s | Ausmaß zeigen |
| `top_down` | Draufsicht mit Absinken | 1 bis 2 s | Wege, Karten-Momente |
| `follow` | Mitfahrt | 2 bis 5 s | gehende Figur, fahrendes Objekt |
| `macro` | Nahfahrt auf ein Detail | 1 bis 2 s | Hero-Objekt vorstellen |
| `pov` | Ich-Perspektive | 2 bis 4 s | Blick der Figur |
| `whip` | Reißschwenk mit Schräglage | 0,3 bis 0,6 s | nur als Akzent bei Pointe oder Chaos |

Jede Fahrt wird als `{ typ, ...Werte }` geschrieben, zum Beispiel
`{ typ: "push_in", ziel: [0, 1.1, 0], abstand: 4.4, naeher: 0.2, seite: 0.15 }`.

## 5.3 Feste Regeln

| Regel | Wert |
|---|---|
| Stillstand | nie. Auch am Ende einer Fahrt schwebt die Kamera leicht (rund 2 cm) |
| Eine Einstellung | ein Satz oder Satzteil, eine Fahrt |
| Werte | nie zweimal dieselbe Fahrt mit denselben Werten hintereinander |
| Gleicher Typ | höchstens zweimal in Folge |
| Höhe | Augenhöhe der Figur oder leicht darunter (1,2 bis 1,4 bei 1,8 Figurhöhe) |
| Bildwinkel | 50° normal, 30° bei Nahfahrt, 62° bei Ich-Perspektive |
| Kadrierung | Hauptfigur auf der Mittelachse, Kopf zwischen oberem Drittel und Mitte |
| Untertitelzone | der Streifen um 70 % der Höhe bleibt frei von Gesichtern und vom Hero-Objekt |
| Reißschwenk | höchstens einer pro 15 s |
| Tempo | weich anfahren und abbremsen. Durchflug und Reißschwenk mit Tempospitze in der Mitte |

## 5.4 Übergänge

| Übergang | Wann |
|---|---|
| Harter Wechsel | am selben Ort, an der Satzgrenze |
| Durchflug | Ortswechsel, wenn beide Orte verbunden sind (Fenster, Tür, Loch) |
| Blende | Ortswechsel ohne Verbindung, 0,3 s |

## 5.5 Abweichungen und Offenes

- Die Blende geht hier kurz über Schwarz. Rick blendet beide Bilder ineinander. Das braucht zwei Welten gleichzeitig und kommt später.
- Weicher Hintergrund bei Nahfahrten fehlt (siehe Teil 3).
- Kamerawackeln bei Einschlägen fehlt.
- Durchflug durch ein echtes Fenster oder eine Tür ist noch nicht an die Welten gekoppelt (die Fahrt fliegt frei).
