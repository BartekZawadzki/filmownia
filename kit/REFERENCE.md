# Fields

Space: metres; x to her left, y up, z to the front of a person at yaw 0. The camera of a film looks along what you give it. Angles in radians. Layers: heights of the picture, middle of the screen = 0, 0, x from -0.89 to 0.89 at 16:9, y down.

## film.json
`title`, `lang`, `w`, `h`, `fps` (24), `ss` (2 = drawn double), `shots` (order of the film), `poster` (second), `crf` (H.264, 19), `crfSmall` (AV1, 32),
`sound`: `voice` for sounds that no mouth follows (a narrator): { "02-mowi": { "file": "voice/a.wav", "at": 0.1 } or a list }; people who speak: `voice` in the shot, below, `music` "music/x.mp3", `musicVolume` (0.35), `foley` (1 = everything the cut makes itself, 0 = off), `place` "room" for the whole film or { "01-dom": "room", "*": "wind" }, `placeVolume`, `things` { "01-dom": [[second, "door", loudness, side]] }; `music` may be a score: { motif, key, mode, bpm, plan } (`film-sound`).
`joins` { "02-las": ["dissolve", 0.6] }: how the film gets into that shot (dissolve, black, white, wipe, circle) · `trailer` { picks: [[shot, from, to]], music, tall } · `thumb` second of the small picture · `people` { ola: ["plates/ola-figure.png"] }, `voices` { ola: ["voice/a.wav"] } for `series`.
Beside it: `board.json` (`film-animatic`), `film.<language>.vtt` more subtitles.

## Shot (`shots/<name>.js`)
```js
export default {
  secs: 4.2, says: 'words for the subtitles', talks: true, still: 'why nothing moves (only then)',
  tall: { x, y, zoom },   // camera of the upright version only, or t => ({ … })
  ready: async () => ({ line: await (await fetch('/film/voice/a.json')).json() }),   // loaded once
  draw(time, data) { return { back: '#000000', camera: { x, y, zoom }, layers: [/* far to near */], film: { glow, grain, vignette, fade, flash, split, weave, tone: [1,1,1] } }; }
}
```
### Somebody speaks with a real voice
`voice/a.wav` → `node film.mjs voice <film>` → write the words into `text` of `voice/a.json`. One constant says where the file begins, so sound and mouth cannot part:
```js
const V = { file: 'voice/a.wav', at: .5 };   // the voice begins half a second into the shot
export default { secs: 4.4 /* at + length of the voice + about 0.4 */, voice: V, says: 'Words for the subtitles.', talks: true,
  ready: async () => { const line = await (await fetch('/film/voice/a.json')).json(); return { act: perform({ line: { ...line, at: V.at }, mood: [[0, 'calm']] }) }; },
  draw(time, { act }) { const t = held(time), face = act(t); /* … */ } };
```
Subtitles come from `says`, a sentence at a time while the voice runs. Your own `film.vtt` beside `film.json` wins.

## Layers
**Picture**: `pic` (a function that paints on a canvas, with `.size`, or '/film/plates/x.webp'), `at` [x, y, w, h], `depth` (how much the camera moves it, 1 = with the figures), `alpha`, `tint` [r, g, b], `map` '/film/plates/x-map.png' with `wind` (green) and `shift` [x, y] (red = near).
`crisp: true` = twice the size with clean line edges, `soft` = out of focus in thousandths of the height (1 to 4), `light` { x, y, reach, power, colour } warm or cold light from a point of the picture (with `map` it knows near from far), `fire` [x, y, w, h] = only the yellow of that box burns, `flames` how strongly.
`fixed: true` = glued to the screen, the camera does not touch it (words). `bones` [{ x, y, r, turn }] = a limb cut out of a plate, root first, at most 4 (from `arm`). A width or height under 0 in `at` turns the picture over.
**Air**: `{ air: 'dust' | 'ember' | 'snow' | 'steam', at, many, size, speed, alpha, colour, glow, edge, depth }`.
**Camera** `rest` { x, y, zoom }: where all layers lie exactly as painted. Without it a layer with `depth` under 1 stands beside its place.
**Cut a plate**: `plates/x.split.json` { outline: [[x, y], …], glass: [{ box: [x, y, w, h], like: [r, g, b], within, speck }], wipe: [[x, y, w, h]] } → `film.mjs split <film> plates/x.webp` → `x-figure.png`, `x-back.png`. glass = panes become holes, painted flakes in them go too; wipe = painted steam or smoke taken off the place.
**Living plate**: a picture with `rig` and `face`, and `sway: [how far, …]` for what hangs:
`rig.mouth` { left [x, y], right [x, y], chin, open 0.75, smile 60, dark, teeth, tongue } · `rig.eyes` [{ x, y, w, h, brow, at, skin }] twice, the eye on the left of the picture first · `rig.head` [x, y of the neck, radius] · `rig.cut` true when the plate was split · `rig.lash` height of the painted lashes in half eyes (0.3 to 0.42) · `rig.look` how far the iris goes (0.8) · `rig.sway` [{ x, y, len, wide }] twice at most, root of what hangs · mouth also: `curve`, `line` (0.0024 to 0.0032) · `skin` = '#hex' or [x, y] of clean skin on the plate (deep-set, shaded eyes: a '#hex' as dark as the painted shadow above the eye) · `turn`, `nod` 1, `near` 0.16, `breath` 0.006. Points in 0 to 1 of the picture; w, h, chin, brow, radius in heights of it; `at` = how open the painted eye is (0.8).
**Actor**: `who` (from cast.js), `pose`, `camera` { from, to, lens (degrees), roll }, `light` { from, tint, rimFrom, rim 0 to 1, shade }, `line` { width, alpha, depth, slope }.

