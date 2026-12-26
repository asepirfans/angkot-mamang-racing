// ===== Hemat perintah gambar: bagian yang warnanya polos disatuin, papan nama dikumpulin di satu gambar besar =====
// gabung beberapa geometri jadi satu. L = [geometri, warna atau null, matriks atau null]
function gabungGeo(L, warnaAda = 1) {
  let n = 0; const S = L.map(([g, c, m]) => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return [q, c, m]; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = warnaAda ? new Float32Array(n * 3) : null, v = new T.Vector3(), nm = new T.Matrix3(); let o = 0;
  for (const [g, c, m] of S) { const p = g.attributes.position, q = g.attributes.normal, a = g.attributes.color, k = c && (c.isColor ? c : new T.Color(c)); if (m) nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++, o += 3) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); v.toArray(P, o); v.fromBufferAttribute(q, i); if (m) v.applyMatrix3(nm).normalize(); v.toArray(N, o); if (C) { C[o] = (a ? a.getX(i) : 1) * (k ? k.r : 1); C[o + 1] = (a ? a.getY(i) : 1) * (k ? k.g : 1); C[o + 2] = (a ? a.getZ(i) : 1) * (k ? k.b : 1); } } }
  // titik yang sama disatuin lagi biar kartu grafis nggak ngitung dobel
  const K = new Map(), I = new Uint32Array(n), pk = []; for (let i = 0; i < n; i++) { const j = i * 3, s = `${P[j].toFixed(4)},${P[j + 1].toFixed(4)},${P[j + 2].toFixed(4)},${N[j].toFixed(2)},${N[j + 1].toFixed(2)},${N[j + 2].toFixed(2)}${C ? ',' + C[j].toFixed(3) + ',' + C[j + 1].toFixed(3) + ',' + C[j + 2].toFixed(3) : ''}`; let e = K.get(s); if (e === undefined) { K.set(s, e = pk.length); pk.push(i); } I[i] = e; }
  const g = new T.BufferGeometry(), amb = A => { const f = new Float32Array(pk.length * 3); pk.forEach((i, e) => { f[e * 3] = A[i * 3]; f[e * 3 + 1] = A[i * 3 + 1]; f[e * 3 + 2] = A[i * 3 + 2]; }); return new T.BufferAttribute(f, 3); }; g.setAttribute('position', amb(P)); g.setAttribute('normal', amb(N)); if (C) g.setAttribute('color', amb(C)); g.setIndex(new T.BufferAttribute(pk.length < 65536 ? new Uint16Array(I) : I, 1)); return g;
}
const KENDARAAN = ['angkot', 'mpv', 'sedan', 'pickup', 'motor', 'elf', 'bus', 'truk'], POLOS = ['karet', 'plastik', 'plafon', 'tepi', 'putih', 'kuning', 'kayu', 'bak', 'karung', 'bemper'], BESIK = ['krom', 'logam'], DALAM = ['interior', 'jok', 'layar'];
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
// roda kiri dan kanan satu gandar muternya bareng, jadi satu benda
const gandarC = {};
function gandar(col, r, w, t) { const k = [col, r, w, t].join(); if (!gandarC[k]) { const m = wheelMesh(col, r, w, undefined, 1), geser = g => { const a = g.index ? g.toNonIndexed() : g, L = [1, -1].map(s => a.clone().translate(0, 0, s * t)), q = new T.BufferGeometry(); for (const n in a.attributes) { const z = a.attributes[n], f = new z.array.constructor(z.array.length * 2); f.set(L[0].attributes[n].array); f.set(L[1].attributes[n].array, z.array.length); q.setAttribute(n, new T.BufferAttribute(f, z.itemSize, z.normalized)); } q.userData.keep = 1; return q; }; gandarC[k] = [geser(m.geometry), m.material, geser(m.children[0].geometry), m.children[0].material]; } const [a, b, c, d] = gandarC[k], m = new T.Mesh(a, b); m.add(new T.Mesh(c, d)); return m; }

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
