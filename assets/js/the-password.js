// The Password That Wasn't
document.addEventListener('DOMContentLoaded', () => {
  const userName = localStorage.getItem('userName') || 'Champion';
  document.getElementById('displayName').textContent = userName;
});

const passwordInput = document.getElementById('passwordInput');
const submitBtn = document.getElementById('submitBtn');
const promptText = document.getElementById('promptText');
const feedbackArea = document.getElementById('feedbackArea');
const pwContainer = document.getElementById('pwContainer');

let step = 1;
const firstPrompt = promptText.innerHTML;

function updateProgress(s) {
  // The prompt flips over to its next line
  move(promptText, [{ transform: 'perspective(600px) rotateX(-90deg)', opacity: 0 }, { transform: 'perspective(600px) rotateX(0deg)', opacity: 1 }],
    { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' });
  for (var i = 1; i <= 5; i++) {
    var d = document.getElementById('dot' + i);
    d.className = 'lock-dot';
    if (i < s) d.classList.add('completed');
    else if (i === s) d.classList.add('active');
  }
  pwContainer.setAttribute('data-step', s);
  var left = 6 - s;
  document.getElementById('attemptsText').textContent = left + (left === 1 ? ' ATTEMPT LEFT' : ' ATTEMPTS LEFT');
}

function shakeError() {
  pwContainer.classList.add('error-shake');
  setTimeout(function() { pwContainer.classList.remove('error-shake'); }, 600);
}

function unlockSuccess() {
  for (var i = 1; i <= 5; i++) {
    document.getElementById('dot' + i).className = 'lock-dot final';
  }
  pwContainer.classList.add('unlocked');
  move(pwContainer.querySelector('button svg'), [{ transform: 'rotateY(0deg) scale(1)' }, { transform: 'rotateY(180deg) scale(1.5)' }, { transform: 'rotateY(360deg) scale(1)' }], { duration: 700, easing: 'ease-in-out' });
  document.getElementById('attemptsText').textContent = 'COMPLETE';
  document.getElementById('attemptsText').style.color = '#22c55e';
}

function errorPill(msg, hint) {
  var hintHtml = hint ? '<div style="margin-top:0.6rem;color:rgba(255,255,255,0.5);font-size:0.9rem;">' + icon('bulb') + ' ' + hint + '</div>' : '';
  return '<div style="margin-top:1rem;display:flex;flex-direction:column;align-items:center;">' +
    '<div class="error-pill">' +
      '<div class="error-pill__icon"><svg fill="none" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="m13 13h-2v-6h2zm0 4h-2v-2h2zm-1-15c-1.3132 0-2.61358.25866-3.82683.7612-1.21326.50255-2.31565 1.23915-3.24424 2.16773-1.87536 1.87537-2.92893 4.41891-2.92893 7.07107 0 2.6522 1.05357 5.1957 2.92893 7.0711.92859.9286 2.03098 1.6651 3.24424 2.1677 1.21325.5025 2.51363.7612 3.82683.7612 2.6522 0 5.1957-1.0536 7.0711-2.9289 1.8753-1.8754 2.9289-4.4189 2.9289-7.0711 0-1.3132-.2587-2.61358-.7612-3.82683-.5026-1.21326-1.2391-2.31565-2.1677-3.24424-.9286-.92858-2.031-1.66518-3.2443-2.16773-1.2132-.50254-2.5136-.7612-3.8268-.7612z" fill="#fff"></path></svg></div>' +
      '<div class="error-pill__title">' + msg + '</div>' +
      '<div class="error-pill__close" onclick="this.parentElement.parentElement.remove()"><svg height="20" viewBox="0 0 20 20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="m15.8333 5.34166-1.175-1.175-4.6583 4.65834-4.65833-4.65834-1.175 1.175 4.65833 4.65834-4.65833 4.6583 1.175 1.175 4.65833-4.6583 4.6583 4.6583 1.175-1.175-4.6583-4.6583z" fill="#fff"></path></svg></div>' +
    '</div>' + hintHtml + '</div>';
}

function successPill(msg) {
  return '<div style="margin-top:1rem;display:flex;justify-content:center;">' +
    '<div class="error-pill" style="background:linear-gradient(to right,#22c55e,#16a34a);box-shadow:none;">' +
      '<div class="error-pill__icon"><svg fill="none" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#fff"></path></svg></div>' +
      '<div class="error-pill__title">' + msg + '</div>' +
    '</div></div>';
}

// Any mistake sends the player back to step 1
function failStep(title, hint) {
  window.incrementChallengeAttempt();
  passwordInput.value = '';
  shakeError();
  if (step > 1) {
    step = 1;
    updateProgress(1);
    promptText.innerHTML = firstPrompt;
    hint += ' Back to the start. All of it.';
  }
  setTimeout(function() { handleLoss('password', title, null, hint); }, 700);
}

function checkPassword() {
  const input = passwordInput.value.trim();
  feedbackArea.innerHTML = '';

  if (step === 1) {
    if (input === 'Password') {
      promptText.innerHTML = 'Password is <u style="text-decoration-color:#ffffff;text-underline-offset:4px">incorrect</u>';
      feedbackArea.innerHTML = errorPill('Try again...', 'Read the prompt above. What word does it say?');
      passwordInput.value = '';
      step = 2;
      updateProgress(2);
    } else if (input.length > 0) {
      failStep('Wrong! Read the prompt carefully...', 'The prompt says "Enter Password:". Type exactly what it asks for.');
    }
  } else if (step === 2) {
    if (input === 'incorrect') {
      promptText.innerHTML = 'Try <u style="text-decoration-color:#ffffff;text-underline-offset:4px">again</u>';
      feedbackArea.innerHTML = errorPill('Still wrong...', 'Read the prompt. What is the password?');
      passwordInput.value = '';
      step = 3;
      updateProgress(3);
    } else if (input.length > 0) {
      failStep('Nope! What does the message say?', 'It says "Password is incorrect". The password IS the last word.');
    }
  } else if (step === 3) {
    if (input === 'again') {
      promptText.innerHTML = 'Try <u style="text-decoration-color:#ffffff;text-underline-offset:4px">again later</u>';
      feedbackArea.innerHTML = errorPill('Almost there...', 'Read the prompt above literally. What should you try?');
      passwordInput.value = '';
      step = 4;
      updateProgress(4);
    } else if (input.length > 0) {
      failStep('What should you try?', 'It says "Try again". Type what it tells you to try.');
    }
  } else if (step === 4) {
    if (input === 'again later') {
      promptText.innerHTML = 'Type "<u style="text-decoration-color:#ffffff;text-underline-offset:4px">I am a LOSER!</u>" to continue';
      feedbackArea.innerHTML = successPill(icon('devil') + ' One more thing...');
      passwordInput.value = '';
      step = 5;
      updateProgress(5);
    } else if (input.length > 0) {
      failStep('So close! Read it one more time...', 'It says "Try again later". Type those last two words.');
    }
  } else if (step === 5) {
    if (input === 'I am a LOSER!') {
      window.incrementChallengeAttempt();
      promptText.innerHTML = icon('lock') + ' ACCESS GRANTED';
      unlockSuccess();
      passwordInput.disabled = true;
      submitBtn.disabled = true;
      resetAttempts('password');
      setTimeout(function() {
        showWinPopup(
          'You Can Read. Barely.',
          'BREAKING NEWS: Local person discovers they can read AND type! Scientists are stunned by this achievement! Your parents are relieved. The bar was on the floor and you stepped over it.',
          'jackpot-nope.html'
        );
      }, 1200);
    } else if (input.length > 0) {
      failStep('Come on, just admit it!', 'Type I am a LOSER! Exact case, with the exclamation mark.');
    }
  }
}

submitBtn.addEventListener('click', checkPassword);
passwordInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') checkPassword();
});
