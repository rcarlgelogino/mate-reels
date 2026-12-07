# Mate reels (@todo.de.mate)

Spanish (rioplatense) Instagram reels about mate in **one look: the Ricks Clips craft** (white-headed 2D figures on cards in toon-shaded,
ink-lined 3D worlds). Three.js renders in headless Chrome, the voice is Gemini TTS (Charon), captions come from Whisper word timings, music and SFX are mixed with ffmpeg.

## How a reel is made
1. A **shooting script** (`docs/DIRECTING.md`): every sentence, every shot with its `anim` track (people, poses, held things, props, effects, camera). Generators live in `docs/examples/` and `docs/sabias/<day>/`.
2. `node scripts/make.js <script.json> <outDir> [--build]` turns it into a spec (template `stage3d`, preset `styles/ricks.json`); `--build` renders it.
3. `node pipeline/build.js <spec.json> [--sheet-only]` renders (voice, timeline, frames, mix). `--sheet-only` gives the contact sheet in seconds.
4. `node scripts/check_script.js <script.json>` checks a script before rendering.

## Design work
- Look rules: `docs/FIGURES.md` (figures, grips, movement, effects, camera). Archived styles: `docs/STYLES.md`.
- **Lab:** `node scripts/lab.js [outDir] [--video]` renders a fixed test reel (every pose, grip, pour, drink, face, effect, walking) for before/after checks of any change.
- Engine: `engine/engine.js` (template `stage3d`, figures `segPerson`, worlds `s3<name>`, props `s3prop`, effects in the stage3d fx block).

## Daily automation (GitHub Actions)
- `daily-reels.yml`: the two daily "¿Sabías que…?" reels (`scripts/sabias_daily.js`, writer rules `docs/sabias/WRITER.md`), published as a GitHub release.
- `publish-reels.yml` posts at the slots (trigger file `trigger/post.txt`), `voice-only.yml` records only the Charon voice for a local render (`trigger/voice.txt`), `insights.yml` reads the numbers.
- Secret `GEMINI_API_KEY` in the repository settings; locally in `.env` (never committed).

## Local setup
`npm ci --prefix tools`, then the commands above.
