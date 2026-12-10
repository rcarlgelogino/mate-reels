#!/usr/bin/env node
// Video-Ausgabe: rendert ein Reel aus stilbibel/reels/<name>.js als MP4 (1080 × 1920, 30 Bilder/s, H.264). Mit Ton, wenn das Reel eine Tonspur nennt (reel.ton).
//
//   node stilbibel/E_pruefen/ausgabe/render.mjs test10
//
// Ablauf: Dieses Skript startet einen kleinen lokalen Server (nur für diesen Rechner), öffnet
// stilbibel/E_pruefen/ausgabe/ansicht.html unsichtbar in Chrome oder Edge, nimmt jedes Bild als PNG entgegen
// und setzt die Bilder am Ende mit ffmpeg zum Video zusammen. Es lädt nichts aus dem Netz.
// Alle Schalter: siehe E_pruefen/ausgabe/regeln.md im selben Ordner oder `node stilbibel/E_pruefen/ausgabe/render.mjs --hilfe`.
import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));          // stilbibel/E_pruefen/ausgabe
const WURZEL = path.resolve(HIER, "..", "..", "..");                       // Projektordner
const FPS = 30, BREITE = 1080, HOEHE = 1920;

// ------------------------------------------------------------------ Aufruf lesen
const args = process.argv.slice(2), opt = { port: 8766, crf: 16 }; let name = null;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--hilfe" || a === "-h") opt.hilfe = true;
  else if (a === "--pruefen") opt.pruefen = true;
  else if (a === "--aufraeumen") opt.aufraeumen = true;
  else if (a === "--zeit") opt.zeit = args[++i];
  else if (a === "--port") opt.port = parseInt(args[++i]);
  else if (a === "--crf") opt.crf = parseInt(args[++i]);
  else if (a === "--browser") opt.browser = args[++i];
  else if (!a.startsWith("--") && !name) name = a;
  else stopp("Unbekannter Schalter: " + a);
}
if (opt.hilfe || !name) {
  console.log(`Aufruf: node stilbibel/E_pruefen/ausgabe/render.mjs <reel> [Schalter]

  <reel>            Name des Reels: Ordner in stilbibel/reels/, zum Beispiel test10
  --zeit 1.5,3.2    nur einzelne Bilder an diesen Sekunden rendern (kein Video), zum Prüfen
  --pruefen         nur die automatische Prüfung der Einstellungsliste ausgeben
  --aufraeumen      Einzelbilder nach dem Zusammensetzen löschen
  --crf 16          Bildqualität für H.264 (kleiner = besser und größer, 16 ist sehr gut)
  --port 8766       Port des lokalen Servers (8765 gehört den Ansichtsseiten und wird nie benutzt)
  --browser <Pfad>  Chrome oder Edge selbst angeben`);
  process.exit(name || opt.hilfe ? 0 : 1);
}
if (!/^[\w-]+$/.test(name)) stopp("Der Reel-Name darf nur Buchstaben, Ziffern, _ und - enthalten.");
if (!fs.existsSync(path.join(WURZEL, "stilbibel", "reels", name, name + ".js"))) stopp(`stilbibel/reels/${name}/${name}.js gibt es nicht.`);
if (opt.port === 8765) stopp("Port 8765 gehört den Ansichtsseiten. Bitte einen anderen nehmen.");

function stopp(text) { console.error("FEHLER: " + text); process.exit(1); }
const s1 = (x) => x.toFixed(1).replace(".", ",");

