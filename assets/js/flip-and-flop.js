// Flip & Flop — Coin flip streak game
var streak = 0, flipping = false, chipEl;
var coinTurn = 0; // degrees: heads is up at every full turn, tails at every half

document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('displayName').textContent = localStorage.getItem('userName') || 'Champion';
  chipEl = document.getElementById('chip');
  // The edge is a stack of thin slices, so the coin has a real thickness from the side
  for (var z = -7; z <= 7; z++) chipEl.insertAdjacentHTML('beforeend', '<i class="coin-edge" style="--z:' + z + 'px"></i>');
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

  var lbl = document.getElementById('coinResultLabel');
  lbl.classList.remove('show');
  lbl.textContent = '';

  var result = Math.random() < 0.5 ? 'heads' : 'tails';
  updateCommentary("Flipping...");

  GlobalAudio.play('start');
  tossCoin(result);

  setTimeout(function() {
    setTimeout(function() {
      lbl.textContent = result.toUpperCase();
      lbl.classList.add('show');
      GlobalAudio.play(choice === result ? 'good' : 'bad');

      if (choice === result) {
        streak++;
        document.getElementById('fdot' + (streak - 1)).classList.add('filled');
        if (streak >= 3) {
          resetAttempts('flip');
          setTimeout(function() {
            showWinPopup(
              'Three In A Row.',
              '3 CORRECT! Unbelievable. A coin. Three flips. You got them all right. A child could do this. Many children have done this. You are now among them. Well done.',
              'all-gone.html'
            );
          }, 1200);
          return;
        }
        updateCommentary(streak + "/3. Don't get cocky.");
        flipping = false;
        document.getElementById('headsBtn').disabled = false;
        document.getElementById('tailsBtn').disabled = false;
      } else {
        document.getElementById('fdot' + streak).classList.add('failed');
        setTimeout(function() {
          streak = 0;
          for (var i = 0; i < 3; i++) document.getElementById('fdot' + i).classList.remove('filled', 'failed');
          lbl.classList.remove('show');
          flipping = false;
          handleLoss('flip', 'It was ' + result.toUpperCase() + '. Streak reset.');
          document.getElementById('headsBtn').disabled = false;
          document.getElementById('tailsBtn').disabled = false;
        }, 1500);
      }
    }, 200);
  }, 2100);
}

function tossCoin(result) {
  var from = coinTurn;
  coinTurn = (Math.floor(from / 360) + 6) * 360 + (result === 'tails' ? 180 : 0);
  move(chipEl, [{ transform: 'rotateX(' + from + 'deg)' }, { transform: 'rotateX(' + coinTurn + 'deg)' }],
    { duration: 2000, easing: 'cubic-bezier(0.25, 0.4, 0.45, 1)' });
  // Up, down, and one small bounce
  move(chipEl.parentElement, [
    { transform: 'translateY(0) scale(1)', easing: 'cubic-bezier(0.15, 0.6, 0.45, 1)' },
    { transform: 'translateY(-70px) scale(1.25)', offset: 0.42, easing: 'cubic-bezier(0.55, 0, 0.85, 0.5)' },
    { transform: 'translateY(0) scale(1)', offset: 0.82, easing: 'ease-out' },
    { transform: 'translateY(-12px) scale(1.03)', offset: 0.9, easing: 'ease-in' },
    { transform: 'translateY(0) scale(1)' }
  ], { duration: 2000 });
}
