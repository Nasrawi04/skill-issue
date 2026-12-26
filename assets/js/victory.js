// Victory page: saves the run, ranks it, and lets the dealer react
(function() {
  'use strict';

  const stats = window.PlayerStats;
  if (!stats.hasRun() || !stats.isFinished()) return; // stats-system.js is already redirecting

  const byId = id => document.getElementById(id);
  const name = stats.getPlayerName() || 'Champion';
  const isNewWin = stats.markComplete();
  const lucky = !stats.didMissCard(); // found the 1 in 52, so nothing on this page mocks them
  const run = { name: name, totalAttempts: stats.getTotalAttempts(), timePlayed: stats.getTimePlayed() };

  if (isNewWin) {
    window.GameLeaderboard.addPlayer(Object.assign({ successRate: stats.getSuccessRate(), timestamp: Date.now() }, run));
  }

  const finishedAt = JSON.parse(localStorage.getItem('currentRun')).completionTime;

  // Filled in by findPlace(): the board, where THIS run stands on it, and the player's best
  let shared = false, board = [], place = 1, best = run;

  async function findPlace() {
    const result = await window.GameLeaderboard.submitShared();
    if (result && result.rename) return askNewName();
    const sharedBoard = result && await window.GameLeaderboard.getSharedTop10();
    if (sharedBoard) {
      shared = true;
      board = sharedBoard;
      place = result.place;
      best = { name: name, totalAttempts: result.best_attempts, timePlayed: result.best_seconds };
      return;
    }
    board = window.GameLeaderboard.getTop10();
    best = board.find(e => e.name === name) || run;
    place = 1 + board.filter(e => e.name !== name && (e.totalAttempts < run.totalAttempts ||
      (e.totalAttempts === run.totalAttempts && e.timePlayed < run.timePlayed))).length;
  }

  // Never resolves: once the name is changed, the page starts over with it
  function askNewName() {
    return new Promise(() => {
      const dialog = openPopup(`
        <h2 class="dealer-title">That name is not going on my wall.</h2>
        <p class="dealer-message">You won, and your score is safe. But everybody reads this board, so pick a name you could say in front of your grandmother.</p>
        <form class="rename-form">
          <label for="newName">New nickname</label>
          <input id="newName" type="text" maxlength="30" autocomplete="off" required>
          <p class="rename-error" role="alert"></p>
          <div class="dealer-actions"><button type="submit" class="dealer-yes">Put this one up</button></div>
        </form>`);
      const input = dialog.querySelector('input');
      const error = dialog.querySelector('.rename-error');
      const button = dialog.querySelector('button');
      dialog.querySelector('form').addEventListener('submit', async event => {
        event.preventDefault();
        const newName = input.value.trim().replace(/\s+/g, ' ');
        if (!newName) return;
        button.disabled = true;
        error.textContent = '';
        try {
          if (await window.GameLeaderboard.rename(newName)) return location.reload();
          error.textContent = 'Also no. Try being nice, just this once.';
        } catch (problem) {
          error.textContent = 'The board is not answering. Try again in a moment.';
        }
        button.disabled = false;
        input.focus();
      });
    });
  }

  const isMine = entry => entry.name === best.name.trim() &&
    entry.totalAttempts === best.totalAttempts && entry.timePlayed === best.timePlayed;

  function formatTime(seconds) {
    const h = Math.floor(seconds / 3600), m = Math.floor(seconds / 60) % 60, s = seconds % 60;
    return (h ? h + 'h ' : '') + (h || m ? m + 'm ' : '') + s + 's';
  }

  function getVerdict() {
    if (lucky) return name + ', you had one guess out of fifty-two cards and you found it. Then you beat everything else. I had a whole speech of insults ready and I am throwing it away. Congratulations. You earned this one.';
    return getRoast() + ' Also, the card. One guess, and you pointed at the wrong one. I was there.';
  }

  function getRoast() {
    if (place > 10) return 'You won, ' + name + '. But does it really matter? ' + (place - 1) + ' people did it better, and not one of them is wondering who you are.';
    if (best.totalAttempts < run.totalAttempts) return 'You won again, ' + name + ', and you were worse at it. ' + best.totalAttempts + ' attempts last time. I did not think you could go backwards from there.';
    if (place === 1) return 'First place. I checked the numbers twice, ' + name + '. Nobody here has suffered more efficiently. Well played, and I will deny saying that.';
    if (place <= 3) return 'Top three, ' + name + '. I came here to insult you and I have nothing prepared. Take the compliment and leave quickly.';
    return 'Number ' + place + ', ' + name + '. A real place on a real board. I am almost proud, and I would like it to stop.';
  }

  function showName() {
    const title = byId('winName');
    title.setAttribute('aria-label', name);
    const longest = Math.max(...name.split(/\s+/).map(word => Array.from(word).length));
    title.style.setProperty('--name-size', Math.min(12, 78 / longest) + 'vw');
    let i = 0;
    name.split(/\s+/).filter(Boolean).forEach(word => {
      const wordEl = document.createElement('span');
      wordEl.className = 'win-word';
      wordEl.setAttribute('aria-hidden', 'true');
      Array.from(word).forEach(letter => {
        const el = document.createElement('span');
        el.className = 'win-letter';
        el.textContent = letter;
        el.style.setProperty('--i', i++);
        wordEl.appendChild(el);
      });
      title.appendChild(wordEl);
    });
  }

  function showStats() {
    byId('totalAttempts').textContent = run.totalAttempts;
    byId('timePlayed').textContent = formatTime(run.timePlayed);
    byId('successRate').textContent = stats.getSuccessRate() + '%';
    stats.CHALLENGES.forEach(challenge => {
      const row = byId('breakdown').insertRow();
      [challenge.name, stats.getAttempts(challenge.page), formatTime(stats.getChallengeTime(challenge.page))]
        .forEach(value => { row.insertCell().textContent = value; });
    });
  }

  // Their clock "breaks" every few seconds, then goes back to the real time
  function breakClock() {
    const clock = byId('timePlayed');
    const nonsense = ['99h 99m 99s', 'too long', '-4m 12s', '3 business days', '1 in 52', 'ask the card'];
    let turn = 0;
    setInterval(() => {
      clock.textContent = nonsense[turn++ % nonsense.length];
      clock.classList.add('glitching');
      setTimeout(() => {
        clock.textContent = formatTime(run.timePlayed);
        clock.classList.remove('glitching');
      }, 1100);
    }, 4000);
  }

  function showBoard() {
    board.forEach((entry, index) => {
      const li = document.createElement('li');
      if (isMine(entry)) li.className = 'you';
      const rank = document.createElement('span'), who = document.createElement('b'), score = document.createElement('span');
      rank.textContent = '#' + (index + 1);
      who.textContent = entry.name;
      score.textContent = entry.totalAttempts + ' attempts, ' + formatTime(entry.timePlayed);
      li.append(rank, who, score);
      byId('winBoard').appendChild(li);
    });
  }

  function dropSuits() {
    const suits = ['\u2660', '\u2665', '\u2663', '\u2666'];
    for (let i = 0; i < 44; i++) {
      const el = document.createElement('span');
      el.textContent = suits[i % 4] + '\uFE0E'; // drawn as text, never as an emoji
      if (i % 2) el.className = 'red';
      el.style.left = Math.random() * 100 + '%';
      el.style.setProperty('--size', 16 + Math.random() * 30 + 'px');
      el.style.setProperty('--time', 3 + Math.random() * 4 + 's');
      el.style.setProperty('--delay', Math.random() * 3 + 's');
      el.style.setProperty('--turn', Math.random() * 900 - 450 + 'deg');
      byId('winRain').appendChild(el);
    }
  }

  // ── The certificate: drawn here, so it can carry their name, score and date ──
  const INK = '#2b2118', GOLD = '#a8812f', PAPER = '#f8f1df';

  function loadLogo() {
    // Opened straight from a folder, browsers refuse to export a picture that uses another file
    if (location.protocol === 'file:') return Promise.resolve(null);
    return new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = 'assets/images/logo.png';
    });
  }

  // Fine crossing waves, like the edge of a banknote
  function drawBorder(c, W, H) {
    c.strokeStyle = GOLD;
    c.lineWidth = 1.2;
    for (let wave = 0; wave < 6; wave++) {
      const shift = wave * Math.PI / 3;
      const swing = t => Math.sin(t / 13 + shift) * 15;
      c.beginPath();
      for (let x = 60; x <= W - 60; x += 2) c.lineTo(x, 60 + swing(x - 60));
      for (let y = 60; y <= H - 60; y += 2) c.lineTo(W - 60 + swing(y - 60), y);
      for (let x = W - 60; x >= 60; x -= 2) c.lineTo(x, H - 60 + swing(x - 60));
      for (let y = H - 60; y >= 60; y -= 2) c.lineTo(60 + swing(y - 60), y);
      c.stroke();
    }
    c.lineWidth = 5;
    c.strokeRect(34, 34, W - 68, H - 68);
    c.lineWidth = 2;
    c.strokeRect(88, 88, W - 176, H - 176);
    // A small diamond over each corner
    [[60, 60], [W - 60, 60], [60, H - 60], [W - 60, H - 60]].forEach(([x, y]) => {
      c.save();
      c.translate(x, y);
      c.rotate(Math.PI / 4);
      c.fillStyle = '#17694a';
      c.fillRect(-23, -23, 46, 46);
      c.strokeRect(-23, -23, 46, 46);
      c.restore();
    });
  }

  // Gold seal with ribbons, and the site's logo pressed into the middle
  function drawSeal(c, x, y, logo) {
    c.save();
    c.translate(x, y);
    [[-1, '#9d1828'], [1, '#c8202f']].forEach(([side, color]) => {
      c.save();
      c.rotate(side * -0.3);
      c.fillStyle = color;
      c.beginPath();
      [[-34, 60], [34, 60], [34, 188], [0, 162], [-34, 188]].forEach(([px, py]) => c.lineTo(px, py));
      c.fill();
      c.restore();
    });

    const shine = c.createLinearGradient(-130, -130, 130, 130);
    [[0, '#fff0b5'], [0.35, '#d9ac45'], [0.6, '#f6dd8e'], [1, '#96691c']].forEach(stop => shine.addColorStop(...stop));
    c.shadowColor = 'rgba(0, 0, 0, 0.35)';
    c.shadowBlur = 14;
    c.shadowOffsetY = 7;
    c.fillStyle = shine;
    c.beginPath();
    for (let i = 0; i < 96; i++) {
      const radius = i % 2 ? 122 : 134, angle = i * Math.PI / 48;
      c.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    c.fill();
    c.shadowColor = 'transparent';

    c.strokeStyle = '#7d5a18';
    c.lineWidth = 2;
    [112, 82].forEach(radius => { c.beginPath(); c.arc(0, 0, radius, 0, Math.PI * 2); c.stroke(); });

    const words = 'SKILL ISSUE: THE GAME  \u2022  OFFICIALLY ' + (lucky ? 'IMPRESSED' : 'UNIMPRESSED') + '  \u2022  ';
    c.fillStyle = '#5a3f0d';
    c.font = '700 16px "Space Grotesk", sans-serif';
    Array.from(words).forEach((letter, i) => {
      c.save();
      c.rotate(i / words.length * Math.PI * 2);
      c.fillText(letter, 0, -91);
      c.restore();
    });

    c.fillStyle = '#10103c';
    c.beginPath();
    c.arc(0, 0, 78, 0, Math.PI * 2);
    c.fill();
    if (logo) {
      const scale = 205 / /* the picture has a wide empty edge */ Math.max(logo.width, logo.height);
      c.drawImage(logo, -logo.width * scale / 2, -logo.height * scale / 2, logo.width * scale, logo.height * scale);
    } else {
      c.fillStyle = '#fff1b8';
      c.font = '700 64px "Space Grotesk", sans-serif';
      c.fillText('SI', 0, 22);
    }
    c.restore();
  }

  async function drawCertificate() {
    const canvas = byId('certificate');
    const c = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height, MID = W / 2;
    const SERIF = '"Playfair Display", Georgia, serif', SCRIPT = '"Great Vibes", cursive', PLAIN = '"Space Grotesk", sans-serif';

    const [logo] = await Promise.all([loadLogo()].concat(
      ['700 40px ' + SERIF, '400 40px ' + SCRIPT, '500 40px ' + PLAIN, '700 40px ' + PLAIN]
        .map(font => document.fonts.load(font).catch(() => {}))));

    // Shrinks long names until they fit
    function text(value, x, y, weight, size, family, color, room) {
      c.fillStyle = color;
      do { c.font = weight + ' ' + size + 'px ' + family; size -= 2; } while (c.measureText(value).width > (room || 1240) && size > 14);
      c.fillText(value, x, y);
    }

    const paper = c.createRadialGradient(MID, H / 2, 100, MID, H / 2, W * 0.62);
    paper.addColorStop(0, '#fffaf0');
    paper.addColorStop(1, PAPER);
    c.fillStyle = paper;
    c.fillRect(0, 0, W, H);
    c.textAlign = 'center';
    drawBorder(c, W, H);

    text('SKILL ISSUE: THE GAME', MID, 178, 700, 26, PLAIN, GOLD);
    text(lucky ? 'Certificate of Genuine Achievement' : 'Certificate of Questionable Achievement', MID, 268, 700, 62, SERIF, INK);
    text(lucky ? 'This certifies, with real respect, that' : 'This certifies, with great reluctance, that', MID, 352, 500, 27, PLAIN, INK);
    // Script fonts have no letters for some alphabets, so those names use the serif instead
    const script = /^[\u0020-\u024F]+$/.test(name);
    text(name, MID, 482, 400, script ? 132 : 100, script ? SCRIPT : SERIF, '#17694a', 1160);
    c.strokeStyle = GOLD;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(MID - 420, 520);
    c.lineTo(MID + 420, 520);
    c.stroke();
    text(lucky ? 'has beaten all nine challenges, and found the one right card' : 'has survived eight challenges by luck and stubbornness, and', MID, 584, 500, 27, PLAIN, INK);
    text(lucky ? 'out of fifty-two on the only guess allowed.' : 'pointed at the wrong card in front of everyone.', MID, 622, 500, 27, PLAIN, INK);
    text(run.totalAttempts + ' attempts  \u2022  ' + formatTime(run.timePlayed) + (lucky ? '' : ' wasted'), MID, 698, 700, 44, SERIF, INK);
    text(place > 10 && lucky ? 'Rank #' + place : place > 10 ? 'Rank #' + place + '. Not in the top 10. It has been noted.' : 'Rank #' + place + (shared ? ' in the world' : ' on this device'), MID, 740, 500, 25, PLAIN, GOLD);

    drawSeal(c, MID, 905, logo);

    [[370, 'The Dealer', lucky ? 'Signed, gladly' : 'Signed, unwillingly', SCRIPT, 62], [W - 370, new Date(finishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), lucky ? 'Date of the miracle' : 'Date of the incident', SERIF, 34]]
      .forEach(([x, value, label, family, size]) => {
        text(value, x, 930, 400, size, family, INK, 330);
        c.beginPath();
        c.moveTo(x - 170, 952);
        c.lineTo(x + 170, 952);
        c.stroke();
        text(label, x, 986, 500, 21, PLAIN, INK);
      });
  }

  byId('downloadBtn').addEventListener('click', () => {
    byId('certificate').toBlob(blob => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'skill-issue-certificate.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
  });

  byId('shareBtn').addEventListener('click', event => shareRun(event.currentTarget));

  if (lucky) document.querySelectorAll('[data-lucky]').forEach(el => { el.textContent = el.dataset.lucky; });
  else breakClock();
  byId('verdictFace').innerHTML = DEALER_FACE;
  showName();
  showStats();
  dropSuits();

  findPlace().then(() => {
    byId('winRank').textContent = 'Rank #' + place;
    byId('winRank').classList.toggle('unranked', place > 10);
    byId('verdictText').textContent = getVerdict();
    byId('boardNote').textContent = shared ? 'The best runs from everyone who has played.' : 'The best runs on this device.';
    showBoard();
    return drawCertificate();
  }).then(() => { byId('downloadBtn').disabled = false; });
})();
