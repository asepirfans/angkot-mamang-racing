// ===== Obrolan sambil jalan: penumpang, mamang, dan kenek ngobrol beberapa kalimat. Yang udah kepakai nggak diulang sampai semuanya kebagian =====
// p penumpang, q penumpang lain, m mamang, k kenek. o: hujan, malam, pagi, atau id kota
const CERITA = [
  ['ibu', 'p:Mang, harga cabe sekarang udah kayak harga emas.', 'm:Pantesan, Bu. Kemarin saya makan seblak, pedesnya di dompet.', 'p:Makanya saya nanem sendiri di ember bekas cat.', 'm:Wah, minta satu pot dong, Bu. Nanti ongkosnya saya potong.'],
  ['ibu', 'p:Anak saya kerja di Jakarta, Mang. Tapi jarang ngasih kabar.', 'm:Telepon duluan aja, Bu. Anak laki-laki suka gengsi.', 'p:Iya juga ya. Nanti sore saya telepon.', 'm:Titip salam dari sopir angkot langganan.'],
  ['ibu', 'p:Mang, kalau belok pelan ya. Saya bawa kue ulang tahun.', 'm:Siap, Bu. Siapa yang ulang tahun?', 'p:Kucing saya. Umurnya udah tiga tahun.', 'm:Kucing saya mah ulang tahunnya nggak pernah ketahuan.'],
  ['ibu', 'p:Tetangga saya beli mobil baru, tapi parkirnya di depan rumah saya.', 'm:Taruh jemuran aja di situ, Bu. Besok juga pindah.', 'p:Udah, Mang. Malah jemuran saya yang dipindahin.', 'm:Berarti lawannya bukan orang sembarangan.'],
  ['ibu', 'p:Mang, saya salah naik nggak ya? Kok pemandangannya beda.', 'm:Nggak, Bu. Jalannya sama, cuma lagi nggak macet.', 'p:Oh, pantesan. Saya sampai pangling.'],
  ['ibu', 'p:Dulu saya ketemu suami saya di angkot, Mang.', 'm:Wah, duduknya sebelahan, Bu?', 'p:Nggak. Dia keneknya. Kembalian saya nggak dikasih.', 'm:Berarti kembaliannya dibayar seumur hidup.'],
  ['sekolah', 'p:Mang, kalau udah gede, saya mau jadi sopir angkot.', 'm:Sekolah dulu yang bener. Sopir juga harus bisa ngitung kembalian.', 'p:Saya bisa kok! Dua ribu dikurang dua ribu, habis!', 'm:Nah, itu persis isi dompet saya.'],
  ['sekolah', 'p:Mang, tugas saya ketinggalan di rumah.', 'm:Terus mau bilang apa ke gurunya?', 'p:Bilang angkotnya mogok.', 'm:Eh, jangan bawa-bawa angkot saya dong!'],
  ['sekolah', 'p:Mang, kenapa angkot nggak ada sabuk pengamannya?', 'm:Pegangan aja yang kuat. Saya bawanya pelan kok.', 'p:Kalau pelan, kapan sampainya?', 'm:Nah, itu pertanyaan semua penumpang.'],
  ['sekolah', 'p:Tadi di sekolah saya dapat nilai seratus, Mang!', 'm:Wih, pelajaran apa?', 'p:Olahraga. Lari keliling lapangan.', 'm:Mantap. Nanti kalau mogok, kamu yang dorong ya.'],
  ['muda', 'p:Mang, di angkot ini ada wifi nggak?', 'm:Ada, Teh. Nama jaringannya, bayar dulu.', 'p:Hahaha. Kata sandinya apa?', 'm:Uang pas.'],
  ['muda', 'p:Mang, cowok yang bales pesan tiga hari sekali itu serius nggak sih?', 'm:Serius, Teh. Serius nggak niat.', 'p:Aduh, jujur banget.', 'm:Yang serius mah nungguin di halte.'],
  ['muda', 'p:Mang, boleh numpang foto di depan? Angkotnya lucu.', 'm:Boleh. Jangan lupa sebut nama angkotnya.', 'p:Emang ada akunnya, Mang?', 'm:Ada. Pengikutnya baru dua, saya sama istri.'],
  ['muda', 'p:Saya lagi nulis skripsi tentang angkot, Mang.', 'm:Wah, saya masuk daftar pustaka dong.', 'p:Masuknya bab kendala, Mang.', 'm:Aduh. Nusuk, tapi jujur.'],
  ['pelajar', 'p:Mang, ngitung setoran pakai rumus apa?', 'm:Gampang. Setoran dikurang bensin, sama dengan nangis.', 'p:Itu mah pelajaran semester akhir, Mang.'],
  ['pelajar', 'p:Mang, kalau dosen telat setengah jam, boleh pulang nggak?', 'm:Kalau sopir telat setengah jam, penumpangnya yang pulang.', 'p:Berarti saya ikut aturan angkot aja.', 'm:Jangan. Nanti lulusnya ikutan ngetem.'],
  ['pelajar', 'p:Uang saya tinggal lima ribu, Mang. Buat makan atau buat ongkos ya?', 'm:Ongkos aja. Makannya numpang di rumah teman.', 'p:Teman saya mikirnya juga gitu, Mang.'],
  ['pelajar', 'p:Tim bola kampus saya kalah lagi, Mang. Enam kosong.', 'm:Wah, kipernya ke mana?', 'p:Saya kipernya, Mang.', 'm:Oh. Eh, itu di depan pemandangannya bagus.'],
  ['karyawan', 'p:Bos saya nyuruh lembur, tapi nggak ada uang lemburnya.', 'm:Itu mah bukan lembur. Itu kerja bakti.', 'p:Besok saya bawa sapu aja sekalian.'],
  ['karyawan', 'p:Mang, ada lowongan nggak? Saya capek di kantor.', 'm:Ada, jadi kenek. Syaratnya kuat teriak.', 'p:Di kantor juga saya teriak tiap hari, tapi dalam hati.', 'm:Nah, di sini boleh dikeluarin.'],
  ['karyawan', 'p:Baru gajian, tapi rasanya cuma numpang lewat.', 'm:Sama kayak angkot. Berhenti sebentar, terus jalan lagi.', 'p:Bedanya, angkot masih balik lagi, Mang.'],
  ['karyawan', 'p:Tadi rapat dua jam, Mang. Hasilnya, minggu depan rapat lagi.', 'm:Kalau sopir angkot rapat, hasilnya pasti jalan.', 'p:Mamang aja deh yang jadi direktur.'],
  ['bapak', 'p:Dulu jalan ini masih sawah semua, Mang.', 'm:Oh ya? Terus angkotnya lewat mana, Pak?', 'p:Belum ada angkot. Adanya kerbau, dan nggak pernah mogok.', 'm:Kerbau kalau mogok, nggak ada yang berani dorong.'],
  ['bapak', 'p:Saya dulu sopir bis malam, Mang. Tiga puluh tahun.', 'm:Wah, senior. Ada pesan nggak, Pak?', 'p:Kalau ngantuk, berhenti. Rezeki nggak bakal lari.', 'm:Siap, Pak. Saya ingat-ingat.'],
  ['bapak', 'p:Cucu saya ngajarin main ponsel. Sekarang saya nggak bisa berhenti.', 'm:Mainnya apa, Pak?', 'p:Ngirim ucapan selamat pagi. Sehari empat puluh grup.', 'm:Pantesan sinyal di sini berat.'],
  ['bapak', 'p:Burung saya menang lomba kemarin, Mang.', 'm:Wah, kicaunya bagus ya, Pak?', 'p:Biasa aja. Jurinya mertua saya.', 'm:Itu namanya jalur dalam.'],
  ['bapak', 'p:Dokter nyuruh saya banyak jalan kaki, Mang.', 'm:Terus kenapa naik angkot, Pak?', 'p:Ini lagi menuju tempat jalan kakinya.', 'm:Masuk akal juga.'],
  ['ibu', 'p:Untung keburu naik. Hujannya gede banget.', 'm:Rezeki, Bu. Geser dikit, situ suka bocor.', 'p:Udah telat, Mang. Baju saya udah basah.', { o: 'hujan' }],
  ['bapak', 'p:Hujan begini enaknya makan mi rebus, Mang.', 'm:Jangan disebut, Pak. Perut saya langsung bunyi.', 'p:Pakai telur setengah matang.', 'm:Aduh, Pak. Tega bener.', { o: 'hujan' }],
  ['karyawan', 'p:Masih narik jam segini, Mang? Nggak takut?', 'm:Takutnya cuma satu. Setoran kurang.', 'p:Sama, Mang. Saya takutnya tanggal tua.', { o: 'malam' }],
  ['muda', 'p:Mang, kalau malam lewat kuburan nggak?', 'm:Lewat. Tapi mereka nggak pernah nyetop sembarangan.', 'p:Ih, Mamang!', { o: 'malam' }],
  ['pelajar', 'p:Pagi-pagi udah semangat aja, Mang.', 'm:Harus. Biar rezekinya nggak dipatok ayam.', 'p:Ayamnya aja masih tidur, Mang.', { o: 'pagi' }],
  ['bapak', 'p:Mang, dodol yang paling enak sebelah mana?', 'm:Yang dikasih gratis, Pak. Selalu paling enak.', 'p:Hahaha. Betul juga.', { o: 'kampung' }],
  ['ibu', 'p:Domba saya kemarin kabur, Mang. Ketemunya di pangkalan angkot.', 'm:Oh, itu domba Ibu? Saya kira calon penumpang.', 'p:Dia udah hampir naik, Mang.', { o: 'kampung' }],
  ['ibu', 'p:Payung bikinan saya dibeli orang jauh, Mang. Katanya buat pajangan.', 'm:Hebat, Bu. Di sini mah dipakai hujan-hujanan.', 'p:Yang penting laku, Mang.', { o: 'pesisir' }],
  ['bapak', 'p:Saya mau ke pantai, tapi nggak bisa berenang.', 'm:Sama, Pak. Saya ke pantai cuma makan ikan bakar.', 'p:Nah, itu olahraga yang benar.', { o: 'pesisir' }],
  ['muda', 'p:Mang, tempat ngopi yang lagi rame di mana sih?', 'm:Di pangkalan, Teh. Dua ribu, bonus gosip.', 'p:Gosipnya enak nggak, Mang?', 'm:Lebih enak dari kopinya.', { o: 'kota' }],
  ['karyawan', 'p:Di sini nyari parkir susah, makanya saya naik angkot.', 'm:Keputusan yang bijak. Parkirnya saya yang pusing.', { o: 'kota' }],
  ['karyawan', 'p:Kata orang, Bekasi itu jauh, Mang.', 'm:Yang bilang jauh biasanya belum pernah nyampe.', 'p:Setuju, Mang.', { o: 'bekasi' }],
  ['ibu', 'p:Panas banget ya hari ini. Mataharinya kayak ada dua.', 'm:Di sini emang dapat bonus satu, Bu.', { o: 'bekasi' }],
  ['ibu', 'p:Geser dikit dong, Pak. Kaki saya kejepit.', 'q:Ini udah mentok, Bu. Sebelah saya karung beras.', 'p:Oh, saya kira orang.', { q: 'bapak' }],
  ['muda', 'p:Permisi, lagu ini judulnya apa ya?', 'q:Nggak tau, Teh. Tapi enak, jadi pengen goyang.', 'm:Goyang boleh, asal jangan berdiri.', { q: 'mahasiswa' }],
  ['bapak', 'p:Kamu anaknya siapa? Mukanya kayak kenal.', 'q:Anaknya Pak Dadang, Pak.', 'p:Oh, Dadang! Bilangin, tangga saya belum dibalikin.', { q: 'mahasiswa' }],
  ['karyawan', 'p:Bu, itu ayamnya ngeliatin saya terus.', 'q:Tenang. Dia emang gitu ke orang baru.', { q: 'ibu' }],
  ['kenek', 'k:Mang, kalau kita kaya, mau beli apa?', 'm:Angkot.', 'k:Kan udah punya angkot, Mang.', 'm:Satu lagi. Biar ada temannya.'],
  ['kenek', 'k:Mang, saya mimpi angkot kita bisa terbang.', 'm:Terus penumpangnya gimana?', 'k:Tetap minta turun di pertigaan.'],
  ['kenek', 'k:Mang, tadi ada yang bayar pakai uang mainan.', 'm:Terus lu terima?', 'k:Saya kasih kembalian kancing baju.'],
  ['kenek', 'k:Lapar, Mang. Dari pagi cuma makan angin.', 'm:Angin mana yang enak?', 'k:Angin dari warung nasi padang.', 'm:Ya udah, satu putaran lagi kita berhenti.'],
  ['kenek', 'k:Angkot sebelah punya lampu disko, Mang.', 'm:Kita punya lu. Udah cukup rame.', 'k:Itu pujian bukan, Mang?'],
  ['kenek', 'k:Mang, besok saya izin ya. Ada hajatan.', 'm:Hajatan siapa?', 'k:Belum tau. Yang penting ada prasmanannya.'],
  ['kenek', 'k:Mang, saya cocok jadi artis nggak?', 'm:Cocok. Suara lu udah terkenal sampai terminal.', 'k:Akhirnya ada yang ngakuin.'],
  ['kenek', 'k:Ban belakang bunyi, Mang.', 'm:Itu bukan ban. Itu sandal lu.', 'k:Oh iya. Saya kira angkotnya protes.'],
  ['kenek', 'k:Mang, tadi ada penumpang nanya lowongan kenek.', 'm:Lu jawab apa?', 'k:Saya bilang penuh. Takut saya yang diganti.'],
  ['kenek', 'k:Waktu kecil, Mamang pengen jadi apa?', 'm:Pembalap.', 'k:Lah, sekarang kan udah.'],
  ['kenek', 'k:Setoran hari ini aman nggak, Mang?', 'm:Aman. Asal lu nggak jajan cilok terus.', 'k:Cilok itu kebutuhan pokok, Mang.'],
  ['kenek', 'k:Mang, tetangga saya nikah. Minta diantar pakai angkot.', 'm:Wah, bisa dihias pakai janur tuh.', 'k:Pengantinnya mau duduk di depan, Mang.', 'm:Terus gw nyetir dari mana?'],
  ['kenek', 'k:Kalau lagi sepi begini, saya suka mikir, Mang.', 'm:Mikir apa?', 'k:Lupa, Mang. Keburu mikirin makan siang.'],
  ['kenek', 'k:Mang, itu lampu di dasbor nyala terus.', 'm:Biarin. Kalau mati, malah gw yang panik.', { o: 'malam' }],
  ['kenek', 'k:Hujan, Mang. Penumpang pada neduh.', 'm:Samperin ke tempat neduhnya. Itu pangkalan dadakan.', 'k:Mamang emang pinter.', { o: 'hujan' }]
];
// siapa masuk kelompok mana, dan suara yang direkam buat kelompoknya
const KELOMPOK = { ibu: 'ibu', bude: 'ibu', teteh: 'muda', mahasiswi: 'muda', rini: 'muda', sd_l: 'sekolah', sd_p: 'sekolah', mahasiswa: 'pelajar', sma: 'pelajar', karyawan: 'karyawan', bapak: 'bapak', pakde: 'bapak', rt: 'bapak' };
// kocokan: isi tas diambil satu-satu sampai habis, baru dikocok ulang. Jadi nggak denger yang itu lagi, itu lagi
const tasKocok = new Map();
function kocok(L, k = L[0]) { let t = tasKocok.get(k); if (!t || !t.s.length) { const a = t ? t.a : null; t = { s: L.map((_, i) => i).sort(() => Math.random() - .5), a }; if (L.length > 1 && t.s[t.s.length - 1] === a) t.s.unshift(t.s.pop()); tasKocok.set(k, t); } const i = t.s.pop(); t.a = i; return L[i] === undefined ? L[0] : L[i]; }
const ngobrol = {
  c: null, t: 0, jd: 22, i: 0,
  // yang udah pernah kedengeran disimpan, jadi besok pun nggak ngulang
  D() { return G.ngob && Array.isArray(G.ngob) ? G.ngob : (G.ngob = []); },
  boleh() { return opsi.obrol && mode === 'drive' && G.step > 2 && !layani.sibuk() && !obrol.on && !telpon.L && !race && !cine && !sprint && !tugas && !officer && heat < 1 && !ui.isOpen && !bensin.aktif() && !bocor.ada() && !suara.bicara() && !kejadian.r && !kejadian.siap && !arena.aktif; },
  cocok(o) { if (!o) return true; const j = G.min / 60 % 24; return o === 'hujan' ? (world.wetNow || 0) > .45 : o === 'malam' ? j > 18.5 || j < 4.5 : o === 'pagi' ? j > 5 && j < 9 : o === MAP.id; },
  cari() {
    const D = this.D(), org = {}; for (const p of pax) if (!p.borong && !p.kiri) { const a = [].concat(p.t.av)[0]; if (KELOMPOK[a]) org[KELOMPOK[a]] = a; } const L = []; CERITA.forEach((c, i) => { const s = c[c.length - 1], o = typeof s === 'object' ? s : {}; if ((c[0] === 'kenek' ? !tanpaKenek() : org[c[0]]) && this.cocok(o.o) && !(o.q && pax.length < 2)) L.push([i, D.indexOf(i), o]); }); if (!L.length) return null;
    // belum pernah didenger dulu, yang pas sama suasananya didahuluin, terus yang paling lama nggak kedengeran
    const baru = L.filter(q => q[1] < 0), pas = baru.filter(q => q[2].o); let q = pas.length && Math.random() < .6 ? pick(pas) : baru.length ? pick(baru) : L.sort((a, b) => a[1] - b[1])[Math.floor(rnd(Math.min(4, L.length)))]; const c = CERITA[q[0]]; return { n: q[0], L: c.filter(x => typeof x === 'string').slice(1), av: org[c[0]], o: q[2] };
  },
  orang: av => ({ av, get x() { return bus.x; }, get z() { return bus.z; } }),
  tik(dt) {
    if (this.c) { if (heat >= 1 || race || cine || layani.on || obrol.on || telpon.L || mode !== 'drive') { this.c = null; this.jd = rnd(20, 35); return; } if ((this.t -= dt) > 0) return; const s = pax.some(p => !p.borong && !p.kiri && Math.hypot(p.dest.x - bus.x, p.dest.z - bus.z) < 60) ? null : this.c.L[this.i++]; if (!s) { this.c = null; this.jd = opsi.obrol === 1 ? rnd(120, 200) : rnd(42, 80); layani.akhir = clock; return; } const k = s[0]; layani.akhir = clock; this.t = layani.omong(k === 'm' ? 'mamang' : k === 'k' ? 'kenek' : 'pax', s.slice(2), this.orang(k === 'q' ? this.c.o.q : this.c.av)) + .12; layani.siapa = null; return; }
    if (Math.abs(bus.f) > 2) this.jd -= dt; if (this.jd < 14 && suara.ix && !this.muat) { this.muat = 1; for (const n of ['ng_mamang', 'ng_pax', 'ng_' + G.kenek]) if (suara.ix[n]) suara.pak(n); } if (this.jd > 0 || !this.boleh()) return; const c = this.cari(); if (!c) { this.jd = 12; return; } this.c = c; this.i = 0; this.t = 0; const D = this.D(), a = D.indexOf(c.n); if (a >= 0) D.splice(a, 1); D.push(c.n);
  }
};
