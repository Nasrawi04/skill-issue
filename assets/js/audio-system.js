/* ==========================================
   SIMPLE AUDIO SYSTEM - 2 FILES ONLY
   Background music for all pages + Victory music
   ========================================== */

// Global Audio Manager - Add to every page
const GlobalAudio = {
  bgMusic: null,
  victoryMusic: null,
  isMuted: false,
  
  // Initialize audio system
  init: function() {
    // Background music (plays on all pages except victory)
    this.bgMusic = new Audio('assets/audio/background.mp3');
    this.bgMusic.loop = true;
    this.bgMusic.volume = 0.15; // Low volume (15%)
    
    // Victory music (plays only on victory.html)
    this.victoryMusic = new Audio('assets/audio/victory.mp3');
    this.victoryMusic.loop = true;
    this.victoryMusic.volume = 0.4; // Higher for celebration (40%)
    
    // Load mute preference
    const savedMute = localStorage.getItem('audioMuted');
    if (savedMute === 'true') {
      this.isMuted = true;
      this.bgMusic.muted = true;
      this.victoryMusic.muted = true;
    }
  },
  
  // Start background music
  startBackground: function() {
    if (this.bgMusic && !this.isMuted) {
      this.bgMusic.play().catch(e => console.log('Audio autoplay blocked'));
    }
  },
  
  // Start victory music
  startVictory: function() {
    // Stop background music
    if (this.bgMusic) {
      this.bgMusic.pause();
      this.bgMusic.currentTime = 0;
    }
    
    // Start victory music
    if (this.victoryMusic && !this.isMuted) {
      this.victoryMusic.play().catch(e => console.log('Audio autoplay blocked'));
    }
  },
  
  // Toggle mute/unmute
  toggleMute: function() {
    this.isMuted = !this.isMuted;
    
    if (this.bgMusic) this.bgMusic.muted = this.isMuted;
    if (this.victoryMusic) this.victoryMusic.muted = this.isMuted;
    
    // Save preference
    localStorage.setItem('audioMuted', this.isMuted);
    
    // Update button if it exists
    this.updateMuteButton();
    
    return this.isMuted;
  },
  
  // Update mute button text
  updateMuteButton: function() {
    const muteBtn = document.getElementById('muteBtn');
    if (muteBtn) {
      muteBtn.textContent = this.isMuted ? '🔇 UNMUTE' : '🔊 MUTE';
      muteBtn.style.background = this.isMuted ? 
        'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' : 
        'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)';
    }
  }
};

// Auto-initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
  GlobalAudio.init();
  
  // Determine which music to play based on page
  const isVictoryPage = window.location.pathname.includes('victory.html');
  
  if (isVictoryPage) {
    GlobalAudio.startVictory();
  } else {
    // Start background music on first user interaction (browser requirement)
    const startMusic = () => {
      GlobalAudio.startBackground();
      document.removeEventListener('click', startMusic);
      document.removeEventListener('keydown', startMusic);
    };
    
    document.addEventListener('click', startMusic, { once: true });
    document.addEventListener('keydown', startMusic, { once: true });
  }
  
  GlobalAudio.updateMuteButton();
});

// Make GlobalAudio available globally
window.GlobalAudio = GlobalAudio;