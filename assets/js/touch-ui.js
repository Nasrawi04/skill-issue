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

// Phones keep a button "hovered" after a tap, so its mouse effect plays late and gets stuck.
// On touch screens the hover styles are taken out, and buttons react to the press instead.
(function() {
  'use strict';

  if (!window.matchMedia('(hover: none)').matches) return;
  document.addEventListener('touchstart', () => {}, { passive: true }); // iPhones only show :active with this

  function dropHover(rules) {
    for (let i = rules.length - 1; i >= 0; i--) {
      const rule = rules[i];
      if (rule.selectorText && rule.selectorText.includes(':hover')) {
        const kept = rule.selectorText.split(/,(?![^(]*\))/).filter(selector => !selector.includes(':hover'));
        if (kept.length) rule.selectorText = kept.join(',');
        else (rule.parentRule || rule.parentStyleSheet).deleteRule(i);
      } else if (rule.cssRules && rule.cssRules.length) {
        dropHover(rule.cssRules);
      }
    }
  }

  Array.from(document.styleSheets).forEach(sheet => {
    try { dropHover(sheet.cssRules); } catch (error) { /* the fonts come from another site, nothing to change there */ }
  });
})();
