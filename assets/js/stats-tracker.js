// Stats Tracker - shows the time and attempts bar on challenge pages
// Needs stats-system.js, which owns the numbers

(function() {
  'use strict';

  const stats = window.PlayerStats;
  const currentPage = window.location.pathname.split('/').pop();
  const challengeInfo = stats.CHALLENGES.find(c => c.page === currentPage);

  function initStats() {
    // Nothing to show until a name has been entered
    if (!challengeInfo || !stats.hasRun()) return;

    createStatsBoxes();
    updateStats();
    setInterval(updateStats, 1000);
  }

  // Create the HTML for stats boxes
  function createStatsBoxes() {
    // Total stats box (top-left) - compact with label
    const totalStatsBox = document.createElement('div');
    totalStatsBox.className = 'total-stats-box';
    totalStatsBox.innerHTML = `
      <div class="stats-compact">
        <span class="icon">${icon('stats')}</span>
        <span>Total Stats</span>
      </div>
      <div class="stats-content">
        <button class="stats-close" onclick="event.stopPropagation(); this.parentElement.parentElement.classList.remove('expanded')">×</button>
        <h4>Total Stats</h4>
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
        <span class="icon">${icon('target')}</span>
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

    // Create the row holding both boxes
    const statsRow = document.createElement('div');
    statsRow.className = 'stats-row';
    statsRow.appendChild(totalStatsBox);
    statsRow.appendChild(challengeStatsBox);

    // Sit directly below the sticky header, and stay below it while scrolling
    const header = document.querySelector('header');
    header.insertAdjacentElement('afterend', statsRow);
    const placeRow = () => { statsRow.style.top = header.offsetHeight + 'px'; };
    placeRow();
    window.addEventListener('load', placeRow);
    window.addEventListener('resize', placeRow);
  }

  // Update stats display
  function updateStats() {
    const totalTimeEl = document.getElementById('total-time');
    if (!totalTimeEl) return;

    const elapsed = stats.getTimePlayed();
    const pad = n => String(n).padStart(2, '0');
    totalTimeEl.textContent =
      `${pad(Math.floor(elapsed / 3600))}:${pad(Math.floor((elapsed % 3600) / 60))}:${pad(elapsed % 60)}`;
    document.getElementById('total-attempts').textContent = stats.getTotalAttempts();
    document.getElementById('challenge-attempts').textContent = stats.getAttempts(currentPage);
  }

  // Games call this once per try
  window.incrementChallengeAttempt = function() {
    stats.addAttempt();
    updateStats();
  };

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStats);
  } else {
    initStats();
  }

})();
