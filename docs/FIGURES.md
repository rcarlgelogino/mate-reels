# Figure system (Ricks look), 2026-12-07

Code: `segPerson()`, `SEGSIZE`, `STICKFACE`, `SEGHAND` in engine/engine.js; every person in template `stage3d` is drawn this way (there is no other figure type).
Check any change with the lab: `node scripts/lab.js [outDir] [--video]` (fixed test reel: poses, grips, pour, drink, faces, effects, walking).

## Scale: one system for everyone
- Every figure stands on a plane of the same height, **2.3 m = 1024 canvas px (445 px per metre)**. Each figure is drawn at its real height, so the sizes always match each other and the 3D world.
- For reference in the world: door 2.1 m, kitchen counter 0.9 m, table 0.75 m, mate 0.19 m, termo about 0.3 m.
- Choose the size with `look.size`:

| size | height | proportions |
|---|---|---|
| man (default) | 1.65 m | — |
| woman | 1.58 m | narrower body |
| old | 1.55 m | shorter legs |
| oldwoman | 1.50 m | shorter legs, narrower |
| teen | 1.50 m | slimmer |
| tall | 1.85 m | long legs |
| big | 1.72 m | wide body |
| kid | 1.10 m | short legs and body, slightly bigger head |
| small | 0.85 m | toddler |

- `look.height` (metres) overrides the height of the class. Old scripts with key `s` under 400 automatically become kid (or small under 300).
- Camera: a head close-up needs r about 1.6–2.8 (`on: '<id>.head'`); a full figure needs r about 3–4; a group of 5–9 needs r 5–7.

## Look (`SEG_LOOK = 'rk'`, built 2026-12-06 after the Ricks Clips Shorts)
- **Head:** a big pure-white egg-shaped head (wider on top, rounder towards the chin) that sits directly on the body (no neck). The outline is one brush stroke that swells smoothly, thin on top and heavy on the lower sides, with no jumps. A very soft, cool lilac shade on the far rim gives a little roundness. Hair (`short`, `curly`, `bun`, `ponytail`, `none`) or a hat (`boina`, `sombrero`). Extras: `mustache`, `glasses`.
- **Face:** solid black oval eyes (no whites). Brows appear only for strong feelings (angry, worried, shocked, sly). There are no cheeks and no nose. Open smiles are a dark D shape with a white row of teeth.
- **Body:** an egg shape (narrower at the top) in the shirt colour (`shirt`), with cel shading, `pants` at the bottom, a belt, and optional `zip`, `cardigan`, `dress`, `apron`, `scarf`, `tshirt` + `print`. The costume tells the role.
- **Arms:** black noodle arms with black ball hands. A pointing hand has a short finger stroke.
- **Legs and feet:** black noodle legs with small black feet.
- **Material:** a matte card (no shine), slightly self-lit (emissive 0.3). Bloom only catches real highlights (lava, sparks), never the white heads, so black stays black.

- **World:** toon-shaded (3 light steps) with dark ink lines around every object and figure (`ink: false` switches it off for a shot).

## Camera finish
- **Shot sizes** (cam3 key `shot`, measured on Ricks Clips): `wide` (place), `full` (whole figure, about 45 % of the frame height), `two` (two people), `medium` (waist up), `close` (face), `insert` (the object in the hand), `low` (low hero angle, the figure towers), `ground` (camera on the ground, following an object).
- **Ricks camera grammar:** establishing shots from 2–3 m high with figures at 10–15 % of the frame height; low hero angles for power (a king, a decision); ground-level follows of objects; interiors at eye or chest height with figures at 40–50 %; over-the-shoulder shots with the near figure soft in the foreground. Hold a cam key before a push (`{u:0.6, same as u:0}`) so the move starts on cue. Use them with `on: '<id>.head'` or `'<id>.mate'`; extra keys (`a`, `r`, `h`, `ax`) override the preset. About 40 % of the shots should be wide or full; face close-ups only for punchlines. Push-ins take about 0.25 s (`dur`), cuts every 1.5–2.5 s.
- **Depth of field** on every story camera (`cam3`): the background goes soft. Use `dof: 0` to switch it off for a shot.
- **Motion blur** like a real shutter, only when the camera moves fast (whip pans, quick swings). Still shots render at the same speed as before. It is skipped on the GitHub software renderer.

## Effects (`fx`), after Ricks Clips (Storm Oil, Pirate Cannonballs, Samurai, read 2026-12-07)
Three kinds, never mixed up:
- **Solid things are toon with ink lines:** `puff` (cartoon smoke cloud: opaque white bubbly clouds with grey cel shade; they pop in with a squash, drift and shrink away, never fade; options `size`, `n`, `spread`, `rise`, `dir`, `color`) and `burst` / `debris` (splinters, leaves, wall pieces).
- **Light and liquid are soft, glossy and glowing, with no ink line:**
  - `fire`: solid cel flame tongues with an additive glow and a flickering light; options `size`, `light` (0 = no light).
  - `sparks`: tiny glowing dots in ballistic arcs; options `n`, `speed`, `rate`, `size`, `color`.
  - `smoke`: soft dark smoke above a fire; options `size`, `rate`, `drift`, `color`.
  - `stream`: a glossy liquid (with `glow` for lava).
  - `bubbles`: small glossy bubbles (clear inside, light rim, white glint) rising from the anchor; options `n`, `size` (m, default 0.018), `spread`, `rise`, `speed`. `bigbubble`: one big one.
  - `drops`, `flood` spray.
  - `sparkle`: a four-point glint; `size` (m, default 0.25 is for wide shots; use 0.06–0.08 on an insert).
