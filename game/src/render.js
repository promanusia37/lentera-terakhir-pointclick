// render.js — every picture in the game, painted on one canvas.
// No images, no fonts from the network: shapes, gradients and canvas text only.
// The scene is the keeper's cottage at dusk: warm lamp light, a window on the
// sea and the lighthouse, Mira the keeper, Oren the ginger cat, and the
// sea-chest that hides the great lens.

import { CANVAS_W, CANVAS_H, SCENE_H, COLORS, HOTSPOTS, INVENTORY_SLOTS } from './config.js';
import { currentObjective } from './world.js';
import { scatter } from './random.js';

// Fixed sparkle fields, painted the same on every load.
const STARS = scatter(11, 26, 900, 70, 260, 130);
const DUST = scatter(23, 18, 80, 120, 1100, 380);
const WAVES = scatter(37, 22, 900, 300, 260, 70);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, COLORS.wallTop);
  g.addColorStop(1, COLORS.wallBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  // Wooden wainscot along the bottom of the wall.
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(0, 470, CANVAS_W, 30);
  ctx.fillStyle = COLORS.woodLight;
  ctx.fillRect(0, 470, CANVAS_W, 4);
  // A framed chart of the coast, for warmth.
  ctx.fillStyle = '#2c2138';
  ctx.fillRect(60, 60, 130, 100);
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 60, 130, 100);
  ctx.strokeStyle = '#7fb3c8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(70, 140);
  ctx.bezierCurveTo(100, 90, 140, 130, 180, 85);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('THE COAST', 82, 185);
}

function drawWindow(ctx, world, t) {
  const x = 880, y = 55, w = 320, h = 330;
  // Sky: dusk orange melting into night blue.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, COLORS.skyDusk);
  sky.addColorStop(0.55, '#7a4a6e');
  sky.addColorStop(1, COLORS.skyNight);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Stars, already out over the sea.
  for (const s of STARS) {
    ctx.globalAlpha = s.a * (0.7 + 0.3 * Math.sin(t / 900 + s.x));
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The sea.
  const sea = ctx.createLinearGradient(0, y + 210, 0, y + h);
  sea.addColorStop(0, COLORS.seaLight);
  sea.addColorStop(1, COLORS.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(x, y + 210, w, h - 210);
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.5)';
  ctx.lineWidth = 2;
  for (const wv of WAVES) {
    ctx.beginPath();
    ctx.moveTo(wv.x - 14, wv.y);
    ctx.quadraticCurveTo(wv.x, wv.y - 4, wv.x + 14, wv.y);
    ctx.stroke();
  }
  // The lighthouse on its rock, dark against the sky — and its beam when lit.
  ctx.fillStyle = '#1c1426';
  ctx.beginPath();
  ctx.moveTo(1010, y + 210);
  ctx.lineTo(1050, y + 120);
  ctx.lineTo(1085, y + 120);
  ctx.lineTo(1125, y + 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1426';
  ctx.fillRect(1042, y + 60, 52, 62);
  ctx.fillStyle = world.lampLit ? '#ffe9a8' : '#3a2c4e';
  ctx.fillRect(1048, y + 68, 40, 26);
  if (world.lampLit) {
    // The beam sweeps left across the sea, bright at the lamp, fading out.
    const beam = ctx.createLinearGradient(1050, y + 80, 880, y + 60);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(1050, y + 68);
    ctx.lineTo(880, y + 30);
    ctx.lineTo(880, y + 120);
    ctx.lineTo(1050, y + 96);
    ctx.closePath();
    ctx.fill();
    // A second, fainter sweep to the right so the light feels alive.
    const beam2 = ctx.createLinearGradient(1090, y + 80, 1200, y + 60);
    beam2.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    beam2.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam2;
    ctx.beginPath();
    ctx.moveTo(1090, y + 72);
    ctx.lineTo(1200, y + 44);
    ctx.lineTo(1200, y + 106);
    ctx.lineTo(1090, y + 96);
    ctx.closePath();
    ctx.fill();
  }
  // Window frame and crossbars.
  ctx.strokeStyle = COLORS.woodDark;
  ctx.lineWidth = 12;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // Warm curtains at the sides.
  ctx.fillStyle = '#7a2e3a';
  ctx.fillRect(x - 18, y - 8, 34, h + 16);
  ctx.fillRect(x + w - 16, y - 8, 34, h + 16);
}

function drawFloorAndRug(ctx) {
  const g = ctx.createLinearGradient(0, 470, 0, SCENE_H);
  g.addColorStop(0, COLORS.floorTop);
  g.addColorStop(1, COLORS.floorBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, CANVAS_W, SCENE_H - 470);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 500; y < SCENE_H; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }
  // The rug Oren sleeps on.
  ctx.fillStyle = '#8a2f3c';
  ellipse(ctx, 700, 540, 190, 52);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ellipse(ctx, 700, 540, 165, 42);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 217, 122, 0.6)';
  ellipse(ctx, 700, 540, 130, 30);
  ctx.stroke();
}

