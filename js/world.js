/* ليلة في القاهرة — the street: sky, skyline, buildings, asphalt, corniche and the Nile. */
const Y0 = 16, Y1 = 1292, WATER = 1348, SLOT = 360, TILE = 640;
const World = { b: [], pr: {}, cache: new Map(), obstacles: [] };
const hash = (i, s = 0) => { let h = Math.imul(i ^ (s * 7919 + 1013), 0x27d4eb2d); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return ((h >>> 0) % 100000) / 100000; };

const SHOPS = [
  { s: 'كشري السعادة', c: '#ffcf4a', w: '#b7806a', aw: ['#c8283c', '#fff1d6'], fl: 3, k: 'food' },
  { s: 'قهوة المعلم', c: '#6dffb0', w: '#8f7f9c', aw: ['#1c7a6a', '#f6c244'], fl: 2, k: 'cafe' },
  { s: 'صيدلية', c: '#58ff9a', w: '#a99a86', aw: ['#2f9e52', '#ffffff'], fl: 4, k: 'pharm' },
  { s: 'عصير قصب', c: '#b8ff5a', w: '#c49163', aw: ['#4a9e2f', '#fff1d6'], fl: 2, k: 'juice' },
  { s: 'فول وطعمية', c: '#ff8f4a', w: '#9a6b72', aw: ['#e07a1f', '#fff1d6'], fl: 3, k: 'food' },
  { s: 'حلاق الشباب', c: '#5fd4ff', w: '#7d86a8', aw: ['#2f6fc0', '#ffffff'], fl: 3, k: 'barber' },
  { s: 'سنترال وموبايلات', c: '#ff6fae', w: '#b59a78', aw: ['#8a2bb8', '#f6c244'], fl: 2, k: 'phone' },
  { s: 'مكوجي النضيف', c: '#ffe49a', w: '#a37f94', aw: ['#0f7c7c', '#fff1d6'], fl: 4, k: 'iron' },
];
const FL = 64, GF = 96;
World.building = (sp, idx) => {
  const S = 1.6, W = SLOT, bh = GF + sp.fl * FL, H = bh + 70, a = mk(W * S, H * S), e = mk(W * S, H * S), g = a.getContext('2d'), m = e.getContext('2d'), r = seeded(idx * 977 + 31);
  for (const q of [g, m]) { q.scale(S, S); q.translate(0, H); }
  const wall = sp.w;
  // roof clutter
  for (let i = 0; i < 3; i++) { const x = 40 + r() * 280; ln(g, [[x, -bh], [x, -bh - 20]], 2, '#6a6274'); el(g, x - 3, -bh - 24, 11, 9, '#cfc8d8', -.5); el(g, x - 1, -bh - 23, 8, 6, '#9a92a8', -.5); ln(g, [[x, -bh - 22], [x + 9, -bh - 30]], 1.4, '#6a6274'); }
  { const x = 60 + r() * 200; rr(g, x, -bh - 34, 42, 30, 5, '#4f86a8'); ps(g, `M${x} ${-bh - 24}h42 M${x} ${-bh - 14}h42`, 1.6, '#39647f'); ln(g, [[x + 4, -bh], [x + 4, -bh - 6]], 3, '#5b5366'); ln(g, [[x + 38, -bh], [x + 38, -bh - 6]], 3, '#5b5366'); }
  if (idx % 3 === 1) { // unfinished red-brick floor
    rr(g, 200, -bh - 38, 120, 40, 0, '#a14c38'); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) rr(g, 201 + x * 13.4 + (y % 2 ? 5 : 0), -bh - 37 + y * 7.6, 12, 6.4, .6, y % 2 ? '#b85a42' : '#ad5340'); for (const x of [202, 258, 314]) { rr(g, x, -bh - 40, 8, 42, 0, '#b8b0ae'); ps(g, `M${x + 2} ${-bh - 40}v-13 M${x + 6} ${-bh - 40}v-10`, 1.2, '#5b4a44'); }
  }
  rr(g, 2, -bh, W - 4, bh, 0, lin(g, 0, -bh, 0, 0, wall, wall)); g.fillStyle = lin(g, 0, -bh, 0, 0, 'rgba(255,255,255,.13)', 'rgba(30,10,60,.3)'); g.fillRect(2, -bh, W - 4, bh);
  for (let i = 0; i < 60; i++) el(g, r() * W, -r() * bh, 2 + r() * 16, 2 + r() * 9, r() > .5 ? 'rgba(40,20,50,.05)' : 'rgba(255,240,220,.05)');
  rr(g, 0, -bh - 5, W, 9, 1, '#e4d6c8'); rr(g, 2, -bh + 4, W - 4, 4, 0, 'rgba(30,10,50,.28)');
  const cols = 4, cw = (W - 20) / cols;
  for (let f = 0; f < sp.fl; f++) {
    const y = -GF - (f + 1) * FL; rr(g, 2, y + FL - 5, W - 4, 5, 0, 'rgba(255,240,225,.28)');
    for (let c = 0; c < cols; c++) {
      const x = 10 + c * cw + cw / 2, t = r(), lit = r() < .42;
      if (t < .3) { // balcony
        rr(g, x - 19, y + 8, 38, 46, 1, '#3a2c48'); if (lit) { rr(m, x - 17, y + 10, 34, 34, 1, '#ffbf6b'); el(m, x + 6, y + 34, 6, 10, '#7a3a2a'); el(m, x + 6, y + 23, 4.6, 5, '#7a3a2a'); }
        rr(g, x - 31, y + 50, 62, 6, 1, '#d9cbbd'); for (let k = 0; k < 11; k++) rr(g, x - 29 + k * 5.6, y + 34, 2, 17, 0, '#cfc0b4'); rr(g, x - 31, y + 32, 62, 3, 1, '#e8dccf');
        if (r() < .7) { const cl = ['#ff4f81', '#fff1d6', '#2ee59d', '#4fc3ff', '#f6c244', '#e4485b']; ln(g, [[x - 31, y + 28], [x + 31, y + 28]], 1, '#241a33'); for (let k = 0; k < 4; k++) { const q = cl[(r() * 6) | 0], X = x - 25 + k * 14; pf(g, k % 2 ? `M${X} ${y + 28}h10v15h-10Z` : `M${X - 1} ${y + 28}h12l2 5l-3 1v11h-8v-11l-3 -1Z`, q); } }
      } else if (t < .9) { // shuttered window
        const sh = ['#2f6f5c', '#6b4a33', '#3f5f8f'][idx % 3]; rr(g, x - 17, y + 10, 34, 40, 1, '#efe3d4'); rr(g, x - 14, y + 13, 28, 34, 0, '#33264a');
        if (lit) { rr(m, x - 14, y + 13, 28, 34, 0, r() > .35 ? '#ffc877' : '#8fd8ff'); rr(m, x - 14, y + 13, 7, 34, 0, 'rgba(180,60,60,.55)'); rr(m, x + 7, y + 13, 7, 34, 0, 'rgba(180,60,60,.55)'); if (r() < .4) pf(m, `M${x - 5} ${y + 47} v-9 q5 -5 10 0 v9Z M${x - 3} ${y + 33} a3.4 3.6 0 1 0 6.8 0 a3.4 3.6 0 1 0 -6.8 0`, '#5a2a30'); }
        for (const sx of [-31, 17]) { rr(g, x + sx, y + 12, 14, 36, 1, sh); for (let k = 0; k < 7; k++) rr(g, x + sx + 2, y + 15 + k * 4.6, 10, 1.6, 0, 'rgba(0,0,0,.28)'); }
        rr(g, x - 19, y + 49, 38, 3, 1, '#d9cbbd');
      } else { rr(g, x - 15, y + 20, 30, 20, 2, '#e8e2ea'); el(g, x - 4, y + 30, 7.6, 7.6, '#a9a2b4'); el(g, x - 4, y + 30, 3, 3, '#6a6274'); ps(g, `M${x + 6} ${y + 25}h6 M${x + 6} ${y + 29}h6 M${x + 6} ${y + 33}h6`, 1, '#a9a2b4'); ps(g, `M${x + 8} ${y + 40} q2 10 0 24`, 1.6, '#6a6274'); }
    }
  }
  // ground floor shop
  rr(g, 2, -GF, W - 4, GF, 0, 'rgba(30,14,50,.35)'); const sx = 26, sw = W - 52;
  rr(g, sx, -GF + 34, sw, GF - 34, 0, '#241a38'); const il = lin(m, 0, -GF + 34, 0, 0, '#ffd99a', '#ff9d5c'); rr(m, sx + 4, -GF + 40, sw - 64, GF - 42, 0, il);
  const M = (x, y, w, h, c) => rr(m, x, y, w, h, 1, c);
  for (let sY = 0; sY < 2; sY++) { M(sx + 8, -40 + sY * 18, sw - 72, 2.4, '#8a4a2a'); for (let k = 0; k < 20; k++) { const x = sx + 12 + k * 11.6; if (x > sx + sw - 74) break; const h = 6 + r() * 8; M(x, -40 + sY * 18 - h, 7.4, h, ['#c8283c', '#2f9e8a', '#6d2bb0', '#e07a1f', '#2f6fc0', '#fff1d6'][(r() * 6) | 0]); } }
  { const x = sx + 70; pf(m, `M${x - 13} -2 v-22 q13 -9 26 0 v22Z`, '#4a2230'); el(m, x, -34, 8, 9, '#7a4a36'); if (sp.k === 'food' || sp.k === 'juice') pf(m, `M${x - 8} -41 h16 l1 -9 q-9 -7 -18 0Z`, '#fff'); }
  M(sx + 8, -14, sw - 76, 14, sp.aw[0]); M(sx + 8, -16, sw - 76, 3, '#fff1d6');
  rr(g, sx + sw - 54, -GF + 38, 46, GF - 38, 0, '#6f6a86'); for (let k = 0; k < 10; k++) rr(g, sx + sw - 54, -GF + 42 + k * 5.8, 46, 1.5, 0, '#4a4560');
  for (let k = 0; k < 14; k++) { const x = sx - 6 + k * (sw + 12) / 14, w = (sw + 12) / 14; pf(g, `M${x} ${-GF + 30} h${w} l1 17 q${-w / 2} 8 ${-w} 0Z`, sp.aw[k % 2]); }
  rr(g, sx - 8, -GF - 1, sw + 16, 32, 3, '#1c1230'); rr(g, sx - 5, -GF + 2, sw + 10, 26, 2, '#2c1c48');
  m.save(); m.shadowColor = sp.c; m.shadowBlur = 16 * S; txt(m, sp.s, W / 2, -GF + 16, 25, sp.c); m.shadowBlur = 5 * S; txt(m, sp.s, W / 2, -GF + 16, 25, '#fffdf0'); m.restore();
  m.save(); m.shadowColor = sp.c; m.shadowBlur = 7 * S; m.beginPath(); m.roundRect(sx - 4, -GF + 3, sw + 8, 24, 3); m.lineWidth = 1.6; m.strokeStyle = sp.c; m.stroke(); m.restore();
  if (sp.k === 'pharm') { m.save(); m.shadowColor = '#58ff9a'; m.shadowBlur = 18; const x = W - 20, y = -GF - 30; ps(m, `M${x} ${y - 13}v26 M${x - 13} ${y}h26`, 8, '#58ff9a', 'butt'); m.restore(); }
  if (sp.k === 'barber') for (let k = 0; k < 5; k++) rr(m, 10, -56 + k * 8, 10, 4.4, 1, k % 2 ? '#ff4f5e' : '#5fd4ff');
  return { a, e, w: W, h: H, bh, c: sp.c, S };
};

