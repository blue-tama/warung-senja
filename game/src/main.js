// main.js — the entry point of Warung Senja: the game state, the loop, the input,
// and the drawing of the HUD, dialogue, title and win screens. The scene itself is
// painted by art.js, the people by characters.js, the story by puzzles.js.

import { CANVAS_WIDTH, CANVAS_HEIGHT, PLAYER_START, WALK_SPEED, WALK_TOP, WALK_BOTTOM, TYPE_SPEED, HOTSPOTS, hotspotById, taskForStage } from './config.js';
import { drawScene, drawCounter, drawHotspotMarkers } from './art.js';
import { drawRaka, drawMbok, drawCat, drawDust } from './characters.js';
import { WIN_LINES } from './dialogue.js';
import { drawStrip, slotAt } from './inventory.js';
import { actHotspot, useItem, say, finishLine, tickBrew } from './puzzles.js';
import { eventPoint, hotspotAt, verbFor, classifyClick, hudAt, HUD } from './input.js';
import { playClick, toggleMute, isMuted, unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

/** A fresh game: Raka on the path, an empty bag, Mbok Darmi waiting. */
function newGame() {
  return {
    screen: 'title',
    started: false,
    stage: 0,
    score: 0,
    timeBonus: 0,
    elapsed: 0,
    frozen: false,
    player: { x: PLAYER_START.x, y: PLAYER_START.y, tx: PLAYER_START.x, ty: PLAYER_START.y, walking: false, dir: 1, frame: 0 },
    pendingAction: null,
    inventory: [],
    selected: null,
    dialogue: { speaker: '', full: '', shown: '', typing: false },
    flags: { talked: false, hasFish: false, catFed: false, cabinetOpen: false, tookSpices: false, kettleJahe: false, kettleGula: false, brewing: false, brewed: false, radioOn: false },
    steam: 0,
    brewTimer: 0,
    hover: null,
    hoverPos: { x: 0, y: 0 },
  };
}

let state = newGame();

/** The world object shots.js drives: reset, instant walks, selection, instant lines. */
const world = {
  get state() {
    return state;
  },
  reset() {
    state = newGame();
    state.screen = 'play';
    state.started = true;
    state.frozen = true;
  },
  goTo(spotId) {
    const spot = hotspotById(spotId);
    state.player.x = spot.stand.x;
    state.player.y = spot.stand.y;
    state.player.tx = spot.stand.x;
    state.player.ty = spot.stand.y;
    state.player.walking = false;
    arriveAt(spot);
  },
  select(itemId) {
    state.selected = itemId;
  },
  sayNow(speaker, text) {
    state.dialogue = { speaker, full: text, shown: text, typing: false };
  },
};

/** Raka has reached a hotspot: use the selected item on it, or act with empty hands. */
function arriveAt(spot) {
  if (state.selected !== null) {
    const used = useItem(state.selected, spot.id, state);
    if (used) state.selected = null;
    return;
  }
  actHotspot(spot.id, state);
}

/** Walk Raka toward a ground point, then act on the hotspot waiting there. */
function walkTo(x, y, spot) {
  state.player.tx = Math.max(30, Math.min(CANVAS_WIDTH - 30, x));
  state.player.ty = Math.max(WALK_TOP + 8, Math.min(WALK_BOTTOM - 6, y));
  state.player.walking = true;
  state.pendingAction = spot;
}

/** Move the player a step toward the walk target; true when he arrives. */
function stepWalk(dt) {
  const player = state.player;
  const dx = player.tx - player.x;
  const dy = player.ty - player.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 4) {
    player.x = player.tx;
    player.y = player.ty;
    player.walking = false;
    return true;
  }
  const speed = WALK_SPEED * dt;
  player.x += (dx / dist) * speed;
  player.y += (dy / dist) * speed;
  player.dir = dx < -2 ? -1 : dx > 2 ? 1 : player.dir;
  player.frame += dt;
  return false;
}

