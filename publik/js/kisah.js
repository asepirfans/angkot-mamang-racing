// ===== Pemutar cerita: adegan 3D pakai kota yang lagi dimuat, telepon sambil nyetir, kaset, dan album kisah =====
const TINTM = {};
const gelapin = (m, c) => m.traverse(o => { if (!o.isSkinnedMesh) return; const k = o.material.uuid + c; if (!TINTM[k]) { TINTM[k] = o.material.clone(); TINTM[k].color.set(c); KEEP.add(TINTM[k]); } o.material = TINTM[k]; });
const V_ = v => typeof v === 'function' ? v() : v;
const adegan = {
  on: false, A: null, bag: 0, i: 0, t: 0, nt: 0, g: null, C: {}, K: null, jam: 12, selesai: null, sembunyi: [],
  nama: k => V_(TOKOH[k][0]), muka: k => potret(TOKOH[k][1], TOKOH[k][3]),
  putar(id, cb, sk) {
    const a0 = ADEGAN[id], a = sk && a0.singkat ? { ...a0, isi: a0.singkat } : a0; if (sk) kisah.D().sk = 1; if (!a || this.on) { cb && cb(); return; } while (ui.isOpen) ui.close(); telpon.tutup(); this.on = true; this.id = id; this.A = a; this.selesai = cb || null; this.bag = -1; this.asal = MAP.id; relax(); bus.vx = bus.vz = bus.f = 0; this.posB = { x: bus.x, z: bus.z, h: bus.h, tol: bus.tol, ty: bus.ty }; bus.tol = null; bus.ty = 0; bus.w = 0; this.minA = G.min; this.puter = !!kisah.D().d[id];
    if (a.peta && MAP.id !== a.peta && !this.puter) { loadMap(a.peta); newBus(); this.posB = null; for (let i = 0; i < 12; i++) spawnWait(true); } document.body.classList.add('adeganan'); $('#adegan').hidden = false; ui.isOpen = true; ui.onEsc = () => this.lewat(); this.gelap(1, 0); this.bagian();
  },
  bagian() {
    this.bongkar(); this.bag++; const s = this.A.isi[this.bag]; if (!s) return this.tamat(); this.s = s; this.i = -1; this.jam = s.j; document.body.classList.toggle('kenangan', !!s.s); const p = place(s.p) || place('pangkalan') || place('rumah'), h = p.hb + Math.PI, g = this.g = new T.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = h; this.h = h; this.o = p;
    for (const [k, [x, z, r]] of Object.entries(V_(s.c))) { const T_ = TOKOH[k], m = makePerson({ av: T_[1] }); if (T_[3]) gelapin(m, T_[3]); m.userData.v = 'santai'; m.position.set(x, .02, z); m.rotation.y = r * Math.PI / 180; g.add(m); this.C[k] = m; }
    for (const [w, x, z, r] of s.m || []) { const b = w === 'milik' ? G.cfg : w === 'warisan' ? HITAM[9].cfg : HITAM.find(q => 'b' + q.r === w).cfg, m = makeAngkot(w === 'milik' ? b : blankCfg({ plate: 'D ' + w.slice(1) + ' HTM', ...b }), null); m.position.set(x, 0, z); m.rotation.y = r * Math.PI / 180; jauhin(m, false); m.userData.drv.visible = false; g.add(m); this.mob = m; } cermin(g); scene.add(g);
    for (const o of [...scene.children, ...world.root.children]) { if (o === g || o === busMesh || o.userData.tetap || o.isLight || o.userData.lurus || !o.visible || o === world.root || o === world.sky) continue; const q = o.position; if (!q.x && !q.z) continue; if (Math.hypot(q.x - p.x, q.z - p.z) < 24) { this.sembunyi.push(o); o.visible = false; } } for (const w of waits) w.m.visible = false; for (const c of traffic) if (Math.hypot(c.x - p.x, c.z - p.z) > 50) c.mesh.visible = false;   // yang nggak ikut main nggak usah digambar
    if (busMesh) busMesh.visible = false; cine = { x: p.x, z: p.z, h }; Object.assign(bus, { x: p.x, z: p.z, h }); camH = h; this.lanjut();
  },
  bongkar() { if (this.g) trash(this.g); this.g = null; this.C = {}; this.mob = null; for (const o of this.sembunyi) o.visible = true; this.sembunyi = []; if (busMesh) busMesh.visible = true; },
  lanjut() {
    suara.diam(); const s = this.s; this.i++; this.sdh = ''; const b = s.b[this.i], E = $('#adegan'); this.b = b; this.nt = 0; this.kar = 0; this.siap = 0; this.baris = 0; for (const k of ['.bw', '.kt', '.ks', '.pl', '.hm']) E.querySelector(k).hidden = true; if (!b) return this.gelap(1, .35, () => this.bagian());
    if (b.hitam) { const h = E.querySelector('.hm'); h.hidden = false; h.innerHTML = b.hitam.split('|').map(q => `<p>${q}</p>`).join(''); this.gelap(1, .3); this.tahan = 2.2 + b.hitam.length * .035; this.nada('sedih'); return; }
    if (b.kartu || b.bab) { const [a, c, d] = b.bab ? [...BABK[b.bab], MAPS[b.bab].n] : b.kartu, h = E.querySelector('.kt'); h.hidden = false; h.innerHTML = `${b.bab ? `<span>${a}</span><b>${c}</b><i>${d}</i>` : `<b class="gede">${a}</b><i>${c}</i>`}`; this.gelap(1, .3); this.tahan = 3.4; this.nada('bab'); return; }
    if (b.kaset) { const h = E.querySelector('.ks'), [a, c, L] = b.kaset; h.hidden = false; h.querySelector('b').textContent = a; h.querySelector('i').textContent = c; this.teks = L[0]; this.L = L; this.kam(this.mob ? 'mobil' : 'lebar'); this.gelap(.55, .5); snd.noise(.25, .25, 1400); snd.tone(90, .1, 'square', .08, .05); this.suaraK = 'bapak'; h.querySelector('p').textContent = ''; return; }
    if (b.pilih) { const h = E.querySelector('.pl'); h.hidden = false; h.innerHTML = b.pilih.map((q, i) => btn(q[0], 'p' + i, { c: i ? 'blue' : 'red' })).join(''); for (const q of h.children) q.onclick = e => { e.stopPropagation(); kisah.D().akhir = b.pilih[+q.dataset.act.slice(1)][1]; snd.coin(); this.lanjut(); }; h.children[0].focus({ preventScroll: true }); this.tunggu = 1; return; }
    const k = V_(b[0]), w = E.querySelector('.bw'); this.siapa = k; this.teks = V_(b[1]); this.suaraK = k; w.hidden = false; const kam_ = V_(b[2]) || 'lebar', tl = kam_ === 'telp'; w.classList.toggle('telp', tl); w.querySelector('img').src = this.muka(k); w.querySelector('b').textContent = this.nama(k) + (tl ? ', di telepon' : ''); w.querySelector('p').textContent = ''; this.kam(tl ? 'd:mamang' : kam_); if (this.i === 0 || this.hm > .02) this.gelap(0, .5);
  },
  // kamera dihitung dari posisi pemeran, terus geser pelan biar hidup
  kam(q) {
    const [t, a, b] = q.split(':'), P = k => { const m = this.C[k]; return m ? [m.position.x, m.position.z, m.rotation.y, TOKOH[k][1].startsWith('sd') ? 1.12 : 1.56] : [0, 1, Math.PI, 1.5]; }; let A, L, F = 34, gs = .18; const sm = cam.aspect < 1;
    if (t === 'd') { const [x, z, r, y] = P(a), sd = x > 0 ? -1 : 1, lain = Object.entries(this.C).filter(q => q[0] !== a).map(q => q[1].position); let best = null, bs = -9; for (const D of [2, 1.55]) for (const o of [.42, .12, -.35, .85, -.8]) { const ax = x + Math.sin(r + sd * o) * D, az = Math.min(z + Math.cos(r + sd * o) * D - .35, z + 1.4), dx = x - ax, dz = z - az, l2 = dx * dx + dz * dz; let j = 9; for (const q of lain) { const t = clamp(((q.x - ax) * dx + (q.z - az) * dz) / l2, 0, .86); j = Math.min(j, Math.hypot(ax + dx * t - q.x, az + dz * t - q.z)); } const n = Math.min(j, .8) - (2 - D) * .25 - Math.abs(o - .42) * .16 - (az > 2.6 ? .5 : 0); if (n > bs) { bs = n; best = [ax, az]; } } const kc = y < 1.3 ? .17 : 0; A = [best[0], y + .04 + kc * 1.6, best[1]]; L = [x, y - .06 + kc, z]; F = (sm ? 40 : 27) * (kc ? 1.32 : 1); }
    else if (t === 'b') { const [x, z, , y] = P(b), [u, v, r2] = P(a), dx = x - u, dz = z - v, l = Math.hypot(dx, dz) || 1; A = [u - dx / l * 1.15 - dz / l * -.55, 1.72, v - dz / l * 1.15 - Math.abs(dx / l) * .55]; L = [x, y - .1, z]; F = sm ? 46 : 34; }
    else if (t === 'mobil') { const m = this.mob ? this.mob.position : { x: 0, z: 3 }; A = [m.x + 3.6, 1.5, m.z - 5.4]; L = [m.x, 1.0, m.z]; F = sm ? 58 : 36; gs = .5; }
    else { const X = Object.values(this.C).map(m => m.position.x), x0 = Math.min(...X), x1 = Math.max(...X), m = (x0 + x1) / 2, w = Math.max(2.4, x1 - x0 + 1.2); A = [m + .5, 1.55, -1.1 - w * (sm ? 1.5 : .78)]; L = [m, 1.18, 1.4]; F = sm ? 52 : 40; gs = .4; }
    this.K = { A, L, F, gs, t: 0, s: Math.random() < .5 ? 1 : -1 };
  },
  kamera(dt) {
    const K = this.K; if (!K) return; K.t += dt; const e = Math.min(1, K.t / 9), g = K.gs * K.s * e, dx = K.L[0] - K.A[0], dz = K.L[2] - K.A[2], l = Math.hypot(dx, dz) || 1, ax = K.A[0] - dz / l * g + dx * .05 * e, az = K.A[2] + dx / l * g + dz * .05 * e, ay = K.A[1] + Math.sin(clock * .9) * .008, s = Math.sin(this.h), c = Math.cos(this.h), w = (x, z) => [this.o.x + x * c + z * s, this.o.z - x * s + z * c], a = w(ax, az), b = w(K.L[0], K.L[2]);
    cam.clearViewOffset(); cam.up.set(0, 1, 0); cam.position.set(a[0], ay, a[1]); cam.lookAt(b[0], K.L[1], b[1]); setFov(K.F);
  },
  // lampu depan angkot dipinjem jadi lampu adegan
  lampu() { if (!this.o) return; const s = Math.sin(this.h), c = Math.cos(this.h), w = (o, x, y, z) => o.position.set(this.o.x + x * c + z * s, y, this.o.z - x * s + z * c), g = world.dark || 0; w(world.spot, -2.6, 3.4, -4.2); w(world.spot.target, .1, 1.1, 1.6); world.spot.angle = .62; world.spot.penumbra = 1; world.spot.color.set('#ffd2a0'); world.spot.intensity = 12 + g * 26 + (this.s && this.s.s ? 30 : 0); },
  tik(dt) {
    if (!this.on) return; if (!ui.isOpen) return this.tamat(1); this.nt += dt; const E = $('#adegan'), b = this.b; for (const k in this.C) { const m = this.C[k], ng = this.siapa === k && b && !b.hitam && (this.kar < (this.teks || '').length && !snd.ctx || suara.bicara() || this.kar < 3 && !!snd.ctx); act(m, ng ? 'ajak' : 'diam', dt, { d: 3, buka: ng ? suara.mulut() : undefined }); } if (this.mob && this.mob.userData.neon) lampuTik(this.mob.userData, this.mob.userData.cfg, world.dark || 0);
    if (this.hmT) { const q = this.hmT; q.t += dt; const e = q.d ? Math.min(1, q.t / q.d) : 1; this.hm = lerp(q.a, q.b, e); E.querySelector('.tr').style.opacity = this.hm; if (e >= 1) { this.hmT = null; q.f && q.f(); } } if (!b || !this.on) return;
    if (b.hitam || b.kartu || b.bab) { if (this.nt > this.tahan) this.lanjut(); return; } if (b.pilih) return; const n = this.teks.length; if (this.kar < n) { const a = Math.floor(this.kar); this.kar = Math.min(n, this.kar + dt * 30); const z = Math.floor(this.kar); if (z !== a) { const p = E.querySelector(b.kaset ? '.ks p' : '.bw p'); p.textContent = this.teks.slice(0, z); } } if (this.kar > 0 && this.sdh !== this.teks) { this.sdh = this.teks; suara.ngomong(this.teks, { s: suara.tokoh(this.suaraK), v: .5, utama: 1, fx: b.kaset ? 'kaset' : V_(b[2]) === 'telp' ? 'telp' : '' }); } E.classList.toggle('habis', this.kar >= n);
  },
  // ketuk: habisin dulu tulisannya, baru lanjut
  ketuk() { const b = this.b; if (!this.on || !b || b.pilih || this.hmT && this.hmT.f) return; if (b.hitam || b.kartu || b.bab) { if (this.nt > .5) this.lanjut(); return; } if (this.kar < this.teks.length) { this.kar = this.teks.length; $('#adegan').querySelector(b.kaset ? '.ks p' : '.bw p').textContent = this.teks; return; } if (b.kaset && ++this.baris < this.L.length) { this.teks = this.L[this.baris]; this.kar = 0; return; } snd.tone(520, .03, 'sine', .05); this.lanjut(); },
  lewat() { if (!this.on) return; const P = this.A.isi.slice(this.bag).flatMap(s => s.b).find(b => b.pilih); if (P && !kisah.D().akhir) kisah.D().akhir = P.pilih[0][1]; this.tamat(); },
  gelap(v, d, f) { this.hmT = { a: this.hm || 0, b: v, d, t: 0, f }; if (!d) { this.hm = v; $('#adegan').querySelector('.tr').style.opacity = v; } },
  nada(j) { const N_ = j === 'bab' ? [[98, 0], [147, .18], [196, .36], [294, .6]] : [[220, 0], [262, .5], [330, 1], [294, 1.6]]; for (const [f, t] of N_) snd.tone(f, 1.6, 'triangle', .09, t); },
  tamat(paksa) {
    const id = this.id, cb = this.selesai; suara.diam(); this.on = false; this.bongkar(); cine = null; document.body.classList.remove('adeganan', 'kenangan'); $('#adegan').hidden = true; this.hm = 0; this.hmT = null; this.b = null; ui.isOpen = false; ui.onEsc = null; cam.clearViewOffset(); size(); kam.last = ''; if (this.posB) Object.assign(bus, this.posB); else { toSpawn('rumah'); clearWaysNear(); } camH = bus.h; bus.vx = bus.vz = bus.f = 0; kisah.D().d[id] = 1; save(); ui.hud(); this.selesai = null; if (cb) cb();
  }
};
// ---- telepon ----
const telpon = {
  Q: [], L: null, i: 0, t: 0, jeda: 0,
  masuk(id) { if (!TELPON[id] || kisah.D().d[id]) return; this.jeda = Math.max(this.jeda, this.Q.length || this.L ? 45 : 3.5); this.Q.push(id); },
  // telepon lepas, bukan bagian cerita
  sambung(L) { if (this.L) return; this.id = null; this.L = L; this.i = -1; this.t = 1.1; },
  tutup() { suara.diam(); const e = $('#telp'); if (e) e.hidden = true; if (this.L) { if (!this.id) { this.L = null; return; } kisah.D().d[this.id] = 1; this.L = null; this.jeda = 45; kejadian.t = Math.min(kejadian.t, 80); } },
  tik(dt) {
    if (this.L) { if (heat >= 1 || race || cine) { if (this.id) this.Q.unshift(this.id); this.L = null; this.jeda = 6; $('#telp').hidden = true; return; } if ((this.t -= dt) <= 0) this.lanjut(); return; } if (!this.Q.length || heat >= 1 || race || sprint || tugas || misi.r || kejadian.r || obrol.on || cine || officer) return; if ((this.jeda -= dt) > 0) return; this.id = this.Q.shift(); this.L = TELPON[this.id]; this.i = -1; if (this.L[0][0] !== 'udin') for (let i = 0; i < 2; i++) { snd.tone(880, .09, 'square', .07, i * .26); snd.tone(1175, .09, 'square', .07, i * .26 + .1); } this.lanjut();
  },
  lanjut() { const q = this.L && this.L[++this.i]; if (!q) { this.tutup(); save(); return; } const e = $('#telp'), m = e.querySelector('img'); e.hidden = false; m.src = adegan.muka(q[0]); m.classList.toggle('siluet', q[0] === 'asing'); e.querySelector('b').textContent = adegan.nama(q[0]); e.querySelector('p').textContent = q[1]; this.t = Math.max(2.4 + q[1].length * .052, suara.ngomong(q[1], { s: suara.tokoh(q[0]), v: .46, utama: 1, fx: q[0] === 'mamang' || q[0] === 'udin' ? '' : 'telp' }) + .9); }
};
// ---- jalan cerita ----
const kisah = {
  D() { return G.kisah || (G.kisah = { d: {}, akhir: null }); },
  lihat(id, cb) { if (ADEGAN[id] && !this.D().d[id]) return adegan.putar(id, cb); telpon.masuk(id); cb && cb(); },
  misi(id, cb) { this.lihat('m_' + id, cb); },
  jawara(r, cb) { this.lihat('j' + r, r === 1 ? () => adegan.putar('epilog', cb) : cb); },
  tiba(id) { this.lihat('t_' + id); },
  mulai(cb) { const f = () => { pemula.mulai(); cb && cb(); }; this.D().d.prolog ? f() : adegan.putar('prolog', f, 1); },
  // boleh ditonton di album: yang udah pernah kebuka lewat permainan
  boleh(id) { const [a, b] = id.split('_'); if (this.D().d[id]) return true; if (id === 'prolog') return true; if (a === 't') return karier.buka(b); if (a === 'm') return !!G.misi.d[b]; if (id === 'epilog') return G.bl < 1; return G.bl < +id.slice(1); },
  album() {
    const L = Object.entries(ADEGAN), K = L.flatMap(([id, a]) => a.isi.flatMap(s => s.b).filter(b => b.kaset).map(b => [id, b.kaset])); return `<h3>Setir Bapak<em>${L.filter(([id]) => this.D().d[id]).length}/${L.length} adegan</em></h3>${URUT.map(m => `<p class="mut babk">${BABK[m][0]}: ${karier.buka(m) ? BABK[m][1] : '???'}</p><div class="album">${L.filter(([, a]) => a.bab === m).map(([id, a]) => { const ok = this.boleh(id); return `<button data-act="nonton:${id}" ${ok ? '' : 'disabled'} class="${this.D().d[id] ? 'udah' : ''}"><b>${ok ? a.n : '???'}</b><small>${ok ? this.D().d[id] ? 'Tonton lagi' : 'Belum ditonton' : 'Belum kebuka'}</small></button>`; }).join('')}</div>`).join('')}<div class="kasetan">${K.map(([id, k]) => `<span class="${this.D().d[id] ? 'ada' : ''}"><b>${k[0]}</b>${this.D().d[id] ? k[1] : 'Belum ketemu'}</span>`).join('')}</div>`;
  },
  pasang() {
    const E = $('#adegan'); E.onclick = e => { if (e.target.closest('.lw')) return adegan.lewat(); adegan.ketuk(); }; $('#telp').onclick = () => telpon.lanjut(); addEventListener('keydown', e => { if (!adegan.on) return; if (['Enter', 'Space', 'KeyE', 'ArrowRight'].includes(e.code)) { if (e.target.closest && e.target.closest('.pl') || e.repeat) return; e.preventDefault(); e.stopImmediatePropagation(); adegan.ketuk(); } else if (e.code !== 'Escape' && e.code !== 'Tab') e.stopImmediatePropagation(); }, true);
  },
  tik(dt) { adegan.tik(dt); }
};
