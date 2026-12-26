// ── POPUPS ────────────────────────────────────────────────────────────
// handleLoss()   he talks for 5 seconds and cannot be skipped
//                every 5th loss he also asks if they want to give up
// showWinPopup() a normal popup: read it, then continue or quit
//                (blackjack passes true, because there they beat the dealer himself)
// shareRun()     the "dare a friend" buttons, here and on the victory page
// Styles: polish.css

// ── THE DEALER ────────────────────────────────────────────────────────
// After a loss the dealer talks for 5 seconds, and there is no way to skip him.
// {name} is the player, {n} is how many times they have lost this challenge.
var DEALER_SECONDS = 5;
var DEALER_LINES = {
  password: [
    'I wrote the answer on the screen, {name}. On the screen.',
    'You had one job. Reading. We teach it to children.',
    'Interesting. You saw the words and chose different ones.',
    'Take your time, {name}. The word is not going anywhere. Neither are you.'
  ],
  slots: [
    'Three reels, three different answers. Even the machine is confused by you.',
    'I would say you were close, {name}, but I am not allowed to lie on camera.',
    'The machine felt that one. It is embarrassed for both of us.',
    'You pulled the lever beautifully. Shame about everything after that.'
  ],
  blackjack: [
    'Thank you for your donation, {name}. The house appreciates it.',
    'I have seen people play this well. Not today, obviously.',
    'You looked so confident. I nearly felt bad. Nearly.',
    'Twenty-one is a number, {name}. Aim for it next time.'
  ],
  horse: [
    'Your horse asked me not to tell you what it thinks of you.',
    'It led for a while, {name}. I hope you enjoyed that part.',
    'One in five, and you picked one of the four. Consistent.',
    'The other horses are laughing. I did not know they could do that.'
  ],
  fivecard: [
    'Higher or lower. Two options. And yet, here we are.',
    'You were building something there, {name}. It is gone now.',
    'A moment of silence for your streak.',
    'The next card was always going to be that one. You could have asked.'
  ],
  dice: [
    'Two dice, {name}. They only had to agree. They agreed on you instead.',
    'Roll again. The dice have nowhere to be, and clearly neither do you.',
    'Not a double. I would explain it, but we would be here all day.',
    'I have started a tally, {name}. That makes {n}.'
  ],
  flip: [
    'It is a coin, {name}. It has two sides. You missed.',
    'Half the world would have got that right.',
    'You hesitated. The coin noticed.',
    'Back to zero. You must know the way by now.'
  ],
  roulette: [
    'Wrong colour, {name}. Pack your things. We are going back to blackjack.',
    'So close to the exit. Come along, my table is still warm.',
    'You were one spin away. I want you to remember that at my blackjack table.',
    'Everything since blackjack? Gone. I would say sorry, but I work here.'
  ]
};

var DEALER_FACE = `
  <svg class="dealer-face" viewBox="0 0 120 130" aria-hidden="true">
    <path d="M14 130c2-24 18-33 46-33s44 9 46 33z" fill="#14151c"/>
    <path d="M44 97l16 17 16-17-4-8H48z" fill="#f4f1ea"/>
    <path d="M60 108l-15-8v17zM60 108l15-8v17z" fill="#c8202f"/><circle cx="60" cy="108" r="4" fill="#8f1420"/>
    <path d="M31 48c0-20 58-20 58 0v18c0 20-13 33-29 33S31 86 31 66z" fill="#e8c4a0"/>
    <path d="M29 44c0-34 62-34 62 0l-2 8H31z" fill="#14151c"/>
    <path d="M18 47c22-10 62-10 84 0-2 11-20 14-42 14s-40-3-42-14z" fill="#0f7a4d" opacity=".93"/>
    <g class="dealer-eyes" fill="#14151c"><ellipse cx="48" cy="67" rx="4" ry="4.6"/><ellipse cx="72" cy="67" rx="4" ry="4.6"/></g>
    <path d="M44 81c5-5 11-5 16-1 5-4 11-4 16 1-5 4-11 4-16 1-5 3-11 3-16-1z" fill="#14151c"/>
    <path class="dealer-mouth" d="M52 88c5 4 12 4 17-2" fill="none" stroke="#7c2d1b" stroke-width="3" stroke-linecap="round"/>
  </svg>`;

