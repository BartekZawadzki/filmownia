// Side on, the camera runs along. One idea: she is late.
import { gait, perform, held } from '/kit/engine/act.js'; import { turn, mv } from '/kit/engine/math.js'; import { TOLA } from '../cast.js'; import { sky, hills, grass, near, shade } from '../places.js';
const SECS = 3, run = gait({ stride: 2.3, secs: .68, duty: .34, lift: .24, hips: .85, bob: .035, lean: .24, swing: .85, elbow: 1.45, twist: .3 }), act = perform({ mood: [[0, 'fear']], seed: 4, look: [[0, .1, 0]] });
export default { secs: SECS, draw(time) {
  const t = held(time), g = run(t), z = g.z, W = g.speed * .055, cz = run(time).z + .25, foot = f => ({ p: [f === g.L ? .075 : -.075, f.y, f.z], a: f.a, yaw: 0, down: f.down });
  const pose = { at: [0, 0, z], yaw: 0, hips: g.y, lean: g.lean, hipYaw: g.twist * .6, chestYaw: -g.twist, footL: foot(g.L), footR: foot(g.R), handL: { swing: -g.swing, elbow: g.elbow, curl: 1.1, out: .2 }, handR: { swing: g.swing, elbow: g.elbow, curl: 1.1, out: .2 }, headPitch: .02, face: act(t), wind: [Math.sin(t * 13) * .008, .012 + Math.cos(t * 18.5) * .012, -W * .32], drag: [0, -.32, -1], time: t };
  const u = cz * .2318;   // how far the ground runs: metres to picture heights at her depth
  return { camera: {}, layers: [{ pic: sky, at: [-1.1 - u * .01, -.62, 2.2, 1.24] }, { pic: hills, at: [-.95 - u * .05, -.86, 2.4, 1.35] }, { pic: grass, at: [-1.2 - u, .0, 6.4, .62], tint: [.8, .8, .95] },
    { pic: shade, at: [(z - cz) * .2318 - .11, .197, .22, .035], alpha: .6 - Math.max(0, g.y - .85) * 6 },
    { who: TOLA, pose, camera: { from: [-7.4, 1.05, cz], to: [0, .92, cz], lens: 32.5 }, light: { from: [-.75, .62, .35], rimFrom: [.1, .5, -.9], rim: .75, tint: [.82, .8, .98] }, line: { width: 1.25 } },
    { pic: near, at: [-1.2 - u * 1.5, .36, 9, .5], tint: [.55, .55, .75] }], film: { glow: .5, vignette: .55 } };
} };
