// ===== Pijakan: badan ngikut tinggi tanah, tiap telapak napak di tempatnya sendiri. Nggak ada yang nembus aspal atau ngambang =====
const pijak = {
  _v: new T.Vector3(), _w: new T.Vector3(),
  // tinggi permukaan: aspal 0, trotoar, terus halaman di belakangnya
  tanah(x, z) { const d = JR.dekat(x, z).d, k = MAP.kind === 'kota'; return d <= 6.03 ? 0 : k ? d <= 9.02 ? .16 : .24 : .12; },
  // tempat kosong: nggak nempel tiang, pohon, atau tembok
  lega(x, z) { const q = { x, z }; dorong(q, .34); return Math.hypot(q.x - x, q.z - z) < .03; },
  // cuma di jalanan biasa. Di arena, panggung, garasi, dan tol lantainya beda, ikut yang naruh
  jalanan(g) { if (arena.aktif || panggung.aktif || ui.garage || !JR.E || !JR.E.length) return false; let r = g; while (r.parent) { if (r.userData.tolY !== undefined && r.userData.tolY) return false; r = r.parent; } return r === scene; },
  // mata kaki ke ujung telapak, diukur dari badan aslinya
  mata(u) { const A = AV[u.id]; return A.mk; },
  // seberapa rendah telapaknya: ujung kaki atau tumit, mana yang lebih bawah (tinggi dunia)
  rendah(u, s, sc) { const t = u.B[s + '_Toe0'].getWorldPosition(this._v).y - .004 * sc, a = u.B[s + '_Foot'].getWorldPosition(this._w).y - (this.mata(u) + .004) * sc; return Math.min(t, a); },
  // tiap badan beda tinggi kaki, rekamannya sama: selisihnya dihitung sekali per gerakan
  setel(u, id) {
    const A = AV[u.id], C = A.stl || (A.stl = {}); if (C[id] !== undefined) return C[id]; const c = CLIP[id], g = u.root.parent, q0 = u.bones.map(b => b[1].quaternion.clone()), p0 = u.root.position.clone(), S = [u.clip, u.ct, u.w, u.snap, u.sy], L = [], sc = g.getWorldScale(this._v).x, y0 = g.getWorldPosition(new T.Vector3()).y, jl = /^(jalan|lari)/.test(id); u.clip = id; u.w = 1; u.snap = null;
    for (let i = 0; i < 24; i++) { u.ct = c.dur * i / 24; sample(u, 0); u.root.updateWorldMatrix(false, true); if (jl) L.push(...['L', 'R'].map(s => u.B[s + '_Foot'].getWorldPosition(this._v).y - (this.mata(u) + .004) * sc - y0)); else L.push(Math.min(this.rendah(u, 'L', sc), this.rendah(u, 'R', sc)) - y0); }
    L.sort((a, b) => a - b); u.bones.forEach((b, i) => b[1].quaternion.copy(q0[i])); u.root.position.copy(p0); [u.clip, u.ct, u.w, u.snap, u.sy] = S; u.root.updateWorldMatrix(false, true); return C[id] = (jl ? L[1] : L[L.length >> 1]) / sc;
  },
  BISA: /^(diam|ajak|panggil|jalan|kaget|sorak|jongkok)$/,
  // sebelum pose: tinggi badan. Balik true kalau orang ini berdiri di tanah
  alas(g, u, st, o, dt) {
    if (!this.BISA.test(st) || o.wK || o.fL || o.kakiAsli || !this.jalanan(g)) return false; const w = g.getWorldPosition(this._v), e = g.matrixWorld.elements; if (e[5] < .985 * Math.hypot(e[4], e[5], e[6])) return false; const t = this.tanah(w.x, w.z), lama = u.bs !== undefined && clock - u.bt < .3 && Math.hypot(w.x - u.bx, w.z - u.bz) < .8; u.bs = lama ? u.bs + clamp((u.bk === undefined ? t : u.bk) - u.bs, -1.1 * dt, 1.1 * dt) : t; u.bt = clock; u.bx = w.x; u.bz = w.z; g.position.y += u.bs + (o.loncat || 0) - w.y; g.updateWorldMatrix(false, false); return true;
  },
  // sesudah pose badan, sebelum tangan: telapak yang nembus diangkat (lutut ikut nekuk), yang di trotoar naik ke trotoar
  kaki(g, u, st, o, dt) {
    g.updateWorldMatrix(true, true); const sc = g.getWorldScale(new T.Vector3()).x, y0 = g.getWorldPosition(this._v).y, F = V3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new T.Quaternion())), maju = st === 'jalan' ? .24 : 0, G_ = u.kt || (u.kt = {}), T_ = {}; const baru = !(clock - G_.t < .3); G_.t = clock;
    for (const s of ['L', 'R']) { const a = u.B[s + '_Foot'].getWorldPosition(new T.Vector3()), t = u.B[s + '_Toe0'].getWorldPosition(new T.Vector3()), l = Math.hypot(t.x - a.x, t.z - a.z) || 1, x = t.x + (t.x - a.x) / l * .07 * sc, z = t.z + (t.z - a.z) / l * .07 * sc, h = Math.max(this.tanah(x, z), this.tanah(a.x, a.z), this.tanah(a.x - (x - a.x) * .3, a.z - (z - a.z) * .3)), hd = maju ? Math.max(h, this.tanah(x + F.x * maju, z + F.z * maju)) : h; G_[s] = baru ? h : Math.max(h, G_[s] + clamp(hd - G_[s], -1.6 * dt, 1.6 * dt)); T_[s] = { a, h }; }
    u.bk = (G_.L + G_.R) / 2 - (Math.abs(G_.L - G_.R) > .03 ? .02 : 0); if (o.loncat > .02) return null;
    for (const s of ['L', 'R']) { const c = T_[s], r = this.rendah(u, s, sc), y = r - y0 + G_[s], naik = Math.max(y, c.h) - r; c.y = c.a.y + naik; c.naik = naik; } return T_;
  },
  // telapak yang napak diratain: ujung kaki nggak boleh lebih rendah dari tumitnya
  rata(u, s, q) { const t = this._v.copy(u.B[s + '_Toe0'].position).applyQuaternion(q), r = t.length(), h = Math.hypot(t.x, t.z), mk = this.mata(u); if (-t.y > mk + .004 && h > .01) { const a = Math.asin(clamp(-t.y / r, -1, 1)) - Math.asin(clamp(mk / r, -1, 1)); q.premultiply(sendi._q[5].setFromAxisAngle(this._w.set(-t.z / h, 0, t.x / h), a)); } return q; },
  // posisi telapak terakhir, biar pindah gerakan nggak bikin kakinya loncat
  catat(g, u) { const F = u.fa || (u.fa = { L: new T.Vector3(), R: new T.Vector3() }); F.t = clock; for (const s of ['L', 'R']) u.B[s + '_Foot'].getWorldPosition(F[s]); },
  // kaki pindah ke titik yang ditentuin (pijakan pintu, jongkok): berangkat dari posisi terakhir, bukan loncat
  sambung(u, o, dt) { const W = u.sb || (u.sb = { t: -9, e: 1 }), F = u.fa; if (clock - W.t > .12) { W.e = 1; if (F && clock - F.t < .12) { W.e = 0; for (const s of ['L', 'R']) W[s] = F[s].clone().sub(o['f' + s]); if (W.L.length() > .7 || W.R.length() > .7) W.e = 1; } } W.t = clock; if (W.e < 1) { W.e = Math.min(1, W.e + dt / .28); const k = 1 - sendi.mj(W.e); for (const s of ['L', 'R']) o['f' + s] = o['f' + s].clone().addScaledVector(W[s], k); } },
  // jalan: angkat seperlunya
  injek(g, u, T_) { const ig = g.getWorldQuaternion(new T.Quaternion()); for (const s of ['L', 'R']) if (Math.abs(T_[s].naik) > .003) { const m = s === 'L' ? 1 : -1; T_[s].a.y = T_[s].y; sendi.tungkai(u, s, T_[s].a, 1, V3(m * .1, .1, 1).applyQuaternion(ig), u.B[s + '_Foot'].getWorldQuaternion(new T.Quaternion())); } }
};
