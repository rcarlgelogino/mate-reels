# Flat 2.5D prototype

Flat vector figures and props as cards in a real perspective space (canvas 2D, no Three.js). Independent of `engine/`; the daily reels are not touched.

- `node prototypes/flat25/render.js [out.mp4]` renders the reel with sound (default `out/flat25_anselmo.mp4`, needs Playwright + ffmpeg).
- `node prototypes/flat25/render.js sheet.jpg --sheet` gives a contact sheet in seconds.
- Opening `index.html` plays the scene live in the browser (silent).

Style rules: monochrome green world with one warm accent, two-tone shapes with a light rim, mirrored mint shadows on the cloth, heavy eyelids,
dark stage while tense, then pastel waves and a white sticker outline when the mood turns. Characters are our own, never those of the reference.

In `scene.js`: `setCam` (camera keys), `acting` (face, hands, body), `CAP` (captions), `PROPS` (things on the table). Font: Barlow (OFL, `barlow-LICENSE.txt`).

## Style

`STIL.md` holds the whole style in words and numbers (German), `stil.jpg` shows it. The board is drawn by `style.js` with the real code: `node prototypes/flat25/style-render.js`.

## Full body: `moves.html` / `moves.js`

`node prototypes/flat25/render.js [out.mp4] --page=moves` renders walk, three hops and a run in one continuous take (11.6 s). It reuses the props and helpers of `scene.js` and has its own side-view rig (turned head, bendable torso, shoes that bend at the ball of the foot).
`SETS` holds the colours per world, `GAIT` the stride (duration, contact share, length, lift), `HOPS` the hops (crouch, air time, height, distance), `hopKeys` their key poses. Steps follow the distance travelled, so feet do not slide.

## Model sheet: `body.html` / `body.js`

The complete body as still drawings: small, compact, about 2.7 heads tall, built only from circles, half circles, rounded boxes and straight bars: `body.html#hero` (one large figure), `#turn` (front, three-quarter, back), `#poses` (stand, wave, walk, hop, run). `POSES` holds the skeleton of each pose, `V` the torso sizes per view. The videos do not use this body yet.

### Hands: `hands.js`

`hands.hand({ who, face, pose, wrist })` draws a hand from what it is, not from left/right flips: `who` is the figure's right or left hand, `face` what the viewer sees (`back`, `palm`, `edge` = thumb side, `ulna` = little finger side, `front`). The thumb side is computed from both, so it cannot end up wrong. Every finger is `FW` wide and every line `LW` thick in all views; lines only run where one finger lies on another. Nails only show on the back, creases only on the palm. `wrist` is clamped to measured averages (flexion 74, extension 67, ulnar 38, radial 25 degrees). Grips take the object as `object`, drawn between thumb and fingers. `body` is its outline: the object gets darker where the hand closes round it. The hand has one fixed size: `FL` and `EL` hold the finger lengths, `finger()` and `wrapped()` build a finger from them, so a grip can bend a finger but never stretch it; choose the size of the object to fit the hand. Tools are held the right way round, with the head on the side of the thumb. Lines are thinner while the hand holds something. `body.html#hands1`, `#hands2` and `#hands3` (gripping hands) show all of it.

## From any side: `turn.js`, `world.html` / `world.js`

Don Anselmo as a flat drawing inside a real 3D world. `turn.js` draws him for any angle between him and the camera (`anselmo.draw({ turn, headTurn, light, high, pose })`): what lies on a round form (eyes, hair, pockets, knot) sits at an angle around it, wanders and narrows; shoes, nose, ears and joints are points in space; far things are drawn first. The style stays flat: white outline, his colours, light and shade as clear flat areas. Hands come from `hands.js`, `turn.js` picks the side of the hand that is seen (four views, so a hand changes in one step while the camera passes).
`world.js` puts the drawing on a card that always faces the camera; a second, invisible card faces the sun and throws his shadow; things behind and in front of him are softly out of focus. three.js comes from a CDN, so serve the folder locally (`python3 -m http.server`) and open `world.html` (one picture, `?angle=`, `?turn=`, `?height=`, `?pose=rest`), `world.html?eight` (eight sides, check sheet) or `world.html?orbit` (moving camera). `POSE` in `turn.js` holds the poses as points in space: `rest` and `mate`. Walking is not there yet.

## The knights: `chase.html` / `chase.js`

An 18 second film: knights chase Don Anselmo because he forgot his thermos. `node prototypes/flat25/render.js out/x.mp4 --page=chase` (add `--sheet` for a contact sheet).
Everybody is drawn by `turn.js`: a knight is the same figure with another look (`anselmo.knightLook`), so measures, hands, light and white outline are the same. The world is flat cards and ground polygons in real perspective (canvas 2D, no three.js); `along()` places the cards next to the way, `shotA` to `shotE` are the five shots.

Light in the film (`picture()` in `chase.js`): one sun, behind the figures on the right (`setCam({ sun, len })` = its x on the screen and the shadow length per unit of height).
- `cast()` lays the outline of a thing on the ground away from the sun, in slices with true perspective: sharp at the feet, softer further away, loose from the feet in a jump.
- `lit()` draws a figure as its own layer and lets light fall on it: cool side, warm seam towards the sun, colour thrown back by the ground. `shaded()` finds the part that stands in the shade of a tree (`crown`) or the castle (`wall`).
- `anselmo.soft = 1` gives round, soft shading and highlights on metal (`gloss`); 0 (the default) keeps the flat drawing of the sheets.
Rules: seen from the front, arms hang beside the body and legs grow out of the trousers without an edge; only from the side the near arm passes in front. A loose hand has closed fingers. Running is a cycle of points in space (`foot()`, `run()`), driven by the distance covered, so feet do not slide.
