---
name: film-animatic
description: 'The whole film as standing pictures with real voices and real lengths, before anything is animated - board.json, a line for every shot, a lint for rhythm, sizes and lines that do not fit, and a film to watch with a stranger. Use after the script and before the first bake, when an episode drags or races, when shots are thrown away after they were made, or to plan a rebuild. Triggers - animatic, storyboard, board, shot list, pacing. Polish - szkic filmu, animatik, scenorys, storyboard, tempo, dłuży się, za szybko, plan ujęć.'
---

# film-animatic: throw shots away while they cost nothing

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

A finished close-up costs an hour, a line in a board one minute. What is boring as standing pictures with voices will be boring when it moves.

## Order
1. Script → lines. Record or make the voices roughly, even with your own voice: length is what matters now.
2. `board.json` beside `film.json`, one object a shot:
```json
{ "shot": "03-zart", "pic": "plates/jagna.webp", "size": "close", "secs": 2.9, "move": "in", "focus": [0.5, 0.3], "says": "…", "voice": "voice/siwizna.m4a", "note": "she laughs at him: first warmth" }
```
`size` wide, medium, close, detail · `move` hold, in, out, left, right, up, down · `focus` the point the size closes in on · `pic` a plate, a photo of a sketch, or nothing · `note` **what is new here**.
3. `film.mjs animatic <film>` → `bake/animatic/film.mp4` in under a minute, and BOARD PASS or FAIL.
4. Watch it with a person who does not know the story. They say what happened. Where they are wrong, the board is wrong.
5. Change it until it holds. Only then plates are finished and shots are written. A shot that exists in `shots/` under the same name takes the place of its picture, so the board grows into the film.

## What the lint holds you to
| Rule | Limit |
|---|---|
| a line fits into its shot | length of the voice + 0.3 s; without a voice 12.5 letters a second and the pauses |
| sizes change | never three the same in a row |
| the next picture is another picture | same plate and same size side by side = a jump |
| shots are not a clock | spread of the lengths at least 22 % |
| nobody talks all the time | a fifth of the film without words |
| readable | 0.8 s at least, 8 s at most (longer: say `why`) |
| every shot brings something | no `note`, no shot |

## Reading it
- Bored at a place: what do we already know there? Cut everything before the new thing.
- Lost: a wide shot is missing, or the one who speaks was never seen beside the one who listens.
- Does the first 10 seconds ask a question? Is it answered only near the end?
- Turn the sound off: can you follow who wants what? Turn the picture off: can you still?
- Count shots of listeners. None in a talk = add one.

## Done when
BOARD PASS, one stranger told the story back right, and the person who judges the film said yes to this version. Its date stands in `film.json`.
