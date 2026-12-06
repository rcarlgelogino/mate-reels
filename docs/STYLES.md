# Styles (2026-12-06)

## Active: "Segment" — stick figures in detailed 3D worlds
Learned from @segmentzerostories (38 reels watched, the December look): 2D figures with a tall rounded body, a thick dark outline and clothing details,
a round white head with a small face, hat or hair, **sleeves in the clothing colour** with a cuff and **mitten gloves** (white by default, thumb out: fist, point, open, grip), **thin dark stick legs** and **front-view ankle boots** (round, coloured, no laces; like the People cards in reel DgfTRs4uOJa),
standing in rich 3D worlds. Poses snap quickly from one to the next; walking faces the camera: the legs lift in turn (knee out), quick steps, a small sway, arms nearly still.

Rules:
- Figures are always seen from the front or slightly from the side (they turn to the camera); never profile, never from behind. Move the camera through the world, not around a figure.
- Objects the figures hold are real 3D objects (mate, termo) placed in the figure's hand (`hold: 'mate' | 'termo' | 'both'`, `act: 'drink'`, `pour`).
- Poses: `pose: idle | point | shrug | wave | hip | mate | both | arms_up | facepalm | think | drink | termo | pour | walk`; otherwise they follow from `hold` / `act` / arm targets.
- Faces: smile, happy, laugh, surprised, shock, scared, sly, proud, bored, annoyed, angry, sad, worried, sip (other names are mapped to the nearest one).
- Code: `segPerson()` in engine/engine.js; every person in the 3D stage (template `stage3d`) is drawn this way. Worlds: casita, cocina (Barrio Mate place 1, very detailed but slow to render without a GPU), patio, represa, yerbal, mapa, cancha.

## Archived (kept in the code, not used by the daily runs)
| style | what it was | how to use it again |
|---|---|---|
| flat2d | flat 2D explainer reels (`T.flat`) | `--style flat2d` in scripts/make.js; daily.js slots |
| pixel8 | pixel art reels (`T.pix`) | `--style pixel8`; daily.js slots |
| toy3d / build3d toons | 3D ball-hand toy figures (`makeToon`) | add `figures: 'toon'` to a stage3d shot |
| stage2d | the 2D shooting-script stage (`T.stage`) | shooting scripts with `--style flat2d` |
| bean | 2D bean-shaped sticker figures | `look.style: 'bean'` |
| 3D A/B version | daily 3D copy of a 2D reel (scripts/ab3d.js) | daily-reels manual run with `ab3d: true` |

Daily runs since 2026-12-06: only the two "¿Sabías que…?" reels (Claude writer routine → stage3d with the Segment figures). The normal reel is paused until it can be made in the Segment style.
