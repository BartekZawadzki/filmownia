---
name: film-turnaround
description: 'Heads that turn further than one painted plate allows - three plates of the same person (front, three-quarter, profile), how they are ordered, laid over one another by neck and size, and how a head passes from one to the next behind a blink. Use when somebody must look aside, turn away, look back, talk to a person beside them, or when a turned plate shears and bends like paper. Triggers - turnaround, head turn, three-quarter view, profile, look over the shoulder. Polish - obrót głowy, odwraca się, profil, trzy czwarte, plansza się wygina, spojrzenie przez ramię.'
---

# film-turnaround: three plates, one head

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

One plate turns about 8 degrees (0.15). Beyond that the far cheek stretches and the nose slides over it. A real turn is three drawings of the same person and a fast way between them.

## Do we need it?
| The shot | Road |
|---|---|
| a glance, up to 8 degrees | one plate: eyes first, then `head` |
| looks at somebody beside them and back | front + three-quarter |
| turns away, leaves, listens at a door | front + three-quarter + profile |
| turns slowly through the whole circle in close-up | the actor from code, or another shot: no plate does this well |
| the turn is not the point | cut: before it, after it, a listener between them |

## The plates
1. Order all three in ONE generation or from one sheet (`film-plates`): same light, same height of the eyes, same clothes, shut mouth, open eyes, one flat ground. Yaw 0, 0.7 to 0.8 and 1.3 to 1.5. The other side is a mirror only when nothing on the person is one-sided (parting, scar, satchel).
2. `film.mjs key` each, then `marks` for the front and the three-quarter. Add `"yaw": 0.75` to the rig of a turned plate: widths are then compared as they really are. A profile has one eye and a mouth at the edge: write its rig by hand from `grid`.
3. `film.mjs alike`: skin, hair and dress must stay within the limits. Red here is red in the film: order the plate again, do not hope.
4. `rig.head` is the hinge: the hollow of the neck and the size of the head, **the same place of the body on every plate** and the same measure (crown to chin). When the head jumps at the change, this number is wrong, not the code. `dx`, `dy`, `scale` of a view mend the rest.

## The turn
```js
import { turnaround } from '/kit/engine/puppet.js';
const head = turnaround({ views: [{ yaw: 0, pic: '/film/plates/a-figure.png', crisp: true, rig: A }, { yaw: .75, pic: '/film/plates/b-figure.png', crisp: true, rig: B }], yaw: [[0, 0], [1.1, .75], [3, 0]] });
// in draw: layers: [place, head(t, act(t))]
```
- `yaw: [[time of arrival, yaw], …]`. The turn takes 0.35 to 0.5 s and ENDS at its time.
- The eyes leave first: a `look` 0.15 s before the turn starts. After it the chin settles by itself.
- The plate changes behind shut lids, in the middle of the way. Two or three drawings of shut eyes read as the turn itself. Never a dissolve between two heads: for 0.2 s there are four eyes.
- A turn away is slower (sorrow, thought) or faster (fright) than the turn back, never the same.
- No m, b, p or stressed word on the change: turn between two sentences.
- Shoulders come too, on the plate: a head at 0.75 over a chest at 0 looks broken. Draw the turned plates with the chest at half of the yaw.

## What you see, what to mend
| See | Mend |
|---|---|
| the head jumps up or grows | `rig.head` of the two plates is not the same place |
| another person after the turn | `alike`; usually hair or skin under other light |
| iris under a shut lid | the eye mark must hold the whole white (`marks`, look at the green ring) |
| it flips like a card | the turn lies on one drawing: give it 0.35 s, `soft` 0.15 |
| body still, head turned | plate with the wrong chest |

## Done when
`check` is green in **swap** (no change of plate with open eyes), lids and head; the drawing before and the one after the change were laid over each other: neck and crown within 1 % of the height; the turn was watched at speed without sound.
