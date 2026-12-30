---
name: film-picture
description: 'One look for a whole film or series - the sheet of a person that every shot uses, two tones and one line, palette and light of a scene, painted plates and backgrounds in layers with depth, how to order plates from an image generator so that the person stays the same, resolution, grain and glow, and a contact sheet that shows what changed between shots. Use when a face, hair, coat or scar changes from shot to shot, figures look pasted on the background, the film looks flat, muddy, noisy or cheap, or a style must be fixed for a series. Triggers - character sheet, style bible, consistency, cel shading, palette, background layers, parallax, line weight. Polish - spójność postaci, zmienia się twarz, arkusz postaci, styl serialu, kolory, światło, tło, paralaksa, wklejona postać, tani wygląd, kreska.'
---

# film-picture: the same person, the same light

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

## Bible (one page a person, one a place)
**Person:** front, three-quarter, profile, back, hands; five moods; height in heads and beside the others; colours as numbers (light and shade of each part); three things nobody may forget (a scar and on which side, how the hair is parted, the belt); what she never wears.
**Place:** plan from above with north and the sun, three times of day, the ten colours, what moves there.
In code the bible IS `cast.js` and `places.js`. A shot takes the person from there and may not change a colour or a number of the face. A new coat is a new entry (`TOLA_WINTER`), not a change in a shot.

## Two tones and a line
- Every colour has one light and one shade. Shade is turned to the colour of the surroundings (blue at dusk, violet by a fire), not to grey or black. Third tone only for hair light, metal and the rim.
- The edge of the shade is hard on a figure and soft on a background: that alone lifts the figure off it.
- Line: dark brown or dark blue, not black; 1.2 to 1.6 px at 1080 for a full figure, 2 to 2.4 close; outside heavier than inside. One width per size of shot in the whole film.
- Shade on a face is a drawing: one clean shape on one side. Spots by the nose and the corner of the mouth → move the light 10 to 20 degrees.
- A bright rim on the side away from the light, in the colour of the sky behind it.

## Colour
- A scene has one main colour, one against it, one small loud one, and that one is on whoever matters. Squint: the first thing you see must be the one the shot is about.
- Figure and background differ in lightness by a fifth at least, measured on a grey copy.
- The film has a road of colours: write one line a scene before painting. `tint` on a layer pulls figure and background into the same air.

## Backgrounds
- Three layers at least: far, middle, near; the figure between. Far = lighter, bluer, fewer lines, slower.
- Paint 20 % wider than the picture for the camera. Pictures 2560 px wide for a still camera, 3840 for a push over 8 %.
- Eye level of the background = eye level of the camera on the figure. This is the most common reason for "pasted on". Second: light from another side. Third: no shadow at the feet.

## Plates from an image generator
1. First the sheet of the person, chosen by the maker. It goes with EVERY order as reference, together with one accepted plate of the same scene.
2. One order = one change: "the same person, the same coat, half figure, looks left". Words for the style never change; keep them in the bible.
3. Order: mouth shut, eyes open, hands away from the face, no text, figure on a plain ground if it is to move apart from the background.
4. Lay the new face over the sheet at double size: distance of the eyes, width of the jaw, hair line, scar and its SIDE. A tenth off → again.
5. Three tries without a hit: change the road (actor from code), not the tenth try.
6. Correct at full size, then scale. `crisp: true` doubles a cel plate and cleans its lines (1600 px wide held a zoom of 1.9 in a 1080p film); it cannot invent what is not there: a clip of 832 x 472 stays a clip of 832 x 472.

## A plate that breathes: layers, light, air
- Cut it (`film.mjs split`), then far to near: view behind the window → `air: 'snow'` → place (`soft` 1 to 4) → `air: 'ember'` or `'dust'` → figure → `air: 'steam'` → a little dust in front.
- What is painted and should move goes out of the plate first: window panes by `glass`, steam and smoke by `wipe`. Painted snow beside falling snow is worse than no snow.
- One light that lives: `light` on figure AND place with the same `flicker(t)`; a fire also moves its flames (`fire`). Power 0.2 to 0.6; look whether white cloth still has its folds.
- What hangs answers late: `sway` for a plait, an earring, a strap, fed by where the head was a quarter of a second ago.
- Camera: `rest` is where the plate stands as painted; the move goes 3 to 6 % from there, a push in 10 to 40 %. Between two shots of one person the size changes by 1.4 or more, or the cut jumps.

## Contact sheet: look at the film as one page
One still a shot in order (`film.mjs still` or `ffmpeg -vf "fps=1/3,scale=480:-2,tile=6x6"`). Look for: a face that is older or thinner, a colour that jumps, a scar that changed sides, light from the other side in the same scene, three pictures alike. Do it after step 6 and again before the cut.

## Last pass, the same for all shots
Small glow, fine grain, a breath of vignette (`film: { glow: .4, grain: .05, vignette: .5 }`). Grain also hides steps in flat skies. More than that is fog over weak pictures: turn the pass off and look; the picture must stand without it.

## Done when
A stranger shown two stills of the person from different scenes says "the same one"; the contact sheet was looked at and what was found is written down.
