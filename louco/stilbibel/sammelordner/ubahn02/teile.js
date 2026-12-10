// Sammelordner sammelordner/ubahn02: Verzeichnis der neuen Teile für die Ansichtsseite (ansicht.html).
// Jeder Eintrag: name, text, licht, bau(B, { figur3d }) => { gruppe, blicke, schalter, zeige(t), figuren }.
import { THREE, kasten, walze, schwarz, mat, sanft } from "./bau.js";
import { ubahnWagen, ubahnZug, WAGEN } from "./wagen.js";
import { tunnel, bahnsteig } from "./station.js";
import { HERO, REQUISITEN, KLEIDER, dose, sternenkranz } from "./dinge.js";
import { POSEN } from "../../A_figuren/01_figuren/figur.js";
import { HALTUNGEN, leerlauf, spiegeln, sprechend } from "../../A_figuren/02_animation/animation.js";
import { MASS } from "../../C_ort/03_welt_licht/buehne.js";
import { AKTIONEN, STIMMUNGEN, HALTUNGEN as HALT2 } from "./bewegung.js";

const dunklerGrund = (g, y = WAGEN.GLEIS - 0.35) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), schwarz(0x08090c)); m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); };
const tuerTakt = (t) => { const u = t % 7; return sanft((u - 1) / 0.9) * (1 - sanft((u - 4.2) / 0.9)); };

