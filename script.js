{
  // Tabs: each one has its own address, such as /#leadership
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const panels = [...document.querySelectorAll('[role=tabpanel]')];

  function show() {
    // An address can also point inside a tab, such as /#experience
    const target = document.getElementById(location.hash.slice(1));
    const panel = target?.closest('[role=tabpanel]') || panels[0];
    for (const p of panels) p.classList.toggle('on', p === panel);
    for (const tab of tabs) {
      const on = tab.hash === '#' + panel.id;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
    }
    if (target && target !== panel) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }

  document.querySelector('[role=tablist]').addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
    next.click();
    next.focus();
  });

  // Positions appear one by one as you scroll to them
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) {
        e.target.classList.remove('wait');
        seen.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    for (const li of document.querySelectorAll('.line > li')) {
      li.classList.add('wait');
      seen.observe(li);
    }
  }

  window.addEventListener('hashchange', show);
  show();
}
