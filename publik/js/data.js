// ===== Data & aturan main. Mau ubah harga, tempat, atau dialog? Di sini tempatnya. =====
const HALF = 450;                                    // setengah lebar potongan kota (meter asli)
const EDGE = 9;                                      // setengah lebar jalan (6) + trotoar (3)
const world = { carMats: [], damp: .45, wetNow: 0 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const rp = n => (n < 0 ? '-' : '') + 'Rp' + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '.');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// a,b = blok ke berapa (0-5); side = menghadap jalan mana (n/s/e/w)
const PLACES = [
  { id: 'terminal', name: 'Terminal', a: 1, b: 1, side: 's', dest: 1, col: '#e4262c' },
  { id: 'pasar', name: 'Pasar', a: 3, b: 1, side: 'n', dest: 1, col: '#f07c12' },
  { id: 'stasiun', name: 'Stasiun', a: 5, b: 0, side: 'w', dest: 1, col: '#8a4fbf' },
  { id: 'sekolah', name: 'Sekolah', a: 0, b: 3, side: 'e', dest: 1, col: '#c9302c' },
  { id: 'masjid', name: 'Masjid Agung', a: 2, b: 3, side: 'n', dest: 1, col: '#1c8a5a' },
  { id: 'alun', name: 'Alun-alun', a: 3, b: 3, side: 's', dest: 1, col: '#4b9b2f' },
  { id: 'rs', name: 'Rumah Sakit', a: 5, b: 3, side: 'n', dest: 1, col: '#0b8f9c' },
  { id: 'kampus', name: 'Kampus', a: 1, b: 5, side: 'n', dest: 1, col: '#2a57c4' },
  { id: 'mall', name: 'Mall', a: 4, b: 5, side: 'n', dest: 1, col: '#d6337c' },
  { id: 'perum', name: 'Perumahan', a: 0, b: 0, side: 's', dest: 1, col: '#9a6a34' },
  { id: 'rumah', name: 'Rumah Mamang', a: 0, b: 5, side: 'e', act: 'Pulang, udahan narik' },
  { id: 'bengkel', name: 'Bengkel Modif', a: 2, b: 0, side: 's', act: 'Masuk bengkel' },
  { id: 'base', name: 'Basecamp Paguyuban', a: 4, b: 2, side: 'w', act: 'Mampir ke basecamp' },
  { id: 'spbu', name: 'Pom Bensin', a: 2, b: 4, side: 's', act: 'Isi bensin' },
  { id: 'spbu2', name: 'Pom Bensin Timur', a: 4, b: 0, side: 's', act: 'Isi bensin' }
];
const place = id => PLACES.find(p => p.id === id);
const DESTS = PLACES.filter(p => p.dest);

