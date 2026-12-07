// config.js — every fixed number and name of Warung Senja lives here: the canvas,
// the walk band, the hotspots with their stand points, the items, and the quest stages.
// Nothing here moves; main.js and puzzles.js read it and art.js draws from it.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

/** The band of ground Raka can walk on (top edge, bottom edge). */
export const WALK_TOP = 612;
export const WALK_BOTTOM = 712;
export const WALK_SPEED = 250;

/** Where Raka starts the game, on the dirt path at the left of the warung. */
export const PLAYER_START = { x: 190, y: 668 };

/**
 * Hotspots: id, display name, the point the player clicks, the radius that counts as a
 * hit, the ground point Raka walks to before acting, and the verb the cursor shows.
 * The first three are the ones the cover screenshot must show as usable.
 */
export const HOTSPOTS = [
  { id: 'mbok', name: 'Mbok Darmi', x: 1012, y: 512, r: 78, stand: { x: 918, y: 668 }, verb: 'Bicara' },
  { id: 'lemari', name: 'Lemari Bumbu', x: 872, y: 452, r: 58, stand: { x: 872, y: 668 }, verb: 'Buka' },
  { id: 'kucing', name: 'Si Oren', x: 566, y: 648, r: 58, stand: { x: 636, y: 682 }, verb: 'Beri' },
  { id: 'keranjang', name: 'Keranjang Ikan', x: 416, y: 636, r: 56, stand: { x: 486, y: 682 }, verb: 'Ambil' },
  { id: 'ketel', name: 'Ketel & Kompor', x: 756, y: 556, r: 62, stand: { x: 800, y: 682 }, verb: 'Masak' },
  { id: 'radio', name: 'Radio Tua', x: 296, y: 586, r: 52, stand: { x: 356, y: 682 }, verb: 'Dengarkan' },
  { id: 'lentera', name: 'Lentera Gantung', x: 700, y: 296, r: 48, stand: { x: 700, y: 668 }, verb: 'Lihat' },
];

/** Items that can sit in the inventory strip, in the order they are earned. */
export const ITEMS = {
  ikan: { id: 'ikan', name: 'Ikan Asin', short: 'Ikan', color: '#d9a05b', blurb: 'Ikan asin kering, kesukaan Si Oren.' },
  kunci: { id: 'kunci', name: 'Kunci Kuningan', short: 'Kunci', color: '#e8c15a', blurb: 'Kunci lemari bumbu, masih hangat.' },
  jahe: { id: 'jahe', name: 'Jahe', short: 'Jahe', color: '#e8b04b', blurb: 'Rimpang jahe segar, wangi menyengat.' },
  gula: { id: 'gula', name: 'Gula Aren', short: 'Gula', color: '#8a5a2b', blurb: 'Gula aren padat, manis legit.' },
  wedang: { id: 'wedang', name: 'Wedang Jahe', short: 'Wedang', color: '#c96a2e', blurb: 'Secangkir wedang jahe panas, mengepul.' },
};

/** Quest stages: 0 = baru datang, 5 = wedang tersaji (menang). */
export const STAGES = [
  { id: 0, task: 'Sapa Mbok Darmi di warung.' },
  { id: 1, task: 'Cari kunci lemari bumbu yang hilang.' },
  { id: 2, task: 'Buka lemari bumbu dengan kunci.' },
  { id: 3, task: 'Rebus jahe dan gula aren di ketel.' },
  { id: 4, task: 'Sajikan wedang jahe ke Mbok Darmi.' },
  { id: 5, task: 'Wedang tersaji — warung kembali ramai!' },
];

/** Points per solved step; the win adds a time bonus on top. */
export const STEP_POINTS = { bicara: 50, ikan: 100, kucing: 150, lemari: 150, rebus: 200, saji: 250 };
export const TIME_BONUS_MAX = 300;

/** Typewriter speed for dialogue lines, in characters per second. */
export const TYPE_SPEED = 34;

/** Find a hotspot by id, or undefined when the id is not one. */
export function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id);
}

/** The current quest task line for a stage number. */
export function taskForStage(stage) {
  const found = STAGES.find((entry) => entry.id === stage);
  return found ? found.task : STAGES[STAGES.length - 1].task;
}
