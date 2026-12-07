// shots.js — the screenshot scenes behind ?shot=cover|cat|brew|win. Each one plays
// the real game forward from a fresh world, calling the same walk and act functions
// a player uses, so every frame is what a short game really looks like — never a
// staged fake. The world object is built by main.js and handed in here.

import { MOMENTS } from './dialogue.js';
import { tickBrew } from './puzzles.js';

/** Walk Raka to a hotspot at once, then act on it (or use the selected item). */
function visit(world, spotId) {
  world.goTo(spotId);
}

/** The full quest chain up to the spices: talk, fish, feed the cat, unlock. */
function playToSpices(world) {
  visit(world, 'mbok');
  visit(world, 'keranjang');
  world.select('ikan');
  visit(world, 'kucing');
  world.select('kunci');
  visit(world, 'lemari');
  visit(world, 'lemari');
}

/** The full quest chain up to a brewed wedang, ready to take from the kettle. */
function playToBrew(world) {
  playToSpices(world);
  world.select('jahe');
  visit(world, 'ketel');
  world.select('gula');
  visit(world, 'ketel');
  tickBrew(world.state, 10);
}

/** The full quest chain, served: the win screen with its final score. */
function playToWin(world) {
  playToBrew(world);
  visit(world, 'ketel');
  world.select('wedang');
  visit(world, 'mbok');
}

/** The four poses the entry ships, in the order the screenshots show them. */
export const SHOT_NAMES = ['cover', 'cat', 'brew', 'win'];

/**
 * Set the world to the named scene and return the screen to draw over it.
 * Any other name stages the cover.
 */
export function stageShot(name, world) {
  world.reset();
  world.state.elapsed = 42;
  if (name === 'cat') {
    visit(world, 'mbok');
    visit(world, 'keranjang');
    world.select('ikan');
    visit(world, 'kucing');
    world.sayNow('Raka', MOMENTS.feedCat);
    return { screen: 'play' };
  }
  if (name === 'brew') {
    playToBrew(world);
    world.goTo('ketel');
    world.sayNow('Raka', 'Wedang jahe sudah jadi — harumnya memenuhi warung! Ambil cangkirnya dari ketel.');
    return { screen: 'play' };
  }
  if (name === 'win') {
    playToWin(world);
    return { screen: 'win' };
  }
  // Cover: the spices just taken, three items in the strip, the cabinet open.
  playToSpices(world);
  world.goTo('lemari');
  world.sayNow('Raka', MOMENTS.takeSpices);
  return { screen: 'play' };
}
