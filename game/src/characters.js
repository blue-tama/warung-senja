// characters.js — draws the three beings of the warung by silhouette and colour, so
// each reads at a glance: Raka in blue with a cap, Mbok Darmi in maroon kebaya with
// a sanggul bun, and Si Oren the ginger cat. Walk cycles are two-frame leg swings.

/** Raka, the young traveller: blue shirt, dark trousers, brown cap, walking frame. */
export function drawRaka(ctx, x, y, dir, walking, frame) {
  const step = walking ? Math.sin(frame * 10) * 7 : 0;
  const flip = dir < 0 ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  // Shadow on the dirt.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs: two dark trouser legs swinging opposite ways.
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + step, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(5, -34);
  ctx.lineTo(5 - step, 0);
  ctx.stroke();
  // Blue shirt body.
  ctx.fillStyle = '#2f6fb2';
  ctx.beginPath();
  ctx.roundRect(-14, -66, 28, 36, 8);
  ctx.fill();
  // Arms: one swinging, one resting by the side.
  ctx.strokeStyle = '#2f6fb2';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-12, -60);
  ctx.lineTo(-18, -38 - step);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -60);
  ctx.lineTo(17, -38 + step);
  ctx.stroke();
  // Head: warm skin, then the brown cap with a brim.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -78, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d4520';
  ctx.beginPath();
  ctx.arc(0, -80, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -82, 26, 5);
  ctx.fillStyle = '#6d4520';
  ctx.fillRect(8, -80, 12, 4);
  // A small satchel strap across the chest.
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -64);
  ctx.lineTo(12, -40);
  ctx.stroke();
  ctx.restore();
}

/** Mbok Darmi behind the counter: maroon kebaya, batik sarong, sanggul bun, apron. */
export function drawMbok(ctx, x, y, time, talking) {
  // Shadow behind the counter edge.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Batik sarong, visible below the counter plank.
  ctx.fillStyle = '#7a4a6e';
  ctx.beginPath();
  ctx.roundRect(x - 24, y - 8, 48, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#e8d8a0';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x - 14 + i * 14, y + 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Maroon kebaya torso with a cream collar.
  ctx.fillStyle = '#8a2f45';
  ctx.beginPath();
  ctx.roundRect(x - 22, y - 62, 44, 58, 10);
  ctx.fill();
  ctx.fillStyle = '#f2e6c8';
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 62);
  ctx.lineTo(x + 10, y - 62);
  ctx.lineTo(x, y - 48);
  ctx.closePath();
  ctx.fill();
  // Arms resting on the counter, hands folded.
  ctx.strokeStyle = '#8a2f45';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 52);
  ctx.lineTo(x - 8, y - 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 20, y - 52);
  ctx.lineTo(x + 8, y - 26);
  ctx.stroke();
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(x - 6, y - 25, 6, 0, Math.PI * 2);
  ctx.arc(x + 6, y - 25, 6, 0, Math.PI * 2);
  ctx.fill();
  // Head with a gentle smile, and the sanggul bun pinned at the back.
  const bob = talking ? Math.sin(time * 9) * 1.5 : 0;
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(x, y - 76 + bob, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(x, y - 80 + bob, 15, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 2, y - 92 + bob, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.fillRect(x - 4, y - 94 + bob, 4, 3);
  // Eyes and a warm smile.
  ctx.fillStyle = '#2a1a0c';
  ctx.beginPath();
  ctx.arc(x - 6, y - 77 + bob, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 6, y - 77 + bob, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a3a22';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y - 70 + bob, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

/**
 * Si Oren the ginger cat, curled on the sack: stripes, a tail that flicks, ears that
 * twitch when he is happy. When fed he sits up, purring, and the key is beside him.
 */
export function drawCat(ctx, x, y, time, fed, happy) {
  const tailWave = Math.sin(time * (happy ? 5 : 1.6)) * 8;
  // Tail curling up behind him.
  ctx.strokeStyle = '#d98a3a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 2);
  ctx.quadraticCurveTo(x - 44, y - 18, x - 38 + tailWave, y - 34);
  ctx.stroke();
  // Body: a curled ginger loaf with darker stripes.
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.ellipse(x, y - 8, 30, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c97a2e';
  ctx.lineWidth = 3;
  for (const sx of [-16, -4, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + sx, y - 22);
    ctx.lineTo(x + sx, y - 2);
    ctx.stroke();
  }
  // Head with two triangle ears, closed happy eyes when fed.
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.arc(x + 26, y - 22, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 30);
  ctx.lineTo(x + 19, y - 40);
  ctx.lineTo(x + 24, y - 31);
  ctx.closePath();
  ctx.moveTo(x + 30, y - 32);
  ctx.lineTo(x + 34, y - 41);
  ctx.lineTo(x + 38, y - 31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.moveTo(x + 36, y - 24);
  ctx.lineTo(x + 40, y - 18);
  ctx.lineTo(x + 36, y - 14);
  ctx.closePath();
  ctx.fill();
  if (fed) {
    // Happy closed eyes: two little upward curves.
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 22, y - 24, 4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(x + 32, y - 24, 4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2a1a0c';
    ctx.beginPath();
    ctx.arc(x + 23, y - 24, 2, 0, Math.PI * 2);
    ctx.arc(x + 32, y - 24, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // A small brass key glinting beside him once he has dropped it.
  if (fed) {
    ctx.strokeStyle = '#e8c15a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x - 34, y + 6, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 29, y + 6);
    ctx.lineTo(x - 18, y + 6);
    ctx.moveTo(x - 22, y + 6);
    ctx.lineTo(x - 22, y + 11);
    ctx.moveTo(x - 18, y + 6);
    ctx.lineTo(x - 18, y + 11);
    ctx.stroke();
  }
}

/** A walking dust puff at Raka's feet, for a little life in each step. */
export function drawDust(ctx, x, y, frame) {
  const alpha = 0.25 * (0.5 + 0.5 * Math.sin(frame * 10));
  ctx.fillStyle = `rgba(220, 190, 150, ${alpha})`;
  ctx.beginPath();
  ctx.arc(x - 6, y + 2, 5, 0, Math.PI * 2);
  ctx.arc(x + 8, y + 3, 4, 0, Math.PI * 2);
  ctx.fill();
}
