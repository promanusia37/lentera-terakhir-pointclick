// input.js — mouse and keyboard for the cottage.
// Hovering a hotspot glows it, names it and turns the cursor into a hand.
// Clicking the inventory picks an item up; clicking a hotspot uses it there.

import { CANVAS_W, CANVAS_H, INVENTORY_Y } from './config.js';
import { hotspotAt, slotAt, clickAt, clickInventory, restart } from './world.js';

export function createInput(canvas, world, onFrame) {
  const state = { hover: null, mouseX: 0, mouseY: 0 };

  function toScene(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((ev.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  function updateHover(x, y) {
    state.mouseX = x;
    state.mouseY = y;
    if (world.screen !== 'play') {
      state.hover = null;
      canvas.style.cursor = world.screen === 'title' ? 'pointer' : 'default';
      return;
    }
    if (y >= INVENTORY_Y) {
      state.hover = slotAt(x, y) ? 'inventory' : null;
      canvas.style.cursor = slotAt(x, y) ? 'pointer' : 'default';
      return;
    }
    const id = hotspotAt(x, y);
    state.hover = id;
    canvas.style.cursor = id ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (ev) => {
    const p = toScene(ev);
    updateHover(p.x, p.y);
  });

  canvas.addEventListener('click', (ev) => {
    const p = toScene(ev);
    if (world.screen === 'title') {
      clickAt(world, p.x, p.y);
      onFrame();
      return;
    }
    if (world.screen === 'win') return;
    if (p.y >= INVENTORY_Y) {
      clickInventory(world, p.x, p.y);
    } else {
      clickAt(world, p.x, p.y);
    }
    updateHover(p.x, p.y);
    onFrame();
  });

  window.addEventListener('keydown', (ev) => {
    if ((ev.key === 'r' || ev.key === 'R' || ev.key === 'Escape') && world.screen === 'win') {
      restart(world);
      onFrame();
    }
    if (ev.key === 'Escape' && world.screen === 'play') {
      world.selected = null;
      onFrame();
    }
  });

  return state;
}
