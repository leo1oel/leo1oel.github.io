// Feedback & motion layer: every click answers.
// Ink ripple on any press (water rings on the chart), press states, scroll reveals,
// copy-link on section titles, copy-on-click for the email, row flashes, popover entrances,
// and the current section marked in the nav. Everything is skipped under reduced motion
// except the functional parts (copying, toasts, nav state).
(() => {
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) doc.classList.add('js-motion');

  // ---------- toast ----------
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  let toastTimer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.remove('show');
    void toast.offsetWidth;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1900);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
      t.remove(); return ok;
    }
  }

  // ---------- replay a one-shot animation class ----------
  function replay(el, cls) {
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
  }

  // ---------- 1. ripple on every press ----------
  if (!reduce) {
    document.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const sea = e.target.closest('.plate svg');
      const r = document.createElement('span');
      r.className = 'ripple' + (sea ? ' sea' : '');
      r.setAttribute('aria-hidden', 'true');
      r.style.left = e.clientX + 'px';
      r.style.top = e.clientY + 'px';
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 900);
    }, { passive: true });
  }

  // ---------- 2. section titles copy their link ----------
  document.querySelectorAll('.sect-title[id]').forEach((h) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'anchor';
    b.setAttribute('aria-label', 'Copy link to ' + h.textContent.trim());
    b.textContent = '#';
    h.appendChild(b);
    const go = async () => {
      const url = location.href.split('#')[0] + '#' + h.id;
      const ok = await copy(url);
      replay(h, 'ping');
      say(ok ? 'Link to “' + h.firstChild.textContent.trim() + '” copied' : url);
    };
    b.addEventListener('click', (e) => { e.stopPropagation(); go(); });
    h.addEventListener('click', go);
  });

  // ---------- 3. email links also copy the address ----------
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    a.addEventListener('click', () => {
      const addr = a.getAttribute('href').slice(7);
      copy(addr).then((ok) => { if (ok) say('Email address copied'); });
    });
  });

  // ---------- 4. rows, medallions, wordmark answer a click ----------
  document.addEventListener('click', (e) => {
    const row = e.target.closest('.rows > li');
    if (row && !e.target.closest('a, button')) replay(row, 'flash');
    const vig = e.target.closest('.isle .vig');
    if (vig) replay(vig, 'tap');
    const compass = e.target.closest('.brand, .foot a[href="#top"]');
    if (compass) { const s = document.querySelector('.brand svg'); if (s) replay(s, 'spin'); }
    const key = e.target.closest('.key, .toggle, .more-btn');
    if (key) replay(key, 'press');
  });

  // ---------- 5. stagger index for rows that appear on expand / filter ----------
  ['#news-list .more', '#proj-list .more', '#pub-list .pub:not(.selected)'].forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => el.style.setProperty('--i', i));
  });

  // ---------- 6. scroll reveals ----------
  if (!reduce && 'IntersectionObserver' in window) {
    const targets = [];
    document.querySelectorAll('.hero .intro > *, .hero .chart, .sect .label, .isle, .rows > li, .contact-main, .letter, .more-btn')
      .forEach((el) => { el.classList.add('reveal'); targets.push(el); });
    // stagger siblings
    document.querySelectorAll('.hero .intro, .isles, .rows').forEach((group) => {
      [...group.children].forEach((c, i) => c.style.setProperty('--d', Math.min(i, 8) * 70 + 'ms'));
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    targets.forEach((t) => io.observe(t));
  }

  // ---------- 7. nav marks the section in view ----------
  const links = [...document.querySelectorAll('.runhead nav a[href^="#"]')];
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id || (en.target.querySelector('h2[id]') || {}).id;
        const a = map.get(id);
        if (!a) return;
        links.forEach((l) => l.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('#top, .sect').forEach((s) => spy.observe(s));
  }
})();
