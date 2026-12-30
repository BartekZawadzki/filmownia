---
name: film-puppet
description: 'Arms, hands and bodies of painted plates that move - cutting an arm off a figure, joints with round ends, a hand that is sent to a place and gets there, waving, pointing, lifting a cup, shrugging, a gesture that starts before its word, and animals cut into parts. Use when a painted person stands like a photograph below the neck, must point, wave, take, drink, knock or shrug, or when a bent arm looks like rubber. Triggers - cut-out animation, puppet, inverse kinematics, gesture, arm rig. Polish - ręce, dłonie, gest, macha, wskazuje, pije, podnosi kubek, wzrusza ramionami, wycinanka, ręka jak z gumy, postać stoi jak zdjęcie.'
---

# film-puppet: one arm is enough

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

A talking plate with a still body holds for about 4 seconds. One forearm that moves at the right word makes a person of it. Cut as little as the gesture needs.

## Which cut
| Gesture | Cut | Joints |
|---|---|---|
| wave, "no", beat of the talk | forearm with the hand | elbow, wrist |
| point, reach, lift, knock, hand to the heart | whole arm | shoulder, elbow, wrist |
| shrug, laugh, sob | nothing: two moves of the whole figure (`at` up 0.8 %, down) and the head against it | none |
| lean to somebody | arm with `carry` at the hip, body turned by the same number | hip |
| another shape of the hand (fist, open, holding) | a second painted hand, changed on the fastest drawing | the same |
Order the plate for it: **the arm away from the body, with ground between them**, sleeve that ends at a seam. An arm crossed over the chest costs an hour and shows; order it again.

## Cutting
1. The figure first: `film.mjs split` or `key`.
2. `film.mjs grid`, then `plates/x.parts.json`: `{ "arm": { "outline": [[x, y], …], "joints": [[x, y, r], …] } }`. Outline within 1.5 % of the edge, about 15 to 25 points. Joint = the middle of the hinge, `r` = **half the width of the limb there, in heights of the picture**.
3. Where the body goes on behind the arm (chest, hip) add `under`: that part of the hole is filled with its own colours. Nothing that will be seen in the open: a filled hole is a guess.
4. `film.mjs parts <film> plates/x.webp` → `x-arm.png`, `x-body.png`, `x.parts.js`. Look at both on magenta: no crumbs of fingers on the body.

## Moving
```js
import { arm, path, drag } from '/kit/engine/puppet.js'; import P from '/film/plates/x.parts.js';
const A = arm({ ...P.arm }), way = path([[0, A.rest], [1.2, [.62, .41]], [2.6, A.rest]]);
// in draw: { pic: '/film/plates/x-arm.png', crisp: true, bones: A.to(way(t), { wrist: drag(way, t) }) }, then the body
```
- **Order of layers hides the joint.** Arm behind the body when a sleeve covers the hinge (wave from the elbow); in front when it passes the chest.
- `to` sends the wrist to a place on the plate, `turns` sets angles by hand, `at(bones, point)` tells where a point of the hand is now: there goes the cup, the letter, the lamp.
- `path` does what a hand does: back a little (0.12 s), an arc, a little too far, rest, breath in the hold. A straight way at one speed is a crane.
- The wrist is late: `drag`. It bends over its length, at most 45 degrees; `stiff: true` in `arm` makes it a hinge like the elbow. Fingers are later, so a hand that waves bends against the way of the arm.
- A gesture begins 0.2 s before its word, stands to the end of the thought (at least 0.5 s) and goes back slower than it came. One a sentence.
- The body answers: the shoulder of the arm 0.3 to 0.5 % up, the head 1 to 2 degrees to the other side.
- Turn at most 60 degrees from where it was painted: light and folds stay as they were. Further = another plate.

- **An arm that comes in from below the picture**: move the whole layer (`at`, or `carry` of the shoulder) up along a `path` and let the elbow open by itself; do not send the wrist down, the arm folds sideways.
- The demo plate is a bust without arms: to try this chapter take a plate of your own with a free arm.

## Animals
Cut four legs in two pieces each, body, head, tail. `gaitOf4('walk' | 'trot' | 'gallop')` in `engine/action.js` gives the turns, the bob and the **speed**: move the body exactly `speed` x length of the leg a second, or the paws skate. See `film-action`.

## What you see, what to mend
| See | Mend |
|---|---|
| a gap or a step at the elbow | `r` too small, or the hinge is not in the middle of the limb |
| a ball sticks out of the sleeve | `r` too large; or put the arm behind the body |
| rubber | the outline took cloth of the body with it |
| the hand does not get there | goal further than `A.reach`: lean the body (`carry`) |
| the elbow goes to the wrong side | `bend: 1` or `-1` |
| a ghost of the hand stays on the wall | the wall came from `split` with a loose outline: `wipe` a box there |

## Done when
`check` is green in **snap** (no joint over 43 degrees in one drawing) and held; five stills cropped to the arm at double size were looked at; the shot without sound still says what the person means.
