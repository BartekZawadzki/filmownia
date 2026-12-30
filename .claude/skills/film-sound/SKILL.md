---
name: film-sound
description: 'Sound for animated films - voices before pictures, directing a recorded or synthetic voice line by line, loudness and peaks, steps and air so a shot is never dead quiet, music that comes in with a reason and gives way to the voice, silence, sound that begins before its picture, and subtitles one can read. Use for dialogue, narration, synthetic voices that sound read, music that drowns the words, quiet or uneven episodes, steps, room tone, subtitles or the last mix. Triggers - voice over, TTS direction, mix, LUFS, ducking, foley, room tone, subtitles, vtt. Polish - dźwięk w filmie, głos, lektor, dialogi, dubbing, muzyka zagłusza, za cicho, kroki, napisy, miks, głośność.'
---

# film-sound: half of the film

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

## Voices come first
The picture is made to the voice, never the other way round. One file a line, mono, 48 kHz, 0.15 s of quiet at both ends, no music in it.
- Give the speaker (person or machine) four things a line: to whom, what they want, how near they stand, what happened a second ago. Not "sad": "she does not want him to notice".
- Synthetic voice: three takes a line; choose by ear with eyes shut. Commas and full stops steer it more than descriptions. Numbers and foreign names as they are spoken. A sentence that sounds read is rewritten shorter, not generated a tenth time.
- One voice, one set of numbers, one distance from the microphone per person, written into the bible.
- Use a real person's voice only with their yes; a voice from a catalogue under its licence. Note both in `credits.md`.

`film.mjs voice <film>` reads the loudness into `voice/x.json`; write the words into its `text` and run it again: now it knows when each sound is said. The shot loads it and the mouth follows; the whole recipe is in `kit/REFERENCE.md`, "Somebody speaks with a real voice".

## Layers, from near to far
1. **Voice.** 2. **What is touched**: steps, cloth, a door. 3. **The place**: wind, sea, a room that hums; it goes on across cuts inside a scene and changes at the cut to another place. 4. **Music**, when the first three do not say it.
`film.mjs cut` makes all three below the voice by code, no samples and no licences:
```json
"sound": { "place": { "01-las": "forest", "02-izba": "room", "*": "wind" }, "placeVolume": 1,
  "things": { "02-izba": [[1.2, "door"], [3.4, "cup", 0.6, -0.4]] } }
```
- **Places**: room, hall, wind, forest, night, rain, river, sea, fire, city, crowd, none. The same place in neighbouring shots runs on through the cut; another one melts in over 0.6 s. All lie at the same quiet level; storm = 2 to 3, whisper scene = 0.5.
- **Things** [second in the shot, name, loudness, side -1 to 1]: door, knock, creak, cup, glass, coin, key, bell, paper, cloth, thud, hit, whoosh, splash, click, wings, thunder. They ring as the place rings. Three to six a scene: what a hand touches, what the story needs. Not everything that moves.
- Steps come by themselves from feet that land in the bake.
- Hear them first: `node kit/lib/sound.mjs <folder>` writes each as a file. They are drawn sounds for a drawn film. Where a real one matters (a horse, a certain engine), use a file: `sound.voice` takes any file at any second.

## Music
- It comes in when something changes in a person, not with the first picture. It goes out before the most important line.
- One tune for the film, in three clothes (alone, whole, broken). Half of the film without any.
- Under words nothing loud between 300 Hz and 3 kHz. The cut presses the music down while somebody speaks; if you still notice it, it is too loud (`musicVolume`, begin with 0.35).
- Your own, or with a licence for the place where the film will be shown.
- Or by code, out of one motif: `"music": { "motif": [[0, 1], [2, 1], [4, 1.5], [3, 0.5]], "key": "D", "mode": "minor", "bpm": 72, "plan": [[0, "sparse"], [14, "still"], [20, "full"], [31, "dark"]] }`. Motif = [step of the scale from 0, beats], 3 to 8 notes, 4 or 8 beats together, singable, with one leap and one long note. Modes: major, minor, dorian, lydian, phrygian. Plan: still (a held chord), sparse (the motif alone), full, dark. The change of the plan stands ON the turning point of the scene. It says the motif again over other chords and comes home at the last bar. It is plain, plucked, soft music: a place holder that may stay, no orchestra. It is played by a hand (3 to 20 ms beside the beat, no two notes equally loud), but nobody has judged it by ear: **measured, not heard**. Listen to it alone, then under the voices, before the film goes out.

## Edges
- Sound of the next shot 6 to 10 frames before its picture; end of a line over the face of the one who heard it.
- Silence is made, not left: take the bed down to a third for 1 s before a blow or an answer.

## Loudness
Whole film -16 LUFS, peaks under -1.5 dB; the cut sets both. Voices of one scene within 2 dB of each other before the mix: a mix cannot mend a whisper beside a shout. Series: compare the episodes with `audit.mjs`. Listen on a phone, on headphones and once very quietly: every word must still be there.

## Subtitles
From the words of the shots, one line of 42 letters or two, at most 17 letters a second, never across a cut to another speaker. The cut writes `film.vtt`, a sentence at a time, and says which line is too fast or too long; a `film.vtt` of your own beside `film.json` wins. Sounds that matter in brackets: [the bell].

## Done when
The film was heard from beginning to end with eyes shut, and the story was clear; loudness from `audit.mjs` is -16 ± 1; no click at any cut; credits written.
