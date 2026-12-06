// config.js — fixed numbers for "Lentera Terakhir" (The Last Lighthouse).
// A single painted room: a lighthouse keeper's cottage at dusk.
// Canvas is 1280 x 720. The scene fills y 0..600, the inventory strip y 600..720.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const SCENE_H = 600;
export const INVENTORY_Y = 600;

// Fixed seed so every run paints the same stars, dust and waves.
export const SEED = 20261207;

// The palette: warm lamp light against a blue dusk.
export const COLORS = {
  wallTop: '#3a2f4d',
  wallBottom: '#241c33',
  floorTop: '#6b4a2f',
  floorBottom: '#4a2f1d',
  woodDark: '#3d2716',
  woodLight: '#8a5a33',
  brass: '#d9a441',
  brassDark: '#9a6f24',
  gold: '#ffd97a',
  seaDeep: '#16324a',
  seaLight: '#2c5a7a',
  skyDusk: '#e8865a',
  skyNight: '#2b3a67',
  lampGlow: 'rgba(255, 205, 110, 0.55)',
  panelBg: 'rgba(16, 10, 26, 0.88)',
  panelBorder: '#d9a441',
  textMain: '#f7ead0',
  textDim: '#c9b48f',
  miraDress: '#2e6f6a',
  miraApron: '#f2e3c2',
  miraHair: '#4a2c17',
  miraSkin: '#f0c297',
  catOrange: '#e08a3c',
  catCream: '#f6d9a8',
};

// Hotspot rectangles in scene coordinates (x, y, w, h).
export const HOTSPOTS = {
  telescope: { x: 960, y: 250, w: 220, h: 190, label: 'Brass telescope' },
  chest: { x: 330, y: 440, w: 240, h: 150, label: 'Locked sea-chest' },
  cat: { x: 600, y: 480, w: 200, h: 105, label: 'Oren, the sleeping cat' },
  mira: { x: 150, y: 180, w: 190, h: 400, label: 'Mira, the keeper' },
};

// Inventory slots in strip coordinates.
export const INVENTORY_SLOTS = [
  { id: 'key', name: 'Brass key', x: 170, y: 622, w: 180, h: 82 },
  { id: 'lantern', name: 'Oil lantern', x: 370, y: 622, w: 180, h: 82 },
];

// Every line of dialogue the game can say.
export const LINES = {
  intro: "The lamp went out at dusk. The ships need our light tonight — the great lens is in the sea-chest.",
  telescopeDark: "Too dark to see the ships… The telescope is missing its great lens.",
  telescopeLens: "The great lens clicks into place. Now look through the telescope and light the lamp!",
  chestLocked: "Locked tight. The brass key should fit this lock.",
  chestOpen: "The lock clicks open! Inside, wrapped in oilcloth: the great lens!",
  chestEmpty: "Only salt and old rope left inside.",
  catSleep: "Shhh… Oren is dreaming of fish. Let him sleep.",
  catWake: "Oren stretches, meows, and trots to the window. He knows the light is back.",
  miraLens: "You found the lens! Fit it into the telescope, quickly.",
  miraInstalled: "Look through the telescope — light the lamp!",
  miraDone: "We did it, Oren. The light is back on.",
  lanternTelescope: "The lantern's flame is too small to guide ships. The great lens is what we need.",
  lanternChest: "The lantern lights the lock, but it is still locked.",
  lanternCat: "Oren opens one eye, unimpressed, and goes back to sleep.",
  keyTelescope: "The key does not fit the telescope. It belongs to the sea-chest.",
  keyCat: "Oren just purrs. The key stays with you.",
  wrong: "That doesn't work here.",
};

export const OBJECTIVES = {
  start: 'Objective: open the sea-chest and find the great lens.',
  lens: 'Objective: fit the great lens into the telescope.',
  installed: 'Objective: look through the telescope and light the lamp!',
  done: 'The light is back on. Ships can find the shore tonight.',
};
