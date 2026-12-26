// Horse Racing Game Logic
let selectedHorse = null;
let attempts = 0;
let racing = false;
let glowInterval = null;

// Race commentary
const raceCommentary = [
  "And they're off! Hooves pounding like tiny drumlines!",
  "Front-runner takes the lead… wait, someone's catching up!",
  "This is intense! Who will cross the finish line first?",
  "The horses are neck and neck!",
  "What a race! The crowd is going wild!"
];

function updateCommentary(message) {
  const commentary = document.getElementById('raceCommentary');
  if (commentary) {
    commentary.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="vertical-align:middle;margin-right:6px;flex-shrink:0;"><path fill="none" d="M0 0h24v24H0z"></path><path fill="currentColor" d="M20 17h2v2H2v-2h2v-7a8 8 0 1 1 16 0v7zm-2 0v-7a6 6 0 1 0-12 0v7h12zm-9 4h6v2H9v-2z"></path></svg> ${message}`;
  }
}

// Load player name
document.addEventListener('DOMContentLoaded', () => {
  const userName = localStorage.getItem('userName') || 'Champion';
  document.getElementById('displayName').textContent = userName;
});

// Select a horse
function selectHorse(horseNumber) {
  if (racing) return;
  
  // Remove selection from all buttons
  for (let i = 1; i <= 5; i++) {
    document.getElementById('btn' + i).classList.remove('selected');
  }
  
  // Select the clicked horse
  selectedHorse = horseNumber;
  document.getElementById('btn' + horseNumber).classList.add('selected');
  
  // Enable start button
  document.getElementById('raceBtn').disabled = false;
}

// Start race
function startRace() {
  if (!selectedHorse || racing) return;
  
  racing = true;
  attempts++;
  
  // Track attempt in stats system
  if (window.PlayerStats) {
    window.PlayerStats.increment('horseAttempts');
  }
  
  // Track attempt in challenge stats
  if (typeof window.incrementChallengeAttempt === 'function') {
    window.incrementChallengeAttempt();
  }
  
  const raceBtn = document.getElementById('raceBtn');
  const resultElement = document.getElementById('resultMessage');
  
  raceBtn.disabled = true;
  resultElement.textContent = 'Racing...';
  updateCommentary(raceCommentary[0]); // "And they're off!"
  
  // Clear any existing glow animation
  if (glowInterval) {
    clearInterval(glowInterval);
    glowInterval = null;
  }
  
  // Reset positions to 10% so horses are visible at start
  for (let i = 1; i <= 5; i++) {
    const progressBar = document.getElementById('progress' + i);
    const lane = document.getElementById('lane' + i);
    progressBar.style.width = '10%';
    
    // Reset lane styles to remove any previous winner glow
    lane.style.background = 'rgba(255,255,255,0.05)';
    lane.style.boxShadow = 'none';
    lane.style.borderColor = 'rgba(255,255,255,0.1)';
    lane.className = lane.className.replace(/lane-winner-\d/g, '').trim();
  }
  
  // Race logic with progress bars - 5 HORSES!
  let positions = [10, 10, 10, 10, 10]; // Start at 10% so horses are visible
  let commentaryIndex = 1;
  const raceInterval = setInterval(() => {
    // Random progress for each horse - slow and dramatic
    positions[0] += Math.random() * 0.52;
    positions[1] += Math.random() * 0.52;
    positions[2] += Math.random() * 0.52;
    positions[3] += Math.random() * 0.52;
    positions[4] += Math.random() * 0.52;
    
    // Update progress bars
    for (let i = 0; i < 5; i++) {
      const progress = Math.min(positions[i], 100);
      document.getElementById('progress' + (i + 1)).style.width = progress + '%';
    }
    
    // Update commentary mid-race
    const maxPos = Math.max(...positions);
    if (maxPos > 30 && commentaryIndex === 1) {
      updateCommentary(raceCommentary[1]);
      commentaryIndex = 2;
    } else if (maxPos > 60 && commentaryIndex === 2) {
      updateCommentary(raceCommentary[3]);
      commentaryIndex = 3;
    }
    
    // Check if any horse finished
    const maxPosition = Math.max(...positions);
    if (maxPosition >= 100) {
      clearInterval(raceInterval);
      
      // Find winner
      const winner = positions.indexOf(maxPosition) + 1;
      
      // Add clean glow effect to winner's lane via CSS class
      const winningLane = document.getElementById('lane' + winner);
      winningLane.classList.add('lane-winner-' + winner);
      
      console.log('Race finished! Winner: Horse #' + winner);
      console.log('Final positions:', positions);
      
      if (winner === selectedHorse) {
        // Selected horse won!
        updateCommentary("The crowd goes wild! Mostly the horses.");
        resultElement.innerHTML = `
          <div style="background: rgba(34, 197, 94, 0.2); border: 3px solid #22c55e; border-radius: 15px; padding: var(--spacing-lg); margin-top: var(--spacing-lg);">
            <p style="font-size: 2rem; color: #22c55e; font-weight: 900; margin-bottom: var(--spacing-md);">
              HORSE #${winner} WINS! </p>
            <p style="font-size: 1.3rem; color: var(--text-primary); font-weight: 700;">
              You picked the winner!
            </p>
            <p style="font-size: 1.1rem; color: var(--text-secondary); margin-top: var(--spacing-md);">
              Redirecting to Dice Challenge in 5 seconds...
            </p>
          </div>
        `;
        
        console.log('Horse #' + winner + ' won! Redirecting to dice.html in 5 seconds...');
        // Mark challenge as complete
        localStorage.setItem('horseComplete', 'true');
        setTimeout(() => {
          console.log('Redirecting NOW to dice.html');
          resetAttempts('horse');
      setTimeout(function() {
        showWinPopup(
          'Your Horse Won.',
          'Out of five equally worthless options, yours crossed first. This is what passes for victory here. One in five. Do not let it go to your head — there is nothing there to absorb it.',
          null,
          'five-card-funeral.html'
        );
      }, 500);
        }, 5000);
      } else {
        updateCommentary("Better luck next time… or bet on a snail.");
        resultElement.innerHTML = `<p style="font-size: 1.5rem; color: var(--accent-red); font-weight: 700;">Horse #${winner} won! You picked Horse #${selectedHorse}. Try again! 🏾</p>`;
        raceBtn.disabled = false;
        racing = false;
      }
    }
  }, 50);
}