export const TEILE = {
  wagen: { name: "U-Bahn-Wagen", licht: "ubahn", still: 2.4,
    text: "Ein Modell für innen und außen: Längsbänke mit einzelnen Polstern, Trennwände mit Glas, Haltestangen und Schlaufen, Türen mit Knopf und Warnstreifen, Linienplan, Leuchtschrift, Werbetafeln, Notbremse, Feuerlöscher, Fahrwerk, Führerstand. Für Innenaufnahmen wird die Seite zur Kamera ausgeblendet. Beim Abspielen öffnen und schließen die Türen, die Schlaufen schwingen.",
    bau(B, { figur3d }) {
      const g = new THREE.Group(), w = ubahnWagen({ kopf: 1 }); g.add(w); dunklerGrund(g);
      for (const z of [-0.74, 0.74]) kasten(g, [60, 0.14, 0.07], [0, WAGEN.GLEIS - 0.14, z], mat(0x8a8f9a, { metalness: 0.5, roughness: 0.4 }), false);
      const steht = figur3d(B), sitzt = figur3d(B), figuren = [steht, sitzt]; steht.mesh.position.set(-1.6, 0, WAGEN.GANG_Z); sitzt.mesh.position.set(2.1, 0, WAGEN.SITZ_Z);
      let innen = true;
      const S = { vorn: { name: "Seite zur Kamera zeigen", an: false, setze() {} }, figuren: { name: "Figuren als Maßstab", an: true, setze(an) { for (const f of figuren) f.mesh.visible = an; } } };
      return { gruppe: g, figuren, schalter: S,
        blicke: { innen: { name: "Innen, ganze Länge", ziel: [0, 1.0, 0], winkel: 0, hoehe: 1.5, radius: 9.5, fov: 42, innen: true }, mitte: { name: "Innen, Mitte", ziel: [1.2, 1.05, -0.4], winkel: 0.12, hoehe: 1.45, radius: 4.6, fov: 42, innen: true },
          bank: { name: "Bank und Tür", ziel: [-3.6, 0.9, -1.0], winkel: -0.3, hoehe: 1.3, radius: 2.6, fov: 42, innen: true }, decke: { name: "Decke", ziel: [2.6, 1.9, -0.6], winkel: 0.25, hoehe: 0.9, radius: 2.4, fov: 46, innen: true },
          ende: { name: "Stirnwand", ziel: [-7.6, 1.2, 0], winkel: 1.1, hoehe: 1.5, radius: 3.4, fov: 46, innen: true }, kabine: { name: "Wand zum Führerstand", ziel: [6.2, 1.2, 0], winkel: -1.0, hoehe: 1.5, radius: 3.2, fov: 46, innen: true },
          aussen: { name: "Außen", ziel: [0, 0.6, 0], winkel: 0.35, hoehe: 1.6, radius: 17, fov: 40 }, front: { name: "Front", ziel: [8.0, 0.6, 0], winkel: 1.05, hoehe: 0.9, radius: 6.5, fov: 40 },
          tuer: { name: "Tür außen", ziel: [0, 0.9, 1.3], winkel: 0.25, hoehe: 1.3, radius: 3.4, fov: 40 }, fahrwerk: { name: "Fahrwerk", ziel: [5.5, -0.5, 1.0], winkel: 0.3, hoehe: -0.2, radius: 3.6, fov: 40 }, dach: { name: "Dach", ziel: [0, 2.2, 0], winkel: 0.5, hoehe: 6.5, radius: 12, fov: 40 } },
        beiBlick(name, b) { innen = !!b.innen; },
        zeige(t) { w.userData.vorn.visible = S.vorn.an || !innen; w.userData.tuer(tuerTakt(t)); w.userData.schwinge(t, 1); w.userData.fahre(0);
          steht.zeichne({ pose: leerlauf(POSEN.stand, t, 1), kleidung: "hemd", frisur: "kurz" }); sitzt.zeichne({ pose: leerlauf(HALTUNGEN.sitzVorn, t, 2), kleidung: "jacke" }); } };
    } },
  tunnel: { name: "Tunnel", licht: "tunnel", still: 1.2,
    text: "Tunnelröhre für Fahrten: Betonwand mit Rippen, Kabel auf Haltern, Lampen mit Lichtfleck, Notausgang-Schilder, Streckentafeln, Signal, Nische, Laufsteg, Gleis mit Schwellen und Stromschiene. Beim Abspielen zieht der Tunnel am stehenden Wagen vorbei, die Räder drehen sich.",
    bau(B) {
      const g = new THREE.Group(), tu = tunnel(), w = ubahnWagen({ kopf: 0 }); g.add(tu, w); let innen = false;
      const S = { wagen: { name: "Wagen zeigen", an: true, setze(an) { w.visible = an; } } };
      return { gruppe: g, schalter: S, blicke: { fahrt: { name: "Fahrt von außen", ziel: [0, 0.6, 0], winkel: 0.28, hoehe: 1.3, radius: 13, fov: 40 }, schnitt: { name: "Wagen aufgeschnitten", ziel: [0, 0.85, 0], winkel: 0, hoehe: 1.3, radius: 7.5, fov: 42, innen: true },
          wand: { name: "Wand aus der Nähe", ziel: [3.4, 1.4, -2.2], winkel: 0.2, hoehe: 1.4, radius: 5, fov: 42, ohne: true }, gleis: { name: "Gleis", ziel: [2, -1.0, 0], winkel: 0.5, hoehe: 0.2, radius: 4.2, fov: 42, ohne: true } },
        beiBlick(n, b) { innen = !!b.innen; w.visible = !b.ohne && S.wagen.an; },
        zeige(t) { const weg = t * 14; tu.userData.lauf(weg); w.userData.fahre(weg); w.userData.schwinge(t, 1.4); w.userData.vorn.visible = !innen; w.position.y = Math.sin(t * 9) * 0.004; } };
    } },
  bahnsteig: { name: "Bahnsteig", licht: "bahnsteig", still: 3.6,
    text: "Station „Marktplatz“: Plattenboden mit Leitstreifen und weißer Linie, geflieste Wände mit Farbband, Stationsschilder, Plakate, Stützen, Lichtbänder, Zuganzeige mit laufender Uhr, Bänke, Abfalleimer, Snackautomat, Notrufsäule, Entwerter, Fahrplan, Treppe, Tunnelmünder mit Signal. Beim Abspielen fährt der Zug ein, öffnet die Türen und fährt wieder ab.",
    bau(B, { figur3d }) {
      const g = new THREE.Group(), st = bahnsteig(B), zug = ubahnZug({ wagen: 3 }); g.add(st, zug);
      const wartet = figur3d(B), figuren = [wartet]; wartet.mesh.position.set(-2.2, 0, 3.4);
      const S = { zug: { name: "Zug zeigen", an: true, setze(an) { zug.visible = an; } }, figuren: { name: "Figur als Maßstab", an: true, setze(an) { wartet.mesh.visible = an; } } };
      return { gruppe: g, figuren, schalter: S,
        blicke: { halle: { name: "Halle", ziel: [-3.2, 1.2, 0.5], winkel: 0.42, hoehe: 1.7, radius: 8.6, fov: 50 }, gerade: { name: "Von vorn", ziel: [0, 1.2, 0], winkel: 0, hoehe: 1.5, radius: 8.4, fov: 46 }, kante: { name: "Bahnsteigkante", ziel: [-1, 0.2, 1.6], winkel: 0.9, hoehe: 0.9, radius: 3.4, fov: 44 },
          anzeige: { name: "Anzeige und Uhr", ziel: [4.0, 2.6, 2.4], winkel: 0.1, hoehe: 2.2, radius: 3.6, fov: 40 }, bank: { name: "Bank, Eimer, Säule", ziel: [3.6, 0.8, 4.7], winkel: 2.75, hoehe: 1.25, radius: 3.0, fov: 48 }, automat: { name: "Automat", ziel: [-3.6, 1.0, 8.6], winkel: 3.3, hoehe: 1.3, radius: 3.6, fov: 40 },
          treppe: { name: "Treppe und Ausgang", ziel: [-21.5, 1.3, 7.4], winkel: 1.36, hoehe: 1.6, radius: 6.4, fov: 46 }, tunnel: { name: "Tunnelmund", ziel: [29, 1.2, 0.4], winkel: -0.75, hoehe: 1.6, radius: 9, fov: 44 } },
        zeige(t) { const u = t % 16, ein = sanft(u / 4.5), aus = sanft((u - 11) / 5); const x = -70 * (1 - ein) * (1 - ein) + 80 * aus * aus; zug.position.x = x; zug.userData.fahre(x);
          zug.userData.tuer(sanft((u - 5.2) / 0.9) * (1 - sanft((u - 9.4) / 0.9)), { seite: "vorn" }); st.userData.zeige(t); wartet.zeichne({ pose: leerlauf(POSEN.stand, t, 3), kleidung: "hemd", frisur: "kurz" }); } };
    } },
  dinge: { name: "Dinge und Kleidung", licht: "ubahn", still: 0.6,
    text: "Bierdose (offen, mit Lasche und Rundum-Etikett), Sechserträger aus Karton mit Griff und einem leeren Fach, Bibel mit Goldschnitt und Lesebändchen. Kleidung: Talar mit Beffchen und Kreuz, Kapuzenpulli, Trainingsjacke. Dazu der Sternenkranz, der nach einem Kopftreffer über dem Kopf kreist. Alle Aufdrucke sind erfunden. Beim Abspielen drehen sich die Dinge.",
    bau(B, { figur3d }) {
      const g = new THREE.Group(), grund = mat(0x8d9199, { roughness: 0.9 }); kasten(g, [14, 0.1, 8], [0, -0.1, 0], grund, false); kasten(g, [14, 5, 0.1], [0, 0, -2.2], mat(0xd9d5c8), false);
      const dreh = [];
      const sockel = (x, obj, hoch, skala) => { walze(g, [0.2, 0.22, 0.9, 24], [x, 0.45, 1.0], mat(0xf0eee6)); const d = new THREE.Group(); d.position.set(x, 0.9 + hoch, 1.0); d.scale.setScalar(skala); d.add(obj); g.add(d); dreh.push(d); };
      const d1 = dose(true); sockel(-0.75, d1, 0, 1.6); sockel(0, HERO.bau(), 0, 1.25); const bi = REQUISITEN.bibel.bau(); sockel(0.75, bi, 0.16, 1.3);
      const namen = [["talar", "bibel", "R", -1.9], ["kapuze", null, "R", 1.9], ["trainingsjacke", "bier", "R", 2.9]], figuren = [];
      for (const [kl, ding, hand, x] of namen) { const f = figur3d(B); f.mesh.position.set(x, 0, 0.2); if (ding) f.halte(hand, REQUISITEN[ding].bau(), REQUISITEN[ding].halt); f.kl = KLEIDER[kl]; f.frisur = kl === "trainingsjacke" ? undefined : "kurz"; figuren.push(f); }
      const kranz = sternenkranz(); kranz.position.set(1.9, 1.86, 0.4); g.add(kranz);
      return { gruppe: g, figuren,
        blicke: { alles: { name: "Alles", ziel: [0.5, 1.0, 0.4], winkel: 0, hoehe: 1.3, radius: 5.6, fov: 44 }, dose: { name: "Bierdose", ziel: [-0.75, 1.03, 1.0], winkel: 0.2, hoehe: 1.15, radius: 0.75, fov: 36 }, traeger: { name: "Sechserträger", ziel: [0, 1.06, 1.0], winkel: 0.3, hoehe: 1.35, radius: 1.0, fov: 36 },
          bibel: { name: "Bibel", ziel: [0.75, 1.1, 1.0], winkel: 0.3, hoehe: 1.2, radius: 0.95, fov: 36 }, talar: { name: "Talar", ziel: [-1.9, 0.95, 0.2], winkel: 0, hoehe: 1.0, radius: 2.6, fov: 36 }, pulli: { name: "Pulli und Jacke", ziel: [2.4, 0.95, 0.2], winkel: 0, hoehe: 1.0, radius: 2.9, fov: 36 }, sterne: { name: "Sternenkranz", ziel: [1.9, 1.6, 0.3], winkel: 0.1, hoehe: 1.6, radius: 1.7, fov: 36 } },
        zeige(t) { kranz.userData.zeige(t, 1); for (const d of dreh) d.rotation.y = t * 0.9; figuren.forEach((f, i) => f.zeichne({ pose: leerlauf(POSEN.stand, t, i + 1), kleidung: f.kl, frisur: f.frisur })); } };
    } },
  bewegung: { name: "Bewegungen", licht: "ubahn", still: 0.4,
    text: "",
    bau(B, { figur3d }) {
      const g = new THREE.Group(), w = ubahnWagen({ kopf: 0 }); w.userData.vorn.visible = false; g.add(w); dunklerGrund(g);
      const SS = HALTUNGEN.standSeite, SV = HALTUNGEN.sitzVorn, Z = WAGEN.GANG_Z + 0.25, ZS = WAGEN.SITZ_Z, hilf = new THREE.Vector3();
      const rollen = { pastor: { kleidung: KLEIDER.talar, frisur: "kurz" }, typ: { kleidung: KLEIDER.kapuze, frisur: "kurz" }, bier: { kleidung: KLEIDER.trainingsjacke } };
      const F = Object.fromEntries(Object.keys(rollen).map((r) => [r, Object.assign(figur3d(B), { r: rollen[r], haelt: null })])), figuren = Object.values(F);
      // Liste: je Bewegung, wer was macht. a = Zeit im Durchlauf. flug = [Strecke, Bogen, Dauer] ab dem Treffer.
      const st = (n) => (t) => STIMMUNGEN[n].bei(t), ak = (n, ab = 0) => (t) => { const A = AKTIONEN[n], ta = Math.max(0, t - ab); return { pose: A.pose(ta), gesicht: A.gesichtBei?.(ta) ?? undefined, winkel: A.winkel?.(ta), schub: A.schub?.(ta) || 0 }; }, halt = (p) => () => ({ pose: p });
      const L = {
        predigen: { name: "Predigen", takt: 6.4, wer: [["pastor", [0.3, Z], st("predigen"), { haelt: "bibel", gesicht: "wuetend", spricht: true }]] },
        schimpfen: { name: "Schimpfen", takt: 4, wer: [["typ", [-0.1, Z], st("schimpfen"), { gesicht: "wuetend", spricht: true }], ["pastor", [0.85, Z], halt(SS), { spiegel: true, haelt: "bibel", hand: "L", gesicht: "streng" }]] },
        doesen: { name: "Dösen", takt: 8.4, zx: 1.571, wer: [["typ", [1.571, ZS], st("doesen"), {}]] },
        zuschauen: { name: "Zuschauen", takt: 6, zx: 1.571, wer: [["bier", [1.571, ZS], st("zuschauen"), { haelt: "bier", gesicht: "froh" }]] },
        trinken: { name: "Dose halten und trinken", takt: 3.4, zx: 1.571, wer: [["bier", [1.571, ZS], ak("dosenSchluck", 0.9), { haelt: "bier", gesicht: "neutral" }]] },
        singen: { name: "Singen", takt: 6, zx: 1.571, wer: [["bier", [1.571, ZS], st("singen"), { haelt: "bier" }]] },
        tritt: { name: "Tritt und Flug", takt: 3.4, wer: [["typ", [-1.05, Z], ak("trittWucht", 0.5), { gesicht: "wuetend" }], ["pastor", [-0.2, Z - 0.15], ak("getroffenFlug", 0.88), { spiegel: true, haelt: "bibel", hand: "L", gesicht: "schock", flug: [3.0, 0.55, 0.74, 0.88] }]] },
        aufrappeln: { name: "Aufrappeln", takt: 3, wer: [["pastor", [0.3, Z], ak("aufrappeln", 0.6), { spiegel: true, gesicht: "schmerz" }]] },
        buch: { name: "Buchschlag und Kopftreffer", takt: 3, wer: [["pastor", [-0.45, Z], ak("bibelschlag", 0.5), { haelt: "bibel", gesicht: "wuetend" }], ["typ", [0.5, Z - 0.15], ak("kopftreffer", 0.84), { spiegel: true, gesicht: "schmerz" }]] },
        duell: { name: "Schlagabtausch", takt: 3.4, wer: [["typ", [-0.45, Z], ak("duellA", 0.4), { gesicht: "wuetend" }], ["pastor", [0.5, Z - 0.15], ak("duellB", 0.4), { spiegel: true, gesicht: "wuetend" }]] },
        rangeln: { name: "Rangeln", takt: 5.45, wer: [["typ", [-0.3, Z], st("rangelnA"), { gesicht: "grimasse" }], ["pastor", [0.42, Z - 0.15], st("rangelnB"), { spiegel: true, gesicht: "grimasse" }]] },
        purzeln: { name: "Purzeln", takt: 2.2, wer: [["pastor", [-2.4, Z], st("purzeln"), { flug: [4.6, 1.1, 1.5, 0.3] }], ["typ", [-3.0, Z + 0.4], (t) => STIMMUNGEN.purzeln.bei(t + 0.37), { flug: [4.6, 1.4, 1.5, 0.5] }]] },
      };
      let was = "predigen";
      const blicke = Object.fromEntries(Object.entries(L).map(([k, v]) => [k, { name: v.name, ziel: [v.zx ?? (k === "tritt" ? 1.0 : 0.3), 0.95, Z], winkel: 0, hoehe: 1.25, radius: k === "tritt" || k === "purzeln" ? 6.0 : v.zx ? 3.0 : 3.6, fov: 42 }]));
      return { gruppe: g, figuren, blicke,
        beiBlick(n) { was = n; const e = L[n], namen = e.wer.map(([r, , , o]) => o.aktion || "").join(""); const texte = { predigen: "predigen", schimpfen: "schimpfen", doesen: "doesen", zuschauen: "zuschauen", singen: "singen", rangeln: "rangelnA", purzeln: "purzeln" };
          const quelle = texte[n] ? [STIMMUNGEN[texte[n]]] : { tritt: [AKTIONEN.trittWucht, AKTIONEN.getroffenFlug], trinken: [AKTIONEN.dosenSchluck], aufrappeln: [AKTIONEN.aufrappeln], buch: [AKTIONEN.bibelschlag, AKTIONEN.kopftreffer], duell: [AKTIONEN.duellA, AKTIONEN.duellB] }[n];
          document.getElementById("info").innerHTML = quelle.map((q) => `<b>${q.name}</b><br>${q.text}`).join("<br><br>"); },
        zeige(t) { const e = L[was], u = t % e.takt; w.userData.schwinge(t, 0.6);
          for (const f of figuren) { f.mesh.visible = false; f.lage = null; }
          for (const [r, [x, z], fn, o] of e.wer) { const f = F[r]; let { pose, gesicht, winkel, schub } = fn(u); let px = x + (o.spiegel ? -1 : 1) * (schub || 0), py = 0;
            if (o.flug) { const [weit, bogen, dauer, ab] = o.flug, v = Math.min(1, Math.max(0, (u - ab) / dauer)); px = x + weit * (1 - (1 - v) * (1 - v)); py = bogen * Math.sin(Math.PI * v); }
            if (o.spiegel) pose = spiegeln(pose);
            f.lage = pose.dreh || pose.versatz?.[0] || pose.versatz?.[1] ? { dreh: pose.dreh || 0, versatz: pose.versatz || [0, 0] } : null; if (f.lage) pose = { ...pose, dreh: 0, versatz: [0, 0] };
            const inHand = o.haelt ? o.haelt + (o.hand || "R") : null; if (f.haelt !== inHand) { f.loslassen("L"); f.loslassen("R"); if (o.haelt) f.halte(o.hand || "R", REQUISITEN[o.haelt].bau(), REQUISITEN[o.haelt].halt); f.haelt = inHand; }
            const gs = gesicht ?? o.gesicht ?? "neutral"; f.mesh.position.set(px, py, z); f.mesh.visible = true;
            f.zeichne({ pose, gesicht: o.spricht && typeof gs === "string" ? sprechend(gs, t, 1) : gs, ...f.r, winkel: winkel !== undefined && winkel !== null && o.haelt ? { [o.hand || "R"]: o.spiegel ? -winkel : winkel } : null }); } },
        nachKamera() { for (const f of figuren) { const m = f.mesh, l = f.lage; m.rotation.z = 0; f.fleck.visible = !l || Math.abs(l.dreh) < 20;
          if (l && m.visible) { m.position.add(hilf.set(l.versatz[0] * MASS, -l.versatz[1] * MASS, 0).applyEuler(m.rotation)); m.rotation.z = -l.dreh * Math.PI / 180; } } } };
    } },
};
