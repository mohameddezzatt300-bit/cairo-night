/* ليلة في القاهرة — the simulation and the renderer. UI lives in ui.js. */
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const G = { state: 'menu', t: 0, view: { w: 1100, h: 690, z: 1, x: 0, y: 700 }, input: { x: 0, y: 0 }, opt: { shake: true }, night: 0 };
const blank = () => ({ en: [], pr: [], eb: [], zones: [], gems: [], items: [], parts: [], txt: [], corpse: [], fx: [], say: [] });
Object.assign(G, blank());

G.start = (o = {}) => {
  Object.assign(G, blank()); const S = G.save || { up: {} }, u = S.up || {};
  G.t = 0; G.kills = 0; G.coins = 0; G.lvl = 1; G.xp = 0; G.need = xpNeed(1); G.pending = 0; G.ev = 0; G.wave = 0; G.power = 0; G.shake = 0; G.flash = 0; G.hurtFx = 0; G.slow = 0; G.boss = null; G.dmgBy = {}; G.cheer = 0; G.spawnT = 0; G.idc = 1; G.over = 0; G.won = false; G.rerolls = 2 + (u.reroll || 0); G.lives = u.revive || 0; G.hitstop = 0;
  G.W = {}; G.P = {}; G.wt = {}; G.cats = [];
  G.p = { x: 180, y: 380, hp: 100, face: 1, dx: 1, dy: 0, inv: 0, anim: 0, dash: 0, dcd: 0, trail: [], r: 11, sayT: 0, pull: null };
  G.stats(); G.p.hp = G.s.hp; G.addWeapon(o.start || S.start || 'shebsheb');
  if (o.resume) { const q = o.resume; G.t = q.t; G.kills = q.kills; G.coins = q.coins; G.lvl = q.lvl; G.xp = q.xp; G.need = xpNeed(q.lvl); G.night = q.night; G.dmgBy = q.dmgBy || {}; G.rerolls = q.rerolls; G.lives = q.lives; G.W = {}; for (const [k, l] of q.W) { G.W[k] = l; G.wt[k] = 0; } for (const [k, l] of q.P) G.P[k] = l; G.stats(); G.p.hp = Math.max(q.hp, G.s.hp * .5); G.p.x = q.x; G.p.y = q.y; while (EVENTS[G.ev] && EVENTS[G.ev][0] <= G.t) G.ev++; while (CHEER[G.cheer] && CHEER[G.cheer][0] <= G.kills) G.cheer++; }
  G.view.x = G.p.x; G.view.y = G.p.y; G.state = 'play';
};
G.snapshot = () => G.state === 'menu' || G.state === 'over' || !G.p ? null : { t: G.t, kills: G.kills, coins: G.coins, lvl: G.lvl, xp: G.xp, night: G.night, dmgBy: G.dmgBy, rerolls: G.rerolls, lives: G.lives, W: Object.entries(G.W), P: Object.entries(G.P), hp: G.p.hp, x: G.p.x, y: G.p.y };
G.stats = () => {
  const u = (G.save && G.save.up) || {}, l = k => G.P[k] || 0, old = G.s ? G.s.hp : 0;
  G.s = { hp: Math.round((100 + (u.hp || 0) * 12) * (1 + l('eish') * PASSIVES.eish.v)), dmg: (1 + l('shatta') * PASSIVES.shatta.v) * (1 + (u.dmg || 0) * .06), spd: 172 * (1 + l('kotchi') * PASSIVES.kotchi.v) * (1 + (u.spd || 0) * .04), cd: Math.pow(1 - PASSIVES.ahwa.v, l('ahwa')), regen: .15 + l('shai') * PASSIVES.shai.v, armor: l('khamsa') * PASSIVES.khamsa.v, crit: .05 + l('nadara') * PASSIVES.nadara.v, mag: 62 * (1 + l('maghnatis') * PASSIVES.maghnatis.v) * (1 + (u.mag || 0) * .2), area: 1 + l('dj') * PASSIVES.dj.v, luck: (u.luck || 0) };
  if (G.p && old && G.s.hp > old) G.p.hp += G.s.hp - old;
};
G.ws = k => { const w = WEAPONS[k], l = G.W[k], o = {}; for (let i = 0; i < Math.min(l, MAXW); i++) Object.assign(o, w.lv[i]); if (l > MAXW) { Object.assign(o, w.evo); if (w.evo.n2) o.n = w.evo.n2; else o.n = w.lv.reduce((a, q) => q.n || a, 1); o.evo = 1; } return o; };
G.addWeapon = k => { G.W[k] = (G.W[k] || 0) + 1; G.wt[k] = .1; if (k === 'otta') { const n = G.ws(k).n; while (G.cats.length < n) G.cats.push({ x: G.p.x + rnd(-40, 40), y: G.p.y + rnd(-30, 30), t: rnd(.5), tg: null, an: rnd(1), f: 1 }); } };
G.addPassive = k => { G.P[k] = (G.P[k] || 0) + 1; G.stats(); };
G.canEvo = k => G.W[k] === MAXW && G.P[WEAPONS[k].pair];

/* what to offer on level up */
G.offers = (n = 3) => {
  const c = [], own = Object.keys(G.W), ownP = Object.keys(G.P);
  for (const k in WEAPONS) { if (G.canEvo(k)) c.push({ t: 'w', k, evo: 1, w: 1e6 }); else if (G.W[k] ? G.W[k] < MAXW : own.length < SLOTS) c.push({ t: 'w', k, w: G.W[k] ? 11 : own.length < 3 ? 11 : 7 }); }
  for (const k in PASSIVES) if (G.P[k] ? G.P[k] < MAXP : ownP.length < SLOTS) { const pair = own.some(w => WEAPONS[w].pair === k); c.push({ t: 'p', k, w: (G.P[k] ? 7 : 6) * (pair && !G.P[k] ? 1.8 : 1) }); }
  const out = []; while (out.length < n && c.length) { let s = c.reduce((a, q) => a + q.w, 0) * Math.random(), i = 0; while (i < c.length - 1 && (s -= c[i].w) > 0) i++; out.push(c.splice(i, 1)[0]); }
  if (!out.length) out.push({ t: 'heal' }, { t: 'coins' }); return out;
};
G.take = o => { if (o.t === 'w') G.addWeapon(o.k); else if (o.t === 'p') G.addPassive(o.k); else if (o.t === 'heal') G.heal(40); else if (o.t === 'coins') G.coins += 25; };

