// ===== Layar HP: ukur tata letak, saran miringin layar, dan panduan masang game di layar utama =====
const layarHP = {
  t: 0, ajak: null, i(k) { try { return localStorage.getItem('angkot-' + k); } catch { return '1'; } }, simpan(k) { try { localStorage.setItem('angkot-' + k, '1'); } catch { } },
  tegak() { return innerHeight > innerWidth; }, sentuh() { return document.body.classList.contains('touch') && !window.STIK && !stik.on; },
  terpasang() { return matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches && !document.fullscreenElement || navigator.standalone === true || /[?&]app=1/.test(location.search); },
  ios() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1; },
  dalamAplikasi() { return /FBAN|FBAV|Instagram|Line\/|WhatsApp|TikTok|musical_ly|; wv\)/i.test(navigator.userAgent); },
  // batas bawah tiap blok, dipakai css/hp.css buat naruh petunjuk dan pemberitahuan
  ukur(dt) {
    if (!document.body.classList.contains('touch') || (this.t -= dt) > 0) return; this.t = .3; const b = id => { const e = $(id); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return 0; return e.getBoundingClientRect().bottom; }, s = document.body.style, at = Math.round(Math.max(b('#info'), b('#right'))), tb = Math.round(Math.max(b('#mid'), 8)); if (at !== this.at) { this.at = at; s.setProperty('--at', at + 'px'); } if (tb !== this.tb) { this.tb = tb; s.setProperty('--tb', tb + 'px'); }
  },
  laju(r, g) { const v = String(Math.round(Math.abs(bus.f) * 3.6)), e = this.el || (this.el = [...$('#laju').children]); if (e[0].textContent !== v) e[0].textContent = v; if (e[2].textContent !== String(g)) e[2].textContent = g; const a = Math.round(r * 50) / 50, n = G.perf.nos ? Math.round(nosV * 50) / 50 : 0; if (a !== this.a) { this.a = a; e[3].style.transform = `scaleX(${a})`; } if (n !== this.n) { this.n = n; e[4].style.transform = `scaleX(${n})`; } },
  // ---- saran ----
  buka(isi) { const e = $('#saran'); e.innerHTML = `<div>${isi}</div>`; e.hidden = false; const b = e.querySelector('.btn.red'); b && b.focus({ preventScroll: true }); return e; }, tutup() { $('#saran').hidden = true; $('#saran').innerHTML = ''; this.kini = ''; },
  async miringin() { let ok = false; try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); ok = true; } catch { } return ok; },
  saranMiring() {
    if (!this.sentuh() || !this.tegak() || this.i('tegak') || !$('#saran').hidden) return; this.kini = 'miring'; const e = this.buka(`<svg class="putar" viewBox="0 0 120 120" aria-hidden="true"><g><rect x="38" y="16" width="44" height="88" rx="8"/><path d="M55 95h10"/></g></svg><h2>Miringin HP lu</h2><p id="srT">Nyetir lebih enak kalau layarnya miring. Jalan lebih lebar, tombolnya nggak dempetan.</p><nav><button class="btn red" data-s="m">Miringin sekarang</button><button class="btn ghost" data-s="t">Tetap tegak aja</button></nav>`);
    e.onclick = async q => { const b = q.target.closest('[data-s]'); if (!b) return; if (b.dataset.s === 't') { this.simpan('tegak'); return this.tutup(); } if (!await this.miringin() && this.tegak()) { const t = $('#srT'); if (t) t.textContent = 'Puter HP lu sekarang. Kalau layarnya nggak ikut muter, matiin dulu kunci rotasi di pengaturan cepat HP.'; b.remove(); } };
  },
  // panduan pasang, cuma ada di alamat hosting sendiri
  bisaPasang() { return SENDIRI() && this.sentuh() && !this.terpasang() && !!document.querySelector('link[rel=manifest]'); },
  pasang(minta) {
    if (!this.bisaPasang() || !minta && (this.i('pasang') || PARAM.room || PARAM.stik)) return false; this.simpan('pasang'); this.kini = 'pasang'; const I = { bagi: 'M12 15V3m0 0L8 7m4-4 4 4M7 11H5v10h14V11h-2', tambah: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 5v8m-4-4h8', menu: 'M12 5.500v.1M12 12v.1M12 18.500v.1', oke: 'M4 12l5 5L20 6', luar: 'M14 4h6v6m0-6-9 9M18 14v6H4V6h6' }, li = (k, t) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg><span>${t}</span></li>`;
    const L = this.dalamAplikasi() ? [['luar', `Buka dulu halaman ini di <b>${this.ios() ? 'Safari' : 'Chrome'}</b>. Biasanya ada di menu pojok kanan atas.`], ['tambah', 'Abis itu balik ke sini lewat tulisan <b>Pasang di HP</b> di menu utama.']] : this.ios() ? [['bagi', 'Pencet tombol <b>Bagikan</b> di browser.'], ['tambah', 'Geser ke bawah, pilih <b>Tambah ke Layar Utama</b>.'], ['oke', 'Pencet <b>Tambah</b>, terus buka dari ikon angkotnya.']] : [['menu', 'Pencet <b>titik tiga</b> di pojok browser.'], ['tambah', 'Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.'], ['oke', 'Buka gamenya dari ikon angkot di layar utama.']];
    const e = this.buka(`<img src="assets/ikon-192.png" alt="" width="84" height="84"><h2>Pasang di HP</h2><p>Biar kayak aplikasi beneran: layar penuh, nggak ada bilah browser, dan bukanya lebih cepat. Gratis, nggak lewat toko aplikasi.</p>${this.ajak ? '' : `<ol>${L.map(q => li(...q)).join('')}</ol>`}<nav>${this.ajak ? '<button class="btn red" data-s="p">Pasang sekarang</button>' : ''}<button class="btn ${this.ajak ? 'ghost' : 'red'}" data-s="n">${this.ajak ? 'Nanti aja' : 'Oke, ngerti'}</button></nav>`);
    e.onclick = async q => { const b = q.target.closest('[data-s]'); if (!b) return; if (b.dataset.s === 'p' && this.ajak) { const a = this.ajak; this.ajak = null; this.tutup(); try { a.prompt(); await a.userChoice; } catch { } } else this.tutup(); this.tombol(); }; return true;
  },
  tombol() { const b = $('#tPasang'); if (b) b.hidden = !this.bisaPasang(); },
  // dipanggil sekali pas ketukan pertama di layar awal, dan pas mulai nyetir
  mulai() { this.tombol(); if (this.terpasang() && this.sentuh()) this.miringin(); this.pasang(0); }, nyetir() { if (this.sekali || !this.sentuh()) return; if (cine || adegan.on || !$('#saran').hidden) return; this.sekali = 1; this.saranMiring(); },
  pasangSemua() {
    const e = document.createElement('div'); e.id = 'saran'; e.hidden = true; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); document.body.append(e); addEventListener('beforeinstallprompt', q => { q.preventDefault(); this.ajak = q; this.tombol(); }); addEventListener('appinstalled', () => { this.ajak = null; this.tombol(); }); const cek = () => { this.t = 0; if (this.kini === 'miring' && !this.tegak()) this.tutup(); }; addEventListener('resize', cek); $('#tPasang').onclick = () => { snd.start(); this.pasang(1); };
    if ('serviceWorker' in navigator && document.querySelector('link[rel=manifest]') && SENDIRI() && isSecureContext) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { })); this.tombol();
  }
};
layarHP.pasangSemua();