/** Advance the dialogue typewriter by a frame. */
function stepDialogue(dt) {
  const line = state.dialogue;
  if (!line.typing) return;
  const shown = line.shown.length + TYPE_SPEED * dt;
  if (shown >= line.full.length) {
    line.shown = line.full;
    line.typing = false;
  } else {
    line.shown = line.full.slice(0, Math.floor(shown));
  }
}

/** One frame of game time: walking, dialogue, brewing, steam, the clock. */
function update(dt, time) {
  if (state.screen === 'play' && state.started) {
    if (!state.frozen) state.elapsed += dt;
    if (state.player.walking && stepWalk(dt) && state.pendingAction !== null) {
      const spot = state.pendingAction;
      state.pendingAction = null;
      arriveAt(spot);
    }
    stepDialogue(dt);
    tickBrew(state, dt);
    if (!state.flags.brewing && !state.flags.brewed && state.steam > 0) {
      state.steam = Math.max(0, state.steam - dt * 0.3);
    }
  }
  void time;
}

/** A click on the canvas: unlock audio, then route it by screen and target. */
function onPointerDown(event) {
  unlockAudio();
  const point = eventPoint(event, canvas);
  const button = hudAt(point.x, point.y, state.screen);
  if (button === 'sound') {
    toggleMute();
    return;
  }
  if (state.screen === 'title') {
    if (button === 'start') {
      playClick();
      state.screen = 'play';
      state.started = true;
      say(state, 'Raka', 'Warung kecil di tepi sawah... dan aroma jahe dari dapur. Sore yang tenang — sampai aku melihat wajah cemas Mbok Darmi.');
    }
    return;
  }
  if (state.screen === 'win') {
    if (button === 'again') {
      playClick();
      state = newGame();
      state.screen = 'play';
      state.started = true;
    }
    return;
  }
  const action = classifyClick(point.x, point.y, state, CANVAS_WIDTH);
  if (action.kind === 'dialogue') {
    if (!finishLine(state)) {
      state.dialogue = { speaker: '', full: '', shown: '', typing: false };
    }
    return;
  }
  if (action.kind === 'slot') {
    const itemId = state.inventory[action.index];
    if (itemId !== undefined) {
      state.selected = state.selected === itemId ? null : itemId;
      playClick();
    }
    return;
  }
  if (action.kind === 'hotspot') {
    playClick();
    walkTo(action.spot.stand.x, action.spot.stand.y, action.spot);
    return;
  }
  // Open ground: walk there, and drop whatever was selected.
  state.selected = null;
  walkTo(action.x, action.y, null);
}

/** Hover: track the hotspot under the cursor and the verb it answers with. */
function onPointerMove(event) {
  const point = eventPoint(event, canvas);
  state.hoverPos = point;
  state.hover = state.screen === 'play' ? hotspotAt(point.x, point.y) : null;
  const slot = state.screen === 'play' ? slotAt(point.x, point.y, CANVAS_WIDTH) : -1;
  const button = hudAt(point.x, point.y, state.screen);
  canvas.style.cursor = state.hover !== null || slot >= 0 || button !== null ? 'pointer' : 'default';
}

/** Keyboard: Enter starts, M mutes, Escape drops the selection, R restarts a win. */
function onKeyDown(event) {
  if (event.key === 'Enter' && state.screen === 'title') {
    state.screen = 'play';
    state.started = true;
    return;
  }
  if (event.key === 'm' || event.key === 'M') {
    toggleMute();
    return;
  }
  if (event.key === 'Escape') {
    state.selected = null;
    return;
  }
  if ((event.key === 'r' || event.key === 'R') && state.screen === 'win') {
    state = newGame();
    state.screen = 'play';
    state.started = true;
  }
}

/** Wrap dialogue text to lines that fit the banner. */
function wrapText(text, maxWidth) {
  ctx.font = '17px Georgia, serif';
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** The top bar: current task on the left, score and time on the right. */
function drawTopBar() {
  ctx.fillStyle = 'rgba(20, 12, 30, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 44);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Tugas: ${taskForStage(state.stage)}`, 16, 28);
  ctx.fillStyle = '#f2e6c8';
  ctx.textAlign = 'right';
  const minutes = Math.floor(state.elapsed / 60);
  const seconds = Math.floor(state.elapsed % 60);
  ctx.fillText(`Skor: ${state.score}   Waktu: ${minutes}:${String(seconds).padStart(2, '0')}`, CANVAS_WIDTH - 64, 28);
  // Sound button: a speaker glyph, struck through when muted.
  const button = HUD.sound;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.w, button.h, 8);
  ctx.fill();
  ctx.fillStyle = '#f2e6c8';
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(isMuted() ? '🔇' : '🔊', button.x + button.w / 2, button.y + 25);
}

