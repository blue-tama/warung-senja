// art.js — paints the whole warung scene on the canvas, no image files: a dusk sky
// over Gunung Lawu, rice terraces, the dirt path, and the wooden warung with its
// tiled roof. Characters are drawn by characters.js; props and markers live below.

import { CANVAS_WIDTH, CANVAS_HEIGHT, WALK_TOP, WALK_BOTTOM } from './config.js';

/** The dusk sky: deep violet up top melting into orange at the horizon. */
function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 430);
  sky.addColorStop(0, '#241a4d');
  sky.addColorStop(0.45, '#6b3a6e');
  sky.addColorStop(0.75, '#c65a3c');
  sky.addColorStop(1, '#f7a55c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 430);
  // A low sun, half-sunk, with a soft halo.
  const sunX = 250;
  const sunY = 330;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  halo.addColorStop(0, 'rgba(255, 214, 130, 0.85)');
  halo.addColorStop(0.35, 'rgba(255, 170, 90, 0.35)');
  halo.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  // A few early stars pricking through the violet, twinkling slowly.
  ctx.fillStyle = 'rgba(255, 255, 240, 0.8)';
  const stars = [[90, 60], [420, 40], [700, 70], [980, 46], [1180, 90], [560, 110], [150, 150]];
  for (const [sx, sy] of stars) {
    const twinkle = 0.45 + 0.35 * Math.sin(time * 1.4 + sx);
    ctx.globalAlpha = twinkle;
    ctx.fillRect(sx, sy, 3, 3);
  }
  ctx.globalAlpha = 1;
}

/** Gunung Lawu's silhouette: two humps, the nearer one darker. */
function drawMountains(ctx) {
  ctx.fillStyle = '#4a2c5a';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(180, 300, 380, 380);
  ctx.quadraticCurveTo(520, 440, 640, 430);
  ctx.lineTo(640, 430);
  ctx.lineTo(0, 430);
  ctx.fill();
  ctx.fillStyle = '#3a2148';
  ctx.beginPath();
  ctx.moveTo(560, 430);
  ctx.quadraticCurveTo(760, 268, 980, 372);
  ctx.quadraticCurveTo(1120, 430, 1280, 398);
  ctx.lineTo(1280, 430);
  ctx.lineTo(560, 430);
  ctx.fill();
}

/** Rice terraces: three green bands stepping down to the path. */
function drawFields(ctx) {
  const bands = [
    { y: 430, h: 52, color: '#4d7a3a' },
    { y: 482, h: 56, color: '#5d8a42' },
    { y: 538, h: 60, color: '#6d9a4c' },
  ];
  for (const band of bands) {
    ctx.fillStyle = band.color;
    ctx.fillRect(0, band.y, CANVAS_WIDTH, band.h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(0, band.y, CANVAS_WIDTH, 3);
  }
  // Young rice shoots: short vertical strokes scattered on the bands.
  ctx.strokeStyle = 'rgba(220, 240, 180, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 137) % CANVAS_WIDTH;
    const y = 440 + ((i * 53) % 140);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 3, y - 9);
    ctx.stroke();
  }
}

