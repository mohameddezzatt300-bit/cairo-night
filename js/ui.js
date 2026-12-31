/* ليلة في القاهرة — menus, HUD, input, saving and the main loop. */
{
const $ = i => document.getElementById(i), H = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const ico = (k, s) => Art.iconCanvas(k, s), touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const KEY = 'cairo-night-save-v1', fresh = () => ({ coins: 0, earned: 0, up: {}, starters: ['shebsheb'], start: 'shebsheb', rev: 0, best: 0, bestKills: 0, night: 0, wins: 0, seen: [], opt: { music: true, sfx: true, shake: !matchMedia('(prefers-reduced-motion:reduce)').matches } });
let save = fresh(), cloud = null, cloudT = 0;
const okSave = s => s && typeof s === 'object' && typeof s.earned === 'number';
const merge = s => { save = { ...fresh(), ...s, opt: { ...fresh().opt, ...(s.opt || {}) }, up: { ...(s.up || {}) } }; if (!Array.isArray(save.starters)) save.starters = ['shebsheb']; if (!STARTERS.hasOwnProperty(save.start)) save.start = 'shebsheb'; save.up = Object.fromEntries(Object.entries(save.up).filter(([k]) => SHOP[k]).map(([k, v]) => [k, clamp(v | 0, 0, SHOP[k].max)])); G.save = save; };
const store = () => { G.save = save; save.rev = (save.rev || 0) + 1; keep(); if (cloud) { clearTimeout(cloudT); cloudT = setTimeout(sync, 500); } };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (okSave(s)) merge(s); else G.save = save; } catch (e) { G.save = save; }
/* The same progress on every device. `base` is what this device and the online copy last agreed on, so what was earned on each side since then adds up instead of one side wiping the other. */
const web = !window.claude, LK = 'cairo-night-link-v1', SB = 'https://osmbdwnnhromibpedsat.supabase.co/rest/v1/cairo_night_saves?select=data', SK = 'sb_publishable_2A-WDw_5CBL5s17H44YtjA_m1xUqMDb'; /* public by design: a row opens only with its secret code */
let base = null, code = '', online = true, busy = false, again = false;
const copy = o => JSON.parse(JSON.stringify(o)), same = (a, b) => { const c = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.keys(o).sort().map(k => k === 'rev' ? 0 : [k, c(o[k])]) : o; return JSON.stringify(c(a)) === JSON.stringify(c(b)); };
const join = (b, l, r) => { b = { ...fresh(), ...b }; r = { ...fresh(), ...r }; const o = { ...r, up: { ...r.up }, opt: { ...r.opt } }; for (const k of ['coins', 'earned', 'wins']) o[k] = Math.max(0, r[k] + l[k] - b[k]); for (const k of ['best', 'bestKills', 'night']) o[k] = Math.max(l[k], r[k]); for (const k in l.up) o.up[k] = Math.max(l.up[k], r.up[k] || 0); o.starters = [...new Set([...r.starters, ...l.starters])]; if (l.start !== b.start) o.start = l.start; for (const k in l.opt) if (l.opt[k] !== (b.opt || {})[k]) o.opt[k] = l.opt[k]; return o; };
const sbase = c => { const ask = (q, o) => fetch(SB + q, { ...o, headers: { apikey: SK, 'x-cairo-code': c, 'content-type': 'application/json', Prefer: 'return=representation' }, signal: AbortSignal.timeout?.(9000) }).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }); return { get: async () => (await ask('', {}))[0]?.data, put: async (d, rev) => (await ask('&data->>rev=eq.' + rev, { method: 'PATCH', body: JSON.stringify({ data: d }) })).length > 0 }; };
const sync = async () => {
  if (!cloud) return; if (busy) { again = true; return; } busy = true;
  try { do { again = false; for (let i = 0; i < 4; i++) {
    const d = await cloud.get(), rev = d?.rev || 0, was = copy(save), ok = okSave(d); let out = was;
    if (ok && base) out = base.rev === rev ? was : join(base, was, d); else if (ok && (d.earned > was.earned || (d.earned === was.earned && rev > (was.rev || 0)))) out = copy(d);
    if (ok ? !same(out, d) : was.earned || was.best) { out.rev = rev + 1; if (!await cloud.put(out, rev)) continue; } else out.rev = rev;
    let next = out; if (!same(save, was)) { next = join(was, save, out); again = true; } /* something was bought or earned while we waited */
    base = copy(out); merge(copy(next)); keep(); if (code) try { localStorage.setItem(LK, JSON.stringify({ code, base })); } catch (e) {} applyOpt(); if (G.state === 'menu' && !$('menu').hidden) menu(); break;
  } } while (again); online = true; } catch (e) { online = false; } busy = false;
};
if (web) { try { const l = JSON.parse(localStorage.getItem(LK)); if (l && l.code) { code = l.code; base = l.base; cloud = sbase(code); sync(); } } catch (e) {} }
else (async () => { try { const [db, user] = await Promise.all([window.claude.use?.('db'), window.claude.use?.('user')]), id = db && user && await user.id(); if (!id) return; const ref = db.doc('data/users/' + id + '/progress'); cloud = { get: async () => { const s = await ref.get(); if (s.metadata?.fromCache && !s.exists) throw Error('offline'); return s.exists ? s.data() : undefined; }, put: async d => { await ref.set(d); return true; } }; sync(); } catch (e) {} })();
addEventListener('online', sync);
const applyOpt = () => { Snd.set('music', save.opt.music); Snd.set('sfx', save.opt.sfx); G.opt.shake = save.opt.shake; };

