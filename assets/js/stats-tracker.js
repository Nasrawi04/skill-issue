// Stats Tracker - Tracks total time and attempts across challenges
// Usage: Include this script on all challenge pages

(function() {
  'use strict';

  // Challenge probabilities (success in one try)
  const CHALLENGE_PROBABILITIES = {
    'the-password.html': { name: 'The Password That Wasn't', prob: '~50%' },
    'jackpot-nope.html': { name: 'Jackpot? Ha, Nope', prob: '0.046%' },
    '21-reasons.html': { name: '21 Reasons You're Broke', prob: '~43%' },
    'bet-nayver.html': { name: 'Bet & Nay-ver Win', prob: '20%' },
    'roll-again.html': { name: 'Just Roll Again Loser', prob: '16.67%' },
    'all-gone.html': { name: 'All In. All Gone.', prob: '48.6%' }
  };

  // Get current page filename
  const currentPage = window.location.pathname.split('/').pop();
  const challengeInfo = CHALLENGE_PROBABILITIES[currentPage];

  // Initialize stats tracking
  function initStats() {
    // Check if challenge has started
    const challengeStartTime = localStorage.getItem('challengeStartTime');
    
    if (!challengeStartTime) {
      // Challenge hasn't started yet (still on index or rules page)
      return;
    }

    // Initialize current challenge attempts if not exists
    const currentChallengeKey = `attempts_${currentPage}`;
    if (!localStorage.getItem(currentChallengeKey)) {
      localStorage.setItem(currentChallengeKey, '0');
    }

    // Create and inject the stats boxes
    createStatsBoxes();
    
    // Update stats every second
    updateStats();
    setInterval(updateStats, 1000);
  }

  // Create the HTML for stats boxes
  function createStatsBoxes() {
    if (!challengeInfo) return;

    // Total stats box (top-left) - compact with label
    const totalStatsBox = document.createElement('div');
    totalStatsBox.className = 'total-stats-box';
    totalStatsBox.innerHTML = `
      <div class="stats-compact">
        <span class="icon">📊</span>
        <span>Total Stats</span>
      </div>
      <div class="stats-content">
        <button class="stats-close" onclick="event.stopPropagation(); this.parentElement.parentElement.classList.remove('expanded')">×</button>
        <h4>📊 Total Stats</h4>
        <div class="stat-row">
          <span class="stat-label">Time:</span>
          <span class="stat-value" id="total-time">00:00:00</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Total Attempts:</span>
          <span class="stat-value" id="total-attempts">0</span>
        </div>
      </div>
    `;
    
    // Click to expand (only when collapsed)
    totalStatsBox.addEventListener('click', function() {
      if (!this.classList.contains('expanded')) {
        this.classList.add('expanded');
      }
    });

    // Challenge stats box (top-right) - compact with challenge name
    const challengeStatsBox = document.createElement('div');
    challengeStatsBox.className = 'challenge-stats-box';
    challengeStatsBox.innerHTML = `
      <div class="stats-compact">
        <span class="icon">🎯</span>
        <span>${challengeInfo.name}</span>
      </div>
      <div class="stats-content">
        <button class="stats-close" onclick="event.stopPropagation(); this.parentElement.parentElement.classList.remove('expanded')">×</button>
        <h4>${challengeInfo.name}</h4>
        <div class="stat-row">
          <span class="stat-label">Attempts:</span>
          <span class="stat-value" id="challenge-attempts">0</span>
        </div>
        <div class="probability-text">
          Success rate: ${challengeInfo.prob}
        </div>
      </div>
    `;
    
    // Click to expand (only when collapsed)
    challengeStatsBox.addEventListener('click', function() {
      if (!this.classList.contains('expanded')) {
        this.classList.add('expanded');
      }
    });

    // Create a sticky wrapper row that sits right after the nav
    const statsRow = document.createElement('div');
    statsRow.className = 'stats-row';
    statsRow.appendChild(totalStatsBox);
    statsRow.appendChild(challengeStatsBox);

    // Insert after the nav element so it flows below it
    const nav = document.querySelector('.main-nav');
    if (nav && nav.parentNode) {
      nav.parentNode.insertBefore(statsRow, nav.nextSibling);
    } else {
      // Fallback: insert before main
      const main = document.querySelector('main');
      if (main && main.parentNode) {
        main.parentNode.insertBefore(statsRow, main);
      } else {
        document.body.appendChild(statsRow);
      }
    }
  }

  // Update stats display
  function updateStats() {
    const challengeStartTime = parseInt(localStorage.getItem('challengeStartTime'));
    if (!challengeStartTime) return;

    // Calculate elapsed time
    const now = Date.now();
    const elapsed = Math.floor((now - challengeStartTime) / 1000); // seconds
    const hours = Math.floor(elapsed / 3600);
    const minutes = Math.floor((elapsed % 3600) / 60);
    const seconds = elapsed % 60;
    const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    // Get total attempts
    let totalAttempts = 0;
    for (const page in CHALLENGE_PROBABILITIES) {
      const attempts = parseInt(localStorage.getItem(`attempts_${page}`) || '0');
      totalAttempts += attempts;
    }

    // Get current challenge attempts
    const currentChallengeKey = `attempts_${currentPage}`;
    const currentAttempts = parseInt(localStorage.getItem(currentChallengeKey) || '0');

    // Update display
    const totalTimeEl = document.getElementById('total-time');
    const totalAttemptsEl = document.getElementById('total-attempts');
    const challengeAttemptsEl = document.getElementById('challenge-attempts');

    if (totalTimeEl) totalTimeEl.textContent = timeString;
    if (totalAttemptsEl) totalAttemptsEl.textContent = totalAttempts;
    if (challengeAttemptsEl) challengeAttemptsEl.textContent = currentAttempts;
  }

  // Public function to increment current challenge attempts
  window.incrementChallengeAttempt = function() {
    const currentChallengeKey = `attempts_${currentPage}`;
    const current = parseInt(localStorage.getItem(currentChallengeKey) || '0');
    localStorage.setItem(currentChallengeKey, String(current + 1));
    updateStats();
  };

  // Public function to start the challenge timer (call from name-game page)
  window.startChallengeTimer = function() {
    if (!localStorage.getItem('challengeStartTime')) {
      localStorage.setItem('challengeStartTime', String(Date.now()));
    }
  };

  // Public function to reset all stats (call from index page or victory)
  window.resetChallengeStats = function() {
    localStorage.removeItem('challengeStartTime');
    for (const page in CHALLENGE_PROBABILITIES) {
      localStorage.removeItem(`attempts_${page}`);
    }
  };

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStats);
  } else {
    initStats();
  }

})();
