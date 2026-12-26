/* ==========================================
   LEADERBOARD - one shared top 10, stored in Supabase
   Falls back to the runs saved in this browser if that can't be reached
   Fewest attempts wins; ties go to the faster time
   ========================================== */
(function() {
  'use strict';

  const KEY = 'leaderboard';

  // Both are meant to be public: supabase/leaderboard.sql decides what they can do.
  // Leave them empty and the game simply uses the local board.
  const SUPABASE_URL = 'https://zvdzwzhdzvgjysdctvjp.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_SJ6vHlGG-qrEQQI3uFScfQ_5K6INcqc';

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

  let saving = Promise.resolve();

  async function callSupabase(path, body) {
    const response = await fetch(SUPABASE_URL + '/rest/v1/' + path, {
      method: body ? 'POST' : 'GET',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
      keepalive: Boolean(body), // finishes even if the player moves to the next page
      signal: AbortSignal.timeout(6000)
    });
    if (!response.ok) throw new Error('Leaderboard answered ' + response.status);
    return response.json();
  }

  // A random id for this browser, so a player can only ever improve their own score
  function getPlayerId() {
    const saved = localStorage.getItem('playerId');
    if (saved) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem('playerId', id);
    return id;
  }

  window.GameLeaderboard = {
    // The shared top 10, or null if it can't be reached
    async getSharedTop10() {
      if (!SUPABASE_URL) return null;
      try {
        const rows = await callSupabase('scores?select=name,attempts,seconds,created_at&order=attempts,seconds,created_at&limit=10');
        return rows.map(row => ({
          name: row.name, totalAttempts: row.attempts, timePlayed: row.seconds, timestamp: row.created_at
        }));
      } catch (error) {
        console.warn('Shared leaderboard unavailable:', error);
        return null;
      }
    },

    // Tells the server how far this run is. It keeps its own clock and count, so
    // editing the numbers in the browser doesn't change the score.
    saveProgress() {
      const run = JSON.parse(localStorage.getItem('currentRun'));
      if (!SUPABASE_URL || !run || !run.id) return saving;
      const step = {
        p_run: run.id, p_player: getPlayerId(), p_name: run.playerName,
        p_unlocked: window.PlayerStats.getUnlocked(), p_attempts: window.PlayerStats.getTotalAttempts()
      };
      // One at a time, so steps arrive in order
      saving = saving.then(() => callSupabase('rpc/save_progress', step))
        .catch(error => console.warn('Progress not shared:', error));
      return saving;
    },

    // The word list lives in the database. If it can't be reached the player may start,
    // and submitShared() catches the name at the end instead.
    async isNameAllowed(name) {
      if (!SUPABASE_URL) return true;
      try {
        return await callSupabase('rpc/is_clean_name', { p_name: name });
      } catch (error) {
        console.warn('Name not checked:', error);
        return true;
      }
    },

    // Swaps a refused name on a finished run. False means the new one is no better.
    async rename(name) {
      const run = JSON.parse(localStorage.getItem('currentRun'));
      const done = await callSupabase('rpc/rename_run', { p_run: run.id, p_player: getPlayerId(), p_name: name });
      if (!done) return false;
      const leaders = load().filter(p => p.name !== name);
      leaders.forEach(p => { if (p.name === run.playerName) p.name = name; });
      localStorage.setItem(KEY, JSON.stringify(leaders));
      window.PlayerStats.renamePlayer(name);
      return true;
    },

    // Did this browser finish a run that is being kept off the board because of its name?
    async needsNewName() {
      try {
        const run = JSON.parse(localStorage.getItem('currentRun'));
        if (!SUPABASE_URL || !run || !run.id || !run.completionTime) return false;
        const result = await callSupabase('rpc/submit_score', { p_run: run.id });
        return Boolean(result && result.rename);
      } catch (error) {
        return false;
      }
    },

    // Ranks a finished run. Returns { place, best_attempts, best_seconds },
    // { rename: true } if the name has to change first, or null.
    // Asking twice changes nothing, so a refresh is safe.
    async submitShared() {
      const run = JSON.parse(localStorage.getItem('currentRun'));
      if (!SUPABASE_URL || !run || !run.id) return null;
      try {
        await this.saveProgress();
        return await callSupabase('rpc/submit_score', { p_run: run.id });
      } catch (error) {
        console.warn('Score not shared:', error);
        return null;
      }
    },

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

  if (window.PlayerStats && window.PlayerStats.hasRun()) window.GameLeaderboard.saveProgress();
})();
