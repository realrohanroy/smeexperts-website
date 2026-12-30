/* Home hero: a foundation grows into a skyscraper and an IT park as you scroll. Each stage is one group of services:
   start (the foundation), protect (podium and name board), certify (certificates on the wall), fund (the tower climbs), expand (the IT park).
   Plain WebGL2, no library. Small things are rounded boxes, cylinders and leaf clusters; the towers are smooth skins drawn through their floor plans.
   Surfaces (brick, plaster, timber, paving, tarmac...) are painted once into textures when the page opens.
   Each frame: sun shadows, contact shading in the corners, the mirror picture for pool and stone, then the scene. Slow devices drop to a lower resolution by themselves. */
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
    const parts = [], texts = [], G = 0, phone = matchMedia('(pointer:coarse)').matches; // G: ground level
    // x, bottom y, z, width, height, depth, colour, then options: r radius, at when it arrives, fx how, out when it leaves
    const box = (x, y, z, w, h, d, c, o = {}) => { const q = { k: 0, hx: c, x, y: y + h / 2, z, w: w / 2, h: h / 2, d: d / 2, r: Math.min(o.r ?? .05, w / 2, h / 2, d / 2), c: hex(c), e: 0, yaw: 0, tip: 0, at: 0, fx: 'pop', ...o }; q.r = Math.min(o.r ?? .05, w / 2, h / 2, d / 2); parts.push(q); return q; };
    const cyl = (x, y, z, rad, h, c, o) => box(x, y, z, rad * 2, h, rad * 2, c, { k: 1, r: .03, ...o });
    const ball = (x, y, z, rad, c, o) => box(x, y - rad, z, rad * 2, rad * 2, rad * 2, c, { r: rad, ...o });
    const text = (s, x, y, z, w, h, c, o = {}) => texts.push({ s, x, y, z, w: w / 2, h: h / 2, col: c, yaw: 0, at: 0, ...o });

    // m: which surface a part is made of
    const PLASTER = 0, BRICK = 1, TIMBER = 2, CONCRETE = 3, PAVING = 4, CLOTH = 5, RIBBED = 6, LEAFY = 7, PAINT = 9, WINDOW = 10, METAL = 11, MATT = 12, CARGLASS = 13;
    const bush = (x, y, z, rad, c, o) => { ball(x, y, z, rad * .8, '#2c5427', { ...o, m: MATT }); box(x, y - rad, z, rad * 2, rad * 2, rad * 2, c, { ...o, k: 3, r: 0, m: LEAFY }); };
    const tree = (x, z, s, at) => { cyl(x, G, z, .085 * s, 1.25 * s, '#7a5638', { at, fx: 'up', m: TIMBER }); cyl(x, G, z, .38 * s, .05, '#6b4a34', { at, m: MATT });
      [[0, 1.95, 0, .66], [.42, 1.55, .22, .48], [-.40, 1.6, -.10, .50], [.05, 1.5, -.42, .46], [-.12, 1.45, .40, .44], [.22, 2.25, -.16, .42]].forEach(([a, b, c, r], i) => bush(x + a * s, G + b * s, z + c * s, r * s, i % 2 ? GREEN : LEAF, { at: at + .06 + i * .02, sway: s })); };
    const person = (x, z, c, at, yaw = 0, skin = '#a8714b', legs = '#2b3446', hat = '') => { const C = Math.cos(yaw), S = Math.sin(yaw), b = x * 7 + z, put = (dx, y, dz, w, h, d, col, o = {}) => box(x + dx * C + dz * S, G + y, z - dx * S + dz * C, w, h, d, col, { at, yaw, bob: b, r: .06, m: CLOTH, ...o });
      [-.085, .085].forEach(a => { put(a, 0, .04, .12, .09, .25, INK, { m: PAINT }); put(a, .06, 0, .135, .62, .16, legs); }); put(0, .62, 0, .36, .5, .21, c, { r: .09 }); put(0, .98, 0, .42, .14, .2, c, { r: .07 });
      [-1, 1].forEach(a => { put(a * .235, .66, .02, .1, .44, .12, c, { r: .05 }); put(a * .235, .58, .04, .085, .12, .1, skin, { m: MATT, r: .04 }); });
      put(0, 1.08, 0, .1, .12, .1, skin, { m: MATT, r: .04 }); put(0, 1.14, .01, .22, .27, .235, skin, { m: MATT, r: .11 }); put(0, 1.28, -.025, .25, .155, .25, hat || '#231a16', { m: hat ? PAINT : MATT, r: .075 }); if (hat) put(0, 1.29, .03, .29, .035, .34, hat, { m: PAINT, r: .015 }); };
    // the site: B is the lobby floor, the tower starts at Y0 and has N floors of height FH
    const B = .34, LB = 4.3, Y0 = 4.95, FH = 1.3, N = 26, TOP = Y0 + N * FH, CX = -7.2, CZ = -4.4, REBAR = '#8a4a2f', CON = '#c3bdb3', SKIN = 16;
    // every floor plan is one soft oval; it swells, narrows and turns a little with height, so the glass flows in one line from ground to crown
    const oval = a => { const f = v => Math.sign(v) * Math.abs(v) ** .74; return [f(Math.cos(a)), f(Math.sin(a))]; };
    const plan = t => [4.55 + .5 * Math.sin(t * 2.7) - 1.75 * t ** 1.7, 3.35 + .4 * Math.sin(t * 2.7) - 1.1 * t ** 1.7, .1 + 1.95 * t * (.55 + .45 * t)];
    const plate = (x, y, z, rx, h, rz, c, o) => box(x, y, z, rx * 2, h, rz * 2, c, { k: 6, r: .04, ...o });
    // a skin is a surface drawn through the floor plans; it is uncovered from the ground up to a height that depends on the scroll
    const skins = [], skin = (make, c, clip, o = {}) => { skins.push(make); parts.push({ k: 6 + skins.length, hx: c, c: hex(c), x: 0, y: 0, z: 0, w: 1, h: 1, d: 1, r: 0, e: 0, yaw: 0, tip: 0, at: 0, fx: 'skin', clip, m: SKIN, ...o }); };
    const norm3 = (a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
    const loft = (f, y0, y1, panes, rows, slope = 0, nv = 44, nu = phone ? 56 : 80) => () => { const V = [], at = (a, t) => { t = Math.max(0, t); const [w, d, yaw, ox = 0, oz = 0] = f(t), [i, j] = oval(a), X = i * w, Z = j * d, C = Math.cos(yaw), S = Math.sin(yaw), x = X * C + Z * S, z = Z * C - X * S; return [x + ox, y0 + (y1 - y0) * t + slope * t ** 10 * (x * .8 - z * .5), z + oz]; };
      const len = [0]; for (let i = 0; i < nu; i++) { const a = at(i / nu * 2 * PI, .4), b = at((i + 1) / nu * 2 * PI, .4); len.push(len[i] + Math.hypot(b[0] - a[0], b[2] - a[2])); }
      const grid = Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: nu + 1 }, (_, i) => { const a = i / nu * 2 * PI, t = j / nv, p = at(a, t), q = at(a - .02, t), u = at(a + .02, t), l = at(a, t - .004), h = at(a, t + .004), A = u.map((v, k) => v - q[k]), E = h.map((v, k) => v - l[k]); return [...p, ...norm3(E[1] * A[2] - E[2] * A[1], E[2] * A[0] - E[0] * A[2], E[0] * A[1] - E[1] * A[0]), len[i] / len[nu] * panes, t * rows]; }));
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], d = grid[j + 1][i]; V.push(...a, ...b, ...c, ...a, ...c, ...d); } return V; };
    // a slim rib that rides up the tower along the flow of the glass
    const rib = (a0, wide, out, y0, y1) => () => { const V = [], nv = 44, at = (a, o, t) => { const [w, d, yaw] = plan(t), [i, j] = oval(a), X = i * (w + o), Z = j * (d + o), C = Math.cos(yaw), S = Math.sin(yaw); return [X * C + Z * S, y0 + (y1 - y0) * t, Z * C - X * S]; }, ring = t => { const g = wide * (1 - .35 * t); return [at(a0 - g, -.05, t), at(a0 - g * .8, out, t), at(a0 + g * .8, out, t), at(a0 + g, -.05, t)]; };
      for (let j = 0; j < nv; j++) { const A = ring(j / nv), E = ring((j + 1) / nv); for (let i = 0; i < 3; i++) { const a = A[i], b = A[i + 1], c = E[i + 1], d = E[i], u = b.map((v, k) => v - a[k]), w = d.map((v, k) => v - a[k]), n = norm3(w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]), v = q => [...q, ...n, 0, 0]; V.push(...v(a), ...v(b), ...v(c), ...v(a), ...v(c), ...v(d)); } } return V; };
    const site = { at: .04, out: 1.1, fx: 'up' };

    // stage one: the foundation
    box(0, .01, 0, 12, B, 9.4, CON, { ...site, at: .08, m: CONCRETE, r: .03 });
    [-1, 1].forEach(a => { box(0, .01, a * 4.75, 12.2, .42, .08, WOOD, { ...site, at: .2, r: .01 }); box(a * 6.05, .01, 0, .08, .42, 9.5, WOOD, { ...site, at: .2, r: .01 }); });
    for (let i = 0; i < 22; i++) box(-5.6 + i * .533, B + .05, 0, .035, .035, 8.9, REBAR, { ...site, at: .26 + i * .006, r: .01, m: METAL }); for (let i = 0; i < 17; i++) box(0, B + .08, -4.3 + i * .537, 11.6, .035, .035, REBAR, { ...site, at: .32 + i * .006, r: .01, m: METAL });
    [-4.8, -1.7, 1.7, 4.8].forEach((x, i) => [-3.6, 0, 3.6].forEach((z, j) => { if (!z && i % 3) return; const n = i * 3 + j, h = [1.1, 2, 2.9][(n * 2 + 1) % 3], at = .4 + n * .02; box(x, B, z, .95, .18, .95, CON, { ...site, at, m: CONCRETE, r: .02 }); cyl(x, B, z, .27, h, CON, { at: at + .03, out: 1.1, fx: 'up', m: CONCRETE }); for (let q = 0; q < 6; q++) box(x + Math.cos(q * PI / 3) * .18, B + h - .05, z + Math.sin(q * PI / 3) * .18, .035, .95, .035, REBAR, { at: at + .06, out: 1.1, fx: 'up', r: .01, m: METAL }); }));
    box(0, B, 0, 3, 2.3, 2.2, '#cbc5bb', { at: .5, fx: 'up', out: 1.1, m: CONCRETE, r: .02 }); for (let i = 0; i < 12; i++) [-1, 1].forEach(a => box(-1.4 + i * .254, B + 2.25, a * 1.02, .035, .8, .035, REBAR, { at: .58 + i * .005, out: 1.1, fx: 'up', r: .01, m: METAL }));
    { const o = { at: .56, out: 1.1, m: PAINT }, x = 3.9, z = 6.3; [-.42, .42].forEach(a => box(x, 0, z + a, 1.7, .36, .26, INK, { ...o, m: MATT, r: .16 })); box(x, .34, z, 1.25, .16, .85, INK, { ...o, m: METAL }); box(x + .18, .5, z, 1.2, .55, .92, YEL, { ...o, r: .1 }); box(x - .22, .52, z + .2, .62, .95, .5, YEL, { ...o, r: .07 }); box(x - .25, .82, z + .2, .64, .5, .52, GLASS, { ...o, m: CARGLASS, r: .04 }); // digger
      [[-.95, 1, .75, .26], [-1.55, 1.35, .6, .24], [-1.95, .85, .2, .76]].forEach(([a, y, w, h]) => box(x + a, y, z - .2, w, h, .2, YEL, { ...o, r: .05 })); box(x - 2, .4, z - .2, .5, .42, .5, INK, { ...o, m: METAL, r: .06 }); }
    const crew = parts.length; person(-3.2, 5.8, OR, .7, 2.5, '#a8714b', '#2b3446', YEL); person(-2.3, 6.1, '#3f7f6e', .74, -.6, '#8a5a3b', '#5a5348', WHITE); person(1.1, 5.7, OR, .78, .9, '#8a5a3b', '#2b3446', YEL); parts.slice(crew).forEach(q => { q.out = 1.1; });

    // the crane climbs with the tower: its mast appears up to the height of the arm
    const craneTop = T => 9.6 + 5 * ss(1.1, 1.6, T) + 5.2 * ss(2, 2.7, T) + 22.4 * ss(3, 3.8, T), cr = { at: .3, out: 4.02 };
    for (let i = 0; i < 31; i++) { const y = i * 1.4; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(CX + a * .24, y, CZ + b * .24, .08, 1.42, .08, YEL, { ...cr, mast: y, r: .01 })); [.05, .75].forEach(h => box(CX, y + h, CZ, .56, .06, .56, YEL, { ...cr, mast: y, r: .01 })); }
    { const o = { ...cr, jib: 1 }; [[0, 0], [-.22, .4], [.22, .4]].forEach(([z, y]) => box(4.9, .5 + y, z, 11.2, .08, .08, YEL, o)); for (let i = 0; i < 19; i++) [-.11, .11].forEach(z => box(-.4 + i * .59, .5, z, .05, .48, .05, YEL, { ...o, r: .01 })); box(-1.9, .55, 0, 2.6, .16, .5, YEL, o); box(-2.8, .1, 0, .9, .85, .6, '#5b6470', { ...o, m: CONCRETE }); box(0, .5, 0, .16, 1.9, .16, YEL, o); box(.35, -.25, .42, .62, .68, .5, WHITE, { ...o, r: .06 }); box(.5, -.05, .45, .4, .4, .5, GLASS, { ...o, m: CARGLASS });
      box(7.4, -2.2, 0, .035, 2.7, .035, INK, o); box(7.4, -2.5, 0, 1.5, .1, .5, CON, { ...o, m: CONCRETE }); box(7.4, -2.36, 0, .5, .2, .3, OR, o); }

    // stage two: the lobby and its floating roof, and the name
    plate(0, 0, 0, 8.3, .17, 6.7, '#e9e6e0', { at: 1.08, fx: 'up', m: CONCRETE }); plate(0, .16, 0, 7.9, .18, 6.3, '#f3f1ec', { at: 1.12, fx: 'up', m: CONCRETE });
    skin(loft(t => [5.4 + .5 * t * t, 4.1 + .4 * t * t, .1], B, LB, 44, 1, 0, 6), '#0f3047', T => mix(0, 9, ss(1.3, 1.6, T)), { e: .6 });
    plate(0, LB, 0, 7.7, .34, 6.1, '#f7f6f3', { at: 1.2, fx: 'drop', yaw: .1, r: .16 }); plate(0, LB - .03, 0, 7.2, .05, 5.6, WARM, { at: 1.3, yaw: .1, e: .55, m: MATT }); plate(0, LB + .32, 0, 5.6, .34, 4.3, '#e4e2dd', { at: 1.26, fx: 'drop', yaw: .1 });
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * 2 * PI, [u, v] = oval(a), X = u * 6.9, Z = v * 5.35, c = Math.cos(.1), n = Math.sin(.1); cyl(X * c + Z * n, B, Z * c - X * n, .085, LB - B, '#eceef0', { at: 1.16 + i * .008, fx: 'up', m: METAL }); }
    box(0, B, 0, 3, LB - B, 2.2, '#d8c4a4', { at: 1.14, fx: 'up', m: TIMBER, r: .02 }); box(0, B, 4.52, 2.6, 2.5, .1, WARM, { at: 1.5, e: .7 }); [-1.3, -.44, .44, 1.3].forEach(x => box(x, B, 4.6, .05, 2.52, .1, INK, { at: 1.54, m: METAL }));
    box(-.7, LB + .34, 5.35, 5.4, 1.2, .16, NAVY, { at: 1.62, fx: 'drop', r: .03 }); text('Your brand', -.7, LB + .94, 5.44, 4.8, 1.02, '#fff', { at: 1.62, fx: 'drop' });
    cyl(2.85, LB + .85, 5.35, .64, .18, OR, { at: 1.76, tip: PI / 2, r: .04 }); cyl(2.85, LB + .93, 5.42, .53, .06, WHITE, { at: 1.78, tip: PI / 2, r: .01 }); cyl(2.85, LB + .93, 5.43, .46, .06, OR, { at: 1.8, tip: PI / 2, r: .01 }); text('R', 2.85, LB + .98, 5.47, .8, .8, '#fff', { at: 1.76 });
    [[-10.5, 3.4, 1.35], [-11.6, -2.4, 1.6], [-8.8, -8, 1.5], [10.6, -5.6, 1.5], [9.9, 6.4, 1.15], [-6.6, 8.3, 1.05]].forEach(([x, z, k], i) => tree(x, z, k, 1.6 + i * .04));
    person(-2.6, 6.9, NAVY, 1.76, 2.6); person(4.6, 6.6, '#e9ecee', 1.8, -1.2, '#8a5a3b');

    // the tower: bare floors first, then one continuous glass skin a few floors below
    const slabAt = f => f < 4 ? 1.5 + f * .09 : f < 9 ? 2.06 + (f - 4) * .15 : 3.02 + (f - 9) * .046, glassTop = T => Y0 + FH * (6 * ss(2.12, 2.85, T) + 14 * ss(3.1, 3.95, T) + 12 * ss(4, 4.3, T)) + (T < 2.12 ? -9 : 0);
    const planAt = f => plan(f * FH / (TOP + 3.4 - Y0));
    for (let f = 0; f <= N; f++) { const [a, b, yaw] = planAt(f), y = Y0 + f * FH, at = slabAt(f), gone = f < 6 ? 2.3 + f * .11 : f < 20 ? 3.2 + (f - 6) * .058 : 4.1 + (f - 20) * .03; plate(0, y - .07, 0, a + .1, .11, b + .1, '#f2f3f4', { at, fx: 'drop', yaw, r: .03 }); if (f === N) break;
      box(0, y + .04, 0, 2.4, FH - .1, 1.8, '#cbc5bb', { at: at + .02, out: gone, fx: 'up', yaw, m: CONCRETE, r: .02 }); const C = Math.cos(yaw), S = Math.sin(yaw); for (let i = 0; i < 8; i++) { const [u, v] = oval((i + .5) / 8 * 2 * PI), X = u * a * .86, Z = v * b * .86; box(X * C + Z * S, y + .04, Z * C - X * S, .2, FH - .1, .2, CON, { at: at + .03, out: gone, fx: 'up', yaw, m: CONCRETE, r: .02 }); } }
    skin(loft(plan, Y0, TOP + 3.4, 52, N + 3.4 / FH, .34), '#123a55', glassTop); [.62, .62 + PI].forEach(a => skin(rib(a, .085, .3, Y0 - .3, TOP + 4.6), '#f7f7f5', glassTop, { m: PAINT }));

    // stage three: the certificates, on a stone wall beside the entrance
    box(9.1, 0, .2, .34, 4.1, 6.1, '#2c3440', { at: 2.04, fx: 'up', m: CONCRETE, r: .03 });
    ['GST', 'FSSAI', 'ISO', 'Udyam', 'ZED', 'IEC'].forEach((s, i) => { const z = .2 + 1.86 - i % 3 * 1.86, y = 2.2 - (i > 2 ? 1.78 : 0), at = 2.12 + i * .11; box(9.3, y, z, .08, 1.56, 1.66, '#d9b27c', { at, m: METAL, r: .02 }); box(9.33, y + .06, z, .08, 1.44, 1.54, WHITE, { at, r: .01 }); text(s, 9.39, y + 1.0, z, 1.38, .58, '#12407f', { at, yaw: PI / 2 }); box(9.36, y + .46, z + .16, .05, .05, .8, '#cfd6de', { at, r: .01 }); cyl(9.38, y + .32, z - .46, .16, .05, OR, { at: at + .1, yaw: PI / 2, tip: PI / 2, r: .02 }); });
    person(10.6, 2.6, '#3f7f6e', 2.6, -1.5); person(10.5, -2.9, '#8a4b38', 2.7, -1.75, '#8a5a3b', '#4a4640');

    // stage five: the IT park around it. Two quieter towers behind, and a low office of flowing terraces
    const tower = (x, z, w, d, n, turn, c, a0) => { const f = t => [w * (1 + .08 * Math.sin(t * 3)) - w * .2 * t, d * (1 + .08 * Math.sin(t * 3)) - d * .14 * t, turn[0] + turn[1] * t, x, z], h = n * FH; skin(loft(f, 0, h + 1.6, Math.round(w * 11), n + 1.6 / FH, .2, 22, 56), c, T => (h + 5) * ss(a0, a0 + .4, T)); for (let i = 1; i <= n; i++) { const [a, b, yaw] = f(i * FH / (h + 1.6)); plate(x, i * FH - .07, z, a + .09, .11, b + .09, '#eef0f1', { at: a0 + .02 + i / n * .3, yaw, r: .03 }); } };
    tower(17.5, -15, 4.1, 3.2, 20, [.5, -1.1], '#1b4a58', 4.1); tower(7.5, -21, 3.7, 3, 15, [-.2, .9], '#20405f', 4.16);
    { const x = 18.5, z = .5, at = 4.24, n = 5, h = 1.55, f = i => [6.4 - i * .55, 4 - i * .3, -.25 + i * .07, x + Math.sin(i * .9) * .5, z - i * .22]; skin(loft(t => { const [a, b, y, X, Z] = f(t * n); return [a - .5, b - .5, y, X, Z]; }, 0, n * h, 64, n, 0, 10, 56), '#17455c', T => 9 * ss(at, at + .36, T), { e: .4 });
      for (let i = 1; i <= n; i++) { const [a, b, y, X, Z] = f(i); plate(X, i * h - .2, Z, a + .15, .34, b + .15, '#f7f6f3', { at: at + .05 + i * .06, fx: 'drop', yaw: y, r: .15 }); if (i < n) for (let q = 0; q < 5; q++) { const [u, v] = oval(.35 + q * .32); bush(X + u * (a - .25), i * h + .34, Z + v * (b - .25), .27, q % 2 ? LEAF : GREEN, { at: at + .3 }); } }
      box(x - 1, n * h + .14, z + 1.2, 4, 1.5, .14, NAVY, { at: at + .4, fx: 'drop', r: .03 }); text('IT Park', x - 1, n * h + 1.04, z + 1.28, 3.3, .88, '#fff', { at: at + .4, fx: 'drop' }); }
    [[13, 7.6, 1.2], [20, 7.4, 1.4], [12.4, -9.5, 1.6], [25.5, 4.5, 1.5], [26, -5, 1.7], [-13.5, 8.6, 1.3]].forEach(([x, z, k], i) => tree(x, z, k, 4.3 + i * .04));

    // whatever has no surface named gets one from its colour; small-cornered boxes use a lighter mesh
    const SURF = { [CREAM]: PLASTER, '#fdeee0': PLASTER, [WARM]: PLASTER, [STONE]: CONCRETE, [GLASS]: WINDOW, '#8fb2d6': WINDOW, [WOOD]: TIMBER, '#a96f3f': TIMBER, '#dcc3a2': TIMBER, [GREY]: METAL, '#e6ebf1': RIBBED, '#f4eee5': PAVING };
    parts.forEach(q => { q.m ??= SURF[q.hx] ?? PAINT; if (q.k === 0 && q.r < .055) q.k = 4; });

    /* ---------- drawing ---------- */
    const HEAD = `#version 300 es
    precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler2D; precision highp sampler2DArray;
    #define TAPS ${phone ? 7 : 12}
    #define LOOK ${phone ? 5 : 8}
    `, VS = HEAD + `layout(location=0) in vec3 c; layout(location=1) in vec3 n; layout(location=2) in vec4 p; layout(location=3) in vec4 h; layout(location=4) in vec4 col; layout(location=5) in vec2 tm; layout(location=6) in vec2 uv;
    uniform mat4 M,S; out vec3 P,N,O,No; out vec4 C,Q; out vec2 T; flat out vec4 Rt; flat out vec3 Hs; flat out int Mt; out vec2 Uv;
    void main(){ vec3 v=h.w>0.?c*(h.xyz-h.w)+n*h.w:c*h.xyz, m=h.w>0.?n:normalize(n/max(h.xyz,vec3(1e-4))); if(h.w<0.) v.y=min(v.y,-h.w); Uv=uv; O=v; No=m; Hs=h.xyz; Mt=int(tm.y+.5);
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

    const FS = HEAD + `in vec3 P,N,O,No; in vec4 C,Q; in vec2 T; flat in vec4 Rt; flat in vec3 Hs; flat in int Mt; in vec2 Uv; uniform int K; uniform sampler2D Rf; uniform float mir; uniform vec3 L,E,Rim; uniform sampler2DShadow D; uniform sampler2D X,Dr,Ao; uniform sampler2DArray Mx; uniform float px,nt,asp,time,sr,far; uniform vec3 A,B,Dc,Ls,La,Bk; uniform vec3 disc; uniform vec4 Lp[6]; out vec4 o;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
    // keeps the brand colours true while bright light rolls off softly
    vec3 tone(vec3 c){ float x=min(c.r,min(c.g,c.b)), f=x<.08?x-6.25*x*x:.04; c-=f; float p=max(c.r,max(c.g,c.b)); if(p>.76){ float d=.24, q=1.-d*d/(p+d-.76); c*=q/p; c=mix(c,vec3(q),1.-1./(.15*(p-q)+1.)); } return pow(max(c,0.),vec3(1./2.2)); }
    float cloud(vec2 p){ return texture(Mx,vec3(p,10.)).a*.54+texture(Mx,vec3(p*2.6+.31,10.)).a*.28+texture(Mx,vec3(p*7.1+.62,10.)).a*.18; }
    // sun shadow that is sharp where things touch and softer further away
    float shade(){ vec3 q=Q.xyz*.5+.5; if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998)))) return 1.; if(mir>.5) return texture(D,vec3(q.xy,q.z-.0008)); float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.28318, sum=0., cnt=0.;
      for(int i=0;i<LOOK;i++){ float r=sqrt((float(i)+.5)/float(LOOK)), t=an+float(i)*2.39996; float z=texture(Dr,q.xy+vec2(cos(t),sin(t))*r*.16*sr).r; if(z<q.z-.0010){ sum+=z; cnt++; } }
      if(cnt<.5) return 1.; float pen=clamp((q.z-sum/cnt)*140.*.022,.02,.16)*sr, s=0.; pen=max(pen,px*1.4);
      for(int i=0;i<TAPS;i++){ float r=sqrt((float(i)+.5)/float(TAPS)), t=an+float(i)*2.39996; s+=texture(D,vec3(q.xy+vec2(cos(t),sin(t))*r*pen,q.z-.0006)); } return s/float(TAPS); }
    float close(){ if(mir>.5) return 1.; vec2 g=gl_FragCoord.xy*.5-.5; ivec2 i=ivec2(floor(g)), m=textureSize(Ao,0)-1; vec2 f=fract(g); float w=1./gl_FragCoord.w/far, s=0., t=0.; for(int k=0;k<4;k++){ ivec2 j=ivec2(k&1,k>>1); vec4 q=texelFetch(Ao,clamp(i+j,ivec2(0),m),0); vec2 b=mix(1.-f,f,vec2(j)); float e=b.x*b.y*max(0.,1.-abs(q.y+q.z/255.-w)*160.)+1e-4; s+=q.x*e; t+=e; } return s/t; }
    vec3 turn(vec3 v){ v.yz=vec2(v.y*Rt.x-v.z*Rt.y,v.y*Rt.y+v.z*Rt.x); v.xz=vec2(v.x*Rt.z+v.z*Rt.w,v.z*Rt.z-v.x*Rt.w); return v; }
    vec3 back(vec3 v){ v.xz=vec2(v.x*Rt.z-v.z*Rt.w,v.z*Rt.z+v.x*Rt.w); v.yz=vec2(v.y*Rt.x+v.z*Rt.y,v.z*Rt.x-v.y*Rt.y); return v; }
    // what a shiny surface mirrors: sky, clouds, a line of buildings, the ground
    vec3 around(vec3 r,float ro){ float b=.04+ro*.6; vec3 k=mix(lin(B)*1.05,lin(A)*.95,smoothstep(0.,.75,r.y)); float c=cloud(r.xz/(abs(r.y)+.55)*.16+.2); k=mix(k,mix(vec3(1.),k*1.6,nt),smoothstep(.36,.5,c)*.55*smoothstep(.02,.3,r.y));
      k+=lin(Dc)*(pow(max(dot(r,L),0.),14.)*.55+pow(max(dot(r,L),0.),90.)*1.3)*min(1.,Ls.r); float an=atan(r.x,r.z)*7., sk=.05+.20*hash(vec2(floor(an),4.))*(.4+.6*step(.3,hash(vec2(floor(an),9.)))); vec3 g=mix(vec3(.17,.16,.15),lin(B)*.4,.3)*mix(1.,.22,nt); return mix(g,mix(k,mix(g*1.7,k,.45),1.-smoothstep(sk-b,sk+b,r.y)),smoothstep(-b,b,r.y)); }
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
        k=mix(k,Dc,clamp(.62*exp(-d*1.7)+.4*exp(-d*5.),0.,1.)); k=mix(k,vec3(1.,.97,.9),.6*exp(-d*7.));
        vec2 q=vec2(u.x*.135+time*.0016,u.y*.23); float n=cloud(q), hi=smoothstep(-.15,.75,u.y), den=smoothstep(.375,.49,n+.035*hi)*smoothstep(-.05,.4,u.y), th=smoothstep(.40,.56,n+.035*hi); vec2 ld=normalize(c-u+.001)*.018; float li=clamp(.62+(n-cloud(q+vec2(ld.x*.6,ld.y)))*9.,0.,1.);
        vec3 cs=mix(mix(A,B,.6)*.80,vec3(1.),li); cs=mix(cs,Dc,.30*exp(-d*1.1)); cs=mix(cs,mix(A*1.2,vec3(.36,.36,.60),li),nt); k=mix(k,cs,den*mix(.80,.62,nt)*(.75+.25*th));
        vec2 g=T*vec2(asp,1.)*26., id=floor(g); float r=hash(id); k+=nt*(1.-den)*smoothstep(.5,1.1,d)*step(.80,r)*smoothstep(.07,.02,length(fract(g)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.7))*smoothstep(.45,.85,T.y)*(.45+.4*sin(time*1.5+r*60.));
        o=vec4(k+(hash(gl_FragCoord.xy)-.5)/200.,1.); return; }
      float s=shade(), ao=close(); vec3 v=normalize(E-P);
      if(K==2){ // ground: raw earth while building; then stone laid in flowing lines, lawns, and a still pool that mirrors the towers
        vec2 p=P.xz; float r=length(p-vec2(Bk.z,0.)), f=1.-smoothstep(Bk.y*.42,Bk.y,r), q=p.y+1.9*sin(p.x*.13+.9)+.7*sin(p.x*.29+.3), px_=fwidth(q)+1e-4;
        float big=texture(Mx,vec3(p/19.,10.)).a/.7, fine=texture(Mx,vec3(p/5.,10.)).a/.7; vec4 te=texture(Mx,vec3(p/3.1+.3,3.)), tg=texture(Mx,vec3(p/2.3,11.)), tc=texture(Mx,vec3(p/4.,3.));
        #define BAND(a,b) (smoothstep(a-px_,a+px_,q)*(1.-smoothstep(b-px_,b+px_,q)))
        float grow=1.-smoothstep(-.6,.6,length(p)+(fine-.7)*2.-Bk.x*60.), lawn=max(max(BAND(8.2,9.9),BAND(16.2,19.)),max(BAND(-15.,-11.5),BAND(-24.,-18.))), pool=BAND(11.2,15.), rim=max(BAND(10.9,11.2),BAND(15.,15.3));
        float rows=q/1.15, ro_=floor(rows), jx=abs(fract(rows)-.5), al=(p.x+ro_*1.37)/2.9, jz=abs(fract(al)-.5), ex=fwidth(rows), ez=fwidth(al), joint=max(smoothstep(.5-.012-ex,.5,jx)*clamp(1.2-ex*4.,0.,1.),smoothstep(.5-.006-ez,.5,jz)*clamp(1.2-ez*6.,0.,1.));
        vec3 stone=vec3(.60,.585,.56)*(.93+.14*hash(vec2(ro_,floor(al))))*mix(.94,1.04,tc.a/.7)*(1.-.5*joint), grass=mix(vec3(.10,.20,.045),vec3(.20,.30,.08),smoothstep(.3,.8,big))*(tg.a/.7), earth=vec3(.46,.31,.18)*(te.a/.7)*(.7+.5*big);
        vec3 b0=mix(earth,mix(mix(stone,grass,lawn),vec3(.30,.30,.31),rim),grow); float ro=mix(.95,mix(.34,.95,lawn),grow); vec2 bm=mix(te.xy,mix(vec2(.5),tg.xy,lawn),grow)*2.-1.; vec3 n=normalize(vec3(bm.x*.7,1.,bm.y*.7)); vec3 k=lit(b0,n,v,ro,.04,0.,s,ao,0.);
        vec2 sc=gl_FragCoord.xy/vec2(textureSize(Rf,0))*(.5); float nv=max(v.y,.02), hard=grow*(1.-lawn);
        vec2 w1=texture(Mx,vec3(p*.13+vec2(time*.004,time*.003),0.)).xy-.5, w2=texture(Mx,vec3(p*.31-vec2(time*.006,0.),0.)).xy-.5; vec2 rip=(w1+w2*.6)*.10*pool;
        vec4 m=vec4(0.); for(int i=0;i<5;i++) m+=texture(Rf,sc+rip*vec2(.25,.6)+vec2(float(i)-2.,(float(i)-2.)*1.6)*.0016*(1.-pool))*.2; vec3 mr=mix(around(reflect(-v,normalize(vec3(rip.x,1.,rip.y))),.02),lin(m.rgb/max(m.a,.01)),clamp(m.a,0.,1.));
        float fr=pow(1.-nv,4.); k=mix(k,mr,hard*(1.-pool)*(.08+.34*fr)*mix(.55,1.,s)); k=mix(k,mix(vec3(.012,.07,.085)*(.4+.8*s),mr,.42+.55*fr),pool*grow);
        k=tone(k); o=vec4(k*f,f); return; }
      vec3 gx=dFdx(O), gy=dFdy(O), ax=abs(No), t3,b3; vec2 u,dx,dy; if(ax.y>ax.x&&ax.y>ax.z){ u=O.xz; dx=gx.xz; dy=gy.xz; t3=vec3(1,0,0); b3=vec3(0,0,1); } else if(ax.x>ax.z){ u=O.zy; dx=gx.zy; dy=gy.zy; t3=vec3(0,0,1); b3=vec3(0,1,0); } else { u=O.xy; dx=gx.xy; dy=gy.xy; t3=vec3(1,0,0); b3=vec3(0,1,0); }
      int ly=min(Mt,9); float z=ly==0?2.6:ly==1?1.6:ly==2?1.25:ly==3?3.:ly==4?2.4:ly==5?1.1:ly==6?1.2:ly==7?1.:2.5; vec4 t=textureGrad(Mx,vec3(u/z,float(ly)),dx/z,dy/z); vec2 b=t.xy*2.-1.; vec3 n=normalize(turn(normalize(normalize(No)+(t3*b.x+b3*b.y)*(ly==7?.5:1.))));
      vec3 base=C.rgb*.86*(t.a/.7); float ro=t.z, f0=.04, me=0., wr=0.;
      if(Mt==9) ro=.30*t.z+.08; if(Mt==11){ ro=.36*t.z+.08; me=.6; } if(Mt==12) ro=.72; if(Mt==5) wr=.25;
      if(Mt<=4){ float dirt=texture(Mx,vec3((P.xz+P.y*.31)/6.3,10.)).a/.7; base*=mix(1.,.88,smoothstep(.45,.75,dirt)*.5)*mix(.78,1.,smoothstep(.0,.65,P.y-.2+dirt*.25)); }
      if(Mt==7){ float q=length(O/Hs); base*=mix(.38,1.12,smoothstep(.72,1.,q))*(.78+.44*hash(floor(O.xy*9.)+floor(O.z*9.))); wr=.4; ro=.6; base=mix(base,base*vec3(1.35,1.15,.55),.25*smoothstep(-.3,1.,n.y)); }
      vec3 k;
      if(Mt==16){ // tower glass: large panes in thin frames, each set at a very slightly different angle; sky and sun outside, floors and lights inside
        vec2 e=fwidth(Uv), c=floor(Uv), g=fract(Uv), q=abs(g-.5); float one=hash(c), two=hash(c+17.3); vec3 N0=normalize(N); if(dot(N0,v)<0.) N0=-N0; vec3 tn=normalize(cross(vec3(0.,1.,0.),N0)); float cl=1./(1.+dot(e,e)*3.);
        vec3 m_=normalize(N0+(tn*(one-.5)+vec3(0.,two-.5,0.))*.007*cl+(texture(Mx,vec3(Uv*.045,10.)).a/.7-.5)*.012); float nv=max(dot(m_,v),0.), fr=.40+.60*pow(1.-nv,3.);
        vec3 rv=reflect(-v,m_), re=around(normalize(vec3(rv.x,rv.y*.8+.24,rv.z)),.03)*vec3(.66,.90,1.16); vec2 rh=normalize(rv.xz), lh=normalize(L.xz); float side=max(dot(rh,lh),0.); re=mix(re,vec3(.10,.24,.46)*La*(.8+.4*rv.y),.42*(1.-side)); re=re*(.62+.5*side)+lin(Dc)*Ls*(pow(side,9.)*.36+pow(side,50.)*.9)*s*exp(-abs(rv.y)*1.2);
        float ceil_=smoothstep(.45,.98,g.y), slab_=1.-smoothstep(.10,.10+e.y,g.y), band=texture(Mx,vec3(Uv.x*.021+hash(vec2(c.y,3.))*5.,c.y*.137,10.)).a/.7, lit_=max(smoothstep(.62,.86,band+(hash(vec2(c.y,8.))-.5)*.5),step(.3,C.a)), glow=mix(.05,1.,nt)*lit_*(.85+.2*one)+C.a*.35;
        vec3 in_=C.rgb*(.30+.35*one)*(.5+.5*ao)+vec3(1.25,.80,.42)*glow*(.16+.9*ceil_*ceil_)*(1.-slab_); in_=mix(in_,C.rgb*.35,slab_);
        k=in_*(1.-fr)+re*fr*mix(.74,1.,s); vec3 h=normalize(L+v); float nh=max(dot(m_,h),0.); k+=vec3(1.,.88,.68)*Ls*s*(pow(nh,1400.)*9.+pow(nh,120.)*.55+pow(nh,18.)*.05);
        float fx=smoothstep(.5-.028-e.x,.5-.028+e.x*.4,q.x)*clamp(1.25-e.x*2.2,.12,1.); k=mix(k,lit(vec3(.34,.37,.41),N0,v,.35,.04,.6,s,ao,0.),fx*.8); k*=mix(.6,1.,ao); }
      else if(Mt==10||Mt==13){ vec3 m=normalize(N+(texture(Mx,vec3(P.xy*.09+P.z*.07,10.)).a/.7-.5)*.035); float fr=.07+.93*pow(1.-max(dot(m,v),0.),5.); vec3 re=around(reflect(-v,m),.02)*mix(vec3(1.),La,.5);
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
      const U = Object.fromEntries(['M', 'S', 'K', 'L', 'E', 'D', 'X', 'px', 'nt', 'asp', 'time', 'A', 'B', 'Dc', 'Ls', 'La', 'Bk', 'disc', 'Rim', 'Dr', 'Ao', 'Mx', 'sr', 'far', 'Lp', 'Rf', 'mir'].map(k => [k, gl.getUniformLocation(pr, k)])), UD = gl.getUniformLocation(pd, 'M'), UN = Object.fromEntries(['Z', 'pj', 'zz', 'sz'].map(k => [k, gl.getUniformLocation(pn, k)]));
      // meshes: each vertex keeps its corner and its normal, so corners stay round at any size
      const nz = (a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; }, quad = (V, a, b, c, d) => V.push(...a, ...b, ...c, ...a, ...c, ...d);
      const rbox = () => { const V = [], st = [[-1, 1], [-1, .41], [-1, 0], [1, 0], [1, .41], [1, 1]]; for (let f = 0; f < 3; f++) for (const s of [-1, 1]) { const at = (i, j) => { const [a, t] = st[i], [b, u] = st[j], c = [], n = nz(a * t, b * u, s), m = []; c[f] = s; c[(f + 1) % 3] = a; c[(f + 2) % 3] = b; m[f] = n[2]; m[(f + 1) % 3] = n[0]; m[(f + 2) % 3] = n[1]; return [...c, ...m]; }; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) quad(V, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); } return V; };
      const rcyl = (n = 22, soft) => { const V = [], R = [[0, -1, 0, -1], [1, -1, 0, -1], [1, -1, .71, -.71], [1, -1, 1, 0], [1, 1, 1, 0], [1, 1, .71, .71], [1, 1, 0, 1], [0, 1, 0, 1]], at = (i, j) => { const a = i / n * 2 * PI, [c, y, m, u] = R[j]; if (soft) { const [i, j] = oval(a), [g, h] = [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 1.26, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 1.26], l = Math.hypot(g, h); return [i * c, y, j * c, g / l * m, u, h / l * m]; } return [Math.cos(a) * c, y, Math.sin(a) * c, Math.cos(a) * m, u, Math.sin(a) * m]; }; for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) quad(V, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); return V; };
      const prism = () => { const V = [], a = [-1, -1], b = [1, -1], c = [-1, 1], v = (p, z, n) => [...p, z, ...n]; for (const s of [-1, 1]) V.push(...v(a, s, [0, 0, s]), ...v(b, s, [0, 0, s]), ...v(c, s, [0, 0, s])); [[a, b, [0, -1, 0]], [b, c, [1, 1, 0]], [c, a, [-1, 0, 0]]].forEach(([p, q, n]) => quad(V, v(p, -1, n), v(q, -1, n), v(q, 1, n), v(p, 1, n))); return V; };
      // leaves: small cards spread over a ball, each lit as part of the ball
      const leaves = () => { const V = [], n = phone ? 150 : 260; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y), d = [Math.cos(a) * q, y, Math.sin(a) * q], r = .76 + rnd() * .26, j = () => rnd() - .5, t = nz(d[1] + j(), j() - d[0], d[2] * j() + .2 * j()), m = nz(d[0] + j() * .7, d[1] + j() * .7 + .15, d[2] + j() * .7), b = nz(d[1] * t[2] - d[2] * t[1] + j() * .9, d[2] * t[0] - d[0] * t[2] + j() * .9, d[0] * t[1] - d[1] * t[0] + j() * .9), L = .17 + rnd() * .08, W = L * .55, at = (x, z) => [...d.map((v, k) => v * r + t[k] * x + b[k] * z), ...m]; quad(V, at(-L, 0), at(0, -W), at(L, 0), at(0, W)); } return V; };
      const lite = () => { const V = [], st = [[-1, 1], [-1, 0], [1, 0], [1, 1]]; for (let f = 0; f < 3; f++) for (const s of [-1, 1]) { const at = (i, j) => { const [a, t] = st[i], [b, u] = st[j], c = [], n = nz(a * t, b * u, s), m = []; c[f] = s; c[(f + 1) % 3] = a; c[(f + 2) % 3] = b; m[f] = n[2]; m[(f + 1) % 3] = n[0]; m[(f + 2) % 3] = n[1]; return [...c, ...m]; }; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) quad(V, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); } return V; };
      const flat = () => { const V = []; quad(V, [-1, -1, 0, 0, 0, 1], [1, -1, 0, 0, 0, 1], [1, 1, 0, 0, 0, 1], [-1, 1, 0, 0, 0, 1]); return V; };
      const mesh = (V, max, st = 6) => { const va = gl.createVertexArray(), ib = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, st * 4, i * 12); }); if (st > 6) { gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 2, gl.FLOAT, false, 32, 24); }
        const data = new Float32Array(max * 14); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); [[2, 4, 0], [3, 4, 16], [4, 4, 32], [5, 2, 48]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 56, o); gl.vertexAttribDivisor(l, 1); }); return { va, ib, data, n: 0, v: V.length / st }; };
      const kinds = [rbox(), rcyl(), prism(), leaves(), lite(), rcyl(), rcyl(phone ? 32 : 44, 1), ...skins.map(f => f())].map((V, k) => mesh(V, Math.max(1, parts.filter(q => q.k === k).length), k > 6 ? 8 : 6)), words = mesh(flat(), texts.length), ground = mesh(flat(), 1), sky = mesh(flat(), 1);
      const put = (m, ...v) => { m.data.set(v, m.n++ * 14); }, send = m => { gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.data, 0, m.n * 14); }, show = m => { if (!m.n) return; gl.bindVertexArray(m.va); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.v, m.n); };

      // lettering, drawn once into a texture
      const tx = gl.createTexture(), atlas = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1024; c.height = 1024; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; const rows = {}; let y = 0;
        texts.forEach(t => { const H = 110; if (!rows[t.s]) { const W = Math.min(1000, H * t.w / t.h); let f = 86; g.font = `600 ${f}px "DM Sans",Arial,sans-serif`; f *= Math.min(1, W * .94 / g.measureText(t.s).width); g.font = `600 ${f}px "DM Sans",Arial,sans-serif`; g.fillText(t.s, W / 2 + 4, y + H / 2 + 5); rows[t.s] = [4 / 1024, y / 1024, (W + 4) / 1024, (y + H) / 1024]; y += H; } t.uv = rows[t.s]; });
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.activeTexture(gl.TEXTURE0); };
      atlas();
      const SM = phone ? 2048 : 3072, sm = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, sm); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sm, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      // paint the surfaces
      const none = gl.createVertexArray(), full = () => { gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLES, 0, 3); }, MR = 512, mt = gl.createTexture(), tb = gl.createFramebuffer(), an = gl.getExtension('EXT_texture_filter_anisotropic'), uni = (q, k) => gl.getUniformLocation(q, k);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, mt); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, MR, MR, 12); gl.bindFramebuffer(gl.FRAMEBUFFER, tb); gl.viewport(0, 0, MR, MR); gl.useProgram(pp); gl.uniform1f(uni(pp, 'R'), MR);
      for (let i = 0; i < 12; i++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, mt, 0, i); gl.uniform1i(uni(pp, 'L'), i); full(); } gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, null, 0, 0); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, phone ? 2 : 8);
      // the shadow map read as plain depth, and the half-size targets for contact shading
      const raw = gl.createSampler(); [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.NONE]].forEach(([k, v]) => gl.samplerParameteri(raw, k, v)); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, sm); gl.bindSampler(3, raw);
      let half = null; const target = (unit, fmt, at, w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h); [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, t, 0); if (at === gl.DEPTH_ATTACHMENT) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } return { t, f }; };
      const halves = () => { const w = Math.max(1, cv.width + 1 >> 1), h = Math.max(1, cv.height + 1 >> 1); if (half && half.w === w && half.h === h) return; if (half) { [half.z, half.a, half.b, half.m].forEach(q => { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); }); gl.deleteRenderbuffer(half.d); } half = { w, h, z: target(5, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT, w, h), a: target(6, gl.RGBA8, gl.COLOR_ATTACHMENT0, w, h), b: target(4, gl.RGBA8, gl.COLOR_ATTACHMENT0, w, h), m: target(7, gl.RGBA8, gl.COLOR_ATTACHMENT0, w, h), d: gl.createRenderbuffer() }; [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); gl.bindRenderbuffer(gl.RENDERBUFFER, half.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, half.d); gl.activeTexture(gl.TEXTURE0); };
      gl.useProgram(pr); [['D', 0], ['X', 1], ['Mx', 2], ['Dr', 3], ['Ao', 4]].forEach(([k, n]) => gl.uniform1i(U[k], n)); gl.useProgram(pn); gl.uniform1i(UN.Z, 5); gl.useProgram(pf); gl.uniform1i(uni(pf, 'Z'), 6); gl.useProgram(pr); gl.uniform1i(U.Rf, 7); gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const view = (r, u, b, e) => { const d = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]); return [[r[0], u[0], b[0]], [r[1], u[1], b[1]], [r[2], u[2], b[2]], [d(r), d(u), d(b)]]; };
      // where the light comes from at each stage: turn and height. It moves across the sky with the scroll
      const SUN = [[-.55, .78], [-.62, .70], [1.75, .72], [1.62, .52], [1.62, .50]];
      const frameOf = (A, E) => { const cE = Math.cos(E), sE = Math.sin(E), s = Math.sin(A), c = Math.cos(A); return { b: [cE * s, sE, cE * c], u: [-sE * s, cE, -sE * c], r: [c, 0, -s] }; };
      // one camera position per stage: turn, height, distance, the point it looks at, and the width of the lens
      const CAM = [[.50, .27, 50, 3.6, 0, 0, .19], [.24, .10, 58, 7.4, 0, 0, .19], [.98, .10, 60, 7.4, 1.5, 0, .19], [.62, .06, 95, 21, 0, 0, .27], [.50, .05, 91, 21.6, 1.5, 0, .27]];
      // a day passes while the business grows: sky, floor, sun, sunlight, shade, night
      const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255), DAY = [
        ['#74c5f8', '#d3edfc', '#fff0b3', [1.3, 1.24, 1.14], [.74, .80, .90], 0], ['#3d97ee', '#b5dcfa', '#fff4c9', [1.3, 1.24, 1.14], [.72, .78, .90], 0], ['#4fc4b4', '#cdf1e4', '#fff6cf', [1.3, 1.22, 1.08], [.70, .80, .84], 0],
        ['#ff9f45', '#ffdfa6', '#ff6a2b', [1.95, 1.34, .84], [.50, .48, .58], .08], ['#0f4096', '#8396c4', '#ffc58a', [1.95, 1.32, .82], [.44, .54, .78], .42]].map(([a, b, d, l, m, n]) => [...rgb(a), ...rgb(b), ...rgb(d), ...l, ...m, n]);
      let W = 1, H = 1, ql = 1, slow = 0, mean = .016, was = 0, wide = true, p = 0, T = 0, clock = 0, last = 0, on = false, raf = 0; const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
      const size = () => { W = cv.clientWidth; H = cv.clientHeight; wide = W > 860 || W > H; const d = Math.min(devicePixelRatio || 1, wide ? 1.75 : 2) * ql; cv.width = Math.round(W * d); cv.height = Math.round(H * d); };
      const goal = q => 1 + [.13, .34, .54, .75].reduce((s, a) => s + clamp((q - a) / .14), 0);

      function draw(t) {
        // place every part for this moment
        kinds.forEach(m => m.n = 0); words.n = 0; ground.n = 0; const lift = craneTop(T), jib = Math.sin(t * .5) * .75 - .35, jc = Math.cos(jib), js = Math.sin(jib);
        const pose = q => { let k = clamp((T - q.at) / .13); if (q.out) k = Math.min(k, 1 - clamp((T - q.out) / .1)); if (q.mast !== undefined) k = Math.min(k, clamp((lift - q.mast) / .6)); if (k <= 0) return 0; return q.fx === 'drop' ? 1 - (1 - k) ** 3 : back(k); };
        for (const q of parts) {
          if (q.fx === 'skin') { const c = q.clip(T); if (c > .1) put(kinds[q.k], 0, 0, 0, 0, 1, 1, 1, -c, ...q.c, q.e, 0, q.m); continue; }
          const k = pose(q); if (!k) continue; let { x, y, z, w, h, d, yaw } = q, s = k;
          if (q.fx === 'drop') { y += (1 - k) * 5; s = Math.min(1, .3 + k); } else if (q.fx === 'up') { y += h * (k - 1); h *= k; s = 1; }
          if (q.sway) x += Math.sin(t * 1.3 + z) * .035 * q.sway;
          if (q.jib) { const a = x; x = CX + a * jc + z * js; z = CZ - a * js + z * jc; y += lift; yaw += jib; }
          put(kinds[q.k], x, y, z, yaw, w * s, h * s, d * s, q.r * Math.min(1, s), q.c[0], q.c[1], q.c[2], q.e, q.tip, q.m);
        }
        for (const q of texts) { const k = pose(q); if (!k) continue; const s = q.fx === 'drop' ? Math.min(1, .3 + k) : k; put(words, q.x, q.y + (q.fx === 'drop' ? (1 - k) * 5 : 0), q.z, q.yaw, q.w * s, q.h * s, 1, 0, ...q.uv, 0, 0); }
        // camera
        const at = clamp(T - 1, 0, 4), i = Math.min(3, Math.floor(at)), f = ss(0, 1, at - i), c = CAM[i].map((v, n) => mix(v, CAM[i + 1][n], f)), intro = T < 1 ? (1 - ss(0, 1, T)) : 0, mid = ss(1, 2, at) * (1 - ss(2, 3, at)); // mid: on phones the half-built tower stays below the copy
        const A = c[0] + ptr.x * .10 + Math.sin(t * .22) * .035 - intro * .5, E = c[1] - ptr.y * .035 + intro * .12, asp = W / H, R = c[2] * (wide ? Math.max(1, 1.72 / asp) : Math.max(1.4, mix(.92, .74, ss(2, 3, at)) / asp) * (1 + (asp > .55 ? .3 : .06) * mid)) * (1 + intro * .12), tg = [c[4], c[3], c[5]];
        const { b, u, r } = frameOf(A, E), e = tg.map((v, n) => v + b[n] * R), foc = 1 / Math.tan(c[6]), sx = wide ? mix(mix(.47, .40, ss(0, 1, at)), .34, ss(3, 4, at)) : 0, sy = wide ? -.06 : mix(-.36, -.22, ss(0, .5, at)) - .2 * mid, nr = R * .3, fr = R * 2.6, za = (fr + nr) / (nr - fr), zb = 2 * fr * nr / (nr - fr);
        const M = view(r, u, b, e).flatMap(([x, y, z], n) => [foc / asp * x - sx * z, foc * y - sy * z, za * z + (n === 3 ? zb : 0), -z]);
        const rad = mix(17, 33, ss(2, 3, at)), l = frameOf(mix(SUN[i][0], SUN[i + 1][0], f), mix(SUN[i][1], SUN[i + 1][1], f)), away = 15 * ss(2, 3, at), lc = [tg[0] - l.b[0] * away, mix(2, 14, ss(2, 3, at)), tg[2] - l.b[2] * away], S = view(l.r, l.u, l.b, lc).flatMap(([x, y, z], n) => [x / rad, y / rad, -z / 80, n === 3 ? 1 : 0]);
        put(ground, tg[0], 0, tg[2], 0, 120, 120, 1, 0, 0, 0, 0, 0, -PI / 2, 0); sky.n = 0; put(sky, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0); [...kinds, words, ground, sky].forEach(send);
        const hue = ss(0, .5, at - i), day = DAY[i].map((v, n) => mix(v, DAY[i + 1][n], hue));
        gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(pd); gl.uniformMatrix4fv(UD, false, S); kinds.forEach(show);
        halves(); gl.viewport(0, 0, half.w, half.h); gl.bindFramebuffer(gl.FRAMEBUFFER, half.z.f); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(UD, false, M); kinds.forEach(show); show(ground);
        gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, half.a.f); gl.useProgram(pn); gl.uniform4f(UN.pj, asp / foc, 1 / foc, sx, sy); gl.uniform3f(UN.zz, za, zb, fr); gl.uniform2f(UN.sz, half.w, half.h); full(); gl.bindFramebuffer(gl.FRAMEBUFFER, half.b.f); gl.useProgram(pf); full(); gl.enable(gl.DEPTH_TEST);
        const back_ = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); }; back_(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(pr); gl.uniformMatrix4fv(U.M, false, M); gl.uniformMatrix4fv(U.S, false, S); gl.uniform3fv(U.L, l.b); gl.uniform3fv(U.Rim, nz(-b[0], .45, -b[2])); gl.uniform1f(U.sr, .5 / rad); gl.uniform1f(U.far, fr);
        { const n = day[15], Lp = new Float32Array(24), open = ss(1.5, 1.8, T), two = ss(4.3, 4.6, T); Lp.set([0, 2.6, 5.4, open * mix(1.5, 4.6, n)], 0); Lp.set([18.5, 1.6, 5.2, two * 4.6 * n], 4); gl.uniform4fv(U.Lp, Lp); }
        gl.uniform3fv(U.E, e); gl.uniform1f(U.px, 1 / SM);
        ['A', 'B', 'Dc', 'Ls', 'La'].forEach((k, n) => gl.uniform3fv(U[k], day.slice(n * 3, n * 3 + 3))); gl.uniform1f(U.nt, day[15]); gl.uniform1f(U.asp, asp); gl.uniform1f(U.time, t); gl.uniform3f(U.Bk, ss(1.02, 1.5, T), mix(mix(24, 30, ss(1, 2, at)), 95, ss(2, 4, at)), 0);
        // the scene upside down, for the pool and the polished stone
        if (T > 1) { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, half.m.f); gl.viewport(0, 0, half.w, half.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.M, false, M.map((v, n) => n > 3 && n < 8 ? -v : v)); gl.uniform3f(U.E, e[0], -e[1], e[2]); gl.uniform1f(U.mir, 1); gl.uniform1i(U.K, 0); kinds.forEach((q, k) => { if (k !== 4) show(q); }); gl.uniform1f(U.mir, 0); gl.uniform3fv(U.E, e); back_(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, half.m.t); gl.activeTexture(gl.TEXTURE0); }
        gl.uniform3f(U.disc, sx + (wide ? .02 : .08), mix(wide ? .24 : -.06, wide ? .42 : -.06, ss(3, 4, at)), Math.min(wide ? .60 : .5, asp * .72)); gl.depthMask(false); gl.uniformMatrix4fv(U.M, false, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); gl.uniform1i(U.K, 3); show(sky); gl.uniformMatrix4fv(U.M, false, M);
        gl.enable(gl.BLEND); gl.uniform1i(U.K, 2); show(ground); gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1i(U.K, 0); kinds.forEach(show);
        gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1i(U.K, 1); show(words); gl.depthMask(true);
      }
      function frame(now) {
        if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
        const r = hero.getBoundingClientRect(); p = clamp(-r.top / Math.max(1, r.height - innerHeight)); const g = goal(p);
        T = T < 1 && g < 1.01 ? Math.min(1, T + dt / 2.6) : T + (g - T) * (1 - Math.exp(-dt * 6)); // opens by itself, then follows the scroll
        mean += (dt - mean) * .04; if (++slow > 100 && was >= 0) { if (was && mean > was * .9) { ql += .14; was = -1; size(); } else if (mean > .027 && ql > .6) { was = mean; ql -= .14; size(); } else was = 0; slow = 0; } // still slow after a moment: draw fewer pixels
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
