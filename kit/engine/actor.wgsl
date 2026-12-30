// One actor as a field of soft shapes, traced per pixel. Nothing here runs while people watch: it is baked.
// A shape: a = kind, group, colour, line id | b = blend, op (0 add, 1 cut), - , - | p,q = points in the world | r = radii | m = turn into its own space (3 rows)
struct Shape { a: vec4f, b: vec4f, p: vec4f, q: vec4f, r: vec4f, m0: vec4f, m1: vec4f, m2: vec4f };
struct Group { c: vec4f, n: vec4f };                       // c = ball round the group, n = first, count
struct U {
  eye: vec4f, right: vec4f, up: vec4f, fwd: vec4f,          // w: tan of half the lens, aspect, near, far
  sun: vec4f, rim: vec4f, tint: vec4f,                      // sun.w = how far shade goes, rim.w = strength
  h0: vec4f, h1: vec4f, h2: vec4f, hp: vec4f,               // head: rows of world to head, place
  lid: vec4f,                                               // upper L, upper R, lower L, lower R (0 shut .. 1 open)
  gaze: vec4f,                                              // x, y, pupil, wet
  brow: vec4f,                                              // inner L, inner R, outer L, outer R (metres up)
  mouth: vec4f,                                             // half width, open, corner, round
  mout2: vec4f,                                             // teeth, tongue, jaw, blush
  look: vec4f,                                              // eye size, brow weight, lash, crease
  size: vec4f,                                              // w, h, groups, lines
};
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> S: array<Shape>;
@group(0) @binding(2) var<storage, read> G: array<Group>;
@group(0) @binding(3) var<storage, read> C: array<vec4f>;   // colours: lit, shade, two each

fn smin(a: f32, b: f32, k: f32) -> f32 { let h = max(k - abs(a - b), 0.) / max(k, 1e-5); return min(a, b) - h * h * k * .25; }
fn cone(p: vec3f, a: vec3f, b: vec3f, r1: f32, r2: f32) -> f32 {
  let ba = b - a; let l2 = dot(ba, ba); let rr = r1 - r2; let a2 = l2 - rr * rr; let il2 = 1. / l2;
  let pa = p - a; let y = dot(pa, ba); let z = y - l2; let xv = pa * l2 - ba * y; let x2 = dot(xv, xv); let y2 = y * y * l2; let z2 = z * z * l2;
  let k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) { return sqrt(x2 + z2) * il2 - r2; }
  if (sign(y) * a2 * y2 < k) { return sqrt(x2 + y2) * il2 - r1; }
  return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}
fn one(s: Shape, p: vec3f) -> f32 {
  if (s.a.x < .5) { return cone(p, s.p.xyz, s.q.xyz, s.r.x, s.r.y); }
  let d = p - s.p.xyz; let q = vec3f(dot(s.m0.xyz, d), dot(s.m1.xyz, d), dot(s.m2.xyz, d));
  if (s.a.x < 1.5) { let k0 = length(q / s.r.xyz); let k1 = length(q / (s.r.xyz * s.r.xyz)); return k0 * (k0 - 1.) / max(k1, 1e-4); }
  let e = abs(q) - s.r.xyz + s.r.w; return length(max(e, vec3f(0.))) + min(max(e.x, max(e.y, e.z)), 0.) - s.r.w;
}
struct Hit { d: f32, col: f32, id: f32 };
fn field(p: vec3f) -> Hit {
  var o = Hit(1e3, 0., 0.);
  for (var g = 0u; g < u32(u.size.z); g++) {
    let gr = G[g]; let far = length(p - gr.c.xyz) - gr.c.w; if (far > o.d || far > .35) { if (far > .35) { if (far < o.d) { o.d = far; o.col = 0.; o.id = 0.; } } continue; }
    var d = 1e3; var near = 1e3; var col = 0.; var id = 0.;
    for (var i = u32(gr.n.x); i < u32(gr.n.x + gr.n.y); i++) {
      let s = S[i]; let e = one(s, p);
      if (s.b.y > .5) { d = -smin(-d, e, s.b.x); continue; }
      if (e < near) { near = e; col = s.a.z; id = s.a.w; }
      d = smin(d, e, s.b.x);
    }
    if (d < o.d) { o = Hit(d, col, id); }
  }
  return o;
}
fn normal(p: vec3f, e: f32) -> vec3f { let k = vec2f(1., -1.); return normalize(k.xyy * field(p + k.xyy * e).d + k.yyx * field(p + k.yyx * e).d + k.yxy * field(p + k.yxy * e).d + k.xxx * field(p + k.xxx * e).d); }

