{
  // Glide to a spot on the page
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const SCROLL_TIME = 1200; // milliseconds: raise it for a slower scroll

  let glide = 0;
  const stop = () => { cancelAnimationFrame(glide); };
  const topOf = el => el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(el).scrollMarginTop);

  function glideTo(el) {
    stop();
    const goal = () => Math.max(0, Math.min(topOf(el), document.documentElement.scrollHeight - innerHeight));
    const from = scrollY;
    if (calm.matches) return scrollTo(0, goal());
    let start;
    const step = now => {
      start ??= now;
      const t = Math.min((now - start) / SCROLL_TIME, 1);
      const eased = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      scrollTo(0, from + (goal() - from) * eased);
      if (t < 1) glide = requestAnimationFrame(step);
    };
    glide = requestAnimationFrame(step);
  }
  // Let go as soon as the visitor scrolls on their own
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    addEventListener(type, stop, { passive: true });
  }

  // Pages: each menu link shows one <section>, and has its own address such as /#projects
  const pages = [...document.querySelectorAll('main > section')];
  const nav = document.querySelector('nav');
  function show(smooth) {
    // An address can also point inside a page, such as /#experience, or at the footer
    const target = document.getElementById(location.hash.slice(1));
    const open = pages.find(p => p.classList.contains('on'));
    const page = target?.closest('main > section') || (target && open) || pages[0];
    for (const p of pages) p.classList.toggle('on', p === page);
    for (const link of nav.children) {
      if (link.hash === '#' + page.id) {
        link.setAttribute('aria-current', 'page');
        nav.scrollLeft = link.offsetLeft - nav.offsetLeft - 60;
      } else link.removeAttribute('aria-current');
    }
    stop();
    if (page !== open) scrollTo(0, 0); // a new page starts at its top and fades in
    const spot = target && target !== page ? target : document.body;
    if (smooth && (page === open || spot !== document.body)) glideTo(spot);
    else scrollTo(0, spot === document.body ? 0 : topOf(spot));
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    show(true);
  });
  addEventListener('hashchange', () => show(false));
  show(false);

  // Positions and cards appear one by one as you scroll to them
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) {
        e.target.classList.remove('wait');
        seen.unobserve(e.target);
      }
    }, { rootMargin: '99999px 0px -8% 0px' }); // the large top margin also counts anything already scrolled past
    for (const el of document.querySelectorAll('.line > li, .pop')) {
      el.classList.add('wait');
      seen.observe(el);
    }
  }
}