/* ---------- spatial hash ---------- */
const CELL = 72, grid = new Map(), used = []; const key = (x, y) => (Math.floor(x / CELL) + 32768) * 65536 + Math.floor(y / CELL) + 32768;
G.rehash = () => { for (const a of used) a.length = 0; used.length = 0; if (grid.size > 4000) grid.clear(); for (const e of G.en) { const k = key(e.x, e.y); let a = grid.get(k); if (!a) grid.set(k, a = []); if (!a.length) used.push(a); a.push(e); } };
G.near = (x, y, r, fn) => { const R = r + 56; for (let cx = Math.floor((x - R) / CELL); cx <= Math.floor((x + R) / CELL); cx++) for (let cy = Math.floor((y - R) / CELL); cy <= Math.floor((y + R) / CELL); cy++) { const a = grid.get((cx + 32768) * 65536 + cy + 32768); if (a) for (let i = 0; i < a.length; i++) { const e = a[i]; if (e.hp > 0) { const dx = e.x - x, dy = e.y - (e.mid || 0) - y, q = r + e.r; if (dx * dx + dy * dy < q * q) if (fn(e, dx, dy) === false) return; } } } };
G.closest = (x, y, r, skip) => { let b = null, bd = r * r; for (const e of G.en) { if (e.hp <= 0 || (skip && skip.has(e.id))) continue; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d < bd) { bd = d; b = e; } } return b; };

/* ---------- spawning ---------- */
G.hpMul = () => { const m = G.t / 60; return (1 + m * .19 + m * m * .05 + Math.max(0, m - 6) ** 2 * .22) * (1 + G.night * .4); };
G.spawn = (k, x, y, o = {}) => {
  const d = ENEMIES[k], m = d.boss ? (1 + G.night * .5) : G.hpMul(), e = { id: G.idc++, k, d, x, y, hp: d.hp * m, spd: d.spd * rnd(.9, 1.1) * (1 + G.night * .04), dmg: d.dmg * (1 + G.night * .18), r: d.r, w: d.w, fl: d.fl, an: rnd(1), f: 1, kx: 0, ky: 0, hit: 0, st: 0, cd: rnd(1, 3), ph: 0, stun: 0, sc: 1, mid: d.boss ? d.h * .28 : d.h * .3, ...o };
  if (o.elite) { e.hp *= 9; e.sc = 1.55; e.r *= 1.45; e.w *= 5; e.dmg *= 1.35; } e.max = e.hp; G.en.push(e); return e;
};
G.edge = () => { // a point just outside the screen, inside the street
  const v = G.view, hw = v.w / 2 + 60, hh = v.h / 2 + 70; let x, y, s = Math.random();
  const per = v.w / (v.w + v.h); if (s < per) { x = v.x + rnd(-hw, hw); y = v.y + (Math.random() < .5 ? -hh : hh); if (y < Y0 - 10 || y > Y1 + 60) { x = v.x + (Math.random() < .5 ? -hw : hw); y = rnd(Math.max(Y0, v.y - hh), Math.min(Y1, v.y + hh)); } } else { x = v.x + (Math.random() < .5 ? -hw : hw); y = rnd(Math.max(Y0, v.y - hh), Math.min(Y1, v.y + hh)); }
  return [x, clamp(y, Y0 - 6, Y1 + 40)];
};
G.runEvent = ([, k, a]) => {
  const v = G.view, p = G.p;
  if (k === 'bats') { const n = 14 + G.t / 22, s = Math.random() < .5 ? -1 : 1, y0 = clamp(p.y + rnd(-60, 60), 120, 1180); for (let i = 0; i < n; i++) { const x = v.x + s * (v.w / 2 + 60 + rnd(220)), y = y0 + rnd(-120, 120), an = Math.atan2(p.y - y, p.x - x); G.spawn('bat', x, y, { vx: Math.cos(an) * 185, vy: Math.sin(an) * 185, line: 1 }); } }
  if (k === 'ring') { const n = 26 + (G.t / 26 | 0), R = Math.min(430, Math.max(v.w, v.h) * .5); for (let i = 0; i < n; i++) { const an = i / n * TAU, y = p.y + Math.sin(an) * R; if (y > Y0 - 20 && y < Y1 + 40) G.spawn(a, p.x + Math.cos(an) * R, y, { spd: ENEMIES[a].spd * .62, grow: 0 }); } G.banner('اتحاصرت!', 'افتح لنفسك طريق', 'red'); Snd.play('warn'); }
  if (k === 'elite') { const [x, y] = G.edge(); const e = G.spawn(a, x, y, { elite: 1 }); G.banner('كبير ' + (a === 'tuktuk' ? 'التكاتك' : a === 'clerk' ? 'الموظفين' : a === 'mummy' ? 'المومياوات' : 'العفاريت'), 'معاه شنطة مفاجآت', 'gold'); Snd.play('warn'); }
  if (k === 'boss') { const s = Math.random() < .5 ? -1 : 1, x = p.x + s * Math.min(420, v.w / 2 + 60), y = a === 'naddaha' ? Y1 - 40 : clamp(p.y, 200, 1150), e = G.spawn(a, x, y, { cd: 2.4 }); G.boss = e; Snd.boss = 1; Snd.play('boss'); G.shake = 14; G.banner(ENEMIES[a].n, { abuRegl: 'وصل', ghoula: 'جعانة', naddaha: 'بتنادي عليك', mared: 'آخر ساعة قبل الفجر' }[a], 'boss'); G.speak(e, pick(SAY[a]), 3); }
  if (k === 'zaffa') { G.zaffa = { t: 0, n: 0, dir: Math.random() < .5 ? 1 : -1, y: clamp(p.y, 200, 1120) }; G.banner('زفة تكاتك جاية ' + (G.zaffa.dir > 0 ? 'من الشمال' : 'من اليمين'), 'ابعد عن الطريق', 'pink'); Snd.play('zaffa'); }
  if (k === 'power') { const an = rnd(TAU); G.items.push({ k: 'sekkina', x: p.x + Math.cos(an) * 260, y: clamp(p.y + Math.sin(an) * 200, 150, 1180), t: 0 }); G.banner('سكينة الكهربا ظهرت', 'ارفعها والنور يحرقهم', 'gold'); }
};
G.banner = () => {}; // ui.js replaces these
G.onLevel = G.onChest = G.onOver = () => {};
G.speak = (e, s, t = 2) => { if (G.say.length > 4) G.say.shift(); G.say.push({ e, s, t, T: t }); };

