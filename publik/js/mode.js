// ===== Mode mabar: adu setoran, kejar buronan, konvoi borongan =====
// Tuan rumah yang ngatur babak dan waktunya. Tiap pemain ngitung skornya sendiri terus ngirim angkanya.
const mnt = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const MODE = {
  setor: { n: 'Adu setoran', d: 'Semua narik di kota yang sama. Waktu habis, yang uang tariknya paling banyak menang.', pil: [[180, '3 menit'], [300, '5 menit'], [600, '10 menit']], def: 300 },
  buron: { n: 'Kejar buronan', d: 'Satu orang jadi buronan, sisanya ngejar. Ketangkep kalau kesenggol 3 kali. Tiap ronde gantian.', pil: [[120, '2 menit'], [180, '3 menit'], [300, '5 menit']], def: 180 },
  konvoi: { n: 'Konvoi borongan', d: 'Pesanan gede, sekampung mau berangkat. Jemput bareng, jalan rapat, sampai bareng. Makin rapat makin mahal.', pil: [[0, 'Dekat'], [1, 'Jauh']], def: 0 }
};
const acara = {
  E: null, u: null, lama: '', pilih: {}, seen: new Map(), cool: 0, urut: '', F0: 8, KENA: 3, JARAK: 65,
  // lagi ada acara yang gw ikutin, dan belum masuk hasil
  jalan() { const E = this.E; return !!(E && E.ikut && E.f < 9); }, main(j) { return this.jalan() && this.E.j === j; }, tutup() { return this.jalan() && this.E.j !== 'setor'; },
  kunci() { const E = this.E; return this.jalan() && (E.f === 0 && E.j === 'buron' || E.j === 'buron' && E.f === 1 && !this.akuBuron() && this.lewat() < 6); },
  akuBuron() { return !!this.E && this.E.t === mabar.aku; }, sisa() { return this.E ? (this.E.akhir - performance.now()) / 1000 : 0; }, lewat() { return this.E ? (performance.now() - this.E.mulai) / 1000 : 0; },
  // semua yang ikut ronde ini: [label, keadaan], termasuk diri sendiri
  peserta() { const E = this.E, L = []; if (!E) return L; for (const k of E.o) { if (k === mabar.aku) { if (this.u && this.u[0] === E.id) L.push({ aku: 1, k, nm: mabar.nama(G.name), w: '#ff7a1e', x: bus.x, z: bus.z, u: this.u, sk: mabar.skor || 0 }); } else { const O = mabar.P.get(k); if (O && O.u && O.u[0] === E.id) L.push({ k, O, nm: O.nm, w: O.warna, x: O.tx, z: O.tz, u: O.u, sk: O.sk || 0 }); } } return L; },
  // ---- tuan rumah mulai ----
  mulai(j, du) {
    if (!mabar.h || this.E && this.E.f < 9 || mabar.B) return ui.toast('Selesain dulu yang ini.'); const o = [mabar.aku, ...[...mabar.P.values()].filter(O => O.map).map(O => O.peer)].sort(); if (o.length < 2) return ui.toast('Minimal berdua, Mang.'); const E = { id: Date.now().toString(36), j, m: MAP.id, f: 0, o, du };
    if (j === 'buron') { E.t = this.urut = o.find(k => k > this.urut) || o[0]; E.ri = Math.floor(Math.random() * 3); }
    if (j === 'konvoi') { const jr = (a, b) => navi.jauh(a.x, a.z, b.x, b.z), A = DESTS.filter(p => { const d = Math.hypot(p.x - bus.x, p.z - bus.z); return d > 50 && d < 320; }), a = pick(A.length ? A : DESTS), B = DESTS.filter(p => p !== a).map(p => [p, jr(a, p)]).sort((x, y) => x[1] - y[1]), n = B.length, b = pick(du ? B.slice(Math.floor(n * .6)) : B.slice(Math.floor(n * .2), Math.ceil(n * .55))) || B[n - 1]; E.a = a.id; E.b = b[0].id; E.L = Math.round(b[1]); E.kt = Math.floor(Math.random() * 3); }
    this.lama = ''; this.masuk(E, this.F0); mabar.kirim(1);
  },
  babak(f, s, x = {}) { Object.assign(this.E, x, { f }); this.waktu(s); this.tiba(); mabar.kirim(1); },
  waktu(s) { const n = performance.now(); this.E.mulai = n; this.E.akhir = n + s * 1000; },
  kirimA(now) { const E = this.E; if (!mabar.h || !E || E.luar) return null; return { id: E.id, j: E.j, m: E.m, f: E.f, o: E.o, du: E.du, t: E.t, ri: E.ri, a: E.a, b: E.b, L: E.L, kt: E.kt, h: E.h, rp: E.rp, br: E.br, s: Math.round((E.akhir - now) / 100) / 10 }; },
  sah(a) { return a && typeof a === 'object' && /^[a-z0-9]{4,14}$/.test(a.id) && MODE[a.j] && MAPS[a.m] && Number.isFinite(a.s) && [0, 1, 2, 9].includes(a.f) && Array.isArray(a.o) && a.o.length <= 10 && a.o.every(k => typeof k === 'string' && k.length < 48); },
  bersih(a) { const n = (v, lo, hi) => clamp(Number.isFinite(+v) ? +v : 0, lo, hi), id = v => typeof v === 'string' && /^[a-z0-9]{2,14}$/.test(v) ? v : ''; return { id: a.id, j: a.j, m: a.m, f: a.f, o: a.o, du: n(a.du, 0, 900), t: typeof a.t === 'string' ? a.t.slice(0, 48) : '', ri: n(a.ri, 0, 2) | 0, a: id(a.a), b: id(a.b), L: n(a.L, 0, 4000), kt: n(a.kt, 0, 2) | 0, h: ['tangkep', 'lolos', 'bubar', 'sampai'].includes(a.h) ? a.h : '', rp: n(a.rp, 0, 100), br: a.br ? 1 : 0 }; },
  // ---- tiap gambar, dipanggil dari mabar.tik ----
  tik(dt, now) {
    if (!mabar.h) { const H = [...mabar.P.values()].find(O => O.tuan), a = H && H.a; if (a && this.sah(a)) { this.hilang = 0; if (H.pa !== H.pr) { H.pa = H.pr; const E = this.E; if (!E || E.id !== a.id) { if (a.id !== this.lama) this.masuk(this.bersih(a), clamp(a.s, 0, 900)); } else if (E.f !== a.f) { const m = E.mulai; Object.assign(E, this.bersih(a)); this.waktu(clamp(a.s, 0, 900)); E.mulai0 = m; this.tiba(); } else { Object.assign(E, { rp: this.bersih(a).rp }); E.akhir = Math.min(E.akhir, now + clamp(a.s, -900, 900) * 1000); } } } else if (this.E && (this.hilang = (this.hilang || 0) + dt) > (H ? .8 : 6)) this.beres(); }
    const E = this.E; if (!E) return; if (!E.ikut && !E.luar && E.f < 9) this.cobaIkut(); if (mabar.h) this.atur(dt); if (!this.E || !E.ikut || E.f >= 9) return;
    G.fuel = Math.max(G.fuel, E.bensin); if (G.min > 1200 || G.min < 345) G.min = 600; if (E.j !== 'setor') { heat = 0; G.cond = Math.max(G.cond, E.kond - 12); }
    if (E.j === 'buron') this.tikBuron(now); if (E.j === 'konvoi') this.tikKonvoi(dt);
  },
  masuk(E, s) { if (this.E) this.beres(); this.E = E; this.u = null; this.seen.clear(); this.cool = 0; this.waktu(s); E.luar = !E.o.includes(mabar.aku) || E.f >= 9; if (E.luar) { if (E.f < 9) ui.toast(`Yang lain lagi ${MODE[E.j].n.toLowerCase()}. Ronde berikutnya lu ikut.`); return; } this.cobaIkut(); },
  // beresin yang lagi dikerjain, pindah kota kalau perlu, baru ikut
  cobaIkut() {
    const E = this.E; if (mabar.ganti || mode === 'title') return; if (race || arena.aktif || panggung.aktif || mudik.aktif || cine || adegan.on) { if (!E.bilang) { E.bilang = 1; ui.toast(`${MODE[E.j].n} dimulai. Beresin yang ini dulu biar bisa ikut.`, 1); } return; }
    if (E.m !== MAP.id) { pax.length = 0; mabar.pindah(E.m); return; } if (ui.garage) ui.closeGarage(); if (ui.isOpen) { mabar.panel = 0; ui.close(); } obrol.on && obrol.tutup(); if (misi.r) misi.batal('Ikut main bareng'); if (sprint) beresAdu(0, 'Adu cepat dibatalkan'); tugas = null; kejadian.batal(); jatoh.batal(); bensin.batal(); buron.bersih(); heat = 0; clearCops(); if (officer) return;
    E.ikut = 1; E.titip = pax.splice(0); E.min = G.min; E.bensin = Math.max(35, G.fuel); E.kond = Math.max(55, G.cond); E.fok = G.fokus; G.fokus = 'narik'; nav = null; bus.tol = null; bus.ty = 0; this.u = [E.id, 0, 0]; ui.pax(); if (E.j === 'buron') this.taruh(); ui.big(MODE[E.j].n.toUpperCase()); snd.whistle();
    ui.toast(E.j === 'setor' ? `${Math.round(E.du / 60)} menit. Narik sebanyak-banyaknya!` : E.j === 'buron' ? this.akuBuron() ? 'Lu buronannya! Begitu mulai, langsung kabur.' : `${this.namaBuron()} jadi buronan. Senggol 3 kali biar ketangkep.` : ['Sekampung mau liburan!', 'Rombongan hajatan gede!', 'Tim bola sama suporternya!'][E.kt] + ' Jemput bareng-bareng.', 1); mabar.kirim(1); if (E.f) this.tiba(1);
  },
  namaBuron() { const E = this.E; if (!E) return ''; if (E.t === mabar.aku) return mabar.nama(G.name); const O = mabar.P.get(E.t); return O ? O.nm : 'Buronan'; },
  taruh() { const E = this.E, H = MAP.routes[E.ri] || MAP.routes[0], hz = H[H.length - 1], K = E.o.filter(k => k !== E.t), i = Math.max(0, K.indexOf(mabar.aku)); let p; if (this.akuBuron()) { const h = H[0]; p = JR.pos(h, Math.min(JR.L(h) - 4, 24), 2.6); } else p = JR.pos(hz, Math.max(3, JR.L(hz) - 11 - Math.floor(i / 2) * 6.5), i % 2 ? -2.6 : 2.6); Object.assign(bus, { x: p.x, z: p.z, h: p.h, vx: 0, vz: 0, f: 0, lat: 0, w: 0 }); camH = bus.h; clearWaysNear(); },
  // ---- babak baru: dipanggil di semua layar ----
  tiba(telat) {
    const E = this.E; if (!E.ikut) return; if (E.f === 9) return this.hasil(); if (telat && E.f > 1) return;
    if (E.j === 'setor' && E.f === 1) { ui.big('NARIK!'); snd.beep(1); } if (E.j === 'buron' && E.f === 1) { ui.big(this.akuBuron() ? 'KABUR!' : 'SIAP...'); snd.beep(1); if (!this.akuBuron()) E.lepas = 0; }
    if (E.j === 'konvoi' && E.f === 1) this.jemput(); if (E.j === 'konvoi' && E.f === 2) { const b = place(E.b); for (const p of pax) if (p.borong) p.dest = this.parkir(b); ui.big('BERANGKAT!'); ui.toast(`Konvoi ke ${b ? b.name : 'tujuan'}. Jangan sampai kepisah!`, 1); suara.ngomong(KATA_B[1], { s: 'bude', v: .46, utama: 1 }); }
  },
  // ---- yang ngatur jalannya ronde: tuan rumah ----
  atur(dt) {
    const E = this.E; if (E.luar && E.f < 9) return; const L = this.peserta(), s = this.sisa(), hadir = E.o.filter(k => k === mabar.aku || mabar.P.has(k)); if (E.f === 9) { if (s < 0) { this.lama = E.id; this.beres(); mabar.kirim(1); } return; }
    if (hadir.length < 2) return this.babak(9, 8, { h: 'bubar' });
    if (E.f === 0) { if (s <= 0 && (L.length >= Math.min(2, hadir.length) || s < -12)) { if (L.length < 2 || E.j === 'buron' && !L.some(q => q.k === E.t)) return this.babak(9, 8, { h: 'bubar' }); return this.babak(1, E.j === 'konvoi' ? 170 : E.du || MODE[E.j].def); } return; }
    if (E.j === 'setor') { if (s <= 0) this.babak(9, 14); }
    else if (E.j === 'buron') { const B = L.find(q => q.k === E.t); if (!B) return this.babak(9, 8, { h: 'bubar' }); if (B.u[1] >= this.KENA) this.babak(9, 12, { h: 'tangkep' }); else if (s <= 0) this.babak(9, 12, { h: 'lolos' }); }
    else if (E.f === 1) { const siap = L.filter(q => q.u[1] >= 1); if (siap.length === L.length && L.length || s <= 0) { if (siap.length < 2) return this.babak(9, 8, { h: 'bubar' }); E.rt = E.rn = 0; this.babak(2, Math.round(70 + E.L / 4.2), { rp: 100, o: E.o.filter(k => siap.some(q => q.k === k)) }); } }
    else { const J = L.filter(q => q.u[1] < 2), smp = L.filter(q => q.u[1] === 2); if (!smp.length && this.lewat() > 7) { E.rt = (E.rt || 0) + dt; E.rn = (E.rn || 0) + dt * this.rapat(L); E.rp = Math.round(E.rn / E.rt * 100); } if (smp.length) E.tp = (E.tp || 0) + dt; if (!J.length || s <= 0 || E.tp > 45) this.babak(9, 14, smp.length ? { h: 'sampai', br: !J.length && (E.tp || 0) < 25 ? 1 : 0 } : { h: 'bubar' }); }
  },
  // seberapa rapat: rombongan paling gede yang nyambung satu sama lain, dibagi semuanya
  gugus(L) { const n = L.length, g = L.map((_, i) => i), cari = i => g[i] === i ? i : g[i] = cari(g[i]); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z) < this.JARAK) g[cari(i)] = cari(j); const c = {}; L.forEach((_, i) => { const k = cari(i); c[k] = (c[k] || 0) + 1; }); return { c, k: L.map((_, i) => cari(i)) }; },
  rapat(L) { return L.length ? Math.max(...Object.values(this.gugus(L).c)) / L.length : 0; },
  // ---- adu setoran ----
  dapat(n) { if (this.main('setor') && this.E.f === 1 && this.sisa() > 0) { this.u = [this.E.id, this.u[1] + n, this.u[2] + 1]; mabar.kirim(1); } },
  // ---- kejar buronan ----
  // sentuhan dilihat dari dua sisi: yang ngejar lapor, yang dikejar ngitung. Satu senggolan cuma sekali
  sentuh(O, v) { const E = this.E; if (!this.main('buron') || E.f !== 1 || this.kunci() || v < 1.6 || O.peer !== E.t && !this.akuBuron()) return; const n = performance.now(); if (n < this.cool) return; if (this.akuBuron()) { if (E.o.includes(O.peer)) this.kena(O); } else { this.cool = n + 2500; this.u = [E.id, this.u[1] + 1, 0]; mabar.kirim(1); ui.pop('Kena!'); snd.crash(5); } },
  kena(O) { const E = this.E; this.cool = performance.now() + 2500; this.u = [E.id, this.u[1] + 1, 0]; mabar.kirim(1); ui.pop(`Kesenggol ${O.nm}! ${this.u[1]}/${this.KENA}`, 1); snd.lose(); if (!still) shake = .4; },
  ping() { return this.lewat() % 11 < 3.2; },
  sembunyi(O) { const E = this.E; return !!E && E.j === 'buron' && E.f === 1 && E.ikut && O.peer === E.t && O.jr > 70 && !this.ping(); },
  tikBuron(now) {
    const E = this.E; if (E.f !== 1) return; if (this.akuBuron()) { for (const k of E.o) { const O = mabar.P.get(k); if (!O || !O.u || O.u[0] !== E.id) continue; const l = this.seen.get(k) || 0; if (O.u[1] > l) { this.seen.set(k, O.u[1]); if (now >= this.cool && O.jr < 18) this.kena(O); } } return; }
    if (!this.kunci() && !E.lepas) { E.lepas = 1; ui.big('KEJAR!'); snd.beep(1); } const O = mabar.P.get(E.t); if (O && !this.sembunyi(O)) { E.px = O.tx; E.pz = O.tz; } if (O && this.ping() && !E.pg && O.jr > 70) { E.pg = 1; snd.tone(1200, .08, 'sine', .12); snd.tone(1200, .08, 'sine', .12, .14); } if (!this.ping()) E.pg = 0;
  },
  // ---- konvoi borongan ----
  parkir(p) { const E = this.E, i = Math.max(0, E.o.indexOf(mabar.aku)), g = (i - (E.o.length - 1) / 2) * 7.5; return p ? { ...p, x: p.x + p.t[0] * g, z: p.z + p.t[1] * g } : null; },
  jemput() {
    const E = this.E, p = this.parkir(place(E.a)), b = this.parkir(place(E.b)); if (!p || !b) return; const n = Math.min(6, seats()); for (let i = waits.length - 1; i >= 0; i--) if (Math.hypot(waits[i].x - p.x, waits[i].z - p.z) < 9) dropWait(i);
    for (let i = 0; i < n; i++) { const t = orangBaru(TYPES[(i * 5 + E.kt) % TYPES.length]), o = makePerson(t), al = (i - (n - 1) / 2) * .95, sm = 5 + (i % 2) * .8, x = p.x + p.t[0] * al + p.n[0] * sm, z = p.z + p.t[1] * al + p.n[1] * sm, h = Math.atan2(-p.n[0], -p.n[1]); o.position.set(x, .16, z); o.rotation.y = h; scene.add(o); waits.push({ t, m: o, dest: b, x, z, hx: x, hz: z, h, st: 'wait', ph: rnd(6), sway: 0, borong: 1 }); } E.dm = 0; ui.toast(`Jemput rombongan di ${place(E.a).name}. Tiap angkot bawa ${n} orang.`, 1);
  },
  tikKonvoi(dt) {
    const E = this.E, S = waits.filter(w => w.borong), nr = Math.min(6, seats()), diam = Math.abs(bus.f) < 1.3; if (E.f === 1) { const p = this.parkir(place(E.a)); if (!p) return; if (!this.u[1]) borong.tinggal(nr, dt); const nk = pax.filter(q => q.borong).length; if (Math.hypot(p.x - bus.x, p.z - bus.z) < 22 && diam) E.dm += dt; if (nk !== E.nk) { E.nk = nk; E.dm = 0; } if (E.dm > 13 && S.length) { for (const w of S) board(w); for (let i = waits.length - 1; i >= 0; i--) if (waits[i].borong) dropWait(i); } if (!this.u[1] && !S.length && borong.masuk() >= Math.min(nr, nk) && nk) { this.u = [E.id, 1, 0]; mabar.kirim(1); snd.coin(); ui.toast('Angkot lu udah penuh. Tunggu yang lain, nanti berangkat bareng.'); } }
    if (E.f === 2 && this.u[1] === 1) { const b = place(E.b); if (b && Math.hypot(b.x - bus.x, b.z - bus.z) < 30 && Math.abs(bus.f) < 3) { this.u = [E.id, 2, this.u[2]]; mabar.kirim(1); snd.win(); ui.toast('Sampai! Rombongan lu turun di sini.'); } }
  },
  senggol(v) { if (this.main('konvoi') && this.E.f === 2 && v > 4 && performance.now() > this.cool) { this.cool = performance.now() + 1200; this.u = [this.E.id, this.u[1], this.u[2] + 1]; } },
  // ---- petunjuk di layar ----
  tuju() {   // undefined: nggak ngatur panah, null: tanpa panah
    const E = this.E; if (!this.jalan()) return undefined; if (E.j === 'setor') return undefined; if (E.j === 'buron') return this.akuBuron() || E.f !== 1 || E.px === undefined ? null : { x: E.px, z: E.pz, name: 'Buronan', jd: 'Terakhir kelihatan di', col: '#e4262c' };
    if (E.f === 0) return null; if (E.f === 1) return this.u[1] ? null : { ...this.parkir(place(E.a)), name: 'Rombongan', jd: 'Jemput rombongan', col: '#ff9414' }; return this.u[1] === 2 ? null : { ...this.parkir(place(E.b)), name: (place(E.b) || {}).name, jd: 'Konvoi ke ' + (place(E.b) || {}).name, col: '#ff9414' };
  },
  teks() {
    const E = this.E; if (!this.jalan()) return null; const s = this.sisa(), L = this.peserta(), p = mnt(s), n = MODE[E.j].n; if (E.f === 0) return { j: n, x: E.j === 'buron' ? this.akuBuron() ? 'Lu buronannya. Siap-siap kabur' : `${this.namaBuron()} buronannya` : 'Siap-siap', p: s > 0 ? Math.ceil(s) + ' dtk' : 'Nunggu yang lain' };
    if (E.j === 'setor') { const U = [...L].sort((a, b) => b.u[1] - a.u[1]), i = U.findIndex(q => q.aku), a = U[0]; return { j: n, x: `Lu ${rp(this.u[1])}, urutan ${i + 1} dari ${U.length}${i ? `. ${a.nm} ${rp(a.u[1])}` : ''}`, p, gawat: s < 20 }; }
    if (E.j === 'buron') { const B = L.find(q => q.k === E.t), k = B ? B.u[1] : 0; if (this.akuBuron()) return { j: 'Lu buronannya!', x: `Kabur! Kesenggol ${k} dari ${this.KENA}`, p, gawat: k === 2 || s < 15 }; if (this.kunci()) return { j: n, x: 'Dikasih kabur duluan', p: Math.ceil(6 - this.lewat()) + ' dtk' }; const O = mabar.P.get(E.t); return { j: `Kejar ${this.namaBuron()}`, x: `Kena ${k} dari ${this.KENA}${O && !this.sembunyi(O) ? `, ${Math.round(O.jr / 5) * 5} m` : ', posisinya nongol sebentar-sebentar'}`, p, gawat: s < 20 }; }
    if (E.f === 1) { const w = L.filter(q => !q.u[1]).length; return { j: n, x: this.u[1] ? `Nunggu ${w} angkot lagi` : `Jemput di ${place(E.a).name}`, p, gawat: s < 20 }; } if (this.u[1] === 2) return { j: n, x: `Nunggu ${L.filter(q => q.u[1] < 2).length} angkot lagi`, p }; const g = this.gugus(L), i = L.findIndex(q => q.aku), mx = Math.max(...Object.values(g.c)), jauh = i >= 0 && g.c[g.k[i]] < mx || L.length > 1 && mx === 1; let d = 1e9; for (const q of L) if (!q.aku) d = Math.min(d, Math.hypot(q.x - bus.x, q.z - bus.z)); return { j: n, x: jauh ? `Lu kepisah ${Math.round(d / 10) * 10} meter! Rapet lagi` : `Rapat ${E.rp || 0}%, ke ${place(E.b).name}`, p, gawat: jauh || s < 20 };
  },
  // ---- hasil dan beres-beres ----
  poin(n) { mabar.skor = Math.min(999, (mabar.skor || 0) + n); },
  hasil() {
    const E = this.E; if (E.hsl) return; E.hsl = 1; const L = this.peserta(), aku = this.u || [E.id, 0, 0]; let jd = 'Selesai', x = '', hd = 0, menang = 0, B = [];
    if (E.h === 'bubar') { jd = 'Rondenya bubar'; x = 'Pemainnya kurang, jadi nggak ada yang dihitung.'; }
    else if (E.j === 'setor') { B = [...L].sort((a, b) => b.u[1] - a.u[1]); const i = Math.max(0, B.findIndex(q => q.aku)), w = this.u[1] > 0; menang = !i && w; jd = menang ? 'Setoran paling gede!' : `Urutan ke-${i + 1}`; hd = w ? [60000, 30000, 15000][i] || 5000 : 0; this.poin(w ? [3, 2, 1][i] || 0 : 0); B = B.map(q => [q, `${rp(q.u[1])}, ${q.u[2]} orang`]); }
    else if (E.j === 'buron') { const lolos = E.h === 'lolos', ak = this.akuBuron(); menang = lolos === ak; jd = lolos ? ak ? 'Lu lolos!' : 'Buronannya lolos' : ak ? 'Lu ketangkep' : 'Ketangkep!'; x = lolos ? `${this.namaBuron()} berhasil kabur sampai waktu habis.` : `${this.namaBuron()} kesenggol 3 kali.`; hd = menang ? ak ? 70000 : 30000 + aku[1] * 10000 : 5000; this.poin(menang ? ak ? 3 : 1 + Math.min(2, aku[1]) : 0); B = L.map(q => [q, q.k === E.t ? 'Buronan' : `Nyenggol ${q.u[1]} kali`]); }
    else { const s = this.u[1] === 2, dsr = 70000 + E.L * 240, f = (.55 + .45 * E.rp / 100) * (E.br ? 1.15 : 1) * clamp(1 - aku[2] * .05, .6, 1); menang = s; jd = s ? E.br ? 'Sampai bareng!' : 'Rombongan sampai' : 'Lu ketinggalan'; x = `Konvoinya rapat ${Math.round(E.rp)}%.${E.br ? ' Bonus 15% karena sampai bareng.' : ''}`; hd = s ? Math.round(dsr * f * MAP.fare / 1000) * 1000 : 0; this.poin(s ? E.br && E.rp > 80 ? 3 : 2 : 0); B = L.map(q => [q, q.u[1] === 2 ? 'Sampai' : 'Belum sampai']); }
    if (hd) { earn(hd); G.rep += menang ? 5 : 2; } this.pulih(E); save(); menang ? snd.win() : snd.coin(); mabar.kirim(1); if (race || arena.aktif || adegan.on) return; if (ui.isOpen) ui.close();
    ui.open(ui.head(jd, MODE[E.j].n, 0) + `<div class="body mbr">${x ? `<p>${esc(x)}</p>` : ''}${B.map(([q, t], i) => `<p class="row ${q.aku ? 'aku' : ''}"><span><i class="mbw" style="--c:${q.w}"></i>${E.j === 'setor' ? i + 1 + '. ' : ''}${esc(q.nm)}${q.aku ? ' (lu)' : ''}</span><b>${esc(t)}</b></p>`).join('')}${hd ? `<div class="fine win"><span>${E.j === 'konvoi' ? 'Bayaran lu' : 'Hadiah'}</span><b>${rp(hd)}</b></div>` : ''}</div><footer>${btn('Lanjut narik', 'tutup', { c: mabar.h ? 'ghost' : 'red' })}${mabar.h ? btn(E.j === 'buron' ? 'Ronde lagi, gantian' : 'Main lagi', 'lagi', { c: 'red' }) : ''}</footer>`, { tutup: () => ui.close(), lagi: () => { ui.close(); const q = this.E; if (q) { this.lama = q.id; this.beres(); } this.mulai(E.j, E.du); } }, { cls: 'mbm', esc: () => ui.close() });
  },
  pulih(E) { if (!E.ikut || E.pulih) return; E.pulih = 1; for (let i = waits.length - 1; i >= 0; i--) if (waits[i].borong && !borong.jalan()) dropWait(i); for (let i = pax.length - 1; i >= 0; i--) if (pax[i].borong) pax.splice(i, 1); while (E.titip.length && pax.length < seats()) pax.push(E.titip.pop()); G.min = E.min; G.fokus = E.fok; ui.pax(); ui.hud(); },
  beres() { const E = this.E; if (!E) return; this.pulih(E); this.lama = E.id; this.E = null; this.u = null; this.hilang = 0; },
  stop() { if (mabar.h && this.E && this.E.f < 9) this.babak(9, 8, { h: 'bubar' }); },
  // ---- pilihan di layar Mabar ----
  panel(P) {
    const E = this.E, j = this.pilih.j || 'balap'; if (E && E.f < 9) return `<h3>Lagi main</h3><article class="item"><div><h3>${MODE[E.j].n}</h3><p>${E.ikut ? 'Lu ikut' : 'Lu ikut ronde berikutnya'}, sisa ${mnt(this.sisa())}</p></div>${mabar.h ? btn('Berhentiin', 'stop', { c: 'ghost' }) : ''}</article>`; if (!mabar.h) return null;
    const M = [['balap', 'Balapan'], ...Object.entries(MODE).map(([k, m]) => [k, m.n])], m = MODE[j]; return `<h3>Main apa?</h3><div class="chips">${M.map(([k, n]) => `<button data-act="mode:${k}" class="${k === j ? 'on' : ''}">${n}</button>`).join('')}</div>${m ? `<p>${m.d}</p><div class="chips">${m.pil.map(([v, n]) => `<button data-act="lama:${v}" class="${v === (this.pilih[j] ?? m.def) ? 'on' : ''}">${n}</button>`).join('')}</div>${btn('Mulai', 'acara', { c: 'red', dis: !P.length || !!mabar.B })}` : ''}`;
  }
};
