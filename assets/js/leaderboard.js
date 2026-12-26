/* ==========================================
   LEADERBOARD SYSTEM
   Top 10 Players
   ========================================== */

class Leaderboard {
  constructor() {
    this.leaders = this.loadLeaderboard();
  }

  // Load leaderboard from localStorage
  loadLeaderboard() {
    const saved = localStorage.getItem('leaderboard');
    if (saved) {
      return JSON.parse(saved);
    }
    return [];
  }

  // Save leaderboard
  saveLeaderboard() {
    localStorage.setItem('leaderboard', JSON.stringify(this.leaders));
  }

  // Add player to leaderboard
  addPlayer(playerData) {
    // Check if player already exists
    const existingIndex = this.leaders.findIndex(p => p.name === playerData.name);
    
    if (existingIndex >= 0) {
      // Update if better score (faster time)
      if (playerData.timePlayed < this.leaders[existingIndex].timePlayed) {
        this.leaders[existingIndex] = playerData;
      }
    } else {
      // Add new player
      this.leaders.push(playerData);
    }

    // Sort by time played (ascending - faster is better)
    this.leaders.sort((a, b) => a.timePlayed - b.timePlayed);

    // Keep only top 10
    this.leaders = this.leaders.slice(0, 10);

    this.saveLeaderboard();
  }

  // Get top 10
  getTop10() {
    return this.leaders.slice(0, 10);
  }

  // Get player rank
  getPlayerRank(playerName) {
    const index = this.leaders.findIndex(p => p.name === playerName);
    return index >= 0 ? index + 1 : null;
  }

  // Format leaderboard for display
  formatLeaderboard() {
    return this.leaders.map((player, index) => ({
      rank: index + 1,
      name: player.name,
      attempts: player.totalAttempts,
      successRate: player.successRate,
      medal: this.getMedal(index + 1)
    }));
  }

  // Get medal for rank
  getMedal(rank) {
    switch(rank) {
      case 1: return '#1';
      case 2: return '#2';
      case 3: return '#3';
      default: return '#' + rank;
    }
  }
}

window.GameLeaderboard = new Leaderboard();

console.log('Leaderboard System Loaded');
