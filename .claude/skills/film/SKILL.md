---
name: film
description: 'The order of work for an animated film, episode or series made with an agent, and the choice of road for every shot - actor from code, living painted plate, generated clip, model with captured motion, still. Ten steps with a gate each, the film bible that keeps a series the same, what to ask the maker before the first picture, what to do with episodes that exist, and who judges what. Use when a film, episode, short or series is begun, continued, repaired or planned, or when nobody knows what comes next. Triggers - make a film, animated film, anime episode, series, film pipeline, storyboard to film, improve my episodes. Polish - zrób film, film animowany, odcinek, serial, anime, animacja, scenopis, kolejność pracy nad filmem, popraw moje filmy, jak robić lepsze filmy.'
---

# film: the order of work, and the road for every shot

> The first skill of the pack. The others: `film-story`, `film-animatic`, `film-plates`, `film-picture`, `film-acting`, `film-turnaround`, `film-puppet`, `film-motion`, `film-action`, `film-sound`, `film-titles`, `film-bake`, `film-check`, `film-release`, `film-series`. Commands run in the root of the pack.

A film is a row of drawings somebody chose. The computer may draw them slowly; the viewer only watches the result.

## The one rule
**Nothing is drawn while somebody watches.** Shots are written as code, baked once into pictures, and shown as plain video. That buys any number of milliseconds for a frame, the same film on every screen, checks on every drawing before anybody sees it, and a page that shows its first picture at once.

## Eleven steps, each with a gate
| Step | Make | It is done when |
|---|---|---|
| 1 Promise | one sentence: who wants what, what stands in the way, what is different at the end | the maker said yes to the sentence |
| 2 Bible | `bible.md`: people, places, palette, line, light, lens rules, voices, words not used | every person has a sheet: front, profile, back, five moods (`film-picture`, `film-plates`); a second episode: `film-series` |
| 3 Script | lines and what is SEEN, no camera words | read aloud with a clock; a line longer than 12 words is cut in two |
| 4 Shot list | `shots.md`: number, seconds, size, one idea, who moves, road, sound (`film-story`) | no shot has two ideas; sizes change; a shot over 6 s has a reason |
| 5 Voices | voice files first, one a line, loudness read (`film.mjs voice`) | heard in order with eyes shut, the story is clear |
| 6 Animatic | `board.json`, `film.mjs animatic` (`film-animatic`) | BOARD PASS and a stranger can retell it; mend the story HERE, it is a hundred times cheaper |
| 7 Shots | acting and motion, one shot at a time (`film-acting`, `film-motion`; heads that turn `film-turnaround`, hands `film-puppet`, blows, crowds, animals, water `film-action`) | sheet of stills looked at, then a draft bake watched at speed |
| 8 Bake | `film.mjs bake` (`film-bake`) | only changed shots were baked |
| 9 Check | `film.mjs check`, then the eyes of `film-check` | FILM PASS, and a note of who looked |
| 10 Cut | sound, titles, passages, page (`film-sound`, `film-titles`, `film.mjs cut`) | played from the finished page on another device |
| 11 Out | trailer, upright, small picture, English (`film-release`) | RELEASE PASS and the person's yes for the place |

Do not polish shot 1 before step 6 is accepted for the whole film. Do one shot of each road to the very end first: it shows what the rest will cost.

## Which road for a shot
| Road | Take it when | Its weak side |
|---|---|---|
| **A. Actor from code** (`demo/shots/01…03`) | the person walks, runs, turns, points, comes back in many shots; the face must stay the same from every side | simple drawing; a new person costs an hour or two |
| **B. Living plate** (`04-plansza`) | a beautiful painted close or half figure speaks, listens, looks. **When good plates exist this is the road with the best picture** | turns over 8 degrees need two or three plates, no steps |
| **C. Generated clip** (picture to video) | crowds, water, fire, animals, cloth, one gesture without words | faces drift, hands melt, it cannot be corrected, only made again. At most 3 s; begin AND end from plates of the bible |
| **D. Model and captured motion** (Blender, GLB) | fights, dances, many people from many sides | needs rig and cleaning; render to pictures with the same line and two tones |
| **E. A still with life** | a view, a thing, a pause | only with a reason, 2 s, and something in it lives |

Mix them in one film, never in one person in one scene without a cut between. Whatever the road, the last pass (line, grain, colour) is the same for all: that is what makes them one film.

Default: people who speak = B when a good plate exists, else A. Feet on the ground in the picture = A or D, never B or C.

## Ask before the first picture (four at most, with a recommendation)
1. How long, and where will it be watched? (recommend: 60 to 90 s first, page in 16:9)
2. Which picture do you love that it should stand beside? (one of their own first)
3. Whose voice? (files they have, their own recording, or a synthetic voice they have the right to)
4. What must not change from earlier episodes?

## Episodes that exist
1. `node kit/audit.mjs <folder>`: small pictures, stills, blocks, loudness, what is packed into the page.
2. `node kit/unpack.mjs episode.html <folder>`: pictures, voices, clips as files. The original stays as it is.
3. Choose the ten shots that hurt most: a standing person who should walk, a shout with a still mouth. Do not begin with the whole series.
4. Speaking close-ups → road B on the old plate. Walking and running → road A or D. Views stay.
   A joke or a feeling told only by a drawing gets its face back; add the listener's shot. Compare against THEIR best episode, never against our sample.
5. One scene of 20 to 30 s beside the old one, both shown to the maker. Only after the yes the rest.

## Who judges
Numbers judge feet, mouths, blinks, stills, loudness, size. The agent looks at every sheet of stills and says what is wrong in it before it says what is good. **Whether it is moving, funny or beautiful only a person says.** Write "not seen by a person" until one has watched it.

## Don't
- No real person's face or voice without their yes; no characters, looks or music of other films.
- No tenth version of one shot while the next nine do not exist.
- No "it is done" from a bake that nobody looked at.
