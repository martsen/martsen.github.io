// Цели Яндекс Метрики: telegram, linkedin, search, matrix, start, read. Текст поиска не отправляем
(() => {
  const id = Number(document.currentScript.dataset.id);
  const sent = new Set();
  const goal = (name) => {
    if (sent.has(name) || typeof window.ym !== 'function') return;
    sent.add(name);
    window.ym(id, 'reachGoal', name);
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (a && a.hostname === 't.me' && a.pathname.startsWith('/product_science')) goal('telegram');
    if (a && a.hostname.endsWith('linkedin.com') && a.pathname.startsWith('/in/martsen-anton')) goal('linkedin');
    if (a && a.closest('.start')) goal('start');
    if (e.target.closest('.plot table button')) goal('matrix');
  });

  const q = document.querySelector('#q');
  if (q) q.addEventListener('input', () => { if (q.value.trim().length > 2) goal('search'); });

  // Дочитал: конец заметки на экране и прошло не меньше 15 секунд
  const end = document.querySelector('#author');
  if (end && 'IntersectionObserver' in window) {
    let seen = false, late = false;
    const check = () => { if (seen && late) goal('read'); };
    setTimeout(() => { late = true; check(); }, 15000);
    new IntersectionObserver((r) => { seen = r[r.length - 1].isIntersecting; check(); }).observe(end);
  }
})();
