{
  // Tabs: each one has its own address, such as /#experience
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const names = tabs.map(t => t.hash.slice(1));

  function show() {
    const wanted = location.hash.slice(1);
    const name = names.includes(wanted) ? wanted : names[0];
    for (const tab of tabs) {
      const on = tab.hash === '#' + name;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(tab.hash.slice(1)).classList.toggle('on', on);
      if (on) tab.parentElement.scrollLeft = tab.offsetLeft - tab.parentElement.offsetLeft - 40;
    }
    window.scrollTo(0, 0);
    updates.forEach(update => update());
  }

  document.querySelector('[role=tablist]').addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
    next.click();
    next.focus();
  });

  // Scrolling positions: swipe, scroll, or use the arrow buttons
  const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const updates = [...document.querySelectorAll('.arrows')].map(box => {
    const rail = document.getElementById(box.dataset.for);
    const [prev, next] = box.children;
    const move = dir => rail.scrollBy({ left: dir * (rail.firstElementChild.offsetWidth + 20), behavior: smooth });
    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
    const update = () => {
      prev.disabled = rail.scrollLeft < 5;
      next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 5;
    };
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return update;
  });

  window.addEventListener('hashchange', show);
  show();
}
