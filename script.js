{
  // Tabs: each one has its own address, such as /#leadership
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const panels = [...document.querySelectorAll('[role=tabpanel]')];

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const SCROLL_TIME = 1100; // milliseconds: raise it for a slower scroll

  // Glide to a spot on the page, easing in and out
  let glide = 0;
  function scrollToY(y) {
    cancelAnimationFrame(glide);
    const from = window.scrollY;
    const to = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
    if (calm.matches || Math.abs(to - from) < 2) return window.scrollTo(0, to);
    let start;
    const step = now => {
      start ??= now;
      const t = Math.min((now - start) / SCROLL_TIME, 1);
      const eased = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      window.scrollTo(0, from + (to - from) * eased);
      if (t < 1) glide = requestAnimationFrame(step);
    };
    glide = requestAnimationFrame(step);
  }
  // Let go as soon as the visitor scrolls on their own
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    window.addEventListener(type, () => cancelAnimationFrame(glide), { passive: true });
  }

  function show(smooth) {
    // An address can also point inside a tab, such as /#experience
    const target = document.getElementById(location.hash.slice(1));
    const open = target && panels.find(p => p.classList.contains('on'));
    const panel = target?.closest('[role=tabpanel]') || open || panels[0];
    const changed = !panel.classList.contains('on');
    for (const p of panels) p.classList.toggle('on', p === panel);
    for (const tab of tabs) {
      const on = tab.hash === '#' + panel.id;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
    }
    // A new tab starts at its top and fades in; the same tab glides
    if (changed) window.scrollTo(0, 0);
    const y = target && target !== panel
      ? target.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(target).scrollMarginTop)
      : 0;
    if (smooth === true) scrollToY(y);
    else { cancelAnimationFrame(glide); window.scrollTo(0, y); }
  }

  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    show(true);
  });

  document.querySelector('[role=tablist]').addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
    next.click();
    next.focus();
  });

  // Positions and cards appear one by one as you scroll to them
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) {
        e.target.classList.remove('wait');
        seen.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    for (const li of document.querySelectorAll('.line > li, .pop')) {
      li.classList.add('wait');
      seen.observe(li);
    }
  }

  window.addEventListener('hashchange', () => show());
  show();
}