World.skyline = () => {
  const S = 1.2, W = 1700, H = 460, a = mk(W * S, H * S), g = a.getContext('2d'); g.scale(S, S); g.translate(0, H);
  const r = seeded(77), far = '#5a4790', mid = '#41317a';
  for (let x = 0; x < W; x += 34 + r() * 40) { const h = 120 + r() * 110, w = 40 + r() * 46; rr(g, x, -h, w, h, 0, far); for (let k = 0; k < 9; k++) if (r() < .5) rr(g, x + 5 + r() * (w - 12), -h + 8 + r() * (h - 40), 3, 4, 0, '#ffcf8a'); }
  // Cairo Tower
  { const x = 420; pf(g, `M${x - 17} 0 L${x - 11} -330 H${x + 11} L${x + 17} 0Z`, mid); for (let y = 0; y < 26; y++) for (let k = -1; k < 2; k++) { const yy = -14 - y * 12.2; ps(g, `M${x + k * 8 - 4} ${yy} l4 -6 l4 6 l-4 6Z`, 1, '#7a64b8'); } pf(g, `M${x - 14} -330 L${x - 26} -352 H${x + 26} L${x + 14} -330Z`, mid); rr(g, x - 24, -364, 48, 11, 2, '#ff9d5c'); rr(g, x - 17, -376, 34, 10, 2, mid); rr(g, x - 1.6, -420, 3.2, 46, 1, mid); el(g, x, -421, 3, 3, '#ff4f5e'); for (let k = 0; k < 8; k++) rr(g, x - 21 + k * 5.6, -361, 3, 5, 0, '#fff1c4'); }
  // domes and minarets, citadel style
  const minaret = (x, h) => { rr(g, x - 5, -h, 10, h, 0, mid); rr(g, x - 8, -h * .72, 16, 5, 1, mid); rr(g, x - 7, -h + 2, 14, 5, 1, mid); pf(g, `M${x - 5} ${-h} Q${x - 6} ${-h - 14} ${x} ${-h - 34} Q${x + 6} ${-h - 14} ${x + 5} ${-h}Z`, mid); el(g, x, -h * .72 - 3, 3, 3, '#8affc0'); };
  { const x = 1080; pf(g, `M${x - 150} 0 V-130 H${x + 150} V0Z`, mid); pf(g, `M${x - 62} -130 Q${x - 64} -214 ${x} -222 Q${x + 64} -214 ${x + 62} -130Z`, mid); for (const d of [-96, 96]) pf(g, `M${x + d - 32} -130 Q${x + d - 34} -170 ${x + d} -174 Q${x + d + 34} -170 ${x + d + 32} -130Z`, mid); rr(g, x - 1, -240, 2.4, 20, 0, mid); minaret(x - 170, 290); minaret(x + 170, 290); for (let k = 0; k < 9; k++) pf(g, `M${x - 132 + k * 31} -60 v-24 q7 -12 14 0 v24Z`, '#ffb96b'); }
  minaret(720, 230); minaret(1500, 250); { const x = 1590; pf(g, `M${x - 40} 0 V-110 Q${x - 42} -160 ${x} -166 Q${x + 42} -160 ${x + 40} -110 V0Z`, mid); }
  for (let x = -20; x < W; x += 60 + r() * 60) { const h = 70 + r() * 70, w = 56 + r() * 50; rr(g, x, -h, w, h, 0, '#33265f'); for (let k = 0; k < 7; k++) if (r() < .55) rr(g, x + 5 + r() * (w - 12), -h + 8 + r() * (h - 30), 4, 5, 0, '#ffd89a'); }
  return { a, w: W, h: H };
};

