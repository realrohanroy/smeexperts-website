/* SME Experts. Scenes are placed from scroll position; js/scrollcraft.js drives cues, rails and counts. */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, calm = root.classList.contains('calm'), touch = matchMedia('(pointer:coarse)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  // phones keep their own native scrolling; a mouse wheel gets smoothing
  const lenis = !calm && !touch && window.Lenis ? new Lenis({ lerp: .1 }) : null;
  const goTo = y => lenis ? lenis.scrollTo(y, { duration: 1.3 }) : scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
  const top = el => el.getBoundingClientRect().top + scrollY;
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));
  const slide = seg => { const b = $('[aria-pressed=true]', seg), i = $('i', seg); i.style.width = b.offsetWidth + 'px'; i.style.transform = `translateX(${b.offsetLeft}px)`; };
  const seen = (el, r = el.getBoundingClientRect()) => r.top < innerHeight && r.bottom > 0 ? r : null;
  const pin = el => { const r = seen(el); return r && clamp(-r.top / (r.height - innerHeight)); };
  const draws = [], sizes = []; // each scene adds a draw (per scroll frame) and a size (per resize)
  let dirty = true;

  // with motion off nothing is pinned, so the engine sees ordinary sections
  if (calm) $$('[data-sc-act=pin],[data-sc-act=pan]').forEach(a => a.removeAttribute('data-sc-act'));
  $$('.ink').forEach(p => { p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span>${w.replace(/&/g, '&amp;')}</span>`).join(' '); });
  const sc = window.ScrollCraft?.mount(document.body);

  /* corridor: boards are placed by a small perspective formula, so each is a single flat layer */
  if ($('#hall')) {
    const hall = $('#hall'), room = $('#room'), boards = $$('.board'), says = $$('.says article'), hseg = $('#hseg'), hbtn = $$('button', hseg);
  const P = 1000, GAP = 760; let v, stageNow = 0;
  function measure() {
    const W = room.clientWidth, H = room.clientHeight, tall = W < H || (innerWidth <= 860 && H >= 560), low = H < 560;
    v = tall ? { x: W * .12, y: H * .54, dx: W * .3, w: Math.min(W * .56, 380), h: Math.min(H * .4, 430) } : { x: W * .47, y: H * .44, dx: W * .19, w: Math.min(W * .25, 400), h: Math.min(H * .78, 640) };
    v.top = tall ? -v.h * .42 : -v.h * .47; if (low) v.h = H * 1.1;
    boards.forEach(b => { b.style.width = v.w + 'px'; b.style.height = v.h + 'px'; });
    const s = (W - v.x) / (v.dx + v.w), a = v.y + v.top * 1.12 * s, z = v.y + (v.top + v.h) * s; // wall edge meets the right side
    $('#wall').style.clipPath = `polygon(${v.x}px ${v.y}px,100% ${a}px,100% ${z}px)`;
  }
  function drawHall(p) {
    boards.forEach((b, n) => {
      const d = p - n, s = P / (P - Math.min(d * GAP, 900)), o = d > 0 ? 1 - ss(.28, .7, d) : clamp(1 + (d + 3) * .5) * (1 + d * .13);
      b.style.visibility = o > .01 ? 'visible' : 'hidden'; b.style.opacity = o; b.style.zIndex = 9 + Math.ceil(d);
      b.style.transform = `translate(${v.x + v.dx * s}px,${v.y + v.top * s}px) scale(${s})`;
    });
    says.forEach((a, n) => { const d = p - n, o = (n ? ss(-.42, -.14, d) : 1) * (n < 4 ? 1 - ss(.14, .42, d) : 1); a.style.visibility = o > .01 ? 'visible' : 'hidden'; a.style.opacity = o; a.style.translate = calm ? '' : `0 ${-d * 60}px`; });
    const now = Math.round(p); if (now !== stageNow) { stageNow = now; room.dataset.stage = now; press(hbtn, hbtn[now]); slide(hseg); }
  }
  hbtn.forEach((b, n) => b.onclick = () => goTo(hall.offsetTop + n / 4 * (hall.offsetHeight - room.offsetHeight)));
    sizes.push(() => { measure(); drawHall(stageNow); }); draws.push(() => { const h = seen(hall); if (h) drawHall(clamp(-h.top / (h.height - room.offsetHeight)) * 4); });
  }

  /* the file: papers gather into a folder, the folder is filed, a certificate rises out of it */
  const file = $('#process');
  if (file && !calm) {
    const scene = $('#fscene'), back = $('.fback', scene), front = $('.front', scene), cert = $('.cert', scene), sheets = $$('.sheet', scene), beam = $('.fbeam'), line = $('#fbar i'), btn = $$('#fbar button'); let G;
    // where each paper starts, as a share of the free area, with its own depth and tilt
    const wide = [[.47, .31, .92, -9], [.68, .27, .78, 7], [.93, .34, 1.02, 12], [.54, .68, .82, 10], [.98, .70, .86, -8], [.74, .50, 1.12, -4], [.80, .88, .74, 14], [.50, 1.0, .9, -13]];
    const tall = [[.14, .33, .92, -9], [.52, .27, .78, 6], [.90, .34, 1.0, 11], [.32, .62, .82, 10], [.96, .64, .86, -8], [.60, .52, 1.08, -4], [.76, .82, .74, 13], [.08, .78, .96, -12]];
    sizes.push(() => { const W = root.clientWidth, H = $('.fstage').clientHeight, m = W <= 860 && H > 500; G = { W, H, m, u: m ? Math.min(W * .62, H * .33) : Math.min(W * .36, H * .6), cx: m ? W / 2 : W * .7, cy: m ? H * .36 : H * .52 }; scene.style.setProperty('--u', G.u + 'px'); });
    draws.push(() => {
      const p = pin(file); if (p === null) return; const { W, H, m, u, cx, cy } = G, fh = u * .74, pos = m ? tall : wide, areaH = m ? H * .56 : H;
      const rise = ss(.3, .46, p), sink = ss(.74, .95, p), nod = Math.sin(clamp((p - .58) / .12) * Math.PI);
      scene.style.transform = `translate3d(${cx - u / 2}px,${cy - fh / 2}px,0)`;
      const fx = m ? mix(W, 0, rise) : 0, fy = (m ? u * .2 : mix(H * .95, u * .2, rise)) + sink * u * (m ? .16 : .62) + nod * u * .03, tilt = `rotate(${mix(8, 0, rise) - nod * 2.5}deg)`;
      back.style.transform = front.style.transform = `translate3d(${fx}px,${fy}px,0) ${tilt}`;
      sheets.forEach((s, i) => {
        const [x, y, z, r] = pos[i], t = ss(.2 + i * .016, .42 + i * .018, p), drop = ss(.5, .6, p), float = (p * 340 - 40) * (z - .55), bob = (i - 3.5);
        const x0 = x * W - cx, y0 = y * areaH - cy - float, x1 = bob * u * .035, y1 = mix(-u * (m ? .12 : .16) - Math.abs(bob) * 3, u * .24, drop) + (p > .58 ? fy - u * .2 : 0);
        s.style.transform = `translate3d(${mix(x0, x1, t)}px,${mix(y0, y1, t) - Math.sin(t * Math.PI) * u * .12}px,0) rotate(${mix(r, bob * mix(2.6, .8, drop), t)}deg) scale(${mix(z, mix(.96, .9, drop), t)})`; s.style.visibility = p > .76 ? 'hidden' : 'visible';
      });
      const c = ss(.7, .92, p); cert.style.visibility = p > .66 ? 'visible' : 'hidden'; cert.style.transform = `translate3d(0,${mix(u * .22, -u * (m ? .3 : .1), c)}px,0) rotate(${mix(-3, m ? 0 : 2.5, c)}deg) scale(${mix(.78, m ? 1.06 : 1.16, c)})`;
      beam.style.transform = `translate3d(${mix(26, m ? 0 : 14, p)}%,0,0)`; beam.style.opacity = mix(.25, 1, ss(.62, .95, p));
      line.style.transform = `scaleX(${p})`; const n = p < .255 ? 0 : p < .505 ? 1 : p < .71 ? 2 : 3; btn.forEach((b, i) => b.classList.toggle('now', i === n));
    });
    btn.forEach((b, i) => b.onclick = () => goTo(top(file) + [.1, .38, .62, .96][i] * (file.offsetHeight - innerHeight)));
  }

  /* service page: the documents leave the folder and become the checklist */
  const shero = $('.shero');
  if (shero && !calm) {
    const scene = $('.sscene'), back = $('.fback', scene), front = $('.front', scene), tag = $('.tag', scene), slips = $$('.slip', scene), copy = $('.scopy'); let G;
    sizes.push(() => {
      const W = root.clientWidth, H = $('.sstage').clientHeight, m = W <= 860 && H > 500, n = slips.length, cols = m || n > 4 ? 2 : n > 2 ? 2 : 1, rows = Math.ceil(n / cols), pad = parseFloat(getComputedStyle(copy).left);
      const x0 = m ? pad : W * .46, x1 = W - pad, y0 = m ? $('.sdoc').offsetTop + $('.sdoc').offsetHeight + 22 : 110, y1 = H - (m ? 104 : 50), gp = m ? 10 : 16, pw = (x1 - x0 - gp * (cols - 1)) / cols, ph = Math.min(m ? H * .15 : 150, (y1 - y0 - gp * (rows - 1)) / rows);
      const free = m ? H - 116 - (copy.offsetTop + copy.offsetHeight) : H, u = m ? Math.min(W * .56, Math.max(130, free * .92)) : Math.min(W * .32, H * .56);
      const gy = m ? y0 : (H + 40 - rows * ph - (rows - 1) * gp) / 2;
      G = { W, H, m, u, cols, pw, ph, gp, x0, gy, cx: m ? W * .5 : W * .74, cy: m ? H - 112 - u * .37 : H * .56 }; scene.style.setProperty('--u', u + 'px'); scene.style.setProperty('--pw', pw + 'px'); scene.style.setProperty('--ph', ph + 'px');
    });
    draws.push(() => {
      const p = pin(shero); if (p === null) return; const { W, H, m, u, cols, pw, ph, gp, x0, gy, cx, cy } = G, fh = u * .74, go = ss(.3, .72, p), n = slips.length, f0 = u * (m ? .8 : .74) / pw;
      scene.style.transform = `translate3d(${cx - u / 2}px,${cy - fh / 2}px,0)`; const fy = go * H * .8 + p * 20;
      back.style.transform = `translate3d(0,${fy}px,0)`; front.style.transform = `translate3d(0,${fy + p * 26}px,0)`; tag.style.transform = `translate3d(0,${fy * 1.25 - p * 60}px,0)`;
      $('#hlight').style.transform = `translate3d(${mix(8, 24, p)}%,0,0)`;
      slips.forEach((s, i) => {
        const t = ss(.22 + i * .02, .58 + i * .025, p), k = i - (n - 1) / 2, c = i % cols, r = Math.floor(i / cols);
        const x1 = x0 + c * (pw + gp) + pw / 2 - cx, y1 = gy + r * (ph + gp) + ph / 2 - cy, fan = ss(0, .3, p), y2 = -fh * .3 - (n - i) * u * mix(.018, .034, fan) - Math.min(ph * f0 * .2, 20);
        s.style.transform = `translate3d(${mix(k * u * .022, x1, t)}px,${mix(y2, y1, t) - Math.sin(t * Math.PI) * 60}px,0) rotate(${mix(k * mix(2, 3.2, fan), 0, t)}deg) scale(${mix(Math.min(f0, 1.1), 1, t)})`;
      });
    });
  }

  /* lines of text that ink in, rows that slide, steps that light, cards that stack */
  $$('.ink').forEach(p => { const w = $$('span', p); if (!calm) draws.push(() => { const r = seen(p); if (!r) return; const k = clamp((innerHeight * .88 - r.top) / (r.height + innerHeight * .34)) * (w.length + 6); w.forEach((s, i) => { s.style.opacity = .16 + .84 * clamp((k - i) / 6); }); }); });
  if (!calm) $$('.slide:not(.help) li>span').forEach((s, i) => draws.push(() => { const r = seen(s.parentNode); if (r) s.style.transform = `translate3d(${(i % 2 ? 1 : -1) * (1 - ss(1, .55, r.top / innerHeight)) * -root.clientWidth * .12}px,0,0)`; }));
  const sline = $('.sline'); if (sline && !calm) { const L = $$('li', sline); draws.push(() => { const r = seen(sline); if (!r) return; const y = innerHeight * .62 - r.top; sline.style.setProperty('--k', clamp((y - 18) / (r.height - 58))); L.forEach(l => l.classList.toggle('lit', l.offsetTop + 10 < y)); }); }
  const deck = $$('.deck article'); if (deck.length && !calm) draws.push(() => { if (innerWidth > 860) deck.forEach((a, i) => { const n = deck[i + 1]; if (!n) return; const k = 1 - clamp((n.getBoundingClientRect().top - 96) / innerHeight); a.style.transform = `scale(${1 - k * .05})`; }); });
  // a stacked card taller than the screen scrolls through before it holds
  if (deck.length) sizes.push(() => deck.forEach(a => { a.style.top = innerWidth > 860 ? Math.min(96, innerHeight - a.offsetHeight - 20) + 'px' : ''; }));

  /* light, header, numbers, map */
  const head = $('#head'), sun = $('#sun'), beams = $$('.beam'), meet = $('#meet'), art = $('.art'), nums = $$('[data-n]'), tilt = $('#tilt');
  const solid = document.body.classList.contains('svcs'); // the services page opens on a dark ground
  draws.push(y => {
    const vh = innerHeight; head.classList.toggle('on', y > 30 || solid); if (calm) return; let r;
    sun.style.transform = `translate3d(0,${-Math.min(y * .16 / (1 + y * .00012), vh * .95)}px,0)`;
    if (meet && (r = seen(meet))) meet.style.setProperty('--k', ss(.62, -.12, r.top / vh));
    if (art && (r = seen(art))) art.style.setProperty('--k', ss(1, .3, r.top / vh));
    beams.forEach(b => { if (r = seen(b.parentNode)) b.style.transform = `translate3d(${(r.top / vh) * 9}%,${-(r.top / vh) * 5}%,0)`; });
    nums.forEach(n => { const q = seen(n); if (q) n.textContent = Math.round(n.dataset.n * ss(1, .62, q.top / vh)).toLocaleString('en-IN') + '+'; });
  });
  /* map callouts sit above their pins */
  function place() {
    const g = tilt.parentNode.getBoundingClientRect(), [a, b] = $$('.pin', tilt).map(x => x.getBoundingClientRect()), small = innerWidth <= 560;
    [[$('.c1'), a, small ? -84 : -84], [$('.c2'), b, small ? -196 : -110]].forEach(([c, r, top]) => {
      const x = r.left + r.width * .42 - g.left; c.style.top = top + 'px'; c.style.height = r.top - g.top - top - 4 + 'px'; c.style.left = x + 'px';
      const room = innerWidth - x - 14; c.style.width = Math.min(270, room) + 'px';
    });
    if (small) { const c = $('.c2'), x = b.left + b.width * .42; Object.assign(c.style, { left: 'auto', right: innerWidth - x + 'px', width: Math.min(230, x - 14) + 'px', borderLeft: 0, borderRight: '1.5px solid var(--or)', padding: '0 14px 0 0', textAlign: 'right' }); c.classList.add('flip'); $('.c1').style.width = '210px'; }
    else $('.c2').classList.remove('flip'), ['right', 'borderLeft', 'borderRight', 'padding', 'textAlign'].forEach(k => $('.c2').style[k] = '');
  }
  if (tilt) sizes.push(place);

  /* companies by state: the map and the list point at each other, a label sits just under the state */
  const by = $('#bystate');
  if (by) {
    const g = tilt.parentNode, spot = $('#spot'), dots = $$('.dots [data-s]', tilt), rows = $$('[data-s]', by), all = $('#sall'); let kept = 0;
    const show = i => {
      dots.forEach((d, k) => d.classList.toggle('on', k === i)); rows.forEach((r, k) => r.classList.toggle('on', k === i));
      const [n, , c, t] = rows[i].children, b = document.createElement('b'); b.textContent = n.textContent; spot.replaceChildren(b, `${c.textContent} ${t.textContent}`); spot.hidden = false;
      const o = g.getBoundingClientRect(), r = $('path', dots[i]).getBoundingClientRect(), w = spot.offsetWidth;
      const x = Math.max(12, Math.min(o.width - w - 12, r.left + r.width / 2 - o.left - w / 2)), y = r.bottom - o.top + 12;
      spot.style.transform = `translate(${x}px,${y}px)`;
    };
    const keep = i => { kept = i; rows.forEach((r, k) => r.setAttribute('aria-pressed', k === i)); show(i); };
    [dots, rows].forEach(list => list.forEach((x, i) => { x.onclick = () => keep(i); if (!touch) { x.onmouseenter = () => show(i); x.onmouseleave = () => show(kept); } }));
    all.onclick = () => { const on = by.classList.toggle('open'); all.setAttribute('aria-expanded', on); all.textContent = on ? 'Show fewer' : `Show all ${rows.length}`; };
    keep(0); sizes.push(() => show(kept));
  }

  /* one loop, one resize pass */
  const segs = $$('.seg'); let last = -1, ro = 0;
  const re = () => { segs.forEach(slide); sizes.forEach(f => f()); sc?.layout?.(); dirty = true; };
  function tick(t) { lenis?.raf(t); const y = scrollY; if (y !== last || dirty) { last = y; dirty = false; draws.forEach(f => f(y)); } requestAnimationFrame(tick); }
  re(); new ResizeObserver(() => { cancelAnimationFrame(ro); ro = requestAnimationFrame(re); }).observe(document.body); addEventListener('resize', re); addEventListener('load', re); document.fonts?.ready.then(re); requestAnimationFrame(tick);
  // the scenes gain their height from script, so a link like index.html#process is placed again once they have it
  const land = () => { const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (t && t.id !== 'main') scrollTo({ top: top(t) - (t.id === 'process' || t.id === 'services' ? 0 : 60), behavior: 'instant' }); };
  if (location.hash) { land(); addEventListener('load', () => setTimeout(land, 60), { once: true }); }

  /* finder */
  let pick = null; const finder = $('.finder');
  if (finder) {
  const q = $('#q'), sb = $$('#stages button'), hits = $$('#hits li'); let g = 'all', open = false;
  const alias = { start: 'company incorporation register', protect: 'ip ipr legal brand', certify: 'certificate licence license', fund: 'grant subsidy scheme funding', expand: 'branding online seo social media' };
  hits.forEach(l => { l.key = (l.textContent + ' ' + alias[l.dataset.g]).toLowerCase(); });
  function filter() { const s = q.value.trim().toLowerCase().split(/\s+/); let n = 0; hits.forEach(l => { const ok = (g === 'all' || l.dataset.g === g) && s.every(w => l.key.includes(w)); l.hidden = !ok; n += ok; }); $('#none').hidden = n > 0; finder.classList.toggle('short', !open && g === 'all' && !q.value.trim());  }
  pick = f => { g = f; press(sb, sb.find(b => b.dataset.f === f)); filter(); };
  sb.forEach(b => b.onclick = () => pick(b.dataset.f)); q.oninput = filter; $('#more').onclick = () => { open = true; filter(); }; filter();
    const go = $('#go'); if (go) go.onsubmit = e => { e.preventDefault(); document.activeElement.blur(); q.value = $('#goq').value; pick('all'); goTo(innerWidth <= 860 && q.value.trim() ? top($('#hits')) - 110 : top(finder) - 10); };
  }

  document.addEventListener('click', e => {
    const ask = e.target.closest('a[data-ask]'); if (ask) mem.set({ ...(mem.get() || { f: ['', '', '', ''] }), s: ask.dataset.type, ask: ask.dataset.ask });
    const a = e.target.closest('a[href^="#"]'); if (!a || a.id === 'mail') return; const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); if (a.dataset.filter && pick) { $('#q').value = ''; pick(a.dataset.filter); }
    goTo(t.id === 'main' ? 0 : t.id === 'process' || t.id === 'services' ? top(t) : top(t) - 60); if (t.id !== 'main') { t.tabIndex = -1; t.style.outline = 'none'; t.focus({ preventScroll: true }); }
  });

  /* reviews and team */
  /* client videos: two columns drift past each other; a press opens the player, which loads only then */
  const cols = $('#vcols');
  if (cols) {
    const all = $$('a', cols), list = all.filter(a => a.tabIndex === 0).sort((a, b) => a.dataset.i - b.dataset.i), N = list.length, vd = $('#vd'); let now = 0;
    const play = i => {
      now = (i + N) % N; const a = list[now], f = document.createElement('iframe'), nm = $('.nm b', a).textContent;
      f.title = 'Video review from ' + nm; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.v}?autoplay=1&playsinline=1&rel=0`; $('#vscreen').replaceChildren(f);
      $('#vdn').textContent = nm; $('#vdb').textContent = a.dataset.b; $('#vdt').textContent = $('.nm>span:last-child', a).textContent; $('.vinfo', vd).dataset.g = a.parentNode.dataset.g;
      $('#vds').textContent = a.dataset.t; $('#vds').href = a.dataset.s; $('#vdy').href = a.href;
    };
    all.forEach(a => a.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !vd.showModal) return;
      e.preventDefault(); const r = a.getBoundingClientRect(); play(+a.dataset.i); vd.showModal(); lenis?.stop(); root.classList.add('playing');
      if (!calm) { const s = $('#vscreen').getBoundingClientRect(), k = r.width / s.width; $('.vbox', vd).animate([{ transformOrigin: '0 0', transform: `translate(${r.left - s.left}px,${r.top - s.top}px) scale(${k})`, opacity: 0 }, { opacity: 1, offset: .4 }, { transformOrigin: '0 0', transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
    });
    $$('.vnav button', vd).forEach(b => b.onclick = () => vd.open && play(now + +b.dataset.d));
    $('.vx', vd).onclick = () => vd.close(); vd.onclick = e => { if (e.target === vd) vd.close(); };
    vd.onclose = () => { $('#vscreen').replaceChildren(); root.classList.remove('playing'); lenis?.start(); list[now].focus({ preventScroll: true }); };
    // keyboard: bring the focused client to the middle of its moving column
    list.forEach(a => a.addEventListener('focus', () => {
      const ul = a.closest('ul'), an = ul.getAnimations()[0]; if (!an || !a.matches(':focus-visible')) return;
      const half = ul.offsetHeight / 2, y = ((a.parentNode.offsetTop - ul.offsetTop - (ul.parentNode.clientHeight - a.offsetHeight) / 2) % half + half) % half, d = an.effect.getComputedTiming().duration;
      an.currentTime = (ul.className === 'vdown' ? 1 - y / half : y / half) * d; requestAnimationFrame(() => ul.parentNode.scrollIntoView({ block: 'center' }));
    }));
    const st = $('#still'); st.onclick = () => { const on = $('#goog').classList.toggle('still'); $('span', st).textContent = on ? 'Resume movement' : 'Pause movement'; };
  }

  /* Google score: one star per review. They start as a night sky and gather into the figure */
  const sky = $('#sky');
  if (sky) {
    const box = $('#goog'), num = $('#num'), g = sky.getContext('2d'), marks = $('#gkey').dataset.marks.split(',').flatMap(x => { const [k, n] = x.split(':').map(Number); return Array(n).fill(k); }), M = marks.length;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const st = marks.map(k => ({ k, r: rnd(), u: rnd(), v: rnd(), x: 0, y: 0, ox: 0, oy: 0, vx: 0, vy: 0 })), order = st.map((_, i) => i).sort(() => rnd() - .5);
    let W = 0, H = 0, gap = 14, mouse = null, live = 0, key = '';
    const star = new Path2D(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .46 : 1, a = i * Math.PI / 5; star[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), -r * Math.cos(a)); } star.closePath();
    // find a grid that lays exactly M points inside the figure
    const sample = () => {
      const b = $('b', num), cs = getComputedStyle(b), fs = parseFloat(cs.fontSize), c = document.createElement('canvas'), nw = num.clientWidth, nh = num.clientHeight; c.width = nw; c.height = nh; const q = c.getContext('2d', { willReadFrequently: true });
      q.font = `600 ${fs}px ${cs.fontFamily}`; const real = q.measureText(b.textContent).width; q.font = `600 ${Math.min(fs, fs * nw / real * .98)}px ${cs.fontFamily}`; const m = q.measureText(b.textContent); q.fillText(b.textContent, 0, (nh + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      const px = q.getImageData(0, 0, nw, nh).data; let best = null;
      for (let s = nh / 9; s > nh / 40; s *= .992) for (let o = 0; o < 4; o++) {
        const pts = []; for (let y = s * (o % 2) / 2, row = 0; y < nh; y += s * .87, row++) for (let x = (row % 2 ? s / 2 : 0) + s * (o >> 1) / 4; x < nw; x += s) if (px[((y | 0) * nw + (x | 0)) * 4 + 3] > 120) pts.push([x, y]);
        if (pts.length >= M && (!best || pts.length < best.pts.length)) best = { pts, s }; if (best && best.pts.length === M) return best; if (pts.length > M * 1.25) return best;
      }
      return best;
    };
    const lay = () => {
      const r = box.getBoundingClientRect(), n = num.getBoundingClientRect(), k = [r.width, r.height, n.top - r.top, n.width, document.fonts?.status].join(); if (k === key || !r.width) return; key = k;
      const dpr = Math.min(2, devicePixelRatio); W = r.width; H = r.height; sky.width = W * dpr; sky.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const b = sample(); if (!b) return; gap = b.s; order.forEach((i, j) => { const p = b.pts[Math.floor(j * b.pts.length / M)]; st[i].x = n.left - r.left + p[0]; st[i].y = n.top - r.top + p[1]; });
    };
    const draw = t => {
      const r = box.getBoundingClientRect(), n = num.getBoundingClientRect(), p = calm ? 1 : clamp((innerHeight * .98 - n.top) / (innerHeight * .62)); g.clearRect(0, 0, W, H); g.lineWidth = .16;
      for (const s of st) {
        const e = ss(s.r * .35, .65 + s.r * .35, p), sx = s.u * W, sy = s.v * H, bend = Math.sin(e * Math.PI) * 60 * (s.r - .5); let x = mix(sx, s.x, e) + bend, y = mix(sy, s.y, e) - bend;
        if (!calm) { const dx = x + s.ox - (mouse ? mouse[0] : 1e5), dy = y + s.oy - (mouse ? mouse[1] : 1e5), q = Math.hypot(dx, dy), f = q < 90 ? (1 - q / 90) * 3.4 : 0; s.vx = (s.vx + dx / (q || 1) * f - s.ox * .07) * .84; s.vy = (s.vy + dy / (q || 1) * f - s.oy * .07) * .84; s.ox += s.vx; s.oy += s.vy; x += s.ox; y += s.oy; }
        const z = mix(gap * (.14 + s.r * .22), gap * .56, e), tw = calm ? 1 : mix(.45 + .55 * Math.abs(Math.sin(t / 900 + s.u * 40)), .9 + .1 * Math.sin(t / 700 + s.u * 40), e);
        g.save(); g.translate(x, y); g.rotate((1 - e) * (s.u - .5) * 5); g.scale(z, z); g.globalAlpha = tw; if (s.k > 3) { g.fillStyle = s.k === 5 ? '#ffc64a' : '#fff1cf'; g.fill(star); } else { g.strokeStyle = '#ffc64a'; g.stroke(star); } g.restore();
      }
    };
    const loop = t => { draw(t); live = requestAnimationFrame(loop); };
    sizes.push(() => { lay(); if (calm) draw(0); });
    if (!calm) { new IntersectionObserver(([e]) => { cancelAnimationFrame(live); if (e.isIntersecting) live = requestAnimationFrame(loop); }).observe(box); if (!touch) { box.onpointermove = e => { const r = box.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; }; box.onpointerleave = () => mouse = null; } }
  }
  const cast = $$('#cast li'), show = l => cast.forEach(c => c.classList.toggle('on', c === l)); cast.forEach(l => { const b = $('button', l); b.onclick = () => show(l); b.onfocus = () => show(l); if (!touch) l.onmouseenter = () => show(l); });

  /* enquiry: no server yet, so it prepares an email the visitor sends */
  const mem = { get: () => { try { return JSON.parse(sessionStorage.enquiry2 || 'null'); } catch { return null; } }, set: x => { try { sessionStorage.enquiry2 = JSON.stringify(x); } catch { } } };
  if ($('#form')) {
  const form = $('#form'), F = ['name', 'phone', 'email', 'msg'].map(k => $('#f-' + k)), radios = $$('[name=service]'), err = $('#err'), done = $('#done'), sv = () => radios.find(r => r.checked)?.value || '';
  const old = mem.get(); if (old) { F.forEach((f, i) => { f.value = old.f[i] || ''; }); radios.forEach(r => { r.checked = r.value === old.s; }); if (old.ask && !F[3].value) F[3].value = 'I need help with ' + old.ask + '.'; }
  form.oninput = () => mem.set({ f: F.map(f => f.value), s: sv() });
  $('#clear').onclick = () => { form.reset(); mem.set(null); err.textContent = ''; done.hidden = true; F.forEach(f => f.removeAttribute('aria-invalid')); };
  form.onsubmit = e => {
    e.preventDefault(); const [n, ph, em, ms] = F, dg = ph.value.replace(/\D/g, '');
    const bad = !n.value.trim() ? [n, 'Enter your name.'] : dg.length < 10 || dg.length > 13 ? [ph, 'Enter a phone number with at least 10 digits.'] : em.value && !em.checkValidity() ? [em, 'Check the email address.'] : null;
    F.forEach(f => f.removeAttribute('aria-invalid')); err.textContent = bad ? bad[1] : ''; if (bad) { bad[0].setAttribute('aria-invalid', true); bad[0].focus(); return; }
    const text = [`Name: ${n.value.trim()}`, `Phone: ${ph.value.trim()}`, em.value && `Email: ${em.value.trim()}`, sv() && `Service: ${sv()}`, ms.value.trim() && `\n${ms.value.trim()}`].filter(Boolean).join('\n');
    $('#out').textContent = text; $('#mail').href = 'mailto:sampark@smeexperts.in?subject=' + encodeURIComponent('Consultation request' + (sv() ? ': ' + sv() : '')) + '&body=' + encodeURIComponent(text); done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); 
  };
  $('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText($('#out').textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#out')); b.textContent = 'Text selected'; } setTimeout(() => b.textContent = 'Copy text', 2500); };
  }
  // the tab bar steps aside while the phone keyboard is open
  /* phone menu: closes on a choice, a tap outside, Escape, or when the full header returns */
  const burger = $('#burger'), menu = $('#menu'), openMenu = v => { menu.classList.toggle('open', v); burger.setAttribute('aria-expanded', v); };
  burger.onclick = () => openMenu(burger.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', e => { if (!burger.contains(e.target) && (e.target.closest('a') || !menu.contains(e.target))) openMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { openMenu(false); burger.focus(); } });
  $('#head').addEventListener('focusout', e => { if (e.relatedTarget && !$('#head').contains(e.relatedTarget)) openMenu(false); });
  matchMedia('(min-width:861px)').addEventListener('change', () => openMenu(false));
}
