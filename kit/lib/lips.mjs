#!/usr/bin/env node
// When is each sound of a line spoken? The words are known, the recording is known: this finds the times, so a mouth follows the voice and not the length of the words.
// How: every 10 ms the loudness, the hiss and the two centres of the voice are measured; the sounds of the text are laid over them in order, by the cheapest way (Viterbi).
// No model, no network. It needs the RIGHT words: a word that is not spoken pulls its neighbours along.
//   node lib/lips.mjs --self-test
import { sounds, voiced } from '../engine/act.js';
const SR = 16000, HOP = 160, N = 512, FPS = SR / HOP;
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let L = 2; L <= n; L <<= 1) { const a = -2 * Math.PI / L, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += L) { let cr = 1, ci = 0; for (let k = 0; k < L / 2; k++) { const p = i + k, q = p + L / 2, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; const x = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = x; } } } }
/** pcm: Float32Array at 16 kHz → per 10 ms { e: dB under the loud parts, hiss: dB of 3.5 to 8 kHz against the rest, f1, f2: centres in Bark-like steps, normed to the speaker } */
export function hear(pcm) {
  const T = Math.max(1, Math.floor(pcm.length / HOP)), e = new Float32Array(T), hiss = new Float32Array(T), f1 = new Float32Array(T), f2 = new Float32Array(T), bark = f => 13 * Math.atan(.00076 * f) + 3.5 * Math.atan((f / 7500) ** 2), hz = k => k * SR / N;
  for (let t = 0; t < T; t++) { const re = new Float64Array(N), im = new Float64Array(N), a = t * HOP + HOP / 2 - 200; for (let i = 0; i < 400; i++) { const x = pcm[a + i] || 0, p = pcm[a + i - 1] || 0; re[i] = (x - .9 * p) * (.5 - .5 * Math.cos(2 * Math.PI * i / 399)); } fft(re, im); let lo = 1e-9, hi = 1e-9, s1 = 1e-9, c1 = 0, s2 = 1e-9, c2 = 0; for (let k = 3; k < N / 2; k++) { const f = hz(k), p = re[k] * re[k] + im[k] * im[k], q = Math.sqrt(p); if (f < 3400) lo += p; else hi += p; if (f > 220 && f < 1050) { s1 += q; c1 += q * bark(f); } if (f > 850 && f < 3000) { s2 += p; c2 += p * bark(f); } } let r = 0; for (let i = 0; i < 400; i++) { const x = pcm[a + i] || 0; r += x * x; } e[t] = 10 * Math.log10(r / 400 + 1e-9); hiss[t] = 10 * Math.log10(hi / lo); f1[t] = c1 / s1; f2[t] = c2 / s2; }
  const top = [...e].sort((a, b) => b - a)[Math.floor(T * .05)] ?? 0; for (let t = 0; t < T; t++) e[t] -= top;
  for (const F of [f1, f2]) { const v = [...F].filter((_, t) => e[t] > -18 && hiss[t] < 0).sort((a, b) => a - b), md = v[v.length >> 1] || 0, sp = Math.max(.15, ((v[Math.floor(v.length * .85)] || 0) - (v[Math.floor(v.length * .15)] || 0)) / 2); for (let t = 0; t < T; t++) F[t] = Math.max(-2.5, Math.min(2.5, (F[t] - md) / sp)); }
  return { T, e, hiss, f1, f2 };
}
// what each mouth sounds like: [middle, spread] for loudness, hiss, first and second centre; a wide spread = does not matter
const V = (e, h, a, b) => ({ e, h, a, b }), W = [0, 9];
const LIKE = { A: V([-4, 7], [-16, 9], [1.1, .8], [-.2, 1]), E: V([-6, 7], [-13, 9], [.2, .9], [.7, .9]), I: V([-9, 8], [-9, 9], [-1, .9], [1.1, .9]), O: V([-5, 7], [-19, 9], [.2, .9], [-1.1, .8]), U: V([-9, 8], [-19, 9], [-.9, .9], [-1.1, .9]),
  SZ: V([-13, 8], [9, 8], W, W), FV: V([-20, 8], [-2, 9], W, W), MBP: V([-24, 10], [-15, 10], [-1, 1.5], W), TDNL: V([-15, 9], [-9, 10], [-.5, 1.4], W), KGH: V([-20, 9], [-8, 10], W, W), rest: V([-45, 12], [-6, 12], W, W) };
