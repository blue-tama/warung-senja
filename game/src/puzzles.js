// puzzles.js — the story engine of Warung Senja: what happens when Raka reaches a
// hotspot, and what happens when he uses an inventory item on one. Every step of
// the quest (talk, fish, cat, key, cabinet, brew, serve) lives here, with the score
// each solved step earns. main.js only walks Raka over and calls into this file.

import { STEP_POINTS, TIME_BONUS_MAX } from './config.js';
import { EXAMINE, MOMENTS, mbokGreeting, mbokNudge, catLine, cabinetLine, ketelLine } from './dialogue.js';
import { addItem, removeItem, hasItem } from './inventory.js';
import { playPickup, playMeow, playPour, playWin, setMusic } from './audio.js';

/** Put a line in the dialogue box: speaker, full text, typing from zero. */
export function say(state, speaker, text) {
  state.dialogue = { speaker, full: text, shown: '', typing: true };
}

/** Finish the current line at once (a click while typing completes it). */
export function finishLine(state) {
  if (state.dialogue.typing) {
    state.dialogue.shown = state.dialogue.full;
    state.dialogue.typing = false;
    return true;
  }
  return false;
}

/** True while a dialogue line is still typing out. */
export function lineTyping(state) {
  return state.dialogue.typing;
}

/** Award points for a solved step. */
function award(state, points) {
  state.score += points;
}

/**
 * Raka has arrived at a hotspot and acts on it with empty hands.
 * Returns nothing; the effects land on `state` (dialogue, flags, inventory, stage).
 */
export function actHotspot(id, state) {
  const flags = state.flags;
  if (id === 'mbok') {
    if (state.stage === 0) {
      say(state, 'Mbok Darmi', mbokGreeting(0));
      state.stage = 1;
      flags.talked = true;
      award(state, STEP_POINTS.bicara);
    } else if (state.stage === 5) {
      say(state, 'Mbok Darmi', mbokGreeting(5));
    } else {
      say(state, 'Mbok Darmi', mbokNudge(state.stage));
    }
    return;
  }
  if (id === 'keranjang') {
    if (!flags.hasFish) {
      state.inventory = addItem(state.inventory, 'ikan');
      flags.hasFish = true;
      award(state, STEP_POINTS.ikan);
      playPickup();
      say(state, 'Raka', MOMENTS.takeFish);
    } else {
      say(state, 'Raka', EXAMINE.keranjangEmpty);
    }
    return;
  }
  if (id === 'kucing') {
    if (flags.catFed) {
      say(state, 'Raka', catLine(flags));
      return;
    }
    if (hasItem(state.inventory, 'ikan')) {
      say(state, 'Raka', 'Si Oren melirik tasku — dia mencium bau ikan asin. Mungkin aku harus memberikannya padanya.');
    } else {
      say(state, 'Raka', catLine(flags));
    }
    return;
  }
  if (id === 'lemari') {
    if (!flags.cabinetOpen) {
      if (hasItem(state.inventory, 'kunci')) {
        say(state, 'Raka', 'Lemari ini terkunci. Kunci kuningan di tasku pasti bisa membukanya — pilih kunci itu, lalu klik lemarinya.');
      } else {
        say(state, 'Raka', cabinetLine(flags));
      }
      return;
    }
    if (!flags.tookSpices) {
      state.inventory = addItem(addItem(state.inventory, 'jahe'), 'gula');
      flags.tookSpices = true;
      state.stage = 3;
      award(state, STEP_POINTS.lemari);
      playPickup();
      say(state, 'Raka', MOMENTS.takeSpices);
    } else {
      say(state, 'Raka', cabinetLine(flags));
    }
    return;
  }
  if (id === 'ketel') {
    if (flags.brewed) {
      if (!hasItem(state.inventory, 'wedang')) {
        state.inventory = addItem(state.inventory, 'wedang');
        state.stage = 4;
        playPickup();
        say(state, 'Raka', MOMENTS.brewed);
      } else {
        say(state, 'Raka', ketelLine(flags));
      }
      return;
    }
    say(state, 'Raka', ketelLine(flags));
    return;
  }
  if (id === 'radio') {
    flags.radioOn = !flags.radioOn;
    setMusic(flags.radioOn);
    say(state, 'Raka', flags.radioOn ? EXAMINE.radioOn : EXAMINE.radioOff);
    return;
  }
  if (id === 'lentera') {
    say(state, 'Raka', EXAMINE.lentera);
  }
}

/**
 * Raka uses the selected inventory item on a hotspot. Returns true when the item
 * fit the hotspot (the step lands), false when it does not belong there.
 */
export function useItem(itemId, hotspotId, state) {
  const flags = state.flags;
  if (itemId === 'ikan' && hotspotId === 'kucing' && !flags.catFed) {
    state.inventory = removeItem(addItem(state.inventory, 'kunci'), 'ikan');
    flags.catFed = true;
    state.stage = 2;
    award(state, STEP_POINTS.kucing);
    playMeow();
    playPickup();
    say(state, 'Raka', MOMENTS.feedCat);
    return true;
  }
  if (itemId === 'kunci' && hotspotId === 'lemari' && !flags.cabinetOpen) {
    flags.cabinetOpen = true;
    award(state, STEP_POINTS.lemari);
    playPickup();
    say(state, 'Raka', MOMENTS.unlock);
    return true;
  }
  if (itemId === 'jahe' && hotspotId === 'ketel' && !flags.kettleJahe) {
    state.inventory = removeItem(state.inventory, 'jahe');
    flags.kettleJahe = true;
    playPour();
    say(state, 'Raka', MOMENTS.addJahe);
    checkBrew(state);
    return true;
  }
  if (itemId === 'gula' && hotspotId === 'ketel' && !flags.kettleGula) {
    state.inventory = removeItem(state.inventory, 'gula');
    flags.kettleGula = true;
    playPour();
    say(state, 'Raka', MOMENTS.addGula);
    checkBrew(state);
    return true;
  }
  if (itemId === 'wedang' && hotspotId === 'mbok' && state.stage === 4) {
    state.inventory = removeItem(state.inventory, 'wedang');
    state.stage = 5;
    const bonus = Math.max(0, TIME_BONUS_MAX - Math.floor(state.elapsed));
    state.score += STEP_POINTS.saji + bonus;
    state.timeBonus = bonus;
    state.screen = 'win';
    playWin();
    say(state, 'Raka', MOMENTS.serve);
    return true;
  }
  say(state, 'Raka', 'Itu tidak berhasil di sini. Mungkin ada tempat lain yang lebih cocok.');
  return false;
}

/** When both jahe and gula are in the kettle, the brewing countdown starts. */
export function checkBrew(state) {
  const flags = state.flags;
  if (flags.kettleJahe && flags.kettleGula && !flags.brewing && !flags.brewed) {
    flags.brewing = true;
    state.brewTimer = 3;
  }
}

/** Called each frame while brewing: counts down, then the wedang is ready. */
export function tickBrew(state, dt) {
  const flags = state.flags;
  if (!flags.brewing || flags.brewed) return;
  state.brewTimer -= dt;
  state.steam = Math.min(1, state.steam + dt * 0.5);
  if (state.brewTimer <= 0) {
    flags.brewing = false;
    flags.brewed = true;
    state.steam = 1;
    award(state, STEP_POINTS.rebus);
    say(state, 'Raka', 'Wedang jahe sudah jadi — harumnya memenuhi warung! Ambil cangkirnya dari ketel.');
  }
}
