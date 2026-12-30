// The other road: a painted plate, cut into the figure and the place behind it (`film.mjs split`), and its marks. The same performance opens this mouth and shuts these eyes.
import { perform, held } from '/kit/engine/act.js'; import { ease, mix } from '/kit/engine/math.js'; import { sky } from '../places.js';
const SECS = 3.4, line = { text: 'Popatrz, tam! Mama płynie do domu.', secs: SECS };
const act = perform({ line, seed: 5, mood: [[0, 'wonder'], [1.7, 'warm']], look: [[0, .5, -.1], [1.75, 0, 0]], head: [[0, [0, .02, -.02]], [.9, [.05, -.05, .03]], [1.8, [.05, -.05, .03]], [2.2, [-.03, .06, -.05]]] });
export const rig = { cut: true, mouth: { left: [.503, .5426], right: [.5708, .5417], chin: .12, open: .7, dark: '#4f1519', tongue: '#c4564c' }, lash: .3, look: .7, eyes: [{ x: .4823, y: .3824, w: .073, h: .033, brow: .07, at: .85, skin: [.60, .455] }, { x: .5833, y: .3824, w: .055, h: .032, brow: .068, at: .85, skin: [.60, .455] }], head: [.5, .7, .3], near: .13 };
export default { secs: SECS, says: line.text, talks: true, draw(time) { const k = ease(time / SECS), t = held(time); return { camera: { x: mix(-.02, .02, k), zoom: mix(1.06, 1.13, k), y: -.012, rest: { zoom: 1.08, y: -.012 } }, layers: [
  { pic: sky, depth: .5 }, { air: 'dust', many: 9, size: .05, alpha: .5, glow: true, depth: .75 },
  { pic: '/film/plates/tola-figure.png', crisp: true, rig, face: act(t), light: { x: .1, y: .3, reach: .8, power: .22 + .03 * Math.sin(t * 5), colour: '#ffb060' } } ], film: { glow: .4 } }; } };
