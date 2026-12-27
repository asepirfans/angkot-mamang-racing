// ===== Hemat perintah gambar: bagian yang warnanya polos disatuin, papan nama dikumpulin di satu gambar besar =====
// gabung beberapa geometri jadi satu. L = [geometri, warna atau null, matriks atau null]
function gabungGeo(L, warnaAda = 1) {
  let n = 0; const S = L.map(([g, c, m]) => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return [q, c, m]; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = warnaAda ? new Float32Array(n * 3) : null, v = new T.Vector3(), nm = new T.Matrix3(); let o = 0;
  for (const [g, c, m] of S) { const p = g.attributes.position, q = g.attributes.normal, a = g.attributes.color, k = c && (c.isColor ? c : new T.Color(c)); if (m) nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++, o += 3) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); v.toArray(P, o); v.fromBufferAttribute(q, i); if (m) v.applyMatrix3(nm).normalize(); v.toArray(N, o); if (C) { C[o] = (a ? a.getX(i) : 1) * (k ? k.r : 1); C[o + 1] = (a ? a.getY(i) : 1) * (k ? k.g : 1); C[o + 2] = (a ? a.getZ(i) : 1) * (k ? k.b : 1); } } }
  // titik yang sama disatuin lagi biar kartu grafis nggak ngitung dobel
  const K = new Map(), I = new Uint32Array(n), pk = []; for (let i = 0; i < n; i++) { const j = i * 3, s = `${P[j].toFixed(4)},${P[j + 1].toFixed(4)},${P[j + 2].toFixed(4)},${N[j].toFixed(2)},${N[j + 1].toFixed(2)},${N[j + 2].toFixed(2)}${C ? ',' + C[j].toFixed(3) + ',' + C[j + 1].toFixed(3) + ',' + C[j + 2].toFixed(3) : ''}`; let e = K.get(s); if (e === undefined) { K.set(s, e = pk.length); pk.push(i); } I[i] = e; }
  const g = new T.BufferGeometry(), amb = A => { const f = new Float32Array(pk.length * 3); pk.forEach((i, e) => { f[e * 3] = A[i * 3]; f[e * 3 + 1] = A[i * 3 + 1]; f[e * 3 + 2] = A[i * 3 + 2]; }); return new T.BufferAttribute(f, 3); }; g.setAttribute('position', amb(P)); g.setAttribute('normal', amb(N)); if (C) g.setAttribute('color', amb(C)); g.setIndex(new T.BufferAttribute(pk.length < 65536 ? new Uint16Array(I) : I, 1)); return g;
}
const KENDARAAN = ['angkot'], POLOS = ['karet', 'plastik', 'plafon', 'tepi', 'putih', 'kuning', 'kayu', 'bak', 'karung', 'bemper'], BESIK = ['krom', 'logam'], DALAM = ['interior', 'jok', 'layar'];
function rakitKendaraan() {
  MM.gab = phys('#fff', .72, 0); MM.gabL = phys('#fff', .2, 1); for (const k of ['gab', 'gabL']) { KEEP.add(MM[k]); world.carMats.push(MM[k]); }
  for (const n of KENDARAAN) for (const l in MODEL[n]) { const M = MODEL[n][l]; for (const [K, ke] of [[POLOS, 'gab'], [BESIK, 'gabL'], [DALAM, 'interior']]) { const A = K.filter(k => M[k] && !(n === 'angkot' && k === 'bemper')); if (!A.length) continue; const g = gabungGeo(A.map(k => [M[k], MM[k].color, null])); g.userData.keep = 1; for (const k of A) delete M[k]; M[ke] = g; } }
  MM.interior.color.set('#fff');
}
// yang bikin bayangan cukup badan besarnya
const BAYANG = new Set(['paint', 'atap']);
// aksesori diam (besi pegangan, rak, gagang) dengan bahan yang sama jadi satu benda
function satukanDiam(body, kecuali) {
  const G = new Map(); for (const o of body.children) { if (!o.isMesh || o.isSkinnedMesh || o.children.length || !o.visible || kecuali.has(o) || o.material !== CHROME && o.material !== DARK || Object.keys(o.userData).length) continue; G.has(o.material) ? G.get(o.material).push(o) : G.set(o.material, [o]); }
  for (const [m, L] of G) { if (L.length < 2) continue; const w = L.every(o => o.geometry.attributes.color); for (const o of L) o.updateMatrix(); const q = new T.Mesh(gabungGeo(L.map(o => [o.geometry, null, o.matrix]), w), m); q.receiveShadow = true; for (const o of L) { body.remove(o); if (!o.geometry.userData.keep) o.geometry.dispose(); } body.add(q); }
}

