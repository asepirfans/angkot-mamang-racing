// ===== Kalender game (nggak ikut tanggal asli), HP Mamang, dan pesanan borongan =====
const kalender = {
  BLN: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], HR: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
  // hari 1 = Senin, maju cuma kalau tidur. Musimnya gantian tiap beberapa hari main: [tanggal contoh, berapa hari]
  GILIR: [['2026-09-07', 5], ['2026-10-12', 4], ['2026-11-21', 4], ['2026-12-21', 5], ['2026-12-30', 3], ['2027-02-12', 4], ['2027-03-03', 3], ['2027-03-11', 3], ['2027-04-19', 3], ['2027-05-10', 4], ['2027-06-22', 4], ['2027-07-14', 3], ['2027-08-14', 5]],
  hari() { return Math.max(1, Math.floor(G && +G.day || 1)); },
  kini() { if (window.tglUji) return new Date(window.tglUji); let n = (this.hari() - 1) % this.GILIR.reduce((a, q) => a + q[1], 0); for (const [t, l] of this.GILIR) { if (n < l) { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d + n, 12); } n -= l; } },
  lain(jenis, t) { try { const P = new Intl.DateTimeFormat('en-u-ca-' + jenis, { month: 'numeric', day: 'numeric' }).formatToParts(t), a = n => parseInt((P.find(p => p.type === n) || {}).value) || 0; return [a('month'), a('day')]; } catch { return [0, 0]; } },
  // k: keterangan hari ini. b bulan, t tanggal, h hari, hb/ht bulan dan tanggal Hijriah, cb/ct Imlek
  k() { const d = this.kini(), kunci = d.toDateString() + this.hari(); if (this.kc === kunci) return this.K; const [hb, ht] = this.lain('islamic-umalqura', d), [cb, ct] = this.lain('chinese', d); this.kc = kunci; const K = this.K = { b: d.getMonth() + 1, t: d.getDate(), h: window.tglUji ? d.getDay() : this.hari() % 7, hb, ht, cb, ct }; K.akhirPekan = K.h === 0 || K.h === 6; K.md = K.b * 100 + K.t; K.musim = this.musim(K); K.libur = /libur|natal|tahunbaru|lebaran|mudik/.test(K.musim[0]) || K.akhirPekan; return K; },
  // [id, judul, kabar, ramai penumpang, ongkos]
  musim(k) {
    const m = k.md, r = (a, b) => m >= a && m <= b;
    if (k.hb === 9 && k.ht >= 22) return ['mudik', 'Arus mudik', 'Yang mau pulang kampung numpuk di mana-mana. Penumpang rame, ongkos naik.', 1.3, 1.25];
    if (k.hb === 9) return ['ramadan', 'Bulan Ramadan', 'Siang agak sepi, menjelang buka rame. Banyak yang butuh angkot buat bukber sama tarawih.', 1.05, 1.05];
    if (k.hb === 10 && k.ht <= 8) return ['lebaran', 'Lebaran', 'Orang keliling silaturahmi. Sekeluarga naik angkot semua.', 1.3, 1.2];
    if (k.hb === 12 && k.ht >= 9 && k.ht <= 13) return ['iduladha', 'Idul Adha', 'Panitia masjid sibuk nganter daging. Angkot dicari-cari.', 1.1, 1.1];
    if (r(1224, 1226)) return ['natal', 'Libur Natal', 'Lagi Natal dan libur sekolah. Banyak yang kumpul keluarga sama jalan-jalan.', 1.25, 1.15];
    if (r(1230, 1231) || r(101, 102)) return ['tahunbaru', 'Libur tahun baru', 'Semua orang keluar rumah. Yang mau carter ngantre.', 1.35, 1.25];
    if (r(1215, 1229) || r(103, 104)) return ['libur', 'Liburan akhir tahun', 'Anak sekolah libur, tempat wisata penuh. Banyak yang nyari angkot carteran.', 1.25, 1.15];
    if (k.cb === 1 && k.ct && k.ct <= 3) return ['imlek', 'Imlek', 'Barongsai main di mana-mana, yang nonton rame.', 1.1, 1.05];
    if (r(620, 712)) return ['libur', 'Libur kenaikan kelas', 'Anak-anak libur panjang. Tempat wisata rame, sekolah kosong.', 1.25, 1.1];
    if (r(810, 820)) return ['agustus', 'Tujuh belasan', 'Lomba sama karnaval di tiap kampung. Panitianya butuh angkot.', 1.2, 1.1];
    if (r(713, 726) || r(105, 114)) return ['masuk', 'Awal masuk sekolah', 'Orang tua belanja seragam sama buku. Pagi rame banget.', 1.15, 1];
    if (r(417, 422)) return ['kartini', 'Hari Kartini', 'Anak sekolah pada pakai baju daerah, siap pawai.', 1.1, 1];
    if (r(1120, 1127)) return ['guru', 'Pekan Hari Guru', 'Murid-murid nyiapin acara buat gurunya.', 1.05, 1];
    return [['biasa', 'Awal tahun', 'Semua udah balik kerja. Penumpang kantoran rame pagi sama sore.', 1, 1], ['biasa', 'Musim hujan', 'Orang males jalan kaki, naik angkot jadi pilihan.', 1.05, 1], ['ujian', 'Musim ujian sekolah', 'Anak sekolah berangkat lebih pagi. Jangan ngetem lama-lama.', 1, 1], ['biasa', 'April', 'Penumpang biasa aja, tapi hajatan mulai banyak.', 1, 1], ['pisah', 'Musim perpisahan sekolah', 'Banyak sekolah bikin perpisahan. Rombongan nyari carteran.', 1.05, 1], ['pisah', 'Musim kenaikan kelas', 'Sekolah bagi rapor, abis itu liburan.', 1.05, 1], ['biasa', 'Tahun ajaran baru', 'Anak sekolah udah rutin lagi.', 1.05, 1], ['agustus', 'Bulan kemerdekaan', 'Panitia tujuh belasan mulai sibuk.', 1.05, 1], ['nikah', 'Musim nikahan', 'Kondangan di mana-mana. Rombongan pengantin nyari angkot.', 1.05, 1], ['wisuda', 'Musim wisuda', 'Keluarga wisudawan butuh kendaraan yang muat sekampung.', 1.05, 1], ['biasa', 'Musim hujan', 'Sore sering hujan, penumpang nggak mau jalan jauh.', 1.05, 1], ['biasa', 'Awal Desember', 'Sekolah ujian, bentar lagi liburan akhir tahun.', 1.05, 1]][k.b - 1];
  },
  tulis() { const k = this.k(); return `${this.HR[k.h]}, hari ke-${this.hari()}`; },
  rame() { return this.k().musim[3]; }, tarif() { return pemula.latihan() ? 1 : this.k().musim[4]; }
};

