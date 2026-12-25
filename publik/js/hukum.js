// ===== Hukum jalanan: tiga kali nabrak orang atau motor, polisi dateng. Tiga kali ketangkep, angkot dikandangin =====
// Dikandangin bukan tamat: dipinjemin angkot butut sama juragan, narik sampai cukup buat nebus.
const HKM = { korban: 3, tanda: 3, lupa: 150, bersih: 3, cabut: 100000, tebus: 250000, parkir: 25000, maks: 6, sewa: 20000 };
const hukum = {
  L: [], T: null, g: null, tau: 0,
  D() { return G.hk || (G.hk = { t: 0, h: G.day, k: null }); }, sita() { return !!(G && G.hk && G.hk.k); },
  // ---- korban: motor yang jatuh atau orang yang keserempet, dan emang salah lu ----
  korban(apa, j) {
    if (mode !== 'drive' || acara.tutup() || arena.aktif || pemula.latihan() && G.day === 1) return; this.L = this.L.filter(q => clock - q.t < HKM.lupa); this.L.push({ t: clock, j }); const n = this.L.length; if (n < HKM.korban) return setTimeout(() => { if (mode === 'drive') ui.toast(`Nabrak ${apa}! ${n} dari ${HKM.korban}. ${n === HKM.korban - 1 ? 'Sekali lagi polisi dateng.' : j ? 'Bayar ganti rugi biar nggak dilaporin.' : 'Pelan-pelan, Mang.'}`, 1); }, 900);
    this.L = []; if (heat >= 1) { heat = Math.min(3, heat + .7); return ui.toast('Nabrak lagi! Polisinya nambah.', 1); } heat = 1.05; startChase('Udah nabrak tiga, ada yang lapor'); snd.whistle();
  },
  // orangnya pas di depan moncong (atau pantat pas mundur), bukan cuma kelewatan di samping
  pas(x, z) { const s = Math.sin(bus.h), k = Math.cos(bus.h), dx = x - bus.x, dz = z - bus.z; return Math.abs(dx * k - dz * s) < 1.2 && (dx * s + dz * k) * bus.f > 0; },
  damai(j) { const n = this.L.length; this.L = this.L.filter(q => q.j !== j); if (this.L.length < n && heat < 1) setTimeout(() => ui.toast('Damai. Dia nggak jadi lapor polisi.'), 1200); },
  // orang keserempet: nyungsep, terus bangun sendiri. w.jt = sisa waktu
  serempet(w, x, z) { if (w.jt > 0) return; w.jt = 2.9; suara.dari(x, z, JT.aduh, w.m.userData.id, { teriak: 1, v: .8, pasti: 1 }); ui.pop('Orang keserempet!', 1); G.rep = Math.max(0, G.rep - 3); this.korban('orang'); },
  nyungsep(m, w, dt) { if (!(w.jt > 0)) return null; w.jt -= dt; const e = 2.9 - w.jt, rb = e < .32 ? smooth(0, .32, e) * 1.5 : e < 1.7 ? 1.5 : 1.5 * (1 - smooth(1.7, 2.8, e)); m.rotation.order = 'YXZ'; m.rotation.x = w.jt > 0 ? -rb : 0; m.position.y += .13 * Math.min(1, rb); return e < .4 ? 'kaget' : e > 1.7 ? 'jongkok' : 'diam'; },
  // polisi lebih awas ke angkot yang udah ditandain
  awas() { return G.hk ? 1 + G.hk.t * .25 : 1; },
  // ---- ketangkep ----
  tandai() { this.L = []; if (this.sita()) return 0; const D = this.D(); D.t++; D.h = G.day; return D.t; },
  titik: (n, m = 3) => `<span class="ttd" role="img" aria-label="${n} dari ${m}">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`,
  pagi(ev) { const D = this.D(); if (D.t > 0 && !D.k && G.day - D.h >= HKM.bersih) { D.t--; D.h = G.day; ev.push(['Tiga hari nggak ketangkep. Satu tanda polisi dicabut.', 0]); } if (D.k) ev.push([`Angkot lu masih di kandang polisi. Tebusannya sekarang ${rp(this.harga())}.`, 0]); },
  harga() { const k = this.D().k; return k ? k.harga + Math.min(HKM.maks, Math.max(0, G.day - k.hari)) * HKM.parkir : 0; },
  BUTUT: { body: '#8b7f63', roof: '#6d675b', rim: '#7d7a72', pat: 'polos', text: 'SABAR', plate: 'D 1 JAM', velg: 'bintang' }, ISI: ['cfg', 'perf', 'cond', 'penyok', 'retak', 'bocor', 'serep', 'warisan'],
  kandangin() {
    const k = { hari: G.day, harga: Math.round(HKM.tebus * MAP.fare / 10000) * 10000 }; for (const n of this.ISI) k[n] = G[n]; G.hk = { t: 0, h: G.day, k }; Object.assign(G, { cfg: blankCfg({ ...this.BUTUT, route: k.cfg.route }), perf: { mesin: 0, ban: 0, rem: 0, kursi: 0, nos: 0 }, cond: 62, penyok: [], retak: 1, bocor: [], serep: 1, warisan: 0, fuel: Math.max(35, G.fuel) }); this.tau = 0; pax.length = 0; nav = navT = null; majuJam(45); bocor.batal(); bensin.batal(); this.pasang(); const p = this.T; if (p && !bus.tol) { Object.assign(bus, { ...p.dtg, vx: 0, vz: 0, f: 0, lat: 0 }); camH = bus.h; clearWaysNear(); } newBus(); save(); ui.hud();
  },
  bebas() { const k = this.D().k; if (!k) return; for (const n of this.ISI) G[n] = k[n]; G.cond = Math.max(45, G.cond || 0); G.hk = { t: 0, h: G.day, k: null }; this.pasang(); newBus(); save(); ui.hud(); snd.win(); ui.big('ANGKOT BALIK!'); ui.toast('Tanda polisinya bersih lagi. Jaga baik-baik, Mang!'); },
  // ---- pos polisi di pinggir jalan ----
  cari() {
    const r = place('rumah') || PLACES[0], B = []; for (const e of JR.jalan) { if (e.L < 56) continue; for (const s of [.4, .5, .6]) for (const sd of [1, -1]) { const h = sd > 0 ? e.i * 2 : e.i * 2 + 1, c = JR.titik(e.i, e.L * s, 0), d = Math.hypot(c.x - r.x, c.z - r.z); if (d < 70 || d > 420 || PLACES.some(p => Math.hypot(p.x - c.x, p.z - c.z) < 32) || CHS.some(p => Math.hypot(p.x - c.x, p.z - c.z) < 22) || nyebrang.a && Math.hypot(nyebrang.a.x - c.x, nyebrang.a.z - c.z) < 26) continue; B.push({ h, s: sd > 0 ? e.L * s : e.L * (1 - s), d }); } }
    B.sort((a, b) => a.d - b.d); for (const q of B) { let ok = 1; for (const a of [-5, -2.5, 0, 2.5, 5]) for (const l of [5.2, 7.5]) { const p = JR.pos(q.h, q.s + a, l); if (!pijak.lega(p.x, p.z)) ok = 0; } if (ok) return q; } return B[0] || null;
  },
  pasang() {
    this.sg = G; this.ss = this.sita();
    if (this.g) { trash(this.g); this.g = null; } for (const t of this.tg || []) t.off = 1; this.tg = []; this.T = null; if (!world.root || !G) return; const kota = MAP.id; if (this.km !== kota) { this.km = kota; this.q = this.cari(); } const q = this.q; if (!q) return;
    const c = JR.pos(q.h, q.s, 0), o = JR.pos(q.h, q.s, 7.7), lx = (o.x - c.x) / 7.7, lz = (o.z - c.z) / 7.7, h = c.h, ty = pijak.tanah(o.x, o.z), W = (l, a) => [c.x + lx * l + Math.sin(h) * a, c.z + lz * l + Math.cos(h) * a], g = this.g = new T.Group(), K = new Builder(), muka = Math.atan2(-lx, -lz); world.root.add(g);
    // gardu, papan nama, kerucut
    { const [x, z] = W(8.1, -3.6); K.box(x, ty, z, 1.7, 2.3, 1.7, '#e9ecef', muka).box(x, ty + .02, z, 1.76, .7, 1.76, '#1d3f7a', muka).box(x, ty + 2.3, z, 2.2, .16, 2.2, '#1d3f7a', muka); const [a, b] = W(7.22, -3.6); K.box(a, ty + 1.05, b, 1.1, .8, .06, '#15202b', muka); this.tg.push(tiang(x, z, 1)); }
    for (const a of [-1.15, 1.15]) { const [x, z] = W(7.0, .6 + a); K.box(x, ty, z, .07, 2.2, .07, '#5b6166', muka); }
    const sit = this.sita(); if (sit) for (const [l, a] of [[4.0, 3.1], [5.9, 3.2], [4.0, -3.1], [5.9, -3.2]]) { const [x, z] = W(l, a); K.add(CONE, x, 0, z, .3, .62, .3, '#ff6a14').box(x, 0, z, .36, .04, .36, '#1b1d1f'); }
    g.add(K.mesh(undefined, true)); const pp = new T.Mesh(new T.PlaneGeometry(2.4, .78), new T.MeshLambertMaterial({ side: 2, map: textTex(512, 166, (x, w, t) => { x.fillStyle = '#1d3f7a'; x.fillRect(0, 0, w, t); x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(9, 9, w - 18, t - 18); x.fillStyle = '#fff'; fitText(x, sit ? 'KANDANG POLISI' : 'POS POLISI', w / 2, t / 2 + 6, w - 60, 96, SIGNFONT); }) })); { const [x, z] = W(6.96, .6); pp.position.set(x, ty + 1.95, z); pp.rotation.y = muka; g.add(pp); }
    const m = this.p = makePerson({ av: 'polisi' }), P = W(7.5, 2.9); m.position.set(P[0], ty, P[1]); m.rotation.y = muka; g.add(m); this.tg.push(tiang(P[0], P[1], .3, { orang: 1 }));
    if (sit) {   // angkot lu, rodanya digembok
      const [x, z] = W(5.05, 0), a = this.a = makeAngkot(G.hk.k.cfg, null, -1); a.position.set(x, 0, z); a.rotation.y = h; a.userData.drv.visible = false; a.userData.rinci = a.userData.rinci.filter(o => o !== a.userData.drv); g.add(a); const gb = new T.Group(), ku = new T.MeshStandardMaterial({ color: '#ffc21a', roughness: .5, metalness: .2 }), A = rangka(a), kk = a.userData.kaki[0].position; for (const [w, t, r] of [[.72, .1, .7], [.72, .1, -.7]]) { const b = new T.Mesh(new T.BoxGeometry(w, t, .07), ku); b.rotation.z = r; gb.add(b); } const pl = new T.Mesh(new T.CylinderGeometry(.17, .17, .1, 20).rotateX(Math.PI / 2), ku); gb.add(pl); gb.position.set(kk.x, kk.y, kk.z + Math.sign(kk.z) * .2); A.add(gb); for (const s of [-1.3, 0, 1.3]) { const [u, v] = W(5.05, s); this.tg.push(tiang(u, v, .85)); }
    }
    cermin(g); { const [x, z] = W(3, 0), D = W(3, -9.5); this.T = { id: 'kandang', x, z, h, name: sit ? 'Kandang polisi' : 'Pos polisi', act: sit ? 'Tebus angkot' : 'Lapor polisi', col: '#2a6bff', kandang: 1, dtg: { x: D[0], z: D[1], h } }; }
  },
  dekat() { const T_ = this.T; return T_ && !bus.tol && (this.sita() || G.hk && G.hk.t > 0) && Math.hypot(T_.x - bus.x, T_.z - bus.z) < 7 ? T_ : null; },
  tik(dt) {
    if (!G) return; if (this.sg !== G || this.ss !== this.sita() || this.km !== MAP.id) this.pasang(); if (!this.g) return; const d = Math.hypot(this.T.x - bus.x, this.T.z - bus.z); this.g.visible = d < 130 && !arena.aktif; if (d < 60 && this.g.visible) act(this.p, d < 9 ? 'ajak' : 'diam', dt, { d });
    if (this.sita() && !this.tau && mode === 'drive' && !ui.isOpen && !pax.length && heat < 1 && G.money >= this.harga() + 20000 && !misi.r && !kejadian.r && !sprint && !tugas) { this.tau = 1; nav = this.T; ui.toast('Duitnya udah cukup buat nebus! Ikutin panah ke kandang polisi.'); }
  },
  // stiker di pantat angkot, makin banyak makin malu-maluin
  tempel(m) {
    const n = G && G.hk && !G.hk.k ? G.hk.t : 0; if (!n || !m) return; const mt = new T.MeshStandardMaterial({ roughness: .7, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, map: textTex(256, 150, (x, w, t) => { x.fillStyle = '#d3202a'; x.fillRect(0, 0, w, t); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(9, 9, w - 18, t - 18); x.fillStyle = '#fff'; fitText(x, 'DITANDAI', w / 2, 58, w - 50, 58, SIGNFONT); fitText(x, `${n} DARI ${HKM.tanda}`, w / 2, 108, w - 90, 44, SIGNFONT); }) }); for (let i = 0; i < n; i++) { const s = new T.Mesh(new T.PlaneGeometry(.29, .17), mt); s.position.set(-2.062, .965, (i ? -1 : 1) * .415); s.rotation.set(0, -Math.PI / 2, 0); s.rotateZ(i ? -.09 : .06); m.userData.body.add(s); }
  },
  // yang nggak bisa pakai angkot pinjaman
  tolak(apa) { if (!this.sita()) return false; snd.tone(180, .12, 'square', .08); ui.toast(`${apa} nggak bisa pakai angkot pinjaman. Tebus dulu angkot lu, ${rp(this.harga())}.`, 1); return true; },
  teks() { const h = this.harga(), k = h - G.money; return k > 0 ? `Nebus angkot ${rp(h)}, kurang ${rp(k)}` : `Duit cukup! Tebus angkot di kandang polisi`; }
};
Object.assign(ui, {
  // ---- ditilang ----
  busted(st, done) {
    const f = 40000 + st * 60000, butut = hukum.sita(), n = hukum.tandai(), habis = n >= HKM.tanda, kata = t => suara.ngomong(t, { s: 'polisi', v: .55, pasti: 1, utama: 1 }); snd.whistle();
    const take = (u, msg) => { G.money -= u; if (G.money < 0) { G.debt -= G.money; G.money = 0; } this.close(); done(); newBus(); save(); this.toast(msg); };
    if (habis) { kata('Udah tiga kali. Angkotnya saya bawa!'); return this.open(this.head('Tiga kali, Pak Sopir', 'Angkotnya dibawa ke kandang polisi', 0) + `<div class="body"><div class="fine"><span>Tanda polisi</span>${hukum.titik(3)}</div><p>Angkot ini udah ditandain dua kali, dan sekarang ketangkep lagi. Tilangnya nggak usah dibayar, tapi angkotnya dikandangin sampai ditebus.</p></div><footer>${btn('Pasrah', 'ok', { c: 'red' })}</footer>`, { ok: () => { this.close(); done(); hukum.kandangin(); this.disita(); } }, { cls: 'aside', esc: () => $('[data-act=ok]').click() }); }
    kata(n === 2 ? 'Sekali lagi ketangkep, angkotnya saya kandangin!' : 'Selamat siang, Pak Sopir. Surat-suratnya?');
    this.open(this.head('Selamat siang, Pak Sopir', butut ? 'Boleh lihat surat-suratnya?' : n === 2 ? 'Sekali lagi ketangkep, angkotnya dikandangin!' : 'Angkot lu ditandain. Tiga tanda, dikandangin.', 0) + `<div class="body"><div class="fine"><span>Denda tilang</span><b>${rp(f)}</b></div>${butut ? '' : `<div class="fine"><span>Tanda polisi</span>${hukum.titik(n)}</div><p>Satu tanda hilang kalau ${HKM.bersih} hari nggak ketangkep.</p>`}<p>Kalau uangmu kurang, sisanya jadi utang ke juragan. Pasang muka melas bisa bikin denda separuh, bisa juga malah naik.</p></div><footer>${btn('Pasang muka melas', 'melas', { c: 'ghost' })}${btn('Bayar tilang', 'bayar', { c: 'red' })}</footer>`, { bayar: () => take(f, 'Tilang dibayar. Hati-hati di jalan!'), melas: () => Math.random() < .42 ? take(f / 2, 'Pak polisi iba. Denda tinggal separuh!') : take(f * 1.4, 'Nggak mempan. Denda malah naik!') }, { cls: 'aside' });
  },
  // ---- abis dikandangin ----
  disita() {
    const k = G.hk.k; suara.ngomong('Nih, pakai yang butut dulu. Jangan dirusakin!', { s: 'juragan', v: .55, pasti: 1, utama: 1 });
    this.open(this.head('Angkot lu dikandangin', 'Tapi dapur tetap harus ngebul', 0) + `<div class="body kdgB"><div class="kdg"><figure><img src="${this.shot(k.cfg)}" alt="Angkot lu"><figcaption>Di kandang polisi</figcaption></figure><figure><img src="${this.shot(G.cfg)}" alt="Angkot pinjaman"><figcaption>Pinjaman juragan</figcaption></figure></div><div><p>Juragan Haji minjemin angkot butut. Jalannya lebih pelan dan sewanya ${rp(HKM.sewa)} sehari, tapi masih bisa buat narik.</p><div class="fine"><span>Tebusan</span><b>${rp(hukum.harga())}</b></div><p class="mut">Naik ${rp(HKM.parkir)} tiap hari, paling banyak ${rp(k.harga + HKM.maks * HKM.parkir)}. Modifnya aman, nggak ada yang hilang. Bengkel modif, lomba gaya, dan Daftar Hitam ditutup dulu sampai ditebus.</p></div></div><footer>${btn('Tebus sekarang', 'tebus', { c: 'ghost' })}${btn('Narik dulu', 'tutup', { c: 'red' })}</footer>`, { tutup: () => this.close(), tebus: () => this.tebus() }, { cls: 'wide', esc: () => this.close() });
  },
  tebus() {
    if (!hukum.sita()) return this.cabutTanda(); const k = G.hk.k, h = hukum.harga(), u = Math.round(h * 1.2 / 5000) * 5000, bisa = G.debt + u < DEBT_MAX, hr = Math.min(HKM.maks, G.day - k.hari);
    this.open(this.headL('Kandang polisi', 'Angkotnya digembok, tapi utuh') + `<div class="body kdgB"><div class="kdg satu"><figure><img src="${this.shot(k.cfg)}" alt="Angkot lu"></figure></div><div><p class="row"><span>Tebusan</span><b>${rp(k.harga)}</b></p><p class="row"><span>Parkir ${hr} hari</span><b>${rp(h - k.harga)}</b></p><div class="fine"><span>Total</span><b>${rp(h)}</b></div><p class="mut">${G.money < h ? `Duit lu kurang ${rp(h - G.money)}. ${bisa ? `Juragan mau nalangin, tapi jadi utang ${rp(u)}.` : 'Utang lu udah kebanyakan, juragan nggak mau nalangin.'}` : 'Begitu dibayar, semua tanda polisi dihapus.'}</p></div></div><footer>${btn('Nanti aja', 'tutup', { c: 'ghost' })}${G.money < h ? btn(`Talangin juragan<small>utang ${rp(u)}</small>`, 'utang', { c: 'red', dis: !bisa }) : btn(`Tebus<small>${rp(h)}</small>`, 'bayar', { c: 'red' })}</footer>`, { tutup: () => this.close(), bayar: () => { G.money -= h; this.close(); hukum.bebas(); }, utang: () => { G.debt += u; this.close(); hukum.bebas(); } }, { cls: 'wide', esc: () => this.close() });
  },
  cabutTanda() {
    const n = hukum.D().t; if (!n) return this.toast('Angkot lu bersih, Mang.'); this.open(this.head('Pos polisi', 'Mau lapor diri, Pak Sopir?') + `<div class="body"><div class="fine"><span>Tanda polisi</span>${hukum.titik(n)}</div><p>Bayar denda administrasi, satu tanda dicabut. Atau gratis, asal ${HKM.bersih} hari nggak ketangkep.</p></div><footer>${btn('Nggak dulu', 'tutup', { c: 'ghost' })}${btn(`Cabut satu<small>${rp(HKM.cabut)}</small>`, 'ok', { c: 'red', dis: G.money < HKM.cabut })}</footer>`, { tutup: () => this.close(), ok: () => { G.money -= HKM.cabut; G.hk.t--; G.hk.h = G.day; this.close(); newBus(); snd.coin(); save(); this.hud(); this.toast(G.hk.t ? 'Satu tanda dicabut.' : 'Bersih! Nggak ada tanda lagi.'); } }, { esc: () => this.close() });
  },
  // bengkel pas pakai angkot pinjaman: servis doang
  servisButut() { const n = Math.ceil(100 - G.cond) * 900; this.open(this.head('Bengkel', 'Montirnya geleng-geleng lihat angkot pinjaman') + `<div class="body"><p>Yang begini nggak bisa dimodif, cuma bisa dibenerin. Modif lu nunggu di kandang polisi.</p><div class="fine"><span>Kondisi</span><b>${Math.round(G.cond)}%</b></div></div><footer>${btn('Tutup', 'tutup', { c: 'ghost' })}${btn(`Servis<small>${rp(n)}</small>`, 'ok', { c: 'red', dis: G.cond > 97 || G.money < n })}</footer>`, { tutup: () => this.close(), ok: () => { G.money -= n; G.cond = 100; G.retak = 0; G.penyok = []; G.bocor = []; this.close(); newBus(); snd.coin(); save(); this.toast('Lumayan, bunyinya tinggal separuh.'); } }, { esc: () => this.close() }); }
});
