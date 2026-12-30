/* Home hero: a small shop grows into a business as you scroll. Each stage is one group of services:
   start (the shop opens), protect (its name board), certify (certificates on the wall), fund (new floors), expand (new branches).
   Plain WebGL2, no library. Everything is built from rounded boxes, cylinders, wedges and leaf clusters.
   Surfaces (brick, plaster, timber, paving, tarmac...) are painted once into textures when the page opens.
   Each frame: sun shadows, contact shading in the corners, then the scene. Slow devices drop to a lower resolution by themselves. */
{
  const hero = document.querySelector('#top.hero'), cv = document.querySelector('#h3d');
  const calm = document.documentElement.classList.contains('calm');
  const gl = cv && cv.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' });
  const fail = () => hero && hero.classList.add('no3d');
  if (!gl) fail(); else {
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, PI = Math.PI;
    const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
    const back = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2, hex = s => [1, 3, 5].map(i => (parseInt(s.slice(i, i + 2), 16) / 255) ** 2.2);

    /* ---------- the model ---------- */
    const CREAM = '#fbf4ea', WHITE = '#ffffff', STONE = '#ece5db', OR = '#ee5620', NAVY = '#12407f', INK = '#26303f', GLASS = '#5f86b4', WOOD = '#c98a55', GREEN = '#5d9a57', LEAF = '#79b265', YEL = '#f6c32f', GREY = '#aab0b8', WARM = '#ffd79a';
    const parts = [], texts = [], G = .24, F = 2.1; // G: top of the pavement, F: front wall of the shop
    // x, bottom y, z, width, height, depth, colour, then options: r radius, at when it arrives, fx how, out when it leaves
    const box = (x, y, z, w, h, d, c, o = {}) => { const q = { k: 0, hx: c, x, y: y + h / 2, z, w: w / 2, h: h / 2, d: d / 2, r: Math.min(o.r ?? .05, w / 2, h / 2, d / 2), c: hex(c), e: 0, yaw: 0, tip: 0, at: 0, fx: 'pop', ...o }; q.r = Math.min(o.r ?? .05, w / 2, h / 2, d / 2); parts.push(q); return q; };
    const cyl = (x, y, z, rad, h, c, o) => box(x, y, z, rad * 2, h, rad * 2, c, { k: 1, r: .03, ...o });
    const ball = (x, y, z, rad, c, o) => box(x, y - rad, z, rad * 2, rad * 2, rad * 2, c, { r: rad, ...o });
    const wedge = (x, y, z, w, h, d, c, o) => box(x, y, z, w, h, d, c, { k: 2, ...o, r: 0 });
    const text = (s, x, y, z, w, h, c, o = {}) => texts.push({ s, x, y, z, w: w / 2, h: h / 2, col: c, yaw: 0, at: 0, ...o });

    // m: which surface a part is made of
    const PLASTER = 0, BRICK = 1, TIMBER = 2, CONCRETE = 3, PAVING = 4, CLOTH = 5, RIBBED = 6, LEAFY = 7, PAINT = 9, WINDOW = 10, METAL = 11, MATT = 12, CARGLASS = 13;
    const bush = (x, y, z, rad, c, o) => { ball(x, y, z, rad * .8, '#2c5427', { ...o, m: MATT }); box(x, y - rad, z, rad * 2, rad * 2, rad * 2, c, { ...o, k: 3, r: 0, m: LEAFY }); };
    const tree = (x, z, s, at) => { cyl(x, G, z, .085 * s, 1.25 * s, '#7a5638', { at, fx: 'up', m: TIMBER }); cyl(x, G, z, .38 * s, .05, '#6b4a34', { at, m: MATT });
      [[0, 1.95, 0, .66], [.42, 1.55, .22, .48], [-.40, 1.6, -.10, .50], [.05, 1.5, -.42, .46], [-.12, 1.45, .40, .44], [.22, 2.25, -.16, .42]].forEach(([a, b, c, r], i) => bush(x + a * s, G + b * s, z + c * s, r * s, i % 2 ? GREEN : LEAF, { at: at + .06 + i * .02, sway: s })); };
    const person = (x, z, c, at, yaw = 0, skin = '#a8714b', legs = '#2b3446') => { const C = Math.cos(yaw), S = Math.sin(yaw), b = x * 7 + z, put = (dx, y, dz, w, h, d, col, o = {}) => box(x + dx * C + dz * S, G + y, z - dx * S + dz * C, w, h, d, col, { at, yaw, bob: b, r: .06, m: CLOTH, ...o });
      [-.085, .085].forEach(a => { put(a, 0, .04, .12, .09, .25, INK, { m: PAINT }); put(a, .06, 0, .135, .62, .16, legs); }); put(0, .62, 0, .36, .5, .21, c, { r: .09 }); put(0, .98, 0, .42, .14, .2, c, { r: .07 });
      [-1, 1].forEach(a => { put(a * .235, .66, .02, .1, .44, .12, c, { r: .05 }); put(a * .235, .58, .04, .085, .12, .1, skin, { m: MATT, r: .04 }); });
      put(0, 1.08, 0, .1, .12, .1, skin, { m: MATT, r: .04 }); put(0, 1.14, .01, .22, .27, .235, skin, { m: MATT, r: .11 }); put(0, 1.28, -.025, .25, .155, .25, '#231a16', { m: MATT, r: .075 }); };
    const lamps = [], lamp = (x, z, at, dx = 0, dz = .5, H = 3.7) => { cyl(x, G, z, .11, .3, INK, { at, m: METAL }); cyl(x, G, z, .045, H, INK, { at, fx: 'up', m: METAL }); box(x + dx / 2, G + H - .04, z + dz / 2, Math.abs(dx) + .07, .06, Math.abs(dz) + .07, INK, { at: at + .06, m: METAL }); box(x + dx, G + H - .14, z + dz, .24, .1, .34, INK, { at: at + .06, m: METAL }); box(x + dx, G + H - .17, z + dz, .18, .05, .28, WARM, { at: at + .08, e: .9, m: MATT }); lamps.push([x + dx, G + H - .3, z + dz, at + .1]); };
    const pave = (x, z, w, d, at) => box(x, 0, z, w, G, d, '#f4eee5', { r: .11, at, fx: 'up' });
    const win = (x, y, z, w, h, at, side, e = .1) => side ? (box(x, y, z, .1, h + .18, w + .18, WHITE, { at }), box(x + .03, y + .09, z, .1, h, w, GLASS, { at, e, r: .02 }), box(x + .06, y - .07, z, .26, .09, w + .34, STONE, { at })) : (box(x, y, z, w + .18, h + .18, .1, WHITE, { at }), box(x, y + .09, z + .03, w, h, .1, GLASS, { at, e, r: .02 }), box(x, y - .07, z + .06, w + .34, .09, .26, STONE, { at }), box(x, y + .09, z + .075, .05, h, .05, WHITE, { at }));
    const awning = (x, y, z, w, n, c, at) => { for (let i = 0; i < n; i++) { const X = x - w / 2 + (i + .5) * w / n, C = i % 2 ? WHITE : c, a = at + i * .012; box(X, y, z + .62, w / n - .006, .05, 1.5, C, { tip: .42, at: a, r: .02, m: CLOTH }); box(X, y - .54, z + 1.305, w / n - .012, .3, .035, C, { at: a + .02, r: .017, m: CLOTH }); }
      [-1, 1].forEach(s => box(x + s * (w / 2 - .12), y - .32, z + .62, .04, .04, 1.42, GREY, { at, tip: .12, m: METAL })); box(x, y - .3, z + 1.27, w, .045, .045, GREY, { at, m: METAL }); };

    // stage one: the shop
    pave(0, 0, 9.2, 7.6, 0);
    box(0, G, F - 4.7, 6, 3, .2, WARM, { at: .12, fx: 'up', e: .62 }); box(-3.1, G, F - 2.4, .2, 3, 4.8, CREAM, { at: .16, fx: 'up', m: BRICK }); box(3.1, G, F - 2.4, .2, 3, 4.8, CREAM, { at: .2, fx: 'up', m: BRICK });
    [-3.13, 3.13].forEach(x => box(x, G, F - 2.4, .24, .3, 4.84, '#b9ab9a', { at: .22, m: CONCRETE })); box(2.1, G, F - .06, 2.06, .3, .24, '#b9ab9a', { at: .3, m: CONCRETE }); // plinth
    cyl(3.27, G, F - 4.55, .055, 3, GREY, { at: .4, fx: 'up', m: METAL }); [.5, 1.6, 2.6].forEach(y => box(3.24, G + y, F - 4.55, .1, .06, .17, GREY, { at: .44, m: METAL })); // rain pipe
    [-1.9, .1].forEach(x => { cyl(x, G + 2.35, F - 1.5, .012, .6, INK, { at: .4 }); cyl(x, G + 2.18, F - 1.5, .19, .18, OR, { at: .42, r: .06 }); ball(x, G + 2.17, F - 1.5, .1, WARM, { at: .42, e: 1, m: MATT }); }); // pendant lights
    box(0, G, F - 2.4, 6.2, .06, 4.6, '#dcc3a2', { at: .1, e: .35 });
    box(-2.8, G, F - .1, .8, 3, .22, CREAM, { at: .22, fx: 'up' }); box(.95, G, F - .1, .35, 3, .22, CREAM, { at: .24, fx: 'up' }); box(2.1, G, F - .1, 2, .85, .22, CREAM, { at: .24, fx: 'up' }); box(2.95, G, F - .1, .35, 3, .22, CREAM, { at: .26, fx: 'up' }); box(0, G + 2.45, F - .1, 6.2, .55, .22, CREAM, { at: .28 });
    box(1.95, G + .85, F - .12, 1.7, 1.6, .06, '#8fb2d6', { at: .3, e: .2 }); box(1.95, G + .85, F - .06, .06, 1.6, .08, WHITE, { at: .32 }); box(1.95, G + 1.62, F - .06, 1.7, .06, .08, WHITE, { at: .32 });
    box(0, G + 3, F - 2.4, 6.8, .28, 5.2, STONE, { at: .36, fx: 'drop', r: .08 }); box(0, G + 2.9, F - 2.4, 6.5, .12, 4.96, '#d9cdbd', { at: .36, fx: 'drop', r: .02, m: CONCRETE });
    { const o = { at: .42, out: 3.08, fx: 'drop', m: CONCRETE, r: .04 }; [-1, 1].forEach(a => { box(a * 3.28, G + 3.26, F - 2.4, .2, .24, 5.16, STONE, o); box(0, G + 3.26, F - 2.4 + a * 2.48, 6.5, .24, .2, STONE, o); }); // roof edge, air conditioner and water tank, until the next floor lands
      const t = { at: .5, out: 3.05, fx: 'drop' }; box(1.5, G + 3.4, F - 3.3, 1.05, .74, .5, '#e9ecee', { ...t, m: PAINT, r: .05 }); cyl(1.62, G + 3.68, F - 3.03, .27, .04, INK, { ...t, tip: PI / 2, m: METAL }); cyl(1.62, G + 3.74, F - 3.01, .07, .05, GREY, { ...t, tip: PI / 2 }); [-.4, .4].forEach(a => box(1.5 + a, G + 3.28, F - 3.3, .08, .14, .5, GREY, { ...t, m: METAL }));
      cyl(-1.7, G + 3.3, F - 3.6, .55, .85, '#20252d', { ...t, r: .1 }); [.2, .42, .64].forEach(y => cyl(-1.7, G + 3.3 + y, F - 3.6, .57, .05, '#20252d', { ...t })); cyl(-1.7, G + 4.14, F - 3.6, .2, .08, '#20252d', { ...t }); }
    [0, 1, 2].forEach(r => { box(-.75, G + .75 + r * .72, F - 4.3, 3.6, .07, .5, WOOD, { at: .3 }); for (let i = 0; i < 9; i++) box(-2.35 + i * .4, G + .82 + r * .72, F - 4.25, .28, .26 + (i * 7 + r * 5) % 4 * .06, .3, [OR, NAVY, YEL, GREEN, WHITE][(i * 3 + r * 2) % 5], { at: .32 + i * .006, e: .55, r: .03 }); });
    box(-.9, G, F - 1.3, 2.5, .95, .7, WOOD, { at: .34, e: .3 }); box(-.9, G + .95, F - 1.3, 2.7, .08, .85, WHITE, { at: .36 }); box(-.1, G + 1.03, F - 1.3, .5, .36, .3, INK, { at: .4 }); person(-1.3, F - 2.1, NAVY, .5);
    awning(0, G + 2.42, F, 6.6, 11, OR, .5);
    box(-.72, G, F + .02, 3.3, 2.45, .1, GREY, { at: .2, shut: 1, m: RIBBED }); box(-.72, G, F + .5, 2.2, .035, .8, '#7b3b22', { at: .6, m: CLOTH, r: .015 });
    [[-3.6, F + .75, OR], [-2.85, F + .8, YEL], [-3.25, F + 1.35, LEAF]].forEach(([x, z, c], i) => { box(x, G, z, .62, .36, .5, WOOD, { at: .6 + i * .03, r: .02 }); [-1, 1].forEach(a => { box(x, G + .3, z + a * .25, .68, .12, .04, '#a96f3f', { at: .6 + i * .03, r: .01 }); box(x + a * .32, G + .3, z, .04, .12, .5, '#a96f3f', { at: .6 + i * .03, r: .01 }); }); for (let j = 0; j < 6; j++) ball(x - .19 + j % 3 * .19, G + .42, z - .11 + (j > 2 ? .22 : 0), .12, c, { at: .66 + i * .03 }); });
    cyl(3.75, G, F + .5, .25, .4, '#c4572c', { at: .62, m: CONCRETE }); cyl(3.75, G + .36, F + .5, .3, .1, '#c4572c', { at: .63, m: CONCRETE }); bush(3.75, G + .86, F + .5, .44, LEAF, { at: .66 });
    lamp(-4.25, 3.4, .58, .5, 0, 2.5);
    box(-4.1, G, .7, .5, .42, 1.7, '#b9ab9a', { at: .6, m: CONCRETE }); [0, 1, 2].forEach(i => bush(-4.1, G + .58, .15 + i * .55, .32, i % 2 ? LEAF : GREEN, { at: .64 + i * .02 }));
    tree(-3.95, -1.3, 1.15, .5); tree(4.0, -2.9, 1, .56);
    person(-1.75, F + 1.15, OR, .7, 2.5); person(2.1, F + 1.2, NAVY, .75, -1.9, '#8a5a3b', '#5a5348');

    // empty plots, pegged out from the start
    const plots = [[12.2, 0, 8.8, 7.6], [0, -10.6, 9.2, 7.2], [12.2, -10.6, 8.8, 7.2]];
    plots.forEach(([x, z, w, d], n) => { const o = { at: .7 + n * .06, out: 4.02 + n * .12, r: .02 }; [-1, 1].forEach(a => { [-1, 1].forEach(b => box(x + a * w / 2, 0, z + b * d / 2, .14, .75, .14, OR, o)); box(x + a * w / 2, .5, z, .05, .05, d, WHITE, o); box(x, .5, z + a * d / 2, w, .05, .05, WHITE, o); }); });

    // stage two: the name goes up
    [-2.2, 2.2].forEach(x => box(x, G + 2.9, F + .02, .12, .5, .3, INK, { at: 1.05 }));
    box(-.35, G + 3.05, F + .3, 5.1, 1.12, .2, NAVY, { at: 1.16, fx: 'drop', r: .09 }); text('Your brand', -.35, G + 3.61, F + .41, 4.6, .98, '#fff', { at: 1.16, fx: 'drop' });
    cyl(2.9, G + 3.5, F + .3, .64, .22, OR, { at: 1.5, tip: PI / 2, r: .06 }); cyl(2.9, G + 3.58, F + .39, .53, .06, WHITE, { at: 1.52, tip: PI / 2, r: .01 }); cyl(2.9, G + 3.58, F + .4, .46, .06, OR, { at: 1.54, tip: PI / 2, r: .01 }); text('R', 2.9, G + 3.63, F + .44, .8, .8, '#fff', { at: 1.5 });

    // stage three: the certificates
    ['GST', 'FSSAI', 'ISO', 'Udyam', 'ZED', 'IEC'].forEach((s, i) => { const z = F - 1 - i % 3 * 1.42, y = G + 1.62 - (i > 2 ? 1.28 : 0), at = 2.12 + i * .11; box(3.24, y, z, .1, 1.12, 1.24, WOOD, { at }); box(3.27, y + .08, z, .1, .96, 1.08, WHITE, { at, r: .02 }); text(s, 3.33, y + .66, z, 1, .42, '#12407f', { at, yaw: PI / 2 }); box(3.3, y + .3, z + .14, .06, .05, .5, '#cfd6de', { at, r: .01 }); cyl(3.33, y + .22, z - .32, .13, .05, OR, { at: at + .1, yaw: PI / 2, tip: PI / 2, r: .02 }); });
    person(4.05, 1.0, '#3f7f6e', 2.6, -1.5); person(4.1, .3, '#8a4b38', 2.7, -1.75, '#8a5a3b', '#4a4640');

    // stage four: two new floors, put up by a crane
    [0, 1].forEach(f => { const y = G + 3.28 + f * 2.75, at = 3.2 + f * .26; box(0, y, F - 2.4, 6.4, 2.5, 4.8, f ? CREAM : '#fdeee0', { at, fx: 'drop', r: .06, m: f ? BRICK : PLASTER }); box(0, y, F - 2.4, 6.5, .16, 4.9, STONE, { at, fx: 'drop', r: .03 }); box(0, y + 2.5, F - 2.4, 6.8, .25, 5.2, f ? OR : WHITE, { at: at + .06, fx: 'drop', r: .08 });
      for (let i = 0; i < 4; i++) win(-2.35 + i * 1.57, y + .98, F + .02, 1.02, 1.12, at + .13 + i * .015, 0, .16); for (let i = 0; i < 3; i++) win(3.22, y + .8, F - 1 - i * 1.42, .92, 1.2, at + .15 + i * .015, 1); });
    const top = G + 8.78; for (let i = 0; i < 3; i++) { box(-1.9 + i * 1.5, top + .3, F - 1.5, 1.36, .07, 1.5, NAVY, { tip: .42, at: 3.74 + i * .03, r: .02 }); box(-1.9 + i * 1.5, top, F - 2, .1, .6, .1, GREY, { at: 3.72 }); box(-1.9 + i * 1.5, top + .345, F - 1.5, 1.24, .02, 1.38, '#0c2f63', { tip: .42, at: 3.75 + i * .03, r: .005, m: CARGLASS }); }
    [[-.78, 0], [2.36, 1]].forEach(([x, f]) => { const y = G + 3.6 + f * 2.75, o = { at: 3.5 + f * .2 }; box(x, y, F + .2, .62, .46, .32, '#e9ecee', { ...o, m: PAINT, r: .04 }); cyl(x + .08, y + .14, F + .36, .17, .03, INK, { ...o, tip: PI / 2, m: METAL }); });
    cyl(2.2, top + .35, F - 3.7, .68, 1.15, INK, { at: 3.8, r: .16 }); [-.4, .4].forEach(a => box(2.2 + a, top, F - 3.7, .12, .4, .9, GREY, { at: 3.76 }));
    const cr = { at: 3, out: 4.05 }; for (let i = 0; i < 9; i++) box(-3.95, G + i * 1.4, -3.05, .42 - i % 2 * .1, 1.42, .42 - i % 2 * .1, YEL, { ...cr, at: 3 + i * .018, r: .03 });
    [[2.6, 7.6, .28], [-1.7, 2.2, .28]].forEach(([x, w, h]) => box(x, G + 12.4, 0, w, h, .3, YEL, { ...cr, at: 3.17, jib: 1 })); box(-2.4, G + 11.8, 0, .9, .8, .6, INK, { ...cr, at: 3.18, jib: 1 }); box(0, G + 12.3, 0, .7, .8, .7, OR, { ...cr, at: 3.17, jib: 1 }); box(5.2, G + 10.1, 0, .05, 2.4, .05, INK, { ...cr, at: 3.2, jib: 1 }); box(5.2, G + 9.7, 0, .7, .4, .7, OR, { ...cr, at: 3.2, jib: 1 });

    // stage five: a second branch, a factory and an office
    plots.forEach(([x, z, w, d], n) => pave(x, z, w, d, 4.06 + n * .12));
    { const x = 12.2, at = 4.16; box(x, G, F - 2.4, 6, 3.2, 4.6, CREAM, { at, fx: 'drop', m: BRICK }); box(x, G, F - 2.4, 6.08, .3, 4.68, '#b9ab9a', { at, fx: 'drop', m: CONCRETE }); lamp(x + 4, 3.3, at + .3, -.5, 0); box(x, G + 3.2, F - 2.4, 6.4, .26, 5, WHITE, { at: at + .05, fx: 'drop' }); box(x - 1.1, G + .1, F - .08, 3, 2.3, .1, WARM, { at: at + .1, e: .6 }); [-1.1].forEach(a => box(x + a, G + .1, F - .02, .07, 2.3, .06, WHITE, { at: at + .1 })); box(x + 1.75, G, F - .08, 1.2, 2.3, .1, NAVY, { at: at + .1 }); awning(x, G + 2.42, F, 6.2, 9, NAVY, at + .14);
      box(x, G + 3.3, F + .2, 4.4, 1, .18, OR, { at: at + .26, fx: 'drop', r: .09 }); text('Your brand', x, G + 3.8, F + .3, 4, .86, '#fff', { at: at + .26, fx: 'drop' }); for (let i = 0; i < 3; i++) win(x + 3.02, G + 1.2, F - 1 - i * 1.3, .85, 1.1, at + .16, 1); tree(x + 3.75, F - .2, .95, at + .3); tree(x - 3.7, -2.6, 1.1, at + .34); person(x - 1.5, F + 1.2, GREEN, at + .4, 2.8); person(x + .2, F + 1.4, OR, at + .44, .6, '#8a5a3b'); }
    { const z = -10.8, at = 4.3; box(0, G, z, 7.6, 3, 5, '#e6ebf1', { at, fx: 'drop' }); for (let i = 0; i < 4; i++) { wedge(-2.85 + i * 1.9, G + 3, z, 1.9, 1.15, 5, i % 2 ? '#dfe5ec' : WHITE, { at: at + .06 + i * .03, m: RIBBED }); } for (let i = 0; i < 3; i++) box(-2.4 + i * 1.6, G, z + 2.5, 1.2, 1.9, .1, i === 1 ? OR : NAVY, { at: at + .16, m: RIBBED }); for (let i = 0; i < 3; i++) win(3.82, G + 1, z + 1.4 - i * 1.4, 1, 1.1, at + .16, 1); [0, 1].forEach(i => { cyl(-3 + i * 1, G + 3, z - 1.9, .3, 3.6 - i * .7, WHITE, { at: at + .2 }); cyl(-3 + i * 1, G + 6.1 - i * .7, z - 1.9, .33, .34, OR, { at: at + .24 }); }); tree(3.9, z + 2.9, 1, at + .3); }
    { const x = 12.2, z = -10.8, at = 4.42; for (let f = 0; f < 5; f++) { const y = G + f * 2.1; box(x, y, z, 5, 1.9, 4.4, NAVY, { at: at + f * .045, fx: 'drop', r: .04, e: .05, m: WINDOW }); box(x, y + 1.8, z, 5.4, .32, 4.8, WHITE, { at: at + .02 + f * .045, fx: 'drop', r: .06 }); for (let i = 0; i < 5; i++) box(x - 2 + i, y, z + 2.22, .12, 1.85, .12, WHITE, { at: at + .04 + f * .045 }); for (let i = 0; i < 4; i++) box(x + 2.52, y, z - 1.6 + i * 1.07, .12, 1.85, .12, WHITE, { at: at + .04 + f * .045 }); } box(x - .8, G + 10.6, z, 1.6, .9, 1.6, STONE, { at: at + .26 }); tree(x - 3.6, z + 2.7, 1.15, at + .3); tree(x + 3.6, z + 2.5, .95, at + .34); }

    // traffic: the auto is there from the first day, the rest arrive with the business
    const cars = []; const car = (o, f) => { const n = parts.length; f(); parts.slice(n).forEach(q => { q.car = o; q.at = o.at; q.fx = 'pop'; }); cars.push(o); };
    const wheel = (x, z, r = .25) => { cyl(x, r - .08, z, r, .16, '#1d1f23', { tip: PI / 2, r: .05, m: MATT }); cyl(x, r - .085, z, r * .56, .17, '#c3c8cf', { tip: PI / 2, r: .02, m: METAL }); cyl(x, r - .09, z, r * .2, .18, INK, { tip: PI / 2, r: .02, m: METAL }); };
    const auto = o => car(o, () => { box(-.15, .3, 0, 1.75, .62, 1.1, '#2f8f52', { r: .16 }); box(.86, .32, 0, .5, .6, .7, '#2f8f52', { r: .16 }); box(-.12, 1.62, 0, 1.75, .2, 1.16, YEL, { r: .1 }); box(-.92, .8, 0, .14, .9, 1.06, YEL); box(.72, .85, 0, .06, .8, .95, '#a9c6e2', { m: CARGLASS, tip: 0 }); box(1.1, .62, 0, .06, .2, .2, '#fff3cf', { e: .9, m: MATT, r: .03 }); box(-.12, .3, 0, 1.79, .1, 1.14, INK, { m: MATT }); box(-.12, .62, 0, 1.78, .05, 1.13, YEL, { r: .01 }); [-.4, .4].forEach(z => box(-1.03, .55, z, .04, .12, .14, '#d8281c', { e: .5, m: MATT })); box(-.75, 1.12, 0, .1, .4, .9, INK, { m: CLOTH }); box(.3, .85, 0, .34, .22, .42, INK, { m: CLOTH }); [-.5, .5].forEach(z => box(.05, .85, z, .07, .8, .07, INK)); box(-.45, .85, 0, .5, .35, .9, INK, { r: .1 }); wheel(.95, 0); wheel(-.6, .5); wheel(-.6, -.5); });
    const van = (o, c, s) => car(o, () => { box(-.25, .3, 0, 2, 1.45, 1.2, c, { r: .14 }); box(1, .3, 0, .75, .8, 1.14, c, { r: .16 }); box(.86, .95, 0, .3, .62, 1.06, GLASS, { r: .08, m: CARGLASS }); box(.45, 1.02, 0, .5, .46, 1.23, GLASS, { r: .03, m: CARGLASS }); box(0, .28, 0, 2.76, .14, 1.22, INK, { m: MATT }); [-.42, .42].forEach(z => { box(1.365, .66, z, .04, .16, .22, '#fff3cf', { e: .9, m: MATT, r: .02 }); box(-1.245, .7, z, .04, .26, .12, '#d8281c', { e: .5, m: MATT, r: .02 }); }); box(-.3, .72, 0, 1.92, .26, 1.24, s, { r: .02 }); [-.75, .85].forEach(x => { wheel(x, .52); wheel(x, -.52); }); });
    auto({ at: .7, u: .02, n: 0, hx: 5.45, hz: 4.65 }); van({ at: .85, u: .52, n: 0, hx: 5.45, hz: 4.65 }, WHITE, OR);
    van({ at: 4.5, u: .1, n: 1, hx: 5.3, hz: 4.7 }, OR, WHITE); auto({ at: 4.56, u: .6, n: 1, hx: 5.3, hz: 4.7 }); van({ at: 4.62, u: .3, n: 2, hx: 5.5, hz: 4.4 }, NAVY, WHITE); van({ at: 4.6, u: .27, n: 0, hx: 5.45, hz: 4.65 }, WHITE, NAVY);
    const loop = (o, t) => { const r = 1.3; let s = (o.u + t * .034) % 1 * 2, half = s >= 1 ? 2 : 0; s %= 1; const L = (A, B) => 2 * (A - r) + PI * r / 2, l1 = L(o.hx), l2 = L(o.hz); let d = s * (l1 + l2), k = half, A = o.hx, B = o.hz; if (d > l1) { d -= l1; k++; [A, B] = [B, A]; }
      let x, z, a = 0; if (d < 2 * (A - r)) { x = d - (A - r); z = B; } else { a = (d - 2 * (A - r)) / r; x = A - r + Math.sin(a) * r; z = B - r + Math.cos(a) * r; }
      const y = k * PI / 2, c = Math.round(Math.cos(y)), q = Math.round(Math.sin(y)), [cx, cz] = [[0, 0], [12.2, 0], [0, -10.6]][o.n]; o.X = cx + x * c + z * q; o.Z = cz - x * q + z * c; o.Y = y + a; };

    // whatever has no surface named gets one from its colour; small-cornered boxes use a lighter mesh
    const SURF = { [CREAM]: PLASTER, '#fdeee0': PLASTER, [WARM]: PLASTER, [STONE]: CONCRETE, [GLASS]: WINDOW, '#8fb2d6': WINDOW, [WOOD]: TIMBER, '#a96f3f': TIMBER, '#dcc3a2': TIMBER, [GREY]: METAL, '#e6ebf1': RIBBED, '#f4eee5': PAVING };
    parts.forEach(q => { q.m ??= SURF[q.hx] ?? PAINT; if (q.k === 0 && q.r < .055) q.k = 4; });

    /* ---------- drawing ---------- */
    const phone = matchMedia('(pointer:coarse)').matches;
    const HEAD = `#version 300 es
    precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler2D; precision highp sampler2DArray;
    #define TAPS ${phone ? 7 : 12}
    #define LOOK ${phone ? 5 : 8}
    `, VS = HEAD + `layout(location=0) in vec3 c; layout(location=1) in vec3 n; layout(location=2) in vec4 p; layout(location=3) in vec4 h; layout(location=4) in vec4 col; layout(location=5) in vec2 tm;
    uniform mat4 M,S; out vec3 P,N,O,No; out vec4 C,Q; out vec2 T; flat out vec4 Rt; flat out vec3 Hs; flat out int Mt;
    void main(){ vec3 v=h.w>0.?c*(h.xyz-h.w)+n*h.w:c*h.xyz, m=h.w>0.?n:normalize(n/max(h.xyz,vec3(1e-4))); O=v; No=m; Hs=h.xyz; Mt=int(tm.y+.5);
      float a=cos(tm.x),b=sin(tm.x); Rt.xy=vec2(a,b); v.yz=vec2(v.y*a-v.z*b,v.y*b+v.z*a); m.yz=vec2(m.y*a-m.z*b,m.y*b+m.z*a); a=cos(p.w);b=sin(p.w); Rt.zw=vec2(a,b); v.xz=vec2(v.x*a+v.z*b,v.z*a-v.x*b); m.xz=vec2(m.x*a+m.z*b,m.z*a-m.x*b);
      P=v+p.xyz; N=m; C=col; T=c.xy*.5+.5; Q=S*vec4(P+m*.05,1.); gl_Position=M*vec4(P,1.); }`;
    const FULL = HEAD + `void main(){ gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.); }`;

    // the surfaces, painted once: slope in red and green, roughness in blue, light and dark in alpha
    const PAINTER = HEAD + `uniform int L; uniform float R; out vec4 o;
    float hh(vec2 i,vec2 per){ i=mod(i,per); return fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 u,vec2 per){ vec2 p=u*per,i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i,per),hh(i+vec2(1,0),per),f.x),mix(hh(i+vec2(0,1),per),hh(i+1.,per),f.x),f.y); }
    float fb(vec2 u,float per,int n){ float a=.5,s=0.,t=0.; for(int i=0;i<n;i++){ s+=a*vn(u+float(i)*.137,vec2(per)); t+=a; a*=.5; per*=2.; } return s/t; }
    vec3 surf(vec2 u){ float f=fb(u,4.,6), g=fb(u+.37,11.,4);
      if(L==0) return vec3(f*.6+g*.3+vn(u,vec2(64.))*.08, 1.+.34*(f-.5)+.14*(g-.5), .9);
      if(L==1){ vec2 p=u*vec2(4.,12.); float r=floor(p.y); p.x+=.5*mod(r,2.); float k=hh(vec2(mod(floor(p.x),4.),r),vec2(97.)); vec2 q=fract(p); q=min(q,1.-q)*vec2(.4,.133); float m=smoothstep(.004,.018,min(q.x,q.y)); return vec3(m*(.8+.2*k)+g*.22, mix(.78,1.02+.24*(k-.5)+.16*(f-.5),m), .88); }
      if(L==2){ float r=floor(u.y*6.),k=hh(vec2(r,3.),vec2(97.)),q=fract(u.y*6.); float m=smoothstep(0.,.07,min(q,1.-q)), gr=vn(u+k,vec2(4.,96.))*.6+vn(u+k*.7,vec2(9.,42.))*.4; return vec3(m*.7+gr*.3, mix(.45,.82+.42*(gr-.3)+.28*(k-.5),m), .62+.2*gr); }
      if(L==3){ float pit=smoothstep(.84,.93,vn(u,vec2(60.))); return vec3(f*.5+g*.25-pit*.1, 1.+.32*(f-.5)+.12*(g-.5)-.07*pit, .92); }
      if(L==4){ vec2 p=u*4.; float k=hh(floor(p),vec2(4.)); vec2 q=fract(p); q=min(q,1.-q); float m=smoothstep(.012,.045,min(q.x,q.y)); return vec3(m*.8+g*.18, mix(.62,1.+.22*(k-.5)+.16*(f-.5)+.08*(vn(u,vec2(120.))-.5),m), .84-.12*k); }
      if(L==5) return vec3(f+.05*sin(u.x*402.)*sin(u.y*402.), 1.+.09*(f-.5), .95);
      if(L==6){ float w=.5+.5*cos(u.y*6.28318*8.); return vec3(w, .84+.18*w+.22*(f-.5), .5+.3*g); }
      if(L==7) return vec3(g, .78+.62*(fb(u,14.,3)-.35), .7);
      if(L==8){ float sp=vn(u,vec2(150.))*.6+vn(u+.2,vec2(76.))*.4, cr=1.-smoothstep(0.,.012,abs(fb(u,3.,5)-.5)), pa=smoothstep(.55,.6,fb(u+.6,3.,2)); return vec3(sp-.6*cr, .96+.5*(sp-.5)+.3*(f-.5)-.34*cr*step(.5,g)-.12*pa, .9); }
      if(L==10) return vec3(0., fb(u,4.,7), 1.);
      if(L==11){ float bl=vn(u,vec2(130.,70.))*.5+vn(u+.4,vec2(60.,110.))*.5; return vec3(bl, .62+.7*bl+.5*(f-.5), .95); }
      return vec3(0., 1.+.10*(f-.5), .8+.4*f); }
    void main(){ vec2 u=gl_FragCoord.xy/R; float e=1./R; vec3 a=surf(u); float k=L==0?.05:L==1?.03:L==2?.02:L==3?.03:L==4?.03:L==5?.09:L==6?.022:L==7?.05:L==8?.022:L==11?.05:0.;
      vec2 d=vec2(surf(u+vec2(e,0.)).x-surf(u-vec2(e,0.)).x,surf(u+vec2(0.,e)).x-surf(u-vec2(0.,e)).x)/(2.*e)*k; o=vec4(clamp(.5-d*.5,0.,1.),a.z,a.y*.7); }`;

    // contact shading: how closed-in each point is, from the depth of the picture, at half size
    const NEAR = HEAD + `uniform sampler2D Z; uniform vec4 pj; uniform vec3 zz; uniform vec2 sz; out vec4 o;
    vec3 pos(ivec2 i){ i=clamp(i,ivec2(0),ivec2(sz)-1); float w=zz.y/(texelFetch(Z,i,0).r*2.-1.+zz.x); return vec3(((vec2(i)+.5)/sz*2.-1.-pj.zw)*w*pj.xy,-w); }
    void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec3 p=pos(i), a=pos(i+ivec2(1,0))-p, b=p-pos(i-ivec2(1,0)), c=pos(i+ivec2(0,1))-p, d=p-pos(i-ivec2(0,1)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
      float w=-p.z, far=clamp(w/zz.z,0.,1.), s=0., an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.28318; if(texelFetch(Z,i,0).r>.99999){ o=vec4(1.); return; }
      for(int k=0;k<TAPS;k++){ float t=(float(k)+.5)/float(TAPS), rr=1.25*t; float q=an+float(k)*2.39996; vec3 v=pos(i+ivec2(vec2(cos(q),sin(q))*max(rr/pj.y/w*sz.y*.5,1.5*t+1.)))-p; float vv=dot(v,v); s+=max(dot(v,n)-.012*w*.05-.01,0.)/(vv+.03)*smoothstep(2.2,.3,vv); }
      float e=floor(far*255.)/255.; o=vec4(clamp(1.-s*.95/float(TAPS),0.,1.),e,(far-e)*255.,1.); }`;
    const SOFT = HEAD + `uniform sampler2D Z; out vec4 o; void main(){ ivec2 i=ivec2(gl_FragCoord.xy), m=textureSize(Z,0)-1; vec4 c=texelFetch(Z,i,0); float d=c.y+c.z/255., s=0., t=0.; for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){ vec4 q=texelFetch(Z,clamp(i+ivec2(x,y),ivec2(0),m),0); float w=max(0.,1.-abs(q.y+q.z/255.-d)*220.)+1e-4; s+=q.x*w; t+=w; } o=vec4(s/t,c.yz,1.); }`;

    const FS = HEAD + `in vec3 P,N,O,No; in vec4 C,Q; in vec2 T; flat in vec4 Rt; flat in vec3 Hs; flat in int Mt; uniform int K; uniform vec3 L,E,Rim; uniform sampler2DShadow D; uniform sampler2D X,Dr,Ao; uniform sampler2DArray Mx; uniform float px,nt,asp,time,sr,far; uniform vec3 A,B,Dc,Ls,La,Bk; uniform vec3 disc; uniform vec4 Lp[6]; out vec4 o;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float block(vec2 p,vec2 c,vec2 h){ vec2 q=abs(p-c)-h+.4; return length(max(q,0.))+min(max(q.x,q.y),0.)-.4; }
    vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
    // keeps the brand colours true while bright light rolls off softly
    vec3 tone(vec3 c){ float x=min(c.r,min(c.g,c.b)), f=x<.08?x-6.25*x*x:.04; c-=f; float p=max(c.r,max(c.g,c.b)); if(p>.76){ float d=.24, q=1.-d*d/(p+d-.76); c*=q/p; c=mix(c,vec3(q),1.-1./(.15*(p-q)+1.)); } return pow(max(c,0.),vec3(1./2.2)); }
    float cloud(vec2 p){ return texture(Mx,vec3(p,10.)).a*.54+texture(Mx,vec3(p*2.6+.31,10.)).a*.28+texture(Mx,vec3(p*7.1+.62,10.)).a*.18; }
    // sun shadow that is sharp where things touch and softer further away
    float shade(){ vec3 q=Q.xyz*.5+.5; if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998)))) return 1.; float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.28318, sum=0., cnt=0.;
      for(int i=0;i<LOOK;i++){ float r=sqrt((float(i)+.5)/float(LOOK)), t=an+float(i)*2.39996; float z=texture(Dr,q.xy+vec2(cos(t),sin(t))*r*.42*sr).r; if(z<q.z-.0014){ sum+=z; cnt++; } }
      if(cnt<.5) return 1.; float pen=clamp((q.z-sum/cnt)*90.*.075,.035,.42)*sr, s=0.; pen=max(pen,px*1.4);
      for(int i=0;i<TAPS;i++){ float r=sqrt((float(i)+.5)/float(TAPS)), t=an+float(i)*2.39996; s+=texture(D,vec3(q.xy+vec2(cos(t),sin(t))*r*pen,q.z-.0009)); } return s/float(TAPS); }
    float close(){ vec2 g=gl_FragCoord.xy*.5-.5; ivec2 i=ivec2(floor(g)), m=textureSize(Ao,0)-1; vec2 f=fract(g); float w=1./gl_FragCoord.w/far, s=0., t=0.; for(int k=0;k<4;k++){ ivec2 j=ivec2(k&1,k>>1); vec4 q=texelFetch(Ao,clamp(i+j,ivec2(0),m),0); vec2 b=mix(1.-f,f,vec2(j)); float e=b.x*b.y*max(0.,1.-abs(q.y+q.z/255.-w)*160.)+1e-4; s+=q.x*e; t+=e; } return s/t; }
    vec3 turn(vec3 v){ v.yz=vec2(v.y*Rt.x-v.z*Rt.y,v.y*Rt.y+v.z*Rt.x); v.xz=vec2(v.x*Rt.z+v.z*Rt.w,v.z*Rt.z-v.x*Rt.w); return v; }
    vec3 back(vec3 v){ v.xz=vec2(v.x*Rt.z-v.z*Rt.w,v.z*Rt.z+v.x*Rt.w); v.yz=vec2(v.y*Rt.x+v.z*Rt.y,v.z*Rt.x-v.y*Rt.y); return v; }
    // what a shiny surface mirrors: sky, clouds, a line of buildings, the ground
    vec3 around(vec3 r,float ro){ float b=.04+ro*.6; vec3 k=mix(lin(B)*1.05,lin(A)*.95,smoothstep(0.,.75,r.y)); float c=cloud(r.xz/(abs(r.y)+.55)*.16+.2); k=mix(k,mix(vec3(1.),k*1.6,nt),smoothstep(.36,.5,c)*.55*smoothstep(.02,.3,r.y));
      float an=atan(r.x,r.z)*7., sk=.05+.20*hash(vec2(floor(an),4.))*(.4+.6*step(.3,hash(vec2(floor(an),9.)))); vec3 g=mix(vec3(.17,.16,.15),lin(B)*.4,.3)*mix(1.,.22,nt); return mix(g,mix(k,mix(g*1.7,k,.45),1.-smoothstep(sk-b,sk+b,r.y)),smoothstep(-b,b,r.y)); }
    vec3 lit(vec3 base,vec3 n,vec3 v,float ro,float f0,float metal,float s,float ao,float wrap){
      float nl=max((dot(n,L)+wrap)/(1.+wrap),0.), nv=max(dot(n,v),.03); vec3 h=normalize(L+v); float a=max(ro*ro,.02), a2=a*a, nh=max(dot(n,h),0.), q=nh*nh*(a2-1.)+1.; vec3 F0=mix(vec3(f0),base,metal), Fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
      vec3 sun=vec3(1.,.90,.74)*1.42*Ls*s, sky=mix(vec3(.58,.60,.68),lin(A)+.08,.28)*La*1.1, gnd=mix(vec3(.42,.35,.28),lin(B)*.5,.2)*La; float up=n.y*.5+.5;
      vec3 k=base*(1.-metal)*(sun*nl+mix(gnd,sky,up)*ao*mix(vec3(1.),base,.25*(1.-ao)));
      k+=sun*min(a2/(3.1416*q*q),14.)*.25/(mix(nv,1.,a*.5)*mix(max(dot(n,L),.05),1.,a*.5))*F0*max(dot(n,L),0.);
      k+=around(reflect(-v,n),ro)*Fr*(1.-ro*.72)*ao*mix(vec3(1.),La,.6);
      k+=base*lin(Dc)*mix(.55,.35,nt)*pow(1.-nv,3.)*max(dot(n,Rim)+.25,0.)*ao;
      for(int i=0;i<6;i++){ if(Lp[i].w<=0.) continue; vec3 d=Lp[i].xyz-P; float r2=dot(d,d); k+=base*vec3(1.,.63,.30)*Lp[i].w*max(dot(n,d)/sqrt(r2)*.85+.15,0.)/(.6+r2*.42)*mix(ao,1.,.4); }
      return k; }
    // a small room behind every window pane
    vec3 room(vec3 d,float id){ bool z=abs(No.z)>abs(No.x); vec2 p=z?O.xy:O.zy, hf=z?Hs.xy:Hs.zy; vec3 r=vec3(z?d.xy:d.zy,abs(z?d.z:d.x)+1e-3); float cw=hf.x>1.4?hf.x/4.:hf.x, X0=p.x; if(hf.x>1.4){ float c=floor((p.x+hf.x)/(2.*cw)); id=hash(vec2(id*91.,c)); X0=p.x+hf.x-(2.*c+1.)*cw; }
      vec2 rr=abs(r.xy)+1e-3; vec3 t=vec3((cw-X0*sign(r.x))/rr.x,(hf.y-p.y*sign(r.y))/rr.y,1.5/r.z); float m=min(t.x,min(t.y,t.z)); vec3 h=vec3(X0,p.y,0.)+r*m; vec3 k;
      if(m==t.z){ k=mix(vec3(.62,.52,.42),vec3(.40,.50,.58),step(.5,id)); vec2 q=abs(vec2(h.x-(id-.5)*cw,h.y-.12*hf.y)); k=mix(k,vec3(.85,.42,.16)*(.6+id*.6),step(q.x,.24*cw)*step(q.y,.26*hf.y)); k*=1.-.45*step(h.y,-hf.y*.45); } else if(m==t.y) k=r.y<0.?vec3(.26,.17,.10):vec3(.78,.74,.68); else k=vec3(.50,.43,.36);
      k*=mix(1.15,.5,h.z/1.5); float bl=hf.y*(1.-2.*fract(id*7.3)*.55); if(p.y>bl) k=vec3(.80,.74,.64)*(.8+.2*step(.35,fract(p.y*14.))); return k; }
    void main(){
      if(K==1){ float a=texture(X,mix(C.xy,C.zw,vec2(T.x,1.-T.y))).a; vec3 k=N.x>.5?vec3(.07,.25,.5):vec3(.97); o=vec4(k,1.)*a; return; }
      if(K==3){ // sky: a colour for each stage, the sun in haze, drifting clouds, stars at night
        vec2 u=T*2.-1.; u.x*=asp; vec3 k=mix(B,A,smoothstep(.16,1.,T.y)); k=mix(k,A*.86,smoothstep(.72,1.05,T.y)*.5); vec2 c=vec2(disc.x*asp,disc.y); float d=length(u-c), low=smoothstep(-.85,.45,(u.y-c.y)/disc.z);
        k=mix(k,Dc,.55*exp(-max(d-disc.z*.9,0.)*2.4)*low); vec3 sun=mix(Dc,vec3(1.),.34*smoothstep(1.,.1,length(u-c-vec2(-.18,.2)*disc.z)/disc.z)); k=mix(k,sun,smoothstep(.012,-.02,d-disc.z)*low*.88);
        vec2 q=vec2(u.x*.135+time*.0016,u.y*.23); float n=cloud(q), hi=smoothstep(-.15,.75,u.y), den=smoothstep(.375,.49,n+.035*hi)*smoothstep(-.05,.4,u.y), th=smoothstep(.40,.56,n+.035*hi); vec2 ld=normalize(c-u+.001)*.018; float li=clamp(.62+(n-cloud(q+vec2(ld.x*.6,ld.y)))*9.,0.,1.);
        vec3 cs=mix(mix(A,B,.6)*.80,vec3(1.),li); cs=mix(cs,Dc,.30*exp(-d*1.1)); cs=mix(cs,mix(A*1.2,vec3(.36,.36,.60),li),nt); k=mix(k,cs,den*mix(.80,.62,nt)*(.75+.25*th));
        vec2 g=T*vec2(asp,1.)*26., id=floor(g); float r=hash(id); k+=nt*(1.-den)*smoothstep(0.,.12,d-disc.z)*step(.80,r)*smoothstep(.07,.02,length(fract(g)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.7))*smoothstep(.45,.85,T.y)*(.45+.4*sin(time*1.5+r*60.));
        o=vec4(k+(hash(gl_FragCoord.xy)-.5)/200.,1.); return; }
      float s=shade(), ao=close(); vec3 v=normalize(E-P);
      if(K==2){ // floor: tarmac around every block, a rough grass verge, bare earth on the empty plots, then the shadows
        float f=1.-smoothstep(.55,1.,length(T-.5)*2.); vec2 p=P.xz; float d=block(p,vec2(0.),vec2(4.6,3.8)), a=1.-smoothstep(1.98,2.02,d), all=d;
        float e=block(p,vec2(12.2,0.),vec2(4.4,3.8)), so=e; a=max(a,step(.02,Bk.x)*(1.-smoothstep(1.98,2.02,e/max(Bk.x,.01)))); d=mix(d,min(d,e),step(.5,Bk.x));
        e=block(p,vec2(0.,-10.6),vec2(4.6,3.6)); so=min(so,e); a=max(a,step(.02,Bk.y)*(1.-smoothstep(1.98,2.02,e/max(Bk.y,.01)))); d=mix(d,min(d,e),step(.5,Bk.y));
        e=block(p,vec2(12.2,-10.6),vec2(4.4,3.6)); so=min(so,e); a=max(a,step(.02,Bk.z)*(1.-smoothstep(1.98,2.02,e/max(Bk.z,.01)))); d=mix(d,min(d,e),step(.5,Bk.z));
        vec2 g=vec2(dFdx(d),dFdy(d)), gx=vec2(dFdx(p.x),dFdy(p.x)), gz=vec2(dFdx(p.y),dFdy(p.y)); float along=abs(dot(g,gx))/dot(gx,gx)>abs(dot(g,gz))/dot(gz,gz)?p.y:p.x;
        vec4 ta=texture(Mx,vec3(p/3.6,8.)), tg=texture(Mx,vec3(p/2.3,11.)), te=texture(Mx,vec3(p/3.1+.3,3.)); float big=texture(Mx,vec3(p/19.,10.)).a/.7, fine=texture(Mx,vec3(p/5.,10.)).a/.7;
        float wear=smoothstep(.30,.62,ta.a+fine*.35), dash=(1.-smoothstep(.045,.07,abs(d-1.62)))*smoothstep(.42,.46,fract(along*.7))*wear, edge=(1.-smoothstep(.03,.05,abs(d-.16)))*wear*.7;
        float track=exp(-pow((abs(d-.86)-.5)*5.,2.)); vec3 k=vec3(.098,.103,.112)*(ta.a/.7)*(1.-.22*track)*(.75+.5*big); k=mix(k,mix(vec3(.80),vec3(.85,.62,.2),0.),max(dash,edge)*.85); k=mix(k,vec3(.30,.25,.19),.35*smoothstep(1.7,2.05,d+fine*.25)); float ro=mix(.82,.55,track*.5);
        float ve=1.-smoothstep(2.78,2.86,d+(fine-.5)*1.1+(tg.a/.7-1.)*.16), ea=1.-smoothstep(.12,.20,so+(fine-.5)*.8+(te.a/.7-1.)*.3); vec3 grass=mix(vec3(.13,.22,.05),vec3(.27,.31,.09),smoothstep(.3,.7,big))*(tg.a/.7), earth=vec3(.40,.25,.135)*(te.a/.7)*(.75+.5*big); vec3 gr=mix(earth*.95,grass,smoothstep(.27,.40,fine+.12*big)); gr=mix(gr,earth,ea); float out_=max(ve,ea);
        k=mix(gr,k,a); ro=mix(.95,ro,a); vec2 b=mix(mix(tg.xy,te.xy,ea),ta.xy,a)*2.-1.; vec3 n=normalize(vec3(b.x*.8,1.,b.y*.8)); k=lit(k,n,v,ro,.04,0.,s,ao,0.); k=tone(k);
        float cov=max(a,out_), sha=1.-(1.-(1.-s)*mix(.30,.42,nt))*mix(.45,1.,ao); vec3 fl=mix(A,B,.55)*mix(.22,.3,nt); float al=cov+(1.-cov)*sha; o=vec4((k*cov+fl*(1.-cov)*sha),al)*f; return; }
      vec3 gx=dFdx(O), gy=dFdy(O), ax=abs(No), t3,b3; vec2 u,dx,dy; if(ax.y>ax.x&&ax.y>ax.z){ u=O.xz; dx=gx.xz; dy=gy.xz; t3=vec3(1,0,0); b3=vec3(0,0,1); } else if(ax.x>ax.z){ u=O.zy; dx=gx.zy; dy=gy.zy; t3=vec3(0,0,1); b3=vec3(0,1,0); } else { u=O.xy; dx=gx.xy; dy=gy.xy; t3=vec3(1,0,0); b3=vec3(0,1,0); }
      int ly=min(Mt,9); float z=ly==0?2.6:ly==1?1.6:ly==2?1.25:ly==3?3.:ly==4?2.4:ly==5?1.1:ly==6?1.2:ly==7?1.:2.5; vec4 t=textureGrad(Mx,vec3(u/z,float(ly)),dx/z,dy/z); vec2 b=t.xy*2.-1.; vec3 n=normalize(turn(normalize(normalize(No)+(t3*b.x+b3*b.y)*(ly==7?.5:1.))));
      vec3 base=C.rgb*.86*(t.a/.7); float ro=t.z, f0=.04, me=0., wr=0.;
      if(Mt==9) ro=.30*t.z+.08; if(Mt==11){ ro=.36*t.z+.08; me=.6; } if(Mt==12) ro=.72; if(Mt==5) wr=.25;
      if(Mt<=4){ float dirt=texture(Mx,vec3((P.xz+P.y*.31)/6.3,10.)).a/.7; base*=mix(1.,.88,smoothstep(.45,.75,dirt)*.5)*mix(.78,1.,smoothstep(.0,.65,P.y-.2+dirt*.25)); }
      if(Mt==7){ float q=length(O/Hs); base*=mix(.38,1.12,smoothstep(.72,1.,q))*(.78+.44*hash(floor(O.xy*9.)+floor(O.z*9.))); wr=.4; ro=.6; base=mix(base,base*vec3(1.35,1.15,.55),.25*smoothstep(-.3,1.,n.y)); }
      vec3 k;
      if(Mt==10||Mt==13){ vec3 m=normalize(N+(texture(Mx,vec3(P.xy*.09+P.z*.07,10.)).a/.7-.5)*.035); float fr=.07+.93*pow(1.-max(dot(m,v),0.),5.); vec3 re=around(reflect(-v,m),.02)*mix(vec3(1.),La,.5);
        if(Mt==13) k=C.rgb*.16*(La+Ls*s)+re*(fr+.20); else { vec3 w=P-turn(O); float id=hash(floor(w.xy*2.3+w.z*1.7+.5)), on=C.a<.08?step(.42,hash(floor(vec2(P.x-P.z,P.y/2.1)+.5))):step(.12,id); vec3 r=room(back(-v),id); k=r*mix(vec3(.34)*(.55+.45*ao),mix(vec3(.05,.06,.12),vec3(2.1,1.35,.72),on),nt)+re*(fr+mix(.26,.10,nt)); }
        vec3 h=normalize(L+v); k+=vec3(1.,.9,.74)*Ls*s*pow(max(dot(m,h),0.),420.)*5.; }
      else { k=lit(base,n,v,ro,f0,me,s,ao,wr); if(Mt==7) k+=base*vec3(.9,1.,.35)*Ls*s*max(dot(-n,L),0.)*.5; k+=mix(base,vec3(1.,.78,.48)*max(base.r,.3),.4)*C.a*mix(.85,1.9,nt)*mix(.6,1.,ao); }
      float w=1./gl_FragCoord.w; k=mix(k,lin(mix(B,A,.3)),.38*smoothstep(.40,.62,w/far)*mix(1.,.5,nt)); o=vec4(tone(k),1.); }`;
    // the graphics programs are built in the background where the browser can, so the page stays responsive meanwhile
    const par = gl.getExtension('KHR_parallel_shader_compile'), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const make = (v, f) => { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); p.parts = [a, b]; return p; };
    const good = p => gl.getProgramParameter(p, gl.LINK_STATUS) || (p.parts.forEach(x => console.error(gl.getShaderInfoLog(x))), false);
    const pr = make(VS, FS), pd = make(VS, HEAD + 'void main(){}'), pp = make(FULL, PAINTER), pn = make(FULL, NEAR), pf = make(FULL, SOFT);
    const all = [pr, pd, pp, pn, pf], begin = () => {
      if (gl.isContextLost() || !all.every(good)) return fail();
      const U = Object.fromEntries(['M', 'S', 'K', 'L', 'E', 'D', 'X', 'px', 'nt', 'asp', 'time', 'A', 'B', 'Dc', 'Ls', 'La', 'Bk', 'disc', 'Rim', 'Dr', 'Ao', 'Mx', 'sr', 'far', 'Lp'].map(k => [k, gl.getUniformLocation(pr, k)])), UD = gl.getUniformLocation(pd, 'M'), UN = Object.fromEntries(['Z', 'pj', 'zz', 'sz'].map(k => [k, gl.getUniformLocation(pn, k)]));
      // meshes: each vertex keeps its corner and its normal, so corners stay round at any size
      const nz = (a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; }, quad = (V, a, b, c, d) => V.push(...a, ...b, ...c, ...a, ...c, ...d);
      const rbox = () => { const V = [], st = [[-1, 1], [-1, .41], [-1, 0], [1, 0], [1, .41], [1, 1]]; for (let f = 0; f < 3; f++) for (const s of [-1, 1]) { const at = (i, j) => { const [a, t] = st[i], [b, u] = st[j], c = [], n = nz(a * t, b * u, s), m = []; c[f] = s; c[(f + 1) % 3] = a; c[(f + 2) % 3] = b; m[f] = n[2]; m[(f + 1) % 3] = n[0]; m[(f + 2) % 3] = n[1]; return [...c, ...m]; }; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) quad(V, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); } return V; };
      const rcyl = () => { const V = [], n = 22, R = [[0, -1, 0, -1], [1, -1, 0, -1], [1, -1, .71, -.71], [1, -1, 1, 0], [1, 1, 1, 0], [1, 1, .71, .71], [1, 1, 0, 1], [0, 1, 0, 1]], at = (i, j) => { const a = i / n * 2 * PI, [c, y, m, u] = R[j]; return [Math.cos(a) * c, y, Math.sin(a) * c, Math.cos(a) * m, u, Math.sin(a) * m]; }; for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) quad(V, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); return V; };
      const prism = () => { const V = [], a = [-1, -1], b = [1, -1], c = [-1, 1], v = (p, z, n) => [...p, z, ...n]; for (const s of [-1, 1]) V.push(...v(a, s, [0, 0, s]), ...v(b, s, [0, 0, s]), ...v(c, s, [0, 0, s])); [[a, b, [0, -1, 0]], [b, c, [1, 1, 0]], [c, a, [-1, 0, 0]]].forEach(([p, q, n]) => quad(V, v(p, -1, n), v(q, -1, n), v(q, 1, n), v(p, 1, n))); return V; };
      // leaves: small cards spread over a ball, each lit as part of the ball
      const leaves = () => { const V = [], n = phone ? 150 : 260; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y), d = [Math.cos(a) * q, y, Math.sin(a) * q], r = .76 + rnd() * .26, j = () => rnd() - .5, t = nz(d[1] + j(), j() - d[0], d[2] * j() + .2 * j()), m = nz(d[0] + j() * .7, d[1] + j() * .7 + .15, d[2] + j() * .7), b = nz(d[1] * t[2] - d[2] * t[1] + j() * .9, d[2] * t[0] - d[0] * t[2] + j() * .9, d[0] * t[1] - d[1] * t[0] + j() * .9), L = .17 + rnd() * .08, W = L * .55, at = (x, z) => [...d.map((v, k) => v * r + t[k] * x + b[k] * z), ...m]; quad(V, at(-L, 0), at(0, -W), at(L, 0), at(0, W)); } return V; };
      const lite = () => { const V = [], st = [[-1, 1], [-1, 0], [1, 0], [1, 1]]; for (let f = 0; f < 3; f++) for (const s of [-1, 1]) { const at = (i, j) => { const [a, t] = st[i], [b, u] = st[j], c = [], n = nz(a * t, b * u, s), m = []; c[f] = s; c[(f + 1) % 3] = a; c[(f + 2) % 3] = b; m[f] = n[2]; m[(f + 1) % 3] = n[0]; m[(f + 2) % 3] = n[1]; return [...c, ...m]; }; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) quad(V, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); } return V; };
      const flat = () => { const V = []; quad(V, [-1, -1, 0, 0, 0, 1], [1, -1, 0, 0, 0, 1], [1, 1, 0, 0, 0, 1], [-1, 1, 0, 0, 0, 1]); return V; };
      const mesh = (V, max) => { const va = gl.createVertexArray(), ib = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); });
        const data = new Float32Array(max * 14); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); [[2, 4, 0], [3, 4, 16], [4, 4, 32], [5, 2, 48]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 56, o); gl.vertexAttribDivisor(l, 1); }); return { va, ib, data, n: 0, v: V.length / 6 }; };
      const kinds = [rbox(), rcyl(), prism(), leaves(), lite()].map((V, k) => mesh(V, Math.max(1, parts.filter(q => q.k === k).length))), words = mesh(flat(), texts.length), ground = mesh(flat(), 1), sky = mesh(flat(), 1);
      const put = (m, ...v) => { m.data.set(v, m.n++ * 14); }, send = m => { gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.data, 0, m.n * 14); }, show = m => { if (!m.n) return; gl.bindVertexArray(m.va); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.v, m.n); };

      // lettering, drawn once into a texture
      const tx = gl.createTexture(), atlas = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1024; c.height = 1024; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; const rows = {}; let y = 0;
        texts.forEach(t => { const H = 118; if (!rows[t.s]) { const W = Math.min(1000, H * t.w / t.h); let f = 92; g.font = `600 ${f}px "DM Sans",Arial,sans-serif`; f *= Math.min(1, W * .94 / g.measureText(t.s).width); g.font = `600 ${f}px "DM Sans",Arial,sans-serif`; g.fillText(t.s, W / 2 + 4, y + H / 2 + 5); rows[t.s] = [4 / 1024, y / 1024, (W + 4) / 1024, (y + H) / 1024]; y += H; } t.uv = rows[t.s]; });
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.activeTexture(gl.TEXTURE0); };
      atlas();
      const SM = phone ? 1536 : 2048, sm = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, sm); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sm, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      // paint the surfaces
      const none = gl.createVertexArray(), full = () => { gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLES, 0, 3); }, MR = 512, mt = gl.createTexture(), tb = gl.createFramebuffer(), an = gl.getExtension('EXT_texture_filter_anisotropic'), uni = (q, k) => gl.getUniformLocation(q, k);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, mt); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, MR, MR, 12); gl.bindFramebuffer(gl.FRAMEBUFFER, tb); gl.viewport(0, 0, MR, MR); gl.useProgram(pp); gl.uniform1f(uni(pp, 'R'), MR);
      for (let i = 0; i < 12; i++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, mt, 0, i); gl.uniform1i(uni(pp, 'L'), i); full(); } gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, null, 0, 0); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, phone ? 2 : 8);
      // the shadow map read as plain depth, and the half-size targets for contact shading
      const raw = gl.createSampler(); [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.NONE]].forEach(([k, v]) => gl.samplerParameteri(raw, k, v)); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, sm); gl.bindSampler(3, raw);
      let half = null; const target = (unit, fmt, at, w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h); [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, t, 0); if (at === gl.DEPTH_ATTACHMENT) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } return { t, f }; };
      const halves = () => { const w = Math.max(1, cv.width + 1 >> 1), h = Math.max(1, cv.height + 1 >> 1); if (half && half.w === w && half.h === h) return; if (half) [half.z, half.a, half.b].forEach(q => { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); }); half = { w, h, z: target(5, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT, w, h), a: target(6, gl.RGBA8, gl.COLOR_ATTACHMENT0, w, h), b: target(4, gl.RGBA8, gl.COLOR_ATTACHMENT0, w, h) }; gl.activeTexture(gl.TEXTURE0); };
      gl.useProgram(pr); [['D', 0], ['X', 1], ['Mx', 2], ['Dr', 3], ['Ao', 4]].forEach(([k, n]) => gl.uniform1i(U[k], n)); gl.useProgram(pn); gl.uniform1i(UN.Z, 5); gl.useProgram(pf); gl.uniform1i(uni(pf, 'Z'), 6); gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const view = (r, u, b, e) => { const d = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]); return [[r[0], u[0], b[0]], [r[1], u[1], b[1]], [r[2], u[2], b[2]], [d(r), d(u), d(b)]]; };
      // where the light comes from at each stage: turn and height. It moves across the sky with the scroll
      const SUN = [[-.62, .80], [-.40, .84], [.72, .74], [1.12, .56], [.05, .86]];
      const frameOf = (A, E) => { const cE = Math.cos(E), sE = Math.sin(E), s = Math.sin(A), c = Math.cos(A); return { b: [cE * s, sE, cE * c], u: [-sE * s, cE, -sE * c], r: [c, 0, -s] }; };
      // one camera position per stage: turn, height, distance, and the point it looks at
      const CAM = [[.50, .21, 37, 2.1, 0, 0], [.20, .22, 34, 2.6, 0, 0], [1.02, .24, 34, 2.3, .6, 0], [.60, .27, 58, 6, 0, 0], [.62, .50, 86, 2.6, 5.2, -4.6]];
      // a day passes while the business grows: sky, floor, sun, sunlight, shade, night
      const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255), DAY = [
        ['#74c5f8', '#d3edfc', '#fff0b3', [1, 1, 1], [1, 1, 1], 0], ['#3d97ee', '#b5dcfa', '#fff4c9', [1, 1, 1], [1, 1, 1], 0], ['#4fc4b4', '#cdf1e4', '#fff6cf', [1, 1, 1], [1, 1, 1], 0],
        ['#ff9f45', '#ffdfa6', '#ff6a2b', [1.15, .93, .70], [1.02, .92, .84], 0], ['#0a1a47', '#2f3f85', '#ff8650', [.50, .46, .78], [.44, .47, .80], 1]].map(([a, b, d, l, m, n]) => [...rgb(a), ...rgb(b), ...rgb(d), ...l, ...m, n]);
      let W = 1, H = 1, ql = 1, slow = 0, mean = .016, wide = true, p = 0, T = 0, clock = 0, last = 0, on = false, raf = 0; const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
      const size = () => { W = cv.clientWidth; H = cv.clientHeight; wide = W > 860 || W > H; const d = Math.min(devicePixelRatio || 1, wide ? 1.75 : 2) * ql; cv.width = Math.round(W * d); cv.height = Math.round(H * d); };
      const goal = q => 1 + [.13, .34, .54, .75].reduce((s, a) => s + clamp((q - a) / .14), 0);

      function draw(t) {
        // place every part for this moment
        kinds.forEach(m => m.n = 0); words.n = 0; ground.n = 0; cars.forEach(o => loop(o, t)); const jib = Math.sin(t * .5) * .75 - .35, jc = Math.cos(jib), js = Math.sin(jib);
        const pose = q => { let k = clamp((T - q.at) / .13); if (q.out) k = Math.min(k, 1 - clamp((T - q.out) / .1)); if (k <= 0) return 0; return q.fx === 'drop' ? 1 - (1 - k) ** 3 : back(k); };
        for (const q of parts) {
          const k = pose(q); if (!k) continue; let { x, y, z, w, h, d, yaw } = q, s = k;
          if (q.fx === 'drop') { y += (1 - k) * 5; s = Math.min(1, .3 + k); } else if (q.fx === 'up') { y += h * (k - 1); h *= k; s = 1; }
          if (q.shut) { const open = ss(.72, .98, T), full = h; h = mix(full, .16, open); y = y + full - h; s = 1; }
          if (q.sway) x += Math.sin(t * 1.3 + z) * .035 * q.sway; if (q.bob !== undefined) y += Math.abs(Math.sin(t * 2.1 + q.bob)) * .045;
          if (q.jib) { const a = x; x = -3.95 + a * jc + z * js; z = -3.05 - a * js + z * jc; yaw += jib; }
          if (q.car) { const o = q.car, c = Math.cos(o.Y), n = Math.sin(o.Y), a = x, b = z; x = o.X + (a * c + b * n) * k; z = o.Z + (b * c - a * n) * k; y *= k; yaw += o.Y; }
          put(kinds[q.k], x, y, z, yaw, w * s, h * s, d * s, q.r * Math.min(1, s), q.c[0], q.c[1], q.c[2], q.e, q.tip, q.m);
        }
        for (const q of texts) { const k = pose(q); if (!k) continue; const s = q.fx === 'drop' ? Math.min(1, .3 + k) : k; put(words, q.x, q.y + (q.fx === 'drop' ? (1 - k) * 5 : 0), q.z, q.yaw, q.w * s, q.h * s, 1, 0, ...q.uv, 0, 0); }
        // camera
        const at = clamp(T - 1, 0, 4), i = Math.min(3, Math.floor(at)), f = ss(0, 1, at - i), c = CAM[i].map((v, n) => mix(v, CAM[i + 1][n], f)), intro = T < 1 ? (1 - ss(0, 1, T)) : 0;
        const A = c[0] + ptr.x * .10 + Math.sin(t * .22) * .035 - intro * .5, E = c[1] - ptr.y * .035 + intro * .12, asp = W / H, R = c[2] * (wide ? Math.max(1, 1.72 / asp) : Math.max(1.55, .98 / asp)) * (1 + intro * .12), tg = [c[4], c[3], c[5]];
        const { b, u, r } = frameOf(A, E), e = tg.map((v, n) => v + b[n] * R), foc = 1 / Math.tan(.19), sx = wide ? mix(mix(.47, .40, ss(0, 1, at)), .34, ss(3, 4, at)) : 0, sy = wide ? -.06 : mix(-.36, -.22, ss(0, .5, at)), nr = R * .3, fr = R * 2.6, za = (fr + nr) / (nr - fr), zb = 2 * fr * nr / (nr - fr);
        const M = view(r, u, b, e).flatMap(([x, y, z], n) => [foc / asp * x - sx * z, foc * y - sy * z, za * z + (n === 3 ? zb : 0), -z]);
        const rad = mix(mix(12, 17, ss(2, 3, at)), 25, ss(3, 4, at)), l = frameOf(mix(SUN[i][0], SUN[i + 1][0], f), mix(SUN[i][1], SUN[i + 1][1], f)), lc = [tg[0], 2, tg[2]], S = view(l.r, l.u, l.b, lc).flatMap(([x, y, z], n) => [x / rad, y / rad, -z / 45, n === 3 ? 1 : 0]);
        put(ground, tg[0], 0, tg[2], 0, 34, 34, 1, 0, 0, 0, 0, 0, -PI / 2, 0); sky.n = 0; put(sky, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0); [...kinds, words, ground, sky].forEach(send);
        const hue = ss(0, .5, at - i), day = DAY[i].map((v, n) => mix(v, DAY[i + 1][n], hue)), grow = n => clamp((T - 4.06 - n * .12) / .13);
        gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(pd); gl.uniformMatrix4fv(UD, false, S); kinds.forEach(show);
        halves(); gl.viewport(0, 0, half.w, half.h); gl.bindFramebuffer(gl.FRAMEBUFFER, half.z.f); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(UD, false, M); kinds.forEach(show); show(ground);
        gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, half.a.f); gl.useProgram(pn); gl.uniform4f(UN.pj, asp / foc, 1 / foc, sx, sy); gl.uniform3f(UN.zz, za, zb, fr); gl.uniform2f(UN.sz, half.w, half.h); full(); gl.bindFramebuffer(gl.FRAMEBUFFER, half.b.f); gl.useProgram(pf); full(); gl.enable(gl.DEPTH_TEST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(pr); gl.uniformMatrix4fv(U.M, false, M); gl.uniformMatrix4fv(U.S, false, S); gl.uniform3fv(U.L, l.b); gl.uniform3fv(U.Rim, nz(-b[0], .45, -b[2])); gl.uniform1f(U.sr, .5 / rad); gl.uniform1f(U.far, fr);
        { const n = day[15], Lp = new Float32Array(24), open = ss(.72, .98, T), two = ss(4.3, 4.6, T); Lp.set([-.7, G + 1.9, F + .7, open * mix(1.5, 4.6, n)], 0); Lp.set([11.1, G + 1.9, F + .8, two * 4.6 * n], 4); lamps.forEach((q, j) => { if (j < 4) Lp.set([q[0], q[1], q[2], n * 6.5 * clamp((T - q[3]) / .1)], 8 + j * 4); }); gl.uniform4fv(U.Lp, Lp); }
        gl.uniform3fv(U.E, e); gl.uniform1f(U.px, 1 / SM);
        ['A', 'B', 'Dc', 'Ls', 'La'].forEach((k, n) => gl.uniform3fv(U[k], day.slice(n * 3, n * 3 + 3))); gl.uniform1f(U.nt, day[15]); gl.uniform1f(U.asp, asp); gl.uniform1f(U.time, t); gl.uniform3f(U.Bk, grow(0), grow(1), grow(2));
        gl.uniform3f(U.disc, sx + (wide ? .02 : .08), mix(wide ? .24 : -.06, wide ? .42 : -.06, ss(3, 4, at)), Math.min(wide ? .60 : .5, asp * .72)); gl.depthMask(false); gl.uniformMatrix4fv(U.M, false, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); gl.uniform1i(U.K, 3); show(sky); gl.uniformMatrix4fv(U.M, false, M);
        gl.enable(gl.BLEND); gl.uniform1i(U.K, 2); show(ground); gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1i(U.K, 0); kinds.forEach(show);
        gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1i(U.K, 1); show(words); gl.depthMask(true);
      }
      function frame(now) {
        if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
        const r = hero.getBoundingClientRect(); p = clamp(-r.top / Math.max(1, r.height - innerHeight)); const g = goal(p);
        T = T < 1 && g < 1.01 ? Math.min(1, T + dt / 2.6) : T + (g - T) * (1 - Math.exp(-dt * 6)); // opens by itself, then follows the scroll
        mean += (dt - mean) * .04; if (++slow > 100 && mean > .027 && ql > .6) { ql -= .14; slow = 0; mean = .016; size(); } // still slow after a moment: draw fewer pixels
          ptr.x += (ptr.tx - ptr.x) * .05; ptr.y += (ptr.ty - ptr.y) * .05; draw(clock);
      }
      const run = v => { if (v === on) return; on = v; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } };
      cv.addEventListener('webglcontextlost', () => { run(false); fail(); });
      const still = () => { size(); T = 5; draw(3); };
      document.fonts?.load('600 90px "DM Sans"').then(() => { atlas(); if (calm) still(); }).catch(() => {});
      if (calm) { still(); addEventListener('resize', still); } else {
        size(); new ResizeObserver(size).observe(cv);
        let vis = false; new IntersectionObserver(l => { vis = l[l.length - 1].isIntersecting; run(vis && !document.hidden); }).observe(hero);
        document.addEventListener('visibilitychange', () => run(vis && !document.hidden));
        if (matchMedia('(hover:hover)').matches) {
          hero.addEventListener('pointermove', m => { const r = cv.getBoundingClientRect(); ptr.tx = (m.clientX - r.left) / r.width * 2 - 1; ptr.ty = 1 - (m.clientY - r.top) / r.height * 2; });
          hero.addEventListener('pointerleave', () => { ptr.tx = ptr.ty = 0; });
        }
      }
    };
    const wait = () => par && !gl.isContextLost() && !all.every(p => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) ? setTimeout(wait, 40) : begin(); setTimeout(wait, 0);
  }
}
