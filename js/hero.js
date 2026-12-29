/* Home hero: a small shop grows into a business as you scroll. Each stage is one group of services:
   start (the shop opens), protect (its name board), certify (certificates on the wall), fund (new floors), expand (new branches).
   Plain WebGL2, no library. Everything is built from rounded boxes, cylinders and wedges. */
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
    const box = (x, y, z, w, h, d, c, o = {}) => { const q = { k: 0, x, y: y + h / 2, z, w: w / 2, h: h / 2, d: d / 2, r: Math.min(o.r ?? .05, w / 2, h / 2, d / 2), c: hex(c), e: 0, yaw: 0, tip: 0, at: 0, fx: 'pop', ...o }; q.r = Math.min(o.r ?? .05, w / 2, h / 2, d / 2); parts.push(q); return q; };
    const cyl = (x, y, z, rad, h, c, o) => box(x, y, z, rad * 2, h, rad * 2, c, { k: 1, r: .03, ...o });
    const ball = (x, y, z, rad, c, o) => box(x, y - rad, z, rad * 2, rad * 2, rad * 2, c, { r: rad, ...o });
    const wedge = (x, y, z, w, h, d, c, o) => box(x, y, z, w, h, d, c, { k: 2, ...o, r: 0 });
    const text = (s, x, y, z, w, h, c, o = {}) => texts.push({ s, x, y, z, w: w / 2, h: h / 2, col: c, yaw: 0, at: 0, ...o });

    const tree = (x, z, s, at) => { cyl(x, G, z, .09 * s, 1.1 * s, '#96694a', { at, fx: 'up' }); [[0, 1.75, 0, .72], [.36, 1.4, .2, .5], [-.34, 1.45, -.12, .52]].forEach(([a, b, c, r], i) => ball(x + a * s, G + b * s, z + c * s, r * s, i ? GREEN : LEAF, { at: at + .06 + i * .03, sway: s })); };
    const person = (x, z, c, at) => { cyl(x, G, z, .17, .78, c, { r: .15, at, bob: x * 7 + z }); ball(x, G + .96, z, .17, '#b57b56', { at: at + .02, bob: x * 7 + z }); };
    const pave = (x, z, w, d, at) => box(x, 0, z, w, G, d, '#f4eee5', { r: .11, at, fx: 'up' });
    const win = (x, y, z, w, h, at, side, e = .1) => side ? (box(x, y, z, .1, h + .18, w + .18, WHITE, { at }), box(x + .03, y + .09, z, .1, h, w, GLASS, { at, e, r: .02 })) : (box(x, y, z, w + .18, h + .18, .1, WHITE, { at }), box(x, y + .09, z + .03, w, h, .1, GLASS, { at, e, r: .02 }));
    const awning = (x, y, z, w, n, c, at) => { for (let i = 0; i < n; i++) box(x - w / 2 + (i + .5) * w / n, y, z + .62, w / n - .01, .09, 1.5, i % 2 ? WHITE : c, { tip: .42, at: at + i * .012, r: .04 }); };

    // stage one: the shop
    pave(0, 0, 9.2, 7.6, 0);
    box(0, G, F - 4.7, 6, 3, .2, WARM, { at: .12, fx: 'up', e: .62 }); box(-3.1, G, F - 2.4, .2, 3, 4.8, CREAM, { at: .16, fx: 'up' }); box(3.1, G, F - 2.4, .2, 3, 4.8, CREAM, { at: .2, fx: 'up' });
    box(0, G, F - 2.4, 6.2, .06, 4.6, '#dcc3a2', { at: .1, e: .35 });
    box(-2.8, G, F - .1, .8, 3, .22, CREAM, { at: .22, fx: 'up' }); box(.95, G, F - .1, .35, 3, .22, CREAM, { at: .24, fx: 'up' }); box(2.1, G, F - .1, 2, .85, .22, CREAM, { at: .24, fx: 'up' }); box(2.95, G, F - .1, .35, 3, .22, CREAM, { at: .26, fx: 'up' }); box(0, G + 2.45, F - .1, 6.2, .55, .22, CREAM, { at: .28 });
    box(1.95, G + .85, F - .12, 1.7, 1.6, .06, '#8fb2d6', { at: .3, e: .2 }); box(1.95, G + .85, F - .06, .06, 1.6, .08, WHITE, { at: .32 }); box(1.95, G + 1.62, F - .06, 1.7, .06, .08, WHITE, { at: .32 });
    box(0, G + 3, F - 2.4, 6.8, .28, 5.2, STONE, { at: .36, fx: 'drop', r: .08 });
    [0, 1, 2].forEach(r => { box(-.75, G + .75 + r * .72, F - 4.3, 3.6, .07, .5, WOOD, { at: .3 }); for (let i = 0; i < 9; i++) box(-2.35 + i * .4, G + .82 + r * .72, F - 4.25, .28, .26 + (i * 7 + r * 5) % 4 * .06, .3, [OR, NAVY, YEL, GREEN, WHITE][(i * 3 + r * 2) % 5], { at: .32 + i * .006, e: .55, r: .03 }); });
    box(-.9, G, F - 1.3, 2.5, .95, .7, WOOD, { at: .34, e: .3 }); box(-.9, G + .95, F - 1.3, 2.7, .08, .85, WHITE, { at: .36 }); box(-.1, G + 1.03, F - 1.3, .5, .36, .3, INK, { at: .4 }); person(-1.3, F - 2.2, NAVY, .5);
    awning(0, G + 2.42, F, 6.6, 11, OR, .5);
    box(-.72, G, F + .02, 3.3, 2.45, .1, GREY, { at: .2, shut: 1 });
    [[-3.6, F + .75, OR], [-2.85, F + .8, YEL], [-3.25, F + 1.35, LEAF]].forEach(([x, z, c], i) => { box(x, G, z, .62, .38, .5, WOOD, { at: .6 + i * .03 }); for (let j = 0; j < 6; j++) ball(x - .19 + j % 3 * .19, G + .42, z - .11 + (j > 2 ? .22 : 0), .12, c, { at: .66 + i * .03 }); });
    cyl(3.75, G, F + .5, .26, .42, OR, { at: .62 }); ball(3.75, G + .75, F + .5, .42, LEAF, { at: .66 });
    tree(-3.95, -1.3, 1.15, .5); tree(4.0, -2.9, 1, .56);
    person(-1.6, F + 1.1, OR, .7); person(2.1, F + 1.15, NAVY, .75);

    // empty plots, pegged out from the start
    const plots = [[12.2, 0, 8.8, 7.6], [0, -10.6, 9.2, 7.2], [12.2, -10.6, 8.8, 7.2]];
    plots.forEach(([x, z, w, d], n) => { const o = { at: .7 + n * .06, out: 4.02 + n * .12, r: .02 }; [-1, 1].forEach(a => { [-1, 1].forEach(b => box(x + a * w / 2, 0, z + b * d / 2, .14, .75, .14, OR, o)); box(x + a * w / 2, .5, z, .05, .05, d, WHITE, o); box(x, .5, z + a * d / 2, w, .05, .05, WHITE, o); }); });

    // stage two: the name goes up
    [-2.2, 2.2].forEach(x => box(x, G + 2.9, F + .02, .12, .5, .3, INK, { at: 1.05 }));
    box(-.35, G + 3.05, F + .3, 5.1, 1.12, .2, NAVY, { at: 1.16, fx: 'drop', r: .09 }); text('Your brand', -.35, G + 3.61, F + .41, 4.6, .98, '#fff', { at: 1.16, fx: 'drop' });
    cyl(2.9, G + 3.5, F + .3, .64, .22, OR, { at: 1.5, tip: PI / 2, r: .06 }); cyl(2.9, G + 3.58, F + .39, .53, .06, WHITE, { at: 1.52, tip: PI / 2, r: .01 }); cyl(2.9, G + 3.58, F + .4, .46, .06, OR, { at: 1.54, tip: PI / 2, r: .01 }); text('R', 2.9, G + 3.63, F + .44, .8, .8, '#fff', { at: 1.5 });

    // stage three: the certificates
    ['GST', 'FSSAI', 'ISO', 'Udyam', 'ZED', 'IEC'].forEach((s, i) => { const z = F - 1 - i % 3 * 1.42, y = G + 1.62 - (i > 2 ? 1.28 : 0), at = 2.12 + i * .11; box(3.24, y, z, .1, 1.12, 1.24, WOOD, { at }); box(3.27, y + .08, z, .1, .96, 1.08, WHITE, { at, r: .02 }); text(s, 3.33, y + .66, z, 1, .42, '#12407f', { at, yaw: PI / 2 }); box(3.3, y + .3, z + .14, .06, .05, .5, '#cfd6de', { at, r: .01 }); cyl(3.33, y + .22, z - .32, .13, .05, OR, { at: at + .1, yaw: PI / 2, tip: PI / 2, r: .02 }); });
    person(4.05, .9, OR, 2.6); person(4.1, -.5, '#7d5839', 2.7);

    // stage four: two new floors, put up by a crane
    [0, 1].forEach(f => { const y = G + 3.28 + f * 2.75, at = 3.2 + f * .26; box(0, y, F - 2.4, 6.4, 2.5, 4.8, f ? CREAM : '#fdeee0', { at, fx: 'drop', r: .06 }); box(0, y + 2.5, F - 2.4, 6.8, .25, 5.2, f ? OR : WHITE, { at: at + .06, fx: 'drop', r: .08 });
      for (let i = 0; i < 4; i++) win(-2.35 + i * 1.57, y + .98, F + .02, 1.02, 1.12, at + .13 + i * .015, 0, .16); for (let i = 0; i < 3; i++) win(3.22, y + .8, F - 1 - i * 1.42, .92, 1.2, at + .15 + i * .015, 1); });
    const top = G + 8.78; for (let i = 0; i < 3; i++) { box(-1.9 + i * 1.5, top + .3, F - 1.5, 1.36, .07, 1.5, NAVY, { tip: .42, at: 3.74 + i * .03, r: .02 }); box(-1.9 + i * 1.5, top, F - 2, .1, .6, .1, GREY, { at: 3.72 }); }
    cyl(2.2, top + .35, F - 3.7, .68, 1.15, INK, { at: 3.8, r: .16 }); [-.4, .4].forEach(a => box(2.2 + a, top, F - 3.7, .12, .4, .9, GREY, { at: 3.76 }));
    const cr = { at: 3, out: 4.05 }; for (let i = 0; i < 9; i++) box(-3.95, G + i * 1.4, -3.05, .42 - i % 2 * .1, 1.42, .42 - i % 2 * .1, YEL, { ...cr, at: 3 + i * .018, r: .03 });
    [[2.6, 7.6, .28], [-1.7, 2.2, .28]].forEach(([x, w, h]) => box(x, G + 12.4, 0, w, h, .3, YEL, { ...cr, at: 3.17, jib: 1 })); box(-2.4, G + 11.8, 0, .9, .8, .6, INK, { ...cr, at: 3.18, jib: 1 }); box(0, G + 12.3, 0, .7, .8, .7, OR, { ...cr, at: 3.17, jib: 1 }); box(5.2, G + 10.1, 0, .05, 2.4, .05, INK, { ...cr, at: 3.2, jib: 1 }); box(5.2, G + 9.7, 0, .7, .4, .7, OR, { ...cr, at: 3.2, jib: 1 });

    // stage five: a second branch, a factory and an office
    plots.forEach(([x, z, w, d], n) => pave(x, z, w, d, 4.06 + n * .12));
    { const x = 12.2, at = 4.16; box(x, G, F - 2.4, 6, 3.2, 4.6, CREAM, { at, fx: 'drop' }); box(x, G + 3.2, F - 2.4, 6.4, .26, 5, WHITE, { at: at + .05, fx: 'drop' }); box(x - 1.1, G + .1, F - .08, 3, 2.3, .1, WARM, { at: at + .1, e: .6 }); [-1.1].forEach(a => box(x + a, G + .1, F - .02, .07, 2.3, .06, WHITE, { at: at + .1 })); box(x + 1.75, G, F - .08, 1.2, 2.3, .1, NAVY, { at: at + .1 }); awning(x, G + 2.42, F, 6.2, 9, NAVY, at + .14);
      box(x, G + 3.3, F + .2, 4.4, 1, .18, OR, { at: at + .26, fx: 'drop', r: .09 }); text('Your brand', x, G + 3.8, F + .3, 4, .86, '#fff', { at: at + .26, fx: 'drop' }); for (let i = 0; i < 3; i++) win(x + 3.02, G + 1.2, F - 1 - i * 1.3, .85, 1.1, at + .16, 1); tree(x + 3.75, F - .2, .95, at + .3); tree(x - 3.7, -2.6, 1.1, at + .34); person(x - 1.5, F + 1.2, GREEN, at + .4); person(x + .2, F + 1.4, OR, at + .44); }
    { const z = -10.8, at = 4.3; box(0, G, z, 7.6, 3, 5, '#e6ebf1', { at, fx: 'drop' }); for (let i = 0; i < 4; i++) { wedge(-2.85 + i * 1.9, G + 3, z, 1.9, 1.15, 5, i % 2 ? '#dfe5ec' : WHITE, { at: at + .06 + i * .03 }); } for (let i = 0; i < 3; i++) box(-2.4 + i * 1.6, G, z + 2.5, 1.2, 1.9, .1, i === 1 ? OR : NAVY, { at: at + .16 }); for (let i = 0; i < 3; i++) win(3.82, G + 1, z + 1.4 - i * 1.4, 1, 1.1, at + .16, 1); [0, 1].forEach(i => { cyl(-3 + i * 1, G + 3, z - 1.9, .3, 3.6 - i * .7, WHITE, { at: at + .2 }); cyl(-3 + i * 1, G + 6.1 - i * .7, z - 1.9, .33, .34, OR, { at: at + .24 }); }); tree(3.9, z + 2.9, 1, at + .3); }
    { const x = 12.2, z = -10.8, at = 4.42; for (let f = 0; f < 5; f++) { const y = G + f * 2.1; box(x, y, z, 5, 1.9, 4.4, NAVY, { at: at + f * .045, fx: 'drop', r: .04, e: .05 }); box(x, y + 1.8, z, 5.4, .32, 4.8, WHITE, { at: at + .02 + f * .045, fx: 'drop', r: .06 }); for (let i = 0; i < 5; i++) box(x - 2 + i, y, z + 2.22, .12, 1.85, .12, WHITE, { at: at + .04 + f * .045 }); for (let i = 0; i < 4; i++) box(x + 2.52, y, z - 1.6 + i * 1.07, .12, 1.85, .12, WHITE, { at: at + .04 + f * .045 }); } box(x - .8, G + 10.6, z, 1.6, .9, 1.6, STONE, { at: at + .26 }); tree(x - 3.6, z + 2.7, 1.15, at + .3); tree(x + 3.6, z + 2.5, .95, at + .34); }

    // traffic: the auto is there from the first day, the rest arrive with the business
    const cars = []; const car = (o, f) => { const n = parts.length; f(); parts.slice(n).forEach(q => { q.car = o; q.at = o.at; q.fx = 'pop'; }); cars.push(o); };
    const wheel = (x, z, r = .25) => cyl(x, r - .08, z, r, .16, INK, { tip: PI / 2, r: .05 });
    const auto = o => car(o, () => { box(-.15, .3, 0, 1.75, .62, 1.1, '#2f8f52', { r: .16 }); box(.86, .32, 0, .5, .6, .7, '#2f8f52', { r: .16 }); box(-.12, 1.62, 0, 1.75, .2, 1.16, YEL, { r: .1 }); box(-.92, .8, 0, .14, .9, 1.06, YEL); box(.72, .85, 0, .06, .8, .95, '#a9c6e2', { e: .15 }); [-.5, .5].forEach(z => box(.05, .85, z, .07, .8, .07, INK)); box(-.45, .85, 0, .5, .35, .9, INK, { r: .1 }); wheel(.95, 0); wheel(-.6, .5); wheel(-.6, -.5); });
    const van = (o, c, s) => car(o, () => { box(-.25, .3, 0, 2, 1.45, 1.2, c, { r: .14 }); box(1, .3, 0, .75, .8, 1.14, c, { r: .16 }); box(.86, .95, 0, .3, .62, 1.06, GLASS, { r: .08, e: .1 }); box(-.3, .72, 0, 1.92, .26, 1.24, s, { r: .02 }); [-.75, .85].forEach(x => { wheel(x, .52); wheel(x, -.52); }); });
    auto({ at: .7, u: .02, n: 0, hx: 5.45, hz: 4.65 }); van({ at: .85, u: .52, n: 0, hx: 5.45, hz: 4.65 }, WHITE, OR);
    van({ at: 4.5, u: .1, n: 1, hx: 5.3, hz: 4.7 }, OR, WHITE); auto({ at: 4.56, u: .6, n: 1, hx: 5.3, hz: 4.7 }); van({ at: 4.62, u: .3, n: 2, hx: 5.5, hz: 4.4 }, NAVY, WHITE); van({ at: 4.6, u: .27, n: 0, hx: 5.45, hz: 4.65 }, WHITE, NAVY);
    const loop = (o, t) => { const r = 1.3; let s = (o.u + t * .034) % 1 * 2, half = s >= 1 ? 2 : 0; s %= 1; const L = (A, B) => 2 * (A - r) + PI * r / 2, l1 = L(o.hx), l2 = L(o.hz); let d = s * (l1 + l2), k = half, A = o.hx, B = o.hz; if (d > l1) { d -= l1; k++; [A, B] = [B, A]; }
      let x, z, a = 0; if (d < 2 * (A - r)) { x = d - (A - r); z = B; } else { a = (d - 2 * (A - r)) / r; x = A - r + Math.sin(a) * r; z = B - r + Math.cos(a) * r; }
      const y = k * PI / 2, c = Math.round(Math.cos(y)), q = Math.round(Math.sin(y)), [cx, cz] = [[0, 0], [12.2, 0], [0, -10.6]][o.n]; o.X = cx + x * c + z * q; o.Z = cz - x * q + z * c; o.Y = y + a; };

    /* ---------- drawing ---------- */
    const HEAD = `#version 300 es
    precision highp float; precision highp sampler2DShadow;
    `, VS = HEAD + `layout(location=0) in vec3 c; layout(location=1) in vec3 n; layout(location=2) in vec4 p; layout(location=3) in vec4 h; layout(location=4) in vec4 col; layout(location=5) in float tip;
    uniform mat4 M,S; out vec3 P,N; out vec4 C,Q; out vec2 T;
    void main(){ vec3 v=h.w>0.?c*(h.xyz-h.w)+n*h.w:c*h.xyz, m=h.w>0.?n:normalize(n/max(h.xyz,vec3(1e-4)));
      float a=cos(tip),b=sin(tip); v.yz=vec2(v.y*a-v.z*b,v.y*b+v.z*a); m.yz=vec2(m.y*a-m.z*b,m.y*b+m.z*a); a=cos(p.w);b=sin(p.w); v.xz=vec2(v.x*a+v.z*b,v.z*a-v.x*b); m.xz=vec2(m.x*a+m.z*b,m.z*a-m.x*b);
      P=v+p.xyz; N=m; C=col; T=c.xy*.5+.5; Q=S*vec4(P+m*.06,1.); gl_Position=M*vec4(P,1.); }`;
    const FS = HEAD + `in vec3 P,N; in vec4 C,Q; in vec2 T; uniform int K; uniform vec3 L,E; uniform sampler2DShadow D; uniform sampler2D X; uniform float px,nt,asp,time; uniform vec3 A,B,Dc,Ls,La,Bk; uniform vec3 disc; out vec4 o;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float block(vec2 p,vec2 c,vec2 h){ vec2 q=abs(p-c)-h+.4; return length(max(q,0.))+min(max(q.x,q.y),0.)-.4; }
    float puff(vec2 p,vec2 c,float s){ p=(p-c)/s; float d=min(min(length(p)-.30,length(p-vec2(.34,-.07))-.22),min(length(p+vec2(.34,.09))-.20,length(p-vec2(.62,-.15))-.13)); d=min(d,length(p+vec2(.58,.17))-.11); return smoothstep(.012,-.012,max(d,-.22-p.y)); }
    float shade(){ vec3 q=Q.xyz*.5+.5; if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.)))) return 1.; float s=0.; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) s+=texture(D,vec3(q.xy+vec2(i,j)*px*1.3,q.z-.0012)); return s/9.; }
    void main(){
      if(K==1){ float a=texture(X,mix(C.xy,C.zw,vec2(T.x,1.-T.y))).a; vec3 k=N.x>.5?vec3(.07,.25,.5):vec3(1.); o=vec4(k,1.)*a; return; }
      if(K==3){ // sky: a colour for each stage, the sun, a few clouds, stars at night
        vec2 u=T*2.-1.; u.x*=asp; vec3 k=mix(B,A,smoothstep(.22,1.,T.y)); vec2 c=vec2(disc.x*asp,disc.y); float d=length(u-c), low=smoothstep(-.75,.35,(u.y-c.y)/disc.z);
        k=mix(k,Dc,.42*exp(-max(d-disc.z,0.)*2.6)*low); k=mix(k,Dc,smoothstep(.004,-.004,d-disc.z)*low*.92);
        float w=asp*2.+2.4, z=min(1.,.55+asp*.3), cl=0.; for(int i=0;i<5;i++){ float f=float(i); vec2 q=vec2(mod(f*w*.23+time*(.012+.004*f),w)-w*.5,.80-.17*mod(f*2.,3.)); cl=max(cl,puff(u,q,z*(.42+.16*mod(f*3.,2.)))*(.55+.12*f)); }
        k=mix(k,mix(vec3(1.),A*1.5+.05,nt),cl*mix(.85,.45,nt));
        vec2 g=T*vec2(asp,1.)*26., id=floor(g); float r=hash(id); k+=nt*smoothstep(0.,.12,d-disc.z)*step(.80,r)*smoothstep(.07,.02,length(fract(g)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.7))*smoothstep(.45,.85,T.y)*(.45+.4*sin(time*1.5+r*60.));
        o=vec4(k+(hash(gl_FragCoord.xy)-.5)/255.,1.); return; }
      float s=shade();
      if(K==2){ // floor: roads around every block, then the shadows
        float f=1.-smoothstep(.55,1.,length(T-.5)*2.); vec2 p=P.xz; float d=block(p,vec2(0.),vec2(4.6,3.8)), a=1.-smoothstep(1.96,2.04,d);
        float e=block(p,vec2(12.2,0.),vec2(4.4,3.8)); a=max(a,1.-smoothstep(1.96,2.04,e/max(Bk.x,.01))); d=mix(d,min(d,e),step(.5,Bk.x));
        e=block(p,vec2(0.,-10.6),vec2(4.6,3.6)); a=max(a,1.-smoothstep(1.96,2.04,e/max(Bk.y,.01))); d=mix(d,min(d,e),step(.5,Bk.y));
        e=block(p,vec2(12.2,-10.6),vec2(4.4,3.6)); a=max(a,1.-smoothstep(1.96,2.04,e/max(Bk.z,.01))); d=mix(d,min(d,e),step(.5,Bk.z));
        vec2 g=vec2(dFdx(d),dFdy(d)), gx=vec2(dFdx(p.x),dFdy(p.x)), gz=vec2(dFdx(p.y),dFdy(p.y)); float along=abs(dot(g,gx))/dot(gx,gx)>abs(dot(g,gz))/dot(gz,gz)?p.y:p.x;
        float dash=(1.-smoothstep(.045,.075,abs(d-1.6)))*smoothstep(.42,.46,fract(along*.7));
        vec3 k=mix(mix(B*.80,B*.62+.03,nt),vec3(1.),dash*mix(.9,.55,nt)); float sha=(1.-s)*mix(.42,.5,nt); k*=1.-sha; float al=a*.9; al=al+(1.-al)*sha; vec3 fl=mix(B*.36,k,a); o=vec4(fl,1.)*al*f; return; }
      vec3 n=normalize(N); float d=max(dot(n,L),0.)*s, up=n.y*.5+.5; vec3 v=normalize(E-P), hv=normalize(L+v);
      vec3 li=mix(vec3(.50,.46,.43),vec3(.60,.63,.70),up)*La*mix(.72,1.,smoothstep(0.,1.1,P.y))+vec3(1.02,.92,.78)*Ls*d*.62;
      float pane=step(.04,C.a)*step(C.a,.25)*nt, on=C.a<.08?step(.42,hash(floor(vec2(P.x-P.z,P.y/2.1)+.5))):1.; vec3 base=mix(C.rgb,vec3(1.,.62,.22),pane*on); float glow=mix(C.a,1.,max(pane*on,step(.25,C.a)*nt*.6));
      vec3 k=base*mix(li,vec3(1.08),glow)+vec3(.10)*pow(max(dot(n,hv),0.),40.)*s+vec3(.05)*pow(1.-max(dot(n,v),0.),4.);
      o=vec4(pow(min(k,vec3(1.)),vec3(1./2.2)),1.); }`;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
    const make = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
    const pr = make(VS, FS), pd = make(VS, HEAD + 'void main(){}');
    if (!pr || !pd) fail(); else {
      const U = Object.fromEntries(['M', 'S', 'K', 'L', 'E', 'D', 'X', 'px', 'nt', 'asp', 'time', 'A', 'B', 'Dc', 'Ls', 'La', 'Bk', 'disc'].map(k => [k, gl.getUniformLocation(pr, k)])), UD = gl.getUniformLocation(pd, 'M');
      // meshes: each vertex keeps its corner and its normal, so corners stay round at any size
      const nz = (a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; }, quad = (V, a, b, c, d) => V.push(...a, ...b, ...c, ...a, ...c, ...d);
      const rbox = () => { const V = [], st = [[-1, 1], [-1, .41], [-1, 0], [1, 0], [1, .41], [1, 1]]; for (let f = 0; f < 3; f++) for (const s of [-1, 1]) { const at = (i, j) => { const [a, t] = st[i], [b, u] = st[j], c = [], n = nz(a * t, b * u, s), m = []; c[f] = s; c[(f + 1) % 3] = a; c[(f + 2) % 3] = b; m[f] = n[2]; m[(f + 1) % 3] = n[0]; m[(f + 2) % 3] = n[1]; return [...c, ...m]; }; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) quad(V, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); } return V; };
      const rcyl = () => { const V = [], n = 22, R = [[0, -1, 0, -1], [1, -1, 0, -1], [1, -1, .71, -.71], [1, -1, 1, 0], [1, 1, 1, 0], [1, 1, .71, .71], [1, 1, 0, 1], [0, 1, 0, 1]], at = (i, j) => { const a = i / n * 2 * PI, [c, y, m, u] = R[j]; return [Math.cos(a) * c, y, Math.sin(a) * c, Math.cos(a) * m, u, Math.sin(a) * m]; }; for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) quad(V, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); return V; };
      const prism = () => { const V = [], a = [-1, -1], b = [1, -1], c = [-1, 1], v = (p, z, n) => [...p, z, ...n]; for (const s of [-1, 1]) V.push(...v(a, s, [0, 0, s]), ...v(b, s, [0, 0, s]), ...v(c, s, [0, 0, s])); [[a, b, [0, -1, 0]], [b, c, [1, 1, 0]], [c, a, [-1, 0, 0]]].forEach(([p, q, n]) => quad(V, v(p, -1, n), v(q, -1, n), v(q, 1, n), v(p, 1, n))); return V; };
      const flat = () => { const V = []; quad(V, [-1, -1, 0, 0, 0, 1], [1, -1, 0, 0, 0, 1], [1, 1, 0, 0, 0, 1], [-1, 1, 0, 0, 0, 1]); return V; };
      const mesh = (V, max) => { const va = gl.createVertexArray(), ib = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); });
        const data = new Float32Array(max * 13); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); [[2, 4, 0], [3, 4, 16], [4, 4, 32], [5, 1, 48]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 52, o); gl.vertexAttribDivisor(l, 1); }); return { va, ib, data, n: 0, v: V.length / 6 }; };
      const kinds = [rbox(), rcyl(), prism()].map((V, k) => mesh(V, Math.max(1, parts.filter(q => q.k === k).length))), words = mesh(flat(), texts.length), ground = mesh(flat(), 1), sky = mesh(flat(), 1);
      const put = (m, ...v) => { m.data.set(v, m.n++ * 13); }, send = m => { gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.data, 0, m.n * 13); }, show = m => { if (!m.n) return; gl.bindVertexArray(m.va); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.v, m.n); };

      // lettering, drawn once into a texture
      const tx = gl.createTexture(), atlas = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1024; c.height = 1024; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; const rows = {}; let y = 0;
        texts.forEach(t => { const H = 118; if (!rows[t.s]) { const W = Math.min(1000, H * t.w / t.h); let f = 92; g.font = `600 ${f}px "DM Sans",Arial,sans-serif`; f *= Math.min(1, W * .94 / g.measureText(t.s).width); g.font = `600 ${f}px "DM Sans",Arial,sans-serif`; g.fillText(t.s, W / 2 + 4, y + H / 2 + 5); rows[t.s] = [4 / 1024, y / 1024, (W + 4) / 1024, (y + H) / 1024]; y += H; } t.uv = rows[t.s]; });
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.activeTexture(gl.TEXTURE0); };
      atlas();
      const SM = matchMedia('(pointer:coarse)').matches ? 1536 : 2048, sm = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, sm); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sm, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const view = (r, u, b, e) => { const d = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]); return [[r[0], u[0], b[0]], [r[1], u[1], b[1]], [r[2], u[2], b[2]], [d(r), d(u), d(b)]]; };
      const LD = nz(-.50, .80, .62), LA = Math.atan2(LD[0], LD[2]), LE = Math.asin(LD[1]);
      const frameOf = (A, E) => { const cE = Math.cos(E), sE = Math.sin(E), s = Math.sin(A), c = Math.cos(A); return { b: [cE * s, sE, cE * c], u: [-sE * s, cE, -sE * c], r: [c, 0, -s] }; };
      // one camera position per stage: turn, height, distance, and the point it looks at
      const CAM = [[.50, .21, 37, 2.1, 0, 0], [.20, .22, 34, 2.6, 0, 0], [1.02, .24, 34, 2.3, .6, 0], [.60, .27, 58, 6, 0, 0], [.62, .50, 86, 2.6, 5.2, -4.6]];
      // a day passes while the business grows: sky, floor, sun, sunlight, shade, night
      const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255), DAY = [
        ['#74c5f8', '#d3edfc', '#fff0b3', [1, 1, 1], [1, 1, 1], 0], ['#3d97ee', '#b5dcfa', '#fff4c9', [1, 1, 1], [1, 1, 1], 0], ['#4fc4b4', '#cdf1e4', '#fff6cf', [1, 1, 1], [1, 1, 1], 0],
        ['#ff9f45', '#ffdfa6', '#ff6a2b', [1.15, .93, .70], [1.02, .92, .84], 0], ['#0a1a47', '#2f3f85', '#ff8650', [.50, .46, .78], [.44, .47, .80], 1]].map(([a, b, d, l, m, n]) => [...rgb(a), ...rgb(b), ...rgb(d), ...l, ...m, n]);
      let W = 1, H = 1, wide = true, p = 0, T = 0, clock = 0, last = 0, on = false, raf = 0; const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
      const size = () => { W = cv.clientWidth; H = cv.clientHeight; wide = W > 860 || W > H; const d = Math.min(devicePixelRatio || 1, wide ? 1.75 : 2); cv.width = Math.round(W * d); cv.height = Math.round(H * d); };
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
          put(kinds[q.k], x, y, z, yaw, w * s, h * s, d * s, q.r * Math.min(1, s), q.c[0], q.c[1], q.c[2], q.e, q.tip);
        }
        for (const q of texts) { const k = pose(q); if (!k) continue; const s = q.fx === 'drop' ? Math.min(1, .3 + k) : k; put(words, q.x, q.y + (q.fx === 'drop' ? (1 - k) * 5 : 0), q.z, q.yaw, q.w * s, q.h * s, 1, 0, ...q.uv, 0); }
        // camera
        const at = clamp(T - 1, 0, 4), i = Math.min(3, Math.floor(at)), f = ss(0, 1, at - i), c = CAM[i].map((v, n) => mix(v, CAM[i + 1][n], f)), intro = T < 1 ? (1 - ss(0, 1, T)) : 0;
        const A = c[0] + ptr.x * .10 + Math.sin(t * .22) * .035 - intro * .5, E = c[1] - ptr.y * .035 + intro * .12, asp = W / H, R = c[2] * (wide ? Math.max(1, 1.72 / asp) : Math.max(1.55, .98 / asp)) * (1 + intro * .12), tg = [c[4], c[3], c[5]];
        const { b, u, r } = frameOf(A, E), e = tg.map((v, n) => v + b[n] * R), foc = 1 / Math.tan(.19), sx = wide ? mix(mix(.47, .40, ss(0, 1, at)), .34, ss(3, 4, at)) : 0, sy = wide ? -.06 : mix(-.36, -.22, ss(0, .5, at)), nr = R * .3, fr = R * 2.6, za = (fr + nr) / (nr - fr), zb = 2 * fr * nr / (nr - fr);
        const M = view(r, u, b, e).flatMap(([x, y, z], n) => [foc / asp * x - sx * z, foc * y - sy * z, za * z + (n === 3 ? zb : 0), -z]);
        const rad = mix(13, 24, ss(3, 4, at)), l = frameOf(LA, LE), lc = [tg[0], 2, tg[2]], S = view(l.r, l.u, l.b, lc).flatMap(([x, y, z], n) => [x / rad, y / rad, -z / 45, n === 3 ? 1 : 0]);
        put(ground, tg[0], 0, tg[2], 0, 34, 34, 1, 0, 0, 0, 0, 0, -PI / 2); sky.n = 0; put(sky, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0); [...kinds, words, ground, sky].forEach(send);
        const hue = ss(0, .5, at - i), day = DAY[i].map((v, n) => mix(v, DAY[i + 1][n], hue)), grow = n => clamp((T - 4.06 - n * .12) / .13);
        gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(pd); gl.uniformMatrix4fv(UD, false, S); kinds.forEach(show);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(pr); gl.uniformMatrix4fv(U.M, false, M); gl.uniformMatrix4fv(U.S, false, S); gl.uniform3fv(U.L, LD); gl.uniform3fv(U.E, e); gl.uniform1i(U.D, 0); gl.uniform1i(U.X, 1); gl.uniform1f(U.px, 1 / SM);
        ['A', 'B', 'Dc', 'Ls', 'La'].forEach((k, n) => gl.uniform3fv(U[k], day.slice(n * 3, n * 3 + 3))); gl.uniform1f(U.nt, day[15]); gl.uniform1f(U.asp, asp); gl.uniform1f(U.time, t); gl.uniform3f(U.Bk, grow(0), grow(1), grow(2));
        gl.uniform3f(U.disc, sx + (wide ? .02 : .08), mix(wide ? .24 : -.06, wide ? .42 : -.06, ss(3, 4, at)), Math.min(wide ? .60 : .5, asp * .72)); gl.depthMask(false); gl.uniformMatrix4fv(U.M, false, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); gl.uniform1i(U.K, 3); show(sky); gl.uniformMatrix4fv(U.M, false, M);
        gl.enable(gl.BLEND); gl.uniform1i(U.K, 2); show(ground); gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1i(U.K, 0); kinds.forEach(show);
        gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1i(U.K, 1); show(words); gl.depthMask(true);
      }
      function frame(now) {
        if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
        const r = hero.getBoundingClientRect(); p = clamp(-r.top / Math.max(1, r.height - innerHeight)); const g = goal(p);
        T = T < 1 && g < 1.01 ? Math.min(1, T + dt / 2.6) : T + (g - T) * (1 - Math.exp(-dt * 6)); // opens by itself, then follows the scroll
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
    }
  }
}
