// ===== Jaringan jalan asli: simpang, ruas, lajur, dan rute. Semua yang jalan di kota nanya posisi ke sini =====
// Ruas = garis tengah jalan asli (titik tiap 2 m). "Arah" (he) = ruas * 2 + 0 (a ke b) atau + 1 (b ke a).
// lat = jarak ke samping, positif = sebelah kiri arah jalan (lajur kita, karena di sini nyetir di kiri).
const JR = {
  C: {}, N: [], E: [], id: '',
  pasang(id) { const c = this.C[id] || (this.C[id] = this.susun(KEC[id], id)); Object.assign(this, c); this.id = id; },
  susun(D, id) {
    const N = D.n.map(([x, z], i) => ({ i, x, z, e: [] })), E = D.e.map(([a, b, n, k, q, w = 6], i) => {
      const s = [0]; for (let j = 2; j < q.length; j += 2) s.push(s[s.length - 1] + Math.hypot(q[j] - q[j - 2], q[j + 1] - q[j - 1])); const L = s[s.length - 1], m = Math.max(2, Math.round(L / 2) + 1), P = new Float32Array(m * 4); let j = 0;
      for (let t = 0; t < m; t++) { const u = L * t / (m - 1); while (j < s.length - 2 && s[j + 1] < u) j++; const f = clamp((u - s[j]) / ((s[j + 1] - s[j]) || 1), 0, 1); P[t * 4] = lerp(q[j * 2], q[j * 2 + 2], f); P[t * 4 + 1] = lerp(q[j * 2 + 1], q[j * 2 + 3], f); }
      for (let t = 0; t < m; t++) { const a = Math.max(0, t - 1), b = Math.min(m - 1, t + 1), x = P[b * 4] - P[a * 4], z = P[b * 4 + 1] - P[a * 4 + 1], l = Math.hypot(x, z) || 1; P[t * 4 + 2] = x / l; P[t * 4 + 3] = z / l; } N[a].e.push(i * 2); N[b].e.push(i * 2 + 1); return { i, a, b, n: D.nm[n] || '', k, P, m, L, w, d: L / (m - 1) };
    });
    const o = { N, E, G: new Map(), LJ: {}, BL: {}, BT: {}, D: D }; Object.assign(this, o); this.id = id;
    const g = o.G; E.forEach(e => { for (let t = 0; t < e.m - 1; t++) { const k = this.sel(e.P[t * 4], e.P[t * 4 + 1]); g.has(k) ? g.get(k).push(e.i, t) : g.set(k, [e.i, t]); } });
    for (const n of N) { n.ujung = n.e.length < 2; n.e.sort((a, b) => this.arahKeluar(a) - this.arahKeluar(b)); const wm = Math.max(...n.e.map(q => E[q >> 1].w)); let r = wm + 3; const h = n.e.map(q => this.arahKeluar(q)); if (h.length > 1) for (let i = 0; i < h.length; i++) { let d = Math.abs(wrap(h[(i + 1) % h.length] - h[i])); if (d < 2.6) r = Math.max(r, Math.min(wm + 9, wm / Math.tan(d / 2) + 2.6)); } n.r = r; n.lampu = 0; }
    for (const n of N) { const kls = n.e.map(q => E[q >> 1].k); n.lampu = MAPS[id].lights && !n.ujung && (n.e.length > 3 || n.e.length === 3 && kls.filter(k => k >= 5).length === 3) ? 1 : 0; if (n.lampu) { const h0 = this.arahKeluar(n.e[0]); n.fs = {}; for (const q of n.e) n.fs[q ^ 1] = Math.abs(Math.cos(this.arahKeluar(q) - h0)) > .71 ? 0 : 1; } }
    // jarak terpendek antar simpang
    const n = N.length, J = o.J = Array.from({ length: n }, () => new Float32Array(n).fill(1e9)), H = o.H = Array.from({ length: n }, () => new Int16Array(n).fill(-1)); for (let s = 0; s < n; s++) { J[s][s] = 0; const Q = new Set([s]), sudah = new Uint8Array(n); while (Q.size) { let u = -1; for (const q of Q) if (u < 0 || J[s][q] < J[s][u]) u = q; Q.delete(u); sudah[u] = 1; for (const h of N[u].e) { const v = this.ke(h), d = J[s][u] + E[h >> 1].L; if (d < J[s][v]) { J[s][v] = d; H[s][v] = u === s ? h : H[s][u]; if (!sudah[v]) Q.add(v); } } } }
    o.jalan = E.filter(e => D.bb && e.L > 120 || !N[e.a].ujung && !N[e.b].ujung); return o;
  },
  // ruas yang ada di sekitar angkot; di kota kecil semuanya
  sekitar(r = 240, x = bus.x, z = bus.z) { if (!this.D.bb) return this.jalan; const k = [Math.round(x / 40), Math.round(z / 40), r, this.id].join(); if (this._sk === k) return this._sL; const L = this.jalan.filter(e => { for (let i = 0; i < e.m; i += 12) if (Math.hypot(e.P[i * 4] - x, e.P[i * 4 + 1] - z) < r) return true; return false; }); this._sk = k; return this._sL = L.length ? L : this.jalan; },
  jalurnya(h, c) { return c.pelan ? 4.55 : this.E[h >> 1].w > 8 ? c.jl || (c.jl = c.ang || c.moto || Math.random() < .5 ? 4.35 : 1.7) : 3; },
  sel: (x, z) => Math.floor(x / 14) * 4096 + Math.floor(z / 14),
  dari(h) { const e = this.E[h >> 1]; return h & 1 ? e.b : e.a; }, ke(h) { const e = this.E[h >> 1]; return h & 1 ? e.a : e.b; },
  L(h) { return this.E[h >> 1].L; },
  // lebar jalan beda-beda. Semua ukuran ke samping di kode dihitung seolah jalannya 6 meter ke tiap sisi, di sini dilebarin atau disempitin sesuai aslinya
  asli: (w, l) => w === 6 ? l : Math.abs(l) <= 6 ? l * w / 6 : l + Math.sign(l) * (w - 6), semu: (w, l) => w === 6 ? l : Math.abs(l) <= w ? l * 6 / w : l + Math.sign(l) * (6 - w),
  // titik di ruas e sejauh s meter
  titik(e, s, lat = 0) { const q = this.E[e], P = q.P, u = clamp(s / q.d, 0, q.m - 1.0001), i = Math.floor(u), f = u - i, a = i * 4, b = a + 4; let tx = lerp(P[a + 2], P[b + 2], f), tz = lerp(P[a + 3], P[b + 3], f); const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; lat = this.asli(q.w, lat); return { x: lerp(P[a], P[b], f) + tz * lat, z: lerp(P[a + 1], P[b + 1], f) - tx * lat, tx, tz, h: Math.atan2(tx, tz) }; },
  // sama, tapi ngikutin arah jalan
  pos(h, s, lat = 0) { const e = h >> 1; if (!(h & 1)) return this.titik(e, s, lat); const t = this.titik(e, this.E[e].L - s, -lat); t.tx = -t.tx; t.tz = -t.tz; t.h = Math.atan2(t.tx, t.tz); return t; },
  arahKeluar(h) { return this.pos(h, Math.min(8, this.L(h) / 2)).h; }, arahMasuk(h) { return wrap(this.arahKeluar(h ^ 1) + Math.PI); },
  // jalan paling dekat dari satu titik
  dekat(x, z) {
    const E = this.E, cx = Math.floor(x / 14), cz = Math.floor(z / 14); let bd = 1e9, be = 0, bt = 0, bf = 0; const uji = (e, t) => { const P = E[e].P, a = t * 4, ax = P[a], az = P[a + 1], dx = P[a + 4] - ax, dz = P[a + 5] - az, f = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), ex = ax + dx * f - x, ez = az + dz * f - z, d = Math.sqrt(ex * ex + ez * ez) - E[e].w; if (d < bd) { bd = d; be = e; bt = t; bf = f; } };
    for (let r = 0; r < 60; r++) { if ((r - 1) * 14 - 9 > bd) break; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const L = this.G.get((cx + i) * 4096 + cz + j); if (L) for (let q = 0; q < L.length; q += 2) uji(L[q], L[q + 1]); } }
    const e = E[be], s = (bt + bf) * e.d, p = this.titik(be, s), w = E[be].w, da = bd + w; return { w, da, e: be, s, x: p.x, z: p.z, tx: p.tx, tz: p.tz, d: this.semu(w, da), lat: this.semu(w, (x - p.x) * p.tz - (z - p.z) * p.tx) };
  },
  hadap(x, z, h) { const q = this.dekat(x, z), m = q.tx * Math.sin(h) + q.tz * Math.cos(h) >= 0; return { ...q, he: q.e * 2 + (m ? 0 : 1), s: m ? q.s : this.E[q.e].L - q.s, lat: m ? q.lat : -q.lat }; },
  simpang(x, z) { let b = null, d = 1e18; for (const n of this.N) { const q = (n.x - x) ** 2 + (n.z - z) ** 2; if (q < d) { d = q; b = n; } } return [b, Math.sqrt(d)]; },
  trotoar(x, z) { return this.dekat(x, z).d > 6.05; },
  // ---- lajur: jalur mulus di sebelah kiri, plus lengkungan di simpang ----
  pita(L) { const n = L.length, P = new Float32Array(n * 3); let len = 0; for (let i = 0; i < n; i++) { P[i * 3] = L[i][0]; P[i * 3 + 1] = L[i][1]; if (i) len += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); } for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); P[i * 3 + 2] = Math.atan2(L[b][0] - L[a][0], L[b][1] - L[a][1]); } return { P, n, len }; },
  potong(h) { const a = this.N[this.dari(h)], b = this.N[this.ke(h)], L = this.L(h), k = Math.min(1, (L - 4) / (a.r + b.r)); return [a.ujung ? 0 : a.r * k, L - (b.ujung ? 0 : b.r * k)]; },
  lajur(h, lat = 3) { const k = h + '_' + lat; if (this.LJ[k]) return this.LJ[k]; const [a, b] = this.potong(h), n = Math.max(2, Math.round((b - a) / 2) + 1), L = []; for (let i = 0; i < n; i++) { const p = this.pos(h, lerp(a, b, i / (n - 1)), lat); L.push([p.x, p.z]); } return this.LJ[k] = this.pita(L); },
  belok(h1, h2, lat = 3, lat2 = lat) {
    const k = h1 + '_' + h2 + '_' + lat + '_' + lat2; if (this.BL[k]) return this.BL[k]; const A = this.potong(h1)[1], B = this.potong(h2)[0], p = this.pos(h1, A, lat), q = this.pos(h2, B, lat2), dt = p.tx * q.tz - p.tz * q.tx, L = []; let c;
    if (h2 === (h1 ^ 1)) c = [(p.x + q.x) / 2 + p.tx * 7, (p.z + q.z) / 2 + p.tz * 7]; else { const d = Math.hypot(q.x - p.x, q.z - p.z); c = [(p.x + q.x) / 2, (p.z + q.z) / 2]; if (Math.abs(dt) > .2) { const u = ((q.x - p.x) * q.tz - (q.z - p.z) * q.tx) / dt; if (u > 0 && u < d * 1.5) c = [p.x + p.tx * u, p.z + p.tz * u]; } }
    for (let i = 0; i <= 8; i++) { const t = i / 8, u = 1 - t; L.push([u * u * p.x + 2 * u * t * c[0] + t * t * q.x, u * u * p.z + 2 * u * t * c[1] + t * t * q.z]); } return this.BL[k] = this.pita(L);
  },
  sudut(h1, h2) { return wrap(this.arahKeluar(h2) - this.arahMasuk(h1)); },   // positif = ke kiri
  // pilihan jalan di ujung arah h (nggak balik arah, nggak ke ujung kota)
  pilihan(h) { const o = this.N[this.ke(h)].e.filter(q => q !== (h ^ 1) && (!this.N[this.ke(q)].ujung || this.D.bb && this.L(q) > 120)); return o.length ? o : [h ^ 1]; },
  acak(h, lurus = 2, mw = 0) { let o = this.pilihan(h); const L = []; if (mw) { const q = o.filter(k => this.E[k >> 1].w >= mw); if (q.length) o = q; } for (const q of o) for (let i = 0; i < (Math.abs(this.sudut(h, q)) < .6 ? lurus : 1); i++) L.push(q); return pick(L); },
  lurus(h) { return this.pilihan(h).sort((a, b) => Math.abs(this.sudut(h, a)) - Math.abs(this.sudut(h, b)))[0]; },
  // dua jalur di simpang: ketemu nggak?
  bentrok(a, ma, b, mb) { if (a === b) return false; const k = a + '_' + ma + '_' + b + '_' + mb; if (this.BT[k] !== undefined) return this.BT[k]; const p = this.belok(a, ma), q = this.belok(b, mb); let m = 1e9; for (let i = 0; i < p.n; i++) for (let j = 0; j < q.n; j++) m = Math.min(m, (p.P[i * 3] - q.P[j * 3]) ** 2 + (p.P[i * 3 + 1] - q.P[j * 3 + 1]) ** 2); return this.BT[k] = m < 7.8; },
  // maju sejauh d meter dari (h, s), di simpang milih yang paling lurus (atau lewat daftar arah)
  maju(h, s, d, lewat) { s += d; for (let k = 0; k < 30; k++) { const L = this.L(h); if (s <= L) return { h, s }; const n = this.N[this.ke(h)]; if (n.ujung) return { h, s: L }; const q = lewat && lewat.length ? lewat.shift() : this.lurus(h); s -= L; h = q; } return { h, s: Math.min(s, this.L(h)) }; },
  // ---- rute ----
  // hasil: h = daftar arah, s0 = mulai di mana di arah pertama, s1 = berhenti di mana di arah terakhir
  rute(x, z, tx, tz, hd) {
    const a = this.dekat(x, z), b = this.dekat(tx, tz), La = this.E[a.e].L, Lb = this.E[b.e].L, sd = m => m ? La - a.s : a.s, sb = m => m ? Lb - b.s : b.s; let best = null; const cos = hd === undefined ? 0 : a.tx * Math.sin(hd) + a.tz * Math.cos(hd), denda = m => cos && (m ? -cos : cos) < -.25 ? 46 : 0;
    if (a.e === b.e) { const m = b.s < a.s ? 1 : 0, l = Math.abs(b.s - a.s) + (Math.abs(b.s - a.s) > 6 ? denda(m) : 0); best = { h: [a.e * 2 + m], s0: sd(m), s1: sb(m), len: Math.abs(b.s - a.s), sk: l }; }
    for (const m of [0, 1]) for (const n of [0, 1]) { const h = a.e * 2 + m, g = b.e * 2 + n, u = this.ke(h), v = this.dari(g), l = La - sd(m) + this.J[u][v] + sb(n), sk = l + denda(m); if (best && sk >= best.sk) continue; best = { h: [h], g, u, v, s0: sd(m), s1: sb(n), len: l, sk }; }
    if (best.g !== undefined) { let u = best.u; for (let k = 0; k < 90 && u !== best.v; k++) { const h = this.H[u][best.v]; if (h < 0) break; best.h.push(h); u = this.ke(h); } best.h.push(best.g); } best.lat = Math.hypot(tx - b.x, tz - b.z); return best;
  },
  jarak(x, z, tx, tz) { return this.rute(x, z, tx, tz).len; },
  // garis mulus sepanjang daftar arah; tanda[i] = [jarak, belokan ke berapa]
  garis(H, s0, s1, lat = 3, tutup) {
    const L = [], T_ = []; let len = 0; const tambah = (x, z) => { const p = L[L.length - 1]; if (p) { const d = Math.hypot(x - p[0], z - p[1]); if (d < .05) return; len += d; } L.push([x, z]); };
    H.forEach((h, i) => { let [a, b] = this.potong(h); const awal = !tutup && !i, akhir = !tutup && i === H.length - 1; if (awal) a = s0; if (akhir) b = s1; if (b > a) { const n = Math.max(1, Math.round((b - a) / 2)); for (let k = 0; k <= n; k++) { const p = this.pos(h, lerp(a, b, k / n), lat); tambah(p.x, p.z); } } const g = H[i + 1] !== undefined ? H[i + 1] : tutup ? H[0] : undefined; if (g === undefined) return; T_.push([len, h, g]); const Q = this.belok(h, g, lat); for (let k = awal && s0 > this.potong(h)[1] ? 4 : 0; k < Q.n; k++) tambah(Q.P[k * 3], Q.P[k * 3 + 1]); });
    return { L, T: T_, len };
  }
};
// tujuan berikutnya dari (x, z) ke (tx, tz): titik 15 m di depan sepanjang jalan, jarak ke belokan, dan tanda masih di jalan
function navStep(x, z, tx, tz) {
  const d = Math.hypot(tx - x, tz - z); if (d < 14) return [tx, tz, d]; const r = JR.rute(x, z, tx, tz); if (r.len < 15) return [tx, tz, d]; const H = r.h; let i = 0, s = r.s0 + 15; while (i < H.length - 1 && s > JR.L(H[i])) { s -= JR.L(H[i]); i++; } if (i === H.length - 1 && s > r.s1) return [tx, tz, d]; const p = JR.pos(H[i], s); let e = 99; const L0 = JR.L(H[0]) - r.s0; if (H.length > 1 && Math.abs(JR.sudut(H[0], H[1])) > .55) e = L0; else if (H.length > 2 && L0 < 20 && Math.abs(JR.sudut(H[1], H[2])) > .55) e = L0 + JR.L(H[1]); return [p.x, p.z, e, 1];
}
const namaJalan = (x, z) => { const q = JR.dekat(x, z); return q.d < 14 ? JR.E[q.e].n : ''; };
// posisi dan arah tempat penting: titik di aspal depan bangunannya, t = arah jalan dengan bangunan di sebelah kiri, n = ke bangunan
function placePos(p) { const q = KEC[p.map || JR.id].lot[p.id]; if (!q) return; const [e, s, sd, bx, bz, hb, D] = q, c = JR.titik(e, s); p.e = e; p.s = s; p.sd = sd; p.t = [c.tx * sd, c.tz * sd]; p.n = [p.t[1], -p.t[0]]; const g = 4 * JR.E[e].w / 6; p.x = c.x + p.n[0] * g; p.z = c.z + p.n[1] * g; p.h = Math.atan2(p.t[0], p.t[1]); p.bx = bx; p.bz = bz; p.hb = hb; p.dalam = D; }
const ruas = ([e, s]) => { const p = JR.titik(e, s); return { x: p.x, z: p.z, h: p.h }; };