const show = (...ids) => { for (const i of ['menu', 'panel', 'level']) $(i).hidden = !ids.includes(i); const inG = G.state !== 'menu'; $('hud').hidden = !inG; $('dash').hidden = !inG || !touch || G.state !== 'play'; if (G.state !== 'play') { endJoy(); if (G.state !== 'over') $('banner').classList.remove('on'); } };
const clockText = t => { const m = Math.floor(t / RUN * 300), h = Math.floor(m / 60); return (h || 12) + ':' + String(m % 60).padStart(2, '0'); };
const mmss = t => { t = Math.max(0, Math.ceil(t)); return (t / 60 | 0) + ':' + String(t % 60).padStart(2, '0'); };

/* ---- menu ---- */
let night = null;
const menu = () => {
  G.state = 'menu'; Snd.boss = 0; Snd.heat = 0; if (night === null || night > save.night) night = save.night; const n = $('nights'); n.replaceChildren(); n.hidden = !save.night;
  for (let i = 0; i <= Math.min(save.night, NIGHTS.length - 1); i++) { const b = H('button', '', String(i + 1)); b.setAttribute('aria-pressed', i === night); b.setAttribute('aria-label', NIGHTS[i]); b.onclick = () => { night = i; Snd.play('click'); menu(); }; n.append(b); }
  $('playBtn').textContent = save.night ? NIGHTS[night] : 'انزل الشارع'; $('menuCoins').textContent = save.coins ? save.coins + ' ج' : ''; $('best').textContent = save.wins ? `شفت الفجر ${save.wins === 1 ? 'مرة' : save.wins === 2 ? 'مرتين' : save.wins + (save.wins < 11 ? ' مرات' : ' مرة')}، وأكتر ليلة وقّعت فيها ${save.bestKills} عفريت` : save.best ? `أطول ليلة ليك وصلت الساعة ${clockText(save.best)}، ووقّعت ${save.bestKills} عفريت` : ''; show('menu');
};
const begin = () => { Snd.init(); Snd.start(); Snd.play('level'); G.night = night || 0; G.fan = G.beam = null; G.start({ start: save.start }); bossK = slotK = ''; show(); if (!save.earned && !save.best) setTimeout(() => G.state === 'play' && G.banner(touch ? 'اسحب صباعك واتحرك' : 'اتحرك بالأسهم', 'الشبشب بيضرب لوحده', 'gold'), 500); else G.banner(NIGHTS[G.night], 'اصمد لحد الفجر', 'gold'); };

