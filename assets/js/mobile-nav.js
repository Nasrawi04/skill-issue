// Hamburger menu, used at 1024px and below (the same width as in style.css)
(function() {
  'use strict';

  const FILL_MS = 220; // the lines grow to fill the button, then the menu opens
  let opening = null;

  const find = selector => document.querySelector(selector);

  function setOpen(open) {
    clearTimeout(opening);
    opening = null;
    const nav = find('.main-nav');
    const button = find('.hamburger-toggle');
    if (!nav || !button) return;
    nav.classList.toggle('open', open);
    button.classList.toggle('hidden', open);
    button.classList.remove('filling');
    button.setAttribute('aria-expanded', String(open));
    const backdrop = find('.nav-backdrop');
    if (backdrop) backdrop.classList.toggle('show', open);
    // On <html>, not <body>: locking <body> unsticks the header and takes the menu off screen
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }

  window.toggleMobileNav = function() {
    if (find('.main-nav').classList.contains('open')) return setOpen(false);
    if (opening) return;
    find('.hamburger-toggle').classList.add('filling');
    opening = setTimeout(() => setOpen(true), FILL_MS);
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false); });
    window.matchMedia('(min-width: 1025px)').addEventListener('change', () => setOpen(false));
  });
})();
