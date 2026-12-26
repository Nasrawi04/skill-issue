// Jackpot? Ha, Nope — Slot Machine

// Leaving or pressing Back doesn't get anyone out of the wait after a loss
window.addEventListener('pageshow', () => {
  if (sessionStorage.getItem('slotWait')) window.location.replace('normal-loading.html');
});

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
  const payoutDisplay = document.getElementById('payoutDisplay');

  lever.classList.add('pulling');
  setTimeout(() => { lever.classList.remove('pulling'); }, 450);

  const machine = document.getElementById('slotMachine');
  machine.classList.add('spinning');
  payoutDisplay.innerHTML = '';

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
    sessionStorage.setItem('slotWait', '1');
  }

  setTimeout(() => {
    if (isJackpot) {
      payoutDisplay.innerHTML = '<div class="big">JACKPOT!</div>';
      setTimeout(() => {
        payoutDisplay.innerHTML = '<div class="big">JACKPOT!</div><p>Loading time: <b class="bad">1 HOUR</b></p>';
        setTimeout(() => {
        resetAttempts('slots');
        showWinPopup(
          'You Win. Or Did You?',
          'Three matching symbols. The machine accepted your existence — briefly. Do not confuse this for skill. The reels had no idea who you were and still don\'t.',
          'jackpot-loading.html' // the "1 hour" troll, then Deck
        );
      }, 3000);
      }, 4000);
    } else {
      // The 5 seconds is a lie: see normal-loading.html
      payoutDisplay.innerHTML = `
        <div class="big bad">No jackpot</div>
        <p>Relax. You only have to wait 5 seconds.</p>`;
      setTimeout(() => {
        handleLoss('slots', () => { window.location.href = 'normal-loading.html'; });
      }, 3000);
    }
  }, 500);
}