World.ground = () => {
  const S = 1.5, a = mk(TILE * S, WATER * S), g = a.getContext('2d'), r = seeded(5); g.scale(S, S);
  const curb = (y, h) => { for (let i = 0; i < 16; i++) rr(g, i * 40, y, 40, h, 0, i % 2 ? '#2f2946' : '#f2ead9'); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y + h - 2, TILE, 3); };
  const paving = (y0, y1, A, B, C) => { g.fillStyle = A; g.fillRect(0, y0, TILE, y1 - y0); for (let y = y0, j = 0; y < y1; y += 16, j++) for (let x = 0, i = 0; x < TILE; x += 20, i++) { const h = Math.min(15, y1 - y); rr(g, x + .6, y + .6, 18.8, h - .4, 2, (i + j * 2) % 5 === 0 ? C : (i + j) % 2 ? A : B); } };
  paving(0, 112, '#a58d9c', '#9a8294', '#b06a6c'); g.fillStyle = lin(g, 0, 0, 0, 40, 'rgba(20,8,40,.5)', 'rgba(20,8,40,0)'); g.fillRect(0, 0, TILE, 40); curb(112, 11);
  const asphalt = (y0, y1) => { g.fillStyle = '#6f6a86'; g.fillRect(0, y0, TILE, y1 - y0); for (let i = 0; i < 2600; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.055)' : 'rgba(10,0,40,.09)'; g.fillRect(r() * TILE, y0 + r() * (y1 - y0), 1 + r() * 2, 1 + r() * 1.6); } for (let i = 0; i < 4; i++) { const x = r() * 520, y = y0 + 20 + r() * (y1 - y0 - 80); rr(g, x, y, 60 + r() * 60, 26 + r() * 26, 3, 'rgba(30,18,58,.17)'); } const mY = (y0 + y1) / 2; for (let i = 0; i < 5; i++) rr(g, i * 128 + 26, mY - 3, 72, 6, 1, 'rgba(255,248,228,.72)'); rr(g, 0, y0 + 12, TILE, 3, 0, 'rgba(255,214,110,.5)'); rr(g, 0, y1 - 15, TILE, 3, 0, 'rgba(255,214,110,.5)'); g.fillStyle = lin(g, 0, y0, 0, y0 + 16, 'rgba(20,8,40,.4)', 'rgba(20,8,40,0)'); g.fillRect(0, y0, TILE, 16); };
  asphalt(123, 596); curb(596, 9);
  g.fillStyle = '#6f7f52'; g.fillRect(0, 605, TILE, 76); for (let i = 0; i < 900; i++) { const x = r() * TILE, y = 607 + r() * 72; ln(g, [[x, y], [x + r() * 4 - 2, y - 4 - r() * 4]], 1.2, ['#89a05c', '#5c7046', '#a3b566'][(r() * 3) | 0]); } for (let i = 0; i < 26; i++) { const x = r() * TILE, y = 612 + r() * 62; el(g, x, y, 2.4, 2.2, ['#ff8fb0', '#ffe27a', '#fff'][i % 3]); } curb(681, 9);
  asphalt(690, 1163); curb(1163, 11);
  paving(1174, 1310, '#8f93ae', '#8488a5', '#5f9ba0'); for (let i = 0; i < 8; i++) { const x = 40 + i * 80; ps(g, `M${x} 1222 l22 20 l-22 20 l-22 -20Z`, 3, 'rgba(255,240,210,.35)'); }
  // balustrade
  rr(g, 0, 1300, TILE, 8, 0, '#efe2cf'); rr(g, 0, 1308, TILE, 30, 0, '#5b4f70'); for (let i = 0; i < 32; i++) pf(g, `M${i * 20 + 4} 1308 h12 q-3 7 0 14 q3 8 -1 16 h-10 q-4 -8 -1 -16 q3 -7 0 -14Z`, i % 2 ? '#d9c8b4' : '#e4d5c2'); rr(g, 0, 1336, TILE, 12, 0, '#a8967f'); for (let i = 0; i < 4; i++) { rr(g, i * 160 - 11, 1290, 22, 58, 2, '#efe2cf'); rr(g, i * 160 - 14, 1286, 28, 7, 2, '#fff4e2'); }
  return { a, w: TILE, h: WATER };
};

