// main.js — wiring: canvas, world, input and the animation loop.
// A ?shot= preset renders exactly one frozen frame (for screenshots);
// normal play runs the loop so the lamp flickers and the cat breathes.

import { CANVAS_W, CANVAS_H } from './config.js';
import { createWorld } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { applyShot, SHOT_TIME } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = createWorld();
const input = createInput(canvas, world, () => render(ctx, world, performance.now(), input.hover));

// Exposed for play-testing: the automation can read and drive the game.
window.__world = world;
window.__input = input;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const applied = applyShot(world, shot);
  if (applied) {
    render(ctx, world, SHOT_TIME, null);
    window.__shot = applied;
  } else {
    render(ctx, world, SHOT_TIME, null);
  }
} else {
  const loop = (t) => {
    render(ctx, world, t, input.hover);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
