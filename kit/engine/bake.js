// The page the oven opens: draws the asked frames of one shot and posts them to film.mjs. Drawings that do not change are drawn once.
import { oven } from './engine.js';
const say = (u, b) => fetch(u, { method: 'POST', body: b });
let O = null, key = '';
window.bake = async ({ shot, w, h, ss, frames, fps, stamp }) => {
  if (key !== `${w}x${h}x${ss}`) { O?.dev.destroy(); O = await oven({ w, h, ss }); key = `${w}x${h}x${ss}`; }
  const S = (await import(`/film/shots/${shot}.js?${stamp}`)).default, D = S.ready ? await S.ready() : null; let last = '', px = null, made = 0, trace = []; const t0 = performance.now();
  for (const n of frames) { const t = n / fps, d = S.draw(t, D); if (h > w && S.tall) d.camera = { ...d.camera, ...(typeof S.tall === 'function' ? S.tall(t, D) : S.tall) }; const k = JSON.stringify(d, (_, v) => typeof v === 'function' ? v.name : v instanceof Float32Array ? 0 : v) + Math.floor(t * 12) * (d.film?.still ? 0 : 1); if (k !== last) { const r = await O.draw(d, t, Math.floor(t * 12)); px = r.pixels; last = k; made++; const a = d.layers.filter(l => l.who), P = d.layers.find(l => l.face); trace.push({ n, t: +t.toFixed(4), actors: r.info.map((b, i) => ({ y: +(a[i].pose.at?.[1] || 0).toFixed(3), feet: ['L', 'R'].map(s => { const f = a[i].pose['foot' + s]; return f ? [...f.p.map(v => +v.toFixed(4)), f.down ? 1 : 0] : null; }), miss: Math.max(...Object.values(b.miss)), face: slim(a[i].pose.face) })), plate: P ? { ...slim(P.face), ...(P.view != null ? { view: P.view } : {}) } : null, ...(d.layers.some(l => l.bones) ? { limbs: d.layers.filter(l => l.bones).map(l => l.bones.map(b => +(b.turn || 0).toFixed(3))) } : {}), camera: d.camera || null, stir: stir(d.layers) }); }
    const r = await say(`/frame?shot=${shot}&n=${n}`, px); if (!r.ok) throw Error('frame refused: ' + await r.text()); }
  return JSON.stringify({ made, ms: performance.now() - t0, trace, card: O.info.vendor + ' ' + O.info.architecture });
};
const stir = L => { let h = 7; for (const l of L) for (const v of [...(l.at || []), l.alpha ?? 1, ...(l.sway || [])]) h = (h * 31 + Math.round(v * 1e5)) | 0; return h; };   // do the layers move by themselves, whatever the camera does?
const slim = f => f ? { v: f.viseme, open: +(f.mouth?.[1] || 0).toFixed(4), lid: +(f.lids?.[0] ?? 1).toFixed(2), blink: f.blink, loud: +(f.loud || 0).toFixed(2), head: f.head?.map(v => +v.toFixed(3)) } : null;
window.secs = async (shot, stamp) => { const S = (await import(`/film/shots/${shot}.js?${stamp}`)).default; return JSON.stringify({ secs: S.secs, says: S.says || null, talks: !!S.talks, voice: S.voice || null, still: S.still || '' }); };
window.ready = true;
