// Inhaltsverzeichnis der Stil-Bibel. Die EINE Stelle, an der steht, was es gibt und wo es liegt.
// Daraus entstehen: die Startseite (../index.html), die Sprungleiste oben auf jeder Ansichtsseite (seite.js) und die Regel-Ansicht (regeln.html).
// Kommt etwas Neues dazu, wird es nur hier eingetragen.
//
// Aufbau: fünf Gruppen (A bis E), darin die Teile. Die Nummer eines Teils ist sein Name (so heißen die Dateien), nicht seine Reihenfolge.
// Alle Pfade gelten ab dem Ordner stilbibel/.
//   seite   = Ansichtsseite (live ansehen)        regeln = Textdatei mit den festen Regeln
//   code    = Bausteine, aus denen ein Reel gebaut wird
//   unter   = Bereiche der Ansichtsseite mit Direktlink: [Name, Zusatz zur Adresse, was dort liegt]
//   mehr    = weitere Links: [Name, Pfad]

export const GRUPPEN = [
  { id: "figur", buchstabe: "A", name: "Figuren und Tiere", frage: "Wer spielt mit?", teile: [
    { nr: 1, name: "Figuren", kurz: "Figuren", status: "fest", seite: "A_figuren/01_figuren/ansicht.html", regeln: "A_figuren/01_figuren/regeln.md", code: ["A_figuren/01_figuren/figur.js"],
      text: "Basisfigur, Posen, Gesichter, Gehen und Rennen von der Seite und von vorn, Blinzeln.",
      unter: [["In Bewegung", "", "Gehen, Posenwechsel mit Sprechen"], ["Posen", "#posen", "alle festen Posen"], ["Gesichter", "#gesichter", "alle Gesichter"]] },
    { nr: 2, name: "Figuren-Animation", kurz: "Animation", status: "entwurf", seite: "A_figuren/02_animation/ansicht.html", regeln: "A_figuren/02_animation/regeln.md", code: ["A_figuren/02_animation/animation.js"],
      text: "Leerlauf, Mundbewegung, Ausdruckswechsel und Aktionen mit Ausholen, Hauptbewegung, Nachfedern.",
      unter: [["Immer aktiv", "?bereich=basis", "Leerlauf, Mund, Ausdruckswechsel"], ["Gesten", "?bereich=gesten", "Zeigen, Winken, Schlagen und mehr"], ["Ganzer Körper", "?bereich=koerper", "Sitzen, Stolpern, Fallen, Sterben, Krabbeln, Haltungen"], ["Stimmungen", "?bereich=stimmung", "Haltung und Gesicht als Schleife"], ["Gesichter und Blick", "?bereich=gesicht", "Blickrichtungen, Mundformen, alle Gesichter"]] },
    { nr: 11, name: "Tiere", kurz: "Tiere", status: "entwurf", seite: "A_figuren/11_tiere/ansicht.html", regeln: "A_figuren/11_tiere/regeln.md", code: ["A_figuren/11_tiere/tiere.js", "A_figuren/11_tiere/katze.js", "A_figuren/11_tiere/maus.js", "A_figuren/11_tiere/vogel.js"],
      text: "Katze, Maus und Vogel: Aussehen, Haltungen, Gesichter, Fortbewegung (Gehen, Galopp, Trippeln, Huschen, Hüpfen, Fliegen) und Verhalten, oben umschaltbar nach Tier.",
      unter: [["Katze", "?tier=katze", "Gehen, Galopp, Sitzen, Schlafen, Putzen, Miauen, Fauchen"], ["Maus", "?tier=maus", "Trippeln, Huschen, Schnuppern, Männchen, Knabbern"], ["Vogel", "?tier=vogel", "Hüpfen, Fliegen, Picken, Singen, Abheben, Landen"]] },
    { nr: 12, name: "Figurentypen", kurz: "Figurentypen", status: "entwurf", seite: "A_figuren/12_figurentypen/ansicht.html", regeln: "A_figuren/12_figurentypen/regeln.md", code: ["A_figuren/12_figurentypen/typen.js"],
      text: "Wiederkehrende Figuren mit festem Aussehen: Kleidung, Frisur und typische Gesichter als fertiger Typ für ein Reel. Bisher: der Pfarrer.",
      unter: [["Pfarrer", "?typ=pfarrer", "Talar mit Kragen, Beffchen und Kreuz, dazu Bibel und Predigen"]] },
  ] },
  { id: "dinge", buchstabe: "B", name: "Dinge, Fahrzeuge, Effekte, Wetter", frage: "Womit passiert etwas?", teile: [
    { nr: 4, name: "Objekte & Effekte", kurz: "Objekte", status: "entwurf", seite: "B_dinge/04_objekte/ansicht.html", regeln: "B_dinge/04_objekte/regeln.md", code: ["B_dinge/04_objekte/objekte.js", "B_dinge/04_objekte/handgriffe.js", "B_dinge/04_objekte/fahrzeuge.js", "B_dinge/04_objekte/insassen.js", "B_dinge/04_objekte/wetter.js"],
      text: "Hero-Objekt, 22 Objekte in der Hand und beim Gehen, Effekte genau auf dem Treffer. Wetter: Regen, Wind, Sturm, Schneien, Schneedecke. Dazu Fahrzeuge in Fahrt: Autos, Fahrräder, Motorräder, Züge, Flugzeug, Auto-Unfall. Figuren sitzen auf den Zweirädern und in den Autos, dazu drei Innenansichten im Auto.",
      unter: [["In der Hand", "?bereich=hand", "22 Objekte mit Handgriffen, Tragen im Gehen"], ["In der Welt und Fahrzeuge", "?bereich=gross", "Hero-Objekt, Dinge am Ort, Autos, Zweiräder, Züge, Flugzeug, Unfall, Figuren im Fahrzeug, Innenansicht"], ["Effekte und Wetter", "?bereich=eff", "Staub, Funken, Feuer, Wasser, Explosion, Regen, Wind, Schnee"], ["Regeln", "?bereich=regeln", "Kurzfassung auf der Seite"]] },
  ] },
  { id: "ort", buchstabe: "C", name: "Ort und Licht", frage: "Wo spielt es?", teile: [
    { nr: 3, name: "Welt & Licht", kurz: "Welt & Licht", status: "entwurf", seite: "C_ort/03_welt_licht/ansicht.html", regeln: "C_ort/03_welt_licht/regeln.md", code: ["C_ort/03_welt_licht/buehne.js"],
      text: "Vier Welten (Straße, Landstraße, Innenraum, Schnittansicht) in sechs Lichtstimmungen (Mittag, Goldene Stunde, Nacht, Neon, Sturm, Schnee).",
      unter: [["Straße", "?welt=strasse", "Stadt mit Häuserzeile"], ["Landstraße", "?welt=wiese", "Wiese, Bäume, Zaun"], ["Innenraum", "?welt=raum", "Büro"], ["Schnittansicht", "?welt=schnitt", "aufgeschnittener Boden"]],
      mehr: [["Lichttest (alt)", "A_figuren/01_figuren/lichttest.html"]] },
    { nr: 10, name: "Bausatz für Orte", kurz: "Bausatz", status: "entwurf", seite: "C_ort/10_bausatz/ansicht.html", regeln: "C_ort/10_bausatz/regeln.md", code: ["C_ort/10_bausatz/bausatz.js", "B_dinge/04_objekte/fahrzeuge.js"],
      text: "Kulissenteile, aus denen jeder Ort pro Reel zusammengesetzt wird: Gras, Steine, Bäume, Häuser, Zimmer, Möbel, Dinge für draußen und Fahrzeuge (Autos, Fahrräder, Motorräder, Züge). Jedes Teil sieht mit anderer Startzahl anders aus. Schneedecke per Knopf.",
      unter: [["Gras und Steine", "?reiter=gras", "Büschel, Steine, Streuen"], ["Bäume", "?reiter=baum", "Bäume, Büsche, Hecke, Stumpf"], ["Häuser", "?reiter=haus", "Häuser von außen"], ["Zimmer und Möbel", "?reiter=zimmer", "Zimmer, Möbel, Kleinteile"], ["Draußen", "?reiter=draussen", "Zaun, Bank, Laterne, Böden"], ["Fahrzeuge", "?reiter=fahrzeug", "18 Fahrzeuge als Kulisse"], ["Beispiel-Orte", "?reiter=orte", "fertig zusammengesetzte Orte"], ["Regeln", "?reiter=regeln", "Kurzfassung auf der Seite"]] },
    { nr: 9, name: "Lagen: Figur und Ort", kurz: "Lagen", status: "entwurf", seite: "C_ort/09_lagen/ansicht.html", regeln: "C_ort/09_lagen/regeln.md", code: ["C_ort/09_lagen/lagen.js"],
      text: "Wie die Figur zu den Dingen am Ort steht: im Graben, im Wasser, hinter Baum, Zaun und Ecke, im Feld, im Wald, auf etwas, im Fenster, im Fahrzeug. Elf Test-Orte ohne Texturen.",
      unter: [["Lagen", "?bereich=lagen", "elf Test-Orte"], ["Regeln", "?bereich=regeln", "Kurzfassung auf der Seite"]] },
  ] },
  { id: "film", buchstabe: "D", name: "Film: Kamera, Text, Ablauf", frage: "Wie wird daraus ein Reel?", teile: [
    { nr: 5, name: "Kamera", kurz: "Kamera", status: "entwurf", seite: "D_film/05_kamera/ansicht.html", regeln: "D_film/05_kamera/regeln.md", code: ["D_film/05_kamera/kamera.js"],
      text: "Zehn Fahrt-Typen mit einstellbarer Dauer, Hilfslinien für das Hochformat.", unter: [] },
    { nr: 6, name: "Untertitel & Audio", kurz: "Untertitel", status: "entwurf", seite: "D_film/06_untertitel/ansicht.html", regeln: "D_film/06_untertitel/regeln.md", code: ["D_film/06_untertitel/untertitel.js"],
      text: "Einblendungen mit 1 bis 3 Wörtern, eigener Text zum Ausprobieren, Regeln für Stimme, Musik und Lautheit. Ton nur als Platzhalter.", unter: [] },
    { nr: 7, name: "Skript & Ablauf pro Reel", kurz: "Ablauf", status: "entwurf", seite: "D_film/07_ablauf/ansicht.html", regeln: "D_film/07_ablauf/regeln.md", code: ["D_film/07_ablauf/reel.js"],
      text: "Demo-Reel aus 17 Einstellungen in sechs Abschnitten, mit Abspieler und Einstellungsliste.", unter: [] },
  ] },
  { id: "pruefen", buchstabe: "E", name: "Prüfen und Ausgeben", frage: "Ist es gut, und wie wird es ein Video?", teile: [
    { nr: 8, name: "Qualitätsprüfung", kurz: "Prüfung", status: "entwurf", seite: "E_pruefen/08_pruefung/ansicht.html", regeln: "E_pruefen/08_pruefung/regeln.md", code: ["E_pruefen/08_pruefung/pruefung.js"],
      text: "Automatische Prüfung der Einstellungsliste gegen Ricks Messwerte, dazu die Handprüfung.",
      unter: [["Demo-Reel", "?reel=gut", "besteht die Prüfung"], ["Mit eingebauten Fehlern", "?reel=schlecht", "zeigt, was die Prüfung findet"]] },
    { nr: null, name: "Video-Ausgabe", kurz: "Ausgabe", status: "entwurf", seite: "E_pruefen/ausgabe/ansicht.html?reel=test10", regeln: "E_pruefen/ausgabe/regeln.md", code: ["E_pruefen/ausgabe/render.mjs", "reels/test10/test10.js", "reels/test11/test11.js", "reels/pilot01/pilot01.js", "reels/ubahn01/ubahn01.js", "reels/ubahn02/ubahn02.js"],
      text: "Ein Reel als MP4 rendern (1080 × 1920, 30 Bilder pro Sekunde), mit Ton, wenn das Reel eine Tonspur nennt. Das Testvideo ist eine Mini-Geschichte von 10 Sekunden. Es gibt zwei Testvideos (stumm) und das erste Pilot-Reel mit echter Stimme: 33 Sekunden, Schnitt und Untertitel folgen den gemessenen Wort-Zeiten der Aufnahme. Dazu „Streit in der U-Bahn“: 40 Sekunden im typischen Ablauf mit sechs Abschnitten, stumm. Es gibt zwei Fassungen: Die zweite nutzt die gründlich gebauten Teile aus dem Sammelordner.",
      unter: [], mehr: [["Streit in der U-Bahn (neue Fassung) ansehen", "reels/ubahn02/ubahn02.mp4"], ["Neue Fassung, Bild für Bild", "E_pruefen/ausgabe/ansicht.html?reel=ubahn02"], ["Streit in der U-Bahn (erste Fassung) ansehen", "reels/ubahn01/ubahn01.mp4"], ["Erste Fassung, Bild für Bild", "E_pruefen/ausgabe/ansicht.html?reel=ubahn01"], ["Pilot-Reel mit Ton ansehen", "reels/pilot01/pilot01.mp4"], ["Pilot-Reel, Bild für Bild", "E_pruefen/ausgabe/ansicht.html?reel=pilot01"], ["Testvideo ansehen", "reels/test10/test10.mp4"], ["Zweites Testvideo ansehen", "reels/test11/test11.mp4"], ["Zweites Test-Reel, Bild für Bild", "E_pruefen/ausgabe/ansicht.html?reel=test11"]] },
    { nr: null, name: "Sammelordner: neue Teile aus Reels", kurz: "Sammelordner", status: "entwurf", seite: "sammelordner/ubahn02/ansicht.html", regeln: "sammelordner/LIESMICH.md", code: ["sammelordner/ubahn02/wagen.js", "sammelordner/ubahn02/station.js", "sammelordner/ubahn02/dinge.js", "sammelordner/ubahn02/bewegung.js", "sammelordner/ubahn02/licht.js", "sammelordner/ubahn02/bau.js"],
      text: "Noch nicht im Baukasten: Teile, die für ein Reel neu gebaut wurden, mit eigener Ansicht. Aus „Streit in der U-Bahn“: U-Bahn-Wagen innen und außen, Zug, Tunnel, Bahnsteig, Bierdose, Sechserträger, Bibel, Talar, Kapuzenpulli, Trainingsjacke, Predigen, Schimpfen, Dösen, Zuschauen, Singen, Tritt, Buchschlag, Schlagabtausch, Rangeln, Purzeln.",
      unter: [["U-Bahn-Wagen", "?teil=wagen", "innen, außen, Türen, Fahrerstand"], ["Tunnel", "?teil=tunnel", "Tunnelfahrt, Gleis, Wand"], ["Bahnsteig", "?teil=bahnsteig", "Station mit Zug, Anzeige, Bänken"], ["Dinge und Kleidung", "?teil=dinge", "Bierdose, Sechserträger, Bibel, Talar, Kapuzenpulli, Trainingsjacke"], ["Bewegungen", "?teil=bewegung", "Predigen, Kampf, Sitzen, Purzeln"]] },
  ] },
];