struct V { @builtin(position) p: vec4f, @location(0) uv: vec2f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> V { let q = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); return V(vec4f(q * 2. - 1., 0., 1.), q * 2. - 1.); }
struct O { @location(0) col: vec4f, @location(1) aux: vec4f };

fn band(x: f32, w: f32) -> f32 { return smoothstep(w + .0004, w - .0004, abs(x)); }
// The features are drawn on the skin, as in a cel: x runs round the head, so they turn with it and stay the same from every side.
fn face(l: vec3f, base: vec3f, shade: f32) -> vec4f {
  let R = .088; let s = atan2(l.x, l.z + .012) * R; let y = l.y; var c = base; var ink = 0.;
  if (l.z < -.01) { return vec4f(c, 0.); }
  let line = C[2 * 6].rgb; let dark = mix(1., .72, shade);
  // blush
  for (var k = 0; k < 2; k++) { let q = (vec2f(abs(s) - .046, y + .022)) / vec2f(.02, .011); c = mix(c, C[2 * 7].rgb * dark, .55 * u.mout2.w * exp(-dot(q, q))); break; }
  for (var k = 0; k < 2; k++) {
    let sd = select(-1., 1., k == 0); let up = select(u.lid.y, u.lid.x, k == 0); let lo = select(u.lid.w, u.lid.z, k == 0);
    let ew = .0195 * u.look.x; let x = (s * sd - .0345) / ew; let hy = y - .004 - .0018 * x;   // the outer corner stands a little higher
    let a = max(0., 1. - x * x); let top = mix(-.0045, .0125 * u.look.x, up) * pow(a, .55) * (1. - .16 * x) - .001; let bot = -.0085 * u.look.x * lo * pow(a, .8) - .001;
    if (abs(x) < 1. && hy < top && hy > bot) {
      var e = C[2 * 4].rgb * mix(1., .78, shade);
      let ic = vec2f(.0345 * sd + u.gaze.x * .0085, .0045 + u.gaze.y * .006); let d = vec2f(s, y) - ic; let r = length(d * vec2f(1.12, .92)); let ir = .0098 * u.look.x;
      if (r < ir) { e = mix(C[2 * 5 + 1].rgb, C[2 * 5].rgb, smoothstep(.004, -.008, d.y)); if (r > ir - .0013) { e = line; } if (r < ir * .44 * u.gaze.z) { e = line; } }
      e = mix(e, e * .62, smoothstep(top - .0046, top - .0038, hy));                          // the lid throws a shade
      let g1 = length((d - vec2f(-.0032, .0042)) * vec2f(1., .85)); if (g1 < .0027 && r < ir + .001) { e = vec3f(1.); } if (length(d - vec2f(.0034, -.0042)) < .0012 + .001 * u.gaze.w && r < ir) { e = vec3f(.96); }
      if (u.gaze.w > .01) { e = mix(e, vec3f(.93, .97, 1.), step(hy, bot + .0028 * u.gaze.w)); }
      c = e;
    }
    // lash: thick outside, thin inside; lower line; crease
    if (abs(x) < 1.12) {
      let xx = clamp(x, -1., 1.); let aa = max(0., 1. - xx * xx); let t2 = mix(-.0045, .0125 * u.look.x, up) * pow(aa, .55) * (1. - .16 * xx) - .001; let th = u.look.z * mix(.0009, .0024, smoothstep(-1., .8, x)) * smoothstep(1.12, .96, abs(x));
      if (hy > t2 - .0004 && hy < t2 + th) { ink = 1.; }
      let b2 = -.0085 * u.look.x * lo * pow(aa, .8) - .001; if (x > -.35 && band(hy - b2, .0005 * smoothstep(-.35, .7, x) + .0001) > .5) { ink = .8; }
      let cr = t2 + .0052 + .0015 * x; if (x > -.75 && x < .95 && up > .25 && band(hy - cr, .00042 * u.look.w) > .5) { ink = .55; }
    }
    // brow
    let bi = select(u.brow.y, u.brow.x, k == 0); let bo = select(u.brow.w, u.brow.z, k == 0); let bx = (s * sd - .0335) / .0235; if (abs(bx) < 1.) { let m = (bx + 1.) * .5;
      let by = .0285 + mix(bi, bo, m) + .0052 * sin(m * 2.6); let th = u.look.y * .0026 * (1. - .75 * m) * smoothstep(1., .9, abs(bx)); if (abs(y - by) < th) { c = C[2 * 1 + 1].rgb; ink = max(ink, 0.); if (abs(y - by) > th - .0006) { ink = .7; } } }
  }
  // mouth: the line of the lips, then what lies between them
  let mw = u.mouth.x; let mx = s / mw; let my = -.0565; let am = max(0., 1. - mx * mx); let cor = u.mouth.z * mx * mx;
  let op = u.mouth.y; let tu = my + cor + op * .24 * pow(am, .6) + .0008 * (1. - abs(mx)); let tl = my + cor - op * .76 * pow(am, mix(.5, .8, u.mouth.w));
  if (abs(mx) < 1.) {
    if (op > .0016 && y < tu && y > tl) {
      c = C[2 * 8 + 1].rgb; let gap = tu - tl; if (u.mout2.x > .01 && y > tu - min(gap * .55, .0046) * u.mout2.x) { c = C[2 * 4].rgb * mix(.97, .8, shade); }
      let ty = (y - (tl - .001)) / max(gap, .001); let tw = mx * 1.25; if (ty < .16 + .46 * u.mout2.y * (1. - tw * tw)) { c = C[2 * 8].rgb; }
    }
    if (band(y - tu, .0007 + .0003 * am) > .5) { ink = 1.; }
    if (op > .0016 && band(y - tl, .0006) > .5) { ink = .85; }
    if (abs(mx) < .42 && band(y - (tl - .0062), .00045 * (1. - abs(mx) * 2.)) > .5) { ink = .45; }   // shade under the lower lip
  }
  // nose: one short line on the shaded side and a nostril
  let nx = s + .0012 * 1.; if (band(length(vec2f(nx, (y + .0275) * 1.6)) - .0052, .0005) > .5 && y < -.0275 && nx > -.0045 && nx < .0042) { ink = .6; }
  return vec4f(c, ink);
}

