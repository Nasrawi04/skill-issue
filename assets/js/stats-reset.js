// Stats Reset System - Resets all stats when entering Name Game
(function() {
  'use strict';

  // Function to reset ALL stats and start fresh
  function resetAllStats() {
    console.log('🔄 Resetting all stats for new challenge run...');
    
    // Clear challenge start time (will be set after name entry)
    localStorage.removeItem('challengeStartTime');
    
    // Clear all challenge completion flags
    const challenges = [
      'the-password.html',
      'jackpot-nope.html',
      '21-reasons.html',
      'bet-nayver.html',
      'roll-again.html',
      'all-gone.html'
    ];
    
    challenges.forEach(challenge => {
      localStorage.removeItem(`${challenge.replace('.html', '')}Complete`);
    });
    
    // Clear all attempt counters
    localStorage.removeItem('attempts_the-password.html');
    localStorage.removeItem('attempts_jackpot-nope.html');
    localStorage.removeItem('attempts_21-reasons.html');
    localStorage.removeItem('attempts_bet-nayver.html');
    localStorage.removeItem('attempts_roll-again.html');
    localStorage.removeItem('attempts_all-gone.html');
    
    // Clear total attempts counter
    localStorage.removeItem('totalAttempts');
    
    // NOTE: challengeStartTime will be set AFTER user enters name
    // NOT set here anymore
    
    console.log('✅ All stats reset! Timer will start after name entry.');
  }

  // Run reset when this script loads (only on Name Game page)
  if (window.location.pathname.includes('the-name-game.html')) {
    resetAllStats();
  }
})();
