// Jackpot? Ha, Nope — Slot Machine
document.addEventListener('DOMContentLoaded', () => {
  const userName = localStorage.getItem('userName') || 'Champion';
  document.getElementById('displayName').textContent = userName;
});

const symbols = ['🍒', '🍋', '⭐', '💎', '7️⃣', '🔔', '🍀', '🎰'];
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
    commentary.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="vertical-align:middle;margin-right:6px;flex-shrink:0;"><path fill="none" d="M0 0h24v24H0z"></path><path fill="currentColor" d="M20 17h2v2H2v-2h2v-7a8 8 0 1 1 16 0v7zm-2 0v-7a6 6 0 1 0-12 0v7h12zm-9 4h6v2H9v-2z"></path></svg> ${message}`;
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

function spinReel(reelId, duration, finalSymbol) {
  return new Promise(resolve => {
    const reel = document.getElementById(reelId);
    const startTime = Date.now();
    const interval = setInterval(() => {
      reel.textContent = getRandomSymbol();
      const elapsed = Date.now() - startTime;
      if (elapsed >= duration) {
        clearInterval(interval);
        reel.textContent = finalSymbol;
        resolve();
      }
    }, 100);
  });
}

async function pullLever() {
  if (spinning) return;

  if (typeof window.incrementChallengeAttempt === 'function') {
    window.incrementChallengeAttempt();
  }

  spinning = true;
  const lever = document.getElementById('slotLever');
  const payoutDisplay = document.getElementById('payoutDisplay');

  lever.classList.add('pulling');
  setTimeout(() => { lever.classList.remove('pulling'); }, 300);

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

  const isJackpot = finalSymbols[0] === finalSymbols[1] && finalSymbols[1] === finalSymbols[2];

  if (isJackpot) {
    document.querySelectorAll('.slot-reel').forEach(reel => reel.classList.add('winning'));
    setTimeout(() => {
      document.querySelectorAll('.slot-reel').forEach(reel => reel.classList.remove('winning'));
    }, 1500);
  }

  setTimeout(() => {
    if (isJackpot) {
      payoutDisplay.innerHTML = `
        <div class="jackpot-glow" style="font-size: 2rem; color: #ffffff; font-weight: 900;">
          🎰 JACKPOT! 🎰
        </div>
      `;
      setTimeout(() => {
        payoutDisplay.innerHTML = `
          <div class="jackpot-glow" style="font-size: 2rem; color: #ffffff; font-weight: 900; margin-bottom: 8px;">
            🎰 JACKPOT! 🎰
          </div>
          <div style="font-size: 1.5rem; color: #ef4444; font-weight: 700;">
            Loading time: 1 HOUR
          </div>
        `;
        setTimeout(function() {
        showWinPopup(
          'You Win. Or Did You?',
          'Three matching symbols. The machine accepted your existence — briefly. Do not confuse this for skill. The reels had no idea who you were and still don\'t.',
          null,
          'deck-of-disappointment.html'
        );
      }, 3000);
      }, 4000);
    } else {
      const timeObj = getWeightedLoadingTime();
      payoutDisplay.innerHTML = `
        <div style="width: 100%; text-align: center; padding: 0.5rem;">
          <div style="font-size: 1.6rem; color: #ef4444; font-weight: 700; margin-bottom: 0.75rem; line-height: 1.2;">
            No Jackpot 😔
          </div>
          <div style="font-size: 1.2rem; color: rgba(255,255,255,0.8); margin-bottom: 0.5rem; font-weight: 600;">
            You'll be waiting ${timeObj.time} seconds.
          </div>
          <div style="font-size: 1rem; color: rgba(255,255,255,0.7); font-style: italic; line-height: 1.4; max-width: 400px; margin: 0 auto;">
            Maybe try again later? Or not. The odds won't get any better. 🎰
          </div>
        </div>
      `;
      setTimeout(() => {
        spinning = false;
        localStorage.setItem('slotsComplete', 'true');
        showLosePopup(
          'JACKPOT. WRONG KIND.',
          'You hit the jackpot. The one that destroys you. Out of all possible outcomes you found the worst one. That is a talent, technically.',
          'The payout: 1 hour of your life. Gone.',
          'jackpot-nope.html',
          'index.html'
        );
      }, 3000);
      return;
    }
    spinning = false;
  }, 500);
}