const LONG = { A: .1, E: .085, I: .08, O: .095, U: .08, SZ: .1, FV: .075, MBP: .075, TDNL: .06, KGH: .075 }, near = (x, [m, s]) => { const d = (x - m) / s; return .5 * Math.min(9, d * d); };
/** pcm at 16 kHz, the words → [[seconds, mouth], …] for the voice's json */
export function lips(pcm, text) {
  const words = text.split(/\s+/).map(w => sounds(w).filter(s => s[1] > 0).map(s => s[0])).filter(w => w.length), H = hear(pcm), T = H.T; if (!words.length) return [];
  const S = [{ v: 'rest', opt: true }]; for (const w of words) { for (const v of w) S.push(S.at(-1)?.v === v ? { v, twin: true } : { v }); S.push({ v: 'rest', opt: true }); }
  const speech = [...H.e].filter(x => x > -32).length / FPS, plan = S.reduce((s, x) => s + (x.opt ? 0 : LONG[x.v]), 0), pace = Math.max(.55, Math.min(1.8, speech / plan)), n = S.length;
  const cost = (v, t) => { const L = LIKE[v], c = near(H.e[t], L.e) + near(H.hiss[t], L.h) + near(H.f1[t], L.a) + near(H.f2[t], L.b); return v === 'rest' && H.e[t] < -45 ? c * .2 : c; };
  const kinds = Object.keys(LIKE), C = Object.fromEntries(kinds.map(v => { const a = new Float64Array(T + 1); for (let t = 0; t < T; t++) a[t + 1] = a[t] + cost(v, t); return [v, a]; }));
  // whole sounds, not frames: a sound has a length, and an odd length costs
  const B = Array.from({ length: n + 1 }, () => new Float64Array(T + 1).fill(1e18)), P = Array.from({ length: n + 1 }, () => new Int32Array(T + 1).fill(-1)); B[0][0] = 0;
  for (let i = 0; i < n; i++) { const { v, opt } = S[i], a = C[v], mid = opt ? 0 : LONG[v] * pace * FPS, lo = opt ? 4 : 3, hi = opt ? T : Math.ceil(mid * 4.5) + 4; let run = 1e18, from = -1;
    for (let t = 0; t <= T; t++) { let b = 1e18, p = -1; if (opt) { b = B[i][t]; p = t; if (t >= lo && B[i][t - lo] - a[t - lo] < run) { run = B[i][t - lo] - a[t - lo]; from = t - lo; } if (run + a[t] + 2 < b) { b = run + a[t] + 2; p = from; } } else for (let d = lo; d <= hi && d <= t; d++) { const q = B[i][t - d]; if (q > 1e17) continue; const l = Math.log(d / mid) / .5, c = q + a[t] - a[t - d] + 1.6 * l * l; if (c < b) { b = c; p = t - d; } } B[i + 1][t] = b; P[i + 1][t] = p; } }
  const o = []; let t = T; if (B[n][T] > 1e17) return []; for (let i = n; i > 0; i--) { const s = P[i][t]; if (s < t) o.unshift([+(s / FPS).toFixed(2), S[i - 1].v]); t = s; } return o;
}
/** How well do marks sit on the recording? Shares of closed lips in quiet moments and of hissing sounds where it hisses: 0 to 1 */
export function fits(pcm, marks) { const H = hear(pcm), at = (v, ok) => { let n = 0, k = 0; marks.forEach(([t, m], i) => { if (m !== v) return; const a = Math.round(t * FPS), b = Math.min(H.T, Math.round((marks[i + 1]?.[0] ?? H.T / FPS) * FPS)); let hit = false; for (let x = a; x < b; x++) hit ||= ok(x); n++; if (hit) k++; }); return n ? k / n : null; }; return { lips: at('MBP', x => H.e[x] < -12 || H.f1[x] < -.8), hiss: at('SZ', x => H.hiss[x] > 0), quiet: at('rest', x => H.e[x] < -22) }; }
export const words = (text) => sounds(text).filter(s => s[1] > 0).map(s => s[0]);
export { voiced };
if (process.argv[2] === '--self-test' && /lips\.mjs$/.test(process.argv[1] || '')) {
  // a made voice with known times: buzz through two resonances, hiss, closures, pauses; lengths drawn at random, so the text alone cannot know them
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, F = { A: [750, 1300], E: [520, 1800], I: [300, 2250], O: [480, 900], U: [320, 750], TDNL: [330, 1500] }, text = 'Mama szyje buty, a Zosia pisze list. Tomek kupi masło!', truth = [], out = []; let ph = 0; const z = [0, 0, 0, 0];
  const add = (v, secs) => { truth.push([out.length / SR, v]); const n = Math.round(secs * SR), f = F[v]; for (let i = 0; i < n; i++) { const env = Math.min(1, i / 160, (n - i) / 160), no = rnd() * 2 - 1; let x; if (v === 'rest') x = no * .0008; else if (v === 'SZ') { x = (no - z[3]) * .1 * env; z[3] = no; } else if (v === 'FV') { x = (no - z[3]) * .025 * env; z[3] = no; } else if (v === 'MBP' || v === 'KGH') x = Math.sin(2 * Math.PI * 130 * i / SR) * .012 * env; else { ph += 125 / SR; let s = 0; for (let h = 1; h < 28; h++) { const q = 125 * h, g = 1 / (1 + ((q - f[0]) / 90) ** 2) + .6 / (1 + ((q - f[1]) / 130) ** 2); s += g * Math.sin(2 * Math.PI * ph * h); } x = s * (v === 'TDNL' ? .05 : .16) * env; } out.push(x); } };
  add('rest', .3); for (const w of text.split(' ')) { for (const [v, k] of sounds(w)) if (k) add(v, (v === 'MBP' || v === 'TDNL' ? .06 : .09) * (.55 + rnd() * 1.7)); if (/[,.!]$/.test(w)) add('rest', .15 + rnd() * .5); }
  const pcm = Float32Array.from(out), got = lips(pcm, text), at = (M, t) => { let v = 'rest'; for (const m of M) { if (m[0] > t) break; v = m[1]; } return v; }, share = M => { let k = 0, n = 0; for (let t = 0; t < out.length / SR; t += .01) { n++; if (at(M, t) === at(truth, t)) k++; } return k / n; };
  const { visemes } = await import('../engine/act.js'), env = []; for (let i = 0; i < pcm.length; i += 800) { let s = 0; for (let k = 0; k < 800; k++) s += (pcm[i + k] || 0) ** 2; env.push(Math.min(1, Math.sqrt(s / 800) * 8)); } const old = visemes({ text, env, hz: 20, secs: pcm.length / SR }).map(x => [x.t, x.v]), a = share(got), b = share(old), c = share(lips(pcm, 'Zupełnie inne słowa niż te, które słychać w nagraniu.')); const ok = a > .8 && a > b + .15 && c < .6; console.log(`the right mouth ${(a * 100).toFixed(0)} % of the time (text alone ${(b * 100).toFixed(0)} %, wrong words ${(c * 100).toFixed(0)} %)`); console.log(ok ? 'SELF-TEST PASS' : 'SELF-TEST FAIL'); process.exit(ok ? 0 : 1);
}
