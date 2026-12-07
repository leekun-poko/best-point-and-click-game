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
  // boots and legs — trousers as tapered cloth, not sticks: a crease
  // down each leg, a cuff at the ankle, and a boot with a toe
  const leg = (hipX, swing) => {
    const ax = hipX * 0.55 + swing;
    ctx.fillStyle = '#22455e';
    ctx.beginPath();
    ctx.moveTo(hipX - 7, -64); ctx.lineTo(hipX + 6, -64);
    ctx.lineTo(ax + 5, -12); ctx.lineTo(ax - 5, -12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(8,24,36,0.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(hipX, -60); ctx.lineTo(ax, -16); ctx.stroke();
    ctx.fillStyle = 'rgba(140,180,200,0.20)'; ctx.fillRect(ax - 5, -15, 10, 3.4); // cuff
    ctx.fillStyle = '#152c3d';
    ctx.beginPath();
    ctx.moveTo(ax - 6, -9); ctx.lineTo(ax + 5, -9); ctx.lineTo(ax + 9, -2.5); ctx.lineTo(ax + 9, 0);
    ctx.lineTo(ax - 6, 0); ctx.closePath(); ctx.fill(); // boot with a toe
  };
  leg(-6, legSwing); leg(7, -legSwing);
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
  ctx.strokeStyle = 'rgba(10,40,50,0.34)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(2, -120); ctx.quadraticCurveTo(0, -92, -2, -62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-11, -128); ctx.quadraticCurveTo(-13, -96, -15, -64); ctx.stroke();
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
  // arms — the far arm hangs at her other side; the front arm bends at
  // the elbow, forearm reaching forward with the torch in her hand
  const swing = walking ? Math.sin(phase) * 4 : 0;
  ctx.fillStyle = '#256670';
  ctx.beginPath();
  ctx.moveTo(-13, -140); ctx.lineTo(-6, -138); ctx.lineTo(-9 - swing * 0.4, -102); ctx.lineTo(-17 - swing * 0.4, -104);
  ctx.closePath(); ctx.fill(); // far sleeve
  ctx.fillStyle = '#e9b48c';
  ctx.beginPath(); ctx.arc(-13 - swing * 0.4, -99, 4.4, 0, Math.PI * 2); ctx.fill(); // far hand
  const coat = opts.warm ? '#3d9489' : '#2e7d86';
  ctx.fillStyle = coat;
  ctx.beginPath(); // upper arm: shoulder to elbow, tapered cloth
  ctx.moveTo(9, -143); ctx.lineTo(19, -140); ctx.lineTo(27, -106 + swing); ctx.lineTo(16, -103 + swing);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); // forearm: elbow forward to the wrist, slimmer
  ctx.moveTo(17, -105 + swing); ctx.lineTo(27, -107 + swing); ctx.lineTo(38, -90 + swing); ctx.lineTo(29, -84 + swing);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2ecd9'; ctx.save(); // cuff at the wrist
  ctx.translate(33.5, -91 + swing); ctx.rotate(0.95); ctx.fillRect(-3.4, -5.5, 6.8, 11); ctx.restore();
  ctx.fillStyle = '#e9b48c';
  ctx.beginPath(); ctx.arc(38, -87 + swing, 5, 0, Math.PI * 2); ctx.fill(); // hand
  // the torch is always in her front hand, so it reads as her tool in
  // every light — lit in the corridor, dark but solid elsewhere
  ctx.save(); ctx.translate(38, -87 + swing); ctx.rotate(0.5);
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
  // hair strands, combed back from the face, and two loose strands
  // flowing down past her ear, so the hair moves like hair
  ctx.strokeStyle = 'rgba(12,9,7,0.72)'; ctx.lineWidth = 1.3;
  for (const [hx, hy, ha] of [[-8, -176, 1.2], [-2, -179, 1.35], [4, -178, 1.5]]) {
    ctx.beginPath(); ctx.arc(hx, hy, 9, Math.PI * ha, Math.PI * (ha + 0.42)); ctx.stroke();
  }
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-13, -172); ctx.quadraticCurveTo(-17, -158, -14, -146); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, -174); ctx.quadraticCurveTo(-13, -160, -11, -150); ctx.stroke();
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
// turtle in pure side view — a domed carapace in profile whose
// scutes follow its curve, a spotted head on a short neck at shell
// height, and long paddle flippers, the sea turtle's signature.
export function drawCaptain(ctx, x, y, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.5) * 5);
  ctx.scale(scale, scale);
  const flap = Math.sin(t * 0.9) * 0.05;
  const skin = '#4d8a5f', skinDark = '#3a6e4a';
  // — one creature, one viewpoint: the side, head to the right —
  // far front flipper, angling up behind the shell's shoulder
  ctx.save(); ctx.translate(-88, -10); ctx.rotate(0.35 + flap);
  const ff = ctx.createLinearGradient(0, 0, -80, 0);
  ff.addColorStop(0, skinDark); ff.addColorStop(1, '#2e5a3c');
  ctx.fillStyle = ff;
  ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(-52, -15, -80, -3); ctx.quadraticCurveTo(-50, 10, 0, 9); ctx.closePath(); ctx.fill();
  ctx.restore();
  // rear flipper — small, at the shell's back corner, pointing back
  ctx.save(); ctx.translate(-126, 20); ctx.rotate(0.5);
  ctx.fillStyle = skinDark;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(-28, -7, -40, 2); ctx.quadraticCurveTo(-26, 10, 0, 8); ctx.closePath(); ctx.fill();
  ctx.restore();
  // a short tail tip behind the shell
  ctx.fillStyle = skinDark;
  ctx.beginPath(); ctx.moveTo(-136, 16); ctx.lineTo(-152, 27); ctx.lineTo(-134, 32); ctx.closePath(); ctx.fill();
  // the carapace in profile: a dome path — dark rim first, then the
  // shell itself inside it, lit from above-left
  const domePath = (inset) => {
    const w = 142 - inset, top = -88 + inset * 0.9, bot = 36 - inset * 0.4;
    ctx.beginPath();
    ctx.moveTo(-w, 26);
    ctx.bezierCurveTo(-w, -30, -60, top, 0, top);
    ctx.bezierCurveTo(60, top, w, -30, w, 26);
    ctx.quadraticCurveTo(70, bot + 8, 0, bot);
    ctx.quadraticCurveTo(-70, bot + 8, -w, 26);
    ctx.closePath();
  };
  ctx.fillStyle = '#24402a'; domePath(0); ctx.fill();
  const shellG = ctx.createRadialGradient(-30, -70, 30, 0, -10, 170);
  shellG.addColorStop(0, '#8ab877'); shellG.addColorStop(0.65, '#4c7a4b'); shellG.addColorStop(1, '#33582f');
  ctx.fillStyle = shellG; domePath(8); ctx.fill();
  // scutes that follow the dome's curve: a vertebral row along the
  // spine and a costal row beneath it, each plate shaded on its own,
  // none of them the same shape twice over
  const domeY = (sx) => -80 + 46 * Math.pow(Math.abs(sx) / 128, 2);
  ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(22,44,24,0.7)';
  const plate = (cx, cy, w, h, rot, tone) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.fillStyle = `rgba(12,42,18,${tone})`;
    ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,240,0.13)';
    ctx.beginPath(); ctx.ellipse(-w * 0.22, -h * 0.32, w * 0.5, h * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  // every plate its own size and depth of shade, the middle of the
  // dome lightest, the edges sinking away — a shell, not a pattern
  const tonesV = [0.24, 0.15, 0.10, 0.16, 0.25];
  const tonesC = [0.28, 0.19, 0.14, 0.20, 0.29];
  for (let i = 0; i < 5; i++) { const sx = -84 + i * 42; plate(sx, domeY(sx) + 15, 19 + (i % 3) * 2.5, 12 + ((i + 1) % 3), sx * 0.0035, tonesV[i]); }
  for (let i = 0; i < 5; i++) { const sx = -88 + i * 44; plate(sx, domeY(sx) + 44, 21 + ((i + 2) % 3) * 2.5, 12 + (i % 2), sx * 0.003, tonesC[i]); }
  // the belly line under the rim, and a band of shadow beneath the
  // shell where it turns away from the light
  ctx.strokeStyle = 'rgba(22,44,24,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-132, 24); ctx.quadraticCurveTo(0, 46, 132, 24); ctx.stroke();
  ctx.save(); domePath(8); ctx.clip();
  const under = ctx.createLinearGradient(0, 2, 0, 44);
  under.addColorStop(0, 'rgba(4,26,10,0)'); under.addColorStop(1, 'rgba(4,26,10,0.42)');
  ctx.fillStyle = under; ctx.fillRect(-142, 0, 284, 48);
  const dome = ctx.createLinearGradient(-50, -88, 30, 44);
  dome.addColorStop(0, 'rgba(255,255,230,0.22)'); dome.addColorStop(0.45, 'rgba(255,255,230,0)');
  dome.addColorStop(1, 'rgba(4,26,10,0.30)');
  ctx.fillStyle = dome; ctx.fillRect(-150, -95, 300, 150);
  ctx.restore();
  // barnacles riding the dome
  ctx.fillStyle = 'rgba(230,230,215,0.5)';
  for (const [bx, by, br] of [[-58, -64, 5], [38, -70, 4], [90, -42, 3.4]]) {
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
  }
  // neck and head in the same profile, riding at shell height
  const neck = ctx.createLinearGradient(112, -22, 152, 0);
  neck.addColorStop(0, skin); neck.addColorStop(1, '#416f47');
  ctx.fillStyle = neck;
  ctx.beginPath(); ctx.moveTo(112, -25); ctx.quadraticCurveTo(138, -23, 147, -13); ctx.lineTo(145, 5); ctx.quadraticCurveTo(128, 11, 110, 3); ctx.closePath(); ctx.fill();
  const head = ctx.createRadialGradient(150, -17, 4, 156, -10, 28);
  head.addColorStop(0, '#6aa56d'); head.addColorStop(1, '#487a4e');
  ctx.fillStyle = head;
  ctx.beginPath(); ctx.ellipse(156, -10, 25, 16, 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(235,245,220,0.35)';
  for (const [sx, sy, sr] of [[142, -17, 2.6], [158, -19, 2.2], [167, -9, 2.4], [147, -2, 2]]) {
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  // the hooked beak and one wise eye
  ctx.strokeStyle = 'rgba(20,38,22,0.75)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(178, -4); ctx.quadraticCurveTo(171, 2, 161, 1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(178, -4); ctx.lineTo(181, -8); ctx.stroke();
  ctx.fillStyle = '#12240f';
  ctx.beginPath(); ctx.arc(162, -14, 3.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath(); ctx.arc(163.4, -15.4, 1.3, 0, Math.PI * 2); ctx.fill();
  // near front flipper — a long paddle hanging from the shoulder,
  // reaching down and a little forward, spotted like a real turtle's
  ctx.save(); ctx.translate(90, 22); ctx.rotate(-0.35 + flap);
  const nf = ctx.createLinearGradient(0, 0, 0, 80);
  nf.addColorStop(0, skin); nf.addColorStop(1, '#356b47');
  ctx.fillStyle = nf;
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(-14, 40, 0, 76); ctx.quadraticCurveTo(8, 84, 13, 72); ctx.quadraticCurveTo(17, 34, 12, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(235,245,220,0.4)';
  for (const [sx, sy, sr] of [[0, 20, 3.1], [3, 40, 2.6], [1, 58, 2.2], [6, 28, 1.9]]) {
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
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