const mtxt = (g, k, s, x, y, ...a) => { if (!k) return txt(g, s, x, y, ...a); g.save(); g.translate(x, y); g.scale(-1, 1); txt(g, s, 0, 0, ...a); g.restore(); };
const Prop = {
  lamp(g) { rr(g, -7, -9, 14, 9, 2, '#4c4668'); ln(g, [[0, -6], [0, -138]], 4.6, '#6a6390'); ps(g, 'M0 -136 Q2 -156 26 -154', 4, '#6a6390'); pf(g, 'M18 -159 H40 L36 -150 H20Z', '#4c4668'); },
  lamp2(g) { rr(g, -8, -9, 16, 9, 2, '#4c4668'); ln(g, [[0, -6], [0, -150]], 5, '#6a6390'); ps(g, 'M-30 -156 Q-4 -160 0 -144 Q4 -160 30 -156', 4, '#6a6390'); for (const s of [-1, 1]) pf(g, `M${s * 22} -161 h${s * 20} l${-s * 4} 9 h${-s * 14}Z`, '#4c4668'); },
  palm(g, p, k = 0) { const w = Math.sin(p * TAU) * 2.4; ps(g, 'M-2 0 Q-7 -60 3 -122', 13, '#7a5a4a'); for (let i = 0; i < 13; i++) { const y = -8 - i * 9; ps(g, `M${-9 + i * .5} ${y} q7 5 13 -1`, 2, '#55392f'); } for (let i = 0; i < 9; i++) { const a = -Math.PI * 1.12 + i / 8 * Math.PI * 1.24, x = Math.cos(a) * 58 + w, y = -124 + Math.sin(a) * 34 + 18; pf(g, `M3 -124 Q${3 + (x - 3) * .5} ${y - 34} ${x} ${y} Q${3 + (x - 3) * .5} ${y - 16} 3 -120Z`, i % 2 ? '#3f8f5f' : '#2f7350'); } for (let i = 0; i < 6; i++) el(g, -6 + i * 3.6, -114 + (i % 2) * 5, 3, 4, '#d9722f'); },
  
  car(g, c = '#7a9fc0', taxi, F) {
    for (const x of [-34, 33]) { el(g, x, -10, 11, 11, '#1a1424'); el(g, x, -10, 5.4, 5.4, '#b9b3c8'); }
    pf(g, 'M-60 -12 V-27 Q-58 -35 -44 -36 L-30 -38 L-20 -55 Q-17 -59 -10 -59 H12 Q19 -59 23 -54 L35 -38 Q56 -36 59 -28 V-12 H46 Q44 -23 33 -23 Q22 -23 20 -12 H-21 Q-23 -23 -34 -23 Q-45 -23 -47 -12Z', c); pf(g, 'M-24 -38 L-15 -54 H1 V-38Z', '#3a3358'); pf(g, 'M5 -38 V-54 H12 Q16 -54 19 -50 L28 -38Z', '#3a3358'); pf(g, 'M-18 -40 L-12 -52 H-7 L-13 -40Z', 'rgba(255,255,255,.25)');
    if (taxi) { for (let i = 0; i < 13; i++) { rr(g, -59 + i * 9, -28 + (i % 2) * 3.4, 4.5, 3.4, 0, '#17131f'); rr(g, -54.5 + i * 9, -24.6 - (i % 2) * 3.4, 4.5, 3.4, 0, '#17131f'); } rr(g, -12, -67, 25, 9, 2, '#f6c244'); mtxt(g, F, 'تاكسي', .5, -62.6, 8.4, '#17131f'); } else rr(g, -59, -27, 118, 2.4, 0, 'rgba(255,255,255,.4)');
    rr(g, 52, -33, 7, 7, 2, '#fff3c4'); rr(g, -60, -32, 5, 8, 1, '#e23a4e'); rr(g, -63, -16, 126, 4, 2, '#cfc9da'); rr(g, 7, -34, 7, 2, 1, '#8d88a4');
  },
  bus(g, F) { // microbus
    for (const x of [-46, 46]) { el(g, x, -11, 12, 12, '#1a1424'); el(g, x, -11, 6, 6, '#b9b3c8'); } pf(g, 'M-78 -12 V-70 Q-78 -78 -69 -78 H48 Q60 -78 66 -64 L76 -44 Q80 -40 80 -32 V-12 H60 Q58 -25 46 -25 Q34 -25 32 -12 H-32 Q-34 -25 -46 -25 Q-58 -25 -60 -12Z', '#f1ede6'); rr(g, -78, -42, 158, 9, 0, '#2f6fc0'); rr(g, -78, -33, 158, 3, 0, '#e23a4e');
    for (let i = 0; i < 4; i++) rr(g, -71 + i * 27, -70, 23, 23, 3, '#3a3358'); pf(g, 'M39 -47 V-70 H48 Q55 -70 59 -62 L66 -47Z', '#3a3358'); mtxt(g, F, 'رمسيس - جيزة', -8, -20, 11, '#8a2338'); rr(g, 73, -41, 7, 9, 2, '#fff3c4'); rr(g, -79, -30, 4, 12, 1, '#e23a4e'); rr(g, -81, -15, 163, 4, 2, '#a9a2b8'); rr(g, -62, -84, 60, 7, 2, '#8d6b4a'); rr(g, -56, -93, 26, 10, 2, '#4f86a8'); rr(g, -28, -91, 20, 8, 2, '#c86a4a');
  },
  koshk(g) {
    rr(g, -52, -86, 104, 86, 3, '#2f7f8a'); rr(g, -46, -74, 92, 42, 2, '#ffe0a0'); for (let y = 0; y < 2; y++) for (let i = 0; i < 9; i++) rr(g, -43 + i * 9.8, -71 + y * 20, 8.2, 14, 1.6, ['#e23a4e', '#f6c244', '#2f9e52', '#6d2bb0', '#ff8f4a', '#2f6fc0'][(i * 5 + y * 2) % 6]); rr(g, -46, -56, 92, 2, 0, '#8a5a2a'); rr(g, -46, -36, 92, 3, 0, '#8a5a2a');
    el(g, 12, -44, 8, 9, '#8f5a3c'); pf(g, 'M-1 -30 q13 -12 26 0Z', '#c8283c'); pf(g, 'M4 -48 q8 -9 16 0Z', '#2e2019'); rr(g, -54, -33, 108, 7, 2, '#e4d5c2'); rr(g, -48, -24, 40, 22, 1, '#e23a4e'); txt(g, 'مثلج', -28, -13, 13, '#fff'); rr(g, 2, -24, 42, 22, 1, '#fff1d6'); for (let i = 0; i < 3; i++) rr(g, 5 + i * 13, -21, 10, 16, 1, ['#4fc3ff', '#ff4f81', '#2ee59d'][i]);
    for (let i = 0; i < 9; i++) pf(g, `M${-60 + i * 13.4} -92 h13.4 v16 q-6.7 7 -13.4 0Z`, i % 2 ? '#fff1d6' : '#e23a4e'); rr(g, -56, -108, 112, 18, 3, '#1c1230'); txt(g, 'كشك أم عزت', 0, -98.6, 14, '#ffe27a');
  },
  foulcart(g) { for (const x of [-26, 26]) { el(g, x, -13, 13, 13, '#5a3a2a'); el(g, x, -13, 8.6, 8.6, '#d9a05c'); for (let i = 0; i < 4; i++) ln(g, [[x + Math.cos(i * TAU / 8) * 11, -13 + Math.sin(i * TAU / 8) * 11], [x - Math.cos(i * TAU / 8) * 11, -13 - Math.sin(i * TAU / 8) * 11]], 1.6, '#5a3a2a'); } rr(g, -46, -48, 92, 30, 3, '#e23a4e'); for (let i = 0; i < 6; i++) pf(g, `M${-38 + i * 15} -33 l6 -8 l6 8 l-6 8Z`, i % 2 ? '#f6c244' : '#2ee59d'); pf(g, 'M-28 -48 Q-34 -76 -20 -78 L-18 -86 H-8 L-6 -78 Q8 -76 2 -48Z', '#c9cfda'); pf(g, 'M-24 -52 Q-29 -72 -18 -74 L-20 -52Z', '#eef2f8'); for (let i = 0; i < 3; i++) el(g, 16 + i * 10, -52, 7, 5, '#e5a85c'); for (const x of [-43, 43]) ln(g, [[x, -46], [x, -100]], 3, '#8a5a2a'); for (let i = 0; i < 7; i++) pf(g, `M${-49 + i * 14} -108 h14 v13 q-7 7 -14 0Z`, i % 2 ? '#fff1d6' : '#2f9e8a'); txt(g, 'فول', 22, -31, 15, '#fff'); },
  bin(g) { rr(g, -13, -28, 26, 28, 3, '#2f8a5a'); rr(g, -15, -32, 30, 6, 2, '#256f48'); el(g, -5, -34, 6, 5, '#d9c8b4'); el(g, 5, -35, 7, 6, '#3a3358'); el(g, 17, -4, 9, 6, '#3a3358'); ps(g, 'M-7 -20v14 M0 -20v14 M7 -20v14', 1.6, '#256f48'); },
  cafe(g) { ps(g, 'M-24 0 L-14 -30 M-4 0 L-14 -30', 2.4, '#6a6390'); rr(g, -30, -34, 32, 5, 2, '#e23a4e'); rr(g, -24, -42, 6, 8, 1, '#c24a1a'); rr(g, -12, -41, 6, 7, 1, '#fff'); for (const x of [16, -44]) { rr(g, x, -20, 18, 4, 1, '#b8794a'); ln(g, [[x + 2, -18], [x + 1, 0]], 2.4, '#8a5a34'); ln(g, [[x + 16, -18], [x + 17, 0]], 2.4, '#8a5a34'); rr(g, x > 0 ? x + 14 : x, -40, 4, 22, 1, '#b8794a'); } pf(g, 'M42 0 h14 q3 -14 -4 -18 h-6 q-7 4 -4 18Z', '#37b8d8'); ln(g, [[49, -18], [49, -44]], 3, '#f6c244'); el(g, 49, -46, 5, 3, '#ff8f4a'); ps(g, 'M51 -26 q16 6 10 22', 2.2, '#c8283c'); },
  bench(g) { for (const x of [-26, 26]) { rr(g, x - 4, -14, 8, 14, 1, '#a8967f'); rr(g, x - 3, -34, 6, 22, 1, '#8f7f6c'); } rr(g, -36, -17, 72, 5, 2, '#c98a52'); rr(g, -36, -28, 72, 5, 2, '#c98a52'); rr(g, -36, -37, 72, 5, 2, '#c98a52'); },
  bill(g) { for (const x of [-52, 52]) ln(g, [[x, 0], [x, -80]], 6, '#6a6390'); rr(g, -84, -156, 168, 82, 4, '#4c4668'); rr(g, -79, -151, 158, 72, 2, '#ff4f81'); txt(g, 'إعلانك هنا', 0, -122, 32, '#fff'); txt(g, 'الـ CPM النهاردة نار', 0, -95, 15, '#ffe27a'); },
  boat(g) { pf(g, 'M-150 -14 H150 Q138 16 118 18 H-118 Q-140 14 -150 -14Z', '#f1ede6'); rr(g, -148, -13, 296, 6, 0, '#e23a4e'); rr(g, -112, -46, 224, 32, 3, '#3a3358'); for (let i = 0; i < 13; i++) rr(g, -106 + i * 16.6, -40, 12, 18, 2, '#ffcf8a'); rr(g, -122, -54, 244, 8, 3, '#fff1d6'); for (const x of [-116, 116, 0]) ln(g, [[x, -54], [x, -84]], 3, '#a9a2b8'); rr(g, -124, -90, 248, 7, 3, '#8a2bb8'); txt(g, 'أميرة النيل', 0, 3, 17, '#2f6fc0'); for (let i = 0; i < 9; i++) { const x = -92 + i * 23; el(g, x, -64, 5, 5.6, '#7a4a36'); pf(g, `M${x - 7} -54 q7 -8 14 0Z`, ['#ff4f81', '#2ee59d', '#4fc3ff'][i % 3]); } },
  felucca(g) { pf(g, 'M-62 -8 Q0 4 66 -12 Q56 12 30 13 H-34 Q-54 12 -62 -8Z', '#8a5a34'); ln(g, [[-6, -8], [-6, -110]], 3.4, '#5a3a2a'); pf(g, 'M-50 -18 Q-24 -120 34 -168 Q24 -76 6 -20Z', '#fff1e2'); ps(g, 'M-52 -14 L36 -172', 3, '#5a3a2a'); },
};
World.night = (s, k = .3) => { for (const c of s.f) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(38,22,98,${k})`; g.fillRect(0, 0, c.width, c.height); } return s; };

World.build = () => {
  World.b = SHOPS.map((s, i) => World.building(s, i + 1)); World.sky = World.skyline(); World.gr = World.ground();
  const B = (k, w, u, d, n, f, o = {}) => World.pr[k] = World.night(Art.bake(w, u, d, n, f || Prop[k], { rim: '#ffb86b', rimA: .5, S: 2, ...o }), o.night);
  B('lamp', 90, 162, 4, 1); B('lamp2', 96, 166, 4, 1); B('palm', 150, 176, 6, 4); B('taxi', 132, 70, 4, 1, g => Prop.car(g, '#f4f1ea', 1)); B('taxiF', 132, 70, 4, 1, g => Prop.car(g, '#f4f1ea', 1, 1)); B('car1', 132, 62, 4, 1, g => Prop.car(g, '#4f8fa8')); B('car2', 132, 62, 4, 1, g => Prop.car(g, '#c25a4a')); B('car3', 132, 62, 4, 1, g => Prop.car(g, '#d9c8a4'));
  B('bus', 168, 96, 4, 1, g => Prop.bus(g)); B('busF', 168, 96, 4, 1, g => Prop.bus(g, 1)); B('koshk', 124, 112, 4, 1, null, { night: .1 }); B('foulcart', 102, 114, 4, 1, null, { night: .14 }); B('bin', 56, 44, 4, 1); B('cafe', 116, 54, 4, 1); B('bench', 78, 42, 4, 1); B('bill', 176, 160, 4, 1, null, { night: .1 }); B('boat', 306, 94, 22, 1, null, { night: .1 }); B('felucca', 136, 176, 16, 1);
};

/* everything standing in one 360-wide slice of the street; same slice every time you walk back */
World.slot = i => {
  let s = World.cache.get(i); if (s) return s; const x = i * SLOT, R = k => hash(i, k), p = [], L = [], O = [];
  let bi = (R(1) * SHOPS.length) | 0; if (i !== 0 && bi === ((hash(i - 1, 1) * SHOPS.length) | 0)) bi = (bi + 3) % SHOPS.length; const b = World.b[bi];
  const add = (k, X, Y, w = 0, h = 0, o = {}) => { p.push({ k, x: X, y: Y, ...o }); if (w) O.push({ x: X, y: Y - h / 2 + 2, w, h }); };
  const dead = R(2) < .34, flick = R(3) < .2;
  add('lamp', x + 30, 108, 5, 6); L.push({ x: x + 60, y: 130, r: 250, c: 'warm', h: -154, dead, flick, ph: R(4) * 9 });
  if (R(5) < .6) add(R(6) < .5 ? 'bin' : 'cafe', x + 120 + R(7) * 80, 72, 16, 12); if (SHOPS[bi].k === 'cafe') { add('cafe', x + 150, 80, 30, 14); add('cafe', x + 270, 74, 30, 14); } if (R(8) < .24) add('koshk', x + 250, 96, 50, 20, { lit: '#ffd89a' });
  const cars = ['taxi', 'car1', 'car2', 'car3', 'bus']; if (R(9) < .62) { const k = cars[(R(10) * 5) | 0]; add(k, x + 150 + R(11) * 90, 172, k === 'bus' ? 76 : 57, 24, { flip: R(12) < .5 }); } if (R(13) < .6) { const k = cars[(R(14) * 5) | 0]; add(k, x + 140 + R(15) * 110, 1150, k === 'bus' ? 76 : 57, 24, { flip: R(16) < .5 }); }
  add('palm', x + 90 + R(17) * 30, 650, 7, 8); if (i % 2 === 0) { add('lamp2', x + 240, 648, 6, 6); L.push({ x: x + 206, y: 700, r: 270, c: 'warm', h: -152, X: x + 209, Y: 648 - 154, dead: R(18) < .3, flick: R(19) < .15, ph: R(20) * 9 }, { x: x + 274, y: 600, r: 230, c: 'warm', h: -152, X: x + 271, Y: 648 - 154, dead: R(18) < .3, ph: 1 }); } else add('palm', x + 260, 660, 7, 8);
  if (R(21) < .16) add('bill', x + 180, 668, 56, 6, { lit: '#ff7fa8' });
  if (R(22) < .5) add('bench', x + 90 + R(23) * 60, 1222, 34, 12); if (R(24) < .26) add('foulcart', x + 250, 1236, 42, 16, { lit: '#ffb86b' }); add('lamp', x + 330, 1286, 5, 6, { flip: 1 }); L.push({ x: x + 300, y: 1250, r: 235, c: 'warm', h: 0, X: x + 300, Y: 1286 - 153, dead: R(25) < .34, flick: R(26) < .2, ph: R(27) * 9 });
  L[0].X = x + 59; L[0].Y = 108 - 153;
  const dec = []; if (R(28) < .5) dec.push({ t: 'hole', x: x + R(29) * 300, y: 260 + R(30) * 240 }); if (R(31) < .45) dec.push({ t: 'pud', x: x + R(32) * 260 + 40, y: (R(33) < .5 ? 200 : 780) + R(34) * 260, r: 34 + R(35) * 34 }); if (R(36) < .4) dec.push({ t: 'crack', x: x + R(37) * 300, y: 760 + R(38) * 320, s: R(39) * 6 }); if (R(42) < .16) dec.push({ t: 'zebra', x: x + 150, y: R(43) < .5 ? 128 : 695 }); else if (R(40) < .16) dec.push({ t: 'text', x: x + 180, y: 880, s: ['هدي السرعة', 'مطب صناعي', 'ممنوع الانتظار'][(R(41) * 3) | 0] });
  s = { x, b, p, L, O, dec }; World.cache.set(i, s); if (World.cache.size > 80) World.cache.delete(World.cache.keys().next().value); return s;
};
World.push = (e, r) => { // keep a circle out of cars, trees and poles
  const i = Math.floor(e.x / SLOT); for (let k = i - 1; k <= i + 1; k++) for (const o of World.slot(k).O) { const dx = e.x - o.x, dy = e.y - o.y, px = o.w + r - Math.abs(dx), py = o.h / 2 + r - Math.abs(dy); if (px > 0 && py > 0) { if (px < py) e.x += dx < 0 ? -px : px; else e.y += dy < 0 ? -py : py; } }
};
World.lampOn = (l, t, power) => power > 0 ? 1.25 : l.dead ? 0 : l.flick ? (Math.sin(t * 13 + l.ph) + Math.sin(t * 7.3 + l.ph * 2) > .7 ? .25 : 1) : 1;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = c => `rgb(${c.map(v => v | 0).join(',')})`;
const ramp = (st, u) => { for (let i = 1; i < st.length; i++) if (u <= st[i][0]) return mix(st[i - 1][1], st[i][1], (u - st[i - 1][0]) / (st[i][0] - st[i - 1][0])); return st[st.length - 1][1]; };
World.amb = u => ramp([[0, [126, 108, 178]], [.5, [104, 94, 172]], [.82, [120, 100, 176]], [.93, [190, 128, 158]], [1, [255, 214, 186]]], u);
World.skyT = u => ramp([[0, [30, 20, 78]], [.8, [28, 20, 80]], [.93, [92, 58, 130]], [1, [110, 150, 214]]], u);
World.skyB = u => ramp([[0, [96, 62, 150]], [.8, [104, 60, 146]], [.93, [236, 120, 120]], [1, [255, 208, 140]]], u);

/* draw everything that is flat: called with the world transform set; V = visible world rect */
World.drawBack = (g, V, t, u) => {
  if (V.y0 < -100) {
    const q = lin(g, 0, -640, 0, -210, css(World.skyT(u)), css(World.skyB(u))); g.fillStyle = q; g.fillRect(V.x0, V.y0, V.x1 - V.x0, -V.y0);
    const star = Math.max(0, 1 - u * 1.1 + .1); g.fillStyle = '#fff6dc'; for (let i = 0; i < 70; i++) { const x = V.x0 + ((hash(i, 7) * 1600 - V.x0 * .06) % 1600 + 1600) % 1600, y = -300 - hash(i, 8) * 330; if (x < V.x1 && y > V.y0) { g.globalAlpha = star * (.35 + .5 * Math.abs(Math.sin(t * 1.3 + i))); g.fillRect(x, y, 2, 2); } } g.globalAlpha = 1;
    const mx = (V.x0 + V.x1) / 2 + (V.x1 - V.x0) * .27, my = -470 + u * u * 250; g.globalAlpha = Math.max(0, 1 - Math.max(0, u - .86) * 7); el(g, mx, my, 34, 34, '#fff3cf'); el(g, mx - 9, my - 7, 6, 6, '#ecd9a8'); el(g, mx + 11, my + 5, 8, 7, '#ecd9a8'); el(g, mx - 3, my + 15, 4, 4, '#ecd9a8'); g.globalAlpha = 1;
    if (u > .88) { const s = (u - .88) / .12, sx = (V.x0 + V.x1) / 2 - (V.x1 - V.x0) * .22; el(g, sx, -210 - s * 170, 46, 46, '#ffe9a0'); g.globalAlpha = .5 * s; el(g, sx, -210 - s * 170, 78, 78, '#ffcf7a'); g.globalAlpha = 1; }
    const k = World.sky, off = V.x0 * .72, i0 = Math.floor((V.x0 - off) / k.w); for (let i = i0; off + i * k.w < V.x1; i++) g.drawImage(k.a, off + i * k.w, -170 - k.h, k.w + .5, k.h);
  }
  const s0 = Math.floor(V.x0 / SLOT), s1 = Math.floor(V.x1 / SLOT);
  if (V.y0 < 0) for (let i = s0; i <= s1; i++) { const s = World.slot(i), b = s.b; g.drawImage(b.a, s.x, -b.h, b.w + .5, b.h); }
  for (let i = Math.floor(V.x0 / TILE); i * TILE < V.x1; i++) g.drawImage(World.gr.a, i * TILE, 0, TILE + .5, WATER);
  for (let i = s0; i <= s1; i++) for (const d of World.slot(i).dec) {
    if (d.t === 'hole') { el(g, d.x, d.y, 21, 13, '#4a4362'); el(g, d.x, d.y - 1, 18, 11, '#837c9c'); for (let k = -2; k < 3; k++) rr(g, d.x - 12, d.y - 2 + k * 3.6, 24, 1.5, 1, '#4a4362'); }
    else if (d.t === 'pud') { el(g, d.x, d.y, d.r, d.r * .42, '#4a5c9c'); el(g, d.x + d.r * .5, d.y + 6, d.r * .6, d.r * .24, '#4a5c9c'); el(g, d.x - 5, d.y - 2, d.r * .6, d.r * .15, '#8fa0e0'); }
    else if (d.t === 'crack') ps(g, `M${d.x} ${d.y} l18 8 l9 -6 l16 12 l12 -3 M${d.x + 27} ${d.y + 2} l4 -13 l9 -5`, 2, 'rgba(24,12,48,.5)');
    else if (d.t === 'zebra') { g.fillStyle = 'rgba(255,248,228,.6)'; for (let k = 0; k < 12; k++) g.fillRect(d.x, d.y + 8 + k * 38, 84, 20); }
    else txt(g, d.s, d.x, d.y, 46, 'rgba(255,248,228,.42)');
  }
  if (V.y1 > WATER) {
    const wc = u => ramp([[0, [44, 74, 130]], [.85, [46, 72, 134]], [1, [214, 150, 140]]], u); g.fillStyle = lin(g, 0, WATER, 0, WATER + 420, css(wc(u)), css(mix(wc(u), [10, 16, 50], .75))); g.fillRect(V.x0, WATER, V.x1 - V.x0, V.y1 - WATER + 2);
    g.fillStyle = 'rgba(16,8,40,.45)'; g.fillRect(V.x0, WATER, V.x1 - V.x0, 12); g.fillStyle = 'rgba(160,200,255,.3)'; for (let j = 0; j < 15; j++) { const y = WATER + 20 + j * j * 1.7; if (y > V.y1) break; for (let i = 0; i < 12; i++) { const x = V.x0 + ((hash(i, j + 50) * 1300 + t * (8 + j) - V.x0) % 1300 + 1300) % 1300; g.fillRect(x, y, 16 + j * 2.4, 1.6); } }
  }
};
World.drawEmissive = (g, V, t, u, power) => {
  const s0 = Math.floor(V.x0 / SLOT), s1 = Math.floor(V.x1 / SLOT), day = Math.max(0, (u - .9) * 6);
  if (V.y0 < 0) { for (let i = s0; i <= s1; i++) { const s = World.slot(i), b = s.b; g.globalAlpha = Math.max(.25, 1 - day) * (hash(i, 60) < .2 && Math.sin(t * 17 + i) > .86 ? .4 : 1); g.drawImage(b.e, s.x, -b.h, b.w, b.h); } g.globalAlpha = 1; }
  if (V.y1 > WATER) { // lamp reflections on the Nile
    g.globalCompositeOperation = 'lighter'; for (let i = s0 - 1; i <= s1 + 1; i++) for (const l of World.slot(i).L) if (l.y > 1200) { const on = World.lampOn(l, t, power) * (1 - Math.min(1, day)); if (on > 0) for (let k = 0; k < 9; k++) { g.globalAlpha = .3 * on * (1 - k / 9); g.fillStyle = '#ffb35c'; const w = 13 + k * 3.4 + Math.sin(t * 3 + k * 1.9 + i) * 5; g.fillRect(l.x - w / 2, WATER + 14 + k * 18 + Math.sin(t * 2 + k) * 2, w, 5); } } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
};
/* lights that go in the light map */
World.lights = (V, t, power, add) => {
  const s0 = Math.floor(V.x0 / SLOT) - 1, s1 = Math.floor(V.x1 / SLOT) + 1;
  for (let i = s0; i <= s1; i++) { const s = World.slot(i); for (const l of s.L) { const on = World.lampOn(l, t, power); if (on > 0) add(l.c, l.x, l.y, l.r, .8 * on, .62); } if (V.y0 < 130) { add('warm', s.x + 150, 24, 190, .75, .5); add('white', s.x + 180, -86, 170, .35, .4); } for (const p of s.p) if (p.lit) add(p.k === 'bill' ? 'pink' : 'white', p.x, p.y - 10, 130, .7, .7); }
};
