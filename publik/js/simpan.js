// ===== Simpanan: otomatis di browser + di akun Claude pemain (pribadi), lanjut persis di titik terakhir =====
const simpan = {
  aktif: false, ref: null, siap: false, cek: false, nulis: false, kotor: false, tunda: null, terakhir: 0, awanT: 0, coba: 0,
  baca() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 1 ? s : null; } catch { return null; } },
  posisi() { return { map: MAP.id, x: +bus.x.toFixed(2), z: +bus.z.toFixed(2), h: +bus.h.toFixed(3), pax: pax.filter(p => !p.hias && !p.borong && p.dest).map(p => ({ i: p.t.ti ?? TYPES.indexOf(p.t), a: p.t.av, d: p.dest.id, f: p.fare, m: Math.round(p.mood) })) }; },
  catat() {   // dipanggil tiap 6 detik dan tiap kejadian penting. Di layar awal nggak nulis apa-apa
    if (!G || !this.aktif) return; G.ts = Date.now(); if (mode === 'drive' && !race && !arena.aktif && !bus.tol && isFinite(bus.x)) G.posisi = this.posisi(); try { localStorage.setItem(KEY, JSON.stringify(G)); } catch { } this.kotor = true; this.terakhir = G.ts;
  },
  pulihkan() {   // balikin angkot dan penumpang ke titik terakhir
    if (G.hp) for (const m of G.hp.L) if (m.st === 'terima') { m.st = 'baru'; m.sisa = 210; }   // borongan yang keputus di tengah: pesannya balik lagi, bisa diterima ulang
    const p = G.posisi; if (!p || p.map !== MAP.id || ![p.x, p.z, p.h].every(Number.isFinite)) return false; if (JR.dekat(p.x, p.z).d > 8.6) return false; Object.assign(bus, { x: clamp(p.x, batas()[0] - 9, batas()[2] + 9), z: clamp(p.z, batas()[1] - 9, batas()[3] + 9), h: p.h, vx: 0, vz: 0, f: 0, lat: 0, w: 0 }); hitWalls(bus); bus.vx = bus.vz = 0; camH = bus.h; clearWaysNear();
    for (const q of (p.pax || []).filter(q => +q.f > 0).slice(0, seats())) { const t = TYPES[q.i], d = DESTS.find(e => e.id === q.d); if (t && d) pax.push({ t: { ...t, av: t.av.includes(q.a) ? q.a : pick(t.av), ti: q.i }, dest: d, fare: +q.f || 0, mood: clamp(+q.m || 0, 5, 100), nag: rnd(12, 40) }); } return true;
  },
  // ---- akun ----
  async awan() {
    if (!(window.claude && claude.use)) return; this.cek = true; ui.platKecil(); const usai = () => { if (this.cek) { this.cek = false; ui.platKecil(); } }, jam = setTimeout(usai, 10000);
    try { const [db, us] = await Promise.all([claude.use('db'), claude.use('user')]), id = us && await us.id(); if (!db || !id) { clearTimeout(jam); return usai(); } this.col = db.collection('data/users/' + id); this.ref = this.col.doc('simpanan'); let lepas = null, kelar = false; const selesai = () => { clearTimeout(jam); usai(); kelar = true; lepas && lepas(); }; lepas = this.ref.onSnapshot(async s => { if (kelar || s.metadata.fromCache) return; selesai(); try { this.datang(s.exists ? await this.rakit(s.data()) : null); } catch (e) { console.error(e); } }, () => selesai()); if (kelar) lepas(); } catch (e) { clearTimeout(jam); usai(); }
  },
  async rakit(d) { let t = d.j || ''; for (let i = 1; i < (d.n || 1); i++) { const p = await this.col.doc('simpanan-' + i).get(); if (!p.exists || p.data().ts !== d.ts) throw Error('simpanan akun belum lengkap'); t += p.data().j; } const g = JSON.parse(t); return g && g.v === 1 ? g : null; },
  datang(C) {   // simpanan dari akun sudah kebaca: pilih yang paling baru, atau tanya kalau beda permainan
    const L = this.aktif ? G : this.baca(); if (!C) { this.siap = true; if (L) this.kotor = true; return; } if (L && L.id === C.id) { if ((C.ts || 0) <= (L.ts || 0)) { this.siap = true; this.kotor = (C.ts || 0) < (L.ts || 0); return; } if (!this.aktif) { this.siap = true; return this.pakai(C); } } if (!L) { this.siap = true; return this.pakai(C); } this.tunda = C; this.tanya();
  },
  tanya() { if (!this.tunda || ui.isOpen || ui.garage || panggung.aktif || race || foto || rekam.on || mode === 'title' && this.aktif) return; const C = this.tunda, L = this.aktif ? G : this.baca() || G; this.tunda = null; ui.pilihSimpanan(C, L, () => { this.siap = true; this.pakai(C); }, () => { this.siap = true; this.kotor = true; }); },
  pakai(C) {
    const judulan = mode === 'title'; if (judulan) judul.selesai(); else { misi.bersih(); buron.bersih(); bocor.batal(); kejadian.r = null; bensin.batal(); heat = 0; clearCops(); if (sprint) { sprint.stake = 0; beresAdu(0); } tugas = null; } G = rapihin(C); try { localStorage.setItem(KEY, JSON.stringify(G)); } catch { } if (MAP.id !== G.map) loadMap(G.map); else misi.pasang(); newBus(); pax.length = 0;
    if (judulan) { if (ui.isOpen) ui.close(); judul.mulai(); ui.title(true); ui.toast('Simpananmu ketemu, tinggal lanjut'); } else { mode = 'drive'; if (!this.pulihkan()) toSpawn(); ui.hud(); ui.toast('Lanjut pakai simpanan dari akunmu'); }
  },
  async tulis(paksa) {
    if (!this.siap || !this.ref || !this.kotor || this.nulis || !this.aktif && !paksa || !paksa && Date.now() - this.awanT < 25000) return; this.nulis = true; this.kotor = false; this.awanT = Date.now(); const ts = G.ts || Date.now(), t = JSON.stringify(G).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')), P = []; for (let i = 0; i < t.length; i += 180000) P.push(t.slice(i, i + 180000));
    try { for (let i = 1; i < P.length; i++) await this.col.doc('simpanan-' + i).set({ ts, j: P[i] }); await this.ref.set({ ts, n: P.length, hari: G.day, nama: G.name, j: P[0] }); this.awanOk = Date.now(); this.coba = 0; } catch (e) { this.kotor = true; if (e && /invalid_argument|revoked|not_granted|quota/.test(e.code) || ++this.coba > 4) this.siap = false; } this.nulis = false;
  },
  status() { const l = Math.max(0, Math.round((Date.now() - this.terakhir) / 1000)); return `Tersimpan otomatis ${l < 3 ? 'barusan' : l + ' detik lalu'} ${this.siap && this.awanOk ? 'di browser ini dan akun Claude kamu' : 'di browser ini'}.`; }
};
setInterval(() => { if (simpan.tunda) simpan.tanya(); simpan.tulis(); }, 5000);
addEventListener('pagehide', () => { save(); simpan.tulis(true); });
const dekatApa = p => { const o = p && MAPS[p.map] && MAPS[p.map].places.filter(q => Number.isFinite(q.x)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; return o ? o.name : ''; };
Object.assign(ui, {
  platKecil() { if (mode !== 'title' || !G) return; const e = $('#platM small'); if (e) e.textContent = simpan.cek ? 'NYARI SIMPANAN...' : beranda.has ? `HARI KE-${G.day}, ${MAPS[G.map].n.toUpperCase()}` : '12 . 31'; const d = $('#mmC'); if (d) d.textContent = simpan.cek ? 'Lagi nyari simpanan di akunmu...' : ''; },
  pilihSimpanan(C, L, akun, sini) { const k = (g, t, a, c) => `<article class="item"><div><h3>${esc(g.name)}, hari ke-${+g.day || 1}</h3><p>${t}. Uang ${rp(+g.money || 0)}, reputasi ${+g.rep || 0}${g.ts ? `. Terakhir main ${new Date(g.ts).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : ''}</p></div>${btn('Pakai ini', a, { c })}</article>`; this.open(this.head('Ada dua simpanan', 'Pilih yang mau dilanjutin. Yang satunya bakal ketimpa.', 0) + `<div class="body">${k(C, 'Dari akun Claude kamu', 'akun', 'red')}${k(L, 'Dari browser ini', 'sini', 'blue')}</div>`, { akun: () => { this.close(); akun(); }, sini: () => { this.close(); sini(); } }); },
  keluar() { if (race) return; const balik = mabar.asal; mabar.asal = null; mabar.keluar(); if (balik) { G.mbAsal = balik; } if (sprint) beresAdu(0, 'Adu cepat dibatalkan'); tugas = null; this.close(); save(); simpan.tulis(true); simpan.aktif = false; rekam.berhenti(); misi.bersih(); buron.bersih(); bocor.batal(); kejadian.r = null; bensin.batal(); heat = 0; clearCops(); relax(); nav = near = null; document.body.classList.remove('sinema'); newBus(); pax.length = 0; mode = 'title'; judul.mulai(); this.langsung = 1; this.title(true); $('#toast').className = ''; }
});
