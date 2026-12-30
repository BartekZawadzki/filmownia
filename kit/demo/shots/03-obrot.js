// She turns, points at the light, and it goes out. Also the proof of one face: the same head from every side.
import { perform, held } from '/kit/engine/act.js'; import { TOLA } from '../cast.js'; import { sky, hills, hillsDark } from '../places.js'; import { ease, keys, add } from '/kit/engine/math.js';
const SECS = 3.6, act = perform({ seed: 7, mood: [[0, 'calm'], [1.9, 'warm']], look: [[0, 0, 0], [.35, .5, 0], [1.8, 0, .05]] });
export default { secs: SECS, draw(time) {
  const t = held(time), yaw = keys([[.4, -1.5], [1.9, .25]], t), head = keys([[.3, .0], [.7, .55], [1.6, .3], [2, 0]], t), up = keys([[1.9, 0], [2.35, 1]], t), S = [Math.sin(yaw), 0, Math.cos(yaw)];
  const base = [.27 * Math.cos(yaw), .84, -.27 * Math.sin(yaw)], goal = add([.57, 1.4, .28], [0, Math.sin(t * 2) * .004, 0]), p = base.map((v, i) => v + (goal[i] - v) * up + (i === 2 ? Math.sin(up * Math.PI) * .12 : 0));
  const pose = { yaw, hips: .915, sway: Math.sin(t * .9) * .008, headYaw: head, face: act(t), chestYaw: head * .3, handR: { elbow: .3 }, handL: up > 0 ? { p, dir: [.9, .1, .35], palm: [.3, -.8, .5], curl: .5, point: up > .5, pole: [.6, -1, -.1] } : { elbow: .28 }, wind: [.02 + Math.sin(t * 2.6) * .012, .002, -.008], drag: [.5 + Math.sin(t * 2) * .2, -.8, -.4], time: t };
  return { camera: { zoom: 1 + time * .01 }, layers: [{ pic: sky, depth: .3 }, { pic: time > 2.75 ? hillsDark : hills, depth: .5, at: [-.92, -.62, 2.15, 1.21] }, { who: TOLA, pose, camera: { from: [0, 1.5, 3.1], to: [.05, 1.38, 0], lens: 24 }, light: { from: [.6, .55, .6], rimFrom: [-.9, .3, -.5], rim: .8, tint: [.95, .9, .97] }, line: { width: 1.6 } }], film: { glow: .45 } };
} };
