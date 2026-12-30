---
name: film-motion
description: 'Bodies that move with weight in animated films - feet that stay where they stand, walk and run by the numbers, drawings on twos and camera on ones, a body that starts from the hips, anticipation, overlap, settling, hands with a goal, hair and cloth that come late, contact with things, and grass, water and sky that move at the right speed. Use when somebody slides, floats, runs on the spot, stands like a photograph, moves like a robot, or when a picture only zooms instead of moving. Triggers - walk cycle, run cycle, foot sliding, animation on twos, anticipation, follow through, weight, stiff animation. Polish - ruch postaci, bieg, chód, ślizga się, jedzie po trawie, stoi w miejscu, sztywna animacja, płynność, ciężar, poklatkowo, gest, ręce.'
---

# film-motion: the feet first

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

Measured in a real episode: a man "runs" for 1.4 s in one pose while the picture is pushed sideways. Everybody sees it, whatever the painting is like. **Whoever changes place in the picture changes legs.**

## Drawings and camera
- Film 24 frames a second. A figure gets a new drawing every second frame (12 a second, "on twos"); quick things (a blow, a turn of the head, a run seen close) on ones; a calm listener on threes.
- The camera moves on ones, always. A camera on twos looks like a broken film.
- Put `held(time)` into everything about the figure and the raw `time` into the camera (`01-bieg.js`).
- **A foot that follows a camera on ones while its drawing stands for two frames trembles against the ground by half a step of the camera.** In a run nobody sees it; in a slow walk put the figure on ones.

## Walk and run
| | walk | hurry | run | tired or old |
|---|---|---|---|---|
| both steps | 1.05 s | 0.85 s | 0.6 to 0.7 s | 1.4 s |
| way of both steps | 1.4 m | 1.7 m | 2.2 to 3 m | 0.9 m |
| a foot is on the ground | 60 % | 55 % | 34 % | 68 % |
| body leans | 2 degrees | 5 | 12 to 16 | 6 from the back |
| elbow | 20 degrees | 40 | 85 | 15 |

`gait({ stride, secs, duty, lift, hips, bob, lean, swing, elbow, twist })` puts each foot on one spot of the ground and moves the body over it, so it cannot slide. The numbers above are its arguments. `stop` ends the walk with the feet side by side; `legs(g, { from, yaw })` sends it any way.
- Hips lowest just after a foot lands, highest when the other passes. Shoulders turn against the hips. The head stays level: it is the calmest part.
- Heel first in a walk, middle of the foot in a run, toes last in both.
- Starting: weight to one leg, lean, then the step. Stopping: one short step, the body goes on, comes back.
- The ground moves by the same metres as the feet (`u = z * heights per metre`), far hills 5 % of it, the sky 1 %.

## Everything else that moves
1. **Before** (anticipation): a small move the other way, 2 to 4 drawings. A big one for a heavy thing.
2. **The move**: few drawings, 2 to 4, with a clear arc. Quick in the middle.
3. **After**: goes past by 5 to 10 % and settles over 4 to 6 drawings.
- Order: eyes, head, chest, arm, hand. Each 1 to 2 drawings after the other. Everything at once is a robot.
- Hips lead when the whole body goes; a hand leads when somebody grabs.
- Hair, scarf, coat: 1 to 3 drawings late, and go on when the body has stopped.
- Arcs, not straight lines, for hands and heads.
- Nothing stands dead: breath 0.25 a second, weight from leg to leg every 3 to 5 s. A hold on purpose is for one moment in a scene, at most 0.75 s, then `still: 'why'` in the shot.

## Hands and things
- A hand gets a goal in the world (`handL: { p, dir, palm, curl, point, pole }`); elbow and shoulder follow. Goal in reach: at most 0.5 m from the shoulder; `check` says how far it falls short.
- Almost stretched, not quite: 0.45 to 0.5 m for pointing. A folded arm in front of the chest points at nothing.
- Fingers close on the thing 1 drawing after the hand arrives; the thing moves 1 drawing after that.
- What touches presses: the cushion sinks, the rope gets tight, the grass bends.

## Fights, falls, dances, animals
Do not guess them. Film yourself or take captured motion with a licence (road D), read poses from it, exaggerate by 15 %, keep the feet. For a blow: 3 drawings before, 1 in the air, 2 stand still on the hit, 5 after.

## World
Wind, grass, water, smoke, dust: loops of 2 to 4 s with different lengths, never all in one beat. Dust where a foot lands, 6 drawings long. The `map` of a plate moves parts of it in the wind (green) and in depth (red).

## Done when
`check` green in slide, ground, reach, held; the sheet of eight stills of one cycle shows eight different outlines; watched at speed, then at half speed with the eyes on one foot.
