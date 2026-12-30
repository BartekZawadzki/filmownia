struct V { @builtin(position) p: vec4f, @location(0) uv: vec2f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> V { let q = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); return V(vec4f(q * 2. - 1., 0., 1.), vec2f(q.x, 1. - q.y)); }
@group(0) @binding(0) var sm: sampler;

// ---- ink: a line where the thing, the depth or the slope changes; then four pixels become one
struct Ink { col: vec4f, w: vec4f };                          // w = width in px of the big picture, depth step, slope step, -
@group(1) @binding(0) var<uniform> k: Ink;
@group(1) @binding(1) var A: texture_2d<f32>;
@group(1) @binding(2) var B: texture_2d<f32>;
fn at(q: vec2i) -> vec4f { return textureLoad(B, clamp(q, vec2i(0), vec2i(textureDimensions(B)) - 1), 0); }
fn inked(q: vec2i) -> vec4f {
  let c = at(q); let col = textureLoad(A, clamp(q, vec2i(0), vec2i(textureDimensions(A)) - 1), 0); var e = 0.;
  for (var i = 0; i < 8; i++) { let a = f32(i) * .7854; let d = at(q + vec2i(round(vec2f(cos(a), sin(a)) * k.w.x))); let mn = min(c.y, d.y);
    let root = min(c.x, d.x) == 20. && max(c.x, d.x) < 60. && abs(d.y - c.y) < .006;                    // a lock grows out of the cap: no line at its root
    if (d.x != c.x && !root && (d.y > c.y || d.y >= 1e3)) { e = max(e, 1.); }                              // on the near side only: one line, not two
    else if (abs(d.y - c.y) > k.w.y * mn && d.y > c.y) { e = max(e, 1.); }
    else if (c.x > 0. && d.x == c.x && length(d.zw - c.zw) > k.w.z) { e = max(e, .55); } }
  return mix(col, vec4f(k.col.rgb, 1.) * col.a, e * k.col.a * col.a);
}
@fragment fn ink(v: V) -> @location(0) vec4f { let q = vec2i(v.p.xy) * i32(k.w.w); if (k.w.w < 1.5) { return inked(q); } return (inked(q) + inked(q + vec2i(1, 0)) + inked(q + vec2i(0, 1)) + inked(q + vec2i(1, 1))) * .25; }

// ---- a layer: a picture, moved, scaled, warped; a painted face that lives
struct Eye { c: vec4f, l: vec4f, s: vec4f };                  // c = x, y, half width, half height | l = shut 0..1, brow up, brow in, brow distance | s = skin colour, lash
struct L { r: vec4f, cam: vec4f, a: vec4f, tint: vec4f, wind: vec4f, m: vec4f, m2: vec4f, dark: vec4f, teeth: vec4f, tongue: vec4f, head: vec4f, turn: vec4f, e: array<Eye, 2> };
// r = x, y, w, h in picture heights | cam = x, y, zoom, aspect | a = alpha, live face, aspect of the picture, time | m = corner left x, y, corner right x, y | m2 = open, corner up, round, chin y
// head = pivot x, y, radius, breath | turn = yaw, pitch, roll, depth
@group(1) @binding(0) var<uniform> l: L;
@group(1) @binding(1) var T: texture_2d<f32>;
@group(1) @binding(2) var M: texture_2d<f32>;                  // map: r = depth, g = moves in the wind
fn picture(uv: vec2f) -> vec4f { let c = textureSampleLevel(T, sm, uv, 0.); return c * step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.); }
fn live(uv0: vec2f) -> vec4f {
  let as_ = vec2f(l.a.z, 1.); var p = uv0 * as_; let pv = l.head.xy * as_;
  // breath, then the head: a soft mask round it, rolled about the neck, turned by moving what is near more than what is far
  p.y += l.head.w * smoothstep(pv.y - .1, pv.y + .35, p.y);
  let hc = pv - vec2f(0., l.head.z); let q = (p - hc) / vec2f(l.head.z * .95, l.head.z * 1.15); let near = sqrt(max(0., 1. - min(1., dot(q, q)))); let w = smoothstep(1.55, .8, length(q));
  let ro = -l.turn.z * w; let d = p - pv; p = pv + vec2f(d.x * cos(ro) - d.y * sin(ro), d.x * sin(ro) + d.y * cos(ro)); p -= vec2f(l.turn.x, l.turn.y) * l.turn.w * l.head.z * (w * .45 + near * .55);
  // jaw and lips
  let a = l.m.xy * as_; let b = l.m.zw * as_; let mc = (a + b) * .5; let ax = normalize(b - a); let ay = vec2f(-ax.y, ax.x); let W = length(b - a) * .5; let o = p - mc; let wide = 1. - .28 * l.m2.z;
  let x = dot(o, ax) / (W * wide); let y = dot(o, ay); let am = max(0., 1. - x * x); let gap = l.m2.x * W * pow(am, .62); let side = smoothstep(2.1, .7, abs(x)); let bend = -l.m2.y * W * min(x * x, 1.4) * .55 * side; /* fades beside the mouth, or the hair tears */ let up = gap * .2; let yy = y - bend; var c = vec4f(0.); var inside = false;
  let chin = max(l.m2.w, .01);
  if (abs(x) < 1. && yy > -up && yy < gap - up && gap > .0015) { inside = true; }
  let drop = l.m2.x * W * .8 * side; var sy = y;
  if (yy >= gap - up || abs(x) >= 1.) { if (yy > 0.) { let under = select(gap - up, 0., abs(x) >= 1.); let f = clamp((yy - under) / (chin * 1.9), 0., 1.); sy = y - mix(max(under, 0.), drop * .9, smoothstep(0., .5, f)) * (1. - smoothstep(.62, 1., f)) - bend * exp(-yy * yy / (W * W * .3)); } }
  if (yy <= -up) { sy = y + up * exp(-(yy + up) * (yy + up) / (W * W * .12)) - bend * exp(-yy * yy / (W * W * .3)); }
  p = mc + ax * dot(o, ax) * mix(1., 1. / wide, exp(-dot(o, o) / (W * W * 1.6))) + ay * sy;
  // brows: pull the strip above the eye
  for (var i = 0; i < 2; i++) { let e = l.e[i]; let ec = e.c.xy * as_; let bq = (p - ec + vec2f(0., e.l.w)) / vec2f(e.c.z * 1.7, e.l.w * .8); let g = exp(-dot(bq, bq) * 1.2); p.y += e.l.y * g; p.x += e.l.z * g; }
  c = picture(p / as_);
  if (inside) { let ty = (yy + up) / gap; c = vec4f(l.dark.rgb, 1.); if (ty < .3 * l.teeth.w) { c = vec4f(l.teeth.rgb, 1.); } let tx = x * 1.15; if (ty > 1. - .42 * l.tongue.w * (1. - tx * tx)) { c = vec4f(l.tongue.rgb, 1.); } let ed = min(yy + up, gap - up - yy); c = vec4f(mix(l.dark.rgb * .35, c.rgb, smoothstep(.0006, .0022, ed)), 1.); }
  // lids: skin comes down over the eye and the lash line rides on its edge
  for (var i = 0; i < 2; i++) { let e = l.e[i]; let q2 = (p - e.c.xy * as_) / e.c.zw; let aa = max(0., 1. - q2.x * q2.x); if (abs(q2.x) < 1. && e.l.x > .01) { let top = -pow(aa, .55); let low = .8 * pow(aa, .75); let edge = mix(top, low, e.l.x); if (q2.y > top - .12 && q2.y < edge) { c = vec4f(e.s.rgb * (1. - .1 * smoothstep(edge - .7, edge, q2.y)), 1.); } if (abs(q2.y - edge) < .13 * pow(aa, .3)) { c = vec4f(l.dark.rgb * .4, 1.); } } }
  return c;
}
@fragment fn layer(v: V) -> @location(0) vec4f {
  let w = vec2f((v.uv.x - .5) * l.cam.w, v.uv.y - .5) / l.cam.z + l.cam.xy; var uv = (w - l.r.xy) / l.r.zw; let map = textureSampleLevel(M, sm, uv, 0.); let t = l.a.w;
  uv -= l.wind.x * map.g * vec2f(sin(t * 2.1 - uv.y * 5. + uv.x * 3.) + .45 * sin(t * 3.7 + uv.x * 9.), .4 * cos(t * 1.7 + uv.x * 6.)) * .0075 + l.wind.yz * (map.r - .5);
  var c = picture(uv); if (l.a.y > .5) { c = live(uv); }
  return vec4f(c.rgb * l.tint.rgb, c.a) * l.a.x;
}

