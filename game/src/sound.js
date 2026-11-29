// sound.js — a soft, original hum made with the Web Audio API.
// No audio files: two low sine voices and a slow swell, all of it
// fading gently as the session winds down. Nothing is ever loud.

export function makeSound() {
  let audio = null;
  let master = null;
  let voices = [];
  let started = false;
  let muted = false;

  function start() {
    if (started) return;
    started = true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio = new AC();
      master = audio.createGain();
      master.gain.value = 0;
      master.connect(audio.destination);
      // Two low voices a fifth apart, plus a third one an octave up,
      // very quiet, so the hum feels round rather than thin.
      const freqs = [96, 144.5, 192];
      const levels = [0.5, 0.3, 0.12];
      voices = freqs.map((freq, i) => {
        const osc = audio.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        const g = audio.createGain();
        g.gain.value = levels[i];
        // A slow swell on each voice, out of step with the others.
        const lfo = audio.createOscillator();
        lfo.type = "sine";
        lfo.frequency.value = 0.05 + i * 0.023;
        const lfoGain = audio.createGain();
        lfoGain.gain.value = levels[i] * 0.35;
        lfo.connect(lfoGain);
        lfoGain.connect(g.gain);
        osc.connect(g);
        g.connect(master);
        osc.start();
        lfo.start();
        return { osc, lfo };
      });
      master.gain.linearRampToValueAtTime(0.32, audio.currentTime + 3);
    } catch (err) {
      audio = null;
    }
  }

  // The hum quiets gradually with the session: progress 0 is the
  // full soft volume, progress 1 is barely a whisper.
  function setProgress(progress) {
    if (!audio || !master) return;
    const level = muted ? 0 : 0.32 + (0.03 - 0.32) * progress;
    master.gain.setTargetAtTime(Math.max(0, level), audio.currentTime, 1.5);
  }

  function setMuted(value) {
    muted = value;
    if (audio && master) {
      master.gain.setTargetAtTime(value ? 0 : 0.2, audio.currentTime, 0.8);
    }
  }

  function isMuted() {
    return muted;
  }

  function stop() {
    if (!audio) return;
    try {
      master.gain.setTargetAtTime(0, audio.currentTime, 1.2);
      const stopAt = audio.currentTime + 4;
      for (const v of voices) {
        v.osc.stop(stopAt);
        v.lfo.stop(stopAt);
      }
      audio.close();
    } catch (err) {
      /* the hum is already gone */
    }
    audio = null;
    voices = [];
    started = false;
  }

  return { start, setProgress, setMuted, isMuted, stop };
}