/** The dialogue banner under the top bar, with speaker and typewriter text. */
function drawDialogue() {
  const line = state.dialogue;
  if (!line.full) return;
  const x = 140;
  const y = 52;
  const w = CANVAS_WIDTH - 280;
  const lines = wrapText(line.shown, w - 48);
  const h = 40 + lines.length * 24;
  ctx.fillStyle = 'rgba(24, 14, 34, 0.88)';
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(line.speaker, x + 24, y + 28);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = '17px Georgia, serif';
  lines.forEach((text, index) => {
    ctx.fillText(text, x + 24, y + 54 + index * 24);
  });
  if (!line.typing) {
    ctx.fillStyle = '#ffd98a';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('▼ klik untuk lanjut', x + w - 16, y + h - 10);
  }
}

/** The hover label: the verb and the hotspot's name, floating by the cursor. */
function drawHoverLabel() {
  if (state.hover === null || state.screen !== 'play') return;
  const spot = state.hover;
  const label = `${verbFor(spot, state)} — ${spot.name}`;
  ctx.font = 'bold 14px Georgia, serif';
  const width = ctx.measureText(label).width + 24;
  const x = Math.max(8, Math.min(CANVAS_WIDTH - width - 8, state.hoverPos.x + 18));
  const y = Math.max(52, state.hoverPos.y - 34);
  ctx.fillStyle = 'rgba(24, 14, 34, 0.9)';
  ctx.strokeStyle = '#ffd682';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, width, 28, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 12, y + 19);
}

/** The title screen: the warung at dusk behind a warm title card. */
function drawTitle() {
  ctx.fillStyle = 'rgba(20, 10, 30, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WARUNG SENJA', CANVAS_WIDTH / 2, 240);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('Misteri Kunci Mbok Darmi', CANVAS_WIDTH / 2, 288);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Sebuah petualangan point-and-click di warung tepi sawah.', CANVAS_WIDTH / 2, 340);
  ctx.fillText('Klik untuk berjalan, klik orang dan benda untuk berinteraksi.', CANVAS_WIDTH / 2, 370);
  ctx.fillText('Pilih benda di tasmu, lalu klik tempat untuk menggunakannya.', CANVAS_WIDTH / 2, 400);
  const button = HUD.start;
  ctx.fillStyle = '#c65a34';
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.w, button.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff2d8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('MULAI', CANVAS_WIDTH / 2, button.y + 38);
  ctx.fillStyle = 'rgba(242, 230, 200, 0.8)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Suara: M  •  Klik dialog untuk lanjut  •  Esc membatalkan pilihan', CANVAS_WIDTH / 2, 660);
}

