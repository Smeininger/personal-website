{
  // The menu glides to each part of the page
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const SHORT_SCROLL = 1200; // milliseconds: raise these for a slower scroll
  const LONG_SCROLL = 2200;

  let glide = 0;
  const stop = () => { cancelAnimationFrame(glide); };
  const topOf = el => el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(el).scrollMarginTop);

  function glideTo(el) {
    stop();
    const goal = () => Math.max(0, Math.min(topOf(el), document.documentElement.scrollHeight - innerHeight));
    const from = scrollY;
    if (calm.matches) return scrollTo(0, goal());
    const time = Math.min(LONG_SCROLL, SHORT_SCROLL + Math.abs(goal() - from) / 5);
    let start;
    const step = now => {
      start ??= now;
      const t = Math.min((now - start) / time, 1);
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

  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    const target = link && document.getElementById(link.hash.slice(1));
    if (!target || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    glideTo(target);
  });

  // Underline the part of the page you are in
  const nav = document.querySelector('nav');
  const links = [...nav.children];
  const parts = links.map(a => document.getElementById(a.hash.slice(1)));
  let current;
  function mark() {
    const line = scrollY + innerHeight * .35;
    let i = 0;
    parts.forEach((part, k) => { if (topOf(part) <= line) i = k; });
    if (scrollY + innerHeight > document.documentElement.scrollHeight - 5) i = parts.length - 1;
    if (links[i] === current) return;
    current?.removeAttribute('aria-current');
    current = links[i];
    current.setAttribute('aria-current', 'true');
    nav.scrollTo({ left: current.offsetLeft - nav.offsetLeft - 60, behavior: calm.matches ? 'auto' : 'smooth' });
  }
  addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  mark();

  // Positions and cards appear one by one as you scroll to them
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) {
        e.target.classList.remove('wait');
        seen.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    for (const el of document.querySelectorAll('.line > li, .pop')) {
      el.classList.add('wait');
      seen.observe(el);
    }
  }
}
