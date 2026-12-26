// ===== Musik: orkes kecil yang main langsung di browser, plus lagu dari HP/laptop pemain =====
// empat lagu pertama rekaman utuh (assets/koplo_*.mp3), sisanya dimainin langsung sama kode
const KASET = ['dj', 'pantura', 'terminal', 'selatan'];
const LAGU = [['dj', 'DJ Mamang', 'House dangdut, buat goyang'], ['pantura', 'Goyang Pantura', 'Koplo, kendangnya rancak'], ['terminal', 'Kopi Terminal', 'Koplo santai, ada akordeonnya'], ['selatan', 'Jalur Selatan', 'Koplo rock, buat ngebut'], ['ngebut', 'Ngebut Malam', 'Kencang, buat balapan'], ['phonk', 'Phonk Angkot', 'Bass berat dan cowbell'], ['santai', 'Sore di Sawah', 'Kacapi suling, adem'], ['tegang', 'Sirene di Belakang', 'Tegang, buat kabur']];
const rekaman = id => id === 'beranda' || KASET.includes(id);   // 'beranda': lagu khusus halaman awal
const punya = [];   // lagu dari berkas pemain: {n nama, k kunci di gudang, d isi berkas kalau gudangnya nggak bisa dipakai}
// gudang lagu: berkas MP3 pemain disimpan di browser ini aja, jadi cukup dipilih sekali
const gudang = {
  buka() { return this.p || (this.p = new Promise((ok, no) => { const r = indexedDB.open('angkot-lagu', 1); r.onupgradeneeded = () => { r.result.createObjectStore('nama', { keyPath: 'k' }); r.result.createObjectStore('isi'); }; r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error); })); },
  async kerja(mode, f) { const db = await this.buka(); return new Promise((ok, no) => { const t = db.transaction(['nama', 'isi'], mode), q = f(t.objectStore('nama'), t.objectStore('isi')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); },
  async muat() { try { const L = await this.kerja('readonly', n => n.getAll()); for (const q of L.sort((a, b) => a.k - b.k)) if (!punya.some(p => p.k === q.k)) punya.push({ n: String(q.n), k: q.k }); } catch { } },
  isi(k) { return this.kerja('readonly', (n, i) => i.get(k)); }, simpan(k, n, d) { return this.kerja('readwrite', (N, I) => { N.put({ k, n }); I.put(d, k); }); }, hapus(k) { return this.kerja('readwrite', (N, I) => { N.delete(k); I.delete(k); }); }
};
const Hz = n => 440 * 2 ** (n / 12);
// radio YouTube: cuma di versi yang dihosting sendiri. Pemutar resminya harus kelihatan, minimal 200x200, jadi nongol di pojok
const radio = {
  on: 0, id: t => { try { const u = new URL(t); return (u.hostname === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/) || [])[1] || '').match(/^[\w-]{11}$/)?.[0] || ''; } catch { return ''; } },
  bisa: () => SENDIRI() && /^https?:$/.test(location.protocol),
  putar(t) { const id = this.id(t); if (!id || !this.bisa()) return false; this.mati(1); this.on = 1; opsi.radio = 1; simpanOpsi(); const e = document.createElement('div'); e.id = 'radio'; e.innerHTML = `<iframe width="200" height="200" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&loop=1&playlist=${id}&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="Radio angkot" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe><button type="button" aria-label="Matiin radio">Matiin radio</button>`; document.body.append(e); e.querySelector('button').onclick = () => this.mati(); const f = e.querySelector('iframe'); f.onload = () => { f.contentWindow.postMessage('{"event":"listening"}', '*'); setTimeout(() => this.keras(), 700); }; return true; },
  keras() { const f = document.querySelector('#radio iframe'); if (f) f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [Math.round((snd.on ? opsi.vMus : 0) * 100)] }), '*'); },
  mati(diam) { const e = document.querySelector('#radio'); if (e) e.remove(); if (this.on) { opsi.radio = 0; simpanOpsi(); if (!diam) ui.toast('Radio mati, balik ke musik game'); } this.on = 0; }
};
Object.assign(snd, {
  siapMusik() {
    const c = this.ctx, g = this.mg = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = 0; g.connect(k).connect(c.destination); this.komp = k; const d = this.ec = c.createDelay(1), f = c.createGain(), l = c.createBiquadFilter(); d.delayTime.value = .29; f.gain.value = .34; l.type = 'lowpass'; l.frequency.value = 2400; d.connect(l).connect(f).connect(d); l.connect(g); if (opsi.lagu === 'koplo' || !opsi.dj && opsi.lagu === 'pantura') opsi.lagu = 'dj'; opsi.dj = 1; simpanOpsi(); this.kini = ''; this.st = 0; this.nt = 0; setInterval(() => this.detak(), 70); gudang.muat(); if (opsi.radio && radio.bisa()) setTimeout(() => radio.putar(opsi.yt), 1500);
  },
  pilih() { if (radio.on) return ''; if (!opsi.main) return ''; if (mode === 'title' && !this.coba) return 'beranda'; if (panggung.aktif) return 'koplo'; if (opsi.autoLagu && race) return 'selatan'; if (opsi.autoLagu && heat >= 1 && mode === 'drive') return 'tegang'; if (/^f\d/.test(opsi.lagu) && !punya[+opsi.lagu.slice(1)]) return 'dj'; return opsi.lagu; },
  detak() {
    const c = this.ctx; if (!c || c.state !== 'running') return; const want = this.on ? this.pilih() : '', t = c.currentTime; this.mg.gain.setTargetAtTime(want ? opsi.vMus * (adegan.on ? .16 : suara.rame() ? .42 : .95) : 0, t, .12);
    if (want !== this.kini) { this.kini = want; this.st = 0; this.nt = t + .12; if (this.src) { try { this.src.stop(t + .1); } catch { } this.src = null; } this.tk = null; if (rekaman(want)) this.putarK(want); else if (want[0] === 'f' && punya[+want.slice(1)]) this.putarF(want); }
    if (!want || this.src || want[0] === 'f' || rekaman(want) && !this.gagalK) return; if (this.nt < t - .1) this.nt = t + .05; while (this.nt < t + .42) { const T = this[want + '_'] || this.koplo_; this.nt += T.call(this, this.st++, this.nt); }
  },
  putarF(id) {
    const p = punya[+id.slice(1)], tk = this.tk = {}, c = this.ctx; (this.kk && this.kk[0] === p ? Promise.resolve(this.kk[1]) : Promise.resolve(p.d || gudang.isi(p.k)).then(d => new OfflineAudioContext(2, 1, ponsel ? 24000 : 44100).decodeAudioData(d.slice(0)))).then(b => { if (this.tk !== tk) return; this.kk = [p, b]; const s = this.src = c.createBufferSource(); s.buffer = b; s.connect(this.mg); s.onended = () => { if (this.src === s) this.lanjut(1, 1); }; s.start(c.currentTime + .05); }).catch(() => { if (this.tk === tk) { ui.toast('Lagu itu nggak bisa dibuka', 1); this.lanjut(1, 1); } });
  },
  async hapusLagu(i) { const p = punya[i]; if (!p) return; punya.splice(i, 1); if (p.k && !p.d) gudang.hapus(p.k).catch(() => { }); const n = +opsi.lagu.slice(1); if (opsi.lagu[0] === 'f') { opsi.lagu = n === i ? 'dj' : n > i ? 'f' + (n - 1) : opsi.lagu; this.kini = '?'; simpanOpsi(); } },
  // lagu rekaman: habis satu, nyambung ke koplo berikutnya. Di HP dibuka dengan mutu secukupnya biar memorinya irit
  putarK(id) {
    const tk = this.tk = {}, c = this.ctx; (this.kk && this.kk[0] === id ? Promise.resolve(this.kk[1]) : fetch(`assets/koplo_${id}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(a => new OfflineAudioContext(2, 1, ponsel ? 24000 : 44100).decodeAudioData(a))).then(b => {
      if (this.tk !== tk) return; this.kk = [id, b]; this.gagalK = 0; const s = this.src = c.createBufferSource(); s.buffer = b; s.connect(this.mg); s.onended = () => { if (this.src !== s) return; this.src = null; this.putarK(id === 'beranda' ? id : KASET[(KASET.indexOf(id) + 1) % KASET.length]); }; s.start(c.currentTime + .08);
    }).catch(() => { if (this.tk === tk) this.gagalK = 1; });
  },
  ulang() { if (this.ctx) { if (this.src) { try { this.src.stop(); } catch { } this.src = null; } this.tk = null; this.st = 0; this.nt = this.ctx.currentTime + .06; this.kini = this.pilih(); return this.nt; } return 0; },
  lanjut(d, auto) { const L = [...LAGU.map(l => l[0]), ...punya.map((_, i) => 'f' + i)], i = Math.max(0, L.indexOf(opsi.lagu)); opsi.lagu = L[(i + d + L.length) % L.length]; opsi.main = 1; if (auto) this.kini = ''; simpanOpsi(); this.coba = 1; if (mode !== 'title') ui.toast('Musik: ' + this.judul(opsi.lagu)); ui.segarMusik && ui.segarMusik(); },
  judul: id => id === 'beranda' ? 'Lagu halaman awal' : id[0] === 'f' && punya[+id.slice(1)] ? punya[+id.slice(1)].n : (LAGU.find(l => l[0] === id) || LAGU[0])[1],
  // --- alat musik ---
  not(f, t, d, type, v, o = {}) { const c = this.ctx, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.td || d)); if (o.vib) { const l = c.createOscillator(), m = c.createGain(); l.frequency.value = 5.6; m.gain.setValueAtTime(0, t); m.gain.linearRampToValueAtTime(f * .012, t + d * .5); l.connect(m).connect(s.frequency); l.start(t); l.stop(t + d + .1); } const a = o.a || .005; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); if (o.p) g.gain.exponentialRampToValueAtTime(.0008, t + d); else { g.gain.setValueAtTime(v, t + Math.max(a, d * .72)); g.gain.linearRampToValueAtTime(0, t + d); } let q = s; if (o.lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = o.q || 1; b.frequency.setValueAtTime(o.lp, t); if (o.lt) b.frequency.exponentialRampToValueAtTime(o.lt, t + d); s.connect(b); q = b; } q.connect(g).connect(this.mg); if (o.ec) { const e = c.createGain(); e.gain.value = o.ec; g.connect(e).connect(this.ec); } s.start(t); s.stop(t + d + .05); },
  des(t, d, v, fr, type = 'highpass') { const c = this.ctx, n = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); n.buffer = this.nb; f.type = type; f.frequency.value = fr; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(f).connect(g).connect(this.mg); n.start(t, Math.random() * .6, d); },
  dut(t, v = .5, f = 118) { this.not(f, t, .24, 'sine', v, { to: 42, td: .11, p: 1 }); }, tak(t, v = .22) { this.des(t, .13, v, 1500, 'bandpass'); this.not(190, t, .09, 'triangle', v * .8, { to: 120, p: 1 }); }, cis(t, v = .06, d = .04) { this.des(t, d, v, 8200); },
  tung(t, v = .2, f = 330) { this.not(f, t, .13, 'sine', v, { to: f * .62, p: 1 }); },
  // --- lagu ---
  koplo_(s, t) {
    const q = s % 16, bar = Math.floor(s / 16) % 8, D = .112, akor = [0, 0, -4, -2, 0, 0, 3, -2][bar], isi = bar === 7, B = Math.floor(s / 128) % 2;
    if (q % 4 === 0 && !isi || q === 11) this.dut(t, .46); if ([3, 6, 7, 11, 14].includes(q)) this.tung(t, .2, q > 10 ? 380 : 270); if (q === 4 || q === 12) this.tak(t, .2); if (isi && q > 7) this.tung(t, .24, 420 - (q - 8) * 26); if (q % 2 === 0) this.cis(t, q % 4 === 2 ? .085 : .035, q % 8 === 6 ? .12 : .04);
    if ([0, 3, 6, 8, 11, 14].includes(q)) this.not(Hz(akor - 36 + (q === 6 || q === 14 ? 7 : 0)), t, .17, 'triangle', .34, { p: 1 }); if (q % 4 === 2) for (const k of [0, 3, 7]) this.not(Hz(akor - 12 + k), t, .08, 'sawtooth', .035, { lp: 2600 });
    const M = B ? [[12, , , 10, 12, , 15, , 14, , 12, , 10, , 7, ,], [8, , , 7, 8, , 10, , 12, , , , 10, , 8, ,]] : [[0, , 3, , 5, , 7, , , , 7, 8, 7, , 5, ,], [3, , , 5, 3, , 2, , 0, , , , -2, , 0, ,]], n = M[Math.floor(s / 16) % 2][q]; if (n !== undefined) this.not(Hz(n), t, .21, 'square', .05, { lp: 3000, vib: 1, ec: .3 }); return D;
  },
  ngebut_(s, t) {
    const q = s % 16, bar = Math.floor(s / 16) % 8, r = [-7, -7, -10, -5, -7, -7, -12, -10][bar], ses = Math.floor(s / 128) % 3, D = .0975;
    if (q % 4 === 0) this.dut(t, .55, 140); if (q === 4 || q === 12) { this.des(t, .16, .24, 1700, 'bandpass'); this.des(t, .1, .1, 5200); } this.cis(t, q % 4 === 2 ? .09 : .035, .035); if (s % 128 === 0) this.des(t, 1.3, .16, 5200);
    if (q % 4) this.not(Hz(r - 24), t, .09, 'sawtooth', .2, { lp: 900, lt: 260, q: 5 }); if ([0, 3, 6, 10].includes(q)) for (const k of [0, 7, 12]) this.not(Hz(r - 12 + k), t, q === 10 ? .5 : .24, 'sawtooth', .042, { lp: 1900, q: 1 });
    if (ses) { const A = [0, 7, 12, 15, 14, 12, 7, 3]; this.not(Hz(r + A[(s * (ses === 2 ? 3 : 1)) % 8] + (ses === 2 ? 12 : 0)), t, .09, 'square', .032, { lp: 4200, ec: .35 }); } if (bar === 7 && q > 7) this.des(t, .08, .05 + (q - 8) * .02, 2100, 'bandpass'); return D;
  },
  phonk_(s, t) {
    const q = s % 16, bar = Math.floor(s / 16) % 4, r = [-9, -9, -13, -11][bar], C = [0, , 0, 3, , 0, , 5, , 3, 0, , -2, , 0, ,][q], D = .117; if ([0, 6, 10].includes(q)) { this.dut(t, .6, 150); this.not(Hz(r - 24), t, .4, 'sine', .42, { to: Hz(r - 26), p: 1 }); } if (q === 4 || q === 12) { this.des(t, .15, .26, 1500, 'bandpass'); this.des(t + .012, .1, .12, 3200); } if (q % 2 === 0 || bar === 3) this.cis(t, .06, .03);
    if (C !== undefined) for (const k of [1, 1.48]) this.not(Hz(r + 12 + C) * k, t, .17, 'square', .05, { lp: 3300, p: 1, ec: .2 }); if (q === 0) this.not(Hz(r), t, 1.7, 'sawtooth', .025, { lp: 500, a: .3 }); return D;
  },
  santai_(s, t) {
    const P = [0, 1, 5, 7, 8, 12, 13, 17], q = s % 16, bar = Math.floor(s / 16) % 8, D = .178, A = [[0, 3, 5, 3, 1, 3, 5, 6], [1, 3, 4, 6, 4, 3, 1, 0]][bar % 2]; if (q % 2 === 0) this.not(Hz(P[A[q / 2]] - 12), t, .9, 'triangle', .16, { p: 1, ec: .35 }); if (q % 4 === 0) this.not(Hz(P[bar % 2 ? 3 : 0] - 24), t, 1.2, 'triangle', .2, { p: 1 }); if (s % 32 === 0) this.not(Hz(-34), t, 3.4, 'sine', .34, { p: 1 }); if (q === 6 || q === 13) this.tung(t, .08, 250);
    const S = [[7, 0, 5], [6, 5, 3], [5, 8, 5], [4, 12, 3]][Math.floor(s / 32) % 4]; if (s % 32 === S[1]) this.not(Hz(P[S[0]] + 12), t, D * S[2] * 2, 'sine', .11, { vib: 1, a: .12, ec: .5 }); if (s % 32 === S[1] + 11) this.not(Hz(P[Math.max(0, S[0] - 2)] + 12), t, D * 6, 'sine', .09, { vib: 1, a: .1, ec: .5 }); return D;
  },
  tegang_(s, t) {
    const q = s % 16, bar = Math.floor(s / 16) % 4, r = [-5, -5, -4, -7][bar], D = .1; this.not(Hz(r - 24 + (q % 8 === 6 ? 12 : 0)), t, .085, 'sawtooth', .2, { lp: 420 + (s % 64) * 16, q: 7 }); if (q === 0 || q === 7 || q === 10) this.dut(t, .5, 105); if (q === 4 || q === 12) this.des(t, .12, .18, 1900, 'bandpass'); if (q % 2) this.cis(t, .05, .03);
    if (s % 32 === 0) for (const k of [0, 1, 7]) this.not(Hz(r - 12 + k), t, 1.5, 'sawtooth', .034, { lp: 900, lt: 2600, a: .5 }); if (bar === 3 && q % 4 === 0) this.not(Hz(r + 12 + q / 4), t, .3, 'square', .03, { lp: 2400, ec: .4 }); return D;
  },
  async tambah(files) {
    let n = 0; this.start(); for (const f of [...files].slice(0, 12)) { try { const d = await f.arrayBuffer(); await new OfflineAudioContext(1, 1, 8000).decodeAudioData(d.slice(0)); const p = { n: f.name.replace(/\.[^.]+$/, '').slice(0, 40), k: Date.now() + n }; try { await gudang.simpan(p.k, p.n, d); } catch { p.d = d; } punya.push(p); n++; } catch { ui.toast('Berkas ' + f.name.slice(0, 24) + ' nggak bisa diputar', 1); } }
    if (n) { radio.mati(1); opsi.lagu = 'f' + (punya.length - n); opsi.main = 1; this.kini = '?'; simpanOpsi(); if (punya.slice(-n).some(p => p.d)) ui.toast('Browser ini nggak bisa nyimpen, jadi lagunya cuma ada sampai game ditutup.'); } return n;
  }
});
