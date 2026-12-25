// ===== Suara: mesin, klakson, dan efek disintesis; suara orang ada di suara.js =====
const snd = {
  on: true, ctx: null,
  start() {
    if (this.ctx) { this.ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.ctx = new A();
    this.out = c.createGain(); this.out.gain.value = .5; this.out.connect(c.destination); this.mes = c.createGain(); this.mes.connect(c.destination); this.siapMusik();
    const g = this.eg = c.createGain(), f = this.ef = c.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 300; f.connect(g).connect(this.mes);
    this.eo = ['sawtooth', 'square'].map((t, i) => { const o = c.createOscillator(); o.type = t; o.detune.value = i * 14; o.connect(f); o.start(); return o; });
    this.sg = c.createGain(); this.sg.gain.value = 0; this.so = c.createOscillator(); this.so.type = 'triangle'; this.so.connect(this.sg).connect(this.out); this.so.start();
    const b = this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.kg = c.createGain(); this.kg.gain.value = 0; const n = c.createBufferSource(), bp = c.createBiquadFilter(); n.buffer = b; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 4; n.connect(bp).connect(this.kg).connect(this.out); n.start();
  },
  tone(f, d = .15, type = 'square', v = .15, at = 0, to) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.setValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + .02); },
  noise(d = .2, v = .3, fr = 900, at = 0) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, n = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); n.buffer = this.nb; f.type = 'lowpass'; f.frequency.value = fr; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(f).connect(g).connect(this.out); n.start(t, Math.random() * .5, d); },
  horn(tel) { if (tel) [659, 784, 880, 784, 659, 784, 1047, 880].forEach((f, i) => { this.tone(f, .15, 'sawtooth', .1, i * .14); this.tone(f * 1.25, .15, 'square', .05, i * .14); }); else for (const f of [392, 494]) this.tone(f, .32, 'square', .12); },
  coin() { this.tone(988, .07, 'square', .08); this.tone(1319, .2, 'square', .08, .07); },
  crash(v) { this.noise(.35, clamp(v / 14, .1, .7), 1400); this.tone(90, .2, 'triangle', .3, 0, 40); },
  whistle() { for (let i = 0; i < 8; i++) this.tone(i % 2 ? 2300 : 2150, .05, 'square', .05, i * .045); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, .18, 'square', .1, i * .13)); }, lose() { [392, 349, 311, 262].forEach((f, i) => this.tone(f, .25, 'triangle', .18, i * .2)); },
  beep(hi) { this.tone(hi ? 1047 : 523, hi ? .5 : .15, 'square', .13); }, click() { this.tone(660, .04, 'square', .05); },
  tick(e) {   // dipanggil tiap frame
    if (!this.ctx) return; const t = this.ctx.currentTime, on = this.on ? 1 : 0; this.out.gain.setTargetAtTime(on * .62 * opsi.vEfek, t, .05); this.mes.gain.setTargetAtTime(on * .9 * opsi.vMesin, t, .05);
    const r = Math.abs(e.f) / e.max, gear = e.f > 0 ? (r * 3.4) % 1 : r, hz = 46 + gear * 46 + r * 38; this.eo.forEach((o, i) => o.frequency.setTargetAtTime(hz * (i ? .5 : 1), t, .04)); this.ef.frequency.setTargetAtTime(220 + r * 700 + (e.brong ? 700 : 0) * (e.thr ? 1 : .3), t, .05); this.eg.gain.setTargetAtTime(e.run ? (.09 + (e.thr ? .06 : 0)) * (e.brong ? 1.7 : 1) : 0, t, .08);
    this.so.frequency.setTargetAtTime(760 + Math.sin(t * 4.2) * 330, t, .03); this.sg.gain.setTargetAtTime(e.siren, t, .2); this.kg.gain.setTargetAtTime(e.run ? clamp((Math.abs(e.skid) - 2.6) * .05, 0, .2) : 0, t, .05);
  }
};
