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
let wheelTurn = 0; // degrees
let ballTurn = 0;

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
      <div class="number-text">${pocket.num}</div>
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

const SPIN_TIME = 9000;

// The wheel turns one way and the ball the other, until the ball drops into its pocket
function spinWheel() {
  const winningIndex = Math.floor(Math.random() * wheelLayout.length);
  const wheel = document.getElementById('wheelOuter');
  const arm = document.getElementById('ballArm');
  const ball = document.getElementById('ball');
  const turn = angle => ({ transform: `rotate(${angle}deg)` });
  document.getElementById('spinStatus').textContent = 'Spinning...';

  const wheelFrom = wheelTurn, ballFrom = ballTurn;
  wheelTurn -= 3 * 360 + Math.random() * 360;
  // Seven laps, ending exactly over the winning pocket
  const pocketAngle = wheelTurn + winningIndex * anglePerPocket;
  ballTurn = pocketAngle + Math.ceil((ballFrom + 7 * 360 - pocketAngle) / 360) * 360;

  move(wheel, [turn(wheelFrom), turn(wheelTurn)], { duration: SPIN_TIME, easing: 'cubic-bezier(0.2, 0.5, 0.3, 1)' });
  move(arm, [turn(ballFrom), turn(ballTurn)], { duration: SPIN_TIME, easing: 'cubic-bezier(0.15, 0.45, 0.3, 1)' });
  // Out on the rim first, then it falls inwards and hops over a few pockets
  ball.classList.add('in-play');
  move(ball, [[0, 0], [0.62, 0], [0.74, 74], [0.79, 48], [0.85, 80], [0.89, 66], [0.94, 80], [1, 80]]
    .map(([offset, y]) => ({ offset, transform: `translateY(${y}px)`, easing: 'ease-in-out' })), { duration: SPIN_TIME });

  // Clicks that slow down with the ball
  let elapsed = 0;
  for (let gap = 70; elapsed < SPIN_TIME - 900; gap *= 1.06) {
    elapsed += gap;
    setTimeout(() => GlobalAudio.play('tick'), elapsed);
  }

  setTimeout(() => {
    pockets()[winningIndex].classList.add('winner');
    checkResult(wheelLayout[winningIndex]);
  }, SPIN_TIME + 300);
}

function checkResult(winningPocket) {
  const statusDiv = document.getElementById('spinStatus');
  const landed = `${winningPocket.num} ${winningPocket.color.toUpperCase()}.`;
  const won = (userBet === winningPocket.color && winningPocket.num !== 0);

  // Green is a free respin, so it isn't an attempt
  if (winningPocket.num !== 0) window.incrementChallengeAttempt();

  if (winningPocket.num === 0) {
    statusDiv.innerHTML = `<span class="pocket-chip"></span>Landed on ${winningPocket.num} (GREEN) - RESPIN!`;
    statusDiv.style.color = '#22c55e';
    setTimeout(() => {
      isSpinning = false;
      pockets().forEach(p => p.classList.remove('winner'));
      statusDiv.textContent = 'Lucky! Place your bet again!';
      statusDiv.style.color = '#f3dd9a';
      selectedColor = null;
      userBet = null;
      document.getElementById('betRed').checked = false;
      document.getElementById('betBlack').checked = false;
      document.getElementById('redContainer').classList.remove('disabled');
      document.getElementById('blackContainer').classList.remove('disabled');
      const spinBtn = document.getElementById('spinBetBtn');
      spinBtn.classList.remove('visible');
      spinBtn.style.display = '';
    }, 2000);
  } else if (won) {
    statusDiv.textContent = '';
    resetAttempts('roulette');
    setTimeout(function() {
      showWinPopup(
        landed + ' YOU WIN!',
        'The wheel landed on your colour. After everything — every reset, every streak, every near miss — it came down to a 48.6% chance and you got it. We are not happy about it. Go.',
        'victory.html'
      );
    }, 2000);
  } else {
    statusDiv.textContent = '';
    window.PlayerStats.dropBackTo('21-reasons.html'); // refreshing won't save them
    window.GameMusic.mock(true); // straight away, and it follows them out
    setTimeout(function() {
      handleLoss('roulette', landed + ' You lose!', function() { window.location.href = '21-reasons.html'; });
    }, 2000);
  }
}