/* ---- panels ---- */
let onClose = null;
const panel = (title, body, close) => { $('ptitle').textContent = title; $('pbody').replaceChildren(...body); $('pbody').scrollTop = 0; onClose = close; $('pclose').hidden = !close; show('panel'); };
const shop = () => {
  const g = H('div', 'grid'); for (const k in SHOP) { const s = SHOP[k], l = save.up[k] || 0, c = shopCost(k, l), d = H('div', 'it'), tx = H('div'); tx.append(H('b', '', s.n), H('p', '', s.d)); const p = H('div', 'pips'); for (let i = 0; i < s.max; i++) p.append(H('i', i < l ? 'f' : '')); tx.append(p); const b = H('button', '', l >= s.max ? 'خلصت' : `اشتري بـ ${c} جنيه`); b.disabled = l >= s.max || save.coins < c; b.onclick = () => { if (save.coins < c) return shop(); save.coins -= c; save.up[k] = l + 1; store(); Snd.play('coin'); shop(); }; d.append(ico(s.ic, 58), tx, b); g.append(d); }
  const g2 = H('div', 'grid'); for (const k in STARTERS) { const own = save.starters.includes(k), c = STARTERS[k], w = WEAPONS[k], d = H('div', 'it' + (save.start === k ? ' on' : '')), tx = H('div'); tx.append(H('b', '', w.n), H('p', '', w.d)); const b = H('button', '', save.start === k ? 'معاك دلوقتي' : own ? 'ابدأ بيه' : `اشتري بـ ${c} جنيه`); b.disabled = save.start === k || (!own && save.coins < c); b.onclick = () => { if (!own) { if (save.coins < c) return shop(); save.coins -= c; save.starters.push(k); Snd.play('coin'); } else Snd.play('click'); save.start = k; store(); shop(); }; d.append(ico(k, 58), tx, b); g2.append(d); }
  const y = $('panel').hidden ? 0 : $('pbody').scrollTop; panel('الكشك', [H('p', 'purse', `معاك ${save.coins} جنيه`), H('h3', '', 'حاجات بتفضل معاك كل ليلة'), g, H('h3', '', 'أول سلاح في إيدك'), g2], menu); $('pbody').scrollTop = y;
};
const beasts = () => { const g = H('div', 'grid'); g.style.gridTemplateColumns = 'repeat(auto-fill,minmax(min(330px,100%),1fr))'; for (const k in ENEMIES) { const e = ENEMIES[k]; if (e.hide) continue; const s = Art.spr[k], c = mk(s.f[0].width, s.f[0].height); c.getContext('2d').drawImage(s.f[0], 0, 0); const d = H('div', 'beast' + (e.boss ? ' boss' : '')), t = H('div'); t.append(H('b', '', e.n), H('p', '', e.d)); d.append(c, t); g.append(d); } panel('عفاريت الحتة', [g], menu); };
const toggles = () => { const t = H('div', 'tog'); for (const [k, n] of [['music', 'المزيكا'], ['sfx', 'الأصوات'], ['shake', 'هزة الشاشة']]) { const b = H('button', '', `${n}: ${save.opt[k] ? 'شغالة' : 'مقفولة'}`); b.setAttribute('aria-pressed', save.opt[k]); b.onclick = () => { save.opt[k] = !save.opt[k]; applyOpt(); store(); b.textContent = `${n}: ${save.opt[k] ? 'شغالة' : 'مقفولة'}`; b.setAttribute('aria-pressed', save.opt[k]); Snd.play('click'); }; t.append(b); } return t; };
const pairs = () => { const g = H('div', 'grid'); for (const k in WEAPONS) { const w = WEAPONS[k], d = H('div', 'it'), t = H('div'); t.append(H('b', '', w.evo.n), H('p', '', `${w.n} مستوى ${MAXW} + ${PASSIVES[w.pair].n}`)); d.append(ico(k + '_e', 58), t); g.append(d); } return g; };
const linkBox = () => {
  if (code) return [H('p', '', online ? 'الجهاز ده متوصل بالكود بتاعك، وتقدمك بيتحفظ على النت.' : 'الجهاز ده متوصل بالكود بتاعك، بس النت مش شغال دلوقتي. تقدمك هيتحفظ أول ما يرجع.')];
  const f = H('form', 'code'), i = H('input'), b = H('button', '', 'وصّل'), m = H('p', 'msg'); Object.assign(i, { type: 'text', dir: 'ltr', maxLength: 20, placeholder: 'XXXX-XXXX-XXXX', autocomplete: 'off', spellcheck: false, autocapitalize: 'characters' }); i.setAttribute('aria-label', 'كود الحفظ'); m.setAttribute('role', 'status'); f.append(i, b);
  f.onsubmit = async e => { e.preventDefault(); const c = i.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length < 12) { m.textContent = 'الكود ناقص. هو 12 حرف ورقم.'; return; } b.disabled = true; m.textContent = 'بندوّر على تقدمك…'; const s = sbase(c); let d; try { d = await s.get(); } catch (x) { m.textContent = 'النت مش شغال دلوقتي. جرّب تاني كمان شوية.'; b.disabled = false; return; } if (!d) { m.textContent = 'الكود ده مش مظبوط. راجعه وجرّب تاني.'; b.disabled = false; return; } code = c; cloud = s; base = { ...fresh(), rev: -1 }; await sync(); Snd.play('coin'); if (f.isConnected) f.parentElement.replaceChildren(...linkBox()); };
  return [H('p', '', 'تقدمك بيتحفظ على الجهاز ده لوحده. لو معاك كود حفظ، اكتبه هنا وكمّل من نفس المكان على أي جهاز.'), f, m];
};
const help = () => { const k = H('div', 'keys'); for (const [a, b] of touch ? [['اسحب', 'في أي حتة على الشاشة عشان تتحرك'], ['نطة', 'زرار النطة بيعدّيك من وسطهم من غير ما تتأذي']] : [['WASD', 'أو الأسهم عشان تتحرك'], ['Space', 'نطة بتعدّيك من وسطهم من غير ما تتأذي'], ['1 - 3', 'تختار من الكروت'], ['Esc', 'توقف اللعبة']]) { const p = H('p'); p.append(Object.assign(H('kbd', '', a), { dir: 'auto' }), H('span', '', b)); k.append(p); } const l = H('p', '', 'أسلحتك بتضرب لوحدها. لمّ شرارات النور عشان تعلى مستوى وتختار حاجة جديدة، واصمد لحد الساعة 5.'); return [l, H('h3', '', 'التحكم'), k, H('h3', '', 'الصوت'), toggles(), ...(web ? [H('h3', '', 'كمّل من جهاز تاني'), Object.assign(H('div'), { id: 'link' })] : []), H('h3', '', 'تطوير الأسلحة'), H('p', '', 'وصّل السلاح لآخر مستوى ومعاه الحاجة بتاعته، وهيتحول:'), pairs()]; };
const pause = () => { if (G.state !== 'play') return; G.state = 'pause'; const go = H('button', 'go', 'كمّل'), q = H('button', '', 'روّح البيت'), r = H('div', 'end'), w = H('div', 'two'); go.onclick = resume; q.onclick = () => { finish(false); }; q.className = 'dark'; w.append(q); r.append(H('p', '', `فاضل على الفجر ${mmss(RUN - G.t)}. لو روّحت هتاخد الجنيهات اللي لمّيتها.`), go, toggles(), w, H('h3', '', 'تطوير الأسلحة'), pairs()); panel('استراحة شاي', [r], resume); setTimeout(() => go.focus(), 30); };
const resume = () => { G.state = 'play'; Snd.init(); Snd.start(); show(); };

