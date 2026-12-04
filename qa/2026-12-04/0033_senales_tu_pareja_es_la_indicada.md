# Visual analysis: 0033_senales_tu_pareja_es_la_indicada

style pixel8 · duration 44.067s · loudness -12.2 LUFS, peak -0.9 dBFS · voice gemini · vision gemini-3.8-flash

The pixel-art characters and color palette are consistent and charming throughout the reel. However, several key narrative actions (cebar, wiping the straw on a shirt, returning a cold mate) lack the required props and animations, leaving characters merely standing or idling.

## Scores
visual_logic 5/10 · graphics 7/10 · overall 6/10

## Visual logic
**clean**
- Shot 0 establishes the couple and mate gourd clearly with pixel-art styling.
- Shot 3 and 15 show the girl properly holding the mate gourd up to drink.
- Shot 5 and 6 feature the girl holding the thermos flask upright.
**unclean**
- Shot 2: The line mentions 'tu novia te deja cebar', but neither mate nor thermos is shown, and frame 7 splits the characters across opposite borders.
- Shot 9: The spoken line warns against cleaning the straw with the shirt ('si limpia la bombilla con la remera'), but the girl simply raises an empty hand with no straw or cleaning motion.
- Shot 14: 'Y si te devuelve el mate frío' has no mate present; the gourd disappeared completely from the previous shot.
- Shot 20: Both characters disappear entirely, leaving only an empty room behind the poll interface.

## Graphics
**clean**
- Faithful retro 8-bit aesthetic with crisp outlines, unified palette, and clear pixel font captions.
- Facial expressions (hearts, squinting, questioning) effectively convey emotion within pixel constraints.
**unclean**
- Shot 2: Both figures are harshly clipped by left and right frame borders in frame 7.
- Shot 6: Figure on the left edge is clipped awkwardly in frame 19.
- Shot 11: Boy and girl are cut off at the frame boundaries in frame 34.

## Issues
- [high] match shot 9: The line specifically highlights wiping the bombilla on the t-shirt, but the girl holds no bombilla and makes an unrelated waving gesture. → Draw a pixel bombilla held in hand rubbing against the shirt front.
- [medium] people shot 2: Frame 7 clips both figures halfway across the left and right screen edges before cutting to the girl. → Center the pair within the 9:16 safe area rather than placing them outside camera bounds.
- [medium] match shot 2: Voiceover discusses cebar worse than the partner, but neither character holds a mate or pours water. → Show the boy holding a tilted thermos pouring clumsy water droplets into a mate.
- [medium] objects shot 14: The mate from shot 13 vanishes; the scene just zooms in on the girl standing empty-handed. → Keep the mate in hand or extend an arm handing the cold mate across to the boy.
- [low] scene shot 20: Characters vanish behind the poll UI, leaving an empty barren background. → Keep the couple standing side-by-side behind or above the poll card.

## Visual learnings for the next run
- DO (match): Whenever a specific physical gesture is stated in the script (wiping a straw, pouring water, handing an object), draw the specific prop in the hand performing that exact action.
- AVOID (people): Avoid placing dual characters near the outer horizontal margins of the 9:16 frame where camera cuts cause severe edge clipping.
