// Ranking System - Top 10 by Total Attempts
(function() {
  'use strict';

  class RankingSystem {
    constructor() {
      this.LEADERBOARD_KEY = 'challengeLeaderboard';
      this.MAX_ENTRIES = 100; // Keep last 100 entries
    }

    // Get all leaderboard entries
    getLeaderboard() {
      const data = localStorage.getItem(this.LEADERBOARD_KEY);
      return data ? JSON.parse(data) : [];
    }

    // Save leaderboard
    saveLeaderboard(entries) {
      // Keep only last MAX_ENTRIES
      if (entries.length > this.MAX_ENTRIES) {
        entries = entries.slice(-this.MAX_ENTRIES);
      }
      localStorage.setItem(this.LEADERBOARD_KEY, JSON.stringify(entries));
    }

    // Add new completion entry
    addEntry(playerName, totalAttempts, totalTime) {
      const entries = this.getLeaderboard();
      
      const newEntry = {
        name: playerName,
        attempts: totalAttempts,
        time: totalTime,
        timestamp: Date.now(),
        date: new Date().toISOString()
      };

      entries.push(newEntry);
      this.saveLeaderboard(entries);
      
      console.log('✅ Added to leaderboard:', newEntry);
      return newEntry;
    }

    // Get top 10 ranked by attempts (fewest attempts = best rank)
    getTop10() {
      const entries = this.getLeaderboard();
      
      // Sort by attempts (ascending - fewer is better)
      const sorted = entries.sort((a, b) => {
        if (a.attempts !== b.attempts) {
          return a.attempts - b.attempts;
        }
        // If attempts are equal, sort by time
        return a.time - b.time;
      });

      return sorted.slice(0, 10);
    }

    // Get rank for current player (null if not in top 10)
    getRank(playerName, totalAttempts, totalTime) {
      const top10 = this.getTop10();
      
      // Find player's position in top 10
      const position = top10.findIndex(entry => 
        entry.name === playerName && 
        entry.attempts === totalAttempts && 
        Math.abs(entry.time - totalTime) < 1000 // Within 1 second
      );

      if (position !== -1) {
        return position + 1; // Return rank (1-10)
      }

      return null; // Not in top 10
    }

    // Get rank with medal
    getRankWithMedal(rank) {
      const medals = {
        1: '🥇',
        2: '🥈',
        3: '🥉'
      };

      const medal = medals[rank] || '🏆';
      return `${medal} Rank #${rank}`;
    }

    // Get rank info for display
    getRankInfo(playerName, totalAttempts, totalTime) {
      const rank = this.getRank(playerName, totalAttempts, totalTime);
      
      if (rank === null) {
        return {
          hasRank: false,
          rank: null,
          display: 'Not Ranked (Top 10)',
          message: 'Keep trying to break into the top 10!'
        };
      }

      return {
        hasRank: true,
        rank: rank,
        display: this.getRankWithMedal(rank),
        message: rank <= 3 ? 'Incredible performance!' : 'Great job making the top 10!'
      };
    }
  }

  // Make globally available
  window.RankingSystem = RankingSystem;
})();
