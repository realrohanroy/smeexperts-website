/* Home hero: a smooth miniature world of India's businesses at dusk, seen from above at an angle.
   Districts: launch pad and lab, solar and wind, construction, IT park, brand vault, factory, farm, textiles, food, river.
   Everything runs by itself; the scroll moves the camera: the whole world (start), the brand vault (protect), factory and farm (certify),
   the building site (fund), the rocket launch (expand).
   Plain WebGL2, no library. Models are lists of rounded boxes, cylinders, balls and rods, drawn as instances.
   Each frame: moving shadows, light pools, the scene, then glow. Shadows of what stands still are drawn once. Slow devices drop to a lower resolution. */
{
  const hero = document.querySelector('#top.hero'), cv = document.querySelector('#h3d');
  const calm = document.documentElement.classList.contains('calm');
  const gl = cv && cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  const fail = () => hero && hero.classList.add('no3d');
  if (!gl) fail(); else (async () => {
    // the world is built in short steps, so the page keeps answering while it loads
    let due = performance.now() + 10; const rest = async () => { if (performance.now() > due) { await new Promise(r => setTimeout(r)); due = performance.now() + 10; } };
    const PI = Math.PI, sin = Math.sin, cos = Math.cos, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
    const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mod = (a, b) => ((a % b) + b) % b;
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
    const phone = matchMedia('(max-width:860px),(pointer:coarse)').matches;

    // ---------- colours and materials
    const K = { wh: 0xf1ede4, lg: 0xb4b5b8, gy: 0x74767d, dg: 0x3d3f47, bk: 0x1d1e23, or: 0xf0541e, am: 0xfbab1c, ye: 0xffd24a, gr: 0x2f9e4a, dgr: 0x1d6e36, li: 0x7fbf3c, bl: 0x2c6ade, nv: 0x1b3a8c, sk: 0x4fa8e8, rd: 0xcf2a2a, pk: 0xe85a92, te: 0x14948c, br: 0x7c4a2a, tn: 0xc8925a, s1: 0x8a5232, s2: 0xb0724a, hr: 0x221612, lamp: 0xffc56a, fire: 0xff7a1a, hot: 0xfff0b8, scr: 0x6fdcff, go: 0x4dff8c };
    const PAINT = 0, METAL = 1, WOOD = 2, CLOTH = 3, GLASS = 4, LEAF = 5, STONE = 6, GLOW = 7, BRICK = 8, FACADE = 9, SOLAR = 10, RIB = 11, SIGN = 12, GROUND = 13, ROAD = 14, BANDS = 15, SOIL = 16, PRINT = 17;
    const WORDS = ['BRAND STUDIO', 'FOOD', 'MADE IN INDIA', 'AI'];

    // ---------- shapes: points p (-1..1) with normals n; a rounded edge of radius r is p*(size-r)+n*r
    const shape = f => { const V = [], I = []; f((p, n) => (V.push(...p, ...n), V.length / 6 - 1), (...i) => I.push(...i)); return { V, I }; };
    const unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
    const AX = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]];
    const boxy = bevel => shape((v, t) => { const S = bevel ? [[-1, -1], [-1, 0], [1, 0], [1, 1]] : [[-1, 0], [1, 0]], N = S.length; for (const [a, b, c] of AX) for (const s of [1, -1]) { if (a[1] && s < 0) continue; const id = []; for (const [cj, tj] of S) for (const [ci, ti] of S) id.push(v(a.map((_, k) => a[k] * s + b[k] * ci + c[k] * cj), unit(a.map((_, k) => a[k] * s + b[k] * ti + c[k] * tj)))); for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const q = j * N + i; t(id[q], id[q + 1], id[q + N + 1], id[q], id[q + N + 1], id[q + N]); } } });
    const lathe = (seg, prof) => shape((v, t) => { const id = prof.map(([r, y, nr, ny]) => Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * 2 * PI; return v([cos(a) * r, y, sin(a) * r], [cos(a) * nr, ny, sin(a) * nr]); })); for (let j = 0; j < id.length - 1; j++) for (let i = 0; i < seg; i++) t(id[j][i], id[j + 1][i], id[j + 1][i + 1], id[j][i], id[j + 1][i + 1], id[j][i + 1]); });
    const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => { const e = .001, [r, y] = f(i / n), [r0, y0] = f(Math.max(0, i / n - e)), [r1, y1] = f(Math.min(1, i / n + e)), [a, b] = unit([y1 - y0, r0 - r1]); return [r, y, a, b]; });
    const smooth = s => { const N = new Float64Array(s.V.length / 2), P = i => s.V.slice(i * 6, i * 6 + 3); for (let i = 0; i < s.I.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => P(s.I[i + k])), u = b.map((x, k) => x - a[k]), w = c.map((x, k) => x - a[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) N[s.I[i + k] * 3 + j] += n[j]; } for (let i = 0; i < N.length; i += 3) { const n = unit([N[i], N[i + 1], N[i + 2]]); for (let j = 0; j < 3; j++) s.V[i * 2 + 3 + j] = n[j]; } return s; };
    const flat = polys => shape((v, t) => { for (const p of polys) { const u = p[1].map((x, k) => x - p[0][k]), w = p[2].map((x, k) => x - p[0][k]), n = unit([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]), id = p.map(q => v(q, n)); for (let i = 2; i < id.length; i++) t(id[0], id[i - 1], id[i]); } });
    const crown = lv => { // a lumpy ball for tree tops
      const g = (1 + Math.sqrt(5)) / 2; let P = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(unit), F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
      for (let k = 0; k < lv; k++) { const M = new Map(), mid = (a, b) => { const q = a < b ? a * 1e4 + b : b * 1e4 + a; if (!M.has(q)) { P.push(unit(P[a].map((x, i) => x + P[b][i]))); M.set(q, P.length - 1); } return M.get(q); }; F = F.flatMap(([a, b, c]) => { const x = mid(a, b), y = mid(b, c), z = mid(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; }); }
      return smooth(shape((v, t) => { P.forEach(p => { const k = .9 + .07 * sin(p[0] * 7 + 1) * cos(p[1] * 6 + p[2] * 3) + .07 * sin(p[2] * 8 + p[1] * 5); v(p.map(x => x * k), p); }); F.forEach(f => t(...f)); }));
    };
    // bullet train nose: the coach's cross-section, drawn out long and low; k runs from the coach (0) to the tip (1), a around it
    const snoutAt = (k, a, o = 0) => { const top = -.70 + 1.70 * Math.pow(1 - Math.pow(k, 1.75), 1.15), low = -1 + .16 * k ** 5, w = Math.pow(Math.max(0, 1 - Math.pow(k, 2.7)), .56), e = 2 / mix(5, 2.1, Math.min(1, k * 1.5)), f = v => Math.sign(v) * Math.pow(Math.abs(v), e), h = (top - low) / 2 * Math.min(1, Math.pow(Math.max(0, 1 - k ** 9), .5)); return [k * 2 - 1, (top + low) / 2 + f(sin(a)) * (h + o), f(cos(a)) * (w + o)]; };
    const snout = (k0, k1, spans, nk, na, o) => smooth(shape((v, t) => { for (const [a0, a1] of spans) { const id = Array.from({ length: nk + 1 }, (_, i) => Array.from({ length: na + 1 }, (_, j) => v(snoutAt(mix(k0, k1, i / nk), mix(a0, a1, j / na), o), [0, 1, 0]))); for (let i = 0; i < nk; i++) for (let j = 0; j < na; j++) t(id[i][j], id[i + 1][j + 1], id[i][j + 1], id[i][j], id[i + 1][j], id[i + 1][j + 1]); } }));
    const SHAPES = {
      box: boxy(true), slab: boxy(false),
      cyl: lathe(26, [[1, -1, 0, -1], [1, -1, .7, -.7], [1, -1, 1, 0], [1, 1, 1, 0], [1, 1, .7, .7], [1, 1, 0, 1], [0, 1, 0, 1]]),
      rod: lathe(8, [[1, -1, 1, 0], [1, 1, 1, 0]]),
      ball: lathe(phone ? 14 : 22, curve(phone ? 8 : 14, k => [sin(k * PI), -cos(k * PI)])),
      nose: lathe(26, curve(14, k => [Math.pow(1 - Math.pow(k, 1.9), .8), k * 2 - 1])),
      ring: lathe(phone ? 40 : 64, Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 2 * PI; return [1 + cos(a) * .035, sin(a), cos(a), sin(a) * .035]; })),
      snout: snout(0, 1, [[-PI / 2, PI * 1.5]], 26, 40, 0), visor: snout(.27, .47, [[.62, PI - .62]], 8, 16, .012), stripe: snout(0, .93, [[-.42, -.2], [PI + .2, PI + .42]], 24, 3, .012),
      dish: lathe(30, curve(8, k => [k, k * k * 2 - 1])),
      crown: crown(phone ? 1 : 2),
      // the same three with fewer sides, for small things
      cylS: lathe(12, [[1, -1, 1, 0], [1, 1, 1, 0], [1, 1, .7, .7], [1, 1, 0, 1], [0, 1, 0, 1]]), ballS: lathe(12, curve(7, k => [sin(k * PI), -cos(k * PI)])), crownS: crown(1),
      prism: flat([[[-1, -1, 1], [1, -1, 1], [1, 1, 0], [-1, 1, 0]], [[1, -1, -1], [-1, -1, -1], [-1, 1, 0], [1, 1, 0]], [[1, -1, 1], [1, -1, -1], [1, 1, 0]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 0]]]),
      wedge: flat([[[1, -1, 1], [1, -1, -1], [-1, 1, -1], [-1, 1, 1]], [[-1, -1, 1], [1, -1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]]),
      hull: (() => { const X = Array.from({ length: 13 }, (_, i) => -1 + i / 6), w = x => x < .35 ? 1 - .12 * ss(-.7, -1, x) : Math.sqrt(Math.max(0, 1 - ((x - .35) / .65) ** 2)); const side = smooth(shape((v, t) => { for (const s of [1, -1]) { const id = X.map(x => [v([x, 1, s * w(x)], [0, 0, s]), v([x * .97, 0, s * w(x) * .93], [0, 0, s]), v([x * .9, -1, s * w(x) * .66], [0, 0, s])]); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { const q = [id[i][j], id[i][j + 1], id[i + 1][j + 1], id[i + 1][j]]; s > 0 ? t(q[0], q[1], q[2], q[0], q[2], q[3]) : t(q[0], q[2], q[1], q[0], q[3], q[2]); } } })); const n = side.V.length / 6; X.forEach(x => side.V.push(x, .8, w(x), 0, 1, 0, x, .8, -w(x), 0, 1, 0)); for (let i = 0; i < 12; i++) side.I.push(n + i * 2, n + i * 2 + 2, n + i * 2 + 1, n + i * 2 + 1, n + i * 2 + 2, n + i * 2 + 3); side.V.push(-1, 1, 1, -1, 0, 0, -1, 1, -1, -1, 0, 0, -.9, -1, -.66, -1, 0, 0, -.9, -1, .66, -1, 0, 0); const e = n + 26; side.I.push(e, e + 1, e + 2, e, e + 2, e + 3); return side; })(),
      frond: smooth(shape((v, t) => { const y = k => .75 * sin(k * 2.5) - k * k * 1.15; for (let i = 0; i < 11; i++) { const k = .08 + i * .084, l = sin(Math.min(1, k * 1.15) * PI * .9 + .25) * .95; for (const s of [1, -1]) { const a = v([k, y(k), 0], [0, 1, 0]), b = v([k + .085, y(k + .085), 0], [0, 1, 0]), c = v([k + .2, y(k + .2) - .28, s * l], [0, 1, 0]); s > 0 ? t(a, c, b) : t(a, b, c); } } }))
    };
    const KINDS = Object.keys(SHAPES), SMALL = { cyl: 2, ball: 1.25, crown: 1.7 }; await rest();

    // ---------- models. Every piece: centre, half size, turn, [edge radius, taper, swing or window height, extra], owner, colour + material
    const group = () => Object.fromEntries(KINDS.map(k => [k, []]));
    const Q0 = [0, 0, 0, 1], turnY = a => [0, sin(a / 2), 0, cos(a / 2)], turnZ = a => [0, 0, sin(a / 2), cos(a / 2)], turnX = a => [sin(a / 2), 0, 0, cos(a / 2)];
    const pen = (g, id = 0, ox = 0, oy = 0, oz = 0) => {
      const put = (k, x, y, z, hx, hy, hz, c, mt = 0, { r = 0, t = 1, s = 0, e = 0, q = Q0 } = {}) => { g[SMALL[k] > Math.max(hx, hz) ? k + 'S' : k].push(x + ox, y + oy, z + oz, Math.max(hx, .01), Math.max(hy, .01), Math.max(hz, .01), q[0], q[1], q[2], q[3], r, t, s, e, id, ((c >> 16 & 255) | (c & 0xff00) | (c & 255) << 16 | mt << 24) >>> 0); return m; };
      const m = {
        put, at: (x, y, z) => pen(g, id, ox + x, oy + y, oz + z),
        box: (x, y, z, w, h, d, c, mt, o = {}) => { const r = o.r === undefined ? Math.min(.7, Math.min(w, h, d) * .24) : o.r; return put(r ? 'box' : 'slab', x + w / 2, y + h / 2, z + d / 2, w / 2, h / 2, d / 2, c, mt, { ...o, r }); },
        cyl: (x, y, z, r, h, c, mt, o = {}) => put('cyl', x, y + h / 2, z, r, h / 2, r, c, mt, { r: Math.min(.5, r * .25, h * .25), ...o }),
        ball: (x, y, z, r, c, mt, sq = 1) => put('ball', x, y, z, r, r * sq, r, c, mt),
        egg: (x, y, z, a, b, d, c, mt, o) => put('ball', x, y, z, a, b, d, c, mt, o),
        rod: (a, b, r, c, mt = PAINT) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || .01, q = d[1] / l < -.999 ? [1, 0, 0, 0] : (n => { const k = Math.hypot(...n); return n.map(v => v / k); })([d[2] / l, 0, -d[0] / l, 1 + d[1] / l]); return put('rod', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, l / 2, r, c, mt, { q }); },
        sign: (x, y, z, w, h, c, word) => m.box(x - .5, y - .5, z - .3, w + 1, h + 1, .7, K.bk, METAL).box(x, y, z, w, h, .8, c, SIGN, { r: .18, e: WORDS.indexOf(word) })
      }; return m;
    };
    // lights that lie on the ground and walls around them: x, z, reach along and across, turn, colour, strength
    const fixedLights = [], movingLights = []; const shine = (list, x, z, a, b, turn, c, p = 1) => { const f = v => Math.pow(v / 255, 2.2) * p; list.push(x, z, a, b, turn, f(c >> 16), f(c >> 8 & 255), f(c & 255)); }, pool = (x, z, r, c, p) => shine(fixedLights, x, z, r, r, 0, c, p);
    const FLOOR = .55; // the plates the districts stand on

    // ---------- the cast (front is +x)
    const person = (m, shirt, legs, top, skin = pick([K.s1, K.s2])) => {
      for (const [z, s] of [[.75, 1], [2.25, -1]]) { m.box(.55, .3, z - .55, 1.1, 3.2, 1.1, legs, CLOTH, { r: .45, s: .55 * s }); m.box(-.15, 4.1, z * 1.75 - 1.62 - .4, .9, 2.6, .8, shirt, CLOTH, { r: .38, s: -.6 * s }); }
      m.box(.2, 3, .2, 1.8, 3.9, 2.6, shirt, CLOTH, { r: .75, t: .86 }).cyl(1.1, 6.6, 1.5, .42, .8, skin).ball(1.15, 8.1, 1.5, 1.2, skin);
      if (top === K.hr) m.egg(.95, 8.5, 1.5, 1.25, 1.05, 1.3, top, CLOTH); else m.cyl(1.2, 8.5, 1.5, 1.75, .28, top).egg(1.1, 8.7, 1.5, 1.3, 1.05, 1.3, top);
    };
    const tree = (m, s = 0) => { const h = 4 + rnd() * 2, r = 3.1 + rnd() * 1.3 + s, c = pick([0x2f9148, 0x2a8445, 0x3f9d44, 0x25783f]), a = rnd() * 6; m.cyl(0, 0, 0, .55 + s * .15, h + 2, K.br, WOOD, { t: .6 }); const leaf = (x, y, z, q) => m.put('crown', x, y, z, q, q * .9, q, c, LEAF, { q: turnY(rnd() * 6) }); leaf(0, h + r * .55, 0, r); leaf(cos(a) * r * .6, h + r * .2, sin(a) * r * .6, r * .66); leaf(-cos(a) * r * .45, h + r * 1.05, -sin(a) * r * .5, r * .6); };
    const palm = m => { const h = 12 + rnd() * 5, dx = (rnd() - .5) * 2; for (let i = 0; i < 6; i++) m.cyl(dx * i * i / 25, h * i / 6, 0, .62 - i * .04, h / 6 + .15, i % 2 ? K.br : 0x8f5b36, WOOD, { t: 1.12 }); const a0 = rnd() * 6; for (let n = 0; n < 9; n++) { const a = a0 + n / 9 * 2 * PI, l = 6.4 + rnd() * 1.4; m.put('frond', dx, h, 0, l, 2.2 + (n % 3) * .7, 1.5, n % 2 ? 0x2f9148 : 0x46a544, LEAF, { q: turnY(a) }); } m.ball(dx + .5, h - .3, .5, .6, K.tn).ball(dx - .4, h - .4, .5, .55, K.br); };
    const cow = (m, c) => { for (const [x, z] of [[.9, .8], [.9, 3.2], [6, .8], [6, 3.2]]) m.cyl(x, 0, z, .45, 3.4, c === K.br ? K.br : K.wh); m.box(0, 2.7, 0, 7, 3.8, 4, c, PAINT, { r: 1.5 }).egg(2.4, 4.9, 3, 1.5, 1.3, 1.15, c === K.br ? K.wh : K.br).egg(5, 5.6, 1.3, 1.3, 1, 1.4, c === K.br ? K.wh : K.br).egg(8.1, 6.1, 2, 1.7, 1.25, 1.15, c).egg(9.4, 5.7, 2, .7, .75, .85, K.pk).rod([7.4, 7, 1.3], [7.2, 8.3, .8], .18, K.wh).rod([7.4, 7, 2.7], [7.2, 8.3, 3.2], .18, K.wh).rod([.1, 5.6, 2], [-.6, 2.8, 2], .15, K.br); };
    const wheel = (m, x, z, r = 1.15) => m.put('cyl', x, r, z, r, .5, r, K.bk, CLOTH, { r: .25, q: turnX(PI / 2) }).put('cyl', x, r, z, r * .52, .56, r * .52, K.lg, METAL, { r: .1, q: turnX(PI / 2) });
    const lampsOn = (m, x, y, z1, z2) => { for (const z of [z1, z2]) m.egg(x, y, z, .28, .42, .5, K.hot, GLOW); };
    const auto = m => { wheel(m, 2.2, .8); wheel(m, 2.2, 6.2); wheel(m, 10.2, 3.5); m.box(0, 1.3, .2, 8.6, 3.4, 6.6, K.gr, PAINT, { r: 1 }).box(7.6, 1.3, 1.2, 4.6, 3.4, 4.6, K.gr, PAINT, { r: 1.4, t: .82 }).box(.3, 4.4, .5, .9, 4.6, 6, K.bk, CLOTH).rod([8.3, 4.4, 1.1], [7.3, 9, 1], .2, K.bk, METAL).rod([8.3, 4.4, 5.9], [7.3, 9, 6], .2, K.bk, METAL).box(1.8, 4.2, 1, 2.4, 1.5, 5, K.br, CLOTH).box(-.2, 8.6, 0, 9.4, 1.8, 7, K.am, CLOTH, { r: .85, t: .9 }).box(5, 4.2, 2.5, 1.5, 2.8, 2, K.tn, CLOTH, { r: .6 }).ball(5.8, 7.6, 3.5, .85, K.s1); lampsOn(m, 12, 3.2, 2.9, 4.1); };
    const scooter = (m, c) => { wheel(m, 1.1, 1.5, 1.05); wheel(m, 6.7, 1.5, 1.05); m.box(.2, 1.5, .5, 4.4, 1.9, 2, c, PAINT, { r: .85 }).rod([6.5, 1.4, 1.5], [5.5, 5.4, 1.5], .3, K.lg, METAL).box(5.1, 1.7, .7, 1, 2.9, 1.6, c, PAINT, { r: .45 }).box(1.8, 3.3, .2, 1.6, 3.7, 2.6, K.nv, CLOTH, { r: .7 }).box(2.6, 3.2, .3, 2.4, 1, 2.4, K.bk, CLOTH).ball(2.7, 7.9, 1.5, 1.25, c, PAINT).rod([3, 6, .4], [5.4, 5.3, .6], .32, K.nv, CLOTH).rod([3, 6, 2.6], [5.4, 5.3, 2.4], .32, K.nv, CLOTH).box(-1, 3.6, .1, 2.6, 3, 2.8, c, PAINT); lampsOn(m, 6.3, 4.7, 1.5, 1.5); };
    const truck = (m, c, load, mt = RIB) => { for (const x of [3, 6.2, 18]) { wheel(m, x, .8, 1.35); wheel(m, x, 8.2, 1.35); } m.box(0, 1.7, .6, 21, .9, 7.8, K.dg, METAL).box(0, 2.7, 0, 15, 9.2, 9, load, mt, { r: .4, e: 1.6 }).box(15.8, 2.2, .1, 5.6, 8.4, 8.8, c, PAINT, { r: 1.2 }).box(17.4, 6.3, -.05, 3, 2.9, 9.1, K.bk, GLASS).box(20.9, 6.1, 1, .7, 3.2, 7, K.bk, GLASS).box(21, 2.8, 1.5, .6, 1.4, 6, K.lg, METAL); lampsOn(m, 21.6, 3.6, 1.1, 7.9); };
    const bus = m => { for (const x of [4.2, 22.6]) { wheel(m, x, .8, 1.4); wheel(m, x, 8.2, 1.4); } m.box(0, 1.6, 0, 28, 10.8, 9, K.rd, PAINT, { r: 1.3 }).box(1.4, 6, -.06, 24.4, 3.4, 9.12, K.lamp, FACADE, { r: .3, e: 4.1, s: 3.4 }).box(27.4, 5.2, .9, .8, 4.6, 7.2, K.bk, GLASS, { r: .35 }).box(.3, 11.6, .4, 27, 1.2, 8.2, K.wh, PAINT, { r: .55 }).box(-.05, 4.2, -.08, 28.1, .5, 9.16, K.wh); lampsOn(m, 28, 3.4, 1.4, 7.6); };
    const car = (m, c) => { for (const x of [2.9, 10]) { wheel(m, x, .7); wheel(m, x, 6.3); } m.box(0, 1, 0, 13.2, 2.9, 7, c, PAINT, { r: 1.2 }).box(2, 3.4, .5, 8, 2.8, 6, K.bk, GLASS, { r: .7, t: .72 }).box(3.3, 5.9, 1.2, 5.4, .5, 4.6, c, PAINT); lampsOn(m, 13, 2.6, 1.2, 5.8); for (const z of [1.2, 5.8]) m.egg(.1, 2.7, z, .25, .35, .6, K.rd, GLOW); };
    const tractor = m => { wheel(m, 2.8, -.2, 2.8); wheel(m, 2.8, 7.2, 2.8); wheel(m, 10.6, .4, 1.6); wheel(m, 10.6, 6.6, 1.6); m.box(5.4, 2.7, 1.6, 8, 3.6, 3.8, K.rd, PAINT, { r: 1 }).box(1, 2.6, 1.2, 5, 3, 4.6, K.rd, PAINT, { r: 1 }).box(13, 3.2, 2, .6, 2.6, 3, K.bk, RIB, { e: .7 }).cyl(10.6, 6, 3.5, .3, 4.2, K.dg, METAL); for (const [x, z] of [[1, .9], [6.2, .9], [1, 6.1], [6.2, 6.1]]) m.rod([x, 5, z], [x, 13.6, z], .22, K.dg, METAL); m.box(0, 13.4, 0, 7.4, .9, 7, K.wh, PAINT, { r: .4 }).box(2.6, 5.4, 2.3, 1.8, 3.4, 2.4, K.bl, CLOTH, { r: .7 }).ball(3.6, 9.8, 3.5, 1.15, K.s1).egg(3.4, 10.4, 3.5, 1.3, .8, 1.3, K.or, CLOTH); lampsOn(m, 13.4, 5.2, 2.2, 4.8); };
    const digger = m => { for (const z of [0, 7]) m.box(0, 0, z, 12, 3, 3, K.bk, RIB, { r: 1.3, e: 1 }); m.cyl(5.5, 2.6, 5, 3, 1.4, K.dg, METAL).box(.6, 3.7, .4, 9, 4.2, 9.2, K.am, PAINT, { r: 1 }).box(5, 7.2, 5, 4.8, 5, 4.4, K.bk, GLASS, { r: .7, t: .86 }).box(5, 12, 5.2, 4.6, .6, 4, K.am); };
    const diggerArm = m => { m.box(-.5, -.5, 0, 11.5, 1.9, 1.8, K.am, PAINT, { q: turnZ(.68) }); m.rod([1, 1, .9], [8.6, 8.4, .9], 1, K.am).rod([8.6, 8.4, .9], [11.6, .6, .9], .8, K.am).rod([3, 1.6, .9], [8, 5.2, .9], .4, K.lg, METAL).box(9.6, -2.8, -1, 3.8, 3, 3.8, K.dg, METAL, { r: .9 }); };
    const mixer = m => { for (const x of [2, 6, 17]) { wheel(m, x, .8, 1.35); wheel(m, x, 7.2, 1.35); } m.box(0, 1.8, .4, 20, 1, 7.2, K.dg, METAL).box(15, 2.4, 0, 5.4, 7.6, 8, K.or, PAINT, { r: 1.2 }).box(16.6, 6, -.05, 2.8, 2.7, 8.1, K.bk, GLASS).box(20, 5.8, 1, .7, 3, 6, K.bk, GLASS).egg(7, 7.6, 4, 7, 4.3, 4.3, K.wh, BANDS, { e: 2.6, s: 11, q: turnZ(.22) }).cyl(1.2, 8, 4, 1.5, 2.6, K.dg, METAL); };
    const cloudAt = [[-120, 62, -178, 3], [40, 72, -205, 2.4], [190, 66, -190, 2.7]];
    const drone = m => { m.box(2, 1, 2, 4, 1.8, 4, K.wh, PAINT, { r: .8 }).ball(6, 1.6, 4, .5, K.go, GLOW); for (const [x, z] of [[0, 0], [8, 0], [0, 8], [8, 8]]) m.rod([4, 2, 4], [x, 2.6, z], .3, K.dg, METAL).cyl(x, 2.3, z, .5, 1, K.or).cyl(x, 3.3, z, 2, .1, K.lg, GLASS, { r: 0 }); };

    await rest();
    // ---------- the fixed world
    const still = group(), W = pen(still);
    const place = (x, y, z, f, ...a) => f(W.at(x, y, z), ...a);
    // each district stands on thin layered plates with a line of light between them
    const plate = (x, z, w, d, c, line) => W.box(x - 1.6, -.6, z - 1.6, w + 3.2, .8, d + 3.2, 0x2b3040, STONE, { r: .3 }).box(x - .5, .1, z - .5, w + 1, .22, d + 1, line, GLOW, { r: 0 }).box(x, -.3, z, w, FLOOR + .3, d, c, STONE, { r: .25 });
    plate(-11, -16.5, 99, 74, 0x4a5066, K.lamp); plate(111.5, -16.5, 98, 75, 0x7f858f, K.scr); plate(13, -96, 76, 54, 0xa08a70, K.or); plate(-73, -114, 84, 72, 0x7d8494, K.scr); plate(-60, -3, 46, 58, 0x9aa5a8, K.go); plate(-155, -118, 78, 80, 0x5e7263, K.go); plate(112, -96, 76, 48, 0x868da0, K.sk); plate(0, 74, 88, 72, 0x6f5238, K.am); plate(-72, 76, 66, 58, 0x9a8f86, K.pk); plate(113, 75, 96, 72, 0x5f7d5a, K.li); plate(-156, -4, 88, 58, 0x64785f, K.lamp);

    // roads, dashes that glow, rails
    const rise = z => 14 * Math.min(ss(26, 58, z), 1 - ss(74, 106, z));
    const RD = 0x4a4e5a; W.box(-260, -.5, -35.5, 540, .8, 17, RD, ROAD, { r: .2 }).box(91, -.5, -250, 18.5, .8, 276, RD, ROAD, { r: .2 }).box(91, -.5, 106, 18.5, .8, 41, RD, ROAD, { r: .2 });
    for (const z of [-36.2, -18.9]) W.box(-260, -.5, z, 351, 1.2, .6, K.lg, STONE).box(110, -.5, z, 170, 1.2, .6, K.lg, STONE);
    for (const x of [90.4, 109.6]) W.box(x, -.5, -250, .6, 1.2, 214, K.lg, STONE).box(x, -.5, -18.9, .6, 1.2, 45, K.lg, STONE).box(x, -.5, 106, .6, 1.2, 41, K.lg, STONE);
    for (let x = -240; x < 270; x += 10) if (x < 86 || x > 109) W.box(x, .22, -27.2, 5, .16, .5, K.lamp, GLOW, { r: 0 });
    for (let z = -240; z < 146; z += 10) if ((z < -40 || z > -18) && (z < 24 || z > 106)) W.box(99.9, .22, z, .5, .16, 5, K.lamp, GLOW, { r: 0 });
    for (let i = 0; i < 7; i++) W.box(92.5 + i * 2.4, .2, -17.5, 1.2, .14, 4, K.wh, PAINT, { r: 0 });
    for (let x = -260; x < 280; x += 4) W.box(x, -.2, 61, 1.4, .7, 11, 0x4b3324, WOOD, { r: 0 }); for (const z of [63.2, 69.2]) W.box(-260, .4, z, 540, .8, .6, K.lg, METAL, { r: .15 });
    await rest();
    // flyover: one smooth ribbon over the railway
    for (let z = 26; z < 106; z += 2) { const a = rise(z), b = rise(z + 2), t = Math.atan2(b - a, 2), l = Math.hypot(b - a, 2) / 2 + .06, q = turnX(-t), y = (a + b) / 2; W.put('slab', 100.25, y - .35, z + 1, 9.25, .7, l, RD, ROAD, { q }); for (const x of [91.2, 109.3]) W.put('slab', x, y + .75, z + 1, .35, 1.1, l, K.wh, STONE, { q }).put('slab', x, y + 1.95, z + 1, .22, .1, l, K.am, GLOW, { q }); if (z % 10 === 6) W.put('slab', 100.2, y + .42, z + 1, .25, .06, l * 1.8, K.lamp, GLOW, { q }); W.put('slab', 100.25, y - 1.3, z + 1, 7.5, .5, l, K.gy, STONE, { q }); }
    for (const z of [40, 50, 57.5, 75, 82, 92]) { const h = rise(z) - 1.5; W.box(94, -.3, z - 1, 2.4, h + .3, 2, K.lg, STONE, { r: .6 }).box(104, -.3, z - 1, 2.4, h + .3, 2, K.lg, STONE, { r: .6 }); }

    await rest();
    // brand vault
    const shop = (m, w, c, aw, word, h = 15) => {
      m.box(0, 0, 0, w, h, 9.6, c, STONE, { r: .5 }).box(0, 0, 9, 1.6, h, 5, c, STONE, { r: .4 }).box(w - 1.6, 0, 9, 1.6, h, 5, c, STONE, { r: .4 }).box(0, 9.4, 9, w, h - 9.4, 5, c, STONE, { r: .4 }).box(1.4, .2, 9.4, w - 2.8, 9, .5, K.lamp, GLOW, { r: 0 });
      for (const y of [2.8, 5.6]) { m.box(1.6, y, 9.8, w - 3.2, .35, 1.6, K.br, WOOD, { r: .1 }); for (let x = 2.4; x < w - 3; x += 1.7) { const k = pick([K.or, K.gr, K.sk, K.am, K.pk, K.rd]); rnd() < .5 ? m.cyl(x + .6, y + .35, 10.7, .55, 1.5 + rnd() * .6, k) : m.box(x, y + .35, 10.1, 1.2, 1.1 + rnd(), 1, k, PAINT, { r: .2 }); } }
      m.box(2, 0, 12, w - 9, 3.6, 2.4, K.tn, WOOD, { r: .35 }).put('box', w / 2, 8.9, 16.6, w / 2 + .8, .16, 3.3, aw, CLOTH, { r: .12, e: 3, q: turnX(.42) }); for (let x = -.8; x < w + .3; x += 3) m.cyl(x + 1.5 - .05, 6.7, 19.5, 1.48, 1.1, mod(Math.round((x + .8) / 3), 2) ? K.wh : aw, CLOTH, { r: .1 });
      m.box(-.3, h, -.3, w + .6, 1.1, 1.2, c, STONE).box(-.3, h, -.3, 1.2, 1.1, 14.4, c, STONE).box(w - .9, h, -.3, 1.2, 1.1, 14.4, c, STONE); const sw = Math.min(w - 2, word.length * 4.4 + 3); m.sign((w - sw) / 2, h - 3.6, 14.1, sw, 7, aw, word);
    };
    const lampAt = (x, z, dx = 0, dz = 1) => { W.cyl(x, FLOOR, z, .9, .7, K.dg, METAL).rod([x, 0, z], [x, 13.2, z], .32, K.dg, METAL).rod([x, 13, z], [x + dx * 3.4, 14, z + dz * 3.4], .24, K.dg, METAL).egg(x + dx * 3.6, 13.6, z + dz * 3.6, .95, .5, .95, K.lamp, GLOW); pool(x + dx * 3, z + dz * 3, 15, K.lamp, 1); };
    for (const x of [-7, 84]) lampAt(x, 50); for (const x of [-140, -96, -52, 10, 60, 132, 176]) lampAt(x, -17.4, 0, -1); for (const [x, z] of [[-30, 58], [118, 57], [160, 57], [40, 58]]) lampAt(x, z, 0, -1);
    // the brand vault: a lit (R) under a lattice dome, with (C) and TM beacons, layered towers and a studio
    const VX = 38, VZ = 21, VR = 22, disc = (x, z, r0, n, step, c) => { for (let i = 0; i < n; i++) W.cyl(x, FLOOR + i * .95, z, r0 - i * step + .25, .2, c, GLOW, { r: 0 }).cyl(x, FLOOR + .18 + i * .95, z, r0 - i * step, .8, i % 2 ? 0x39405a : 0x2c3348, STONE, { r: .2 }); };
    disc(VX, VZ, 27, 3, 1.7, K.or); W.cyl(VX, 3.2, VZ, 21, .3, 0x161c30, METAL, { r: .1 }).cyl(VX, 3.3, VZ, 15.5, .28, K.or, GLOW, { r: 0 }).cyl(VX, 3.35, VZ, 15.1, .3, 0x161c30, METAL, { r: .1 });
    { const g = (1 + Math.sqrt(5)) / 2, P = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(unit), D = [], near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      P.forEach((a, i) => { D.push(a); P.forEach((b, j) => { if (j > i && near(a, b) < 1.1) D.push(unit(a.map((v, k) => v + b[k]))); }); });
      const at = p => [VX + p[0] * VR, 3.2 + Math.max(0, p[1]) * VR, VZ + p[2] * VR]; D.forEach((a, i) => { if (a[1] < -.01) return; W.ball(...at(a), .5, K.lamp, GLOW); D.forEach((b, j) => { if (j > i && b[1] > -.01 && near(a, b) < .64) W.rod(at(a), at(b), .2, 0xc98a55, METAL); }); }); }
    W.put('ring', VX, 3.6, VZ, VR, .6, VR, 0xc98a55, METAL); pool(VX, VZ, 34, K.or, .55);
    // towers of thin floors, each a little wider or narrower than the last
    const stack = (x, z, r0, n, c, f) => { W.cyl(x, FLOOR, z, r0 + 2.2, 1, K.lg, STONE); for (let i = 0; i < n; i++) { const y = 1.5 + i * 3.1, r = r0 + sin(i * .62 + f) * r0 * .17; W.cyl(x, y, z, r * .86, 2.6, i % 3 ? 0x2a4a78 : 0xd9701c, i % 3 ? GLASS : GLOW, { r: 0 }).cyl(x, y + 2.3, z, r, .8, 0xc9c6c4, STONE, { r: .3 }).cyl(x, y + 2.52, z, r + .07, .2, c, GLOW, { r: 0 }); for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; W.rod([x + cos(a) * r * .9, y, z + sin(a) * r * .9], [x + cos(a) * r * .9, y + 2.5, z + sin(a) * r * .9], .13, K.lg, METAL); } } const h = 1.5 + n * 3.1; for (let k = 0; k < 6; k++) W.put('crown', x + cos(k * 1.05) * r0 * .55, h + 1, z + sin(k * 1.05) * r0 * .55, 1.5, 1.2, 1.5, k % 2 ? K.gr : K.li, LEAF); pool(x, z + 4, 17, K.lamp, .45); };
    stack(-1, -4, 7.2, 10, K.scr, 0); stack(77, -4, 8, 7, K.or, 2);
    W.box(13, FLOOR, -15, 49, 8.4, 9.5, 0x3b4a78, FACADE, { r: 1.2, e: 3.5, s: 8.4 }).box(11.8, 8.6, -16, 51.4, .9, 12, K.wh, STONE, { r: .4 }).box(11.6, 9.4, -16.2, 51.8, .22, 12.4, K.scr, GLOW, { r: 0 }).box(13, 9.5, -15, 49, .7, 10, 0x5a7d50, STONE, { r: .3 }).sign(21, 10.6, -6.6, 33, 6, K.nv, 'BRAND STUDIO'); for (let i = 0; i < 9; i++) W.put('crown', 16 + i * 5.4, 11, -11.5 + (i % 2) * 2, 1.6, 1.25, 1.6, i % 2 ? K.gr : K.li, LEAF);
    // beacons, and lines of light that join everything to the vault
    for (const [x, z, c] of [[3, 41, K.scr], [74, 41, K.am]]) { disc(x, z, 7, 4, 1.15, c); pool(x, z, 15, c, .5); }
    const WIRES = [[[3, 41], [3, 21], [11, 21]], [[74, 41], [74, 21], [65, 21]], [[-1, 6], [-1, 14], [13, 14]], [[77, 7], [77, 14], [64, 14]]]; for (const [a, b, c] of WIRES) for (const [p, q] of [[a, b], [b, c]]) W.box(Math.min(p[0], q[0]) - .2, FLOOR, Math.min(p[1], q[1]) - .2, Math.abs(p[0] - q[0]) + .4, .1, Math.abs(p[1] - q[1]) + .4, 0xc46a1e, GLOW, { r: 0 });

    await rest();
    // factory with its conveyor
    W.box(116, 0, -10, 56, 17.4, 34, K.wh, RIB, { r: .5, e: 1.5 }).box(115.7, 0, -10.3, 56.6, 3.2, 34.6, K.dg, STONE, { r: .4 });
    for (let n = 0; n < 4; n++) { W.put('wedge', 123 + n * 14, 21.6, 7, 7, 4.4, 17.2, K.or, RIB, { e: 1.4 }); for (let k = 0; k < 4; k++) W.put('slab', 123.4 + n * 14, 22, -5.4 + k * 8.2, 4.6, .12, 3.2, K.sk, SOLAR, { q: turnZ(-.561), e: 3 }); }
    for (const x of [119, 152]) W.box(x, .4, 23.7, 14, 11, .9, K.bl, RIB, { r: .2, e: 1.1 }); W.box(171.8, 5, -7, .7, 5.4, 28, K.lamp, FACADE, { r: .15, e: 4, s: 5.4 }); pool(180, 6, 17, K.lamp, .8);
    W.sign(119, 13, 24.2, 50, 8.4, K.nv, 'MADE IN INDIA'); pool(144, 32, 30, K.sk, .5);
    for (const x of [122, 134]) W.cyl(x, 0, -13, 3, 48, K.wh, BANDS, { t: .8, e: 6 }).cyl(x, 47.6, -13, 2.7, 1, K.dg, METAL);
    W.box(111, 0, 36, 66, 4.2, 1, K.dg, METAL, { r: .4 }).box(111, 0, 43, 66, 4.2, 1, K.dg, METAL, { r: .4 }).box(111.5, 2, 36.8, 65, .9, 6.4, K.bk, RIB, { r: .3, e: 1.2 }).box(111, 4.1, 36.2, 66, .2, .3, K.scr, GLOW, { r: 0 }).box(111, 4.1, 43.5, 66, .2, .3, K.scr, GLOW, { r: 0 });
    W.box(141, 0, 34, 8, 18, 2, K.am, PAINT, { r: .8 }).box(141, 0, 44, 8, 18, 2, K.am, PAINT, { r: .8 }).box(140.6, 14.6, 33.6, 8.8, 4, 12.8, K.am, PAINT, { r: 1.2 }).box(141.6, 15.8, 46.2, 6.8, 1.4, .4, K.go, GLOW).box(149.2, 15.8, 36, .4, 1.4, 8, K.go, GLOW); pool(152, 42, 14, K.go, .9);
    for (let i = 0; i < 9; i++) { const x = 180 + (i % 3) * 7.2, y = FLOOR + Math.floor(i / 6) * 6.1, z = 28 + (Math.floor(i / 3) % 2) * 7.2; W.box(x, y, z, 6.4, 6, 6.4, K.tn, WOOD, { r: .35 }).box(x + 2.5, y - .02, z - .06, 1.3, 6.1, 6.55, K.am, PAINT, { r: .1 }); }

    await rest();
    // construction site: the lower floors stand, the upper ones arrive as you scroll
    const floor = (m, fin, h = 11) => { m.box(-.6, 0, -.6, 31.2, 1.2, 27.2, K.lg, STONE, { r: .3 }); if (fin) m.box(.4, 1.1, .4, 29.2, h - 1, 25.2, fin === 1 ? K.wh : K.or, FACADE, { r: .4, e: 4.9, s: 9.8 }).box(-.1, 1.25, -.1, 30.2, .22, 26.2, K.lamp, GLOW, { r: 0 }); else { for (const x of [1, 10, 19.5, 28.6]) for (const z of [1, 12.6, 24.6]) { m.box(x - 1, 1, z - 1, 2, h - 1, 2, K.lg, STONE, { r: .2 }); for (const d of [-.5, .5]) m.rod([x + d, h, z], [x + d, h + 3, z], .13, 0x8a4a2a, METAL); } m.box(4, 1.2, 24.6, 5, 5, .8, K.or, WOOD).box(29, 1.2, 14, .8, 5, 6, K.or, WOOD); } };
    place(36, FLOOR, -92, floor, 1); place(36, FLOOR + 11, -92, floor, 2); place(36, FLOOR + 22, -92, floor, 0);
    for (let y = 6; y < 36; y += 6) { W.rod([35, y, -62.4], [70, y, -62.4], .22, K.am).rod([69.8, y, -93], [69.8, y, -62], .22, K.am); if (y % 12 === 0) W.box(35, y - .3, -65, 34, .4, 2.4, K.tn, WOOD, { r: .1 }).box(67.4, y - .3, -92, 2.2, .4, 28, K.tn, WOOD, { r: .1 }); } for (let x = 35.4; x < 71; x += 6.8) W.rod([x, 0, -62.4], [x, 36, -62.4], .24, K.am); for (let z = -92; z < -64; z += 6.8) W.rod([69.8, 0, z], [69.8, 36, z], .24, K.am);
    for (const [x, z] of [[22, -82], [27, -82], [22, -77], [27, -77]]) W.rod([x, 0, z], [x, 78, z], .42, K.am); for (let y = 3; y < 78; y += 5) for (const [a, b] of [[[22, -77], [27, -77]], [[27, -77], [27, -82]]]) W.rod([a[0], y, a[1]], [b[0], y, b[1]], .24, K.am).rod([a[0], y, a[1]], [b[0], y + 5, b[1]], .24, K.am);
    W.box(20, 0, -84, 9, 3, 9, K.lg, STONE); for (let i = 0; i < 4; i++) W.box(36 + i * 9, FLOOR, -52, 7, 3.2 + i % 2 * 2, 5, 0xb5482f, BRICK, { r: .1 }); for (let i = 0; i < 6; i++) W.put('cyl', 80, 1.4 + (i > 2 ? 1.5 : 0) + (i > 4 ? 1.5 : 0), -55 + (i % 3) * 1.8 + (i > 2 ? .9 : 0), .85, 6, .85, K.lg, METAL, { r: .1, q: turnZ(PI / 2) }); W.egg(81, .4, -88, 7, 5, 6.4, K.tn, SOIL);
    for (let x = 14; x < 88; x += 7) W.box(x, FLOOR, -42.6, 6.4, 3.6, .7, K.or, BANDS, { r: .25, e: 3, s: 12 }).box(x + .6, FLOOR, -43.2, .5, 4.4, 2, K.dg, METAL).box(x + 5.2, FLOOR, -43.2, .5, 4.4, 2, K.dg, METAL); for (const [x, z] of [[34, -56], [72, -60]]) { W.rod([x, 0, z], [x, 10, z], .25, K.dg, METAL).box(x - 1.2, 9.6, z - .4, 2.4, 1.4, .8, K.hot, GLOW); pool(x, z - 3, 19, K.hot, .9); }

    await rest();
    // launch pad
    W.box(-42, 0, -90, 34, 4, 34, 0x8b8f9a, STONE, { r: .7 }).box(-40.6, 3.86, -88.6, 31.2, .3, 31.2, K.am, GLOW, { r: 0 }).box(-39.8, 3.7, -87.8, 29.6, .62, 29.6, 0x777b86, STONE, { r: .2 }).cyl(-25, 4.1, -73, 9.4, .5, K.dg, METAL).cyl(-25, 4.3, -73, 7, .5, K.bk, STONE);
    for (const [x, z] of [[-41, -78], [-36, -78], [-41, -71], [-36, -71]]) W.rod([x, 3, z], [x, 76, z], .42, K.rd); for (let y = 4; y < 74; y += 7) { for (const [a, b] of [[[-41, -71], [-36, -71]], [[-36, -71], [-36, -78]]]) W.rod([a[0], y, a[1]], [b[0], y, b[1]], .28, K.rd).rod([a[0], y, a[1]], [b[0], y + 7, b[1]], .22, K.rd); if (y % 2 === 0) W.box(-41, y, -78, 5, .4, 7, K.lg, METAL, { r: .1 }); }
    for (const y of [24, 40]) W.box(-36, y, -75.4, 6, 1.6, 2, K.wh, METAL, { r: .3 }); W.rod([-38.5, 76, -74.5], [-38.5, 86, -74.5], .25, K.wh, METAL).ball(-38.5, 86.4, -74.5, .8, K.fire, GLOW); for (const [x, z] of [[-43.5, -54.5], [-6.5, -54.5], [-6.5, -91.5]]) { W.rod([x, 0, z], [x, 13, z], .35, K.dg, METAL).box(x - 1.3, 12.4, z - .6, 2.6, 1.6, 1.2, K.hot, GLOW); pool(mix(x, -25, .3), mix(z, -73, .3), 18, K.hot, .8); }
    for (const [z, c] of [[-88, K.sk], [-74, K.or]]) W.cyl(1, 0, z, 5, 11, K.wh, METAL, { r: 1.2 }).cyl(1, 8, z, 5.1, 1.6, c).cyl(1, 10.6, z, 3, .9, K.lg, METAL); W.rod([5.4, 2.4, -88], [5.4, 2.4, -74], .5, K.lg, METAL).rod([1, 2, -80], [-9, 2, -76], .5, K.lg, METAL);
    W.box(-66, 0, -62, 18, 9.2, 12, K.wh, FACADE, { r: .7, e: 3.6, s: 9.2 }).box(-67, 9, -63, 20, 1.2, 14, K.nv, METAL, { r: .4 }).cyl(-58, 10, -55, 2.6, 4.6, K.lg, METAL); pool(-56, -46, 13, K.lamp, .7);
    W.cyl(-62, 0, -100, 9, 9.4, K.wh, STONE).cyl(-62, 4.2, -100, 9.08, .5, K.lamp, GLOW, { r: 0 }).ball(-62, 9, -100, 8.8, K.lg, METAL).box(-61, 12, -98, 2.4, 5, 7.4, K.bk, GLASS, { q: turnX(-.7) }).put('cyl', -58.6, 18.6, -93.6, 1.4, 4.5, 1.4, K.nv, METAL, { r: .3, q: turnX(.8) }); pool(-62, -88, 14, K.lamp, .5);

    await rest();
    // laboratory with its reactor and DNA stand
    W.box(-48, 0, 0, 40 - 7, 13.4, 20, K.wh, FACADE, { r: .8, e: 5.2, s: 6.2 }).box(-49.4, 13, -1.4, 35.8, 1.8, 22.8, K.te, METAL, { r: .7 }).box(-34, .4, 19.6, 7, 8.6, .8, K.lamp, GLOW, { r: .3 }); for (let i = 0; i < 3; i++) W.box(-45 + i * 9, 14.6, 5, 6, 2.2, 6, K.lg, RIB, { e: .8 }); pool(-30, 26, 14, K.lamp, .8);
    W.cyl(-22, FLOOR, 38, 6.6, 1.4, K.te, METAL).cyl(-22, 1.9, 38, 5.6, 6.4, K.go, GLOW, { r: .8 }).cyl(-22, 8, 38, 5.7, 1.2, K.lg, METAL).cyl(-22, 9, 38, 4.6, 4, 0xbfe4ea, GLASS, { t: .45, r: .3 }).cyl(-22, 13, 38, 2, 5, 0xbfe4ea, GLASS, { r: .3 }).cyl(-22, 17.8, 38, 2.7, 1, K.wh, METAL); pool(-22, 38, 21, K.go, 1.2);
    W.cyl(-44, FLOOR, 40, 8.6, 1.4, K.dg, STONE).cyl(-44, 1.8, 40, 7.4, .4, K.sk, GLOW).cyl(-44, 2, 40, 7, .7, K.te, METAL); pool(-44, 40, 17, K.pk, .7);

    await rest();
    // solar and wind
    for (let r = 0; r < 4; r++) for (let n = 0; n < 5; n++) { const x = -150 + n * 14.6, z = -112 + r * 14; W.put('box', x + 6, 4.6, z + 4, 6.2, .3, 5, K.nv, SOLAR, { r: .15, e: 3.1, q: turnX(.72) }).rod([x + 3, 0, z + 3.4], [x + 3, 4.6, z + 3.4], .3, K.lg, METAL).rod([x + 9, 0, z + 3.4], [x + 9, 4.6, z + 3.4], .3, K.lg, METAL); }
    const MILLS = [[-84, -56], [-116, -44], [-150, -48], [-190, -80]]; for (const [x, z] of MILLS) W.cyl(x, 0, z, 2.6, 1.6, K.lg, STONE).put('cyl', x, 24.5, z, 1.5, 24.5, 1.5, K.wh, PAINT, { r: .2, t: .55 }).put('box', x, 49.4, z + .6, 1.6, 1.6, 3.6, K.wh, PAINT, { r: 1.1 });

    await rest();
    // IT park
    const tower = (m, w, h, d, c, line) => { m.box(0, 0, 0, w, h, d, c, FACADE, { r: 1, e: 3.6, s: 6 }).box(-1, 0, -1, w + 2, 3.4, d + 2, K.dg, STONE, { r: .5 }).box(1, h - .2, 1, w - 2, 1.6, d - 2, K.lg, METAL); for (const y of [h * .33, h * .66, h - .4]) m.box(-.25, y, -.25, w + .5, .4, d + .5, line, GLOW, { r: .15 }); };
    place(122, 0, -92, tower, 29, 72, 22, K.nv, K.scr); place(158, 0, -88, tower, 22, 44, 22, K.te, K.go); W.box(131, 73, -86, 9, 3, 9, K.lg, METAL).rod([135.5, 76, -82], [135.5, 91, -82], .3, K.wh, METAL).ball(135.5, 91, -82, .8, K.fire, GLOW).sign(162, 45.6, -68, 13, 8.4, K.bk, 'AI').rod([164, 43, -68.4], [164, 47, -68.4], .4, K.dg, METAL).rod([173, 43, -68.4], [173, 47, -68.4], .4, K.dg, METAL);
    for (let i = 0; i < 5; i++) { W.box(124 + i * 9, FLOOR, -57, 6, 9.4, 5, K.bk, METAL, { r: .5 }); for (let y = 0; y < 4; y++) W.box(125 + i * 9, 2.4 + y * 1.8, -52.05, 1.4 + (i * 7 + y * 5) % 4 * .8, .35, .15, (i + y) % 3 ? K.go : K.scr, GLOW, { r: 0 }); } pool(148, -50, 24, K.scr, .7); pool(170, -62, 15, K.go, .6);

    await rest();
    // farm
    const plant = (x, z, w, d, sx, sz, f) => { for (let a = 0; a < w; a += sx) for (let b = 0; b < d; b += sz) f(x + a, z + b); };
    for (const [x, z, w, d] of [[2, 78, 42, 30], [49, 78, 37, 29], [2, 116, 36, 27]]) for (let b = 0; b < d - 1; b += 2.5) W.put('cyl', x + w / 2, FLOOR, z + b + 1.2, .95, w / 2, .95, 0x5a3b25, SOIL, { q: turnZ(PI / 2), r: .4 });
    plant(4, 79.2, 38, 27, 1.25, 1.25, (x, z) => { x += rnd() * .6; const h = 3.6 + rnd() * 1.2, a = (rnd() - .5) * .22; W.put('rod', x, h / 2 + .5, z, .13, h / 2, .13, 0xb8893c, PAINT, { q: turnZ(a) }).put('rod', x - a * h * .55, h + 1.2, z, .34, 1, .34, rnd() < .4 ? K.ye : 0xe8a92e, PAINT, { q: turnZ(a * 2) }); }); await rest();
    plant(51.5, 79.2, 34, 26, 3, 2.5, (x, z) => { W.put('crown', x, 1.9, z, 1.25, 1, 1.15, rnd() < .5 ? K.gr : K.li, LEAF); if (rnd() < .45) W.ball(x + .7, 2.2, z + .7, .42, pick([K.rd, K.or])); }); await rest();
    plant(4, 117.2, 33, 25, 2.1, 2.5, (x, z) => { x += rnd() * .7; const h = 2.6 + rnd() * 1.3, f = pick([K.or, K.am, 0xff8a1f]); W.put('rod', x, h / 2 + .5, z, .14, h / 2, .14, K.gr, LEAF).put('crown', x, h + .7, z, .95, .7, .95, f, LEAF).put('crown', x, 1.2, z, .8, .6, .8, K.dgr, LEAF); });
    const hut = (m, w, h, d, wall, roof) => m.box(0, 0, 0, w, h, d, wall, FACADE, { r: .4, e: w / 3, s: h }).put('prism', w / 2, h + 3, d / 2, w / 2 + 1.4, 3.2, d / 2 + 1.7, roof, RIB, { e: 1.1 }).box(-.5, 0, -.5, w + 1, .8, d + 1, K.lg, STONE);
    place(56, FLOOR, 122, hut, 20, 9, 16, 0xe3bd8b, 0xb04428); pool(66, 143, 14, K.lamp, .8); for (const [x, z] of [[82, 140], [85, 132]]) W.cyl(x, 0, z, 3.4, 4.2, 0xd9a336, SOIL).put('nose', x, 6.4, z, 3.9, 2.8, 3.9, 0xe0ad40, SOIL);
    W.cyl(46, FLOOR, 128, 3.8, 2.8, K.lg, BRICK, { r: .4 }).cyl(46, 3, 128, 2.9, .5, 0x2f7fc4, GLASS, { r: .1 }).rod([42.4, 0, 128], [42.4, 9, 128], .32, K.br, WOOD).rod([49.6, 0, 128], [49.6, 9, 128], .32, K.br, WOOD).put('prism', 46, 9.8, 128, 5.6, 1.4, 3.6, K.or, RIB, { e: .9 });

    await rest();
    // cloth drying in the textile yard
    const CLOTHS = [K.pk, K.am, K.te, K.or, K.bl, K.rd, K.li, K.wh]; let cn = 0; const drying = [];
    for (let r = 0; r < 4; r++) { const z = 84 + r * 14; W.rod([-67, 13.6, z], [-10, 13.6, z], .18, K.br, WOOD); for (let n = 0; n < 5; n++) W.rod([-66.6 + n * 14, 0, z], [-66.6 + n * 14, 14.4, z], .4, K.br, WOOD); for (let n = 0; n < 4; n++) { const c = CLOTHS[cn++ % 8], l = 8 + (cn * 5) % 3; drying.push([-60 + n * 14, z, l, c, cn]); } } pool(-40, 100, 30, K.pk, .35); pool(-40, 126, 24, K.lamp, .5);

    await rest();
    // food: greenhouse, tanks, cold store
    W.box(120, FLOOR, 80, 34, 5.4, 20, K.li, GLASS, { r: .3 }).put('prism', 137, 8.6, 90, 17, 2.8, 10.2, 0xa8e0a0, GLASS); for (let x = 120; x <= 154; x += 5.66) { W.box(x - .2, 0, 99.9, .4, 6, .4, K.wh, METAL, { r: 0 }).rod([x, 5.9, 100.2], [x, 11.5, 90], .22, K.wh, METAL); } W.rod([120, 11.5, 90], [154, 11.5, 90], .25, K.wh, METAL).box(120, 5.7, 99.9, 34, .5, .5, K.wh, METAL).box(122, .8, 100.1, 30, .4, .2, K.go, GLOW, { r: 0 }); pool(137, 92, 23, K.li, .8);
    for (let i = 0; i < 3; i++) { const x = 168 + i * 12; W.cyl(x, 0, 88, 5, 18, K.lg, METAL, { r: .3 }).put('ball', x, 18, 88, 5, 2.6, 5, K.lg, METAL); for (const y of [6, 12]) W.cyl(x, y, 88, 5.12, .8, K.bl, PAINT, { r: .1 }); } W.rod([168, 21.6, 88], [192, 21.6, 88], .4, K.wh, METAL);
    place(124, FLOOR, 116, shop, 30, K.wh, K.bl, 'FOOD', 16); pool(139, 135, 17, K.lamp, .9); for (const z of [117, 144]) { for (const y of [1.8, 3.8]) W.rod([160, y, z], [206, y, z], .24, K.br, WOOD); for (let x = 160; x < 207; x += 5) W.rod([x, 0, z], [x, 5, z], .34, K.br, WOOD); }

    await rest();
    // homes, mobile tower and trees around the edges
    for (const [x, z, a, b] of [[-90, 6, K.sk, 0xb04428], [-112, 14, K.am, K.nv], [-134, 4, K.pk, 0xb04428], [-92, 34, K.wh, K.te], [-122, 38, K.li, K.or], [-150, 34, K.wh, 0xb04428], [196, -34 - 80, K.sk, K.rd], [216, -96, K.am, K.nv]]) { place(x, FLOOR * .6, z, hut, 13.5, 8.6, 11, a, b); pool(x + 7, z + 15, 10, K.lamp, .8); }
    for (const [x, z] of [[-74, 44], [-69, 44], [-74, 49], [-69, 49]]) W.rod([x, 0, z], [mix(x, -71.5, .5), 54, mix(z, 46.5, .5)], .32, K.wh); for (let y = 0; y < 54; y += 5) { const k = 2.5 * (1 - y / 108), c = y % 10 ? K.rd : K.wh; W.rod([-71.5 - k, y, 46.5 + k], [-71.5 + k, y + 5, 46.5 + k], .2, c).rod([-71.5 + k, y, 46.5 + k], [-71.5 + k, y + 5, 46.5 - k], .2, c); } W.box(-74.6, 42, 45, .8, 8, 3, K.wh).box(-69, 42, 45, .8, 8, 3, K.wh).ball(-71.5, 55, 46.5, .8, K.fire, GLOW);
    const woods = (x, z, w, d, n, f = tree) => { for (let i = 0; i < n; i++) f(W.at(x + rnd() * w, 0, z + rnd() * d), f === tree && rnd() < .3 ? 1.4 : 0); };
    for (const a of [[-160, 78, 78, 64, 22], [-190, -20, 30, 70, 10], [2, 51, 60, 5, 4], [216, 30, 44, 36, 9], [114, -44, 70, 5, 5], [-46, -136, 130, 18, 14], [200, -86, 50, 60, 12], [-60, 144, 140, 3, 6], [214, 90, 40, 50, 8], [112, -150, 130, 46, 16], [-150, -166, 90, 34, 12]]) { woods(...a); await rest(); }
    for (const a of [[-10, -50, 12, 6, 2], [-80, 200, 220, 34, 24], [114, 146, 40, 2, 3], [-72, -44, 22, 3, 3]]) woods(...a, palm); await rest();
    for (const z of [150, 194]) for (let x = -260; x < 280; x += 18) W.box(x, -.8, z - 1, 17.4, 2.2, 2.6, K.lg, STONE, { r: .5 });
    W.put('slab', 0, -.5, 0, 700, .5, 700, 0x2a3044, GROUND);

    await rest();
    // ---------- things that move: each has its own place, turn and lean, kept in a small texture the shapes read from
    const lively = group(), movers = [null]; let T = 0, clock = 0; const ptr = { x: 0, y: 0, tx: 0, ty: 0, gx: 999, gz: 999, on: 0 };
    const go = (f, o, model, ...a) => { const q = { x: 0, y: 0, z: 0, yaw: 0, spin: 0, s: 1, walk: 0, amp: 0, px: 0, py: 0, pz: 0, f, ...o }; movers.push(q); model(pen(lively, movers.length - 1, -q.px, -q.py, -q.pz), ...a); return q; };
    const beam = (q, l) => { if (q.s > 0) { const c = cos(q.yaw), s = -sin(q.yaw); shine(movingLights, q.x + c * (l / 2 + 12), q.z + s * (l / 2 + 12), 16, 7, -q.yaw, K.hot, .75); } };
    const drive = (l, zone, axis, sign, at, model, ...a) => go((t, q) => { const s = mod(at + t * 15, 500) - 240; if (axis) { q.x = zone; q.z = s * sign; q.yaw = sign > 0 ? -PI / 2 : PI / 2; const y0 = rise(q.z - l / 2 * sign), y1 = rise(q.z + l / 2 * sign); q.y = .3 + (y0 + y1) / 2 + (rise(q.z) - (y0 + y1) / 2) * .5; q.spin = Math.atan2(y1 - y0, l); q.s = q.z > 146 - l || q.z < -238 ? 0 : 1; } else { q.x = s * sign + 10; q.z = zone; q.y = .3; q.yaw = sign > 0 ? 0 : PI; } beam(q, l); }, { px: l / 2, pz: 4 }, model, ...a);
    for (const [l, at, ...m] of [[12, 320, auto], [28, 270, bus], [13, 230, car, K.wh], [12, 70, auto], [8, 10, scooter, K.rd]]) drive(l, -31.4, 0, 1, at, ...m);
    for (const [l, at, ...m] of [[22, 150, truck, K.or, K.am], [12, 100, auto], [13, 55, car, K.bl], [8, 380, scooter, K.or], [22, 310, truck, K.bl, K.wh]]) drive(l, -22.6, 0, -1, at, ...m);
    for (const [l, at, ...m] of [[13, 63, car, K.rd], [22, 13, truck, K.gr, K.tn, WOOD], [12, 313, auto]]) drive(l, 104.6, 1, 1, at, ...m); for (const [l, at, ...m] of [[12, 102, auto], [8, 52, scooter, K.gr], [28, 347, bus]]) drive(l, 95.4, 1, -1, at, ...m);
    // train
    const coach = (m, head) => { m.box(1, .9, .8, 24, 1.6, 5.4, K.bk, METAL).box(0, 2, 0, 26.6, 10, 7, K.wh, PAINT, { r: .9 }).box(-1.2, 2.5, .5, 2, 9, 6, K.bk, CLOTH).box(1, 6, -.06, 24, 2.9, 7.12, K.lamp, FACADE, { r: .3, e: 3, s: 2.9 }).box(0, 3.6, -.05, 26.6, .7, 7.1, K.or, PAINT, { r: .2 }).box(4, 11.8, 1.4, 17, .8, 4.2, K.lg, METAL); if (head) { const d = head, X = d > 0 ? 35 : -8.8, q = d > 0 ? Q0 : turnY(PI), on = (k, a) => { const v = snoutAt(k, a, .01); return [X + v[0] * 11 * d, 7 + v[1] * 5, 3.5 + v[2] * 3.5]; }; for (const [k, c, mt] of [['snout', K.wh, PAINT], ['visor', K.bk, GLASS], ['stripe', K.or, PAINT]]) m.put(k, X, 7, 3.5, 11, 5, 3.5, c, mt, { q }); m.box(d > 0 ? 24 : -14, .9, .9, 16, 1.4, 5.2, K.bk, METAL); for (const b of [.3, PI - .3]) for (const k of [.70, .74, .78]) m.egg(...on(k, b), .55, .2, .3, d > 0 ? K.hot : K.rd, GLOW); } };
    for (let i = 0; i < 6; i++) go((t, q) => { q.x = mod(t * 34 + 330, 760) - 330 - i * 27; if (!i) shine(movingLights, q.x + 72, 66.5, 30, 8, 0, K.hot, 1.2); shine(movingLights, q.x + 13, 66.5, 16, 9, 0, K.lamp, .4); }, { y: .9, z: 63 }, coach, i ? i === 5 ? -1 : 0 : 1);
    await rest();
    // people: a handful, walking calmly between two points
    const folk = (shirt, legs, top, x1, z1, x2, z2, v = 5) => { const L = Math.hypot(x2 - x1, z2 - z1) || 1, at = rnd() * 99, idle = L < 2; go((t, q) => { const s = mod(at + t * v, 2 * L), k = idle ? 0 : s < L ? s / L : 2 - s / L; q.x = mix(x1, x2, k); q.z = mix(z1, z2, k); q.yaw = idle ? at + sin(t * .5 + at) * .5 : -Math.atan2(z2 - z1, x2 - x1) + (s < L ? 0 : PI); q.walk = idle ? sin(t * 1.4 + at) : t * v * 1.35 + at; q.amp = idle ? .35 : 1; q.y = FLOOR; }, { px: 1.1, pz: 1.5 }, person, shirt, legs, top); };
    const HAT = K.ye;
    for (const a of [[K.wh, K.nv, K.hr, 22, 52, 56, 52, 3], [K.bl, K.nv, HAT, 118, 50, 166, 50, 4], [K.or, K.nv, HAT, 38, -45.5, 70, -45.5, 4], [K.wh, K.wh, K.wh, -16, 27, -46, 27, 3], [K.wh, K.wh, K.or, 46.5, 82, 46.5, 110, 3], [K.or, K.te, K.hr, -62, 91, -14, 91, 3]]) folk(...a);
    for (const [x, z] of [[56, -70]]) go((t, q) => { q.walk = sin(t * 4 + x) * 1.4; }, { x, z, y: 24.6, yaw: x, amp: 1.2, px: 1.1, pz: 1.5 }, person, K.or, K.nv, HAT); await rest();
    for (const [x, z, a, c] of [[168, 124, 0, K.wh], [178, 134, 2, K.br], [192, 130, .5, K.wh], [88, 60 + 56, 1.6, K.wh]]) go((t, q) => { q.yaw = a + sin(t * .3 + x) * .25; }, { x, z, y: FLOOR, px: 3, pz: 2 }, cow, c);
    for (const [x, z, l, c, n] of drying) go(t => { }, { x, z, y: 13.5, yaw: -PI / 2 }, m => m.box(-.15, -l, -5, .3, l, 10, c, PRINT, { r: .12, s: .13 + n % 3 * .03, e: n % 4 })).f = (t, q) => { q.walk = t * 1.5 + x * .1 + z; q.amp = 1; };
    go((t, q) => { const L = 44, D = 36, P = 2 * (L + D), s = mod(t * 7, P); if (s < L) { q.x = 1 + s; q.z = 112; q.yaw = 0; } else if (s < L + D) { q.x = 45; q.z = 112 - (s - L); q.yaw = PI / 2; } else if (s < 2 * L + D) { q.x = 45 - (s - L - D); q.z = 76; q.yaw = PI; } else { q.x = 1; q.z = 76 + (s - 2 * L - D); q.yaw = -PI / 2; } beam(q, 12); }, { y: FLOOR, px: 6, pz: 3.5 }, tractor);
    const agri = go((t, q) => { q.x = 69 + sin(t * .5) * 15; q.z = 92 + sin(t * 1.1) * 9; q.y = 20 + sin(t * 2) * 1.2; q.yaw = t * .2; shine(movingLights, q.x, q.z, 13, 13, 0, K.scr, .5); }, { px: 4, pz: 4 }, drone);
    await rest();
    // the marks: strokes of light, always turned towards the viewer
    const arc = (m, x, y, a, b, r, w, c, sq = 1) => { let p = null; for (let i = 0; i <= 14; i++) { const k = mix(a, b, i / 14), n = [x + cos(k) * r * sq, y + sin(k) * r, 0]; if (p) m.rod(p, n, w, c, GLOW); m.ball(...n, w, c, GLOW); p = n; } }, bar = (m, w, c, ...l) => { for (let i = 1; i < l.length; i++) m.rod([...l[i - 1], 0], [...l[i], 0], w, c, GLOW); for (const p of l) m.ball(...p, 0, w, c, GLOW); };
    const mark = (x, y, z, f, model) => go((t, q) => { q.yaw = PI / 4 + sin(t * .45 + f) * .38; q.y = y + sin(t * .8 + f) * .5; }, { x, z }, model), rim = (m, r, c) => m.put('ring', 0, 0, 0, r, r * .045, r, c, GLOW, { q: turnX(PI / 2) });
    mark(VX, 15.6, VZ, 0, m => { rim(m, 8, K.or); bar(m, .72, K.hot, [-2.4, -4.4], [-2.4, 4.4], [.6, 4.4]); arc(m, .6, 2.2, PI / 2, -PI / 2, 2.2, .72, K.hot, 1.2); bar(m, .72, K.hot, [.6, 0], [-2.4, 0]); bar(m, .72, K.hot, [.4, 0], [3, -4.4]); });
    mark(3, 11, 41, 2, m => { rim(m, 4.6, K.scr); arc(m, .2, 0, .8, 2 * PI - .8, 2.3, .5, K.hot); });
    mark(74, 11, 41, 4, m => { rim(m, 4.6, K.am); bar(m, .42, K.hot, [-3, 1.6], [-.6, 1.6]); bar(m, .42, K.hot, [-1.8, 1.6], [-1.8, -1.6]); bar(m, .42, K.hot, [.4, -1.6], [.4, 1.6], [1.7, -.3], [3, 1.6], [3, -1.6]); });
    for (const [rr, v, c, f] of [[11, .5, 0xd98a2a, .5], [13, -.36, 0x2f8fc8, -.6]]) go((t, q) => { q.yaw = t * v; q.spin = f + sin(t * .4) * .12; }, { x: VX, y: 15.6, z: VZ }, m => m.put('ring', 0, 0, 0, rr, .22, rr, c, GLOW).ball(rr, 0, 0, .8, K.hot, GLOW).ball(-rr, 0, 0, .55, c, GLOW));
    go((t, q) => { const h = .5 - .5 * cos(t * .5); q.y = 3.6 + h * VR * .93; q.s = Math.sqrt(1 - h * h * .865) * 1.012; }, { x: VX, z: VZ }, m => m.put('ring', 0, 0, 0, VR, .22, VR, K.or, GLOW));

    // crane, new floors, digger
    const swing = t => sin(t * .28) * .55 - .15, craneAt = (r, t) => [24.5 + cos(swing(t)) * r, -79.5 - sin(swing(t)) * r], hook = t => 30 + sin(t * .4) * 9, hang = t => 54 + sin(t * .55) * 6;
    go((t, q) => { q.yaw = swing(t); }, { x: 24.5, y: 78, z: -79.5, pz: 2 }, m => { for (const z of [.6, 3.4]) m.rod([-17, 0, z], [46, 0, z], .36, K.am); m.rod([-14, 4.2, 2], [44, 3, 2], .32, K.am); for (let x = -14; x < 44; x += 4) { const h = 4.2 - (x + 14) * .02; m.rod([x, 0, 3.4], [x + 2, h, 2], .18, K.am).rod([x + 2, h, 2], [x + 4, 0, 3.4], .18, K.am); } m.box(-21, -4, -.4, 7, 6, 4.8, K.dg, STONE, { r: .5 }).box(-3, -4.4, -.6, 5.6, 5, 5.2, K.wh, PAINT, { r: .8 }).box(1.4, -3.4, .4, 1.6, 3, 3.4, K.bk, GLASS).rod([0, 0, 2], [0, 14, 2], .5, K.am).rod([0, 14, 2], [36, 3.2, 2], .12, K.lg, METAL).rod([0, 14, 2], [-16, .4, 2], .12, K.lg, METAL).ball(0, 14.4, 2, .7, K.fire, GLOW).box(44.5, -.8, 1.2, 1.4, 1.4, 1.6, K.hot, GLOW); });
    go((t, q) => { const [x, z] = craneAt(hook(t), t); q.x = x; q.z = z; q.y = hang(t); q.yaw = swing(t) + .4; }, { px: 7, pz: 1.5 }, m => m.box(0, 0, 0, 14, .6, 3, K.rd, METAL, { r: .15 }).box(0, 1.8, 0, 14, .6, 3, K.rd, METAL, { r: .15 }).box(.2, .4, 1.2, 13.6, 1.6, .6, K.rd, METAL, { r: .1 }));
    for (let n = 0; n < 2; n++) go((t, q) => { const k = ss(3.45 + n * .3, 3.8 + n * .3, T); q.s = k > .01 ? 1 : 0; q.y = FLOOR + 33 + n * 11 + (1 - k) * 60; }, { x: 36, z: -92 }, floor, n + 1);
    go((t, q) => { q.yaw = -.5 + sin(t * .3) * .5; }, { x: 76, y: FLOOR, z: -72, px: 6, pz: 5 }, digger); go((t, q) => { q.yaw = -.5 + sin(t * .3) * .5; q.spin = sin(t * .9) * .28; q.x = 76 + cos(q.yaw) * 4; q.z = -72 - sin(q.yaw) * 4; }, { y: 7, pz: 1 }, diggerArm); go(() => {}, { x: 50, y: FLOOR, z: -58 }, mixer);
    // factory robots and the boxes they mark
    for (const [i, x] of [126, 160].entries()) { W.cyl(x + .5, FLOOR, 30.5, 2.8, 2.6, K.dg, METAL); go((t, q) => { q.yaw = -PI / 2 + sin(t * 1.3 + i * 2) * .9; q.spin = sin(t * 2.1 + i) * .14; }, { x: x + .5, y: 3, z: 30.5 }, m => m.ball(0, .6, 0, 2, K.or).rod([0, 0, 0], [0, 12, 0], 1.35, K.or).ball(0, 12.4, 0, 1.9, K.or).rod([0, 12.4, 0], [11, 12.8, 0], 1.05, K.or).ball(11, 12.6, 0, 1.35, K.dg, METAL).rod([11, 12, 0], [11, 8.4, 0], .6, K.lg, METAL).box(9.6, 7.4, -1.6, 2.8, .9, 3.2, K.dg, METAL).ball(11, 14, 0, .5, K.go, GLOW)); }
    for (let i = 0; i < 9; i++) { const at = t => 112 + mod(t * 8 + i * 7.2, 64.8), f = ok => (t, q) => { q.x = at(t); q.s = ok === q.x > 145 ? 1 : 0; if (ok && q.s) shine(movingLights, q.x, 43, 6, 6, 0, K.go, .5); }; for (const ok of [false, true]) go(f(ok), { y: 2.9, z: 40 }, m => { m.box(-2.4, 0, -2.4, 4.8, 4.6, 4.8, K.tn, WOOD, { r: .3 }).box(-.5, -.02, -2.45, 1, 4.7, 4.9, K.am, PAINT, { r: .1 }); if (ok) m.put('cyl', 1.1, 2.4, 2.45, 1, .12, 1, K.go, GLOW, { q: turnX(PI / 2) }).cyl(0, 4.55, 0, 1.2, .16, K.go, GLOW); }); }
    go((t, q) => { q.y = 9 + Math.abs(sin(t * 3.4)) * 2.8; }, { x: 145, z: 40 }, m => m.cyl(0, 0, 0, 2.1, 1.6, K.rd).rod([0, 1, 0], [0, 7, 0], .7, K.lg, METAL)); await rest();
    // wind, dish, satellite, clouds, DNA
    MILLS.forEach(([x, z], i) => go((t, q) => { q.spin = -t * (1.1 + i * .13) + i; }, { x, y: 49.4, z: z + 4.6 }, m => { m.put('ball', 0, 0, .3, 1.7, 1.7, 1.9, K.or); for (let n = 0; n < 3; n++) { const a = n * 2 * PI / 3; m.put('ball', -sin(a) * 11.6, cos(a) * 11.6, 0, 1.15, 11.4, .34, K.wh, PAINT, { q: turnZ(a) }).put('ball', -sin(a) * 21.6, cos(a) * 21.6, .02, .62, 1.9, .3, K.rd, PAINT, { q: turnZ(a) }); } }));
    go((t, q) => { q.yaw = .5 + sin(t * .35) * .9; }, { x: -58, y: 14, z: -55 }, m => { const q = turnX(1.05), d = [0, cos(1.05), sin(1.05)], c = [0, 10, 0]; m.put('dish', 0, 10 + d[1] * 1.6, d[2] * 1.6, 9.6, 1.9, 9.6, K.wh, METAL, { q }).rod(c, c.map((v, i) => v + d[i] * 9.4), .28, K.dg, METAL).ball(0, 10 + d[1] * 9.6, d[2] * 9.6, 1.05, K.fire, GLOW).rod([0, 0, 0], [0, 10, -.4], 1, K.lg, METAL); for (const a of [0, 2.1, 4.2]) { const u = [cos(a) * 7.6, 0, sin(a) * 7.6]; m.rod([u[0], 10 + d[1] * 2 - u[2] * d[2], d[2] * 2 + u[2] * d[1]], c.map((v, i) => v + d[i] * 9.4), .13, K.lg, METAL); } });
    go((t, q) => { q.x = 46 + cos(t * .16) * 62; q.z = -110 + sin(t * .16) * 30; q.y = 100 + sin(t * .5) * 3; q.yaw = t * .25; }, {}, m => m.box(-3, 0, -3, 6, 7, 6, K.am, METAL, { r: .6 }).box(-19, 2.4, -2.6, 15, .4, 5.4, K.nv, SOLAR, { r: .1, e: 1.8 }).box(4, 2.4, -2.6, 15, .4, 5.4, K.nv, SOLAR, { r: .1, e: 1.8 }).rod([-5, 2.6, 0], [5, 2.6, 0], .4, K.lg, METAL).rod([0, 7, 0], [0, 11, 0], .25, K.wh, METAL).ball(0, 11.4, 0, .7, K.fire, GLOW).put('dish', 0, -1.2, 0, 2.6, .8, 2.6, K.wh, METAL, { q: turnX(PI) }));
    go((t, q) => { q.yaw = -t * 1.1; }, { x: -44, y: 3.6, z: 40 }, m => { let p = null; for (let i = 0; i <= 40; i++) { const a = i * .3, y = i * .82, u = [cos(a) * 5.6, y, sin(a) * 5.6], w = [-u[0], y, -u[2]]; if (p) m.rod(p[0], u, .62, K.pk).rod(p[1], w, .62, K.sk); if (i % 2 === 0) m.rod(u, [0, y, 0], .3, i % 4 ? K.am : K.li).rod([0, y, 0], w, .3, i % 4 ? K.li : K.am).ball(...u, .95, K.pk, GLOW).ball(...w, .95, K.scr, GLOW); p = [u, w]; } });
    await rest();
    // ship and boats
    go((t, q) => { q.x = mod(t * 5 + 260, 620) - 330; q.y = sin(t * .8) * .4 - 1; shine(movingLights, q.x + 8, 174, 16, 12, 0, K.lamp, .6); }, { z: 164 }, m => { m.put('hull', 40, 3.4, 10, 44, 4.4, 10, K.nv, PAINT).put('hull', 40, 1.4, 10, 43.6, 2, 9.6, K.rd, PAINT).box(-1, 6.6, 1.6, 15, 13, 16.8, K.wh, FACADE, { r: .9, e: 3, s: 4.3 }).box(-1.6, 19, .8, 16.2, 1, 18.4, K.wh).box(2, 19.6, 6, 6, 7, 7, K.or, BANDS, { r: 1.4, e: 3, s: 12 }).rod([11, 19, 10], [11, 29, 10], .25, K.wh, METAL).ball(11, 29, 10, .6, K.fire, GLOW); for (let x = 0; x < 5; x++) for (let z = 0; z < 3; z++) for (let y = 0; y < 1 + (x * 2 + z) % 3; y++) m.box(17 + x * 11, 6.8 + y * 5.1, 2.4 + z * 5.2, 10.6, 5, 5, CLOTHS[(x * 3 + z * 5 + y * 2) % 7], RIB, { r: .25, e: 1.1 }); });
    const boat = (m, c) => m.put('hull', 7, 1, 2.5, 8.4, 1.6, 2.9, c, WOOD).rod([7, 1, 2.5], [7, 18, 2.5], .28, K.br, WOOD).put('prism', 7.2, 10.4, 2.5, 4.4, 6.4, .25, K.wh, CLOTH, { q: turnY(.12) }).ball(.4, 3.4, 2.5, .5, K.lamp, GLOW);
    for (const [c, z, v, a] of [[K.rd, 158, 6, 90], [K.am, 190, 5, 330]]) go((t, q) => { q.x = 230 - mod(t * v + a, 470); q.yaw = PI; q.y = sin(t * 1.4 + a) * .5; q.spin = sin(t * 1.1 + a) * .03; shine(movingLights, q.x, z, 9, 9, 0, K.lamp, .5); }, { z }, boat, c);
    await rest();
    // rocket
    const lift = () => { const k = ss(4.3, 5, T); return k * k * 58; };
    const rocket = go((t, q) => { const h = lift(); q.y = 4.6 + h + (h > 40 ? sin(t * 1.4) * 1.5 : 0); q.x = -25 + (T > 4.15 && h < 30 ? sin(t * 60) * .15 : 0); }, { z: -73 }, m => { m.cyl(0, 5, 0, 5, 41, K.wh, PAINT, { r: .3 }).put('nose', 0, 52.6, 0, 5, 7, 5, K.or).cyl(0, 18, 0, 5.08, 1.6, K.or).cyl(0, 38.4, 0, 5.08, 2, K.nv).cyl(0, 5, 0, 5.1, 3, K.dg, METAL).cyl(0, 26, 0, 5.06, .35, K.lg, METAL).cyl(0, 1.6, 0, 3.6, 3.6, K.bk, METAL, { t: .6 }).ball(0, 1.8, 0, 2, K.fire, GLOW); for (const [x, z] of [[7, 0], [-7, 0], [0, 7], [0, -7]]) m.cyl(x, 3, z, 2.1, 19, K.wh).put('nose', x, 24, z, 2.1, 2.3, 2.1, K.or).cyl(x, 5, z, 2.16, 1.6, K.or).cyl(x, 1.4, z, 1.6, 2, K.bk, METAL, { t: .7 }); m.put('ball', 4.7, 34, 0, .7, 1.5, 1.5, K.scr, GLOW).put('ball', 0, 34, 4.7, 1.5, 1.5, .7, K.scr, GLOW).put('ball', 3.3, 34, 3.3, 1, 1.5, 1, K.scr, GLOW); });

    await rest();
    // ---------- smoke, flame, spray, kites and ropes, set anew each frame
    const PN = 420, FN = 460, mist = [], fire = [], loose = group(), LP = pen(loose);
    const lin = c => [Math.pow((c >> 16) / 255, 2.2), Math.pow((c >> 8 & 255) / 255, 2.2), Math.pow((c & 255) / 255, 2.2)];
    const puff = (x, y, z, s, a, w = 0) => { if (s > .05 && a > .01 && mist.length < PN) mist.push([x, y, z, s, .8, .8, .84, a, w]); }, HUE = Object.fromEntries([K.hot, K.lamp, K.fire, K.scr, K.go, K.pk].map(c => [c, lin(c)])), flame = (x, y, z, s, c, a = 1) => { if (s > .02 && a > .01 && fire.length < FN) { const q = HUE[c]; fire.push([x, y, z, s, q[0] * a, q[1] * a, q[2] * a, a, 0]); } };
    const h1 = n => { const a = sin(n * 127.1) * 43758.5453; return a - Math.floor(a); };
    const scatter = t => {
      mist.length = fire.length = 0; for (const k of KINDS) loose[k].length = 0;
      for (const [k, x] of [122, 134].entries()) for (let i = 0; i < 16; i++) { const a = mod(t * .1 + i / 16 + k * .03, 1), n = i + k * 31; puff(x + a * 17 + sin(n + t * .4) * a * 3, 49 + a * 30, -13 + (h1(n) - .5) * 6 * a, 2.4 + a * 6.5, .5 * (1 - a) * ss(0, .1, a)); }
      for (const [x, y, z, v] of cloudAt) for (let i = 0; i < 9; i++) puff(mod(x + t * v + 260, 540) - 260 + (i - 4) * 4.4, y + sin(i * 2.4) * 1.8, z + cos(i * 3.1) * 3, 7.5 - Math.abs(i - 4) * 1.1, .5);
      for (let i = 0; i < 46; i++) { const a = mod(t * 1.1 + i / 46, 1); flame(agri.x + (h1(i) - .5) * 9 * a, agri.y - a * 19, agri.z + (h1(i + 9) - .5) * 11 * a, .42, K.scr, .55); }
      for (let i = 0; i < 12; i++) { const a = mod(t * .3 + i / 12, 1); flame(-22 + sin(i * 3 + t) * 1.6 * a, 18.6 + a * 15, 38 + cos(i * 5) * 1.6 * a, 1.1 * (1 - a) + .3, K.go, .7 * (1 - a)); }
      // light running along the lines to the vault, and sparks rising inside it
      WIRES.forEach(([a, b, c], n) => { const l = Math.abs(b[1] - a[1]), k = Math.abs(c[0] - b[0]); for (let i = 0; i < 2; i++) { const d = mod(t * 9 + i * (l + k) / 2 + n * 5, l + k); for (let j = 0; j < 5; j++) { const e = d - j * .9; if (e < 0) continue; const [x, z] = e < l ? [a[0], mix(a[1], b[1], e / l)] : [mix(b[0], c[0], (e - l) / k), b[1]]; flame(x, .9, z, .72 - j * .1, K.hot, .8 - j * .14); } } });
      for (let i = 0; i < 26; i++) { const a = mod(t * .13 + h1(i), 1), g = h1(i + 5) * 2 * PI + t * .2, d = 5 + h1(i + 9) * 9; flame(VX + cos(g) * d, 4 + a * 17, VZ + sin(g) * d, .38, i % 3 ? K.lamp : K.scr, sin(a * PI) * .9); }
      { const [x, z] = craneAt(hook(t), t); LP.rod([x, hang(t) + 5, z], [x, 78, z], .16, K.lg, METAL); for (const s of [-5, 5]) LP.rod([x + cos(swing(t) + .4) * s, hang(t) + 2.2, z - sin(swing(t) + .4) * s], [x, hang(t) + 5, z], .13, K.lg, METAL); }
      { const x = rocket.x, y = rocket.y, z = rocket.z, h = lift(), on = ss(4.12, 4.35, T); if (on < .6) for (let i = 0; i < 10; i++) { const a = mod(t * .25 + i / 10, 1); puff(-19 + a * 13, 7 + a * 6, -67 + h1(i) * 5, 1.2 + a * 3.4, .42 * (1 - a) * (1 - on)); }
        if (on > 0) { const f = on * (.92 + .08 * sin(t * 41)); for (let i = 0; i < 26; i++) { const k = i / 25; flame(x + sin(t * 30 + i) * .25 * k, y + 1.4 - k * 25, z, mix(4.4, .9, k) * f, k < .3 ? K.hot : k < .6 ? K.lamp : K.fire, .8 - k * .5); }
          for (let i = 0; i < 50; i++) { const a = mod(t * 1.9 + h1(i), 1), r = 2 + a * 5; flame(x + (h1(i + 40) - .5) * r, y - 4 - a * 34, z + (h1(i + 80) - .5) * r, .5 * (1 - a) + .12, K.fire, on); }
          const p = on * Math.max(0, 1 - h / 130); shine(movingLights, x, z, 62, 62, 0, K.fire, 3.4 * p * f); shine(movingLights, x, z, 24, 24, 0, K.hot, 3 * p * f);
          for (let i = 0; i < 210; i++) { const a = mod(t * .16 + h1(i), 1), an = h1(i + 7) * 2 * PI, r = 4 + Math.pow(a, .6) * 44; puff(-25 + cos(an) * r, 3 + h1(i + 3) * 9 * a + a * 5, -73 + sin(an) * r, (2.6 + h1(i + 5) * 4.4) * (.5 + a), .62 * ss(0, .1, a) * (1 - a * a) * on, 1.3 * (1 - a) * (1 - a) * p); } } }
    };

    await rest();
    // ---------- shaders
    const COM = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
