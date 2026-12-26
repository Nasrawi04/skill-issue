// The complaint form writes an email; nothing is sent from the site itself
(function() {
  'use strict';

  const EMAIL = 'mohmd04rahimi@gmail.com';
  // What the slider says, and what the button says
  const LEVELS = [
    ['Not at all. I am lying.', 'Send my kind regards'],
    ['Mildly annoyed. It will pass.', 'Send my mild annoyance'],
    ['I have said a bad word.', 'Send my bad word'],
    ['I am typing this very hard.', 'Send my rage'],
    ['I want to speak to the dealer\'s manager.', 'Get me the manager'],
    ['I am telling everyone you did this.', 'SEND IT. NOW.']
  ];

  const form = document.getElementById('rageForm');
  const slider = document.getElementById('rageLevel');
  const words = document.getElementById('rageText');
  const currentLevel = () => Math.round(slider.value / 20);

  function showRage() {
    const rage = slider.value / 100;
    const level = currentLevel();
    form.style.setProperty('--rage', rage);
    form.dataset.level = level;
    if (words.textContent !== LEVELS[level][0]) words.textContent = LEVELS[level][0];
    slider.setAttribute('aria-valuetext', slider.value + '%. ' + LEVELS[level][0]);
    document.getElementById('rageSend').textContent = LEVELS[level][1];
    // A smile that bends into a frown, then opens into a shout
    const mouth = document.getElementById('rageMouth');
    mouth.setAttribute('d', level === 5 ? 'M60 108Q80 78 100 108Q80 114 60 108Z' : 'M60 98Q80 ' + (114 - rage * 40) + ' 100 98');
    mouth.setAttribute('fill', level === 5 ? '#1b0d08' : 'none');
  }
  slider.addEventListener('input', showRage);
  showRage();

  form.addEventListener('submit', event => {
    event.preventDefault();
    const game = document.getElementById('rageGame').value;
    const message = document.getElementById('rageMessage').value.trim() || 'I am too angry to type.';
    const body = message + '\n\nHurt by: ' + game + '\nHate level: ' + slider.value + '% (' + LEVELS[currentLevel()][0] + ')';
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Official complaint: ' + game) +
      '&body=' + encodeURIComponent(body);
  });
})();
