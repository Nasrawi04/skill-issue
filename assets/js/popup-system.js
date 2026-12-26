// ── POPUPS ────────────────────────────────────────────────────────────
// handleLoss()   he talks for 5 seconds and cannot be skipped
//                every 5th loss he also asks if they want to give up
// showWinPopup() a normal popup: read it, then continue or quit
//                (blackjack passes true, because there they beat the dealer himself)
// showDare()     a ready-made message to send a friend, here and on the victory page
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
    'The payout: a few seconds of your life. Gone.',
    'Out of all possible outcomes you found a bad one. That is a talent, technically.',
    'Three reels, three different answers. Even the machine is confused by you.',
    'I would say you were close, {name}, but I am not allowed to lie on camera.',
    'The machine felt that one. It is embarrassed for both of us.',
    'You pulled the lever beautifully. Shame about everything after that.'
  ],
  blackjack: [
    'Ha! I\'m untouchable! Better luck next round.',
    'That\'s rough. I would help, but I am the one doing it to you.',
    'Thank you for your donation, {name}. The house appreciates it.',
    'I have seen people play this well. Not today, obviously.',
    'You looked so confident. I nearly felt bad. Nearly.',
    'Twenty-one is a number, {name}. Aim for it next time.'
  ],
  horse: [
    'Better luck next time… or bet on a snail.',
    'Your horse asked me not to tell you what it thinks of you.',
    'It led for a while, {name}. I hope you enjoyed that part.',
    'One in five, and you picked one of the four. Consistent.',
    'The other horses are laughing. I did not know they could do that.'
  ],
  fivecard: [
    'Wrong. Back to nothing.',
    'Higher or lower. Two options. And yet, here we are.',
    'You were building something there, {name}. It is gone now.',
    'A moment of silence for your streak.',
    'The next card was always going to be that one. You could have asked.'
  ],
  dice: [
    'Not doubles… the dice mock you.',
    'Two dice, {name}. They only had to agree. They agreed on you instead.',
    'Roll again. The dice have nowhere to be, and clearly neither do you.',
    'Not a double. I would explain it, but we would be here all day.',
    'I have started a tally, {name}. That makes {n}.'
  ],
  flip: [
    'How hard can it be? This hard, apparently.',
    'It is a coin, {name}. It has two sides. You missed.',
    'Half the world would have got that right.',
    'You hesitated. The coin noticed.',
    'Back to zero. You must know the way by now.'
  ],
  roulette: [
    'You picked a colour. The ball picked the other one. Nearly a coin flip and you still lost.',
    'The wheel chose you specifically to punish today. Back to blackjack.',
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

// The little comment box on each game page goes back to its first line after a loss
var commentBox = document.querySelector('[id$="ommentary"], #dealerDialogue');
var firstComment = commentBox && commentBox.innerHTML;

// After a loss: 5 seconds of the dealer, then done()
// result is what happened ("HEADS. Streak reset."), hint is an optional second line
function showDealer(text, done, result, hint) {
  var dialog = openPopup(`
    <h2 class="dealer-title"></h2>
    <p class="dealer-hint"></p>
    <p class="dealer-line" aria-hidden="true"></p>
    <p class="sr-only" role="status"></p>
    <div class="dealer-timer"><span></span></div>
    <div class="dealer-wait">You can leave when he is finished. <b>${DEALER_SECONDS}</b></div>`);
  dialog.querySelector('.dealer-title').textContent = result;
  dialog.querySelector('.dealer-hint').textContent = hint || '';
  dialog.querySelector('.sr-only').textContent = [result, hint, text].filter(Boolean).join(' ');
  if (commentBox) commentBox.innerHTML = firstComment;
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
var lastLine;
function handleLoss(gameKey, result, after, hint) {
  var losses = trackAttempt(gameKey);
  var lines = DEALER_LINES[gameKey];
  // Any line except the one they just heard
  var fresh = lines.filter(function(line) { return line !== lastLine; });
  lastLine = fresh[Math.floor(Math.random() * fresh.length)];
  showDealer(dealerText(lastLine, losses), function() {
    if (losses % 5 === 0) showGiveUpPopup(losses, after);
    else if (after) after();
  }, result, hint);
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
  // Daring a friend leaves this popup open: they still have to pick one of the two
  var dare = document.createElement('button');
  dare.type = 'button';
  dare.className = 'dealer-no';
  dare.textContent = 'Dare a friend to do better';
  dare.addEventListener('click', function() { showDare(losses); });
  document.querySelector('.dealer-dialog .dealer-actions').appendChild(dare);
}

// ── DARE A FRIEND ─────────────────────────────────────────────────────
// A ready-made message with the link in it, to copy or (on phones) send straight away
var GAME_LINK = 'https://nasrawi04.github.io/skill-issue/';

function dareMessages(losses) {
  var stats = window.PlayerStats;
  if (losses) {
    var page = window.location.pathname.split('/').pop();
    var game = '"' + stats.CHALLENGES.find(function(c) { return c.page === page; }).name + '"';
    return [
      'I have lost ' + game + ' ' + losses + ' times and a cartoon dealer is laughing at me. Please go and lose too, so I feel better.',
      'There is a game called Skill Issue. I am ' + losses + ' losses deep into ' + game + '. I bet you do worse.',
      'I need someone worse than me at ' + game + '. I have lost ' + losses + ' times and I thought of you immediately.'
    ];
  }
  var seconds = stats.getTimePlayed();
  var time = [[Math.floor(seconds / 3600), 'h'], [Math.floor(seconds / 60) % 60, 'm'], [seconds % 60, 's']]
    .filter(function(part) { return part[0]; })
    .map(function(part) { return part.join(''); }).join(' ');
  var score = stats.getTotalAttempts() + ' attempts and ' + time;
  if (!stats.didMissCard()) return [
    'I beat Skill Issue in ' + score + ', and I guessed the 1 in 52 card. You will not. But please try, I want to watch.',
    'Nine games, ' + score + ', and I found one card out of 52. Your turn. Bring tissues.',
    'The dealer said something nice to me. That takes ' + score + '. He is going to hate you.'
  ];
  return [
    'I survived Skill Issue in ' + score + '. You would cry by game two. Prove me wrong.',
    'It took me ' + score + ' to finish this game and it still made fun of me. Your turn to suffer.',
    'I bet you cannot beat ' + score + '. Actually, I bet you quit before the horse race.'
  ];
}

function showDare(losses) {
  var messages = dareMessages(losses);
  var turn = 0;
  var dialog = openPopup(`
    <h2 class="dealer-title">Make it their problem</h2>
    <p class="dealer-message">I wrote the message for you. You have done enough damage today.</p>
    <blockquote class="dare-note"><p></p><span></span></blockquote>
    <p class="sr-only" role="status"></p>
    <div class="dealer-actions">
      <button type="button" class="dealer-yes" data-do="send">Send it</button>
      <button type="button" class="dealer-yes" data-do="copy">Copy message and link</button>
      <button type="button" class="dealer-no" data-do="next">Write another one</button>
      <button type="button" class="dealer-no" data-do="close">Never mind</button>
    </div>`);
  var note = dialog.querySelector('.dare-note p');
  var status = dialog.querySelector('[role=status]');
  var button = function(name) { return dialog.querySelector('[data-do=' + name + ']'); };
  var fullText = function() { return note.textContent + '\n' + GAME_LINK; };
  var resetTimer;

  function showMessage() {
    note.textContent = messages[turn++ % messages.length];
  }
  function say(text) {
    button('copy').textContent = status.textContent = text;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(function() { button('copy').textContent = 'Copy message and link'; }, 3000);
  }

  dialog.querySelector('.dare-note span').textContent = GAME_LINK;
  showMessage();
  button('next').addEventListener('click', showMessage);
  button('close').addEventListener('click', function() { dialog.remove(); });
  button('copy').addEventListener('click', async function() {
    try {
      await navigator.clipboard.writeText(fullText());
      say('Copied. Go ruin a friendship.');
    } catch (error) {
      window.getSelection().selectAllChildren(dialog.querySelector('.dare-note'));
      say('Copying failed. Copy it by hand.');
    }
  });

  // Phones can open their own share menu, so sending comes first there
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    button('copy').className = 'dealer-no';
    button('send').addEventListener('click', function() {
      navigator.share({ text: fullText() }).catch(function() {}); // closing the menu is fine
    });
  } else {
    button('send').remove();
  }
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
