// Firebase-Based Ranking System - Cross-Device Competition
(function() {
  'use strict';

  class FirebaseRanking {
    constructor() {
      this.db = window.firebaseDb;
      this.rankingsRef = this.db ? this.db.ref('rankings') : null;
    }

    // Add new completion to Firebase
    async addCompletion(playerName, totalAttempts, totalTime) {
      if (!this.rankingsRef) {
        console.error('❌ Firebase not initialized');
        return null;
      }

      try {
        const completion = {
          name: playerName,
          attempts: totalAttempts,
          time: totalTime,
          timestamp: Date.now(),
          date: new Date().toISOString()
        };

        // Push to Firebase
        const newRef = await this.rankingsRef.push(completion);
        console.log('✅ Added to Firebase leaderboard:', completion);
        
        return {
          id: newRef.key,
          ...completion
        };
      } catch (error) {
        console.error('❌ Error adding to Firebase:', error);
        return null;
      }
    }

    // Get all completions from Firebase
    async getAllCompletions() {
      if (!this.rankingsRef) {
        console.error('❌ Firebase not initialized');
        return [];
      }

      try {
        const snapshot = await this.rankingsRef.once('value');
        const data = snapshot.val();
        
        if (!data) return [];

        // Convert object to array
        const completions = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));

        console.log(`📊 Loaded ${completions.length} completions from Firebase`);
        return completions;
      } catch (error) {
        console.error('❌ Error loading from Firebase:', error);
        return [];
      }
    }

    // Get top 10 ranked by attempts (fewest = best)
    async getTop10() {
      const completions = await this.getAllCompletions();
      
      // Sort by attempts (ascending - fewer is better)
      const sorted = completions.sort((a, b) => {
        if (a.attempts !== b.attempts) {
          return a.attempts - b.attempts;
        }
        // If attempts equal, sort by time
        return a.time - b.time;
      });

      return sorted.slice(0, 10);
    }

    // Get rank for current player (null if not in top 10)
    async getRank(playerName, totalAttempts, totalTime) {
      const top10 = await this.getTop10();
      
      // Find player's position in top 10
      const position = top10.findIndex(entry => 
        entry.name === playerName && 
        entry.attempts === totalAttempts && 
        Math.abs(entry.time - totalTime) < 2000 // Within 2 seconds
      );

      if (position !== -1) {
        return position + 1; // Return rank (1-10)
      }

      return null; // Not in top 10
    }

    // Get rank with medal emoji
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
    async getRankInfo(playerName, totalAttempts, totalTime) {
      const rank = await this.getRank(playerName, totalAttempts, totalTime);
      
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
        message: rank <= 3 ? 'Incredible performance! 🎉' : 'Amazing! You made the top 10! 🎊'
      };
    }

    // Get top 10 leaderboard for display
    async getLeaderboardDisplay() {
      const top10 = await this.getTop10();
      
      return top10.map((entry, index) => {
        const rank = index + 1;
        const medal = this.getRankWithMedal(rank).split(' ')[0]; // Get emoji only
        
        return {
          rank: rank,
          medal: medal,
          name: entry.name,
          attempts: entry.attempts,
          time: this.formatTime(entry.time),
          date: this.formatDate(entry.date)
        };
      });
    }

    // Format time (seconds to HH:MM:SS)
    formatTime(seconds) {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;
      
      if (hours > 0) {
        return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      }
      return `${minutes}:${String(secs).padStart(2, '0')}`;
    }

    // Format date
    formatDate(isoString) {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
    }

    // Listen for real-time updates
    onLeaderboardUpdate(callback) {
      if (!this.rankingsRef) return;

      this.rankingsRef.on('value', async () => {
        const leaderboard = await this.getLeaderboardDisplay();
        callback(leaderboard);
      });
    }
  }

  // Make globally available
  window.FirebaseRanking = FirebaseRanking;
  
  console.log('✅ Firebase Ranking System loaded!');
})();
