/* ==========================================
   BACKGROUND MUSIC - original casino lounge jazz, played by the browser
   Walking bass, brushed drums, soft piano, and a vibraphone that makes up
   a new tune every time. When the player loses, a sad trombone and a kazoo
   take over. No audio files. Needs audio-system.js.
   ========================================== */
(function() {
  'use strict';

  const VOLUME = 0.9;
  const BEAT = 60 / 104;      // 104 beats a minute
  const BAR = BEAT * 4;
  const SWING = BEAT * 2 / 3; // off-beats land late, which is what makes it swing
  const BAR_KEY = 'musicBar'; // so the tune carries on from page to page

  // Each chord: bass note, steps up to its 3rd and 5th, and the piano notes (MIDI numbers)
  const Am = [45, 3, 7, [55, 60, 64, 67]];
  const Dm = [50, 3, 7, [53, 57, 60, 64]];
  const E7 = [40, 4, 7, [56, 62, 67]];
  const F = [41, 4, 7, [57, 60, 64, 67]];
  const Bdim = [47, 3, 6, [57, 62, 65]];
  const G7 = [43, 4, 7, [53, 59, 64]];
  const C = [48, 4, 7, [52, 55, 59, 62]];
  const SONG = [Am, Am, Dm, E7, Am, F, Bdim, E7, Dm, G7, C, F, Bdim, E7, Am, E7];

  // When the vibraphone plays within a bar, in beats. An empty bar is a rest.
  const off = SWING / BEAT;
  const PHRASES = [[], [], [0, off, 1, 2], [off, 1 + off, 2 + off], [0, 1 + off, 3], [1, 1 + off, 2, 2 + off, 3], [2 + off, 3, 3 + off], [0]];

  const pitch = midi => 440 * Math.pow(2, (midi - 69) / 12);
  const pick = list => list[Math.floor(Math.random() * list.length)];

  let noise = null;
  function getNoise(ctx) {
    if (noise) return noise;
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return noise;
  }

  // One note that starts quickly and fades out
  function note(ctx, out, midi, at, length, volume, wave) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.value = pitch(midi);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  // Brushes and cymbal are filtered noise
  function brush(ctx, out, at, length, volume, frequency) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = getNoise(ctx);
    filter.type = 'highpass';
    filter.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(gain).connect(out);
    source.start(at, Math.random() * 0.2, length);
  }

  let tune = 72; // where the vibraphone last was, so it moves in small steps

  function playLounge(ctx, out, index, at) {
    const [root, third, fifth, piano] = SONG[index % SONG.length];
    const next = SONG[(index + 1) % SONG.length][0];

    // Bass walks up the chord, then slides into the next one
    [root, root + third, root + fifth, next + pick([-1, 1])].forEach((midi, beat) => {
      note(ctx, out, midi, at + beat * BEAT, BEAT * 0.95, 0.2, 'triangle');
    });

    // Piano: one chord on the beat, one just after
    [[0, 1.4], [BEAT + SWING, 0.9]].forEach(([delay, length]) => {
      piano.forEach(midi => note(ctx, out, midi, at + delay, length, 0.035, 'triangle'));
    });

    // Ride cymbal "ting, ting-a-ting", with a brush on 2 and 4
    [0, BEAT, BEAT + SWING, 2 * BEAT, 3 * BEAT, 3 * BEAT + SWING].forEach(delay => brush(ctx, out, at + delay, 0.09, 0.022, 7000));
    [BEAT, 3 * BEAT].forEach(delay => brush(ctx, out, at + delay, 0.16, 0.04, 2200));

    // Vibraphone wanders through the notes of the chord
    const notes = piano.concat(piano.map(midi => midi + 12), piano.map(midi => midi + 24)).filter(midi => midi >= 67 && midi <= 86);
    pick(PHRASES).forEach(beat => {
      const near = notes.filter(midi => midi !== tune && Math.abs(midi - tune) <= 7);
      tune = pick(near.length ? near : notes);
      note(ctx, out, tune, at + beat * BEAT, 1.1, 0.055, 'sine');
      note(ctx, out, tune + 24, at + beat * BEAT, 0.25, 0.012, 'sine');
    });
  }

  // ── The loser tune: trombone, taunt, higher taunt, laughing kazoo ──
  const LOSER_BEAT = 0.6;

  // A brass or kazoo note: buzzy, opens with a "wah", and can wobble and sag
  function honk(ctx, out, midi, at, length, volume, sag) {
    const osc = ctx.createOscillator();
    const mouth = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(pitch(midi), at);
    if (sag) {
      osc.frequency.setValueAtTime(pitch(midi), at + length * 0.35);
      osc.frequency.linearRampToValueAtTime(pitch(midi - sag), at + length);
      const wobble = ctx.createOscillator();
      const depth = ctx.createGain();
      wobble.frequency.value = 6;
      depth.gain.value = pitch(midi) * 0.03;
      wobble.connect(depth).connect(osc.frequency);
      wobble.start(at);
      wobble.stop(at + length);
    }
    mouth.type = 'lowpass';
    mouth.Q.value = 4;
    mouth.frequency.setValueAtTime(350, at);
    mouth.frequency.linearRampToValueAtTime(1700, at + length * 0.3);
    mouth.frequency.linearRampToValueAtTime(400, at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.03);
    gain.gain.setValueAtTime(volume, at + length * 0.7);
    gain.gain.linearRampToValueAtTime(0.0001, at + length);
    osc.connect(mouth).connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  function oompah(ctx, out, bass, at) {
    [0, 1, 2, 3].forEach(beat => {
      note(ctx, out, bass + (beat === 2 ? -5 : 0), at + beat * LOSER_BEAT, 0.3, 0.16, 'triangle');
      [bass + 12, bass + 16, bass + 19].forEach(midi => note(ctx, out, midi, at + (beat + 0.5) * LOSER_BEAT, 0.14, 0.035, 'triangle'));
    });
  }

  function playLoser(ctx, out, index, at) {
    const part = index % 4;
    if (part === 0) {
      // Wah, wah, wah, waaaah
      [62, 61, 60].forEach((midi, i) => honk(ctx, out, midi, at + i * 0.48, 0.42, 0.15, 0));
      honk(ctx, out, 59, at + 1.44, 0.95, 0.16, 3);
    } else if (part === 3) {
      // Ha ha ha ha, all the way down
      oompah(ctx, out, 48, at);
      [79, 78, 77, 76, 75, 74, 73, 72].forEach((midi, i) => honk(ctx, out, midi, at + i * LOSER_BEAT / 2, 0.16, 0.09, 0));
    } else {
      // The playground "nyah nyah", then again a little higher
      const up = part === 2 ? 2 : 0;
      oompah(ctx, out, 48 + up, at);
      [[67, 0, 0.5], [67, 0.5, 0.5], [64, 1, 0.5], [69, 1.5, 0.5], [67, 2, 0.9], [64, 3, 0.9]].forEach(([midi, beat, length]) => {
        honk(ctx, out, midi + up, at + beat * LOSER_BEAT, length * LOSER_BEAT * 0.92, 0.1, 0);
      });
    }
  }

  const TUNES = {
    lounge: { bars: SONG.length, length: BAR, playBar: playLounge },
    loser: { bars: 4, length: LOSER_BEAT * 4, playBar: playLoser }
  };

  let volume = null, timer = null, current = null, nextBar = 0, nextAt = 0;
  let dealerTalking = false;

  // Losing the final game means the loser tune until they are back at the roulette table
  function lostFinalGame() {
    try {
      const run = JSON.parse(localStorage.getItem('currentRun'));
      return Boolean(run && run.lostFinal && !run.completionTime && run.unlocked < 8);
    } catch (error) {
      return false;
    }
  }

  const wantedTune = () => (dealerTalking || lostFinalGame() ? 'loser' : 'lounge');

  function queueBars() {
    const ctx = GlobalAudio.context;
    const tune = TUNES[current];
    // After a pause, pick up from now instead of rushing through what was missed
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
    while (nextAt < ctx.currentTime + 1.5) {
      tune.playBar(ctx, volume, nextBar, nextAt);
      nextBar = (nextBar + 1) % tune.bars;
      nextAt += tune.length;
      if (current === 'lounge') sessionStorage.setItem(BAR_KEY, nextBar);
    }
  }

  window.GameMusic = {
    TUNES: TUNES,
    playing: () => (timer ? current : null),

    start() {
      const ctx = GlobalAudio.context;
      if (timer || GlobalAudio.isMuted || document.hidden || !ctx || ctx.state !== 'running') return;
      current = wantedTune();
      const lounge = current === 'lounge';
      volume = ctx.createGain();
      volume.gain.setValueAtTime(0.0001, ctx.currentTime);
      volume.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + (lounge ? 1 : 0.02));
      volume.connect(ctx.destination);
      nextBar = lounge ? Number(sessionStorage.getItem(BAR_KEY)) || 0 : 0;
      nextAt = ctx.currentTime + 0.05;
      queueBars();
      timer = setInterval(queueBars, 400);
    },

    stop() {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
      const now = GlobalAudio.context.currentTime;
      const old = volume;
      old.gain.cancelScheduledValues(now);
      old.gain.setTargetAtTime(0, now, 0.03);
      setTimeout(() => old.disconnect(), 300);
    },

    // The dealer starts or stops talking after a loss
    mock(talking) {
      dealerTalking = talking;
      if (talking || current !== wantedTune()) this.stop();
      this.start();
    },

    // Step back for a moment so a win can be heard
    duck() {
      if (!timer || current !== 'lounge') return;
      const now = GlobalAudio.context.currentTime;
      volume.gain.cancelScheduledValues(now);
      volume.gain.setTargetAtTime(VOLUME * 0.35, now, 0.04);
      volume.gain.setTargetAtTime(VOLUME, now + 1.1, 0.4);
    }
  };

  // Quiet when the player looks at another tab or locks their phone
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) GameMusic.stop();
    else GameMusic.start();
  });

  // Try straight away. Browsers hold sound back until the first tap or key press on
  // the site, so when this is refused, audio-system.js starts it on that first tap.
  GlobalAudio.unlock();
})();
