// input.js — reads the mouse and keyboard and turns them into game intents: which
// hotspot the cursor rests on, where Raka should walk, which inventory slot was
// clicked. It never changes the story itself; main.js decides what a click means.

import { HOTSPOTS, CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { slotAt } from './inventory.js';

/** Convert a pointer event on the canvas to game coordinates (the canvas is scaled). */
export function eventPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_WIDTH / rect.width;
  const scaleY = CANVAS_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/** The hotspot whose circle holds the point, or null. Nearest wins on overlap. */
export function hotspotAt(x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const spot of HOTSPOTS) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist <= spot.r && dist < bestDist) {
      best = spot;
      bestDist = dist;
    }
  }
  return best;
}

/** The verb the cursor should show over a hotspot right now. */
export function verbFor(spot, state) {
  if (spot.id === 'kucing' && state.selected === 'ikan') return 'Beri';
  if (spot.id === 'lemari' && state.selected === 'kunci') return 'Buka';
  if (spot.id === 'ketel' && (state.selected === 'jahe' || state.selected === 'gula')) return 'Masukkan';
  if (spot.id === 'mbok' && state.selected === 'wedang') return 'Sajikan';
  if (spot.id === 'kucing') return 'Elus';
  if (spot.id === 'lemari') return state.flags.cabinetOpen ? 'Ambil' : 'Periksa';
  if (spot.id === 'ketel') return state.flags.brewed ? 'Ambil' : 'Periksa';
  if (spot.id === 'keranjang') return state.flags.hasFish ? 'Periksa' : 'Ambil';
  return spot.verb;
}

/**
 * What a click at game point (x, y) means. Hotspots win over the dialogue banner
 * (the banner sits at the top, clear of every hotspot), slots win over ground.
 * Returns one of:
 *  { kind: 'slot', index } — an inventory slot was clicked
 *  { kind: 'hotspot', spot } — a hotspot was clicked
 *  { kind: 'ground', x, y } — open ground, walk there
 *  { kind: 'dialogue' } — the dialogue banner was clicked (advance the line)
 *  { kind: 'hud', id } — a HUD button (sound, restart, start)
 */
export function classifyClick(x, y, state, canvasWidth) {
  const slot = slotAt(x, y, canvasWidth);
  if (slot >= 0) return { kind: 'slot', index: slot };
  const spot = hotspotAt(x, y);
  if (spot !== null) return { kind: 'hotspot', spot };
  // The dialogue banner spans the top centre of the screen, below the task bar.
  if (y >= 52 && y <= 148 && state.dialogue.full) return { kind: 'dialogue' };
  return { kind: 'ground', x, y };
}

/** The HUD buttons: sound toggle top-right, start/win buttons by rect. */
export const HUD = {
  sound: { x: CANVAS_WIDTH - 52, y: 16, w: 36, h: 36 },
  start: { x: CANVAS_WIDTH / 2 - 130, y: 560, w: 260, h: 58 },
  again: { x: CANVAS_WIDTH / 2 - 130, y: 600, w: 260, h: 58 },
};

/** Which HUD button, if any, holds the point. */
export function hudAt(x, y, screen) {
  const s = HUD.sound;
  if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return 'sound';
  if (screen === 'title') {
    const b = HUD.start;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return 'start';
  }
  if (screen === 'win') {
    const b = HUD.again;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return 'again';
  }
  return null;
}
