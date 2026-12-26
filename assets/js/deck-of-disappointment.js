// Deck of Disappointment — Pick the winning card
var suits = ["♠︎","♥︎","♦︎","♣︎"];
var values = ["A","K","Q","J","10","9","8","7","6","5","4","3","2"];
var deck = [];
suits.forEach(function(s){ values.forEach(function(v){ deck.push({suit:s, value:v}); }); });

var winningIndex = Math.floor(Math.random() * 52);
var currentIndex = 0;

document.addEventListener('DOMContentLoaded', function() {
  var n = localStorage.getItem('userName') || 'Champion';
  document.getElementById('displayName').textContent = n;
  updateCard();
});

function isRed(suit) { return suit === '♥︎' || suit === '♦︎'; }

function updateCard() {
  GlobalAudio.play('card');
  var c = deck[currentIndex];
  var el = document.getElementById('deckCard');
  document.getElementById('cardValue').textContent = c.value;
  document.getElementById('cardSuit').textContent = c.suit;
  document.getElementById('cornerTL').innerHTML = c.value + '<br>' + c.suit;
  document.getElementById('cornerBR').innerHTML = c.value + '<br>' + c.suit;
  document.getElementById('cardCounter').textContent = 'Card ' + (currentIndex + 1) + ' of 52';

  if (isRed(c.suit)) { el.classList.add('red'); } else { el.classList.remove('red'); }

  el.style.transform = 'scale(0.92) rotateY(15deg)';
  el.style.opacity = '0.6';
  setTimeout(function() { el.style.transform = 'scale(1) rotateY(0deg)'; el.style.opacity = '1'; }, 60);
}

function nextCard() {
  currentIndex = (currentIndex + 1) % deck.length;
  updateCard();
}

function prevCard() {
  currentIndex = (currentIndex - 1 + deck.length) % deck.length;
  updateCard();
}

function submitGuess() {
  window.incrementChallengeAttempt();
  var wrap = document.getElementById('page-wrap');
  wrap.classList.add('shake');
  setTimeout(function() { wrap.classList.remove('shake'); }, 400);

  document.getElementById('submitBtn').disabled = true;

  if (currentIndex === winningIndex) {
    document.getElementById('resultMessage').innerHTML = '<p style="color:var(--accent-green);font-size:1.5rem;">THE CHOSEN CARD!</p>';
    document.getElementById('commentary').innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="vertical-align:middle;margin-right:6px;flex-shrink:0;"><path fill="none" d="M0 0h24v24H0z"></path><path fill="currentColor" d="M20 17h2v2H2v-2h2v-7a8 8 0 1 1 16 0v7zm-2 0v-7a6 6 0 1 0-12 0v7h12zm-9 4h6v2H9v-2z"></path></svg> Impossible. You actually got it.';
    resetAttempts('deck');
      setTimeout(function() {
        showWinPopup(
          'Impossible.',
          'You actually got it. One card out of 52. You picked the right one. We built this to break you and you just walked through it like it meant nothing. We will remember this at the end. Proceed.',
          '21-reasons.html'
        );
      }, 2500);
  } else {
    document.getElementById('commentary').innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="vertical-align:middle;margin-right:6px;flex-shrink:0;"><path fill="none" d="M0 0h24v24H0z"></path><path fill="currentColor" d="M20 17h2v2H2v-2h2v-7a8 8 0 1 1 16 0v7zm-2 0v-7a6 6 0 1 0-12 0v7h12zm-9 4h6v2H9v-2z"></path></svg> Wrong. It was never that one.';
    document.getElementById('resultMessage').innerHTML = '<p style="color:#ff6b6b;font-size:1.5rem;">WRONG CARD</p>';
    // Saved straight away, so a refresh can't buy a second guess
    window.PlayerStats.missCard();
    window.GameLeaderboard.saveProgress();
    GameMusic.mock(true);
    setTimeout(showWrongCard, 1200);
  }
}

var WRONG_LINES = [
  'Fifty-two cards and you walked straight past the right one. It waved at you.',
  'In case that was not clear: no, you did not get it. Not even slightly.',
  'You had a feeling about that card, didn\'t you? The card did not feel the same.',
  'I watched you think about it. That was the saddest part.'
];

function smallCard(card, label) {
  return '<figure><div class="mini-card' + (isRed(card.suit) ? ' red' : '') + '">' + card.value + '<span>' + card.suit + '</span></div><figcaption>' + label + '</figcaption></figure>';
}

// One guess only: they get roasted, then sent on to blackjack
function showWrongCard() {
  askPlayer('Hi. You can\'t even guess right.',
    WRONG_LINES[Math.floor(Math.random() * WRONG_LINES.length)] + ' I will let you through, but I am telling everyone at the end.',
    { label: 'Continue in shame', action: goTo('21-reasons.html') },
    { label: 'I quit. Like a loser.', action: goTo('index.html') });
  document.querySelector('.dealer-title').insertAdjacentHTML('afterend',
    '<div class="wrong-cards">' + smallCard(deck[currentIndex], 'Your card') + smallCard(deck[winningIndex], 'The right card') + '</div>');
}

function startCollapse(redirectUrl) {
  document.body.style.overflow = 'hidden';
  var elements = Array.from(document.querySelectorAll('.fall-element'));
  var count = elements.length;
  var stagger = 600;

  elements.forEach(function(el, i) {
    setTimeout(function() {
      var rotation = (Math.random() * 30) - 15;
      var xDrift = (Math.random() * 150) - 75;
      var fallSpeed = 1.2 + (Math.random() * 0.6);
      el.style.transition = 'transform ' + fallSpeed + 's cubic-bezier(0.45, 0, 1, 0.4), opacity 0.8s ease-out ' + (fallSpeed * 0.4) + 's';
      el.style.transform = 'translateY(150vh) translateX(' + xDrift + 'px) rotate(' + rotation + 'deg)';
      el.style.opacity = '0';
    }, i * stagger);
  });

  setTimeout(function() { window.location.href = redirectUrl; }, (count * stagger) + 2500);
}