function drawTelescope(ctx, world, t) {
  const bob = Math.sin(t / 700) * 1.5;
  ctx.save();
  ctx.translate(1070, 330 + bob);
  ctx.rotate(-0.5);
  // Tripod legs.
  ctx.strokeStyle = COLORS.woodDark;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(-34, 108);
  ctx.moveTo(0, 30);
  ctx.lineTo(34, 108);
  ctx.moveTo(0, 30);
  ctx.lineTo(0, 112);
  ctx.stroke();
  // Brass tube, wide at the front.
  const tube = ctx.createLinearGradient(-110, 0, 110, 0);
  tube.addColorStop(0, COLORS.brassDark);
  tube.addColorStop(0.5, COLORS.brass);
  tube.addColorStop(1, COLORS.brassDark);
  ctx.fillStyle = tube;
  ctx.fillRect(-110, -16, 220, 32);
  ctx.fillStyle = COLORS.brassDark;
  ctx.fillRect(88, -24, 24, 48);
  ctx.fillStyle = world.lensInstalled || world.lampLit ? '#bfe8ff' : '#22303e';
  ctx.beginPath();
  ctx.arc(114, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  if (world.lensInstalled || world.lampLit) {
    ctx.fillStyle = 'rgba(191, 232, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(114, 0, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.brassDark;
  ctx.fillRect(-118, -10, 12, 20);
  ctx.restore();
}

function drawChest(ctx, world) {
  const x = 330, y = 440, w = 240, h = 150;
  ctx.fillStyle = '#5a3a1e';
  roundRect(ctx, x, y + 40, w, h - 40, 10);
  ctx.fill();
  // Lid: closed, or swung open.
  if (world.chestOpen) {
    ctx.save();
    ctx.translate(x + 40, y + 42);
    ctx.rotate(-0.8);
    ctx.fillStyle = '#6b4423';
    roundRect(ctx, 0, -44, w - 20, 48, 10);
    ctx.fill();
    ctx.restore();
    // The great lens glows inside the open chest.
    const glow = ctx.createRadialGradient(x + w / 2, y + 70, 4, x + w / 2, y + 70, 60);
    glow.addColorStop(0, 'rgba(191, 232, 255, 0.9)');
    glow.addColorStop(1, 'rgba(191, 232, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 70, 60, 0, Math.PI * 2);
    ctx.fill();
    if (world.hasLens) {
      ctx.fillStyle = '#bfe8ff';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 72, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLORS.brass;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 72, 30, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#6b4423';
    roundRect(ctx, x, y, w, 52, 10);
    ctx.fill();
    // Brass bands and the padlock.
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(x + 30, y, 14, h);
    ctx.fillRect(x + w - 44, y, 14, h);
    ctx.fillStyle = COLORS.brassDark;
    ctx.fillRect(x + w / 2 - 16, y + 26, 32, 34);
    ctx.strokeStyle = COLORS.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 26, 12, Math.PI, 0);
    ctx.stroke();
  }
}

function drawMira(ctx, world, t) {
  const x = 245, y = 180;
  const breathe = Math.sin(t / 900) * 2;
  ctx.save();
  ctx.translate(x, y + breathe * 0.3);
  // Long dress.
  ctx.fillStyle = COLORS.miraDress;
  ctx.beginPath();
  ctx.moveTo(-58, 400);
  ctx.quadraticCurveTo(-70, 240, -34, 150);
  ctx.lineTo(34, 150);
  ctx.quadraticCurveTo(70, 240, 58, 400);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = COLORS.miraApron;
  ctx.beginPath();
  ctx.moveTo(-30, 170);
  ctx.lineTo(30, 170);
  ctx.lineTo(44, 380);
  ctx.lineTo(-44, 380);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Arms: one resting, one pointing toward the chest.
  ctx.strokeStyle = COLORS.miraSkin;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, 175);
  ctx.quadraticCurveTo(-52, 240, -40, 300);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(28, 175);
  ctx.quadraticCurveTo(64, 220, 88, 205);
  ctx.stroke();
  // Head and hair bun.
  ctx.fillStyle = COLORS.miraSkin;
  ctx.beginPath();
  ctx.arc(0, 105, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.miraHair;
  ctx.beginPath();
  ctx.arc(0, 88, 44, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 52, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.brass;
  ctx.fillRect(-4, 66, 8, 8);
  // Face: warm eyes, a small smile.
  ctx.fillStyle = '#241c33';
  ctx.beginPath();
  ctx.arc(-15, 102, 4, 0, Math.PI * 2);
  ctx.arc(15, 102, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a2a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 118, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // A brass hairpin glint.
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(24, 66, 14, 3);
  ctx.restore();
  // Name tag above her head, clear of the inventory strip.
  ctx.fillStyle = 'rgba(16, 10, 26, 0.75)';
  roundRect(ctx, x - 52, y - 18, 104, 26, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIRA', x, y);
  ctx.textAlign = 'left';
}

function drawCat(ctx, world, t) {
  const x = 700, y = 540;
  const breathe = world.catAwake ? 0 : Math.sin(t / 600) * 3;
  ctx.save();
  ctx.translate(x, y);
  // Curled body.
  ctx.fillStyle = COLORS.catOrange;
  ellipse(ctx, 0, 0, 62, 30 + breathe * 0.4);
  ctx.fill();
  // Stripes.
  ctx.strokeStyle = '#a85f1c';
  ctx.lineWidth = 4;
  for (const sx of [-36, -12, 12, 36]) {
    ctx.beginPath();
    ctx.moveTo(sx, -24);
    ctx.quadraticCurveTo(sx + 4, -8, sx, 6);
    ctx.stroke();
  }
  // Head resting on paws (or raised, once awake).
  const hy = world.catAwake ? -34 : -14;
  ctx.fillStyle = COLORS.catOrange;
  ctx.beginPath();
  ctx.arc(-58, hy, 24, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(-76, hy - 14);
  ctx.lineTo(-70, hy - 34);
  ctx.lineTo(-58, hy - 18);
  ctx.closePath();
  ctx.moveTo(-44, hy - 16);
  ctx.lineTo(-38, hy - 34);
  ctx.lineTo(-30, hy - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.catCream;
  ctx.beginPath();
  ctx.arc(-58, hy + 12, 12, 0, Math.PI * 2);
  ctx.fill();
  if (world.catAwake) {
    ctx.fillStyle = '#241c33';
    ctx.beginPath();
    ctx.arc(-64, hy - 2, 3.5, 0, Math.PI * 2);
    ctx.arc(-50, hy - 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c65a6a';
    ctx.beginPath();
    ctx.arc(-57, hy + 8, 4, 0, Math.PI * 2);
    ctx.fill();
    // Tail up, awake.
    ctx.strokeStyle = COLORS.catOrange;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(58, 0);
    ctx.quadraticCurveTo(88, -10, 84, -44);
    ctx.stroke();
  } else {
    // Closed eyes: two soft curves. Tail curled around the body.
    ctx.strokeStyle = '#5a3410';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-64, hy - 2, 6, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.arc(-50, hy - 2, 6, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    ctx.strokeStyle = COLORS.catOrange;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(58, 4);
    ctx.quadraticCurveTo(84, 16, 62, 26);
    ctx.stroke();
  }
  ctx.restore();
  // Name tag above the rug, clear of the inventory strip.
  ctx.fillStyle = 'rgba(16, 10, 26, 0.75)';
  roundRect(ctx, x - 52, y - 78, 104, 26, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(world.catAwake ? 'OREN — AWAKE!' : 'OREN', x, y - 60);
  ctx.textAlign = 'left';
}

function drawLampGlow(ctx, world, t) {
  // The hanging lamp over the table, and its warm pool of light.
  const x = 620, y = 60;
  ctx.strokeStyle = '#1c1426';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, y);
  ctx.stroke();
  const flicker = 0.85 + 0.15 * Math.sin(t / 300) * Math.sin(t / 137);
  const glow = ctx.createRadialGradient(x, y + 30, 10, x, y + 30, 260 * flicker);
  glow.addColorStop(0, 'rgba(255, 205, 110, 0.5)');
  glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  ctx.fillStyle = COLORS.brassDark;
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 6);
  ctx.lineTo(x + 26, y + 6);
  ctx.lineTo(x + 14, y + 44);
  ctx.lineTo(x - 14, y + 44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = world.lampLit ? '#fff3c4' : '#ffd97a';
  ellipse(ctx, x, y + 32, 12, 16);
  ctx.fill();
  // Dust motes drifting in the lamplight.
  for (const d of DUST) {
    ctx.globalAlpha = d.a * 0.5;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(d.x + Math.sin(t / 1600 + d.y) * 6, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHotspotGlow(ctx, hover, t) {
  if (!hover) return;
  const h = HOTSPOTS[hover];
  if (!h) return;
  const pulse = 0.55 + 0.25 * Math.sin(t / 250);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 6]);
  roundRect(ctx, h.x - 8, h.y - 8, h.w + 16, h.h + 16, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(16, 10, 26, 0.9)';
  const label = h.label;
  ctx.font = 'bold 18px Georgia, serif';
  const tw = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(CANVAS_W - tw - 28, h.x + h.w / 2 - tw / 2 - 12));
  const ly = Math.max(8, h.y - 36);
  roundRect(ctx, lx, ly, tw + 24, 30, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(label, lx + 12, ly + 21);
  ctx.restore();
}

function drawDialogue(ctx, world) {
  if (!world.dialogue) return;
  const { speaker, text } = world.dialogue;
  ctx.fillStyle = COLORS.panelBg;
  roundRect(ctx, 24, 14, CANVAS_W - 48, 84, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, 24, 14, CANVAS_W - 48, 84, 12);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(speaker + ':', 44, 44);
  ctx.fillStyle = COLORS.textMain;
  ctx.font = '19px Georgia, serif';
  // Wrap the line so it never runs past the panel.
  const words = text.split(' ');
  let line = '';
  let y = 74;
  for (const word of words) {
    const test = line === '' ? word : line + ' ' + word;
    if (ctx.measureText(test).width > CANVAS_W - 100 && line !== '') {
      ctx.fillText(line, 44, y);
      line = word;
      y += 22;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, 44, y);
}

function drawObjective(ctx, world) {
  ctx.fillStyle = 'rgba(16, 10, 26, 0.7)';
  roundRect(ctx, 24, 108, CANVAS_W - 48, 30, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(currentObjective(world), 40, 128);
}

function drawKeyIcon(ctx, x, y, selected) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, 4);
  ctx.lineTo(34, 4);
  ctx.moveTo(26, 4);
  ctx.lineTo(26, 14);
  ctx.moveTo(34, 4);
  ctx.lineTo(34, 14);
  ctx.stroke();
  ctx.restore();
}

function drawLanternIcon(ctx, x, y, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = COLORS.brassDark;
  ctx.fillRect(-12, -18, 24, 8);
  ctx.fillRect(-14, 14, 28, 6);
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(-12, -10, 24, 24);
  ctx.fillStyle = lit ? '#fff3c4' : '#ffd97a';
  ellipse(ctx, 0, 2, 7, 9);
  ctx.fill();
  ctx.restore();
}

function drawInventory(ctx, world) {
  ctx.fillStyle = '#1d1428';
  ctx.fillRect(0, 600, CANVAS_W, 120);
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(0, 600, CANVAS_W, 6);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('INVENTORY', 24, 650);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click an item, then click where to use it.', 600, 648);
  for (const slot of INVENTORY_SLOTS) {
    const isSelected = world.selected === slot.id;
    ctx.fillStyle = isSelected ? '#3d2c14' : '#2a1e33';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.fill();
    ctx.strokeStyle = isSelected ? COLORS.gold : '#5a4468';
    ctx.lineWidth = isSelected ? 3 : 2;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.stroke();
    if (slot.id === 'key') drawKeyIcon(ctx, slot.x + 28, slot.y + 36, isSelected);
    else drawLanternIcon(ctx, slot.x + 28, slot.y + 36, true);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(slot.name, slot.x + 70, slot.y + 38);
    ctx.fillStyle = COLORS.textDim;
    ctx.font = '13px Georgia, serif';
    ctx.fillText(isSelected ? 'selected — pick a target' : 'click to pick up', slot.x + 70, slot.y + 60);
  }
  // The lens rides in Mira's pocket once found: show it as a small note.
  if (world.hasLens) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('✦ Great lens — in Mira’s pocket', 600, 682);
  }
  if (world.lensInstalled) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('✦ Great lens — fitted in the telescope', 600, 682);
  }
}

function drawTitle(ctx, world, t) {
  ctx.fillStyle = 'rgba(12, 8, 20, 0.62)';
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('LENTERA TERAKHIR', CANVAS_W / 2, 240);
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('The Last Lighthouse', CANVAS_W / 2, 292);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText('A point-and-click tale: find the great lens, light the lamp, guide the ships home.', CANVAS_W / 2, 340);
  const blink = 0.6 + 0.4 * Math.sin(t / 400);
  ctx.globalAlpha = blink;
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', CANVAS_W / 2, 430);
  ctx.globalAlpha = 1;
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText('Mouse to explore · Click hotspots · Esc / R to restart', CANVAS_W / 2, 480);
  ctx.textAlign = 'left';
}

function drawWin(ctx, world, t) {
  ctx.fillStyle = 'rgba(12, 8, 20, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('THE LIGHT IS BACK ON', CANVAS_W / 2, 220);
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('Ships can find the shore tonight.', CANVAS_W / 2, 268);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Mira relights the lamp. Oren wakes, stretches, and watches the beam sweep the sea.', CANVAS_W / 2, 310);
  const blink = 0.6 + 0.4 * Math.sin(t / 400);
  ctx.globalAlpha = blink;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Press R to play again', CANVAS_W / 2, 380);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// The one frame the game paints. `t` is milliseconds; shot presets pass 0.
export function render(ctx, world, t, hover) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawWall(ctx);
  drawWindow(ctx, world, t);
  drawFloorAndRug(ctx);
  drawChest(ctx, world);
  drawTelescope(ctx, world, t);
  drawMira(ctx, world, t);
  drawCat(ctx, world, t);
  drawLampGlow(ctx, world, t);
  if (world.screen === 'play' || world.screen === 'win') {
    drawHotspotGlow(ctx, hover, t);
    drawDialogue(ctx, world);
    drawObjective(ctx, world);
  }
  drawInventory(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world, t);
  if (world.screen === 'win') drawWin(ctx, world, t);
}
