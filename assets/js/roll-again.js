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
  
  setDiceValue('dice1', 1);
  setDiceValue('dice2', 1);
});

// Roll dice
function rollDice() {
  if (rolling) return;
  
  rolling = true;
  attempts++;
  updateDiceCommentary("Rolling… drumroll please.");
  
  if (window.PlayerStats) {
    window.PlayerStats.increment('diceAttempts');
  }
  if (typeof window.incrementChallengeAttempt === 'function') {
    window.incrementChallengeAttempt();
  }
  
  const dice1Element = document.getElementById('dice1');
  const dice2Element = document.getElementById('dice2');
  const resultElement = document.getElementById('resultMessage');
  const rollBtn = document.getElementById('rollBtn');
  
  rollBtn.disabled = true;
  resultElement.textContent = 'Rolling...';
  
  dice1Element.classList.add('rolling');
  dice2Element.classList.add('rolling');
  
  // Roll with decelerating speed - starts fast, slows down dramatically
  let rolls = 0;
  let speed = 80;
  
  function doRoll() {
    const temp1 = Math.floor(Math.random() * 6) + 1;
    const temp2 = Math.floor(Math.random() * 6) + 1;
    
    setDiceValue('dice1', temp1);
    setDiceValue('dice2', temp2);
    
    rolls++;
    
    // Decelerate: get slower as we go
    if (rolls < 15) {
      speed = 80;           // fast start
    } else if (rolls < 22) {
      speed = 150;          // medium
    } else if (rolls < 27) {
      speed = 300;          // slow
    } else if (rolls < 30) {
      speed = 500;          // very slow
    } else if (rolls < 32) {
      speed = 700;          // crawling
    }
    
    if (rolls >= 32) {
      dice1Element.classList.remove('rolling');
      dice2Element.classList.remove('rolling');
      
      const dice1 = Math.floor(Math.random() * 6) + 1;
      const dice2 = Math.floor(Math.random() * 6) + 1;
      
      setDiceValue('dice1', dice1);
      setDiceValue('dice2', dice2);
      
      if (dice1 === dice2) {
        updateDiceCommentary("Double triumph! The dice gods smile upon you!");
        resultElement.innerHTML = `<p style="font-size: 1.5rem; color: var(--accent-green); font-weight: 700;">DOUBLES! You rolled double ${dice1}s! 🎉</p><p style="margin-top: var(--spacing-md);">Proceeding to FINAL BOSS in 4 seconds...</p>`;
        
        localStorage.setItem('diceComplete', 'true');
        setTimeout(() => {
          resetAttempts('dice');
          showWinPopup(
            'Doubles.',
            'The dice matched. This happens one in six times on average and you somehow made it feel like an achievement. Roll the dice long enough and eventually even you win. Congratulations on waiting.',
            null,
            'flip-and-flop.html'
          );
        }, 4000);
      } else {
        updateDiceCommentary("Not doubles… the dice mock you.");
        resultElement.innerHTML = `<p style="font-size: 1.5rem; color: var(--accent-red); font-weight: 700;">NOT A DOUBLE!<br>You rolled a ${dice1} and a ${dice2} 🎲</p>`;
        rollBtn.disabled = false;
        rolling = false;
      }
      return;
    }
    
    setTimeout(doRoll, speed);
  }
  
  doRoll();
}

// Set dice value with dots
function setDiceValue(diceId, value) {
  const dice = document.getElementById(diceId);
  const face = dice.querySelector('.dice-face');
  
  face.innerHTML = '';
  
  // Set the correct class for grid layout
  dice.className = 'dice-box dice-' + value;
  
  for (let i = 0; i < value; i++) {
    const dot = document.createElement('div');
    dot.className = 'dot';
    face.appendChild(dot);
  }
}