/** Alle Teile in einer Liste, jeder mit seiner Gruppe. */
export const TEILE = GRUPPEN.flatMap((g) => g.teile.map((t) => ({ ...t, gruppe: g })));
export const titel = (t) => (t.nr ? `Teil ${t.nr} · ${t.name}` : t.name);
export const teilNr = (nr) => TEILE.find((t) => t.nr === nr);

// Weitere Textdateien, die zu keinem einzelnen Teil gehören
export const TEXTE = [
  ["Übersicht der Stil-Bibel", "UEBERSICHT.md"],
  ["Analyse der 30 Videos von RicksClips3000 (Grundlage)", "../01_ANALYSE_RicksClips3000.md"],
  ["Projekt: Ziel und Stand", "../README.md"],
];

// Ordner: was wo liegt
export const ORDNER = [
  ["index.html", "Diese Startseite"],
  ["A_figuren/ bis E_pruefen/", "Die fünf Gruppen von oben. Darin ein Ordner pro Teil mit immer denselben drei Dingen: regeln.md (die Regeln als Text), der Code des Teils, ansicht.html (live ansehen)"],
  ["reels/", "Ein Ordner pro Reel: Einstellungsliste, fertiges Video und, falls vorhanden, die Tonspur"],
  ["sammelordner/", "Teile, die für ein Reel neu gebaut wurden und noch nicht im Baukasten sind, ein Unterordner pro Reel"],
  ["gemeinsam/", "Was alle Seiten brauchen: inhalt.js (dieses Verzeichnis), seite.js und seite.css, die Schrift Montserrat und Three.js (vendor/)"],
  ["zwischenbilder/", "Einzelbilder aus dem Rendern. Sie entstehen bei jedem Rendern neu und können gelöscht werden"],
];

