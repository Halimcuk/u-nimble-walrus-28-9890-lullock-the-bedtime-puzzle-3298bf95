// breath.js — the short breathing cue that closes a session.
// One breath only: in, hold, out, then good night. The circle grows
// as the player breathes in and shrinks as they breathe out.

const STEPS = [
  { word: "Breathe in", line: "slowly, through your nose", seconds: 4, grow: true },
  { word: "Hold", line: "just a moment", seconds: 3, grow: false },
  { word: "Breathe out", line: "slowly, let it all go", seconds: 5, grow: false },
];

export function makeBreath(panel, circle, wordEl, lineEl, doneEl) {
  let timers = [];
  let running = false;

  function clearTimers() {
    for (const id of timers) clearTimeout(id);
    timers = [];
  }

  function show(step, index) {
    wordEl.textContent = step.word;
    lineEl.textContent = step.line;
    const from = step.grow ? 1 : 1.45;
    const to = step.grow ? 1.45 : 1;
    circle.style.transition = "none";
    circle.style.transform = "scale(" + from + ")";
    // Let the browser register the starting size before animating.
    requestAnimationFrame(() => {
      circle.style.transition = "transform " + step.seconds + "s ease-in-out";
      circle.style.transform = "scale(" + to + ")";
    });
    void index;
  }

  function start(onDone) {
    if (running) return;
    running = true;
    panel.classList.add("open");
    doneEl.textContent = "";
    let at = 0;
    STEPS.forEach((step, index) => {
      timers.push(setTimeout(() => show(step, index), at * 1000));
      at += step.seconds;
    });
    timers.push(setTimeout(() => {
      wordEl.textContent = "Good night";
      lineEl.textContent = "Lullock is done. Sleep well.";
      doneEl.textContent = "The piece has made its one slow turn.";
      circle.style.transition = "transform 3s ease-in-out";
      circle.style.transform = "scale(0.7)";
      circle.style.opacity = "0.45";
      running = false;
      if (onDone) onDone();
    }, at * 1000));
  }

  function reset() {
    clearTimers();
    running = false;
    panel.classList.remove("open");
    circle.style.transition = "none";
    circle.style.transform = "scale(1)";
    circle.style.opacity = "1";
  }

  function isRunning() {
    return running;
  }

  return { start, reset, isRunning };
}