// ------------------------------------------------------------------ Werkzeuge finden (nur was schon installiert ist)
function findeBrowser() {
  const pf = [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean);
  const orte = [opt.browser, process.env.REEL_BROWSER,
    ...pf.map((p) => path.join(p, "Google", "Chrome", "Application", "chrome.exe")),
    ...pf.map((p) => path.join(p, "Microsoft", "Edge", "Application", "msedge.exe")),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);
  return orte.find((p) => fs.existsSync(p)) || stopp("Weder Chrome noch Edge gefunden. Pfad mit --browser angeben.");
}
function findeWerkzeug(wort) {
  if (spawnSync(wort, ["-version"], { stdio: "ignore" }).status === 0) return wort;
  const basis = path.join(process.env.LOCALAPPDATA || "", "Microsoft", "WinGet", "Packages");          // ffmpeg aus winget, falls nicht im Suchpfad
  if (fs.existsSync(basis)) for (const paket of fs.readdirSync(basis).filter((x) => /ffmpeg/i.test(x)))
    for (const bau of fs.readdirSync(path.join(basis, paket))) { const p = path.join(basis, paket, bau, "bin", wort + ".exe"); if (fs.existsSync(p)) return p; }
  stopp(wort + " nicht gefunden. ffmpeg muss installiert und im Suchpfad sein.");
}

// ------------------------------------------------------------------ Ordner
const einzel = !!opt.zeit;
const bilderOrdner = path.join(WURZEL, "stilbibel", "zwischenbilder", einzel ? name + "_einzel" : name);
const ziel = path.join(WURZEL, "stilbibel", "reels", name, name + ".mp4");
const num = (n) => String(n).padStart(6, "0");

// ------------------------------------------------------------------ Lokaler Server: liefert die Seiten aus und nimmt die Bilder an
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8" };
const lauf = { start: null, bekommen: new Set(), dunkel: [], zuBreit: new Set(), letzte: Date.now(), fertig: null };
const fertig = new Promise((ok, nein) => (lauf.fertig = { ok, nein }));
const koerper = (req) => new Promise((ok, nein) => { const t = []; req.on("data", (c) => t.push(c)); req.on("end", () => ok(Buffer.concat(t))); req.on("error", nein); });

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://lokal");
  try {
    if (req.method === "POST" && u.pathname === "/__render/bild") {
      const nr = parseInt(u.searchParams.get("nr")), daten = await koerper(req);
      if (!(nr >= 0) || daten.length < 1000 || daten.readUInt32BE(0) !== 0x89504e47) { res.writeHead(400).end(); return; }
      await fsp.writeFile(path.join(bilderOrdner, num(nr) + ".png"), daten);
      lauf.bekommen.add(nr); lauf.letzte = Date.now();
      if (parseFloat(u.searchParams.get("hell")) < 6) lauf.dunkel.push(nr);
      if (u.searchParams.get("zuBreit") === "1") lauf.zuBreit.add(u.searchParams.get("text"));
      const n = lauf.bekommen.size, alle = lauf.start?.auswahl || 0;
      if (n % 30 === 0 || n === alle) process.stdout.write(`  ${n} von ${alle} Bildern (${s1((Date.now() - lauf.t0) / 1000)} s)\n`);
      res.writeHead(204).end(); return;
    }
    if (req.method === "POST" && u.pathname === "/__render/meldung") {
      const m = JSON.parse((await koerper(req)).toString("utf8")); lauf.letzte = Date.now();
      if (m.art === "start") { lauf.start = m; lauf.t0 = Date.now(); zeigeStart(m); }
      if (m.art === "fertig") lauf.fertig.ok();
      if (m.art === "fehler") lauf.fertig.nein(new Error("Renderseite meldet: " + m.text));
      res.writeHead(204).end(); return;
    }
    if (req.method !== "GET") { res.writeHead(405).end(); return; }
    const datei = path.resolve(WURZEL, "." + decodeURIComponent(u.pathname));
    if (!datei.startsWith(WURZEL + path.sep) || !fs.existsSync(datei) || !fs.statSync(datei).isFile()) { res.writeHead(404).end("nicht gefunden"); return; }
    res.writeHead(200, { "Content-Type": MIME[path.extname(datei).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });   // nie alte Dateien aus dem Zwischenspeicher
    fs.createReadStream(datei).pipe(res);
  } catch (e) { res.writeHead(500).end(String(e)); }
});

