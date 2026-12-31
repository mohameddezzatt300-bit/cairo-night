/* ليلة في القاهرة — every picture in the game is drawn here, in code. World units; origin = feet centre, y goes up as negative. */
const TAU = Math.PI * 2;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const el = (g, x, y, rx, ry, c, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); g.fillStyle = c; g.fill(); };
const rr = (g, x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); };
const ln = (g, pts, w, c, cap = 'round') => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.strokeStyle = c; g.stroke(); };
const pf = (g, d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
const ps = (g, d, w, c, cap = 'round') => { g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.strokeStyle = c; g.stroke(new Path2D(d)); };
const lin = (g, x0, y0, x1, y1, ...st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => q.addColorStop(Array.isArray(s) ? s[0] : i / (st.length - 1), Array.isArray(s) ? s[1] : s)); return q; };
const rad = (g, x, y, r, ...st) => { const q = g.createRadialGradient(x, y, 0, x, y, r); st.forEach((s, i) => q.addColorStop(Array.isArray(s) ? s[0] : i / (st.length - 1), Array.isArray(s) ? s[1] : s)); return q; };
const seeded = s => () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646);
const F = { title: "Rakkas, 'Lalezar', serif", sign: "Lalezar, 'Baloo Bhaijaan 2', sans-serif", body: "'Baloo Bhaijaan 2', 'SF Arabic', sans-serif" };
const txt = (g, s, x, y, size, c, font = F.sign, align = 'center') => { g.font = `${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };

const SKIN = '#b9774e', SKIN2 = '#97603c', HAIR = '#2e2019', BEARD = '#48322a';

const Draw = {
  hero(g, p = 0, walk = 0, o = {}) {
    const s = Math.sin(p * TAU), b = walk ? -Math.abs(Math.cos(p * TAU)) * 2.4 : Math.sin(p * TAU) * .5;
    const leg = (x, ph, c) => {
      const dx = walk ? Math.sin(ph) * 7.5 : 0, up = walk ? Math.max(0, Math.cos(ph)) * 5 : 0;
      ln(g, [[x, -19 + b], [x + dx * .4 + 1, -10 - up * .5], [x + dx, -4 - up]], 7.6, c);
      rr(g, x + dx - 4.6, -6 - up, 12, 5.6, [3, 4, 2, 2], '#fbf7ee'); rr(g, x + dx - 4.6, -1.9 - up, 12.4, 1.9, 1, '#2ee59d');
    };
    leg(-5, p * TAU + Math.PI, '#23292e'); leg(4.5, p * TAU, '#2c343a');
    g.save(); g.translate(0, b);
    ln(g, [[-11, -33], [-15 - s * 3, -25], [-12 - s * 7, -18]], 6.6, '#151a1d'); el(g, -12 - s * 7, -16.5, 3.4, 3.4, SKIN2);
    pf(g, 'M-12.5 -36 Q0 -41 12.5 -36 L14.5 -17 Q0 -12.5 -14.5 -17Z', '#232b30');
    pf(g, 'M-3 -38 L4 -21 L10 -38Z', '#0a0d0e'); pf(g, 'M1 -39 L4 -32 L7 -39Z', SKIN2);
    ps(g, 'M-3 -37.5 L-6 -30 L4 -20 M10 -37 L11.5 -30 L4 -20', 1.5, '#46525a'); ps(g, 'M4 -20 L4.3 -14.6', 1, '#0f1315');
    el(g, 5, -17.4, .9, .9, '#5d6b73'); pf(g, 'M-9.5 -29.5 l4 -1.4 l.6 2.2 l-4 1.3Z', '#2ee59d');
    if (o.arm !== false) { ln(g, [[11.5, -33], [15 + s * 3, -25], [13.5 + s * 7, -18]], 6.6, '#2b343a'); el(g, 14 + s * 7, -16.3, 3.6, 3.6, SKIN); }
    // head
    el(g, -12.5, -53, 3.6, 4.8, SKIN2); rr(g, -12.5, -68, 28, 28.5, 12, SKIN);
    pf(g, 'M-12.7 -57 Q-14 -71.5 1.5 -71.5 Q16.5 -71.5 15.8 -58 Q15 -63 10 -63 L-5 -63 Q-10 -63 -10.5 -55 L-12.7 -52Z', HAIR);
    pf(g, 'M-12.8 -54 Q-13.6 -38.6 2 -38.4 Q16.4 -38.6 15.8 -54 Q14.6 -47.8 10.5 -48.4 Q6 -49.6 1 -48.4 Q-6 -47 -9.6 -52Z', BEARD);
    pf(g, 'M1.4 -45.4 Q6.5 -46.2 11 -45.4 Q6.6 -40.6 1.4 -45.4Z', '#fff');
    pf(g, 'M7.6 -55 Q11 -50.4 8 -49.8 Q5 -49.6 5.4 -51.6Z', SKIN2);
    for (const x of [-5.4, 7]) { rr(g, x, -60, 9.4, 8.4, 2.6, '#fffdf6'); el(g, x + 5.7, -55.8, 2.3, 2.8, '#2b1a10'); el(g, x + 6.4, -56.9, .8, .8, '#fff'); g.beginPath(); g.roundRect(x, -60, 9.4, 8.4, 2.6); g.lineWidth = 1.9; g.strokeStyle = '#101214'; g.stroke(); }
    ln(g, [[4, -57.4], [7, -57.4]], 1.7, '#101214'); ln(g, [[-5.4, -57.6], [-12.6, -56.4]], 1.7, '#101214');
    ln(g, [[-4.4, -62.6], [3, -63.2]], 1.9, HAIR); ln(g, [[8, -63.2], [15, -62.2]], 1.9, HAIR);
    g.restore();
  },

  ghost(g, p, o = {}) {
    const c = o.c || ['#d8fff2', '#7fe3cf', '#2f9b94'], w = i => Math.sin(p * TAU + i * 1.7) * 2.2;
    const y = Math.sin(p * TAU) * 1.5;
    g.save(); g.translate(0, y);
    pf(g, `M-15 -27 Q-15 -46 0 -46 Q15 -46 15 -27 L${16 + w(0)} -6 Q${11 + w(1)} -1 ${8 + w(1)} -8 Q${4 + w(2)} -2 ${0 + w(2)} -7 Q${-5 + w(3)} 0 ${-8 + w(3)} -8 Q${-12 + w(4)} -1 ${-16 + w(4)} -6Z`, lin(g, 0, -46, 0, -2, c[0], c[1], c[2]));
    ln(g, [[-14, -24], [-20, -29 + w(1)], [-22, -34 + w(1)]], 5, c[1]); ln(g, [[14, -24], [20, -27 - w(1)], [22, -32 - w(1)]], 5, c[1]);
    el(g, -5, -30, 4.2, 5.6, '#1a1230'); el(g, 7, -30, 4.2, 5.6, '#1a1230'); el(g, -3.8, -31.6, 1.7, 2.1, o.eye || '#fff'); el(g, 8.2, -31.6, 1.7, 2.1, o.eye || '#fff');
    if (o.mad) { ln(g, [[-10, -38], [-2, -35]], 2.2, '#1a1230'); ln(g, [[12, -38], [4, -35]], 2.2, '#1a1230'); }
    pf(g, `M-4 -21 Q1.5 ${-24} 6 -21 Q5 ${-13 + w(0) * .5} 1 -13 Q-3 -13 -4 -21Z`, '#7b1536'); el(g, 1, -15, 2.4, 1.8, '#ff6f91');
    if (o.fez) { g.save(); g.translate(1, -44); g.rotate(-.12); pf(g, 'M-8 0 L-6.4 -11 Q0 -13 6.4 -11 L8 0 Q0 3 -8 0Z', '#c8283c'); el(g, 0, -11.4, 6.4, 1.7, '#e4485b'); ln(g, [[0, -11.4], [7, -9], [8.4, -2 + w(2) * .5]], 1.3, '#1a1230'); el(g, 8.4, -1 + w(2) * .5, 1.3, 2.4, '#1a1230'); g.restore(); }
    if (o.fire) { for (let i = -2; i < 3; i++) pf(g, `M${i * 6 - 4} -42 Q${i * 6 + w(i)} ${-58 - (2 - Math.abs(i)) * 5} ${i * 6 + 4} -42Z`, i % 2 ? '#ffb347' : '#ff6a3d'); }
    g.restore();
  },

  bat(g, p) {
    const f = Math.sin(p * TAU), y = -26 - f * 3;
    for (const s of [-1, 1]) { g.save(); g.translate(s * 5, y); g.scale(s, 1); g.rotate(-f * .55); pf(g, 'M0 -3 Q10 -16 25 -11 Q22 -5 23 2 Q17 -2 14 4 Q10 -1 6 5 Q3 2 0 5Z', '#6d3fa8'); ps(g, 'M1 -2 Q10 -11 23 -10 M3 0 Q9 -5 14 3', 1.2, '#9a6be0'); g.restore(); }
    pf(g, `M-7 ${y - 6} L-6 ${y - 15} L-1 ${y - 9}Z M7 ${y - 6} L6 ${y - 15} L1 ${y - 9}Z`, '#532c86'); el(g, 0, y, 9, 9.5, '#532c86'); el(g, 0, y + 4, 5.5, 4.6, '#7d52bb');
    el(g, -3.4, y - 2, 2.6, 2.9, '#ffe14d'); el(g, 3.6, y - 2, 2.6, 2.9, '#ffe14d'); el(g, -2.8, y - 1.6, 1.1, 1.8, '#1a1230'); el(g, 4.2, y - 1.6, 1.1, 1.8, '#1a1230');
    pf(g, `M-3 ${y + 3} l1.4 4 l1.4 -4Z M1 ${y + 3} l1.4 4 l1.4 -4Z`, '#fff');
  },

  clerk(g, p) { // الموظف
    const s = Math.sin(p * TAU), b = -Math.abs(Math.cos(p * TAU)) * 1.6;
    for (const [x, k] of [[-6, -1], [6, 1]]) { ln(g, [[x, -18], [x + s * k * 5, -4]], 8.6, '#6b4a33'); el(g, x + s * k * 5 + 2, -2.4, 6.4, 3.2, '#2a1a14'); }
    g.save(); g.translate(0, b); g.rotate(s * .03);
    pf(g, 'M-15 -44 Q0 -50 15 -44 Q20 -28 16 -20 Q0 -14 -16 -20 Q-20 -28 -15 -44Z', '#efe6cf'); pf(g, 'M-16.6 -25 Q0 -18 16.6 -25 L16 -17 Q0 -12 -16 -17Z', '#6b4a33'); rr(g, -2, -21.6, 5.6, 4.6, 1, '#e8b84a');
    pf(g, 'M1 -46 L5 -43 L4.6 -25 L1.4 -21 L-1.6 -25 L-1.6 -43Z', '#a32b3f'); ps(g, 'M-1.4 -38 L4.6 -34 M-1.4 -31 L4.6 -27', 1.2, '#f2b33d');
    ln(g, [[-15, -41], [-20, -33], [-15, -27]], 7, '#efe6cf'); ln(g, [[-15, -29], [-10, -26]], 5.6, '#8fae6a');
    rr(g, -24, -36, 16, 20, 1.5, '#d98a3a'); rr(g, -22, -38, 13, 18, 1, '#fffdf2'); ps(g, 'M-20 -33h9 M-20 -29.5h9 M-20 -26h6', 1, '#8c8c9c');
    ln(g, [[15, -41], [22, -36 + s * 3], [24, -43 + s * 3]], 7, '#efe6cf'); ln(g, [[23, -40 + s * 3], [25, -46 + s * 3]], 5.6, '#8fae6a'); rr(g, 20.5, -56 + s * 3, 9, 5, 1.6, '#3a2a55'); rr(g, 23, -53 + s * 3, 4, 7, 1, '#7a4a2a');
    rr(g, -12, -72, 26, 27, 11, '#9cbc74'); el(g, -12, -58, 3.2, 4.4, '#7f9f5b');
    pf(g, 'M-12.6 -60 Q-13 -66 -9 -68 Q-10 -62 -10 -58Z M14.6 -60 Q15 -66 11 -68 Q12.6 -62 12.4 -58Z', '#2b2433'); ps(g, 'M-9 -70 Q2 -76 12 -70 M-7 -71.6 Q3 -78 11 -71.8', 1.3, '#2b2433');
    for (const x of [-6, 5]) { el(g, x + 2, -59, 5.2, 5.2, '#fff7dc'); el(g, x + 3, -58.4, 1.6, 1.8, '#c8283c'); g.beginPath(); g.arc(x + 2, -59, 5.2, 0, TAU); g.lineWidth = 1.5; g.strokeStyle = '#3a2620'; g.stroke(); }
    ln(g, [[-9, -65.4], [-1, -64]], 1.8, '#2b2433'); ln(g, [[12, -65.4], [5, -64]], 1.8, '#2b2433');
    pf(g, 'M-4 -51.6 Q2 -55 9 -51.6 Q6 -49 2.4 -50.4 Q-1 -49 -4 -51.6Z', '#2b2433'); ps(g, 'M-2 -47 Q2.4 -49 7 -47', 1.4, '#4c6235');
    g.restore();
  },

  mummy(g, p) {
    const s = Math.sin(p * TAU), b = -Math.abs(Math.cos(p * TAU)) * 1.8, c = '#e6d6ab', d = '#b99f6b';
    for (const [x, k] of [[-7, -1], [7, 1]]) { ln(g, [[x, -20], [x + s * k * 5, -4]], 10, k > 0 ? c : d); ps(g, `M${x - 4 + s * k * 3} -12 l9 2 M${x - 4 + s * k * 5} -6 l9 1`, 1.2, d); }
    g.save(); g.translate(0, b); g.rotate(s * .05);
    pf(g, 'M-17 -50 Q0 -56 17 -50 Q21 -32 16 -18 Q0 -12 -16 -18 Q-21 -32 -17 -50Z', c);
    ps(g, 'M-17 -44 Q0 -36 18 -46 M-18 -34 Q0 -28 18 -37 M-17 -26 Q0 -19 17 -28 M-10 -52 Q6 -44 17 -40', 1.6, d);
    ln(g, [[-13, -46], [2, -42 + s * 2], [20, -44 + s * 2]], 8, d); ln(g, [[14, -46], [24, -42 - s * 2], [33, -43 - s * 2]], 8.4, c); ps(g, `M22 ${-46 - s * 2} l2 8 M28 ${-47 - s * 2} l2 8`, 1.2, d);
    ps(g, `M33 ${-41 - s * 2} q6 4 3 ${12 + s * 4}`, 2, c);
    rr(g, -14, -80, 30, 30, 13, c); ps(g, 'M-13 -72 Q2 -66 16 -74 M-14 -58 Q2 -52 15 -60 M-8 -79 Q4 -72 14 -76', 1.6, d);
    pf(g, 'M-7 -70 Q4 -73 15.6 -69 L15 -60 Q4 -58 -8 -62Z', '#2a1d18'); el(g, 7, -65, 4, 4.2, '#37f0d0'); el(g, 7.8, -65.6, 1.6, 1.8, '#fff'); el(g, -3, -65.4, 2, 2, '#1e8a7a');
    ps(g, `M-13 -76 q-9 2 -8 ${12 + s * 3}`, 2.2, c);
    g.restore();
  },

  djinn(g, p, o = {}) {
    const s = Math.sin(p * TAU), y = s * 2.4, c = o.c || ['#6fb8ff', '#3b74e0', '#2a3fa8'];
    g.save(); g.translate(0, y - 4);
    pf(g, `M-10 -28 Q-14 -14 ${-2 + s * 3} -8 Q${6 + s * 4} -4 ${-3 + s * 3} 2 Q${14 + s * 3} 1 ${12 + s * 2} -9 Q12 -18 11 -28Z`, lin(g, 0, -28, 0, 2, c[1], c[2], 'rgba(90,60,220,.15)'));
    pf(g, 'M-17 -46 Q0 -52 17 -46 Q15 -30 10 -26 Q0 -23 -10 -26 Q-15 -30 -17 -46Z', lin(g, -14, -50, 14, -24, c[0], c[1])); rr(g, -11, -30, 22, 5, 2, '#c8283c'); el(g, 0, -27.5, 3, 3, '#f6c244');
    pf(g, 'M-6 -47 L0 -31 L6 -47Z', 'rgba(20,20,80,.22)');
    const up = o.cast ? -16 : 0;
    ln(g, [[-16, -43], [-22, -34 + up], [-17 - (o.cast ? 6 : 0), -29 + up * 1.4]], 7, c[1]); ln(g, [[16, -43], [22, -34 + up], [17 + (o.cast ? 6 : 0), -29 + up * 1.4]], 7, c[0]); rr(g, 15 + (o.cast ? 5 : 0), -33 + up * 1.35, 6, 4, 1.5, '#f6c244');
    rr(g, -11, -70, 24, 24, 11, c[0]); el(g, -11, -56, 2, 4, '#f6c244');
    pf(g, 'M-14 -65 Q-13 -80 2 -80 Q17 -80 16 -65 Q2 -71 -14 -65Z', '#8a2bb8'); ps(g, 'M-12 -68 Q2 -78 14 -68 M-8 -74 Q4 -80 12 -73', 1.8, '#b85ae0'); pf(g, 'M2 -70 l3.6 -5 l3.6 5 l-3.6 5Z', '#ff4f81'); el(g, 3, -82, 3, 4, '#b85ae0');
    pf(g, 'M-6 -61 L3 -58 L2 -54 Q-3 -53 -6 -57Z', '#fff29a'); pf(g, 'M14 -61 L6 -58 L7 -54 Q11 -53 14 -57Z', '#fff29a'); el(g, 0, -56.6, 1.3, 1.8, '#1a1230'); el(g, 9, -56.6, 1.3, 1.8, '#1a1230');
    pf(g, 'M-1 -50 Q5 -53 11 -50 Q5 -46 -1 -50Z', '#1a1a55'); pf(g, 'M1 -46 Q5 -47 8 -46 L4 -38Z', '#1f2a80');
    g.restore();
  },

  tuktuk(g, p, o = {}) {
    const b = Math.sin(p * TAU) * 1.3;
    const wheel = (x, r) => { el(g, x, -r, r, r, '#17131f'); el(g, x, -r, r * .55, r * .55, '#c9c4d6'); for (let i = 0; i < 4; i++) ln(g, [[x, -r], [x + Math.cos(p * TAU / 4 + i * TAU / 4) * r * .5, -r + Math.sin(p * TAU / 4 + i * TAU / 4) * r * .5]], 1.4, '#5b5470'); };
    wheel(-26, 10.5); wheel(31, 9.5);
    g.save(); g.translate(0, b);
    pf(g, 'M-42 -16 L-42 -34 Q-42 -38 -38 -38 L16 -38 Q24 -36 29 -28 L36 -18 Q38 -12 33 -12 L22 -12 Q20 -20 10 -14 L-12 -13 Q-14 -24 -26 -24 Q-38 -24 -40 -13Z', '#2a2338');
    pf(g, 'M-40 -38 L-36 -62 L14 -62 L24 -38Z', '#120d1e'); pf(g, 'M-33 -40 L-30 -58 L-13 -58 L-13 -40Z', '#453b63'); pf(g, 'M12 -60 L22 -39 L17 -39 L8 -58Z', '#7ad7e6');
    el(g, -2, -48, 6, 7, '#7fe3cf'); el(g, -.4, -49, 1.6, 2, '#c8283c'); el(g, 3.4, -49, 1.6, 2, '#c8283c'); ln(g, [[4, -42], [13, -40]], 3.4, '#7fe3cf');
    pf(g, 'M-45 -61 Q-44 -72 -32 -73 L8 -73 Q18 -72 22 -61Z', '#f6c244'); rr(g, -45, -63, 68, 4, 2, '#e09a1f');
    for (let i = 0; i < 9; i++) pf(g, `M${-44 + i * 7.4} -59 l3.7 6 l3.7 -6Z`, ['#ff4f81', '#2ee59d', '#4fc3ff'][i % 3]);
    rr(g, -42, -31, 60, 4, 1, '#f6c244'); txt(g, o.t || 'الحق', -12, -20, 9, '#ffe9b0');
    pf(g, 'M23 -30 L35 -25 L32 -17 L22 -20Z', '#ff2f4e'); el(g, 28, -23.4, 4.4, 4.4, '#fff2b8'); el(g, 29.4, -23, 1.8, 2.8, '#1a1230'); ln(g, [[20, -33], [35, -27.6]], 3, '#120d1e');
    pf(g, 'M21 -16 L37 -15 L35 -9 L22 -9Z', '#7b1536'); pf(g, 'M22 -16 l2 4 l2 -4Z M27 -16 l2 4 l2 -4Z M32 -15.6 l1.6 4 l2 -4Z M24.5 -9 l2 -3.6 l2 3.6Z M30 -9 l2 -3.6 l2 3.6Z', '#fff');
    ln(g, [[-38, -73], [-41, -90 + b]], 1.4, '#120d1e'); pf(g, `M-41 ${-90 + b} q8 -3 13 1 q-6 5 -12.4 5Z`, '#ff4f81');
    g.restore();
  },

  // ===== bosses =====
  abuRegl(g, p, o = {}) { // أبو رجل مسلوخة
    const s = Math.sin(p * TAU), b = -Math.abs(Math.cos(p * TAU)) * 3 + (o.jump ? -6 : 0);
    ln(g, [[-12, -40], [-17 + s * 6, -22], [-13 + s * 8, -5]], 14, '#4a2f2a'); pf(g, `M${-23 + s * 8} 0 l3 -9 h13 l5 9Z`, '#17131f');
    ln(g, [[13, -40], [19 - s * 6, -22], [15 - s * 8, -6]], 14, '#d8304a'); ps(g, `M9 -36 L${14 - s * 6} -22 L${11 - s * 8} -8 M16 -36 L${22 - s * 6} -22 L${18 - s * 8} -8`, 1.8, '#ff8a97'); el(g, 17 - s * 8, -3.4, 10, 4.4, '#b01f3a'); for (let i = 0; i < 3; i++) pf(g, `M${20 + i * 3 - s * 8} -4 l5 3 l-5 1Z`, '#fff1d6');
    g.save(); g.translate(0, b);
    ln(g, [[-24, -78], [-40, -56 + s * 4], [-38, -30 + s * 6]], 12, '#4a2f2a'); for (let i = 0; i < 3; i++) ln(g, [[-41 + i * 4, -28 + s * 6], [-43 + i * 5, -18 + s * 6]], 2.6, '#fff1d6');
    const fur = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, r = i % 2 ? 1.14 : .96; fur.push(`${i ? 'L' : 'M'}${Math.cos(a) * 31 * r} ${-66 + Math.sin(a) * 35 * r}`); } pf(g, fur.join('') + 'Z', '#5d3b33');
    el(g, 2, -56, 18, 20, '#7d5344');
    ln(g, [[26, -80], [44, -62 - s * 4], [46, -36 - s * 6]], 12, '#6b463b'); for (let i = 0; i < 3; i++) ln(g, [[43 + i * 4, -34 - s * 6], [43 + i * 5, -23 - s * 6]], 2.6, '#fff1d6');
    const hr = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI, r = i % 2 ? 1.3 : 1; hr.push(`${i ? 'L' : 'M'}${4 + Math.cos(a) * 24 * r} ${-104 + Math.sin(a) * 24 * r}`); } pf(g, hr.join('') + 'L28 -92 L-20 -92Z', '#1f1418');
    rr(g, -17, -120, 42, 38, 16, '#7d5344'); pf(g, 'M-16 -112 Q4 -126 25 -112 Q20 -118 4 -118 Q-10 -118 -16 -112Z', '#1f1418');
    el(g, -5, -106, 7, 6, '#ffe14d'); el(g, 15, -106, 5.4, 5, '#ffe14d'); el(g, -3, -105, 2, 4, '#1a1230'); el(g, 16, -105, 1.8, 3.4, '#1a1230'); ln(g, [[-13, -115], [1, -110]], 3.4, '#1f1418'); ln(g, [[23, -114], [11, -110]], 3.4, '#1f1418');
    pf(g, 'M-12 -97 Q4 -101 21 -97 Q18 -84 4 -84 Q-8 -84 -12 -97Z', '#3b0d18'); for (let i = 0; i < 6; i++) { pf(g, `M${-11 + i * 5.2} -98 l2.6 6 l2.6 -6Z`, '#fff1d6'); if (i < 5) pf(g, `M${-7 + i * 4.6} -84 l2.3 -5.4 l2.3 5.4Z`, '#fff1d6'); }
    g.restore();
  },
  ghoula(g, p, o = {}) { // أمنا الغولة
    const s = Math.sin(p * TAU), b = -Math.abs(s) * 2.5;
    el(g, -14 + s * 4, -3, 11, 4.6, '#6d8f3c'); el(g, 14 - s * 4, -3, 11, 4.6, '#6d8f3c');
    g.save(); g.translate(0, b); g.rotate(s * .03);
    const hr = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * .86 + i / 20 * Math.PI * 1.28, r = i % 2 ? 1.28 + Math.sin(i + p * TAU) * .06 : .98; hr.push(`${i ? 'L' : 'M'}${2 + Math.cos(a) * 36 * r} ${-100 + Math.sin(a) * 36 * r}`); } pf(g, hr.join('') + 'Z', '#3a1530');
    pf(g, 'M-24 -84 Q0 -94 26 -84 Q46 -40 42 -6 Q0 6 -42 -6 Q-46 -40 -24 -84Z', lin(g, -40, -80, 40, 0, '#7a1f5c', '#4c1244'));
    const r = seeded(9); for (let i = 0; i < 15; i++) { const x = -32 + r() * 64, y = -66 + r() * 56; for (let k = 0; k < 5; k++) el(g, x + Math.cos(k * TAU / 5) * 3.2, y + Math.sin(k * TAU / 5) * 3.2, 2.2, 2.2, i % 2 ? '#ff8fb0' : '#f6c244'); el(g, x, y, 1.6, 1.6, '#fff1d6'); }
    pf(g, 'M-42 -8 Q0 6 42 -8 L42 -3 Q0 11 -42 -3Z', '#f6c244');
    ln(g, [[-27, -76], [-46, -58], [-50, -38 + s * 4]], 13, '#7a1f5c'); el(g, -50, -33 + s * 4, 7, 7, '#8fb84f');
    if (o.pot !== false) { const py = o.up ? -128 : -52; ln(g, [[28, -76], [46, o.up ? -92 : -62], [48, py + 14]], 13, '#8c2a6c'); el(g, 48, py + 14, 7, 7, '#8fb84f'); rr(g, 30, py - 14, 38, 26, [3, 3, 12, 12], '#b9c0cc'); rr(g, 27, py - 17, 44, 6, 3, '#e4e9f0'); el(g, 49, py - 14, 17, 2.6, '#5c1d14'); }
    rr(g, -20, -124, 44, 42, 19, '#8fb84f'); el(g, -10, -90, 6, 4, '#a9d06a');
    el(g, -7, -106, 8, 8.4, '#fff7dc'); el(g, 14, -106, 6.6, 7.4, '#fff7dc'); el(g, -5, -105, 2.6, 3.4, '#c8283c'); el(g, 15.4, -105, 2.4, 3.2, '#c8283c'); ln(g, [[-17, -118], [0, -112]], 3.6, '#3a1530'); ln(g, [[23, -117], [9, -112]], 3.6, '#3a1530');
    el(g, 6, -98, 5, 4, '#6d9436'); pf(g, 'M-12 -93 Q4 -97 20 -93 Q18 -80 4 -80 Q-9 -80 -12 -93Z', '#4c0f1e'); pf(g, 'M-9 -84 l3 -10 l4 9Z M12 -84 l4 -10 l3 9Z', '#fff1d6'); el(g, 4, -83, 6, 2.6, '#ff6f91');
    el(g, -20, -97, 3, 3, '#f6c244'); el(g, -20, -91, 2.4, 4.4, '#f6c244'); el(g, 24, -97, 3, 3, '#f6c244');
    pf(g, 'M-19 -114 Q2 -134 25 -113 Q2 -120 -19 -114Z', '#c8283c'); for (let i = 0; i < 5; i++) el(g, -11 + i * 7, -118.6 - Math.sin(i / 4 * Math.PI) * 2.6, 2, 2, '#f6c244');
    g.restore();
  },
  naddaha(g, p) { // النداهة
    const w = i => Math.sin(p * TAU + i) * 4;
    pf(g, `M-20 -58 Q-36 -20 ${-34 + w(0)} -2 Q${-22 + w(1)} -10 ${-14 + w(1)} 2 Q${-4 + w(2)} -8 ${4 + w(2)} 3 Q${14 + w(3)} -8 ${22 + w(3)} 1 Q32 -10 ${36 + w(4)} -3 Q36 -24 20 -58Z`, lin(g, 0, -60, 0, 4, '#1fae9d', '#0f6f86', 'rgba(30,150,190,.25)'));
    ps(g, `M-12 -50 Q-20 -24 ${-20 + w(1)} -8 M0 -48 Q-2 -24 ${-2 + w(2)} -6 M12 -50 Q20 -24 ${20 + w(3)} -8`, 1.8, '#8ff5e2');
    pf(g, `M-20 -112 Q-38 -80 ${-32 + w(1)} -34 Q-20 -46 -16 -70 L-10 -100Z M24 -112 Q42 -80 ${34 + w(2)} -30 Q24 -44 18 -70 L12 -100Z`, '#132038');
    pf(g, 'M-15 -86 Q2 -92 18 -86 Q17 -66 20 -56 Q2 -48 -18 -56 Q-14 -66 -15 -86Z', '#19a08f'); pf(g, 'M-7 -89 Q2 -78 10 -89Z', '#c9fff3'); for (let i = 0; i < 5; i++) el(g, -7 + i * 4.6, -80 + Math.sin(i / 4 * Math.PI) * 4, 1.8, 1.8, '#f6c244');
    ln(g, [[-15, -82], [-32, -78 + w(1)], [-44, -92 + w(1)]], 6.4, '#a9f0e0'); ln(g, [[18, -82], [34, -74 - w(1)], [47, -86 - w(1)]], 6.4, '#a9f0e0'); rr(g, -40, -90 + w(1), 7, 4, 2, '#f6c244'); rr(g, 37, -84 - w(1), 7, 4, 2, '#f6c244');
    pf(g, 'M-20 -108 Q-20 -132 2 -132 Q25 -132 24 -106 Q22 -92 16 -88 L-12 -88 Q-19 -94 -20 -108Z', '#132038'); rr(g, -13, -120, 30, 31, 14, '#c9fff3'); pf(g, 'M-15 -108 Q-14 -124 2 -124 Q19 -124 19 -108 Q12 -119 2 -119 Q-8 -118 -15 -108Z', '#132038');
    pf(g, 'M-10 -106 Q-4 -111 1 -105 Q-4 -101 -10 -106Z M6 -105 Q11 -111 16 -106 Q11 -101 6 -105Z', '#fff'); el(g, -4, -105.6, 2.2, 2.6, '#ff3d7f'); el(g, 11, -105.6, 2.2, 2.6, '#ff3d7f'); ps(g, 'M-11 -107 Q-4 -113 2 -106 M5 -106 Q11 -113 17 -107', 1.8, '#132038'); pf(g, 'M-1 -95 Q3.5 -98 8 -95 Q3.5 -90 -1 -95Z', '#e23a63');
    for (let i = 0; i < 5; i++) { g.save(); g.translate(-12, -124); g.rotate(-1.2 + i * .55); pf(g, 'M0 0 Q-4 -8 0 -14 Q4 -8 0 0Z', i % 2 ? '#ff9ec0' : '#ffd3e2'); g.restore(); } el(g, -12, -124, 2.4, 2.4, '#f6c244');
  },
  mared(g, p, o = {}) { // المارد
    const s = Math.sin(p * TAU), w = i => Math.sin(p * TAU + i) * 6, c = ['#ffb25e', '#f0603a', '#a82346'];
    pf(g, `M-34 -78 Q-50 -40 ${-14 + w(0)} -26 Q${20 + w(1)} -16 ${-10 + w(1)} -6 Q${-24 + w(2)} 2 ${2 + w(2)} 2 Q${44 + w(1)} -2 ${38 + w(0)} -24 Q34 -50 36 -78Z`, lin(g, 0, -80, 0, 4, c[1], c[2], 'rgba(120,20,90,.2)'));
    g.save(); g.translate(0, s * 3);
    ln(g, [[-44, -132], [-72, -108], [-66 - (o.cast ? 14 : 0), -78 - (o.cast ? 72 : 0)]], 24, c[2]); ln(g, [[-70, -96 - (o.cast ? 20 : 0)], [-67 - (o.cast ? 8 : 0), -86 - (o.cast ? 44 : 0)]], 26, '#f6c244', 'butt');
    pf(g, 'M-56 -142 Q0 -160 58 -142 Q56 -98 36 -78 Q0 -66 -34 -78 Q-54 -98 -56 -142Z', lin(g, -50, -150, 50, -70, c[0], c[1], c[2]));
    ps(g, 'M-34 -118 Q-16 -104 0 -116 Q16 -104 36 -118 M0 -116 L0 -84 M-16 -98 Q0 -92 16 -98 M-14 -88 Q0 -82 14 -88', 3, 'rgba(90,10,50,.42)'); rr(g, -36, -84, 73, 13, 5, '#6d2bb0'); for (let i = 0; i < 6; i++) el(g, -28 + i * 11.4, -77.6, 3.4, 3.4, i % 2 ? '#f6c244' : '#37f0d0');
    el(g, -67 - (o.cast ? 12 : 0), -70 - (o.cast ? 92 : 0), 15, 14, c[2]); ln(g, [[46, -132], [76, -110], [70 + (o.cast ? 14 : 0), -80 - (o.cast ? 72 : 0)]], 24, c[1]); ln(g, [[74, -98 - (o.cast ? 20 : 0)], [71 + (o.cast ? 8 : 0), -88 - (o.cast ? 44 : 0)]], 26, '#f6c244', 'butt');
    el(g, 71 + (o.cast ? 12 : 0), -72 - (o.cast ? 92 : 0), 15, 14, c[1]); ps(g, `M${64 + (o.cast ? 12 : 0)} ${-66 - (o.cast ? 92 : 0)} h13`, 2, 'rgba(90,10,50,.42)');
    pf(g, 'M-22 -194 Q-46 -200 -44 -228 Q-34 -212 -12 -208Z M28 -194 Q52 -200 50 -228 Q40 -212 18 -208Z', '#fff1d6');
    rr(g, -28, -208, 62, 60, 26, lin(g, 0, -208, 0, -150, c[0], c[1])); pf(g, 'M-24 -196 Q2 -226 32 -196 Q4 -208 -24 -196Z', '#2b0f2c'); pf(g, `M2 -210 Q${10 + w(1)} -236 ${26 + w(2)} -240 Q${14 + w(1)} -226 14 -208Z`, '#2b0f2c');
    pf(g, 'M-20 -188 L-1 -180 L-4 -170 Q-16 -168 -20 -178Z', '#fffbd8'); pf(g, 'M26 -188 L7 -180 L10 -170 Q22 -168 26 -178Z', '#fffbd8'); ln(g, [[-23, -194], [-1, -184]], 5, '#2b0f2c'); ln(g, [[29, -194], [7, -184]], 5, '#2b0f2c');
    pf(g, 'M-14 -164 Q3 -170 20 -164 Q18 -148 3 -148 Q-12 -148 -14 -164Z', '#4a0b1e'); for (let i = 0; i < 6; i++) pf(g, `M${-13 + i * 5.6} -165 l2.8 6 l2.8 -6Z`, '#fff1d6'); pf(g, `M-18 -152 Q3 -142 24 -152 Q18 -126 ${4 + w(0) * .6} -116 Q-12 -130 -18 -152Z`, '#2b0f2c');
    el(g, -30, -172, 4.6, 7, '#f6c244'); el(g, 36, -172, 4.6, 7, '#f6c244');
    g.restore();
  },

  cat(g, p, o = {}) {
    const s = Math.sin(p * TAU), c = o.c || '#f0953f', d = o.d || '#b8601f', gold = o.gold;
    ps(g, `M-12 -12 Q-24 -16 ${-22 + s * 3} -30`, 5, c); for (const [x, k] of [[-9, 1], [-4, -1], [7, -1], [11, 1]]) ln(g, [[x, -9], [x + s * k * 5, -2]], 4.6, k > 0 ? c : d);
    pf(g, 'M-14 -10 Q-14 -21 0 -20 Q12 -21 14 -14 Q13 -6 0 -7 Q-13 -5 -14 -10Z', c); ps(g, 'M-8 -20 l1.4 6 M-3 -20.4 l1 6 M2.4 -20 l.6 5', 2, d);
    el(g, 13, -22, 9.4, 8.6, c); pf(g, 'M5 -26 L6 -37 L12 -30Z M21 -26 L21 -37 L14.6 -30Z', c); pf(g, 'M7 -28 L7.4 -33.6 L10.6 -30Z M19.6 -28 L19.6 -33.6 L16.6 -30Z', '#ff9ec0'); ps(g, 'M13 -31 v5 M10 -30 v3.4 M16 -30 v3.4', 1.4, d);
    el(g, 10, -22.6, 2.5, 3, '#e8ff7a'); el(g, 18, -22.6, 2.5, 3, '#e8ff7a'); el(g, 10.6, -22.4, .9, 2.4, '#1a1230'); el(g, 18.6, -22.4, .9, 2.4, '#1a1230'); pf(g, 'M13 -18.6 h3 l-1.5 1.8Z', '#c8283c'); ps(g, 'M20 -18 l7 -1.4 M20 -16.6 l7 1 M8 -18 l-6 -1.4 M8 -16.6 l-6 1', .8, '#fff1d6');
    if (gold) { rr(g, 5, -16, 14, 3.4, 1.6, '#f6c244'); el(g, 12, -12.6, 2.6, 2.6, '#f6c244'); rr(g, 6, -25, 8, 4.6, 1.4, '#120d1e'); rr(g, 14.6, -25, 8, 4.6, 1.4, '#120d1e'); }
  },
};

// ===== icons, 64×64 centred on 0,0 =====
const Icon = {
  shebsheb(g, c = ['#ff4f81', '#c02a5c']) { g.save(); g.rotate(.5); pf(g, 'M-10 -26 Q0 -32 10 -26 Q15 -10 10 4 Q13 20 5 27 Q-4 31 -9 25 Q-14 14 -10 2 Q-15 -12 -10 -26Z', c[1]); g.translate(-2, -2); pf(g, 'M-10 -26 Q0 -32 10 -26 Q15 -10 10 4 Q13 20 5 27 Q-4 31 -9 25 Q-14 14 -10 2 Q-15 -12 -10 -26Z', c[0]); ps(g, 'M-7 18 h11 M-7 12 h12 M-7 22 h9', 1.6, c[1]); ps(g, 'M0 -21 Q-10 -12 -12 0 M0 -21 Q9 -12 11 0', 5.4, '#fff1d6'); el(g, 0, -21, 3, 3, '#f6c244'); g.restore(); },
  fanous(g) { ps(g, 'M-6 -28 Q0 -36 6 -28', 3, '#f6c244'); pf(g, 'M-7 -20 L0 -29 L7 -20Z', '#f6c244'); pf(g, 'M-13 -12 L-7 -21 H7 L13 -12Z', '#d98f1c'); pf(g, 'M-13 -11 H13 L10 15 H-10Z', '#fff3b0'); pf(g, 'M-13 -11 H-5 L-4 15 H-10Z', '#ff4f6d'); pf(g, 'M13 -11 H5 L4 15 H10Z', '#2bbfae'); el(g, 0, 4, 3, 6, '#ff9a2e'); el(g, 0, 6, 1.6, 3, '#fff'); ps(g, 'M-13 -11 H13 L10 15 H-10Z M-5 -11 L-4 15 M5 -11 L4 15', 2, '#a8660f'); pf(g, 'M-12 15 H12 L15 23 H-15Z', '#f6c244'); rr(g, -17, 22, 34, 5, 2, '#d98f1c'); },
  bokhour(g) { ps(g, 'M-6 -8 Q-14 -16 -6 -22 Q2 -28 -5 -34 M7 -8 Q0 -15 7 -21 Q14 -26 8 -32', 4, '#c9b8ff'); pf(g, 'M-20 -4 H20 Q18 12 6 14 L9 22 H-9 L-6 14 Q-18 12 -20 -4Z', '#d98f1c'); el(g, 0, -4, 20, 5, '#8a5310'); el(g, -5, -5, 6, 3, '#ff6a3d'); el(g, 5, -4.4, 6, 2.6, '#ffb347'); rr(g, -13, 21, 26, 6, 3, '#f6c244'); ps(g, 'M-15 5 Q0 11 15 5', 2, '#ffe9a8'); },
  kora(g, fire) { if (fire) pf(g, 'M-22 6 Q-30 -16 -14 -30 Q-12 -20 -4 -22 Q2 -34 14 -34 Q10 -24 20 -18 Q30 -8 22 8Z', '#ff6a3d'); el(g, 0, 4, 21, 21, '#f3ead6'); pf(g, 'M-7 -3 L0 -9 L8 -4 L6 5 L-4 6Z', '#3b2f4f'); pf(g, 'M-20 0 L-13 2 L-13 11 L-18 14Z M20 -2 L14 2 L14 10 L19 13Z M-6 15 L3 15 L6 23 L-6 24Z M-10 -15 L0 -17 L-4 -11Z', '#3b2f4f'); ps(g, 'M-7 -3 L-13 2 M8 -4 L14 2 M6 5 L3 15 M-4 6 L-6 15', 1.6, '#8b7d92'); ps(g, 'M-14 -10 q10 -8 22 -4', 2.6, '#c8283c'); },
  klaxon(g) { pf(g, 'M-8 -7 L18 -22 V22 L-8 7Z', '#f6c244'); el(g, 18, 0, 6, 22, '#ffe49a'); el(g, 18, 0, 3.4, 15, '#7a4a10'); rr(g, -14, -6, 9, 12, 3, '#d98f1c'); el(g, -22, 0, 10, 12, '#e23a4e'); el(g, -25, -4, 3, 4, '#ff9aa6'); ps(g, 'M27 -10 q5 10 0 20', 3, '#4fc3ff'); },
  sawarikh(g) { g.save(); g.rotate(.55); rr(g, -7, -18, 14, 32, 2, '#e23a4e'); rr(g, -7, -10, 14, 5, 0, '#f6c244'); rr(g, -7, 1, 14, 5, 0, '#f6c244'); pf(g, 'M-9 -17 L0 -33 L9 -17Z', '#37b8d8'); ln(g, [[5, 14], [5, 32]], 2.6, '#a8794a'); pf(g, 'M-6 14 Q-2 32 0 20 Q3 30 5 14Z', '#ffb347'); g.restore(); for (const [x, y, r, c] of [[-20, -16, 4, '#ff4f81'], [-24, 4, 3, '#2ee59d'], [21, 14, 4, '#f6c244'], [14, 26, 2.6, '#4fc3ff']]) pf(g, `M${x} ${y - r * 1.6} L${x + r * .5} ${y - r * .5} L${x + r * 1.6} ${y} L${x + r * .5} ${y + r * .5} L${x} ${y + r * 1.6} L${x - r * .5} ${y + r * .5} L${x - r * 1.6} ${y} L${x - r * .5} ${y - r * .5}Z`, c); },
  kashaf(g) { g.save(); g.rotate(.35); pf(g, 'M-3 -22 L-26 -34 L-30 6 L-3 -6Z', 'rgba(255,240,160,.85)'); rr(g, -8, -26, 24, 50, 6, '#1c2440'); rr(g, -5, -20, 18, 36, 2, '#4fc3ff'); rr(g, 1, 18.6, 6, 2.6, 1.3, '#8d97c4'); el(g, -3, -14, 4.6, 4.6, '#fffbe0'); txt(g, '1%', 6, 2, 11, '#fff', F.body); g.restore(); },
  otta(g, gold) { g.save(); g.translate(-23, 40); g.scale(1.75, 1.75); el(g, 13, -22, 11, 10, '#f0953f'); pf(g, 'M3 -26 L3 -39 L11 -31Z M23 -26 L23 -39 L15 -31Z', '#f0953f'); pf(g, 'M5 -29 L5.4 -35 L9.4 -31Z M21 -29 L20.6 -35 L17 -31Z', '#ff9ec0'); ps(g, 'M13 -31.6 v5 M9.6 -31 v3.6 M16.4 -31 v3.6', 1.6, '#b8601f'); if (gold) { rr(g, 4, -26, 8.4, 6, 1.6, '#120d1e'); rr(g, 13.6, -26, 8.4, 6, 1.6, '#120d1e'); ln(g, [[12, -24], [14, -24]], 1.4, '#120d1e'); ps(g, 'M6 -24.6 l3 0', 1, '#8fa0ff'); } else { el(g, 8.6, -23, 2.8, 3.4, '#e8ff7a'); el(g, 17.4, -23, 2.8, 3.4, '#e8ff7a'); el(g, 9, -23, 1, 2.8, '#1a1230'); el(g, 17.8, -23, 1, 2.8, '#1a1230'); } pf(g, 'M11 -18.6 h4 l-2 2.2Z', '#c8283c'); ps(g, 'M13 -16.6 q-2 2.4 -4 .8 M13 -16.6 q2 2.4 4 .8', 1, '#5a2a10'); ps(g, 'M20 -18 l8 -1.4 M20 -16 l8 1.4 M6 -18 l-8 -1.4 M6 -16 l-8 1.4', .9, '#fff1d6'); g.restore(); },
  kotchi(g) { pf(g, 'M-26 -8 Q-24 -16 -14 -14 Q-8 -6 2 -6 L22 4 Q30 8 28 16 H-26Z', '#fbf7ee'); pf(g, 'M-27 14 H29 Q30 22 24 22 H-24 Q-28 22 -27 14Z', '#2ee59d'); pf(g, 'M-6 -2 L10 12 L2 12 L-12 0Z M4 2 L18 12 L12 12 L-1 0Z', '#ff4f81'); ps(g, 'M-14 -13 Q-9 -5 1 -5 M-3 -9 l7 -3 M3 -6 l7 -3 M9 -3 l7 -3', 2, '#8b8598'); },
  shatta(g) { pf(g, 'M-5 -30 H5 V-20 Q14 -16 14 -4 V22 Q14 27 9 27 H-9 Q-14 27 -14 22 V-4 Q-14 -16 -5 -20Z', '#e23a2e'); rr(g, -6, -34, 12, 9, 2, '#2f9e52'); rr(g, -14, -4, 28, 20, 0, '#fff1d6'); pf(g, 'M-7 10 Q-9 -1 4 -1 Q8 1 5 3 Q-1 3 -1 9 Q-3 13 -7 10Z', '#e23a2e'); ps(g, 'M4 -1 q3 -3 5 -1', 2, '#2f9e52'); ps(g, 'M-9 -10 Q-9 -14 -5 -16', 2.6, '#ff9a8c'); },
  ahwa(g) { ps(g, 'M-6 -16 q-5 -6 0 -11 M4 -16 q-5 -6 0 -11', 3, '#d8c8ff'); el(g, 0, 20, 26, 6.4, '#fff1d6'); el(g, 0, 19, 17, 3.6, '#d9c39a'); pf(g, 'M-17 -10 H17 Q16 18 0 18 Q-16 18 -17 -10Z', '#fffaf0'); el(g, 0, -10, 17, 5, '#3a1d12'); el(g, -3, -10.6, 9, 2.4, '#7a4526'); ps(g, 'M16 -5 Q28 -6 25 4 Q22 11 13 9', 4, '#fffaf0'); ps(g, 'M-15 2 Q0 9 15 2', 2.6, '#1f6fb8'); },
  shai(g) { pf(g, 'M-15 -20 H15 L11 18 Q0 23 -11 18Z', 'rgba(215,240,255,.55)'); pf(g, 'M-13.6 -10 H13.6 L10.4 16 Q0 20 -10.4 16Z', '#c24a1a'); el(g, 0, -10, 13.6, 3.6, '#e87a35'); el(g, 0, 22, 20, 5, '#e8eef7'); g.save(); g.translate(5, -16); g.rotate(.4); pf(g, 'M0 0 Q-8 -8 0 -18 Q8 -8 0 0Z', '#38b058'); g.rotate(.9); pf(g, 'M0 0 Q-7 -7 0 -15 Q7 -7 0 0Z', '#2a8f45'); g.rotate(-1.9); pf(g, 'M0 0 Q-7 -7 0 -15 Q7 -7 0 0Z', '#5fd07b'); g.restore(); ps(g, 'M-10 -4 L-8.6 12', 2.6, 'rgba(255,255,255,.7)'); },
  eish(g) { el(g, 0, 3, 27, 19, '#b9702f'); el(g, -1, 0, 26, 18, '#e5a85c'); el(g, -4, -3, 18, 11, '#f3c684'); for (const [x, y, r] of [[-12, 2, 3], [3, -5, 4], [12, 4, 3], [-3, 7, 2.6], [-8, -9, 2.4], [16, -5, 2]]) el(g, x, y, r, r * .7, '#a45f26'); },
  khamsa(g) { pf(g, 'M-7 -24 Q-7 -30 -3 -28 V-8 V-30 Q0 -35 3 -30 V-8 V-28 Q7 -30 7 -24 V-6 Q12 -14 18 -10 Q20 -4 12 6 Q10 24 0 28 Q-10 24 -12 6 Q-20 -4 -18 -10 Q-12 -14 -7 -6Z', '#2f7fe0'); el(g, 0, 8, 8.6, 6.6, '#fff'); el(g, 0, 8, 4.4, 4.8, '#37b8d8'); el(g, 0, 8, 2, 2.4, '#0f1a3a'); el(g, 0, -20, 1.6, 1.6, '#f6c244'); el(g, 0, 20, 2, 2, '#f6c244'); },
  nadara(g) { for (const x of [-15, 15]) { rr(g, x - 13, -10, 26, 21, 7, '#101214'); rr(g, x - 9, -6, 18, 13, 4, '#bff3ff'); pf(g, `M${x - 6} 5 L${x + 1} -5 H${x + 5} L${x - 2} 5Z`, '#fff'); } ln(g, [[-3, -3], [3, -3]], 4, '#101214'); el(g, 15, 0, 3.4, 3.4, '#e23a4e'); ps(g, 'M15 -6 v12 M9 0 h12', 1.4, '#e23a4e'); },
  maghnatis(g) { g.save(); g.rotate(.5); ps(g, 'M-14 -20 V2 A14 14 0 0 0 14 2 V-20', 12, '#e23a4e', 'butt'); ps(g, 'M-14 -26 V-15 M14 -26 V-15', 12, '#eef2f8', 'butt'); g.restore(); ps(g, 'M-22 -24 l-4 -6 M-6 -30 l0 -5', 2.6, '#4fc3ff'); },
  dj(g) { rr(g, -19, -29, 38, 57, 5, '#241d3a'); rr(g, -16, -26, 32, 51, 3, '#352b57'); el(g, 0, -14, 8, 8, '#120d1e'); el(g, 0, -14, 4, 4, '#ff4f81'); el(g, 0, 10, 13, 13, '#120d1e'); el(g, 0, 10, 8.6, 8.6, '#4a3f78'); el(g, 0, 10, 4, 4, '#2ee59d'); },
  coin(g) { el(g, 1, 2, 23, 23, '#a8660f'); el(g, 0, 0, 23, 23, '#f6c244'); el(g, 0, 0, 17.6, 17.6, '#e09a1f'); txt(g, 'ج', 0, 1, 28, '#fff1c4'); },
  foul(g) { pf(g, 'M-26 6 Q-26 -20 0 -20 Q26 -20 26 6 Q0 14 -26 6Z', '#e5a85c'); pf(g, 'M-24 4 Q0 -8 24 4 L20 14 Q0 20 -20 14Z', '#7a4526'); for (let i = 0; i < 6; i++) el(g, -16 + i * 6.4, 5 + (i % 2) * 4, 4, 3.2, i % 3 ? '#a85c2c' : '#5fb84f'); pf(g, 'M-25 8 Q0 20 25 8 Q20 24 0 24 Q-20 24 -25 8Z', '#c98a42'); },
  sekkina(g) { rr(g, -20, -28, 40, 56, 5, '#5d6b80'); rr(g, -16, -24, 32, 48, 3, '#8695ad'); pf(g, 'M4 -20 L-10 3 H-1 L-5 21 L11 -5 H1Z', '#ffe14d'); },
  chest(g) { rr(g, -28, -12, 56, 38, 6, '#c8283c'); rr(g, -28, -12, 56, 11, [6, 6, 0, 0], '#e4485b'); ps(g, 'M-10 -12 V-20 Q-10 -25 -5 -25 H5 Q10 -25 10 -20 V-12', 4.6, '#7a1526'); rr(g, -18, -12, 7, 38, 0, '#f6c244'); rr(g, 11, -12, 7, 38, 0, '#f6c244'); rr(g, -6, 0, 12, 11, 3, '#fff1d6'); el(g, 0, 5, 2, 2, '#7a1526'); },
  heart(g) { pf(g, 'M0 24 C-34 0 -24 -24 -10 -22 Q-2 -21 0 -12 Q2 -21 10 -22 C24 -24 34 0 0 24Z', '#ff3d5e'); ps(g, 'M-15 -10 q1 -6 7 -6', 4, '#ffb3bf'); },
  revive(g) { Icon.heart(g); ps(g, 'M0 -9 v18 M-9 0 h18', 6, '#fff'); },
  luck(g) { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4 + .4); pf(g, 'M0 0 C-18 -10 -14 -28 -4 -26 Q0 -25 0 -20 Q0 -25 4 -26 C14 -28 18 -10 0 0Z', i % 2 ? '#38b058' : '#5fd07b'); g.restore(); } },
  reroll(g) { ps(g, 'M18 -8 A20 20 0 1 0 19 8', 6, '#fff1d6'); pf(g, 'M8 -8 L26 -4 L22 -22Z', '#fff1d6'); },
};
Icon.shebsheb_e = g => { g.save(); g.scale(1.1, 1.1); Icon.shebsheb(g, ['#ffcf3d', '#d98f1c']); g.restore(); };
Icon.fanous_e = g => { g.save(); el(g, 0, 0, 30, 30, 'rgba(255,220,120,.35)'); g.scale(1.08, 1.08); Icon.fanous(g); g.restore(); };
Icon.bokhour_e = g => { el(g, 0, -6, 29, 27, 'rgba(180,140,255,.4)'); Icon.bokhour(g); };
Icon.kora_e = g => Icon.kora(g, 1);
Icon.klaxon_e = g => { ps(g, 'M-30 -14 q-5 14 0 28', 3, '#4fc3ff'); g.save(); g.scale(1.1, 1.1); Icon.klaxon(g); g.restore(); };
Icon.sawarikh_e = g => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ln(g, [[Math.cos(a) * 18, Math.sin(a) * 18], [Math.cos(a) * 30, Math.sin(a) * 30]], 3, ['#ff4f81', '#2ee59d', '#f6c244', '#4fc3ff'][i % 4]); } g.save(); g.scale(.8, .8); Icon.sawarikh(g); g.restore(); };
Icon.kashaf_e = g => { rr(g, -4, -4, 8, 34, 2, '#5d6b80'); for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { el(g, -17 + x * 17, -22 + y * 15, 8, 7, '#241d3a'); el(g, -17 + x * 17, -22 + y * 15, 5.4, 5, '#fffbe0'); } };
Icon.otta_e = g => Icon.otta(g, 1);

// ===== sprite baking =====
const Art = { spr: {}, light: {}, SS: 2.4 };
Art.tint = (src, c) => { const o = mk(src.width, src.height), g = o.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, o.width, o.height); return o; };
/* bake: draw → soft shade → coloured rim light → dark sticker outline, plus a white copy for hit flashes */
Art.bake = (w, up, down, frames, draw, o = {}) => {
  const S = o.S || Art.SS, pad = 4, W = (w + pad * 2) * S, H = (up + down + pad * 2) * S, out = { f: [], w: w + pad * 2, h: up + down + pad * 2, ax: w / 2 + pad, ay: up + pad, white: [], n: frames };
  for (let i = 0; i < frames; i++) {
    const a = mk(W, H), g = a.getContext('2d'); g.scale(S, S); g.translate(out.ax, out.ay); draw(g, i / frames, i); g.setTransform(1, 0, 0, 1, 0, 0);
    if (o.shade !== 0) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 0, 0, W * .35, H, 'rgba(255,236,200,.16)', 'rgba(255,255,255,0)', `rgba(26,10,70,${o.dark ?? .38})`); g.fillRect(0, 0, W, H); }
    if (o.rim) { const r = Art.tint(a, o.rim), rg = r.getContext('2d'), d = 1.5 * S; rg.globalCompositeOperation = 'destination-out'; rg.drawImage(a, d, d * .9); g.globalAlpha = o.rimA || .75; g.drawImage(r, 0, 0); g.globalAlpha = 1; }
    const res = mk(W, H), rg = res.getContext('2d');
    if (o.line !== 0) { const sil = Art.tint(a, o.line || '#160d28'), t = (o.lw || 1.5) * S; for (let k = 0; k < 14; k++) rg.drawImage(sil, Math.cos(k / 14 * TAU) * t, Math.sin(k / 14 * TAU) * t); }
    rg.drawImage(a, 0, 0); out.f.push(res); if (o.white) out.white.push(Art.tint(res, '#fff'));
  }
  return out;
};
Art.glow = (r, c, S = 1) => { const a = mk(r * 2 * S, r * 2 * S), g = a.getContext('2d'); g.fillStyle = rad(g, r * S, r * S, r * S, [0, c.replace('A', '1')], [.25, c.replace('A', '.55')], [.6, c.replace('A', '.14')], [1, c.replace('A', '0')]); g.fillRect(0, 0, a.width, a.height); return a; };
Art.iconCanvas = (k, size, o = {}) => { const d = Math.min(3, (window.devicePixelRatio || 1) * 1.25), a = mk(size * d, size * d), g = a.getContext('2d'); a.style.width = a.style.height = size + 'px'; const b = Art.iconSprite(k); g.drawImage(b, 0, 0, a.width, a.height); a.setAttribute('aria-hidden', 'true'); return a; };
Art._ic = {};
Art.iconSprite = k => { if (Art._ic[k]) return Art._ic[k]; const S = 3.4, a = mk(80 * S, 80 * S), g = a.getContext('2d'); g.scale(S, S); g.translate(40, 40); Icon[k](g); const r = mk(80 * S, 80 * S), h = r.getContext('2d'), sil = Art.tint(a, '#160d28'); for (let i = 0; i < 16; i++) h.drawImage(sil, Math.cos(i / 16 * TAU) * 2.4 * S, Math.sin(i / 16 * TAU) * 2.4 * S); h.drawImage(a, 0, 0); return Art._ic[k] = r; };

Art.buildSprites = () => {
  const s = Art.spr, B = Art.bake, E = { white: 1, rim: '#ffe6bd', rimA: .6 };
  s.hero = B(56, 78, 6, 8, (g, p) => Draw.hero(g, p, 1), { rim: '#38f0a8', rimA: .9, white: 1, lw: 1.7, dark: .16 });
  s.heroIdle = B(56, 78, 6, 4, (g, p) => Draw.hero(g, p, 0), { rim: '#38f0a8', rimA: .9, white: 1, lw: 1.7, dark: .16 });
  s.ghost = B(56, 62, 6, 5, (g, p) => Draw.ghost(g, p, { fez: 1 }), { ...E, rim: '#fff' });
  s.ghost2 = B(56, 62, 6, 5, (g, p) => Draw.ghost(g, p, { mad: 1, c: ['#ffd9f0', '#ff8cc6', '#b83a8c'], eye: '#fff29a' }), { ...E, rim: '#fff' });
  s.ghost3 = B(56, 66, 6, 5, (g, p) => Draw.ghost(g, p, { mad: 1, fire: 1, c: ['#ffd08a', '#ff6a3d', '#a01f3a'], eye: '#ffe14d' }), { ...E, rim: '#fff3c0' });
  s.bat = B(66, 50, 2, 6, Draw.bat, E);
  s.clerk = B(62, 82, 5, 6, Draw.clerk, E);
  s.mummy = B(78, 86, 6, 6, Draw.mummy, E);
  s.djinn = B(62, 90, 6, 5, (g, p) => Draw.djinn(g, p), E); s.djinnCast = B(62, 90, 6, 3, (g, p) => Draw.djinn(g, p, { cast: 1 }), E);
  s.tuktuk = B(98, 96, 4, 4, (g, p) => Draw.tuktuk(g, p), { ...E, lw: 1.8 }); s.tuktukZ = B(98, 96, 4, 4, (g, p) => Draw.tuktuk(g, p, { t: 'زفة' }), { ...E, lw: 1.8 });
  s.abuRegl = B(116, 144, 6, 6, (g, p) => Draw.abuRegl(g, p), { ...E, lw: 2.2 });
  s.ghoula = B(146, 154, 10, 6, (g, p) => Draw.ghoula(g, p), { ...E, lw: 2.2 }); s.ghoulaUp = B(146, 154, 10, 1, (g, p) => Draw.ghoula(g, .25, { up: 1 }), { ...E, lw: 2.2 });
  s.naddaha = B(110, 146, 10, 6, Draw.naddaha, { ...E, rim: '#d8fff5', lw: 2 });
  s.mared = B(200, 246, 8, 6, (g, p) => Draw.mared(g, p), { ...E, lw: 2.6, S: 2 }); s.maredCast = B(200, 246, 8, 3, (g, p) => Draw.mared(g, p, { cast: 1 }), { ...E, lw: 2.6, S: 2 });
  s.cat = B(66, 46, 4, 6, (g, p) => Draw.cat(g, p), { rim: '#ffe6bd' }); s.catGold = B(66, 46, 4, 6, (g, p) => Draw.cat(g, p, { gold: 1, c: '#f7b733', d: '#c47a12' }), { rim: '#fff3c0' });
  for (const k of ['shebsheb', 'shebsheb_e', 'fanous', 'fanous_e', 'kora', 'kora_e', 'sawarikh', 'coin', 'foul', 'sekkina', 'chest', 'maghnatis']) Art.iconSprite(k);
  // XP sparks
  Art.gem = [['#7df3ff', '#1fa8d8'], ['#a4ff8a', '#2faa4a'], ['#ffe27a', '#e08a1a'], ['#ff8fb8', '#d42a68']].map(([a, b]) => { const c = mk(40, 40), g = c.getContext('2d'); g.translate(20, 20); g.shadowColor = a; g.shadowBlur = 8; pf(g, 'M2 -14 L-8 2 H-1 L-3 14 L9 -3 H1Z', '#160d28'); g.shadowBlur = 0; g.scale(.86, .86); pf(g, 'M2 -14 L-8 2 H-1 L-3 14 L9 -3 H1Z', b); g.scale(.72, .72); g.translate(-.6, -1); pf(g, 'M2 -14 L-8 2 H-1 L-3 14 L9 -3 H1Z', a); return c; });
  const L = Art.light;
  L.warm = Art.glow(128, 'rgba(255,158,62,A)'); L.white = Art.glow(128, 'rgba(255,236,205,A)'); L.teal = Art.glow(128, 'rgba(70,240,210,A)'); L.pink = Art.glow(128, 'rgba(255,80,140,A)'); L.blue = Art.glow(128, 'rgba(90,150,255,A)'); L.green = Art.glow(128, 'rgba(80,255,150,A)'); L.gold = Art.glow(128, 'rgba(255,214,90,A)'); L.red = Art.glow(128, 'rgba(255,60,60,A)'); L.violet = Art.glow(128, 'rgba(170,110,255,A)');
  // damage digits
  Art.digits = {}; for (const [k, c] of [['n', '#fff6e0'], ['c', '#ffd23d'], ['h', '#ff5b70'], ['g', '#6dffb0']]) Art.digits[k] = [...'0123456789+'].map(ch => { const a = mk(30, 40), g = a.getContext('2d'); g.font = `34px ${F.sign}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#160d28'; g.strokeText(ch, 15, 22); g.fillStyle = c; g.fillText(ch, 15, 22); return a; });
};
