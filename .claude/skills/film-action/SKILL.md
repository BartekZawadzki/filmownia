---
name: film-action
description: 'Hard shots of animated films - blows and falls with a stopped moment and a knocked camera, chases, crowds that do not look copied, animals that walk, trot and gallop without skating, water, reflections and splashes. Says which of them the kit can do, which need another way of telling, and how to cut them. Use for fights, impacts, storms, armies, markets, horses, dogs, birds, rivers, sea. Triggers - fight, impact, hit stop, crowd, quadruped, gallop, water, reflection. Polish - walka, cios, upadek, pościg, tłum, wojsko, zwierzęta, koń, pies, ptaki, woda, morze, rzeka, burza, odbicie.'
---

# film-action: show the cause, the answer and one drawing between

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

## First: must it be seen?
A blow is raised arm, one drawing of contact, the face of the one who was hit. A crowd is one wide shot and three faces. A wreck is a wave, a hand, a floating cap in the morning. Take the whole thing only when the way it happens IS the story.

## A blow
```js
import { impact, burst } from '/kit/engine/action.js';
const hit = impact([{ t: 1.4, hold: .13, power: 1, way: [1, .2] }]), rays = burst({});
draw(time) { const t = hit.time(time); return { camera: hit.camera(time, { zoom: 1.05 }), layers: [ /* figures at t */, ...(time >= 1.4 && time < 1.5 ? [rays(.1, -.05)] : [])], film: { flash: hit.flash(time) } }; }
```
1. Wind-up 0.25 to 0.5 s, against the way of the blow, slow. 2. The way itself: one or two drawings. 3. Contact: the film stands 0.08 to 0.15 s (`hold`), rays for one drawing, camera knocked the way of the blow. 4. The answer: the hit one goes, hair and cloth later. 5. 0.5 s of nothing.
- The biggest blow gets the longest stop, and only one in a scene gets everything.
- Speaking lines are made at `time`, not at `t`: a stop must not pull the voice.
- **Never more than 3 flashes in a second, and never a whole red screen**: it can hurt people with epilepsy.
- Sound: `whoosh` 0.1 s before, `hit` and `thud` on it, the place down to a third for a second after it.
- Fights are cut on the way: the arm starts wide and lands close. The same side of the line all the time.

## Falls and chases
Fall: the head is the last to know; knees, hip, shoulder; dust; cut to a listener before the body lies still. Chase: one goes left to right in every shot, the hunter the same way; the distance between them is the story and shrinks from shot to shot; three sizes, never two profiles in a row.

## Many
`crowd({ pics, many, y: [far, near], size: [far, near] })` gives layers for `t`; `{ cheer: 0..1 }` lets them jump.
- At least three different cut figures, better six, painted from the same height of eye. Feet or hems must end inside the picture or behind the next row.
- 20 to 30 people stand for a thousand when the row behind goes out of the frame. Three in front that really act (`perform`) carry all the others.
- An army is feet, a flag and one frightened face.

## Animals
Cut from a side plate (`film-puppet`): legs in two pieces, body, head, tail.
`gaitOf4(kind)(t)` → `legs.LH / RH / LF / RF` [hip, knee] for `turns`, `bob`, `pitch`, `speed`.
- **Way of the body = speed x length of the leg, a second.** Everything else skates. Walk: four beats; trot: two and two crosswise; gallop: all four in the air once a round.
- The far legs are darker (`tint` 0.75) and 1 % higher.
- Ears and tail say the mood: ears back, tail in = fear. A blink and one ear make a standing animal live.
- Birds: `depth` under 1, three wing drawings (up, middle, down), glide twice as long as beating. Far ones only as strokes.

## Water
- `mirror(layer, line)` = what stands above the water, upside down, darker, shaken. It takes ONE layer: sky and land each need their own. Order: sky, `mirror(sky, line)`, `mirror(land, line)`, land, dark strip for the bank over the seam. **The land must end at `line`** (cut plate, or `at`), else its lower half hides the water: `const land = { pic: '/film/plates/wies.png', at: [-.89, -.5, 1.78, .62] }` ends at .12, so `mirror(land, .12, { waves: 1.2 })`.
- `waves` 0.6 a pond, 1.6 a river, 3 wind. In the distance water is a band of light, not waves.
- Things in it: a figure cut at the water by the bank strip, two rings of light, slow bob.
- A splash: `air: 'steam'` in white for 0.4 s, eight painted drops on arcs, `splash` in the sound. Drops fall: 0.5 s and gone.
- Storm: camera rolls 1 to 2 degrees with the wave (0.13 a second), rain in two `air` layers, light only from flashes.
- Water that flows round a body, or close waves: a generated clip without people of 2 to 3 s, or do not show it.

## Done when
`check` green (snap, held, slide); `node kit/lib/motion.mjs` PASS on this computer; flashes counted; the shot is clear in a sheet of six drawings without any words.