`, FULL = COM + `out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
    const SEE = `uniform vec3 r,u,b,fo;uniform vec4 pj;uniform float zr;vec4 see(vec3 p){vec3 q=p-fo;return vec4(dot(r,q)*pj.x+pj.z,dot(u,q)*pj.y+pj.w,-dot(b,q)/zr,1.);}
`;
    const VS = COM + `layout(location=0)in vec3 c;layout(location=1)in vec3 n;layout(location=2)in vec3 iP;layout(location=3)in vec3 iH;layout(location=4)in vec4 iQ;layout(location=5)in vec4 iE;layout(location=6)in float iD;layout(location=7)in uvec4 iC;
uniform sampler2D Mv;out vec3 P,N,O,No;flat out vec3 Hs,Cc;flat out vec4 Ex;flat out int Mt;flat out float Id;` + SEE + `
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){Mt=int(iC.a);Cc=vec3(iC.rgb)/255.;Ex=iE;Hs=iH;Id=iD;float e=min(iE.x,min(iH.x,min(iH.y,iH.z)));
vec3 v=e>0.?c*(iH-e)+n*e:c*iH,m=e>0.?n:normalize(n/iH);O=v;No=m;v.xz*=mix(1.,iE.y,c.y*.5+.5);
vec4 a=vec4(0.,0.,0.,1.),w=vec4(0.);if(iD>.5){int i=int(iD+.5);a=texelFetch(Mv,ivec2(0,i),0);w=texelFetch(Mv,ivec2(1,i),0);}
if(Mt==${CLOTH}||Mt==${PRINT}){float g=iE.z*sin(w.z)*w.w;v.y-=iH.y;v.xy=vec2(v.x*cos(g)-v.y*sin(g),v.x*sin(g)+v.y*cos(g));m.xy=vec2(m.x*cos(g)-m.y*sin(g),m.x*sin(g)+m.y*cos(g));v.y+=iH.y;}
v=qr(iQ,v)+iP;m=qr(iQ,m);
if(iD>.5){float cy=cos(w.x),sy=sin(w.x),cs=cos(w.y),sn=sin(w.y);mat3 R=mat3(cy*cs,sn,-sy*cs,-cy*sn,cs,sy*sn,sy,0.,cy);v=R*(v*a.w)+a.xyz;m=R*m;}
P=v;N=m;gl_Position=a.w<=0.?vec4(2.,2.,2.,1.):see(v);}`;
    const NONE = COM + `void main(){}`;

    // fine surface grain, painted once: soft clouds, grain, brushed lines, weave
    const GRAIN = COM + `in vec2 uv;out vec4 o;float vn(vec2 u,vec2 per){vec2 p=u*per,i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(mod(i,per)),hh(mod(i+vec2(1,0),per)),f.x),mix(hh(mod(i+vec2(0,1),per)),hh(mod(i+1.,per)),f.x),f.y);}
float fb(vec2 u,vec2 per){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(u,per);a*=.5;per*=2.;}return s/.97;}
void main(){float w=sin(uv.x*6.28318*64.)*sin(uv.y*6.28318*64.);o=vec4(fb(uv,vec2(6.)),vn(uv,vec2(150.))*.55+vn(uv,vec2(75.))*.45,vn(uv,vec2(6.,170.))*.6+vn(uv,vec2(14.,90.))*.4,.5+.5*w);}`;

    const FS = COM + `in vec3 P,N,O,No;flat in vec3 Hs,Cc;flat in vec4 Ex;flat in int Mt;flat in float Id;out vec4 o;
uniform vec3 b,lr,lu,L;uniform vec4 c0,c1;uniform sampler2DShadow S0,S1;uniform sampler2D G,Lt,Wd;uniform float t,sun,lamp;uniform vec2 tx;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float tap(sampler2DShadow S,vec4 c,vec3 p,float e){vec3 q=p-c.xyz;vec3 s=vec3(dot(q,lr)*c.w,dot(q,lu)*c.w,-dot(q,L)/500.)*.5+.5;if(any(lessThan(s,vec3(.001)))||any(greaterThan(s,vec3(.999))))return 1.;s.z-=.0004;vec2 d=vec2(e,e*.4);
return(texture(S,s)*2.+texture(S,s+vec3(d,0.))+texture(S,s-vec3(d,0.))+texture(S,s+vec3(-d.y,d.x,0.))+texture(S,s+vec3(d.y,-d.x,0.)))/6.;}
vec3 sky(vec3 r,float ro){return mix(vec3(.16,.10,.10),mix(vec3(.62,.40,.34),vec3(.16,.25,.52),smoothstep(.0,.6,r.y)),smoothstep(-.12-ro*.5,.12+ro*.5,r.y));}
float win(vec2 f,vec2 lo,vec2 hi){vec2 w=fwidth(f)*.75+.001,q=smoothstep(lo-w,lo+w,f)*(1.-smoothstep(hi-w,hi+w,f));return q.x*q.y;}
float line(float x,float w){float f=fwidth(x),d=abs(fract(x-.5)-.5);return(1.-smoothstep(w,w+f*1.5,d))*clamp(1.2-f*1.6,0.,1.);}
void main(){vec3 n=normalize(N),an=abs(No),v=b;if(!gl_FrontFacing&&dot(n,v)<0.)n=-n;
vec2 q=an.y>an.x&&an.y>an.z?O.xz:an.x>an.z?O.zy:O.xy;vec3 T=an.y>an.x&&an.y>an.z?vec3(1,0,0):an.x>an.z?vec3(0,0,1):vec3(1,0,0);
vec3 base=lin(Cc);float ro=.5,me=0.,wrap=0.,glow=0.,bump=.05;vec3 em=vec3(0.);vec4 g=texture(G,q/26.+Id*.37),g2=texture(G,q/9.);float gr=g2.g-.5,cl=g.r-.5;bool side=an.y<.6;vec2 dq=vec2(dFdx(q.x),dFdy(q.x));
if(Mt==${PAINT}){base*=1.+gr*.26+cl*.24;ro=.42+gr*.15;}
else if(Mt==${METAL}){base*=.92+(g2.b-.5)*.42;ro=.30+g2.b*.12;me=.55;}
else if(Mt==${WOOD}){vec2 k=Hs.x>Hs.z||side&&an.z>an.x?q:q.yx;float pl=floor(k.y/1.3),f=texture(G,vec2(k.x/22.+pl*.31,k.y/7.)).b;base*=.72+f*.55+(hh(vec2(pl,3.))-.5)*.16;base*=1.-.35*line(k.y/1.3,.05);ro=.6;}
else if(Mt==${CLOTH}){float w=texture(G,q/14.).a;base*=.9+w*.2+cl*.16;if(Ex.w>0.)base=mix(base,vec3(.85),step(.5,fract(O.x/Ex.w))*step(.01,Ex.w));ro=.9;wrap=.25;}
else if(Mt==${GLASS}){ro=.08;base*=.5;me=.1;}
else if(Mt==${LEAF}){float f=texture(G,(P.xz+P.y*.7)/11.).g,f2=texture(G,(P.xy-P.z*.6)/5.).g;base*=.55+f*.5+f2*.45;base=mix(base,base*vec3(1.35,1.15,.6),smoothstep(-.4,1.,n.y)*.5);n=normalize(n+(vec3(f,f2,texture(G,P.zy/7.).g)-.5)*1.1);ro=.7;wrap=.3;}
else if(Mt==${STONE}){float s=texture(G,q/6.+.3).g;base*=.93+(s-.5)*.5+cl*.42;if(Hs.x>20.&&!side&&Cc.g>Cc.r+.06){float w=texture(G,P.xz/9.).g,w2=texture(G,P.xz/38.).r;base*=.62+w*.45+w2*.5;ro=.95;}else if(Hs.x>20.&&!side){vec2 k=P.xz/5.2;float j=max(line(k.x,.012),line(k.y,.012));base*=(1.-.34*j)*(.93+.14*hh(floor(k)));}if(side&&Hs.y>1.)base*=1.-.16*line(O.y/1.6,.06);ro=.75;}
else if(Mt==${BRICK}){vec2 k=q/vec2(1.5,.6);k.x+=.5*mod(floor(k.y),2.);base*=.8+.4*hh(floor(k));base=mix(base,vec3(.42,.38,.34),max(line(k.x,.05),line(k.y,.09))*.8);ro=.85;}
else if(Mt==${SOIL}){float s=texture(G,P.xz/5.).g,s2=texture(G,P.xz/17.).r;base*=.45+s*.7+s2*.5;ro=.95;n=normalize(n+vec3(s-.5,0.,s2-.5)*.8);}
else if(Mt==${RIB}){float k=(side?(an.z>an.x?O.x:O.z):O.x)/max(Ex.w,.3),w=clamp(1.3-fwidth(k)*1.8,0.,1.);float cw=cos(k*6.2832);n=normalize(n+T*sin(k*6.2832)*.55*w);base*=(.95+gr*.12)*(1.-.22*w*(.5-.5*cw));ro=.42;me=.25;}
else if(Mt==${BANDS}){vec3 c2=Ex.z<1.?lin(vec3(.80,.15,.13)):Ex.z<11.5?lin(vec3(.94,.33,.12)):vec3(.82);float k=(Hs.z<1.&&Ex.z>11.5?O.x+O.y:Ex.z>1.&&Ex.z<11.5?O.x+O.z*.4:O.y)/Ex.w,f=fwidth(k),w=abs(fract(k*.5)-.5)*2.;base=mix(base,c2,smoothstep(.5-f,.5+f,w));base*=1.+gr*.14+cl*.15;ro=.45;}
else if(Mt==${SOLAR}){vec2 k=q/max(Ex.w,.5);float l=max(line(k.x,.012),line(k.y,.012)),fi=line(k.y*4.,.02)*.3;base=mix(lin(vec3(.05,.12,.34))*(.8+.5*hh(floor(k))),vec3(.30,.38,.52),max(l,fi)*.6);ro=.16;me=.2;}
else if(Mt==${PRINT}){vec3 c2=Ex.w<1.?vec3(.86,.80,.68):Ex.w<2.?lin(vec3(.98,.72,.16)):Ex.w<3.?lin(vec3(.10,.23,.55)):lin(vec3(.80,.16,.16));vec2 k=O.zy;float y=O.y+Hs.y,bo=win(vec2(y*.1),vec2(.05),vec2(.18));vec2 f=fract(k*.55+vec2(.5*mod(floor(k.y*.55),2.),0.))-.5;float a=atan(f.y,f.x),d=length(f)/(.24+.09*cos(a*4.));float w=fwidth(d);float m=1.-smoothstep(1.-w,1.+w,d);m=max(m*step(2.1,y),max(line(y/2.,.06)*step(y,3.),bo*step(.35,fract(k.x*.8))));base=mix(base,c2,m*.9);base*=.88+texture(G,q/14.).a*.24;n=normalize(n+vec3(0.,0.,sin(O.z*1.5+O.y*.12+Id)*.42));wrap=.35;ro=.9;}
else if(Mt==${FACADE}){bool on=Cc.r>.95&&Cc.g>.7&&Cc.b<.5;if(on)base=vec3(.05,.045,.05);else base*=1.+gr*.2+cl*.25;ro=.6;
if(side){float ax=an.x>an.z?O.z:O.x,hx=an.x>an.z?Hs.z:Hs.x,nc=max(1.,floor(2.*hx/Ex.w+.5)),nr=max(1.,floor(2.*Hs.y/max(Ex.z,1.)+.5));vec2 k=vec2((ax+hx)/(2.*hx)*nc,(O.y+Hs.y)/(2.*Hs.y)*nr),f=fract(k),id=floor(k);float R=hh(id+vec2(an.x>an.z?7.:0.,Hs.y+Hs.x*3.)),sm=nr>5.?1.:0.,m=on?win(f,vec2(.06,.12),vec2(.94,.88)):win(f,mix(vec2(.24,.32),vec2(.09,.16),sm),mix(vec2(.76,.78),vec2(.91,.84),sm)),fr=on?0.:win(f,mix(vec2(.18,.26),vec2(.05,.11),sm),mix(vec2(.82,.84),vec2(.95,.89),sm));
base=mix(base,base*.45,fr);float up=on?1.:step(.42,R);vec3 wc=mix(vec3(1.,.44,.10),mix(vec3(1.,.64,.24),vec3(.42,.75,1.),step(.86,R)),fract(R*7.));vec3 rf=sky(reflect(-v,n),.05);em=m*mix(rf*.22+.012,wc*(1.05+.55*fract(R*13.))*(.72+.5*(1.-f.y))*lamp,up);glow=m*up*.6*lamp;base*=1.-m;}}
else if(Mt==${SIGN}){base*=.55;ro=.3;if(No.z>.6){vec2 s=vec2(.5+O.x/Hs.y*.078125,(Ex.w+.5-O.y/Hs.y*.5)/8.);float a=texture(Wd,s).r;em=(vec3(1.,.93,.80)*1.9*a+lin(Cc)*.75)*lamp;glow=max(a*.6,.22)*lamp;base*=1.-a;}else{em=lin(Cc)*.5*lamp;glow=.15;}}
else if(Mt==${GLOW}){em=base*(1.4+.7*max(dot(n,v),0.))*mix(.12,1.,lamp)+base.g*vec3(.06);glow=lamp*.8;base*=.2;}
else if(Mt==${ROAD}){vec2 p=P.xz;float s=texture(G,p/5.).g,s2=texture(G,p/40.).r;base*=.8+(s-.5)*.5+(s2-.5)*.6;ro=.42+s*.2;bool vx=Hs.x>Hs.z;float al=vx?P.x:P.z,ac=vx?P.z+27.:P.x-100.,k=0.;vec3 tr=vec3(0.);
for(int i=0;i<4;i++){float d=float(i),ln=ac-(d<2.?-4.4:4.4)-(mod(d,2.)-.5)*3.2,sg=(d<2.)==vx?1.:-1.;float w=fract((al*sg-t*(26.+d*5.))/190.+d*.29);k=exp(-ln*ln*9.)*pow(w,5.)*(1.-smoothstep(.985,1.,w));tr+=k*(sg>0.?vec3(1.,.72,.36):vec3(1.,.13,.06));}if(n.y>.5){em=tr*1.1*lamp;glow=clamp(max(tr.r,tr.g),0.,1.)*.75*lamp;}}
else if(Mt==${GROUND}){vec2 p=P.xz;float s=texture(G,p/7.).g,s2=texture(G,p/70.).r;base*=.84+(s-.5)*.34+(s2-.5)*.7;ro=.36+s*.16;
float h=sin(p.x*.021+sin(p.y*.017)*1.4)+sin(p.y*.026-p.x*.009+1.3)+.5*sin(p.x*.045+p.y*.031);float l=line(h*3.,.012);base+=vec3(.05,.08,.17)*l*.20;
float rz=(p.y-172.2)/20.5;if(abs(rz)<1.){float s=rz*6.5+.9*sin(p.x*.022+rz*1.3)+.35*sin(p.x*.05-t*.25+rz*3.),i=floor(s+.5),f=line(s,.05+.05*sin(p.x*.03+i)),pu=pow(.5+.5*sin(p.x*.045+i*2.1-t*(.7+.13*i)),3.);base=mix(lin(vec3(.05,.17,.42)),lin(vec3(.09,.36,.66)),.5+.5*sin(s*3.14));n=normalize(n+vec3(.0,0.,cos(s*6.283)*.10)+vec3(texture(G,p/12.+vec2(t*.02,0.)).r-.5)*.12);ro=.12;em=vec3(.16,.62,1.)*f*(.12+pu*1.1)*mix(.4,1.,lamp);glow=f*pu*.6*lamp;}}
vec3 Pn=P+normalize(N)*.16;float nl=dot(n,L),s=min(tap(S0,c0,Pn,tx.x),tap(S1,c1,Pn,tx.y));float d=max((nl+wrap)/(1.+wrap),0.)*smoothstep(-.02,.12,dot(normalize(N),L)+wrap*.6);
vec3 key=vec3(1.,.80,.58)*2.75*sun*s,amb=mix(vec3(.19,.13,.16),vec3(.20,.28,.58),n.y*.5+.5)*mix(.25,1.,sun)*(1.+.25*max(n.x,0.));
vec3 pl=texture(Lt,(P.xz-10.)/560.+.5).rgb*6.4*lamp;float hi=max(P.y-.5,0.);pl*=mix(exp(-hi*.05),exp(-hi*.13),step(.5,n.y));
vec3 F0=mix(vec3(.04),base,me),H=normalize(L+v);float nv=max(dot(n,v),.03),fr=pow(1.-nv,5.);vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*fr;float a=max(ro*ro,.012),a2=a*a,nh=max(dot(n,H),0.),dd=nh*nh*(a2-1.)+1.;
vec3 c=base*(1.-me*.7)*(key*d+amb+pl*1.5);c+=key*max(nl,0.)*F*min(a2/(3.1416*dd*dd),9.)*.3;c+=sky(reflect(-v,n),ro)*F*(1.-ro*.8)*mix(.3,1.1,sun);c+=pl*F*(1.-ro)*2.2;
c+=vec3(.30,.42,.8)*base*pow(1.-nv,3.)*.5*sun;c+=em;
if(Mt==${GROUND}){float far=smoothstep(170.,330.,length((P.xz-vec2(10.,10.))*vec2(.9,1.)));c*=1.-far*.85;}
c*=1.12;c=c*(1.+c*.16)/(1.+c*.66);o=vec4(pow(max(c,0.),vec3(1./2.2)),clamp(glow,0.,1.));}`;

    // soft smoke and light sparks
    const VP = COM + `layout(location=0)in vec4 a;layout(location=1)in vec4 c;layout(location=2)in float w;out vec2 q;out vec4 C;out float W;` + SEE + `void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;C=c;W=w;gl_Position=see(a.xyz+(r*q.x+u*q.y)*a.w*1.35+b*a.w*.6);}`;
    const FP = COM + `in vec2 q;in vec4 C;in float W;out vec4 o;uniform float hot;uniform vec3 b,r,u,L;uniform float sun,lamp;uniform sampler2D G;void main(){float d=dot(q,q);if(d>1.)discard;float e=1.-d;
if(hot>.5){float k=e*e;o=vec4(pow(C.rgb,vec3(.4545))*k*C.a,k*C.a*.9);return;}
vec3 n=normalize(r*q.x+u*q.y+b*sqrt(e));float f=texture(G,q*.11+C.a).r;float a=C.a*smoothstep(0.,.75,e)*(.65+.7*f);vec3 k=C.rgb*(vec3(1.,.80,.62)*max(dot(n,L)*.6+.4,0.)*1.1*sun+vec3(.22,.28,.46)*mix(.3,1.,sun)*(.6+.4*n.y))+vec3(1.,.42,.12)*W*(.75-.5*n.y);k=k/(1.+k*.45);o=vec4(pow(k,vec3(.4545))*a,a);}`;
    const VL = COM + `layout(location=0)in vec4 a;layout(location=1)in vec4 c;out vec2 q;out vec3 C;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;C=c.yzw;float s=sin(c.x),k=cos(c.x);vec2 p=a.xy+vec2(k,s)*q.x*a.z+vec2(-s,k)*q.y*a.w;gl_Position=vec4((p-10.)/280.,0.,1.);}`;
    const FL = COM + `in vec2 q;in vec3 C;out vec4 o;void main(){float e=max(1.-dot(q,q),0.);o=vec4(C*e*e*.25,1.);}`;

    // contact shading from the depth of the picture, at half size; then the glow; then everything together
    const FA = COM + `uniform sampler2D Z;uniform vec4 pj;uniform vec2 sz;out vec4 o;vec3 at(ivec2 i){i=clamp(i,ivec2(0),ivec2(sz)-1);return vec3(((vec2(i)+.5)/sz*2.-1.)/pj.xy,-(texelFetch(Z,i,0).r*2.-1.)*900.);}
void main(){ivec2 i=ivec2(gl_FragCoord.xy)*2;vec3 p=at(i),a=at(i+ivec2(1,0))-p,b=p-at(i-ivec2(1,0)),c=at(i+ivec2(0,1))-p,d=p-at(i-ivec2(0,1)),n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
float s=0.,an=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.28318,px=pj.x*sz.x*.5;const int K=${phone ? 6 : 9};for(int k=0;k<K;k++){float t=(float(k)+.5)/float(K),q=an+float(k)*2.39996;vec3 v=at(i+ivec2(vec2(cos(q),sin(q))*max(t*t*6.5*px,1.5+t*3.)))-p;float vv=dot(v,v);s+=max(dot(v,n)-.12,0.)/(vv+.5)*smoothstep(50.,8.,vv)*1.9;}
o=vec4(clamp(1.-s*1.15/float(K),0.,1.),0.,0.,1.);}`;
    const FB = COM + `uniform sampler2D A,Z;out vec4 o;void main(){ivec2 i=ivec2(gl_FragCoord.xy),m=textureSize(A,0)-1,mz=textureSize(Z,0)-1;float d=texelFetch(Z,min(i*2,mz),0).r,s=0.,t=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){ivec2 j=clamp(i+ivec2(x,y),ivec2(0),m);float w=max(0.,1.-abs(texelFetch(Z,min(j*2,mz),0).r-d)*700.)+1e-3;s+=texelFetch(A,j,0).r*w;t+=w;}o=vec4(s/t);}`;
    const FD = COM + `in vec2 uv;uniform sampler2D A;uniform float k;out vec4 o;void main(){vec2 e=.5/vec2(textureSize(A,0));vec4 s=texture(A,uv+e*vec2(1.5,.6)*1.2)+texture(A,uv+e*vec2(-.6,1.5)*1.2)+texture(A,uv-e*vec2(1.5,.6)*1.2)+texture(A,uv-e*vec2(-.6,1.5)*1.2);s*=.25;o=k>.5?vec4(s.rgb*s.a,1.):s;}`;
    const FU = COM + `in vec2 uv;uniform sampler2D A;out vec4 o;void main(){vec2 e=1./vec2(textureSize(A,0));vec3 s=texture(A,uv).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 d=vec2(cos(a),sin(a));s+=texture(A,uv+d*e).rgb*2.+texture(A,uv+vec2(d.x-d.y,d.x+d.y)*e).rgb;}o=vec4(s/16.*.86,1.);}`;
    const FC = COM + `in vec2 uv;uniform sampler2D A,B,Ao;uniform vec4 b0,b1;uniform vec4 rs;out vec4 o;float soft(vec2 p,vec4 b){float d=length(max(abs(p-b.xy)-b.zw,0.))/rs.w;return 1.-smoothstep(.08,1.,d);}void main(){vec4 c=texture(A,uv);vec3 g=texture(B,uv).rgb;float ao=texture(Ao,uv).r;c.rgb*=mix(mix(vec3(.30,.27,.36),vec3(1.),ao),vec3(1.),c.a*.85);g=1.-exp(-g*1.15);c.rgb=1.-(1.-c.rgb)*(1.-g);
vec2 w=vec2(uv.x,1.-uv.y)*rs.xy;float veil=rs.z*(1.-(1.-soft(w,b0))*(1.-soft(w,b1)));vec2 e=uv-.5;c.rgb*=1.-dot(e,e)*.55;c.rgb=mix(c.rgb,vec3(.988,.982,.972),veil);o=vec4(c.rgb+(hh(gl_FragCoord.xy)-.5)/255.,1.);}`;

    const par = gl.getExtension('KHR_parallel_shader_compile'), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const make = (v, f) => { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); p.parts = [a, b]; return p; };
    const good = p => gl.getProgramParameter(p, gl.LINK_STATUS) || (p.parts.forEach(x => console.error(gl.getShaderInfoLog(x))), false);
    const G = { main: make(VS, FS), depth: make(VS, NONE), grain: make(FULL, GRAIN), part: make(VP, FP), light: make(VL, FL), ao: make(FULL, FA), soft: make(FULL, FB), down: make(FULL, FD), up: make(FULL, FU), out: make(FULL, FC) }, all = Object.values(G);
    const begin = async () => {
      if (gl.isContextLost() || !all.every(good)) return fail();
      for (const p of all) { p.u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; p.u[n] = gl.getUniformLocation(p, n); } }
      const float = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')), HDR = float ? gl.RGBA16F : gl.RGBA8;
      // ---------- meshes and their instances
      const STR = 64, geo = {}; for (const k of KINDS) { const s = SHAPES[k], vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(s.V), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(s.I), gl.STATIC_DRAW); geo[k] = { vb, ib, n: s.I.length }; }
      const pack = a => { const f = new Float32Array(a), z = new Uint32Array(f.buffer); for (let i = 15; i < a.length; i += 16) z[i] = a[i]; return f; };
      const vao = k => { const a = gl.createVertexArray(), b = gl.createBuffer(), g = geo[k]; gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }); gl.bindBuffer(gl.ARRAY_BUFFER, b); [[2, 3, 0], [3, 3, 12], [4, 4, 24], [5, 4, 40], [6, 1, 56]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, STR, o); gl.vertexAttribDivisor(l, 1); }); gl.enableVertexAttribArray(7); gl.vertexAttribIPointer(7, 4, gl.UNSIGNED_BYTE, STR, 60); gl.vertexAttribDivisor(7, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); return { a, b, n: 0, c: g.n }; };
      const send = (g, use) => { const l = []; for (const k of KINDS) { if (!g[k].length) continue; const q = vao(k); q.d = pack(g[k]); gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.bufferData(gl.ARRAY_BUFFER, q.d, use); q.n = q.all = g[k].length / 16; l.push(q); g[k].length = 0; } return l; };
      const fixed = send(still, gl.DYNAMIC_DRAW); await rest(); const moving = send(lively, gl.STATIC_DRAW); await rest(); const loosely = Object.fromEntries(KINDS.map(k => [k, vao(k)]));
      const show = l => { for (const q of l) if (q.n) { gl.bindVertexArray(q.a); gl.drawElementsInstanced(gl.TRIANGLES, q.c, gl.UNSIGNED_SHORT, 0, q.n); } };
      const quads = (n, at) => { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; const st = at.reduce((s, v) => s + v, 0) * 4; at.forEach((v, l) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, v, gl.FLOAT, false, st, o); gl.vertexAttribDivisor(l, 1); o += v * 4; }); gl.bufferData(gl.ARRAY_BUFFER, n * st, gl.DYNAMIC_DRAW); return { a, b, f: st / 4, d: new Float32Array(n * st / 4) }; };
      const lights = quads(400, [4, 4]), mists = quads(PN, [4, 4, 1]), fires = quads(FN, [4, 4, 1]), empty = gl.createVertexArray();

      // of what stands still, send only what is in view (with a margin, so it is redone only when the camera has moved)
      let seen = null; const cull = (r, u, fo, pj, M) => {
        const now = [...r, ...u, ...fo.map(v => v / 100), ...pj]; if (seen && now.every((v, i) => Math.abs(v - seen[i]) < .02)) return; seen = now;
        for (const q of fixed) { const d = q.d; let n = 0; q.o ||= new Float32Array(d.length); q.w ||= new Uint32Array(q.o.buffer); q.z ||= new Uint32Array(d.buffer);
          for (let i = 0; i < d.length; i += 16) { const x = d[i] - fo[0], y = d[i + 1] - fo[1], z = d[i + 2] - fo[2], e = d[i + 3] + d[i + 4] + d[i + 5] + M; if (Math.abs((r[0] * x + r[2] * z) * pj[0] + pj[2]) > 1 + e * pj[0] || Math.abs((u[0] * x + u[1] * y + u[2] * z) * pj[1] + pj[3]) > 1 + e * pj[1]) continue; for (let j = 0; j < 16; j++) q.w[n + j] = q.z[i + j]; n += 16; }
          q.n = n / 16; gl.bindBuffer(gl.ARRAY_BUFFER, q.b); if (n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, q.o, 0, n); }
      };

      // ---------- textures and picture buffers
      const unitOf = { Mv: 0, S0: 1, S1: 2, G: 3, Lt: 4, Wd: 5, A: 6, B: 7, Ao: 8, Z: 9 }, bind = (n, t) => { gl.activeTexture(gl.TEXTURE0 + unitOf[n]); gl.bindTexture(gl.TEXTURE_2D, t); };
      for (const p of all) { gl.useProgram(p); for (const n in unitOf) if (p.u[n]) gl.uniform1i(p.u[n], unitOf[n]); }
      const tex = (w, h, f, min = gl.LINEAR, mips = 1) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mips, f, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, min === gl.NEAREST ? min : gl.LINEAR); if (mips < 2) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); } t.w = w; t.h = h; return t; };
      const target = (c, d) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); return { f, w: (c || d).w, h: (c || d).h, c, d }; };
      const on2 = q => { gl.bindFramebuffer(gl.FRAMEBUFFER, q ? q.f : null); gl.viewport(0, 0, q ? q.w : cv.width, q ? q.h : cv.height); }, full = () => { gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      const mv = tex(2, movers.length, gl.RGBA32F, gl.NEAREST), md = new Float32Array(movers.length * 8);
      const shadow = n => { const t = tex(n, n, gl.DEPTH_COMPONENT24); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); return target(null, t); };
      const s0 = shadow(Math.min(phone ? 2048 : 4096, gl.getParameter(gl.MAX_TEXTURE_SIZE))), s1 = shadow(phone ? 1024 : 2048), pools = target(tex(512, 512, HDR));
      const grain = target(tex(1024, 1024, gl.RGBA8, gl.LINEAR_MIPMAP_LINEAR, 11)); on2(grain); gl.useProgram(G.grain); full(); bind('G', grain.c); gl.generateMipmap(gl.TEXTURE_2D);
      { const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
      const wd = tex(1024, 1024, gl.RGBA8, gl.LINEAR_MIPMAP_LINEAR, 11), letters = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 1024; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; WORDS.forEach((w, i) => { g.font = '700 82px "DM Sans",Arial,sans-serif'; g.fillText(w, 512, i * 128 + 69, w.length > 8 ? 700 : 400); }); bind('Wd', wd); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); };
      letters();

      // ---------- the sun: low and warm from the left, so every edge throws a clear shadow
      const L = unit([-.50, .80, .58]), lr = unit([L[2], 0, -L[0]]), lu = [L[1] * lr[2] - L[2] * lr[1], L[2] * lr[0] - L[0] * lr[2], L[0] * lr[1] - L[1] * lr[0]];
      const view = (p, r, u, b, fo, pj, zr) => { gl.useProgram(p); const q = p.u; gl.uniform3fv(q.r, r); gl.uniform3fv(q.u, u); gl.uniform3fv(q.b, b); gl.uniform3fv(q.fo, fo); gl.uniform4fv(q.pj, pj); gl.uniform1f(q.zr, zr); return q; };
      const cast = (s, c, h, ...lists) => { on2(s); gl.clear(gl.DEPTH_BUFFER_BIT); view(G.depth, lr, lu, L, c, [1 / h, 1 / h, 0, 0], 500); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); lists.forEach(show); gl.disable(gl.POLYGON_OFFSET_FILL); };
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); bind('Mv', mv);
      const C0 = [16, 10, 14], H0 = 270; cast(s0, C0, H0, fixed);

      // camera stops: where it looks (x, height, z), how close, and where that point sits on a wide screen and on a phone (0-1 from the top left)
      const CAM = [[6, 8, 4, 1, .665, .55, .5, .70], [38, 10, 17, 1.8, .70, .55, .5, .62], [124, 8, 42, 1.55, .69, .55, .56, .60], [48, 34, -74, 1.55, .70, .56, .5, .62], [-14, 42, -62, 1.18, .67, .56, .5, .62]];
      let W = 1, H = 1, ql = 1, tall = false, enter = calm ? 9 : 0, on = false, raf = 0, last = 0, mean = .016, slow = 0, was = 0, stay = false, B = null;
      const buffers = () => {
        if (B) { for (const q of [B.pic, B.ao, B.as, ...B.gl]) { gl.deleteFramebuffer(q.f); if (q.c) gl.deleteTexture(q.c); if (q.d) gl.deleteTexture(q.d); } gl.deleteFramebuffer(B.ms.f); gl.deleteRenderbuffer(B.rc); gl.deleteRenderbuffer(B.rd); }
        const w = cv.width, h = cv.height, n = Math.min(phone ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)), rb = f => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h); return r; }, half = k => [Math.max(1, w >> k), Math.max(1, h >> k)];
        const rc = rb(gl.RGBA8), rd = rb(gl.DEPTH_COMPONENT24), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
        B = { rc, rd, ms: { f, w, h }, pic: target(tex(w, h, gl.RGBA8), tex(w, h, gl.DEPTH_COMPONENT24, gl.NEAREST)), ao: target(tex(...half(1), gl.R8)), as: target(tex(...half(1), gl.R8)), gl: [1, 2, 3, 4, 5, 6].map(k => target(tex(...half(k), HDR))) };
      };
      // a white veil lies behind the words only: two soft boxes per camera stop, measured from the text (middle and half size, in px) and run out to the near edge of the screen
      let TEXT = [];
      const measure = () => {
        const o = cv.getBoundingClientRect(), box = (...els) => { const q = els.filter(Boolean).flatMap(e => { const g = document.createRange(); g.selectNodeContents(e); return [...(e.matches('form,a') ? [e.getBoundingClientRect()] : g.getClientRects())]; }).filter(k => k.width), x0 = -W * .2, x1 = tall ? W * 1.2 : Math.max(...q.map(k => k.right)) - o.left, y0 = tall ? -H * .2 : Math.min(...q.map(k => k.top)) - o.top, y1 = Math.max(...q.map(k => k.bottom)) - o.top; return [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2]; };
        const a = hero.querySelectorAll('h1>span'), all = [[box(a[0]), box(a[1], hero.querySelector('.hcopy p'), ...hero.querySelectorAll('.hrow form,.hrow>a'))], ...[...hero.querySelectorAll('.hbeat')].map(e => [box(e.querySelector('h2')), box(e.querySelector('p'))])];
        if (all.length === 5 && all.flat(2).every(isFinite)) TEXT = all;
      };
      const size = () => { W = cv.clientWidth || 1; H = cv.clientHeight || 1; tall = W < 861 && H > W; const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt((phone ? 1.5e6 : 3.6e6) / (W * H))) * ql, w = Math.max(2, Math.round(W * d)), h = Math.max(2, Math.round(H * d)); if (B && w === cv.width && h === cv.height) return; cv.width = w; cv.height = h; buffers(); };
      const goal = q => 1 + [.13, .34, .54, .75].reduce((s, a) => s + clamp((q - a) / .14), 0);

      const draw = t => {
        const at = clamp(T - 1, 0, 4), i = Math.min(3, Math.floor(at)), f = ss(0, 1, at - i), c = CAM[i].map((v, n) => mix(v, CAM[i + 1][n], f)), hop = 1 - .16 * sin(f * PI);
        const px = (tall ? Math.max(W / 150, H / 330) : Math.max(W / 343, H / 214)) * (tall ? 1 + (c[3] - 1) * .55 : c[3]) * hop * (1 + .06 * (1 - ss(0, 2.4, enter)));
        const A = PI / 4 + ptr.x * .05 + sin(t * .11) * .025, E = .6155 - ptr.y * .025, sa = sin(A), ca = cos(A), se = sin(E), ce = cos(E), r = [ca, 0, -sa], b = [ce * sa, se, ce * ca], u = [-se * sa, ce, -se * ca], fo = c.slice(0, 3);
        const ox = (tall ? c[6] : c[4]) * 2 - 1, oy = 1 - (tall ? c[7] : c[5]) * 2, pj = [px * 2 / W, px * 2 / H, ox, oy], k = ss(0, .5, at);
        // the same view backwards: which spot of ground is under a point of the picture
        const under = (x, y) => { const X = (x - ox) / pj[0], Y = (y - oy) / pj[1] + c[1] * ce, D = -Y / se; return [c[0] + ca * X + sa * D, c[2] - sa * X + ca * D]; };
        [ptr.gx, ptr.gz] = under(ptr.mx, ptr.my);
        const bx = TEXT.length ? TEXT[i].map((q, n) => q.map((v, m) => mix(v, TEXT[i + 1][n][m], f))) : null, fl = calm || !bx ? 0 : .92, sun = ss(0, 1.1, enter), lamp = ss(.5, 1.9, enter);

        movingLights.length = 0; movers.forEach((o, n) => { if (!o) return; o.f(t, o); md.set([o.x, o.y, o.z, Math.max(0, o.s), o.yaw, o.spin, o.walk, o.amp], n * 8); }); scatter(t); if (ptr.on > .02) shine(movingLights, ptr.gx, ptr.gz, 30, 30, 0, K.or, 1.1 * ptr.on);
        bind('Mv', mv); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 2, movers.length, gl.RGBA, gl.FLOAT, md);
        const extra = []; for (const n of KINDS) { const a = loose[n], q = loosely[n]; q.n = a.length / 16; if (!q.n) continue; gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.bufferData(gl.ARRAY_BUFFER, pack(a), gl.DYNAMIC_DRAW); extra.push(q); }
        const fill = (q, l) => { const n = Math.min(l.length / q.f, q.d.length / q.f) | 0; q.d.set(l.length > q.d.length ? l.slice(0, q.d.length) : l); gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, q.d, 0, n * q.f); return n; }, spread = (q, n) => { gl.bindVertexArray(q.a); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };

        // light pools, then the shadows of what moves
        gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); on2(pools); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(G.light); spread(lights, fill(lights, fixedLights.concat(movingLights))); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
        const [mx, mz] = under(0, 0), C1 = [mx, 12, mz], H1 = Math.min(270, Math.hypot(W / px, H / px / se) * .5 + 24); cast(s1, C1, H1, moving, extra);

        // the scene
        cull(r, u, fo, pj, 14);
        on2(B.ms); gl.clearColor(.02, .024, .04, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        let q = view(G.main, r, u, b, fo, pj, 900); gl.uniform3fv(q.lr, lr); gl.uniform3fv(q.lu, lu); gl.uniform3fv(q.L, L); gl.uniform4f(q.c0, ...C0, 1 / H0); gl.uniform4f(q.c1, ...C1, 1 / H1); gl.uniform2f(q.tx, 1.1 / s0.w, 1.1 / s1.w); gl.uniform1f(q.t, t); gl.uniform1f(q.sun, sun); gl.uniform1f(q.lamp, lamp);
        bind('S0', s0.d); bind('S1', s1.d); bind('G', grain.c); bind('Lt', pools.c); bind('Wd', wd); show(moving); show(extra); show(fixed);
        gl.enable(gl.BLEND); gl.depthMask(false); q = view(G.part, r, u, b, fo, pj, 900); gl.uniform3fv(q.L, L); gl.uniform1f(q.sun, sun); gl.uniform1f(q.lamp, lamp);
        const deep = p => p[0] * b[0] + p[1] * b[1] + p[2] * b[2]; mist.sort((x, y) => deep(x) - deep(y)); gl.uniform1f(q.hot, 0); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); spread(mists, fill(mists, mist.flat())); gl.uniform1f(q.hot, 1); gl.blendFunc(gl.ONE, gl.ONE); spread(fires, fill(fires, fire.flat()));
        gl.depthMask(true); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, B.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, B.pic.f); gl.blitFramebuffer(0, 0, B.ms.w, B.ms.h, 0, 0, B.ms.w, B.ms.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);

        // contact shading, glow, and the finished picture
        gl.disable(gl.DEPTH_TEST); bind('Z', B.pic.d); on2(B.ao); gl.useProgram(G.ao); gl.uniform4fv(G.ao.u.pj, pj); gl.uniform2f(G.ao.u.sz, B.pic.w, B.pic.h); full(); bind('A', B.ao.c); on2(B.as); gl.useProgram(G.soft); full();
        gl.useProgram(G.down); B.gl.forEach((g, n) => { bind('A', n ? B.gl[n - 1].c : B.pic.c); gl.uniform1f(G.down.u.k, n ? 0 : 1); on2(g); full(); });
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(G.up); for (let n = B.gl.length - 1; n > 0; n--) { bind('A', B.gl[n].c); on2(B.gl[n - 1]); full(); } gl.disable(gl.BLEND);
        on2(null); gl.useProgram(G.out); bind('A', B.pic.c); bind('B', B.gl[0].c); bind('Ao', B.as.c); if (fl) { gl.uniform4fv(G.out.u.b0, bx[0]); gl.uniform4fv(G.out.u.b1, bx[1]); } gl.uniform4f(G.out.u.rs, W, H, fl, clamp(W * .125, 64, 220)); full(); gl.enable(gl.DEPTH_TEST);
      };
      const frame = now => {
        if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt; enter += dt;
        const r = hero.getBoundingClientRect(), g = goal(clamp(-r.top / Math.max(1, r.height - innerHeight))); T = T ? T + (g - T) * (1 - Math.exp(-dt * 6)) : g;
        mean += (dt - mean) * .04; if (++slow > 100 && mean > .0215 && ql > .6 && !stay) { if (was && mean > was * .9) { ql += .14; stay = true; } else { was = mean; ql -= .14; } slow = 0; mean = .016; size(); } // still slow after a moment: draw fewer pixels, unless that does not help
        ptr.x += (ptr.tx - ptr.x) * .05; ptr.y += (ptr.ty - ptr.y) * .05; ptr.on += ((ptr.in ? 1 : 0) - ptr.on) * .1; draw(clock);
      };
      const run = v => { if (v === on) return; on = v; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } };
      ptr.mx = ptr.my = 0; clock = 12;
      cv.addEventListener('webglcontextlost', () => { run(false); fail(); });
      if (calm) { const still = () => { size(); T = 1; draw(12); }; still(); addEventListener('resize', still); } else {
        size(); measure(); document.fonts && document.fonts.ready.then(() => { letters(); measure(); }); new ResizeObserver(() => { size(); measure(); }).observe(cv);
        let vis = false; new IntersectionObserver(l => { vis = l[l.length - 1].isIntersecting; run(vis && !document.hidden); }).observe(hero);
        document.addEventListener('visibilitychange', () => run(vis && !document.hidden));
        if (matchMedia('(hover:hover)').matches) {
          hero.addEventListener('pointermove', m => { const r = cv.getBoundingClientRect(); ptr.mx = ptr.tx = (m.clientX - r.left) / r.width * 2 - 1; ptr.my = ptr.ty = 1 - (m.clientY - r.top) / r.height * 2; ptr.in = true; });
          hero.addEventListener('pointerleave', () => { ptr.tx = ptr.ty = 0; ptr.in = false; });
        }
      }
    };
    const wait = () => par && !gl.isContextLost() && !all.every(p => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) ? setTimeout(wait, 40) : begin().catch(e => { console.error(e); fail(); }); setTimeout(wait, 0);
  })().catch(e => { console.error(e); fail(); });
}
