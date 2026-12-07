// main.js — the stage manager. It runs the loop, walks the keeper to what
// was clicked, plays the dialogue the story hands back, keeps the
// inventory strip and the hotspot labels honest, and stages the frozen
// moments the screenshots are taken from.

import { STAGE_W, STAGE_H, FLOOR_Y, OBJECTIVES } from './config.js';
import { newStory, interact, useItem, lookAt } from './puzzles.js';
import { hotspotsFor, hotspotAt } from './world.js';
import { drawScene } from './render.js';
import { drawKeeper, drawPortrait } from './character.js';
import { ITEMS, drawItemPortrait } from './inventory.js';
import { openingNarration } from './dialogue.js';
import { applyShot } from './shots.js';
import { startAmbience, soundClick, soundChime, soundSplash, toggleAudio } from './audio.js';

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const frozen = shotName !== null;
const frozenT = Number.parseFloat(params.get('t') ?? '2.4');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const stage = document.getElementById('stage');
const labelsEl = document.getElementById('labels');
const cursorChip = document.getElementById('cursorChip');
const toastEl = document.getElementById('toast');
const dlgEl = document.getElementById('dialogue');
const dlgWho = document.getElementById('dlgWho');
const dlgLine = document.getElementById('dlgLine');
const dlgChoices = document.getElementById('dlgChoices');
const faceCanvas = document.getElementById('faceCanvas');
const slotsEl = document.getElementById('slots');
const verbText = document.getElementById('verbText');
const objectiveText = document.getElementById('objectiveText');

const story = newStory();
let keeper = { x: 430, facing: 1, walking: false, targetX: null, after: null };
let mouse = { x: 640, y: 360, inside: false };
let showLabels = true;
let toastTimer = 0;

// ---------- dialogue player ----------
let dlgQueue = [];
let dlgCurrent = null;
let dlgGoto = null;

function playBeats(beats, gotoScene) {
  dlgQueue = [...beats];
  dlgGoto = gotoScene || null;
  nextBeat();
}

function nextBeat() {
  dlgCurrent = dlgQueue.shift() || null;
  if (!dlgCurrent) {
    dlgEl.style.display = 'none';
    if (dlgGoto) { story.scene = dlgGoto; keeper.x = story.scene === 'corridor' ? 300 : story.scene === 'shore' ? 300 : keeper.x; dlgGoto = null; }
    refreshLabels();
    return;
  }
  dlgEl.style.display = 'block';
  dlgChoices.innerHTML = '';
  if (dlgCurrent.choices) {
    dlgWho.textContent = 'Captain';
    dlgLine.textContent = 'What will you ask the old turtle?';
    drawPortrait(faceCanvas.getContext('2d'), 'captain', 168, 168);
    for (const choice of dlgCurrent.choices) {
      const el = document.createElement('span');
      el.className = 'choice';
      el.textContent = choice.label;
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        soundClick();
        dlgQueue = [...choice.beats, ...dlgQueue];
        nextBeat();
      });
      dlgChoices.appendChild(el);
    }
    return;
  }
  dlgWho.textContent = dlgCurrent.name || 'Nami';
  // a line may carry *emphasis* in asterisks — render it as italics,
  // never as raw symbols (the text is ours, so a small safe parse is fine)
  dlgLine.innerHTML = '';
  for (const part of dlgCurrent.line.split(/(\*[^*]+\*)/g)) {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      const em = document.createElement('em');
      em.textContent = part.slice(1, -1);
      dlgLine.appendChild(em);
    } else if (part) {
      dlgLine.appendChild(document.createTextNode(part));
    }
  }
  drawPortrait(faceCanvas.getContext('2d'), dlgCurrent.who === 'captain' ? 'captain' : 'nami', 168, 168);
}

dlgEl.addEventListener('click', () => {
  if (dlgCurrent && !dlgCurrent.choices) { soundClick(); nextBeat(); }
});

