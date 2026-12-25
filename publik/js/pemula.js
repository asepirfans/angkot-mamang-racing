// ===== Pemula: latihan sambil jalan, satu perintah tiap saat, dan menu yang kebuka satu-satu =====
// yang wajib dibayar malam ini: [nama, jumlah]
const wajibL = () => { const k = upahKini(), L = []; if (!G.own) L.push(['Setoran ke Juragan Haji', SETORAN]); if (k.wage) L.push(['Upah ' + k.n, k.wage]); if (MAP.daily && G.lapak[MAP.id] !== 'bos') L.push(['Jatah ' + MAP.preman, MAP.daily]); if (G.arisan) L.push(['Iuran arisan', 30000]); if (hukum.sita()) L.push(['Sewa angkot butut', HKM.sewa]); return L; }, wajibN = () => wajibL().reduce((a, b) => a + b[1], 0);
const SENTUH = () => document.body.classList.contains('touch') || stik.on;
const pemula = {
  w: null, t: 0, k: '', lv: -1, x0: 0, z0: 0, ks: {}, AKHIR: 6,
  latihan() { return !!G && G.tut !== undefined && G.tut < this.AKHIR; },
  jalan() { return this.latihan() && mode === 'drive' && !race && !sprint && !tugas && !misi.r && !kejadian.r && heat < 1 && !officer && !cine && !foto && !bus.tol && !arena.aktif; },
  // ---- apa yang udah kebuka ----
  tingkat() { const m = Object.keys(G.misi.d).length; return G.day > 1 || G.stats.pax >= 6 || m > 1 ? 3 : G.stats.pax >= 3 || m ? 2 : G.stats.pax >= 1 ? 1 : 0; },
  kunci(g) {
    { const l = mode !== 'title' && misi.langkah(); if (l && (l.t === 'arena' && /arena|balap/.test(g) || l.t === 'gaya' && /gaya|panggung|bengkel/.test(g))) return ''; }
    const t = this.tingkat(), n = G.stats.pax, b = { misi: 2, bengkel: 2, tantangan: 2, adu: 2, arena: 3, balap: 3, gaya: 3, panggung: 3, base: 2 }[g]; if (g === 'hitam') return G.day > 1 || Object.keys(G.misi.d).length ? '' : t < 2 ? `Kebuka abis nganter 3 penumpang dan misi pertama beres (${n}/3)` : 'Kebuka abis misi pertama beres';
    return !b || t >= b ? '' : `Kebuka abis nganter ${b === 2 ? 3 : 6} penumpang (${n}/${b === 2 ? 3 : 6})`;
  },
  tolak(g) { const k = this.kunci(g); if (k) { snd.tone(180, .12, 'square', .08); ui.toast(k + '.'); } return !!k; },
  // tombol tengah layar: yang belum waktunya jangan nongol dulu
  saring(n) { if (!n) return n; if (n.id === 'rumah' && !G.today.jauh) { if (Math.hypot(n.x - bus.x, n.z - bus.z) < 9) return null; } if (n.id === 'rumah' && G.day === 1 && G.stats.pax < 1) return null; if ((n.ang || n.key || n.id === 'base') && this.tingkat() < 2 || (n.id === 'arena' || n.id === 'panggung') && this.kunci(n.id) || n.keluar && this.tingkat() < 1) return null; if (this.latihan() && this.jalan() && !n.bocor && !n.bensin && G.tut < 5) return null; return n; },
  // ---- penumpang pertama ditaruh di depan, angkot langsung ngadep ke dia ----
  siapkan(geser) {
    const q = JR.dekat(bus.x, bus.z), A = [q.e * 2, q.e * 2 + 1].map(h => ({ h, s: h & 1 ? JR.L(h) - q.s : q.s })).map(a => ({ ...a, sisa: JR.L(a.h) - a.s })); let a; if (geser) { const h = JR.hadap(bus.x, bus.z, bus.h); a = { h: h.he, s: h.s, sisa: JR.L(h.he) - h.s }; } else a = A.sort((x, y) => y.sisa - x.sisa)[0];
    if (!geser) { const b = JR.pos(a.h, clamp(a.s, 4, JR.L(a.h) - 4), 3); Object.assign(bus, { x: b.x, z: b.z, h: b.h, vx: 0, vz: 0, f: 0, w: 0 }); camH = bus.h; }
    const jr = a.sisa > 66 ? 46 : Math.max(26, a.sisa - 18), m = JR.maju(a.h, a.s, geser ? 48 : jr), mL = JR.L(m.h), s = clamp(m.s, Math.min(14, mL * .4), Math.max(mL - 14, mL * .6)), p = JR.pos(m.h, s, 7.6), c = JR.pos(m.h, s, 0), h = Math.atan2(c.x - p.x, c.z - p.z);
    for (let i = waits.length - 1; i >= 0; i--) if (waits[i] === this.w || Math.hypot(waits[i].x - p.x, waits[i].z - p.z) < 55 || Math.hypot(waits[i].x - bus.x, waits[i].z - bus.z) < 40) dropWait(i);
    // tujuannya yang searah, nggak jauh, dan nggak perlu putar balik
    const D = DESTS.map(d => { const r = JR.rute(p.x, p.z, d.x, d.z, p.h); let b = 0; for (let i = 1; i < r.h.length; i++) if (Math.abs(JR.sudut(r.h[i - 1], r.h[i])) > .62) b++; return { d, l: r.len, n: (r.h[0] === m.h ? 0 : 30) + (r.len < 90 ? 9 : 0) + b * 2 + r.len / 90 }; }).sort((x, y) => x.n - y.n);
    const t = orangBaru(TYPES[0]), o = makePerson(t); o.position.set(p.x, .16, p.z); o.rotation.y = h; scene.add(o); this.w = { t, m: o, dest: D[0].d, x: p.x, z: p.z, hx: p.x, hz: p.z, h, st: 'wait', ph: 1, sway: 0, latih: 1 }; waits.push(this.w); clearWaysNear(); navT = null; navi.R = null;
  },
  mulai() {
    if (!this.latihan()) return; if (MAP.id !== 'kampung' || G.day > 1) { G.tut = this.AKHIR; return; } this.t = 0; this.ks = {}; this.x0 = bus.x; this.z0 = bus.z; if (G.stats.pax > 0) G.tut = Math.max(G.tut, 3); else if (pax.length) G.tut = 2; else { G.tut = Math.min(G.tut, 1); if (G.tut === 1) G.tut = 0; this.siapkan(); this.x0 = bus.x; this.z0 = bus.z; } this.kata('Bang! Buruan, keburu penumpangnya diambil angkot sebelah!');
  },
  kata(t) { if (!this.ks[t]) { this.ks[t] = 1; if (G.kenek !== 'none') ui.say('kenek', t); } },
  maju(n) { G.tut = n; this.t = 0; snd.tone(784, .08, 'triangle', .14); snd.tone(1047, .16, 'triangle', .14, .08); saveT = Math.min(saveT, 1); },
  lewati() { G.tut = this.AKHIR; this.tampil(null); snd.click(); ui.toast('Latihan dilewatin. Kalau lupa, buka Jeda, Cara main.'); save(); },
  // satu perintah: [besar, kecil, tombol yang nyala, ikon]
  perintah(dt) {
    const g = G.tut, S = SENTUH(), tb = (s, k) => S ? `<u>${s}</u>` : k.split(' ').map(q => `<kbd>${q}</kbd>`).join(''), M = v => (v > 100 ? Math.round(v / 10) * 10 : Math.max(5, Math.round(v / 5) * 5)) + ' m lagi'; this.t += dt;
    if (g === 0) { if (this.t > 2.2) this.kata('Tahan gasnya, Bang. Pelan aja.'); if (Math.hypot(bus.x - this.x0, bus.z - this.z0) > 7) this.maju(1); return ['Tahan Gas buat jalan', `${tb('Gas', 'W')} tahan, lepas buat pelan`, 'u', 'lurus']; }
    if (g === 1) {
      if (pax.length) { this.maju(2); return this.perintah(0); } const w = this.w; if (!w || !waits.includes(w)) { if (!waits.some(q => q.latih)) this.siapkan(1); return null; } const dx = w.x - bus.x, dz = w.z - bus.z, d = Math.hypot(dx, dz), al = dx * Math.sin(bus.h) + dz * Math.cos(bus.h);
      if (al < -22 && w.st === 'wait') { this.ks = {}; this.kata('Kelewatan, Bang. Tenang, di depan masih ada.'); this.siapkan(1); return ['Kelewatan dikit', 'Tenang, di depan masih ada yang nunggu', '', 'lurus']; }
      if (d < 9.5 || w.st !== 'wait') return Math.abs(bus.f) < 1.3 ? ['Diam dulu', 'Dia lagi jalan ke pintu', '', 'tiba'] : ['Berhenti di sini', `${tb('Rem', 'S')} tahan sampai diam`, 'd', 'tiba']; if (al < -3) return ['Mundur dikit', `Dia di belakang. ${tb('Rem', 'S')} tahan terus`, 'd', 'balik'];
      if (d < 34) { this.kata('Tuh, ada yang nungguin. Rem, berhenti di sampingnya.'); return ['Siap-siap ngerem', `Orangnya di cahaya biru, ${M(d)}`, 'd', 'tiba']; } return ['Samperin orang yang melambai', `Di cahaya biru, ${M(d)}. Belok ${S ? '<u>&lt;</u><u>&gt;</u>' : tb('', 'A D')}`, 'lr', 'lurus'];
    }
    if (g === 2) {
      if (G.stats.pax >= 1) { this.maju(3); return this.perintah(0); } if (!pax.length) { this.maju(1); this.siapkan(1); return null; } const n = pax[0].dest, d = Math.hypot(n.x - bus.x, n.z - bus.z), b = navi.belok; this.kata('Mantap, udah naik. Anterin dia, ikutin panahnya.');
      if (d < 11) return Math.abs(bus.f) < 1.4 ? ['Diam dulu', 'Dia lagi turun', '', 'tiba'] : ['Berhenti di sini', `${tb('Rem', 'S')} tahan sampai diam`, 'd', 'tiba']; if (d < 40) { this.kata('Berhenti di kotak itu, Bang.'); return ['Berhenti di kotak depan', `${n.name}, ${M(d)}`, 'd', 'tiba']; }
      return b ? [b.b === 'lurus' || b.b === 'tiba' ? 'Ikutin panahnya' : b.t, `${b.b === 'balik' || b.b === 'lurus' || b.b === 'tiba' ? '' : M(b.m) + '. '}Anter ke ${n.name}`, '', b.b] : ['Ikutin panahnya', `Anter ke ${n.name}`, '', 'lurus'];
    }
    if (g === 3) { this.kata('Dapet duit! Gitu doang kok. Jemput, terus anter.'); if (this.t > 5.5) this.kata('Malam ini lu wajib bayar setoran sama upah gw ya.'); if (this.t > 11) this.maju(4); return this.t < 5.5 ? ['Dapet duit!', 'Gitu doang: jemput, terus anter', 'uang', 'cek'] : [`Wajib malam ini ${rp(wajibN())}`, `${tanpaKenek() ? 'Setoran ke juragan' : 'Setoran sama upah kenek'}. Kumpulin sebelum malam`, 'wajib', 'cek']; }
    if (g === 4) { this.kata('Kalau sepi, pencet teriak. Nanti gw panggilin penumpang.'); if (callT > 0 || this.t > 15) this.maju(5); return tanpaKenek() ? ['Panggil penumpang', `Berhenti, terus ${tb('Klakson', 'H')}. Nggak ada kenek yang teriak`, 'klakson', 'cek'] : ['Panggil penumpang', `${tb('Teriak', 'K')} biar yang jauh ikut datang`, 'teriak', 'cek']; }
    if (this.t > 1.2) this.kata('Sip, udah jago. Lanjut narik, Bang!'); if (this.t > 5) { G.tut = this.AKHIR; save(); ui.toast('Kebuka: Peta dan Kamera'); return null; } return ['Udah bisa narik!', 'Menu lain kebuka satu-satu sambil jalan', '', 'cek'];
  },
  PB: { u: '#touch [data-in=u]', d: '#touch [data-in=d]', lr: '#touch [data-in=l],#touch [data-in=r]', teriak: '#touch .bShout,#desk .bShout', klakson: '#touch .bHorn,#desk .bHorn', wajib: '#wajib', uang: '#uang' },
  tampil(P) {
    const e = $('#tut'), k = P ? P.join('|') : ''; if (k === this.k) return; this.nyala = P ? P[2] : ''; this.k = k; e.hidden = !P; for (const q of document.querySelectorAll('.tuntun')) q.classList.remove('tuntun'); if (!P) return; for (const q of this.PB[P[2]] ? document.querySelectorAll(this.PB[P[2]]) : []) q.classList.add('tuntun');
    const I = { ...navi.IK, cek: 'M9 25l11 11 20-24' }; $('#tutI').firstElementChild.setAttribute('d', I[P[3]] || I.lurus); $('#tutJ').textContent = P[0]; $('#tutX').innerHTML = P[1]; $('#tutN').textContent = Math.min(5, G.tut + 1) + '/5';
  },
  tik(dt) {
    if (!G || mode === 'title') return; const lat = this.jalan() && !ui.isOpen; this.tampil(lat ? this.perintah(dt) : ui.isOpen && this.latihan() ? null : null); const B = document.body.classList; B.toggle('latih', this.jalan()); B.toggle('latihA', this.jalan() && G.tut < 4);
    const lv = this.tingkat(); if (lv !== this.lv) { const n = this.lv; this.lv = lv; document.body.dataset.lv = lv; if (n >= 0 && lv > n && !this.latihan()) { const T_ = ['', 'Kebuka: Peta dan Kamera', 'Kebuka: Misi, Bengkel modif, dan rekam video', 'Kebuka: Arena balap dan Lomba gaya'][lv]; if (T_ && G.day === 1) setTimeout(() => ui.toast(T_), 1600); } }
    if (G.day === 1 && !this.latihan()) { const D = kisah.D(); if (D.sk) for (const [n, id] of [[3, 'pagi1'], [5, 'pagi2']]) if (G.stats.pax >= n && !D.d[id] && !telpon.Q.includes(id) && !(telpon.L && telpon.id === id)) telpon.masuk(id); }
  }
};
Object.assign(ui, {
  wajib() {
    if (this.isOpen || race) return; const L = wajibL(), n = wajibN(), kl = BILLS.reduce((a, b) => a + b.p, 0), kr = n - G.money;
    this.open(this.head('Wajib malam ini', kr > 0 ? `Duit lu ${rp(G.money)}, kurang ${rp(kr)}` : `Duit lu ${rp(G.money)}, udah cukup`, 0) + `<div class="body">${L.map(m => `<p class="row"><span>${m[0]}</span><b>${rp(m[1])}</b></p>`).join('') || '<p>Angkot sendiri, nggak ada yang wajib dibayar malam ini.</p>'}<div class="fine"><span>Total wajib</span><b>${rp(n)}</b></div><p>Dibayar pas lu pulang malam ini. Kalau kurang, sisanya jadi utang ke juragan.</p><p class="mut">Lebihnya buat keluarga: makan, sekolah, kontrakan, sama jajan, semuanya ${rp(kl)}. Ini nggak wajib, tapi rumah jadi adem.</p></div><footer>${btn('Lanjut narik', 'tutup', { c: 'red' })}</footer>`, { tutup: () => this.close() }, { esc: () => this.close() });
  },
  // daftar tombol: yang di HP nyebut tombol di layar, yang di laptop nyebut keyboard
  help() {
    const S = SENTUH(), D = S ? [['Gas', 'Tahan buat jalan'], ['Rem', 'Tahan buat berhenti, terus tahan buat mundur'], ['&lt; &gt;', 'Belok'], ['Teriak', 'Kenek manggil penumpang yang jauh'], ['Klakson', 'Mobil di depan minggir'], ['HP', 'Pesan borongan, ngikutin tanggal asli'], ['Ngepot', 'Rem tangan, buat tikungan tajam'], ['Tombol oranye', 'Masuk tempat atau mulai tantangan di dekatmu'], ['Peta kecil', 'Ketuk buat buka peta besar'], ['Jeda', 'Kamera, musik, rekam video, dan setelan']] : [['W A S D', 'Nyetir, bisa juga pakai panah'], ['Spasi', 'Rem tangan, buat ngepot'], ['K', 'Kenek manggil penumpang yang jauh'], ['H', 'Klakson, mobil di depan minggir'], ['E', 'Masuk tempat atau mulai tantangan di dekatmu'], ['P', 'Jeda']], X = S ? [] : [['L', 'HP Mamang, pesan borongan'], ['J', 'Misi, arena balap, lomba gaya'], ['B', 'Daftar Hitam'], ['Q', 'Ganti panduan: narik atau misi'], ['T', 'Cari bensin'], ['M R', 'Peta, musik'], ['C V', 'Ganti kamera, sinematik'], ['F G', 'Mode foto, rekam video'], ['Shift', 'NOS, kalau udah dipasang']], b = L => `<div class="keys">${L.map(([k, d]) => `<p>${S ? `<kbd>${k}</kbd>` : k.split(' ').map(q => `<kbd>${q}</kbd>`).join('')}</p><p>${d}</p>`).join('')}</div>`;
    this.open(this.head('Cara main', 'Jemput, anter, dapet duit') + `<div class="body"><ol class="tiga"><li><b>Jemput</b>Berhenti di samping orang yang melambai.</li><li><b>Anter</b>Ikutin panah, berhenti di kotak tujuannya.</li><li><b>Setor</b>Malamnya bayar yang wajib, sisanya buat keluarga.</li></ol>${b(D)}${X.length ? `<h3>Tombol lain</h3>${b(X)}` : ''}<h3>Kalau udah jalan</h3><p>Beresin misi satu kota dan kalahin jawara Daftar Hitamnya, baru kota berikutnya kebuka. Pindah kota lewat gerbang hijau di pinggir kota.</p><p>Dikejar polisi? Tabrak tumpukan bambu buat ngalangin mereka. Mau ngebut, naik tol dari pintu biru, Rp10.000.</p></div><footer>${btn('Siap, gas!', 'tutup', { c: 'red' })}</footer>`, { tutup: () => this.close() }, { esc: () => this.close() });
  }
});
