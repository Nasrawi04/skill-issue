// Dice Game Logic
let attempts = 0;
let rolling = false;

function updateDiceCommentary(message) {
  const commentary = document.getElementById('diceCommentary');
  if (commentary) {
    commentary.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="vertical-align:middle;margin-right:6px;flex-shrink:0;"><path fill="none" d="M0 0h24v24H0z"></path><path fill="currentColor" d="M20 17h2v2H2v-2h2v-7a8 8 0 1 1 16 0v7zm-2 0v-7a6 6 0 1 0-12 0v7h12zm-9 4h6v2H9v-2z"></path></svg> ${message}`;
  }
}

// Load player name
document.addEventListener('DOMContentLoaded', () => {
  const userName = localStorage.getItem('userName') || 'Champion';
  document.getElementById('displayName').textContent = userName;
  
  buildDie('dice1');
  buildDie('dice2');
});

// Roll dice
function rollDice() {
  if (rolling) return;
  
  rolling = true;
  attempts++;
  updateDiceCommentary("Rolling… drumroll please.");
  
  if (typeof window.incrementChallengeAttempt === 'function') {
    window.incrementChallengeAttempt();
  }
  
  const rollBtn = document.getElementById('rollBtn');
  const dice1 = Math.floor(Math.random() * 6) + 1;
  const dice2 = Math.floor(Math.random() * 6) + 1;

  rollBtn.disabled = true;
  
  // The second die is thrown a moment later and lands last
  throwDie('dice1', dice1, 0, 2300);
  throwDie('dice2', dice2, 120, 2900);

  setTimeout(() => {
    if (dice1 === dice2) {
      setTimeout(() => {
        resetAttempts('dice');
        showWinPopup(
          `DOUBLES! You rolled double ${dice1}s!`,
          'Double triumph! The dice gods smile upon you! Roll the dice long enough and eventually even you win. Congratulations on waiting.',
          'flip-and-flop.html'
        );
      }, 1200);
    } else {
      setTimeout(() => handleLoss('dice', `NOT A DOUBLE! You rolled a ${dice1} and a ${dice2}.`, () => {
        rollBtn.disabled = false;
        rolling = false;
      }), 1200);
    }
  }, 3100);
}

// ── A REAL CUBE ───────────────────────────────────────────────────────
// How far to turn the cube so each number faces the player: [up/down, left/right]
const SHOW = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
const DOTS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }; // squares of a 3x3 grid
const turns = {}; // where each die points now

function buildDie(id) {
  const faces = [1, 2, 3, 4, 5, 6].map(value => {
    const dots = DOTS[value].map(square => `<b style="grid-area: ${Math.ceil(square / 3)} / ${(square - 1) % 3 + 1}"></b>`).join('');
    return `<div class="die-face f${value}">${dots}</div>`;
  }).join('');
  document.getElementById(id).innerHTML = `<div class="die-shadow"></div><div class="die-jump"><div class="die-tilt"><div class="die-cube">${faces}<i></i><i></i><i></i></div></div></div>`;
  turns[id] = [0, 0];
}

function throwDie(id, value, delay, time) {
  const die = document.getElementById(id);
  const from = turns[id];
  // Whole extra turns first, then on to the face that was rolled
  const to = SHOW[value].map((angle, axis) => (Math.floor(from[axis] / 360) + 3 - axis) * 360 + angle);
  turns[id] = to;
  const turn = ([x, y]) => `rotateX(${x}deg) rotateY(${y}deg)`;
  move(die.querySelector('.die-cube'), [{ transform: turn(from) }, { transform: turn(to) }],
    { duration: time, delay, easing: 'cubic-bezier(0.15, 0.6, 0.25, 1)' });

  // Three bounces, each one lower
  const up = height => ({ transform: `translateY(${height}px)`, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' });
  const down = { transform: 'translateY(0)', easing: 'cubic-bezier(0.1, 0.5, 0.4, 1)' };
  const times = [0, 0.2, 0.4, 0.53, 0.66, 0.73, 0.8, 1];
  move(die.querySelector('.die-jump'), [down, up(-100), down, up(-48), down, up(-14), down, down]
    .map((frame, i) => ({ ...frame, offset: times[i] })), { duration: time, delay });
  const near = { transform: 'scale(1)', opacity: 0.55 }, far = { transform: 'scale(0.55)', opacity: 0.2 }, close = { transform: 'scale(0.8)', opacity: 0.4 };
  move(die.querySelector('.die-shadow'), [near, far, near, close, near, near].map((frame, i) => ({ ...frame, offset: [0, 0.2, 0.4, 0.53, 0.66, 1][i] })), { duration: time, delay });
  [0.4, 0.66, 0.8].forEach(moment => setTimeout(() => GlobalAudio.play('tick'), delay + time * moment));
}
