// ===== Jaringan: jalur ngobrol antar layar (Mabar dan stik HP) =====
// Dihosting sendiri: lewat server kecil di alamat yang sama (hosting/server.mjs), tanpa akun apa pun.
// Dibuka di dalam halaman artifact: lewat ruang bawaan halamannya. Dua-duanya punya perintah yang sama.
const SENDIRI = () => !(window.claude && claude.use);
const PARAM = (() => { try { const q = new URLSearchParams(location.search), k = n => /^\d{4}$/.test(q.get(n) || '') ? q.get(n) : ''; return { room: k('room'), stik: k('stik') }; } catch { return { room: '', stik: '' }; } })();
const alamat = (n, k) => location.origin + location.pathname + (k ? `?${n}=${k}` : '');
const jaringan = {
  ws: null, id: '', R: new Map(), siapP: null, coba: 0, tutup: 0,
  async ruang() { if (!SENDIRI()) return await claude.use('room'); if (!/^https?:$/.test(location.protocol)) return null; if (!await this.sambung()) return null; const ada = this.R.has('lobi'), k = this.kamar('lobi'); if (!ada) await k._masuk(); return k; },
  dev() { try { let d = localStorage.getItem('angkot-alat'); if (!d) localStorage.setItem('angkot-alat', d = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('')); return d; } catch { return ''; } },
  sambung() {
    if (this.siapP) return this.siapP; return this.siapP = new Promise(ok => {
      let ws, kelar = 0; const gagal = () => { if (kelar) return; kelar = 1; this.siapP = null; try { ws.close(); } catch { } ok(false); }, jam = setTimeout(gagal, 7000); try { const u = new URL('ruang', location.origin + location.pathname.replace(/[^/]*$/, '')); u.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'; ws = new WebSocket(u); } catch { clearTimeout(jam); return gagal(); }
      ws.onopen = () => ws.send(JSON.stringify({ t: 'halo', d: this.dev() })); ws.onerror = () => { };
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'aku') { clearTimeout(jam); kelar = 1; this.ws = ws; this.id = m.id; this.coba = 0; for (const [n, k] of this.R) { this.kirim({ t: 'masuk', r: n }); k._kirim(1); } ok(true); } else this.terima(m); };
      ws.onclose = () => { clearTimeout(jam); gagal(); if (this.ws === ws) { this.ws = null; this.siapP = null; this.ulang(); } };
    });
  },
  ulang() { if (!this.R.size) return; const n = ++this.coba; if (n > 8) { for (const k of this.R.values()) k._mati(); this.R.clear(); return; } setTimeout(async () => { if (!this.ws && !await this.sambung()) this.ulang(); }, Math.min(8000, 400 * 2 ** n)); },
  kirim(o) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(o)); },
  terima(m) { const k = this.R.get(m.r); if (k) k._dapat(m); },
  kamar(nama) {
    if (this.R.has(nama)) return this.R.get(nama); const J = this, P = new Map(), dengar = new Set(); let aku = {}, foto = Object.freeze([]), kotor = 1, tm = 0, janji = null; const diri = () => ({ peer: J.id, by: null, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: Object.freeze({ ...aku }), updatedAt: Date.now() });
    const beda = () => { kotor = 1; if (!dengar.size || J.rf) return; J.rf = setTimeout(() => { J.rf = 0; for (const k of J.R.values()) k._umum(); }, 30); }, k = {
      name: nama, peers() { if (kotor) { kotor = 0; foto = Object.freeze([Object.freeze(diri()), ...P.values()]); } return foto; },
      async presence(p) { const b = { ...aku }; for (const n in p) if (p[n] === null) delete b[n]; else b[n] = p[n]; if (JSON.stringify(b).length > 4096) throw { code: 'invalid_argument' }; aku = b; kotor = 1; if (!tm) tm = setTimeout(() => { tm = 0; k._kirim(); }, 33); },
      onPeers(f, galat) { const o = { f, galat }; dengar.add(o); setTimeout(() => dengar.has(o) && f({ peers: k.peers(), joined: k.peers(), left: [], updated: [] }), 0); return () => dengar.delete(o); }, connected: () => !!J.ws,
      async join(n) { if (!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(n)) throw { code: 'invalid_argument' }; if (!await J.sambung()) throw { code: 'upstream_error' }; const q = J.kamar(n); await q._masuk(); return q; },
      async leave() { J.R.delete(nama); dengar.clear(); clearTimeout(tm); J.kirim({ t: 'keluar', r: nama }); },
      _masuk() { return new Promise((ok, no) => { janji = { ok, no }; J.kirim({ t: 'masuk', r: nama }); setTimeout(() => { if (janji) { janji = null; J.R.delete(nama); no({ code: 'upstream_error' }); } }, 8000); }); },
      _kirim() { J.kirim({ t: 'k', r: nama, p: aku }); }, _umum() { for (const o of dengar) o.f({ peers: k.peers(), joined: [], left: [], updated: [] }); }, _mati() { for (const o of dengar) o.galat && o.galat({ code: 'upstream_error' }); },
      _dapat(m) { if (m.t === 'isi') { P.clear(); for (const [id, me, p] of m.A) P.set(id, k._orang(id, me, p)); if (janji) { const j = janji; janji = null; j.ok(); } } else if (m.t === 'k') P.set(m.id, k._orang(m.id, m.me, m.p)); else if (m.t === 'pergi') P.delete(m.id); else if (m.t === 'penuh') { if (janji) { const j = janji; janji = null; J.R.delete(nama); j.no({ code: 'limit_reached' }); } return; } beda(); },
      _orang: (id, me, p) => Object.freeze({ peer: id, by: null, isMe: !!me, sameTab: false, kind: 'viewer', guest: false, presence: Object.freeze(p && typeof p === 'object' ? p : {}), updatedAt: Date.now() })
    }; J.R.set(nama, k); return k;
  }
};
// kode QR dari teks pendek (versi 1 sampai 5, koreksi L), buat link undangan
function qrSvg(teks) {
  const D = new TextEncoder().encode(teks), V = [0, 1, 2, 3, 4, 5].find(v => v && D.length + 2 <= [0, 19, 34, 55, 80, 108][v]); if (!V) return ''; const nd = [0, 19, 34, 55, 80, 108][V], ne = [0, 7, 10, 15, 20, 26][V], N = 17 + V * 4, bit = []; const tulis = (v, n) => { for (let i = n - 1; i >= 0; i--) bit.push(v >> i & 1); }; tulis(4, 4); tulis(D.length, 8); for (const b of D) tulis(b, 8); tulis(0, Math.min(4, nd * 8 - bit.length)); while (bit.length % 8) bit.push(0); const C = []; for (let i = 0; i < bit.length; i += 8) C.push(parseInt(bit.slice(i, i + 8).join(''), 2)); for (let i = 0; C.length < nd; i++) C.push(i % 2 ? 17 : 236);
  const E = [], Lg = []; let x = 1; for (let i = 0; i < 255; i++) { E[i] = x; Lg[x] = i; x <<= 1; if (x > 255) x ^= 285; } const kali = (a, b) => a && b ? E[(Lg[a] + Lg[b]) % 255] : 0; let G_ = [1]; for (let i = 0; i < ne; i++) { const q = new Array(G_.length + 1).fill(0); G_.forEach((c, j) => { q[j] ^= c; q[j + 1] ^= kali(c, E[i]); }); G_ = q; } const R = [...C, ...new Array(ne).fill(0)]; for (let i = 0; i < nd; i++) { const f = R[i]; if (f) G_.forEach((c, j) => R[i + j] ^= kali(c, f)); } const S = [...C, ...R.slice(nd)];
  const M = Array.from({ length: N }, () => new Array(N).fill(null)), set = (r, c, v) => { if (r >= 0 && c >= 0 && r < N && c < N) M[r][c] = v; }; for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const d = Math.max(Math.abs(i - 3), Math.abs(j - 3)); set(r + i, c + j, d !== 2 && d < 4 ? 1 : 0); } if (V > 1) { const p = N - 7; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(p + i, p + j, Math.max(Math.abs(i), Math.abs(j)) !== 1 ? 1 : 0); } for (let i = 8; i < N - 8; i++) { M[6][i] = i % 2 ? 0 : 1; M[i][6] = i % 2 ? 0 : 1; }
  let F = 1 << 3, r_ = F << 10; for (let i = 14; i >= 10; i--) if (r_ >> i & 1) r_ ^= 0x537 << (i - 10); F = (F << 10 | r_) ^ 0x5412; for (let i = 0; i < 15; i++) { const b = F >> i & 1; if (i < 6) M[i][8] = b; else if (i < 8) M[i + 1][8] = b; else if (i === 8) M[8][7] = b; else M[8][14 - i] = b; if (i < 8) M[8][N - 1 - i] = b; else M[N - 15 + i][8] = b; } M[N - 8][8] = 1;
  let k = 0; for (let c = N - 1, up = 1; c > 0; c -= 2, up ^= 1) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const q of [c, c - 1]) if (M[r][q] === null) { const b = k < S.length * 8 ? S[k >> 3] >> (7 - (k & 7)) & 1 : 0; k++; M[r][q] = b ^ ((r + q) % 2 ? 0 : 1); } } }
  let d = ''; M.forEach((b, r) => b.forEach((v, c) => { if (v) d += `M${c + 3} ${r + 3}h1v1h-1z`; })); return `<svg viewBox="0 0 ${N + 6} ${N + 6}" role="img" aria-label="Kode QR" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
}
