// main.js — Lullock's session: one slow turn, a gradual dimming,
// a gradual quieting, and a short breathing cue at the end.
// No score, no timer, no fail state, no fast action.

import { drawScene, makeStars } from "./piece.js";
import { makeSound } from "./sound.js";
import { makeBreath } from "./breath.js";

// One session lasts a minute and a half: long enough to unwind,
// short enough to finish before sleep. The turn, the dim and the
// quiet all move with the same slow progress, so nothing ever jumps.
const SESSION_SECONDS = 90;
const DIM_END = 0.62;

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot") || "";
const seed = Number(params.get("seed") || "7") || 7;

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const dimEl = document.getElementById("dim");
const beginPanel = document.getElementById("begin-panel");
const beginButton = document.getElementById("begin");
const hintEl = document.getElementById("hint");
const soundNote = document.getElementById("sound-note");
const breathPanel = document.getElementById("breath-panel");
const breathCircle = document.getElementById("breath-circle");
const breathWord = document.getElementById("breath-word");
const breathLine = document.getElementById("breath-line");
const breathDone = document.getElementById("breath-done");
const againButton = document.getElementById("again");

const sound = makeSound();
const breath = makeBreath(breathPanel, breathCircle, breathWord, breathLine, breathDone);

const state = {
  stars: makeStars(seed),
  progress: 0,
  nudge: 0,
  time: 0,
  begun: false,
  finished: false,
  frozen: false,
  dragging: false,
  lastX: 0,
};

function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  render();
}

function render() {
  drawScene(ctx, window.innerWidth, window.innerHeight, state);
  // The dim follows progress exactly: smooth, never a jump.
  dimEl.style.opacity = String(state.progress * DIM_END);
  // The sound bars shrink as the hum quiets.
  const bars = soundNote.querySelectorAll("i");
  const shrink = 1 - state.progress * 0.7;
  bars.forEach((bar, i) => {
    bar.style.transform = "scaleY(" + (shrink * (1 - i * 0.12)) + ")";
  });
}

let lastStamp = 0;
function tick(stamp) {
  if (state.frozen) return;
  if (!lastStamp) lastStamp = stamp;
  const dt = Math.min(0.1, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  state.time += dt;
  if (state.begun && !state.finished) {
    state.progress = Math.min(1, state.progress + dt / SESSION_SECONDS);
    sound.setProgress(state.progress);
    if (state.progress >= 1) {
      state.finished = true;
      hintEl.textContent = "That was the whole session. Breathe with the circle.";
      breath.start(() => {
        sound.stop();
      });
    }
  }
  render();
  requestAnimationFrame(tick);
}

function begin() {
  if (state.begun) return;
  state.begun = true;
  beginPanel.style.display = "none";
  hintEl.textContent = "Drag the piece, gently, or just watch it turn.";
  sound.start();
  sound.setProgress(0);
}

beginButton.addEventListener("click", begin);

againButton.addEventListener("click", () => {
  breath.reset();
  state.progress = 0;
  state.nudge = 0;
  state.begun = false;
  state.finished = false;
  beginPanel.style.display = "flex";
  hintEl.textContent = "One slow turn. The room dims as you go.";
  sound.stop();
  render();
});

// A drag nudges the piece a little, in the direction of the drag.
// It never spins the piece: the nudge is capped and eases back,
// so the player's touch stays as unhurried as the turn itself.
canvas.addEventListener("pointerdown", (event) => {
  state.dragging = true;
  state.lastX = event.clientX;
  canvas.classList.add("dragging");
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (!state.dragging) return;
  const dx = event.clientX - state.lastX;
  state.lastX = event.clientX;
  state.nudge = Math.max(-0.6, Math.min(0.6, state.nudge + dx * 0.0012));
});

function endDrag() {
  state.dragging = false;
  canvas.classList.remove("dragging");
}
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

// The nudge drifts back to nothing, so the piece always returns
// to its own slow turn.
setInterval(() => {
  if (!state.dragging) state.nudge *= 0.995;
}, 50);

window.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key === "Enter") {
    if (!state.begun) {
      event.preventDefault();
      begin();
    }
  }
  if (event.key === "ArrowLeft") state.nudge = Math.max(-0.6, state.nudge - 0.05);
  if (event.key === "ArrowRight") state.nudge = Math.min(0.6, state.nudge + 0.05);
  if (event.key.toLowerCase() === "m") {
    sound.setMuted(!sound.isMuted());
  }
});

soundNote.addEventListener("click", () => {
  sound.setMuted(!sound.isMuted());
  soundNote.style.opacity = sound.isMuted() ? "0.3" : "0.75";
});

// Fixed shots for screenshots: a still frame of each part of the night.
function applyShot() {
  if (shot === "start") {
    state.progress = 0;
    state.begun = false;
  } else if (shot === "play") {
    state.progress = 0.55;
    state.begun = true;
    beginPanel.style.display = "none";
    hintEl.textContent = "Drag the piece, gently, or just watch it turn.";
    sound.setProgress(0.55);
  } else if (shot === "end") {
    state.progress = 1;
    state.begun = true;
    state.finished = true;
    beginPanel.style.display = "none";
    hintEl.textContent = "That was the whole session. Breathe with the circle.";
    breathPanel.classList.add("open");
    breathWord.textContent = "Breathe in";
    breathLine.textContent = "slowly, through your nose";
    breathCircle.style.transform = "scale(1.45)";
  } else {
    return;
  }
  state.frozen = true;
  render();
}

window.addEventListener("resize", resize);
resize();
applyShot();
if (!state.frozen) requestAnimationFrame(tick);
