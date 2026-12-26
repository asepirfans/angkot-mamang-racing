// ===== Naskah "Setir Bapak": tokoh, adegan, telepon, dan kaset =====
const TOKOH = {   // nama, model, nada suara, warna baju digelapin
  mamang: [() => G.name, 'mamang', 150], udin: ['Udin', 'kenek', 215], istri: ['Teh Lilis', 'teteh', 290], neng: ['Neng', 'sd_p', 390], bapak: ['Bapak', 'tani', 118], jabrik: ['Kang Jabrik', 'karyawan', 128, '#c4babc'], broto: ['Om Broto', 'rt', 105],
  juragan: ['Juragan Haji', 'bapak', 140], pakde: ['Pakde Kumis', 'pakde', 122], euis: ['Teh Euis', 'rini', 270], laut: ['Neng Laut', 'mahasiswi', 255], jarot: ['Bang Jarot', 'preman', 98], codet: ['Kang Codet', 'preman', 100], polisi: ['Pak Polisi', 'polisi', 135],
  encep: ['Mang Encep', 'ojek', 160], kb: ['Kang Bensin', 'ojek', 160], jek: ['Jek Ronda', 'preman', 112], karang: ['Bang Karang', 'otoy', 125], dollar: ['Bang Dollar', 'mahasiswa', 120], mira: ['Ceu Mira', 'ibu', 240], asing: ['Nomor nggak dikenal', 'karyawan', 128, '#23252b']
};
const BABK = { kampung: ['Bab 1', 'Setoran Pertama'], pesisir: ['Bab 2', 'Utang yang Nggak Pernah Ada'], kota: ['Bab 3', 'Orang Dalam'], bekasi: ['Bab 4', 'Side B'] };
// adegan: bagian demi bagian. p tempat, j jam, s sepia, c pemeran [x, z, arah], m mobil [siapa, x, z, arah], b isi [siapa, kata, kamera]
const ADEGAN = {
  prolog: { n: 'Malam Si Warisan pergi', bab: 'kampung', isi: [
    { p: 'rumah', j: 19.1, s: 1, c: { bapak: [.9, 1.2, 250], broto: [-1.1, .7, 80], jabrik: [-.6, 2.1, 100] }, m: [['warisan', 1.2, 3.9, 90]], b: [
      { hitam: 'Garut, tujuh tahun lalu' }, ['broto', 'Empat puluh juta, Pak Karta. Ini suratnya, ini tanda tangannya.', 'lebar'], ['bapak', 'Saya nggak pernah minjem uang ke siapa-siapa, Pak Broto.', 'd:bapak'], ['broto', 'Kertas nggak bisa bohong, Pak. Orang yang bisa.', 'd:broto'],
      ['jabrik', 'Kuncinya, Pak.', 'd:jabrik'], ['bapak', 'Jabrik... kamu juga?', 'd:bapak'], ['jabrik', 'Sebelas tahun saya gelantungan di pintu buat Bapak. Sekarang saya yang pegang setir.', 'd:jabrik'], ['bapak', 'Kalau kamu minta baik-baik, Nak, pasti Bapak kasih.', 'lebar'],
      { hitam: 'Malam itu Si Warisan dibawa pergi.|Dua tahun kemudian, Bapak nyusul.' }, { kartu: ['Setir Bapak', 'Kisah seorang sopir angkot'] }] },
    { p: 'rumah', j: 6.1, c: { mamang: [.5, 1.1, 260], istri: [-1.0, 1.5, 80], neng: [-.35, 2.3, 130], udin: [3.4, .3, 290] }, m: [['milik', 2.6, 3.8, 90]], b: [
      ['istri', 'Ngelamunin foto Bapak lagi? SPP Neng udah ditagih, A.', 'lebar'], ['mamang', () => `Hari ini Aa narik. Angkotnya sewa ke Juragan Haji, setorannya ${rp(SETORAN)}.`, 'd:mamang'], ['neng', 'Ayah, angkot Kakek yang merah itu kapan pulang?', 'd:neng'], ['mamang', 'Nanti, Neng. Ayah yang jemput.', 'd:mamang'],
      ['udin', 'Bang! Buruan, keburu penumpangnya diambil angkot sebelah!', 'd:udin'], ['udin', 'Eh, ada kabar. Si Warisan kelihatan lagi. Dipakai balapan.', 'd:udin'], ['mamang', 'Siapa yang bawa?', 'd:mamang'], ['udin', 'Nomor satu di Daftar Hitam, Bang. Kang Jabrik.', 'd:udin'], { bab: 'kampung' }] }] },
  j8: { n: 'Kaset pertama', bab: 'kampung', isi: [
    { p: 'base', j: 17.7, c: { euis: [-.9, 1.1, 85], mamang: [.8, 1.1, 270], udin: [1.9, 2.0, 250] }, m: [['b8', -3.2, 3.7, 90]], b: [
      ['euis', 'Teteh nggak nyangka bakal kalah di kandang sendiri.', 'lebar'], ['euis', 'Nih, ambil. Teteh nemu di kolong jok Si Warisan, waktu Jabrik nyuruh Teteh bersihin.', 'd:euis'], ['mamang', 'Kaset?', 'd:mamang'], ['euis', 'Ada tulisannya: "Buat anakku". Teteh nggak berani muter.', 'd:euis'], ['euis', 'Jabrik nyebar isi angkot itu ke orang-orangnya. Sisanya cari di Tasik.', 'b:mamang:euis']] },
    { p: 'rumah', j: 20.5, c: { mamang: [-.4, 1.2, 200], udin: [.9, 1.4, 215] }, m: [['milik', .6, 3.6, 90]], b: [
      { kaset: ['Kaset 1', 'Buat anakku', ['Tes. Tes. Ini nyala nggak ya?', 'Nak, kalau kamu dengar ini, berarti Bapak udah nggak bisa ngomong langsung.', 'Bapak beli angkot ini dari hasil jual sawah. Ibumu nangis tiga hari.', 'Terus ibumu bilang: kalau mau nyetir, setirnya dipegang dua tangan. Jangan setengah-setengah.']] },
      ['udin', 'Bang, seandainya orang deket lu yang salah... lu maafin nggak?', 'd:udin'], ['mamang', 'Kok nanyanya gitu?', 'd:mamang'], ['udin', 'Nggak. Ngantuk aja kayaknya gw.', 'lebar']] }] },
  t_pesisir: { n: 'Angkot gunung turun ke Tasik', bab: 'pesisir', isi: [
    { p: 'pangkalan', j: 16.6, c: { mamang: [.5, .9, 265], udin: [1.5, 1.7, 255], jarot: [-1.2, 1.2, 85] }, m: [['milik', 2.9, 3.7, 90]], b: [{ bab: 'pesisir' },
      ['jarot', 'Angkot Garut. Jauh-jauh ke sini nyari apa?', 'lebar'], ['mamang', 'Nyari orang. Kang Jabrik.', 'd:mamang'], ['jarot', 'Hahaha! Semua orang nyari dia. Yang ketemu biasanya nyesel.', 'd:jarot'], ['jarot', 'Dulu dia mangkal di sini dua tahun. Tiap magrib duduk di alun-alun, berdua doang sama angkot merahnya.', 'd:jarot'],
      ['udin', 'Dia... kelihatan sehat, Bang?', 'd:udin'], ['jarot', 'Lu siapa, nanyanya begitu amat?', 'd:jarot'], ['udin', 'Bukan siapa-siapa.', 'd:udin']] }] },
  j5: { n: 'Kaset kedua', bab: 'pesisir', isi: [
    { p: 'dermaga', j: 17.8, c: { laut: [-.9, .9, 85], mamang: [.8, .9, 270], udin: [2.0, 1.9, 250] }, m: [['b5', -3.4, 3.6, 90]], b: [
      ['laut', 'Air pasang pun nggak bisa nahan lu rupanya.', 'lebar'], ['laut', 'Gw kasih tau satu hal. Jabrik itu nggak jahat. Dia takut.', 'd:laut'], ['mamang', 'Takut sama siapa?', 'd:mamang'], ['laut', 'Orang batik itu, Om Broto. Semua surat utang lahir dari mejanya.', 'd:laut'], ['laut', 'Ini kaset kedua. Jabrik nitip ke gw. Katanya: jangan sampai gw denger, nanti gw nggak kuat.', 'b:mamang:laut'],
      { kaset: ['Kaset 2', 'Soal Jajang', ['Yang bantu Bapak tiap hari namanya Jajang. Rambutnya jabrik, jadi dipanggil Jabrik.', 'Dia datang umur lima belas, kelaparan, sambil gendong adiknya yang masih bayi. Bapak suruh naik.', 'Kalau kamu pulang nanti, anggap dia kakakmu. Dia yang nemenin Bapak pas kamu jauh.']] },
      ['mamang', 'Adik? Jabrik punya adik?', 'd:mamang'], ['udin', 'Udah mau malem, Bang. Kita... kita jalan aja yuk.', 'd:udin']] }] },
  t_kota: { n: 'Rumah disegel', bab: 'kota', isi: [
    { p: 'pangkalan', j: 16.9, c: { mamang: [-.3, 1.0, 190], udin: [1.2, 1.6, 230] }, m: [['milik', 1.4, 3.7, 90]], b: [{ bab: 'kota' },
      ['istri', 'A! Rumah disegel! Ada orang pakai batik bawa surat, katanya rumah ini jaminan utang Bapak!', 'telp'], ['neng', 'Ayah, kasur Neng dikeluarin...', 'telp'], ['mamang', 'Tenang. Ke rumah Bu Haji Romlah dulu. Ayah yang beresin.', 'd:mamang'],
      ['udin', 'Bang, yang tau alamat rumah lu kan cuma orang deket.', 'd:udin'], ['mamang', 'Maksud lu?', 'd:mamang'], ['udin', 'Kayaknya ada orang dalam, Bang.', 'lebar']] }] },
  m_c5: { n: 'Saksi yang nggak bisa tidur', bab: 'kota', isi: [
    { p: 'alun', j: 17.4, c: { mamang: [.8, .9, 268], juragan: [-.9, 1.0, 88], pakde: [-1.8, 2.0, 105] }, m: [['milik', 3.2, 3.8, 90]], b: [
      ['pakde', 'Nih orangnya. Ngomong sendiri, Ji.', 'lebar'], ['juragan', 'Saya yang jadi saksi di surat utang itu, Mang. Saya ikut tanda tangan.', 'd:juragan'], ['mamang', 'Juragan? Selama ini saya setor ke Juragan!', 'd:mamang'], ['juragan', 'Broto ngancem usaha saya. Saya takut. Tiap nerima setoranmu, saya nggak bisa tidur.', 'd:juragan'],
      ['juragan', 'Ini surat aslinya. Tanda tangan bapakmu dipalsuin. Bawa ke polisi.', 'b:mamang:juragan'], ['pakde', () => kejadian.data().lgn.sari === 4 ? 'Rekaman Neng Sari juga udah naik cetak. Kali ini Broto nggak bisa ngeles.' : 'Bukan cuma bapak lu korbannya. Sebelas angkot, tujuh rumah.', 'd:pakde'], ['pakde', 'Tinggal Broto yang ngehalangin lu sama Jabrik. Kejar dia.', 'd:pakde']] }] },
  j2: { n: 'Orang dalam', bab: 'kota', isi: [
    { p: 'pangkalan', j: 20.2, c: { mamang: [.6, .9, 268], broto: [-1.1, .9, 88], udin: [1.7, 1.9, 245], polisi: [-2.2, 1.9, 100] }, m: [['b2', -3.6, 3.8, 90]], b: [
      ['broto', 'Hebat. Bapakmu pasti bangga. Sayang dia nggak sempat lihat.', 'lebar'], ['mamang', 'Sebelas angkot, tujuh rumah. Semuanya pakai surat palsu lu.', 'd:mamang'], ['broto', 'Gw cuma nulis. Yang ngambil kunci dari rumahmu malam itu... tanya kenek kesayanganmu.', 'd:broto'], ['mamang', 'Din?', 'd:mamang'],
      ['udin', 'Gw masih dua belas tahun, Bang. Disuruh kakak gw ambil kunci. Gw nggak tau bakal begini.', 'd:udin'], ['udin', 'Nama gw Syamsudin. Kang Jabrik itu... kakak gw.', 'd:udin'], ['polisi', 'Pak Broto, ikut kami ke kantor.', 'lebar'], ['mamang', 'Jadi tiap malem lu laporan ke dia?', 'd:mamang'],
      ['udin', 'Gw cuma bilang lu sehat, Bang. Dia nggak pernah nanya yang lain.', 'd:udin'], ['mamang', 'Turun, Din. Turun dari angkot gw.', 'd:mamang'], { hitam: 'Malam itu, untuk pertama kalinya,|nggak ada yang teriak di pintu.' }] }] },
  t_bekasi: { n: 'Kaset yang disimpan Udin', bab: 'bekasi', isi: [
    { p: 'pangkalan', j: 16.8, c: { mamang: [.7, 1.0, 268], udin: [-.9, 1.0, 88] }, m: [['milik', 2.9, 3.7, 90]], b: [{ bab: 'bekasi' },
      ['mamang', 'Ngapain lu di sini?', 'lebar'], ['udin', 'Naik angkot orang, Bang. Tiga kali ganti. Bayar sendiri.', 'd:udin'], ['udin', 'Gw nggak minta dimaafin. Gw cuma mau ngasih ini. Bapak lu yang nitip, seminggu sebelum beliau nggak ada. Gw nggak pernah berani muter.', 'd:udin'],
      { kaset: ['Kaset 3', 'Buat yang ngambil kunci', ['Udin kecil ngambil kunci Bapak malam itu. Dia kira Bapak tidur.', 'Bapak dengar kok. Bapak diem aja. Anak segitu disuruh kakaknya, masa Bapak marahin.', 'Kalau nanti dia gede dan masih ngerasa salah, bilangin: udah Bapak maafin dari malam itu juga.']] },
      ['udin', 'Bang...', 'd:udin'], ['mamang', 'Udah. Naik. Pintu kiri kosong, nggak ada yang teriak, gw pusing.', 'd:mamang'], ['udin', 'BEKASI BEKASI BEKASI! Kosong, Neng, masih kosong!', 'lebar']] }] },
  m_b4: { n: 'Malam sebelum balapan', bab: 'bekasi', isi: [
    { p: 'pangkalan', j: 21, c: { mamang: [-.5, 1.3, 205], udin: [.8, 1.4, 215] }, m: [['milik', .4, 3.6, 90]], b: [
      ['udin', 'Bentar lagi lu lawan kakak gw, Bang.', 'lebar'], ['mamang', 'Lu dukung siapa?', 'd:mamang'], ['udin', 'Gw dukung yang pulang.', 'd:udin'], ['udin', 'Dia nggak pernah ngerem mendadak di tikungan terakhir. Itu ajaran bapak lu.', 'd:udin'], ['mamang', 'Berarti kita belajar dari guru yang sama.', 'd:mamang']] }] },
  j1: { n: 'Side B', bab: 'bekasi', isi: [
    { p: 'arena', j: 5.7, c: { mamang: [.8, .8, 268], jabrik: [-.9, .8, 88], udin: [0, 2.1, 180] }, m: [['warisan', -2.6, 3.7, 90]], b: [
      ['jabrik', 'Tujuh tahun nggak ada yang bisa nyalip. Ternyata yang bisa cuma anaknya sendiri.', 'lebar'], ['mamang', 'Kenapa, Kang? Bapak nganggep lu anak.', 'd:mamang'], ['jabrik', 'Karena gw denger dia bilang angkot ini buat lu. Gw sebelas tahun di pintu. Lu di kota, nggak pernah pulang.', 'd:jabrik'], ['mamang', 'Iya. Gw nggak pulang. Itu salah gw.', 'd:mamang'],
      ['udin', 'Kang, masih ada satu kaset. Masih nyangkut di tape-nya. Nggak pernah Akang puter, kan?', 'd:udin'], ['jabrik', 'Nggak pernah berani.', 'd:jabrik'],
      { kaset: ['Side B', 'Buat yang megang setir', ['Jajang, kalau kamu yang muter ini, berarti kamu masih di angkot ini. Syukurlah.', 'Bapak salah ngomong kemarin. Angkot ini bukan buat anak Bapak. Bukan buat kamu juga.', 'Angkot ini buat kalian berdua. Kamu pegang pagi, dia pegang sore. Gantian, kayak saudara.', 'Udah ya, pitanya mau abis. Jangan lupa cek oli.']] },
      ['jabrik', 'Padahal dari dulu gw cuma perlu muter kaset.', 'd:jabrik'], ['jabrik', 'Ini kuncinya. Gw mau ke kantor polisi. Nama gw juga ada di surat itu.', 'b:mamang:jabrik'],
      { pilih: [['Pulang, Kang. Kita narik bareng', 'bareng'], ['Beresin dulu urusan lu, Kang', 'lepas']] }, ['mamang', () => kisah.D().akhir === 'bareng' ? 'Abis urusan polisi, pulang ke Garut. Shift pagi kosong.' : 'Beresin dulu semuanya. Kalau udah, lu tau alamatnya.', 'd:mamang'], ['jabrik', () => kisah.D().akhir === 'bareng' ? 'Lu serius?' : 'Adil.', 'd:jabrik'], ['mamang', () => kisah.D().akhir === 'bareng' ? 'Itu kata Bapak, Kang. Bukan kata gw.' : 'Hati-hati di jalan, Kang.', 'lebar']] }] },
  epilog: { n: 'Pulang', bab: 'bekasi', peta: 'kampung', isi: [
    { p: 'rumah', j: 6.6, c: () => ({ mamang: [.4, 1.0, 250], istri: [-1.1, 1.3, 85], neng: [-.4, 1.9, 120], udin: [1.9, 1.7, 250], pakde: [-2.4, 2.0, 95], ...(kisah.D().akhir === 'bareng' ? { jabrik: [2.9, 1.0, 265] } : {}) }), m: [['warisan', .6, 3.9, 90]], b: [
      { hitam: 'Garut, tiga bulan kemudian' }, ['neng', 'Angkot Kakek pulang!', 'mobil'], ['istri', 'Caping Bapak masih ada di belakang jok, A. Masih utuh.', 'd:istri'], [() => kisah.D().akhir === 'bareng' ? 'jabrik' : 'udin', () => kisah.D().akhir === 'bareng' ? 'Pagi gw, sore lu. Olinya udah gw cek.' : 'Kakak gw kirim surat, Bang. Isinya cuma satu baris: jagain pintunya.', () => kisah.D().akhir === 'bareng' ? 'd:jabrik' : 'd:udin'],
      ['pakde', 'Bapak lu pasti lagi ngetem di atas sana, sambil senyum.', 'd:pakde'], ['neng', 'Ayah, boleh Neng yang mencet klakson?', 'd:neng'], ['mamang', 'Dua tangan, Neng. Jangan setengah-setengah.', 'lebar'], { kartu: ['Tamat', 'Buat semua sopir yang narik dari subuh'] }] }] }
};
// telepon masuk sambil nyetir: nggak ngeberhentiin permainan
// pembuka versi 20 detik: sisanya diceritain sambil narik, versi lengkapnya ada di album
{ const [a] = ADEGAN.prolog.isi, b = a.b; ADEGAN.prolog.singkat = [{ ...a, b: [b[0], b[1], b[2], b[4], b[8], b[9]] }]; }
const TELPON = {
  pagi1: [['udin', 'Eh, ada kabar. Si Warisan kelihatan lagi. Dipakai balapan.'], ['mamang', 'Siapa yang bawa?'], ['udin', 'Nomor satu di Daftar Hitam, Bang. Kang Jabrik.']],
  pagi2: [['neng', 'Ayah, angkot Kakek yang merah itu kapan pulang?'], ['mamang', 'Nanti, Neng. Ayah yang jemput.']],
  m_k1: [['pakde', 'Gw lupa bilang tadi. Bapak lu itu guru gw. Semua orang di paguyuban utang budi sama dia.'], ['pakde', 'Mau Si Warisan balik? Daftar Hitam nggak bisa diloncatin. Lu mulai dari nomor sepuluh.']],
  j10: [['encep', 'Bebek gw stres gara-gara lu. Tapi ada yang mau gw omongin.'], ['encep', 'Gw juga pernah ditagih surat utang yang nggak pernah gw tanda tangan. Yang bawa orang pakai peci sama batik. Hati-hati.']],
  m_k3: [['istri', 'A, kata Ceu Kokom Aa nabrakin copet? Aa nggak apa-apa?'], ['istri', 'SPP Neng udah lunas. Dia pamer ke temennya: ayahku jagoan.']],
  j9: [['asing', 'Dua orang udah lu lewatin. Cukup.'], ['mamang', 'Siapa ini?'], ['asing', 'Angkot merah itu udah bukan punya bapak lu. Pulang. Narik aja yang bener.']],
  m_k6: [['jek', 'Mang, razia tadi bukan razia beneran. Ada yang bayar biar lu ketangkep.'], ['jek', 'Kata orang, perintahnya dari Tasik.']],
  m_p2: [['neng', 'Ayah! Kata Ibu, Ayah nganterin anak yang telat ujian!'], ['neng', 'Neng juga ada ujian. Disuruh nulis cita-cita. Neng tulis: sopir angkot.']],
  j7: [['karang', 'Lu nikungnya persis almarhum.'], ['karang', 'Sopir-sopir tua di sini banyak yang kena surat utang. Angkotnya diambil, dijual lagi. Gw baru sadar, angkot gw juga dari situ.']],
  m_p3: [['juragan', 'Mang, ini Juragan. Setorannya lancar ya, alhamdulillah.'], ['juragan', 'Kalau... kalau ada yang nanya soal surat utang bapakmu, bilang aja nggak tau. Demi kebaikan kamu.']],
  j6: [['jabrik', 'Lu keras kepala. Persis dia.'], ['jabrik', 'Bapak lu janji angkot itu buat gw. Sebelas tahun gw tunggu. Terus dia bilang: nunggu anak saya pulang.']],
  m_c2: [['codet', 'Kardus tadi aman. Nih, info gratis buat lu.'], ['codet', 'Broto mau jual semua trayek ke satu perusahaan. Angkot tua dibesituain. Surat utang itu caranya ngumpulin.']],
  j4: [['dollar', 'Lu mau tau siapa yang ngabarin lu ke Jabrik tiap malem?'], ['dollar', 'Gw pernah lihat HP-nya. Nomornya disimpen pakai nama: Adik.']],
  j3: [['mira', 'Ini Mira. Gw mundur dari urusan mereka.'], ['mira', 'Broto mau kabur ke Bekasi bawa semua suratnya. Cegat dia sebelum itu.']],
  m_b2: [['jabrik', 'Jadi Broto udah ketangkep.'], ['jabrik', 'Gw nggak lari. Beresin dulu urusan lu di Bekasi, baru kita selesaiin.']],
  m_b3: [['istri', 'A, segel rumah udah dibuka. Juragan Haji yang ngurus.'], ['istri', 'Cepet pulang ya. Bawa angkot Bapak.']]
};
