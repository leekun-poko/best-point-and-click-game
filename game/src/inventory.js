// inventory.js — the keeper's kit: what each object is, what it is called,
// and a little painted portrait of it for the inventory strip. Portraits are
// drawn on small canvases by the same hand that paints the scenes.

export const ITEMS = {
  flashlight: {
    name: 'Flashlight',
    blurb: 'The night keeper\u2019s torch. Its beam follows your hand.',
  },
  scoop: {
    name: 'Feed scoop',
    blurb: 'One scoop of feed, scattered wide, calms the whole tank.',
  },
  brassKey: {
    name: 'Brass key',
    blurb: 'It glinted on the tank floor, under the sleeping fish.',
  },
  bucket: {
    name: 'Bucket',
    blurb: 'Empty, for now. A small turtle travels in water, or not at all.',
  },
  bucketFull: {
    name: 'Bucket of seawater',
    blurb: 'Cool seawater, carried carefully with both hands.',
  },
  tilly: {
    name: 'Tilly',
    blurb: 'One small sea turtle, paddling in circles, almost home.',
  },
};

export function drawItemPortrait(ctx, itemId, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2 - 6);
  ctx.scale(0.82, 0.82);
  if (itemId === 'flashlight') {
    ctx.rotate(-0.5);
    ctx.fillStyle = '#3d5a73'; ctx.fillRect(-26, -8, 34, 16);
    ctx.fillStyle = '#d9b45c'; ctx.beginPath(); ctx.moveTo(8, -11); ctx.lineTo(24, -15); ctx.lineTo(24, 15); ctx.lineTo(8, 11); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(24, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,176,0.35)'; ctx.beginPath(); ctx.moveTo(28, -5); ctx.lineTo(40, -11); ctx.lineTo(40, 11); ctx.lineTo(28, 5); ctx.closePath(); ctx.fill();
  } else if (itemId === 'scoop') {
    ctx.rotate(0.22);
    ctx.strokeStyle = '#b08954'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-24, 18); ctx.lineTo(6, -8); ctx.stroke();
    ctx.fillStyle = '#d9b45c'; ctx.beginPath(); ctx.ellipse(14, -12, 17, 11, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4e3b2';
    for (const [x, y] of [[8, -14], [16, -17], [20, -9], [12, -8]]) { ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill(); }
  } else if (itemId === 'brassKey') {
    ctx.rotate(0.6);
    ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-12, -6, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(22, 22); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(22, 8); ctx.moveTo(19, 19); ctx.lineTo(27, 13); ctx.stroke();
  } else if (itemId === 'bucket' || itemId === 'bucketFull' || itemId === 'tilly') {
    ctx.strokeStyle = '#9fc6dd'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -12, 20, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#4a7ba6'; ctx.beginPath(); ctx.moveTo(-22, -12); ctx.lineTo(22, -12); ctx.lineTo(17, 22); ctx.lineTo(-17, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#79b5d9'; ctx.fillRect(-22, -12, 44, 6);
    if (itemId !== 'bucket') {
      ctx.fillStyle = '#2f7ea6'; ctx.beginPath(); ctx.ellipse(0, -8, 19, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (itemId === 'tilly') {
      ctx.fillStyle = '#69a86b'; ctx.beginPath(); ctx.ellipse(0, -13, 11, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7fbc7d'; ctx.beginPath(); ctx.arc(11, -14, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#20301f'; ctx.beginPath(); ctx.arc(12.4, -15, 1.1, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