// ---------- inventory strip ----------
function renderInventory() {
  slotsEl.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const slot = document.createElement('div');
    const itemId = story.inventory[i];
    slot.className = 'slot' + (itemId ? ' full' : '') + (story.selectedItem === itemId && itemId ? ' sel' : '');
    if (itemId) {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 112;
      drawItemPortrait(c.getContext('2d'), itemId, 128, 112);
      slot.appendChild(c);
      const nm = document.createElement('div');
      nm.className = 'nm';
      nm.textContent = ITEMS[itemId].name;
      slot.appendChild(nm);
      slot.title = ITEMS[itemId].blurb;
      slot.addEventListener('click', () => {
        soundClick();
        story.selectedItem = story.selectedItem === itemId ? null : itemId;
        verbText.textContent = story.selectedItem ? `Use ${ITEMS[itemId].name} on…` : 'Walk to…';
        renderInventory();
      });
    }
    slotsEl.appendChild(slot);
  }
  objectiveText.textContent = story.objective;
}

// ---------- hotspot labels ----------
function refreshLabels() {
  labelsEl.innerHTML = '';
  if (!showLabels || (dlgCurrent && !frozen)) return;
  for (const h of hotspotsFor(story.scene, story)) {
    const chip = document.createElement('div');
    const done = h.doneWhen && h.doneWhen(story);
    chip.className = done ? 'chip done' : 'chip';
    chip.textContent = done && h.labelDone ? h.labelDone : `${h.verb} ${h.name}`;
    chip.style.left = `${h.label[0]}px`;
    chip.style.top = `${h.label[1]}px`;
    chip.style.transform = 'translate(-50%, -100%)';
    labelsEl.appendChild(chip);
  }
}

// ---------- toast ----------
function showToast(text) {
  toastEl.textContent = text;
  toastEl.style.display = 'block';
  toastTimer = 2.6;
}

// ---------- walking & acting ----------
function walkTo(x, after) {
  keeper.targetX = Math.max(40, Math.min(STAGE_W - 40, x));
  keeper.after = after || null;
  keeper.walking = true;
  keeper.facing = keeper.targetX >= keeper.x ? 1 : -1;
}

function actOn(hotspot, rightClick) {
  if (!hotspot) return;
  const run = () => {
    let result;
    if (rightClick) {
      const beats = lookAt(story, hotspot);
      if (beats) playBeats(beats);
      return;
    }
    if (story.selectedItem) {
      result = useItem(story, story.selectedItem, hotspot);
      story.selectedItem = null;
      verbText.textContent = 'Walk to…';
    } else {
      result = interact(story, hotspot.id);
    }
    if (result.toast) { showToast(result.toast); soundChime(); }
    if (hotspot.id === 'pool') soundSplash();
    if (result.beats && result.beats.length > 0) playBeats(result.beats, result.goto);
    else if (result.goto) { story.scene = result.goto; }
    renderInventory();
    refreshLabels();
  };
  const dx = Math.abs(hotspot.stand[0] - keeper.x);
  if (dx < 26) run();
  else walkTo(hotspot.stand[0], run);
}

canvas.addEventListener('mousemove', (ev) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (ev.clientX - r.left) * (STAGE_W / r.width);
  mouse.y = (ev.clientY - r.top) * (STAGE_H / r.height);
  mouse.inside = true;
  const h = dlgCurrent ? null : hotspotAt(story.scene, story, mouse.x, mouse.y);
  if (h) {
    cursorChip.style.display = 'block';
    cursorChip.textContent = story.selectedItem ? `Use ${ITEMS[story.selectedItem].name} on ${h.name}` : `${h.verb} ${h.name}`;
    cursorChip.style.left = `${mouse.x + 18}px`;
    cursorChip.style.top = `${mouse.y + 14}px`;
    canvas.style.cursor = 'pointer';
  } else {
    cursorChip.style.display = 'none';
    canvas.style.cursor = 'crosshair';
  }
});

canvas.addEventListener('click', (ev) => {
  startAmbience();
  if (dlgCurrent) { if (!dlgCurrent.choices) nextBeat(); return; }
  const h = hotspotAt(story.scene, story, mouse.x, mouse.y);
  soundClick();
  if (h) actOn(h, false);
  else if (mouse.y > 200) walkTo(mouse.x);
});

canvas.addEventListener('contextmenu', (ev) => {
  ev.preventDefault();
  if (dlgCurrent) return;
  const h = hotspotAt(story.scene, story, mouse.x, mouse.y);
  if (h) actOn(h, true);
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'h' || ev.key === 'H') { showLabels = !showLabels; refreshLabels(); }
  if (ev.key === 'm' || ev.key === 'M') toggleAudio();
});