/* ---------- damage ---------- */
G.hurt = (e, dmg, kx, ky, by) => {
  if (e.hp <= 0) return; let crit = Math.random() < G.s.crit; dmg *= G.s.dmg * rnd(.9, 1.1) * (crit ? 2 : 1); dmg = Math.max(1, dmg); G.dmgBy[by] = (G.dmgBy[by] || 0) + Math.min(dmg, e.hp); e.hp -= dmg; e.hit = e.d.boss ? .05 : .09; const m = 1 / e.w; e.kx += kx * m; e.ky += ky * m;
  if (G.txt.length < 46) G.txt.push({ x: e.x + rnd(-8, 8), y: e.y - e.d.h * e.sc * .8, v: Math.round(dmg), k: crit ? 'c' : 'n', t: 0 }); if (e.hp <= 0) G.die(e); else Snd.play('hit', .045);
};
G.die = e => {
  G.kills++; const d = e.d, n = d.boss ? 60 : e.elite ? 26 : 6; G.corpse.push({ e, t: 0 }); for (let i = 0; i < n; i++) G.puff(e.x, e.y - e.mid, d.c, d.boss ? 330 : 150, d.boss ? 7 : 4); Snd.play('pop', .05);
  let xp = d.xp * (e.elite ? 6 : 1); if (d.boss || e.elite) { for (let i = 0; i < 8; i++) G.gem(e.x + rnd(-50, 50), e.y + rnd(-34, 34), xp / 8); G.items.push({ k: 'chest', x: e.x, y: clamp(e.y, Y0 + 10, Y1 - 10), t: 0 }); G.shake = d.boss ? 18 : 8; if (d.boss) { Snd.play('boom'); G.hitstop = .12; if (G.boss === e) { G.boss = null; Snd.boss = 0; } for (let i = 0; i < 6; i++) G.items.push({ k: 'coin', v: 10, x: e.x + rnd(-80, 80), y: clamp(e.y + rnd(-50, 50), Y0, Y1), t: 0 }); if (e.k === 'mared') G.banner('المارد وقع!', 'استنى الشمس', 'gold'); } }
  else { G.gem(e.x, e.y, xp); const L = 1 + G.s.luck * .12, q = Math.random() * (1 + G.t / 130) * (G.items.length > 34 ? 9 : 1); if (q < .045 * L) G.items.push({ k: 'coin', v: 2, x: e.x + 8, y: e.y, t: 0 }); else if (q < .045 * L + (G.p.hp < G.s.hp * .45 ? .026 : .008) * L) G.items.push({ k: 'foul', x: e.x, y: e.y, t: 0 }); else if (q < .073 * L && q > .0705 * L) G.items.push({ k: 'maghnatis', x: e.x, y: e.y, t: 0 }); }
  if (CHEER[G.cheer] && G.kills >= CHEER[G.cheer][0]) { G.banner(CHEER[G.cheer][1], G.kills + ' عفريت', 'gold'); G.cheer++; }
};
G.gem = (x, y, v) => { y = clamp(y, Y0, Y1); if (G.gems.length > 240) { const g = pick(G.gems); g.v += v; return; } G.gems.push({ x, y, v, vx: rnd(-60, 60), vy: rnd(-60, 60), t: rnd(6), got: 0 }); };
G.puff = (x, y, c, s, r = 4, l = .5) => { if (G.parts.length > 420) return; const a = rnd(TAU), v = rnd(.25, 1) * s; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, c, r: rnd(.5, 1) * r, t: 0, l: l * rnd(.7, 1.3) }); };
G.heal = v => { const p = G.p, b = p.hp; p.hp = Math.min(G.s.hp, p.hp + v); if (p.hp - b >= 1) G.txt.push({ x: p.x, y: p.y - 76, v: Math.round(p.hp - b), k: 'g', t: 0 }); };
G.ouch = (dmg, x, y) => {
  const p = G.p; if (p.inv > 0 || G.over) return; dmg = Math.max(1, dmg * (1 + G.t / 2000) * (G.view.w < 720 ? .8 : 1) - G.s.armor); p.hp -= dmg; p.inv = .52; G.hurtFx = 1; G.shake = Math.max(G.shake, 7); Snd.play('hurt', .1); G.txt.push({ x: p.x, y: p.y - 78, v: Math.round(dmg), k: 'h', t: 0 }); for (let i = 0; i < 6; i++) G.puff(p.x, p.y - 34, '#ff5b70', 150, 3.4); if (navigator.vibrate && !G.bot) try { navigator.vibrate(25); } catch (e) {}
  if (p.hp <= 0) { if (G.lives > 0) { G.lives--; p.hp = G.s.hp * .5; p.inv = 2.5; G.banner('عمر تاني!', 'قوم يا بطل', 'gold'); G.boom(p.x, p.y, 300, 120, 'revive', '#ff8fb0', 500); Snd.play('evo'); } else { p.hp = 0; G.over = .001; G.won = false; Snd.play('lose'); Snd.boss = 0; } }
};
G.boom = (x, y, r, dmg, by, c = '#ffb347', kb = 170) => { G.near(x, y, r, (e, dx, dy) => { const d = Math.hypot(dx, dy) || 1; G.hurt(e, dmg, dx / d * kb, dy / d * kb, by); }); G.fx.push({ k: 'boom', x, y, r, t: 0, l: .34, c }); for (let i = 0; i < 9; i++) G.puff(x, y, c, r * 3.4, 4.4, .45); };