function dealerText(template, losses) {
  var name = localStorage.getItem('userName') || 'friend';
  return template.replace('{name}', function() { return name; }).replace('{n}', losses);
}

// Escape does nothing: they wait for him, or they pick a button
function openPopup(speech, plain) {
  var dialog = document.createElement('dialog');
  dialog.className = 'dealer-dialog' + (plain ? ' plain' : '');
  dialog.setAttribute('closedby', 'none');
  dialog.setAttribute('aria-label', plain ? 'You won' : 'The Dealer');
  dialog.innerHTML = (plain ? '<div class="win-icon">' + icon('trophy') + '</div>' : DEALER_FACE) +
    '<div class="dealer-speech">' + (plain ? '' : '<div class="dealer-name">The Dealer</div>') + speech + '</div>';
  dialog.addEventListener('cancel', function(e) { e.preventDefault(); });
  document.body.appendChild(dialog);
  dialog.showModal();
  return dialog;
}

// After a loss: 5 seconds of the dealer, then done()
function showDealer(text, done) {
  var dialog = openPopup(`
    <p class="dealer-line" aria-hidden="true"></p>
    <p class="sr-only" role="status"></p>
    <div class="dealer-timer"><span></span></div>
    <div class="dealer-wait">You can leave when he is finished. <b>${DEALER_SECONDS}</b></div>`);
  dialog.querySelector('.sr-only').textContent = text;
  if (GameMusic.playing() !== 'loser') GameMusic.mock(true); // the loser tune, for as long as he talks

  var line = dialog.querySelector('.dealer-line');
  var count = dialog.querySelector('.dealer-wait b');
  var startedAt = Date.now();
  var timer = setInterval(function() {
    var elapsed = (Date.now() - startedAt) / 1000;
    line.textContent = text.slice(0, Math.ceil(elapsed * 40)); // typed out, 40 letters a second
    dialog.classList.toggle('talking', line.textContent.length < text.length);
    count.textContent = Math.max(1, Math.ceil(DEALER_SECONDS - elapsed));
    if (elapsed < DEALER_SECONDS) return;
    clearInterval(timer);
    dialog.remove();
    GameMusic.mock(false);
    if (done) done();
  }, 40);
}

// Every loss goes through here: the dealer talks, and every 5th loss
// (5, 10, 15...) also asks whether they want to give up.
function handleLoss(gameKey, after) {
  var losses = trackAttempt(gameKey);
  var lines = DEALER_LINES[gameKey];
  showDealer(dealerText(lines[(losses - 1) % lines.length], losses), function() {
    if (losses % 5 === 0) showGiveUpPopup(losses, after);
    else if (after) after();
  });
}

// ── GIVE UP POPUP ─────────────────────────────────────────────────────
var GIVE_UP_LINES = [
  'This is not a skill issue. This is a you issue. Nobody would blame you for stopping.',
  'We have started using your name as a verb. Do you want to continue, or shall we call someone?',
  'At this point it is not a game, it is a hobby. A sad one. Still going?',
  'The dealer has asked for a break. From you, specifically. Want to stop?',
  'Honestly, we are impressed. Not by the playing. By the refusing to learn.'
];

