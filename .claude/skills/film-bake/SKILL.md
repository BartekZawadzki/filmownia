---
name: film-bake
description: 'Kit and rules for animated films drawn by code and baked - shots as small programs, a WebGPU oven that traces cel actors and brings painted plates to life, a cache that bakes only what changed, checks, cut with sound, and a light page with poster, lazy video and subtitles. Node, a Chrome or Edge and ffmpeg, no packages. Also takes one-file episodes with everything packed in apart, and explains live against baked in numbers. Use to start a film project, add a shot, person or plate, when a page with films loads slowly, stutters or weighs megabytes before the first picture, or when a film should not be composed live. Triggers - bake frames, render to video, WebGPU film, offline render, lazy loading video, AV1, base64 page too big. Polish - wypalanie, wypal film, render do wideo, silnik filmowy, strona z filmem wolno się ładuje, leniwe ładowanie, za duży plik, zacina się.'
---

# film-bake: draw slowly once, play everywhere

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

## Begin
```
node kit/film.mjs doctor
node kit/film.mjs new films/my-film          copies the demo: four shots, one person, two roads
node kit/film.mjs still films/my-film 02-mowi 0.3 1.0 2.0
node kit/film.mjs bake films/my-film --draft   quarter size, for the motion
node kit/film.mjs check films/my-film
node kit/film.mjs cut films/my-film            bakes what is missing, writes films/my-film/out/
```
Needs Node 22, Chrome or Edge with WebGPU, ffmpeg on the PATH, 1 GB of free disk. No packages, no account, no network. Fields of a shot, a person, a pose, a rig: [kit/REFERENCE.md](../../../kit/REFERENCE.md).

## Why baked
Measured on a laptop with an NVIDIA RTX 4050 (`film.mjs bench`, a speaking close-up):

| Picture | One drawing | Live needs |
|---|---|---|
| 960x540, plain | 90 ms | 42 ms at 24 a second |
| 1920x1080, plain | 279 ms | 42 ms |
| 1920x1080, drawn double and made smooth | 870 ms | 42 ms |

The demo of 14 s: AV1 1.9 MB, H.264 11.6 MB, poster 26 kB. Episodes that packed everything into the page: 12 to 19 MB before the first picture.

A picture that costs a second cannot be live at any price; baked, it costs the viewer nothing. Live drawing is right only where the viewer changes the film.

## How it works
1. A shot is a function of time: `draw(t)` gives layers back, no memory between frames. So any frame can be drawn alone, twice the same.
2. The oven opens in a browser without a window, on this computer only, draws at double size, and hands raw pixels to ffmpeg.
3. The name of a baked shot is a mark of its own code, what it imports, the pictures and voices it names, the engine and the size. Nothing changed → "as it was". **Names must stand in quotes as `/film/…` paths**; of a name put together (`/film/plates/a${n}.png`) every file that begins like it counts.
4. Same drawing, same picture: figures on twos cost half.
5. `cut` joins shots, lays voices, steps, air and music, writes H.264 (every device) and AV1 (small), poster, subtitles and the page.

## All commands
`node kit/film.mjs` prints them. In the order of a film: `voice` · `animatic` (`film-animatic`) · `grid`, `key`, `split`, `marks`, `alike` (`film-plates`) · `parts` (`film-puppet`) · `still`, `bake`, `check`, `cut` · `release` (`film-release`) · `series` (`film-series`). `node kit/film.mjs selftest` runs every self-test of the kit side by side, 10 to 30 s: once on a new computer and after each change of the kit.

## Rules for a shot
- No `Math.random`, no clock: `rnd(i, salt)`. Otherwise two bakes differ.
- `held(time)` for figures, `time` for the camera.
- People from `cast.js`, places from `places.js`; a shot has only what happens.
- Look at `still` before `bake`, at `--draft` before the full size.
- One bake at a time on a laptop. A long film: name the shots you changed.

## Page
- Before play only the page and the poster are fetched. `preload="none"`, moov at the front (`+faststart`), a key frame every 2 s, so a jump is quick and the browser takes it piece by piece.
- A series: one folder an episode, an index page with posters `loading="lazy"` and nothing else. Never a film inside a page as base64: a third bigger, not in the cache by itself, and nothing shows until all is here.
- After "ended" show the next poster; fetch the next film only when somebody presses.
- The host must answer to `Range` (Netlify, GitHub Pages, Cloudflare and nginx do). Test: `curl -I -H "Range: bytes=0-99" <url>` says 206.

## Old one-file episodes
`node kit/unpack.mjs episode.html folder/` writes pictures, sounds and clips as files and a light page beside them. Take voices to `voice/`, plates to `plates/`, and build the shots anew by the roads of `film`. Its own player may still ask for everything at the start: the cure is the bake, not the folder.

## Limits, said plainly
- The actor is made of soft shapes with a drawn face. It gives a clear cel figure, not a painted one; long loose dresses, beards and crowds are work.
- One plate turns by about 8 degrees; three plates turn from front to profile, behind a blink. Plates do not walk. Their cut-out leaves a smeared hole behind the figure: right for small moves and a soft place, not for a person who leaves the picture.
- A drawing of a cut plate at 1080p costs 45 to 75 ms (RTX 4050) once made ready: 24 s of film were baked in under a minute. The sample film shows what the machine can do; how it LOOKS is decided by the plates.
- Tested on Windows with an NVIDIA card. macOS and Linux paths are in `lib/browser.mjs`, not tried. Without a card `FILM_SOFTWARE=1` may work, very slowly.
- Arms are smooth tubes with one cuff; folds must be added as shapes or hidden by the size of the shot.
- Mouth times are found in the sound when the text is right: 84 to 89 % on a clear synthetic Polish voice. Shouting, whispering, singing, music under the voice: not measured.
- Limbs are flat pieces that turn: no hand that closes, no arm that comes towards the camera.
- Places, things and music by code are simple and dry. Numbers say they are clean and even; whether they are beautiful, ears say.

## When it stops
| Says | Do |
|---|---|
| NO WEBGPU, NO ADAPTER | newer Chrome or Edge, driver of the card; `FILM_BROWSER=<path>` |
| error in actor.wgsl or comp.wgsl with a line | the line you changed; WGSL has no `//` comment in the middle of a line you need |
| picture missing (404) | path begins with `/film/` and is in quotes |
| N GB free | room on the disk; `bake/` may be deleted, it is made again |
| is not baked as it stands now | `bake` first, with the same `--draft` as `check` |

## Done when
`FILM PASS` on the full size, `out/index.html` played from a server, and before play the network shows only page and poster.
