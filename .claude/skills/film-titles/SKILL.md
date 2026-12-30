---
name: film-titles
description: 'Words and passages in animated films - opening titles, name cards, end credits, letters that rise, are written or drop, how long words stand, safe edges, fonts and their licences, and passages between shots - cut, dissolve, black, white, wipe - with the sound that goes with them. Use for an opening, a title, a time or place card, credits, a dream, a jump in time, or a scene change that jars. Triggers - title sequence, credits, lower third, dissolve, fade to black, transition. Polish - czołówka, tytuł, plansza tytułowa, napisy końcowe, przejścia, przenikanie, ściemnienie, zmiana sceny, sen, wspomnienie.'
---

# film-titles: a cut says "and", a dissolve says "later"

> Part of the pack that begins with [`film`](../film/SKILL.md). Commands run in the root of the pack.

## Words
```js
import { title, band, font } from '/kit/engine/titles.js';
await font('Bajka', '/film/fonts/bajka.woff2');
const name = title({ text: 'Zima', from: .6, to: 3.4, at: [0, -.02], size: .16, family: 'Bajka', how: 'rise' }), dark = band({ at: [-1, -.25, 2, .45] });
// in draw: layers: [picture, dark, ...name(t)]
```
- **Time**: half a second to notice, then 12 letters a second. `title` refuses less. The name of the film stands 2.5 to 4 s.
- **Size** 0.12 to 0.2 of the height for the name, 0.05 to 0.07 for a card, never under 0.035 (also refused).
- **Edge**: inside 90 % of the picture (refused outside). Subtitles own the lowest sixth: no words there.
- **Ground**: quiet part of the picture, or `band`. Thick dark line or shadow, light letters. Look at the still made 300 px wide: read it aloud.
- **How**: `rise` calm, `write` a letter or a legend, `drop` comic, `fade` everything small. One way for the whole film.
- Letters: at most two families. **Put the font file into the film**: a system font is another one on the next computer. Its licence must allow films (OFL does); Polish letters: test "Zażółć gęślą jaźń".
- The name comes after the first question, not before it: 10 to 40 s into the film works better than a card at 0.
- Opening of a series: 6 to 12 s, the same shot file in all episodes, one line changes (`film-series`).

## Credits
Who made it, whose voices (also synthetic: say so), music, fonts, pictures from others and their licence. 1.5 s a card or 0.08 of the height a second when they run. Something small still moves behind them.

## Passages
`film.json`: `"joins": { "05-rano": ["dissolve", 0.6] }` = how the film gets INTO this shot. Kinds: dissolve, black, white, wipe, circle. Everything not named is a cut.
| Passage | Says | Length |
|---|---|---|
| cut | and, then, meanwhile | 0; nine of ten |
| cut on a move, or the same shape in both pictures | they belong together | 0; the finest one |
| dissolve | later; he remembers | 0.4 to 1 s |
| black | an end; night; a loss | 0.6 to 1.2 s |
| white | a dream, a blow, a light | 0.3 to 0.8 s |
| wipe, circle | a tale, a joke, old cinema | 0.4 s; only where it is the style |
- Shots melt over each other: the film gets shorter by that time, and **no word may lie in it**. Leave quiet at the end of the first and at the beginning of the second.
- Two faces of the same size never dissolve into each other (four eyes). Face to landscape does.
- More than three passages in five minutes that are no cuts: they say nothing any more.
- The sound of the next place begins with the passage; the kit lets places melt by itself. Music may carry over it.

## Done when
Words read aloud from a still 300 px wide; font file and licence in the film; `cut` ran with the joins; each passage was watched from 2 s before to 2 s after, and one can say what it means.
