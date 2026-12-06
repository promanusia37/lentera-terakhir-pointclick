// world.js — the state of the cottage and the puzzle logic.
// One small story, solved in order: key -> chest -> lens -> telescope -> light.
// Nothing here can dead-end: a wrong combination only answers with a gentle line.

import { HOTSPOTS, INVENTORY_SLOTS, LINES, OBJECTIVES } from './config.js';

export function createWorld() {
  return {
    screen: 'title', // 'title' | 'play' | 'win'
    chestOpen: false,
    hasLens: false,
    lensInstalled: false,
    lampLit: false,
    catAwake: false,
    selected: null, // 'key' | 'lantern' | null
    dialogue: null, // { speaker, text }
    dialogueShownAt: 0,
    objective: OBJECTIVES.start,
    clicks: 0,
    startedAt: 0,
  };
}

// Say a line out loud. `speaker` is shown in front of the text.
export function say(world, speaker, text) {
  world.dialogue = { speaker, text };
  world.dialogueShownAt = 0;
}

// Which hotspot (if any) sits under a scene point.
export function hotspotAt(x, y) {
  for (const id of ['telescope', 'chest', 'cat', 'mira']) {
    const h = HOTSPOTS[id];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

// Which inventory slot (if any) sits under a strip point.
export function slotAt(x, y) {
  for (const slot of INVENTORY_SLOTS) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot.id;
  }
  return null;
}

// The current objective line for the top of the screen.
export function currentObjective(world) {
  if (world.lampLit) return OBJECTIVES.done;
  if (world.lensInstalled) return OBJECTIVES.installed;
  if (world.hasLens) return OBJECTIVES.lens;
  return OBJECTIVES.start;
}

function useSelectedOn(world, target) {
  // Returns true when the selected item was spent on this target.
  if (world.selected === 'key' && target === 'telescope') {
    say(world, 'Mira', LINES.keyTelescope);
    world.selected = null;
    return true;
  }
  if (world.selected === 'key' && target === 'cat') {
    say(world, 'Mira', LINES.keyCat);
    world.selected = null;
    return true;
  }
  if (world.selected === 'lantern' && target === 'telescope') {
    say(world, 'Mira', LINES.lanternTelescope);
    world.selected = null;
    return true;
  }
  if (world.selected === 'lantern' && target === 'chest') {
    say(world, 'Mira', LINES.lanternChest);
    world.selected = null;
    return true;
  }
  if (world.selected === 'lantern' && target === 'cat') {
    say(world, 'Mira', LINES.lanternCat);
    world.selected = null;
    return true;
  }
  if (world.selected !== null) {
    say(world, 'Mira', LINES.wrong);
    world.selected = null;
    return true;
  }
  return false;
}

function clickTelescope(world) {
  if (world.lampLit) return;
  if (useSelectedOn(world, 'telescope')) return;
  if (world.lensInstalled) {
    world.lampLit = true;
    world.catAwake = true;
    world.screen = 'win';
    world.objective = OBJECTIVES.done;
    say(world, 'Mira', LINES.miraDone);
    return;
  }
  if (world.hasLens) {
    world.lensInstalled = true;
    world.hasLens = false;
    world.objective = OBJECTIVES.installed;
    say(world, 'Mira', LINES.telescopeLens);
    return;
  }
  say(world, 'Mira', LINES.telescopeDark);
}

function clickChest(world) {
  if (useSelectedOn(world, 'chest')) return;
  if (!world.chestOpen) {
    say(world, 'Mira', LINES.chestLocked);
    return;
  }
  say(world, 'Mira', LINES.chestEmpty);
}

// The key is the one item that opens the chest: handle it before the generic
// "wrong combination" path so the puzzle's first step always works.
function clickChestWithKey(world) {
  world.chestOpen = true;
  world.hasLens = true;
  world.selected = null;
  world.objective = OBJECTIVES.lens;
  say(world, 'Mira', LINES.chestOpen);
}

function clickCat(world) {
  if (useSelectedOn(world, 'cat')) return;
  if (world.catAwake || world.lampLit) {
    say(world, 'Oren', LINES.catWake);
    return;
  }
  say(world, 'Mira', LINES.catSleep);
}

function clickMira(world) {
  if (useSelectedOn(world, 'mira')) return;
  if (world.lensInstalled) {
    say(world, 'Mira', LINES.miraInstalled);
    return;
  }
  if (world.hasLens) {
    say(world, 'Mira', LINES.miraLens);
    return;
  }
  say(world, 'Mira', LINES.intro);
}

// One click on the scene. Returns the hotspot id clicked, or null.
export function clickAt(world, x, y) {
  world.clicks++;
  if (world.screen === 'title') {
    world.screen = 'play';
    world.startedAt = 0;
    say(world, 'Mira', LINES.intro);
    return 'begin';
  }
  if (world.screen === 'win') return 'win';
  const id = hotspotAt(x, y);
  if (id === null) {
    world.selected = null; // clicking empty floor puts the item away
    return null;
  }
  // The key opens the chest: check that before the generic item-use path.
  if (id === 'chest' && !world.chestOpen && world.selected === 'key') {
    clickChestWithKey(world);
    return id;
  }
  if (id === 'telescope') clickTelescope(world);
  else if (id === 'chest') clickChest(world);
  else if (id === 'cat') clickCat(world);
  else if (id === 'mira') clickMira(world);
  return id;
}

// One click on the inventory strip. Toggles the selected item.
export function clickInventory(world, x, y) {
  const id = slotAt(x, y);
  if (id === null) return null;
  world.selected = world.selected === id ? null : id;
  return id;
}

// Restart from the win screen (R or Esc).
export function restart(world) {
  const fresh = createWorld();
  fresh.screen = 'play';
  Object.assign(world, fresh);
  say(world, 'Mira', LINES.intro);
}
