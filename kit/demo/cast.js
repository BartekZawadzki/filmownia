// The people of the film. One entry a person, used by every shot: that is what keeps a face the same.
// a lock: [radius at the root, at the tip, points…] in the space of the head (x to her left, y up, z to the front)
const fringe = [[-.066, -.078, .012], [-.043, -.056, .034], [-.018, -.026, .042], [.008, .012, .038], [.032, .04, .043], [.055, .064, .03], [.07, .082, .008]];
const locks = [
  ...fringe.map(([x, tx, ty]) => { const z = Math.sqrt(Math.max(0, .0105 - x * x * .95)); return [.021, .0022, [x * .55, .1, z * .45], [x * .95, .088, z * .82], [(x + tx) * .52, .066, z * .985], [tx, ty, z * 1.0 + .004]]; }),
  ...[-1, 1].flatMap(e => [[.023, .0025, [e * .06, .08, .0], [e * .083, .045, .014], [e * .0875, -.005, .018], [e * .08, -.056, .024]], [.026, .003, [e * .06, .075, -.03], [e * .087, .025, -.024], [e * .09, -.035, -.03], [e * .078, -.092, -.024]], [.028, .003, [e * .05, .07, -.06], [e * .078, .02, -.068], [e * .08, -.045, -.07], [e * .064, -.108, -.06]]]),
  ...[-.04, .005, .046].map((x, i) => [.03, .003, [x, .08, -.07], [x * 1.25, .03, -.1], [x * 1.3, -.045, -.1], [x * 1.1, -.118 + (i % 2) * .012, -.08]]),
  [.012, .0016, [.0, .13, -.02], [.018, .15, -.03], [.04, .152, -.022]],
];
export const TOLA = {
  colours: { skin: ['#f0c49c', '#b97a5e'], hair: ['#8a3f22', '#4c1c1a'], coat: ['#2f5e7c', '#173450'], trousers: ['#4d4650', '#29242f'], white: ['#fbf3e4', '#c9bdb8'], iris: ['#58a28c', '#1d4d4c'], line: ['#1c0f14', '#1c0f14'], blush: ['#e08d70', '#a86050'], mouth: ['#c4564c', '#4f1519'], rim: ['#ffe3a6', '#ffe3a6'], scarf: ['#d8923a', '#8f4a24'], boots: ['#6b4630', '#38211c'], shirt: ['#e9dcc3', '#a8937f'], metal: ['#e6c46a', '#8a5f2c'] },
  face: { eye: 1.3, wide: 1.03, jaw: .97, chin: .95, nose: .88, tip: .85, lash: 1.15 }, hair: locks, scarf: true, skirt: .3,
};
