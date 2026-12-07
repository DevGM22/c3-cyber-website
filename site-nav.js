(() => {
  const btn = document.querySelector('.c3-menu-btn');
  const panel = document.querySelector('.c3-panel');
  const backdrop = document.querySelector('.c3-backdrop');
  if (!btn || !panel) return;
  const setOpen = open => {
    document.body.classList.toggle('c3-menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.toggleAttribute('inert', !open);
    if (open) panel.querySelector('summary, a')?.focus();
  };
  panel.toggleAttribute('inert', true);
  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  backdrop?.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); } });
  panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
})();
