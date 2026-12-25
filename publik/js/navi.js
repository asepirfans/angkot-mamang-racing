// ===== Penunjuk jalan: rute ngikutin jalan beneran, panah di aspal, petunjuk belok, dan garis di peta =====
const navi = {
  IK: { kiri: 'M34 43V25q0-9-9-9H15M23 6 12 16l11 10', kanan: 'M14 43V25q0-9 9-9h10M25 6l11 10-11 10', lurus: 'M24 43V9M12 20 24 7l12 13', balik: 'M35 43V19q0-11-11-11T13 19v15M4 26l9 11 9-11', tiba: 'M24 43c9-11 13-17 13-23a13 13 0 0 0-26 0c0 6 4 12 13 23zM24 15v9' },
  P: [], L: [], len: 0, t: 0, belok: null, N: 16,
  // rute dari angkot ke tujuan jadi garis mulus di lajur kiri, satu titik tiap meter
  hitung(tx, tz, lanjut) {
    const r = JR.rute(bus.x, bus.z, tx, tz, bus.h), H = [...r.h]; let s1 = r.s1; if (lanjut && lanjut.length) { const a = lanjut[0]; if (H[H.length - 1] === (a ^ 1) || JR.dari(a) !== JR.ke(H[H.length - 1]) && H[H.length - 1] !== a) { if (JR.dari(a) === JR.dari(H[H.length - 1]) && H.length > 1) H.pop(); } for (const h of lanjut) if (H[H.length - 1] !== h) H.push(h); s1 = JR.L(H[H.length - 1]); }
    const G_ = JR.garis(H, r.s0, s1, 3), L = G_.L.length > 1 ? G_.L : [[bus.x, bus.z], [tx, tz]], q0 = JR.pos(H[0], r.s0, 3), ex = bus.x - q0.x, ez = bus.z - q0.z, R = []; let len = 0;
    for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(d)); for (let q = i > 1 ? 1 : 0; q <= m; q++) { const u = len + d * q / m, f = Math.max(0, 1 - u / 10); R.push([lerp(a[0], b[0], q / m) + ex * f, lerp(a[1], b[1], q / m) + ez * f]); } len += d; } this.len = len;
    // belokan yang perlu dikasih tau: yang beneran belok, bukan jalan yang cuma melengkung
    this.B = G_.T.map(([l, a, b]) => ({ l, a: JR.sudut(a, b), n: JR.E[b >> 1].n, bl: b === (a ^ 1), ada: JR.pilihan(a).length > 1 })).filter(q => q.bl || Math.abs(q.a) > .62 && q.ada || Math.abs(q.a) > .95); const p = JR.pos(H[0], r.s0); this.mundur = p.tx * Math.sin(bus.h) + p.tz * Math.cos(bus.h) < -.35; return R;
  },
  jauh(x, z, tx, tz) { return JR.jarak(x, z, tx, tz); },
  arah(n) {   // belokan berikutnya
    if (this.mundur) return { b: 'balik', t: 'Putar balik', m: 0, j: '' }; const q = this.B[0], m0 = this.len; if (!q || q.l > m0 - 2 && !race) { const la = (n.x - bus.x) * Math.cos(bus.h) - (n.z - bus.z) * Math.sin(bus.h), sisi = race || Math.abs(la) < 1 ? '' : la > 0 ? ' di kiri' : ' di kanan'; return m0 < 45 ? { b: 'tiba', t: m0 < 14 ? 'Berhenti di sini' : `${Math.round(m0 / 5) * 5} m lagi`, m: -1, dk: m0 < 14, j: (n.name || '') + (m0 < 14 ? '' : sisi) } : { b: 'lurus', t: 'Lurus terus', m: m0, j: n.name || '' }; }
    const m = Math.max(0, q.l - 2), b = q.bl ? 'balik' : q.a > 0 ? 'kiri' : 'kanan'; return { b: m > 110 ? 'lurus' : b, t: m > 110 ? 'Lurus dulu' : b === 'balik' ? 'Putar balik' : (Math.abs(q.a) < .95 ? 'Serong ' : 'Belok ') + b, m, j: q.n || n.name || '' };
  },
  siap(sc) {
    const g = new T.BufferGeometry(), n = this.N * 24; this.p = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage); this.c = new T.BufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage); g.setAttribute('position', this.p); g.setAttribute('color', this.c);
    this.m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); this.m.frustumCulled = false; this.m.renderOrder = 2; this.m.userData.kecil = this.m.userData.lurus = 1; sc.add(this.m); this.sc = sc;
  },
  kosong() { if (this.m) this.m.visible = false; this.R = null; this.belok = null; this.hud(); },
  // posisi sekian meter di depan angkot, dipakai panah 3D
  arahDi(m) { const R = this.R; if (!R || R.length < 3) return null; const L = R.length - 1, b = R[Math.min(L, m + 4)], a = R[Math.max(0, Math.min(L, m + 4) - 6)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); },
  tik(n, dt) {
    const pakai = n && !arena.aktif && (heat < 1 || n.umpet || n.kej || n.misi) && !officer && !cine && !foto && mode !== 'title'; if (!pakai) { if (this.R || this.m && this.m.visible) this.kosong(); return; }
    if (this.sc !== scene || !this.m) this.siap(scene); if (!this.R || (this.t -= dt) <= 0 || this.tuju !== n.x + '_' + n.z) {
      this.t = .12; const w0 = this.warna(n); this.tuju = n.x + '_' + n.z; if (bus.tol) { const q = tol.rute(n), kr = bus.tol.k === 0; this.R = q.R.length > 4 ? q.R : [[bus.x, bus.z], [bus.x, bus.z], [bus.x, bus.z]]; this.belok = { b: q.m < 90 || !kr ? 'kiri' : 'lurus', t: q.m < 90 || !kr ? 'Keluar tol di sini' : 'Ikut tol', m: q.m, j: 'Pintu ' + q.r.nama, w: w0, l: tol.n }; this.hud(); } else { let L = null; if (race) { const m = race.H.length, a = race.me.idx; L = [0, 1].map(q => race.H[(a + q) % m]); } this.R = this.hitung(n.x, n.z, L); this.belok = this.arah(n); if (this.belok) { this.belok.w = w0; this.belok.l = this.label(n); } this.hud(); }
    }
    // panah aspal nempel di jalan (dihitung dari ujung rute), cahayanya yang ngalir maju
    const R = this.R, P = this.p.array, C = this.c.array, L = R.length - 1, w = this.warna(n), col = _nc.set(w), J = 6, pasang = (v, x, z, r, g, b, a, ty = 0) => { const F_ = lengkung.F(x, z); P[v * 3] = F_[0]; P[v * 3 + 1] = .06 + ty + lengkung.H(x, z); P[v * 3 + 2] = F_[1]; C[v * 4] = r; C[v * 4 + 1] = g; C[v * 4 + 2] = b; C[v * 4 + 3] = a; }; let i = 0;
    for (let e = Math.ceil(Math.max(0, L - 5.5) / J) * J; i < this.N; i++) {
      const at = L - (e - i * J), v0 = i * 24; if (at > L - 1 || at < 4) { for (let q = 0; q < 24; q++) C[(v0 + q) * 4 + 3] = 0; continue; }
      const a = R[Math.max(0, Math.round(at) - 1)], b = R[Math.min(L, Math.round(at) + 1)], c = R[Math.min(L, Math.round(at))], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, fx = (b[0] - a[0]) / d, fz = (b[1] - a[1]) / d, al = smooth(4, 9, at) * (1 - smooth(60, 92, at)), al2 = al * (.68 + .32 * Math.pow(.5 + .5 * Math.sin(clock * 6 - at * .28), 2));
      let q = 0; for (const [g, A, k0] of [[.17, al * .55, 0], [0, al2, 1]]) { const W = 1.3 + g, T_ = 1.05 + g * 1.5, tl = .62 + g * 1.3, pt = (l, m) => [c[0] + fx * m - fz * l, c[1] + fz * m + fx * l], ti = pt(0, T_), to = pt(0, T_ - tl * 1.5), rl = k0 ? 1.7 : 0; for (const sd of [-1, 1]) { const u1 = pt(sd * W, -.35 - g * .4), u2 = pt(sd * W, -.35 - tl - g * .1); for (const X of [ti, u1, u2, ti, u2, to]) pasang(v0 + q++, X[0], X[1], col.r * rl + (k0 ? 0 : .01), col.g * rl + (k0 ? 0 : .01), col.b * rl + (k0 ? 0 : .012), A, c[2] || 0); } }
    }
    this.p.needsUpdate = this.c.needsUpdate = true; this.m.visible = !(viewKini() === 'sinema') && !rekam.on;
  },
  // satu warna satu arti: oranye antar penumpang, biru jemput, hijau misi, kuning tempat pilihan sendiri
  warna(n) { return race ? '#ff4a2a' : n.umpet ? '#8fb8ff' : n.kej ? '#d07bff' : n.misi ? '#3ddc84' : n.wait ? '#5cc8ff' : n.act ? '#ffc81f' : '#ff9a1e'; },
  label(n) { return race ? 'Balapan' : sprint ? 'Adu cepat' : n.jd ? n.jd : n.umpet ? 'Ngumpet di ' + n.name : n.kej ? 'Darurat, ke ' + n.name : n.misi ? 'Misi' : n.wait ? 'Jemput penumpang' : n.act ? 'Ke ' + n.name : `Antar ke ${n.name}`; },
  hud() {
    const e = $('#belok'), b = this.belok; if (!e) return; if (!b) { if (!e.hidden) e.hidden = true; this.hk = ''; return; } const m = b.b === 'balik' || b.m < 0 ? '' : b.m < 12 ? 'sekarang' : (b.m < 100 ? Math.round(b.m / 5) * 5 : Math.round(b.m / 10) * 10) + ' m', k = b.b + b.t + m + b.j + b.l; if (k === this.hk) return; this.hk = k; e.hidden = false; e.style.setProperty('--w', b.w || '#ff9a1e'); e.className = b.b + (b.b === 'tiba' ? b.dk ? ' dekat' : '' : b.b !== 'lurus' && b.m < 32 ? ' dekat' : '');
    e.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${this.IK[b.b]}"/></svg><div><i>${esc(b.l || '')}</i><b>${b.t}</b><span>${b.j ? esc(b.j) : ''}</span></div><em>${m}</em>`;
  },
  // garis rute di peta kecil dan peta besar
  gambar(x, m, lw) { if (!this.R) return; x.lineJoin = x.lineCap = 'round'; for (const [w, c] of [[lw * 1.8, 'rgba(10,8,4,.75)'], [lw, this.belok && this.belok.w || '#ff9a1e']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = 0; i < this.R.length; i += 3) x.lineTo(...m(this.R[i][0], this.R[i][1])); const e = this.R[this.R.length - 1]; x.lineTo(...m(e[0], e[1])); x.stroke(); } }
};
const _nc = new T.Color();
// panah 3D di atas angkot: bentuk mata panah tebal, ada pinggiran gelap
function panahGeo() { const s = new T.Shape([[0, 1.15], [.8, .22], [.34, .22], [.34, -.85], [-.34, -.85], [-.34, .22], [-.8, .22]].map(p => new T.Vector2(...p))); return new T.ExtrudeGeometry(s, { depth: .14, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3 }).translate(0, 0, -.07).rotateX(Math.PI / 2); }

