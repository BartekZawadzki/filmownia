// Makes demo/plates/tola.webp: one drawing with a quiet face, as a painted plate would be. Your own plates replace this.
import { TOLA } from '../cast.js'; import { MOUTH } from '/kit/engine/act.js';
const wall = (g, w, h) => { const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#7c5a63'); l.addColorStop(1, '#2a2440'); g.fillStyle = l; g.fillRect(0, 0, w, h); }; wall.size = [640, 360];
export default { secs: 1, draw() { const face = { lids: [.85, .85, .85, .85], gaze: [0, 0, 1, 0], brow: [0, 0, 0, 0], mouth: MOUTH.rest.slice(0, 4), mouth2: [0, 0, 0, .3], head: [0, 0, 0], breath: .5 };
  return { layers: [{ pic: wall }, { who: TOLA, pose: { yaw: .22, hips: .92, face, handL: { elbow: .3 }, handR: { elbow: .3 } }, camera: { from: [0, 1.62, 1.3], to: [0, 1.56, 0], lens: 18.5 }, light: { from: [.5, .6, .75], rimFrom: [-.9, .35, -.5], rim: .55 }, line: { width: 2.2 } }], film: { glow: 0, grain: 0, vignette: 0, split: 0, weave: 0, tone: [1.04, 1.04, 1.04] } }; } };