// Stichwörter für „Wo finde ich …?“: [Stichwörter, Nummer des Teils, Zusatz zur Adresse, was man dort sieht]
// Nummer 0 = Video-Ausgabe. Mehrere Wörter in einem Eintrag sind durch Komma getrennt, alle werden gefunden.
export const STICHWORTE = [
  ["Figur, Basisfigur, Aussehen, Körper, Kopf, Maße", 1, "", "Bauplan der Figur"],
  ["Posen, Stand, Hocke, Jubel, Zeigen", 1, "#posen", "feste Posen"],
  ["Gesichter, Ausdruck, Mimik, Augen, Brauen", 1, "#gesichter", "alle Gesichter"],
  ["Gehen, Rennen, Laufen, Schritt", 1, "", "Gehen und Rennen von der Seite und von vorn"],
  ["Kleidung, Kostüm, Hemd, Jacke, Frisur, Haare", 1, "", "Kleidung und Frisuren"],
  ["Figurentyp, Typ, Pfarrer, Pastor, Priester, Talar, Beruf, Rolle", 12, "?typ=pfarrer", "fertige Figurentypen, bisher der Pfarrer"],
  ["Blinzeln", 1, "", "Blinzeln"],
  ["Leerlauf, Atmen, Stehen", 2, "?bereich=basis", "die Figur steht nie ganz still"],
  ["Mund, Sprechen, Reden, Lippen", 2, "?bereich=basis", "Mundbewegung beim Sprechen"],
  ["Ausdruckswechsel, Kopfruck", 2, "?bereich=basis", "harter Wechsel des Gesichts"],
  ["Gesten, Winken, Zeigen, Schlagen, Schulterzucken, Aktionen", 2, "?bereich=gesten", "Gesten mit Ausholen und Nachfedern"],
  ["Tritt, Treten, Kampf, Prügeln", 2, "?bereich=gesten", "Tritt von der Seite"],
  ["Buchschlag, Schlag mit dem Buch, Bibelschlag", 2, "?bereich=gesten", "Schlag mit dem Buch"],
  ["Predigen, Predigt, Pfarrer predigt, Ausruf", 2, "?bereich=stimmung", "Predigen als Schleife"],
  ["Bildrand, abgeschnitten, mittig, zu breite Pose", 2, "?bereich=gesten", "Regel gegen abgeschnittene Posen (Regeln, 2.6)"],
  ["Trinken im Sitzen, Im Sitzen trinken, Schluck, Bier, Dose", 2, "?bereich=koerper", "Im Sitzen trinken"],
  ["Trinken, Trinken im Stehen, Glas, Becher, Tasse, Armweg beim Trinken, Ellbogen", 2, "?bereich=gesten", "Trinken (ein Arm für alles Trinken, wie beim Becher)"],
  ["Trinken mit Gefäß, Glas trinken, Becher trinken, Hocker", 4, "?bereich=hand", "Fenster „Trinken“: Becher und Glas, im Stehen und im Sitzen"],
  ["Sitzen, Liegen, Haltungen", 2, "?bereich=koerper", "Haltungen zum Halten"],
  ["Stolpern, Fallen, Sterben, Krabbeln, Umfallen", 2, "?bereich=koerper", "Bewegungen mit dem ganzen Körper"],
  ["Stimmungen, traurig, wütend, fröhlich, nervös", 2, "?bereich=stimmung", "Haltung und Gesicht als Schleife"],
  ["Blick, Blickrichtung, Umschauen, Mundformen", 2, "?bereich=gesicht", "Blickrichtungen und Mundformen"],
  ["Katze", 11, "?tier=katze", "Katze"],
  ["Maus", 11, "?tier=maus", "Maus"],
  ["Vogel, Fliegen, Landen, Abheben", 11, "?tier=vogel", "Vogel"],
  ["Tier neben der Figur, Größenvergleich Tier", 11, "?bereich=figur", "Tier neben der Figur"],
  ["Hero-Objekt, Hauptobjekt", 4, "?bereich=gross", "das eine Objekt, um das sich ein Reel dreht"],
  ["Hand, Halten, Greifen, Handgriffe, Requisiten", 4, "?bereich=hand", "Objekte in der Hand"],
  ["Schaufel, Hammer, Pistole, Eimer, Ball, Becher, Handy, Handschild", 4, "?bereich=hand", "Objekte in der Hand"],
  ["Hamburger, Teller, Gabel, Messer, Spitzhacke, Gewehr, Glas, Geld", 4, "?bereich=hand", "Objekte in der Hand"],
  ["Mikrofon, Zigarette, Buch, Stuhl, Kamera (Fotoapparat)", 4, "?bereich=hand", "Objekte in der Hand"],
  ["Bibel, Gebetbuch, heiliges Buch, Predigen mit Buch, Zuschlagen mit Buch", 4, "?bereich=hand", "Bibel in der Hand: Predigen und Zuschlagen"],
  ["Tragen, Tragen im Gehen", 4, "?bereich=hand", "Objekt beim Gehen tragen (letztes Fenster)"],
  ["Auto fährt, Bremsen, Anfahren, Vorbeifahren", 4, "?bereich=gross", "Fahrzeuge in Fahrt"],
  ["Fahrer, Mitfahrer, Figur im Auto, Figur auf dem Fahrrad, Figur auf dem Motorrad, Insassen", 4, "?bereich=gross", "Figuren in Fahrzeugen (Knöpfe „Mit Fahrer“ in den Fenstern Autos und Fahrräder)"],
  ["Innenansicht, Im Auto, Frontscheibe, Rücksitz, Lenkrad", 4, "?bereich=gross", "Innenansicht im Auto (Fenster „Im Auto“)"],
  ["Unfall, Crash, Aufprall", 4, "?bereich=gross", "Auto-Unfall (Fenster Auto und Autos)"],
  ["Fahrrad fährt, Motorrad fährt, Roller, Zweirad", 4, "?bereich=gross", "Fahrräder und Motorräder in Fahrt"],
  ["Zug fährt, Lok, Dampflok, Diesellok, Gleis", 4, "?bereich=gross", "Züge in Fahrt"],
  ["Flugzeug, Fliegen, Starten, Sturzflug", 4, "?bereich=gross", "Flugzeug"],
  ["Effekte, Schockwelle, Blitz, Staub, Splitter, Funken", 4, "?bereich=eff", "Effekt-Bausteine"],
  ["Feuer, Rauch, Schuss, Explosion", 4, "?bereich=eff", "Effekt-Bausteine"],
  ["Wasser, Spritzer, Schwall, Strahl", 4, "?bereich=eff", "Wasser-Effekte"],
  ["Wetter, Regen, Wind, Sturm", 4, "?bereich=eff", "Wetter in der Welt (erstes Fenster)"],
  ["Schnee, Schneien, Winter, Schneedecke", 4, "?bereich=eff", "Schneien und Schneedecke"],
  ["Schneedecke auf Kulissenteilen", 10, "?reiter=haus&schnee=1&licht=schnee", "Bausatz mit Schneedecke"],
  ["Welt, Straße, Stadt", 3, "?welt=strasse", "Welt Straße"],
  ["Landstraße, Wiese", 3, "?welt=wiese", "Welt Landstraße"],
  ["Innenraum, Büro", 3, "?welt=raum", "Welt Innenraum"],
  ["Schnittansicht, Erdschichten, unter der Erde", 3, "?welt=schnitt", "aufgeschnittener Boden"],
  ["Licht, Lichtstimmung, Mittag, Goldene Stunde, Nacht, Neon", 3, "", "Lichtstimmungen (Knöpfe auf der Seite)"],
  ["Sturmlicht, Schneelicht", 3, "", "Lichtstimmungen Sturm und Schnee"],
  ["Gras, Steine, Streuen, Saat, Startzahl", 10, "?reiter=gras", "Gras, Steine, Streuen"],
  ["Baum, Bäume, Busch, Hecke, Stumpf", 10, "?reiter=baum", "Bäume und Büsche"],
  ["Haus, Häuser, Laden, Hütte", 10, "?reiter=haus", "Häuser von außen"],
  ["Zimmer, Möbel, Tisch, Sofa, Bett, Schrank", 10, "?reiter=zimmer", "Zimmer und Möbel"],
  ["Zaun, Bank, Laterne, Boden, Pflaster, Draußen", 10, "?reiter=draussen", "Dinge für draußen"],
  ["Auto als Kulisse, Fahrzeug parkt, Fuhrpark", 10, "?reiter=fahrzeug", "Fahrzeuge als Kulisse"],
  ["Beispiel-Orte, fertiger Ort", 10, "?reiter=orte", "zusammengesetzte Orte"],
  ["Graben, Loch, im Wasser stehen", 9, "", "Figur steht tiefer"],
  ["Hinter Baum, hinter Zaun, hinter der Ecke, Verstecken", 9, "", "Figur hinter etwas"],
  ["Feld, Wald", 9, "", "Figur zwischen etwas"],
  ["Auf etwas stehen, auf etwas sitzen, Kiste", 9, "", "Figur auf etwas"],
  ["Fenster, Tür, Figur im Fahrzeug", 9, "", "Figur in einer Öffnung"],
  ["Kamera, Fahrt, Zoom, Schwenk, Einstellung, Kadrierung, Hochformat", 5, "", "Kamerafahrten"],
  ["Untertitel, Schrift, Wörter, Einblendung", 6, "", "Untertitel"],
  ["Audio, Ton, Stimme, Musik, Geräusche, Lautheit", 6, "", "Regeln für den Ton"],
  ["Skript, Ablauf, Abschnitte, Hook, Einstellungsliste, Demo-Reel", 7, "", "Aufbau eines Reels"],
  ["Prüfung, Qualität, Messwerte, Checkliste", 8, "", "Qualitätsprüfung"],
  ["Video, MP4, Rendern, Ausgabe, Testvideo", 0, "", "Video-Ausgabe"],
  ["Pilot-Reel, Pilot, Tonspur, Aufnahme, Wort-Zeiten, Konzert, Controller", 0, "", "Pilot-Reel mit Ton (Karte Video-Ausgabe)"],
  ["U-Bahn, Streit, Pastor, Bahnsteig, Tunnel, Wagen von innen", 0, "", "Reel „Streit in der U-Bahn“ (Karte Video-Ausgabe)"],
];
