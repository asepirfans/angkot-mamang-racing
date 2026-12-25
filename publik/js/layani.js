// ===== Obrolan di angkot. Aturannya satu: tiap ada yang ngomong, ada yang nyaut =====
// Naik: kenek nyamperin, nanya tujuan, dijawab, dianter ke pintu. Turun: ditagih ongkos, dijawab. Sisanya disautin mamang atau penumpang.
const PANGGIL = { ibu: 'Bu', bude: 'Bu', teteh: 'Teh', mahasiswi: 'Teh', rini: 'Teh', sd_l: 'Dek', sd_p: 'Dek', bapak: 'Pak', pakde: 'Pak', rt: 'Pak', tani: 'Pak' }, SEBUTAN = { Bu: 'Ibu', Teh: 'Teteh', Dek: 'Adek', Pak: 'Bapak', Bang: 'Abang' };
const layani = {
  on: 0, w: null, f: '', t: 0, L: [], i: 0, siapa: null, akhir: -99, balas: null, nanti: null, dalam: 0,
  JAWAB: ['Lewat dong! Ayo naik, saya bukain.', 'Pas banget, kita ke sana. Naik, naik!'], NAIK: ['Awas kepalanya ya.', 'Geser dikit, masih ada yang naik.'], SINI: ['Mang, sini mang!', 'Tungguin, Mang!'],
  MM: { jalan: 'Siap, berangkat!', maaf: 'Maaf, maaf. Remnya telat.', pegang: 'Pegangan semuanya!', santai: 'Santai, udah biasa.', sepi: 'Sepi. Kita jalan lagi aja.', liat: 'Iya, gw liat.', oke: 'Oke, siap.', sabar: 'Sabar, bentar lagi sampai.' },
  sibuk() { return !!this.on || !!this.balas || clock - this.akhir < 2.5; }, av(w) { return w && (w.av || w.m && w.m.userData.id) || 'ibu'; }, panggil(w) { return PANGGIL[this.av(w)] || 'Bang'; },
  boleh() { return mode === 'drive' && G.kenek !== 'none' && !race && !cine && !bensin.k && !bocor.g && heat < 1 && !acara.tutup() && !borong.jalan(); },
  // ---- penumpang naik. jemput = keneknya turun nyamperin dulu. Kalau nggak, ngobrolnya sambil penumpangnya jalan ke pintu ----
  mulai(w, jemput) {
    if (this.on || !jemput && (this.balas || clock - this.bt < 3) || !this.boleh() || w.borong || w.st !== 'go' && pax.length + waits.filter(q => q.st === 'go' && q !== w).length >= seats()) return false; const p = this.panggil(w); this.siap(w); this.jemput = jemput; this.f = jemput ? 'samperin' : 'ngobrol'; this.jd = jemput ? 1.7 : .25; w.lay = jemput ? 1 : 2; this.disapa = 0;
    this.L = [['kenek', `Mau ke mana, ${p}?`], ['pax', `Ke ${w.dest.name}, lewat nggak?`], ['kenek', pick(this.JAWAB)], ['pax', 'Oke, saya naik ya.'], ...(!pemula.latihan() && Math.random() < .3 ? [['pax', 'Ongkosnya berapa?'], ['kenek', 'Murah, kayak biasa.']] : [])]; return true;
  },
  siap(w) { this.on = 1; this.w = w; this.lama = 1; this.geser = 0; w.lid = this.lid = (this.lid || 0) + 1; this.dalam = 0; this.t = 0; this.i = 0; this.siapa = null; this.balas = null; this.pamit = 0; this.jemput = 0; },
  // ---- penumpang turun: ditagih, dijawab, didoain ----
  turun(p, asal) {
    if (this.on || !this.boleh() || p.borong) return false; const s = Math.sin(bus.h), k = Math.cos(bus.h), w = Object.assign(asal, { av: [].concat(p.t.av)[0], x: bus.x + k * 1.9, z: bus.z - s * 1.9, lay: 3 }), sisa = this.balas && this.balas.b[0] === 'mamang' ? this.balas.b[1] : ''; this.siap(w); this.f = 'turun'; this.dalam = 1; this.jd = .35; this.nunggu = 1; this.L = [['kenek', `Ongkosnya, ${this.panggil(w)}?`], ['pax', 'Ini ongkosnya. Makasih, Mang.'], ['kenek', 'Hati-hati ya.']]; if (sisa) { this.L.unshift(['mamang', sisa]); this.geser = 1; } return true;
  },
  // satu orang ngomong: suara, balon di atas kepalanya, dan namanya. siapa: kenek, pax, atau mamang
  omong(siapa, teks, w = this.w) {
    const kn = siapa === 'kenek', mm = siapa === 'mamang', K = busMesh.userData.ken, e = $(kn ? '#sayK' : '#sayP'), lain = $(kn ? '#sayP' : '#sayK'); let x = bus.x, z = bus.z; if (kn && K) { const v = K.getWorldPosition(new T.Vector3()); x = v.x; z = v.z; } else if (w && !mm) { x = w.x; z = w.z; } const jr = Math.hypot(x - bus.x, z - bus.z);
    const kiri = -((x - bus.x) * Math.cos(camH) - (z - bus.z) * Math.sin(camH)) / 9, d = suara.ngomong(teks, { s: mm ? 'mamang' : suara.av(kn ? G.kenek : this.av(w)), v: kn ? .5 : mm ? .46 : .48 * clamp(1.2 - jr / 90, .35, 1), redup: jr > 14 ? jr / 80 : 0, teriak: jr > 14, pan: mm ? .1 : clamp(kiri, -.7, .7), pasti: 1, utama: 1 }); e.textContent = teks; e.dataset.n = kn ? (KENEKS.find(k => k.id === G.kenek) || {}).n || 'Kenek' : mm ? 'Mamang' : SEBUTAN[this.panggil(w)]; e.di = kn ? 'kenek' : mm ? null : w; e.hidden = false; lain.hidden = true; const dr = Math.max(1 + teks.length * .042, d + .3); clearTimeout(e.t); e.t = setTimeout(() => { e.hidden = true; e.di = null; document.body.classList.remove('ngobrol'); }, dr * 1000 + 250); document.body.classList.add('ngobrol'); this.siapa = kn ? 'kenek' : mm ? null : w; return dr;
  },
  // titik di dunia buat naruh balonnya
  di(e) { const q = e.di; if (!q) return null; if (q === 'kenek') { const K = busMesh.userData.ken; if (!K) return null; const v = K.getWorldPosition(new T.Vector3()); v.y += 2.05; return v; } return new T.Vector3(q.x, 2.25, q.z); },
  jarakKenek() { const K = busMesh.userData.ken; if (!K || !this.w) return 99; const v = K.getWorldPosition(new T.Vector3()); return Math.hypot(v.x - this.w.x, v.z - this.w.z); },
  // tujuan jalan kenek selama ngelayanin
  incar() { return this.on && this.jemput && !this.dalam && (this.f === 'samperin' || this.f === 'ngobrol' && this.i < 5) ? this.w : null; }, pulang() { return this.on && !this.incar(); },
  // ---- penyaut: dipanggil tiap kenek atau penumpang di dalam ngomong lepas ----
  // orang paling dekat yang lagi nunggu, dalam jangkauan suara
  terdekat(r = 75) { let b = null, d = r; for (const w of waits) { if (w.st !== 'wait' || w.borong) continue; const e = Math.hypot(w.x - bus.x, w.z - bus.z); if (e < d) { d = e; b = w; } } return b; },
  saut(siapa, teks, lama) {
    if (tanpaKenek() && siapa === 'kenek' || this.on || mode !== 'drive' && mode !== 'race') return; let b; if (siapa !== 'kenek') b = ['mamang', this.MM.sabar]; else if (/nunggu!|Kosong|kosong|muat sepuluh|langsung berangkat/.test(teks)) { const w = this.terdekat(), p = pax.find(q => !q.borong); b = w ? ['pax', pick(this.SINI), w] : p && Math.random() < .6 ? ['pax', 'Jalan aja, Mang. Keburu telat nih.', { av: [].concat(p.t.av)[0], x: bus.x, z: bus.z }] : ['mamang', this.MM.sepi]; }
    else if (KENEK_SAY.crash.includes(teks)) b = ['mamang', this.MM.maaf]; else if (KENEK_SAY.cop.includes(teks)) b = ['mamang', this.MM.pegang]; else if (KENEK_SAY.safe.includes(teks)) b = ['mamang', this.MM.santai]; else if (/Jalan!|Tarik/.test(teks)) b = ['mamang', this.MM.jalan]; else if (/Kiri/.test(teks)) b = ['mamang', this.MM.oke]; else b = ['mamang', /panah|nungguin|kotak/.test(teks) ? this.MM.liat : this.MM.oke]; this.balas = { t: Math.max(1.1, lama + .15), b };
  },
  // boleh ngomong lepas nggak sekarang? Lagi ada obrolan: yang nggak penting diem, petunjuk latihan nunggu
  boleh2(siapa, teks) { if (!this.on && !this.balas) return true; if (KENEK_SAY.cop.includes(teks) || KENEK_SAY.safe.includes(teks)) { this.balas = null; if (this.on) this.batal(1); return true; } if (siapa === 'kenek' && pemula.latihan()) this.nanti = teks; return false; },
  tik(dt) {
    if (this.balas && (this.balas.t -= dt) <= 0) { const [s, t, w] = this.balas.b; this.balas = null; if (!this.on && !(w && w.m && !waits.includes(w))) { const d = this.omong(s, t, w); this.akhir = clock; if (s === 'kenek') this.balas = { t: d, b: ['mamang', this.MM.oke] }; } }
    if (!this.on) { if (this.nanti && clock - this.akhir > 1.2 && !this.balas) { const t = this.nanti; this.nanti = null; ui.say('kenek', t); } this.kiri(); return; }
    const w = this.w; this.t += dt; if (!this.boleh() || !this.dalam && (Math.abs(bus.f) > 2.5 || this.f !== 'tutup' && !waits.includes(w))) return this.batal(); if (this.jemput && this.f !== 'tutup') callT = Math.max(callT, 2.2);
    if (this.f === 'samperin') { if (!this.disapa && this.t > .9) { this.disapa = 1; this.omong('pax', pick(this.SINI)); this.siapa = null; this.jm = this.t + 1.3; } if (this.t > (this.jm || 0) && this.jarakKenek() < 1.35 && (busMesh.userData.ken.userData.lj || 0) < .7 || this.t > 13) { this.f = 'ngobrol'; this.jd = .1; } return; }
    if (this.f === 'ngobrol') { if ((this.jd -= dt) > 0) return; const q = this.L[this.i++]; if (this.i > 3) w.lay = 2; if (q) { this.lama = this.jd = this.omong(...q); return; } this.siapa = null; w.lay = 2; this.t = 0; this.f = this.dalam ? 'tutup' : 'naik'; this.jd = this.pamit = 0; return; }
    if (this.f === 'turun') { if (this.nunggu) { const q = waits.find(q => q.lid === w.lid); if (q) { this.w = q; this.nunggu = 0; this.t = 0; } else if (this.t > 8) { this.usai(); return; } if (this.i >= this.geser) return; } if (this.w.m && (!waits.includes(this.w) || Math.abs(bus.f) > 2.5)) { this.lepas(); return this.usai(); } if (!this.nunggu && this.i >= this.geser && this.t < .45) return; if ((this.jd -= dt) > 0) return; const q = this.L[this.i++]; if (this.i - this.geser > 2) this.lepas(); if (q) this.lama = this.jd = Math.max(this.i - this.geser === 2 ? 2 : 0, this.omong(...q)); else this.usai(); return; }
    if (this.f === 'naik') { if (this.t > 24) this.batal(1); return; }
    if (this.f === 'tutup') { if ((this.jd -= dt) > 0) return; this.siapa = null; if (waits.some(q => q.st === 'go') && this.t < 9) return; if (!busMesh.userData.jl || this.t > 9) { if (this.pamit === 0 && Math.abs(bus.f) < 2) { this.pamit = 1; this.jd = this.omong('kenek', pax.length >= seats() ? 'Penuh, Mang! Jalan!' : 'Udah, Mang! Tarik!'); return; } if (this.pamit === 1) { this.pamit = 2; this.jd = this.omong('mamang', this.MM.jalan); return; } this.usai(); } }
  },
  // penumpang di dalam bilang mau turun, kenek nerusin ke sopir
  kiri() { if (this.balas || clock - this.akhir < 2 || !this.boleh() || Math.abs(bus.f) < 3) return; const p = pax.find(q => !q.borong && !q.kiri && Math.hypot(q.dest.x - bus.x, q.dest.z - bus.z) < 42); if (!p) return; for (const q of pax) if (q.dest === p.dest) q.kiri = 1; const w = { av: [].concat(p.t.av)[0], x: bus.x, z: bus.z }; const d = this.omong('pax', 'Kiri, Mang!', w); this.akhir = clock + d; this.balas = { t: d + .1, b: ['kenek', 'Kiri Mang, ada yang turun!'] }; },
  // yang udah bayar boleh jalan lagi
  lepas() { const w = this.w; if (w && w.lay === 3) { w.lay = 4; w.life = Math.max(w.life || 0, 6); } },
  // penumpangnya udah di pintu
  naik(w) { if (!this.on || w !== this.w) return false; if (this.f === 'ngobrol' && this.i < 3) { this.dalam = 1; this.L.length = 4; return true; } /* keburu naik: obrolannya diterusin di dalam */ this.f = 'tutup'; this.t = 0; this.pamit = 0; this.jd = this.omong('kenek', this.NAIK[waits.some(q => q.st === 'go' && q !== w) ? 1 : 0], w); return true; },
  // ditinggal di tengah obrolan: orangnya protes, biar keneknya nggak ngomong sendirian
  bt: -99, batal(diam) { this.bt = clock; this.lepas(); const w = this.w, sela = !diam && !this.dalam && w && waits.includes(w) && (this.disapa || this.i > 0); if (w && w.lay !== 4) w.lay = 0; this.usai(); if (sela && heat < 1 && mode === 'drive') this.balas = { t: .2, b: ['pax', 'Yah, ditinggal!', w] }; }, usai() { this.on = 0; this.w = null; this.siapa = null; this.f = ''; this.dalam = 0; this.akhir = clock; },
  // dipencet teriak. 0: nggak ada yang dekat, 1: langsung ditanya, 2: disamperin dulu
  teriak(diam) { if (!diam) return 0; let b = null, d = 28; for (const w of waits) { if (w.borong || w.lay || w.st !== 'wait' && w.st !== 'go') continue; const e = Math.hypot(w.x - bus.x, w.z - bus.z); if (e < d) { d = e; b = w; } } if (!b) return 0; this.balas = null; this.bt = -99; return this.mulai(b, d > 5.5 ? 1 : 0) ? d > 5.5 ? 2 : 1 : 0; }
};