/* ---------- weapons ---------- */
const orbit = (o, i, n, r, a) => [G.p.x + Math.cos(a + i / n * TAU) * r, G.p.y - 26 + Math.sin(a + i / n * TAU) * r * .78];
G.fire = dt => {
  const p = G.p, A = G.s.area, C = G.s.cd;
  for (const k in G.W) {
    const o = G.ws(k); G.wt[k] -= dt; const T = G.wt[k];
    if (k === 'shebsheb' && T <= 0) { const R = o.range * A, sk = new Set(); let any = 0; for (let i = 0; i < o.n; i++) { const e = G.closest(p.x, p.y, R + 130, sk); if (e) sk.add(e.id); const a = e ? Math.atan2(e.y - e.mid - p.y + 30, e.x - p.x) + rnd(-.05, .05) : any ? Math.atan2(p.dy, p.dx) + (i - (o.n - 1) / 2) * .5 : null; if (a === null) break; any = 1; G.pr.push({ k, x: p.x, y: p.y - 30, vx: Math.cos(a), vy: Math.sin(a), sp: o.evo ? 520 : 440, R, d: 0, dmg: o.dmg, r: o.evo ? 24 : 18, set: new Set(), a: 0, back: 0, evo: o.evo, tg: o.evo ? e : null, hops: o.homing || 0, t: 0 }); } if (any) { G.wt[k] = o.cd * C; Snd.play('throw', .1); } }
    if (k === 'fanous') { const st = G.fan || (G.fan = { a: 0, t: 0, on: 1, k: 0, hit: new Map() }); st.a += o.w * dt; st.t -= dt; if (o.off === 0) { st.on = 1; } else if (st.t <= 0) { st.on = !st.on; st.t = st.on ? o.on : o.off * C; } st.k = clamp(st.k + (st.on ? dt * 5 : -dt * 5), 0, 1); st.o = o; if (st.k > .3) { const n = o.n; for (let i = 0; i < n; i++) { const in2 = o.evo && i % 2, [x, y] = orbit(o, i, n, o.r * A * st.k * (in2 ? .62 : 1), in2 ? -st.a : st.a); G.near(x, y, 19 * A, (e, dx, dy) => { if ((e.hf || 0) > G.t) return; e.hf = G.t + .36; const q = Math.hypot(e.x - p.x, e.y - p.y) || 1; G.hurt(e, o.dmg, (e.x - p.x) / q * 130, (e.y - p.y) / q * 130, k); }); } } }
    if (k === 'bokhour') { G.aura = o.r * A; if (T <= 0) { G.wt[k] = o.tick * C; G.near(p.x, p.y - 14, o.r * A, (e, dx, dy) => { const d = Math.hypot(dx, dy) || 1; const alive = e.hp > 0; G.hurt(e, o.dmg, dx / d * 26, dy / d * 26, k); if (o.heal && alive && e.hp <= 0 && Math.random() < .16) G.heal(1); }); } }
    if (k === 'kora' && T <= 0) { const e = G.closest(p.x, p.y, 460); if (e) { G.wt[k] = o.cd * C; const b = Math.atan2(e.y - e.mid - p.y + 20, e.x - p.x); for (let i = 0; i < o.n; i++) { const a = b + (i - (o.n - 1) / 2) * .45; G.pr.push({ k, x: p.x, y: p.y - 20, vx: Math.cos(a) * 470, vy: Math.sin(a) * 470, dmg: o.dmg, r: 13, b: o.b, a: 0, t: 0, last: 0, evo: o.evo, boom: (o.boom || 0) * A }); } Snd.play('slap', .1); } }
    if (k === 'klaxon' && T <= 0) { const e = G.closest(p.x, p.y, o.r * A + 60); if (e) { G.wt[k] = o.cd * C; const a = Math.atan2(e.y - p.y, e.x - p.x), R = o.r * A, dirs = o.back && !o.evo ? [a, a + Math.PI] : [a]; Snd.play('horn', .2); for (const q of dirs) { G.fx.push({ k: 'wave', x: p.x, y: p.y - 26, r: R, a: q, arc: o.arc, t: 0, l: .42, evo: o.evo }); G.near(p.x, p.y - 20, R, (e, dx, dy) => { let da = Math.atan2(dy, dx) - q; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < o.arc / 2 + .15) { const d = Math.hypot(dx, dy) || 1; if (o.stun && !e.d.boss) e.stun = o.stun; G.hurt(e, o.dmg, dx / d * o.kb, dy / d * o.kb, k); } }); } if (o.evo) G.shake = Math.max(G.shake, 5); } }
    if (k === 'sawarikh' && T <= 0) { const v = G.view, c = G.en.filter(e => e.hp > 0 && Math.abs(e.x - v.x) < v.w / 2 && Math.abs(e.y - v.y) < v.h / 2); if (c.length) { G.wt[k] = o.cd * C; for (let i = 0; i < o.n; i++) { const e = pick(c); G.pr.push({ k, x: p.x, y: p.y - 40, sx: p.x, sy: p.y - 40, tx: e.x + rnd(-24, 24), ty: e.y - 10 + rnd(-18, 18), t: -i * .075, l: .5, dmg: o.dmg, R: o.r * A, c: pick(['#ff4f81', '#2ee59d', '#ffd23d', '#4fc3ff', '#ff8f4a']) }); } } }
    if (k === 'kashaf') { const st = G.beam || (G.beam = { a: 0, t: 0, on: 1, tick: 0, k: 0 }); st.o = o; if (o.off) { st.t -= dt; if (st.t <= 0) { st.on = !st.on; st.t = st.on ? o.on : o.off * C; } } else st.on = 1; st.k = clamp(st.k + (st.on ? dt * 6 : -dt * 6), 0, 1); if (o.spin) st.a += dt * 1.5; else { const e = G.closest(p.x, p.y, o.len * A + 80); if (e) { let da = Math.atan2(e.y - e.mid - p.y + 30, e.x - p.x) - st.a; da = Math.atan2(Math.sin(da), Math.cos(da)); st.a += clamp(da, -4.2 * dt, 4.2 * dt); } } st.tick -= dt; if (st.on && st.tick <= 0) { st.tick = .14 * C; const L = o.len * A, n = o.n || 1; for (let i = 0; i < n; i++) { const a = st.a + i * TAU / n, cx = Math.cos(a), cy = Math.sin(a); G.near(p.x + cx * L / 2, p.y - 30 + cy * L / 2, L / 2, (e, dx, dy) => { const rx = e.x - p.x, ry = e.y - e.mid - p.y + 30, al = rx * cx + ry * cy, pe = Math.abs(rx * cy - ry * cx); if (al > 0 && al < L + e.r && pe < o.wd * (.45 + al / L * .75) + e.r) G.hurt(e, o.dmg, cx * 16, cy * 16, k); }); } } }
    if (k === 'otta') G.catStep(dt, o, A);
  }
};
G.catStep = (dt, o, A) => {
  const p = G.p; while (G.cats.length < o.n) G.cats.push({ x: p.x + rnd(-40, 40), y: p.y + rnd(-30, 30), t: 0, tg: null, an: rnd(1), f: 1 });
  G.cats.forEach((c, i) => { c.t -= dt; c.an += dt * 2.4; c.sl = Math.max(0, (c.sl || 0) - dt); if (!c.tg || c.tg.hp <= 0 || Math.hypot(c.tg.x - p.x, c.tg.y - p.y) > 420) { const tk = new Set(G.cats.map(q => q !== c && q.tg && q.tg.hp > 0 ? q.tg.id : 0)); c.tg = G.closest(p.x + Math.cos(i * 2) * 70, p.y + Math.sin(i * 2) * 60, 350, tk) || G.closest(p.x, p.y, 350); }
    const tx = c.tg ? c.tg.x : p.x - p.face * (34 + i * 16), ty = c.tg ? c.tg.y + 2 : p.y + 6 + (i % 2) * 14, dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy) || 1; if (d > 600) { c.x = p.x; c.y = p.y; }
    const reach = c.tg ? c.tg.r + 16 : 10; if (d > reach) { const v = Math.min(o.spd * (c.tg ? 1 : clamp(d / 90, .3, 1)), d / dt); c.x += dx / d * v * dt; c.y += dy / d * v * dt; c.f = dx < 0 ? -1 : 1; c.run = 1; } else { c.run = 0; if (c.tg && c.t <= 0) { c.t = o.cd * G.s.cd; c.sl = .18; Snd.play('meow', .09); const q = c.tg; { let n = 0; G.near(q.x, q.y - q.mid, o.splash * A, e => { if (e !== q && ++n > 6) return false; if (e !== q) G.hurt(e, o.dmg * .6, dx / d * 90, dy / d * 90, 'otta'); }); G.hurt(q, o.dmg, dx / d * 110, dy / d * 110, 'otta'); } G.fx.push({ k: 'claw', x: q.x, y: q.y - q.mid, r: o.splash > 30 ? 32 : 22, t: 0, l: .2, a: rnd(TAU) }); if (Math.random() < .4) c.tg = null; } } });
};
G.shots = dt => {
  const p = G.p;
  for (let i = G.pr.length - 1; i >= 0; i--) {
    const b = G.pr[i]; b.t += dt; let dead = 0;
    if (b.k === 'shebsheb') { b.a += dt * 17; if (b.evo && b.hops > 0) { if (!b.tg || b.tg.hp <= 0) b.tg = G.closest(b.x, b.y, 380, b.set); if (b.tg) { const a = Math.atan2(b.tg.y - b.tg.mid - b.y, b.tg.x - b.x), k = 1 - Math.pow(.0004, dt); b.vx += (Math.cos(a) - b.vx) * k; b.vy += (Math.sin(a) - b.vy) * k; } else b.hops = 0; if (b.t > 3) b.hops = 0; } else { b.d += b.sp * dt; if (!b.back && b.d > b.R) { b.back = 1; b.set.clear(); } if (b.back || b.evo) { b.back = 1; const dx = p.x - b.x, dy = p.y - 30 - b.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * 9); b.vx += (dx / d - b.vx) * k; b.vy += (dy / d - b.vy) * k; if (d < 24) dead = 1; } } b.x += b.vx * b.sp * dt; b.y += b.vy * b.sp * dt; G.near(b.x, b.y, b.r, e => { if (b.set.has(e.id)) return; b.set.add(e.id); b.pow = b.pow === undefined ? 1 : Math.max(.35, b.pow * .86); G.hurt(e, b.dmg * b.pow, b.vx * 160, b.vy * 160, b.k); Snd.play('slap', .06); if (b.evo) { b.hops--; b.tg = null; } }); if (b.t > 6) dead = 1; }
    else if (b.k === 'kora') { b.a += dt * 11; b.x += b.vx * dt; b.y += b.vy * dt; const v = G.view; if (b.x < v.x - v.w / 2 && b.vx < 0 || b.x > v.x + v.w / 2 && b.vx > 0) b.vx *= -1; if (b.y < Math.max(0, v.y - v.h / 2) && b.vy < 0 || b.y > Math.min(Y1 + 10, v.y + v.h / 2) && b.vy > 0) b.vy *= -1; G.near(b.x, b.y, b.r, (e, dx, dy) => { if (e.id === b.last) return; b.last = e.id; b.b--; if (b.boom) G.boom(b.x, b.y, b.boom, b.dmg * .5, b.k, '#ff8f4a', 90); G.hurt(e, b.dmg, b.vx * .4, b.vy * .4, b.k); Snd.play('slap', .07); const n = G.closest(b.x, b.y, 330, new Set([e.id])); const a = n ? Math.atan2(n.y - n.mid - b.y, n.x - b.x) : rnd(TAU); b.vx = Math.cos(a) * 470; b.vy = Math.sin(a) * 470; return false; }); if (b.b <= 0 || b.t > 6) { dead = 1; for (let q = 0; q < 5; q++) G.puff(b.x, b.y, '#f3ead6', 110, 3); } }
    else if (b.k === 'sawarikh') { if (b.t > 0) { const k = b.t / b.l; b.x = b.sx + (b.tx - b.sx) * k; b.y = b.sy + (b.ty - b.sy) * k - Math.sin(k * Math.PI) * 130; if (Math.random() < .8) G.puff(b.x, b.y, b.c, 26, 3, .3); if (k >= 1) { G.boom(b.tx, b.ty, b.R, b.dmg, b.k, b.c); Snd.play('boom', .09); dead = 1; } } }
    if (dead) { G.pr[i] = G.pr[G.pr.length - 1]; G.pr.pop(); }
  }
  for (let i = G.eb.length - 1; i >= 0; i--) { const b = G.eb[i]; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; let dead = b.t > b.l; if (Math.abs(b.x - p.x) < b.r + 11 && Math.abs(b.y - p.y + 28) < b.r + 24) { G.ouch(b.dmg, b.x, b.y); dead = 1; } if (dead) { G.eb[i] = G.eb[G.eb.length - 1]; G.eb.pop(); } }
  for (let i = G.zones.length - 1; i >= 0; i--) { const z = G.zones[i]; z.t += dt; const d = Math.hypot(p.x - z.x, (p.y - z.y) * 1.35);
    if (z.k === 'pool') { if (d < z.r) { p.slowT = .2; z.tick = (z.tick || 0) - dt; if (z.tick <= 0) { z.tick = .5; G.ouch(z.dmg, z.x, z.y); } } if (z.t > z.l) G.zones.splice(i, 1); }
    else if (z.t > z.l) { G.zones.splice(i, 1); if (d < z.r + 8) G.ouch(z.dmg, z.x, z.y); G.shake = Math.max(G.shake, z.k === 'slam' ? 12 : 6); Snd.play('boom', .07); G.fx.push({ k: z.k === 'bolt' ? 'bolt' : 'boom', x: z.x, y: z.y, r: z.r, t: 0, l: .36, c: z.c }); for (let q = 0; q < 10; q++) G.puff(z.x, z.y, z.c, 230, 5); if (z.after) G.zones.push({ k: 'pool', x: z.x, y: z.y, r: z.r * .92, t: 0, l: 3.4, dmg: 6 }); } }
};

