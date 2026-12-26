// The complaint form writes an email; nothing is sent from the site itself
(function() {
  'use strict';

  const EMAIL = 'mohmd04rahimi@gmail.com';
  const LEVELS = [
    'Not at all. I am lying.',
    'Mildly annoyed. It will pass.',
    'I have said a bad word.',
    'I am typing this very hard.',
    'I want to speak to the dealer\'s manager.',
    'I am telling everyone you did this.'
  ];

  const level = document.getElementById('rageLevel');
  const showLevel = () => { document.getElementById('rageText').textContent = LEVELS[level.value]; };
  level.addEventListener('input', showLevel);
  showLevel();

  document.getElementById('rageForm').addEventListener('submit', event => {
    event.preventDefault();
    const game = document.getElementById('rageGame').value;
    const message = document.getElementById('rageMessage').value.trim() || 'I am too angry to type.';
    const body = message + '\n\nHurt by: ' + game + '\nHate level: ' + level.value + '/5 (' + LEVELS[level.value] + ')';
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Official complaint: ' + game) +
      '&body=' + encodeURIComponent(body);
  });
})();