// tempat jalan-jalan di tiap kota
const WISATA = ['balong', 'domba', 'dodol', 'dermaga', 'suar', 'naga', 'seafood', 'sate', 'alun', 'braga', 'mall', 'juang', 'balai'];
const IBU2 = ['ibu', 'bude', 'teteh'], ANAK2 = ['sd_l', 'sd_p'], MUDA = ['mahasiswa', 'sma', 'mahasiswi', 'rini'], CAMPUR = ['ibu', 'bapak', 'teteh', 'sd_l', 'sd_p', 'pakde', 'bude'], KERJA2 = ['karyawan', 'rini', 'karyawan'], BAPAK2 = ['bapak', 'pakde', 'rt'];
// w(k) = seberapa sering muncul hari ini, 0 = nggak cocok. {d} dijemput di, {k} diantar ke
const BORONG = [
  { id: 'pengajian', a: 'Pengajian ibu-ibu', nm: 'Bu Haji Enok', av: 'bude', o: IBU2, n: [6, 8], ke: ['masjid', 'balai'], w: k => k.musim[0] === 'ramadan' ? 5 : k.h === 5 ? 6 : k.h === 4 || k.h === 0 ? 3 : 1.5, x: 'Assalamualaikum Mang. Ibu-ibu majelis taklim mau pengajian di {k}. Jemput di {d} ya, {n} orang.', ok: 'Alhamdulillah nggak telat. Mamang didoain satu majelis.' },
  { id: 'kondangan', a: 'Rombongan kondangan', nm: 'Pak RT Dadang', av: 'rt', o: CAMPUR, n: [6, 8], ke: ['balai', 'masjid', 'alun', 'juang', 'losmen'], w: k => /ramadan|mudik/.test(k.musim[0]) ? 0 : (k.akhirPekan ? 5 : 1) * (k.musim[0] === 'nikah' ? 2 : 1), x: 'Mang, warga mau kondangan rame-rame ke {k}. {n} orang, jemput di {d}. Bajunya jangan sampai kusut ya.', ok: 'Pas banget pengantinnya baru duduk. Lu dibungkusin nasi sama rendang.' },
  { id: 'wisata', a: 'Liburan keluarga', nm: 'Teh Rina', av: 'teteh', o: CAMPUR, n: [5, 8], ke: WISATA, u: 1.15, pp: 1, w: k => /^(libur|natal|tahunbaru|lebaran)$/.test(k.musim[0]) ? 8 : k.akhirPekan ? 4 : .4, x: 'Mang Angkot, bisa carter? Keluarga saya mau liburan ke {k}. Jemput {n} orang di {d}.', ok: 'Anak-anak langsung lari ke dalam. Bapaknya nyelipin uang lebih.' },
  { id: 'akhirtahun', a: 'Jalan-jalan akhir tahun', nm: 'Kang Fajar', av: 'mahasiswa', o: MUDA, n: [6, 8], ke: WISATA, u: 1.3, pp: 1, w: k => k.md >= 1227 || k.md <= 102 ? 7 : 0, x: 'Mang, anak-anak tongkrongan mau tahun baruan di {k}. {n} orang dari {d}. Bisa ya, plis.', ok: 'Mereka nyanyi sepanjang jalan. Suaranya jelek, bayarannya bagus.' },
  { id: 'natal', a: 'Kumpul keluarga Natal', nm: 'Bu Maria', av: 'ibu', o: CAMPUR, n: [5, 8], ke: ['perum', 'atas', 'losmen', 'apart', 'alun', 'balai'], u: 1.2, w: k => k.md >= 1223 && k.md <= 1226 ? 8 : 0, x: 'Selamat siang, Mang. Keluarga kami mau kumpul Natal di {k}. {n} orang, dijemput di {d} ya.', ok: 'Lu dikasih kue kering setoples. Buat Neng di rumah, katanya.' },
  { id: 'renang', a: 'Anak SD jalan-jalan', nm: 'Bu Guru Yani', av: 'ibu', o: ANAK2, n: [7, 8], ke: WISATA, dari: ['sekolah'], w: k => k.libur || /ramadan|ujian/.test(k.musim[0]) ? 0 : 2.5, x: 'Mang, murid kelas 4 mau belajar di luar, ke {k}. {n} anak, jemput di {d}. Hati-hati bawanya ya, Mang.', ok: 'Nggak ada yang mabuk. Bu Guru sampai tepuk tangan.' },
  { id: 'perpisahan', a: 'Perpisahan sekolah', nm: 'Bu Guru Yani', av: 'ibu', o: ['sma', 'sd_l', 'sd_p'], n: [7, 8], ke: WISATA, dari: ['sekolah'], w: k => k.musim[0] === 'pisah' ? 6 : 0, x: 'Mang, sekolah bikin perpisahan di {k}. {n} anak ikut angkot Mamang, jemput di {d}.', ok: 'Di jalan pada nangis, sampai sana pada joget.' },
  { id: 'karyawan', a: 'Antar karyawan', nm: 'Pak Hendra', av: 'karyawan', o: KERJA2, n: [6, 8], ke: ['pabrik', 'gudang', 'gilingan', 'es', 'bordir', 'stasiun', 'terminal', 'mall', 'pasar'], w: k => k.libur ? .3 : 3, x: 'Mang, mobil jemputan kantor mogok. Tolong antar {n} karyawan dari {d} ke {k}.', ok: 'Absennya masih hijau semua. Pak Hendra nyimpen nomor lu.' },
  { id: 'arisan', a: 'Arisan ibu-ibu', nm: 'Bu Tuti', av: 'bude', o: IBU2, n: [5, 7], ke: ['perum', 'atas', 'mall', 'pasar', 'seafood', 'apart', 'balai'], w: () => 1.4, x: 'Mang, arisan pindah ke {k}. Kita {n} orang di {d}, nggak ada yang mau jalan kaki.', ok: 'Yang menang arisan nraktir lu es campur.' },
  { id: 'futsal', a: 'Tim bola kampung', nm: 'Kang Dede', av: 'karyawan', o: ['mahasiswa', 'sma', 'karyawan'], n: [7, 8], ke: ['lapangan', 'stadion', 'alun', 'dermaga', 'kampus'], w: k => k.musim[0] === 'ramadan' ? .4 : k.akhirPekan ? 3.5 : 1, x: 'Mang! Tim kita tanding di {k}. Satu tim {n} orang, nunggu di {d}. Jangan telat, nanti kalah WO.', ok: 'Kalah tiga kosong, tapi telatnya nggak. Tetap dibayar penuh.' },
  { id: 'jenguk', a: 'Jenguk orang sakit', nm: 'Pak RT Dadang', av: 'rt', o: CAMPUR, n: [4, 7], ke: ['rs', 'puskes'], w: () => 1.1, x: 'Mang, warga mau jenguk Pak Uju di {k}. {n} orang dari {d}. Bawa jeruk sekarung.', ok: 'Pak Uju langsung segeran, katanya kangen suara knalpot angkot.' },
  { id: 'tujuhbelas', a: 'Panitia tujuh belasan', nm: 'Kang Fajar', av: 'mahasiswa', o: MUDA, n: [6, 8], ke: ['lapangan', 'alun', 'balai', 'sekolah', 'stadion', 'juang'], u: 1.1, w: k => k.b === 8 && k.t <= 20 ? 8 : 0, x: 'Mang, panitia 17-an mau angkut peserta lomba ke {k}. {n} orang di {d}, kerupuknya ikut juga.', ok: 'Lu disuruh ikut balap karung. Menang, hadiahnya ember.' },
  { id: 'karnaval', a: 'Karnaval kemerdekaan', nm: 'Bu Guru Yani', av: 'ibu', o: ANAK2, n: [7, 8], ke: ['alun', 'lapangan', 'balai', 'sate', 'juang'], dari: ['sekolah'], u: 1.1, w: k => k.b === 8 && k.t >= 10 && k.t <= 20 ? 6 : 0, x: 'Mang, anak-anak mau ikut karnaval di {k}. {n} anak pakai kostum, jemput di {d}.', ok: 'Ada yang jadi pahlawan, ada yang jadi bambu runcing. Semua selamat.' },
  { id: 'bukber', a: 'Buka bersama', nm: 'Teh Rina', av: 'teteh', o: MUDA, n: [6, 8], ke: ['mall', 'seafood', 'alun', 'balai', 'masjid', 'dodol'], w: k => k.musim[0] === 'ramadan' ? 7 : 0, x: 'Mang, kita mau bukber di {k}. {n} orang dari {d}. Harus sampai sebelum adzan ya.', ok: 'Sampai pas banget adzan. Lu ikut kebagian kolak.' },
  { id: 'pulkam', a: 'Rombongan mudik', nm: 'Mang Asep', av: 'karyawan', o: CAMPUR, n: [6, 8], ke: ['terminal', 'stasiun', 'balai', 'dermaga', 'atas'], u: 1.35, w: k => k.musim[0] === 'mudik' ? 10 : 0, x: 'Mang, sekeluarga mau mudik. Antar ke {k} dari {d}, {n} orang. Kardusnya banyak, maaf ya.', ok: 'Kardus aman semua. Mereka titip salam buat kampung lu juga.' },
  { id: 'silaturahmi', a: 'Keliling silaturahmi', nm: 'Pak Haji Mamat', av: 'pakde', o: CAMPUR, n: [6, 8], ke: ['perum', 'atas', 'masjid', 'balai', 'apart', 'losmen', 'alun'], u: 1.25, pp: 1, w: k => k.musim[0] === 'lebaran' ? 9 : 0, x: 'Mohon maaf lahir batin, Mang. Kami mau silaturahmi ke {k}. {n} orang, jemput di {d}.', ok: 'Lu disuruh masuk, makan opor dulu. Pulangnya bawa toples nastar.' },
  { id: 'kurban', a: 'Panitia kurban', nm: 'Pak Haji Mamat', av: 'pakde', o: BAPAK2, n: [5, 7], ke: ['perum', 'atas', 'ronda', 'pasar', 'alun', 'balai'], dari: ['masjid'], w: k => k.musim[0] === 'iduladha' ? 9 : 0, x: 'Mang, panitia mau bagi daging kurban ke {k}. {n} orang sama besek, dari {d}.', ok: 'Lu kebagian dua besek. Malam ini nyate.' },
  { id: 'seragam', a: 'Belanja seragam', nm: 'Bu Tuti', av: 'bude', o: ['ibu', 'sd_l', 'sd_p', 'bude'], n: [5, 8], ke: ['pasar', 'mall', 'tpi', 'bordir'], w: k => k.musim[0] === 'masuk' ? 6 : 0, x: 'Mang, ibu-ibu mau borong seragam sekolah di {k}. {n} orang, jemput di {d}.', ok: 'Dapat diskon karena belinya sekodi. Lu dikasih kaus kaki.' },
  { id: 'wisuda', a: 'Keluarga wisudawan', nm: 'Pak Ujang', av: 'bapak', o: CAMPUR, n: [6, 8], ke: ['kampus', 'balai', 'alun', 'sate', 'stadion', 'juang'], u: 1.15, w: k => k.musim[0] === 'wisuda' ? 6 : 0, x: 'Mang, anak saya wisuda di {k}. Sekampung mau ikut, {n} orang aja deh. Jemput di {d}.', ok: 'Toganya dipinjem buat foto di depan angkot lu.' },
  { id: 'kartini', a: 'Pawai Kartini', nm: 'Bu Guru Yani', av: 'ibu', o: ['sd_p', 'sd_l', 'ibu'], n: [6, 8], ke: ['alun', 'balai', 'lapangan', 'sate', 'juang'], dari: ['sekolah'], w: k => k.musim[0] === 'kartini' ? 7 : 0, x: 'Mang, anak-anak mau pawai Kartini di {k}. {n} anak pakai kebaya, jemput di {d}.', ok: 'Sanggulnya masih tegak semua. Prestasi.' },
  { id: 'hariguru', a: 'Kejutan Hari Guru', nm: 'Dek Salsa', av: 'sma', o: ['sma', 'sma', 'mahasiswa'], n: [5, 7], ke: ['sekolah', 'kampus', 'balai'], w: k => k.musim[0] === 'guru' ? 6 : 0, x: 'Mang, kita mau kasih kejutan buat Bu Guru di {k}. {n} orang bawa kue, jemput di {d}.', ok: 'Kuenya utuh, gurunya nangis.' },
  { id: 'barongsai', a: 'Rombongan barongsai', nm: 'Koh Acong', av: 'bapak', o: ['mahasiswa', 'karyawan', 'sma'], n: [6, 8], ke: ['mall', 'alun', 'pasar', 'braga', 'tpi', 'balai'], u: 1.2, w: k => k.musim[0] === 'imlek' ? 8 : 0, x: 'Mang, tim barongsai mau main di {k}. {n} orang, kepala naganya dipangku. Jemput di {d}.', ok: 'Lu dikasih angpao. Isinya beneran.' },
  { id: 'panen', a: 'Buruh panen', nm: 'Mang Karta', av: 'tani', o: ['bapak', 'pakde', 'ibu', 'bude'], n: [5, 8], ke: ['gilingan', 'pasar', 'atas', 'naga', 'dodol'], w: k => MAP.kind === 'kampung' && /^(3|4|8|9)$/.test(k.b) ? 2.5 : 0, x: 'Mang, lagi panen. Tolong angkut {n} orang dari {d} ke {k}. Aritnya udah dibungkus, aman.', ok: 'Dibayar uang plus beras seliter.' }
];
const KATA_B = ['Muat kan, Mang? Kita rombongan nih.', 'Berangkat, Mang! Udah ditungguin.', 'Makasih ya, Mang! Nanti kita pesan lagi.'];

