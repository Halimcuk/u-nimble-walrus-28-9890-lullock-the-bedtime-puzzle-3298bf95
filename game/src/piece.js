// piece.js — the one slow puzzle piece, drawn in code.
// A soft lavender jigsaw piece with one tab and one hollow, turning
// once across a whole session, never in a hurry.

export function makeStars(seed) {
  let s = seed >>> 0 || 1;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: next(), y: next() * 0.62, r: 0.6 + next() * 1.5, tw: next() * Math.PI * 2 });
  }
  return stars;
}

function piecePath(ctx, size) {
  const h = size / 2;
  const tab = size * 0.22;
  ctx.beginPath();
  ctx.moveTo(-h, -h);
  ctx.lineTo(h * 0.15, -h);
  // A tab rising from the top edge.
  ctx.arc(h * 0.42, -h, tab * 0.62, Math.PI, 0);
  ctx.lineTo(h, -h);
  ctx.lineTo(h, h * 0.1);
  // A hollow scooped from the right edge.
  ctx.arc(h, h * 0.42, tab * 0.62, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(h, h);
  ctx.lineTo(-h, h);
  ctx.lineTo(-h, -h);
  ctx.closePath();
}

export function drawScene(ctx, w, h, state) {
  const t = state.time;
  ctx.clearRect(0, 0, w, h);

  // Stars, fading as the night deepens.
  const starAlpha = Math.max(0, 0.9 - state.progress * 0.75);
  for (const s of state.stars) {
    const twinkle = 0.65 + 0.35 * Math.sin(t * 0.4 + s.tw);
    ctx.globalAlpha = starAlpha * twinkle;
    ctx.fillStyle = "#f2edd9";
    ctx.beginPath();
    ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // A low moon, sinking a little as the session winds down.
  const moonX = w * 0.82;
  const moonY = h * 0.2 + state.progress * h * 0.12;
  const moonR = Math.min(w, h) * 0.075;
  const glow = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 3.2);
  glow.addColorStop(0, "rgba(242, 237, 217, 0.28)");
  glow.addColorStop(1, "rgba(242, 237, 217, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(moonX - moonR * 3.2, moonY - moonR * 3.2, moonR * 6.4, moonR * 6.4);
  ctx.fillStyle = "#f2edd9";
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(210, 200, 170, 0.5)";
  ctx.beginPath();
  ctx.arc(moonX - moonR * 0.3, moonY - moonR * 0.15, moonR * 0.16, 0, Math.PI * 2);
  ctx.arc(moonX + moonR * 0.25, moonY + moonR * 0.3, moonR * 0.11, 0, Math.PI * 2);
  ctx.fill();

  // The puzzle piece: one slow turn across the session, plus the
  // player's own gentle nudge, plus a soft bob that never hurries.
  const cx = w / 2;
  const cy = h * 0.56 + Math.sin(t * 0.25) * 6;
  const size = Math.min(w, h) * 0.42;
  const angle = state.progress * Math.PI * 2 + state.nudge;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.shadowColor = "rgba(201, 184, 232, 0.55)";
  ctx.shadowBlur = 46;
  const fill = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  fill.addColorStop(0, "#b7a6e0");
  fill.addColorStop(0.55, "#8f7cc4");
  fill.addColorStop(1, "#6d5aa8");
  piecePath(ctx, size);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(242, 237, 217, 0.65)";
  ctx.lineWidth = 2;
  ctx.stroke();
  // A quiet spiral etched into the piece, so the turn is easy to follow.
  ctx.strokeStyle = "rgba(242, 237, 217, 0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let a = 0; a <= Math.PI * 5; a += 0.15) {
    const r = (a / (Math.PI * 5)) * size * 0.3;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (a === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // A soft ring on the floor beneath the piece, marking its slow turn.
  ctx.strokeStyle = "rgba(201, 184, 232, 0.25)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy + size * 0.62, size * 0.62, size * 0.13, 0, 0, Math.PI * 2);
  ctx.stroke();
}
