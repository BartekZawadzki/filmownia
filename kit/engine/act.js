// Acting as a pure function of time. The same performance drives a sculpted actor and a painted plate.
import { clamp, mix, ease, rnd, keys } from './math.js';
export const HZ = 12, held = (t, hz = HZ) => Math.floor(t * hz + 1e-6) / hz;                       // a drawing stands for two frames of film
// mouth shapes: half width (m), open (m), corner, round, teeth, tongue, jaw
export const MOUTH = {
  rest: [.021, 0, 0, 0, 0, 0, 0], MBP: [.02, 0, 0, .1, 0, 0, 0], FV: [.021, .003, 0, 0, 1, 0, .12], SZ: [.0235, .0045, .001, 0, 1, 0, .1], TDNL: [.022, .0075, 0, 0, 1, .7, .3], KGH: [.022, .0085, 0, 0, .7, .3, .4],
  A: [.0235, .021, 0, 0, .9, .45, 1], E: [.0255, .0135, .0012, 0, 1, .5, .6], I: [.0275, .0065, .002, 0, 1, .4, .25], O: [.0165, .0165, 0, .7, .3, .3, .8], U: [.0115, .0085, 0, 1, 0, 0, .4],
};
const MAP = [[/^(dż|dź|dz|cz|sz|rz|ch|ci|si|zi|ni|sh|th|oo|ee|ph)/, { dż: 'SZ', dź: 'SZ', dz: 'SZ', cz: 'SZ', sz: 'SZ', rz: 'SZ', ch: 'KGH', ci: 'SZ', si: 'SZ', zi: 'SZ', ni: 'TDNL', sh: 'SZ', th: 'TDNL', oo: 'U', ee: 'I', ph: 'FV' }]];
const ONE = { a: 'A', ą: 'O', e: 'E', ę: 'E', i: 'I', y: 'E', o: 'O', ó: 'U', u: 'U', m: 'MBP', b: 'MBP', p: 'MBP', f: 'FV', w: 'FV', v: 'FV', s: 'SZ', z: 'SZ', ś: 'SZ', ź: 'SZ', ż: 'SZ', c: 'SZ', ć: 'SZ', j: 'I', t: 'TDNL', d: 'TDNL', n: 'TDNL', ń: 'TDNL', l: 'TDNL', ł: 'U', r: 'TDNL', k: 'KGH', g: 'KGH', h: 'KGH', q: 'KGH', x: 'KGH' };
const VOWEL = /^[AEIOU]$/;
export function sounds(text) { const o = []; let s = text.toLowerCase(); while (s) { const m = MAP[0][0].exec(s); if (m) { o.push([MAP[0][1][m[1]], /oo|ee/.test(m[1]) ? 1.3 : 1]); s = s.slice(m[1].length); continue; } const c = s[0]; s = s.slice(1); if (ONE[c]) o.push([ONE[c], VOWEL.test(ONE[c]) ? 1.5 : ONE[c] === 'MBP' ? 1 : .8]); else if (/[.!?:;]/.test(c)) o.push(['.', 0]); else if (c === ',') o.push([',', 0]); } return o; }
// Where the voice is: runs of loudness over `gate`, from the envelope (one number 0..1, `hz` a second). Sentences go to the runs in order.
export function voiced(env, hz, gate = .06) { const r = []; let a = -1; for (let i = 0; i <= env.length; i++) { const on = i < env.length && env[i] > gate; if (on && a < 0) a = i; if (!on && a >= 0) { if (r.length && (a - r.at(-1)[1] * hz) / hz < .2) r.at(-1)[1] = i / hz; else r.push([a / hz, i / hz]); a = -1; } } return r.filter(x => x[1] - x[0] > .06); }
/** line: { text, env, hz, secs, at?, marks? }  at = the second of the shot in which its file begins  marks = [[time, viseme], …] from a forced aligner win over the guess. Returns [{ t, end, v }] */
export function visemes({ text, env, hz = 20, secs, marks }) {
  if (marks) return marks.map(([t, v], i) => ({ t, end: marks[i + 1]?.[0] ?? secs, v }));
  const all = sounds(text), clauses = [[]]; for (const s of all) { if (s[1] === 0) { if (clauses.at(-1).length) clauses.push([]); } else clauses.at(-1).push(s); } if (!clauses.at(-1).length) clauses.pop(); if (!clauses.length) return [];
  let runs = env ? voiced(env, hz) : [];
  if (!env) { const w = c => c.reduce((s, x) => s + x[1], 0), W = clauses.reduce((s, c) => s + w(c), 0), gap = Math.min(.24, (secs - .37) * .3 / clauses.length), k = (secs - .37 - gap * (clauses.length - 1)) / W; let t = .12; runs = clauses.map(c => { const r = [t, t + w(c) * k]; t = r[1] + gap; return r; }); }   // no voice yet: a breath at every comma and full stop
  if (!runs.length) runs = [[.12, secs - .25]];
  // as many runs as clauses: join the runs with the shortest silence between them, or split the clauses over the time that is voiced
  while (runs.length > clauses.length) { let b = 1; for (let i = 1; i < runs.length; i++) if (runs[i][0] - runs[i - 1][1] < runs[b][0] - runs[b - 1][1]) b = i; runs[b - 1][1] = runs[b][1]; (runs[b - 1].holes ??= []).push(...(runs[b].holes || [])); runs.splice(b, 1); }
  while (clauses.length > runs.length) { let b = 1; for (let i = 1; i < clauses.length; i++) if (clauses[i].length + clauses[i - 1].length < clauses[b].length + clauses[b - 1].length) b = i; clauses[b - 1].push(...clauses[b]); clauses.splice(b, 1); }
  const o = []; clauses.forEach((c, i) => { const [a, b] = runs[i], W = c.reduce((s, x) => s + x[1], 0); let t = a; for (const [v, w] of c) { const d = (b - a) * w / W; o.push({ t, end: t + d, v }); t += d; } o.push({ t: b, end: runs[i + 1]?.[0] ?? secs, v: 'rest' }); }); return o;
}
export const loud = (line, t) => { const e = line.env; if (!e) return .6; if (t < 0 || t > e.length / (line.hz || 20)) return 0; const x = clamp(t * (line.hz || 20), 0, e.length - 1), i = Math.floor(x); return mix(e[i], e[Math.min(i + 1, e.length - 1)], x - i); };
// one mouth a drawing: lips that must meet (m, b, p) win their drawing, then the longest sound; the mouth leads the voice by a frame
function mouthAt(V, line, t) { const a = t + .04, b = a + 1 / HZ; let best = 'rest', w = 0, meet = null; for (const s of V) { const k = Math.min(b, s.end) - Math.max(a, s.t); if (k <= 0) continue; if (s.v === 'MBP' && k > .012 && Math.min(a, s.end) - Math.max(a - 1 / HZ, s.t) <= .012) meet = s;   // its first drawing only, or the vowel after it is lost
    if (k > w) { w = k; best = s.v; } } const v = meet ? 'MBP' : best; const m = [...MOUTH[v]]; if (m[1] > 0) { const L = loud(line, t + .04); m[1] *= mix(.45, 1.15, clamp(L * 1.4)); m[6] *= mix(.5, 1.1, clamp(L * 1.4)); } return { v, m }; }
