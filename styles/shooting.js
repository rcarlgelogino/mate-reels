// Shooting script (docs/DIRECTING.md) -> spec for the engine. Every shot carries its "anim" track (positions, poses, faces, props, camera, effects),
// written together with the shot's "direction" text; this only passes it to the engine template "stage3d" (Ricks look) with the "ricks" preset.
function toSpec(script) {
  const segs = (script.segments || []).map(sg => {
    const shots = (sg.shots || []).map(sh => { if (!sh.anim) throw new Error('shot without anim track in "' + sg.text + '"'); return { tpl: 'stage3d', p: sh.anim, ...(sh.f ? { f: sh.f } : {}) }; });
    return { text: sg.text, say: sg.say, emo: sg.emo || 'neutral', shots, callouts: [] };
  });
  return { id: script.id, topic: script.topic, preset: 'ricks', ab: 'style stage3d', segments: segs, caption: script.caption, hashtags: script.hashtags };
}
const isShootingScript = j => Array.isArray(j.segments) && j.segments.some(s => Array.isArray(s.shots) && s.shots.some(x => x.direction || x.anim));
module.exports = { name: 'shooting', toSpec, isShootingScript };
