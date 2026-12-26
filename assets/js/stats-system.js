/* ==========================================
   STATS TRACKING SYSTEM
   Auto-reset on new player
   ========================================== */

class StatsSystem {
  constructor() {
    this.stats = this.loadStats();
  }

  // Load stats from localStorage
  loadStats() {
    const saved = localStorage.getItem('playerStats');
    if (saved) {
      return JSON.parse(saved);
    }
    return this.getDefaultStats();
  }

  // Default stats structure
  getDefaultStats() {
    return {
      playerName: '',
      totalRestarts: 0,
      blackjackAttempts: 0,
      horseAttempts: 0,
      diceAttempts: 0,
      rouletteAttempts: 0,
      startTime: Date.now(),
      completionTime: null
    };
  }

  // Save stats to localStorage
  saveStats() {
    localStorage.setItem('playerStats', JSON.stringify(this.stats));
  }

  // Reset stats for new player
  resetStats(playerName) {
    this.stats = this.getDefaultStats();
    this.stats.playerName = playerName;
    this.saveStats();
    console.log(`✅ Stats reset for new player: ${playerName}`);
  }

  // Check if new player
  isNewPlayer(name) {
    return !this.stats.playerName || this.stats.playerName !== name;
  }

  // Increment specific stat
  increment(statName) {
    if (this.stats.hasOwnProperty(statName)) {
      this.stats[statName]++;
      this.saveStats();
    }
  }

  // Get total attempts
  getTotalAttempts() {
    return this.stats.blackjackAttempts + 
           this.stats.horseAttempts + 
           this.stats.diceAttempts + 
           this.stats.rouletteAttempts;
  }

  // Calculate success rate
  getSuccessRate() {
    const total = this.getTotalAttempts();
    if (total === 0) return 0;
    // Success = completed all challenges
    return ((1 / (this.stats.totalRestarts + 1)) * 100).toFixed(2);
  }

  // Get all stats
  getAllStats() {
    return {
      ...this.stats,
      totalAttempts: this.getTotalAttempts(),
      successRate: this.getSuccessRate()
    };
  }

  // Mark completion
  markComplete() {
    this.stats.completionTime = Date.now();
    this.saveStats();
  }

  // Get time played (in seconds)
  getTimePlayed() {
    const end = this.stats.completionTime || Date.now();
    return Math.floor((end - this.stats.startTime) / 1000);
  }
}

// Create global stats instance
window.PlayerStats = new StatsSystem();

// Auto-reset on name entry page
if (window.location.pathname.includes('name-entry')) {
  document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form');
    if (form) {
      form.addEventListener('submit', (e) => {
        const nameInput = document.querySelector('#nameInput');
        if (nameInput) {
          const newName = nameInput.value.trim();
          if (PlayerStats.isNewPlayer(newName)) {
            PlayerStats.resetStats(newName);
          }
        }
      });
    }
  });
}

console.log('📊 Stats System Loaded');