/** The dirt path Raka walks on, with a darker worn strip. */
function drawGround(ctx) {
  const ground = ctx.createLinearGradient(0, WALK_TOP, 0, CANVAS_HEIGHT);
  ground.addColorStop(0, '#a9804e');
  ground.addColorStop(1, '#7a5a34');
  ctx.fillStyle = ground;
  ctx.fillRect(0, WALK_TOP, CANVAS_WIDTH, CANVAS_HEIGHT - WALK_TOP);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.fillRect(0, WALK_TOP, CANVAS_WIDTH, 4);
  // Pebbles and tufts along the path.
  ctx.fillStyle = 'rgba(60, 40, 20, 0.35)';
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 173 + 40) % CANVAS_WIDTH;
    const y = WALK_TOP + 14 + ((i * 37) % (WALK_BOTTOM - WALK_TOP - 20));
    ctx.beginPath();
    ctx.ellipse(x, y, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The warung itself: wooden posts, a terracotta tiled roof, and the counter. */
function drawWarung(ctx) {
  // Back wall in warm bamboo brown, from y 330 down to the counter.
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(820, 330, 420, 290);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
  for (let x = 840; x < 1240; x += 28) ctx.fillRect(x, 330, 3, 290);
  // Tiled roof: overlapping terracotta arcs over the wall.
  ctx.fillStyle = '#b3502e';
  ctx.fillRect(790, 296, 480, 46);
  ctx.fillStyle = '#c65a34';
  for (let x = 792; x < 1270; x += 34) {
    ctx.beginPath();
    ctx.arc(x + 17, 342, 17, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillStyle = '#8a3a20';
  ctx.fillRect(790, 296, 480, 10);
  // Wooden posts at the corners.
  ctx.fillStyle = '#5d3d1e';
  ctx.fillRect(820, 330, 16, 290);
  ctx.fillRect(1224, 330, 16, 290);
}

/** The counter plank with its jars, drawn after Mbok Darmi so she stands behind it. */
export function drawCounter(ctx) {
  ctx.fillStyle = '#6d4520';
  ctx.fillRect(848, 560, 372, 18);
  ctx.fillStyle = '#54341a';
  ctx.fillRect(856, 578, 356, 44);
  drawJars(ctx);
  // A woven mat and a small offering of flowers on the counter's end.
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(856, 540, 90, 20);
  ctx.fillStyle = '#e86a8a';
  for (const [fx, fy] of [[872, 534], [884, 530], [896, 534]]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Glass jars on the counter: kerupuk, teh, and kopi. */
function drawJars(ctx) {
  const jars = [
    { x: 980, color: '#e8d8a0' },
    { x: 1040, color: '#d8b06a' },
    { x: 1100, color: '#a06a3a' },
  ];
  for (const jar of jars) {
    ctx.fillStyle = 'rgba(240, 235, 210, 0.85)';
    ctx.fillRect(jar.x, 512, 34, 48);
    ctx.fillStyle = jar.color;
    ctx.fillRect(jar.x + 4, 528, 26, 28);
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(jar.x - 2, 506, 38, 8);
  }
}

/** The spice cabinet on the wall: two doors, brass knob, locked or open. */
export function drawCabinet(ctx, open) {
  ctx.fillStyle = '#5d3d1e';
  ctx.fillRect(838, 400, 76, 104);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(844, 406, 64, 92);
  if (open) {
    // Doors swung open: two dark panels angled out, shelves with spice jars inside.
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(848, 410, 56, 84);
    ctx.fillStyle = '#e8b04b';
    ctx.fillRect(856, 420, 12, 16);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(874, 420, 12, 16);
    ctx.fillStyle = '#c96a2e';
    ctx.fillRect(856, 448, 12, 16);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(874, 448, 12, 16);
    ctx.fillStyle = '#4a2c14';
    ctx.beginPath();
    ctx.moveTo(844, 406);
    ctx.lineTo(818, 420);
    ctx.lineTo(818, 484);
    ctx.lineTo(844, 498);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 3;
    ctx.strokeRect(844, 406, 64, 92);
    ctx.beginPath();
    ctx.moveTo(876, 406);
    ctx.lineTo(876, 498);
    ctx.stroke();
    // A small brass padlock on the doors.
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath();
    ctx.arc(876, 452, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(872, 444, 8, 8);
  }
}

/** The stove with its kettle, steaming while the wedang brews. */
export function drawStove(ctx, brewing, steam) {
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(724, 566, 76, 54);
  ctx.fillStyle = '#555';
  ctx.fillRect(730, 556, 64, 12);
  // The kettle: a squat black pot with a spout and a lid knob, rimmed with warm light.
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.ellipse(762, 548, 30, 20, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(732, 528, 60, 22);
  ctx.strokeStyle = 'rgba(255, 190, 90, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(762, 548, 30, 20, 0, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(792, 534);
  ctx.lineTo(812, 522);
  ctx.lineTo(812, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.arc(762, 526, 5, 0, Math.PI * 2);
  ctx.fill();
  // Fire glow under the pot while it brews.
  if (brewing) {
    const glow = ctx.createRadialGradient(762, 566, 4, 762, 566, 44);
    glow.addColorStop(0, 'rgba(255, 160, 60, 0.8)');
    glow.addColorStop(1, 'rgba(255, 160, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(716, 520, 92, 92);
  }
  // Steam curls rising from the spout.
  if (steam > 0) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.25 + steam * 0.55})`;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      const sx = 806 + i * 8;
      ctx.beginPath();
      ctx.moveTo(sx, 516);
      ctx.quadraticCurveTo(sx + 8, 496, sx - 4, 478);
      ctx.stroke();
    }
  }
}

/** The fish basket, the radio table, the sack, and the hanging lantern. */
export function drawProps(ctx, time, hasFish, radioOn) {
  // Fish basket: woven cone with dried fish tails poking out.
  ctx.fillStyle = '#a9804e';
  ctx.beginPath();
  ctx.moveTo(388, 668);
  ctx.lineTo(444, 668);
  ctx.lineTo(434, 622);
  ctx.lineTo(398, 622);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 2;
  for (let y = 632; y < 666; y += 10) {
    ctx.beginPath();
    ctx.moveTo(392, y);
    ctx.lineTo(440, y);
    ctx.stroke();
  }
  if (hasFish) {
    ctx.fillStyle = '#d9a05b';
    for (const [fx, fy, rot] of [[410, 614, -0.4], [424, 612, 0.2], [416, 606, 0.9]]) {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  // Radio on its little table: a brown box with a dial and two knobs.
  ctx.fillStyle = '#5d3d1e';
  ctx.fillRect(272, 606, 56, 8);
  ctx.fillRect(280, 614, 6, 34);
  ctx.fillRect(314, 614, 6, 34);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(262, 566, 76, 42);
  ctx.fillStyle = '#e8d8a0';
  ctx.fillRect(272, 574, 34, 16);
  ctx.fillStyle = '#c65a34';
  ctx.fillRect(272, 574, 12, 16);
  ctx.fillStyle = '#2a1a0c';
  ctx.beginPath();
  ctx.arc(318, 582, 6, 0, Math.PI * 2);
  ctx.arc(318, 598, 6, 0, Math.PI * 2);
  ctx.fill();
  if (radioOn) {
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(318, 582, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // The radio's antenna, leaning out.
  ctx.strokeStyle = '#bbb';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(330, 566);
  ctx.lineTo(356, 528);
  ctx.stroke();
  // Sack Si Oren naps on.
  ctx.fillStyle = '#b99a68';
  ctx.beginPath();
  ctx.ellipse(566, 668, 46, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a0824e';
  ctx.beginPath();
  ctx.ellipse(566, 662, 38, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hanging lantern: warm paper glow swaying gently in the dusk.
  const sway = Math.sin(time * 0.8) * 6;
  const lx = 700 + sway;
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(700, 296);
  ctx.lineTo(lx, 316);
  ctx.stroke();
  const glow = ctx.createRadialGradient(lx, 344, 4, lx, 344, 90);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.75)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 95, 249, 190, 190);
  ctx.fillStyle = '#f7b267';
  ctx.beginPath();
  ctx.ellipse(lx, 344, 22, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c65a34';
  ctx.fillRect(lx - 22, 314, 44, 8);
  ctx.fillRect(lx - 22, 366, 44, 8);
  ctx.strokeStyle = '#8a3a20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx - 22, 330);
  ctx.lineTo(lx + 22, 330);
  ctx.moveTo(lx - 22, 350);
  ctx.lineTo(lx + 22, 350);
  ctx.stroke();
}

/** A soft pulsing ring over each hotspot that can be used right now. */
export function drawHotspotMarkers(ctx, spots, time, hoverId) {
  for (const spot of spots) {
    const pulse = 0.5 + 0.3 * Math.sin(time * 2.4 + spot.x);
    const isHover = hoverId === spot.id;
    ctx.strokeStyle = isHover ? 'rgba(255, 220, 120, 0.95)' : `rgba(255, 220, 120, ${pulse})`;
    ctx.lineWidth = isHover ? 4 : 3;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r * 0.62 + (isHover ? 6 : 0), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = isHover ? 'rgba(255, 220, 120, 0.95)' : `rgba(255, 220, 120, ${pulse * 0.8})`;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y - spot.r * 0.62 - 14, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Paint the full scene in order: sky, mountains, fields, ground, warung, props. */
export function drawScene(ctx, time, world) {
  drawSky(ctx, time);
  drawMountains(ctx);
  drawFields(ctx);
  drawGround(ctx);
  drawWarung(ctx);
  drawCabinet(ctx, world.flags.cabinetOpen);
  drawStove(ctx, world.flags.brewing, world.steam);
  drawProps(ctx, time, world.flags.hasFish, world.flags.radioOn);
}