const TYPES = [
  { n: 'Ibu pulang pasar', av: ['ibu', 'bude', 'teteh'], w: 4, say: ['Mang, ongkosnya jangan mahal-mahal ya', 'Awas belanjaan saya, Mang!', 'Pelan-pelan, telor saya pecah nanti', 'Mang, di depan suka ada polisi tidur, pelan ya', 'Ini angkot wangi juga ya, Mang', 'Jangan ngerem dadakan, Mang. Belanjaan saya lari'] },
  { n: 'Anak sekolah', av: ['sd_l', 'sd_p'], small: 1, w: 3, say: ['Mang, klakson dong!', 'Ngebut Mang, telat upacara!', 'Mang, boleh duduk di depan?', 'Mang, salip yang itu, Mang!', 'Mang, tadi ada kucing naik motor!', 'Asik, angkotnya goyang-goyang!'] },
  { n: 'Anak muda', av: ['mahasiswi', 'rini', 'teteh'], w: 3, say: ['Setel lagu dong, Mang', 'Bayar pelajar ya, Mang', 'Buset, angkotnya keren!', 'Mang, pendinginnya alami ya', 'Lagunya pas banget sama suasana hati', 'Pelan aja, Mang. Lagi dandan nih'] },
  { n: 'Pelajar', av: ['mahasiswa', 'sma', 'sma'], w: 3, say: ['Mang, saya ada kelas pagi nih', 'Ini lewat kampus kan, Mang?', 'Dosen saya killer, Mang. Tancap!', 'Kalau saya ketiduran, bangunin ya, Mang', 'Boleh utang dulu nggak, Mang? Bercanda', 'Kampus saya yang gerbangnya biru, Mang'] },
  { n: 'Karyawan', av: ['karyawan', 'rini'], w: 3, say: ['Jangan ngetem lama ya, Mang', 'Bisa cepetan dikit?', 'Macet mulu ya hari ini', 'Semoga bos saya juga telat', 'Mang, lewat jalan tikus aja', 'Akhirnya bisa duduk juga'] },
  { n: 'Bapak-bapak', av: ['bapak', 'pakde', 'rt', 'rt'], w: 3, say: ['Dulu ongkos cuma seratus perak, Mang', 'Santai aja, Mang. Saya pensiunan', 'Mang, tau tukang pijet sini?', 'Nyetirnya halus juga, Mang', 'Pinggang saya kerasa kalau lewat lubang', 'Angin dari pintu angkot paling enak'] }
];

// ban = detik buat ganti ban, lari = kecepatan beli bensin, per = harga bensin yang ditawar, sergap/kejar = peluang. kartu: [nama, 0-5, keterangan]
const KENEKS = [
  { id: 'udin', n: 'Udin', cap: 'Pas buat mulai', wage: 40000, d: 'Murah dan bisa disuruh apa aja. Nggak ada yang jago banget, nggak ada yang jelek.', sapa: 'Udin, Bang! Murah, bisa disuruh apa aja.', evade: .02, speed: 5, radius: 9, tip: 1, ban: 8, lari: 1, jajan: 5000, per: 1, sergap: .62, kejar: .5, col: '#e4262c', kartu: [['Teriak', 3, 'Lumayan'], ['Ganti ban', 4, '8 detik'], ['Bensin', 3, 'Jajan Rp5.000'], ['Ongkos', 2, 'Biasa']] },
  { id: 'otoy', n: 'Otoy', cap: 'Paling kuat', wage: 70000, d: 'Teriakannya sampai seberang jalan. Ganti ban paling cepat, larinya juga.', sapa: 'Otoy! Suara gw sampai seberang jalan!', evade: .02, speed: 7, radius: 13, tip: 1.05, ban: 5.5, lari: 1.35, jajan: 5000, per: 1, sergap: .8, kejar: .75, col: '#f07c12', kartu: [['Teriak', 5, 'Seberang jalan'], ['Ganti ban', 5, '5,5 detik'], ['Bensin', 5, 'Paling cepat'], ['Ongkos', 3, 'Naik 5%']] },
  { id: 'rini', n: 'Teh Rini', cap: 'Paling cuan', wage: 110000, d: 'Penumpang betah dan bayarnya lebih. Jago nawar bensin, tapi dongkrak bukan bidangnya.', sapa: 'Rini di sini. Penumpang mah biar Teteh yang urus.', evade: 0, speed: 7, radius: 11, tip: 1.4, ban: 11, lari: .9, jajan: 0, per: .85, sergap: .45, kejar: .4, col: '#d6337c', kartu: [['Teriak', 4, 'Kenceng'], ['Ganti ban', 2, '11 detik'], ['Bensin', 4, 'Hemat 15%'], ['Ongkos', 5, 'Naik 40%']] },
  { id: 'none', n: 'Tanpa kenek', cap: 'Susah', wage: 0, d: 'Hemat upah. Tapi 1 dari 4 penumpang kabur nggak bayar, dan semua masalah lu yang beresin.', sapa: 'Sendiri aja lah. Irit.', evade: .25, speed: 3, radius: 7.5, tip: 1, ban: 20, lari: .62, jajan: 0, per: 1, sergap: .2, kejar: .15, col: '#999', kartu: [['Teriak', 0, 'Cuma klakson'], ['Ganti ban', 1, '20 detik'], ['Bensin', 1, 'Jalan kaki'], ['Ongkos', 1, 'Suka kabur']] }
];
const KENEK_SAY = {
  call: ['{d}, {d}! Kosong, kosong!', 'Ayo naik, masih muat sepuluh!', 'Geser dikit, geser! {d}, {d}!', 'Yok yang {d}, langsung berangkat!', 'Ayo, ayo! Sebentar lagi penuh!', 'Angkot, angkot! Murah, cepat, sampai!', 'Naik, Kak! Panas hujan tetap jalan!'],
  board: ['Tarik, Mang!', 'Geser Bu, geser. Muat, muat!', 'Awas kepala!'],
  drop: ['Kiri, kiri!', 'Kiri Mang, ada yang turun!', 'Ongkosnya, Kak!'],
  crash: ['Astaga, Mang! Pelan!', 'Aduh, lecet deh!', 'Mang, matanya dipake!', 'Rem, Mang! Rem!', 'Untung pintunya masih nempel.', 'Pelan, Mang! Nyawa cuma satu!'],
  cop: ['Mang! Polisi, Mang! GAS!', 'Belok, Mang! Belok!', 'Cari gang, Mang!', 'Jangan berhenti, Mang! Terus!', 'Mereka makin dekat, Mang!'],
  full: ['Penuh, Mang! Jalan!', 'Udah mentok, Mang! Tarik!'],
  safe: ['Hahaha, lolos, Mang!', 'Gila, jantung saya copot!', 'Udah aman, Mang. Kaki saya masih gemetar.', 'Mang, kita kayak di film!']
};