function zeigeStart(m) {
  console.log(`\n„${m.titel}“: ${s1(m.dauer)} s, ${m.bilder} Bilder, ${m.einstellungen.length} Einstellungen. Grafik: ${m.grafik}`);
  if (/swiftshader|software|llvmpipe/i.test(m.grafik)) console.log("  Hinweis: Der Browser rechnet ohne Grafikkarte. Das Ergebnis stimmt, es dauert nur länger.");
  for (const s of m.einstellungen) console.log(`  ${s.nr}  ${s1(s.von).padStart(4)} bis ${s1(s.bis).padStart(4)} s  ${s.kamera.padEnd(11)}  ${s.text}`);
  const p = m.pruefung, Z = { ok: "gut   ", warn: "prüfen", fehler: "FEHLER" };
  console.log(`\nAutomatische Prüfung: ${p.zahl.ok} gut, ${p.zahl.warn} zu prüfen, ${p.zahl.fehler} Fehler`);
  for (const e of p.ergebnisse) if (opt.pruefen || e.stand !== "ok") console.log(`  ${Z[e.stand]}  ${e.gruppe}: ${e.name} = ${e.ist} (Soll: ${e.soll})`);
  if (!opt.pruefen) console.log(`\nRendere ${m.auswahl} Bild${m.auswahl === 1 ? "" : "er"} nach ${path.relative(WURZEL, bilderOrdner)} …`);
}

async function lausche(port) {
  for (let p = port; p < port + 10; p++) {
    if (p === 8765) continue;
    const ok = await new Promise((r) => { server.once("error", () => r(false)); server.listen(p, "127.0.0.1", () => r(true)); });
    if (ok) return p;
  }
  stopp(`Kein freier Port zwischen ${port} und ${port + 9}.`);
}

