function showLosePopupAllGone(title, message, result, retry, quit) {
  trackAttempt('roulette');
  var giveUp = parseInt(localStorage.getItem('attempts_roulette')||0)%5===0 && parseInt(localStorage.getItem('attempts_roulette')||0)>0;
  if(giveUp) { setTimeout(function(){ showGiveUpPopup(function(){}); }, 500); return; }
  showLosePopup(
    'Wrong Colour.',
    'You picked a colour. The ball picked the other one. Nearly a coin flip and you still lost. The house edge is 1.4% and it chose you specifically to punish today.',
    result,
    retry,
    quit
  );
}
// All In. All Gone. — European Roulette
const wheelLayout = [
  { num: 0, color: 'green' },
  { num: 32, color: 'red' }, { num: 15, color: 'black' }, { num: 19, color: 'red' },
  { num: 4, color: 'black' }, { num: 21, color: 'red' }, { num: 2, color: 'black' },
  { num: 25, color: 'red' }, { num: 17, color: 'black' }, { num: 34, color: 'red' },
  { num: 6, color: 'black' }, { num: 27, color: 'red' }, { num: 13, color: 'black' },
  { num: 36, color: 'red' }, { num: 11, color: 'black' }, { num: 30, color: 'red' },
  { num: 8, color: 'black' }, { num: 23, color: 'red' }, { num: 10, color: 'black' },
  { num: 5, color: 'red' }, { num: 24, color: 'black' }, { num: 16, color: 'red' },
  { num: 33, color: 'black' }, { num: 1, color: 'red' }, { num: 20, color: 'black' },
  { num: 14, color: 'red' }, { num: 31, color: 'black' }, { num: 9, color: 'red' },
  { num: 22, color: 'black' }, { num: 18, color: 'red' }, { num: 29, color: 'black' },
  { num: 7, color: 'red' }, { num: 28, color: 'black' }, { num: 12, color: 'red' },
  { num: 35, color: 'black' }, { num: 3, color: 'red' }, { num: 26, color: 'black' }
];

const anglePerPocket = 360 / wheelLayout.length;
let isSpinning = false;
let userBet = null;
let currentIndex = 0;
let spinInterval = null;

document.addEventListener('DOMContentLoaded', function() {
  const userName = localStorage.getItem('userName') || 'Champion';
  document.getElementById('displayName').textContent = userName;

  // Build the wheel
  const numbersList = document.getElementById('numbersList');
  wheelLayout.forEach((pocket, index) => {
    const li = document.createElement('li');
    li.className = `number-pocket ${pocket.color}`;
    const rotation = index * anglePerPocket;
    li.style.transform = `rotate(${rotation}deg)`;
    li.innerHTML = `
      <div class="number-wedge"></div>
      <div class="number-text" style="transform: translateX(-50%) rotate(-${rotation}deg);">${pocket.num}</div>
      <div class="ball"></div>
    `;
    numbersList.appendChild(li);
  });
});

const pockets = () => document.querySelectorAll('.number-pocket');

var selectedColor = null;

function selectBet(color) {
  if (isSpinning) return;
  selectedColor = color;
  document.getElementById('spinBetBtn').classList.add('visible');
}

function confirmBet() {
  if (!selectedColor || isSpinning) return;
  placeBet(selectedColor);
}

function placeBet(color) {
  if (isSpinning) return;
  userBet = color;
  isSpinning = true;
  document.getElementById('redContainer').classList.add('disabled');
  document.getElementById('blackContainer').classList.add('disabled');
  document.getElementById('spinBetBtn').style.display = 'none';
  spinWheel();
}