// ---- semua papan toko dan nama jalan digambar ke satu lembar besar ----
function atlasPapan(scene, D) {
  const G = new Map(); for (const d of D) { const m = d.m, im = m.map && m.map.image; if (!im || !im.getContext || m.transparent) { const o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, d.L.length); d.L.forEach((q, i) => o.setMatrixAt(i, q)); o.computeBoundingSphere(); scene.add(o); continue; } const n = world.night.find(q => q[0] === m), k = [m.type, m.side, n ? n[1] + '_' + n[2] : m.emissiveIntensity, !!m.emissiveMap].join('|'); if (!G.has(k)) G.set(k, { m, n, S: new Map() }); const S = G.get(k).S; S.has(m) ? S.get(m).push(...d.L) : S.set(m, [...d.L]); }
  const sk = ponsel ? .8 : 1, W = ponsel ? 1024 : 2048, Hm = 2048, buang = new Set();
  for (const { m: m0, n, S } of G.values()) {
    const R = [...S.keys()].map(m => { const i = m.map.image; return { m, w: Math.min(W - 8, Math.round(i.width * sk)), h: Math.round(i.height * sk) }; }).sort((a, b) => b.h - a.h || b.w - a.w), H = []; let hal = null; for (const r of R) { if (!hal || hal.x + r.w + 8 > W) { if (!hal || hal.y + hal.t + r.h + 16 > Hm) { H.push(hal = { R: [], x: 0, y: 0, t: 0 }); } else { hal.y += hal.t + 8; hal.x = 0; hal.t = 0; } } r.x = hal.x + 4; r.y = hal.y + 4; hal.x += r.w + 8; hal.t = Math.max(hal.t, r.h); hal.R.push(r); }
    for (const h of H) {
      const tg = h.y + h.t + 8, HH = tg <= 256 ? 256 : tg <= 512 ? 512 : tg <= 1024 ? 1024 : 2048, c = document.createElement('canvas'); c.width = W; c.height = HH; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; const P = [], N = [], U = [], v = new T.Vector3();
      for (const r of h.R) { const i = r.m.map.image; x.drawImage(i, r.x - 3, r.y - 3, r.w + 6, r.h + 6); x.drawImage(i, r.x, r.y, r.w, r.h); const u0 = r.x / W, u1 = (r.x + r.w) / W, v1 = 1 - r.y / HH, v0 = 1 - (r.y + r.h) / HH; for (const q of S.get(r.m)) { const e = q.elements, l = Math.hypot(e[8], e[9], e[10]) || 1; for (const [a, b, s, t] of [[-.5, -.5, u0, v0], [.5, -.5, u1, v0], [.5, .5, u1, v1], [-.5, -.5, u0, v0], [.5, .5, u1, v1], [-.5, .5, u0, v1]]) { v.set(a, b, 0).applyMatrix4(q); P.push(v.x, v.y, v.z); N.push(e[8] / l, e[9] / l, e[10] / l); U.push(s, t); } } buang.add(r.m); }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = m0.clone(); m.map = t; if (m0.emissiveMap) m.emissiveMap = t; if (n) world.night.push([m, n[1], n[2]]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const o = new T.Mesh(g, m); o.userData.kecil = 1; scene.add(o);
    }
  }
  world.night = world.night.filter(q => !buang.has(q[0]));
}
// bayangan kendaraan lain: cuma yang dekat, yang jauh cukup bayangan lembut di bawahnya
// isi kabin angkot sendiri yang nggak kelihatan dari luar: di HP cuma digambar pas kamera di dalam atau di garasi
function isiKabin() { if (!ponsel || !busMesh) return; const u = busMesh.userData, b = !!ui.garage || viewKini() === 'dalam' || !!cine; if (!u.isiL) u.isiL = [u.sway[0], u.wheel, ...u.wip, ...u.kaki.map(p => p.children[2])].filter(Boolean); for (const o of u.isiL) o.visible = b; }
// satu grup benda diam: anak-anaknya yang bahannya sama digabung
function satukanGrup(g) { const G = new Map(); for (const o of g.children) if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.children.length && !o.material.map && !o.material.transparent && o.visible && !Object.keys(o.userData).length) { const k = o.material; G.has(k) ? G.get(k).push(o) : G.set(k, [o]); } for (const [m, L] of G) { if (L.length < 2) continue; const w = L.every(o => o.geometry.attributes.color); for (const o of L) o.updateMatrix(); const q = new T.Mesh(gabungGeo(L.map(o => [o.geometry, null, o.matrix]), w), m); q.castShadow = L.some(o => o.castShadow); q.receiveShadow = true; for (const o of L) g.remove(o); g.add(q); } }
function bayangMobil() { const R = ponsel ? 17 : post.q < 2 ? 60 : 32; for (const c of traffic) { const u = c.mesh.userData; if (!u.byL) { u.byL = []; c.mesh.traverse(o => o.castShadow && u.byL.push(o)); u.by = true; } const b = Math.hypot(c.x - bus.x, c.z - bus.z) < R; if (b !== u.by) { u.by = b; for (const o of u.byL) o.castShadow = b; } } }

