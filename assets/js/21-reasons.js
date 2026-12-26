// Blackjack Game Logic
let deck = [];
let playerHand = [];
let dealerHand = [];
let gameActive = false;
let attempts = 0;
let dealing = false;

const dealerDialogue = {
  start: "Ah, a challenger! Let's see if luck favors you… or if you're toast.",
  dealing: "Dealing the cards... take a breath.",
  hit: "You want another card? Brave… or foolish.",
  stand: "Standing? Bold. Let's see how that plays out.",
  dealerDraws: "My turn now... let's see what fate has in store.",
  dealerWins: "Ha! I'm untouchable! Better luck next round.",
  playerWins: "WHAT?! You got lucky… we'll say skilled.",
  bust: "Oops! Over 21. That's rough.",
  push: "A tie? Well, that's... anticlimactic. Let's go again."
};

function updateDealerDialogue(message) {
  const el = document.getElementById('dealerDialogue');
  if (el) {
    el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="vertical-align:middle;margin-right:6px;flex-shrink:0;"><path fill="none" d="M0 0h24v24H0z"></path><path fill="currentColor" d="M20 17h2v2H2v-2h2v-7a8 8 0 1 1 16 0v7zm-2 0v-7a6 6 0 1 0-12 0v7h12zm-9 4h6v2H9v-2z"></path></svg> ' + message;
  }
}

function sleep(ms) {
  return new Promise(function(resolve) { setTimeout(resolve, ms); });
}

document.addEventListener('DOMContentLoaded', function() {
  var userName = localStorage.getItem('userName') || 'Champion';
  document.getElementById('displayName').textContent = userName;
  newGame();
});

function createDeck() {
  var suits = ['♥︎', '♦︎', '♣︎', '♠︎'];
  var values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  var d = [];
  for (var s = 0; s < suits.length; s++) {
    for (var v = 0; v < values.length; v++) {
      d.push({ suit: suits[s], value: values[v] });
    }
  }
  for (var i = d.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = d[i]; d[i] = d[j]; d[j] = temp;
  }
  return d;
}

function getHandValue(hand) {
  var value = 0, aces = 0;
  for (var i = 0; i < hand.length; i++) {
    var card = hand[i];
    if (card.value === 'A') { aces++; value += 11; }
    else if (['J','Q','K'].indexOf(card.value) >= 0) { value += 10; }
    else { value += parseInt(card.value); }
  }
  while (value > 21 && aces > 0) { value -= 10; aces--; }
  return value;
}

// Draw a card's front: corners plus a big suit in the middle
function showCardFace(cardDiv, card) {
  var corner = card.value + '<br>' + card.suit;
  cardDiv.className = 'card' + (card.suit === '♥︎' || card.suit === '♦︎' ? ' red' : '');
  cardDiv.innerHTML = '<span class="corner-tl">' + corner + '</span><span class="card-pip">' + card.suit + '</span><span class="corner-br">' + corner + '</span>';
}

// Add a single card to container with animation
function addCardToContainer(card, containerId, hidden) {
  var container = document.getElementById(containerId);
  var cardDiv = document.createElement('div');
  cardDiv.className = 'card';
  cardDiv.style.opacity = '0';
  cardDiv.style.transform = 'translateY(-30px) rotateY(90deg)';
  cardDiv.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

  if (hidden) {
    cardDiv.className = 'card card-back';
  } else {
    showCardFace(cardDiv, card);
  }
  GlobalAudio.play('card');

  container.appendChild(cardDiv);

  // Trigger animation
  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      cardDiv.style.opacity = '1';
      cardDiv.style.transform = 'translateY(0) rotateY(0deg)';
    });
  });
  
  return cardDiv;
}

// Reveal a hidden card
function revealCard(cardDiv, card) {
  cardDiv.style.transform = 'rotateY(90deg)';
  cardDiv.style.transition = 'transform 0.3s ease';
  setTimeout(function() {
    showCardFace(cardDiv, card);
    GlobalAudio.play('card');
    cardDiv.style.transform = 'rotateY(0deg)';
  }, 300);
}