const PATTERNS = [
  { id: 'polos', n: 'Polos', p: 0 }, { id: 'strip', n: 'Strip klasik', p: 0 },
  { id: 'racing', n: 'Racing miring', p: 60000 }, { id: 'catur', n: 'Kotak catur', p: 60000 },
  { id: 'petir', n: 'Petir', p: 90000 }, { id: 'api', n: 'Api membara', p: 120000 },
  { id: 'batik', n: 'Batik mega mendung', p: 150000 }, { id: 'senja', n: 'Gradasi senja', p: 90000 }
];
const PARTS = [
  { id: 'gorden', n: 'Gorden rumbai', p: 60000, d: 'Biar adem dan estetik' },
  { id: 'rack', n: 'Rak atap', p: 90000, d: 'Buat karung beras sampai kasur' },
  { id: 'spoiler', n: 'Spoiler', p: 140000, d: 'Aerodinamis (katanya)' },
  { id: 'ceper', n: 'Ceper', p: 200000, d: 'Pendek, belok lebih nempel' },
  { id: 'brong', n: 'Knalpot brong', p: 150000, d: 'Tarikan naik, tapi polisi gampang noleh' },
  { id: 'telolet', n: 'Klakson telolet', p: 120000, d: 'Om telolet om! Radius panggil penumpang naik' },
  { id: 'neon', n: 'Neon kolong', p: 180000, d: 'Nyala terang pas malam' },
  { id: 'bemper', n: 'Bemper tanduk', p: 160000, d: 'Kerusakan tabrakan berkurang' }
];
const PERF = [
  { id: 'mesin', n: 'Mesin', p: [200000, 450000, 900000, 1600000], d: 'Kecepatan maksimum dan tarikan' },
  { id: 'ban', n: 'Ban', p: [150000, 350000, 700000], d: 'Cengkeraman pas belok' },
  { id: 'rem', n: 'Rem', p: [100000, 250000], d: 'Berhenti lebih pakem' },
  { id: 'kursi', n: 'Kursi', p: [180000, 400000], d: 'Nambah 2 penumpang per tingkat' },
  { id: 'nos', n: 'NOS', p: [650000], d: 'Dorongan kilat, isi ulang sendiri' }
];
const SWATCH = ['#17a3d8', '#1c8a5a', '#e4262c', '#ffd21f', '#f07c12', '#d6337c', '#7a3fc0', '#123a8c', '#14212b', '#f7f7f2', '#8fd14f', '#7a4a22'];
const STICKERS = ['bintang', 'petir', 'hati', 'mahkota', 'mata', 'bunga', 'cakar', 'api', 'sayap', 'tribal', 'tengkorak', 'bendera', 'nomor'];

