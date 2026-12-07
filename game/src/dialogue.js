// dialogue.js — every spoken line in Warung Senja. Mbok Darmi remembers what Raka
// has done: her greeting changes with the quest stage, and she comments on each
// step as it happens. Raka's own lines are the player's thoughts when examining
// things. Nothing here is copied from any other game; it is written for this warung.

/** Mbok Darmi's greeting, by quest stage — the NPC's memory of the story so far. */
export const MBOK_GREETINGS = [
  'Selamat sore, Nak. Duduk dulu... aduh, maaf, wedang jahenya belum bisa dibuat. Kunci lemari bumbunya hilang, entah ke mana.',
  'Kuncinya masih hilang, Nak. Terakhir kulihat Si Oren main-main di dekat lemari itu. Kucing nakal itu pasti yang mengambilnya.',
  'Nah, kuncinya ketemu! Cepat buka lemarinya, Nak — jahe dan gula aren ada di dalam.',
  'Jahe dan gula aren sudah di tangan. Sekarang rebus di ketel itu, Nak. Airnya sudah mendidih dari tadi.',
  'Wedangnya sudah jadi? Bawa ke sini, Nak — pelanggan sudah menunggu dari tadi sore.',
  'Ahh... hangatnya! Terima kasih, Nak. Warung ini hidup lagi berkat kamu. Duduklah, minum bersamaku.',
];

/** What Mbok Darmi says when Raka talks to her again mid-stage (she never repeats). */
export const MBOK_NUDGES = [
  'Coba tanya-tanya sekitar warung, Nak. Si Oren itu biang keroknya.',
  'Si Oren suka ikan asin, Nak. Di keranjang itu masih ada.',
  'Kunci itu pasti masih di dekat Si Oren. Kucing itu tidak jauh-jauh dari karungnya.',
  'Lemarinya dikunci, Nak. Kunci kuningan itu yang membukanya.',
  'Jahe dulu, baru gula aren. Jangan terbalik, nanti rasanya aneh.',
  'Wedangnya sudah mengepul? Angkat cangkirnya hati-hati, panas.',
];

/** Raka's thoughts when he examines each hotspot. */
export const EXAMINE = {
  lemariLocked: 'Lemari bumbu Mbok Darmi. Terkunci rapat — gembok kuningannya sudah berkarat. Kuncinya pasti ada di sekitar sini.',
  lemariOpen: 'Lemari bumbu sudah terbuka. Toples-toples jahe, gula aren, dan rempah lain berjejer rapi.',
  kucingHungry: 'Si Oren, kucing oren warung ini. Dia menatapku waspada... dan ada sesuatu yang berkilau di bawah cakarnya. Kunci!',
  kucingFed: 'Si Oren mendengkur puas. Kunci kuningan itu tergeletak di sampingnya — akhirnya!',
  keranjangEmpty: 'Keranjang ikan asin sudah kosong. Si Oren pasti senang sekali.',
  keranjangFull: 'Keranjang anyaman berisi ikan asin kering. Baunya menyengat — persis kesukaan kucing.',
  ketelCold: 'Ketel hitam di atas kompor. Airnya sudah mendidih, menunggu jahe dan gula aren.',
  ketelJahe: 'Jahe sudah masuk ke ketel. Tinggal gula aren, lalu tunggu sampai harum.',
  ketelBrewing: 'Wedang jahe sedang mendidih — uapnya mengepul, harumnya memenuhi warung.',
  radioOff: 'Radio tua Mbok Darmi. Masih berfungsi, katanya — tinggal putar tombolnya.',
  radioOn: 'Radio tua itu mengalunkan lagu keroncong pelan. Suasana warung jadi makin syahdu.',
  lentera: 'Lentera gantung itu menyala hangat. Cahayanya yang membuat warung ini terasa seperti rumah.',
  mbokBusy: 'Mbok Darmi tersenyum dari balik konter. Tangannya sibuk, tapi matanya memperhatikan setiap sudut warung.',
};

/** One-off lines spoken when a puzzle step lands. */
export const MOMENTS = {
  takeFish: 'Raka mengambil seekor ikan asin dari keranjang.',
  feedCat: 'Si Oren menyambar ikan asin itu, mendengkur keras... lalu menjatuhkan sesuatu yang berkilau. Kunci kuningan!',
  unlock: 'Klik! Gembok lemari bumbu terbuka. Di dalamnya: jahe segar dan gula aren.',
  takeSpices: 'Raka mengambil jahe dan gula aren dari lemari.',
  addJahe: 'Jahe masuk ke ketel. Air mendidih berdesis.',
  addGula: 'Gula aren masuk ke ketel. Wedang jahe mulai tercium harumnya.',
  brewed: 'Wedang jahe sudah jadi! Raka menuangkannya ke cangkir.',
  serve: 'Mbok Darmi menerima cangkir itu dengan kedua tangan, matanya berkaca-kaca.',
};

/** The win screen's lines, after the last cup is served. */
export const WIN_LINES = {
  title: 'Wedang Tersaji!',
  body: 'Mbok Darmi menyeruput wedang jahe panas itu dan tersenyum lebar. Pelanggan berdatangan, radio mengalun, dan warung senja kembali ramai seperti dulu.',
  hint: 'Terima kasih sudah membantu Warung Senja. Main lagi untuk skor yang lebih cepat!',
};

/** Pick the right Mbok greeting for the current stage. */
export function mbokGreeting(stage) {
  return MBOK_GREETINGS[Math.min(stage, MBOK_GREETINGS.length - 1)];
}

/** Pick the right nudge for the current stage. */
export function mbokNudge(stage) {
  return MBOK_NUDGES[Math.min(stage, MBOK_NUDGES.length - 1)];
}

/** The examine line for the kettle, depending on how far the brewing has gone. */
export function ketelLine(flags) {
  if (flags.brewed) return EXAMINE.ketelBrewing;
  if (flags.kettleJahe && flags.kettleGula) return EXAMINE.ketelBrewing;
  if (flags.kettleJahe) return EXAMINE.ketelJahe;
  return EXAMINE.ketelCold;
}

/** The examine line for the cat, depending on whether he has been fed. */
export function catLine(flags) {
  return flags.catFed ? EXAMINE.kucingFed : EXAMINE.kucingHungry;
}

/** The examine line for the cabinet, depending on whether it stands open. */
export function cabinetLine(flags) {
  return flags.cabinetOpen ? EXAMINE.lemariOpen : EXAMINE.lemariLocked;
}
