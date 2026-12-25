// ===== Pilih kenek: kartu harga dan kemampuan. Tanpa kenek: semua urusan di jalan dikerjain Mamang sendiri =====
const kenekId = id => KENEKS.find(k => k.id === id) || KENEKS[0], tanpaKenek = () => !!G && G.kenek === 'none';
const sendiri = {
  tT: 0, tk: 0, dr: null,
  // Mamang lagi nggak di kursi sopir
  turun() { return tanpaKenek() && !!(bocor.g && bocor.g.diri || bensin.k && bensin.k.diri || this.dr && this.dr.visible); },
  // penumpang ditinggal ngurusin masalah: makin lama makin kesel
  repot() { return tanpaKenek() && !!(bocor.g && bocor.g.diri || bensin.k && bensin.k.diri); },
  // ganti ban sendiri: makin sering dipencet makin cepat
  putar() { const g = bocor.g; if (!g || !g.diri || clock - this.tk < .17) return; this.tk = clock; g.t = Math.min(g.lama, g.t + .24); snd.noise(.04, .16, 2400); if (navigator.vibrate) navigator.vibrate(12); },
  tombol() { return bocor.g && bocor.g.diri ? { putar: 1, act: 'Pencet cepat-cepat!', x: bus.x, z: bus.z } : null; },
  teks() { const g = bocor.g; return g && g.diri ? { j: 'Ganti ban sendiri', x: SENTUH() ? 'Ketuk tombol tengah cepat-cepat' : 'Pencet E cepat-cepat', p: Math.round(g.t / g.lama * 100) + '%' } : null; },
  tik(dt) {
    if (!tanpaKenek()) { if (this.dr) this.buang(); return; } const u = busMesh.userData, k = bensin.k; if (k && k.diri) bus.vx = bus.vz = bus.f = 0;
    if (this.repot() && pax.some(p => !p.borong)) { if ((this.tT -= dt) < 0) { this.tT = 9; ui.say('pax', pick(['Lama amat, Mang.', 'Masih lama, Mang? Saya turun aja deh.'])); } } else this.tT = 4;
    // mogok: Mamang turun, dorong dari belakang
    const dg = mode === 'drive' && G.fuel <= 0 && inp.u && !k && !bocor.g && !ui.garage && !ui.isOpen && !arena.aktif; if (dg) { const A = rangka(busMesh); if (!this.dr || this.dr.parent !== A) { this.buang(); this.dr = makePerson({ av: 'mamang' }); this.dr.scale.setScalar(.95); A.add(this.dr); } this.dr.visible = true; kenekDorong(this.dr, u, bus, dt); } else if (this.dr) this.dr.visible = false;
    if (this.turun()) u.drv.visible = false;
  },
  buang() { if (this.dr) trash(this.dr); this.dr = null; },
  // ditinggal ke pom: laci kadang ada yang ngutil
  maling() { if (Math.random() > .3 || G.money < 20000) return ''; const n = Math.min(25000, Math.max(5000, Math.round(G.money * .1 / 1000) * 1000)); G.money -= n; snd.lose(); return ` Laci dibuka orang, ${rp(n)} ilang.`; },
  // klakson gantiin teriakan, jangkauannya pendek
  klakson() { if (tanpaKenek() && mode === 'drive' && !race && Math.abs(bus.f) < 1.3) callT = Math.max(callT, 3); },
  // kata-kata kejadian yang nyebut kenek
  K: {
    'Suruh kenek sergap': 'Sergap sendiri', 'Kena! Kenek lu ternyata mantan juara gulat RT.': 'Kena! Ternyata latihan silat zaman SD masih nyisa.', 'Kenek, kejar!': 'Kejar sendiri!', 'Kenek lu balik ngos-ngosan bawa sendalnya doang. Sebelah.': 'Lu balik ngos-ngosan bawa sendalnya doang. Sebelah. Angkot untung nggak ilang.',
    'Seru, sampai kebablasan dua kilo. Kenek lu ngerekam. Istri lu udah tau sebelum lu pulang.': 'Seru, sampai kebablasan dua kilo. Penumpang ngerekam. Istri lu udah tau sebelum lu pulang.', 'Dia ngangguk, kameranya diarahin ke kenek. Kenek lu sekarang lebih terkenal.': 'Dia ngangguk, kameranya diarahin ke stiker kaca. Stiker lu sekarang lebih terkenal.', 'Ramal kenek saya aja': 'Ramal angkot saya aja', 'Ramal kenek aja': 'Ramal angkot aja', '"Dia laper." Nek Sumi nggak pernah salah.': '"Dia haus." Nek Sumi nggak pernah salah, bensin emang tinggal dikit.'
  },
  kata(t) { return tanpaKenek() && this.K[t] || t; }
};
// ganti kenek. Yang udah kerja hari ini tetap dibayar malamnya
function pakaiKenek(id) { const l = kenekId(G.kenek), T_ = G.today; if (l.wage && (T_.pax > 0 || T_.jauh) && l.wage > kenekId(T_.kk || 'none').wage) T_.kk = l.id; G.kenek = id; newBus(); save(); }
const upahKini = () => { const a = kenek(), b = kenekId(G.today && G.today.kk || 'none'); return b.wage > a.wage ? b : a; };
// ---- kartu ----
const kartuKenek = (sel, act) => `<div class="knk" role="group" aria-label="Pilih kenek">${KENEKS.map(k => `<button class="${sel === k.id ? 'on' : ''}" data-act="${act}:${k.id}" aria-pressed="${sel === k.id}"><img src="${potret(k.id === 'none' ? 'mamang' : k.id)}" alt=""><div class="ank"><h3>${k.n}</h3><em class="${k.id === 'none' ? 'sus' : ''}">${k.cap}</em></div><strong>${k.wage ? rp(k.wage) : 'Rp0'}<small>per hari</small></strong><p>${k.d}</p><dl>${k.kartu.map(([n, v, x]) => `<div><dt>${n}</dt><dd>${x}</dd><i class="s${v}" aria-hidden="true">${'<u></u>'.repeat(5)}</i></div>`).join('')}</dl></button>`).join('')}</div>`;
Object.assign(ui, {
  // o: sel, jud, sub, tombol(k), ok(id), balik()
  pilihKenek(o) {
    let sel = o.sel; const gambar = f => {
      const k = kenekId(sel), st = G.own && !o.baru ? 0 : SETORAN, no = k.id === 'none'; this.open(this.head(o.jud, o.sub, 0) + `<div class="body">${kartuKenek(sel, 'k')}</div><footer class="knf"><p>${no ? '<b>Tanpa kenek itu susah.</b> Ban bocor, bensin habis, sampai dorong mogok lu kerjain sendiri, dan penumpangnya bisa keburu turun.' : `<b>${k.n}</b> dibayar tiap malam, bareng setoran.`} Wajib malam ini ${rp(st + k.wage)}.</p>${btn('Balik', 'balik', { c: 'ghost' })}${btn(no ? 'Jalan sendiri' : `Ajak ${k.n}`, 'ok', { c: 'red' })}</footer>`, {
        k: id => { if (id !== sel) { sel = id; snd.tone(980, .035, 'square', .05); const q = kenekId(id); suara.ngomong(q.sapa, { s: id === 'none' ? 'mamang' : id, v: .55, pasti: 1, utama: 1 }); } const y = $('#modal .body').scrollTop; gambar(1); $('#modal .body').scrollTop = y; $(`[data-act="k:${id}"]`).focus({ preventScroll: true }); }, balik: () => o.balik(), ok: () => o.ok(sel)
      }, { cls: 'wide pknk', esc: () => o.balik() });
    }; gambar();
  }
});
