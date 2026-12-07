// inventory.js — the inventory strip at the bottom of the screen: six slots, the
// items Raka carries, and the little icons drawn for each one. Selecting an item
// arms it for use on a hotspot (click the ketel with jahe selected, and so on).

import { ITEMS } from './config.js';

export const SLOT_SIZE = 64;
export const SLOT_GAP = 10;
export const SLOT_COUNT = 6;
export const STRIP_Y = 724;

/** The strip's left edge, so the slots sit centred on the canvas. */
export function stripX(canvasWidth) {
  const total = SLOT_COUNT * SLOT_SIZE + (SLOT_COUNT - 1) * SLOT_GAP;
  return (canvasWidth - total) / 2;
}

/** The rectangle of slot `index` (0-based) on a canvas of this width. */
export function slotRect(index, canvasWidth) {
  return {
    x: stripX(canvasWidth) + index * (SLOT_SIZE + SLOT_GAP),
    y: STRIP_Y,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  };
}

/** Which slot, if any, the point (x, y) falls in; -1 when it falls in none. */
export function slotAt(x, y, canvasWidth) {
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const rect = slotRect(i, canvasWidth);
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return i;
  }
  return -1;
}

/** Draw one item's icon inside its slot, centred on (cx, cy). */
export function drawItemIcon(ctx, itemId, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (itemId === 'ikan') {
    // Dried fish: a flat oval body, tail fin, eye dot.
    ctx.fillStyle = '#d9a05b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-28, -8);
    ctx.lineTo(-28, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a1a0c';
    ctx.beginPath();
    ctx.arc(12, -2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8763a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(-6, 6);
    ctx.moveTo(2, -6);
    ctx.lineTo(2, 6);
    ctx.stroke();
  } else if (itemId === 'kunci') {
    // Brass key: a ring, a shaft, two teeth.
    ctx.strokeStyle = '#e8c15a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-12, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else if (itemId === 'jahe') {
    // Ginger root: a knobbly tan lump with two fingers.
    ctx.fillStyle = '#e8b04b';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 11, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(12, -8, 10, 7, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-12, -8, 8, 6, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b98a2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(6, -2);
    ctx.stroke();
  } else if (itemId === 'gula') {
    // Palm sugar: a dark brown half-dome with a lighter top.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(0, 6, 16, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-16, 6, 32, 6);
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.ellipse(0, -6, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'wedang') {
    // A cup of wedang jahe: white cup, brown tea, steam curls.
    ctx.fillStyle = '#f2e6c8';
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(14, -8);
    ctx.lineTo(10, 12);
    ctx.lineTo(-10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c96a2e';
    ctx.fillRect(-12, -6, 24, 5);
    ctx.strokeStyle = '#f2e6c8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(16, 2, 7, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -12);
    ctx.quadraticCurveTo(0, -18, -4, -24);
    ctx.moveTo(6, -12);
    ctx.quadraticCurveTo(10, -18, 6, -24);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw the whole strip: label, slots, the items inside, the selection ring. */
export function drawStrip(ctx, items, selectedId, canvasWidth) {
  ctx.fillStyle = 'rgba(20, 12, 30, 0.55)';
  ctx.fillRect(0, STRIP_Y - 12, canvasWidth, 88);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TAS RAKA', stripX(canvasWidth), STRIP_Y - 18);
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const rect = slotRect(i, canvasWidth);
    const itemId = items[i];
    const selected = itemId !== undefined && itemId === selectedId;
    ctx.fillStyle = selected ? 'rgba(255, 214, 130, 0.35)' : 'rgba(255, 255, 255, 0.10)';
    ctx.strokeStyle = selected ? '#ffd682' : 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
    ctx.stroke();
    if (itemId !== undefined) {
      drawItemIcon(ctx, itemId, rect.x + rect.w / 2, rect.y + rect.h / 2 - 4, 0.9);
      ctx.fillStyle = '#f2e6c8';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].short, rect.x + rect.w / 2, rect.y + rect.h - 6);
    }
  }
  // The selected item's blurb, to the right of the strip.
  if (selectedId !== null && ITEMS[selectedId]) {
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(ITEMS[selectedId].blurb, canvasWidth - 24, STRIP_Y - 18);
  }
}

/** True when the inventory holds the item. */
export function hasItem(items, itemId) {
  return items.includes(itemId);
}

/** A copy of the inventory with the item added (no duplicates). */
export function addItem(items, itemId) {
  if (items.includes(itemId)) return items.slice();
  return [...items, itemId];
}

/** A copy of the inventory with the item removed. */
export function removeItem(items, itemId) {
  return items.filter((held) => held !== itemId);
}
