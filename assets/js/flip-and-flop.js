// Flip & Flop — Coin flip streak game
var streak = 0, flipping = false, chipEl;

document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('displayName').textContent = localStorage.getItem('userName') || 'Champion';
  chipEl = document.getElementById('chip');
});

function updateCommentary(msg) {
  var c = document.getElementById('flipCommentary');
  if (c) c.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="vertical-align:middle;margin-right:6px;flex-shrink:0;"><path fill="none" d="M0 0h24v24H0z"/><path fill="currentColor" d="M20 17h2v2H2v-2h2v-7a8 8 0 1 1 16 0v7zm-2 0v-7a6 6 0 1 0-12 0v7h12zm-9 4h6v2H9v-2z"/></svg> ' + msg;
}

function flipCoin(choice) {
  if (flipping) return;
  flipping = true;

  // One attempt = one streak, counted on its first flip
  if (streak === 0) window.incrementChallengeAttempt();
  document.getElementById('headsBtn').disabled = true;
  document.getElementById('tailsBtn').disabled = true;
  document.getElementById('resultMessage').innerHTML = '';

  var lbl = document.getElementById('coinResultLabel');
  lbl.classList.remove('show');
  lbl.textContent = '';

  var result = Math.random() < 0.5 ? 'heads' : 'tails';
  updateCommentary("Flipping...");

  GlobalAudio.play('start');
  chipEl.classList.add('spinning');

  setTimeout(function() {
    chipEl.classList.remove('spinning');
    chipEl.style.transform = result === 'heads' ? 'rotateY(90deg)' : 'rotateY(270deg)';

    setTimeout(function() {
      lbl.textContent = result.toUpperCase();
      lbl.classList.add('show');
      GlobalAudio.play(choice === result ? 'good' : 'bad');

      if (choice === result) {
        streak++;
        document.getElementById('fdot' + (streak - 1)).classList.add('filled');
        if (streak >= 3) {
          updateCommentary("Three in a row. Unbelievable.");
          document.getElementById('resultMessage').innerHTML = '<p style="color:var(--accent-green);">3 CORRECT! Advancing in 4 seconds...</p>';
          resetAttempts('flip');
          setTimeout(function() {
            showWinPopup(
              'Three In A Row.',
              'A coin. Three flips. You got them all right. A child could do this. Many children have done this. You are now among them. Well done.',
              'all-gone.html'
            );
          }, 3000);
          return;
        }
        updateCommentary(streak + "/3. Don't get cocky.");
        flipping = false;
        document.getElementById('headsBtn').disabled = false;
        document.getElementById('tailsBtn').disabled = false;
      } else {
        document.getElementById('fdot' + streak).classList.add('failed');
        updateCommentary("Wrong. " + result.toUpperCase() + ". Reset.");
        document.getElementById('resultMessage').innerHTML = '<p style="color:var(--accent-red);">It was ' + result.toUpperCase() + '. Streak reset.</p>';
        setTimeout(function() {
          streak = 0;
          for (var i = 0; i < 3; i++) document.getElementById('fdot' + i).classList.remove('filled', 'failed');
          document.getElementById('resultMessage').innerHTML = '';
          lbl.classList.remove('show');
          chipEl.style.transform = 'rotateY(90deg)';
          flipping = false;
          handleLoss('flip');
          document.getElementById('headsBtn').disabled = false;
          document.getElementById('tailsBtn').disabled = false;
        }, 1500);
      }
    }, 300);
  }, 2500);
}
