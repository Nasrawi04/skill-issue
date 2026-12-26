// Our own dropdown for the complaint form. The real <select> stays underneath and keeps
// the answer, so contact.js reads it as usual and the form still works without this file.
(function() {
  'use strict';

  // Where the drawing sits in each 1000px game picture: middle x, middle y, and the size to show
  const DRAWINGS = {
    password: [500, 304, 460], jackpot: [519, 300, 460], deck: [500, 333, 530],
    blackjack: [500, 334, 550], horse: [500, 323, 510], fivecard: [500, 302, 680],
    dice: [500, 353, 460], flip: [480, 295, 460], roulette: [500, 311, 410]
  };

  function fit(image) {
    const [x, y, size] = DRAWINGS[image];
    return `width: ${100000 / size}%; transform: translate(${-x / 10}%, ${-y / 10}%)`;
  }

  const select = document.getElementById('rageGame');
  const options = Array.from(select.options);
  const mark = path => '<svg class="pick-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';

  function content(option, markPath) {
    const { image, jab } = option.dataset;
    return '<span class="pick-image" aria-hidden="true">' +
      (image ? '<img src="assets/images/game-' + image + '.png" alt="" loading="lazy" style="' + fit(image) + '">' : window.icon('devil')) +
      '</span><span><span class="pick-name">' + option.innerHTML + '</span><span class="pick-jab">' + jab + '</span></span>' + mark(markPath);
  }

  const box = document.createElement('div');
  box.className = 'pick';
  box.innerHTML = '<button type="button" class="pick-button" id="pickButton" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="pickList" aria-labelledby="rageGameLabel pickButton"></button>' +
    '<ul class="pick-list" id="pickList" role="listbox" aria-labelledby="rageGameLabel" hidden>' +
    options.map((option, i) => '<li class="pick-option" role="option" id="pick' + i + '">' + content(option, 'M5 13l4 4L19 7') + '</li>').join('') + '</ul>';
  select.before(box);
  box.appendChild(select);

  const button = box.querySelector('button');
  const list = box.querySelector('ul');
  const items = Array.from(list.children);
  const isOpen = () => !list.hidden;
  let active = 0;
  let typed = '', typedAt = 0;

  document.getElementById('rageGameLabel').htmlFor = 'pickButton';

  function setActive(index, scroll) {
    active = Math.max(0, Math.min(options.length - 1, index));
    items.forEach((item, i) => item.classList.toggle('active', i === active));
    button.setAttribute('aria-activedescendant', items[active].id);
    if (scroll) items[active].scrollIntoView({ block: 'nearest' });
  }

  function open() {
    list.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    setActive(select.selectedIndex, true);
    list.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function close() {
    list.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-activedescendant');
  }

  function choose(index) {
    select.selectedIndex = index;
    button.innerHTML = content(options[index], 'M6 9l6 6 6-6');
    items.forEach((item, i) => item.setAttribute('aria-selected', i === index));
  }

  // Typing the start of a name jumps to it, like a normal dropdown
  function jumpTo(letter) {
    typed = Date.now() - typedAt > 700 ? letter : typed + letter;
    typedAt = Date.now();
    const found = options.findIndex(option => option.text.toLowerCase().startsWith(typed.toLowerCase()));
    if (found >= 0) setActive(found, true);
  }

  button.addEventListener('click', () => { isOpen() ? close() : open(); });
  button.addEventListener('blur', close);
  list.addEventListener('mousedown', event => event.preventDefault()); // keeps focus on the button
  items.forEach((item, i) => {
    item.addEventListener('mousemove', () => setActive(i));
    item.addEventListener('click', () => { choose(i); close(); });
  });

  button.addEventListener('keydown', event => {
    const moves = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: options.length - 1 };
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (!isOpen()) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); open(); }
      return;
    }
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key], true);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(active);
      close();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key.length === 1) {
      jumpTo(event.key);
    }
  });

  choose(select.selectedIndex);
})();