- **Comic marks on a figure stay flat 2D:** `sweat` (an outlined light-blue drop at the temple), tears, steam, the rage vein (faces).
- Sprites and soft effects are left out of the ambient-occlusion pass (no dark squares behind them).

## Faces (`face`)
smile, happy, laugh, proud, sly, surprised, shock, scream, scared, worried, confused, sad, cry (tears), bored, annoyed, angry, rage (red face + vein),
determined, disgusted, sip, sleepy (zzz), dead (X eyes), dizzy (spiral eyes), love (heart eyes), starstruck (star eyes), derp.
- Eyes blink by themselves every ~3.4 s.
- shock, scream and scared add a sweat drop.
- Old names are mapped: suck→sip, outraged→rage, crazy→derp, neutral→smile, muerto→dead.

## Poses and movement
- **Poses** (`pose`): idle, point, shrug, wave, hip, mate, both, arms_up, facepalm, think, drink, termo, pour, give, walk. When no pose is given, it follows from `hold`, `act` and `pour`. `talk: true` adds beat gestures with open hands and a nodding head.
- **Human arms (table `SEGHAND`):** every pose says where the hands are, on body landmarks (shoulder, hip, mouth, eye, chin, or hanging relaxed). Shoulder and elbow come from 2-bone inverse kinematics with human limits: the elbow bends at most 145°, never overstretches, never cuts across the chest, and takes the lower (relaxed, gravity) position. An arm raised towards the camera is drawn foreshortened.
- **Intended-use grips:** the gourd is cupped in the palm from the lower outer side at sternum height, close to the body. Drinking brings it up so the bombilla is at the lips, and the head tips back. The termo hangs at the side on a relaxed arm. Pouring keeps the gourd low in front and lifts the termo over it; **the termo tilts only once the hand has arrived** over the gourd.
- **Human movement between poses:** hands travel on a slight arc with a minimum-jerk speed profile (smooth start and stop, like real reaching). The time depends on the distance (0.2–0.5 s). The hand shape changes halfway.
- **Idle life:** the hands sway slightly with the breath. Holding hands move less.
- **Walking** (`walk: true` or `pose: 'walk'`): the figure faces the camera, the legs lift in turn with the knee out, quick steps, a small sway. Another pose can be combined with walking (for example holding the mate).
- **Fallen:** `lean: 1.5`. **Jumping:** `jump: <height>`.

## Holding things: real 3D objects in the hand (as in Ricks Clips)
- `hold: 'mate' | 'termo' | 'both'`, `act: 'drink'`, `pour: 0..1`, `mateEmpty`, `mateNoBomb`, `mateGlow`, `termoColor` (or `look.termo`).
- Mate and termo are **real 3D objects** (toon, ink lines), placed exactly at the hand point of the figure card, their back touching the card. The ball hand over the grip is a small black 3D ball in front of the object, so the hand sits on the object from any camera, also while walking. Never replace them with drawn objects (user, 2026-12-07: "3D objects were wanted, like Ricks style").
- **mate:** cupped in the right hand from the lower outer side, in front of the chest. A held gourd never hangs: whatever the pose, a resting right hand that holds it goes to the chest.
- **drink:** the gourd comes up and the bombilla tip reaches the lips; the head tips back.
- **termo:** in the left hand, hanging at the side, gripped a little below the middle; a label band, never dots (dots read as hands).
- **pour:** the termo hand comes up over the gourd and the termo turns around the hand, **only once the hand has arrived**.
- **Picking up:** when a hold starts, the thing pops into the hand (0.18 s, small overshoot).
- Anchors for effects and cameras: `<id>.mate` (rim of the gourd), `<id>.spout`, `<id>.L`, `<id>.R`, `<id>.head`, `<id>.mouth`. A world point is `[x, y, z]` in metres.

## Rules
- Figures are seen from the front or slightly from the side (cameras within about ±40°). Move the camera through the world, not around a figure.
- One figure system for all reels: no other figure styles in the daily reels (archived styles: docs/STYLES.md).

## History kit (2026-12-07, for history reels like Ricks Clips)
- **Worlds:** `mision` (Jesuit mission: red earth, sandstone church with niches and statues, bell tower, white arcades with tile roofs, yerba rows with fences, sacks, barrels, ox cart, well, palms, flowers, hills; agent `ak` 0..1 = the jungle eats the rows), `invernadero` (1890s iron-and-glass greenhouse: shelves of pots, hanging baskets, palms, desk with books and lamp, stove), `palacio` (royal court: damask walls, portraits, windows with curtains, columns, banners, throne under a canopy, chandeliers, armour, chequered marble, carpet).
- **Props** (`props:[{id, kind, keys:[{u, px, py, pz, s3, at, ...}]}]`, world placement in metres, `s3` scale): bird (`xray`, `soft` 0..1, `peck`, `fly`), seed, seeds, pot (`grow` 0..1), magnifier, chest (`text`), scroll (`text`, `|` = new line), hammer, machete, caca, cookpot, sign (`text`, `w`, `wall`, `bg`, `fg`).
- **Costumes:** hats `jesuit`, `bombin`, `crown` (plus `boina`, `sombrero`), `collar`, `dress` (a long robe when it equals the shirt).
- Sets must be **full**: textured walls and ground, clutter on every edge, something in the far background. An empty plane reads as unfinished.