// Deal initial cards with delays
async function newGame() {
  if (dealing) return;
  dealing = true;
  attempts++;

  deck = createDeck();
  playerHand = [];
  dealerHand = [];
  gameActive = false;

  document.getElementById('hitBtn').disabled = true;
  document.getElementById('standBtn').disabled = true;
  document.getElementById('gameResult').innerHTML = '';
  document.getElementById('playerCards').innerHTML = '';
  document.getElementById('dealerCards').innerHTML = '';
  document.getElementById('playerScore').textContent = '0';
  document.getElementById('dealerScore').textContent = '?';

  updateDealerDialogue(dealerDialogue.dealing);

  await sleep(600);

  // Deal 4 cards one by one: player, dealer, player, dealer
  playerHand.push(deck.pop());
  addCardToContainer(playerHand[0], 'playerCards', false);
  document.getElementById('playerScore').textContent = getHandValue(playerHand);
  await sleep(700);

  dealerHand.push(deck.pop());
  addCardToContainer(dealerHand[0], 'dealerCards', true); // hidden
  await sleep(700);

  playerHand.push(deck.pop());
  addCardToContainer(playerHand[1], 'playerCards', false);
  document.getElementById('playerScore').textContent = getHandValue(playerHand);
  await sleep(700);

  dealerHand.push(deck.pop());
  addCardToContainer(dealerHand[1], 'dealerCards', false);
  document.getElementById('dealerScore').textContent = '?';
  await sleep(400);

  updateDealerDialogue(dealerDialogue.start);
  gameActive = true;
  dealing = false;
  document.getElementById('hitBtn').disabled = false;
  document.getElementById('standBtn').disabled = false;

  if (getHandValue(playerHand) === 21) {
    stand();
  }
}

// Hit - draw one card with delay
async function hit() {
  if (!gameActive || dealing) return;
  dealing = true;

  updateDealerDialogue(dealerDialogue.hit);

  document.getElementById('hitBtn').disabled = true;
  document.getElementById('standBtn').disabled = true;

  await sleep(500);

  playerHand.push(deck.pop());
  addCardToContainer(playerHand[playerHand.length - 1], 'playerCards', false);
  
  await sleep(400);

  var playerValue = getHandValue(playerHand);
  document.getElementById('playerScore').textContent = playerValue;

  dealing = false;

  if (playerValue > 21) {
    updateDealerDialogue(dealerDialogue.bust);
    endGame(false, icon('skull') + ' BUST! You lose!');
    recordLoss();
  } else if (playerValue === 21) {
    stand();
  } else {
    document.getElementById('hitBtn').disabled = false;
    document.getElementById('standBtn').disabled = false;
  }
}

// Stand - dealer draws with visible delays
async function stand() {
  if (!gameActive && !dealing) return;

  gameActive = false;
  dealing = true;
  document.getElementById('hitBtn').disabled = true;
  document.getElementById('standBtn').disabled = true;

  updateDealerDialogue(dealerDialogue.stand);
  await sleep(800);

  // Reveal dealer's hidden card
  var dealerContainer = document.getElementById('dealerCards');
  var hiddenCard = dealerContainer.querySelector('.card');
  if (hiddenCard) {
    revealCard(hiddenCard, dealerHand[0]);
    await sleep(600);
  }
  document.getElementById('dealerScore').textContent = getHandValue(dealerHand);

  updateDealerDialogue(dealerDialogue.dealerDraws);
  await sleep(600);

  // Dealer draws cards one at a time
  while (getHandValue(dealerHand) < 17) {
    await sleep(1000);
    dealerHand.push(deck.pop());
    addCardToContainer(dealerHand[dealerHand.length - 1], 'dealerCards', false);
    await sleep(500);
    document.getElementById('dealerScore').textContent = getHandValue(dealerHand);
  }

  await sleep(800);

  // Determine winner
  var playerValue = getHandValue(playerHand);
  var dealerValue = getHandValue(dealerHand);

  if (dealerValue > 21) {
    updateDealerDialogue(dealerDialogue.playerWins);
    endGame(true, icon('trophy') + ' Dealer BUSTS! You WIN!');
  } else if (playerValue > dealerValue) {
    updateDealerDialogue(dealerDialogue.playerWins);
    endGame(true, icon('trophy') + ' You WIN!');
  } else if (playerValue < dealerValue) {
    updateDealerDialogue(dealerDialogue.dealerWins);
    endGame(false, icon('skull') + ' Dealer wins! You lose!');
    recordLoss();
  } else {
    updateDealerDialogue(dealerDialogue.push);
    endGame(false, icon('repeat') + ' PUSH! No ties allowed! Try again!');
  }

  dealing = false;
}

// A push is not a loss, so it never comes here
function recordLoss() {
  setTimeout(function() { handleLoss('blackjack'); }, 1500);
}

function endGame(won, message) {
  gameActive = false;
  window.incrementChallengeAttempt();
  document.getElementById('gameResult').innerHTML = '<p style="font-size: 1.5rem; margin-top: var(--spacing-lg); color: ' + (won ? 'var(--accent-green)' : 'var(--accent-red)') + '; font-weight: 700;">' + message + '</p>';

  if (won) {
    setTimeout(function() {
      resetAttempts('blackjack');
      showWinPopup(
        'You Beat The Dealer.',
        'I am contractually obligated to lose sometimes. Today was that day. Do not read into it. Do not feel good about it. You got lucky and you know it.',
        'bet-nayver.html',
        true // they beat the dealer, so he says it himself
      );
    }, 4000);
  }
  // Hit/Stand stay disabled until NEW GAME deals a fresh hand
}
