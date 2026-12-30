/* Call-back pop-up. Sends name, phone and need to a Google Sheet through the address in data-url
   (LEADS_URL in source/gen.py). With no address it never opens on the live site, so no lead is lost.
   Add ?lead to a page's address to open it at once. */
(() => {
  const d = document.querySelector('#lead'); if (!d || !d.showModal) return;
  const $ = s => d.querySelector(s), form = $('form'), err = $('#l-err'), send = $('[type=submit]'), url = d.dataset.url, DAY = 864e5;
  const test = new URLSearchParams(location.search).has('lead');
  const get = () => { try { return +localStorage.leadQuiet || 0; } catch { return 0; } };
  const quiet = days => { try { localStorage.leadQuiet = Date.now() + days * DAY; } catch { } };
  const local = location.hostname === 'localhost'; // the preview shows it without a sheet, and every time
  let off = !test && !local && (!url || Date.now() < get()), sent = false;

  const busy = () => {
    const a = document.activeElement, c = document.querySelector('#contact'), r = c && c.getBoundingClientRect();
    return document.hidden || document.querySelector('dialog[open]') || (a && a.matches('input,textarea,select')) || (r && r.top < innerHeight && r.bottom > 0);
  };
  const open = () => { if (off || busy()) return false; off = true; d.showModal(); return true; };

  // just after the hero (the first section of any page) has scrolled out of view
  const hero = document.querySelector('main > section'); let wait = 0;
  const scene = hero && hero.dataset.scAct === 'pin'; // the services page and guides have no hero scene: there it is 1.2 screens
  const past = () => scene ? hero.getBoundingClientRect().bottom < innerHeight * .15 : scrollY > innerHeight * 1.2;
  const look = () => {
    if (off) return removeEventListener('scroll', look);
    if (!wait && past()) wait = setTimeout(() => { wait = 0; if (past()) open(); }, 500);
  };
  if (test) open();
  else if (!off) {
    addEventListener('scroll', look, { passive: true });
    // someone already using the contact form does not need a second one
    document.querySelector('#form')?.addEventListener('input', () => { off = true; }, { once: true });
  }

  $('.lx').onclick = $('#l-ok').onclick = () => d.close();
  d.onclick = e => { if (e.target === d) d.close(); };
  d.onclose = () => quiet(sent ? 90 : 7);

  const fail = (field, text) => { err.textContent = text; if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); } };
  form.oninput = e => { e.target.removeAttribute('aria-invalid'); err.textContent = ''; };
  form.onsubmit = async e => {
    e.preventDefault(); if (send.disabled) return;
    const n = form.elements.name, p = form.elements.phone, num = p.value.replace(/[^\d+]/g, ''), local = num.replace(/^(\+91|0091|91(?=\d{10}$)|0)/, '');
    if (n.value.trim().length < 2) return fail(n, 'Enter your name.');
    if (!/^[6-9]\d{9}$/.test(local) && !/^\+(?!91)\d{8,15}$/.test(num)) return fail(p, 'Enter a 10-digit mobile number.');
    err.textContent = ''; send.disabled = true; send.textContent = 'Sending';
    try {
      if (!url) throw 0;
      const body = new URLSearchParams(new FormData(form)); body.set('phone', num.startsWith('+') && !num.startsWith('+91') ? num : local); body.set('page', document.title);
      const r = await fetch(url, { method: 'POST', body, signal: AbortSignal.timeout(20000) });
      if (!(await r.json()).ok) throw 0;
      sent = true; form.hidden = true; $('#l-done').hidden = false; $('#l-done h2').focus();
    } catch { err.innerHTML = 'That did not go through. Try again, or call <a href="tel:18004103090">1800 410 3090</a>.'; }
    send.disabled = false; send.textContent = 'Request a call';
  };
})();
