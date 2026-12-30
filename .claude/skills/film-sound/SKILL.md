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

`film.mjs voice <film>` reads the loudness 20 times a second into `voice/x.json`; write the words into its `text`. The shot loads it and the mouth follows; the whole recipe is in `kit/REFERENCE.md`, "Somebody speaks with a real voice".

## Layers, from near to far
1. **Voice.** 2. **What is touched**: steps, cloth, a door. 3. **The place**: wind, sea, a room that hums; it goes on across cuts inside a scene and changes at the cut to another place. 4. **Music**, when the first three do not say it.
`film.mjs cut` makes steps from the feet that really land in the bake, and a bed of wind. For a room, tiles, snow or a machine put your own files in and set `foley` lower.

## Music
- It comes in when something changes in a person, not with the first picture. It goes out before the most important line.
- One tune for the film, in three clothes (alone, whole, broken). Half of the film without any.
- Under words nothing loud between 300 Hz and 3 kHz. The cut presses the music down while somebody speaks; if you still notice it, it is too loud (`musicVolume`, begin with 0.35).
- Your own, or with a licence for the place where the film will be shown.

## Edges
- Sound of the next shot 6 to 10 frames before its picture; end of a line over the face of the one who heard it.
- Silence is made, not left: take the bed down to a third for 1 s before a blow or an answer.

## Loudness
Whole film -16 LUFS, peaks under -1.5 dB; the cut sets both. Voices of one scene within 2 dB of each other before the mix: a mix cannot mend a whisper beside a shout. Series: compare the episodes with `audit.mjs`. Listen on a phone, on headphones and once very quietly: every word must still be there.

## Subtitles
From the words of the shots, one line of 42 letters or two, at most 17 letters a second, never across a cut to another speaker. The cut writes `film.vtt`, a sentence at a time; a `film.vtt` of your own beside `film.json` wins. Sounds that matter in brackets: [the bell].

## Done when
The film was heard from beginning to end with eyes shut, and the story was clear; loudness from `audit.mjs` is -16 ± 1; no click at any cut; credits written.