/** The win screen: the served wedang, the score, and a way back in. */
function drawWin() {
  ctx.fillStyle = 'rgba(20, 10, 30, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const panel = { x: 290, y: 150, w: 700, h: 400 };
  ctx.fillStyle = 'rgba(24, 14, 34, 0.95)';
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(WIN_LINES.title, CANVAS_WIDTH / 2, panel.y + 70);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(WIN_LINES.body, panel.w - 100);
  lines.forEach((text, index) => {
    ctx.fillText(text, CANVAS_WIDTH / 2, panel.y + 120 + index * 28);
  });
  const minutes = Math.floor(state.elapsed / 60);
  const seconds = Math.floor(state.elapsed % 60);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Skor: ${state.score}  (bonus waktu +${state.timeBonus})`, CANVAS_WIDTH / 2, panel.y + 250);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`Waktu: ${minutes}:${String(seconds).padStart(2, '0')}  •  Langkah selesai: 6 dari 6`, CANVAS_WIDTH / 2, panel.y + 282);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(WIN_LINES.hint, CANVAS_WIDTH / 2, panel.y + 320);
  const button = HUD.again;
  ctx.fillStyle = '#c65a34';
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.w, button.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff2d8';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('MAIN LAGI', CANVAS_WIDTH / 2, button.y + 37);
}

/** Draw one frame: scene, people, markers, HUD, dialogue, inventory, overlays. */
function render(time) {
  drawScene(ctx, time, state);
  drawMbok(ctx, 1012, 548, time, state.dialogue.typing && state.dialogue.speaker === 'Mbok Darmi');
  drawCounter(ctx);
  drawCat(ctx, 566, 668, time, state.flags.catFed, state.flags.catFed);
  drawRaka(ctx, state.player.x, state.player.y, state.player.dir, state.player.walking, state.player.frame);
  if (state.player.walking) drawDust(ctx, state.player.x, state.player.y, state.player.frame);
  if (state.screen === 'play') {
    drawHotspotMarkers(ctx, HOTSPOTS, time, state.hover === null ? null : state.hover.id);
    drawTopBar();
    drawDialogue();
    drawStrip(ctx, state.inventory, state.selected, CANVAS_WIDTH);
    drawHoverLabel();
  }
  if (state.screen === 'title') {
    drawTopBar();
    drawTitle();
  }
  if (state.screen === 'win') {
    drawTopBar();
    drawWin();
  }
}

/** The self-test: plays the whole quest through the real handlers and reports. */
function runSelfTest() {
  const checks = [];
  const check = (name, ok) => checks.push([name, Boolean(ok)]);
  world.reset();
  check('starts at stage 0 with an empty bag', state.stage === 0 && state.inventory.length === 0);
  world.goTo('mbok');
  check('talking to Mbok Darmi opens stage 1', state.stage === 1 && state.score === 50);
  world.goTo('keranjang');
  check('the fish basket gives Ikan Asin', state.inventory.includes('ikan'));
  world.select('ikan');
  world.goTo('kucing');
  check('feeding the cat earns the brass key', state.flags.catFed && state.inventory.includes('kunci') && !state.inventory.includes('ikan'));
  check('feeding the cat opens stage 2', state.stage === 2);
  world.select('kunci');
  world.goTo('lemari');
  check('the key opens the spice cabinet', state.flags.cabinetOpen);
  world.goTo('lemari');
  check('the cabinet gives jahe and gula aren', state.inventory.includes('jahe') && state.inventory.includes('gula'));
  world.select('jahe');
  world.goTo('ketel');
  world.select('gula');
  world.goTo('ketel');
  check('jahe and gula start the brewing', state.flags.brewing);
  tickBrew(state, 10);
  check('the wedang finishes brewing', state.flags.brewed);
  world.goTo('ketel');
  check('taking the cup opens stage 4', state.inventory.includes('wedang') && state.stage === 4);
  world.select('wedang');
  world.goTo('mbok');
  check('serving the wedang wins the game', state.screen === 'win' && state.stage === 5);
  check('the score beats zero', state.score > 0);
  const passed = checks.filter((entry) => entry[1]).length;
  const lines = checks.map(([name, ok]) => `${ok ? 'PASS' : 'FAIL'} ${name}`);
  const report = `SELFTEST ${passed}/${checks.length} ${passed === checks.length ? 'PASS' : 'FAIL'}\n${lines.join('\n')}`;
  document.title = `SELFTEST ${passed}/${checks.length} ${passed === checks.length ? 'PASS' : 'FAIL'}`;
  const node = document.createElement('pre');
  node.id = 'selftest';
  node.textContent = report;
  document.body.appendChild(node);
}

// Boot: wire the input, stage a screenshot pose or the self-test, then loop.
canvas.addEventListener('pointerdown', onPointerDown);
canvas.addEventListener('pointermove', onPointerMove);
window.addEventListener('keydown', onKeyDown);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) {
  const staged = stageShot(shot, world);
  state.screen = staged.screen;
  state.started = true;
}
if (params.get('selftest') === '1') {
  runSelfTest();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt, now / 1000);
  render(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