/* ---------- enemies ---------- */
G.shootAt = (e, a, v, dmg, c = 'red', r = 8, l = 6) => { if (G.eb.length < 220) G.eb.push({ x: e.x, y: e.y - e.mid * 1.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r, dmg, t: 0, l, c }); };
G.enemies = dt => {
  const p = G.p, v = G.view, far = Math.max(v.w, v.h) * .5 + 260;
  for (const e of G.en) {
    e.an += dt * (e.spd / 62) * (e.d.boss ? 1 : 1.5); if (e.hit > 0) e.hit -= dt; if (e.grow !== undefined && e.grow < 1) e.grow = Math.min(1, e.grow + dt * 2);
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; let mx = 0, my = 0;
    if (e.stun > 0) e.stun -= dt;
    else if (e.line) { mx = e.vx; my = e.vy; if (Math.abs(e.x - p.x) > far + 420 || Math.abs(e.y - p.y) > far + 420) e.gone = 1; }
    else if (e.k === 'zaffa') { mx = e.vx; if ((e.x - v.x) * Math.sign(e.vx) > v.w / 2 + 160) e.gone = 1; }
    else if (e.d.boss) { [mx, my] = G.bossAI(e, dt, dx, dy, d); }
    else {
      let s = e.spd; if (e.d.charge) { e.cd -= dt; if (e.ph === 0 && d < 330 && e.cd < 0) { e.ph = 1; e.st = .75; Snd.play('horn', .3); e.ax = dx / d; e.ay = dy / d; if (Math.random() < .3) G.speak(e, pick(SAY.tuktuk), 1.2); } if (e.ph === 1) { e.st -= dt; s = 0; e.shk = 1; if (e.st <= 0) { e.ph = 2; e.st = .85; e.shk = 0; } } if (e.ph === 2) { e.st -= dt; mx = e.ax * 430; my = e.ay * 430; s = -1; if (Math.random() < .5) G.puff(e.x - e.ax * 30, e.y - 6, '#b9b3c8', 40, 4, .4); if (e.st <= 0) { e.ph = 0; e.cd = 2.6; } } }
      if (e.d.shoot) { e.cd -= dt; if (e.ph === 1) { s = 0; e.st -= dt; if (e.st <= 0) { e.ph = 0; e.cd = 3.1; G.shootAt(e, Math.atan2(dy - 20, dx), 185, e.dmg, 'blue', 8); } } else { if (d < 210) s = -e.spd * .6; else if (d < 270) s = 0; if (e.cd < 0 && d < 420) { e.ph = 1; e.st = .55; } } }
      if (s !== -1) { mx = dx / d * s; my = dy / d * s; }
    }
    if (Math.abs(mx) > 4) e.f = mx < 0 ? -1 : 1; else if (!e.line) e.f = dx < 0 ? -1 : 1;
    // shove neighbours apart
    if (!e.line && e.k !== 'zaffa' && !e.d.boss) { const a = grid.get(key(e.x, e.y)); if (a) { let n = 0; for (let i = 0; i < a.length && n < 6; i++) { const o = a[i]; if (o === e || o.line) continue; const ox = e.x - o.x, oy = e.y - o.y, q = e.r + o.r, dd = ox * ox + oy * oy; if (dd < q * q && dd > .01) { const l = Math.sqrt(dd), f = (q - l) / q * 90 * (o.w > e.w ? 1.4 : .8); mx += ox / l * f; my += oy / l * f; n++; } } } }
    e.x += (mx + e.kx) * dt; e.y += (my + e.ky) * dt; const fr = Math.pow(.002, dt); e.kx *= fr; e.ky *= fr;
    if (!e.fl && !e.air) e.y = clamp(e.y, Y0, Y1 + 30); else if (e.d.boss) e.y = clamp(e.y, Y0 + 20, Y1 + 20);
    if (!e.line && e.k !== 'zaffa' && (Math.abs(dx) > v.w / 2 + 240 || Math.abs(dy) > v.h / 2 + 260)) { if (e.d.boss) { if (d > far + 200) { e.x = p.x + Math.sign(-dx) * (v.w / 2 + 40); } } else [e.x, e.y] = G.edge(); }
    if (!e.air && e.stun <= 0 && Math.abs(dx) < e.r + 9 && Math.abs(dy) < e.r * .75 + 9) { if (p.dash <= 0) G.ouch(e.dmg, e.x, e.y); }
    if (Math.random() < dt * .012 && SAY[e.k] && d < 380 && !e.d.boss) G.speak(e, pick(SAY[e.k]), 2);
  }
  for (let i = G.en.length - 1; i >= 0; i--) if (G.en[i].hp <= 0 || G.en[i].gone) { G.en[i] = G.en[G.en.length - 1]; G.en.pop(); }
};
G.bossAI = (e, dt, dx, dy, d) => {
  const p = G.p, low = e.hp < e.max * .5, sp = e.spd * (low ? 1.2 : 1), to = s => [dx / d * s, dy / d * s]; e.cd -= dt; e.st -= dt;
  if (e.k === 'abuRegl') {
    if (e.ph === 0) { if (e.cd < 0) { e.ph = 1; e.st = .8; e.hops = low ? 3 : 1; e.tx = p.x; e.ty = p.y; G.zones.push({ k: 'slam', x: e.tx, y: e.ty, r: 108, t: 0, l: 1.3, dmg: 22, c: '#ff5b70' }); Snd.play('warn', .3); } return to(sp); }
    if (e.ph === 1) { if (e.st <= 0) { e.ph = 2; e.st = .5; e.air = 1; e.sx = e.x; e.sy = e.y; Snd.play('dash'); } return [0, 0]; }
    if (e.ph === 2) { const k = clamp(1 - e.st / .5, 0, 1); e.x = e.sx + (e.tx - e.sx) * k; e.y = e.sy + (e.ty - e.sy) * k; e.z = Math.sin(k * Math.PI) * 170; if (e.st <= 0) { e.air = 0; e.z = 0; if (--e.hops > 0) { e.ph = 1; e.st = .45; e.tx = p.x + (Math.random() - .5) * 40; e.ty = p.y; G.zones.push({ k: 'slam', x: e.tx, y: e.ty, r: 108, t: 0, l: .95, dmg: 22, c: '#ff5b70' }); } else { e.ph = 0; e.cd = low ? 2.6 : 3.4; } } return [0, 0]; }
  }
  if (e.k === 'ghoula') {
    if (e.ph === 0) { if (e.cd < 0) { e.ph = 1; e.st = .5; } return to(sp); }
    if (e.st <= 0) { e.ph = 0; e.cd = low ? 2.1 : 3; e.c2 = (e.c2 || 0) + 1; const n = low ? 4 : 2; for (let i = 0; i < n; i++) { const x = p.x + (i ? rnd(-170, 170) : p.mx * .5), y = clamp(p.y + (i ? rnd(-130, 130) : p.my * .5), Y0, Y1); G.zones.push({ k: 'pot', x, y, r: 72, t: 0, l: .95 + i * .13, dmg: 17, c: '#8fd84f', after: 1, sx: e.x, sy: e.y - 110 }); } Snd.play('throw'); if (e.c2 % 3 === 0) { for (let i = 0; i < 7; i++) G.spawn('ghost2', e.x + Math.cos(i / 7 * TAU) * 90, clamp(e.y + Math.sin(i / 7 * TAU) * 70, Y0, Y1), { grow: 0 }); G.speak(e, pick(SAY.ghoula), 2); } } return [0, 0];
  }
  if (e.k === 'naddaha') {
    e.b2 = (e.b2 ?? 1.6) - dt; if (e.b2 < 0) { e.b2 = low ? 1.5 : 2.1; const n = low ? 16 : 12, a0 = rnd(TAU); for (let i = 0; i < n; i++) G.shootAt(e, a0 + i / n * TAU, 125, e.dmg * .8, 'pink', 9, 7); }
    if (e.ph === 0) { if (e.cd < 0) { e.ph = 1; e.st = 2.3; Snd.play('song'); G.speak(e, pick(SAY.naddaha), 2.2); } return d > 170 ? to(sp) : [0, 0]; }
    p.pull = { x: dx / d * -1, y: dy / d * -1, s: 104 + (low ? 26 : 0), e }; if (e.st <= 0) { e.ph = 0; e.cd = low ? 3 : 4.4; p.pull = null; } return [0, 0];
  }
  if (e.k === 'mared') {
    if (e.ph === 0) { if (e.cd < 0) { e.mv = ((e.mv ?? -1) + 1) % 4; e.ph = 1; e.st = [2.6, 1.8, 1, 1.4][e.mv]; e.n = 0; if (e.mv === 2) { G.fx.push({ k: 'boom', x: e.x, y: e.y - 60, r: 130, t: 0, l: .4, c: '#ff8f4a' }); const s = Math.random() < .5 ? -1 : 1; e.x = p.x + s * 240; e.y = clamp(p.y + rnd(-60, 60), Y0 + 40, Y1); G.fx.push({ k: 'boom', x: e.x, y: e.y - 60, r: 130, t: 0, l: .4, c: '#ff8f4a' }); Snd.play('boom'); } if (e.mv === 3) { G.zaffa = { t: .3, n: 4, dir: Math.random() < .5 ? 1 : -1, y: clamp(p.y, 200, 1120) }; Snd.play('zaffa'); } } return d > 120 ? to(sp) : [0, 0]; }
    e.tk = (e.tk || 0) - dt; if (e.mv === 0 && e.tk < 0) { e.tk = .13; e.n++; const arms = low ? 4 : 3; for (let i = 0; i < arms; i++) G.shootAt(e, e.n * .24 + i / arms * TAU, 150, e.dmg * .7, 'fire', 9, 6); }
    if (e.mv === 1 && e.tk < 0) { e.tk = low ? .17 : .25; e.n++; G.zones.push({ k: 'bolt', x: p.x + p.mx * .35 + (e.n % 2 ? 0 : rnd(-140, 140)), y: clamp(p.y + p.my * .35 + (e.n % 2 ? 0 : rnd(-110, 110)), Y0, Y1), r: 58, t: 0, l: .8, dmg: 20, c: '#ffe14d' }); }
    if (e.mv === 2 && e.n === 0 && e.st < .5) { e.n = 1; const k = low ? 22 : 16; for (let i = 0; i < k; i++) G.shootAt(e, i / k * TAU, 175, e.dmg * .7, 'fire', 9, 5); Snd.play('boom'); }
    if (e.st <= 0) { e.ph = 0; e.cd = low ? .9 : 1.5; } return [0, 0];
  }
  return to(sp);
};

