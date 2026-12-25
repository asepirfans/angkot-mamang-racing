// ===== Jenjang kota: beresin misi, kalahin jawara Daftar Hitam di kota itu, baru kota berikutnya kebuka =====
const URUT = ['kampung', 'pesisir', 'kota', 'bekasi'];
const NANTANG = {
  10: ['Denger-denger lu anak si Mamang yang dulu itu?', 'Bebek gw aja lebih kenceng dari angkot lu. Buktiin!'], 9: ['Baru menang lawan tukang bebek udah belagu.', 'Sini, gw ajarin cara nyalip di jalan sawah.'], 8: ['Ih, ini toh yang ngalahin Kang Dudung?', 'Kalau mau keluar dari Garut, lewatin Teteh dulu.'],
  7: ['Anak gunung turun ke Tasik. Awas nyasar di HZ.', 'Di sini yang menang yang paling hafal jalan.'], 6: ['Klakson gw udah gatel pengen ngusir lu.', 'Ayo, sekali putaran aja. Habis itu lu pulang.'], 5: ['Semua yang mau ke Bandung harus lewat gw.', 'Belum ada yang lewat. Lu mau jadi yang pertama?'],
  4: ['Wah, orang daerah udah sampai Bandung.', 'Terminal ini punya gw. Mau narik di sini? Kalahin dulu.'], 3: ['Lu nggak bakal lihat gw datang.', 'Yang lu lihat nanti cuma lampu belakang gw.'], 2: ['Jadi lu anaknya. Mirip banget sama bapak lu.', 'Dulu gw yang bawa angkotnya keluar. Sekarang gw yang nahan lu di sini.'],
  1: ['Akhirnya sampai juga lu ke Bekasi.', 'Setir ini udah tujuh tahun di tangan gw. Mau? Rebut.']
};
const karier = {
  t: 0,
  L: id => MISI.filter(m => m.map === id), n(id) { return this.L(id).filter(m => G.misi.d[m.id]).length; }, beres(id) { return this.n(id) === this.L(id).length; },
  bos: id => HITAM.filter(b => b.map === id), akhir(id) { const L = this.bos(id); return L[L.length - 1]; }, kalah(id) { return this.bos(id).filter(b => b.r > G.bl).length; },
  lanjut: id => URUT[URUT.indexOf(id) + 1] || null, sebelum: id => URUT[URUT.indexOf(id) - 1] || null, buka: id => !!G.lapak[id],
  teks(id) { const p = this.sebelum(id); if (!p) return ''; if (!this.buka(p)) return `Buka ${MAPS[p].n} dulu.`; const b = this.akhir(p); return `Beresin misi ${MAPS[p].n} (${this.n(p)}/${this.L(p).length}), terus kalahin ${b.n} di Daftar Hitam (jawara tumbang ${this.kalah(p)}/${this.bos(p).length}).`; },
  petunjuk() { const id = MAP.id, b = bosKini(), nx = this.lanjut(id); if (!b || b.map !== id) return ''; if (!this.beres(id)) return `Misi ${MAP.n} ${this.n(id)}/${this.L(id).length}. Beresin semua${nx && !this.buka(nx) ? ` buat buka ${MAPS[nx].n}` : ''}`; return `Kalahin ${b.n} di Daftar Hitam${nx && !this.buka(nx) ? `, ${MAPS[nx].n} nunggu` : ''}`; },
  // simpanan lama: yang jawaranya udah tumbang, kotanya langsung kebuka
  migrasi(g) { for (const id of URUT) { const b = this.akhir(id), nx = this.lanjut(id); if (nx && b && g.bl !== undefined && g.bl < b.r && !g.lapak[nx]) g.lapak[nx] = 1; } },
  menang(b) { const nx = this.lanjut(b.map); if (!nx || this.akhir(b.map).r !== b.r || this.buka(nx)) return null; G.lapak[nx] = 1; return nx; },
  // jawara yang syaratnya udah kepenuhi datang nantang sendiri
  tik(dt) { if ((this.t += dt) < 2) return; this.t = 0; const b = bosKini(); if (!b || G.tb === b.r || b.map !== MAP.id || !siap(b) || pax.length || G.min > 1500 || Math.abs(bus.f) > 6 || bus.tol || near && !near.ang || !kejadian.aman()) return; ui.ditantang(b); },
  // garis perjalanan empat kota buat di menu
  garis() { return `<ol class="jenjang">${URUT.map(id => { const bk = this.buka(id), k = this.kalah(id) === this.bos(id).length && this.beres(id); return `<li class="${id === MAP.id ? 'kini' : ''} ${bk ? '' : 'kunci'} ${k ? 'tamat' : ''}"><b>${MAPS[id].n}</b><span>${bk ? `Misi ${this.n(id)}/${this.L(id).length}` : 'Terkunci'}</span><span>${bk ? `Jawara ${this.kalah(id)}/${this.bos(id).length}` : ''}</span></li>`; }).join('')}</ol>`; }
};
Object.assign(ui, {
  ditantang(b) {
    G.tb = b.r; save(); const nx = karier.lanjut(b.map), ak = karier.akhir(b.map).r === b.r, malem = G.min > 1530; snd.horn(1);
    this.open(this.head(`${b.n} nantang lu!`, `Nomor ${b.r} di Daftar Hitam, ${b.a}`, 0) + `<div class="body"><img class="foto" src="${this.shot(blankCfg({ plate: 'D ' + b.r + ' HTM', ...b.cfg }))}" alt="Angkot ${b.n}"><p class="talk">${NANTANG[b.r].map(t => `<span>${t}</span>`).join('')}</p><div class="fine win"><span>${ak && nx && !karier.buka(nx) ? `Menang: ${MAPS[nx].n} kebuka, plus` : 'Hadiah'}</span><b>${rp(b.hd)}</b></div></div><footer>${btn('Nanti dulu', 'nanti', { c: 'ghost' })}${btn(malem ? 'Kemalaman, besok aja' : 'Terima tantangan', 'gas', { c: 'red', dis: malem })}</footer>`, { nanti: () => { this.close(); this.hud(); this.toast('Tantang kapan aja lewat Daftar Hitam.'); }, gas: () => { this.close(); lawanBos(b); } }, { esc: () => { this.close(); this.hud(); } });
  },
  kotaBaru(id) {
    const m = MAPS[id], pergi = () => { if (G.fuel < 14) { G.fuel = 14; } mudik.mulai(id); }; snd.win(); this.big(m.n.toUpperCase());
    this.open(this.head(`${m.n} kebuka!`, 'Kota baru, jalan baru, jawara baru', 0) + `<div class="body kotabaru"><canvas width="300" height="300"></canvas><div><p>${m.d}</p><p>${karier.L(id).length} misi dan ${karier.bos(id).length} jawara Daftar Hitam nunggu di sana. Lu bisa bolak-balik lewat gerbang kota atau pangkalan.</p>${m.daily ? `<p class="mut">${m.preman} minta jatah ${rp(m.daily)} tiap malam. Kalahin dia balapan kalau mau gratis.</p>` : ''}</div></div><footer>${btn('Nanti aja', 'nanti', { c: 'ghost' })}${btn(`Berangkat sekarang<small>${jalurAntar(MAP.id, id).n}</small>`, 'go', { c: 'red' })}</footer>`, { nanti: () => { this.close(); this.hud(); }, go: pergi }, { cls: 'hasil menang', esc: () => { this.close(); this.hud(); } });
    const cur = MAP.id, c = $('.kotabaru canvas'); useMap(id); this.baseMap(); c.getContext('2d').drawImage(this.base, 0, 0, 300, 300); useMap(cur); this.baseMap();
  }
});