// moods: lids up/low, brow in/out (m), corner of the mouth, pupil, blush, wet
export const MOOD = {
  calm: [.8, .85, 0, 0, 0, 1, .25, 0], warm: [.72, .65, .001, .0015, .0035, 1.08, .6, 0], fear: [1.12, 1.05, .0065, -.0005, -.0025, .62, 0, 0], anger: [.72, .7, -.0055, .0035, -.0025, .85, .2, 0],
  grief: [.6, .8, .007, -.003, -.004, 1, .5, .8], wonder: [1.05, 1, .004, .0045, .001, 1.2, .5, .2], doubt: [.62, .7, -.0025, .003, -.0015, .95, .1, 0], tired: [.5, .8, .001, -.002, -.0015, 1, 0, 0],
};
const pick = (M, t) => { const v = M.map(([a, n]) => { if (!MOOD[n]) throw Error(`mood "${n}": there is none of that name; there are ${Object.keys(MOOD).join(', ')}`); return [a, MOOD[n]]; }); let i = 0; while (i + 1 < v.length && t >= v[i + 1][0]) i++; const k = i ? ease((t - v[i][0]) / .25) : 1; return i ? v[i - 1][1].map((x, j) => mix(x, v[i][1][j], k)) : v[0][1]; };
/** plan: { line?, mood: [[t, name], …], look: [[t, x, y], …], head: [[t, [yaw, pitch, roll]], …], seed }  →  face(t), the same answer for the same t */
export function perform({ line = null, mood = [[0, 'calm']], look = [[0, 0, 0]], head = [[0, [0, 0, 0]]], seed = 1, blinks = true, listen = false }) {
  const at = line?.at || 0, V = line ? visemes(line) : [], peaks = []; if (line?.env) { const e = line.env, hz = line.hz || 20; let last = -9; for (let i = 1; i < e.length - 1; i++) if (e[i] > .62 && e[i] >= e[i - 1] && e[i] >= e[i + 1] && i / hz - last > .55) { peaks.push(i / hz + at); last = i / hz; } }
  const cuts = look.slice(1).map(l => l[0]), B = []; if (blinks) { let t = .7 + rnd(seed, 3) * 1.6; for (let i = 0; i < 400; i++) { B.push(t); t += 1.9 + rnd(seed + i, 5) * 3.1; } const J = cuts.filter((c, i) => rnd(seed + i, 9) < .6), own = B.filter(b => !J.some(j => Math.abs(j - b) < 1.8)); B.length = 0; for (const b of [...own, ...J].sort((a, b) => a - b)) if (!B.length || b - B.at(-1) > 1.5) B.push(b); }   // people blink when the gaze jumps
  const blink = t => { let o = 0; for (const b of B) { const u = t - b; if (u >= 0 && u < .34) o = Math.max(o, u < .083 ? .6 : u < .167 ? 1 : u < .25 ? .55 : .15); } return o; };
  return time => {
    const t = held(time), m = pick(mood, t), { v, m: q } = line ? mouthAt(V, line, t - at) : { v: 'rest', m: MOUTH.rest }, b = blink(t), L = !line || (!line.env && v === 'rest') ? 0 : loud(line, t - at);
    let i = 0; while (i + 1 < look.length && t >= look[i + 1][0]) i++; const dart = [rnd(Math.floor(t / .62) + seed, 1) - .5, rnd(Math.floor(t / .62) + seed, 2) - .5], gx = look[i][1] + dart[0] * .09, gy = look[i][2] + dart[1] * .06;
    let beat = 0; for (const p of peaks) { const u = t - p + .12; if (u > 0 && u < .6) beat = Math.max(beat, u < .16 ? ease(u / .16) : ease((.6 - u) / .44)); }                       // stress: brow and chin answer the loudest syllables
    const h = keys(head, t - .12), live = [Math.sin(t * .9 + seed) * .012, Math.sin(t * 1.3 + seed * 2) * .01, Math.sin(t * .7 + seed * 3) * .012], up = clamp(m[0] * (1 - b) + (gy > 0 ? gy * .15 : gy * .25) * (1 - b), 0, 1.25);
    return { t, viseme: v, blink: b, lids: [up, up, clamp(m[1] * (1 - b * .4), 0, 1.1), clamp(m[1] * (1 - b * .4), 0, 1.1)], gaze: [gx, gy, m[5], m[7]], brow: [m[2] + beat * .0022, m[2] + beat * .0022, m[3] + beat * .0014, m[3] + beat * .0014],
      mouth: [q[0], q[1], m[4] + q[2], q[3]], mouth2: [q[4], q[5], q[6], m[6]], head: [h[0] + live[0], h[1] + live[1] + beat * .05 + (listen ? .02 : 0), h[2] + live[2]], breath: Math.sin(t * 1.55 + seed) * .5 + .5, loud: L };
  };
}
/** Steps that do not slide: every foot has its places on the ground, the body goes over them. run: with a time in the air. */
export function gait({ stride = 1.4, secs = 1.05, duty = .6, lift = .1, hips = .9, bob = .02, lean = .04, swing = .5, elbow = .35, twist = .16, start = 0, stop = Infinity }) {
  const v = stride / secs; const foot = (t, off) => { const c = t / secs + off, k = Math.floor(c), u = c - k, g0 = (k - off) * stride + duty * stride * .5 + start, x0 = Math.min(g0, stop), x1 = Math.min(g0 + stride, stop), far = clamp((x1 - x0) / stride); if (u < duty) { const s = u / duty; return { z: x0, y: 0, a: s < .16 ? mix(-.38, 0, s / .16) : s > .62 ? ease((s - .62) / .38) * .75 * far : 0, down: true }; } const s = (u - duty) / (1 - duty), e = s * s * (3 - 2 * s); return { z: mix(x0, x1, e), y: Math.sin(Math.PI * Math.pow(s, .8)) * lift * Math.min(1, far * 1.6), a: (mix(.75, -.38, ease(s)) + Math.sin(Math.PI * s) * .35) * far, down: false }; };
  return t => { const p = t / secs * Math.PI * 2, run = duty < .5, soft = stride * .12, e = Math.exp(Math.min(60, (stop - start - v * t) / soft)), go = stop === Infinity ? 1 : e / (1 + e), z = stop === Infinity ? start + v * t : stop - soft * Math.log(1 + e); return { z, go, y: hips + (run ? -Math.cos(p * 2 - duty * Math.PI * 2) : -Math.cos(p * 2 - .5)) * bob * go + (1 - go) * Math.max(0, .965 - hips), lean: lean * go, L: foot(t, 0), R: foot(t, .5), swing: Math.cos(p - .35) * swing * go, elbow: mix(.3, elbow, go), twist: Math.cos(p - .2) * twist * go, speed: v * go }; };
}
/** The legs of a pose from a gait: any way (yaw), from any place. `...legs(g, { from: [x, z], yaw })` */
export const legs = (g, { from = [0, 0], yaw = 0, width = .085 } = {}) => { const s = Math.sin(yaw), c = Math.cos(yaw), put = (side, y, z) => [from[0] + z * s + side * c, y, from[1] + z * c - side * s]; return { at: put(0, 0, g.z), yaw, hips: g.y, lean: g.lean, hipYaw: g.twist * .6, chestYaw: -g.twist, footL: { p: put(width, g.L.y, g.L.z), a: g.L.a, yaw, down: g.L.down }, footR: { p: put(-width, g.R.y, g.R.z), a: g.R.a, yaw, down: g.R.down }, handL: { swing: -g.swing, elbow: g.elbow }, handR: { swing: g.swing, elbow: g.elbow } }; };
