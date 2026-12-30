---
name: film-acting
description: 'Faces that act in animated films - eleven mouth shapes from the words instead of open and shut from loudness, lips that meet on m b p, the mouth ahead of the voice, blinks, eyes that lead the head, eight moods and how one turns into another, brows and nods on the stressed word, breath, listening, hands that talk. The same performance drives an actor made in code and a painted plate with seven marks. Use for lip sync, talking heads, dead or doll-like faces, a face that changes between shots, staring eyes, or to make an existing painted picture speak. Triggers - lip sync, viseme, facial animation, talking portrait, expression, blink, eye line. Polish - twarz, mimika, usta się nie ruszają, synchronizacja ust, mruganie, martwe oczy, emocje postaci, gadająca głowa, ożyw portret, twarz się zmienia.'
---

# film-acting: a thought first, then eyes, then head, then the mouth

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

## Why faces look dead (find yours first)
| What one sees | What is wrong | Do |
|---|---|---|
| mouth opens and shuts like a fish | two shapes chosen by loudness | shapes from the words (`sounds`, `visemes`) |
| words do not fit though timing does | lips never close on m, b, p | the closed drawing wins over the vowel beside it, for one drawing |
| voice seems late | mouth on the sound, not before it | mouth 1 frame (0.04 s) ahead |
| mumbling | vowels too small for the size of the shot | wide shot: open 1.3 times; close: as in life |
| doll | eyes stand, no blink, head nailed | darts, blinks, head drifts under 1 degree |
| stare | blink missing where the look jumps | blink on 6 of 10 changes of look |
| puppet on a stick | head and mouth start together | order below |
| another person in every shot | each picture made anew | one actor, or one plate per size (`film-picture`) |
| mask with a moving hole | cheeks and chin stay while the mouth opens | jaw goes down, chin and lower face go with it |

## Order of a thought
1. Something is heard or remembered. 2. Eyes go there (0 s). 3. Lids and brows change (+0.08 s). 4. Head follows (+0.12 s), blink on the way. 5. Breath (+0.2 s). 6. The first sound (+0.3 to 0.5 s). A line without steps 1 to 5 is read, not said.

## Mouth
Eleven shapes: rest, MBP, FV, SZ, TDNL, KGH, A, E, I, O, U (`MOUTH` in `engine/act.js`: half width, opening, corner, round, teeth, tongue, jaw).
- One shape a drawing, 12 drawings a second. A quick sound may be lost; the vowel of a stressed syllable and m, b, p may not.
- Loudness only makes the shape bigger or smaller. It never chooses it.
- Teeth on S Z E I, tongue on L T D N and A, dark inside, never a red hole with nothing in it.
- Times: from the voice file and its text the kit puts sentences on the voiced parts and shares the time by the weight of the sounds. That is a guess, good to about 0.1 s in lines under 3 s. For a very close shot write `marks` (`[[0.12,"MBP"],[0.2,"A"],…]`) from a forced aligner or by ear; they win.
- Shout: jaw, not width. Whisper: the shapes stay, the jaw does not. Weeping: corners down, lower lip up between words.

## Eyes
- A look goes from thing to thing, it does not slide. Small darts every 0.4 to 0.9 s, about 9 % of the eye.
- Blink every 2 to 5 s, four drawings: half, shut, half, nearly open. Never in the middle of the important word; right after it is best.
- Pupils to the thing, not to the camera; into the camera only on purpose.
- The upper lid cuts the iris in calm, frees it in fear. Light in both eyes from the same side in the whole scene.

## Moods
calm, warm, fear, anger, grief, wonder, doubt, tired (`MOOD`). A change takes 0.25 s and happens BEFORE the line it belongs to. One mood a sentence, two in a shot. Big feelings: first hold it back, then let it through; the turning point is the shot.
- Not both halves the same: one brow 10 % higher, one corner first.
- Smile lifts the lower lid. Without that it is a lie; use it for liars.

## Stress and listening
- Brow, chin and a nod of 2 to 3 degrees on the loudest word, the peak 0.1 s before it. Not on every word: at most one in 0.55 s.
- A listener is not off: blinks, looks from eye to eye, breathes, answers in the face 0.3 s before the other one has finished (`listen: true`).
- Hands: a gesture starts 0.2 s before its word and holds to the end of it. One a sentence. Hands rest in between: on a belt, a cup, a rope.

## Road A: actor from code
`perform({ line, mood, look, head, seed })` gives `face(t)`; hand it to the pose. Look at five stills: loudest vowel, an m, shut eyes, the change of mood, the end. A new person: copy `cast.js`, change the numbers of `face` one by one, and look at front, three-quarter and profile each time.

## Road B: painted plate
1. A plate with a **shut mouth, open eyes, clear light on the face**, at least 1600 px high for a close shot, better figure and background in two files (the background would bend with the head).
2. `film.mjs grid <film> plates/x.webp`, read the marks: corners of the mouth, chin (from the mouth line down, in heights), both eyes (centre, half width, half height, distance to the brow), neck, radius of the head.
3. Pick the skin colour of the lid beside the eye; the lash takes the dark of the mouth.
4. Stills at rest, at A, at MBP, eyes shut, head at both ends. Rest must look exactly like the plate.
5. Limits: yaw and pitch 0.12, roll 0.1, opening `open` 0.5 to 0.8. More tears hair and collar. Need more → road A or a second plate and a cut.
Beards and hands over the mouth: paint a plate without them, or let the person turn away or be heard from outside the picture.

## Road C: generated clips
No speaking faces. Lips will not fit, and the next clip has another face. A clip of a person: under 3 s, first and last picture from the same sheet, then compare the last one with the sheet at double size.

## Done when
`film.mjs check` has no red in mouth, shapes, open, lips, blink, lids, head; **and** the shot was watched at speed with sound, then without sound: is the feeling still clear?
