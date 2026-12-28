# Flat 2.5D prototype

Flat vector figures and props as cards in a real perspective space (canvas 2D, no Three.js). Independent of `engine/`; the daily reels are not touched.

- `node prototypes/flat25/render.js [out.mp4]` renders the reel with sound (default `out/flat25_anselmo.mp4`, needs Playwright + ffmpeg).
- `node prototypes/flat25/render.js sheet.jpg --sheet` gives a contact sheet in seconds.
- Opening `index.html` plays the scene live in the browser (silent).

Style rules: monochrome green world with one warm accent, two-tone shapes with a light rim, mirrored mint shadows on the cloth, heavy eyelids,
dark stage while tense, then pastel waves and a white sticker outline when the mood turns. Characters are our own, never those of the reference.

In `scene.js`: `setCam` (camera keys), `acting` (face, hands, body), `CAP` (captions), `PROPS` (things on the table). Font: Barlow (OFL, `barlow-LICENSE.txt`).

## Full body: `moves.html` / `moves.js`

`node prototypes/flat25/render.js [out.mp4] --page=moves` renders idle, walk, jump and run (13.4 s). It reuses the head, props and helpers of `scene.js`.
`POP` is the figure's palette, `SETS` the colours per scene, `GAIT` the stride (duration, contact share, length, lift), `HOPS` the jump heights. Ground speed follows from the stride, so feet do not slide.
