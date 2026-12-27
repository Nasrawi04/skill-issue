// Menu button, used at 1024px and below (the same width as in style.css)
(function() {
  'use strict';

  const find = selector => document.querySelector(selector);

  function setOpen(open) {
    const nav = find('.main-nav');
    const button = find('.hamburger-toggle');
    if (!nav || !button) return;
    nav.classList.toggle('open', open);
    button.classList.toggle('open', open); // the three lines turn into an X
    button.setAttribute('aria-expanded', String(open));
    // On <html>, not <body>: locking <body> unsticks the header and takes the menu off screen
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }

  window.toggleMobileNav = () => setOpen(!find('.main-nav').classList.contains('open'));

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false); });
    window.matchMedia('(min-width: 1025px)').addEventListener('change', () => setOpen(false));
  });
})();