/* ---- level up + bag ---- */
const cardFor = (o, i, fn) => {
  const c = H('button', 'card' + (o.evo ? ' evo' : '')), w = o.t === 'w' ? WEAPONS[o.k] : o.t === 'p' ? PASSIVES[o.k] : null, ic = H('div', 'ic'); let n, d, s;
  if (o.t === 'w') { const l = o.l || (G.W[o.k] || 0) + 1; n = o.evo ? w.evo.n : w.n; d = o.evo ? w.evo.d : l > 1 ? w.t[l - 1] : w.d; s = o.evo ? 'تطوير نهائي' : l > 1 ? 'مستوى ' + l : 'سلاح جديد'; ic.append(ico(o.evo ? o.k + '_e' : o.k, 78)); c.style.setProperty('--k', o.evo ? '#fff1d6' : l > 1 ? '#ffd98c' : '#9be8d8'); }
  else if (o.t === 'p') { const l = o.l || (G.P[o.k] || 0) + 1, pr = Object.keys(WEAPONS).find(k => WEAPONS[k].pair === o.k && G.W[k] && G.W[k] <= MAXW); n = w.n; d = w.d; s = l > 1 ? 'مستوى ' + l : pr ? `بيطوّر ${WEAPONS[pr].n}` : 'حاجة جديدة'; ic.append(ico(o.k, 74)); c.style.setProperty('--k', '#ffc2c9'); }
  else if (o.t === 'heal') { n = 'سندوتش فول'; d = 'بيرجعلك 40 صحة'; s = ''; ic.append(ico('foul', 74)); } else { n = 'فلوس'; d = `${o.v || 25} جنيه في جيبك`; s = ''; ic.append(ico('coin', 70)); }
  c.append(ic, H('b', '', n), H('p', '', d), H('small', '', s)); if (fn) c.onclick = fn; return c;
};
let cur = [], t0 = 0;
G.onLevel = () => { cur = G.offers(Math.random() < .12 + G.s.luck * .06 ? 4 : 3); drawLevel(); };
const drawLevel = () => {
  t0 = performance.now(); $('lvtitle').textContent = 'مستوى ' + G.lvl; const c = $('cards'); c.className = ''; c.replaceChildren(...cur.map((o, i) => cardFor(o, i, () => choose(i))));
  const a = $('lvacts'), r = H('button', '', `غيّرهم (${G.rerolls})`), s = H('button', '', 'سيبهم وخد 15 جنيه'); r.disabled = !G.rerolls; r.onclick = () => { if (!G.rerolls) return; G.rerolls--; Snd.play('click'); cur = G.offers(cur.length); drawLevel(); }; s.onclick = () => { G.coins += 15; Snd.play('coin'); done(); }; a.replaceChildren(r, s); show('level');
};
const choose = i => { if (performance.now() - t0 < 260 || !cur[i]) return; const o = cur[i]; G.take(o); Snd.play(o.evo ? 'evo' : 'click'); if (o.evo) { G.flash = .8; G.shake = 10; G.banner(WEAPONS[o.k].evo.n, 'اتطوّر!', 'gold'); } done(); };
const done = () => { cur = []; if (G.pending > 0) { G.pending--; Snd.play('level'); G.onLevel(); return; } G.state = 'play'; G.p.inv = Math.max(G.p.inv, .6); show(); };
G.onChest = () => { const got = G.openChest(), c = $('cards'); cur = []; t0 = performance.now(); $('lvtitle').textContent = got.length > 1 ? `${got.length} مفاجآت مرة واحدة` : 'شنطة المفاجآت'; c.className = got.length === 1 ? 'n1' : ''; c.replaceChildren(...got.map((o, i) => { const k = cardFor(o, i, () => bagDone()); k.style.animationDelay = i * .16 + 's'; return k; })); const b = H('button', '', 'تمام'); b.onclick = bagDone; $('lvacts').replaceChildren(b); if (got.some(o => o.evo)) Snd.play('evo'); show('level'); };
const bagDone = () => { if (performance.now() - t0 < 350) return; Snd.play('click'); done(); };

