/* ==========================================
   LEADERBOARD - top 10 runs saved in this browser
   Fewest attempts wins; ties go to the faster time
   ========================================== */
(function() {
  'use strict';

  const KEY = 'leaderboard';

  function compare(a, b) {
    return a.totalAttempts - b.totalAttempts || a.timePlayed - b.timePlayed;
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(saved) ? saved.sort(compare) : [];
    } catch (error) {
      return [];
    }
  }

  window.GameLeaderboard = {
    getTop10() {
      return load().slice(0, 10);
    },

    // Keeps only each player's best run
    addPlayer(entry) {
      const leaders = load();
      const previous = leaders.find(p => p.name === entry.name);
      if (previous && compare(previous, entry) <= 0) return;
      const others = leaders.filter(p => p.name !== entry.name);
      localStorage.setItem(KEY, JSON.stringify(others.concat(entry).sort(compare).slice(0, 10)));
    },

    getPlayerRank(name) {
      const index = this.getTop10().findIndex(p => p.name === name);
      return index >= 0 ? index + 1 : null;
    },

    // Names are typed by players, so never put them in HTML unescaped
    escapeHtml(value) {
      const div = document.createElement('div');
      div.textContent = value == null ? '' : String(value);
      return div.innerHTML;
    }
  };
})();
