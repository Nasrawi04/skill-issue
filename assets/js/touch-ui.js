// Tap support for things that only reacted to a mouse hover
(function() {
  'use strict';

  function makeTappable(selector, openClass, onlyOneOpen) {
    const items = document.querySelectorAll(selector);
    items.forEach(function(item) {
      item.tabIndex = 0;
      item.setAttribute('role', 'button');
      item.setAttribute('aria-expanded', 'false');

      function toggle() {
        const open = !item.classList.contains(openClass);
        if (onlyOneOpen) items.forEach(function(other) {
          other.classList.remove(openClass);
          other.setAttribute('aria-expanded', 'false');
        });
        item.classList.toggle(openClass, open);
        item.setAttribute('aria-expanded', String(open));
      }

      item.addEventListener('click', toggle);
      item.addEventListener('keydown', function(e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        toggle();
      });
    });
  }

  makeTappable('.info-3d-card', 'open', true);
  makeTappable('.challenge-flip-card', 'flipped', true);
})();
