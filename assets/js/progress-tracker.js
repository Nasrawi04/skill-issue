/**
 * Progress Tracker - Web-based (detects current page from URL)
 * SVG check/lock icons, animated pending dots for current game
 */
class ProgressTracker {
  constructor() {
    this.challenges = [
      { name: 'The Password That Wasn\'t', page: 'the-password.html' },
      { name: 'Jackpot? Ha, Nope', page: 'jackpot-nope.html' },
      { name: 'Deck of Disappointment', page: 'deck-of-disappointment.html' },
      { name: '21 Reasons You\'re Broke', page: '21-reasons.html' },
      { name: 'Bet & Nay-ver Win', page: 'bet-nayver.html' },
      { name: 'Five Card Funeral', page: 'five-card-funeral.html' },
      { name: 'Just Roll Again Loser', page: 'roll-again.html' },
      { name: 'Flip & Flop', page: 'flip-and-flop.html' },
      { name: 'All In. All Gone.', page: 'all-gone.html' }
    ];
  }

  getCurrentPage() {
    var p = window.location.pathname;
    return p.substring(p.lastIndexOf('/') + 1) || 'index.html';
  }

  getStatus(index) {
    var cur = this.getCurrentPage();
    var ci = -1;
    for (var i = 0; i < this.challenges.length; i++) {
      if (this.challenges[i].page === cur) { ci = i; break; }
    }
    if (cur === 'victory.html') return 'completed';
    if (ci === -1) return 'locked';
    if (index === ci) return 'current';
    if (index < window.PlayerStats.getUnlocked()) return 'completed';
    return 'locked';
  }

  render() {
    var self = this;
    var items = this.challenges.map(function(ch, i) {
      var status = self.getStatus(i);
      var icon, label;
      if (status === 'completed') {
        icon = '<svg class="prog-icon prog-check" viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2.5"/><polyline points="8 12 11 15 16 9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        label = 'Done';
      } else if (status === 'current') {
        icon = '<span class="prog-icon prog-pending"><span></span><span></span><span></span></span>';
        label = 'Now';
      } else {
        icon = '<svg class="prog-icon prog-lock" viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>';
        label = 'Locked';
      }
      return '<div class="prog-step ' + status + '">' +
        '<div class="prog-step-icon">' + icon + '</div>' +
        '<div class="prog-step-info">' +
          '<span class="prog-step-name">' + ch.name + '</span>' +
          '<span class="prog-step-label">' + label + '</span>' +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="prog-tracker" id="progressTracker">' +
      '<div class="prog-header" onclick="document.getElementById(\'progressTracker\').classList.toggle(\'expanded\')">' +
        '<span>Your Progress</span>' +
        '<span class="prog-arrow">▼</span>' +
      '</div>' +
      '<div class="prog-list">' + items + '</div>' +
    '</div>';
  }

  insert() {
    var footer = document.querySelector('footer');
    if (footer) footer.insertAdjacentHTML('beforebegin', this.render());
  }

  update() {
    var el = document.getElementById('progressTracker');
    if (el) el.outerHTML = this.render();
    else this.insert();
  }

  static markStarted() {}
  static markComplete() {}
}

document.addEventListener('DOMContentLoaded', function() {
  var t = new ProgressTracker();
  t.insert();
  window.progressTrackerInstance = t;
});
