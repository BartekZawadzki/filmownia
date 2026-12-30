---
name: film-series
description: 'What stays the same from episode to episode - one series file with people, sheets, voices, format, opening and motif, and a check that measures every episode against it. Use when there is a second episode, when a voice or face has drifted, when openings differ, when several people or agents make episodes, or when old episodes are brought to one form. Triggers - series bible, consistency, continuity, episode, opening. Polish - serial, biblia serialu, spójność odcinków, kolejny odcinek, ta sama postać, ten sam głos, czołówka, ciągłość.'
---

# film-series: the second episode begins with the first

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

Drift is never seen in one episode. It is seen when a stranger watches the first and the fifth in one evening.

## One folder, one file
```
films/seria/series.json
films/seria/ola/przod.png + przod.rig.js + glos.wav      the sheet and the voice of a person
films/seria/odc1/ …  films/seria/odc2/ …                 films as always
```
```json
{ "title": "…", "films": ["odc1", "odc2"], "w": 1920, "h": 1080, "fps": 24, "lang": "pl",
  "people": { "ola": { "sheet": "ola/przod.png", "voice": "ola/glos.wav" } },
  "opening": "00-czolowka", "music": { "motif": [[0, 1], [2, 1], [4, 2]] } }
```
Each `film.json` says who is in it: `"people": { "ola": ["plates/ola-figure.png"] }, "voices": { "ola": ["voice/01.wav"] }`.

Every sheet and every plate named there needs its rig (`film.mjs marks`, see `film-plates`), else `series` stops and says which. `film.mjs series films/seria` compares: format, every plate with its sheet (as `alike`), every voice with its sample (middle pitch, three semitones), the opening line by line (one line may differ: the name of the episode), the motif. SERIES PASS or the list.

## The bible: what no program compares
A page, `BIBLIA.md`, at most two screens. Every line is a decision that somebody could get wrong:
- **People**: what each wants in every episode, how they talk (long, short, never says "sorry"), a gesture of their own, what they never do.
- **World**: ten rules at most. What is impossible here?
- **Look**: style sentence for the prompts, five colours and who owns which, light of day and night, line.
- **Camera**: which sizes, does it move, what is forbidden.
- **Form**: length, what happens in the first 10 seconds, how it ends, where the title stands.
- **Ledger**: after each episode three lines: what is now true (who knows what, what is broken, which season), what was promised to the audience, what may not be used again.

## Making the next one
1. Read the bible and the ledger. 2. Copy the folder of the last episode without `shots` of the story, `voice`, `bake`, `out`. 3. Script, then `film-animatic`. 4. New person: sheet and voice sample first, into the series, then into the episode. 5. `series` before the first full bake and before the release. 6. Ledger.

## When it is red
| Red | Mostly |
|---|---|
| person: hair or skin | plate made from words, not from the sheet; or night light: then compare inside the scene and say so |
| voice | another mood on purpose (a whisper, a scream) is fine: note it; another catalogue voice is not |
| opening | somebody "improved" it: change it for all or for none |
| format | an old episode: bake it again, do not stretch it |

## Done when
SERIES PASS or every red explained in one line; the opening scenes of the first and the newest episode were watched one after the other; the ledger is written.
