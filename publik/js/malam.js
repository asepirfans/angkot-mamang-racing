// ===== Malam: nggak ada lagi dipaksa tidur. Penumpang dianter dulu, habis itu pilih pulang atau lembur =====
const jamTeks = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + '.' + String(Math.floor(m % 60)).padStart(2, '0');
const majuJam = n => { G.min = G.min < 1290 ? Math.min(1290, G.min + n) : Math.min(1620, G.min + n); };   // sebelum 21.30 nggak loncat ngelewatin malam
const adaPenumpang = () => { if (!pax.length) return false; ui.toast(`Masih ada ${pax.length} penumpang di angkot. Anter dulu, Mang.`, 1); return true; };
const malam = {
  t: 0,
  // menit game per detik: siang jalan pelan (setengah 6 pagi sampai 6 sore sekitar 14 menit), larut malam lebih cepat
  laju() { const m = G.min; return m < 1050 ? .9 : m < 1290 ? 1.05 : 1.7; },
  sibuk() { return pax.length > 0 || waits.some(w => w.st === 'go') || heat >= 1 || !!sprint || !!tugas || !!misi.r || !!kejadian.r || misi.muat.length > 0 || !!officer || !!race || arena.aktif || bensin.aktif() || !!bocor.g || rekam.on; },
  tarif() { return G.min >= 1320 ? 1.3 : 1; },
  // jumlah calon penumpang makin sepi makin malam
  ramai(n) { return G.min >= 1560 ? 0 : G.min >= 1440 ? 5 : G.min >= 1320 ? Math.min(n, 9) : n; },
  tik(dt) {
    if (G.min > 1620) G.min = 1620; const D = G.today; if (G.min < 1290) return; if (!D.kode) { D.kode = 1; ui.toast('Udah jam setengah sepuluh malam. Bentar lagi waktunya pulang.'); }
    if (G.min < 1320) return;
    // yang kelamaan nunggu pulang sendiri, asal nggak kelihatan dari angkot
    if ((this.w = (this.w || 0) + dt) > .5) { this.w = 0; const W = waits.filter(w => w.st === 'wait'); if (W.length > this.ramai(MAP.rush[1])) { const i = waits.findIndex(w => w.st === 'wait' && !w.borong && Math.hypot(w.x - bus.x, w.z - bus.z) > 70); if (i >= 0) dropWait(i); } }
    const larut = G.min >= 1560, tahap = larut ? 2 : 1; if ((D.tawar || 0) >= tahap) return;
    if (this.sibuk()) { this.t = 0; if ((D.pesan || 0) < tahap) { D.pesan = tahap; const n = pax.length; ui.toast(n ? `Udah jam ${jamTeks(G.min)}. Anter ${n} penumpang ini dulu, baru pulang.` : `Udah jam ${jamTeks(G.min)}. Beresin ini dulu, baru pulang.`); } return; }
    if ((D.pesan || 0) < tahap) { D.pesan = tahap; ui.toast(larut ? 'Jalanan udah kosong. Berhenti dulu kalau mau pulang.' : 'Udah jam 10 malam. Berhenti kalau mau pulang, atau terus aja narik.'); }
    this.t = Math.abs(bus.f) < 1.5 ? this.t + dt : 0; if (this.t > 1.4) { this.t = 0; D.tawar = tahap; this.tawar(larut); }
  },
  tawar(larut) {
    relax(); ui.open(ui.head(larut ? 'Mata udah berat' : 'Udah malam, Mang', `Jam ${jamTeks(G.min)}, hari ini dapat ${rp(G.today.inc)}.`) + `<div class="body"><p>${larut ? 'Jalanan udah kosong, nggak ada penumpang lagi. Kalau tidur sekarang, besok bangunnya kesiangan.' : 'Angkot udah kosong. Mau pulang, atau lembur? Ongkos malam naik 30%, tapi penumpangnya lebih jarang dan keluarga nungguin di rumah.'}</p></div><footer>${btn(larut ? 'Nanti aja' : 'Lembur', 'lembur', { c: 'ghost' })}${btn('Pulang', 'pulang', { c: 'red' })}</footer>`, { tutup: () => this.lanjut(larut), lembur: () => this.lanjut(larut), pulang: () => { ui.close(); this.pulang(); } }, { esc: () => this.lanjut(larut) });
  },
  lanjut(larut) { ui.close(); ui.toast(larut ? 'Kalau udah capek, pulang lewat Rumah di peta.' : 'Lembur! Ongkos malam naik 30%. Pulang kapan aja lewat Rumah di peta.'); save(); },
  pulang() { if (adaPenumpang()) return; ui.night(G.min >= 1320); },
  // akibat begadang, dihitung pas ganti hari
  akibat(ev) { const lewat = G.min >= 1440 && G.min < 2000; if (lewat) { G.needs.keluarga = Math.max(1, G.needs.keluarga - 6); ev.push([`Semalam pulang jam ${jamTeks(G.min)}. Keluarga nungguin sampai ketiduran.`, 0]); } return G.min >= 1500 ? 390 : 330; }
};