// ---- borongan: jemput rombongan di satu tempat, antar ke acaranya ----
const borong = {
  jalan() { return !!(kejadian.r && kejadian.r.borong); },
  bikin(E, o = {}) {
    const ada = L => DESTS.filter(p => L.includes(p.id)), jr = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), K = ada(E.ke), D0 = E.dari ? ada(E.dari) : []; let ke = o.ke ? place(o.ke) : pick(K.length ? K : DESTS); if (!ke) return null; const D = (D0.length ? D0 : DESTS).filter(p => p !== ke && jr(p, ke) > 150), cari = o.dari ? place(o.dari) : pick(D.length ? D : DESTS.filter(p => p !== ke)); if (!cari || cari === ke) return null;
    const n = Math.min(seats(), o.n || E.n[0] + Math.floor(Math.random() * (E.n[1] - E.n[0] + 1))), j = navi.jauh(cari.x, cari.z, ke.x, ke.z), u = Math.round((30000 + n * (7500 + j * 34)) * (E.u || 1) * kalender.k().musim[4] * (o.kali || 1) / 5000) * 5000;
    return { e: E.id, nm: E.nm, av: E.av, a: E.a, x: (o.x || E.x).replaceAll('{k}', ke.name).replaceAll('{d}', cari.name).replaceAll('{n}', n), n, u, ke: ke.id, dari: cari.id, peta: MAP.id, st: 'baru', sisa: 210, jam: G.min, hari: G.day, pp: !!E.pp && !o.pulang, pulang: !!o.pulang };
  },
  pilih() { const k = kalender.k(), W = BORONG.map(e => [e, hp.D().akhir.includes(e.id) ? e.w(k) * .15 : e.w(k)]).filter(q => q[1] > 0 && (!q[0].dari || DESTS.some(p => q[0].dari.includes(p.id)))); if (!hp.D().n) { W.sort((a, b) => b[1] - a[1]); W.length = Math.min(3, W.length); }   /* pesanan pertama tiap hari pasti yang lagi musim */ let t = Math.random() * W.reduce((a, b) => a + b[1], 0); for (const [e, w] of W) if ((t -= w) <= 0) return e; return W[0][0]; },
  halang() { return acara.jalan() ? 'Lagi main bareng. Beresin rondenya dulu.' : pax.length ? 'Anter penumpang yang ini dulu, baru terima borongan.' : waits.some(w => w.st === 'go') ? 'Tunggu, ada yang lagi mau naik.' : heat >= 1 ? 'Lagi dikejar polisi, Mang!' : misi.r || misi.muat.length || sprint || tugas || race || kejadian.r ? 'Beresin kerjaan yang sekarang dulu.' : arena.aktif || bus.tol ? 'Keluar dulu dari sini.' : bensin.aktif() || bocor.ada() || G.fuel <= 0 ? 'Angkotnya belum siap jalan.' : jatoh.L.some(j => !j.lunas && j.salah) ? 'Urus yang ketabrak dulu, Mang.' : ''; },
  terima(m) {
    const h = this.halang(); if (h) { ui.toast(h, 1); return false; } if (m.peta !== MAP.id || m.st !== 'baru') return false; const E = BORONG.find(e => e.id === m.e), p = place(m.dari), b = place(m.ke); if (!E || !p || !b) return false; m.st = 'terima'; nav = null; const n = Math.min(m.n, seats());
    for (let i = waits.length - 1; i >= 0; i--) if (Math.hypot(waits[i].x - p.x, waits[i].z - p.z) < 14) dropWait(i);
    for (let i = 0; i < n; i++) this.orang(E, p, b, i, n);
    const j = navi.jauh(bus.x, bus.z, p.x, p.z); kejadian.r = { borong: 1, f: 'jemput', m, E, p, b, n, t: 0, lim: Math.round(60 + j / (perf().max * .3)), hits: 0, cd: 0, dm: 0 }; ui.toast(`Jemput rombongan di ${p.name}`, 1); snd.coin(); ui.hud(); save(); return true;
  },
  orang(E, p, b, i, n) { const av = E.o[i % E.o.length], T0 = TYPES.find(q => q.av.includes(av)) || TYPES[0], t = { ...orangBaru(T0), av }, o = makePerson(t), al = (i - (n - 1) / 2) * .95, sm = 5 + (i % 2) * .8, x = p.x + p.t[0] * al + p.n[0] * sm, z = p.z + p.t[1] * al + p.n[1] * sm, h = Math.atan2(-p.n[0], -p.n[1]); o.position.set(x, .16, z); o.rotation.y = h; scene.add(o); waits.push({ t, m: o, dest: b, x, z, hx: x, hz: z, h, st: 'wait', ph: rnd(6), sway: 0, borong: 1 }); },
  // berapa orang rombongan yang badannya beneran udah di dalam angkot, bukan yang masih antre di pintu
  masuk() { const S = busMesh ? busMesh.userData.seats : []; return pax.filter(p => p.borong && S.some(s => s.p === p && s.f >= 2)).length; },
  // angkot keburu jalan: yang masih antre di luar batal naik, balik nunggu di tempatnya. n = jumlah rombongan
  tinggal(n, dt) {
    this.cd = Math.max(0, (this.cd || 0) - dt); if (Math.abs(bus.f) <= 1.4) return; const u = busMesh.userData; for (let i = u.seats.length - 1; i >= 0; i--) { const e = u.seats[i], k = pax.indexOf(e.p); if (!e.p.borong || e.f !== 0 || k < 0) continue; const o = e.m, w = rangka(busMesh).localToWorld(V3(o.position.x, 0, Math.min(o.position.z, -1.5))); scene.attach(o); o.scale.setScalar(e.sk); o.rotation.set(0, bus.h, 0); u.seats.splice(i, 1); pax.splice(k, 1); const q = e.p.asal || { x: w.x, z: w.z }; waits.push({ t: e.p.t, m: o, dest: e.p.dest, x: w.x, z: w.z, hx: q.x, hz: q.z, h: bus.h, st: 'back', ph: 0, sway: 0, borong: 1 }); ui.pax(); }
    const m = this.masuk(); if (m && m < n && this.cd <= 0) { this.cd = 6; ui.toast(`Tunggu, Mang! Baru ${m} dari ${n} orang yang naik. Berhenti dulu di dekat mereka.`, 1); }
  },
  teks(r) { const s = Math.max(0, r.lim - r.t), naik = this.masuk(); return { j: r.E.a, x: r.f === 'jemput' ? `Jemput ${r.n} orang di ${r.p.name}` : `Antar ${r.n} orang ke ${r.p.name}`, p: r.f === 'jemput' && naik ? `Naik ${naik}/${r.n}` : r.telat ? 'Telat, bayaran dipotong' : `${s.toFixed(0)} dtk`, gawat: !r.telat && s < 15 }; },
  senggol(r, v) { if (r.f === 'antar' && r.t > 2 && v > 4 && Math.abs(bus.f) > 1 && r.cd <= 0) { r.hits++; r.cd = 1.2; if (r.hits === 1 || r.hits === 4) ui.toast('Rombongannya kaget. Tiap nabrak, bayaran turun dikit.'); } },
  tik(r, dt) {
    if (r.m.peta !== MAP.id) return this.gagal(); r.cd -= dt; const d = Math.hypot(r.p.x - bus.x, r.p.z - bus.z), diam = Math.abs(bus.f) < 1.3; if (r.f !== 'jemput' || d > 22 || !diam) r.t += dt;   // waktu berhenti selama mereka naik
    if (r.t > r.lim && !r.telat) { r.telat = 1; ui.toast(r.f === 'jemput' ? 'Rombongannya udah nunggu lama. Bayaran bakal dipotong.' : 'Acaranya udah mulai. Bayaran dipotong, tapi tetap ditunggu.', 1); }
    if (r.f === 'jemput') {
      let S = waits.filter(w => w.borong), naik = pax.filter(p => p.borong).length; this.tinggal(r.n, dt); if (d < 22 && diam) r.dm += dt; if (naik !== r.nk) { r.nk = naik; r.dm = 0; } if (!r.sapa && d < 16 && diam) { r.sapa = 1; suara.dari(r.p.x, r.p.z, KATA_B[0], r.m.av, { v: .8, pasti: 1 }); }
      for (let i = S.length + naik; i < r.n; i++) this.orang(r.E, r.p, r.b, i, r.n);   // jumlahnya wajib pas sama pesanan: kalau ada yang hilang, orangnya balik lagi
      if (r.dm > 13 && S.length) { for (const w of S) board(w); for (let i = waits.length - 1; i >= 0; i--) if (waits[i].borong) dropWait(i); return; }   // ada yang nyangkut di jalan: langsung dianggap naik
      if (naik >= r.n && (this.masuk() >= r.n || r.dm > 25)) { r.f = 'antar'; r.p = r.b; r.t = r.cd = 0; r.awal = r.telat; r.telat = 0; r.lim = Math.round(32 + navi.jauh(bus.x, bus.z, r.b.x, r.b.z) / (perf().max * .3)); ui.big('BERANGKAT!'); ui.toast(`Antar ke ${r.b.name}`, 1); suara.ngomong(KATA_B[1], { s: suara.av(r.m.av), v: .46, utama: 1 }); ui.hud(); }
    } else if (d < 12 && Math.abs(bus.f) < 3) this.sampai(r);
  },
  sampai(r) {
    kejadian.r = null; bus.vx *= .2; bus.vz *= .2; const f = clamp(1 - (r.telat ? .25 : 0) - (r.awal ? .1 : 0) - r.hits * .06, .45, 1), u = Math.round(r.m.u * f / 1000) * 1000, D = hp.D(); r.m.st = 'beres'; r.m.dapat = u; D.beres++; snd.win(); suara.ngomong(KATA_B[2], { s: suara.av(r.m.av), v: .46, utama: 1 });
    kejadian.hasil(r.m.av, r.m.nm, { x: f > .85 ? r.E.ok : f > .6 ? 'Sampai juga, walaupun agak deg-degan. Bayarannya dipotong dikit.' : 'Rombongannya turun sambil megangin kepala. Yang penting sampai.', u: u / UPK(), r: f > .85 ? 8 : f > .6 ? 4 : 1 }, 'Sampai!');
    if (r.m.pp && f > .6) hp.antre.push({ t: rnd(70, 120), e: r.m.e, o: { ke: r.m.dari, dari: r.m.ke, n: r.n, pulang: 1, kali: .9, x: 'Mang, kita udah puas nih. Jemput lagi di {d} ya, pulang ke {k}. Masih {n} orang.' } }); save();
  },
  gagal() { const r = kejadian.r; kejadian.r = null; for (let i = waits.length - 1; i >= 0; i--) if (waits[i].borong) dropWait(i); for (let i = pax.length - 1; i >= 0; i--) if (pax[i].borong) pax.splice(i, 1); if (r && r.m) { r.m.st = 'batal'; G.rep = Math.max(0, G.rep - 3); ui.toast('Borongannya batal. Reputasi -3'); } ui.pax(); }
};

