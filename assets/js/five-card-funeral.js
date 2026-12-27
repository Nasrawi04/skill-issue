// Five Card Funeral — Higher / Lower streak game
var values = ['A','K','Q','J','10','9','8','7','6','5','4','3','2'];
var suits = ['♠︎','♥︎','♦︎','♣︎'];
var streak = 0;
var currentCard = null;
var guessing = false;

document.addEventListener('DOMContentLoaded', function() {
  var userName = localStorage.getItem('userName') || 'Champion';
  document.getElementById('displayName').textContent = userName;
  drawNewCard(true);
});

function getVal(card) { return values.indexOf(card.value); }
function isRed(suit) { return suit === '♥︎' || suit === '♦︎'; }

function randomCard() {
  return { value: values[Math.floor(Math.random() * values.length)], suit: suits[Math.floor(Math.random() * suits.length)] };
}

function displayCard(card) {
  var el = document.getElementById('currentCard');
  document.getElementById('fcfVal').textContent = card.value;
  document.getElementById('fcfSuit').textContent = card.suit;
  document.getElementById('fcfCornerTL').innerHTML = card.value + '<br>' + card.suit;
  document.getElementById('fcfCornerBR').innerHTML = card.value + '<br>' + card.suit;
  if (isRed(card.suit)) { el.classList.add('red'); } else { el.classList.remove('red'); }
}

function updateCommentary(msg) {
  var c = document.getElementById('fcfCommentary');
  if (c) c.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="vertical-align:middle;margin-right:6px;flex-shrink:0;"><path fill="none" d="M0 0h24v24H0z"></path><path fill="currentColor" d="M20 17h2v2H2v-2h2v-7a8 8 0 1 1 16 0v7zm-2 0v-7a6 6 0 1 0-12 0v7h12zm-9 4h6v2H9v-2z"></path></svg> ' + msg;
}

// The card is a real one with a back, and it turns over
function turnCard(faceUp) {
  document.getElementById('turnCard').classList.toggle('face-down', !faceUp);
}

function drawNewCard(first) {
  currentCard = randomCard();
  if (first) return displayCard(currentCard);
  turnCard(false);
  setTimeout(function() {
    displayCard(currentCard);
    turnCard(true);
  }, 500);
}

function guess(type) {
  if (guessing) return;
  guessing = true;

  // One attempt = one streak, counted on its first guess
  if (streak === 0) window.incrementChallengeAttempt();

  document.getElementById('higherContainer').classList.add('disabled');
  document.getElementById('lowerContainer').classList.add('disabled');

  var nextCard = randomCard();
  var curVal = getVal(currentCard);
  var nextVal = getVal(nextCard);

  // Lower index = higher value (A=0 ... 2=12). Equal counts as correct.
  var correct = (type === 'higher' && nextVal <= curVal) || (type === 'lower' && nextVal >= curVal);
  var delay = 1200 + (streak * 200);

  turnCard(false);
  GlobalAudio.play('card');

  // The next card is swapped in while its back is showing
  setTimeout(function() {
    displayCard(nextCard);
    turnCard(true);
  }, delay - 300);

  setTimeout(function() {
    GlobalAudio.play(correct ? 'good' : 'bad');

    if (correct) {
      streak++;
      document.getElementById('dot' + (streak - 1)).classList.add('filled');
      currentCard = nextCard;

      if (streak >= 5) {
        resetAttempts('fivecard');
        setTimeout(function() {
          showWinPopup(
            'Five In A Row.',
            '5 CORRECT! Five in a row... impossible. You guessed higher or lower five times without collapsing. We are unimpressed but we will let you through. Moving on.',
            'roll-again.html'
          );
        }, 1200);
      } else {
        updateCommentary("Lucky. " + (5 - streak) + " more to go.");
        guessing = false;
        document.getElementById("higherRadio").checked = false;
        document.getElementById("lowerRadio").checked = false;
        document.getElementById('higherContainer').classList.remove('disabled');
        document.getElementById('lowerContainer').classList.remove('disabled');
      }
    } else {
      document.getElementById('dot' + streak).classList.add('failed');

      setTimeout(function() {
        streak = 0;
        for (var i = 0; i < 5; i++) {
          var d = document.getElementById('dot' + i);
          d.classList.remove('filled', 'failed');
        }
        drawNewCard(false);
        guessing = false;
        handleLoss('fivecard', 'WRONG. Streak reset.');
        document.getElementById("higherRadio").checked = false;
        document.getElementById("lowerRadio").checked = false;
        document.getElementById('higherContainer').classList.remove('disabled');
        document.getElementById('lowerContainer').classList.remove('disabled');
      }, 1500);
    }
  }, delay);
}
