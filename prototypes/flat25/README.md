# Flat 2.5D prototype

Flat vector figures and props as cards in a real perspective space (canvas 2D, no Three.js). Independent of `engine/`; the daily reels are not touched.

- `node prototypes/flat25/render.js [out.mp4]` renders the reel with sound (default `out/flat25_anselmo.mp4`, needs Playwright + ffmpeg).
- `node prototypes/flat25/render.js sheet.jpg --sheet` gives a contact sheet in seconds.
- Opening `index.html` plays the scene live in the browser (silent).

Style rules: monochrome green world with one warm accent, two-tone shapes with a light rim, mirrored mint shadows on the cloth, heavy eyelids,
dark stage while tense, then pastel waves and a white sticker outline when the mood turns. Characters are our own, never those of the reference.

In `scene.js`: `setCam` (camera keys), `acting` (face, hands, body), `CAP` (captions), `PROPS` (things on the table). Font: Barlow (OFL, `barlow-LICENSE.txt`).

## Full body: `moves.html` / `moves.js`

`node prototypes/flat25/render.js [out.mp4] --page=moves` renders walk, three hops and a run in one continuous take (11.6 s). It reuses the props and helpers of `scene.js` and has its own side-view rig (turned head, bendable torso, shoes that bend at the ball of the foot).
`SETS` holds the colours per world, `GAIT` the stride (duration, contact share, length, lift), `HOPS` the hops (crouch, air time, height, distance), `hopKeys` their key poses. Steps follow the distance travelled, so feet do not slide.

## Model sheet: `body.html` / `body.js`

The complete body as still drawings: small, compact, about 2.7 heads tall, built only from circles, half circles, rounded boxes and straight bars: `body.html#hero` (one large figure), `#turn` (front, three-quarter, back), `#poses` (stand, wave, walk, hop, run). `POSES` holds the skeleton of each pose, `V` the torso sizes per view. The videos do not use this body yet.

### Hands: `hands.js`

`hands.hand({ who, face, pose, wrist })` draws a hand from what it is, not from left/right flips: `who` is the figure's right or left hand, `face` what the viewer sees (`back`, `palm`, `edge` = thumb side, `ulna` = little finger side, `front`). The thumb side is computed from both, so it cannot end up wrong. Every finger is `FW` wide and every line `LW` thick in all views; lines only run where one finger lies on another. Nails only show on the back, creases only on the palm. `wrist` is clamped to measured averages (flexion 74, extension 67, ulnar 38, radial 25 degrees). Grips take the object as `object`, drawn between thumb and fingers. `body` is its outline: the object gets darker where the hand closes round it. The hand has one fixed size: `FL` and `EL` hold the finger lengths, `finger()` and `wrapped()` build a finger from them, so a grip can bend a finger but never stretch it; choose the size of the object to fit the hand. Tools are held the right way round, with the head on the side of the thumb. Lines are thinner while the hand holds something. `body.html#hands1`, `#hands2` and `#hands3` (gripping hands) show all of it.