/* ---- the end ---- */
const finish = won => {
  G.state = 'over'; const s = save; s.coins += G.coins; s.earned += G.coins; s.best = Math.max(s.best, G.t); s.bestKills = Math.max(s.bestKills, G.kills); if (won) { s.wins++; if (G.night >= s.night && s.night < NIGHTS.length - 1) { s.night++; night = s.night; } } store(); Snd.boss = 0; Snd.heat = 0;
  const r = H('div', 'end'), n = H('div', 'nb'); for (const [a, b] of [[clockText(G.t), won ? 'وصلت الفجر' : 'وصلت للساعة'], [G.kills, 'عفريت وقع'], [G.lvl, 'مستواك'], [G.coins, 'جنيه كسبته']]) { const d = H('div'); d.append(H('b', '', a), H('span', '', b)); n.append(d); }
  const rows = Object.entries(G.dmgBy).filter(([k]) => WEAPONS[k]).sort((a, b) => b[1] - a[1]), mx = rows[0]?.[1] || 1, bars = H('div'); for (const [k, v] of rows) { const b = H('div', 'bar'), i = H('i'), ev = G.W[k] > MAXW, w = H('span'); i.style.width = Math.max(3, v / mx * 100) + '%'; w.append(i); b.append(ico(ev ? k + '_e' : k, 32), H('span', '', ev ? WEAPONS[k].evo.n : WEAPONS[k].n), w, H('span', '', v > 9999 ? (v / 1000 | 0) + 'K' : v | 0)); bars.append(b); }
  const go = H('button', 'go', won ? (G.night < NIGHTS.length - 1 ? NIGHTS[Math.min(night, NIGHTS.length - 1)] : 'العب تاني') : 'العب تاني'), two = H('div', 'two'), a = H('button', '', 'الكشك'), b = H('button', '', 'القايمة'); go.onclick = begin; a.onclick = () => { menu(); shop(); }; b.onclick = menu; two.append(a, b);
  const msg = won ? (G.night < NIGHTS.length - 1 ? 'الشمس طلعت والعفاريت روّحت. فتحت ليلة أصعب.' : 'خلصت أصعب ليلة. الشارع بقى بتاعك.') : G.over ? (RUN - G.t < 90 ? 'كان فاضل على الفجر أقل من دقيقة ونص.' : 'العفاريت كسبت الليلة دي بس. اصرف اللي لمّيته في الكشك وارجعلهم.') : 'روّحت بدري. الجنيهات معاك في الكشك.';
  r.append(H('p', '', msg), n, go, two); if (rows.length) r.append(H('h3', '', 'مين اللي شال الليلة'), bars); panel(won ? 'طلع النهار!' : G.over ? 'العفاريت مسكتك' : 'روّحت البيت', [r], null); go.disabled = true; setTimeout(() => { go.disabled = false; go.focus({ preventScroll: true }); }, 700);
};
G.onOver = () => finish(G.won);