const THEMES = [
  { n: 'Batik Nusantara', d: 'Motif batik, gorden, warna biru, merah, atau cokelat', f: c => (c.pat === 'batik' ? 14 : 0) + (c.parts.gorden ? 6 : 0) + (['#17a3d8', '#123a8c', '#e4262c', '#7a4a22'].includes(c.body) ? 5 : 0) },
  { n: 'Raja Jalanan', d: 'Sangar: motif api atau petir, spoiler, ceper, bemper tanduk', f: c => (['api', 'petir', 'racing'].includes(c.pat) ? 9 : 0) + (c.parts.spoiler ? 6 : 0) + (c.parts.ceper ? 5 : 0) + (c.parts.bemper ? 5 : 0) },
  { n: 'Pesta Malam', d: 'Rame dan nyala: lampu kolong, lampu sorot, telolet, minimal 3 stiker', f: c => (c.parts.neon ? 9 : 0) + (c.sorot && c.sorot !== 'tanpa' ? 6 : 0) + (c.parts.telolet ? 4 : 0) + Math.min(9, c.stickers.length * 3) },
  { n: 'Lukisan Tangan', d: 'Lukis sendiri! Makin penuh coretan, makin bagus', f: c => Math.min(25, strokeLen(c) / 260) }
];
const strokeLen = c => c.strokes.reduce((s, k) => { for (let i = 2; i < k.p.length; i += 2) s += Math.hypot(k.p[i] - k.p[i - 2], k.p[i + 1] - k.p[i - 1]); return s; }, 0);

const RACES = [
  { id: 0, n: 'Piala RW', d: '1 putaran, jalan ditutup buat umum', fee: 25000, prize: [250000, 120000, 60000], v: 14.4, laps: 1, rep: 0, win: 25 },
  { id: 1, n: 'Piala Wali Kota', d: '2 putaran, lawan lebih serius', fee: 75000, prize: [700000, 350000, 150000], v: 18.8, laps: 2, rep: 50, win: 50 },
  { id: 2, n: 'Balap Liar Malam', d: '2 putaran, jalan nggak ditutup, polisi pasti datang', fee: 200000, prize: [2000000, 900000, 400000], v: 23, laps: 2, rep: 130, win: 100, wild: 1 }
];

