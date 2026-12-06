// shots.js — deterministic presets for the screenshots (?shot=...&seed=...).
// Each preset sets the exact game state, so a screenshot is one frame of the
// real game, taken by its own code, never staged in an editor.

import { LINES } from './config.js';
import { say } from './world.js';

// Fixed render time for every preset: no flicker, no drift between runs.
export const SHOT_TIME = 0;

export function applyShot(world, name) {
  if (name === 'start') {
    world.screen = 'title';
    world.dialogue = null;
    return 'start';
  }
  if (name === 'play') {
    world.screen = 'play';
    say(world, 'Mira', LINES.intro);
    return 'play';
  }
  if (name === 'dialogue') {
    world.screen = 'play';
    world.chestOpen = true;
    world.hasLens = true;
    world.objective = 'Objective: fit the great lens into the telescope.';
    say(world, 'Mira', LINES.chestOpen);
    return 'dialogue';
  }
  if (name === 'end') {
    world.screen = 'win';
    world.chestOpen = true;
    world.lensInstalled = true;
    world.lampLit = true;
    world.catAwake = true;
    world.objective = 'The light is back on. Ships can find the shore tonight.';
    say(world, 'Mira', 'We did it, Oren. The light is back on.');
    return 'end';
  }
  return null;
}

export const SHOT_NAMES = ['start', 'play', 'dialogue', 'end'];
