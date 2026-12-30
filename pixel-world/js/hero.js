/* Home hero: a pixel world of India's businesses, built from small cubes and seen from above at an angle.
   Districts: launch pad and lab, solar and wind, construction, IT park, market street, factory, farm, textiles, food, river.
   Everything runs by itself; the scroll moves the camera: the whole world (start), the market (protect), factory and farm (certify),
   the building site (fund), the rocket launch (expand).
   Plain WebGL2, no library. Models are written as boxes of cubes; people, plants, vehicles and round things use cubes of half the size. Only outer faces are drawn, joined where one colour runs on. Slow devices drop to a lower resolution. */
{
  const hero = document.querySelector('#top.hero'), cv = document.querySelector('#h3d');
  const calm = document.documentElement.classList.contains('calm');
  const gl = cv && cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
  const fail = () => hero && hero.classList.add('no3d');
  if (!gl) fail(); else (async () => {
    // the world is built in short steps, so the page keeps answering while it loads
    let due = performance.now() + 10; const late = () => performance.now() > due, rest = async () => { if (late()) { await new Promise(r => setTimeout(r)); due = performance.now() + 10; } };
    const PI = Math.PI, sin = Math.sin, cos = Math.cos, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
    const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mod = (a, b) => ((a % b) + b) % b;
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];

    // ---------- colours; the ones in LIT glow and take no shading
    const K = { wh: 0xf4f1ea, lg: 0xb9b8b6, gy: 0x77777c, dg: 0x47474d, bk: 0x26262b, or: 0xf2541d, am: 0xffb51f, ye: 0xffd84a, gr: 0x35ad4d, dgr: 0x1f7d3a, li: 0x86cf3f, bl: 0x2f73e0, nv: 0x1d3f96, sk: 0x58b4f0, rd: 0xd92b2b, pk: 0xf0649c, te: 0x17a39a, br: 0x8a5430, tn: 0xd29a5c, s1: 0x9a5f3a, s2: 0xb97a4c, hr: 0x2a1c18, lamp: 0xffe08a, fire: 0xff8a1f, hot: 0xfff2b0, scr: 0x7fe3ff, go: 0x5dff8f };
    const LIT = new Set([K.lamp, K.fire, K.hot, K.scr, K.go]);
    const FONT = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '11111', K: '101101110101101', L: '100100100100111', M: '1000111011101011000110001', N: '10011101101110011001', O: '111101101101111', R: '110101110101101', S: '011100010001110', T: '111010010010010' };

    // ---------- models: a map of cubes
    const key = (x, y, z) => (x + 512) + (z + 512) * 1024 + (y + 8) * 1048576; // room for -512..511, also in half-size cubes
    const cubes = f => {
      const v = new Map(), m = {
        v, put: (x, y, z, c) => c === 0 ? v.delete(key(x, y, z)) : v.set(key(x, y, z), c),
        box: (x, y, z, w, h, d, c) => { for (let j = y; j < y + h; j++) for (let k = z; k < z + d; k++) for (let i = x; i < x + w; i++) m.put(i, j, k, typeof c === 'function' ? c(i - x, j - y, k - z) : c); return m; },
        ball: (x, y, z, r, c, sq = 1) => { const n = Math.ceil(r); for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) for (let i = -n; i <= n; i++) if (i * i + j * j / sq / sq + k * k <= r * r) m.put(x + i, y + j, z + k, typeof c === 'function' ? c(i, j, k) : c); return m; },
        tube: (x, y, z, r, h, c) => { const n = Math.ceil(r); for (let j = 0; j < h; j++) for (let k = -n; k <= n; k++) for (let i = -n; i <= n; i++) if (i * i + k * k <= r * r + .3) m.put(x + i, y + j, z + k, typeof c === 'function' ? c(i, j, k) : c); return m; },
        words: (s, x, y, z, c) => { for (const ch of s) { const g = FONT[ch]; if (!g) { x += 3; continue; } const w = g.length / 5; for (let n = 0; n < g.length; n++) if (g[n] === '1') m.put(x + n % w, y + 4 - Math.floor(n / w), z, c); x += w + 1; } return m; },
        add: (o, x, y, z, turn = 0) => { for (const [q, c] of o.v) { let i = q % 1024 - 512, k = Math.floor(q / 1024) % 1024 - 512; const j = Math.floor(q / 1048576) - 8; for (let n = 0; n < turn; n++) [i, k] = [k, -i - 1]; m.put(i + x, j + y, k + z, c); } return m; }
      };
      f(m); return m;
    };
    const width = s => [...s].reduce((a, ch) => a + (FONT[ch] ? FONT[ch].length / 5 + 1 : 3), -1);
    // fine models use cubes of half the size: same calls, twice the detail; raw() works in the small cubes directly
    const fine = f => {
      const v = new Map(), R2 = x => Math.round(x * 2), m = {
        v, fine: true, raw: (x, y, z, w, h, d, c) => { for (let j = y; j < y + h; j++) for (let k = z; k < z + d; k++) for (let i = x; i < x + w; i++) { const q = typeof c === 'function' ? c(i - x, j - y, k - z) : c; if (q) v.set(key(i, j, k), q); else if (q === 0) v.delete(key(i, j, k)); } return m; },
        box: (x, y, z, w, h, d, c) => m.raw(R2(x), R2(y), R2(z), R2(w), R2(h), R2(d), typeof c === 'function' ? (i, j, k) => c(i >> 1, j >> 1, k >> 1) : c),
        put: (x, y, z, c) => m.box(x, y, z, 1, 1, 1, c),
        ball: (x, y, z, r, c, sq = 1) => { r *= 2; const n = Math.ceil(r), X = R2(x) + 1, Y = R2(y) + 1, Z = R2(z) + 1; for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) for (let i = -n; i <= n; i++) if (i * i + j * j / sq / sq + k * k <= r * r) { const q = typeof c === 'function' ? c(i / 2, j / 2, k / 2) : c; if (q) v.set(key(X + i, Y + j, Z + k), q); } return m; },
        tube: (x, y, z, r, h, c) => { r = r * 2 + .5; const n = Math.ceil(r), X = R2(x) + 1, Y = R2(y), Z = R2(z) + 1; for (let j = 0; j < h * 2; j++) for (let k = -n; k <= n; k++) for (let i = -n; i <= n; i++) if (i * i + k * k <= r * r) v.set(key(X + i, Y + j, Z + k), typeof c === 'function' ? c(i >> 1, j >> 1, k >> 1) : c); return m; }
      };
      f(m);
      for (const q of [...v.keys()]) { const e = d => !v.has(q + d); if ((e(1) || e(-1)) && (e(1024) || e(-1024)) && (e(1048576) || e(-1048576)) && v.has(q + (e(1) ? -1 : 1)) && v.has(q + (e(1024) ? -1024 : 1024)) && m.soft) v.delete(q); }
      return m;
    };
    // outer faces only, neighbours of one colour joined into one piece; `fixed` leaves out the sides the camera never sees
    const faces = function* (m, fixed) {
      const a = [], step = [1, -1, 1048576, -1048576, 1024, -1024], ONE = [[1048576, 1024], [1, 1024], [1, 1048576]], v = m.v, top = m.fine ? 40 : 20;
      for (const d of fixed ? [0, 2, 4] : [0, 1, 2, 3, 4, 5]) {
        const out = step[d], [A, B] = ONE[d >> 1], P = d < 2 ? B : A, S = d < 2 ? A : B, done = new Set(); // P: the direction models are filled in first
        let n = 0; for (const [q, c] of v) {
          if (++n % 400 === 0 && late()) yield;
          if (done.has(q) || v.has(q + out)) continue;
          const ok = t => v.get(t) === c && !v.has(t + out) && !done.has(t); let p = 1, e = 1; while (p < top && ok(q + p * P)) p++;
          grow: while (e < top) { for (let i = 0; i < p; i++) if (!ok(q + e * S + i * P)) break grow; e++; }
          if (p * e > 1) for (let j = 0; j < e; j++) for (let i = 0; i < p; i++) done.add(q + j * S + i * P);
          a.push(q % 1024 - 512, Math.floor(q / 1048576) - 8, Math.floor(q / 1024) % 1024 - 512, d, c, d < 2 ? e : p, d < 2 ? p : e);
        }
      }
      return a;
    };
    const mesh = async (m, fixed) => { const g = faces(m, fixed); for (;;) { const r = g.next(); if (r.done) return r.value; await rest(); } };
    const pack = a => {
      const n = a.length / 7, buf = new ArrayBuffer(n * 16), i16 = new Int16Array(buf), u8 = new Uint8Array(buf);
      for (let i = 0; i < n; i++) { const o = i * 7; for (let k = 0; k < 4; k++) i16[i * 8 + k] = a[o + k]; const c = a[o + 4]; u8.set([c >> 16, c >> 8 & 255, c & 255, LIT.has(c) ? 255 : 0, a[o + 5], a[o + 6]], i * 16 + 8); }
      return { n, buf };
    };

    await rest();
    // ---------- the cast
    const person = (shirt, legs, top, skin = pick([K.s1, K.s2]), step = 0) => fine(m => {
      const a = step ? 2 : 0;
      m.raw(0, 0, 1 - a, 2, 1, 3, K.bk).raw(0, 1, 1 - a, 2, 5, 2, legs).raw(4, 0, 1 + a, 2, 1, 3, K.bk).raw(4, 1, 1 + a, 2, 5, 2, legs).raw(0, 6, 0, 6, 6, 4, shirt).raw(0, 6, 0, 6, 1, 4, legs);
      m.raw(-2, 7, 1 + a, 2, 5, 2, shirt).raw(-2, 6, 1 + a, 2, 1, 2, skin).raw(6, 7, 1 - a, 2, 5, 2, shirt).raw(6, 6, 1 - a, 2, 1, 2, skin).raw(2, 12, 1, 2, 1, 2, skin).raw(1, 13, 0, 4, 4, 4, skin).raw(2, 15, 3, 1, 1, 1, K.hr).raw(4, 15, 3, 1, 1, 1, K.hr);
      if (top === K.hr) m.raw(1, 17, 0, 4, 1, 4, top).raw(1, 14, -1, 4, 4, 1, top).raw(0, 15, 0, 1, 2, 2, top).raw(5, 15, 0, 1, 2, 2, top); else m.raw(0, 17, -1, 6, 1, 7, top).raw(1, 18, 0, 4, 2, 4, top);
    });
    const tree = (s = 0) => fine(m => { const h = 4 + Math.floor(rnd() * 3), r = 3 + rnd() * 1.4 + s; m.raw(0, 0, 0, 2 + (s > 1), h * 2 + 2, 2 + (s > 1), K.br); const leaf = (x, y, z, q) => m.ball(x, y, z, q, (i, j, k) => i * i + j * j + k * k > (q - .7) ** 2 && rnd() < .34 ? undefined : j < -q * .3 ? K.dgr : rnd() < .16 ? K.li : rnd() < .25 ? K.dgr : K.gr, .85); leaf(0, h + 2, 0, r); leaf(r * .55, h + 1, r * .3, r * .6); leaf(-r * .4, h + 3, r * .4, r * .6); });
    const palm = () => fine(m => { const h = 22 + Math.floor(rnd() * 10); m.raw(0, 0, 0, 2, h, 2, (x, y) => y % 4 ? K.br : K.tn); for (let n = 0; n < 9; n++) { const w = n / 9 * 2 * PI + .2; for (let i = 1; i < 14; i++) { const y = h + Math.round(3 * sin(i / 14 * PI * 1.35) - i * .12), x = Math.round(cos(w) * i), z = Math.round(sin(w) * i); m.raw(x, y, z, 1, 1, 1, i % 3 ? K.gr : K.dgr).raw(x + (Math.abs(sin(w)) > .5 ? 1 : 0), y - (i > 8 ? 1 : 0), z + (Math.abs(cos(w)) >= .5 ? 1 : 0), 1, 1, 1, i % 2 ? K.li : K.gr); } } m.raw(-1, h - 1, 1, 2, 2, 2, K.tn).raw(1, h - 2, -1, 2, 2, 2, K.br); });
    const cow = c => fine(m => m.box(0, 0, 0, 1, 3, 1, c).box(6, 0, 0, 1, 3, 1, c).box(0, 0, 3, 1, 3, 1, c).box(6, 0, 3, 1, 3, 1, c).box(0, 3, 0, 7, 4, 4, (x, y, z) => (x * 3 + y + z * 5) % 7 < 2 ? K.br : c).box(7, 5, 1, 3, 3, 2, c).put(9, 5, 1, K.pk) && m.box(7, 8, 0, 1, 1, 1, K.lg).box(7, 8, 3, 1, 1, 1, K.lg));
    const wheel = (m, x, z) => { m.soft = 1; return m.raw(x * 2, 0, z * 2, 4, 4, 2, (i, j) => (i % 3 === 0 && j % 3 === 0 ? undefined : i % 3 && j % 3 ? K.lg : K.bk)); };
    const auto = () => fine(m => { wheel(m, 1, 0); wheel(m, 1, 6); wheel(m, 9, 3); m.box(0, 2, 0, 9, 3, 7, K.gr).box(9, 2, 1, 3, 3, 5, K.gr).box(0, 5, 0, 1, 4, 7, K.bk).box(8, 5, 1, 1, 4, 1, K.bk).box(8, 5, 5, 1, 4, 1, K.bk).box(2, 5, 1, 3, 2, 5, K.bk).box(0, 9, 0, 10, 2, 7, K.am).box(5, 5, 2, 2, 3, 2, K.tn).box(5, 8, 2, 2, 1, 2, K.hr).put(12, 3, 3, K.lamp); });
    const scooter = c => fine(m => { m.box(0, 0, 1, 2, 2, 1, K.bk).box(6, 0, 1, 2, 2, 1, K.bk).box(1, 2, 0, 5, 2, 3, c).box(6, 2, 1, 1, 4, 1, K.gy).box(3, 4, 0, 2, 4, 3, K.nv).box(3, 8, 0, 2, 2, 3, c).box(-1, 4, 0, 3, 4, 3, c).put(7, 5, 1, K.lamp); });
    const truck = (c, load) => fine(m => { for (const x of [2, 6, 17]) { wheel(m, x, 0); wheel(m, x, 8); } m.box(0, 2, 0, 21, 1, 9, K.dg).box(16, 3, 0, 5, 8, 9, c).box(21, 3, 1, 1, 3, 7, c).box(21, 7, 1, 0, 3, 7, K.sk).box(20, 7, 1, 1, 3, 7, K.sk).box(17, 7, 8, 3, 3, 1, K.sk).box(0, 3, 0, 15, 9, 9, load).put(21, 4, 1, K.lamp); m.put(21, 4, 7, K.lamp); });
    const bus = fine(m => { for (const x of [3, 21]) { wheel(m, x, 0); wheel(m, x, 8); } m.box(0, 2, 0, 28, 11, 9, (x, y, z) => y > 4 && y < 8 && x % 4 && x < 26 ? K.sk : y > 9 ? K.wh : K.rd).box(28, 6, 1, 1, 4, 7, K.sk).put(28, 3, 1, K.lamp); m.put(28, 3, 7, K.lamp); });
    const car = c => fine(m => { for (const x of [2, 9]) { wheel(m, x, 0); wheel(m, x, 6); } m.box(0, 1, 0, 13, 3, 7, c).box(3, 4, 1, 7, 3, 5, (x, y) => y > 1 ? c : K.sk).put(13, 2, 1, K.lamp); m.put(13, 2, 5, K.lamp); });
    const tractor = fine(m => { m.box(0, 0, -1, 5, 5, 2, K.bk).box(0, 0, 6, 5, 5, 2, K.bk).box(2, 2, 7, 1, 1, 1, K.ye).box(9, 0, 0, 3, 3, 1, K.bk).box(9, 0, 6, 3, 3, 1, K.bk).box(1, 3, 1, 12, 4, 5, K.rd).box(1, 7, 1, 1, 7, 1, K.dg).box(6, 7, 1, 1, 7, 1, K.dg).box(1, 7, 5, 1, 7, 1, K.dg).box(6, 7, 5, 1, 7, 1, K.dg).box(0, 14, 0, 8, 1, 7, K.wh).box(3, 7, 2, 2, 4, 3, K.bl).box(3, 11, 2, 2, 2, 3, K.or).box(10, 7, 3, 1, 4, 1, K.dg).put(13, 5, 2, K.lamp); });
    const digger = fine(m => m.box(0, 0, 0, 12, 3, 3, K.bk).box(0, 0, 7, 12, 3, 3, K.bk).box(1, 3, 0, 9, 5, 10, K.am).box(5, 8, 5, 5, 5, 5, (x, y) => y > 3 ? K.am : K.sk));
    const diggerArm = fine(m => { for (let i = 0; i < 9; i++) m.box(i, Math.round(i * .8), 0, 2, 2, 2, K.am); for (let i = 0; i < 7; i++) m.box(9 + Math.round(i * .4), 7 - i, 0, 2, 2, 2, K.am); m.box(10, -3, -1, 4, 3, 4, K.dg); });
    const mixer = fine(m => { for (const x of [1, 5, 16]) { wheel(m, x, 0); wheel(m, x, 7); } m.box(0, 2, 0, 20, 1, 8, K.dg).box(15, 3, 0, 5, 7, 8, K.or).box(16, 6, 7, 3, 3, 1, K.sk).box(20, 6, 1, 1, 3, 6, K.sk).ball(7, 8, 3.5 | 0, 5, (x, y, z) => mod(x + z + y, 4) < 2 ? K.wh : K.or); });
    const cloud = n => fine(m => { for (let i = 0; i < n; i++) m.ball(i * 5, rnd() * 2 | 0, rnd() * 5 | 0, 3 + rnd() * 2.6, (x, y) => y < -1 ? K.lg : K.wh, .7); });
    const drone = fine(m => m.box(2, 1, 2, 4, 2, 4, K.wh).box(0, 2, 0, 1, 1, 1, K.dg).box(7, 2, 0, 1, 1, 1, K.dg).box(0, 2, 7, 1, 1, 1, K.dg).box(7, 2, 7, 1, 1, 1, K.dg).box(1, 2, 1, 1, 1, 1, K.dg).box(6, 2, 1, 1, 1, 1, K.dg).box(1, 2, 6, 1, 1, 1, K.dg).box(6, 2, 6, 1, 1, 1, K.dg).box(-1, 3, 0, 3, 1, 1, K.or).box(6, 3, 0, 3, 1, 1, K.or).box(-1, 3, 7, 3, 1, 1, K.or).box(6, 3, 7, 3, 1, 1, K.or).put(6, 1, 4, K.go));

    const shop = (w, c, aw, word, wc = K.wh, h = 15) => cubes(m => {
      m.box(0, 0, 0, w, h, 14, c).box(2, 1, 10, w - 4, 8, 4, 0).box(2, 1, 9, w - 4, 8, 1, (x, y) => y % 4 === 3 ? K.br : x % 3 === 0 ? 0xffe08a : pick([K.or, K.gr, K.sk, K.am, K.pk])).box(2, 0, 11, w - 9, 4, 3, K.tn);
      m.box(-1, 9, 14, w + 2, 1, 2, x => x % 6 < 3 ? aw : K.wh).box(-1, 8, 16, w + 2, 1, 2, x => x % 6 < 3 ? aw : K.wh).box(-1, 7, 18, w + 2, 1, 1, x => x % 6 < 3 ? aw : K.wh).box(0, h, 0, w, 2, 1, c).box(0, h, 0, 1, 2, 14, c);
      const s = width(word); m.box((w - s >> 1) - 2, h - 3, 14, s + 4, 9, 1, K.bk).box((w - s >> 1) - 1, h - 2, 14, s + 2, 7, 1, aw).words(word, w - s >> 1, h - 1, 14, wc);
    });

    await rest();
    // ---------- the fixed world
    const world = cubes(() => {}), W0 = world, W1 = fine(() => {}), sown = [], stamp = (a, x, z) => { for (let i = 0; i < a.length; i += 7) sown.push(a[i] + x * 2, a[i + 1], a[i + 2] + z * 2, a[i + 3], a[i + 4], a[i + 5], a[i + 6]); }, place = (o, x, z, turn = 0, y = 0) => world.add(o, x, y, z, turn);
    await rest();
    // roads and rail are only lines on the black ground
    for (let x = -240; x < 270; x++) { if (x < 91 || x > 109) { W0.box(x, 0, -35, 1, 1, 1, K.dg).box(x, 0, -19, 1, 1, 1, K.dg); if (mod(x, 10) < 5) W0.box(x, 0, -27, 1, 1, 1, K.lg); } W0.box(x, 0, 63, 1, 1, 1, K.gy).box(x, 0, 69, 1, 1, 1, K.gy); if (mod(x, 4) === 0) W0.box(x, 0, 61, 1, 1, 11, (a, b, c) => c === 2 || c === 8 ? K.gy : 0x5c3a24); }
    for (let z = -240; z < 149; z++) if ((z < -36 || z > -18) && (z < 60 || z > 72)) { W0.box(91, 0, z, 1, 1, 1, K.dg).box(109, 0, z, 1, 1, 1, K.dg); if (mod(z, 10) < 5) W0.box(100, 0, z, 1, 1, 1, K.lg); }
    for (let i = 0; i < 7; i++) { W0.box(93 + i * 2 + (i > 3 ? 1 : 0), 0, -17, 1, 1, 4, K.wh); }

    await rest();
    // flyover: the cross road climbs over the railway
    const rise = z => 14 * Math.min(ss(26, 58, z), 1 - ss(74, 106, z));
    for (let z = 26; z < 107; z++) { const y = Math.round(rise(z)), track = z > 58 && z < 74; W0.box(91, track ? 13 : 0, z, 19, track ? Math.max(1, y - 12) : y + 1, 1, (a, b) => track || b >= y - 1 ? (a === 0 || a === 18 ? K.lg : a === 9 && z % 10 < 5 && b === y ? K.wh : K.dg) : (z + (b >> 1)) % 6 < 5 ? K.gy : K.dg); W0.box(91, y + 1, z, 1, 2, 1, z % 4 ? K.am : K.wh).box(109, y + 1, z, 1, 2, 1, z % 4 ? K.am : K.wh); }

    await rest();
    // market street
    place(shop(20, K.te, K.or, 'CHAI'), -2, -14); place(shop(32, K.nv, K.rd, 'BRAND', K.wh, 19), 21, -14); place(shop(25, K.am, K.gr, 'KHADI', K.wh), 57, -14);
    W1.tube(47, 25, -7, 3, 1, K.or).box(46, 26, -8, 3, 1, 3, K.wh);
    const stall = (c, g) => cubes(m => m.box(0, 0, 0, 1, 9, 1, K.br).box(9, 0, 0, 1, 9, 1, K.br).box(0, 0, 6, 1, 9, 1, K.br).box(9, 0, 6, 1, 9, 1, K.br).box(-1, 9, -1, 12, 1, 9, x => x % 4 < 2 ? c : K.wh).box(0, 2, 1, 10, 2, 6, K.tn).box(1, 4, 2, 8, 1, 4, () => pick(g)));
    place(stall(K.or, [K.or, K.am]), 8, 33); place(stall(K.gr, [K.gr, K.li, K.rd]), 26, 33); place(stall(K.pk, [K.pk, K.ye]), 44, 33);
    for (const x of [-4, 64, 82]) W0.box(x, 0, 24, 1, 13, 1, K.gy).box(x, 13, 24, 1, 1, 4, K.gy).box(x, 12, 27, 1, 1, 1, K.lamp);
    await rest();
    // rangoli in the square
    for (let a = -15; a <= 15; a++) for (let b = -15; b <= 15; b++) { const r = Math.hypot(a, b), w = Math.atan2(b, a), p = r - 9 - 4 * cos(w * 8); if (r < 15.4 && (Math.abs(p) < .8 || r > 14.4 || Math.abs(r - 3.5) < .6 || (r > 5 && r < 12 && p < -3 && (a + b) % 2 === 0))) W1.raw(144 + a, 0, 84 + b, 1, 1, 1, r > 14.4 ? K.wh : r < 5 ? K.ye : p < -3 ? K.te : r > 9 ? K.pk : K.or); }

    await rest();
    // factory with its conveyor
    W0.box(116, 0, -10, 56, 17, 34, (x, y) => y < 3 ? K.dg : y % 4 === 3 ? K.lg : K.wh);
    for (let n = 0; n < 4; n++) for (let j = 0; j < 9; j++) W0.box(116 + n * 14, 17 + j, -10, 14 - j, 1, 34, (x, y, z) => x === 13 - j && z > 0 && z < 33 && j > 1 && j < 8 ? K.sk : K.or);
    W0.box(119, 1, 23, 14, 11, 1, (x, y) => y % 2 ? K.bl : K.nv).box(152, 1, 23, 14, 11, 1, (x, y) => y % 2 ? K.bl : K.nv); W0.box(172, 5, -6, 1, 5, 26, (x, y, z) => z % 7 < 5 ? K.lamp : K.wh);
    { const s = 'MADE IN INDIA', w = width(s); W0.box(144 - (w >> 1) - 2, 12, 24, w + 4, 0, 1, 0).box(144 - (w >> 1) - 2, 25, 24, w + 4, 9, 1, K.nv).words(s, 144 - (w >> 1), 27, 24, K.wh); }
    for (const x of [122, 134]) W1.tube(x, 17, -14, 3, 30, (a, j) => j % 10 > 6 ? K.rd : K.wh);
    W0.box(112, 0, 36, 64, 3, 1, K.dg).box(112, 0, 43, 64, 3, 1, K.dg).box(112, 2, 37, 64, 1, 6, x => x % 3 ? K.bk : K.gy);
    W0.box(141, 0, 34, 8, 18, 2, K.am).box(141, 0, 44, 8, 18, 2, K.am).box(141, 15, 36, 8, 3, 8, K.am).box(141, 14, 46, 8, 1, 1, K.go).box(149, 15, 37, 1, 2, 6, K.go);
    for (let i = 0; i < 9; i++) W0.box(180 + (i % 3) * 7, Math.floor(i / 6) * 6, 28 + (Math.floor(i / 3) % 2) * 7, 6, 6, 6, (x, y) => x === 2 ? K.am : K.tn);

    await rest();
    // construction site: the lower floors stand, the upper ones arrive as you scroll
    const floor = (fin, h = 11) => cubes(m => { m.box(0, 0, 0, 30, 1, 26, K.lg); for (const x of [0, 9, 19, 28]) for (const z of [0, 12, 24]) m.box(x, 1, z, 2, h - 1, 2, K.gy); if (fin) m.box(0, 1, 0, 30, h - 1, 26, (x, y, z) => { const e = x === 29 ? z : x; return y < 2 || y > 7 || e % 5 === 0 ? (fin === 1 ? K.wh : K.or) : (x * 7 + z * 3 + fin * 5) % 6 < 2 ? K.lamp : K.sk; }); else m.box(4, 1, 25, 5, 5, 1, K.or).box(29, 1, 14, 1, 5, 6, K.or); });
    place(floor(1), 36, -92); place(floor(2), 36, -92, 0, 11); place(floor(0), 36, -92, 0, 22);
    for (let y = 0; y < 34; y += 6) W0.box(36, y, -63, 30, 1, 1, K.am).box(69, y, -92, 1, 1, 26, K.am); for (let x = 36; x < 68; x += 7) W0.box(x, 0, -63, 1, 34, 1, K.am); for (let z = -92; z < -64; z += 6) W0.box(69, 0, z, 1, 34, 1, K.am);
    for (let y = 0; y < 76; y++) W0.box(22, y, -82, 5, 1, 5, (x, _, z) => (x % 4 === 0 && z % 4 === 0) || ((x + y) % 4 === 0 && z === 4) || ((z + y) % 4 === 0 && x === 4) ? K.am : 0);
    W0.box(20, 0, -84, 9, 3, 9, K.gy); for (let i = 0; i < 4; i++) W0.box(36 + i * 9, 0, -52, 7, 3 + i % 2 * 2, 5, (x, y) => (x + y) % 3 ? 0xb8432a : 0x8f2f1c); W0.box(74, 0, -56, 12, 2, 3, K.lg).box(74, 2, -55, 12, 1, 2, K.lg); W1.ball(80, 0, -88, 7, () => rnd() < .3 ? K.br : K.tn, .7);
    for (let x = 14; x < 88; x += 5) W0.box(x, 0, -42, 4, 5, 1, (a, b) => (a + b) % 4 < 2 ? K.or : K.wh);

    await rest();
    // launch pad
    W0.box(-42, 0, -90, 34, 4, 34, (x, y, z) => y === 3 && (x < 2 || z < 2 || x > 31 || z > 31) ? K.am : (x + z) % 9 === 0 ? K.dg : K.gy).box(-32, 2, -80, 14, 2, 14, K.bk);
    for (let y = 4; y < 74; y++) W0.box(-41, y, -78, 6, 1, 8, (x, _, z) => (x % 5 === 0 && z % 7 === 0) || (x === 5 && (z + y) % 7 === 0) || (z === 7 && (x + y) % 5 === 0) || y % 12 === 0 ? K.rd : 0);
    W0.box(-35, 40, -75, 4, 2, 2, K.wh).box(-35, 24, -75, 4, 2, 2, K.wh).box(-38, 74, -75, 1, 9, 1, K.wh).box(-38, 83, -75, 1, 1, 1, K.fire);
    W1.tube(0, 0, -88, 5, 12, (x, j) => j > 9 ? K.sk : K.wh).tube(0, 0, -74, 5, 12, (x, j) => j > 9 ? K.or : K.wh).box(5, 2, -88, 1, 1, 14, K.dg);
    W0.box(-66, 0, -62, 18, 9, 12, (x, y, z) => y > 3 && y < 7 && (x === 17 ? z : x) % 4 ? K.scr : K.wh).box(-67, 9, -63, 20, 1, 14, K.nv);
    W0.box(-61, 10, -58, 5, 5, 5, K.gy);
    await rest();
    // observatory
    W1.tube(-62, 0, -100, 9, 9, (x, j) => j === 4 ? K.lamp : K.wh).ball(-62, 9, -100, 9, (x, y, z) => x === z || x === z + 1 ? K.bk : K.lg); for (let i = 0; i < 9; i++) W0.box(-60 + i, 15 + i, -98 + i, 3, 3, 3, K.nv);

    await rest();
    // laboratory
    W0.box(-48, 0, 0, 40, 13, 20, (x, y, z) => y < 1 || y > 10 ? K.wh : (x === 39 ? z : x) % 6 === 0 ? K.wh : y % 5 === 0 ? K.lg : K.sk).box(-49, 13, -1, 42, 2, 22, K.te).box(-32, 1, 19, 7, 9, 1, K.lamp);
    W1.tube(-14, 0, 38, 7, 1, K.te).tube(-14, 1, 38, 6, 9, (x, y, z) => y < 6 ? K.go : 0xcfeef5).tube(-14, 10, 38, 4, 2, 0xcfeef5).tube(-14, 12, 38, 2, 7, 0xcfeef5).tube(-14, 19, 38, 3, 1, K.wh);
    W1.tube(-40, 0, 40, 9, 2, K.dg).tube(-40, 2, 40, 8, 1, K.te);

    await rest();
    // solar and wind
    for (let r = 0; r < 4; r++) for (let n = 0; n < 5; n++) { const x = -150 + n * 15, z = -112 + r * 14; for (let j = 0; j < 7; j++) W0.box(x, 1 + (6 - j), z + j, 12, 1, 1, i => i % 4 === 3 || j % 3 === 2 ? K.sk : K.nv); W0.box(x + 5, 0, z + 2, 2, 5, 2, K.gy); }
    const MILLS = [[-84, -56], [-116, -44], [-150, -48], [-190, -80]]; for (const [x, z] of MILLS) W0.box(x - 1, 0, z - 1, 3, 26, 3, K.wh).box(x, 26, z, 2, 22, 2, K.wh).box(x - 1, 47, z - 2, 4, 4, 6, K.wh);

    await rest();
    // IT park
    const glass = (w, h, d, a, b) => cubes(m => m.box(0, 0, 0, w, h, d, (x, y, z) => { const e = x === w - 1 ? z : x; return y % 6 === 5 || e % 7 === 0 ? a : (x * 13 + y * 7 + z * 11) % 23 < 5 ? K.lamp : b; }).box(0, h, 0, w, 1, d, a));
    place(glass(29, 72, 22, K.nv, K.bl), 122, -92); place(glass(22, 44, 22, K.te, K.sk), 158, -88); W0.box(131, 73, -86, 9, 3, 9, K.lg).box(135, 76, -82, 1, 14, 1, K.wh).box(135, 90, -82, 1, 1, 1, K.fire);
    W0.box(162, 45, -68, 13, 9, 1, K.bk).words('AI', 165, 47, -68, K.go); for (let i = 0; i < 5; i++) W0.box(124 + i * 9, 0, -56, 6, 9, 5, (x, y, z) => z === 4 && y % 2 ? (x + i) % 3 ? K.bk : K.go : K.dg);

    await rest();
    // farm
    const plant = (x, z, w, d, sx, sz, f) => { for (let a = 0; a < w; a += sx) for (let b = 0; b < d; b += sz) f(x + a, z + b); };
    plant(4, 80, 38, 26, 1.5, 2, (x, z) => { const h = 6 + (rnd() * 4 | 0); W1.raw(Math.round(x * 2), 0, Math.round(z * 2), 1, h, 1, K.tn).raw(Math.round(x * 2), h, Math.round(z * 2), 1, 4, 1, rnd() < .35 ? K.ye : K.am).raw(Math.round(x * 2) + 1, h + 1, Math.round(z * 2), 1, 2, 1, K.am); });
    plant(52, 80, 34, 26, 3, 5, (x, z) => { const a = x * 2, c = z * 2; W1.raw(a, 0, c, 4, 1, 4, 0x5c3a24).raw(a + 1, 1, c + 1, 2, 3, 2, K.gr).raw(a, 3, c + 1, 1, 2, 1, K.li).raw(a + 3, 3, c + 2, 1, 2, 1, K.li).raw(a + 1, 4, c + 1, 1, 2, 1, K.li).raw(a + 2, 2, c + 3, 1, 1, 1, rnd() < .4 ? K.rd : K.dgr); });
    plant(4, 118, 34, 24, 2.5, 3, (x, z) => { const a = x * 2, c = z * 2, f = pick([K.or, K.am]), h = 4 + (rnd() * 3 | 0); W1.raw(a, 0, c, 1, h, 1, K.gr).raw(a - 1, 1, c, 3, 1, 1, K.dgr).raw(a - 1, h, c - 1, 3, 1, 3, f).raw(a, h, c, 1, 2, 1, K.ye); });
    W0.box(56, 0, 122, 20, 10, 16, (x, y, z) => x === 19 && y > 3 && y < 7 && z % 6 > 2 ? K.lamp : z === 15 && x > 7 && x < 12 && y < 7 ? K.br : 0xe9c79a); for (let j = 0; j < 9; j++) W0.box(54, 10 + j, 120 + j, 24, 1, 20 - j * 2, x => x % 3 ? 0xb8432a : 0x9a3520);
    for (const [x, z] of [[80, 142], [84, 134]]) W1.tube(x, 0, z, 4, 4, K.am).ball(x, 4, z, 4, (a, b) => b % 2 ? K.tn : K.am);
    W1.tube(46, 0, 128, 4, 3, K.lg).tube(46, 1, 128, 2, 2, K.bl).box(42, 0, 128, 1, 9, 1, K.br).box(50, 0, 128, 1, 9, 1, K.br).box(41, 9, 126, 11, 1, 5, K.or);

    await rest();
    // cloth drying in the textile yard
    const CLOTH = [K.pk, K.am, K.te, K.or, K.bl, K.rd, K.li, K.wh]; let cn = 0;
    for (let r = 0; r < 4; r++) { const z = 84 + r * 14; W0.box(-66, 13, z, 56, 1, 1, K.br); for (let n = 0; n < 5; n++) W0.box(-66 + n * 14 - (n > 3 ? 1 : 0), 0, z, 1, 14, 1, K.br); for (let n = 0; n < 4; n++) { const c = CLOTH[cn++ % 8], c2 = CLOTH[(cn + 3) % 8], l = 8 + (cn * 5) % 3; W1.raw(-128 + n * 28, 26 - l * 2, z * 2, 20, l * 2, 1, (x, y) => y < 3 || y === 5 ? c2 : (x + y) % 6 === 0 || (x - y + 60) % 6 === 0 ? c2 : x % 6 === 3 && y % 6 === 2 ? K.wh : c); } }

    await rest();
    // food: greenhouse, tanks, cold store
    for (let j = 0; j < 10; j++) W0.box(120, j, 80 + Math.max(0, j - 5), 34, 1, 20 - Math.max(0, j - 5) * 2, (x, y, z) => x % 6 === 0 || j === 5 || j === 9 ? K.wh : (x + z * 3 + j) % 5 < 2 ? K.li : K.gr);
    for (let i = 0; i < 3; i++) W1.tube(168 + i * 12, 0, 88, 5, 18, (x, j) => j === 12 || j === 6 ? K.bl : K.wh).ball(168 + i * 12, 18, 88, 5, K.lg, .5);
    place(shop(30, K.wh, K.bl, 'FOOD', K.wh, 16), 124, 116); W0.box(160, 0, 118, 26, 1, 1, K.br).box(160, 3, 118, 26, 1, 1, K.br).box(160, 0, 146, 26, 1, 1, K.br).box(160, 3, 146, 26, 1, 1, K.br); for (let i = 0; i < 6; i++) W0.box(160 + i * 5, 0, 118, 1, 5, 1, K.br).box(160 + i * 5, 0, 146, 1, 5, 1, K.br);

    await rest();
    // homes, mobile tower and trees around the edges
    const home = (c, r) => cubes(m => { m.box(0, 0, 0, 14, 9, 12, (x, y, z) => (x === 13 ? z % 5 > 2 : x % 5 > 2) && y > 3 && y < 7 ? K.lamp : c); for (let j = 0; j < 7; j++) m.box(-1, 9 + j, -1 + j, 16, 1, 14 - j * 2, r); });
    for (const [x, z, a, b] of [[-90, 6, K.sk, K.rd], [-112, 14, K.am, K.nv], [-134, 4, K.pk, K.rd], [-92, 34, K.wh, K.te], [-122, 38, K.li, K.or], [-150, 34, K.wh, K.rd], [196, -14, K.sk, K.rd], [214, 6, K.am, K.nv]]) place(home(a, b), x, z);
    for (let y = 0; y < 54; y++) W0.box(-74, y, 44, 5, 1, 5, (x, _, z) => (x % 4 === 0 && z % 4 === 0) || (x + y) % 6 === 0 && z === 4 || (z + y) % 6 === 0 && x === 4 ? (y % 18 < 9 ? K.rd : K.wh) : 0); W0.box(-76, 44, 44, 1, 8, 4, K.wh).box(-68, 44, 46, 1, 8, 4, K.wh).box(-72, 54, 46, 1, 5, 1, K.fire);
    const TREES = [], PALMS = []; for (const q of [0, 0, 0, 0, 1.6, 1.6, .8]) TREES.push(await mesh(tree(q), true)); for (let i = 0; i < 4; i++) PALMS.push(await mesh(palm(), true)); const woods = (x, z, w, d, n, f = tree) => { for (let i = 0; i < n; i++) stamp(pick(f === palm ? PALMS : TREES), Math.round(x + rnd() * w), Math.round(z + rnd() * d)); };
    woods(-160, 78, 84, 64, 26); woods(-190, -20, 30, 70, 10); woods(-56, 24, 6, 34, 3); woods(2, 50, 62, 8, 5); woods(190, 30, 60, 28, 12); woods(112, -50, 74, 12, 5); woods(-46, -130, 130, 26, 18); woods(200, -110, 50, 70, 16); woods(-60, 142, 150, 6, 8); woods(-8, -58, 26, 14, 3, palm); woods(-86, 196, 230, 40, 34, palm); woods(114, 140, 40, 8, 3, palm); woods(190, 100, 60, 40, 12); woods(110, -150, 130, 40, 18); woods(-150, -160, 90, 30, 12); woods(-72, -48, 22, 8, 3, palm);
    for (let i = 0; i < 260; i++) { const x = Math.round(rnd() * 460 - 230), z = Math.round(rnd() * 400 - 200); if (!W0.v.has(key(x, 0, z)) && (z < 148 || z > 194)) W1.raw(x * 2, 0, z * 2, 2, 2, 2, pick([K.rd, K.am, K.gr, K.bl, K.or])); }

    await rest();
    // ---------- things that move
    const movers = [], bits = []; let T = 0, clock = 0; const ptr = { x: 0, y: 0, tx: 0, ty: 0, gx: 999, gz: 999, on: 0 };
    const cache = new Map(), go = (m, f, o = {}) => { if (!cache.has(m)) cache.set(m, null); const q = { m, x: 0, y: 0, z: 0, yaw: 0, spin: 0, s: 1, px: 0, py: 0, pz: 0, f, ...o }; movers.push(q); return q; };
    const drive = (m, len, zone, axis, sign, v, at) => go(m, (t, q) => { const s = mod(at + t * v, 500) - 240; if (axis) { q.x = zone; q.z = s * sign; q.yaw = sign > 0 ? -PI / 2 : PI / 2; q.y = Math.max(rise(q.z), (rise(q.z - len / 2) + rise(q.z + len / 2)) / 2) + (rise(q.z) > .5 ? 1 : 0); q.s = q.z > 146 - len || q.z < -238 ? 0 : 1; } else { q.x = s * sign + 10; q.z = zone; q.yaw = sign > 0 ? 0 : PI; } }, { px: len / 2, pz: 4 });
    const V = 15; [[auto(), 12, 320], [bus, 28, 270], [car(K.wh), 13, 230], [auto(), 12, 70], [scooter(K.rd), 8, 10]].forEach(([m, l, at]) => drive(m, l, -31.6, 0, 1, V, at));
    [[truck(K.or, (x, y) => y > 6 ? K.or : (x + y) % 4 ? K.am : K.te), 22, 150], [auto(), 12, 100], [car(K.bl), 13, 55], [scooter(K.or), 8, 380], [truck(K.bl, K.wh), 22, 310]].forEach(([m, l, at]) => drive(m, l, -22.4, 0, -1, V, at));
    [[car(K.rd), 13, 63], [truck(K.gr, x => x % 3 ? K.tn : K.br), 22, 13], [auto(), 12, 313]].forEach(([m, l, at]) => drive(m, l, 104.6, 1, 1, V, at)); [[auto(), 12, 102], [scooter(K.gr), 8, 52], [bus, 28, 347]].forEach(([m, l, at]) => drive(m, l, 95.4, 1, -1, V, at));
    await rest();
    // train
    const coach = head => cubes(m => { m.box(0, 1, 0, 26, 1, 7, K.bk).box(0, 2, 0, 26, 10, 7, (x, y, z) => y > 3 && y < 7 && x % 5 > 0 ? K.nv : y === 2 ? K.or : y === 9 ? K.lg : K.wh); if (head) for (let j = 0; j < 8; j++) m.box(26, 2 + j, 0, Math.max(0, 7 - j), 1, 7, (x, y, z) => j > 3 ? K.nv : j === 2 ? K.or : K.wh); });
    const c1 = coach(1), c2 = coach(0); for (let i = 0; i < 6; i++) go(i ? c2 : c1, (t, q) => { q.x = mod(t * 34 + 330, 760) - 330 - i * 27; }, { z: 63 });
    await rest();
    // people: walk between two points, two poses, hop when the pointer is near
    const folk = (shirt, legs, top, x1, z1, x2, z2, v = 5) => { const skin = pick([K.s1, K.s2]), a = person(shirt, legs, top, skin, 0), b = person(shirt, legs, top, skin, 1), L = Math.hypot(x2 - x1, z2 - z1) || 1, at = rnd() * 99, still = L < 2; cache.set(a, null); cache.set(b, null); go(a, (t, q) => { const s = mod(at + t * v, 2 * L), k = still ? 0 : s < L ? s / L : 2 - s / L, near = ptr.on * Math.max(0, 1 - Math.hypot(q.x - ptr.gx, q.z - ptr.gz) / 26); q.x = mix(x1, x2, k); q.z = mix(z1, z2, k); q.yaw = still ? at : Math.atan2(x2 - x1, z2 - z1) + (s < L ? 0 : PI); q.m = !still && mod(t * v * .55 + at, 2) < 1 ? b : a; q.y = near ? Math.abs(sin(t * 9 + at)) * 7 * near : still ? Math.max(0, sin(t * 3 + at)) * .8 : 0; }, { px: 1.5, pz: 1 }); };
    const HAT = K.ye; // market
    folk(K.pk, K.pk, K.hr, 0, 12, 60, 14); folk(K.wh, K.nv, K.hr, 80, 20, 10, 22, 6); folk(K.or, K.wh, K.hr, 14, 28, 14, 28); folk(K.te, K.bk, K.hr, 32, 28, 32, 28); folk(K.am, K.am, K.hr, 52, 45, 20, 47, 4); folk(K.rd, K.nv, K.hr, 60, 36, 84, 24); folk(K.sk, K.bk, K.hr, 36, 10, 36, 10); folk(K.li, K.br, K.hr, 66, 54, 30, 54, 4); folk(K.pk, K.or, K.hr, 48, 28, 48, 28);
    folk(K.bl, K.nv, HAT, 118, 50, 170, 50); folk(K.bl, K.nv, HAT, 160, 32, 120, 32); folk(K.bl, K.nv, HAT, 136, 52, 136, 52); folk(K.or, K.nv, HAT, 178, 26, 178, 46, 4); // factory
    folk(K.or, K.nv, HAT, 38, -46, 80, -46); folk(K.or, K.dg, HAT, 74, -64, 84, -80, 4); folk(K.li, K.nv, HAT, 30, -56, 30, -70, 4); // site
    { const a = person(K.or, K.nv, HAT); for (const [x, z] of [[44, -72], [60, -88], [56, -70]]) go(a, (t, q) => { q.y = 23 + Math.max(0, sin(t * 4 + x)) * .9; q.yaw = x; }, { x, z, px: 1.5, pz: 1 }); }
    folk(K.wh, K.wh, K.wh, -10, 26, -50, 26, 4); folk(K.wh, K.wh, K.hr, -26, 34, -26, 46, 3); folk(K.or, K.or, K.wh, -6, -52, -44, -52, 4); folk(K.wh, K.wh, K.sk, 6, -64, -4, -50, 3); // lab and pad
    folk(K.wh, K.wh, K.or, 44, 82, 44, 112, 3); folk(K.pk, K.gr, K.hr, 54, 110, 86, 110, 4); folk(K.am, K.wh, K.rd, 6, 113, 38, 113, 3); folk(K.te, K.wh, K.am, 68, 86, 68, 86); folk(K.rd, K.rd, K.hr, 10, 128, 34, 128, 3); // farm
    folk(K.or, K.te, K.hr, -62, 92, -14, 92, 4); folk(K.bl, K.pk, K.hr, -20, 120, -60, 120, 3); folk(K.wh, K.nv, K.hr, 126, -48, 172, -48); folk(K.pk, K.nv, K.hr, 150, -60, 120, -60, 4); folk(K.wh, K.wh, K.wh, 128, 140, 154, 140, 4);
    for (const [x, z, a, c] of [[166, 124, 0, K.wh], [174, 134, 2, K.br], [168, 140, .5, K.wh], [88, 116, 1.6, K.wh], [84, 48, .4, K.wh]]) go(cow(c), (t, q) => { q.yaw = a + sin(t * .3 + x) * .25; }, { x, z, px: 3, pz: 2 });
    go(tractor, (t, q) => { const L = 44, D = 34, P = 2 * (L + D), s = mod(t * 7, P); if (s < L) { q.x = 1 + s; q.z = 109; q.yaw = 0; } else if (s < L + D) { q.x = 45; q.z = 109 - (s - L); q.yaw = PI / 2; } else if (s < 2 * L + D) { q.x = 45 - (s - L - D); q.z = 75; q.yaw = PI; } else { q.x = 1; q.z = 75 + (s - 2 * L - D); q.yaw = -PI / 2; } }, { px: 6, pz: 3 });
    const agri = go(drone, (t, q) => { q.x = 69 + sin(t * .5) * 17; q.z = 92 + sin(t * 1.1) * 9; q.y = 22 + sin(t * 2) * 1.2; q.yaw = t * .2; }, { px: 4, pz: 4 }), agri2 = go(drone, (t, q) => { q.x = 46 + cos(t * .4) * 30; q.z = 26 + sin(t * .4) * 14; q.y = 40 + sin(t * 1.7) * 1.5; q.yaw = -t * .4; }, { px: 4, pz: 4 });
    await rest();
    // crane, new floors, digger
    const jib = cubes(m => { m.box(-16, 0, 0, 62, 1, 1, K.am).box(-16, 0, 3, 62, 1, 1, K.am).box(-16, 4, 1, 50, 1, 2, K.am); for (let x = -16; x < 34; x += 4) m.box(x, 1, 1, 1, 3, 2, K.am); m.box(-20, -4, 0, 7, 6, 4, K.dg).box(-3, -4, 0, 5, 5, 5, K.wh).box(2, -3, 1, 1, 3, 3, K.sk).box(-1, 5, 1, 2, 9, 2, K.am); });
    const swing = t => sin(t * .28) * .55 - .15, craneAt = (r, t) => [24.5 + cos(swing(t)) * r, -79.5 - sin(swing(t)) * r];
    go(jib, (t, q) => { q.yaw = swing(t); }, { x: 24.5, y: 78, z: -79.5, pz: 2 });
    const beam = cubes(m => m.box(0, 0, 0, 14, 2, 3, K.rd).box(0, 2, 0, 1, 1, 3, K.lg)); const hook = t => 30 + sin(t * .4) * 9, hang = t => 54 + sin(t * .55) * 6;
    go(beam, (t, q) => { const [x, z] = craneAt(hook(t), t); q.x = x; q.z = z; q.y = hang(t); q.yaw = swing(t) + .4; }, { px: 7, pz: 1.5 });
    for (let n = 0; n < 2; n++) go(floor(n + 1), (t, q) => { const k = ss(3.45 + n * .3, 3.8 + n * .3, T); q.s = k > .01 ? 1 : 0; q.y = 33 + n * 11 + (1 - k) * 60; }, { x: 36, z: -92 });
    go(digger, (t, q) => { q.yaw = -.5 + sin(t * .3) * .5; }, { x: 76, z: -72, px: 6, pz: 5 }); go(diggerArm, (t, q) => { q.yaw = -.5 + sin(t * .3) * .5; q.spin = sin(t * .9) * .28; q.x = 76 + cos(q.yaw) * 4; q.z = -72 - sin(q.yaw) * 4; }, { y: 7, pz: 1 }); go(mixer, () => {}, { x: 52, z: -56, yaw: 0 });
    await rest();
    // factory robots
    const arm = fine(m => m.box(-2, 0, -2, 5, 3, 5, K.dg)), arm2 = fine(m => m.box(0, 0, 0, 3, 13, 2, K.or).box(0, 12, 0, 13, 3, 2, K.or).box(11, 8, 0, 2, 4, 2, K.dg).box(10, 7, -1, 4, 1, 4, K.lg));
    for (const [i, x] of [126, 160].entries()) { go(arm, () => {}, { x, z: 30 }); go(arm2, (t, q) => { q.yaw = -PI / 2 + sin(t * 1.3 + i * 2) * .9; q.spin = sin(t * 2.1 + i) * .14; }, { x: x + .5, y: 3, z: 30.5, px: 1.5, pz: 1 }); }
    await rest();
    // wind, dish, satellite, clouds
    const blades = fine(m => { m.raw(-3, -3, 0, 6, 6, 4, K.or).raw(-2, -2, 4, 4, 4, 1, K.am); for (let n = 0; n < 3; n++) for (let i = 4; i < 45; i++) { const a = n * 2 * PI / 3, w = i < 9 ? 1 : i < 22 ? 2 : i < 36 ? 1 : 0; for (let j = -w; j <= 1; j++) m.raw(Math.round(-sin(a) * i + cos(a) * j), Math.round(cos(a) * i + sin(a) * j), 1, 1, 1, 1, i > 37 ? K.rd : K.wh); } });
    MILLS.forEach(([x, z], i) => go(blades, (t, q) => { q.spin = -t * (1.1 + i * .13) + i; }, { x: x + 1, y: 49, z: z + 4 }));
    const dish = fine(m => { for (let a = -20; a <= 20; a++) for (let b = -20; b <= 20; b++) { const r = a * a + b * b; if (r < 410) m.raw(a, b + 24, Math.round(r / 42), 1, 1, 2, r > 345 ? K.or : a % 7 === 0 || b % 7 === 0 ? K.lg : K.wh); } m.raw(0, 24, 2, 1, 1, 16, K.dg).raw(-2, 22, 16, 5, 5, 3, K.rd).raw(-3, 0, -4, 6, 18, 4, K.gy); });
    go(dish, (t, q) => { q.yaw = .5 + sin(t * .35) * .9; }, { x: -58, y: 15, z: -55 });
    const sat = fine(m => m.box(-3, 0, -3, 6, 7, 6, (x, y) => y % 3 ? K.am : K.ye).box(-19, 2, -2, 15, 1, 5, x => x % 4 === 3 ? K.sk : K.nv).box(4, 2, -2, 15, 1, 5, x => x % 4 === 0 ? K.sk : K.nv).box(-4, 3, 0, 1, 1, 1, K.lg).box(3, 3, 0, 1, 1, 1, K.lg).box(0, 7, 0, 1, 4, 1, K.wh).put(0, 11, 0, K.fire));
    go(sat, (t, q) => { q.x = 46 + cos(t * .16) * 62; q.z = -110 + sin(t * .16) * 30; q.y = 100 + sin(t * .5) * 3; q.yaw = t * .25; });
    for (const [n, x, y, z, v] of [[4, -120, 60, -178, 3], [3, 40, 70, -205, 2.4], [5, 190, 64, -190, 2.7]]) go(cloud(n), (t, q) => { q.x = mod(x + t * v + 260, 540) - 260; }, { y, z });
    await rest();
    // ship and boats
    const ship = cubes(m => { for (let j = 0; j < 7; j++) m.box(-j, j, 3 - Math.min(3, j), 74 + j * 2, 1, 14 + Math.min(3, j) * 2, j < 2 ? K.rd : j === 6 ? K.wh : K.nv); m.box(2, 7, 3, 14, 15, 14, (x, y, z) => y % 5 === 3 && (x === 13 ? z : x) % 3 ? K.sk : K.wh).box(5, 22, 7, 6, 7, 6, (x, y) => y > 3 && y < 6 ? K.wh : K.or); for (let x = 0; x < 5; x++) for (let z = 0; z < 3; z++) for (let y = 0; y < 1 + (x * 2 + z) % 3; y++) m.box(20 + x * 11, 7 + y * 5, 2 + z * 5, 10, 5, 5, ((c) => (a) => a % 3 === 2 ? c : c)(CLOTH[(x * 3 + z * 5 + y * 2) % 7])); });
    go(ship, (t, q) => { q.x = mod(t * 5 + 260, 620) - 330; q.y = sin(t * .8) * .5; }, { z: 164 });
    const boat = c => fine(m => m.box(1, 0, 0, 12, 2, 5, c).box(0, 2, 0, 15, 1, 5, c).box(2, 2, 1, 11, 1, 3, K.br).box(6, 3, 2, 1, 14, 1, K.br).box(7, 5, 2, 1, 11, 1, K.wh).box(8, 5, 2, 2, 8, 1, K.wh).box(10, 5, 2, 2, 5, 1, K.or)); go(boat(K.rd), (t, q) => { q.x = 230 - mod(t * 6 + 90, 470); q.yaw = PI; q.y = sin(t * 1.4) * .6; }, { z: 158 }); go(boat(K.am), (t, q) => { q.x = 230 - mod(t * 5 + 330, 470); q.yaw = PI; q.y = sin(t * 1.2 + 2) * .6; }, { z: 190 });
    await rest();
    // rocket
    const rocket = fine(m => { m.tube(0, 5, 0, 5, 40, (x, j) => j < 3 ? K.dg : j === 14 || j === 15 ? K.or : j > 29 && j < 32 ? K.nv : K.wh); for (let j = 0; j < 13; j++) m.tube(0, 45 + j, 0, 5 * Math.sqrt(1 - j / 13), 1, j > 9 ? K.rd : K.or); for (const [x, z] of [[7, 0], [-7, 0], [0, 7], [0, -7]]) { m.tube(x, 3, z, 2, 20, (a, j) => j < 2 ? K.dg : j > 17 ? K.or : K.wh).tube(x, 23, z, 1, 3, K.or); } m.tube(0, 2, 0, 3, 3, K.bk).box(5, 34, -1, 1, 4, 3, K.scr).box(-1, 34, 5, 3, 4, 1, K.scr); });
    const lift = () => { const k = ss(4.3, 5, T); return k * k * 58; };
    const ship9 = go(rocket, (t, q) => { const h = lift(); q.y = 4 + h + (h > 40 ? sin(t * 1.4) * 1.5 : 0); q.x = -25 + (T > 4.15 && h < 30 ? sin(t * 60) * .18 : 0); }, { z: -73 });

    await rest();
    // loose cubes: smoke, flame, spray, conveyor boxes, helix, kites
    const N = 3200, pb = new Float32Array(N * 5), pc = new Uint8Array(pb.buffer); let pn = 0;
    const bit = (x, y, z, s, c) => { if (pn >= N) return; const o = pn++ * 5; pb[o] = x; pb[o + 1] = y; pb[o + 2] = z; const u = o * 4 + 12; pc[u] = c >> 16; pc[u + 1] = c >> 8 & 255; pc[u + 2] = c & 255; pc[u + 3] = LIT.has(c) ? 255 : 0; pb[o + 4] = s; };
    const h1 = n => { const a = sin(n * 127.1) * 43758.5453; return a - Math.floor(a); };
    const scatter = t => {
      pn = 0;
      for (const [k, x] of [122, 134].entries()) for (let i = 0; i < 34; i++) { const a = mod(t * .16 + i / 34 + k * .4, 1), n = i + k * 31; bit(x + a * 20 + sin(n + t) * 1.5, 48 + a * 34, -14 + h1(n) * 7 - 3, (1.1 + a * 2.6) * (1 - a * a), i % 3 ? K.lg : K.wh); }
      for (let i = 0; i < 9; i++) { const x = 112 + mod(t * 8 + i * 7.2, 64.8), ok = x > 145; bit(x, 5.7, 40, 5, K.tn); bit(x, 8.6, 40, 1.9, ok ? K.go : K.br); if (ok) bit(x, 5.7, 42.6, 2.4, K.go); }
      { const x = 145, a = Math.abs(sin(t * 3.4)); bit(x, 11.5 + a * 2.5, 40, 4, K.rd); }
      for (let i = 0; i < 44; i++) { const a = mod(t * 1.1 + i / 44, 1); bit(agri.x + (h1(i) - .5) * 9 * a, agri.y - a * 19, agri.z + (h1(i + 9) - .5) * 11 * a, .55, K.scr); }
      for (let i = 0; i < 60; i++) { const a = i * .21 + t * 1.1, y = 4 + i * .625, r = 6.5, cx = cos(a) * r, cz = sin(a) * r; bit(-40 + cx, y, 40 + cz, 1.4, K.pk); bit(-40 - cx, y, 40 - cz, 1.4, K.sk); if (i % 5 === 0) for (let j = -5; j <= 5; j++) bit(-40 + cx * j / 6, y, 40 + cz * j / 6, .7, j < 0 ? K.am : K.li); }
      for (let i = 0; i < 9; i++) { const a = mod(t * .4 + i / 9, 1); bit(-14 + sin(i * 3 + t) * 1.4, 19 + a * 16, 38 + cos(i * 5) * 1.3, 2.3 * (1 - a), K.go); }
      for (let i = 0; i < 6; i++) { const a = mod(t * .3 + i / 6, 1); bit(4 + sin(i + t) * 1.2, 17 + a * 11, 2, 1.8 * (1 - a), K.wh); }
      const KITE = [[K.or, 16, 54], [K.pk, 62, 56], [K.li, 84, 40], [K.sk, -4, 50], [K.rd, 40, 58]]; KITE.forEach(([c, x, z], i) => { const kx = x + sin(t * .7 + i * 2) * 7, ky = 28 + i * 3 + sin(t * 1.1 + i) * 4, kz = z + cos(t * .6 + i) * 5; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (Math.abs(a) + Math.abs(b) < 5) bit(kx + a * .7, ky + b * .7, kz, .7, a === 0 && b === 0 ? K.wh : a + b > 0 ? K.ye : c); for (let j = 1; j < 9; j++) bit(kx + sin(t * 3 + j * .6) * .8, ky - 3 - j * .8, kz, .5, c); for (let j = 0; j < 11; j++) { const k = j / 11; bit(mix(kx, x, k), mix(ky, 8, k) - sin(k * PI) * 4, mix(kz, z, k), .4, K.lg); } });
      { const [x, z] = craneAt(hook(t), t), y = hang(t); for (let j = 0; j < 14; j++) bit(x, mix(y + 3, 78, j / 14), z, .6, K.lg); }
      { const x = ship9.x, y = ship9.y, z = ship9.z, h = lift(), on = ss(4.12, 4.35, T); for (let i = 0; i < 10; i++) { const a = mod(t * .35 + i / 10, 1); if (on < .5) bit(-19 + a * 12, 6 + a * 7, -66 + h1(i) * 6, 3 * (1 - a), K.wh); }
        if (on > 0) { for (let i = 0; i < 420; i++) { const a = mod(t * 2.6 + h1(i), 1), r = (1 - a) * 3.5; bit(x + (h1(i + 40) - .5) * 2 * r, y + 2 - a * 26, z + (h1(i + 80) - .5) * 2 * r, (2.5 - a * 1.9) * on, a < .3 ? K.hot : a < .65 ? K.lamp : K.fire); }
          const sp = Math.max(0, 1 - h / 200) * on; for (let i = 0; i < 1100; i++) { const a = mod(t * .3 + h1(i), 1), an = h1(i + 7) * 2 * PI, r = 5 + Math.pow(a, .55) * 42; bit(-25 + cos(an) * r, 2 + h1(i + 3) * 13 * a + a * 5, -73 + sin(an) * r, (1.6 + h1(i + 5) * 3) * sin(Math.min(1, a * 1.15) * PI) * sp, i % 4 ? K.wh : i % 8 ? K.lg : K.am); } } }
    };

    // ---------- shaders
    const COM = `#version 300 es
precision highp float;`;
    const VIEW = `uniform vec3 r,u,b,fo;uniform vec4 pj;uniform float In;vec4 see(vec3 p){vec3 q=p-fo;return vec4(dot(r,q)*pj.x+pj.z,dot(u,q)*pj.y+pj.w,-dot(b,q)/900.,1.);}
float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5453);}
float lit(vec3 n){return .30+.70*max(n.y,0.)+.42*max(n.z,0.)+.16*max(n.x,0.)+.1*max(-n.z,0.);}
vec3 fall(vec3 c,vec3 v,float d,out float k){k=clamp((In-d*.0065)*1.5-h(floor(c*.34))*.5,0.,1.);k=k*k*(3.-2.*k);return c+(v-c)*k+vec3(0.,(1.-k)*46.,0.);}`;
    const VS = COM + `layout(location=0)in vec4 a;layout(location=1)in vec4 c;layout(location=2)in vec2 z;uniform mat3 R;uniform vec3 P,O;uniform float S,C;flat out vec3 id;out vec3 col;out vec2 q;flat out float em;` + VIEW + `
const vec2 Q[6]=vec2[6](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));
void main(){int d=int(a.w+.5),x=d/2;vec2 k0=Q[gl_VertexID];q=k0*z*C*2.;id=a.xyz*C*2.+vec3(a.w);k0=(k0*z+(k0*2.-1.)*.015);float s=float(d%2==0);vec3 n=vec3(0.),o,e;
if(x==0){n.x=s*2.-1.;o=vec3(s,k0);e=vec3(1.,z);}else if(x==1){n.y=s*2.-1.;o=vec3(k0.x,s,k0.y);e=vec3(z.x,1.,z.y);}else{n.z=s*2.-1.;o=vec3(k0,s);e=vec3(z,1.);}
n=R*n;if(dot(n,b)<=0.||S<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
vec3 m=R*(((a.xyz+e*.5)*C-O)*S)+P,v=R*(((a.xyz+o)*C-O)*S)+P;float k;v=fall(m,v,length((P+R*vec3(a.x*C,0.,a.z*C)-vec3(8.,0.,8.)).xz),k);
em=c.a;col=c.rgb*mix(lit(n),1.,c.a);gl_Position=k<=0.?vec4(2.,2.,2.,1.):see(v);}`;
    const VB = COM + `layout(location=0)in vec3 a;layout(location=1)in vec4 c;layout(location=2)in float s;out vec3 col;out vec2 q;flat out vec3 id;flat out float em;` + VIEW + `
const vec2 Q[6]=vec2[6](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));
void main(){id=vec3(0.);int f=gl_VertexID/6;q=Q[gl_VertexID%6];vec3 o=f==0?vec3(1.,q):f==1?vec3(q.x,1.,q.y):vec3(q,1.);vec3 n=vec3(f==0,f==1,f==2);float k;vec3 v=fall(a,a+(o-.5)*s,length(a.xz-8.),k);em=c.a;col=c.rgb*mix(lit(n),1.,c.a);gl_Position=k<=0.||s<=0.?vec4(2.,2.,2.,1.):see(v);}`;
    const DIM = `uniform vec4 mk;uniform vec3 rs;float dim(){vec2 w=vec2(gl_FragCoord.x/rs.x,1.-gl_FragCoord.y/rs.y);return mix(rs.z,1.,smoothstep(.82,1.3,length((w-mk.xy)/mk.zw)));}`;
    const FS = COM + `in vec3 col;in vec2 q;flat in vec3 id;flat in float em;out vec4 o;uniform float ed;` + DIM + `void main(){vec2 w=fwidth(q),g=fract(q),e=smoothstep(vec2(0.),w*1.2+.03,min(g,1.-g));float n=fract(sin(dot(vec3(floor(q+.001),0.)+id,vec3(12.99,78.23,37.72)))*43758.5453);o=vec4(col*(1.+(n-.5)*.11*(1.-em))*(1.-ed*(1.-e.x*e.y)*(1.-em))*dim(),1.);}`;
    const VG = COM + `out vec2 n;void main(){n=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(n,.9999,1.);}`;
    const FG = COM + `in vec2 n;out vec4 o;uniform vec3 r,u,b,fo,pt;uniform vec4 pj;uniform float In,t;` + DIM + `
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 k=(n-pj.zw)/pj.xy;vec3 g=normalize(vec3(b.x,0.,b.z));float se=b.y;vec3 p=vec3(fo.x,0.,fo.z)+r*k.x-g*((k.y+fo.y*u.y)/se);
p.xz*=2.;vec2 c=floor(p.xz),d=mod(c,6.),id=floor(c/6.);vec3 col=vec3(0.);
float dot_=step(d.x+d.y,.5),ra=length(id*3.-pt.xy),near=pt.z*smoothstep(34.,4.,ra),H=h2(id);
vec3 br=H<.25?vec3(.95,.33,.11):H<.5?vec3(1.,.71,.12):H<.75?vec3(.21,.68,.3):vec3(.35,.7,.94);
col=mix(vec3(.15),br,near)*dot_;if(near>.35&&H>.62)col=max(col,br*near*.75*step(d.x,2.5)*step(d.y,2.5));
if(c.y>302.&&c.y<392.){float row=c.y,x=c.x+floor(t*(6.+4.*h2(vec2(row,1.)))),w=step(.62,h2(vec2(floor(x/9.),row)));float e=min(c.y-302.,392.-c.y);w=max(w*.85,step(e,2.5));vec3 wa=mix(vec3(.10,.27,.62),vec3(.27,.62,.93),h2(vec2(floor(x/9.),row+9.)));col=mix(vec3(.02,.06,.17),wa,w);}
o=vec4(col*dim()*smoothstep(0.,.8,In),1.);}`;

    const par = gl.getExtension('KHR_parallel_shader_compile'), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const make = (v, f) => { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); p.parts = [a, b]; return p; };
    const good = p => gl.getProgramParameter(p, gl.LINK_STATUS) || (p.parts.forEach(x => console.error(gl.getShaderInfoLog(x))), false);
    const pv = make(VS, FS), pq = make(VB, FS), pg = make(VG, FG), all = [pv, pq, pg];
    const begin = async () => {
      if (gl.isContextLost() || !all.every(good)) return fail();
      const vao = (q, half) => { const { n, buf } = pack(q), a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.SHORT, false, 16, 0); gl.vertexAttribDivisor(0, 1); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 16, 8); gl.vertexAttribDivisor(1, 1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.UNSIGNED_BYTE, false, 16, 12); gl.vertexAttribDivisor(2, 1); return { a, n, C: half ? .5 : 1 }; };
      const small = await mesh(W1, true); for (const x of sown) small.push(x); const lands = [vao(await mesh(world, true)), vao(small, true)]; W1.v.clear(); world.v.clear(); sown.length = 0; for (const m of cache.keys()) { cache.set(m, vao(await mesh(m, false), m.fine)); m.v.clear(); }
      const loose = gl.createVertexArray(), lb = gl.createBuffer(); gl.bindVertexArray(loose); gl.bindBuffer(gl.ARRAY_BUFFER, lb); gl.bufferData(gl.ARRAY_BUFFER, pb.byteLength, gl.DYNAMIC_DRAW);
      [[0, 3, gl.FLOAT, false, 0], [1, 4, gl.UNSIGNED_BYTE, true, 12], [2, 1, gl.FLOAT, false, 16]].forEach(([i, n, ty, nm, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, nm, 20, o); gl.vertexAttribDivisor(i, 1); });
      const empty = gl.createVertexArray(), names = ['r', 'u', 'b', 'fo', 'pj', 'In', 'mk', 'rs', 'ed', 'R', 'P', 'O', 'S', 'C', 't', 'pt'], U = new Map(all.map(p => [p, Object.fromEntries(names.map(n => [n, gl.getUniformLocation(p, n)]))]));
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

      // camera stops: where it looks (x, height, z), how close, and where that point sits on a wide screen and on a phone (0-1 from the top left)
      const CAM = [[6, 8, 4, 1, .665, .55, .5, .70], [38, 9, 10, 2.0, .70, .56, .5, .62], [124, 8, 42, 1.55, .69, .55, .56, .60], [48, 34, -74, 1.55, .70, .56, .5, .62], [-14, 42, -62, 1.18, .67, .56, .5, .62]];
      let W = 1, H = 1, ql = 1, tall = false, enter = calm ? 9 : 0, on = false, raf = 0, last = 0, mean = .016, slow = 0;
      const size = () => { W = cv.clientWidth || 1; H = cv.clientHeight || 1; tall = W < 861 && H > W; const d = Math.min(devicePixelRatio || 1, 2) * ql; cv.width = Math.round(W * d); cv.height = Math.round(H * d); };
      const goal = q => 1 + [.13, .34, .54, .75].reduce((s, a) => s + clamp((q - a) / .14), 0);

      const draw = t => {
        const at = clamp(T - 1, 0, 4), i = Math.min(3, Math.floor(at)), f = ss(0, 1, at - i), c = CAM[i].map((v, n) => mix(v, CAM[i + 1][n], f)), hop = 1 - .16 * sin(f * PI);
        const px = (tall ? Math.max(W / 150, H / 330) : Math.max(W / 343, H / 214)) * (tall ? 1 + (c[3] - 1) * .55 : c[3]) * hop;
        const A = PI / 4 + ptr.x * .05 + sin(t * .11) * .025, E = .6155 - ptr.y * .025, sa = sin(A), ca = cos(A), se = sin(E), ce = cos(E), r = [ca, 0, -sa], b = [ce * sa, se, ce * ca], u = [-se * sa, ce, -se * ca];
        const ox = (tall ? c[6] : c[4]) * 2 - 1, oy = 1 - (tall ? c[7] : c[5]) * 2, pj = [px * 2 / W, px * 2 / H, ox, oy], k = ss(0, .5, at);
        // the same view backwards: which spot of ground is under the pointer
        { const X = (ptr.mx - ox) / pj[0], Y = (ptr.my - oy) / pj[1] + c[1] * ce, D = -Y / se; ptr.gx = c[0] + ca * X + sa * D; ptr.gz = c[2] - sa * X + ca * D; }
        const mk = tall ? [.5, mix(.22, .10, k), 1.3, mix(.33, .21, k)] : [.19, mix(.47, .5, k), mix(.35, .29, k), mix(.42, .34, k)], fl = calm ? 1 : tall ? .13 : .12;
        gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const set = p => { const q = U.get(p); gl.useProgram(p); gl.uniform3fv(q.r, r); gl.uniform3fv(q.u, u); gl.uniform3fv(q.b, b); gl.uniform3f(q.fo, c[0], c[1], c[2]); gl.uniform4fv(q.pj, pj); gl.uniform1f(q.In, enter); gl.uniform4fv(q.mk, mk); gl.uniform3f(q.rs, cv.width, cv.height, fl); gl.uniform1f(q.ed, .2 * ss(1.6, 4.5, px / 2 * cv.width / W)); return q; };
        let q = set(pv); gl.uniformMatrix3fv(q.R, false, [1, 0, 0, 0, 1, 0, 0, 0, 1]); gl.uniform3f(q.P, 0, 0, 0); gl.uniform3f(q.O, 0, 0, 0); gl.uniform1f(q.S, 1); for (const g of lands) { gl.uniform1f(q.C, g.C); gl.bindVertexArray(g.a); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, g.n); }
        for (const o of movers) {
          o.f(t, o); if (o.s <= 0) continue;
          const dx = o.x - c[0], dy = o.y - c[1], dz = o.z - c[2], X = (ca * dx - sa * dz) * pj[0] + ox, Y = (u[0] * dx + ce * dy + u[2] * dz) * pj[1] + oy, mx = 90 * pj[0], my = 90 * pj[1]; if (X < -1 - mx || X > 1 + mx || Y < -1 - my || Y > 1 + my) continue;
          const cy = cos(o.yaw), sy = sin(o.yaw), cs = cos(o.spin), sn = sin(o.spin), g = cache.get(o.m);
          gl.uniformMatrix3fv(q.R, false, [cy * cs, sn, -sy * cs, -cy * sn, cs, sy * sn, sy, 0, cy]); gl.uniform3f(q.P, o.x, o.y, o.z); gl.uniform3f(q.O, o.px, o.py, o.pz); gl.uniform1f(q.S, o.s); gl.uniform1f(q.C, g.C); gl.bindVertexArray(g.a); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, g.n);
        }
        scatter(t); q = set(pq); gl.bindVertexArray(loose); gl.bindBuffer(gl.ARRAY_BUFFER, lb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pb, 0, pn * 5); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, pn);
        q = set(pg); gl.uniform1f(q.t, t); gl.uniform3f(q.pt, ptr.gx, ptr.gz, ptr.on); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const frame = now => {
        if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt; enter += dt;
        const r = hero.getBoundingClientRect(), g = goal(clamp(-r.top / Math.max(1, r.height - innerHeight))); T = T ? T + (g - T) * (1 - Math.exp(-dt * 6)) : g;
        mean += (dt - mean) * .04; if (++slow > 100 && mean > .027 && ql > .6) { ql -= .14; slow = 0; mean = .016; size(); } // still slow after a moment: draw fewer pixels
        ptr.x += (ptr.tx - ptr.x) * .05; ptr.y += (ptr.ty - ptr.y) * .05; ptr.on += ((ptr.in ? 1 : 0) - ptr.on) * .1; draw(clock);
      };
      const run = v => { if (v === on) return; on = v; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } };
      ptr.mx = ptr.my = 0; clock = 12;
      cv.addEventListener('webglcontextlost', () => { run(false); fail(); });
      if (calm) { const still = () => { size(); T = 1; draw(12); }; still(); addEventListener('resize', still); } else {
        size(); new ResizeObserver(size).observe(cv);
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
