// ===== Bahasa badan kenek dan penumpang: tiap gerakan ditanggepin lawannya =====
// Semua tangan diarahin ke titik beneran di dunia: punggung penumpang, telapak lawan, bodi angkot.
const tubuh = {
  uang: null, _v: new T.Vector3(), di(m, x, y, z) { return m.localToWorld(V3(x, y, z)); }, arah(m, x, y, z) { return V3(x, y, z).applyQuaternion(m.getWorldQuaternion(new T.Quaternion())); }, T(m) { return (m.userData.B.Head ? 1 : 1) * m.getWorldScale(new T.Vector3()).y; },
  // tangan s ('L' atau 'R') menuju titik g, dihalusin. g kosong: tangannya balik ke gerakan biasa
  // Jalannya kayak tangan manusia: berangkat pelan, cepat di tengah, sampai pelan. Lamanya ikut jaraknya
  tangan(m, s, g, dt, o) {
    if (g) { const l = m.worldToLocal(g.p.clone()), k = s === 'L' ? 1 : -1; if (l.z < (Math.abs(l.x) > .3 ? -.12 : .06) || l.x * k < -.34 || !g.kunci && Math.hypot(l.x - k * .18, l.y - 1.4, l.z) > .76) g = null; }   // yang di belakang badan atau kejauhan nggak dipaksa diraih
    const u = m.userData, Q = u.tgn || (u.tgn = {}), q = Q[s] || (Q[s] = { S: null, w: [[0, 0, 0]], T: 0, Tw: 0, k: 1, on: 0 }); if (!!g !== !!q.on) { q.on = g ? 1 : 0; q.Tw = g ? .62 : .7; }
    if (g) { const l = m.worldToLocal(g.p.clone()), iq = m.getWorldQuaternion(new T.Quaternion()).invert(), f = g.f.clone().normalize().applyQuaternion(iq), n = g.n.clone().normalize().applyQuaternion(iq), G = [l.x, l.y, l.z, f.x, f.y, f.z, n.x, n.y, n.z]; if (!q.S || q.w[0][0] < .02) { q.S = G.map(x => [x, 0, 0]); q.T = 0; q.G = G; } const lon = Math.hypot(G[0] - q.G[0], G[1] - q.G[1], G[2] - q.G[2]); if (lon > .07) q.T = clamp(.4 + .5 * Math.hypot(G[0] - q.S[0][0], G[1] - q.S[1][0], G[2] - q.S[2][0]), .42, .85); q.G = G; sendi.gerak(q.S, G, Math.max(q.T, .13), dt); q.T -= dt; q.k = lerp(q.k, g.k ?? .25, Math.min(1, dt * 8)); q.kn = g.kunci; }
    sendi.gerak(q.w, [q.on], Math.max(q.Tw, .1), dt); q.Tw -= dt; const w = clamp(q.w[0][0], 0, 1); if (w < .004 || !q.S) return; const S = q.S, p = m.localToWorld(V3(S[0][0], S[1][0], S[2][0])); if (q.kn && g && q.T <= .05) p.lerp(g.p, smooth(.05, -.1, q.T)); o['t' + s] = { p, f: this.arah(m, S[3][0], S[4][0], S[5][0]), n: this.arah(m, S[6][0], S[7][0], S[8][0]), k: q.k }; o['w' + s] = w > .995 ? 1 : w; o.halus = 1;
  },
  // ---- pose dasar ----
  sodor(m, y = 1.1) { return { p: this.di(m, -.2, y, .46), f: this.arah(m, .1, .12, 1), n: V3(0, 1, 0), k: .12 }; },   // telapak kebuka ke depan
  tunjuk(m, s, d, y = 1.36) { const k = s === 'L' ? 1 : -1, hd = this.hadap(m), a = clamp(wrap(Math.atan2(d.x, d.z) - hd) * k, -.35, 1.45) * k; d = { x: Math.sin(hd + a), z: Math.cos(hd + a) }; const b = this.di(m, k * .2, y, .05), f = V3(d.x, .06, d.z).normalize(); return { p: b.addScaledVector(f, .6 * m.scale.x), f, n: V3(0, -1, 0), k: .3 }; },
  dadah(m, s) { const k = s === 'L' ? 1 : -1, g = Math.sin(clock * 11) * .1; return { p: this.di(m, k * .4 + g, 1.62, .2), f: this.arah(m, g * 2.5, 1, .05), n: this.arah(m, 0, 0, 1), k: .08 }; },
  ngangguk(a = .13) { return a * Math.max(0, Math.sin(clock * 7.5)); },
  tengok(m, x, z) { return clamp(wrap(Math.atan2(x - m.getWorldPosition(this._v).x, z - this._v.z) - this.hadap(m)), -1.25, 1.25); }, hadap(m) { const f = this.arah(m, 0, 0, 1); return Math.atan2(f.x, f.z); },
  // badan orang yang lagi dilayani: bisa masih di jalan, bisa lagi manjat pintu
  badan() { const w = layani.w; if (!w) return null; if (w.m && waits.includes(w)) return w.m; const s = busMesh.userData.seats.find(e => e.p && e.p.lyn === w.lid && e.f < 2); return s ? s.m : null; },
  antar() { const w = layani.w; return layani.on && layani.jemput && w && w.lay === 2 && w.st === 'go' && waits.includes(w) ? w : null; },
  // tangan kenek di punggung penumpang
  punggung(m, b) { const h = this.arah(b, 0, 0, 1), p = this.di(b, 0, 1.24, -.1), a = m.getWorldPosition(new T.Vector3()), s = V3(a.x - p.x, 0, a.z - p.z).normalize(); p.addScaledVector(s, .06); return { p, f: s.clone().negate().addScaledVector(V3(0, 1, 0), .15), n: h, k: .15 }; },
  // ---- titik serah terima ongkos: persis di antara dua badan ----
  serah(a, b) { const p = a.getWorldPosition(new T.Vector3()), q = b.getWorldPosition(new T.Vector3()); return V3((p.x + q.x) / 2, Math.min(p.y, q.y) + 1.08, (p.z + q.z) / 2); },
  // ---- kenek ----
  kenek(K, dt) {
    const o = { halus: 1 }, L = layani, b = L.on ? this.badan() : null, i = L.i, D = busMesh.userData; let R = null, Kr = null; o.talk = L.siapa === 'kenek'; if (L.on && b) {
      const bp = b.getWorldPosition(new T.Vector3()); o.look = this.tengok(K, bp.x, bp.z); const cilik = b.getWorldScale(new T.Vector3()).x < .84 || /^sd/.test(L.av(L.w));
      if (L.f === 'ngobrol' && !this.antar() || L.f === 'samperin' && L.disapa) {
        o.bungkuk = cilik ? .42 : .1; if (i <= 1) { R = this.sodor(K, cilik ? .92 : 1.1); o.nunduk = this.ngangguk(.08); } else if (i === 2) { o.nunduk = this.ngangguk(.17); const d = L.w.dest; if (L.jd < .9 && d) o.look = this.tengok(K, d.x, d.z) * .6; }
        else if (i >= 3) { const A = rangka({ userData: D }), p = A.localToWorld(V3(-.14, 0, -1.1)), k = K.getWorldPosition(new T.Vector3()), d = V3(p.x - k.x, 0, p.z - k.z), sis = this.arah(K, 1, 0, 0).dot(d) > 0 ? 'L' : 'R'; const g = this.tunjuk(K, sis, d); if (sis === 'L') Kr = g; else R = g; o.nunduk = this.ngangguk(.1); }
      } else if (this.antar() || L.f === 'naik') { const sis = this.arah(K, 1, 0, 0).dot(V3(bp.x, 0, bp.z).sub(K.getWorldPosition(new T.Vector3()).setY(0))) > 0 ? 'L' : 'R', g = this.punggung(K, b), l = rangka({ userData: D }).worldToLocal(bp.clone()); if (Math.hypot(bp.x - K.getWorldPosition(this._v).x, bp.z - this._v.z) < 1.15) { if (sis === 'L') Kr = g; else R = g; } if (l.z > 1.6) { const x = sis === 'L' ? -1 : 1, h = { p: this.di(K, x * .52, 1.4, .22), f: V3(0, 1, 0).addScaledVector(this.arah(K, x, 0, 0), .25), n: this.arah(K, x, 0, .3), k: .05 }; if (sis === 'L') R = h; else Kr = h; } }   // nyebrang: tangan luar nyetop kendaraan
      else if (L.f === 'tutup') { const g = this.punggung(K, b); if (Math.hypot(bp.x - K.getWorldPosition(this._v).x, bp.z - this._v.z) < 1.35) { if (this.arah(K, 1, 0, 0).dot(V3(bp.x - this._v.x, 0, bp.z - this._v.z)) > 0) Kr = g; else R = g; } o.nunduk = .1; }
      else if (L.f === 'turun') { const s = i - L.geser; if (s <= 1) R = this.sodor(K); else if (s === 2) { const t = L.lama - L.jd; if (t < 1.35) R = { p: this.serah(K, b).add(V3(0, -.03, 0)), f: this.arah(K, .1, .1, 1), n: V3(0, 1, 0), k: t > .95 ? .8 : .15, kunci: 1 }; else R = { p: this.di(K, -.21, .9, .13), f: this.arah(K, .12, -1, .05), n: this.arah(K, .75, 0, -.65), k: .5 }; o.nunduk = t < 1.35 ? .3 : this.ngangguk(); } else R = this.dadah(K, 'R'); }
    } else if (L.on && L.f === 'tutup' && L.pamit >= 1 && !D.jl) {   // nabok bodi angkot: udah, tarik!
      const t = clock * 9, g = Math.max(0, Math.sin(t)) * .16, n = this.arah(D.body, 0, 0, 1); R = { p: D.body.localToWorld(V3(-.84, 1.27, -.87 - g)), f: V3(0, 1, 0).addScaledVector(n, .15), n, k: .05 }; Kr = null; const kn = this.arah(K, -1, 0, 0).dot(R.p.clone().sub(K.getWorldPosition(new T.Vector3()))) > 0; if (!kn) { Kr = R; R = null; } o.geser = V3(0, 0, .2); o.bungkuk = .16; if (Math.sin(t) < 0 && this.bk) { snd.noise(.05, .22, 420); } this.bk = Math.sin(t) >= 0; }
    this.tangan(K, 'R', R, dt, o); this.tangan(K, 'L', Kr, dt, o); return o;
  },
  // arah hadap kenek di samping pintu (koordinat angkot), kosong kalau nggak lagi ngelayanin
  hadapPintu(A, K) { if (layani.on && layani.f === 'tutup' && layani.pamit >= 1) return .5; let b = layani.on && this.badan(); if (!b) { const e = busMesh.userData.seats.find(e => e.f < 2) || (busMesh.userData.turun || []).find(e => e.f === 2); b = e && e.m; } if (!b) return null; const p = A.worldToLocal(b.getWorldPosition(new T.Vector3())); return Math.atan2(p.x - K.position.x, p.z - K.position.z); },
  // ---- penumpang ----
  penumpang(w, dt) {
    const L = layani, m = w.m, K = busMesh.userData.ken; if (!K || L.w !== w) { if (!m.userData.tgn) return null; const o = {}; let R = null; if (w.lay === 4 && w.st === 'out' && (w.dd = (w.dd || 0) + dt) < 1.6) { R = this.dadah(m, 'R'); const k = K && K.getWorldPosition(new T.Vector3()); if (k) o.look = this.tengok(m, k.x, k.z); } this.tangan(m, 'R', R, dt, o); this.tangan(m, 'L', null, dt, o); return o; }
    const o = { halus: 1 }, k = K.getWorldPosition(new T.Vector3()), i = L.i, dekat = Math.hypot(k.x - w.x, k.z - w.z) < 3.2; let R = null, Kr = null; o.look = this.tengok(m, k.x, k.z); o.talk = L.siapa === w;
    if (L.f === 'samperin' && !dekat && L.disapa) R = this.dadah(m, 'R');
    else if (L.f === 'ngobrol') { if (i === 1) o.nunduk = this.ngangguk(.06); else if (i === 2 && w.dest) { const d = V3(w.dest.x - w.x, 0, w.dest.z - w.z), t = L.lama - L.jd; if (t > .25 && L.jd > .25) { const a = wrap(Math.atan2(d.x, d.z) - this.hadap(m)); if (Math.abs(a) > 1.75) d.applyAxisAngle(UP, -Math.sign(a) * (Math.abs(a) - 1.75)); if (wrap(Math.atan2(d.x, d.z) - this.hadap(m)) > .15) Kr = this.tunjuk(m, 'L', d, 1.34); else R = this.tunjuk(m, 'R', d, 1.34); if (t < 1.3) o.look = this.tengok(m, w.x + d.x, w.z + d.z); } } else if (i >= 3) { o.nunduk = this.ngangguk(.15); if (i === 3 && L.jd < 1.4) o.look = this.tengok(m, bus.x, bus.z); } }
    else if (L.f === 'turun') { const s = i - L.geser, t = L.lama - L.jd; if (s <= 1) { R = L.jd < .7 ? { p: this.di(m, -.2, .88, .1), f: this.arah(m, .1, -1, .1), n: this.arah(m, 1, 0, 0), k: .8 } : null; } else if (s === 2 && t < 1.05) R = { p: this.serah(K, m).add(V3(0, .035, 0)), f: this.arah(m, .1, -.05, 1), n: V3(0, -1, 0), k: .55, kunci: 1 }; else if (s === 2) o.nunduk = this.ngangguk(.18); }
    this.tangan(m, 'R', R, dt, o); this.tangan(m, 'L', Kr, dt, o); return o;
  },
  // duitnya pindah tangan beneran
  tik() {
    const L = layani, K = busMesh && busMesh.userData.ken, ada = L.on && L.f === 'turun' && K && L.w && L.w.m; let H = null; if (ada) { const s = i_ => i_ - L.geser, i = s(L.i), t = L.lama - L.jd; if (i <= 1 && L.jd < .45 || i === 2 && t < .98) H = L.w.m; else if (i === 2 && t < 1.9) H = K; }
    if (!H) { if (this.uang) this.uang.visible = false; return; } if (!this.uang) { this.uang = new T.Mesh(new T.PlaneGeometry(.145, .065), new T.MeshStandardMaterial({ color: '#5f9c74', roughness: .85, side: 2 })); KEEP.add(this.uang.material); scene.add(this.uang); }
    const b = H.userData.B.R_Hand; b.updateWorldMatrix(true, false); this.uang.visible = true; this.uang.position.copy(b.localToWorld(V3(.13, .035, 0))); b.getWorldQuaternion(this.uang.quaternion); this.uang.rotateX(Math.PI / 2);
  }
};