// ---- HP Mamang ----
const hp = {
  t: 18, antre: [], kabar: null,
  D() { return G.hp || (G.hp = { L: [], akhir: [], beres: 0, hari: 0, n: 0, tgl: '' }); },
  siap() { return mode === 'drive' && !acara.jalan() && !pemula.latihan() && pemula.tingkat() >= 1 && !race && !arena.aktif; },
  baru() { return this.D().L.filter(m => m.st === 'baru' || m.j === 'info' && !m.baca).length; },
  tik(dt) {
    if (!borong.jalan() && !acara.main('konvoi') && pax.some(p => p.borong)) { const n = pax.length; for (let i = pax.length - 1; i >= 0; i--) { const p = pax[i]; if (p.borong && Math.hypot(p.dest.x - bus.x, p.dest.z - bus.z) > 14) { pax.splice(i, 1); G.stats.pax++; G.today.pax++; } } if (pax.length !== n) ui.pax(); }   // yang belum sempat turun dianggap turun
    if (!this.siap()) return; const D = this.D(); if (D.hari !== G.day) { D.hari = G.day; D.n = 0; this.t = Math.min(this.t, 20); this.antre.length = 0; for (const m of D.L) if (m.st === 'baru' || m.st === 'terima') m.st = 'hangus'; const M = kalender.k().musim; if (D.tgl !== kalender.tulis()) { D.tgl = kalender.tulis(); this.masuk({ j: 'info', nm: 'Paguyuban Angkot', av: 'pakde', x: `${kalender.tulis()}. ${M[1]}. ${M[2]}`, jam: G.min, hari: G.day }); } }
    for (const m of D.L) if (m.st === 'baru') { if (m.peta !== MAP.id) m.st = 'hangus'; else if (!kejadian.r && (m.sisa -= dt) <= 0) { m.st = 'hangus'; this.tanda(); } }
    const boleh = G.min < 1230 && D.L.filter(m => m.st === 'baru').length < 3; for (let i = this.antre.length - 1; i >= 0; i--) { const q = this.antre[i]; if ((q.t -= dt) > 0) continue; this.antre.splice(i, 1); const m = boleh && borong.bikin(BORONG.find(e => e.id === q.e), q.o); if (m) this.masuk(m); }
    if (!kejadian.r && !misi.r && boleh && (this.t -= dt) <= 0) { this.t = rnd(105, 175); if (D.n < 5) { const e = borong.pilih(), m = borong.bikin(e); if (m) { D.n++; D.akhir.unshift(e.id); D.akhir.length = Math.min(4, D.akhir.length); this.masuk(m); } } }
    if (this.kabar) { const m = this.kabar; if (m.st !== 'baru') this.kabar = null; else if (!obrol.on && !layani.on && !telpon.L && !ui.isOpen && heat < 1 && !kejadian.r && !misi.r && !sprint && !tugas && !cine && !officer && !rekam.on && !foto && !jatoh.L.length) { this.kabar = null; this.tawar(m); } }
  },
  bunyi() { for (const t of [0, .16]) snd.tone(t ? 1318 : 988, .12, 'sine', .14, t); try { navigator.vibrate && navigator.vibrate([60, 60, 60]); } catch { } },
  masuk(m) { const D = this.D(); D.L.unshift(m); D.L.length = Math.min(20, D.L.length); if (m.j !== 'info') { this.kabar = m; } this.bunyi(); this.tanda(); save(); },
  tawar(m) {
    const h = borong.halang(); if (h) return obrol.hasil(m.av, `Pesan dari ${m.nm}`, m.x, [[`${rp(m.u)}. Buka HP kalau udah kosong`, 0]], 7);
    obrol.buka(m.av, `Pesan dari ${m.nm}`, `${m.x} Bayarannya ${rp(m.u)}.`, ['Terima', 'Nanti aja'], i => { if (!i) borong.terima(m); else ui.toast('Pesannya masih ada di HP. Jangan kelamaan, nanti keburu diambil angkot lain.'); }, ' ');
  },
  tanda() { const b = $('#bHP'); if (!b) return; const n = G ? this.baru() : 0; let e = b.querySelector('i'); if (!e) b.append(e = document.createElement('i')); e.textContent = n; e.hidden = !n; }
};
ui.hp = function () {
  if (mode === 'title') return; const D = hp.D(), K = kalender.k(), ST = { terima: 'Lagi dikerjain', tolak: 'Ditolak', hangus: 'Keburu diambil angkot lain', batal: 'Batal' };
  const gb = () => { for (const m of D.L) if (m.j === 'info') m.baca = 1; hp.tanda();
    this.open(`<header><div><h2>HP Mamang</h2><p>${kalender.tulis()}, jam ${jamTeks(G.min)}</p></div></header><div class="body hpm"><p class="musim"><b>${K.musim[1]}</b><span>${K.musim[2]}</span></p>${D.L.length ? D.L.map((m, i) => `<article class="psn ${m.st === 'baru' ? 'baru' : ''}"><img src="${potret(m.av)}" alt=""><div><h3>${esc(m.nm)}<small>${m.hari === G.day ? jamTeks(m.jam) : 'Hari ' + m.hari}</small></h3><p>${esc(m.x)}</p>${m.j === 'info' ? '' : m.st === 'baru' ? `<p class="byr"><b>${rp(m.u)}</b> buat ${m.n} orang</p><nav>${btn('Terima', 'ya:' + i, { c: 'red' })}${btn('Tolak', 'no:' + i, { c: 'ghost' })}</nav>` : `<p class="mut">${m.st === 'beres' ? `Beres, dapat ${rp(m.dapat)}` : ST[m.st]}</p>`}</div></article>`).join('') : '<p class="mut">Belum ada pesan. Narik aja dulu, nanti juga ada yang nyariin.</p>'}</div><footer><p class="mut">Borongan beres: ${D.beres}</p>${btn('Tutup', 'tutup', { c: 'red' })}</footer>`, { tutup: () => this.close(), ya: i => { const m = D.L[+i], h = borong.halang(); if (h) { ui.toast(h, 1); return; } this.close(); borong.terima(m); hp.tanda(); }, no: i => { D.L[+i].st = 'tolak'; snd.click(); save(); gb(); } }, { cls: 'hp', esc: () => this.close() }); };
  gb();
};