@fragment fn fs(v: V) -> O {
  let ro = u.eye.xyz; let rd = normalize(u.fwd.xyz + u.right.xyz * v.uv.x * u.eye.w * u.right.w + u.up.xyz * v.uv.y * u.eye.w);
  var t = u.up.w; var h = Hit(1., 0., 0.); var hit = false; let tm = u.fwd.w; let px = u.eye.w * 2. / u.size.y;
  for (var i = 0; i < 150; i++) { h = field(ro + rd * t); if (h.d < px * t * .35 && h.id > 0.) { hit = true; break; } t += max(h.d * .9, px * t * .3); if (t > tm) { break; } }
  if (!hit) { return O(vec4f(0.), vec4f(0., 1e4, 0., 0.)); }
  let p = ro + rd * t; let n = normal(p, max(.0008, px * t * .8)); let L = u.sun.xyz; let nl = dot(n, L);
  // hard shade: turned away, or something stands between
  var sh = step(nl, u.sun.w); if (sh < .5) { var s = .016; let o = p + n * .007; for (var i = 0; i < 48; i++) { let d = field(o + L * s).d; if (d < .0004) { sh = 1.; break; } s += max(d, .003); if (s > .7) { break; } } }
  let ci = u32(h.col + .5); var c = mix(C[2u * ci].rgb, C[2u * ci + 1u].rgb, sh); var ink = 0.; var id = h.id;
  let l0 = p - u.hp.xyz; let l = vec3f(dot(u.h0.xyz, l0), dot(u.h1.xyz, l0), dot(u.h2.xyz, l0));
  if (ci == 0u && u.size.w > 0. && abs(l.y) < .12 && l.z > -.02 && length(l) < .16 && h.id < 1.5) { let f = face(l, c, sh); c = f.rgb; ink = f.a; }
  if (ci == 1u) { let k = dot(normalize(l), normalize(vec3f(.15, .75, .65))); let w = .035 + .02 * sin(h.id * 7.3); if (abs(k - .9) < w * .55 && sh < .5) { c = min(c * vec3f(1.5, 1.42, 1.3) + .06, vec3f(1.)); } }   // the ring of light on hair
  let ri = pow(1. - max(dot(n, -rd), 0.), 3.) * step(.15, dot(n, normalize(u.rim.xyz))); if (ri > .28 && u.rim.w > 0.) { c = mix(c, C[2 * 9].rgb, u.rim.w); }
  c = mix(c, C[2 * 6].rgb, ink) * u.tint.rgb;
  return O(vec4f(c, 1.), vec4f(id, t, n.x * .5 + n.y, n.z));
}
