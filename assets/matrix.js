// Главная: фильтр заметок по теме, году, избранному и словам + подсветка крестиков одной заметки
(() => {
  const all = (q) => [...document.querySelectorAll(q)];
  const one = (q) => document.querySelector(q);
  const norm = (t) => t.toLowerCase().replace(/ё/g, 'е');
  const items = all('[data-item]'), input = one('#q'), count = one('#count'), reset = one('#reset');
  const texts = new Map(items.map((i) => [i, norm(`${i.textContent} ${i.dataset.d} ${i.dataset.tags}`)]));
  const state = { tag: '', year: '', q: '', fav: false };

  const word = (n) => {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return 'заметка';
    return a > 1 && a < 5 && (b < 12 || b > 14) ? 'заметки' : 'заметок';
  };

  function render() {
    const words = norm(state.q).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const i of items) {
      const ok = (!state.tag || i.dataset.tags.split('|').includes(state.tag))
        && (!state.year || i.dataset.year === state.year)
        && (!state.fav || 'fav' in i.dataset)
        && words.every((w) => texts.get(i).includes(w));
      i.hidden = !ok;
      if (ok) n += 1;
    }
    all('[data-group]').forEach((g) => { g.hidden = !g.querySelector('[data-item]:not([hidden])'); });
    all('button[data-tag]').forEach((b) => b.setAttribute('aria-pressed',
      b.dataset.tag === state.tag && (!b.dataset.y || b.dataset.y === state.year)));
    all('button[data-yr]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.yr === state.year));
    one('[data-favs]').setAttribute('aria-pressed', state.fav);
    const where = [state.fav && 'избранное', state.tag, state.year].filter(Boolean).join(' × ');
    count.textContent = n ? `${where ? `${where}: ` : ''}${n} ${word(n)}`
      : 'Ничего не нашлось. Попробуй другое слово или покажи все заметки.';
    reset.hidden = !(state.tag || state.year || state.q || state.fav);
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.y) {
      const on = state.tag === d.tag && state.year === d.y;
      state.tag = on ? '' : d.tag;
      state.year = on ? '' : d.y;
    } else if (d.tag) state.tag = state.tag === d.tag ? '' : d.tag;
    else if (d.yr) state.year = state.year === d.yr ? '' : d.yr;
    else if ('favs' in d) state.fav = !state.fav;
    else if (b === reset) { Object.assign(state, { tag: '', year: '', q: '', fav: false }); input.value = ''; input.focus(); } else return;
    render();
    if (b.closest('.plot') && (state.tag || state.year)) one('#list').scrollIntoView();
  });
  input.addEventListener('input', () => { state.q = input.value; render(); });
  state.q = input.value;
  render();

  const table = one('.plot table'), read = one('#read'), hint = read.textContent, marks = [...table.querySelectorAll('i')];
  const off = () => { table.classList.remove('hot'); read.textContent = hint; };
  table.addEventListener('mouseover', (e) => {
    const m = e.target.closest('i');
    if (!m) { off(); return; }
    table.classList.add('hot');
    marks.forEach((x) => x.classList.toggle('on', x.dataset.u === m.dataset.u));
    read.textContent = m.dataset.t;
  });
  table.addEventListener('mouseleave', off);
})();
