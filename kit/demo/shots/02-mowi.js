// Close. One idea: she sees that the light is out, and says it.
import { perform, held } from '/kit/engine/act.js'; import { TOLA } from '../cast.js'; import { room } from '../places.js'; import { ease, mix } from '/kit/engine/math.js';
const SECS = 4.2, line = { text: 'Latarnia zgasła! Musimy ją zapalić, zanim wróci mama.', secs: SECS };
const act = perform({ line, seed: 2, mood: [[0, 'fear'], [1.55, 'grief'], [2.7, 'anger']], look: [[0, -.35, .15], [1.4, .1, -.35], [2.35, .05, .05]], head: [[0, [-.12, -.03, .02]], [1.45, [-.12, -.03, .02]], [1.8, [.05, .14, -.05]], [2.4, [.05, .14, -.05]], [2.7, [.02, -.02, .03]], [4, [.0, 0, .03]]] });
export default { secs: SECS, says: line.text, talks: true, draw(time) {
  const t = held(time), k = ease(time / SECS), f = act(t);
  const pose = { yaw: -.3, hips: .92, face: f, chestYaw: Math.sin(t * .8) * .02, wind: [Math.sin(t * 1.3) * .004, 0, 0], handL: { elbow: .3 }, handR: { elbow: .3 } };
  return { camera: { zoom: 1 + k * .03 }, layers: [{ pic: room, depth: .6 }, { who: TOLA, pose, camera: { from: [.0, 1.63, mix(1.62, 1.5, k)], to: [.0, 1.55, 0], lens: 18.5 }, light: { from: [-.72, .5, .62], rimFrom: [.9, .35, -.5], rim: .55, tint: [1, .95, .92] }, line: { width: 2.1 } }], film: { glow: .4 } };
} };
