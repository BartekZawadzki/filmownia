---
name: film-check
description: 'Finding out what is wrong in an animated film and whether it may go out - numbers from the bake (sliding feet, dead mouths, blinks, stills, reach), an audit of finished videos and pages, contact sheets, four viewings with a different question each, a table from what one sees to the chapter that mends it, a stranger''s look, and honest words for what was not checked. Use before a film is called finished, when it looks wrong and nobody can say why, when all checks are green and it is still poor, or to review somebody''s episodes. Triggers - review my film, film QA, what is wrong with this animation, is it finished. Polish - sprawdź film, co jest nie tak, oceń odcinek, czy gotowe, wygląda sztucznie, recenzja animacji, błędy w filmie.'
---

# film-check: numbers, then eyes, then a stranger

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

## 1. Numbers (a minute)
- `node kit/film.mjs check <film>` for shots of the kit; `node kit/audit.mjs <folder>` for any video or page.
- Both have `--self-test` with planted faults (`node kit/lib/judge.mjs --self-test`, `node kit/audit.mjs --self-test`). Run it once on a new computer: a check that never turned red proves nothing.

| Red | Means | Chapter |
|---|---|---|
| slide, ground | a standing foot moves or hangs over the ground | motion |
| reach | the hand cannot get there | motion |
| held | the figure is the same drawing too long (a moving camera does not count as life) | motion, story |
| mouth, shapes, open, lips | the mouth does not say the words | acting |
| blink, lids, head | doll | acting |
| heard | the recording is missing, was never read, or its words are not what is said | acting |
| snap | a joint of a cut-out limb jumps over 43 degrees in one drawing | puppet |
| swap | the plate of a turning head changes with open eyes | turnaround |

Beside the shots: `animatic` judges the board, `alike` the likeness of plates, `series` the episodes, `release` trailer and subtitles.

`check --draft` ends with DRAFT PASS: good enough to go on, the film is judged at full size. Limits are in `lib/judge.mjs`. Do not move one to get green; write `still: 'reason'` in the shot, or mend it.
Numbers do not see: ugly, wrong person, hand through a coat, wrong side of the scar, no feeling. That is section 2.

## 2. Eyes (every shot)
1. **Sheet**: 6 to 9 stills a shot, at full size for faces and hands. Name three faults before one good thing. Hands, mouth corners, neck, hair line, feet, edges of the picture.
2. **At speed with sound**: do I believe it?
3. **At speed without sound**: who wants what?
4. **Half speed, eyes on one point**: a foot, a hand, the tip of the hair. Jumps, trembling, things that go through each other.
Then the contact sheet of the whole film (`film-picture`) and the film with eyes shut (`film-sound`).

## 3. From what one sees to what mends it
| It looks… | Usually | Chapter |
|---|---|---|
| like a slide show | one size, a drift of the camera, a narrator says it all | story |
| like gliding | the body moves, the legs do not | motion |
| like a robot | everything starts and stops together | motion |
| like dolls | eyes stand, no thought before the line | acting |
| like a dubbed film | mouth late, or shapes from loudness | acting |
| like a different person | plates without the sheet | plates, series |
| like a photograph with a moving face | body and hands never move | puppet |
| paper head | one plate turned too far | turnaround |
| empty behind the voice | no place, no things | sound |
| scenes that bump into each other | no passage, sound changes with the picture | titles, sound |
| pasted on | another eye level, light side, no shadow | picture |
| cheap | grey shade, black lines, everything equally sharp and loud | picture |
| soft, blocky | small source, low bitrate, scaled up | bake |
| tiring | music everywhere, equal lengths | sound, animatic |
| slow to start, jerky | everything packed into the page, composed live | bake |

Mend the first cause, not each place. If the same fault stands in five shots, the bible or the kit is wrong, not the shots.

## 4. A stranger
Somebody who has not read the script watches once, alone, without a word from you. Ask: what happened, who was it about, where did you look away? An agent as the stranger gets only the finished video and the questions, never the plan or this list of faults. A person's answer weighs more than an agent's; "nice" is not an answer.

## 5. Words
Say for each shot: numbers (which run), eyes (who, which stills), a person (who, when), or **not checked**. "All checks are green" is never "the film is good".