// A message that waits for one of two buttons
function askPlayer(title, message, yes, no, plain) {
  var dialog = openPopup(`
    <h2 class="dealer-title"></h2>
    <p class="dealer-message"></p>
    <div class="dealer-actions">
      <button type="button" class="dealer-yes">${yes.label}</button>
      <button type="button" class="dealer-no">${no.label}</button>
    </div>`, plain);
  dialog.querySelector('.dealer-title').textContent = title;
  dialog.querySelector('.dealer-message').textContent = message;
  [[yes, '.dealer-yes'], [no, '.dealer-no']].forEach(function(pair) {
    dialog.querySelector(pair[1]).addEventListener('click', function() {
      dialog.remove();
      if (pair[0].action) pair[0].action();
    });
  });
}

function goTo(page) {
  return function() { window.location.href = page; };
}

function showGiveUpPopup(losses, dismissFn) {
  GlobalAudio.play('lose');
  askPlayer('Give up?',
    'You have failed ' + losses + ' times. ' + GIVE_UP_LINES[(losses / 5 - 1) % GIVE_UP_LINES.length],
    { label: 'Keep suffering', action: dismissFn },
    { label: 'I quit. Like a loser.', action: goTo('index.html') });
  // Sharing leaves the popup open: they still have to pick one of the two
  var share = document.createElement('button');
  share.type = 'button';
  share.className = 'dealer-no';
  share.textContent = 'Dare a friend to do better';
  share.addEventListener('click', function() { shareRun(share, losses); });
  document.querySelector('.dealer-dialog .dealer-actions').appendChild(share);
}

// ── SHARE A RUN ───────────────────────────────────────────────────────
// Phones get their own share menu. Everywhere else the message is copied.
var GAME_LINK = 'https://nasrawi04.github.io/skill-issue/';

function shareText(losses) {
  var stats = window.PlayerStats;
  if (losses) {
    var page = window.location.pathname.split('/').pop();
    var challenge = stats.CHALLENGES.find(function(c) { return c.page === page; });
    return 'I have failed "' + challenge.name + '" ' + losses + ' times in Skill Issue. Please do better than me. It will not be hard.';
  }
  var seconds = stats.getTimePlayed();
  var time = [[Math.floor(seconds / 3600), 'h'], [Math.floor(seconds / 60) % 60, 'm'], [seconds % 60, 's']]
    .filter(function(part) { return part[0]; })
    .map(function(part) { return part.join(''); }).join(' ');
  var score = stats.getTotalAttempts() + ' attempts, ' + time + '. ';
  return stats.didMissCard()
    ? 'I survived Skill Issue: ' + score + 'The game is still making fun of me. Beat my run.'
    : 'I beat Skill Issue and guessed the 1 in 52 card: ' + score + 'You will not beat my run.';
}

async function shareRun(button, losses) {
  var text = shareText(losses);
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text: text, url: GAME_LINK });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return; // they closed the menu
    }
  }
  var label = button.dataset.label = button.dataset.label || button.textContent;
  try {
    await navigator.clipboard.writeText(text + ' ' + GAME_LINK);
    button.textContent = 'Copied. Go ruin a friendship.';
  } catch (error) {
    button.textContent = 'Could not copy. Even this failed.';
  }
  clearTimeout(button.resetTimer);
  button.resetTimer = setTimeout(function() { button.textContent = label; }, 3000);
}

// ── WIN POPUP ─────────────────────────────────────────────────────────
// The win is saved before the popup opens, so quitting here never loses it
function showWinPopup(title, message, nextUrl, fromDealer) {
  window.PlayerStats.passChallenge();
  window.GameLeaderboard.saveProgress();
  GlobalAudio.play('win');
  askPlayer(title, message,
    { label: 'Continue', action: goTo(nextUrl) },
    { label: 'I\'m quitting while I\'m ahead', action: goTo('index.html') },
    !fromDealer);
}

// ── ATTEMPT TRACKER ──────────────────────────────────────────────────
function trackAttempt(gameKey) {
  var key = 'attempts_' + gameKey;
  var n = parseInt(localStorage.getItem(key) || '0') + 1;
  localStorage.setItem(key, n);
  return n;
}
function resetAttempts(gameKey) {
  localStorage.removeItem('attempts_' + gameKey);
}
