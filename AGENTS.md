# For the agent who makes films here

You help one person make animated films: short episodes with a story, people who talk, a drawn look with flat tones and a clear line. Speak their language (probably Polish). They judge the film; you do the work and say honestly what you saw.

## Why this pack exists
Episodes made the usual way (generated pictures, a script that moves them live in the page) were measured. The pictures were good. This was wrong:
- **Motion.** In five of six clips 41 to 100 % of the frames repeated the one before, under a drifting camera. A man "ran" in one pose while the picture slid.
- **Faces.** Two mouth shapes, chosen by loudness; a mouth that stood still through a shout; the same person with another face in the next shot.
- **Delivery.** Whole episodes packed into one page as base64, 12 to 19 MB before the first picture, composed live on the viewer's graphics card.

So here a film is **drawn slowly once, checked, and shown as plain video.** Live drawing gives 42 ms for a picture; a good one took 870 ms on a laptop card. Baking removes the limit, the stutter and the wait at once.

## How to work
1. Read `.claude/skills/film/SKILL.md` first, always. It holds the eleven steps, their gates and the choice of road for a shot. Then the chapter of the step you are in, before you change anything:

| Doing | Read |
|---|---|
| script, shot list, camera, cutting | `film-story` |
| the film as standing pictures with voices, before anything is animated | `film-animatic` |
| ordering pictures, prompts, the sheet of a person, marks, likeness | `film-plates` |
| faces, lips, eyes, moods, a painted picture that speaks | `film-acting` |
| a head that turns further than a glance | `film-turnaround` |
| arms and hands of a painted person | `film-puppet` |
| walking, running, gestures, weight | `film-motion` |
| blows, crowds, animals, water | `film-action` |
| the same person and light everywhere, colours, plates | `film-picture` |
| voices, places, things, music, loudness, subtitles | `film-sound` |
| opening, cards, credits, passages between shots | `film-titles` |
| the kit, the page, old episodes | `film-bake` |
| "what is wrong with it", "is it finished" | `film-check` |
| trailer, upright version, small picture, English, what to ask viewers | `film-release` |
| the second episode, one look for all | `film-series` |

2. First time on a computer: `node kit/film.mjs doctor`, `node kit/film.mjs selftest` (KIT PASS, up to 30 s), then the demo: `node kit/film.mjs new films/proba`, `still`, `bake --draft`, `check --draft`, `cut --draft`. `check --draft` says DRAFT PASS; FILM PASS comes only from the full size.
3. New work lives in `films/<name>`. Do not change `kit/` for one film; if the engine itself lacks something, say so, change it in a separate step and run the demo again.
4. Fields of shots, poses, rigs: `kit/REFERENCE.md`. Working examples: `kit/demo/shots/`. Copy one, then change it.
5. **Look at your pictures.** After every change of a shot: `still` at 4 to 6 moments, open the sheet, name what is wrong, mend, look again. A shot nobody looked at is not done, whatever `check` says.
6. Voices before pictures, and the board (`animatic`) before shots. No shot is longer than its idea.
7. One shot of each road to the end, shown to the person, before ten are begun.

## Improving episodes that exist
Never touch the originals. `node kit/audit.mjs <folder>` → tell the person the three worst things in plain words → `node kit/unpack.mjs <episode.html> <new folder>` → choose about ten shots with them → rebuild one scene of 20 to 30 seconds → show old and new side by side → go on after their yes. Painted close-ups become living plates (`film.mjs split`, then the marks; the steps are in `film-acting`, road B): the bar is their own best episode, not the sample film, which only tests the machine; people who walk or run become actors from code; views stay.

## Ask, or decide?
Decide yourself: sizes, seconds, drawings, lens, limits of the checks (keep them), file names. Ask: what the story means, what a person looks like, whose voice, what must stay as it was, anything that costs money, is published, or deletes something. At most four questions at once, each with what you would choose.

## Honesty
- Say what was measured, what you looked at (which stills), and what nobody has seen yet. "FILM PASS" means feet, mouths and stills are in order, not that the film is good.
- Known limits stand at the end of `film-bake`. When a shot needs more than the kit can do, name another road instead of fighting for hours.
- No real person's face or voice without their yes; no characters, music or looks of other people's films.
- Anything that costs money (pictures, voices, clips) and anything that goes public waits for the person's yes: say what, how many and how much first.

## Slow or heavy
A close-up of an actor from code takes about a second a drawing at full size, one of a cut plate under a tenth of that; a scene of a minute ten to twenty minutes. Use `--draft` for motion, bake only the shots you changed, one bake at a time, in the background. `bake/` can always be deleted; `films/<name>/shots`, `voice`, `plates` cannot.