## Pose
`at` [x, 0, z], `yaw`, `hips` (height: 0.96 standing, 0.9 walking, 0.85 running), `sway`, `lean`, `bend`, `hipYaw`, `hipRoll`, `chestYaw`, `chestRoll`, `headYaw`, `headPitch`, `headRoll`, `face` (from `perform`), `wind` [x, y, z] metres at the tips of the hair, `drag` way of the scarf and the back of the coat, `time`.
`footL`, `footR` { p, a (toe down +), yaw, down } from `gait`.
`handL`, `handR`: hanging { swing, elbow, out, curl } or with a goal { p, dir, palm, curl, point, pole (where the elbow goes) }.

## Person (`cast.js`)
`colours`: [light, shade] for skin, hair, coat, trousers, white, iris, line, blush, mouth, rim, scarf, boots, shirt, metal.
`face` (1 = as built): eye, wide, jaw, chin, cheek, brow, nose, tip, neck, lash, crease, browWeight. `hair`: locks [radius at the root, at the tip, points…] in the space of the head. `cap` more hair volume [[centre, radii]…]. `tall`, `broad`, `scarf`, `skirt` (length), `coat: false` = shirt, `trim: 0` = no belt and buttons.

## Acting (`engine/act.js`)
`perform({ line, mood: [[0, 'fear'], [1.5, 'grief']], look: [[0, x, y]], head: [[0, [yaw, pitch, roll]]], seed, blinks, listen })` → `face(t)`. `look` -1 to 1 inside the eye. `line` = { text, secs, env, hz, marks }.
`gait({ stride, secs, duty, lift, hips, bob, lean, swing, elbow, twist, start, stop })` → `g(t)`; it walks along its own line from `start` metres and stands still at `stop`. `legs(g, { from: [x, z], yaw })` turns it any way and gives `at`, `yaw`, `hips`, both feet and arms: `pose = { ...legs(walk(t), { from: [-1.5, 0], yaw: 1.2 }), face }`. `g.go` falls from 1 to 0 while the person stops: use it to begin the next gesture. `held(t)` = the time of the drawing. `math.js`: keys, ease, mix, rnd, turn, mv, add.

## Heads, limbs (`engine/puppet.js`)
`turnaround({ views: [{ yaw, pic, crisp, rig, dx, dy, scale }], yaw: [[time of arrival, yaw]], soft 0.15, secs 0.34 })` → `head(t, face, more)` a layer. Heads are laid over one another by `rig.head` [x, y of the neck, size].
`arm({ joints: [[x, y, r]…], aspect, bend, limit })` → `to([x, y], { wrist, carry: { x, y, turn } })`, `turns([shoulder, elbow, wrist])`, `at(bones, [x, y])`, `rest`, `reach`. `film.mjs parts` writes `plates/x.parts.js`: `arm({ ...P.arm })`.
`path([[t, [x, y]]…], { arc, back, over })` → place of the hand · `drag(path, t)` → bend of the wrist.

## Blows, crowds, animals, water (`engine/action.js`)
`impact([{ t, hold, power, way }])` → `time(t)`, `camera(t, base)`, `flash(t)`, `squash(t)` · `burst({ colour, many, hole })` → `(x, y, size 2.4 = beyond the frame, alpha)` · `crowd({ pics: [{ pic, aspect, foot }], many, x, y, size, haze, seed })` → `(t, { cheer })` layers · `mirror(layer, line, { waves, tint, alpha, flat })` · `gaitOf4(kind, { secs, swing, way })` → `{ legs, speed, bob, pitch }`.

## Words (`engine/titles.js`)
`title({ text, from, to, at, size, family, weight, colour, line, shadow, how, align, spacing })` → `t => layers` · `band({ at, colour, power })` · `await font(name, '/film/fonts/x.woff2')` · `readSecs(text)`. Make titles outside of `draw`.