// ------------------------------------------------------------------ Hauptablauf
const browserPfad = findeBrowser(), ffmpeg = opt.pruefen || einzel ? null : findeWerkzeug("ffmpeg"), ffprobe = ffmpeg ? findeWerkzeug("ffprobe") : null;
if (!opt.pruefen) { if (!einzel) await fsp.rm(bilderOrdner, { recursive: true, force: true }); await fsp.mkdir(bilderOrdner, { recursive: true }); }
const port = await lausche(opt.port);
const q = new URLSearchParams({ reel: name, auto: "1" });
if (opt.pruefen) q.set("nurpruefung", "1");
if (einzel) q.set("bilder", opt.zeit.split(",").map((t) => Math.round(parseFloat(t) * FPS)).join(","));
const adresse = `http://127.0.0.1:${port}/stilbibel/E_pruefen/ausgabe/ansicht.html?${q}`;
const profil = await fsp.mkdtemp(path.join(os.tmpdir(), "reel-render-"));       // frisches Profil: kein alter Zwischenspeicher, das eigene Profil bleibt unberührt
const browser = spawn(browserPfad, ["--headless=new", `--user-data-dir=${profil}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions",
  "--disable-component-update", "--disable-sync", "--disable-background-networking", "--mute-audio", "--hide-scrollbars",
  `--window-size=${BREITE},${HOEHE}`, "--force-device-scale-factor=1", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader",
  "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", adresse], { stdio: "ignore" });
let browserZu = false; browser.on("exit", () => { browserZu = true; });
const waechter = setInterval(() => {
  if (Date.now() - lauf.letzte > 90000) lauf.fertig.nein(new Error("Der Browser meldet sich seit 90 s nicht mehr."));
  else if (browserZu) lauf.fertig.nein(new Error("Der Browser hat sich vorzeitig beendet."));
}, 2000);

async function schliesse() {
  clearInterval(waechter);
  if (!browserZu) { if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(browser.pid), "/T", "/F"], { stdio: "ignore" }); else browser.kill(); }
  server.close(); server.closeAllConnections?.();
  for (let i = 0; i < 10; i++) { try { await fsp.rm(profil, { recursive: true, force: true }); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
}

const t0 = Date.now(); let code = 0;
try {
  await fertig;
  const renderZeit = (Date.now() - (lauf.t0 || t0)) / 1000;
  await schliesse();
  if (opt.pruefen) process.exit(0);
  const soll = lauf.start.auswahl;
  if (lauf.bekommen.size !== soll) throw new Error(`Es fehlen Bilder: ${lauf.bekommen.size} von ${soll} angekommen.`);
  console.log(`Bilder fertig in ${s1(renderZeit)} s (${s1(renderZeit / soll * 1000)} ms pro Bild).`);
  const dunkel = lauf.dunkel.sort((a, b) => a - b);
  if (dunkel.length) console.log(`  ACHTUNG: ${dunkel.length} fast schwarze 3D-Bilder: Nummer ${dunkel.slice(0, 12).join(", ")}${dunkel.length > 12 ? " …" : ""}. Bitte ansehen.`);
  if (lauf.zuBreit.size) console.log(`  ACHTUNG: Untertitel breiter als das Bild: ${[...lauf.zuBreit].join(" | ")}`);
  if (einzel) { console.log("Einzelbilder: " + [...lauf.bekommen].sort((a, b) => a - b).map((n) => path.relative(WURZEL, path.join(bilderOrdner, num(n) + ".png"))).join(", ")); process.exit(0); }

  // Zusammensetzen: H.264, yuv420p, 30 Bilder/s, Farben nach BT.709 gekennzeichnet.
  // Nennt das Reel eine Tonspur (reel.ton, Pfad ab stilbibel/), kommt sie dazu: AAC 192 kbit/s, auf die Länge des Videos gekürzt, die letzten 0,3 s ausgeblendet.
  const tF = Date.now(), dauer = soll / FPS; let tonDatei = null;
  if (lauf.start.ton) { tonDatei = path.resolve(WURZEL, "stilbibel", lauf.start.ton);
    if (!tonDatei.startsWith(path.join(WURZEL, "stilbibel") + path.sep) || !fs.existsSync(tonDatei)) throw new Error("Tonspur nicht gefunden: stilbibel/" + lauf.start.ton); }
  const tonTeil = tonDatei ? ["-map", "0:v:0", "-map", "1:a:0", "-af", `afade=t=out:st=${(dauer - 0.3).toFixed(3)}:d=0.3`, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", dauer.toFixed(3)] : ["-an"];
  const f = spawnSync(ffmpeg, ["-y", "-hide_banner", "-loglevel", "error", "-framerate", String(FPS), "-start_number", "0", "-i", path.join(bilderOrdner, "%06d.png"), ...(tonDatei ? ["-i", tonDatei] : []),
    "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", String(opt.crf), "-r", String(FPS),
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart", ...tonTeil, ziel], { encoding: "utf8" });
  if (f.status !== 0) throw new Error("ffmpeg ist gescheitert:\n" + (f.stderr || f.error));
  const p = JSON.parse(spawnSync(ffprobe, ["-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries", "stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_read_frames:format=duration,size", "-of", "json", ziel], { encoding: "utf8" }).stdout);
  const v = p.streams[0], stimmt = v.width === BREITE && v.height === HOEHE && v.r_frame_rate === FPS + "/1" && +v.nb_read_frames === soll && v.pix_fmt === "yuv420p" && v.codec_name === "h264";
  console.log(`Video zusammengesetzt in ${s1((Date.now() - tF) / 1000)} s: ${path.relative(WURZEL, ziel)}`);
  console.log(`  ${v.codec_name}, ${v.width} × ${v.height}, ${v.pix_fmt}, ${v.r_frame_rate} Bilder/s, ${v.nb_read_frames} Bilder, ${s1(+p.format.duration)} s, ${s1(p.format.size / 1048576)} MB, ${tonDatei ? "mit Ton aus stilbibel/" + lauf.start.ton : "kein Ton"}`);
  if (!stimmt) { console.log("  ACHTUNG: Die Datei weicht vom Soll ab (1080 × 1920, 30 Bilder/s, h264, yuv420p, " + soll + " Bilder)."); code = 2; }
  if (opt.aufraeumen) { await fsp.rm(bilderOrdner, { recursive: true, force: true }); console.log("  Einzelbilder gelöscht."); }
  console.log(`Gesamt: ${s1((Date.now() - t0) / 1000)} s.`);
} catch (e) {
  await schliesse();
  console.error("\nFEHLER: " + e.message); code = 1;
}
process.exit(code);
