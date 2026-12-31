const AudioFX = (() => {
  let ctx = null;
  let muted = false;
  function ensureCtx() {
    if (muted) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, duration, type = "sine", delay = 0, gainPeak = 0.07) {
    const c = ensureCtx();
    if (!c) return;
    const start = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }
  function playThemeCue(theme) {
    if (theme === "anime") { tone(523.25, 0.14, "triangle", 0); tone(659.25, 0.14, "triangle", 0.09); tone(1046.5, 0.25, "sine", 0.18); }
    else if (theme === "cafe") { tone(392.0, 0.26, "sine", 0, 0.06); tone(493.88, 0.26, "sine", 0.08, 0.05); tone(587.33, 0.34, "triangle", 0.16, 0.05); }
    else if (theme === "marvel") { tone(220, 0.12, "sawtooth", 0, 0.05); tone(440, 0.22, "square", 0.1, 0.04); }
    else if (theme === "professional") { tone(440, 0.11, "sine", 0, 0.05); tone(554.37, 0.15, "sine", 0.08, 0.04); }
    else { tone(600, 0.09, "sine", 0, 0.05); }
  }
  function playEmergencyAlarm() {
    tone(880, 0.18, "sawtooth", 0, 0.09);
    tone(880, 0.18, "sawtooth", 0.24, 0.09);
    tone(1174.66, 0.28, "triangle", 0.48, 0.09);
  }
  function playRewardSong() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((n, i) => tone(n, 0.18, "triangle", i * 0.16, 0.07));
  }
  return {
    playThemeCue, playEmergencyAlarm, playRewardSong,
    setMuted(v) { muted = Boolean(v); },
    isMuted() { return muted; }
  };
})();
