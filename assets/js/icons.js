// Every icon on the site, so nothing depends on how a phone draws emojis.
// In JavaScript: icon('trophy'). In HTML: <i data-icon="trophy"></i>.
(function() {
  'use strict';

  const line = paths => `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const art = (paths, box) => `<svg class="slot-art" viewBox="${box || '0 0 64 64'}" aria-hidden="true">${paths}</svg>`;

  const ICONS = {
    stats: line('<path d="M5 20v-6M12 20V5M19 20v-9"/>'),
    target: line('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
    bulb: line('<path d="M9 18h6M10 21h4M8 14.5a6 6 0 1 1 8 0c-.7.6-1 1.300-1 2H9c0-.7-.3-1.400-1-2z"/>'),
    trophy: line('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5"/>'),
    skull: line('<path d="M12 3a8 8 0 0 0-5 14v3h10v-3a8 8 0 0 0-5-14zM10.500 20v-2M13.500 20v-2"/><circle cx="9" cy="12" r="1.300"/><circle cx="15" cy="12" r="1.300"/>'),
    repeat: line('<path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4"/>'),
    dice: line('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500h.01M15.500 15.500h.01M12 12h.01"/>'),
    alert: line('<path d="M12 4L2.500 20h19zM12 10v4M12 17h.01"/>'),
    news: line('<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.500 9h6M7.500 12.500h6M7.500 16h4"/>'),
    lock: line('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.500-2"/>'),
    badge: line('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.6-1.600 5.400-1.600 6 0M15 10h3M15 14h3"/>'),
    devil: line('<path d="M5 8L4 3l5 2.500a9 9 0 0 1 6 0L20 3l-1 5a8 8 0 1 1-14 0zM8.500 11l2 1M15.500 11l-2 1M8.500 15.500c2 2 5 2 7 0"/>'),
    hourglass: line('<path d="M6 3h12M6 21h12M7.500 3c0 5 4.500 6 4.500 9s-4.500 4-4.500 9M16.500 3c0 5-4.500 6-4.500 9s4.500 4 4.500 9M10 18.500h4"/>'),
    clock: '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path class="clock-hour" d="M12 12V8"/><path class="clock-minute" d="M12 12V5.500"/></svg>',

    // Slot machine symbols
    cherry: art('<path d="M20 42C22 26 32 14 48 10M45 44C44 30 46 18 48 10" fill="none" stroke="#3f7d2a" stroke-width="3.500" stroke-linecap="round"/><path d="M48 10c-4-7-14-8-20-3 5 6 13 7 20 3z" fill="#55a838"/><circle cx="19" cy="46" r="12" fill="#cf1f33"/><circle cx="45" cy="48" r="12" fill="#b01226"/><path d="M12 43c1-4 4-6 7-6M38 45c1-4 4-6 7-6" fill="none" stroke="#ff9aa5" stroke-width="3" stroke-linecap="round"/>'),
    lemon: art('<path d="M8 36c0-3 4-4 6-8C19 17 33 11 45 17c4 2 8-1 11 2s0 7 1 11c3 12-6 23-18 25-6 1-12-1-17-4-4-2-9 1-12-2s1-7-2-13z" fill="#f4c81f"/><path d="M22 47c10 6 26 3 32-12 2 11-6 19-15 20-6 1-12-1-17-4z" fill="#d99c10"/><path d="M19 32c3-6 9-10 16-10" fill="none" stroke="#fff3a8" stroke-width="4" stroke-linecap="round"/>'),
    star: art('<path d="M32 5l8 17 19 2.500-14 13L49 57 32 47.500 15 57l4-19.500-14-13L24 22z" fill="#f2b51d" stroke="#b57409" stroke-width="2.500" stroke-linejoin="round"/><path d="M32 5l8 17-8 25.500z" fill="#ffd65a"/><path d="M32 47.500L15 57l4-19.500z" fill="#ffd65a"/>'),
    diamond: art('<path d="M17 12h30l12 15-27 28L5 27z" fill="#3fa9e8"/><path d="M17 12l6 15 9-15 9 15 6-15z" fill="#a8e0ff"/><path d="M5 27h18l9 28z" fill="#2480c4"/><path d="M23 27h18l-9 28z" fill="#74c9f7"/><path d="M17 12L5 27h18z" fill="#6cc3f3"/><path d="M47 12l12 15H41z" fill="#2f96d8"/>'),
    seven: art('<path d="M10 9h44v11C42 30 36 42 35 57H19c1-15 8-26 18-35H22v6H10z" fill="#d3172a" stroke="#6d0c19" stroke-width="3" stroke-linejoin="round"/><path d="M14 13h36v4H14z" fill="#ff8d97"/>'),
    bell: art('<path d="M32 7c-3 0-5 2-5 5-10 2-14 11-14 20 0 8-3 11-6 15h50c-3-4-6-7-6-15 0-9-4-18-14-20 0-3-2-5-5-5z" fill="#eeb11c"/><path d="M37 12c10 2 14 11 14 20 0 8 3 11 6 15H43c2-10 1-26-6-35z" fill="#c67f0b"/><path d="M20 34c0-8 3-13 8-15" fill="none" stroke="#fff0b0" stroke-width="4" stroke-linecap="round"/><rect x="6" y="45" width="52" height="6" rx="3" fill="#9c5f06"/><circle cx="32" cy="55" r="5" fill="#9c5f06"/>'),
    clover: art('<path d="M33 34c0 10 3 17 9 23" fill="none" stroke="#2c6b2a" stroke-width="4" stroke-linecap="round"/><g fill="#3c9a3a"><path id="leaf" d="M32 32C18 30 14 20 19 14c4-5 11-3 13 3 2-6 9-8 13-3 5 6 1 16-13 18z"/><path d="M32 32C18 30 14 20 19 14c4-5 11-3 13 3 2-6 9-8 13-3 5 6 1 16-13 18z" transform="rotate(90 32 32)"/><path d="M32 32C18 30 14 20 19 14c4-5 11-3 13 3 2-6 9-8 13-3 5 6 1 16-13 18z" transform="rotate(180 32 32)"/><path d="M32 32C18 30 14 20 19 14c4-5 11-3 13 3 2-6 9-8 13-3 5 6 1 16-13 18z" transform="rotate(270 32 32)"/></g><path d="M32 32V20M32 32h12M32 32v12M32 32H20" stroke="#8fd46f" stroke-width="2.500" stroke-linecap="round"/>'),
    bar: art('<rect x="4" y="17" width="56" height="30" rx="5" fill="#17181c" stroke="#d9ac45" stroke-width="3"/><path d="M15 24v16h5a4.500 4.500 0 0 0 1-8.500 4 4 0 0 0-1-7.500zM15 32h5M27 40l5-16 5 16M29 35h6M43 40V24h5a4.500 4.500 0 0 1 0 9h-5M48 33l3 7" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>')
  };
  ICONS.clover = ICONS.clover.replace(' id="leaf"', '');

  window.icon = name => ICONS[name] || '';
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = window.icon(el.dataset.icon); });
  });
})();
