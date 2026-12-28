/* Hiệu ứng âm thanh tổng hợp bằng Web Audio API (không cần tải file MP3 ngoài) */
window.LiXiAudio = (function () {
  let ctx = null;
  let muted = false;

  // Âm giai ngũ cung Việt Nam / Tết (D major pentatonic)
  const PENTATONIC = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setMuted(val) {
    muted = Boolean(val);
  }

  function isMuted() {
    return muted;
  }

  function tone(freq, start, duration, type = 'triangle', gainPeak = 0.08, endFreq = null) {
    const c = ensureContext();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + start);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, c.currentTime + start + duration);
    }
    gain.gain.setValueAtTime(0.0001, c.currentTime + start);
    gain.gain.linearRampToValueAtTime(gainPeak, c.currentTime + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime + start);
    osc.stop(c.currentTime + start + duration + 0.02);
  }

  function playNoiseBurst(start, duration, filterFreq, gainPeak = 0.05) {
    const c = ensureContext();
    if (!c) return;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.1;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, c.currentTime + start);
    gain.gain.linearRampToValueAtTime(gainPeak, c.currentTime + start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(c.currentTime + start);
  }

  function playTick(step = 0) {
    const f = PENTATONIC[step % PENTATONIC.length];
    tone(f, 0, 0.075, 'sine', 0.045);
  }

  function playShuffle() {
    for (let i = 0; i < 4; i++) {
      playNoiseBurst(i * 0.07, 0.09, 1400 + i * 260, 0.035);
    }
    tone(523.25, 0.02, 0.14, 'triangle', 0.04, 659.25);
  }

  function playEnvelopeOpen() {
    // Tiếng giấy sột soạt & niêm sáp bật nhẹ
    playNoiseBurst(0, 0.16, 1700, 0.055);
    tone(420, 0.04, 0.08, 'sine', 0.06, 680);
  }

  function playReveal(tier) {
    // tier: 'normal' | 'medium' | 'jackpot'
    if (tier === 'jackpot') {
      const notes = [587.33, 739.99, 880, 1174.66, 987.77, 1174.66, 1479.98];
      notes.forEach((n, idx) => {
        const t = idx * 0.085;
        tone(n, t, idx === notes.length - 1 ? 0.65 : 0.28, 'triangle', 0.09);
        tone(n * 2, t, 0.22, 'sine', 0.025);
      });
      // Pháo hoa nhỏ nhẹ xa xa
      playNoiseBurst(0.18, 0.18, 2800, 0.03);
      playNoiseBurst(0.45, 0.24, 2200, 0.035);
    } else if (tier === 'medium') {
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((n, idx) => {
        tone(n, idx * 0.09, 0.34, 'triangle', 0.075);
      });
    } else {
      const notes = [587.33, 659.25, 880];
      notes.forEach((n, idx) => {
        tone(n, idx * 0.085, 0.26, 'sine', 0.065);
      });
    }
  }

  return {
    setMuted,
    isMuted,
    playTick,
    playShuffle,
    playEnvelopeOpen,
    playReveal,
  };
})();