// ---- kendaraan jauh: titik yang jaraknya cuma sepiksel dijadiin satu. Dihitung sekali per bentuk, terus dipakai bareng ----
const RINGKAS_G = new WeakMap();
function sederhana(g, sel = .05) {
  const S0 = RINGKAS_G.get(g) || RINGKAS_G.set(g, {}).get(g); if (S0[sel] !== undefined) return S0[sel]; const p = g.attributes.position, q = g.attributes.normal, c = g.attributes.color, ix = g.index, n = ix ? ix.count : p.count; let h = null;
  if (p.array && q && q.array && (!ix || ix.array) && !(c && !c.array)) {
    const K = new Map(), V = [], M = new Uint32Array(p.count), I = [], jr = Math.ceil(8 / sel), b = v => Math.round(v / sel) + jr / 2;   // arah hadapnya ikut dibedain, biar lekuk dan sisi dalam nggak nyampur
    for (let i = 0; i < p.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), a = ax > ay && ax > az ? x > 0 ? 0 : 1 : ay > az ? y > 0 ? 2 : 3 : z > 0 ? 4 : 5, k = ((b(p.getX(i)) * jr + b(p.getY(i))) * jr + b(p.getZ(i))) * 6 + a; let e = K.get(k); if (e === undefined) { K.set(k, e = V.length); V.push([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); } const v = V[e]; v[0] += p.getX(i); v[1] += p.getY(i); v[2] += p.getZ(i); v[3] += x; v[4] += y; v[5] += z; if (c) { v[6] += c.getX(i); v[7] += c.getY(i); v[8] += c.getZ(i); } v[9]++; M[i] = e; }
    const ada = new Set(); for (let i = 0; i < n; i += 3) { const [d, e, f] = [0, 1, 2].map(j => M[ix ? ix.getX(i + j) : i + j]); if (d === e || e === f || d === f) continue; const m = Math.min(d, e, f), k = m === d ? d + '_' + e + '_' + f : m === e ? e + '_' + f + '_' + d : f + '_' + d + '_' + e; if (ada.has(k)) continue; ada.add(k); I.push(d, e, f); }
    if (I.length < n * .7) { const A = (o, f) => { const r = new Float32Array(V.length * 3); V.forEach((v, i) => { const l = f ? f(v) : v[9]; for (let j = 0; j < 3; j++) r[i * 3 + j] = v[o + j] / l; }); return new T.BufferAttribute(r, 3); }; h = new T.BufferGeometry(); h.setAttribute('position', A(0)); h.setAttribute('normal', A(3, v => Math.hypot(v[3], v[4], v[5]) || 1)); if (c) h.setAttribute('color', A(6)); h.setIndex(I); if (g.userData.keep) h.userData.keep = 1; }
  }
  return S0[sel] = h;
}
// u = userData angkot lain. j = jauh: isi kabin disembunyiin, badan dan velg pakai bentuk ringkas
function jauhin(m, j) {
  const u = m.userData; if (u.jauh === j) return; u.jauh = j; for (const o of u.rinci) o.visible = !j;
  if (!u.rk) { u.rk = []; m.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.material.map || o.userData.pny) return; const g = o.geometry; if ((g.index ? g.index.count : g.attributes.position.count) < 1500 || Object.keys(g.attributes).some(k => !/^(position|normal|color|uv)$/.test(k))) return; const h = sederhana(g), d = ponsel && sederhana(g, .016) || g; if (h || d !== g) { o.userData.psg = [d, h || d, g]; u.rk.push(o); } }); }
  for (const o of u.rk) o.geometry = o.userData.psg[j ? 1 : 0];
}
