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

// Each reel is a drum with 12 symbols around it. It only ever turns forward.
const SYMBOLS_ON_REEL = 12;
const drums = {}; // reel id: { front: which symbol faces the player, turn: degrees turned so far }

function setSymbol(cell, name) {
  cell.innerHTML = icon(name);
}

function buildReel(reelId, frontSymbol) {
  const reel = document.getElementById(reelId);
  for (let i = 0; i < SYMBOLS_ON_REEL; i++) {
    const cell = document.createElement('div');
    cell.className = 'slot-cell';
    cell.style.setProperty('--i', i);
    setSymbol(cell, i ? getRandomSymbol() : frontSymbol);
    reel.appendChild(cell);
  }
  drums[reelId] = { front: 0, turn: 0 };
}

function spinReel(reelId, duration, finalSymbol) {
  return new Promise(resolve => {
    const reel = document.getElementById(reelId);
    const drum = drums[reelId];
    const from = drum.turn;
    // The result goes on the far side of the drum, where nobody can see it being swapped
    const steps = SYMBOLS_ON_REEL / 2;
    drum.front = (drum.front + steps) % SYMBOLS_ON_REEL;
    drum.turn -= Math.round(duration / 330) * 360 + steps * 360 / SYMBOLS_ON_REEL;
    setSymbol(reel.children[drum.front], finalSymbol);

    const at = turn => ({ transform: `translateZ(calc(var(--radius) * -1)) rotateX(${turn}deg)` });
    move(reel, [at(from), { ...at(drum.turn - 9), offset: 0.88, easing: 'ease-out' }, at(drum.turn)],
      { duration, easing: 'cubic-bezier(0.3, 0.2, 0.35, 1)' });

    const ticking = setInterval(() => GlobalAudio.play('tick'), 100);
    setTimeout(() => {
      clearInterval(ticking);
      resolve();
    }, duration);
  });
}

['cherry', 'lemon', 'star'].forEach((name, i) => buildReel('reel' + (i + 1), name));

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
    spinReel('reel1', 1300, finalSymbols[0]),
    spinReel('reel2', 1900, finalSymbols[1]),
    spinReel('reel3', 2600, finalSymbols[2])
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
