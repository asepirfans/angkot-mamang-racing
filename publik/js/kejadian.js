// ===== Kejadian di jalan: penumpang unik, pilihan yang ada akibatnya, dan langganan yang makin akrab =====
const cariTempat = (...L) => { for (const id of L) { const p = PLACES.find(q => q.id === id); if (p) return p; } return pick(DESTS); };
const UPK = () => MAP.fare;   // upah ikut mahalnya kota
// efek pilihan: u uang, r reputasi, m suasana penumpang, k keluarga
const KEJ = [
  { id: 'lahir', n: 'Mules di jok belakang', av: 'ibu', o: 'Bu Wati', pax: 1, kail: 'Mang... Mang! Perut saya...', b: ['Mang! Ini kayaknya mau keluar sekarang!', 'Jangan berhenti di polisi tidur, saya nggak kuat!'], p: [
    { t: 'Tancap ke rumah sakit!', s: 'Balapan sama waktu', kerja: { ke: ['rs', 'puskes'], n: 'Ibu mau lahiran', x: 'Bawa Bu Wati ke', maks: 4, u: 90000, r: 16, k: 6, ok: 'Laki-laki, sehat! Bu Wati ngasih nama bayinya sesuai tulisan di kaca angkot lu.', no: 'Kelamaan. Bu Wati dijemput ambulans di tengah jalan. Untung selamat.' } },
    { t: 'Telepon ambulans', f: () => ({ x: 'Ambulans datang sepuluh menit kemudian. Semua selamat, penumpang lain tepuk tangan.', r: 4, m: 6 }) }] },
  { id: 'copet', n: 'Tangan di tas orang', av: 'preman', o: 'Penumpang mencurigakan', pax: 2, kail: 'Eh? Dompet saya mana?', b: ['(Orang berjaket itu buru-buru masukin sesuatu ke kantong.)', 'Kiri, Mang. Kiri! Saya turun sini aja.'], p: [
    { t: 'Kunci pintu, bawa ke pos', s: 'Harus cepat, dia bisa loncat', kerja: { ke: ['ronda', 'terminal'], n: 'Copet di dalam', x: 'Bawa copetnya ke', maks: 5, u: 60000, r: 14, m: 20, ok: 'Copetnya digiring. Dompet Bu Haji balik, isinya masih utuh, plus foto cucunya.', no: 'Copetnya loncat dari jendela pas lampu merah. Dompetnya ikut.' } },
    { t: 'Suruh kenek sergap', s: 'Untung-untungan', f: () => Math.random() < kenek().sergap ? { x: 'Kena! Kenek lu ternyata mantan juara gulat RT.', u: 40000, r: 10, m: 15 } : { x: 'Copetnya lebih licin dari belut. Lu nombokin ongkos Bu Haji.', u: -30000, r: 2, m: -10 } },
    { t: 'Pura-pura nggak lihat', f: () => ({ x: 'Copetnya turun sambil senyum. Penumpang lain diem semua, dan ngeliatin lu.', r: -8, m: -30 }) }] },
  { id: 'amen', n: 'Pengamen naik', av: 'mahasiswa', o: 'Pengamen', pax: 1, kail: 'Permisi Mang, numpang nyanyi...', b: ['Permisi bapak ibu, daripada saya nyopet, mending saya nyanyi.', 'Suaranya... ya, minimal dia nggak nyopet.'], p: [
    { t: 'Kasih Rp5.000', f: () => ({ x: 'Dia nyanyi dua lagu lagi. Yang terakhir lumayan enak.', u: -5000, r: 3, m: 18 }) },
    { t: 'Ajak duet', s: 'Kalau fals, malu berdua', f: () => Math.random() < .55 ? { x: 'Kacau tapi pecah! Seisi angkot ikut nyanyi, tip ngalir.', u: 45000, r: 6, m: 35 } : { x: 'Falsnya kompak. Satu ibu nutup kuping pakai kangkung.', r: 1, m: -8 } },
    { t: 'Suruh turun', f: () => ({ x: 'Dia turun sambil tetap nyanyi, liriknya sekarang tentang lu.', r: -3, m: 4 }) }] },
  { id: 'kabur', n: 'Kiri, terus lari', av: 'sma', o: 'Anak muda berhoodie', pax: 1, kail: 'Kiri, Mang! Eh, dompet ketinggalan...', b: ['Mang, duitnya di temen saya. Bentar ya!', '(Dia belum selesai ngomong, kakinya udah lari duluan.)'], p: [
    { t: 'Kenek, kejar!', f: () => Math.random() < kenek().kejar ? { x: 'Ketangkep di depan warung. Dia bayar dobel, sama minta maaf ke neneknya lewat telepon.', u: 24000, r: 4 } : { x: 'Kenek lu balik ngos-ngosan bawa sendalnya doang. Sebelah.', m: -4 } },
    { t: 'Ikhlasin aja', f: () => ({ x: 'Penumpang lain salut. Ada yang nambahin ongkos.', u: 10000, r: 5, m: 10 }) }] },
  { id: 'sekolah', n: 'Ongkos receh', av: 'sd_l', o: 'Dek Rizki dan dua temannya', pax: 0, kail: 'Mang, boleh naik nggak?', b: ['Mang, uang kita digabung jadi dua ribu lima ratus.', 'Kurang ya? Aku bisa bayar pakai kelereng.'], p: [
    { t: 'Gratis, belajar yang rajin', f: () => ({ x: 'Mereka turun sambil dadah. Besoknya ada gambar angkot lu di mading sekolah.', r: 9, k: 6, m: 10 }) },
    { t: 'Terima dua ribu lima ratus', f: () => ({ x: 'Adil. Kelerengnya dikasih juga, buat kenang-kenangan.', u: 2500, r: 4 }) },
    { t: 'Ongkos penuh', f: () => ({ x: 'Mereka turun, jalan kaki. Satu angkot mendadak sunyi.', r: -6, m: -20 }) }] },
  { id: 'jadul', n: 'Ongkos zaman dulu', av: 'pakde', o: 'Pak Darsa', pax: 0, kail: 'Dulu mah seratus perak...', b: ['Tahun tujuh lima, ongkos seratus perak, Mang. Dapat permen.', 'Sekarang berapa? Hah? Astagfirullah.'], p: [
    { t: 'Yaudah, seratus perak', f: () => ({ x: 'Pak Darsa ngasih koin seratus tahun 1973. Kata kolektor di pasar, harganya bukan seratus.', u: 85000, r: 5 }) },
    { t: 'Sekarang ada permennya aja', f: () => ({ x: 'Beliau ketawa sampai batuk. Bayar penuh, permennya diambil dua.', u: 15000, r: 4, m: 12 }) },
    { t: 'Turunin', f: () => ({ x: 'Beliau turun pelan-pelan. Semua penumpang bantuin, kecuali lu.', r: -5, m: -15 }) }] },
  { id: 'tas', n: 'Tas di kolong jok', av: 'karyawan', o: 'Kenek nemu sesuatu', pax: 0, sepi: 1, kail: 'Bang, ada tas ketinggalan!', b: ['Tas item, berat. Di dalamnya ada amplop tebal sama kartu nama.', 'Bang... ini setahun setoran.'], p: [
    { t: 'Balikin ke orangnya', s: 'Sebelum dia panik', kerja: { ke: ['base', 'terminal'], alt: 1, n: 'Tas ketinggalan', x: 'Balikin tasnya ke', u: 120000, r: 14, k: 5, ok: 'Isinya uang gaji satu pabrik. Orangnya nangis, terus maksa lu terima amplop.', no: 'Orangnya udah pergi. Tasnya lu titip di paguyuban.' } },
    { t: 'Titip ke paguyuban', f: () => ({ x: 'Diumumin lewat grup. Yang punya datang bawa martabak.', r: 5, k: 4 }) },
    { t: 'Simpan', s: 'Nggak ada yang lihat...', f: () => { G.kej.karma = 1; return { x: 'Amplopnya tebal. Tidur lu malam ini kayaknya bakal tipis.', u: 150000, r: -14, k: -8 }; } }] },
  { id: 'karma', n: 'Yang punya tas', av: 'otoy', o: 'Orang berkemeja', pax: 0, bila: () => G.kej.karma, kail: 'Itu dia angkotnya!', b: ['Tas saya ketinggalan di angkot ini. Pelatnya saya hafal.', 'Saya cuma mau tasnya. Itu gaji orang-orang.'], p: [
    { t: 'Balikin, minta maaf', f: () => { G.kej.karma = 0; return { x: 'Dia diem lama, terus bilang makasih. Nggak semua orang ngembaliin.', u: -150000, r: 8, k: 8 }; } },
    { t: 'Tas apa ya?', f: () => { G.kej.karma = 0; heat = Math.max(heat, 1.7); startChase('Dilaporin nyolong tas'); return { x: 'Dia ngeluarin HP. Dua menit kemudian lu denger sirine.', r: -12 }; } }] },
  { id: 'carter', n: 'Rombongan kondangan', av: 'teteh', o: 'Teh Imas sekeluarga', pax: -1, sepi: 1, kail: 'Mang! Bisa dicarter nggak?', b: ['Akadnya sebentar lagi, mobil jemputannya mogok!', 'Kita ber-sebelas, tapi satu masih bayi. Jangan bikin sanggul saya miring ya.'], p: [
    { t: 'Naik semua!', s: 'Maksimal 2 kali nabrak', kerja: { ke: ['masjid', 'alun', 'balai'], n: 'Carteran kondangan', x: 'Antar rombongan ke', maks: 2, u: 160000, r: 10, ok: 'Sampai pas penghulu lagi batuk-batuk. Lu dibungkusin rendang.', no: 'Sanggulnya miring, moodnya juga. Mereka turun dan bayar setengah hati.' } },
    { t: 'Maaf, lagi narik', f: () => ({ x: 'Mereka nyetop truk pasir. Kelihatannya seru juga.', r: -1 }) }] },
  { id: 'bebek', n: 'Sepuluh ekor bebek', av: 'tani', o: 'Mang Ade tukang bebek', pax: 1, kail: 'Wek. Wek wek.', b: ['Mang, saya bayar sepuluh kursi. Bebeknya anteng kok.', '(Bebeknya nggak anteng.)'], p: [
    { t: 'Angkut semua', f: () => { for (let i = 0; i < 10; i++) puff(bus.x + rnd(-1, 1), 1.4, bus.z + rnd(-1, 1), '#f7f5ee', .5, 2, .8); return { x: 'Bulu di mana-mana. Satu bebek duduk di pangkuan ibu-ibu dan nggak mau pindah.', u: 70000, r: 2, m: -22 }; } },
    { t: 'Bebeknya di atap', f: () => G.cfg.parts.rack ? { x: 'Untung ada rak atap! Bebeknya nikmatin angin, penumpang nikmatin tenang.', u: 85000, r: 6, m: 8 } : { x: 'Nggak ada raknya, bebeknya kabur satu. Lu ganti rugi, dan bebeknya sekarang tinggal di terminal.', u: -20000, r: 1 } },
    { t: 'Nggak dulu, Mang', f: () => ({ x: 'Mang Ade ngerti. Bebeknya kelihatan kecewa.', m: 5 }) }] },
  { id: 'ribut', n: 'Pacaran di jok depan', av: 'mahasiswi', o: 'Pasangan yang lagi ribut', pax: 2, kail: 'Kamu tuh nggak pernah ngertiin aku!', b: ['Mang, jawab jujur. Kalau cewek bilang terserah, itu artinya terserah kan?', 'Mang, JANGAN dijawab.'], p: [
    { t: 'Artinya bukan terserah', f: () => ({ x: 'Si cewek nunjuk lu kayak nunjuk saksi ahli. Cowoknya minta maaf, tipnya dari dua-duanya.', u: 30000, r: 5, m: 15 }) },
    { t: 'Ya terserah, artinya terserah', f: () => ({ x: 'Sunyi. Mereka turun di dua halte yang beda. Lu ngerasa bersalah sedikit.', r: -3, m: -12 }) },
    { t: 'Setel lagu kenceng-kenceng', f: () => ({ x: 'Lagunya kebetulan lagu jadian mereka. Baikan. Seangkot lega.', r: 4, m: 25 }) }] },
  { id: 'mantan', n: 'Mantan', av: 'rini', o: 'Euis', pax: 0, kail: '...Kang? Ini teh Akang?', b: ['Ya ampun, masih narik? Dulu katanya mau jadi pembalap.', 'Akang nggak berubah. Kumisnya aja yang nambah.'], p: [
    { t: 'Ngobrolin masa lalu', f: () => ({ x: 'Seru, sampai kebablasan dua kilo. Kenek lu ngerekam. Istri lu udah tau sebelum lu pulang.', u: 40000, k: -14, r: 1 }) },
    { t: 'Kenalin foto anak istri', f: () => ({ x: 'Euis senyum. "Syukurlah, Kang." Dia nitip salam, dan ongkos lebih buat jajan Neng.', u: 25000, k: 12, r: 4 }) },
    { t: 'Maaf, salah orang', f: () => ({ x: 'Nama lu ketulis di dashboard. Gede. Euis cuma ketawa.', r: 2 }) }] },
  { id: 'sultan', n: 'Sultan naik angkot', av: 'bapak', o: 'Bapak bersepatu mengkilap', pax: 0, sepi: 1, kail: 'Ini... pintunya dibuka sendiri?', b: ['Mobil saya di bengkel. Yang satunya juga. Yang ketiga dipakai istri.', 'Saya bayar berapa saja, asal jangan ada guncangan.'], p: [
    { t: 'Siap, halus kayak sutra', s: 'Nggak boleh nabrak sama sekali', kerja: { ke: ['mall', 'stasiun', 'losmen', 'balai'], n: 'Penumpang sultan', x: 'Antar pelan-pelan ke', maks: 0, longgar: 1.7, u: 260000, r: 12, ok: 'Beliau ngasih segepok, terus nanya angkotnya dijual nggak.', no: 'Jasnya kena kopi. Beliau turun tanpa sepatah kata, dan tanpa segepok.' } },
    { t: 'Ini angkot, Pak, bukan limusin', f: () => ({ x: 'Beliau turun, terus naik lagi. "Jujur. Saya suka." Bayar lebih.', u: 40000, r: 3 }) }] },
  { id: 'mogok', n: 'Teman seperjuangan', av: 'mamang', o: 'Mang Dedi', pax: 0, kail: 'Woy Mang! Bensin gw abis!', b: ['Udah sejam gw dorong. Penumpang gw ikut dorong. Yang satu udah pulang.', 'Bagi dikit, nanti gw balas. Sumpah.'], p: [
    { t: 'Bagi bensin', f: () => { G.fuel = Math.max(8, G.fuel - 12); G.kej.budi = (G.kej.budi || 0) + 1; return { x: 'Selang, mulut, bensin. Klasik. Mang Dedi nggak bakal lupa.', r: 9 }; } },
    { t: 'Teleponin Kang Bensin', f: () => ({ x: 'Setidaknya lu berhenti. Banyak yang nggak.', r: 3 }) },
    { t: 'Klakson aja, lewat', f: () => ({ x: 'Kabar nyebar cepat di paguyuban.', r: -6 }) }] },
  { id: 'budi', n: 'Balas budi', av: 'mamang', o: 'Mang Dedi', pax: 0, bila: () => G.kej.budi, kail: 'Nah ini dia orangnya!', b: ['Gw masih inget bensin lu waktu itu, Mang.', 'Nih. Jangan nolak, gw udah latihan ngomongnya dari tadi pagi.'], p: [
    { t: 'Terima', f: () => { G.kej.budi--; G.fuel = 100; return { x: 'Tangki lu diisi penuh, plus amplop. Dunia angkot itu sempit.', u: 60000, r: 5 }; } },
    { t: 'Simpan aja buat anak lu', f: () => { G.kej.budi--; G.fuel = Math.min(100, G.fuel + 40); return { x: 'Mang Dedi melotot, terus meluk. Tangki tetap diisi.', r: 14, k: 5 }; } }] },
  { id: 'dishub', n: 'Penumpang bawa map', av: 'polisi', o: 'Petugas nyamar', pax: 1, kail: 'Hmm. Menarik. Sangat menarik.', b: ['Saya dari dinas. Dari tadi saya nyatet kondisi angkot ini.', 'Kelaikan jalan, silakan dijelaskan.'], p: [
    { t: 'Silakan dicek, Pak', s: 'Kondisi bagus dan nggak penyok', f: () => G.cond >= 60 && luka() < 4 ? { x: 'Beliau ngangguk-ngangguk. Angkot lu dapat stiker "Angkutan Teladan".', u: 75000, r: 15 } : { x: 'Bumpernya copot pas dipegang. Denda, dan ceramah dua puluh menit.', u: -60000, r: -3 } },
    { t: 'Damai aja, Pak?', f: () => Math.random() < .4 ? { x: 'Beliau celingukan, terus map-nya ditutup. Lu ngerasa agak kotor.', u: -30000, r: -6 } : (heat = Math.max(heat, 1.4), startChase('Nyogok petugas'), { x: 'Salah orang. Yang ini jujur.', r: -10 }) }] },
  { id: 'konten', n: 'Lagi live nih, guys', av: 'mahasiswi', o: 'Kak Nadya, 40 ribu pengikut', pax: 0, kail: 'Halo guys, aku lagi naik angkot asli!', b: ['Mang, sapa penonton dong! Angkotnya boleh direview?', 'Jujur ya guys, joknya... berkarakter.'], p: [
    { t: 'Pamerin modifikasinya', f: () => { const n = Object.values(G.cfg.parts).filter(Boolean).length + Object.values(G.cfg.bk || {}).filter(v => v !== 'tanpa').length + G.cfg.stickers.length; return n >= 5 ? { x: `Videonya meledak! ${n} modifikasi dibahas satu-satu. Penumpang nyari angkot lu.`, u: 60000, r: 8 + Math.min(14, n) } : { x: 'Kontennya: "Angkot Polos, Hati Tulus". Lumayan yang nonton.', r: 5 }; } },
    { t: 'Curhat soal setoran', f: () => ({ x: 'Komentarnya banjir hati. Ada yang transfer beneran.', u: 80000, r: 6 }) },
    { t: 'Jangan rekam saya', f: () => ({ x: 'Dia ngangguk, kameranya diarahin ke kenek. Kenek lu sekarang lebih terkenal.', r: 1, m: 5 }) }] },
  { id: 'hilang', n: 'Anak nyasar', av: 'sd_p', o: 'Dek Salsa', pax: 0, sepi: 1, kail: 'Hiks... Ibu mana...', b: ['Aku tadi pegang tangan Ibu, terus ternyata itu tangan orang.', 'Rumah aku yang ada pohonnya.'], p: [
    { t: 'Antar pulang', s: 'Ibunya pasti panik', kerja: { ke: ['perum', 'atas', 'nelayan', 'gilingan'], alt: 1, n: 'Anak nyasar', x: 'Antar Dek Salsa ke', u: 30000, r: 18, k: 12, ok: 'Ibunya lari keluar tanpa sendal. Lu pulang malam itu meluk Neng lebih lama.', no: 'Keburu dijemput pamannya di jalan. Dek Salsa dadah dari motor.' } },
    { t: 'Titip di pos', f: () => ({ x: 'Petugas ngumumin lewat toa. Setengah jam kemudian ibunya datang.', r: 6 }) }] },
  { id: 'ramal', n: 'Nenek peramal', av: 'bude', o: 'Nek Sumi', pax: 0, kail: 'Tanganmu, cu. Sini.', b: ['Hmm. Garis tanganmu kayak peta trayek.', 'Sepuluh ribu, nenek bukain jalan rezekinya.'], p: [
    { t: 'Bayar Rp10.000', f: () => { G.today.hoki = 1.3; return { x: '"Hari ini duit nempel ke kamu." Ongkos dan tip naik 30% sampai lu tidur.', u: -10000, r: 1 }; } },
    { t: 'Ramal kenek saya aja', f: () => ({ x: '"Dia laper." Nek Sumi nggak pernah salah.', m: 14 }) }] }
];
// ---- langganan: tiap ketemu, ceritanya maju satu bab ----
const LGN = {
  nani: { n: 'Bu Nani', a: 'Tukang sayur, naik dari subuh', av: 'ibu', w: 'Motif batik mega mendung gratis, dan tiap malam keluarga lebih adem', bab: [
    [['Mang, saya Nani. Saya naik angkot ini tiap hari, Mamang aja yang nggak pernah nengok.', 'Nih, bayam. Bukan sogokan.'], 'Makasih, Bu. Besok saya tungguin', 'Ongkosnya tetap ya, Bu'],
    [['Anak saya nggak mau nerusin jualan. Katanya malu bau pasar.', 'Mamang malu nggak, narik angkot?'], 'Nggak, Bu. Ini yang nyekolahin anak saya', 'Kadang malu juga sih'],
    [['Kios saya mau digusur, Mang. Suratnya udah datang.', 'Saya nggak minta apa-apa. Cuma mau cerita ke orang yang jalan terus.'], 'Saya bantu kumpulin tanda tangan', 'Sabar ya, Bu'],
    [['Hari ini sidang kiosnya. Semua tanda tangan ada di kantong ini.', 'Kalau telat, selesai semua. Mang, bisa?'], 'Pegangan, Bu!', 'Saya lagi ada penumpang', { ke: ['balai', 'alun', 'terminal'], n: 'Sidang kios Bu Nani', x: 'Antar Bu Nani ke', u: 200000, r: 25, k: 15 }]], akhir: 'Kiosnya selamat. Di atasnya sekarang ada papan: "Kios Nani dan Mamang".' },
  yayat: { n: 'Pak Yayat', a: 'Pensiunan, tangannya kapalan', av: 'pakde', w: 'Velg Segitiga gratis dan ban lebih nempel', bab: [
    [['Masuk tikungannya kecepetan, Mang. Dua kali.', 'Ah, abaikan. Kebiasaan orang tua.'], 'Bapak ngerti balap?', 'Saya yang nyetir, Pak'],
    [['Dulu saya balapan. Bukan yang ada pialanya.', 'Rem itu buat masuk pelan, supaya keluarnya kencang. Itu aja rahasianya.'], 'Ajarin saya, Pak', 'Angkot bukan mobil balap, Pak'],
    [['Terakhir saya balap, teman saya nggak pulang.', 'Sejak itu saya naik angkot. Sampai saya lihat cara Mamang nikung.'], 'Dia pasti bangga sama Bapak', 'Turut berduka, Pak'],
    [['Hari ini tepat tiga puluh tahun. Saya mau ke tempat dia, pakai jalan lama kami.', 'Jangan ditahan, Mang. Dia nggak suka pelan.'], 'Pakai sabuknya, Pak', 'Lain kali ya, Pak', { ke: ['arena', 'masjid', 'atas'], n: 'Jalan lama Pak Yayat', x: 'Antar Pak Yayat ke', longgar: .86, u: 150000, r: 30 }]], akhir: 'Beliau diem lama, terus ngasih satu set velg dari garasinya. "Biar mereka muter lagi."' },
  sari: { n: 'Neng Sari', a: 'Mahasiswi, nyatet terus', av: 'mahasiswi', w: 'Punya orang dalam: polisi lebih lambat curiga', bab: [
    [['Mang, boleh wawancara? Buat skripsi. Judulnya "Angkot dan Harga Diri".', 'Pertanyaan pertama: Mamang bahagia nggak?'], 'Kalau setoran nutup, bahagia', 'Pertanyaannya berat, Neng'],
    [['Data saya aneh, Mang. Uang lapak yang dibayar sopir nggak pernah nyampe ke dinas.', 'Ada yang makan di tengah jalan.'], 'Saya punya semua kuitansinya', 'Hati-hati ngomongnya, Neng'],
    [['Kemarin ban motor saya disobek orang.', 'Saya berhenti aja kali ya, Mang?'], 'Jangan. Mulai besok saya jemput', 'Mungkin lebih aman begitu'],
    [['Rekamannya udah jadi. Redaksi nungguin, tapi ada mobil yang ngikutin saya dari tadi.', 'Tolong, Mang. Sekarang.'], 'Nunduk, Neng!', 'Waduh, saya takut', { ke: ['stasiun', 'kampus', 'losmen', 'balai'], n: 'Rekaman Neng Sari', x: 'Antar Neng Sari ke', dikejar: 1, u: 250000, r: 30 }]], akhir: 'Beritanya naik cetak. Tiga orang dipecat, dan skripsinya dapat nilai A.' }
};
// kartu obrolan: satu kalimat situasinya, dua pilihan. Dicuekin juga boleh, nyetirnya nggak berhenti
const RINGKAS = {
  lahir: ['Bu Wati mau lahiran di angkot lu!', [0, 'Antar ke rumah sakit'], [1, 'Telepon ambulans']], copet: ['Ada copet di dalam angkot lu.', [0, 'Bawa ke pos'], [2, 'Biarin']], amen: ['Pengamen naik, izin mau nyanyi.', [0, 'Kasih Rp5.000'], [2, 'Suruh turun']], kabur: ['Penumpang ini kabur, belum bayar!', [0, 'Kejar'], [1, 'Ikhlasin']],
  sekolah: ['Tiga anak SD mau naik, uangnya cuma Rp2.500.', [0, 'Gratisin'], [2, 'Bayar penuh']], jadul: ['Kakek ini mau bayar cuma seratus perak.', [0, 'Boleh, Kek'], [2, 'Turunin']], tas: ['Ada tas isi uang ketinggalan di jok. Diapain?', [0, 'Balikin'], [2, 'Simpan']], karma: ['Yang punya tas waktu itu datang nyari.', [0, 'Balikin'], [1, 'Pura-pura nggak tau']],
  carter: ['Satu keluarga mau carter ke kondangan.', [0, 'Angkut'], [1, 'Tolak']], bebek: ['Mang Ade mau naik bawa sepuluh bebek.', [0, 'Angkut'], [2, 'Tolak']], ribut: ['Ada pasangan berantem di dalam angkot.', [2, 'Kencengin lagu'], [0, 'Kasih nasihat']], mantan: ['Mantan lu naik angkot ini.', [0, 'Ngobrol'], [2, 'Bilang salah orang']],
  sultan: ['Orang kaya mau diantar, asal nggak ada guncangan.', [0, 'Siap'], [1, 'Tolak']], mogok: ['Mang Dedi kehabisan bensin di pinggir jalan.', [0, 'Bagi bensin'], [2, 'Lewat aja']], budi: ['Mang Dedi mau ganti bensin lu waktu itu.', [0, 'Terima'], [1, 'Nggak usah']], dishub: ['Petugas dinas mau ngecek angkot lu.', [0, 'Silakan cek'], [1, 'Ajak damai']],
  konten: ['Penumpang ini lagi live, angkot lu masuk kamera.', [0, 'Pamerin angkot'], [2, 'Jangan rekam']], hilang: ['Anak ini kepisah dari ibunya.', [0, 'Antar pulang'], [1, 'Titip di pos']], ramal: ['Nenek peramal nawarin hoki, Rp10.000.', [0, 'Bayar'], [1, 'Ramal kenek aja']]
};
const obrol = {
  on: false, t: 0,
  buka(av, nama, teks, L, on, kata) { this.on = 1; this.L = L; this.f = on; this.t = this.lama = 15; suara.ngomong(kata || teks, { s: suara.av(av), v: .46, utama: 1 }); this.isi(av, nama, teks, L.map((o, i) => `<button type="button" data-ob="${i}"><kbd>${i + 1}</kbd>${o}</button>`).join('')); snd.tone(660, .09, 'triangle', .12); snd.tone(880, .16, 'triangle', .12, .1); },
  hasil(av, nama, teks, L, lama) { this.on = 2; this.L = []; this.f = null; this.t = this.lama = lama || 3 + teks.length * .045; this.isi(av, nama, teks, L.map(([t, b]) => `<b class="${b ? 'bad' : ''}">${t}</b>`).join('')); },
  isi(av, nama, teks, bawah) { const e = $('#obrol'); e.hidden = false; e.className = this.on === 2 ? 'hasil' : ''; e.innerHTML = `<img src="${potret(av)}" alt=""><div><em>${esc(nama)}</em><p>${teks}</p><nav>${bawah}</nav></div><i></i>`; for (const b of e.querySelectorAll('button')) b.onclick = ev => { ev.stopPropagation(); this.pilih(+b.dataset.ob); }; },
  pilih(i) { if (this.on !== 1 || !this.L[i]) return; const f = this.f; this.tutup(); snd.click(); f(i); },
  tutup() { this.on = false; this.f = null; $('#obrol').hidden = true; },
  tik(dt) { if (!this.on) return; if (this.on === 1 && heat >= 1 && !(kejadian.r && kejadian.r.dikejar) || race || sprint || cine || officer || mode !== 'drive') return this.tutup(); this.t -= dt; $('#obrol i').style.transform = `scaleX(${clamp(this.t / this.lama, 0, 1)})`; if (this.t <= 0) this.tutup(); }
};
addEventListener('keydown', e => { if (obrol.on === 1 && !ui.isOpen && /^(Digit|Numpad)[12]$/.test(e.code)) obrol.pilih(+e.code.slice(-1) - 1); });
const potretC = {};
function potret(av) {   // foto muka karakter buat dialog
  if (potretC[av]) return potretC[av]; const s = new T.Scene(), m = makePerson({ av }), c = new T.PerspectiveCamera(24, .84, .05, 20); s.environment = world.envDay; s.background = new T.Color('#33291d'); const l = new T.DirectionalLight('#ffd9a8', 3); l.position.set(2, 3, 3); const r = new T.DirectionalLight('#6fa8ff', 1.6); r.position.set(-3, 2, -2); s.add(m, l, r, new T.HemisphereLight('#fff', '#5a4030', .7)); m.userData.v = 'santai'; m.userData.ct = 0; act(m, 'diam', .1, { d: 3 }); s.updateMatrixWorld(true); const h = m.userData.B.Head.getWorldPosition(new T.Vector3()); c.position.set(h.x + .32, h.y + .08, h.z + 1.5); c.lookAt(h.x, h.y - .03, h.z); const pr = ren.getPixelRatio(); ren.setPixelRatio(1); ren.setSize(260, 310, false); ren.render(s, c); const u = ren.domElement.toDataURL('image/jpeg', .86); trash(m); ren.setPixelRatio(pr); size(); return potretC[av] = u;
}
const kejadian = {
  r: null, t: 0, siap: null,
  data() { return G.kej || (G.kej = { n: 0, akhir: [], buku: {}, lgn: {} }); },
  aman() { return mode === 'drive' && !acara.jalan() && !ui.isOpen && heat < 1 && !race && !sprint && !tugas && !misi.r && !misi.muat.length && !this.r && !officer && !cine && !rekam.on && !foto && G.step > 2 && G.fuel > 4 && !bensin.aktif() && !bocor.ada() && !(G.today.mudik) && !obrol.on && !telpon.L && !telpon.Q.length; },
  tik(dt) {
    obrol.tik(dt); if (this.r) return this.tikKerja(dt); if (!this.aman()) { this.siap = null; return; } const D = this.data();
    if (this.siap) { if ((this.siap.t -= dt) <= 0) { const e = this.siap.e; this.siap = null; this.buka(e); } return; }
    if (Math.abs(bus.f) > 2) this.t += dt; if (D.hr !== G.day) { D.hr = G.day; D.hn = 0; } if (D.hn >= opsi.obrol || this.t < (D.n < 1 ? 60 : 150)) return; if (Math.random() > dt * .06) return; const e = this.pilih(); if (!e) return; this.t = 0; D.hn++; this.siap = { e, t: .1 };
  },
  pilih() {
    const D = this.data(), n = pax.length, k = Object.keys(LGN).filter(q => (D.lgn[q] || 0) < 4 && D.lh !== G.day + q); if (n && k.length && D.n > 1 && Math.random() < .34) { const q = pick(k); return { lgn: q, kail: 'Mang! Ketemu lagi kita.' }; }
    const L = KEJ.filter(e => !D.akhir.includes(e.id) && (e.pax < 0 ? n === 0 : n >= e.pax) && (!e.sepi || n === 0) && (!e.bila || e.bila())), w = L.filter(e => e.bila); return w.length && Math.random() < .5 ? pick(w) : L.length ? pick(L) : null;
  },
  buka(e) {
    if (e.lgn) return this.langganan(e.lgn); const D = this.data(); D.n++; D.akhir.unshift(e.id); D.akhir.length = Math.min(9, D.akhir.length); D.buku[e.id] = 1; if (e.id === 'karma') D.karma = 1;
const q = RINGKAS[e.id], av = e.id === 'tas' && G.kenek !== 'none' ? G.kenek : e.id === 'tas' ? 'mamang' : e.av, nm = e.id === 'tas' ? 'Barang ketinggalan' : e.o; obrol.buka(av, nm, q[0], [sendiri.kata(q[1][1]), sendiri.kata(q[2][1])], i => { const o = e.p[q[1 + i][0]]; if (o.kerja) this.mulai({ ...o.kerja, av, o: nm }); else this.hasil(av, nm, o.f()); }, e.kail); save();
  },
  efek(h) { const L = []; if (h.u) { const v = Math.round(h.u * (h.u > 0 ? UPK() : 1) / 500) * 500; if (v > 0) earn(v); else G.money = Math.max(0, G.money + v); L.push([rp(v), v < 0]); } if (h.r) { G.rep = Math.max(0, G.rep + h.r); L.push([`Reputasi ${h.r > 0 ? '+' : ''}${h.r}`, h.r < 0]); } if (h.m) { for (const p of pax) p.mood = clamp(p.mood + h.m, 5, 100); if (pax.length) L.push([h.m > 0 ? 'Penumpang makin betah' : 'Penumpang nggak nyaman', h.m < 0]); } if (h.k) { G.needs.keluarga = clamp(G.needs.keluarga + h.k, 1, 100); L.push([h.k > 0 ? 'Keluarga makin harmonis' : 'Keluarga ngambek', h.k < 0]); } return L; },
  hasil(av, nama, h, jud) { const L = this.efek(h); (h.u || h.r || 0) >= 0 ? snd.coin() : snd.lose(); obrol.hasil(av, jud ? `${jud} ${nama}` : nama, sendiri.kata(h.x), L); ui.hud(); save(); },
  // ---- kerjaan mendadak: antar ke suatu tempat, ada waktu dan batas nabrak ----
  mulai(k) {
    let p = k.ke.map(id => PLACES.find(q => q.id === id)).find(q => q && Math.hypot(q.x - bus.x, q.z - bus.z) > 70); if (!p || k.alt && Math.random() < .5) { const J = DESTS.filter(q => { const d = Math.hypot(q.x - bus.x, q.z - bus.z); return d > 110 && d < 330; }); p = pick(J.length ? J : DESTS); }
    const j = navi.jauh(bus.x, bus.z, p.x, p.z), lim = Math.round((21 + j / (perf().max * .36)) * (k.longgar || 1)); this.r = { ...k, p, lim, t: 0, hits: 0, cd: 0 }; nav = null; ui.big('GAS!'); ui.toast(`${k.x} ${p.name}, ${lim} detik!`, 1); if (k.dikejar) { heat = 1.05; startChase('Ada yang ngejar Neng Sari'); this.r.lim = Math.round(lim * 1.5); } ui.hud();
  },
  tuju() { return this.r ? { ...this.r.p, act: 1, kej: 1 } : null; },
  teks() { const r = this.r; if (r && r.borong) return borong.teks(r); return r && { j: r.n, x: `${r.x} ${r.p.name}`, p: `${Math.max(0, r.lim - r.t).toFixed(0)} dtk${r.maks !== undefined ? r.maks ? `, nabrak ${r.hits}/${r.maks}` : ', jangan nabrak' : ''}`, gawat: r.lim - r.t < 10 }; },
  senggol(v) { const r = this.r; if (r && r.borong) return borong.senggol(r, v); if (r && r.t > 2 && v > (r.maks === 0 ? 3.4 : 4) && Math.abs(bus.f) > 1 && r.cd <= 0) { r.hits++; r.cd = 1.2; if (r.maks !== undefined && r.hits <= r.maks) ui.toast(`Awas! Nabrak ${r.hits} dari ${r.maks}`); } },
  tikKerja(dt) { const r = this.r; if (r.borong) return borong.tik(r, dt); r.t += dt; r.cd -= dt; if (r.maks !== undefined && r.hits > r.maks || r.t > r.lim) return this.selesai(false); if (Math.hypot(r.p.x - bus.x, r.p.z - bus.z) < 12 && Math.abs(bus.f) < 3) this.selesai(true); },
  selesai(ok) {
    const r = this.r; this.r = null; if (!r) return; if (r.dikejar && heat >= 1) { heat = 0; clearCops(); } bus.vx *= .2; bus.vz *= .2; if (ok) snd.win(); else snd.lose();
    if (r.lgn) return this.akhirBab(r, ok); this.hasil(r.av, r.o, ok ? { x: r.ok, u: r.u, r: r.r, k: r.k, m: r.m } : { x: r.no, r: 1 }, ok ? 'Sampai!' : 'Nggak keburu');
  },
  batal() { obrol.on && obrol.tutup(); if (this.r && this.r.borong) return borong.gagal(); if (this.r) { this.r = null; ui.toast('Kerjaan mendadaknya batal.'); } this.siap = null; },
  langganan(q) {
    const D = this.data(), L = LGN[q], i = D.lgn[q] || 0, [talk, baik, biasa, kerja] = L.bab[i]; D.lh = G.day + q; D.n++;
    obrol.buka(L.av, `${L.n}, langganan ${i + 1}/4`, talk.join(' '), [baik, biasa], k => { if (k) return this.hasil(L.av, L.n, { x: `${L.n} ngangguk. Mungkin lain kali ceritanya lanjut.`, r: 1 }); if (kerja) { return this.mulai({ ...kerja, av: L.av, o: L.n, lgn: q }); } D.lgn[q] = i + 1; this.hasil(L.av, L.n, { x: ['Kalian ngobrol sampai kelewat satu halte. Nggak ada yang protes.', 'Lain kali dia nyari angkot lu duluan. Yang lain dilewatin.', 'Dia diem sebentar, terus senyum. Ada yang berubah.'][i], u: 12000 + i * 6000, r: 4 + i * 2, m: 10 }, 'Makin akrab sama'); }); save();
  },
  akhirBab(r, ok) { const D = this.data(), L = LGN[r.lgn]; if (!ok) return this.hasil(L.av, L.n, { x: 'Nggak keburu. Tapi dia bilang masih ada kesempatan lain, dan maunya sama lu lagi.', r: 2 }, 'Belum berhasil:'); D.lgn[r.lgn] = 4; if (r.lgn === 'nani' && !G.owned.includes('batik')) G.owned.push('batik'); if (r.lgn === 'yayat' && !G.owned.includes('vg:segitiga')) G.owned.push('vg:segitiga'); this.hasil(L.av, L.n, { x: `${L.akhir}<br><br><b>Hadiah tetap:</b> ${L.w}.`, u: r.u, r: r.r, k: r.k || 8 }, 'Tamat:'); },
  punya(q) { return !!(G && G.kej && G.kej.lgn[q] === 4); },
  halaman() { const D = this.data(), n = KEJ.filter(e => D.buku[e.id]).length; return `<h3>Langganan</h3>${Object.entries(LGN).map(([q, L]) => { const i = D.lgn[q] || 0; return `<article class="item lgn"><img src="${potret(L.av)}" alt=""><div><h3>${i ? L.n : '???'}</h3><p>${i ? L.a : 'Belum pernah naik angkotmu'}</p><p class="mut">${i === 4 ? 'Tamat. ' + L.w : i ? 'Hadiah: ' + L.w : 'Bakal naik sendiri pas lu narik'}</p></div><div class="pips">${[0, 1, 2, 3].map(k => `<i class="${k < i ? 'on' : ''}"></i>`).join('')}</div></article>`; }).join('')}<h3>Kejadian di jalan ${n} dari ${KEJ.length}</h3><div class="buku">${KEJ.map(e => D.buku[e.id] ? `<article><img src="${potret(e.av)}" alt=""><b>${e.n}</b><small>${e.o}</small></article>` : '<article class="kosong"><b>???</b><small>Belum kejadian</small></article>').join('')}</div>`; }
};
