// The oven: draws a frame at double size on the graphics card and hands back its pixels. Runs only in the maker's browser.
import { add, mul, sub, norm, cross, hex, mix } from './math.js'; import { build, palette } from './actor.js';
export async function oven({ w = 1920, h = 1080, ss = 2 } = {}) {
  const ad = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }); if (!ad) throw Error('no WebGPU here: use a current Chrome or Edge on a computer with a graphics card');
  const dev = await ad.requestDevice(), errors = []; dev.addEventListener('uncapturederror', e => errors.push(e.error.message)); dev.lost.then(i => errors.push('device lost: ' + i.message));
  const src = n => fetch(new URL(n, import.meta.url)).then(r => r.text()), mod = async n => { const m = dev.createShaderModule({ code: await src(n) }), i = await m.getCompilationInfo(); for (const x of i.messages) if (x.type === 'error') errors.push(`${n}:${x.lineNum} ${x.message}`); return m; };
  const [ma, mc] = await Promise.all([mod('actor.wgsl'), mod('comp.wgsl')]); if (errors.length) throw Error(errors.join('\n'));
  const T = GPUTextureUsage, B = GPUBufferUsage, F = GPUShaderStage.FRAGMENT, tex = (w, h, format, usage = T.RENDER_ATTACHMENT | T.TEXTURE_BINDING | T.COPY_SRC | T.COPY_DST) => dev.createTexture({ size: [w, h], format, usage }), HDR = 'rgba16float';
  const lay = e => dev.createBindGroupLayout({ entries: e.map((x, i) => ({ binding: i, visibility: F, ...x })) }), ub = { buffer: { type: 'uniform' } }, sb = { buffer: { type: 'read-only-storage' } }, tf = { texture: {} }, tu = { texture: { sampleType: 'unfilterable-float' } };
  const LA = lay([ub, sb, sb, sb]), LS = lay([{ sampler: {} }]), LI = lay([ub, tf, tu]), LL = lay([ub, tf, tf]);
  const over = { color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' } };
  const pipe = (m, layouts, entry, targets) => dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: layouts }), vertex: { module: m, entryPoint: 'vs' }, fragment: { module: m, entryPoint: entry, targets }, primitive: { topology: 'triangle-list' } });
  const [pA, pI, pL, pB, pF] = await Promise.all([pipe(ma, [LA], 'fs', [{ format: HDR }, { format: 'rgba32float' }]), pipe(mc, [LS, LI], 'ink', [{ format: HDR, blend: over }]), pipe(mc, [LS, LL], 'layer', [{ format: HDR, blend: over }]), pipe(mc, [LS, LL], 'blur', [{ format: HDR }]), pipe(mc, [LS, LL], 'film', [{ format: 'rgba8unorm' }])]);
  const smp = dev.createBindGroup({ layout: LS, entries: [{ binding: 0, resource: dev.createSampler({ magFilter: 'linear', minFilter: 'linear' }) }] }), W2 = w * ss, H2 = h * ss;
  const col = tex(W2, H2, HDR), aux = tex(W2, H2, 'rgba32float'), scene = tex(w, h, HDR), b1 = tex(w >> 2, h >> 2, HDR), b2 = tex(w >> 2, h >> 2, HDR), out = tex(w, h, 'rgba8unorm'), none = tex(1, 1, 'rgba8unorm'); dev.queue.writeTexture({ texture: none }, new Uint8Array([128, 0, 0, 255]), {}, [1, 1]);
  const row = Math.ceil(w * 4 / 256) * 256, back = dev.createBuffer({ size: row * h, usage: B.COPY_DST | B.MAP_READ });
  const buf = (d, usage) => { const b = dev.createBuffer({ size: Math.max(32, d.byteLength), usage: usage | B.COPY_DST }); dev.queue.writeBuffer(b, 0, d); trash.push(b); return b; }; let trash = [];
  const pass = (enc, targets, clear) => enc.beginRenderPass({ colorAttachments: targets.map(t => ({ view: t.createView(), loadOp: clear ? 'clear' : 'load', storeOp: 'store', clearValue: clear || undefined })) });
  const bind = (layout, u, a, b) => dev.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer: buf(u, B.UNIFORM) } }, { binding: 1, resource: a.createView() }, { binding: 2, resource: b.createView() }] });
  const full = (enc, p, group, targets, clear) => { const q = pass(enc, targets, clear); q.setPipeline(p); q.setBindGroup(0, smp); q.setBindGroup(1, group); q.draw(3); q.end(); };
  const pics = new Map(); async function picture(src) { if (pics.has(src)) return pics.get(src); const p = (async () => { let bmp; if (typeof src === 'function') { const c = new OffscreenCanvas(...(src.size || [2560, 1440])), g = c.getContext('2d'); src(g, c.width, c.height); bmp = await createImageBitmap(c); } else { const r = await fetch(src); if (!r.ok) throw Error(`picture missing: ${src} (${r.status})`); bmp = await createImageBitmap(await r.blob()); } const t = tex(bmp.width, bmp.height, 'rgba8unorm'); dev.queue.copyExternalImageToTexture({ source: bmp }, { texture: t, premultipliedAlpha: true }, [bmp.width, bmp.height]); return t; })(); pics.set(src, p); return p; }
  /** one actor into the big picture. A = { who, pose, camera, light } */
  function actor(enc, A) {
    const b = build(A.who, A.pose), K = A.camera, fwd = norm(sub(K.to, K.from)), right = norm(cross(fwd, [0, 1, 0])), up0 = cross(right, fwd), ro = K.roll || 0, r = add(mul(right, Math.cos(ro)), mul(up0, Math.sin(ro))), up = add(mul(up0, Math.cos(ro)), mul(right, -Math.sin(ro))), f = A.pose.face || {}, lt = A.light || {}, R = b.head.R;
    const d = Math.hypot(...sub(b.head.c, K.from)), u = new Float32Array(72), rows = [0, 1, 2].map(i => R.map(x => x[i])), M = f.mouth || [.021, 0, 0, 0], g = f.gaze || [0, 0, 1, 0];
    u.set([...K.from, Math.tan((K.lens || 30) * Math.PI / 360), ...r, w / h, ...up, Math.max(.05, d - 2.2), ...fwd, d + 3, ...norm(lt.from || [.5, .7, .6]), lt.shade ?? .12, ...(lt.rimFrom || [-.8, .5, -.6]), lt.rim ?? .8, ...(lt.tint || [1, 1, 1]), 0, ...rows[0], 0, ...rows[1], 0, ...rows[2], 0, ...b.head.c, 0, ...(f.lids || [.8, .8, .85, .85]), ...g, ...(f.brow || [0, 0, 0, 0]), ...M, ...(f.mouth2 || [0, 0, 0, 0]), ...b.look, W2, H2, b.groups, 1]);
    const bg = dev.createBindGroup({ layout: LA, entries: [buf(u, B.UNIFORM), buf(b.S, B.STORAGE), buf(b.G, B.STORAGE), buf(palette(A.who.colours), B.STORAGE)].map((x, i) => ({ binding: i, resource: { buffer: x } })) });
    const p = pass(enc, [col, aux], [0, 0, 0, 0]); p.setPipeline(pA); p.setBindGroup(0, bg); p.draw(3); p.end();
    const L = A.line || {}, k = new Float32Array([...hex((A.who.colours.line || ['#1a1016'])[0]), L.alpha ?? 1, (L.width ?? 1.5) * ss * h / 1080, L.depth ?? .012, L.slope ?? .75, ss]); full(enc, pI, bind(LI, k, col, aux), [scene]); return b;
  }
  const eyeOf = (e, l, i) => e ? [e.x, e.y, e.w, e.h, clamp1(1 - (l?.lids?.[i] ?? 1) / (e.at ?? .8)), (l?.brow?.[i] || 0) * (e.lift ?? 3), (i ? 1 : -1) * (l?.brow?.[i] || 0) * (e.knit ?? 1), e.brow ?? .05, ...hex(e.skin || '#d9a37c'), 1] : [-9, -9, .01, .01, 0, 0, 0, .05, 0, 0, 0, 1], clamp1 = x => Math.max(0, Math.min(1, x));
  /** a picture, or a painted face with its marks (rig) and a performance (face) */
  async function layer(enc, L, cam, t) {
    const P = await picture(L.pic), m = L.map ? await picture(L.map) : none, pa = P.width / P.height, r = L.at || (pa > 16 / 9 ? [-pa / 2, -.5, pa, 1] : [-8 / 9, -8 / 9 / pa, 16 / 9, 16 / 9 / pa]), G = L.rig, f = L.face, mo = f?.mouth || [0, 0, 0, 0], wide = G ? 1 : 0, par = L.depth ?? 1, u = new Float32Array(72);
    u.set([...r, (cam.x || 0) * par, (cam.y || 0) * par, 1 + ((cam.zoom || 1) - 1) * mix(1, par, .6), w / h, L.alpha ?? 1, wide, pa, t, ...(L.tint || [1, 1, 1]), 1, L.wind || 0, ...(L.shift || [0, 0]), 0]);
    if (G) { const M = G.mouth, hd = f?.head || [0, 0, 0]; u.set([M.left[0], M.left[1], M.right[0], M.right[1], clamp1(mo[1] / .021) * (M.open ?? .75), (mo[2] || 0) * (M.smile ?? 60), mo[3] || 0, M.chin, ...hex(M.dark || '#4a1418'), 1, ...hex(M.teeth || '#f1e8d8'), f?.mouth2?.[0] || 0, ...hex(M.tongue || '#b4483f'), f?.mouth2?.[1] || 0, ...G.head, ((f?.breath ?? .5) - .5) * (G.breath ?? .006), hd[0] * (G.turn ?? 1), hd[1] * (G.nod ?? 1), hd[2], G.near ?? .16], 20); for (let i = 0; i < 2; i++) u.set(eyeOf(G.eyes?.[i], f, i), 48 + i * 12); }
    full(enc, pL, bind(LL, u, P, m), [scene]);
  }
  /** shot = what a shot's draw(t) gave back: { camera: { x, y, zoom }, layers: [ { pic… } | { who, pose, camera } ], film: { glow, grain, … } } */
  async function draw(D, t, n) {
    const enc = dev.createCommandEncoder(), info = []; pass(enc, [scene], [...(D.back ? hex(D.back) : [0, 0, 0]), 1]).end();
    for (const L of D.layers) { if (L.who) info.push(actor(enc, L)); else await layer(enc, L, D.camera || {}, t); }
    const f = D.film || {}, a = [n, f.glow ?? .45, f.grain ?? .05, f.vignette ?? .5, f.fade || 0, f.flash || 0, f.split ?? .0004, f.weave ?? .0008, ...(f.tone || [1.02, 1, .97]), 0, w, h];
    full(enc, pB, bind(LL, new Float32Array([...a, 1.7 / (w >> 2), 0]), scene, none), [b1], [0, 0, 0, 1]); full(enc, pB, bind(LL, new Float32Array([...a, 0, 1.7 / (h >> 2)]), b1, none), [b2], [0, 0, 0, 1]); full(enc, pF, bind(LL, new Float32Array([...a, 0, 0]), scene, b2), [out], [0, 0, 0, 1]);
    enc.copyTextureToBuffer({ texture: out }, { buffer: back, bytesPerRow: row }, [w, h]); dev.queue.submit([enc.finish()]); await back.mapAsync(GPUMapMode.READ); const src = new Uint8Array(back.getMappedRange()), o = new Uint8Array(w * h * 4); if (row === w * 4) o.set(src); else for (let y = 0; y < h; y++) o.set(src.subarray(y * row, y * row + w * 4), y * w * 4); back.unmap(); for (const b of trash) b.destroy(); trash = []; if (errors.length) throw Error(errors.join('\n')); return { pixels: o, info };
  }
  return { draw, dev, w, h, info: ad.info, errors };
}
