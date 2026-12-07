// character.js — the people of the aquarium, drawn by hand on the canvas:
// Nami the night keeper (who walks, bobs, and carries her torch), Captain
// the old sea turtle in his tank, little Tilly, and the small round faces
// the dialogue box uses as portraits.

// Nami stands about 176 px tall with her boots at (x, y). `walkPhase`
// drives the leg swing and the bob; `facing` is 1 or -1; `beam` is true in
// the corridor, where her torch is lit.
export function drawKeeper(ctx, x, y, t, opts = {}) {
  const facing = opts.facing ?? 1;
  const walking = opts.walking ?? false;
  const phase = walking ? t * 11 : 0;
  const bob = walking ? Math.abs(Math.sin(phase)) * 4 : Math.sin(t * 1.6) * 1.6;
  const legSwing = walking ? Math.sin(phase) * 13 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * (opts.scale ?? 1), opts.scale ?? 1);
  // a soft shadow pooled under her boots, so she stands in the room
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  // boots and legs
  ctx.strokeStyle = '#22455e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -64); ctx.lineTo(-6 + legSwing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -64); ctx.lineTo(7 - legSwing, -4); ctx.stroke();
  ctx.fillStyle = '#152c3d';
  ctx.fillRect(-13 + legSwing, -9, 15, 7); ctx.fillRect(1 - legSwing, -9, 15, 7);
  // dress — a deep teal keeper's uniform with a shaded side; at dawn the
  // cloth takes the warm light of the sky on it
  const dress = ctx.createLinearGradient(-26, -150, 30, -60);
  if (opts.warm) { dress.addColorStop(0, '#3d9489'); dress.addColorStop(1, '#26555a'); }
  else { dress.addColorStop(0, '#2e7d86'); dress.addColorStop(1, '#174a58'); }
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(-13, -148); ctx.lineTo(15, -148); ctx.lineTo(24, -58); ctx.lineTo(-22, -58); ctx.closePath(); ctx.fill();
  // coat shading: fold lines down the cloth and a darker far side
  ctx.strokeStyle = 'rgba(10,40,50,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-4, -146); ctx.quadraticCurveTo(-6, -100, -8, -60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -146); ctx.quadraticCurveTo(14, -100, 17, -60); ctx.stroke();
  ctx.fillStyle = 'rgba(6,30,40,0.3)';
  ctx.beginPath(); ctx.moveTo(15, -148); ctx.lineTo(24, -58); ctx.lineTo(8, -58); ctx.lineTo(9, -148); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath(); ctx.moveTo(-13, -148); ctx.lineTo(-6, -148); ctx.lineTo(-9, -58); ctx.lineTo(-22, -58); ctx.closePath(); ctx.fill();
  // apron — cloth with its own light: lit from the left, shaded at the hem
  const apron = ctx.createLinearGradient(-13, -118, 15, -66);
  if (opts.warm) { apron.addColorStop(0, '#fbeed3'); apron.addColorStop(1, '#dec9a0'); }
  else { apron.addColorStop(0, '#f2ecd9'); apron.addColorStop(1, '#cfc7a8'); }
  ctx.fillStyle = apron;
  ctx.beginPath(); ctx.moveTo(-9, -118); ctx.lineTo(12, -118); ctx.lineTo(15, -66); ctx.lineTo(-13, -66); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,100,60,0.25)'; ctx.fillRect(-9, -118, 21, 5);
  ctx.strokeStyle = 'rgba(120,100,60,0.3)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-11, -72); ctx.lineTo(13, -72); ctx.stroke();
  // belt and brass buttons, a collar, and a pocket with a pencil in it
  ctx.fillStyle = '#5d4326'; ctx.fillRect(-15, -122, 32, 6);
  ctx.fillStyle = '#d9b45c'; ctx.fillRect(-2, -121, 7, 4); // buckle
  ctx.fillStyle = '#d9b45c';
  for (const by of [-138, -128]) { ctx.beginPath(); ctx.arc(1, by, 2.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#f2ecd9';
  ctx.beginPath(); ctx.moveTo(-6, -149); ctx.lineTo(1, -141); ctx.lineTo(8, -149); ctx.closePath(); ctx.fill(); // collar
  ctx.strokeStyle = 'rgba(10,40,50,0.58)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(9, -112, 10, 9); // pocket
  ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(15, -112); ctx.lineTo(17, -118); ctx.stroke(); // pencil tip
  // arm — front arm swings a little as she walks; the torch arm reaches out
  ctx.strokeStyle = '#2e7d86'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(12, -140); ctx.lineTo(24, -102 + (walking ? Math.sin(phase) * 5 : 0)); ctx.stroke();
  ctx.strokeStyle = '#e9b48c'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(24, -102 + (walking ? Math.sin(phase) * 5 : 0)); ctx.lineTo(27, -94 + (walking ? Math.sin(phase) * 5 : 0)); ctx.stroke();
  // the torch is always in her front hand, so it reads as her tool in
  // every light — lit in the corridor, dark but solid elsewhere
  ctx.save(); ctx.translate(27, -94); ctx.rotate(0.12);
  ctx.fillStyle = '#3d5a73'; ctx.fillRect(0, -5, 18, 10);
  ctx.fillStyle = '#8aa5b8'; ctx.fillRect(2, -5, 3, 10);
  ctx.fillStyle = '#d9b45c'; ctx.fillRect(16, -7, 7, 14);
  ctx.fillStyle = opts.beam ? '#fff3b0' : '#c8d6dd';
  ctx.beginPath(); ctx.arc(24, 0, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // head — warm skin with a shaded side, dark hair in a keeper's bun
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(1, -164, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,120,70,0.28)';
  ctx.beginPath(); ctx.arc(9, -160, 11, -0.7, 1.5); ctx.lineTo(18, -150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = opts.warm ? 'rgba(255,140,100,0.5)' : 'rgba(255,150,120,0.35)';
  ctx.beginPath(); ctx.arc(-6, -158, 3.4, 0, Math.PI * 2); ctx.fill(); // cheek
  if (opts.warm) {
    // dawn light along the sun side of her hair and shoulder only —
    // a long straight stroke down her side read as a strap, not as light
    ctx.strokeStyle = 'rgba(255,190,110,0.55)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(1, -164, 16.5, -0.5, 0.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -147); ctx.quadraticCurveTo(19, -138, 20, -128); ctx.stroke();
  }
  ctx.fillStyle = '#2b2320';
  ctx.beginPath(); ctx.arc(-1, -170, 17.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-13, -182, 8, 0, Math.PI * 2); ctx.fill(); // bun
  ctx.strokeStyle = 'rgba(240,220,190,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-1, -170, 14.5, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke(); // hair sheen
  // hair strands, combed back from the face
  ctx.strokeStyle = 'rgba(12,9,7,0.72)'; ctx.lineWidth = 1.3;
  for (const [hx, hy, ha] of [[-8, -176, 1.2], [-2, -179, 1.35], [4, -178, 1.5]]) {
    ctx.beginPath(); ctx.arc(hx, hy, 9, Math.PI * ha, Math.PI * (ha + 0.42)); ctx.stroke();
  }
  ctx.fillStyle = '#d9b45c'; ctx.fillRect(-16, -176, 7, 3); // hairpin
  // ear, brow, eye with its lash, a small nose, and the mouth
  ctx.fillStyle = '#eab98d';
  ctx.beginPath(); ctx.arc(-4, -161, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#20303a'; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.moveTo(3, -169); ctx.quadraticCurveTo(7, -171, 11, -169); ctx.stroke(); // brow
  ctx.fillStyle = '#20303a';
  ctx.beginPath(); ctx.arc(7, -163, 1.9, 0, Math.PI * 2); ctx.fill(); // eye
  ctx.strokeStyle = '#20303a'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(4.5, -165.5); ctx.lineTo(3, -167); ctx.stroke(); // lash
  ctx.strokeStyle = '#cf9257'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(13.5, -160); ctx.quadraticCurveTo(15.5, -158, 13.5, -156.5); ctx.stroke(); // nose
  ctx.strokeStyle = '#b3763f'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(8, -156, 4, 0.25, Math.PI * 0.6); ctx.stroke(); // mouth
  ctx.restore();
}

// Captain, seen through the glass of the great tank: a vast old SEA
// turtle, drawn so the shape reads at a glance — long paddle front
// flippers (the sea turtle's signature), a rimmed carapace with its rows
// of scutes, small rear flippers, and a spotted head on a short neck.
export function drawCaptain(ctx, x, y, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.5) * 5);
  ctx.scale(scale, scale);
  const flap = Math.sin(t * 0.9) * 6;
  const skin = '#4d8a5f', skinDark = '#3a6e4a';
  // far front flipper — a long paddle reaching out behind the shell
  ctx.save(); ctx.translate(-104, -18); ctx.rotate(0.85 + flap * 0.004);
  const ff = ctx.createLinearGradient(0, 0, -95, 0);
  ff.addColorStop(0, skinDark); ff.addColorStop(1, '#2e5a3c');
  ctx.fillStyle = ff;
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(-70, -17, -98, -2); ctx.quadraticCurveTo(-70, 13, 0, 12); ctx.closePath(); ctx.fill();
  ctx.restore();
  // rear flippers — small and triangular, at the shell's back corners
  ctx.fillStyle = skinDark;
  ctx.beginPath(); ctx.ellipse(-98, 66, 27, 10, 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(96, 68, 27, 10, -0.55, 0, Math.PI * 2); ctx.fill();
  // near front flipper — the long paddle, in front of the shell, spotted
  ctx.save(); ctx.translate(104, 6); ctx.rotate(-0.62 - flap * 0.004);
  const nf = ctx.createLinearGradient(0, 0, 105, 0);
  nf.addColorStop(0, skin); nf.addColorStop(1, '#356b47');
  ctx.fillStyle = nf;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(72, -18, 104, -3); ctx.quadraticCurveTo(74, 15, 0, 13); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(235,245,220,0.4)';
  for (const [sx, sy, sr] of [[30, -4, 3.4], [52, 3, 2.8], [70, -5, 2.4], [44, -9, 2.2], [84, 1, 2]]) {
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // the carapace: a dark rim first, then the domed shell inside it
  ctx.fillStyle = '#24402a';
  ctx.beginPath(); ctx.ellipse(0, 0, 142, 90, 0, 0, Math.PI * 2); ctx.fill();
  const shell = ctx.createRadialGradient(-24, -34, 24, 0, 0, 148);
  shell.addColorStop(0, '#84b371'); shell.addColorStop(0.7, '#4c7a4b'); shell.addColorStop(1, '#33582f');
  ctx.fillStyle = shell;
  ctx.beginPath(); ctx.ellipse(0, -3, 132, 82, 0, 0, Math.PI * 2); ctx.fill();
  // the scutes, in their true sea-turtle layout: a row of five vertebrals
  // down the middle, costals fanning out on both sides, each shaded
  ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(22,44,24,0.72)';
  const scute = (px, py, w, h, rot) => {
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(12,42,18,0.17)';
    ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,240,0.14)';
    ctx.beginPath(); ctx.ellipse(-w * 0.24, -h * 0.3, w * 0.48, h * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  for (let i = 0; i < 5; i++) scute(-72 + i * 36, -4 + Math.sin(i * 1.2) * 3, 17, 21, 0.06);
  for (const sx of [-1, 1]) {
    scute(sx * 38, -44, 24, 14, sx * 0.35); scute(sx * 82, -36, 22, 14, sx * 0.55);
    scute(sx * 42, 36, 25, 14, sx * -0.3); scute(sx * 86, 28, 22, 13, sx * -0.5);
  }
  // light and shade across the dome — lit from above-left, shadowed
  // toward the belly line — so the shell reads round, not flat
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, -3, 132, 82, 0, 0, Math.PI * 2); ctx.clip();
  const dome = ctx.createLinearGradient(-60, -85, 40, 85);
  dome.addColorStop(0, 'rgba(255,255,230,0.17)'); dome.addColorStop(0.45, 'rgba(255,255,230,0)');
  dome.addColorStop(1, 'rgba(4,26,10,0.30)');
  ctx.fillStyle = dome; ctx.fillRect(-142, -95, 284, 190);
  ctx.restore();
  // rim light along the shell's lower edge, and a barnacle or two
  ctx.strokeStyle = 'rgba(190,235,200,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 140, 88, 0, Math.PI * 0.15, Math.PI * 0.75); ctx.stroke();
  ctx.fillStyle = 'rgba(230,230,215,0.5)';
  for (const [bx, by, br] of [[-96, -52, 5], [104, -38, 4], [-70, 52, 3.4]]) {
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
  }
  // neck and head — elongated, blunt-beaked, spotted like a real turtle's
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.moveTo(112, -20); ctx.quadraticCurveTo(138, -16, 146, -8); ctx.lineTo(144, 8); ctx.quadraticCurveTo(128, 14, 110, 10); ctx.closePath(); ctx.fill();
  const head = ctx.createRadialGradient(140, -14, 4, 146, -6, 30);
  head.addColorStop(0, '#6aa56d'); head.addColorStop(1, '#487a4e');
  ctx.fillStyle = head;
  ctx.beginPath(); ctx.ellipse(146, -6, 27, 18, 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(235,245,220,0.35)';
  for (const [sx, sy, sr] of [[132, -14, 2.6], [150, -18, 2.2], [160, -8, 2.4], [138, -2, 2]]) {
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  // the beak: a short hooked line at the mouth, and one wise eye
  ctx.strokeStyle = 'rgba(20,38,22,0.75)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(168, 0); ctx.quadraticCurveTo(160, 5, 150, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(168, 0); ctx.lineTo(171, -3); ctx.stroke();
  ctx.fillStyle = '#12240f';
  ctx.beginPath(); ctx.arc(152, -11, 3.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath(); ctx.arc(153.4, -12.4, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Little Tilly — a hand-sized sea turtle with a heart-shaped shell mark.
export function drawTilly(ctx, x, y, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.2) * 1.6);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#69a86b';
  const pad = Math.sin(t * 3.1) * 3;
  ctx.beginPath(); ctx.ellipse(-17, 6, 9, 4.5, 0.6 + pad * 0.02, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(17, 6, 9, 4.5, -0.6 - pad * 0.02, 0, Math.PI * 2); ctx.fill();
  const shell = ctx.createRadialGradient(-3, -6, 3, 0, 0, 24);
  shell.addColorStop(0, '#93c47d'); shell.addColorStop(1, '#4c7a4b');
  ctx.fillStyle = shell;
  ctx.beginPath(); ctx.ellipse(0, 0, 21, 14, 0, 0, Math.PI * 2); ctx.fill();
  // her own little map of shell plates, and a rim of tank light
  ctx.strokeStyle = 'rgba(24,48,26,0.5)'; ctx.lineWidth = 1.4;
  for (const [px, py, r] of [[-9, -4, 6], [4, -6, 6.5], [-3, 5, 6], [10, 3, 5]]) {
    ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.72, 0.2, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,250,225,0.45)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(0, 0, 20, 13, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
  // the little flower mark the keepers paint on a release turtle's shell,
  // so she can be known again if she ever comes back to this beach
  ctx.fillStyle = '#ff9db0';
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath(); ctx.ellipse(Math.cos(a) * 4.4, -3 + Math.sin(a) * 4.4, 3.3, 2.3, a, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffd970';
  ctx.beginPath(); ctx.arc(0, -3, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fbc7d';
  ctx.beginPath(); ctx.arc(22, -2, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.arc(20, -6, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16281a';
  ctx.beginPath(); ctx.arc(24.5, -3.6, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath(); ctx.arc(25, -4.1, 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Round portraits for the dialogue box, drawn on the small face canvas.
export function drawPortrait(ctx, who, w, h) {
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
  if (who === 'captain') {
    bg.addColorStop(0, '#155e75'); bg.addColorStop(1, '#082f42');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2 - 8, h / 2 + 8); ctx.scale(0.52, 0.52);
    drawCaptain(ctx, 0, 0, 1.2, 1);
    ctx.restore();
  } else {
    bg.addColorStop(0, '#1d6a7d'); bg.addColorStop(1, '#0a2c47');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // a head-and-shoulders portrait: the keeper drawn large, feet far
    // below the frame, so her face fills the circle
    ctx.save(); ctx.translate(w / 2, h / 2 + 164 * 1.9); ctx.scale(1.9, 1.9);
    drawKeeper(ctx, 0, 0, 0.8, {});
    ctx.restore();
  }
}
