// ===== Tabrakan: tiap kendaraan itu kotak padat (OBB) yang punya massa dan bisa muter. Nggak ada lagi yang tembus =====
// setengah panjang, setengah lebar, massa, tinggi
const UKUR = { angkot: [2.14, .86, 1.25, 2.15], mpv: [2.2, .88, 1.2, 1.7], sedan: [2.28, .88, 1.2, 1.5], pickup: [2.5, .9, 1.9, 2], motor: [.98, .36, .3, 1.7] };
const ukur = c => c.uk || (c.uk = UKUR[c.moto ? 'motor' : c.ang || c.rival || c === bus ? 'angkot' : c.mesh && c.mesh.userData.kind] || UKUR.sedan);
function sat(a, b) { if (!a.tol !== !b.tol && Math.abs((a.ty || 0) - (b.ty || 0)) > 1.6) return null;   // tumpang tindih dua kotak: normal (b ke a), dalamnya, titik sentuh
  const A = ukur(a), B = ukur(b), dx = a.x - b.x, dz = a.z - b.z, R = A[0] + B[0] + 1; if (dx * dx + dz * dz > R * R) return null;
  const as = Math.sin(a.h), ac = Math.cos(a.h), bs = Math.sin(b.h), bc = Math.cos(b.h); let d = 1e9, nx = 0, nz = 0;
  for (const [x, z] of [[as, ac], [ac, -as], [bs, bc], [bc, -bs]]) { const p = dx * x + dz * z, o = A[0] * Math.abs(as * x + ac * z) + A[1] * Math.abs(ac * x - as * z) + B[0] * Math.abs(bs * x + bc * z) + B[1] * Math.abs(bc * x - bs * z) - Math.abs(p); if (o <= 0) return null; if (o < d) { d = o; const s = p < 0 ? -1 : 1; nx = x * s; nz = z * s; } }
  let px = 0, pz = 0, n = 0; const cor = (c, U, s, k, o, V, os, ok) => { for (const i of [1, -1]) for (const j of [1, -1]) { const x = c.x + s * U[0] * i + k * U[1] * j, z = c.z + k * U[0] * i - s * U[1] * j, ex = x - o.x, ez = z - o.z; if (Math.abs(ex * os + ez * ok) <= V[0] + .06 && Math.abs(ex * ok - ez * os) <= V[1] + .06) { px += x; pz += z; n++; } } };
  cor(a, A, as, ac, b, B, bs, bc); cor(b, B, bs, bc, a, A, as, ac); if (!n) { px = (a.x + b.x) / 2; pz = (a.z + b.z) / 2; n = 1; } return { nx, nz, d, px: px / n, pz: pz / n };
}
const rel = c => c.he !== undefined;   // mobil lalu lintas jalan di rel, yang lain bebas
function geser(c, x, z) { c.x += x; c.z += z; if (rel(c)) { c.kx += x; c.kz += z; } }
function lepasin(c) { if (c.lepas > 0) return; c.ox = Math.sin(c.h) * c.sp; c.oz = Math.cos(c.h) * c.sp; c.ow = 0; c.sp = 0; c.lepas = 1.5; }
function impuls(c, jx, jz, px, pz) {
  const U = ukur(c), im = 1 / U[2], rx = px - c.x, rz = pz - c.z, w = clamp((rz * jx - rx * jz) * 3 / (U[2] * (U[0] * U[0] + U[1] * U[1])) * .55, -2.6, 2.6);
  if (rel(c)) { lepasin(c); c.ox += jx * im; c.oz += jz * im; c.ow = clamp((c.ow || 0) + w, -3.4, 3.4); } else { c.vx += jx * im; c.vz += jz * im; c.w = clamp((c.w || 0) + w, -3, 3); }
}
const laju = c => rel(c) ? c.lepas > 0 ? [c.ox, c.oz] : [Math.sin(c.h) * c.sp, Math.cos(c.h) * c.sp] : [c.vx, c.vz];
let bekas = 0;
function tabrakan(dt) {
  bekas = Math.max(0, bekas - dt); const L = [bus, ...cops, ...lawan(), ...buron.mobil(), ...mudik.mobil(), ...tol.mobil()]; if (!arena.aktif) for (const c of traffic) if (!c.off && Math.abs(c.x - bus.x) < 130 && Math.abs(c.z - bus.z) < 130) L.push(c);
  const PS = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const dx = L[i].x - L[j].x, dz = L[i].z - L[j].z; if (dx * dx + dz * dz < 81) PS.push([L[i], L[j]]); }   // yang jauhan nggak usah dicek
  for (let it = 0; it < 6; it++) for (const [a, b] of PS) {
    const k = sat(a, b); if (!k) continue; const ra = rel(a), rb = rel(b), dua = ra && rb && !(a.lepas > 0) && !(b.lepas > 0), ma = 1 / ukur(a)[2], mb = 1 / ukur(b)[2], q = it === 5 && a === bus ? 0 : ma / (ma + mb), d = k.d + .01;
    geser(a, k.nx * d * q, k.nz * d * q); geser(b, -k.nx * d * (1 - q), -k.nz * d * (1 - q)); if (it || dua) continue;
    const va = laju(a), vb = laju(b), v = -((va[0] - vb[0]) * k.nx + (va[1] - vb[1]) * k.nz); if (v <= 0) continue;
    const J = v * (v > 3 ? 1.32 : 1) / (ma + mb), tx = -k.nz, tz = k.nx, vt = (va[0] - vb[0]) * tx + (va[1] - vb[1]) * tz, F = clamp(-vt * .25 / (ma + mb), -J * .3, J * .3);
    if (v < 1.1 && (ra || rb)) { const c = ra ? a : b, o = ra ? b : a; if (!(c.lepas > 0)) { c.sp = Math.min(c.sp, .5); if (!rel(o)) { const s = ra ? -1 : 1; o.vx += k.nx * v * s; o.vz += k.nz * v * s; } continue; } }
    impuls(a, k.nx * J + tx * F, k.nz * J + tz * F, k.px, k.pz); impuls(b, -k.nx * J - tx * F, -k.nz * J - tz * F, k.px, k.pz);
    if (v > 3.4) { const mm = c => c === bus ? null : (rivals.find(o => o.c === c) || {}).m || c.mesh; penyokLain(mm(a), k.px, k.pz, k.nx, k.nz, v); penyokLain(mm(b), k.px, k.pz, -k.nx, -k.nz, v); }
    if (v > 2.6 && Math.hypot(k.px - bus.x, k.pz - bus.z) < 60) { for (let n = 0; n < Math.min(6, v); n++) percik(k.px, .5 + rnd(.5), k.pz); if (a !== bus) snd.crash(v * .4); }
    if (a === bus) { const sal = -(va[0] * k.nx + va[1] * k.nz); penyok(k.px, k.pz, k.nx, k.nz, v); smash(v, b.rival ? .4 : b.chase ? .7 : 1); if (b.buron) misi.senggol(v); else if (b.mb) acara.sentuh(b.mb, v); else if (b.moto && traffic.includes(b)) { if (v > 2.1 && !jatoh.ada(b)) jatoh.kena(b, v, sal > 1.2, -k.nx, -k.nz); } else if (v > 3 && sal > 2.5) crime('nabrak', b.blok ? .3 : b.cop || b.chase ? 1.2 : .6, b.cop || b.chase ? 'Nabrak mobil polisi' : 'Nabrak kendaraan'); if (rb && v > 3) b.stun = Math.max(b.stun, 1.6); if (b.chase && v > 5.5 && sal > 4) { b.stun = 2.6; ui.pop('Polisi oleng!'); } }
    if (b.moto && v > 3.5 && !jatoh.ada(b)) b.jatuh = 2.2; if (a.moto && v > 3.5) a.jatuh = 2.2;
  }
  hitWalls(bus); for (const c of L) { if (c !== bus) hitWalls2(c); benda(c); }
  // kejepit di tembok: rapihin posisinya bolak-balik sampai nggak ada yang numpuk
  for (let z = 0; z < 5; z++) { let ada = 0; for (const [a, b] of PS) { const k = sat(a, b); if (!k || k.d < .015) continue; ada = 1; const ma = 1 / ukur(a)[2], mb = 1 / ukur(b)[2], q = ma / (ma + mb); geser(a, k.nx * k.d * q, k.nz * k.d * q); geser(b, -k.nx * k.d * (1 - q), -k.nz * k.d * (1 - q)); } if (!ada) break; for (const c of L) hitWalls2(c); } for (const c of L) if (c.mesh && !c.ang) { c.mesh.position.x = c.x; c.mesh.position.z = c.z; } for (const o of rivals) { o.m.position.x = o.c.x; o.m.position.z = o.c.z; } for (const c of L) if (c.ang) { c.mesh.position.x = c.x; c.mesh.position.z = c.z; }
}
const _hw = {}; function hitWalls2(c) { if (rel(c) && !(c.lepas > 0) && Math.abs(c.kx) + Math.abs(c.kz) < .4) return; Object.assign(_hw, { x: c.x, z: c.z, h: c.h, vx: 0, vz: 0, si: c.si, tol: c.tol }); hitWalls(_hw); geser(c, _hw.x - c.x, _hw.z - c.z); }