// ---- film: glow, colour, grain, weave
struct F { a: vec4f, b: vec4f, tone: vec4f, c: vec4f };       // a = drawing number, glow, grain, vignette | b = fade, flash, split, weave | c = w, h, blur x, blur y
@group(1) @binding(0) var<uniform> f: F;
@group(1) @binding(1) var S: texture_2d<f32>;
@group(1) @binding(2) var Bl: texture_2d<f32>;
@fragment fn blur(v: V) -> @location(0) vec4f { var c = vec3f(0.); var w = 0.; for (var i = -8; i <= 8; i++) { let g = exp(-f32(i * i) / 24.); var x = textureSampleLevel(S, sm, v.uv + f.c.zw * f32(i), 0.).rgb; if (f.c.w == 0.) { x *= smoothstep(.68, 1., dot(x, vec3f(.3, .59, .11))); } c += x * g; w += g; } return vec4f(c / w, 1.); }
fn h(p0: vec2f) -> f32 { var p = fract(p0 * vec2f(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
fn no(p: vec2f) -> f32 { let i = floor(p); let q = fract(p); let g = q * q * (3. - 2. * q); return mix(mix(h(i), h(i + vec2f(1., 0.)), g.x), mix(h(i + vec2f(0., 1.)), h(i + 1.), g.x), g.y); }
@fragment fn film(v: V) -> @location(0) vec4f {
  let n = f.a.x; let uv = v.uv + (vec2f(h(vec2f(n, 1.)), h(vec2f(n, 2.))) - .5) * f.b.w; let e = vec2f(f.b.z, 0.);
  var c = vec3f(textureSampleLevel(S, sm, uv + e, 0.).r, textureSampleLevel(S, sm, uv, 0.).g, textureSampleLevel(S, sm, uv - e, 0.).b); c = 1. - (1. - clamp(c, vec3f(0.), vec3f(1.))) * (1. - clamp(textureSampleLevel(Bl, sm, uv, 0.).rgb * f.a.y, vec3f(0.), vec3f(1.)));
  let g = v.uv * f.c.xy / 1.7; let y = dot(c, vec3f(.3, .59, .11)); c = c * f.tone.rgb * .96 + .018; c += (no(g + h(vec2f(n, 3.)) * 91.) - .5) * f.a.z * (1. - y * .5);
  let q = (v.uv - .5) * vec2f(1., .92); c *= 1. - smoothstep(.36, .9, length(q)) * f.a.w; return vec4f(mix(c + f.b.y, vec3f(0.), f.b.x), 1.);
}