const blankCfg = o => Object.assign({ body: '#17a3d8', roof: '#f7f7f2', rim: '#f7f7f2', pat: 'strip', patc: '#ffd21f', neon: '#d6337c', text: 'DOA IBU', route: 'TERMINAL - PASAR', plate: 'D 1945 UJ', velg: 'bintang', ring: 14, ban: '#ece7d8', gban: 'huruf', polet: 'tanpa', pol1: '#f7f7f2', pol2: '#e4262c', poly: 100, polh: 30, pelat: 'kuning', film: 'bening', lampu: '#ffedc4', bk: {}, bkw: 'badan', neonm: 'diam', sorot: 'tanpa', sorc: '#17a3d8', sorm: 'diam', parts: {}, strokes: [], stickers: [] }, o);
const RIVALS = [
  { n: 'Mang Dadang', a: 'Si Kilat', rep: 60, cfg: blankCfg({ body: '#e4262c', roof: '#14212b', pat: 'petir', patc: '#ffd21f', rim: '#ffd21f', text: 'SI KILAT', plate: 'D 7 KLT', parts: { spoiler: 1, brong: 1 } }) },
  { n: 'Kang Cecep', a: 'Batik Berjalan', rep: 95, cfg: blankCfg({ body: '#123a8c', roof: '#f7f7f2', pat: 'batik', patc: '#8fc6e8', text: 'LESTARI', plate: 'E 88 BTK', parts: { gorden: 1, rack: 1 } }) },
  { n: 'Bang Togar', a: 'Raja Jalanan', rep: 170, cfg: blankCfg({ body: '#14212b', roof: '#e4262c', pat: 'api', patc: '#f07c12', rim: '#e4262c', text: 'HORAS', plate: 'BK 1 RJA', parts: { bemper: 1, ceper: 1, spoiler: 1 } }) },
  { n: 'Teh Neneng', a: 'Ratu Tikungan', rep: 250, cfg: blankCfg({ body: '#d6337c', roof: '#f7f7f2', pat: 'senja', patc: '#ffd21f', text: 'NENENG', plate: 'F 23 NNG', parts: { neon: 1, ceper: 1, gorden: 1 }, neon: '#17a3d8' }) },
  { n: 'Mas Joko', a: 'Jawara Pantura', rep: 360, cfg: blankCfg({ body: '#1c8a5a', roof: '#ffd21f', pat: 'racing', patc: '#ffd21f', text: 'PULANG MALU', plate: 'G 404 JKO', parts: { rack: 1, telolet: 1, spoiler: 1 } }) }
];
const CHAT = ['Ada razia deket stasiun, ati-ati lur', 'Jual ban bekas masih tebel, minat japri', 'Penumpang rame di pasar pagi ini', 'Kopi di basecamp gratis, gelas cuci sendiri', 'Siapa yang parkir depan gerobak bakso woy', 'Solar naik, ongkos tetep. Sabar ya lur', 'Besok kerja bakti, bawa sapu', 'Yang belum bayar arisan ditunggu'];

const BILLS = [
  { id: 'dapur', n: 'Makan sekeluarga', p: 40000, d: 'Beras, tempe, sambal', need: 'dapur', up: 22, down: 34 },
  { id: 'sekolah', n: 'Sekolah si Neng', p: 30000, d: 'SPP dan jajan', need: 'sekolah', up: 16, down: 22 },
  { id: 'kontrakan', n: 'Kontrakan dan listrik', p: 35000, d: 'Nyicil tiap hari', need: 'kontrakan', up: 16, down: 22 },
  { id: 'jajan', n: 'Martabak buat keluarga', p: 35000, d: 'Biar rumah adem', need: 'keluarga', up: 28, down: 9 }
];
const NEEDS = { dapur: 'Dapur', sekolah: 'Sekolah anak', kontrakan: 'Kontrakan', keluarga: 'Keharmonisan' };
const SETORAN = 80000, BUY_PRICE = 6000000, DEBT_MAX = 900000;
const newGame = () => ({ v: 1, id: Math.random().toString(36).slice(2, 12), name: 'Mang Ujang', day: 1, min: 330, money: 100000, debt: 0, rep: 0, fuel: 70, cond: 100, cfg: blankCfg(), owned: ['polos', 'strip'], perf: { mesin: 0, ban: 0, rem: 0, kursi: 0, nos: 0 }, kenek: 'udin', needs: { dapur: 70, sekolah: 70, kontrakan: 70, keluarga: 70 }, own: false, stats: { pax: 0, win: 0, design: 0, lolos: 0, tilang: 0, adu: 0 }, bl: 10, ch: {}, koleksi: [], today: { inc: 0, pax: 0, done: {} }, map: 'kampung', lapak: { kampung: 'bos' }, hk: { t: 0, h: 1, k: null }, arisan: null, lastDesign: '', step: 0, tut: 0, misi: { d: {}, a: null, s: 0, b: null }, rekor: {} });