// ---- benda diam: tiang, pohon, gerobak, papan, orang jualan ----
const TIANG = new Map(), sel = (x, z) => Math.floor(x / 12) * 1000 + Math.floor(z / 12);
const tiang = (x, z, r = .16, o = {}) => { const t = { x, z, r, ...o }, k = sel(x, z); TIANG.has(k) ? TIANG.get(k).push(t) : TIANG.set(k, [t]); return t; };
function benda(c) {
  if (arena.aktif || c.tol || rel(c) && !(c.lepas > 0)) return; const U = ukur(c);
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const t of TIANG.get(sel(c.x + i * 12, c.z + j * 12)) || []) {
    if (t.off) continue; const dx = t.x - c.x, dz = t.z - c.z; if (Math.abs(dx) > 4 || Math.abs(dz) > 4) continue; const s = Math.sin(c.h), k = Math.cos(c.h), al = dx * s + dz * k, la = dx * k - dz * s, ca = clamp(al, -U[0], U[0]), cl = clamp(la, -U[1], U[1]); let ea = al - ca, el = la - cl, d = Math.hypot(ea, el), over = t.r - d; if (over <= 0) continue;
    if (d < .001) { const ka = U[0] - Math.abs(al), kl = U[1] - Math.abs(la); if (kl < ka) { el = Math.sign(la) || 1; ea = 0; over = kl + t.r; } else { ea = Math.sign(al) || 1; el = 0; over = ka + t.r; } d = 1; }
    ea /= d; el /= d; const nx = -(ea * s + el * k), nz = -(ea * k - el * s); geser(c, nx * over, nz * over); if (!rel(c) && t.r < .7 && Math.abs(ea) > .8 && Math.abs(c.f || 0) < 3.5 && (c !== bus || inp.u || inp.d)) { const q = -(Math.sign(la) || 1) * .016; geser(c, k * q, -s * q); } const [vx, vz] = laju(c), v = -(vx * nx + vz * nz); if (v <= 0) continue; if (rel(c)) { c.ox += nx * v * 1.2; c.oz += nz * v * 1.2; continue; }
    const J = v * 1.18; c.vx += nx * J; c.vz += nz * J; c.w = clamp((c.w || 0) + (ca * el - cl * ea) * -v * .22, -2.4, 2.4); if (c === bus) { penyok(t.x, t.z, nx, nz, v); smash(v); if (v > 2) for (let n = 0; n < 4; n++) percik(t.x, .6, t.z); if (v > 6 && t.orang) crime('orang', .8, 'Nyenggol pedagang'); }
  }
}
// ---- orang nggak nembus bodi: muter lewat ujung angkot ----
function jalanKe(x, z, tx, tz) {   // titik antara biar orang ngiterin angkot, bukan nembus
  const s = Math.sin(bus.h), k = Math.cos(bus.h), W = 1.28, L = 2.65, f = (a, b) => { const dx = a - bus.x, dz = b - bus.z; return [dx * s + dz * k, dx * k - dz * s]; }, [al, la] = f(x, z), [bl, ba] = f(tx, tz), g = (a, b) => [bus.x + s * a + k * b, bus.z + k * a - s * b];
  if (Math.abs(al) > 8 || Math.abs(la) > 7 || la * ba > 0 && Math.abs(la) > .9 && Math.abs(ba) > .9) return [tx, tz]; let hit = 0; for (let t = 0; t <= 1; t += .1) if (Math.abs(lerp(al, bl, t)) < L - .2 && Math.abs(lerp(la, ba, t)) < W - .12) hit = 1; if (!hit) return [tx, tz];
  const e = (al + bl > 0 ? 1 : -1) * L; if (Math.abs(al) < L - .3) return g(e * 1.04, (la < 0 ? -1 : 1) * Math.max(W + .1, Math.abs(la))); return g(e * 1.04, (ba < 0 ? -1 : 1) * (W + .1));
}
function dorong(p, r = .3) {   // dorong orang keluar dari bodi kendaraan
  for (const c of [bus, ...cops, ...lawan(), ...traffic]) { if (c.off || c.tol) continue; const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 12) continue; const U = ukur(c), s = Math.sin(c.h), k = Math.cos(c.h), al = dx * s + dz * k, la = dx * k - dz * s, oa = U[0] + r - Math.abs(al), ol = U[1] + r - Math.abs(la); if (oa <= 0 || ol <= 0) continue; if (ol < oa) { const d = ol * (la < 0 ? -1 : 1); p.x += k * d; p.z -= s * d; } else { const d = oa * (al < 0 ? -1 : 1); p.x += s * d; p.z += k * d; } }
}
// ---- percikan api ----
const PCK = { n: 90, i: 0, d: [] };
function buatPercik(sc) { const g = new T.BufferGeometry(); PCK.p = new Float32Array(PCK.n * 6).fill(-50); g.setAttribute('position', new T.BufferAttribute(PCK.p, 3)); PCK.o = new T.LineSegments(g, new T.LineBasicMaterial({ color: new T.Color('#ffb04a').multiplyScalar(4), transparent: true, fog: false })); PCK.o.frustumCulled = false; PCK.o.userData.lurus = 1; sc.add(PCK.o); for (let i = 0; i < PCK.n; i++) PCK.d.push({ t: 0 }); }
function percik(x, y, z) { const d = PCK.d[PCK.i = (PCK.i + 1) % PCK.n]; if (!d) return; Object.assign(d, { x, y, z, vx: rnd(-5, 5) + bus.vx * .4, vy: rnd(1, 5), vz: rnd(-5, 5) + bus.vz * .4, t: rnd(.25, .6), ty: bus.tol ? bus.ty : 0 }); PCK.on = 1; }
function tikPercik(dt) { if (!PCK.on) return; let on = 0; PCK.d.forEach((d, i) => { const p = PCK.p, k = i * 6; if (d.t <= 0) { p[k + 1] = p[k + 4] = -50; return; } on = 1; d.t -= dt; d.vy -= 13 * dt; d.x += d.vx * dt; d.y = Math.max(.03, d.y + d.vy * dt); d.z += d.vz * dt; const F_ = lengkung.F(d.x, d.z), y_ = lengkung.H(d.x, d.z) + d.ty; p[k] = F_[0]; p[k + 1] = d.y + y_; p[k + 2] = F_[1]; p[k + 3] = F_[0] - d.vx * .035; p[k + 4] = d.y + y_ - d.vy * .035; p[k + 5] = F_[1] - d.vz * .035; }); PCK.o.geometry.attributes.position.needsUpdate = true; PCK.on = on; }
