(() => {
  const root = document.getElementById('root');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { root.classList.remove('on'); root.classList.add('off'); }
  const ISLES = {
    mm:  { no: 'I',   name: 'Multimodal Isle',       desc: 'Vision understanding and generation: how models read an image alongside its words, and where they still misread it.' },
    int: { no: 'II',  name: 'Interpretability Reef', desc: 'Mechanistic interpretability: shining a lamp into a model to see which parts do what.' },
    lang:{ no: 'III', name: 'Language Bay',          desc: 'NLP: how well language models follow complex instructions and reason by rules.' },
    al:  { no: 'IV',  name: 'Alignment Harbour',     desc: 'AI safety and alignment: keeping capable models pointed where we meant them to go.' }
  };
  const card = document.getElementById('isle-card');
  let sel = null;
  function select(id) {
    sel = (sel === id) ? null : id;
    document.querySelectorAll('[data-act^="pick_"]').forEach((el) => {
      const on = el.dataset.act === 'pick_' + sel;
      if (el.tagName.toLowerCase() === 'button') el.setAttribute('aria-pressed', on ? 'true' : 'false');
      else el.classList.toggle('sel', on);
    });
    if (!sel) { card.hidden = true; return; }
    const d = ISLES[sel];
    card.querySelector('[data-f="no"]').textContent = d.no;
    card.querySelector('[data-f="name"]').textContent = d.name;
    card.querySelector('[data-f="desc"]').textContent = d.desc;
    card.querySelector('[data-f="href"]').setAttribute('href', '#isle-' + sel);
    card.setAttribute('aria-label', d.name);
    card.hidden = false;
  }
  // replay a one-shot CSS animation by alternating two class names
  const counters = new WeakMap();
  function replay(el, a, b) {
    const n = (counters.get(el) || 0) + 1; counters.set(el, n);
    el.classList.remove(a, b); el.classList.add(n % 2 ? a : b);
  }
  function setPubMode(all) {
    document.getElementById('pub-list').classList.toggle('only-selected', !all);
    const total = document.querySelectorAll('#pub-list .pub').length;
    document.getElementById('pub-note').textContent = all ? 'All ' + total + ' papers' : 'Selected papers';
    document.querySelectorAll('.pub-mode').forEach((b) => {
      const on = (b.dataset.act === 'pubAll') === all;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  const actions = {
    clearSel: () => select(sel),
    poke_whale: (el) => replay(el, 'wa', 'wb'),
    poke_serp:  (el) => replay(el, 'sa', 'sb'),
    spinRose:   (el) => replay(el, 'ra', 'rb'),
    hail:       (el) => replay(el, 'ha', 'hb'),
    openBottle: () => { document.getElementById('bottle-note').hidden = false; },
    closeBottle:() => { document.getElementById('bottle-note').hidden = true; },
    toggleNews: (el) => {
      const list = document.getElementById('news-list');
      const open = list.classList.toggle('collapsed') === false;
      el.innerHTML = open ? 'Less news <span class="arw" aria-hidden="true">↑</span>' : 'Earlier news <span class="arw" aria-hidden="true">↓</span>';
      el.setAttribute('aria-expanded', open ? 'true' : 'false');
    },
    toggleProjects: (el) => {
      const list = document.getElementById('proj-list');
      const open = list.classList.toggle('collapsed') === false;
      const n = list.querySelectorAll('.more').length;
      el.innerHTML = (open ? 'Hide course projects' : 'Course projects (' + n + ')') + ' <span class="arw" aria-hidden="true">' + (open ? '↑' : '↓') + '</span>';
      el.setAttribute('aria-expanded', open ? 'true' : 'false');
    },
    pubSelected: () => setPubMode(false),
    pubAll: () => setPubMode(true)
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act.startsWith('pick_')) return select(act.slice(5));
    if (actions[act]) actions[act](el);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (sel) select(sel); document.getElementById('bottle-note').hidden = true; }
  });
})();