/* ---------- one step ---------- */
G.dashNow = () => { const p = G.p; if (G.state !== 'play' || !p || p.dcd > 0 || G.over) return; p.dash = .19; p.dcd = 2.1; p.inv = Math.max(p.inv, .3); Snd.play('dash'); G.near(p.x, p.y, 74, (e, dx, dy) => { const d = Math.hypot(dx, dy) || 1; e.kx += dx / d * 330 / e.w; e.ky += dy / d * 330 / e.w; }); };
G.step = dt => {
  const p = G.p; if (G.hitstop > 0) { G.hitstop -= dt; return; }
  if (G.over) { G.over += dt; if (G.won) { G.t = RUN; for (const e of G.en) { if (Math.random() < dt * 4) { e.hp = 0; G.corpse.push({ e, t: 0 }); for (let i = 0; i < 8; i++) G.puff(e.x, e.y - e.mid, '#ffd27a', 130, 5, .8); G.kills++; } else { e.x -= Math.sign(p.x - e.x) * 90 * dt; } } G.en = G.en.filter(e => e.hp > 0); } G.fxStep(dt); if (G.over > (G.won ? 4.2 : 1.7) && G.state === 'play') { G.state = 'over'; G.onOver(); } return; }
  G.t += dt; Snd.heat = G.t / RUN;
  if (G.t >= RUN) { G.won = true; G.over = .001; G.eb.length = G.zones.length = 0; G.boss = null; Snd.boss = 0; Snd.play('win'); G.flash = 1; G.coins += 150 + G.night * 60; G.banner('طلع النهار!', 'العفاريت خلصت', 'gold'); return; }
  // hero
  let ix = G.input.x, iy = G.input.y; const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; } p.moving = m > .12; if (p.moving) { p.dx = ix / Math.max(m > 1 ? 1 : m, .001); p.dy = iy / Math.max(m > 1 ? 1 : m, .001); if (Math.abs(ix) > .15) p.face = ix < 0 ? -1 : 1; }
  p.slowT = Math.max(0, (p.slowT || 0) - dt); const sp = G.s.spd * (p.slowT > 0 ? .62 : 1), ox = p.x, oy = p.y; let vx = ix * sp, vy = iy * sp * .94;
  if (p.dash > 0) { p.dash -= dt; const l = Math.hypot(p.dx, p.dy) || 1; vx = p.dx / l * 690; vy = p.dy / l * 650; p.trail.push({ x: p.x, y: p.y, t: 0, f: p.face, i: (p.anim * 8 | 0) % 8 }); }
  if (p.pull) { vx += p.pull.x * p.pull.s; vy += p.pull.y * p.pull.s; if (!G.boss) p.pull = null; }
  p.x += vx * dt; p.y += vy * dt; if (p.dash <= 0) World.push(p, p.r); p.y = clamp(p.y, Y0, Y1); p.mx = (p.x - ox) / dt; p.my = (p.y - oy) / dt; p.anim += p.moving ? dt * sp / 98 : dt * .5; p.dcd = Math.max(0, p.dcd - dt); p.inv = Math.max(0, p.inv - dt); for (let i = p.trail.length - 1; i >= 0; i--) if ((p.trail[i].t += dt) > .28) p.trail.splice(i, 1);
  p.hp = Math.min(G.s.hp, p.hp + G.s.regen * dt); G.power = Math.max(0, G.power - dt);
  // waves
  while (WAVES[G.wave + 1] && WAVES[G.wave + 1][0] <= G.t) G.wave++; const w = WAVES[G.wave], area = clamp(G.view.w * G.view.h / 700000, .75, 1.15), cap = w[1] * area * (1 + G.night * .1) * (G.view.w < 720 ? .86 : 1);
  G.spawnT -= dt; if (G.spawnT <= 0 && G.en.length < Math.min(cap, 230)) { G.spawnT = clamp(.62 - G.t / 1100, .12, .62) * (G.en.length < cap * .5 ? .5 : 1); const n = 1 + (G.t / 150 | 0); for (let i = 0; i < n; i++) { let s = 0; for (const k in w[2]) s += w[2][k]; s *= Math.random(); let kk = 'ghost'; for (const k in w[2]) { kk = k; if ((s -= w[2][k]) <= 0) break; } const [x, y] = G.edge(); if (kk === 'bat') { const a = Math.atan2(p.y - y, p.x - x); G.spawn('bat', x, y, { vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, line: 1 }); } else G.spawn(kk, x, y); } }
  while (EVENTS[G.ev] && EVENTS[G.ev][0] <= G.t) G.runEvent(EVENTS[G.ev++]);
  if (G.zaffa) { const z = G.zaffa; z.t += dt; if (z.t > 1.5 + z.n * .2) { const v = G.view; const lane = [-64, 64, 0][z.n % 3]; G.spawn('zaffa', v.x - z.dir * (v.w / 2 + 110), clamp(z.y + lane, 150, 1160), { vx: z.dir * 345, hp: 46 * G.hpMul() }); z.n++; if (z.n % 5 === 0) Snd.play('zaffa'); if (z.n > 17) G.zaffa = null; } }
  G.rehash(); G.fire(dt); G.shots(dt); G.enemies(dt); G.pickups(dt); G.fxStep(dt);
  if (G.state === 'play' && G.pending > 0 && !G.over) { G.pending--; G.state = 'level'; Snd.play('level'); G.onLevel(); }
};
G.pickups = dt => {
  const p = G.p, R = G.s.mag;
  for (let i = G.gems.length - 1; i >= 0; i--) { const g = G.gems[i]; g.t += dt; if (!g.got) { g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= .9; g.vy *= .9; } const dx = p.x - g.x, dy = p.y - 22 - g.y, d = Math.hypot(dx, dy); if (!g.got && d < R) { g.got = 1; g.sp = -140; } if (g.got) { g.sp = Math.min(900, g.sp + 1500 * dt); g.x += dx / d * g.sp * dt; g.y += dy / d * g.sp * dt; if (d < 20) { G.gems[i] = G.gems[G.gems.length - 1]; G.gems.pop(); G.xp += g.v; Snd.play('gem', .03); while (G.xp >= G.need) { G.xp -= G.need; G.lvl++; G.need = xpNeed(G.lvl); G.pending++; } } } }
  for (let i = G.items.length - 1; i >= 0; i--) { const o = G.items[i]; o.t += dt; const dx = p.x - o.x, dy = p.y - 10 - o.y, d = Math.hypot(dx, dy); if (o.k === 'coin' && d < R * 1.2) { o.x += dx / d * 330 * dt; o.y += dy / d * 330 * dt; } if (d < 30) { G.items.splice(i, 1); if (o.k === 'coin') { G.coins += Math.round(o.v * (1 + G.s.luck * .15)); Snd.play('coin', .04); } if (o.k === 'foul') { G.heal(30); Snd.play('level'); G.speak(p, pick(['الله على الفول', 'صحة وعافية']), 1.6); } if (o.k === 'maghnatis') { for (const g of G.gems) { g.got = 1; g.sp = 100; } Snd.play('evo'); G.banner('مغناطيس!', '', 'gold'); } if (o.k === 'sekkina') { G.power = 11; G.flash = 1; G.shake = 12; Snd.play('power'); G.banner('ولّعت الشارع!', '', 'gold'); const v = G.view; for (const e of G.en) if (Math.abs(e.x - v.x) < v.w / 2 + 60 && Math.abs(e.y - v.y) < v.h / 2 + 80) G.hurt(e, (e.d.boss ? 260 : 400) * (1 + G.t / 200), 0, 0, 'sekkina'); } if (o.k === 'chest') { G.state = 'chest'; Snd.play('chest'); G.onChest(); } } }
};
G.openChest = () => { // returns what was in the bag
  const q = Math.random(), n = q < .05 + G.s.luck * .01 ? 5 : q < .25 + G.s.luck * .03 ? 3 : 1, out = []; for (let i = 0; i < n; i++) { const ev = Object.keys(G.W).find(G.canEvo); if (ev) { G.addWeapon(ev); out.push({ t: 'w', k: ev, evo: 1 }); continue; } const c = [...Object.keys(G.W).filter(k => G.W[k] < MAXW).map(k => ({ t: 'w', k })), ...Object.keys(G.P).filter(k => G.P[k] < MAXP).map(k => ({ t: 'p', k }))]; if (!c.length) { G.coins += 30; out.push({ t: 'coins', v: 30 }); continue; } const o = pick(c); G.take(o); out.push({ ...o, l: o.t === 'w' ? G.W[o.k] : G.P[o.k] }); } G.coins += 10; return out;
};
G.fxStep = dt => {
  for (const [a, f] of [[G.parts, q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .94; q.vy = q.vy * .94 + 60 * dt; return q.t > q.l; }], [G.txt, q => (q.t += dt) > .7], [G.corpse, q => (q.t += dt) > .28], [G.fx, q => (q.t += dt) > q.l], [G.say, q => (q.t -= dt) <= 0 || (q.e.hp !== undefined && q.e.hp <= 0)]]) for (let i = a.length - 1; i >= 0; i--) if (f(a[i])) { a[i] = a[a.length - 1]; a.pop(); }
  G.shake = Math.max(0, G.shake - dt * 34); G.flash = Math.max(0, G.flash - dt * 1.6); G.hurtFx = Math.max(0, G.hurtFx - dt * 2.6);
};
