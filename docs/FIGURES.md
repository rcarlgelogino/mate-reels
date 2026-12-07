# Figure system (Segment stick figures), 2026-12-06

Code: `segPerson()`, `SEGSIZE`, `STICKFACE`, `SEGPOSE` in engine/engine.js; used by every person in template `stage3d` (unless `figures: 'toon'`).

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
- The older glove-and-boot look is still available with `look.figLook: 'seg'`.

- **World:** toon-shaded (3 light steps) with dark ink lines around every object and figure (`ink: false` switches it off for a shot).

## Camera finish
- **Shot sizes** (cam3 key `shot`, measured on Ricks Clips): `wide` (place), `full` (whole figure, about 45 % of the frame height), `two` (two people), `medium` (waist up), `close` (face), `insert` (the object in the hand). Use them with `on: '<id>.head'` or `'<id>.mate'`; extra keys (`a`, `r`, `h`, `ax`) override the preset. About 40 % of the shots should be wide or full; face close-ups only for punchlines. Push-ins take about 0.25 s (`dur`), cuts every 1.5–2.5 s.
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
  - `drops`, `bubbles`, `flood` spray.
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

## Holding 3D objects
- `hold: 'mate' | 'termo' | 'both'`, `act: 'drink'`, `pour: 0..1`.
- The real 3D object sits between the figure and a second, front layer. That front layer carries the gripping hand, so the hand lies *over* the object. It is perspective-corrected, so it lines up from any camera angle.
- **mate:** in the right hand at the chest.
- **drink:** the mate is held up near the mouth.
- **termo:** in the left hand, hanging low at the side.
- **both:** mate in the right hand, termo in the left.
- **pour:** the termo tilts around the hand.

## Rules
- Figures are seen from the front or slightly from the side (cameras within about ±40°). Move the camera through the world, not around a figure.
- One figure system for all reels: no other figure styles in the daily reels (archived styles: docs/STYLES.md).
