// ── SHARED POPUP SYSTEM ──────────────────────────────────────────────
// Injects popup CSS once, provides showWinPopup(), showLosePopup(), showGiveUpPopup()

(function() {
  if (document.getElementById('popup-system-styles')) return;
  var style = document.createElement('style');
  style.id = 'popup-system-styles';
  style.textContent = `
    .popup-overlay {
      position: fixed;
      top: 0; left: 0; width: 100vw; height: 100vh;
      background: rgba(0,0,0,0.75);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      animation: popupOverlayIn 0.35s ease;
    }
    @keyframes popupOverlayIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .popup-card {
      width: 360px;
      max-width: 92vw;
      border: 4px solid #000;
      background-color: #fff;
      padding: 1.5rem;
      box-shadow: 10px 10px 0 #000;
      font-family: "Arial", sans-serif;
      animation: popupCardIn 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    @keyframes popupCardIn {
      0% { transform: scale(0.8) translateY(20px); opacity: 0; }
      100% { transform: scale(1) translateY(0); opacity: 1; }
    }
    .popup-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
      border-bottom: 2px solid #000;
      padding-bottom: 1rem;
    }
    .popup-icon {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #000;
      padding: 0.5rem;
    }
    .popup-icon svg {
      height: 1.5rem;
      width: 1.5rem;
      fill: #fff;
    }
    .popup-icon.win-icon { background-color: #000; }
    .popup-icon.lose-icon { background-color: #000; }
    .popup-icon.giveup-icon { background-color: #000; }
    .popup-title {
      font-weight: 900;
      color: #000;
      font-size: 1.5rem;
      text-transform: uppercase;
    }
    .popup-message {
      margin-top: 1rem;
      color: #000;
      font-size: 0.9rem;
      line-height: 1.6;
      font-weight: 600;
      border-bottom: 2px solid #000;
      padding-bottom: 1rem;
    }
    .popup-result {
      margin-top: 0.75rem;
      color: #000;
      font-size: 0.95rem;
      font-weight: 800;
      text-align: center;
      padding: 0.5rem;
      border: 2px solid #000;
    }
    .popup-actions {
      margin-top: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .popup-btn {
      display: block;
      width: 100%;
      padding: 0.75rem;
      text-align: center;
      font-size: 1rem;
      font-weight: 700;
      text-transform: uppercase;
      border: 3px solid #000;
      background-color: #fff;
      color: #000;
      cursor: pointer;
      position: relative;
      transition: all 0.2s ease;
      box-shadow: 5px 5px 0 #000;
      overflow: hidden;
      font-family: "Arial", sans-serif;
    }
    .popup-btn.primary {
      background-color: #000;
      color: #fff;
    }
    .popup-btn::before {
      content: "";
      position: absolute;
      top: 0; left: -100%;
      width: 100%; height: 100%;
      background: linear-gradient(120deg, transparent, rgba(255,255,255,0.25), transparent);
      transition: all 0.5s;
    }
    .popup-btn:hover::before { left: 100%; }
    .popup-btn:hover { transform: translate(-2px,-2px); box-shadow: 7px 7px 0 #000; }
    .popup-btn.primary:hover { background-color: #22c55e; border-color: #22c55e; box-shadow: 7px 7px 0 #166534; }
    .popup-btn.danger:hover { background-color: #ef4444; border-color: #ef4444; color: #fff; box-shadow: 7px 7px 0 #991b1b; }
    .popup-btn:active { transform: translate(5px,5px); box-shadow: none; }
  `;
  document.head.appendChild(style);
})();

function _showPopup(iconSvg, iconClass, title, message, result, buttons) {
  var overlay = document.createElement('div');
  overlay.className = 'popup-overlay';
  var btnsHtml = buttons.map(function(b) {
    return '<button class="popup-btn ' + (b.cls||'') + '" onclick="' + b.action + '">' + b.label + '</button>';
  }).join('');
  var resultHtml = result ? '<div class="popup-result">' + result + '</div>' : '';
  overlay.innerHTML = `
    <div class="popup-card">
      <div class="popup-header">
        <div class="popup-icon ${iconClass}">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">${iconSvg}</svg>
        </div>
        <div class="popup-title">${title}</div>
      </div>
      <div class="popup-message">${message}</div>
      ${resultHtml}
      <div class="popup-actions">${btnsHtml}</div>
    </div>`;
  document.body.appendChild(overlay);
  return overlay;
}

var CHECK_SVG = '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>';
var ALERT_SVG = '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>';
var SKULL_SVG  = '<path d="M12 2C7.03 2 3 6.03 3 11c0 2.98 1.37 5.62 3.5 7.35V21h11v-2.65C19.63 16.62 21 13.98 21 11 21 6.03 16.97 2 12 2zm-2 14h-1v-2H8v-1h1v-1H8v-1h1v-2h2v7zm1-3v-2h2v2h-2zm4 3h-1v-7h2v2h1v1h-1v1h1v1h-1v2z"/>';

// ── WIN POPUP ─────────────────────────────────────────────────────────
function showWinPopup(title, message, result, nextUrl) {
  _showPopup(CHECK_SVG, 'win-icon', title, message, result, [
    { label: 'Continue', cls: 'primary', action: "window.location.href='" + nextUrl + "'" }
  ]);
}

// ── LOSE POPUP ────────────────────────────────────────────────────────
function showLosePopup(title, message, result, retryUrl, quitUrl) {
  _showPopup(SKULL_SVG, 'lose-icon', title, message, result, [
    { label: 'Try Again', cls: 'primary', action: "window.location.href='" + retryUrl + "'" },
    { label: 'Quit', cls: 'danger', action: "window.location.href='" + (quitUrl||'index.html') + "'" }
  ]);
}

// ── GIVE UP POPUP (every 5 attempts) ────────────────────────────────
function showGiveUpPopup(dismissFn) {
  var overlay = _showPopup(ALERT_SVG, 'giveup-icon',
    'Give Up',
    'You have failed 5 times. This is not a skill issue. This is a you issue. Nobody would blame you for stopping.',
    null,
    [
      { label: 'I quit. Like a loser.', cls: 'danger', action: "window.location.href='index.html'" },
      { label: 'Keep suffering', cls: '', action: '_dismissGiveUp(this)' }
    ]
  );
  overlay._dismissFn = dismissFn;
}

function _dismissGiveUp(btn) {
  var overlay = btn.closest('.popup-overlay');
  if (overlay && overlay._dismissFn) overlay._dismissFn();
  if (overlay) overlay.remove();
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