function spinWheel() {
  const wheelOuter = document.getElementById('wheelOuter');
  const statusDiv = document.getElementById('spinStatus');
  const allPockets = pockets();

  statusDiv.textContent = '🎰 Spinning...';
  wheelOuter.classList.add('spinning');

  const winningIndex = Math.floor(Math.random() * wheelLayout.length);
  const winningPocket = wheelLayout[winningIndex];

  let speed = 50;
  currentIndex = 0;

  spinInterval = setInterval(() => {
    allPockets.forEach(p => p.classList.remove('selected'));
    allPockets[currentIndex].classList.add('selected');
    currentIndex = (currentIndex + 1) % wheelLayout.length;
  }, speed);

  setTimeout(() => {
    clearInterval(spinInterval);
    speed = 150;
    spinInterval = setInterval(() => {
      allPockets.forEach(p => p.classList.remove('selected'));
      allPockets[currentIndex].classList.add('selected');
      currentIndex = (currentIndex + 1) % wheelLayout.length;
    }, speed);
  }, 5000);

  setTimeout(() => {
    clearInterval(spinInterval);
    speed = 300;
    spinInterval = setInterval(() => {
      allPockets.forEach(p => p.classList.remove('selected'));
      allPockets[currentIndex].classList.add('selected');
      currentIndex = (currentIndex + 1) % wheelLayout.length;
    }, speed);
  }, 8000);

  setTimeout(() => {
    clearInterval(spinInterval);
    let stepsToWinner = 0;
    let tempIndex = currentIndex;
    while (tempIndex !== winningIndex && stepsToWinner < 37) {
      tempIndex = (tempIndex + 1) % wheelLayout.length;
      stepsToWinner++;
    }
    speed = stepsToWinner > 10 ? 400 : 600;

    spinInterval = setInterval(() => {
      allPockets.forEach(p => p.classList.remove('selected'));
      allPockets[currentIndex].classList.add('selected');

      if (currentIndex === winningIndex) {
        clearInterval(spinInterval);
        setTimeout(() => {
          allPockets[winningIndex].classList.add('winner');
          wheelOuter.classList.remove('spinning');
          checkResult(winningPocket);
        }, 500);
      } else {
        currentIndex = (currentIndex + 1) % wheelLayout.length;
        const remainingSteps = ((winningIndex - currentIndex + wheelLayout.length) % wheelLayout.length);
        if (remainingSteps <= 3) {
          clearInterval(spinInterval);
          speed = 800;
          spinInterval = setInterval(() => {
            allPockets.forEach(p => p.classList.remove('selected'));
            allPockets[currentIndex].classList.add('selected');
            if (currentIndex === winningIndex) {
              clearInterval(spinInterval);
              setTimeout(() => {
                allPockets[winningIndex].classList.add('winner');
                wheelOuter.classList.remove('spinning');
                checkResult(winningPocket);
              }, 500);
            } else {
              currentIndex = (currentIndex + 1) % wheelLayout.length;
            }
          }, speed);
        }
      }
    }, speed);
  }, 10000);
}

function checkResult(winningPocket) {
  const statusDiv = document.getElementById('spinStatus');
  const won = (userBet === winningPocket.color && winningPocket.num !== 0);

  if (winningPocket.num === 0) {
    statusDiv.textContent = `🟢 Landed on ${winningPocket.num} (GREEN) - RESPIN!`;
    statusDiv.style.color = '#22c55e';
    setTimeout(() => {
      isSpinning = false;
      pockets().forEach(p => p.classList.remove('selected', 'winner'));
      statusDiv.textContent = '🍀 Lucky! Place your bet again!';
      statusDiv.style.color = '#8b7355';
      document.getElementById('betRed').disabled = false;
      document.getElementById('betBlack').disabled = false;
    }, 2000);
  } else if (won) {
    const emoji = winningPocket.color === 'red' ? '🔴' : '⚫';
    statusDiv.textContent = `${emoji} ${winningPocket.num} (${winningPocket.color.toUpperCase()}) - YOU WIN! 🎉`;
    statusDiv.style.color = '#22c55e';
    resetAttempts('roulette');
    setTimeout(function() {
      showWinPopup(
        'You Won.',
        'The wheel landed on your colour. After everything — every reset, every streak, every near miss — it came down to a 48.6% chance and you got it. We are not happy about it. Go.',
        null,
        'victory.html'
      );
    }, 2000);
  } else {
    const emoji = winningPocket.color === 'red' ? '🔴' : '⚫';
    statusDiv.textContent = `${emoji} ${winningPocket.num} (${winningPocket.color.toUpperCase()}) - You Lose!`;
    statusDiv.style.color = '#ef4444';
    setTimeout(function() {
      showLosePopupAllGone(
        'Wrong Colour.',
        'You picked a colour. The ball picked the other one. Nearly a coin flip and you still lost. The house edge is 1.4% and it chose you specifically to punish today.',
        emoji + ' The wheel landed on ' + winningPocket.num + ' ' + winningPocket.color.toUpperCase(),
        '21-reasons.html',
        'index.html'
      );
    }, 2000);
  }
}
