// The other road: a painted plate and seven marks. The same performance opens this mouth and shuts these eyes.
import { perform, held } from '/kit/engine/act.js'; import { ease } from '/kit/engine/math.js';
const SECS = 3.4, line = { text: 'Popatrz, tam! Mama płynie do domu.', secs: SECS };
const act = perform({ line, seed: 5, mood: [[0, 'wonder'], [1.7, 'warm']], look: [[0, 0, 0]], head: [[0, [0, .02, -.02]], [.9, [.05, -.05, .03]], [1.8, [.05, -.05, .03]], [2.2, [-.03, .06, -.05]]] });
export const rig = { mouth: { left: [.503, .5426], right: [.5708, .5417], chin: .12, dark: '#4f1519', tongue: '#c4564c' }, eyes: [{ x: .4823, y: .3824, w: .073, h: .033, brow: .07, at: .85, skin: '#f0c49c' }, { x: .5833, y: .3824, w: .055, h: .032, brow: .068, at: .85, skin: '#f0c49c' }], head: [.5, .7, .3] };
export default { secs: SECS, says: line.text, talks: true, draw(time) { return { camera: { zoom: 1.06 + .05 * ease(time / SECS), y: -.012 }, layers: [{ pic: '/film/plates/tola.webp', rig, face: act(held(time)) }], film: { glow: .35 } }; } };
