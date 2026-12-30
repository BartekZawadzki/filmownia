#!/usr/bin/env node
// What numbers can say about a baked shot. They find a sliding foot and a dead mouth; they do not say that a face is good.
//   node lib/judge.mjs --self-test
import { fileURLToPath } from 'node:url';
export function judge(S) {
  const T = S.trace, hz = 12, o = [], say = (rule, red, text) => o.push({ shot: S.shot, rule, red, say: text }), dur = S.secs;
  const actors = T[0]?.actors.length || 0;
  for (let a = 0; a < actors; a++) {
    let slip = 0, at = 0, sink = 0, planted = 0; for (let i = 1; i < T.length; i++) for (const f of [0, 1]) { const p = T[i - 1].actors[a]?.feet[f], q = T[i].actors[a]?.feet[f]; if (q && q[3]) { planted++; sink = Math.max(sink, Math.abs(q[1] - (T[i].actors[a].y || 0))); if (p && p[3] && T[i].t - T[i - 1].t < .13) { const d = Math.hypot(q[0] - p[0], q[2] - p[2]); if (d < .4 && d > slip) { slip = d; at = T[i].t; } } } }
    if (planted) { say('slide', slip > .01, `a standing foot moves ${(slip * 100).toFixed(1)} cm a drawing${slip > .01 ? ` at ${at.toFixed(2)} s` : ''} (limit 1)`); say('ground', sink > .015, `a standing foot is ${(sink * 100).toFixed(1)} cm off the ground (limit 1.5)`); }
    const miss = Math.max(...T.map(x => x.actors[a]?.miss || 0)); say('reach', miss > .02, `an arm or a leg falls ${(miss * 100).toFixed(1)} cm short of its goal (limit 2)`);
  }
  // a picture that stands; a camera that drifts over a frozen figure does not count as motion
  let hold = 0, hAt = 0; for (let i = 0; i < T.length; i++) { const e = T[i + 1]?.t ?? dur, d = e - T[i].t; if (d > hold) { hold = d; hAt = T[i].t; } } const keyOf = x => JSON.stringify(x.actors.length || x.plate ? [x.actors, x.plate] : x.camera); let run = 0, best = 0, bAt = 0, s0 = T[0]; for (let i = 1; i <= T.length; i++) { if (i < T.length && keyOf(T[i]) === keyOf(s0)) continue; run = (T[i]?.t ?? dur) - s0.t; if (run > best) { best = run; bAt = s0.t; } s0 = T[i]; } hold = Math.max(hold, best);
  say('held', hold > .75 && !S.still, `nothing changes for ${hold.toFixed(2)} s${hold > .75 ? ` from ${(best >= hold ? bAt : hAt).toFixed(2)} s${S.still ? ' on purpose: ' + S.still : ''}` : ''} (limit 0.75)`);
  // faces
  const F = T.map(x => ({ t: x.t, f: x.plate || x.actors.find(a => a.face)?.face })).filter(x => x.f); if (!F.length) { if (S.talks) say('mouth', true, 'somebody talks and no face is in the shot data'); return o; }
  if (S.talks) {
    const on = F.filter(x => x.f.loud > .2), open = on.filter(x => x.f.open > .002).length / (on.length || 1); let same = 0, m = 0, mAt = 0, q = null; for (const x of F) { if (x.f.loud > .2 && q && q.f.v === x.f.v && Math.abs(q.f.open - x.f.open) < .0015) same += 1 / hz; else same = x.f.loud > .2 ? 1 / hz : 0; if (same > m) { m = same; mAt = x.t; } q = x; }
    const kinds = new Set(on.map(x => x.f.v)).size; say('mouth', on.length < 3 || m > .34, `the same mouth for ${m.toFixed(2)} s of voice${m > .34 ? ` at ${mAt.toFixed(2)} s` : ''} (limit 0.34)`); say('shapes', kinds < Math.min(5, 2 + dur), `${kinds} mouth shapes in the voice (at least ${Math.min(5, Math.ceil(2 + dur))})`); say('open', open < .4, `mouth open in ${Math.round(open * 100)} % of the voice (at least 40)`);
    if (/[mbp]/i.test(S.says || '') && (S.says.match(/[mbp]/gi).length > 1)) say('lips', !F.some(x => x.f.v === 'MBP'), 'lips meet on m, b, p');
  }
  let bl = 0, long = 0, r = 0; for (const x of F) { if (x.f.lid < .12) { if (!r) bl++; r += 1 / hz; long = Math.max(long, r); } else r = 0; } if (dur > 5) say('blink', !bl || bl / dur > .6, `${bl} blinks in ${dur} s${bl / dur > .6 ? ': nervous (at most 6 in 10 s)' : ''}`); if (bl) say('lids', long > .34 && !S.still, `eyes shut for ${long.toFixed(2)} s at most (limit 0.34)`);
  if (dur > 1.5) { const span = [0, 1, 2].map(i => { const v = F.map(x => x.f.head?.[i] || 0); return Math.max(...v) - Math.min(...v); }), s = Math.max(...span); say('head', s < .012, `the head moves ${(s * 57.3).toFixed(1)} degrees (at least 0.7)`); }
  return o;
}
if (process.argv[2] === '--self-test' && fileURLToPath(import.meta.url) === process.argv[1]?.replace(/\//g, process.platform === 'win32' ? '\\' : '/')) {
  const V = ['A', 'MBP', 'E', 'O', 'TDNL', 'SZ'], good = () => ({ shot: 'x', secs: 6, talks: true, says: 'mama pali', trace: Array.from({ length: 72 }, (_, i) => ({ n: i * 2, t: i / 12, camera: null, plate: null, actors: [{ y: 0, miss: 0, feet: [[.1, 0, Math.floor(i / 8) * 1.2, i % 8 < 5 ? 1 : 0], [-.1, 0, Math.floor((i + 4) / 8) * 1.2, (i + 4) % 8 < 5 ? 1 : 0]], face: { v: V[i % 6], open: V[i % 6] === 'MBP' ? 0 : .01, lid: i % 40 === 20 ? 0 : .8, blink: 0, loud: .6, head: [Math.sin(i / 9) * .05, 0, 0] } }] })) });
  const each = f => S => { S.trace.forEach((x, i) => f(x, i)); return S; }, face = f => each((x, i) => f(x.actors[0].face, i)), BAD = { slide: each((x, i) => { x.actors[0].feet[0][2] += i * .03; }), ground: each(x => { x.actors[0].feet[0][1] = .05; }), reach: each((x, i) => { if (i === 9) x.actors[0].miss = .09; }), held: S => { for (let i = 21; i < 34; i++) S.trace[i] = { ...JSON.parse(JSON.stringify(S.trace[20])), t: i / 12 }; return S; }, mouth: face((f, i) => { if (i > 20 && i < 30) { f.v = 'A'; f.open = .01; } }), shapes: face((f, i) => { f.v = i % 2 ? 'A' : 'MBP'; }), open: face((f, i) => { if (i % 6 !== 2) f.open = 0; }), lips: face(f => { if (f.v === 'MBP') f.v = 'I'; }), blink: face(f => { f.lid = .8; }), lids: face((f, i) => { if (i > 10 && i < 18) f.lid = 0; }), head: face(f => { f.head = [0, 0, 0]; }) };
  let bad = 0; const g = judge(good()).filter(r => r.red); if (g.length) { bad++; console.log('sound shot is red: ' + g.map(r => r.rule + ' ' + r.say)); } for (const [k, f] of Object.entries(BAD)) { const hit = judge(f(good())).some(r => r.red && r.rule === k); if (!hit) bad++; console.log(`${hit ? 'caught' : 'MISSED'}  ${k}`); } console.log(bad ? `SELF-TEST FAIL ${bad}` : `SELF-TEST PASS ${Object.keys(BAD).length} faults`); process.exit(bad ? 1 : 0);
}