// ---- mau dipandu narik atau misi? bawaannya narik ----
const fokus = {
  ada() { const l = misi.langkah(); return !!l && l.t !== 'hitung'; },
  misi() { return !!misi.r || !kejadian.r && G.fokus === 'misi' && this.ada(); },
  ganti(f, diam) { if (misi.r && f === 'narik') return ui.toast('Misinya lagi jalan. Beresin dulu, Mang.'); if (f === 'misi' && !this.ada()) return; G.fokus = f; nav = null; navT = null; navi.R = null; ui.hud(); snd.click(); if (!diam) ui.toast(f === 'misi' ? 'Sekarang dipandu ke misi.' : pax.length ? 'Sekarang dipandu nganter penumpang.' : 'Sekarang dipandu ke penumpang terdekat.'); },
  n: 0,
  // ada yang naik: panah otomatis balik ke penumpang
  tik() { if (pax.length && !this.n && G.fokus === 'misi' && !misi.r) { G.fokus = 'narik'; nav = null; ui.toast('Penumpang naik. Dianter dulu, misinya nunggu.'); } this.n = pax.length; if (G.fokus === 'misi' && !misi.r && !this.ada()) G.fokus = 'narik'; },
  tab() { const e = $('#fokus'), t = !race && !sprint && !tugas && heat < 1 && !arena.aktif && this.ada(), m = this.misi(), k = t + '' + m; if (e.k === k) return; e.k = k; e.hidden = !t; for (const b of e.children) { const on = (b.dataset.f === 'misi') === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } }
};