/* ---- banner + HUD ---- */
G.banner = (a, b, c) => { const e = $('banner'); e.children[0].textContent = a; e.children[1].textContent = b || ''; e.style.setProperty('--c', { gold: '#f6c244', red: '#ff5b70', pink: '#ff7fb0', boss: '#ff4f5e' }[c] || '#f6c244'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
let slotK = '', bossK = '', hudT = 0;
const hud = dt => {
  if ((hudT -= dt) > 0) return; hudT = .08; $('xpbar').style.transform = `scaleX(${clamp(G.xp / G.need, 0, 1)})`; $('lvl').textContent = 'مستوى ' + G.lvl; $('clock').textContent = clockText(G.t); $('left').textContent = G.t < RUN ? 'الفجر بعد ' + mmss(RUN - G.t) : 'الفجر'; $('kills').textContent = G.kills; $('coins').textContent = G.coins; $('dash').style.setProperty('--cd', G.p.dcd / 2.1 * 100 + '%');
  const k = JSON.stringify([G.W, G.P]); if (k !== slotK) { slotK = k; for (const [id, o, m] of [['wslots', G.W, MAXW], ['pslots', G.P, MAXP]]) $(id).replaceChildren(...Object.entries(o).map(([q, l]) => { const ev = id === 'wslots' && l > MAXW, d = H('div', 'sl' + (ev ? ' ev' : '')); d.append(ico(ev ? q + '_e' : q, id === 'wslots' ? 30 : 23)); if (!ev) d.append(H('b', '', l)); return d; })); }
  const b = G.boss, id = b ? b.id + '' : ''; if (id !== bossK) { bossK = id; $('bossbar').hidden = !b; if (b) $('bossname').textContent = b.d.n; } if (b) $('bosshp').style.transform = `scaleX(${clamp(b.hp / b.max, 0, 1)})`;
};

/* ---- input ---- */
const keys = new Set(), dirs = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }; let joy = null;
const readKeys = () => { let x = 0, y = 0; for (const k of keys) { x += dirs[k][0]; y += dirs[k][1]; } if (!joy) { G.input.x = clamp(x, -1, 1); G.input.y = clamp(y, -1, 1); } };
const endJoy = () => { joy = null; $('joy').hidden = true; G.input.x = G.input.y = 0; readKeys(); };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const c = e.code; if (dirs[c]) { keys.add(c); if (G.state === 'play') e.preventDefault(); readKeys(); }
  if (G.state === 'play') { if ((c === 'Space' || c.startsWith('Shift')) && !e.repeat) { e.preventDefault(); G.dashNow(); } if (c === 'Escape' || c === 'KeyP') { e.preventDefault(); pause(); } }
  else if (G.state === 'pause') { if ((c === 'Escape' || c === 'KeyP') && !e.repeat) resume(); }
  else if (G.state === 'level' || G.state === 'chest') { const n = /^(Digit|Numpad)([1-4])$/.exec(c); if (n && G.state === 'level') choose(+n[2] - 1); const L = [...$('cards').children]; if (c === 'ArrowLeft' || c === 'ArrowDown' || c === 'ArrowRight' || c === 'ArrowUp') { e.preventDefault(); const i = L.indexOf(document.activeElement), d = c === 'ArrowLeft' || c === 'ArrowDown' ? 1 : -1; L[(i < 0 ? (d > 0 ? 0 : L.length - 1) : i + d + L.length) % L.length].focus(); } if (G.state === 'chest' && (c === 'Enter' || c === 'Space') && !e.repeat) { e.preventDefault(); bagDone(); } if (c === 'KeyR' && G.state === 'level') $('lvacts').firstChild.click(); }
  else if (c === 'Escape' && !$('panel').hidden && onClose) onClose(); else if (G.state === 'menu' && !$('menu').hidden && c === 'Enter' && document.activeElement === document.body) begin();
});
addEventListener('keyup', e => { keys.delete(e.code); readKeys(); }); addEventListener('blur', () => { keys.clear(); readKeys(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Snd.ctx?.suspend?.(); } else { Snd.ctx?.resume?.(); sync(); } });
const cv = $('game'); cv.addEventListener('pointerdown', e => { if (G.state !== 'play') return; Snd.init(); if (joy) { if (touch) G.dashNow(); return; } joy = { id: e.pointerId, x: e.clientX, y: e.clientY }; const j = $('joy'); j.hidden = false; j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.firstElementChild.style.transform = ''; try { cv.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
cv.addEventListener('pointermove', e => { if (!joy || e.pointerId !== joy.id) return; let dx = e.clientX - joy.x, dy = e.clientY - joy.y, d = Math.hypot(dx, dy), m = 50; if (d > m) { const o = d - m; joy.x += dx / d * o; joy.y += dy / d * o; $('joy').style.left = joy.x + 'px'; $('joy').style.top = joy.y + 'px'; dx = dx / d * m; dy = dy / d * m; d = m; } $('joy').firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; const k = d < 7 ? 0 : 1; G.input.x = k * dx / (d || 1); G.input.y = k * dy / (d || 1); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (joy && e.pointerId === joy.id) endJoy(); });
$('dash').addEventListener('pointerdown', e => { e.preventDefault(); G.dashNow(); }); $('pauseBtn').onclick = pause; $('playBtn').onclick = begin; $('shopBtn').onclick = () => { Snd.init(); Snd.play('click'); shop(); }; $('bookBtn').onclick = () => { Snd.init(); Snd.play('click'); beasts(); }; $('setBtn').onclick = () => { Snd.init(); Snd.play('click'); panel('إزاي ألعب', help(), menu); $('link')?.replaceChildren(...linkBox()); }; $('pclose').onclick = () => { Snd.play('click'); onClose && onClose(); };
document.addEventListener('contextmenu', e => { if (!e.target.closest?.('input')) e.preventDefault(); }); document.addEventListener('touchmove', e => { if (G.state === 'play') e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault());

/* ---- khayamiya strip ---- */
const strip = () => { const S = 3, w = 48, h = 24, c = mk(w * S, h * S), g = c.getContext('2d'); g.scale(S, S); g.fillStyle = '#0f7c7c'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1030'; g.fillRect(0, h - 3, w, 3); g.fillStyle = '#f6c244'; g.fillRect(0, h - 5.4, w, 2.4); for (const x of [0, 24, 48]) { const r = x === 24; g.save(); g.translate(x, 9.4); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); pf(g, 'M0 0 Q3.2 -4 0 -8.6 Q-3.2 -4 0 0Z', r ? '#fff1d6' : '#d8304a'); } el(g, 0, 0, 2.8, 2.8, r ? '#d8304a' : '#f6c244'); g.restore(); } for (const x of [12, 36]) pf(g, `M${x} 3 l4.4 6.4 l-4.4 6.4 l-4.4 -6.4Z`, '#f6c244'); for (const x of [12, 36]) pf(g, `M${x} 6 l2.4 3.4 l-2.4 3.4 l-2.4 -3.4Z`, '#d8304a'); document.documentElement.style.setProperty('--kh', `url(${c.toDataURL()})`); };

/* ---- loop ---- */
let last = 0, slow = 0; const loop = now => {
  requestAnimationFrame(loop); let dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (G.manual) return;
  if (G.state === 'menu') { R.poster(dt); return; } if (G.state === 'play') { const n = dt > .025 ? 2 : 1; for (let i = 0; i < n && G.state === 'play'; i++) G.step(dt / n); if (G.state !== 'menu') { R.camera(dt); } if (dt > .029) slow++; else slow = Math.max(0, slow - .5); if (slow > 70 && R.q > .55) { R.q -= .15; slow = 0; R.size(); } }
  R.frame(G.state === 'play' ? dt : 0); hud(dt);
};
const boot = async () => {
  if ([typeof World, typeof G, typeof R, typeof Snd, typeof WEAPONS].includes('undefined')) { $('load').firstElementChild.textContent = 'النت قطع واحنا بنجهز الشارع. اقفل الصفحة وافتحها تاني.'; return; }
  R.cv = cv; R.g = cv.getContext('2d', { alpha: false }); R.size(); addEventListener('resize', () => { R.size(); if (G.state !== 'menu' && G.p) R.camera(1); });
  try { await Promise.race([Promise.all(['40px Rakkas', '40px Lalezar', '700 20px "Baloo Bhaijaan 2"'].map(f => document.fonts.load(f, 'قاهرة 12'))), new Promise(r => setTimeout(r, 4000))]); } catch (e) {}
  await new Promise(r => setTimeout(r, 20)); Art.buildSprites(); World.build(); strip(); applyOpt(); menu(); const l = $('load'); l.style.opacity = 0; setTimeout(() => l.remove(), 420); requestAnimationFrame(loop);
};
const h = window.claude?.hot; h?.snapshot?.(() => ({ run: G.snapshot() }));
const go = async d => { await boot(); if (typeof World !== 'undefined' && d && d.run && typeof d.run.t === 'number') { G.night = d.run.night || 0; G.start({ resume: d.run }); pause(); } };
if (h?.ready) h.ready(go); else go(h?.data);
}
