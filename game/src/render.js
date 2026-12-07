// render.js — the painted aquarium. Three scenes, all drawn in code:
// layered water, light falling through it in shafts, caustic sparkle from a
// fixed seed (so the painting never flickers between renders), silhouettes
// with somewhere to be, and glass over everything. The keeper and Captain
// themselves live in character.js; this file paints the world around them.

import { PALETTE, FLOOR_Y } from './config.js';
import { scatter } from './random.js';
import { drawCaptain, drawTilly } from './character.js';

const W = 1280, H = 720;
const sparkles = scatter(240, 7101);
const plankton = scatter(160, 9242);
const corridorMotes = scatter(90, 3311);

function waterBody(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function lightShafts(ctx, t, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 210 + Math.sin(t * 0.22 + i * 1.7) * 14;
    const g = ctx.createLinearGradient(x, 0, x + 130, 520);
    g.addColorStop(0, `rgba(170,225,255,${alpha})`);
    g.addColorStop(1, 'rgba(170,225,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, -10); ctx.lineTo(x + 62, -10); ctx.lineTo(x + 190, 540); ctx.lineTo(x + 60, 540);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function caustics(ctx, t, area, seedPts, colour) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of seedPts) {
    const x = area[0] + p.x * area[2];
    const y = area[1] + p.y * area[3];
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + p.s * 9.0));
    ctx.fillStyle = `rgba(${colour},${0.05 + p.r * 0.10 * tw})`;
    ctx.beginPath(); ctx.ellipse(x, y, 3 + p.r * 9, 1.4 + p.r * 3.4, p.s * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function fishSchool(ctx, t, cx, cy, n, scale, colour, dir = 1) {
  ctx.save(); ctx.fillStyle = colour;
  for (let i = 0; i < n; i++) {
    const off = i * 37;
    const x = cx + dir * ((off + t * 14 * dir) % 340 - 170) * 1.0;
    const y = cy + Math.sin(i * 1.9) * 22 + Math.sin(t * 1.3 + i) * 3;
    const s = scale * (0.7 + (i % 4) * 0.14);
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 5.4, 0, 0, Math.PI * 2);
    ctx.moveTo(-11, 0); ctx.lineTo(-19, -6); ctx.lineTo(-19, 6); ctx.closePath();
    ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

function whaleShark(ctx, t) {
  const x = 655 + Math.sin(t * 0.11) * 26;
  const y = 138 + Math.sin(t * 0.17) * 8;
  ctx.save(); ctx.translate(x, y);
  const body = ctx.createLinearGradient(0, -34, 0, 34);
  body.addColorStop(0, 'rgba(43,94,132,0.99)'); body.addColorStop(0.62, 'rgba(18,56,86,0.98)'); body.addColorStop(1, 'rgba(126,172,200,0.92)');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 0, 150, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-140, 0); ctx.lineTo(-186, -30); ctx.lineTo(-178, 0); ctx.lineTo(-186, 30); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(20, -30); ctx.lineTo(52, -58); ctx.lineTo(74, -28); ctx.closePath(); ctx.fill();
  // gill slits and the pale underside of the mouth
  ctx.strokeStyle = 'rgba(8,30,50,0.5)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(96 - i * 9, -16); ctx.quadraticCurveTo(104 - i * 9, 0, 96 - i * 9, 16); ctx.stroke(); }
  ctx.fillStyle = 'rgba(200,225,245,0.35)';
  ctx.beginPath(); ctx.ellipse(112, 14, 34, 9, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,240,255,0.5)';
  for (let i = 0; i < 26; i++) {
    const px = -120 + (i * 53) % 240, py = -18 + (i * 29) % 34;
    ctx.beginPath(); ctx.arc(px, py, 2.1, 0, Math.PI * 2); ctx.fill();
  }
  // a lateral line and an eye, so the great shape reads as a shark
  // and not as a smudge on the glass
  ctx.strokeStyle = 'rgba(210,235,250,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-120, 4); ctx.quadraticCurveTo(0, 10, 120, 2); ctx.stroke();
  ctx.fillStyle = '#0a2036';
  ctx.beginPath(); ctx.arc(126, -5, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function coralGarden(ctx, baseY) {
  // fans, branches and anemones along the tank floor — drawn as layered
  // silhouettes so the tank reads deep, not flat.
  ctx.save();
  const fans = [[70, '#7a4a8f'], [330, '#8f4a6e'], [1010, '#7a4a8f'], [1180, '#93506a']];
  for (const [x, c] of fans) {
    ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.globalAlpha = 0.8;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + i * 12, baseY - 42, x + i * 20, baseY - 62 - Math.abs(i) * -4);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  const branches = [[180, '#e56b6f'], [588, '#ff9d7a'], [880, '#e56b6f'], [1120, '#ff9d7a']];
  for (const [x, c] of branches) {
    ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x + 4, baseY - 46); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 3, baseY - 30); ctx.lineTo(x - 16, baseY - 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 4, baseY - 38); ctx.lineTo(x + 22, baseY - 58); ctx.stroke();
  }
  // anemone puffs
  for (const [x, c] of [[260, '#ffb7d5'], [760, '#c9a7ff'], [960, '#ffb7d5']]) {
    ctx.strokeStyle = c; ctx.lineWidth = 2.6;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.22;
      ctx.beginPath(); ctx.moveTo(x, baseY - 4);
      ctx.lineTo(x + Math.cos(a) * 17, baseY - 4 + Math.sin(a) * 17); ctx.stroke();
    }
  }
  ctx.restore();
}

function floorAndGlass(ctx, dim) {
  // the hall floor: dark stone with the tank's light pooled on it
  const g = ctx.createLinearGradient(0, FLOOR_Y - 30, 0, H);
  g.addColorStop(0, '#12334d'); g.addColorStop(1, '#050f1a');
  ctx.fillStyle = g; ctx.fillRect(0, FLOOR_Y - 30, W, H - FLOOR_Y + 30);
  // stone slabs in perspective, each joint at its own spacing and
  // weight, with worn patches between — not one pattern repeated
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = `rgba(160,210,240,${0.07 + (i % 3) * 0.035})`;
    ctx.beginPath(); ctx.moveTo(i * 190 - 80 + (i % 2) * 26, 716); ctx.lineTo(i * 190 + 60 + (i % 3) * 14, FLOOR_Y - 24); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(160,210,240,0.08)';
  for (const fy of [FLOOR_Y + 26, FLOOR_Y + 62, FLOOR_Y + 98]) {
    ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(W, fy - 6); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(190,225,250,0.045)';
  for (const [ex, ey, er] of [[240, 640, 130], [880, 664, 170], [560, 690, 110]]) {
    ctx.beginPath(); ctx.ellipse(ex, ey, er, er * 0.24, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(150,210,250,0.06)';
  ctx.beginPath(); ctx.ellipse(640, FLOOR_Y + 44, 470, 42, 0, 0, Math.PI * 2); ctx.fill();
  if (dim) {
    ctx.fillStyle = `rgba(2,8,26,${dim === 'soft' ? 0.16 : 0.46})`; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(70,120,255,0.05)'; ctx.fillRect(0, 0, W, H);
  }
}

function hallTank(ctx, s, t) {
  // the great tank itself: a wall of living water from x 300 to 1000
  const x0 = 300, x1 = 1010, y0 = 84, y1 = 528;
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, s.lightsDimmed ? '#0a3d5c' : PALETTE.tankWaterTop);
  g.addColorStop(1, PALETTE.tankWaterBottom);
  ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  lightShafts(ctx, t, s.lightsDimmed ? 0.09 : 0.13);
  // far silhouettes first, so the water has somewhere deep in it:
  // rock shapes along the back, and a small dim school passing behind
  ctx.fillStyle = 'rgba(8,38,62,0.55)';
  ctx.beginPath(); ctx.ellipse(420, 520, 130, 42, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(880, 524, 150, 36, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(650, 528, 110, 26, 0, Math.PI, 0); ctx.fill();
  fishSchool(ctx, t + 90, 700, 240, 8, 0.5, 'rgba(120,170,210,0.35)');
  whaleShark(ctx, t);
  fishSchool(ctx, t, 660, 170, 9, 1.0, 'rgba(255,205,120,0.75)');
  fishSchool(ctx, t + 40, 620, 300, 12, 0.7, 'rgba(160,220,255,0.6)', -1);
  caustics(ctx, t, [x0 + 20, y0 + 30, x1 - x0 - 40, y1 - y0 - 60], sparkles.slice(0, 120), '190,230,255');
  // two thin columns of bubbles, rising and wobbling
  ctx.fillStyle = 'rgba(220,245,255,0.5)';
  for (const bx of [368, 946]) {
    for (let i = 0; i < 7; i++) {
      const by = y1 - 30 - ((t * 26 + i * 52) % 330);
      const bxx = bx + Math.sin(t * 2 + i * 1.7) * 5;
      ctx.beginPath(); ctx.arc(bxx, by, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
  }
  // sandy tank floor and its garden — speckled, rippled, not a flat band
  const sand = ctx.createLinearGradient(0, y1 - 46, 0, y1);
  sand.addColorStop(0, '#96855c'); sand.addColorStop(1, '#6e6040');
  ctx.fillStyle = sand; ctx.fillRect(x0, y1 - 46, x1 - x0, 46);
  ctx.fillStyle = 'rgba(255,240,200,0.25)'; ctx.fillRect(x0, y1 - 46, x1 - x0, 6);
  ctx.strokeStyle = 'rgba(70,58,32,0.35)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    const ry = y1 - 36 + i * 4.4;
    ctx.beginPath();
    for (let x = x0 + 14; x < x1 - 14; x += 46) ctx.arc(x + (i % 2) * 20, ry, 16, Math.PI * 1.08, Math.PI * 1.42);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(50,42,22,0.4)';
  for (const p of sparkles.slice(150, 210)) {
    ctx.beginPath(); ctx.arc(x0 + 16 + p.x * (x1 - x0 - 32), y1 - 40 + p.y * 34, 1 + p.r * 1.6, 0, Math.PI * 2); ctx.fill();
  }
  // seaweed strands swaying up from the sand
  ctx.strokeStyle = 'rgba(46,120,80,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const [wx, wh] of [[352, 74], [382, 56], [560, 64], [742, 80], [972, 60]]) {
    ctx.beginPath(); ctx.moveTo(wx, y1 - 42);
    ctx.quadraticCurveTo(wx + Math.sin(t * 1.1 + wx) * 10, y1 - 42 - wh * 0.6, wx + Math.sin(t * 0.9 + wx * 0.7) * 16, y1 - 42 - wh);
    ctx.stroke();
  }
  coralGarden(ctx, y1 - 40);
  // with the hall lights dimmed, the tank water itself falls darker —
  // and the whale shark is drawn once more, faintly, so her outline
  // still swims somewhere in the dim water
  if (s.lightsDimmed) {
    ctx.fillStyle = 'rgba(3,12,30,0.30)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.globalAlpha = 0.38; whaleShark(ctx, t); ctx.globalAlpha = 1;
  }
  // the glint of the brass key, once the fish have settled — it rests on
  // a flat rock at the tank floor's right end, high enough to be seen
  if (s.fedFish && !s.gotKey) {
    ctx.fillStyle = '#5d5644';
    ctx.beginPath(); ctx.ellipse(745, 468, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.18)';
    ctx.beginPath(); ctx.ellipse(745, 463, 29, 6, 0, 0, Math.PI * 2); ctx.fill();
    const tw = 0.6 + 0.4 * Math.sin(t * 4);
    ctx.save(); ctx.translate(745, 450); ctx.rotate(0.6);
    ctx.strokeStyle = `rgba(255,217,112,${tw})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-8, -4, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 1); ctx.lineTo(13, 13); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = `rgba(255,240,180,${0.35 * tw})`;
    ctx.beginPath(); ctx.arc(745, 446, 16 + 3 * Math.sin(t * 4), 0, Math.PI * 2); ctx.fill();
  }
  drawCaptain(ctx, 650, 330, t, 1.05);
  // with the hall dimmed, a soft pool of tank light still gathers on him,
  // so the old turtle stays the picture's anchor even at small sizes
  if (s.lightsDimmed) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const cp = ctx.createRadialGradient(650, 320, 20, 650, 320, 250);
    cp.addColorStop(0, 'rgba(150,205,255,0.13)'); cp.addColorStop(1, 'rgba(150,205,255,0)');
    ctx.fillStyle = cp; ctx.beginPath(); ctx.arc(650, 320, 250, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // tank frame and glass
  ctx.strokeStyle = '#0b2237'; ctx.lineWidth = 14; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2.5; ctx.strokeRect(x0 + 8, y0 + 8, x1 - x0 - 16, y1 - y0 - 16);
  ctx.fillStyle = PALETTE.glassSheen;
  ctx.beginPath(); ctx.moveTo(x0 + 60, y1); ctx.lineTo(x0 + 210, y0); ctx.lineTo(x0 + 300, y0); ctx.lineTo(x0 + 150, y1); ctx.closePath(); ctx.fill();
  // feeding hatch on the tank's right shoulder
  ctx.fillStyle = '#274b63'; ctx.fillRect(856, 330, 120, 92);
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2.5; ctx.strokeRect(856, 330, 120, 92);
  ctx.fillStyle = '#0d2c42'; ctx.fillRect(868, 342, 96, 46);
  ctx.fillStyle = '#ffd970'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('FEED', 916, 410);
}

function hallRoom(ctx, s, t) {
  waterBody(ctx, '#0a2f47', '#041525');
  // wall panels and a high window of night — the side walls carry a
  // gradient and tall panel mouldings, so they are built wall, not
  // flat colour: lighter where the lamps fall, darker at the floor
  ctx.fillStyle = '#0d3249'; ctx.fillRect(0, 0, W, 84);
  for (const [wx, ww] of [[0, 300], [1010, 270]]) {
    const wg = ctx.createLinearGradient(0, 84, 0, 528);
    wg.addColorStop(0, '#16405e'); wg.addColorStop(0.55, '#113650'); wg.addColorStop(1, '#0a2438');
    ctx.fillStyle = wg; ctx.fillRect(wx, 84, ww, 444);
    ctx.strokeStyle = 'rgba(190,220,245,0.10)'; ctx.lineWidth = 2;
    for (let px = wx + 26; px < wx + ww - 30; px += 68) ctx.strokeRect(px, 108, 52, 296);
    ctx.fillStyle = 'rgba(255,225,160,0.028)';
    ctx.beginPath(); ctx.ellipse(wx + ww / 2, 126, ww * 0.40, 62, 0, 0, Math.PI * 2); ctx.fill();
  }
  // a brass handrail and a skirting board run along both side walls,
  // with the faint vertical streaks of old water on the plaster
  ctx.strokeStyle = 'rgba(217,180,92,0.35)'; ctx.lineWidth = 3;
  for (const [wx, ww] of [[0, 300], [1010, 270]]) {
    ctx.beginPath(); ctx.moveTo(wx + 8, 306); ctx.lineTo(wx + ww - 8, 306); ctx.stroke();
    ctx.fillStyle = 'rgba(4,14,24,0.5)'; ctx.fillRect(wx, 496, ww, 10);
    ctx.fillStyle = 'rgba(190,220,245,0.05)';
    for (let sx = wx + 18; sx < wx + ww - 12; sx += 44) ctx.fillRect(sx, 96, 3, 210 + (sx % 3) * 40);
  }
  // the hall's furniture of light: two hanging lamps and a brass plaque
  for (const lx of [150, 1130]) {
    ctx.strokeStyle = '#0b2237'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 44); ctx.stroke();
    const lg = ctx.createRadialGradient(lx, 58, 2, lx, 58, 44);
    lg.addColorStop(0, s.lightsDimmed ? 'rgba(140,180,255,0.5)' : 'rgba(255,230,160,0.85)');
    lg.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, 58, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9b45c'; ctx.beginPath(); ctx.arc(lx, 52, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#8a6d2f'; ctx.fillRect(1064, 128, 168, 44);
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2; ctx.strokeRect(1064, 128, 168, 44);
  ctx.fillStyle = '#ffe9ad'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('THE GREAT TANK', 1148, 156);
  // a round porthole on the left wall, looking out at the night sea —
  // a picture, not a door: moon, water, and one small fish going by
  ctx.fillStyle = '#06283f'; ctx.beginPath(); ctx.arc(150, 470, 40, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(150, 470, 38, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#ffedb8'; ctx.beginPath(); ctx.arc(136, 448, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#06283f'; ctx.beginPath(); ctx.arc(141, 445, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200,235,255,0.7)';
  for (const [sx, sy] of [[158, 442], [168, 466], [126, 462]]) { ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(140,200,240,0.8)';
  ctx.beginPath(); ctx.ellipse(162, 484, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(153, 484); ctx.lineTo(146, 480); ctx.lineTo(146, 488); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(160,220,255,0.35)';
  ctx.beginPath(); ctx.ellipse(150, 496, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(150, 470, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a6d2f';
  for (const [rx, ry] of [[150, 434], [150, 506], [114, 470], [186, 470]]) { ctx.beginPath(); ctx.arc(rx, ry, 2.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#081f33';
  ctx.fillRect(1052, 330, 130, 190); // cabinet body, behind its doors below
  hallTank(ctx, s, t);
  // corridor door (left), with its jelly-glow seam
  ctx.fillStyle = '#123a54'; ctx.fillRect(216, 268, 128, 252);
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2.5; ctx.strokeRect(216, 268, 128, 252);
  ctx.fillStyle = 'rgba(255,183,213,0.5)'; ctx.fillRect(272, 282, 5, 224);
  ctx.fillStyle = '#ffd970'; ctx.beginPath(); ctx.arc(326, 398, 5, 0, Math.PI * 2); ctx.fill();
  // light panel (far left)
  ctx.fillStyle = '#1d4258'; ctx.fillRect(66, 300, 74, 120);
  ctx.strokeStyle = '#8fb8d2'; ctx.lineWidth = 2; ctx.strokeRect(66, 300, 74, 120);
  // the panel's two lamps never move: the top one is the hall light
  // itself (gold while it burns, dark once dimmed), the lower one is the
  // night-light that takes over (dark by day-shift, soft blue at night)
  ctx.fillStyle = s.lightsDimmed ? '#54687c' : '#ffd970';
  ctx.beginPath(); ctx.arc(103, 336, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = s.lightsDimmed ? '#9fc6ff' : '#274b63';
  ctx.beginPath(); ctx.arc(103, 380, 11, 0, Math.PI * 2); ctx.fill();
  // the panel's legend, lettered small under each lamp inside the
  // panel itself, so anyone can read which lamp is which from the
  // picture alone — and no hotspot label can ever cover it there
  ctx.fillStyle = 'rgba(208,230,244,0.85)'; ctx.font = '9px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('HALL', 103, 360);
  ctx.fillText('NIGHT', 103, 404);
  // supply cabinet (right)
  if (!s.gotBucket) {
    ctx.fillStyle = '#31597a'; ctx.fillRect(1052, 330, 130, 190);
    ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2.5; ctx.strokeRect(1052, 330, 130, 190);
    ctx.beginPath(); ctx.moveTo(1117, 330); ctx.lineTo(1117, 520); ctx.stroke();
    ctx.fillStyle = '#0d2c42'; ctx.beginPath(); ctx.arc(1117, 428, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd970'; ctx.beginPath(); ctx.arc(1117, 424, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(1114.6, 424, 4.8, 9);
  } else {
    ctx.fillStyle = '#0a2438'; ctx.fillRect(1052, 330, 130, 190);
    ctx.strokeStyle = '#5d7f99'; ctx.lineWidth = 2; ctx.strokeRect(1052, 330, 130, 190);
    ctx.fillStyle = '#79b5d9'; ctx.font = 'italic 14px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('borrowed, with love', 1117, 430);
  }
  // wall dressing: a service pipe along the top with joints, panel seams
  // on the side walls, rivets around the great tank's frame, and dark
  // foreground plants at the hall's near corners
  ctx.strokeStyle = 'rgba(120,170,205,0.35)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(1280, 44); ctx.stroke();
  ctx.fillStyle = 'rgba(120,170,205,0.5)';
  for (const jx of [210, 520, 830, 1140]) ctx.fillRect(jx, 36, 10, 16);
  ctx.strokeStyle = 'rgba(10,30,48,0.5)'; ctx.lineWidth = 2;
  for (const sx of [196, 1096]) { ctx.beginPath(); ctx.moveTo(sx, 90); ctx.lineTo(sx, 560); ctx.stroke(); }
  ctx.fillStyle = 'rgba(230,200,130,0.65)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.arc(308 + i * 63, 92, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(308 + i * 63, 520, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(2,10,18,0.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const [px, ph] of [[26, 120], [52, 84], [1252, 110], [1226, 78]]) {
    ctx.beginPath(); ctx.moveTo(px, 640);
    ctx.quadraticCurveTo(px + (px < 640 ? 12 : -12), 640 - ph * 0.6, px + (px < 640 ? 22 : -22), 640 - ph);
    ctx.stroke();
  }
  // framed prints on the side walls, so the bare wall has something to say:
  // a little fish over the light panel, a moon jelly over the cabinet
  ctx.fillStyle = '#0d2c42'; ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2;
  ctx.fillRect(58, 140, 96, 60); ctx.strokeRect(58, 140, 96, 60);
  ctx.fillStyle = '#ffd970';
  ctx.beginPath(); ctx.ellipse(100, 170, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(84, 170); ctx.lineTo(72, 162); ctx.lineTo(72, 178); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0a2036'; ctx.beginPath(); ctx.arc(108, 167, 2, 0, Math.PI * 2); ctx.fill();
  // a wainscot rail along both side walls, at hand height
  ctx.fillStyle = 'rgba(217,180,92,0.28)';
  ctx.fillRect(0, 536, 300, 4); ctx.fillRect(1010, 536, 270, 4);
  floorAndGlass(ctx, s.lightsDimmed);
  if (s.lightsDimmed) {
    // the brass plaque keeps a little of its shine in the dim hall, so
    // its letters stay readable without lifting the darkness elsewhere
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = '#8a6d2f'; ctx.fillRect(1064, 128, 168, 44);
    ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2; ctx.strokeRect(1064, 128, 168, 44);
    ctx.fillStyle = '#ffe9ad'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('THE GREAT TANK', 1148, 156);
    ctx.globalAlpha = 1;
  }
}

function jelly(ctx, x, y, r, colour, t, ph) {
  const sway = Math.sin(t * 0.8 + ph) * 6;
  const pulse = 1 + Math.sin(t * 1.7 + ph) * 0.06;
  ctx.save(); ctx.translate(x + sway, y); ctx.scale(pulse, pulse);
  // the halo of light it carries
  const g = ctx.createRadialGradient(0, -r * 0.3, 2, 0, 0, r * 1.9);
  g.addColorStop(0, colour); g.addColorStop(1, 'rgba(120,80,200,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2); ctx.fill();
  // the bell in layers: a translucent outer dome, a denser inner dome,
  // and the glowing organs folded inside it
  ctx.globalAlpha = 0.55; ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.74, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.5; ctx.fillStyle = 'rgba(255,240,250,0.9)';
  ctx.beginPath(); ctx.ellipse(0, -r * 0.18, r * 0.4, r * 0.24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.42, r * 0.3, r * 0.16, -0.4, 0, Math.PI * 2); ctx.fill();
  // frilly oral arms in the middle, plain tentacles at the edges
  ctx.strokeStyle = colour; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.globalAlpha = i === 0 ? 0.9 : 0.65;
    ctx.lineWidth = i === 0 ? 4.5 : 2.2;
    ctx.beginPath(); ctx.moveTo(i * r * 0.3, r * 0.12);
    ctx.quadraticCurveTo(i * r * 0.3 + Math.sin(t * 2 + ph + i) * 7, r * 1.05, i * r * 0.38 + Math.sin(t * 1.4 + ph + i * 2) * 5, r * (i === 0 ? 1.55 : 1.95));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function corridorRoom(ctx, s, t, beam) {
  waterBody(ctx, '#113d61', '#071a2e');
  // the left wall is built, not blank: a falling gradient, panel
  // mouldings, and one framed print of moon jellies by the door
  const cg2 = ctx.createLinearGradient(0, 0, 0, 620);
  cg2.addColorStop(0, 'rgba(38,84,120,0.55)'); cg2.addColorStop(1, 'rgba(6,18,32,0.25)');
  ctx.fillStyle = cg2; ctx.fillRect(0, 0, 298, 620);
  ctx.strokeStyle = 'rgba(190,220,245,0.09)'; ctx.lineWidth = 2;
  ctx.strokeRect(28, 286, 246, 210);
  ctx.fillStyle = '#0d2c42'; ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2;
  ctx.fillRect(40, 92, 148, 104); ctx.strokeRect(40, 92, 148, 104);
  jelly(ctx, 92, 136, 16, 'rgba(255,150,200,0.9)', t, 2);
  jelly(ctx, 140, 152, 11, 'rgba(190,150,255,0.9)', t, 5);
  ctx.fillStyle = 'rgba(255,233,173,0.75)'; ctx.font = '10px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('MOON JELLIES', 114, 188);
  // a small round clock on the left wall, and the pipe that feeds the
  // tanks running down its edge, jointed as it goes
  ctx.fillStyle = '#0d2c42'; ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(240, 138, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffe9ad'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(240, 138); ctx.lineTo(240, 126); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(240, 138); ctx.lineTo(249, 142); ctx.stroke();
  ctx.strokeStyle = 'rgba(140,175,200,0.5)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(284, 0); ctx.lineTo(284, 620); ctx.stroke();
  ctx.fillStyle = 'rgba(217,180,92,0.55)';
  for (const jy of [150, 330, 500]) ctx.fillRect(279, jy, 10, 7);
  // a row of tall jelly tanks
  for (const [x, w] of [[300, 190], [540, 210], [800, 190]]) {
    const g = ctx.createLinearGradient(0, 90, 0, 520);
    g.addColorStop(0, '#1d5a86'); g.addColorStop(1, '#0b2a47');
    ctx.fillStyle = g; ctx.fillRect(x, 90, w, 430);
    ctx.save(); ctx.beginPath(); ctx.rect(x, 90, w, 430); ctx.clip();
    caustics(ctx, t, [x + 8, 110, w - 16, 380], corridorMotes, '200,170,255');
    // small dim jellies far inside the glass, for depth
    ctx.globalAlpha = 0.4;
    jelly(ctx, x + w * 0.28, 168, 13, 'rgba(190,150,255,1)', t, x * 0.1 + 2);
    jelly(ctx, x + w * 0.74, 428, 10, 'rgba(255,150,200,1)', t, x * 0.1 + 5);
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.strokeStyle = '#0b2237'; ctx.lineWidth = 10; ctx.strokeRect(x, 90, w, 430);
    ctx.strokeStyle = 'rgba(217,180,92,0.7)'; ctx.lineWidth = 2; ctx.strokeRect(x + 6, 96, w - 12, 418);
  }
  jelly(ctx, 395, 210, 36, 'rgba(255,150,200,1)', t, 1);
  jelly(ctx, 420, 330, 25, 'rgba(190,150,255,1)', t, 3);
  jelly(ctx, 640, 180, 42, 'rgba(190,150,255,1)', t, 2);
  jelly(ctx, 680, 320, 28, 'rgba(255,150,200,1)', t, 5);
  jelly(ctx, 890, 230, 33, 'rgba(255,150,200,1)', t, 4);
  jelly(ctx, 865, 350, 22, 'rgba(140,210,255,1)', t, 6);
  // seawater tap (left)
  ctx.fillStyle = '#31597a'; ctx.fillRect(120, 356, 96, 120);
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2.5; ctx.strokeRect(120, 356, 96, 120);
  ctx.fillStyle = '#cfeaff'; ctx.fillRect(150, 372, 36, 12);
  ctx.fillRect(162, 384, 10, 20);
  ctx.beginPath(); ctx.arc(168, 414, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd970'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('SEA TAP', 168, 452);
  // drain grate (right of centre) — and who is behind it
  ctx.fillStyle = '#0a1a29'; ctx.fillRect(880, 388, 210, 96);
  ctx.strokeStyle = '#46677f'; ctx.lineWidth = 3; ctx.strokeRect(880, 388, 210, 96);
  if (!s.foundTilly) drawTilly(ctx, 986, 450, t, 1.45);
  ctx.strokeStyle = '#5d7f99'; ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(906 + i * 42, 392); ctx.lineTo(906 + i * 42, 480); ctx.stroke(); }
  // doors: hall (left edge) and the release pool (right), the second only
  // once Tilly is safe — its seam glows dawn-coloured
  ctx.fillStyle = '#123a54'; ctx.fillRect(16, 250, 92, 270);
  ctx.strokeStyle = '#8fb8d2'; ctx.lineWidth = 2; ctx.strokeRect(16, 250, 92, 270);
  if (s.foundTilly) {
    ctx.fillStyle = '#274b63'; ctx.fillRect(1150, 250, 110, 270);
    ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2.5; ctx.strokeRect(1150, 250, 110, 270);
    ctx.fillStyle = 'rgba(247,178,103,0.65)'; ctx.fillRect(1198, 262, 5, 246);
  }
  // pools of jelly-light spilled on the corridor floor
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [px, pc] of [[395, '255,150,200'], [645, '190,150,255'], [895, '255,150,200']]) {
    const pg = ctx.createRadialGradient(px, 560, 8, px, 560, 130);
    pg.addColorStop(0, `rgba(${pc},0.13)`); pg.addColorStop(1, `rgba(${pc},0)`);
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.ellipse(px, 560, 130, 30, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // tank plinths with vents, and the tanks' light smeared on the floor
  ctx.fillStyle = '#0a2036';
  for (const [x, w] of [[300, 190], [540, 210], [800, 190]]) {
    ctx.fillRect(x - 6, 520, w + 12, 26);
    ctx.fillStyle = 'rgba(140,190,225,0.25)';
    for (let v = 0; v < 5; v++) ctx.fillRect(x + 18 + v * (w - 30) / 5, 529, 16, 3);
    ctx.fillStyle = '#0a2036';
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [x, w] of [[300, 190], [540, 210], [800, 190]]) {
    const rg = ctx.createLinearGradient(0, 520, 0, 600);
    rg.addColorStop(0, 'rgba(150,170,255,0.07)'); rg.addColorStop(1, 'rgba(150,170,255,0)');
    ctx.fillStyle = rg; ctx.fillRect(x + 10, 520, w - 20, 80);
  }
  ctx.restore();
  floorAndGlass(ctx, 'soft');
  // the flashlight beam: darkness first, then a cone of light at the hand
  if (beam) {
    ctx.save();
    ctx.fillStyle = 'rgba(1,5,12,0.20)'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(beam.x, beam.y, 10, beam.x, beam.y, 190);
    g.addColorStop(0, 'rgba(255,243,176,0.30)');
    g.addColorStop(0.55, 'rgba(255,243,176,0.12)');
    g.addColorStop(1, 'rgba(255,243,176,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(beam.x, beam.y, 190, 0, Math.PI * 2); ctx.fill();
    // and the beam itself as a cone of light, leaving her hand and
    // widening toward the drain grate where little Tilly hides
    if (beam.hx !== undefined) {
      const cone = ctx.createLinearGradient(beam.hx, beam.hy, 1010, 472);
      cone.addColorStop(0, 'rgba(255,243,176,0.20)');
      cone.addColorStop(1, 'rgba(255,243,176,0.02)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(beam.hx, beam.hy - 5); ctx.lineTo(1010, 428); ctx.lineTo(1086, 516); ctx.lineTo(beam.hx, beam.hy + 7);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}

function shoreRoom(ctx, s, t) {
  // dawn: the sky warms as the release happens; before it, first grey light
  const sky = ctx.createLinearGradient(0, 0, 0, 408);
  if (s.released || s.foundTilly) {
    sky.addColorStop(0, '#7a4a7d'); sky.addColorStop(0.55, PALETTE.dawnTop); sky.addColorStop(1, PALETTE.dawnHorizon);
  } else {
    sky.addColorStop(0, '#2c3e63'); sky.addColorStop(0.6, '#7d6a7d'); sky.addColorStop(1, '#c99a76');
  }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 470);
  // the open sea: a bright band under the sky, with the sun low over it
  const sea = ctx.createLinearGradient(0, 288, 0, 408);
  sea.addColorStop(0, (s.released || s.foundTilly) ? '#e8906d' : '#5d6a8a'); sea.addColorStop(1, '#2c5d7d');
  ctx.fillStyle = sea; ctx.fillRect(0, 288, W, 120);
  const sunY = 330;
  const sg = ctx.createRadialGradient(640, sunY, 6, 640, sunY, 150);
  sg.addColorStop(0, 'rgba(255,236,190,0.95)'); sg.addColorStop(0.25, 'rgba(255,205,130,0.5)'); sg.addColorStop(1, 'rgba(255,205,130,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(640, sunY, 150, 0, Math.PI * 2); ctx.fill();
  // the sun's disc itself, shaded like a ball of light, not a flat coin
  const sd = ctx.createRadialGradient(632, sunY - 8, 4, 640, sunY, 32);
  sd.addColorStop(0, '#fff6d8'); sd.addColorStop(0.7, '#ffedb8'); sd.addColorStop(1, '#ffc98a');
  ctx.fillStyle = sd; ctx.beginPath(); ctx.arc(640, sunY, 30, 0, Math.PI * 2); ctx.fill();
  // faint rays breathing out of the disc, and a bright rim on its
  // lower edge where it meets the sea
  ctx.strokeStyle = 'rgba(255,220,150,0.16)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const r0 = 36, r1 = 52 + 10 * Math.sin(t * 0.7 + i * 1.7);
    ctx.beginPath(); ctx.moveTo(640 + Math.cos(a) * r0, sunY + Math.sin(a) * r0);
    ctx.lineTo(640 + Math.cos(a) * r1, sunY + Math.sin(a) * r1); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,246,216,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(640, sunY, 29, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  // dawn clouds: soft horizontal bands catching the light
  for (const [cy, cw, ca] of [[64, 420, 0.16], [118, 300, 0.13], [168, 520, 0.10], [36, 240, 0.12]]) {
    const cg = ctx.createRadialGradient(640, cy, 10, 640, cy, cw);
    cg.addColorStop(0, `rgba(255,205,170,${ca})`); cg.addColorStop(1, 'rgba(255,205,170,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.ellipse(640, cy, cw, 17, 0, 0, Math.PI * 2); ctx.fill();
  }
  // the sun's path on the water: a shimmering column of broken light,
  // wide at the top and scattered, not a ladder of lines
  for (const p of sparkles.slice(60, 150)) {
    const yy = 340 + p.y * 62;
    const spread = 26 + (yy - 340) * 1.15;
    const xx = 640 + (p.x - 0.5) * 2 * spread + Math.sin(t * 1.3 + p.s * 12) * 4;
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.9 + p.s * 20));
    ctx.fillStyle = `rgba(255,238,190,${0.14 + p.r * 0.3 * tw})`;
    ctx.beginPath(); ctx.ellipse(xx, yy, 5 + p.r * 17, 1.5 + p.r * 1.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // two early birds, far off over the water
  ctx.strokeStyle = 'rgba(40,40,70,0.6)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (const [bx, by, bs] of [[300, 120, 9], [352, 96, 7], [948, 140, 8]]) {
    ctx.beginPath(); ctx.moveTo(bx - bs, by); ctx.quadraticCurveTo(bx - bs * 0.4, by - bs * 0.7, bx, by); ctx.quadraticCurveTo(bx + bs * 0.4, by - bs * 0.7, bx + bs, by); ctx.stroke();
  }
  // a farther ridge behind the headlands, thinned by the dawn air,
  // so the shore has distance in it
  ctx.fillStyle = 'rgba(122,110,150,0.35)';
  ctx.beginPath(); ctx.moveTo(0, 408); ctx.lineTo(0, 356); ctx.quadraticCurveTo(320, 322, 700, 360); ctx.quadraticCurveTo(1020, 388, 1280, 352); ctx.lineTo(1280, 408); ctx.closePath(); ctx.fill();
  // headlands left and right, low and dark, grass along their tops
  const hg = ctx.createLinearGradient(0, 316, 0, 408);
  hg.addColorStop(0, 'rgba(52,74,104,0.9)'); hg.addColorStop(1, 'rgba(24,40,66,0.9)');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.moveTo(0, 408); ctx.lineTo(0, 348); ctx.quadraticCurveTo(200, 322, 400, 372); ctx.lineTo(410, 408); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 408); ctx.lineTo(1280, 340); ctx.quadraticCurveTo(1080, 316, 890, 368); ctx.lineTo(880, 408); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,96,64,0.7)'; ctx.lineWidth = 2;
  for (const [gx, gy] of [[60, 344], [150, 334], [250, 336], [1010, 330], [1120, 326], [1210, 334]]) {
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + b * 4, gy - 9, gx + b * 7, gy - 13); ctx.stroke();
    }
  }
  // the shore ground the pool sits in — pebbled, with grass at its edges
  ctx.fillStyle = '#4a4238'; ctx.fillRect(0, 408, W, 160);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 408, W, 10);
  ctx.fillStyle = 'rgba(210,190,150,0.20)';
  for (const p of sparkles.slice(170, 215)) {
    ctx.beginPath(); ctx.ellipse(20 + p.x * 1240, 424 + p.y * 130, 2 + p.r * 4, 1.4 + p.r * 2, p.s * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(84,110,60,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const gx of [60, 96, 210, 1050, 1180, 1224]) {
    for (let b = -2; b <= 2; b++) {
      ctx.beginPath(); ctx.moveTo(gx, 452);
      ctx.quadraticCurveTo(gx + b * 5, 434, gx + b * 9, 424 + Math.abs(b) * 4); ctx.stroke();
    }
  }
  // foreground rocks at the near corners, catching the dawn
  for (const [rx, ry, rr] of [[52, 586, 44], [118, 600, 30], [1216, 592, 40], [1150, 606, 26]]) {
    const rk = ctx.createRadialGradient(rx - rr * 0.3, ry - rr * 0.4, 4, rx, ry, rr);
    rk.addColorStop(0, '#8a7663'); rk.addColorStop(1, '#463b31');
    ctx.fillStyle = rk;
    ctx.beginPath(); ctx.ellipse(rx, ry, rr, rr * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  }
  // the release pool: a rock-rimmed basin in the foreground
  ctx.fillStyle = '#6b5d4f';
  ctx.beginPath(); ctx.ellipse(620, 486, 452, 84, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#57493d';
  ctx.beginPath(); ctx.ellipse(620, 492, 452, 84, 0, 0, Math.PI * 2); ctx.fill();
  const pg = ctx.createRadialGradient(620, 478, 40, 620, 486, 420);
  pg.addColorStop(0, '#46a3ba'); pg.addColorStop(1, '#17506e');
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.ellipse(620, 484, 420, 72, 0, 0, Math.PI * 2); ctx.fill();
  caustics(ctx, t, [260, 436, 700, 84], sparkles.slice(120, 200), '255,230,180');
  // long light streaks drifting slowly across the pool, and a deep
  // patch in its middle, so the water moves and has depth
  ctx.fillStyle = 'rgba(10,40,66,0.20)';
  ctx.beginPath(); ctx.ellipse(660, 496, 190, 34, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 6; i++) {
    const sx = 330 + ((i * 173 + t * 11 * (1 + i * 0.22)) % 620);
    const sy = 452 + (i % 3) * 22 + Math.sin(t * 0.8 + i * 2.1) * 3;
    ctx.fillStyle = `rgba(255,244,205,${0.05 + (i % 3) * 0.02})`;
    ctx.beginPath(); ctx.ellipse(sx, sy, 44 + (i % 3) * 16, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  // slow ripple rings breathing on the pool's surface
  ctx.strokeStyle = 'rgba(230,250,255,0.30)'; ctx.lineWidth = 1.6;
  for (const [rx, ry, rp] of [[470, 478, 0], [700, 496, 2.1], [590, 462, 4.2]]) {
    const rr = 14 + ((t * 9 + rp * 14) % 34);
    ctx.globalAlpha = 0.5 * (1 - (rr - 14) / 34);
    ctx.beginPath(); ctx.ellipse(rx, ry, rr, rr * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // before the release, the bucket waits at the pool's edge with Tilly
  // riding in it — her shell and flower mark just above the rim
  if (!s.released && s.inventory && s.inventory.includes('tilly')) {
    drawTilly(ctx, 350, 458, t, 0.95);
    const bg = ctx.createLinearGradient(322, 462, 378, 462);
    bg.addColorStop(0, '#4d7186'); bg.addColorStop(0.5, '#7396a9'); bg.addColorStop(1, '#3c5a6e');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(324, 462); ctx.lineTo(376, 462); ctx.lineTo(370, 502); ctx.lineTo(330, 502); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(324, 462); ctx.lineTo(376, 462); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,40,55,0.6)';
    ctx.beginPath(); ctx.moveTo(330, 502); ctx.lineTo(370, 502); ctx.stroke();
  }
  // the channel out of the pool, running toward the viewer and the sea beyond
  ctx.fillStyle = 'rgba(70,163,186,0.9)';
  ctx.beginPath(); ctx.moveTo(586, 540); ctx.lineTo(654, 540); ctx.lineTo(676, 618); ctx.lineTo(564, 618); ctx.closePath(); ctx.fill();
  if (s.released) {
    const tx = 620 + Math.sin(t * 0.7 + 2.2) * 130;
    const ty = 478 + Math.cos(t * 0.9 + 1.2) * 15;
    drawTilly(ctx, tx, ty, t, 1.3);
    ctx.strokeStyle = 'rgba(230,250,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(tx, ty + 7, 32 + Math.sin(t * 2) * 4, 8, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Captain's viewing window, set into a rock pillar on the right
  ctx.fillStyle = '#57493d';
  ctx.beginPath(); ctx.moveTo(1000, 568); ctx.lineTo(1012, 300); ctx.lineTo(1228, 300); ctx.lineTo(1240, 568); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(10,44,66,0.95)'; ctx.fillRect(1020, 312, 200, 158);
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2.5; ctx.strokeRect(1020, 312, 200, 158);
  // Captain is at his window before the release as much as after it —
  // he would not miss this for the world
  { ctx.save(); ctx.beginPath(); ctx.rect(1024, 316, 192, 150); ctx.clip(); drawCaptain(ctx, 1120, 398, t, 0.52); ctx.restore(); }
  floorAndGlass(ctx, false);
  ctx.fillStyle = 'rgba(4,18,31,0.25)'; ctx.fillRect(0, FLOOR_Y - 30, W, H - FLOOR_Y + 30);
}

export function drawScene(ctx, sceneId, s, t, beam) {
  if (sceneId === 'hall') hallRoom(ctx, s, t);
  else if (sceneId === 'corridor') corridorRoom(ctx, s, t, beam);
  else shoreRoom(ctx, s, t);
  // plankton motes drift over everything, like the night is breathing
  ctx.save(); ctx.fillStyle = 'rgba(200,235,255,0.35)';
  for (const p of plankton.slice(0, 40)) {
    const x = (p.x * W + t * 6 * (p.s + 0.3)) % W;
    const y = p.y * 480 + Math.sin(t * 0.6 + p.s * 8) * 8;
    ctx.beginPath(); ctx.arc(x, y, 1.1 + p.r * 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
