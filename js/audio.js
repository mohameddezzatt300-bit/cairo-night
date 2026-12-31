/* ليلة في القاهرة — all sound is synthesised: a maqsoum tabla, bass and a Hijaz lead, plus effects. */
const Snd = {
  ctx: null, music: true, sfx: true, heat: 0, boss: 0, playing: false, last: {},
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const A = window.AudioContext || window.webkitAudioContext; const c = this.ctx = new A();
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(c.destination);
      this.mg = c.createGain(); this.mg.gain.value = this.music ? .4 : 0; this.mg.connect(comp);
      this.sg = c.createGain(); this.sg.gain.value = this.sfx ? 1.9 : 0; this.sg.connect(comp);
      const d = c.createDelay(.6), f = c.createGain(), lp = c.createBiquadFilter(); d.delayTime.value = .27; f.gain.value = .32; lp.type = 'lowpass'; lp.frequency.value = 2200; this.echo = c.createGain(); this.echo.gain.value = .4; this.echo.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(this.mg);
      const n = c.createBuffer(1, c.sampleRate, c.sampleRate), q = n.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; this.noise = n;
      c.resume?.().catch(() => {});
    } catch (e) { this.ctx = null; }
  },
  set(k, v) { this[k] = v; if (!this.ctx) return; (k === 'music' ? this.mg : this.sg).gain.setTargetAtTime(v ? (k === 'music' ? .4 : 1.9) : 0, this.ctx.currentTime, .05); },
  tone(o) { // f, f2, d, type, v, t, to
    const c = this.ctx, t = o.t || c.currentTime, s = c.createOscillator(), g = c.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v ?? .3, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0008, t + o.d); s.connect(g); g.connect(o.to || this.sg); if (o.echo) g.connect(this.echo);
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 6; lg.gain.value = o.f * .012; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + o.d); }
    s.start(t); s.stop(t + o.d + .02);
  },
  hiss(o) { const c = this.ctx, t = o.t || c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = o.ft || 'bandpass'; f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d); f.Q.value = o.q || 1; g.gain.setValueAtTime(o.v ?? .3, t); g.gain.exponentialRampToValueAtTime(.0008, t + o.d); s.connect(f); f.connect(g); g.connect(o.to || this.sg); s.start(t, Math.random() * .7); s.stop(t + o.d + .02); },
  play(n, gap = .05) {
    if (!this.ctx || !this.sfx) return; const now = this.ctx.currentTime; if (now - (this.last[n] ?? -9) < gap) return; this.last[n] = now; const T = o => this.tone(o), H = o => this.hiss(o), r = .94 + Math.random() * .12;
    switch (n) {
      case 'hit': H({ f: 1700 * r, d: .05, v: .16, q: 1.4 }); T({ f: 240 * r, f2: 110, d: .06, v: .12, type: 'triangle' }); break;
      case 'slap': H({ f: 2600 * r, d: .07, v: .3, q: .8 }); T({ f: 420 * r, f2: 130, d: .07, v: .18, type: 'square' }); break;
      case 'throw': H({ f: 700, f2: 1900, d: .13, v: .09, q: 2 }); break;
      case 'pop': T({ f: 520 * r, f2: 130, d: .12, v: .13, type: 'triangle' }); H({ f: 900, d: .08, v: .07 }); break;
      case 'gem': this.gi = now - (this.gt || 0) < .5 ? Math.min(12, (this.gi || 0) + 1) : 0; this.gt = now; T({ f: 660 * Math.pow(2, this.gi / 12), f2: 990 * Math.pow(2, this.gi / 12), d: .09, v: .07 }); break;
      case 'coin': T({ f: 988, d: .07, v: .12, type: 'square' }); T({ f: 1319, d: .22, v: .12, type: 'square', t: now + .07 }); break;
      case 'level': [523, 659, 698, 988, 1047].forEach((f, i) => T({ f, d: .32, v: .16, type: 'triangle', t: now + i * .065 })); break;
      case 'evo': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { T({ f, d: .5, v: .16, type: 'sawtooth', t: now + i * .08 }); T({ f: f / 2, d: .5, v: .12, t: now + i * .08 }); }); break;
      case 'hurt': T({ f: 190, f2: 70, d: .2, v: .4, type: 'sawtooth' }); H({ f: 500, d: .12, v: .25 }); break;
      case 'boom': H({ f: 900, f2: 90, d: .4, v: .4, ft: 'lowpass' }); T({ f: 130, f2: 38, d: .34, v: .4 }); break;
      case 'horn': for (const f of [392, 494]) T({ f, d: .26, v: .13, type: 'sawtooth', a: .02 }); break;
      case 'zaffa': [0, .17, .34, .43, .52, .72].forEach(d => { for (const f of [466, 587]) T({ f, d: .11, v: .11, type: 'sawtooth', t: now + d, a: .01 }); }); break;
      case 'meow': T({ f: 620 * r, f2: 940 * r, d: .12, v: .06, type: 'triangle' }); H({ f: 3400, d: .06, v: .12 }); break;
      case 'dash': H({ f: 400, f2: 2400, d: .2, v: .2, q: 1.2 }); break;
      case 'warn': [0, .22, .44].forEach(d => T({ f: 185, d: .16, v: .22, type: 'square', t: now + d })); break;
      case 'boss': T({ f: 72, f2: 44, d: 1.6, v: .5, type: 'sawtooth' }); H({ f: 200, f2: 60, d: 1.4, v: .5, ft: 'lowpass' }); T({ f: 311, f2: 293, d: 1.2, v: .1, type: 'sawtooth', vib: 1 }); break;
      case 'power': T({ f: 60, f2: 720, d: .5, v: .24, type: 'sawtooth' }); H({ f: 3000, f2: 200, d: .8, v: .35, t: now + .35, ft: 'lowpass' }); break;
      case 'click': T({ f: 720, f2: 480, d: .06, v: .13, type: 'triangle' }); break;
      case 'chest': [330, 415, 494, 659, 831, 988].forEach((f, i) => T({ f, d: .16, v: .14, type: 'square', t: now + i * .1 })); break;
      case 'lose': [392, 370, 311, 294, 196].forEach((f, i) => T({ f, d: .5, v: .2, type: 'triangle', t: now + i * .24, vib: 1 })); break;
      case 'win': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { T({ f, d: .5, v: .17, type: 'triangle', t: now + i * .15 }); T({ f: f / 2, d: .5, v: .1, type: 'sawtooth', t: now + i * .15 }); }); break;
      case 'song': [0, .5, 1, 1.5].forEach((d, i) => T({ f: [880, 932, 1109, 932][i], d: .6, v: .1, t: now + d, vib: 1, a: .12 })); break;
    }
  },
  // ---- music ----
  start() { if (!this.ctx || this.playing) return; this.playing = true; this.step = 0; this.next = this.ctx.currentTime + .1; this.tm = setInterval(() => this.sched(), 60); },
  stop() { this.playing = false; clearInterval(this.tm); },
  sched() {
    const c = this.ctx; if (!c || !this.music || c.state !== 'running') { if (c) this.next = c.currentTime + .1; return; }
    if (this.next < c.currentTime - .3) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .22) { this.beat(this.step, this.next); this.next += 60 / (this.boss ? 124 : 104 + this.heat * 12) / 4; this.step++; }
  },
  beat(s, t) {
    const M = this.mg, b = s % 16, bar = (s / 16) | 0, h = this.heat, root = [146.8, 146.8, 196, 146.8, 174.6, 146.8, 155.6, 146.8][bar % 8] / 2;
    const dum = v => { this.tone({ f: 128, f2: 52, d: .26, v, to: M, t }); this.hiss({ f: 300, d: .03, v: v * .3, to: M, t }); }, tek = v => { this.hiss({ f: 3100, d: .055, v, q: 2, to: M, t }); this.tone({ f: 880, f2: 620, d: .05, v: v * .4, type: 'triangle', to: M, t }); };
    // maqsoum: D T . T D . T .
    if (b === 0 || b === 8) dum(.85); if (b === 2 || b === 6 || b === 12) tek(.42); if (h > .15 && (b === 14 || b === 15)) tek(.16); if (h > .3 && (b === 4 || b === 10)) tek(.13);
    if (h > .22 || this.boss) { if (b % 2 === 0) this.hiss({ f: 7800, d: .03, v: .07, to: M, t, ft: 'highpass' }); if (b === 4 || b === 12) this.hiss({ f: 1500, d: .13, v: .26, to: M, t }); }
    if ([0, 3, 6, 8, 11, 14].includes(b)) this.tone({ f: root * (b === 14 ? 1.06 : b === 11 ? 1.5 : 1), d: .2, v: .34, type: this.boss ? 'sawtooth' : 'triangle', to: M, t });
    // Hijaz on D: D Eb F# G A Bb C D
    const N = [293.7, 311.1, 370, 392, 440, 466.2, 523.3, 587.3], P = [[4, -1, 3, 2, -1, 3, 2, 1, -1, 2, 1, 0, -1, -1, 0, -1], [0, -1, 1, 2, -1, 3, 2, -1, 3, 4, -1, 3, 2, 1, 0, -1], [7, -1, 6, 5, 4, -1, 5, 4, 3, -1, 4, 3, 2, 1, 2, -1], [4, 4, -1, 5, 4, 3, -1, 2, 3, 3, -1, 2, 1, -1, 0, -1]];
    const seq = bar % 8 < 2 && h < .1 ? null : P[((bar >> 1) + (bar % 2)) % 4]; if (seq && seq[b] >= 0 && (bar % 4 !== 3 || h > .35)) this.tone({ f: N[seq[b]] * (this.boss ? .5 : 1), d: .24, v: this.boss ? .15 : .1, type: 'sawtooth', to: M, t, echo: 1, vib: 1, a: .012 });
    if (this.boss && b % 4 === 2) this.tone({ f: 587.3, d: .08, v: .05, type: 'square', to: M, t });
  },
};
