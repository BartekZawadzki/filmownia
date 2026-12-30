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
struct Eye { c: vec4f, l: vec4f, s: vec4f };                  // c = x, y, half width, half height | l = shut 0..1, brow up, brow in, brow distance | s = skin: a colour, or with w = 1 the place on the plate to take it from
struct L { r: vec4f, cam: vec4f, a: vec4f, tint: vec4f, wind: vec4f, m: vec4f, m2: vec4f, dark: vec4f, teeth: vec4f, tongue: vec4f, head: vec4f, turn: vec4f, e: array<Eye, 2>, m3: vec4f, gaze: vec4f, sw: array<vec4f, 2>, swv: vec4f, fire: vec4f, lp: vec4f, lc: vec4f, j: array<vec4f, 4> };
// r = x, y, w, h in picture heights | cam = x, y, zoom, aspect | a = alpha, live face, aspect of the picture, time | m = corner left x, y, corner right x, y | m2 = open, corner up, round, chin y
// head = pivot x, y, radius, breath | turn = yaw, pitch, roll, depth | m3 = curve of the closed mouth, line width, lash height, whole figure | gaze = x, y, -, - | sw = pivot x, y, length, half width (hangs and swings); swv = how far
// fire = x, y, w, h of flames in the plate | lp = light x, y, reach, how strong | lc = its colour, how strong the flames move
// j = joints of a cut-out limb, root first: x, y on the plate, radius (half the width of the limb there; under 0 = turns what comes after it and draws nothing; 0 = end), turn in radians, clockwise
@group(1) @binding(0) var<uniform> l: L;
@group(1) @binding(1) var T: texture_2d<f32>;
@group(1) @binding(2) var M: texture_2d<f32>;                  // map: r = depth, g = moves in the wind
fn picture(uv: vec2f) -> vec4f { let c = textureSampleLevel(T, sm, uv, 0.); return c * step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.); }
fn live(uv0: vec2f) -> vec4f {
  let as_ = vec2f(l.a.z, 1.); var p = uv0 * as_; let pv = l.head.xy * as_;
  /* what hangs swings from its root */
  for (var i = 0; i < 2; i++) { let s = l.sw[i]; if (s.z > 0.) { let k = clamp((p.y - s.y) / s.z, 0., 1.); p.x -= l.swv[i] * pow(k, 1.5) * smoothstep(1.7, .75, abs(p.x - s.x * as_.x) / s.w) * smoothstep(1.35, 1., (p.y - s.y) / s.z); } }
  /* breath, then the head: a soft mask round it, or, when the figure is cut out, everything above the neck; rolled about the neck, turned by moving what is near more than what is far */
  p.y += l.head.w * smoothstep(pv.y - .1, pv.y + .35, p.y); if (l.m3.w > .5) { p.y += l.head.w * .55 * (1. - smoothstep(pv.y - .1, pv.y + .1, p.y)); }
  let hc = pv - vec2f(0., l.head.z); let q = (p - hc) / vec2f(l.head.z * .95, l.head.z * 1.15); let near = sqrt(max(0., 1. - min(1., dot(q, q)))); var w = smoothstep(1.55, .8, length(q)); if (l.m3.w > .5) { w = 1. - smoothstep(pv.y - .32 * l.head.z, pv.y + .75 * l.head.z, p.y); }
  let ro = -l.turn.z * w; let d = p - pv; p = pv + vec2f(d.x * cos(ro) - d.y * sin(ro), d.x * sin(ro) + d.y * cos(ro)); p -= vec2f(l.turn.x, l.turn.y) * l.turn.w * l.head.z * (w * .45 + near * w * .55);
  /* jaw and lips */
  let a = l.m.xy * as_; let b = l.m.zw * as_; let mc = (a + b) * .5; let ax = normalize(b - a + vec2f(1e-6, 0.)); let ay = vec2f(-ax.y, ax.x); let W = max(length(b - a) * .5, 1e-4); let o = p - mc; let wide = 1. - .28 * l.m2.z - .3 * min(1., l.m2.x * 1.4);
  let x = dot(o, ax) / (W * wide); let y = dot(o, ay); let am = max(0., 1. - x * x); let gap = l.m2.x * W * pow(am, .62); let side = smoothstep(2.1, .7, abs(x)); let bend = -l.m2.y * W * min(x * x, 1.4) * .55 * side + l.m3.x * am; /* fades beside the mouth, or the hair tears */ let up = gap * .2; let yy = y - bend; var c = vec4f(0.); var inside = false; let bm = bend - l.m3.x * am;
  let chin = max(l.m2.w, .01);
  if (abs(x) < 1. && yy > -up && yy < gap - up && gap > .0015) { inside = true; }
  let jaw = smoothstep(3.6, .5, abs(dot(o, ax)) / W); let drop = l.m2.x * W * .62 * jaw; let skip = l.m3.y * 1.5 * smoothstep(.0, .006, gap); var sy = y;   /* the jaw is wider than the mouth; the painted lip line is passed over, for an open mouth has its own */
  if (yy >= gap - up || abs(x) >= 1.) { if (yy > 0.) { let under = select(gap - up, 0., abs(x) >= 1.); let f = clamp((yy - under) / (chin * 1.9), 0., 1.); sy = y - mix(max(under, 0.) - skip, drop, smoothstep(0., .45, f)) * (1. - smoothstep(.62, 1., f)) - bm * exp(-yy * yy / (W * W * .3)); } }
  if (yy <= -up) { sy = y + (up - skip) * exp(-(yy + up) * (yy + up) / (W * W * .12)) - bm * exp(-yy * yy / (W * W * .3)); }
  p = mc + ax * dot(o, ax) * mix(1., 1. / wide, exp(-dot(o, o) / (W * W * 1.6))) + ay * sy;
  /* brows: pull the strip above the eye */
  for (var i = 0; i < 2; i++) { let e = l.e[i]; let ec = e.c.xy * as_; let bq = (p - ec + vec2f(0., e.l.w)) / vec2f(e.c.z * 1.7, e.l.w * .8); let g = exp(-dot(bq, bq) * 1.2) * smoothstep(-.5, -2.3, (p.y - ec.y) / e.c.w); let far = .55 * e.c.w; p.y += clamp(e.l.y, -far, far) * g; p.x += clamp(e.l.z, -far, far) * g; /* further than this and the picture folds over itself */ }
  /* eyes: the iris goes where the look goes; the painted lash line itself comes down and skin follows it */
  var skin = vec4f(-1.); for (var i = 0; i < 2; i++) { let e = l.e[i]; let q2 = (p - e.c.xy * as_) / e.c.zw; let aa = max(0., 1. - q2.x * q2.x); let top = -pow(aa, .55); let edge = top + 1.8 * pow(aa, .85) * e.l.x; let lash = l.m3.z * mix(.35 + .65 * pow(aa, .3), pow(aa, .6), e.l.x); let was = q2.y;
    if (abs(q2.x) < 1. && e.l.x > .01 && was < edge + .06 * (1. - e.l.x)) { if (was > edge - lash) { p.y -= (edge - top) * e.c.w; } else if (was > top - lash) { skin = vec4f(e.s.rgb, 1.); if (e.s.w > .5) { skin = vec4f(picture(e.s.xy).rgb, 1.); } } }
    else if (e.l.x > .9 && abs(q2.x) < 1.04 && was >= edge && length(q2) < 1.04 && lu(picture(p / as_)) > .75) { skin = vec4f(e.s.rgb, 1.); if (e.s.w > .5) { skin = vec4f(picture(e.s.xy).rgb, 1.); } } /* shut is shut: no white is left under the lashes, the lower line stays */
    else { let k = 1. - smoothstep(.3, 1.02, length(q2 * vec2f(1., .92))); p -= l.gaze.xy * e.c.zw * vec2f(.42, .3) * k; } }
  c = picture(p / as_); if (skin.a > 0.) { c = skin; }
  if (inside) { let ty = (yy + up) / gap; let lw = l.m3.y; c = vec4f(l.dark.rgb, 1.); let tx = x * 1.1; let tb = 1. - .46 * l.tongue.w * (1. - tx * tx); if (ty > tb) { c = vec4f(l.tongue.rgb * select(1., 1.13, ty > tb + .13 && ty < tb + .24 && abs(x) < .42), 1.); } if (yy + up < min(gap * .3, W * .2) * l.teeth.w && abs(x) < .86) { c = vec4f(l.teeth.rgb, 1.); } let ed = min((yy + up) * .75, gap - up - yy); if (ed < lw) { c = vec4f(l.dark.rgb * .22, 1.); } }
  return c;
}
fn skinof(uv: vec2f) -> vec4f { if (l.a.y > .5) { return live(uv); } return picture(uv); }
/* a cut-out limb: each piece is the same plate turned about its joints, seen through a mask that ends in a round cap, so an elbow closes like a hinge and never bends like rubber */
fn bones(uv: vec2f) -> vec4f {
  let as_ = vec2f(l.a.z, 1.); var p = uv * as_; var c = vec4f(0.); var drawn = 0; var way = vec2f(0., 1.);
  for (var k = 0; k < 4; k++) { let J = l.j[k]; if (J.z == 0. || J.z > 5.) { break; } let o = J.xy * as_; let d = p - o; let s = sin(-J.w); let q = cos(J.w); p = o + vec2f(d.x * q - d.y * s, d.x * s + d.y * q); if (J.z < 0.) { continue; }
    let e = p - o; var see = true; var more = false; if (k < 3) { more = l.j[k + 1].z > 0. && l.j[k + 1].z < 5.; }
    if (more) { let N = l.j[k + 1].xy * as_; way = normalize(N - o); let t = dot(e, way); see = (t <= length(N - o) || length(p - N) < l.j[k + 1].z) && (drawn == 0 || t >= 0. || length(e) < J.z); } else if (drawn > 0) { see = dot(e, way) >= 0. || length(e) < J.z; }
    var q2 = p; if (k < 3 && !more && l.j[k + 1].z > 5.) { let B = l.j[k + 1]; let N = B.xy * as_; let w = normalize(N - o); let f = p - N; let a = -B.w * smoothstep(-1.3, 1.3, dot(f, w) / (B.z - 10.)); q2 = N + vec2f(f.x * cos(a) - f.y * sin(a), f.x * sin(a) + f.y * cos(a)); }   /* a wrist bends over its length: a hinge there looks like a bracelet */
    if (see) { let x = skinof(q2 / as_); c = x + c * (1. - x.a); } drawn++; }
  return c;
}
fn h(p0: vec2f) -> f32 { var p = fract(p0 * vec2f(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
fn no(p: vec2f) -> f32 { let i = floor(p); let q = fract(p); let g = q * q * (3. - 2. * q); return mix(mix(h(i), h(i + vec2f(1., 0.)), g.x), mix(h(i + vec2f(0., 1.)), h(i + 1.), g.x), g.y); }
fn place(sc: vec2f) -> vec2f { let w = vec2f((sc.x - .5) * l.cam.w, sc.y - .5) / l.cam.z + l.cam.xy; return (w - l.r.xy) / l.r.zw; }
fn shade(sc: vec2f) -> vec4f {
  var uv = place(sc); let map = textureSampleLevel(M, sm, uv, 0.); let t = l.a.w; let uv0 = uv;
  uv -= l.wind.x * map.g * vec2f(sin(t * 2.1 - uv.y * 5. + uv.x * 3.) + .45 * sin(t * 3.7 + uv.x * 9.), .4 * cos(t * 1.7 + uv.x * 6.)) * .0075 + l.wind.yz * (map.r - .5);
  var burn = 0.; if (l.fire.z > 0.) { let f = (uv0 - l.fire.xy) / l.fire.zw; let c0 = picture(uv0).rgb; burn = smoothstep(0., .12, f.x) * smoothstep(1., .85, f.x) * smoothstep(0., .1, f.y) * smoothstep(1., .9, f.y) * smoothstep(.75, .95, c0.r) * smoothstep(.48, .72, c0.g) * l.lc.w; let n = uv0 * vec2f(l.a.z, 1.); uv += burn * vec2f((no(n * vec2f(26., 17.) + vec2f(0., t * 5.)) - .5) * .02 + (no(n * vec2f(48., 30.) + vec2f(9., t * 8.)) - .5) * .009, (no(n * vec2f(48., 30.) + vec2f(9., t * 8.)) - .5) * .026); }
  var c = vec4f(0.); if (l.j[0].z != 0.) { c = bones(uv); } else { c = skinof(uv); }
  var g = c.rgb * l.tint.rgb * (1. + burn * (no(vec2f(t * 4., uv0.x * 5.)) - .42) * .5);
  if (l.lp.w > 0.) { let as_ = vec2f(l.a.z, 1.); let d = (l.lp.xy - uv0) * as_; let e = .012; let sl = vec2f(textureSampleLevel(M, sm, uv0 + vec2f(e, 0.), 0.).r - textureSampleLevel(M, sm, uv0 - vec2f(e, 0.), 0.).r, textureSampleLevel(M, sm, uv0 + vec2f(0., e), 0.).r - textureSampleLevel(M, sm, uv0 - vec2f(0., e), 0.).r); let face = clamp(.45 - dot(sl, normalize(d + vec2f(1e-5, 0.))) * 5., 0., 1.6); let fall = exp(-dot(d, d) / (l.lp.z * l.lp.z)); g += (c.rgb * 1.1 + .05 * c.a) * l.lc.rgb * l.lp.w * fall * face; }
  return vec4f(g, c.a) * l.a.x;
}
@fragment fn layer(v: V) -> @location(0) vec4f { let d = vec2f(dpdx(v.uv.x), dpdy(v.uv.y)) * .25; return (shade(v.uv + d * vec2f(-1.5, -.5)) + shade(v.uv + d * vec2f(.5, -1.5)) + shade(v.uv + d * vec2f(1.5, .5)) + shade(v.uv + d * vec2f(-.5, 1.5))) * .25; }

// ---- air: what floats between the layers. a.x alpha, tint = colour, wind = kind, how many, size, speed
fn grain(p: vec2f, n: f32, t: f32, kind: f32, size: f32, sp: f32) -> f32 {
  var s = 0.; for (var k = 0; k < 3; k++) { let z = 1. + f32(k) * .55; let q0 = p * n * z + vec2f(f32(k) * 7.3, f32(k) * 3.1); var q = q0; if (kind < .5) { q += vec2f(sin(t * .31 + f32(k)) * .5 + t * .06, -t * .05) * sp; } else if (kind < 1.5) { q.y += t * 1.5 * sp * z; } else { q.y -= t * 1.1 * sp; q.x += t * .25 * sp; }
    let i = floor(q); let r = vec2f(h(i + 3.1), h(i + 8.7)); if (h(i + 1.7) < .45) { continue; } var o = fract(q) - (.25 + .5 * r); o.x += sin(t * (1. + r.x * 1.5) * sp + r.y * 6.3) * .16; var tw = 1.; if (kind < .5) { tw = .35 + .65 * (.5 + .5 * sin(t * (.6 + r.x) + r.y * 6.3)); } if (kind > .5 && kind < 1.5) { tw = .4 + .6 * h(i + floor(t * 6.)); } s += tw * smoothstep(size * (.5 + r.x), 0., length(o)) / z; }
  return s;
}
@fragment fn air(v: V) -> @location(0) vec4f {
  let uv = place(v.uv); let as_ = vec2f(l.r.z / l.r.w, 1.); if (any(uv < vec2f(0.)) || any(uv > vec2f(1.))) { return vec4f(0.); } let t = l.a.w; var s = 0.; let ed = smoothstep(0., l.turn.x, uv.x) * smoothstep(1., 1. - l.turn.x, uv.x) * smoothstep(0., l.turn.x, uv.y) * smoothstep(1., 1. - l.turn.x, uv.y);
  if (l.wind.x < 2.5) { s = grain(uv * as_, l.wind.y, t, l.wind.x, l.wind.z, l.wind.w); }
  else { let y = 1. - uv.y; let sway = (no(vec2f(y * 2.6 - t * .8 * l.wind.w, 3.)) - .5) * .55 * y; let x = uv.x - .5 - sway; let f = no(vec2f(x * 5. + 9., y * 3.4 - t * 1.05 * l.wind.w)) * .65 + no(vec2f(x * 11., y * 7. - t * 1.6 * l.wind.w)) * .35; let col = smoothstep(.09 + .3 * y, .0, abs(x)); s = smoothstep(.36, .62, f * (.55 + col * .6)) * col * smoothstep(0., .12, y) * smoothstep(1., .35, y); }
  let k = clamp(s * l.a.x * ed, 0., 1.); return vec4f(l.tint.rgb * k, k * l.tint.w);
}

// ---- a plate made ready once: twice the size with clean line edges, or thrown out of focus
@fragment fn grow(v: V) -> @location(0) vec4f { let S = vec2f(textureDimensions(T)); let q = v.uv * S - .5; let i = floor(q); let f = q - i; var c = vec4f(0.); for (var y = -1; y < 3; y++) { for (var x = -1; x < 3; x++) { let k = vec2f(cu(f.x - f32(x)), cu(f.y - f32(y))); c += textureLoad(T, clamp(vec2i(i) + vec2i(x, y), vec2i(0), vec2i(S) - 1), 0) * k.x * k.y; } } return clamp(c, vec4f(0.), vec4f(1.)); }
fn cu(x0: f32) -> f32 { let x = abs(x0); if (x < 1.) { return (1.5 * x - 2.5) * x * x + 1.; } if (x < 2.) { return ((-.5 * x + 2.5) * x - 4.) * x + 2.; } return 0.; }
fn px(q: vec2i) -> vec4f { return textureLoad(T, clamp(q, vec2i(0), vec2i(textureDimensions(T)) - 1), 0); }
fn lu(c: vec4f) -> f32 { return dot(c.rgb, vec3f(.3, .59, .11)) + c.a * .6; }
@fragment fn crisp(v: V) -> @location(0) vec4f { let q = vec2i(v.p.xy); let c = px(q); let n = px(q + vec2i(0, -1)); let s = px(q + vec2i(0, 1)); let e = px(q + vec2i(1, 0)); let w = px(q + vec2i(-1, 0)); let gx = lu(e) - lu(w); let gy = lu(s) - lu(n); let m = length(vec2f(gx, gy)); if (m < .035) { return mix(c, (c * 2. + n + s + e + w) / 6., .35); } let d = vec2f(gx, gy) / m; let a = textureSampleLevel(T, sm, (v.p.xy + d) / vec2f(textureDimensions(T)), 0.); let b = textureSampleLevel(T, sm, (v.p.xy - d) / vec2f(textureDimensions(T)), 0.); let la = lu(a) + lu(b) - 2. * lu(c); return mix(c, select(a, b, la > 0.), .55 * smoothstep(.0, .05, abs(la))); }
@fragment fn soft(v: V) -> @location(0) vec4f { var c = vec4f(0.); var w = 0.; for (var i = -14; i <= 14; i++) { let g = exp(-f32(i * i) / 72.); c += textureSampleLevel(T, sm, v.uv + l.r.xy * f32(i), 0.) * g; w += g; } return c / w; }

// ---- film: glow, colour, grain, weave
struct F { a: vec4f, b: vec4f, tone: vec4f, c: vec4f };       // a = drawing number, glow, grain, vignette | b = fade, flash, split, weave | c = w, h, blur x, blur y
@group(1) @binding(0) var<uniform> f: F;
@group(1) @binding(1) var S: texture_2d<f32>;
@group(1) @binding(2) var Bl: texture_2d<f32>;
@fragment fn blur(v: V) -> @location(0) vec4f { var c = vec3f(0.); var w = 0.; for (var i = -8; i <= 8; i++) { let g = exp(-f32(i * i) / 24.); var x = textureSampleLevel(S, sm, v.uv + f.c.zw * f32(i), 0.).rgb; if (f.c.w == 0.) { x *= smoothstep(.68, 1., dot(x, vec3f(.3, .59, .11))); } c += x * g; w += g; } return vec4f(c / w, 1.); }
@fragment fn film(v: V) -> @location(0) vec4f {
  let n = f.a.x; let uv = v.uv + (vec2f(h(vec2f(n, 1.)), h(vec2f(n, 2.))) - .5) * f.b.w; let e = vec2f(f.b.z, 0.);
  var c = vec3f(textureSampleLevel(S, sm, uv + e, 0.).r, textureSampleLevel(S, sm, uv, 0.).g, textureSampleLevel(S, sm, uv - e, 0.).b); c = 1. - (1. - clamp(c, vec3f(0.), vec3f(1.))) * (1. - clamp(textureSampleLevel(Bl, sm, uv, 0.).rgb * f.a.y, vec3f(0.), vec3f(1.)));
  let g = v.uv * f.c.xy / 1.7; let y = dot(c, vec3f(.3, .59, .11)); c = c * f.tone.rgb * .96 + .018; c += (no(g + h(vec2f(n, 3.)) * 91.) - .5) * f.a.z * (1. - y * .5);
  let q = (v.uv - .5) * vec2f(1., .92); c *= 1. - smoothstep(.36, .9, length(q)) * f.a.w; return vec4f(mix(c + f.b.y, vec3f(0.), f.b.x), 1.);
}
