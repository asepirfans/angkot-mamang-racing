# Angkot Mamang Racing

<img src="gambar/logo.png" width="420" alt="Logo Angkot Mamang Racing">

Game nyetir angkot 3D di browser: narik penumpang, pilih kenek, modif, balapan, kabur dari polisi, sampai main bareng. Jalanannya dari peta asli Garut, Tasikmalaya, Bandung, dan Bekasi. Dibuat pakai three.js.

Lisensi model, suara, dan data peta ada di [LISENSI.txt](publik/LISENSI.txt).

## Cara jalanin dan hosting

Isi paket:

- `publik/` : game-nya (HTML, JS, gambar, suara)
- `server.mjs` : server kecil yang nyajiin game sekaligus jadi perantara Mabar dan stik HP
- `package.json`, `Dockerfile`

Pemain nggak perlu akun apa pun. Cukup buka alamatnya.

## Coba di komputer sendiri

Butuh Node.js 18 ke atas.

```
npm install
npm start
```

Buka http://localhost:8080. Buat nyoba dari HP di WiFi yang sama, buka `http://ALAMAT-IP-KOMPUTER:8080`.

## Hosting

Pakai layanan yang bisa menjalankan Node.js terus-menerus dan mendukung WebSocket, misalnya Railway, Render, Fly.io, atau VPS sendiri.

- Perintah pasang: `npm install`
- Perintah jalan: `npm start`
- Port: ikut variabel `PORT` (biasanya diisi otomatis)
- Cek kesehatan: `/sehat`

Hosting yang cuma buat halaman statis (GitHub Pages, Netlify biasa, hosting PHP) tetap bisa buat main sendirian: unggah isi `publik/` aja. Mabar dan stik HP nggak jalan di situ karena nggak ada servernya.

Buat GitHub Pages udah ada `.github/workflows/pages.yml`: isi `publik/` ke-publish otomatis tiap `main` berubah. Setel sekali di **Settings > Pages > Source: GitHub Actions**.

Hal yang perlu diperhatiin:

- Pakai HTTPS. Tanpa HTTPS, pasang di layar utama HP, main offline, dan tombol salin link nggak jalan.
- Jalanin satu server aja. Room disimpan di memori, jadi dua server nggak saling lihat.
- Paket gratis yang suka tidur bikin pembukaan pertama lama, dan room bubar pas servernya tidur.
- Kalau di belakang nginx, WebSocket di alamat `/ruang` harus diterusin (header `Upgrade` dan `Connection`), dan `Host` harus diterusin apa adanya.
- Kalau halaman game dan server beda alamat, isi variabel `ASAL` dengan alamat halamannya.

## Pasang di HP (PWA)

- Pemain HP dapat panduan masang game di layar utama pas pertama buka. Bisa dibuka lagi lewat **Pasang di HP** di menu utama.
- Setelah pernah dibuka sekali, main sendirian bisa tanpa internet. Mabar tetap butuh internet.
- Nama dan ikonnya diatur di `publik/manifest.webmanifest`.

## Data pemain

- Simpanan permainan ada di browser masing-masing pemain. Ganti HP atau hapus data browser berarti mulai dari awal.
- Server nggak nyimpen apa pun. Yang lewat cuma nama panggilan, tampilan angkot, dan posisi, selama pemain ada di room.
- Room yang lagi buka kelihatan oleh semua orang yang buka game ini, dan siapa pun bisa gabung.

## Lisensi

Lihat `publik/LISENSI.txt` buat daftar aset dan lisensinya.
