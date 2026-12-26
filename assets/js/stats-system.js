/* ==========================================
   RUN STATS - single source of truth
   One saved record per run: attempts and time for every challenge.
   Load this before stats-tracker.js and any game script.
   ========================================== */
(function() {
  'use strict';

  const RUN_KEY = 'currentRun';

  // prob: chance of passing in one try, same figures as the home page
  const CHALLENGES = [
    { page: 'the-password.html', name: "The Password That Wasn't", prob: '50%' },
    { page: 'jackpot-nope.html', name: 'Jackpot? Ha, Nope', prob: '1.56%' },
    { page: 'deck-of-disappointment.html', name: 'Deck of Disappointment', prob: '1.92%' },
    { page: '21-reasons.html', name: "21 Reasons You're Broke", prob: '42.22%' },
    { page: 'bet-nayver.html', name: 'Bet & Nay-ver Win', prob: '20%' },
    { page: 'five-card-funeral.html', name: 'Five Card Funeral', prob: '4.5%' },
    { page: 'roll-again.html', name: 'Just Roll Again Loser', prob: '16.67%' },
    { page: 'flip-and-flop.html', name: 'Flip & Flop', prob: '12.5%' },
    { page: 'all-gone.html', name: 'All In. All Gone.', prob: '48.65%' }
  ];

  function currentPage() {
    return window.location.pathname.split('/').pop();
  }

  function loadRun() {
    try {
      const run = JSON.parse(localStorage.getItem(RUN_KEY));
      return run && run.startTime && run.attempts && run.times ? run : null;
    } catch (error) {
      return null;
    }
  }

  function saveRun(run) {
    localStorage.setItem(RUN_KEY, JSON.stringify(run));
  }

  // How many challenges are beaten. Runs saved before this existed fall back to attempts.
  function unlockedIn(run) {
    if (Number.isInteger(run.unlocked)) return run.unlocked;
    const firstUnplayed = CHALLENGES.findIndex(c => !run.attempts[c.page]);
    return firstUnplayed === -1 ? CHALLENGES.length : firstUnplayed;
  }

  // The one game page this run may be on right now
  function pageFor(run) {
    if (run.completionTime || unlockedIn(run) === CHALLENGES.length) return 'victory.html';
    if (run.jackpotWait) return run.jackpotWait === 'lost' ? 'normal-loading.html' : 'jackpot-loading.html';
    return CHALLENGES[unlockedIn(run)].page;
  }

  const PlayerStats = {
    CHALLENGES: CHALLENGES,

    // Begin a fresh run, wiping everything left over from the last one
    startRun(playerName) {
      Object.keys(localStorage)
        .filter(key => key.startsWith('attempts_'))
        .concat(['playerStats', 'stats', 'startTime', 'challengeStartTime', 'totalAttempts'])
        .forEach(key => localStorage.removeItem(key));
      saveRun({ id: crypto.randomUUID && crypto.randomUUID(), playerName: playerName, startTime: Date.now(), completionTime: null, unlocked: 0, attempts: {}, times: {} });
    },

    hasRun() {
      return loadRun() !== null;
    },

    getPlayerName() {
      const run = loadRun();
      return run ? run.playerName : '';
    },

    // Only used when the leaderboard refuses the old name
    renamePlayer(name) {
      const run = loadRun();
      if (!run) return;
      run.playerName = name;
      saveRun(run);
      localStorage.setItem('userName', name);
    },

    // Count one try at the challenge on this page. Finished runs are frozen.
    addAttempt() {
      const run = loadRun();
      const page = currentPage();
      if (!run || run.completionTime || !CHALLENGES.some(c => c.page === page)) return;
      run.attempts[page] = (run.attempts[page] || 0) + 1;
      saveRun(run);
    },

    addTime(page, ms) {
      const run = loadRun();
      if (!run || run.completionTime) return;
      run.times[page] = (run.times[page] || 0) + ms;
      saveRun(run);
    },

    getAttempts(page) {
      const run = loadRun();
      return run ? run.attempts[page] || 0 : 0;
    },

    getTotalAttempts() {
      return CHALLENGES.reduce((sum, c) => sum + this.getAttempts(c.page), 0);
    },

    // Seconds spent on one challenge
    getChallengeTime(page) {
      const run = loadRun();
      return run ? Math.floor((run.times[page] || 0) / 1000) : 0;
    },

    // Seconds from entering a name to winning (or to now)
    getTimePlayed() {
      const run = loadRun();
      return run ? Math.floor(((run.completionTime || Date.now()) - run.startTime) / 1000) : 0;
    },

    // Challenges beaten per attempt, as a percentage of all attempts made
    getSuccessRate() {
      const total = this.getTotalAttempts();
      const played = CHALLENGES.filter(c => this.getAttempts(c.page) > 0).length;
      return total ? Number(((played / total) * 100).toFixed(1)) : 0;
    },

    // Number of challenges beaten so far (0 to 9)
    getUnlocked() {
      const run = loadRun();
      return run ? unlockedIn(run) : 0;
    },

    // The challenge on this page was won, so the next one opens
    passChallenge() {
      const run = loadRun();
      const index = CHALLENGES.findIndex(c => c.page === currentPage());
      if (!run || run.completionTime || index === -1) return;
      // A slot machine win still has the "1 hour" wait to sit through first
      if (currentPage() === 'jackpot-nope.html') run.jackpotWait = true;
      else run.unlocked = Math.max(unlockedIn(run), index + 1);
      saveRun(run);
    },

    // Losing on the slots doesn't stop anyone either. It only costs them a longer wait.
    loseJackpot() {
      const run = loadRun();
      if (!run || run.completionTime) return;
      run.jackpotWait = 'lost';
      saveRun(run);
    },

    // The 1 in 52 card gets one guess. Missing it still opens the next challenge,
    // but the champion page will bring it up.
    missCard() {
      const run = loadRun();
      if (!run || run.completionTime) return;
      run.missedCard = true;
      saveRun(run);
      this.passChallenge();
    },

    didMissCard() {
      const run = loadRun();
      return Boolean(run && run.missedCard);
    },

    // Either wait after the slots is over, so Challenge 3 opens
    finishJackpotWait() {
      const run = loadRun();
      if (!run || !run.jackpotWait) return;
      run.jackpotWait = false;
      run.unlocked = 2;
      saveRun(run);
    },

    // Losing at roulette sends the player back and locks everything after
    dropBackTo(page) {
      const run = loadRun();
      if (!run || run.completionTime) return;
      run.unlocked = CHALLENGES.findIndex(c => c.page === page);
      run.lostFinal = true; // music.js plays the loser tune until they are back
      saveRun(run);
    },

    isFinished() {
      return this.getUnlocked() === CHALLENGES.length;
    },

    // An unfinished run with something to go back to
    getUnfinished() {
      const run = loadRun();
      if (!run || run.completionTime) return null;
      return { number: Math.min(unlockedIn(run) + 1, CHALLENGES.length), page: pageFor(run) };
    },

    // Freeze the run. Returns true only the first time, so a refresh can't save twice.
    markComplete() {
      const run = loadRun();
      if (!run || run.completionTime || !this.isFinished()) return false;
      run.completionTime = Date.now();
      saveRun(run);
      return true;
    }
  };

  // Record time spent on challenge pages, including returns via the back button
  if (CHALLENGES.some(c => c.page === currentPage())) {
    const page = currentPage();
    let enteredAt = Date.now();
    window.addEventListener('pageshow', () => { enteredAt = Date.now(); });
    window.addEventListener('pagehide', () => PlayerStats.addTime(page, Date.now() - enteredAt));
  }

  window.PlayerStats = PlayerStats;

  // ── One challenge at a time: no skipping ahead, no going back ──
  const MOVED_KEY = 'movedBecause';
  const MESSAGES = {
    ahead: 'Nice try. Skipping ahead takes skill, and we both know the issue there.',
    back: 'No going back. You barely survived that one the first time.'
  };

  function guardPage() {
    const page = currentPage();
    const index = CHALLENGES.findIndex(c => c.page === page);
    if (index === -1 && page !== 'victory.html' && !page.endsWith('-loading.html')) return;

    const run = loadRun();
    if (!run) {
      window.location.replace('the-name-game.html');
      return;
    }
    const allowed = pageFor(run);
    if (page === allowed) return;
    const goingBack = index !== -1 && index < unlockedIn(run);
    sessionStorage.setItem(MOVED_KEY, goingBack ? 'back' : 'ahead');
    window.location.replace(allowed);
  }

  // Also runs when the back button restores a page
  guardPage();
  window.addEventListener('pageshow', event => { if (event.persisted) guardPage(); });

  document.addEventListener('DOMContentLoaded', () => {
    const reason = sessionStorage.getItem(MOVED_KEY);
    const run = loadRun();
    if (!MESSAGES[reason] || !run || currentPage() !== pageFor(run)) return;
    sessionStorage.removeItem(MOVED_KEY);
    const toast = document.createElement('div');
    toast.className = 'skip-toast';
    toast.setAttribute('role', 'status');
    toast.textContent = MESSAGES[reason];
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 6000);
  });
})();
