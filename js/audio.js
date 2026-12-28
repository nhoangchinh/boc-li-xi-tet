/* Âm thanh tổng hợp Web Audio API: Nhạc Xuân (Đàn tranh + Sáo trúc + Phách Tết) & Hiệu ứng mở bao sống động */
window.LiXiAudio = (function () {
  let ctx = null;
  let masterGain = null;
  let sfxGain = null;
  let musicGain = null;
  let reverbSend = null;
  let muted = false;
  let musicEnabled = true;
  let musicPlaying = false;
  let loopTimer = null;
  let stepIndex = 0;
  let nextStepTime = 0;
  let silentAudioEl = null;
  let unlockedBufferPlayed = false;
  let stateChangeCb = null;
  let isNotifying = false;

  // WAV im lặng 0.1s chuẩn PCM để kích hoạt kênh media "playback" trên iOS cũ (bỏ qua công tắc gạt im lặng)
  const SILENT_WAV_URI =
    'data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

  function notifyState() {
    if (isNotifying || typeof stateChangeCb !== 'function') return;
    isNotifying = true;
    try {
      stateChangeCb();
    } finally {
      isNotifying = false;
    }
  }

  function enablePlaybackAudioSession() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch (e) {}
    try {
      if (!silentAudioEl) {
        silentAudioEl = new Audio(SILENT_WAV_URI);
        silentAudioEl.loop = true;
        silentAudioEl.playsInline = true;
        silentAudioEl.setAttribute('playsinline', '');
        silentAudioEl.setAttribute('webkit-playsinline', '');
        silentAudioEl.volume = 0.01;
      }
      if (!muted && silentAudioEl.paused) {
        const p = silentAudioEl.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (e) {}
  }

  function pauseSilentSession() {
    try {
      if (silentAudioEl && !silentAudioEl.paused) {
        silentAudioEl.pause();
      }
    } catch (e) {}
  }

  // Tần số nốt nhạc ngũ cung Rê trưởng (D Major Pentatonic — tươi vui, đúng chất Xuân)
  const N = {
    D3: 146.83, E3: 164.81, Fs3: 185.0, A3: 220.0, B3: 246.94,
    D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
    D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
    D6: 1174.66, E6: 1318.51, Fs6: 1479.98, A6: 1760.0,
  };
  const PENTATONIC = [N.D5, N.E5, N.Fs5, N.A5, N.B5, N.D6];

  // Giai điệu Nhạc Xuân vui tươi (64 bước = 16 ô nhịp 4/4, mỗi bước = 1 nốt móc đơn ~ 0.24s ~ 125 BPM)
  const LEAD_MELODY = [
    // Đoạn A1 — rộn ràng khai xuân
    N.D5, 0, N.E5, N.Fs5,   N.A5, 0, N.A5, N.Fs5,   N.B5, 0, N.A5, N.Fs5,   N.E5, 0, 0, 0,
    N.D5, 0, N.Fs5, N.A5,   N.B5, 0, N.D6, 0,       N.A5, 0, N.Fs5, N.E5,   N.D5, 0, 0, 0,
    // Đoạn A2 — ngân cao phấn khởi
    N.Fs5, 0, N.A5, N.B5,   N.D6, 0, N.D6, 0,       N.B5, 0, N.D6, N.E6,    N.D6, 0, 0, 0,
    N.A5, 0, N.B5, N.A5,    N.Fs5, 0, N.E5, N.D5,   N.E5, 0, N.Fs5, N.E5,   N.D5, 0, 0, 0,
  ];

  // Nền đàn tranh rải hợp âm ngũ cung mỗi ô nhịp (4 ô lặp ấm áp)
  const BASS_ROOTS = [
    N.D3, N.D3, N.B3, N.A3,
    N.D3, N.B3, N.A3, N.D3,
    N.Fs3, N.B3, N.E3, N.A3,
    N.A3, N.D3, N.A3, N.D3,
  ];

  const ARP_PATTERNS = [
    [N.D4, N.Fs4, N.A4, N.D5],
    [N.D4, N.A4, N.D5, N.Fs5],
    [N.B3, N.D4, N.Fs4, N.B4],
    [N.A3, N.E4, N.A4, N.D5],
  ];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      // Compressor giúp âm lượng dày, rõ nét mà không rè trên loa điện thoại/laptop
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.14;

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.92;

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.95;

      musicGain = ctx.createGain();
      musicGain.gain.value = 0.44;

      // Vang nhẹ không gian kiểu tiếng chuông / đàn tranh (feedback delay filter)
      reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.24;
      const delay = ctx.createDelay(0.6);
      delay.delayTime.value = 0.23;
      const fb = ctx.createGain();
      fb.gain.value = 0.28;
      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 2600;

      reverbSend.connect(delay);
      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      damp.connect(masterGain);

      sfxGain.connect(masterGain);
      sfxGain.connect(reverbSend);
      musicGain.connect(masterGain);
      musicGain.connect(reverbSend);

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      ctx.addEventListener('statechange', () => {
        if (ctx && ctx.state === 'running' && musicEnabled && !muted && musicPlaying) {
          if (nextStepTime < ctx.currentTime - 0.08) {
            nextStepTime = ctx.currentTime + 0.05;
          }
        }
        notifyState();
      });
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      ctx.resume().then(notifyState).catch(() => {});
    }
    return ctx;
  }

  // Mở khóa phần cứng âm thanh trên iOS Safari / Android WebView (phải gọi trực tiếp trong touchstart/touchend/click)
  function unlockSync() {
    enablePlaybackAudioSession();
    const c = ensureContext();
    if (!c) return null;
    if (!unlockedBufferPlayed) {
      try {
        const buf = c.createBuffer(1, 1, 22050);
        const src = c.createBufferSource();
        src.buffer = buf;
        src.connect(c.destination);
        src.start(0);
        unlockedBufferPlayed = true;
      } catch (e) {}
    }
    if (c.state === 'suspended' || c.state === 'interrupted') {
      c.resume().then(notifyState).catch(() => {});
    }
    return c;
  }

  function isAudioRunning() {
    return Boolean(ctx && ctx.state === 'running');
  }

  function onStateChange(cb) {
    stateChangeCb = cb;
  }

  function applyMasterGain() {
    if (!masterGain || !ctx) return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.92, now, 0.04);
  }

  function duckMusic(durationSec = 1.6) {
    if (!musicGain || !ctx || !musicPlaying) return;
    const now = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setTargetAtTime(0.11, now, 0.05);
    musicGain.gain.setTargetAtTime(0.44, now + durationSec, 0.35);
  }

  // Tiếng gảy đàn tranh (sáng, ngân thanh thoát)
  function playZither(freq, startTime, duration = 0.55, peak = 0.14, dest = musicGain) {
    const c = ctx;
    if (!c || !dest) return;
    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 6, 6200), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 520), startTime + duration);

    const g2 = c.createGain();
    g2.gain.value = 0.35;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }

  // Tiếng sáo trúc (ấm áp, có rung nhẹ vibrato)
  function playFlute(freq, startTime, duration = 0.42, peak = 0.12) {
    const c = ctx;
    if (!c || !musicGain) return;
    const osc = c.createOscillator();
    const overtone = c.createOscillator();
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    const gain = c.createGain();
    const overGain = c.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);
    overGain.gain.value = 0.09;

    lfo.frequency.value = 5.4;
    lfoGain.gain.value = freq * 0.009;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.04);
    gain.gain.setValueAtTime(peak * 0.88, startTime + Math.max(0.06, duration - 0.08));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(musicGain);

    osc.start(startTime);
    overtone.start(startTime);
    lfo.start(startTime);
    osc.stop(startTime + duration + 0.04);
    overtone.stop(startTime + duration + 0.04);
    lfo.stop(startTime + duration + 0.04);
  }

  // Tiếng mõ/phách gỗ giữ nhịp Tết vui tươi
  function playWoodblock(startTime, freq = 760, peak = 0.065) {
    const c = ctx;
    if (!c || !musicGain) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, startTime + 0.055);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.065);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(startTime);
    osc.stop(startTime + 0.08);
  }

  // Tiếng trống hội nhẹ
  function playDrum(startTime, peak = 0.14, dest = musicGain) {
    const c = ctx;
    if (!c || !dest) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(128, startTime);
    osc.frequency.exponentialRampToValueAtTime(52, startTime + 0.18);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + 0.24);
  }

  function playNoiseBurst(startOffset, duration, filterFreq, gainPeak = 0.12, q = 1.0, filterType = 'bandpass') {
    const c = ensureContext();
    if (!c || !sfxGain || muted) return;
    const bufferSize = Math.max(128, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;
    filter.Q.value = q;
    const gain = c.createGain();
    const t = c.currentTime + startOffset;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gainPeak, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxGain);
    src.start(t);
  }

  function toneSfx(freq, startOffset, duration, type = 'triangle', peak = 0.18, endFreq = null) {
    const c = ensureContext();
    if (!c || !sfxGain || muted) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    const t = c.currentTime + startOffset;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.04);
  }

  // === Bộ lặp nhạc xuân ===
  const STEP_SEC = 0.24; // ~125 BPM móc đơn

  function scheduleMusicAhead() {
    if (!musicPlaying || !ctx || ctx.state !== 'running') return;
    // Tránh dồn 40 nốt cùng lúc khi điện thoại vừa quay lại từ nền/chuyển tab
    if (nextStepTime < ctx.currentTime - 0.1) {
      nextStepTime = ctx.currentTime + 0.05;
    }
    const lookAhead = 0.35;
    while (nextStepTime < ctx.currentTime + lookAhead) {
      const idx = stepIndex % LEAD_MELODY.length;
      const bar = Math.floor(idx / 4);
      const beatInBar = idx % 4;

      // Giai điệu sáo trúc + đàn tranh đánh đôi
      const lead = LEAD_MELODY[idx];
      if (lead > 0) {
        // Kéo dài nốt nếu các bước kế là nghỉ
        let holdSteps = 1;
        while (holdSteps < 4 && LEAD_MELODY[(idx + holdSteps) % LEAD_MELODY.length] === 0) {
          holdSteps += 1;
        }
        playFlute(lead, nextStepTime, holdSteps * STEP_SEC * 0.92, 0.105);
        playZither(lead, nextStepTime, Math.min(0.85, holdSteps * STEP_SEC * 1.1), 0.10, musicGain);
      }

      // Đàn tranh đệm rải
      const pattern = ARP_PATTERNS[bar % ARP_PATTERNS.length];
      playZither(pattern[beatInBar], nextStepTime, 0.42, beatInBar === 0 ? 0.095 : 0.055, musicGain);

      // Bass & trống giữ nhịp phách đầu ô nhịp
      if (beatInBar === 0) {
        playZither(BASS_ROOTS[bar % BASS_ROOTS.length], nextStepTime, 0.78, 0.13, musicGain);
        playDrum(nextStepTime, bar % 4 === 0 ? 0.16 : 0.10, musicGain);
        // Cú phách nhấn nhẹ đầu mỗi đoạn 4 ô
        if (bar % 4 === 0) {
          playWoodblock(nextStepTime, 920, 0.055);
        }
      } else if (beatInBar === 2) {
        playWoodblock(nextStepTime, 740, 0.05);
      } else if (beatInBar === 3 && bar % 2 === 1) {
        playWoodblock(nextStepTime, 820, 0.04);
      }

      nextStepTime += STEP_SEC;
      stepIndex += 1;
    }
  }

  function startMusic() {
    musicEnabled = true;
    const c = unlockSync();
    if (!c) return false;
    applyMasterGain();
    if (musicPlaying) {
      notifyState();
      return true;
    }
    musicPlaying = true;
    nextStepTime = c.currentTime + 0.06;
    scheduleMusicAhead();
    if (loopTimer) clearInterval(loopTimer);
    loopTimer = setInterval(scheduleMusicAhead, 110);
    notifyState();
    return true;
  }

  function stopMusic(silent = false) {
    musicPlaying = false;
    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
    if (!silent) notifyState();
  }

  function toggleMusic() {
    if (musicPlaying && isAudioRunning()) {
      musicEnabled = false;
      stopMusic();
      pauseSilentSession();
      return false;
    }
    if (muted) {
      muted = false;
      applyMasterGain();
    }
    startMusic();
    return true;
  }

  function setMusicEnabledFlag(val) {
    musicEnabled = Boolean(val);
    if (!musicEnabled) {
      stopMusic(true);
      pauseSilentSession();
    }
  }

  function isMusicPlaying() {
    return musicPlaying;
  }

  function isMusicEnabled() {
    return musicEnabled;
  }

  // Mở khóa AudioContext ở thao tác chạm đầu tiên & tự phát nhạc xuân nhẹ nhàng nếu chưa tắt
  function unlockAndMaybeStartMusic() {
    if (muted) return;
    const c = unlockSync();
    if (!c) return;
    applyMasterGain();
    if (musicEnabled && !muted && !musicPlaying) {
      startMusic();
    } else if (musicPlaying && nextStepTime < c.currentTime - 0.1) {
      nextStepTime = c.currentTime + 0.05;
    }
  }

  function setMuted(val) {
    muted = Boolean(val);
    applyMasterGain();
    if (muted) {
      stopMusic(true);
      pauseSilentSession();
    }
  }

  // Tự nối lại âm thanh khi người dùng chuyển ứng dụng rồi quay lại trên điện thoại
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.visibilityState === 'visible' && !muted) {
        if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
          ctx.resume().catch(() => {});
        }
        if (musicPlaying) {
          nextStepTime = ctx.currentTime + 0.06;
        }
      }
    });
  }

  function isMuted() {
    return muted;
  }

  // === Hiệu ứng âm thanh (SFX) rõ nét, sôi động ===
  function playTick(step = 0) {
    const f = PENTATONIC[step % PENTATONIC.length];
    toneSfx(f, 0, 0.09, 'triangle', 0.14);
  }

  function playShuffle() {
    for (let i = 0; i < 6; i++) {
      playNoiseBurst(i * 0.06, 0.09, 1300 + i * 280, 0.13);
    }
    toneSfx(N.D5, 0.05, 0.16, 'triangle', 0.13, N.A5);
    toneSfx(N.Fs5, 0.14, 0.22, 'triangle', 0.12, N.D6);
  }

  function playEnvelopeShake() {
    duckMusic(1.8);
    // Hồi hộp: nhịp trống + lắc giấy tăng dần
    for (let i = 0; i < 4; i++) {
      const t = i * 0.09;
      playNoiseBurst(t, 0.06, 1500 + i * 300, 0.10 + i * 0.02);
      const c = ensureContext();
      if (c && sfxGain && !muted) {
        playDrum(c.currentTime + t, 0.14 + i * 0.03, sfxGain);
      }
    }
  }

  function playSealBreak() {
    // Tiếng bật niêm sáp & xé bao lì xì + tia sáng lấp lánh
    playNoiseBurst(0, 0.20, 2100, 0.22, 0.8);
    toneSfx(320, 0, 0.11, 'sine', 0.24, 920);
    toneSfx(N.A5, 0.05, 0.28, 'sine', 0.16, N.D6);
    toneSfx(N.E6, 0.08, 0.30, 'triangle', 0.12, N.A6);
  }

  function playCountTick(progress) {
    const idx = Math.min(PENTATONIC.length - 1, Math.floor(progress * PENTATONIC.length));
    const f = PENTATONIC[idx] * (0.98 + progress * 0.16);
    toneSfx(f, 0, 0.055, 'sine', 0.085);
  }

  function playFireworkPop(offset = 0) {
    // Pháo hoa bắn lên rồi nổ giòn nhẹ xa xa
    toneSfx(240, offset, 0.14, 'sine', 0.09, 980);
    playNoiseBurst(offset + 0.12, 0.26, 2600, 0.18, 0.7, 'lowpass');
    playNoiseBurst(offset + 0.16, 0.34, 4200, 0.11, 1.4, 'highpass');
  }

  function playReveal(tier) {
    const c = ensureContext();
    if (!c || !sfxGain || muted) return;
    duckMusic(tier === 'jackpot' ? 2.5 : 1.7);

    if (tier === 'jackpot') {
      // Tiếng chiêng/chuông khai xuân + đàn tranh vuốt dây + 3 tràng pháo hoa
      const run = [N.D5, N.E5, N.Fs5, N.A5, N.B5, N.D6, N.Fs6];
      run.forEach((n, i) => {
        playZither(n, c.currentTime + i * 0.055, 0.85, 0.19, sfxGain);
      });
      toneSfx(N.D4, 0, 1.1, 'triangle', 0.22);
      toneSfx(N.A4, 0.04, 1.0, 'triangle', 0.18);
      toneSfx(N.D5, 0.08, 1.2, 'sine', 0.20);
      playFireworkPop(0.05);
      playFireworkPop(0.45);
      playFireworkPop(0.88);
    } else if (tier === 'medium') {
      const run = [N.D5, N.Fs5, N.A5, N.D6];
      run.forEach((n, i) => {
        playZither(n, c.currentTime + i * 0.075, 0.65, 0.18, sfxGain);
      });
      toneSfx(N.D5, 0.05, 0.55, 'triangle', 0.16);
      playFireworkPop(0.18);
    } else {
      const run = [N.D5, N.E5, N.A5, N.D6];
      run.forEach((n, i) => {
        playZither(n, c.currentTime + i * 0.08, 0.52, 0.15, sfxGain);
      });
    }
  }

  return {
    setMuted,
    isMuted,
    startMusic,
    stopMusic,
    toggleMusic,
    setMusicEnabledFlag,
    isMusicPlaying,
    isMusicEnabled,
    isAudioRunning,
    onStateChange,
    unlockSync,
    unlockAndMaybeStartMusic,
    playTick,
    playShuffle,
    playEnvelopeShake,
    playSealBreak,
    playCountTick,
    playFireworkPop,
    playReveal,
  };
})();