// ---------- end card ----------
function drawEndCard(t) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,12,24,0.55)'; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = 'rgba(5,22,38,0.94)';
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2.5;
  const x = 340, y = 190, w = 600, hgt = 300;
  ctx.beginPath(); ctx.roundRect(x, y, w, hgt, 18); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd970'; ctx.font = 'bold 40px Georgia';
  ctx.fillText("Tilly's Way Home", 640, y + 66);
  ctx.fillStyle = '#bfe3f5'; ctx.font = 'italic 20px Georgia';
  ctx.fillText('— the end —', 640, y + 102);
  ctx.fillStyle = '#f2f9ff'; ctx.font = '21px Georgia';
  const deeds = [];
  if (story.fedFish) deeds.push('You fed the fish, and they dreamed.');
  if (story.lightsDimmed) deeds.push('You dimmed the lights for old eyes and small turtles.');
  if (story.captainTalks > 0) deeds.push(`You listened to Captain ${story.captainTalks} time${story.captainTalks > 1 ? 's' : ''} — and he remembers.`);
  deeds.push('You carried one small turtle all the way home.');
  deeds.forEach((d, i) => ctx.fillText(d, 640, y + 152 + i * 32));
  ctx.fillStyle = '#9fc6dd'; ctx.font = 'italic 17px Georgia';
  ctx.fillText('Thank you for playing. The ocean says goodnight.', 640, y + 152 + deeds.length * 32 + 14);
  ctx.restore();
}

// ---------- the loop ----------
let lastTs = 0;
function frame(ts) {
  const t = frozen ? frozenT : ts / 1000;
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  if (!frozen && keeper.walking && !dlgCurrent) {
    const speed = 340;
    const dx = keeper.targetX - keeper.x;
    if (Math.abs(dx) <= speed * dt) {
      keeper.x = keeper.targetX;
      keeper.walking = false;
      const after = keeper.after; keeper.after = null;
      if (after) after();
    } else {
      keeper.x += Math.sign(dx) * speed * dt;
      keeper.facing = dx > 0 ? 1 : -1;
    }
  }
  const beam = story.scene === 'corridor'
    ? (frozen ? { x: 962, y: 438, hx: keeper.x + 100, hy: 486 } : { x: mouse.x, y: mouse.y, hx: keeper.x + keeper.facing * 100, hy: 486 })
    : null;
  drawScene(ctx, story.scene, story, t, beam);
  const inCorridor = story.scene === 'corridor';
  // her contact shadow on the floorboards, in front of the glass — this
  // is what keeps her on the room's side of the tank, not inside it
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(keeper.x, FLOOR_Y + 24, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawKeeper(ctx, keeper.x, FLOOR_Y + 22, t, { facing: keeper.facing, walking: keeper.walking && !dlgCurrent, beam: inCorridor, scale: 1.65, warm: story.scene === 'shore' });
  // in the dimmed hall she stands in the same kind dark as everything
  // else — a soft wash of shadow over her, not the daylight keeper
  if (story.scene === 'hall' && story.lightsDimmed) {
    const kg = ctx.createRadialGradient(keeper.x, FLOOR_Y - 120, 30, keeper.x, FLOOR_Y - 120, 210);
    kg.addColorStop(0, 'rgba(5,17,30,0.34)'); kg.addColorStop(1, 'rgba(5,17,30,0)');
    ctx.fillStyle = kg;
    ctx.fillRect(keeper.x - 130, FLOOR_Y - 330, 260, 360);
  }
  if (story.released && !dlgCurrent && !frozen) drawEndCard(t);
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) toastEl.style.display = 'none'; }
  requestAnimationFrame(frame);
}

// ---------- staging ----------
function fitStage() {
  const scale = Math.min(1, window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  stage.style.transform = `scale(${scale})`;
  stage.style.marginLeft = `${Math.max(0, (window.innerWidth - STAGE_W * scale) / 2)}px`;
}
window.addEventListener('resize', fitStage);
fitStage();
renderInventory();

if (frozen) {
  const staged = applyShot(story, shotName);
  if (staged) {
    keeper.x = staged.keeperX;
    renderInventory();
    if (staged.dialogue) playBeats(staged.dialogue);
  }
  refreshLabels();
} else {
  refreshLabels();
  playBeats(openingNarration());
}
requestAnimationFrame(frame);
