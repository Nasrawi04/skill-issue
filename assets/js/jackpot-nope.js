// Jackpot? Ha, Nope — Slot Machine
document.addEventListener('DOMContentLoaded', () => {
  const userName = localStorage.getItem('userName') || 'Champion';
  document.getElementById('displayName').textContent = userName;
});

const symbols = ['cherry', 'lemon', 'star', 'diamond', 'seven', 'bell', 'clover', 'bar'];
const loadingTimes = [
  { time: 5, label: '5 seconds', weight: 20 },
  { time: 8, label: '8 seconds', weight: 25 },
  { time: 10, label: '10 seconds', weight: 20 },
  { time: 15, label: '15 seconds', weight: 15 },
  { time: 20, label: '20 seconds', weight: 10 },
  { time: 25, label: '25 seconds', weight: 7 },
  { time: 30, label: '30 seconds', weight: 3 }
];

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

function getWeightedLoadingTime() {
  const totalWeight = loadingTimes.reduce((sum, t) => sum + t.weight, 0);
  let random = Math.random() * totalWeight;
  for (let timeObj of loadingTimes) {
    random -= timeObj.weight;
    if (random <= 0) return timeObj;
  }
  return loadingTimes[loadingTimes.length - 1];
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

  const isRiggedJackpot = Math.random() < 0.8;

  let finalSymbols;
  if (isRiggedJackpot) {
    const jackpotSymbol = symbols[Math.floor(Math.random() * symbols.length)];
    finalSymbols = [jackpotSymbol, jackpotSymbol, jackpotSymbol];
  } else {
    finalSymbols = [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()];
  }

  await Promise.all([
    spinReel('reel1', 1000, finalSymbols[0]),
    spinReel('reel2', 1500, finalSymbols[1]),
    spinReel('reel3', 2000, finalSymbols[2])
  ]);

  machine.classList.remove('spinning');

  const isJackpot = finalSymbols[0] === finalSymbols[1] && finalSymbols[1] === finalSymbols[2];

  if (isJackpot) {
    machine.classList.add('won');
    sessionStorage.setItem('jackpotSymbol', finalSymbols[0]); // shown on the waiting screen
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
      const timeObj = getWeightedLoadingTime();
      payoutDisplay.innerHTML = `
        <div class="big bad">No jackpot</div>
        <p>You'll be waiting ${timeObj.time} seconds. The odds won't get any better.</p>`;
      setTimeout(() => {
        handleLoss('slots', () => { window.location.href = 'normal-loading.html?seconds=' + timeObj.time; });
      }, 3000);
    }
  }, 500);
}
