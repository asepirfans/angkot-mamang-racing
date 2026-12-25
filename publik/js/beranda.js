// ===== Layar awal ala game balap: layar pembuka, lalu menu utama berisi kartu =====
const beranda = {
  i: 0, buka: false, L: [],
  daftar(has) {
    const b = bosKini(), th = THEMES[(G.day - 1) % THEMES.length], ms = Object.keys(G.misi.d).length, m = misi.kini(), md = Object.keys(G.rekor).length;
    return [
      { id: has ? 'lanjut' : 'baru', g: 'narik', n: has ? 'Lanjut narik' : 'Mulai narik', d: has ? `Hari ke-${G.day} di ${MAPS[G.map].n}. Lanjut dari titik terakhir.` : 'Mulai dari nol: satu angkot sewaan. Pilih sendiri keneknya, atau jalan tanpa kenek.', s: has ? 'Hari ' + G.day : 'Karier', p: '52% 50%' },
      { g: 'misi', n: 'Misi', d: m ? `Berikutnya: ${m.n}. ${m.l[0].x}.` : 'Cerita warga Garut, Tasik, Bandung, dan Bekasi.', s: `${ms}/${MISI.length}`, a: () => ui.main('misi'), p: '46% 40%' },
      { id: 'tArena', g: 'arena', n: 'Arena balap', d: 'Tiga sirkuit, tiga mode, lima lawan. Langsung ke garis start.', s: md ? md + ' rekor' : '3 sirkuit', a: () => ui.main('balap'), p: '40% 50%' },
      { g: 'hitam', n: 'Daftar Hitam', d: b ? `Target nomor ${b.r}: ${b.n}, ${b.a}. Kalahin buat buka jalan ke kota berikutnya.` : 'Semua jawara sudah tumbang. Kamu Bos Trayek.', s: b ? 'Target #' + b.r : 'Tamat', a: () => ui.hitam(), p: '53% 50%' },
      { g: 'gaya', n: 'Lomba gaya', d: `Tema hari ini: ${th.n}. ${th.d}.`, s: G.stats.design ? G.stats.design + ' piala' : 'Panggung', a: () => ui.main('gaya'), p: '51% 50%' },
      { g: 'bengkel', n: 'Bengkel modif', d: 'Cat, polet, stiker, velg, pelat, kaca film, sampai mesin.', s: rp(G.money), a: () => ui.openGarage(), p: '50% 50%' },
      { g: 'juragan', n: 'Juragan angkot', d: juragan.L().length ? `${juragan.L().length} angkot jalan sendiri dan setor tiap malam.` : juragan.boleh() ? 'Beli angkot kedua, rekrut sopir, terima setoran tiap malam.' : `Butuh reputasi 60 (sekarang ${G.rep}) atau lunasin angkotmu.`, s: juragan.L().length ? juragan.L().length + ' angkot' : juragan.boleh() ? 'Siap buka' : 'Terkunci', a: () => ui.basecamp('juragan'), p: '50% 50%' },
      { id: 'tAtur', g: 'atur', n: 'Setelan', d: 'Kamera, grafik, dan musik.', s: VIEW[opsi.cam][1], diam: () => ui.atur(), p: '40% 50%' }
    ].map(c => { const k = c.a && pemula.kunci(c.g); return k ? { ...c, kunci: k, d: k + '. Mulai narik dulu.', s: 'Terkunci' } : c; });
  },
  pasang(has) {
    this.has = has; const L = this.L = this.daftar(has); this.i = Math.min(this.i, L.length - 1); $('#mmK').innerHTML = L.map((c, i) => `<button class="kartu${c.kunci ? ' gembok' : ''}" data-i="${i}" ${c.id ? `id="${c.id}"` : ''} aria-label="${c.n}"><span><img src="assets/menu/${c.g}.webp" alt="" style="object-position:${c.p}"><em>${esc(c.s)}</em><b>${c.n}</b></span></button>`).join('');
    for (const k of document.querySelectorAll('.kartu')) { const i = +k.dataset.i; k.onpointerenter = e => { if (e.pointerType === 'mouse') this.pilih(i); }; k.onfocus = () => { if (k.matches(':focus-visible')) this.pilih(i); }; k.onclick = e => { if (e.isTrusted && this.i !== i) { this.pilih(i, 1); return; } this.masuk(i); }; }
    $('#mmBaru').hidden = !has; const r = $('#mmP'); r.innerHTML = `<b>${esc(G.name)}</b><span>${has ? `Hari ${G.day}, reputasi ${G.rep}` : 'Sopir baru'}</span><strong>${rp(G.money)}</strong>${bosKini() ? `<i>#${bosKini().r}<small>Daftar Hitam</small></i>` : '<i>#1<small>Bos Trayek</small></i>'}`; this.gambar(0);
  },
  gambar(gulung) { const c = this.L[this.i]; document.querySelectorAll('.kartu').forEach((k, i) => { k.classList.toggle('on', i === this.i); k.tabIndex = i === this.i ? 0 : -1; if (i === this.i && gulung) { const w = $('#mmK'); if (w.scrollWidth > w.clientWidth + 4) w.scrollTo({ left: k.offsetLeft - (w.clientWidth - k.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); } }); const t = $('#mmT'); t.classList.remove('ganti'); void t.offsetWidth; t.classList.add('ganti'); $('#mmN').textContent = c.n; $('#mmD').textContent = c.d; $('#mmGo').textContent = c.kunci ? 'Terkunci' : c.diam ? 'Buka' : 'Masuk'; $('#mmGo').classList.toggle('mati', !!c.kunci); },
  pilih(i, g = 0) { i = (i + this.L.length) % this.L.length; if (i === this.i) return; this.i = i; snd.tone(980, .035, 'square', .05); snd.tone(1470, .04, 'square', .035, .03); this.gambar(g); },
  masuk(i = this.i) {
    const c = this.L[i]; this.i = i; snd.start(); if (c.kunci) { this.gambar(1); snd.tone(180, .14, 'square', .08); const t = $('#mmD'); t.classList.remove('goyang'); void t.offsetWidth; t.classList.add('goyang'); return; } snd.noise(.22, .28, 2600); snd.tone(196, .2, 'sawtooth', .1, 0, 392); if (c.id === 'lanjut') { this.main(); return kisah.mulai(); } if (c.id === 'baru') return this.baru(); if (c.diam) return c.diam(); this.main(); c.a();
  },
  main: () => {}, baru: () => {},
  // layar pembuka -> menu
  mulai() { if (this.buka || mode !== 'title') return; this.buka = true; snd.start(); snd.horn(1); snd.noise(.5, .35, 1500); document.body.classList.add('menu'); $('#flash2').className = ''; void $('#flash2').offsetWidth; $('#flash2').className = 'on'; judul.keMenu(); $('#mm').hidden = false; $('#bokong').hidden = true; this.gambar(1); layarHP.mulai(); if (PARAM.room && !mabar.diundang) { mabar.diundang = 1; ui.mabarKe({ k: PARAM.room }); } },
  sampul(has) { this.buka = false; document.body.classList.remove('menu'); $('#mm').hidden = true; $('#bokong').hidden = false; $('#platM b').textContent = 'PENCET BUAT MULAI'; this.pasang(has); ui.platKecil(); },
  tombol(e) {
    if (ui.isOpen || e.ctrlKey || e.metaKey || e.altKey) return; if (!this.buka) { if (e.key.length === 1 || ['Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) { e.preventDefault(); this.mulai(); } return; }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') this.pilih(this.i + 1, 1); else if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.pilih(this.i - 1, 1); else if ((e.code === 'Enter' || e.code === 'Space') && !(document.activeElement && document.activeElement.closest('#mmB'))) this.masuk(); else return; e.preventDefault();
  }
};
