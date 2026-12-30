---
name: film-plates
description: 'Ordering and checking painted plates for animated films - ready prompts for a picture generator, the character sheet, what a plate must have so that it can speak, turn and move its arms, flat grounds that are keyed out, finding eyes and mouth from rough points, and a test by numbers whether two plates show the same person. Use before pictures are generated or drawn, when a face changes from shot to shot, when a plate cannot be animated, or when marks take too long. Triggers - prompt, character sheet, reference, chroma key, face landmarks, likeness. Polish - plansze, prompt do obrazka, karta postaci, generowanie postaci, inna twarz w każdym ujęciu, zielone tło, znaczniki twarzy, podobieństwo.'
---

# film-plates: what is ordered well needs no mending

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

Most of what later costs hours was decided when the picture was ordered: a smile with teeth, a hand on the cheek, a cut crown, a grey ground.

## The sheet comes first
One picture per person, before any scene: front, three-quarter and profile of the head in a row, whole body beside them, **shut mouth, open eyes, even light from the front left**, flat ground. The person who judges the film says yes to it. After that every plate is made WITH this sheet as a reference picture, never from words alone. Words describe a type; the sheet is a person.

## A prompt that gives usable plates
Fill the brackets, keep the order, keep the last two lines word for word:
> [style of the film in one sentence, the same in every prompt: line, tones, palette]. The person from the reference picture: same face, hair, clothes. [size: head and shoulders / to the waist / whole figure], [front / three-quarter to the left / profile], looking [at the viewer / to the left]. [one feeling, small].
> Mouth closed, lips clearly visible, both eyes open, whites visible. Hair and hands do not touch the face. Arms away from the body, with background visible between arm and body. The whole head inside the picture with space above it.
> Flat uniform [green #00ff00 / magenta #ff00ff] background, no shadow on it, no text, no frame.

- Ground: the colour nobody wears. Magenta for green clothes and forests, green for red hair, skin and fire.
- Places are ordered without people: "empty, no people, no animals". The same place in two sizes and one light.
- Three takes, choose one, write the prompt and the seed beside the file (`plates/x.txt`). Generation that costs money: say how many and how much, wait for the yes.
- No living artist, no film and no character of others in a prompt; no real person without their yes.
- Size: 1600 px wide at least; the head at least 500 px high for a close-up.

## Take it or order again
| On the plate | |
|---|---|
| teeth showing, open mouth, hand or hair over lips or eye | again |
| crown or chin cut off | again |
| hard shadow across the mouth | again |
| six fingers, two left hands | again, or cut above the hand |
| slightly other light or colour | `tint`, then `alike` |
| painted glow round the figure | `split` by hand, or again without glow |

## From plate to rig
1. `film.mjs key <film> plates/x.png` → `x-figure.png`. A plate with its place behind it: `split`.
2. `film.mjs grid`, read three points: both pupils, middle of the lip line. `plates/x.face.json`: `{ "eyes": [[x, y], [x, y]], "mouth": [x, y] }`, right to about a twentieth of the head.
3. `film.mjs marks <film> plates/x-figure.png` → `x.rig.js` and a picture. It pulls the points to the real lines and measures widths. On five painted heads it came within 1 to 6 % of the head: **a proposal, not a rig**. Correct by the picture: green ring = the whole white of the eye, magenta = lip line from corner to corner, blue = tip of the chin, yellow on the brow. Then lid colour (`skin`), `curve`, `open` (see `film-acting`).
4. `marks` again shows the rig as it stands now. Two rounds are normal.

## The same person?
`film.mjs alike <film> plates/sheet.png plates/a.png plates/b.png`: skin, hair, dress, mouth against face, distance of the eyes, height of the brow. The first is the sheet.
- Turned plates: write `"yaw"` into their rig, else the eyes seem too near to each other.
- Night and firelight change the colours honestly: compare plates of one scene with each other, and the shapes with the sheet.
- It does not see a nose, a scar or an age. Lay both faces side by side at one height and look; that is the judge.

## Done when
Every plate of a speaking person has a rig whose picture was looked at, `alike` is green or its red is explained, prompts and sources lie beside the files.
