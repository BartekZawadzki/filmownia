---
name: film-release
description: 'Getting an animated film to its audience - trailer from the finished shots, upright version for phones baked anew instead of cropped, the small picture for the list, subtitles in the first language and English, the light page, and the last look before it goes out. Use when a film is finished, for a trailer, short, thumbnail, poster, translation, upload settings or a page for one film. Triggers - trailer, vertical video, shorts, reels, thumbnail, English subtitles, upload. Polish - publikacja, zwiastun, wersja pionowa, miniaturka, okładka, angielskie napisy, wrzucić film, strona filmu, premiera.'
---

# film-release: four things beside the film

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

`film.mjs release <film>` after a `cut` in full size (a draft is refused) makes and checks them; the upright version is baked anew and takes about as long as those shots took. RELEASE PASS means they are right in form; whether anybody wants to click is for eyes.

## Trailer
`film.json`: `"trailer": { "picks": [["03-zart", 0.2, 2.4], ["00-tytul", 0.5, 3.4]], "music": { … } }`. A pick may be a shot that is not in the film (an end card). Voices and steps come with their pictures, the music runs through.
1. Question, 2. three to six pictures that make it bigger, 3. one second of quiet, 4. the name, when and where.
- 15 to 45 s; at most 90. First picture at most 4 s, and it is a face or a movement, never a logo.
- Nothing from the last 15 % of the film (refused). The best joke stays in the film; the second best goes here.
- One sentence is spoken. Its answer is not.

## Upright (1080 x 1920)
Baked again, not cropped: sharp to the edge. What was 16:9 shows its middle third.
- A shot whose face stands aside: `tall: { x: .22, y: 0, zoom: 1.1 }` in the shot file moves the camera of this version only (heights of the picture).
- Look at `bake/tall.jpg`: every face whole, nothing important in the lowest fifth or the highest tenth: there lie the buttons of the apps.
- Two people side by side do not fit: take two picks instead of one.
- Words of `title` shrink to fit by themselves; long ones become too small: break the line.
- `"tall": false` in `trailer` when it is not wanted.

## The small picture
Without `"thumb"` the command makes a sheet of nine moments with numbers; choose, write the second into `film.json`, run again → `out/thumb.jpg` (1280 x 720).
One face, one feeling, one bright thing on dark or the other way round. At most three words, none in the lower right corner (the length stands there). Look at it 168 px wide beside five others.

## English and other languages
Copy `out/film.vtt` to `film.en.vtt` beside `film.json`. **Keep the times, translate the lines**: same number of lines. Run `release` again: it puts the file beside the film and into the page as a second track; `release` checks 42 letters, two rows, 17 a second, missing and untranslated lines.
- Translate what is meant. Too long: shorten the thought, not the letters. Names stay; a joke becomes another joke.
- Write in the credits when a machine translated it, and let somebody who speaks the language read it once.

## Going out
1. `check` FILM PASS, `audit.mjs out` clean, watched whole on a phone with sound and on a television without.
2. Rights: voices, music, fonts, pictures: a line each in `credits.md`.
3. For a video site upload `film.mp4` with `crf` 16 (they compress it again), subtitles as a file, not burnt in. For your own page the folder `out/` as it is: nothing but the poster loads before a click.
4. Title: who wants what, not the number of the episode. First two lines of the description say what it is about.
5. **Uploading, publishing and paying wait for the person's yes, for this film and this place.**

## After people have seen it
Five questions to three viewers, the same day, separately; no explaining before they answer:
1. What was it about, in one sentence? 2. Where did you think of something else? 3. Whose face do you remember, and when? 4. Did anything look wrong or strange? 5. What do you want to know now?
Two who name the same place: that is the first thing to mend. Write the answers beside the film, and a lesson of one line into the bible.

## Done when
RELEASE PASS, the four pictures were looked at, a person said yes to the place it goes to.
