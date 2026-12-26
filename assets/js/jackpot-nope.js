// Jackpot? Ha, Nope — Slot Machine

document.addEventListener('DOMContentLoaded', () => {
  const userName = localStorage.getItem('userName') || 'Champion';
  document.getElementById('displayName').textContent = userName;
});

const symbols = ['cherry', 'lemon', 'star', 'diamond', 'seven', 'bell', 'clover', 'bar'];
const spinningMessages = [
  "Wheeee! Look at those symbols go!",
  "Could this be… your lucky day? Or not.",
  "Take a deep breath… maybe grab a snack. You'll need it."
];

function updateSlotCommentary(message) {
  const commentary = document.getElementById('slotCommentary');
  if (commentary) {
    commentary.textContent = message;
  }
}

let spinning = false;

function getRandomSymbol() {
  return symbols[Math.floor(Math.random() * symbols.length)];
}

// Each reel is a strip of symbols. --pos is the symbol sitting on the pay line.
function fillReel(reel, names, position) {
  reel.innerHTML = names.map(name => `<div class="slot-cell">${icon(name)}</div>`).join('');
  reel.style.setProperty('--pos', position);
  reel.dataset.symbol = names[position];
}

function spinReel(reelId, duration, finalSymbol) {
  return new Promise(resolve => {
    const reel = document.getElementById(reelId);
    const names = [getRandomSymbol(), finalSymbol];
    for (let i = 0; i < duration / 60; i++) names.push(getRandomSymbol());
    names.push(reel.dataset.symbol, getRandomSymbol());

    reel.style.transition = 'none';
    fillReel(reel, names, names.length - 2);
    reel.offsetHeight; // apply the start position before animating
    reel.style.transition = `transform ${duration}ms cubic-bezier(0.2, 0.7, 0.3, 1.03)`;
    reel.style.setProperty('--pos', 1);

    const ticking = setInterval(() => GlobalAudio.play('tick'), 100);
    setTimeout(() => {
      clearInterval(ticking);
      reel.dataset.symbol = finalSymbol;
      resolve();
    }, duration);
  });
}

['cherry', 'lemon', 'star'].forEach((name, i) => {
  fillReel(document.getElementById('reel' + (i + 1)), [getRandomSymbol(), name, getRandomSymbol()], 1);
});

async function pullLever() {
  if (spinning) return;

  if (typeof window.incrementChallengeAttempt === 'function') {
    window.incrementChallengeAttempt();
  }

  spinning = true;
  const lever = document.getElementById('slotLever');

  lever.classList.add('pulling');
  setTimeout(() => { lever.classList.remove('pulling'); }, 450);

  const machine = document.getElementById('slotMachine');
  machine.classList.add('spinning');

  const randomMsg = spinningMessages[Math.floor(Math.random() * spinningMessages.length)];
  updateSlotCommentary(randomMsg);

  const isJackpot = Math.random() < 0.5;
  const first = getRandomSymbol();
  let finalSymbols = [first, first, first];
  // A losing spin must never line up by luck
  while (!isJackpot && finalSymbols[0] === finalSymbols[1] && finalSymbols[1] === finalSymbols[2]) {
    finalSymbols = [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()];
  }

  await Promise.all([
    spinReel('reel1', 1000, finalSymbols[0]),
    spinReel('reel2', 1500, finalSymbols[1]),
    spinReel('reel3', 2000, finalSymbols[2])
  ]);

  machine.classList.remove('spinning');

  if (isJackpot) {
    machine.classList.add('won');
    sessionStorage.setItem('jackpotSymbol', finalSymbols[0]); // shown on the waiting screen
  } else {
    window.PlayerStats.loseJackpot(); // leaving or refreshing doesn't get them out of the wait
  }

  setTimeout(() => {
    if (isJackpot) {
      resetAttempts('slots');
      showWinPopup(
        'JACKPOT!',
        'You win. Or did you? Three matching symbols. The machine accepted your existence — briefly. Do not confuse this for skill. The payout: 1 HOUR of loading time.',
        'jackpot-loading.html' // the "1 hour" troll, then Deck
      );
    } else {
      // The 5 seconds is a lie: see normal-loading.html
      handleLoss('slots', 'No jackpot.', () => { window.location.href = 'normal-loading.html'; },
        'Relax. You only have to wait 5 seconds.');
    }
  }, 1500);
}
