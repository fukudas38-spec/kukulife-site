// mail: the address is put together here, so robots that copy addresses from the HTML can't find it
(() => {
  const m = ['info', 'kukulife.jp'].join('@');
  document.querySelectorAll('a[data-mail]').forEach(a => { a.href = 'mailto:' + m + a.dataset.mail; });
  document.querySelectorAll('.em').forEach(s => { s.textContent = m; });
})();

// header: transparent over the hero, solid after it
const header = document.getElementById('header');
if (header && !header.classList.contains('on-light')) {
  const onScroll = () => header.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.6);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// mobile menu
const toggle = document.getElementById('menuToggle');
if (toggle) {
  const close = () => { document.body.classList.remove('nav-open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('#gnav a').forEach(a => a.addEventListener('click', close));
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

// fade-in on scroll
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// works filter + "もっと見る" (phones show 12 at a time; wider screens show all)
const filter = document.querySelector('.filter');
const moreBox = document.querySelector('.works-more');
if (filter) {
  const phone = matchMedia('(max-width: 820px)');
  const STEP = 12;
  let cat = 'all', limit = STEP;
  const render = () => {
    const items = [...document.querySelectorAll('.works-grid .work[data-cat]')];
    let n = 0;
    items.forEach(w => {
      w.hidden = cat !== 'all' && w.dataset.cat !== cat;
      if (!w.hidden) n++;
      w.classList.toggle('is-more', !w.hidden && phone.matches && n > limit);
    });
    if (moreBox) {
      const rest = phone.matches ? Math.max(0, n - limit) : 0;
      moreBox.hidden = rest === 0;
      moreBox.querySelector('.more-count').textContent = '（残り' + rest + '件）';
    }
  };
  const apply = c => {
    cat = c; limit = STEP;
    filter.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === c)));
    render();
  };
  filter.addEventListener('click', e => { const b = e.target.closest('button'); if (b) apply(b.dataset.cat); });
  if (moreBox) moreBox.querySelector('button').addEventListener('click', () => { limit += STEP; render(); });
  phone.addEventListener('change', render);
  const initial = new URLSearchParams(location.search).get('cat');
  apply(initial && filter.querySelector(`[data-cat="${initial}"]`) ? initial : 'all');
}

// works lightbox: tap a photo to view it large, swipe or arrows to move
(function () {
  const works = () => [...document.querySelectorAll('.works-grid .work')].filter(w => !w.hidden && w.offsetParent !== null);
  if (!document.querySelector('.works-grid .work')) return;
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', '写真を拡大表示');
  lb.innerHTML = '<span class="lb-count"></span><button class="lb-close" aria-label="閉じる">×</button><button class="lb-prev" aria-label="前の事例">‹</button><img alt=""><div class="lb-cap"><span class="cat"></span><h3></h3><p></p></div><button class="lb-next" aria-label="次の事例">›</button>';
  document.body.appendChild(lb);
  const img = lb.querySelector('img');
  let list = [], i = 0;
  const show = n => {
    i = (n + list.length) % list.length;
    const w = list[i], src = w.querySelector('img');
    img.src = src.currentSrc || src.src; img.alt = src.alt;
    lb.querySelector('.cat').textContent = (w.querySelector('.cat') || {}).textContent || '';
    lb.querySelector('h3').textContent = (w.querySelector('h3') || {}).textContent || '';
    lb.querySelector('.lb-cap p').textContent = (w.querySelector('.place') || {}).textContent || '';
    lb.querySelector('.lb-count').textContent = (i + 1) + ' / ' + list.length;
  };
  const open = w => { list = works(); show(list.indexOf(w)); lb.classList.add('open'); document.body.classList.add('lb-on'); };
  const close = () => { lb.classList.remove('open'); document.body.classList.remove('lb-on'); };
  document.addEventListener('click', e => {
    const ph = e.target.closest('.works-grid .work .ph');
    if (ph) open(ph.closest('.work'));
  });
  lb.querySelector('.lb-close').onclick = close;
  lb.querySelector('.lb-prev').onclick = () => show(i - 1);
  lb.querySelector('.lb-next').onclick = () => show(i + 1);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(i - 1); else if (e.key === 'ArrowRight') show(i + 1);
  });
  let x0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(dx < 0 ? i + 1 : i - 1);
  });
})();
