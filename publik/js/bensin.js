// ===== Kehabisan bensin: telepon Kang Bensin, suruh kenek beli, atau dorong =====
// telepon Kang Bensin: mamang yang nelepon, Kang Bensin yang jawab di ujung sana
const TELP_KB = [
  [['mamang', 'Halo, Kang Bensin? Mogok nih, bensin habis.'], ['kb', 'Lagi-lagi, Mang. Posisinya di mana?'], ['mamang', 'Di pinggir jalan, nggak bisa ke mana-mana.'], ['kb', 'Siap. Tunggu di situ, saya meluncur.']],
  [['mamang', 'Kang, tolongin. Jarum bensinnya udah tidur.'], ['kb', 'Jarumnya apa sopirnya yang tidur, Mang?'], ['mamang', 'Dua-duanya. Cepetan ya, Kang.'], ['kb', 'Oke, siapin uang pas ya.']],
  [['mamang', 'Kang, ini gw. Biasa, haus lagi.'], ['kb', 'Angkotnya apa Mamang yang haus?'], ['mamang', 'Angkotnya. Kalau gw udah ngopi.'], ['kb', 'Hahaha. Berangkat sekarang, Mang!']],
  [['mamang', 'Halo, Kang. Masih buka nggak?'], ['kb', 'Masih, Mang. Saya mah nggak pernah tutup.'], ['mamang', 'Kirimin bensin ya. Angkot gw mogok.'], ['kb', 'Siap. Jangan ditinggal tidur ya.']]
];
const KB = { isi: 40, harga: 60000 }, KN = { isi: 30, per: 900, jajan: 5000 };
const bensin = {
  m: null, k: null, ditawari: false,   // m = motor Kang Bensin, k = kenek yang lagi jalan kaki
  aktif() { return !!(this.m && this.m.f0 !== 'pulang' || this.k); },
  jerigen(c) { return ALAT.jerigen(c); },
  sisi(la, al) { const s = Math.sin(bus.h), c = Math.cos(bus.h); return [bus.x + s * al + c * la, bus.z + c * al - s * la]; },
  pom(dari = bus) { return PLACES.filter(p => /^spbu/.test(p.id)).map(p => ({ p, d: misi.jarak(dari.x, dari.z, p.x, p.z) })).sort((a, b) => a.d - b.d)[0]; },
  batal() { jatoh.batal(); if (this.m) { if (this.m.f0 === 'isi') this.separuh(this.m); trash(this.m.c.mesh); if (this.m.o) trash(this.m.o); if (this.m.j) this.buangJ(this.m.j); this.m = null; } if (this.k) { trash(this.k.g); if (this.k.j) this.buangJ(this.k.j); this.k = null; } if (busMesh && busMesh.userData.ken) busMesh.userData.ken.visible = true; this.ditawari = false; },
  telepon() {
    snd.start(); for (const t of [0, .5]) { snd.tone(440, .32, 'sine', .12, t); snd.tone(480, .32, 'sine', .12, t); } const o = JR.N.filter(n => { if (n.ujung) return 0; const d = JR.jarak(n.x, n.z, bus.x, bus.z); return d > 75 && d < 190; }), q = pick(o.length ? o : JR.N.filter(n => !n.ujung)), r = JR.rute(q.x, q.z, bus.x, bus.z), c = newCar({ x: q.x, z: q.z, h: JR.pos(r.h[0], r.s0).h, moto: 1, mesh: makeCar('motor', '#1c7a3e') }); scene.add(c.mesh);
    const j = this.jerigen('#1f5f9c'); j.position.set(.0, 1.16, -.82); j.rotation.y = 0; c.mesh.userData.body.add(j); this.m = { c, f0: 'datang', t: 0, jb: j }; telpon.sambung(kocok(TELP_KB, 'telpkb')); ui.toast('Kang Bensin lagi ke sini. Tunggu di tempat ya!');
  },
  suruh() {
    const p = this.pom().p, kn = kenek(), diri = tanpaKenek(), g = makePerson({ av: diri ? 'mamang' : G.kenek }); g.scale.setScalar(.95); const [x, z] = this.sisi(1.5, -.2), j = this.jerigen('#c4291f'); scene.add(g); g.add(j); this.k = { g, j, x, z, h: bus.h + Math.PI / 2, f: 'pergi', t: 0, p, kn, diri, per: KN.per * kn.per, n: Math.min(KN.isi, Math.floor((G.money - kn.jajan) / (KN.per * kn.per))) }; if (diri) return ui.say('kenek', 'Ya udah, gw jalan sendiri. Titip angkotnya ya!'); ui.say('kenek', pick(['Siap, Mang! Jagain sandal saya.', 'Lagi-lagi saya. Ya udah, Mang.', 'Oke Mang, kembaliannya buat saya ya!']));
  },
  buangJ(j) { if (!j) return; if (j.tutup) trash(j.tutup); trash(j); },
  bayar(n) { G.money -= n; if (G.money < 0) { G.debt -= G.money; G.money = 0; return 1; } return 0; },
  // yang udah masuk tangki tetap dibayar, walaupun angkotnya keburu jalan
  separuh(m) { const n = Math.round(KB.harga * m.n / KB.isi / 1000) * 1000; if (n) this.bayar(n); return n; },
  isi(n) { G.fuel = Math.min(100, G.fuel + n); warned = 0; this.ditawari = false; },
  tik(dt) {
    const mogok = G.fuel <= 0; if (mogok && !this.ditawari && !this.aktif() && Math.abs(bus.f) < 1 && heat < 1 && !sprint && !tugas && !ui.isOpen && mode === 'drive') { this.ditawari = true; ui.bensin(); }
    if (this.m) this.tikMotor(dt); if (this.k) this.tikKenek(dt); const K = busMesh.userData.ken; if (K) K.visible = !this.k && !bocor.g;
  },
  tikMotor(dt) {
    const m = this.m, c = m.c; if (m.f0 === 'datang' && telpon.L && !telpon.id) { m.t = 0; c.mesh.visible = false; return; } c.mesh.visible = true; m.t += dt;   // teleponnya kelar dulu, baru berangkat
    const al = (c.x - bus.x) * Math.sin(bus.h) + (c.z - bus.z) * Math.cos(bus.h);
    if (m.f0 === 'datang') {
      const [px, pz] = this.sisi(-2.55, al > 0 ? .4 : -1.4), d = Math.hypot(px - c.x, pz - c.z), [tx, tz, e, mid] = navStep(c.x, c.z, px, pz); if (m.t > 45 && d > 16) { const [a, b] = this.sisi(-2.5, -11); Object.assign(c, { x: a, z: b, h: bus.h, vx: 0, vz: 0, f: 0 }); m.t = 20; }
      if (d < 7 && Math.abs(bus.f) < 1) { m.f0 = 'parkir'; m.t = 0; m.a = [c.x, c.z, c.h]; m.b = [px, pz, bus.h + (al > 0 ? Math.PI : 0)]; } else driveTo(c, tx, tz, d < 18 ? Math.max(5, Math.abs(bus.f) + 3) : mid && e < 18 ? 8 : 15.5, { acc: 9, grip: 8, brake: 20 }, dt);
    } else if (m.f0 === 'parkir') {
      const e = smooth(0, 1, m.t / 1.1); c.x = lerp(m.a[0], m.b[0], e); c.z = lerp(m.a[1], m.b[1], e); c.h = m.a[2] + wrap(m.b[2] - m.a[2]) * e; c.f = 3 * (1 - e); c.vx = c.vz = 0;
      if (m.t > 1.15) { m.f0 = 'isi'; m.t = 0; m.n = 0; c.f = 0; const r = c.mesh.userData.rider; if (r) r.visible = false; m.jb.visible = false; m.o = makePerson({ av: 'ojek', helm: '#1c7a3e' }); m.j = this.jerigen('#1f5f9c'); scene.add(m.o, m.j); layani.balas = { t: .1, b: ['pax', kocok(['Bensin, Mang! Untung sinyal lagi bagus.', 'Mogok lagi, mogok lagi. Langganan saya nih.', 'Isi dulu, curhatnya nanti.', 'Nih, Mang. Masih anget dari pom.']), { av: 'ojek', nm: 'Kang Bensin', x: c.x, z: c.z }], lalu: ['mamang', kocok(['Makasih, Kang. Penyelamat banget.', 'Cepat juga lu, Kang.', 'Besok-besok gw isi dari pagi deh.'])] }; }
    } else if (m.f0 === 'isi') {
      if (Math.abs(bus.f) > 1.5) { const n = this.separuh(m); this.pulang(m, `Kang Bensin ditinggal. Yang udah masuk tetap dibayar, ${rp(n)}.`); return; } this.nuang(m.o, m.j, -1, dt, m.t, m.n / KB.isi); const s = Math.min(KB.isi - m.n, KB.isi / 4.2 * dt); m.n += s; G.fuel = Math.min(100, G.fuel + s);
      if (m.t > 4.4) { const u = this.bayar(KB.harga); this.isi(0); snd.coin(); ui.pop('Bensin +' + KB.isi + '%'); this.pulang(m, u ? `Uangmu kurang, sisanya masuk utang. Total ${rp(KB.harga)}` : `Bayar Kang Bensin ${rp(KB.harga)}`); }
    } else { const q = m.kab || (m.kab = [...PLACES].sort((a, b) => Math.hypot(b.x - c.x, b.z - c.z) - Math.hypot(a.x - c.x, a.z - c.z))[0]), [tx, tz, e, mid] = navStep(c.x, c.z, q.x, q.z); driveTo(c, tx, tz, mid && e < 18 ? 8 : 14, { acc: 9, grip: 8, brake: 20 }, dt); if (m.t > 25 || Math.hypot(c.x - bus.x, c.z - bus.z) > 80 || m.t > 5 && !kelihatan(c.x, c.z)) { trash(c.mesh); this.m = null; return; } }
    c.mesh.position.set(c.x, 0, c.z); c.mesh.rotation.y = c.h; poseCar(c, dt);
  },
  pulang(m, t) { m.f0 = 'pulang'; m.t = 0; if (m.o) trash(m.o); if (m.j) this.buangJ(m.j); m.o = m.j = null; const r = m.c.mesh.userData.rider; if (r) r.visible = true; m.jb.visible = true; ui.toast(t); snd.horn(0); save(); },
  // nuangin jerigen ke lubang tangki di buritan samping. sd: 1 kiri, -1 kanan
  nuang(o, j, sd, dt, t, sisa = 0) { tuangJerigen(o, j, -sd, dt, t, sisa); },
  tikKenek(dt) {
    const k = this.k, g = k.g; k.t += dt; const lari = (tx, tz, sel) => { if (!k.jl || k.jf !== k.f) { k.jf = k.f; const r = JR.rute(k.x, k.z, tx, tz); k.jl = JR.garis(r.h, r.s0, r.s1, 0).L.filter((q, i) => i % 5 === 4); if (Math.hypot(tx - k.x, tz - k.z) < 16) k.jl = []; } while (k.jl.length && Math.hypot(k.jl[0][0] - k.x, k.jl[0][1] - k.z) < 9.6) k.jl.shift(); const mid = k.jl.length, [nx, nz] = mid ? k.jl[0] : [tx, tz], e = Math.hypot(nx - k.x, nz - k.z); let gx = nx, gz = nz; if (mid || e > 16) { const d = Math.hypot(nx - k.x, nz - k.z) || 1; gx += (nz - k.z) / d * 6.4; gz -= (nx - k.x) / d * 6.4; } [gx, gz] = jalanKe(k.x, k.z, gx, gz); const h = Math.atan2(gx - k.x, gz - k.z), jauh = Math.hypot(k.x - bus.x, k.z - bus.z) > 50, v = (jauh ? 26 : k.f === 'balik' ? 5.6 : 6.4) * k.kn.lari; k.h += wrap(h - k.h) * Math.min(1, dt * 9); k.x += Math.sin(h) * v * dt; k.z += Math.cos(h) * v * dt; dorong(k, .26); g.position.set(k.x, Math.abs(k.x) < 1e4 ? this.lantai(k.x, k.z) : 0, k.z); g.rotation.y = k.h; g.visible = Math.hypot(k.x - bus.x, k.z - bus.z) < 85; if (g.visible) { g.updateWorldMatrix(true, true); const isi = k.f === 'balik', ph = g.userData.clip === 'lari' || g.userData.clip === 'lariF' ? g.userData.ct / CLIP[g.userData.clip].dur * Math.PI * 2 : clock * 9; act(g, 'jalan', dt, { v: (isi ? 5.4 : 6.2) * k.kn.lari, d: Math.max(3, Math.hypot(k.x - cam.position.x, k.z - cam.position.z)), ...bawaJerigen(g, isi, ph) }); tentengJerigen(g, k.j, dt, isi); } k.j.visible = g.visible; return Math.hypot(tx - k.x, tz - k.z) < sel; };
    if (k.f === 'pergi') { if (lari(k.p.x, k.p.z, 9) || k.t > 45) { k.f = 'beli'; k.t = 0; } }
    else if (k.f === 'beli') { if (k.t > 3) { if (k.n * k.per + k.kn.jajan > G.money) k.n = Math.max(0, Math.floor((G.money - k.kn.jajan) / k.per)); k.harga = Math.min(G.money, Math.round(k.n * k.per + k.kn.jajan)); G.money -= k.harga; k.f = 'balik'; k.t = 0; } }
    else if (k.f === 'balik') { const [x, z] = this.sisi(1.42, -1.62); if (k.t > 45 && Math.hypot(k.x - bus.x, k.z - bus.z) > 24) { const p = this.sisi(3, -20); k.x = p[0]; k.z = p[1]; k.t = 30; k.jl = null; } if (lari(x, z, .6) || k.t > 60) { if (Math.abs(bus.f) < 1.5) { k.f = 'isi'; k.t = 0; k.m = 0; ui.say('kenek', k.diri ? 'Hah... hah... berat juga ternyata.' : pick(['Hah... hah... nih, Mang!', 'Antrenya panjang, Mang!', 'Saya beli cilok sekalian ya, Mang.'])); } } }
    else { this.nuang(g, k.j, 1, dt, k.t, k.m / Math.max(1, k.n)); const s = Math.min(k.n - k.m, k.n / 3.4 * dt); k.m += s; G.fuel = Math.min(100, G.fuel + s); if (k.t > 3.6) { this.isi(0); snd.coin(); ui.pop(`Bensin +${k.n}%`); { const c = k.diri ? sendiri.maling() : ''; ui.toast(k.diri ? `Beli bensin ${rp(k.harga)}.${c}` : `${k.kn.n} beli bensin ${rp(k.harga)}${k.kn.jajan ? ', sudah sama jajannya' : ', hasil nawar'}`, !!c); } trash(g); this.buangJ(k.j); this.k = null; save(); } }
  },
  lantai(x, z) { return JR.trotoar(x, z) ? .13 : 0; },
  teks() { const k = this.k, m = this.m; if (k) return { j: k.diri ? 'Beli bensin sendiri' : 'Nunggu ' + k.kn.n, x: { pergi: `${k.diri ? 'Jalan' : 'Lari'} ke ${k.p.name}`, beli: 'Lagi antre bensin', balik: 'Balik bawa jerigen', isi: 'Lagi nuangin' }[k.f], p: k.f === 'isi' ? '' : `${Math.round(Math.hypot(k.x - bus.x, k.z - bus.z))} m` }; if (m && m.f0 !== 'pulang') return { j: 'Nunggu Kang Bensin', x: m.f0 === 'datang' ? 'Lagi di jalan, tunggu di tempat' : 'Lagi nuangin', p: m.f0 === 'datang' ? `${Math.round(Math.hypot(m.c.x - bus.x, m.c.z - bus.z))} m` : '' }; return null; }
};
ui.bensin = function () {
  if (this.isOpen || race || panggung.aktif) return; if (heat >= 1) return this.toast('Lagi dikejar polisi, nggak ada yang mau datang!', 1); if (sprint || tugas) return this.toast('Beresin dulu yang ini, Mang'); if (bensin.aktif()) return this.toast('Sabar, bensinnya lagi di jalan'); if (G.fuel > 85) return this.toast('Tangki masih penuh, Mang');
  const q = bensin.pom(), kn = kenek(), ada = G.kenek !== 'none', per = KN.per * kn.per, n = Math.min(KN.isi, Math.floor((G.money - kn.jajan) / per)), mogok = G.fuel <= 0;
  this.open(this.head(mogok ? 'Mogok, Mang!' : 'Butuh bensin?', `Tangki ${Math.round(G.fuel)}%, uang ${rp(G.money)}`) + `<div class="body">${bar(G.fuel, 'big' + (G.fuel < 25 ? ' low' : ''))}
    <article class="item"><div><h3>Telepon Kang Bensin</h3><p>Datang naik motor, isi ${KB.isi}%. Lebih mahal, tapi cepat${G.money < KB.harga ? '. Uang kurang? Sisanya jadi utang' : ''}.</p></div>${btn(`Telepon<small>${rp(KB.harga)}</small>`, 'telp', { c: 'red' })}</article>
    <article class="item"><div><h3>${ada ? `Suruh ${kn.n} beli` : 'Jalan kaki sendiri'}</h3><p>${n < 5 ? 'Uangmu belum cukup buat beli bensin.' : ada ? `Lari ke ${q.p.name}, sekitar ${Math.round(q.d / 10) * 10} meter. Isi ${n}%, lebih murah.` : `Ke ${q.p.name}, sekitar ${Math.round(q.d / 10) * 10} meter. Lama, angkot ditinggal kosong, ${pax.length ? 'penumpang bisa turun duluan.' : 'laci bisa dibuka orang.'}`}</p></div>${btn(`${ada ? 'Suruh' : 'Jalan'}<small>${rp(Math.round(Math.max(5, n) * per + kn.jajan))}</small>`, 'suruh', { c: 'blue', dis: n < 5 })}</article>
    ${mogok ? `<article class="item"><div><h3>Dorong aja</h3><p>${ada ? `${kn.n} dorong dari belakang sambil kamu tahan gas. Gratis, tapi pelan banget.` : 'Lu turun, dorong sendiri. Tahan gas. Gratis, tapi pelannya minta ampun.'}</p></div>${btn('Dorong', 'tutup', { c: 'ghost' })}</article>` : ''}</div>`, { tutup: () => this.close(), telp: () => { this.close(); bensin.telepon(); }, suruh: () => { this.close(); bensin.suruh(); } }, { esc: () => this.close() });
};
