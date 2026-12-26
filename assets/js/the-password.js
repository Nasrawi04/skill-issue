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
function failStep() {
  passwordInput.value = '';
  shakeError();
  if (step > 1) {
    step = 1;
    updateProgress(1);
    promptText.innerHTML = firstPrompt;
    feedbackArea.insertAdjacentHTML('beforeend', '<p style="margin-top:0.6rem;font-weight:700;">Back to the start. All of it.</p>');
  }
  setTimeout(function() { handleLoss('password'); }, 700);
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
      if (typeof window.incrementChallengeAttempt === 'function') window.incrementChallengeAttempt();
      feedbackArea.innerHTML = errorPill('Wrong! Read the prompt carefully...', 'The prompt says <strong style="color:#fff;">"Enter Password:"</strong> — type exactly what it asks for');
      failStep();
    }
  } else if (step === 2) {
    if (input === 'incorrect') {
      promptText.innerHTML = 'Try <u style="text-decoration-color:#ffffff;text-underline-offset:4px">again</u>';
      feedbackArea.innerHTML = errorPill('Still wrong...', 'Read the prompt. What is the password?');
      passwordInput.value = '';
      step = 3;
      updateProgress(3);
    } else if (input.length > 0) {
      if (typeof window.incrementChallengeAttempt === 'function') window.incrementChallengeAttempt();
      feedbackArea.innerHTML = errorPill('Nope! What does the message say?', 'It says <strong style="color:#fff;">"Password is incorrect"</strong> — the password IS the last word');
      failStep();
    }
  } else if (step === 3) {
    if (input === 'again') {
      promptText.innerHTML = 'Try <u style="text-decoration-color:#ffffff;text-underline-offset:4px">again later</u>';
      feedbackArea.innerHTML = errorPill('Almost there...', 'Read the prompt above literally. What should you try?');
      passwordInput.value = '';
      step = 4;
      updateProgress(4);
    } else if (input.length > 0) {
      if (typeof window.incrementChallengeAttempt === 'function') window.incrementChallengeAttempt();
      feedbackArea.innerHTML = errorPill('What should you try?', 'It says <strong style="color:#fff;">"Try again"</strong> — type what it tells you to try');
      failStep();
    }
  } else if (step === 4) {
    if (input === 'again later') {
      promptText.innerHTML = 'Type "<u style="text-decoration-color:#ffffff;text-underline-offset:4px">I am a LOSER!</u>" to continue';
      feedbackArea.innerHTML = successPill(icon('devil') + ' One more thing...');
      passwordInput.value = '';
      step = 5;
      updateProgress(5);
    } else if (input.length > 0) {
      if (typeof window.incrementChallengeAttempt === 'function') window.incrementChallengeAttempt();
      feedbackArea.innerHTML = errorPill('So close! Read it one more time...', 'It says <strong style="color:#fff;">"Try again later"</strong> — type those last two words');
      failStep();
    }
  } else if (step === 5) {
    if (input === 'I am a LOSER!') {
      window.incrementChallengeAttempt();
      promptText.innerHTML = icon('lock') + ' ACCESS GRANTED';
      unlockSuccess();
      passwordInput.disabled = true;
      submitBtn.disabled = true;
      feedbackArea.innerHTML = `
        <div style="background: rgba(34, 197, 94, 0.2); border: 3px solid #22c55e; border-radius: 15px; padding: var(--spacing-lg); margin-top: var(--spacing-lg); text-align: center;">
          <p style="font-size: 2rem; color: #22c55e; font-weight: 900; margin-bottom: var(--spacing-md);">${icon('news')} BREAKING NEWS</p>
          <p style="font-size: 1.3rem; color: #ffffff; font-weight: 600; line-height: 1.6;">Local person discovers they can read AND type!</p>
          <p style="font-size: 1.2rem; color: #ffffff; margin-top: var(--spacing-sm); font-weight: 600;">Scientists are stunned by this achievement!</p>
          <p style="font-size: 1rem; color: rgba(255,255,255,0.7); margin-top: var(--spacing-lg);">Redirecting in 3 seconds...</p>
        </div>
      `;
      resetAttempts('password');
      setTimeout(function() {
        showWinPopup(
          'You Can Read. Barely.',
          'Congratulations. You managed to follow basic written instructions. Scientists are baffled. Your parents are relieved. The bar was on the floor and you stepped over it.',
          'jackpot-nope.html'
        );
      }, 3000);
    } else if (input.length > 0) {
      if (typeof window.incrementChallengeAttempt === 'function') window.incrementChallengeAttempt();
      feedbackArea.innerHTML = errorPill('Come on, just admit it!', 'Type <strong style="color:#fff;">I am a LOSER!</strong> — exact case, with the exclamation mark');
      failStep();
    }
  }
}

submitBtn.addEventListener('click', checkPassword);
passwordInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') checkPassword();
});
