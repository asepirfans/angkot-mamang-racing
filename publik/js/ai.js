// ===== Fisika mobil, lalu lintas, polisi, lawan balap =====
const newCar = o => Object.assign({ x: 0, z: 0, h: 0, vx: 0, vz: 0, f: 0, lat: 0, st: 0, stuck: 0, rev: 0 }, o);
// p: {max, acc, grip, brake}. steer +1 = kanan
function stepCar(c, dt, thr, steer, hand, p, diam) {
  const s = Math.sin(c.h), k = Math.cos(c.h); let f = c.vx * s + c.vz * k, l = c.vx * -k + c.vz * s;
  if (thr > 0) f += (f < -.5 ? p.brake : f < p.max ? p.acc * (1.08 - Math.max(0, f) / p.max) : 0) * thr * dt; else if (thr < 0) f += (f > .5 ? p.brake : p.acc * .7) * thr * dt * (f < -5 ? 0 : 1); else f -= Math.sign(f) * Math.min(Math.abs(f), 2.4 * dt);
  if (f > p.max) f = lerp(f, p.max, Math.min(1, dt * 1.6)); if (hand) f -= Math.sign(f) * Math.min(Math.abs(f), 9 * dt);
  c.st = lerp(c.st, steer, Math.min(1, dt * (Math.abs(steer) > Math.abs(c.st) ? 6.5 : 9))); const dh = -c.st * 2.35 * clamp(f / 6.5, -1, 1) / (1 + Math.abs(f) / 42) * (hand ? 1.35 : 1) * dt; c.h += dh;
  // muternya di as roda belakang: moncong yang belok duluan, buntut ngikut. Bukan geser ke samping
  if (!hand && !diam) { const a = 1.25 * clamp(1 - Math.abs(c.lat || 0) / 4, 0, 1) * dh; c.x += Math.cos(c.h) * a; c.z -= Math.sin(c.h) * a; }
  l *= Math.exp(-(hand ? 1.7 : p.grip) * dt); const s2 = Math.sin(c.h), k2 = Math.cos(c.h);
  // arah baru, sisa slip lateral dari arah lama
  const gr = hand ? 1.2 : p.grip * 2.4, vx = s * f - k * l, vz = k * f + s * l, nf = vx * s2 + vz * k2, nl = (-vx * k2 + vz * s2) * Math.exp(-gr * dt); f = Math.sign(f || 1) * Math.hypot(nf, nl * .25) * (Math.abs(nf) > .01 ? 1 : 0) || nf;
  c.vx = s2 * f - k2 * nl; c.vz = k2 * f + s2 * nl; c.f = f; c.lat = nl; if (c.w) { c.h += c.w * dt; c.w *= Math.exp(-3.6 * dt); if (Math.abs(c.w) < .02) c.w = 0; } if (diam) return 0; c.x += c.vx * dt; c.z += c.vz * dt; return hitWalls(c);
}
function hitWalls(c) {   // yang di jalan nggak boleh lewat garis depan bangunan: 8 m dari tengah jalan
  if (arena.aktif) return arena.dinding(c); if (c.tol) return tol.dinding(c);
  let hit = 0; const s = Math.sin(c.h), k = Math.cos(c.h), r = 8.05;
  const push = (nx, nz, d) => { c.x += nx * d; c.z += nz * d; const v = c.vx * nx + c.vz * nz; if (v < 0) { hit = Math.max(hit, -v); c.vx -= nx * v * 1.35; c.vz -= nz * v * 1.35; } };
  for (const o of [1.15, -1.15]) {
    const x = c.x + s * o, z = c.z + k * o, q = JR.dekat(x, z); if (q.d <= r) continue; const E = JR.E[q.e], n = q.s < .05 ? JR.N[E.a] : q.s > E.L - .05 ? JR.N[E.b] : null;
    if (n && n.ujung) { const m = q.s < .05 ? -1 : 1, ax = q.tx * m, az = q.tz * m, al = (x - q.x) * ax + (z - q.z) * az, la = (x - q.x) * az - (z - q.z) * ax; if (al > 11) push(-ax, -az, al - 11); const rs = r + q.w - 6; if (Math.abs(la) > rs) { const t = Math.sign(la); push(-az * t, ax * t, Math.abs(la) - rs); } continue; }
    push((q.x - x) / q.da, (q.z - z) / q.da, q.d - r);
  }
  return hit;
}

// ---- lalu lintas biasa: jalan di rel jalur kiri ----
const traffic = [];
// c.he = arah ruas sekarang, c.turn = arah berikutnya kalau lagi di simpang, c.t = 0..1 di jalurnya
function railPath(c) { const l = JR.jalurnya(c.he, c); c.J = c.turn === undefined ? JR.lajur(c.he, l) : JR.belok(c.he, c.turn, l, JR.jalurnya(c.turn, c)); c.len = Math.max(.5, c.J.len); }
const railLanjut = (c, mau) => { if (c.turn === undefined) c.turn = mau !== undefined && mau !== null ? mau : JR.acak(c.he, 2, c.mw); else { c.he = c.turn; c.turn = undefined; } railPath(c); };
// dekat = jarak minimum: mobil ditaruh di sekitar pemain, tapi nggak nongol di depan mata
function railPlace(c, far, dekat) {
  const lama = [c.he, c.t, c.turn, c.kx, c.kz, c.kh]; let dapat = !dekat;
  for (let q = 0; q < (dekat ? 110 : 40); q++) {
    const e = pick(dekat ? JR.sekitar() : JR.jalan); if (c.mw && e.w < c.mw && q < 90) continue; c.he = e.i * 2 + (Math.random() < .5 ? 1 : 0); c.t = rnd(.06, .86); c.turn = undefined; if (dekat) { const p = JR.titik(e.i, c.he & 1 ? e.L * (1 - c.t) : e.L * c.t); if (Math.abs(p.x - far.x) > 170 || Math.abs(p.z - far.z) > 170) continue; } railPath(c); c.kx = c.kz = c.kh = 0; railPos(c); if (!far) break; const dx = c.x - far.x, dz = c.z - far.z, d = Math.hypot(dx, dz), mn = !dekat ? 70 : dekat < 40 ? dekat : (dx * Math.sin(camH) + dz * Math.cos(camH)) / (d || 1) > .35 ? 122 : dekat;
    if (d > mn && (!dekat || d < 168) && traffic.every(o => o === c || o.off || Math.hypot(o.x - c.x, o.z - c.z) > 11)) { dapat = true; break; }
  }
  if (!dapat && lama[0] !== undefined && JR.E[lama[0] >> 1]) { [c.he, c.t, c.turn, c.kx, c.kz, c.kh] = lama; railPath(c); railPos(c); return; }   // nggak ada tempat kosong: tetap di tempat lama
  c.sp = dekat ? c.cr * .7 : 0; c.kx = c.kz = c.kh = c.stun = c.wait = c.lepas = c.geser = c.jatuh = c.rebah = c.gv = c.keluar = c.mdr = 0; c.salip = null; c.jauh = 0; c.mauK = null; railPos(c);
}
const ramein = () => { for (const c of traffic) if (!c.cop && !c.off) { bebasin(c); railPlace(c, bus, 16); } };
function railPos(c) { const P = c.J.P, n = c.J.n, u = clamp(c.t, 0, 1) * (n - 1), i = Math.min(n - 2, Math.floor(u)), f = u - i, a = i * 3, b = a + 3; c.rx = lerp(P[a], P[b], f); c.rz = lerp(P[a + 1], P[b + 1], f); c.rh = P[a + 2] + wrap(P[b + 2] - P[a + 2]) * f; const gs = (c.geser || 0) * (JR.E[c.he >> 1].w < 6 ? 3.5 : 4.7); c.x = c.rx + (c.kx || 0) - Math.cos(c.rh) * gs; c.z = c.rz + (c.kz || 0) + Math.sin(c.rh) * gs; c.h = c.rh + (c.kh || 0); }
function spawnTraffic(scene, mix) {
  for (const k in SIMPANG) delete SIMPANG[k]; bus.nk = null; for (const c of traffic) trash(c.mesh); traffic.length = 0; let na = 0; for (const type of mix) { const ang = type === 'angkot' ? bikinSaingan(na++) : null, c = newCar({ type, ang, cop: type === 'polisi', moto: type === 'motor', pelan: type === 'delman' || type === 'becak' ? 1 : 0, mw: type === 'bus' ? 5.8 : type === 'truk' || type === 'elf' ? 5 : 0, cr: type === 'delman' ? 2.7 : type === 'becak' ? 2.2 : MAP.kind === 'kota' ? rnd(7, 10.5) : rnd(5.5, 8.5), mesh: ang ? makeAngkot(ang.cfg, pick(['otoy', 'udin', null]), -1) : makeCar(type, pick(['#8c1f22', '#d9dadb', '#6d757a', '#1d2126', '#2c4a3c', '#b9671e', '#aeb4b8', '#27457c', '#3b3f45'])) }); railPlace(c, { x: 999, z: 999 }); traffic.push(c); scene.add(c.mesh); }
}
// simpang: yang jalurnya nggak bentrok boleh jalan bareng (lurus lawan lurus, sama-sama belok kiri)
const SIMPANG = {};
const bebasin = c => { const L = c.nk && SIMPANG[c.nk]; if (L) { const i = L.indexOf(c); if (i >= 0) L.splice(i, 1); } c.nk = null; };
const bentrok = (a, ma, b, mb) => JR.bentrok(a, ma, b, mb);
function bolehSimpang(k, c, d, m) { const L = SIMPANG[k] || (SIMPANG[k] = []); for (let i = L.length - 1; i >= 0; i--) if (L[i].off || L[i].nk !== k) L.splice(i, 1); return !L.some(o => o !== c && bentrok(d, m, o.nd, o.nm)); }
function pesan(k, c, d, m) { if (!bolehSimpang(k, c, d, m)) return false; bebasin(c); SIMPANG[k].push(c); c.nk = k; c.nd = d; c.nm = m; return true; }
function lega(m, c, all) { const P = JR.lajur(m).P, x = P[3], z = P[4]; return all.every(o => o === c || o.off || Math.abs(o.x - x) > 5.2 || Math.abs(o.z - z) > 5.2 || Math.hypot(o.vx || 0, o.vz || 0) > 1.6); }   // jalan keluarnya kosong nggak
function tickTraffic(dt, bus, others) {
  const all = [bus, ...others, ...traffic];
  for (const c of traffic) {
    if (c.off) { c.mesh.visible = false; bebasin(c); continue; }
    // jalanan tetap rame: yang ketinggalan jauh muncul lagi di sekitar pemain
    if (!c.cop && mode !== 'title' && heat < 1 && Math.hypot(c.x - bus.x, c.z - bus.z) > 178) { if ((c.jauh = (c.jauh || 0) + dt) > .8) { bebasin(c); railPlace(c, bus, 62); if (c.ang) c.load = Math.floor(rnd(6)); } } else c.jauh = 0;
    const U = ukur(c), sx = Math.sin(c.h), sz = Math.cos(c.h), lurus = c.turn === undefined; let want = c.cr * cuaca.santai(c), halang = null, dep = 99;
    if (c.lepas > 0) {   // habis ditabrak: meluncur bebas dulu, baru balik ke jalurnya
      c.lepas -= dt; const v = Math.hypot(c.ox, c.oz), n = Math.max(0, v - 10 * dt) / (v || 1); c.ox *= n; c.oz *= n; c.kx += c.ox * dt; c.kz += c.oz * dt; c.kh = (c.kh || 0) + c.ow * dt; c.ow *= Math.exp(-2.8 * dt); if (c.lepas <= 0) { if (v > .6) c.lepas = .1; else { c.kh = wrap(c.kh); c.stun = Math.max(c.stun, .8); c.ox = c.oz = c.ow = 0; } }
    } else {
      for (const o of all) {
        if (o === c || o.off || o.tol) continue; const dx = o.x - c.x, dz = o.z - c.z; if (dx * dx + dz * dz > 330) continue; const al = dx * sx + dz * sz; if (al < 0) continue; const V = ukur(o), cr = Math.abs(Math.sin(o.h - c.h)), cs = Math.abs(Math.cos(o.h - c.h)), la = Math.abs(dx * sz - dz * sx); if (la > U[1] + V[0] * cr + V[1] * cs + .22) continue; const g = al - U[0] - V[0] * cs - V[1] * cr; if (g > 12) continue; if (g < dep) { dep = g; halang = o; } want = Math.min(want, g < 1 ? 0 : (g - 1) * 1.5);
      }
      if (lurus) {
        const nd = JR.ke(c.he), left = (1 - c.t) * c.len; if (left < 14 && lights.green(nd, c.he) < 2) want = Math.min(want, left < 1.5 ? 0 : left * .8);
        if (c.nk && c.t * c.len > 4 && left > 12) bebasin(c); if (left < 11) { const k = 's' + nd; if (c.nk !== k) { if (c.mauK !== k + c.he) { c.mau = JR.acak(c.he, 2, c.mw); c.mauK = k + c.he; } if (!(left < 8 && lega(c.mau, c, all) && pesan(k, c, c.he, c.mau))) want = Math.min(want, left < 1.2 ? 0 : left * .8); } } else { const P = c.J.P, a = Math.min(c.J.n - 1, Math.floor(c.t * (c.J.n - 1)) + 4), b = Math.abs(wrap(P[a * 3 + 2] - c.rh)); if (b > .12) want = Math.min(want, Math.max(4.5, 9.5 - b * 6)); }
        // kelamaan ketahan? nyalip lewat jalur kanan kalau kosong, bukan nembus
        c.sab = halang && halang.pelan ? (c.sab || 0) + dt : 0; if ((c.wait > 3.2 || c.sab > 1.6 && !c.pelan) && halang && !halang.orangNyebrang && !c.salip && !(JR.E[c.he >> 1].w > 8 && c.jl < 3) && c.t < .72 && (halang.pelan || Math.abs(halang === bus ? bus.f : halang.sp || 0) < 1.2) && all.every(o => { if (o === c || o === halang || o.off) return true; const ex = o.x - c.x, ez = o.z - c.z, al = ex * sx + ez * sz, la = -(ex * sz - ez * sx); return al < -6 || al > 34 || la < 2 || la > 8; })) { c.salip = halang; c.wait = 0; c.keluar = c.mdr = 0; }
      }
    }
    if (c.salip) { const o = c.salip, al = (o.x - c.x) * sx + (o.z - c.z) * sz; if (al < -6.5 || !lurus || c.t > .86 || (c.salipT = (c.salipT || 0) + dt) > 9) { c.salip = null; c.salipT = 0; } }
    const tem = c.ang && !(c.lepas > 0) && saingan(c, dt); if (tem) want = 0; if (c.stun > 0) { c.stun -= dt; want = 0; } if (c.jatuh > 0) { c.jatuh -= dt; want = 0; }
    c.wait = tem || c.lepas > 0 ? 0 : c.sp < .4 && c.stun <= 0 ? c.wait + dt : 0; if (c.salip && c.wait > 5) { c.salip = null; c.salipT = 0; } if (c.wait > 13 && Math.hypot(c.x - cam.position.x, c.z - cam.position.z) > 55 || c.wait > 17 && !kelihatan(c.x, c.z, 5) || c.wait > 34 && !(bus.tol || Math.abs(bus.f) < .4 && Math.hypot(c.x - bus.x, c.z - bus.z) < 9 && halang === bus) || c.wait > 46 && !bus.tol) { bebasin(c); railPlace(c, bus); continue; }
    // nyalip: kalau mepet mundur dulu, terus belok keluar. Badannya cuma pindah ke samping kalau rodanya jalan, kayak setir beneran
    const gs = JR.E[c.he >> 1].w < 6 ? 3.5 : 4.7, au = c.salip ? 1 : 0; if (c.salip && !(c.stun > 0) && !(c.lepas > 0) && !(c.jatuh > 0)) { if (!c.keluar && dep < 3.4 && halang === c.salip && c.mdr < 2.6 && c.t * c.len > 3 && all.every(o => { if (o === c || o.off || o.tol) return true; const ex = o.x - c.x, ez = o.z - c.z, al = ex * sx + ez * sz; return al > 0 || al < -8 || Math.abs(ex * sz - ez * sx) > 2.2; })) { want = -1.5; c.mdr += dt; } else { c.keluar = 1; if ((c.geser || 0) < .55 && dep > .45) want = Math.max(want, 2.2); } } else if (!c.salip) c.keluar = c.mdr = 0;
    c.sp = c.lepas > 0 ? 0 : Math.max(want < 0 ? -1.5 : 0, c.sp + clamp(want - c.sp, -14 * dt, 4.5 * dt)); c.t = Math.max(0, c.t + c.sp * dt / c.len);
    { const sisa = au - (c.geser || 0), v = Math.max(0, c.sp), mk = c.keluar || !au ? v * .5 / gs : 0, ak = (.35 + v * .55) / gs, vt = Math.sign(sisa) * Math.min(mk, Math.sqrt(2 * ak * Math.abs(sisa)) * .8, Math.abs(sisa) / Math.max(dt, .004)); c.gv = v < .15 ? 0 : (c.gv || 0) + clamp(vt - (c.gv || 0), -ak * dt * 1.6, ak * dt * 1.6); c.geser = clamp((c.geser || 0) + c.gv * dt, 0, 1); if (!au && c.geser < .004) c.geser = c.gv = 0; }
    if (!(c.lepas > 0) && (c.kx || c.kz || c.kh)) { const hx = Math.sin(c.rh), hz = Math.cos(c.rh); if (lurus) { const al = c.kx * hx + c.kz * hz, nt = clamp(c.t + al / c.len, .001, .985), mv = (nt - c.t) * c.len; c.t = nt; c.kx -= hx * mv; c.kz -= hz * mv; } const q = Math.exp(-.42 * c.sp * dt); c.kx *= q; c.kz *= q; c.kh = (c.kh || 0) * Math.exp(-.8 * c.sp * dt); if (Math.abs(c.kx) + Math.abs(c.kz) + Math.abs(c.kh) < .01) c.kx = c.kz = c.kh = 0; }
    if (c.t >= 1) { const l0 = c.len, ss = (c.t - 1) * l0; railLanjut(c, c.mauK === 's' + JR.ke(c.he) + c.he ? c.mau : null); if (c.turn !== undefined) c.mauK = null; c.t = Math.min(.9, ss / c.len); }
    railPos(c); if (!(c.lepas > 0) && c.sp > .2 && (c.kx || c.kz || c.geser)) { const g = Math.atan((c.gv || 0) * gs / Math.max(.4, c.sp)); c.h += clamp(-Math.atan(clamp(((c.kx * Math.cos(c.rh) - c.kz * Math.sin(c.rh)) * .42), -.7, .7)) - clamp(g, -.5, .5), -.6, .6); } c.vx = Math.sin(c.h) * c.sp; c.vz = Math.cos(c.h) * c.sp;
    const near = Math.hypot(c.x - bus.x, c.z - bus.z) < (post.q < 2 ? 130 : 95); c.mesh.visible = near && (Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < 26 || kelihatan(c.x, c.z, 7)); if (!c.mesh.visible) continue; c.rebah = lerp(c.rebah || 0, c.jatuh > .5 ? 1.36 * (c.sisiJ || 1) : 0, Math.min(1, dt * 6)); c.mesh.position.set(c.x, 0, c.z); c.mesh.rotation.set(0, c.h, c.rebah);
    if (c.mesh.userData.bar) blink(c, false); if (c.ang) { const dh = wrap(c.h - (c.ph0 === undefined ? c.h : c.ph0)) / Math.max(dt, .008); c.ph0 = c.h; c.f = c.sp; c.st = lerp(c.st, clamp(-dh * .7, -1, 1), Math.min(1, dt * 6)); poseBus(c.mesh, c, dt); } else poseCar(c, dt, near);
  }
}
let blinkT = 0; const blink = (c, on) => c.mesh.userData.bar.forEach((l, i) => l.material.color.set(on ? ((Math.floor(blinkT * 6) + i) % 2 ? (i ? '#2a6bff' : '#ff2222') : '#222') : i ? '#24407c' : '#7c2424'));

// ---- mobil bebas: dipake polisi & lawan balap ----
function driveTo(c, tx, tz, max, p, dt) {
  const want = Math.atan2(tx - c.x, tz - c.z), d = wrap(want - c.h), ad = Math.abs(d), v = max * (1 - Math.min(.72, ad * .62)); let thr = c.f < v ? 1 : c.f > v + 2 ? -.8 : 0, st = clamp(-d * 2.4, -1, 1);
  if (c.rev > 0) { c.rev -= dt; thr = -1; st = -st; } else if (Math.abs(c.f) < 1.2) { if ((c.stuck += dt) > 1.3) { c.stuck = 0; c.rev = .9; } } else c.stuck = 0;
  return stepCar(c, dt, thr, st, false, { ...p, max: Math.max(max, 1) });
}
const cops = [];
function spawnCop(scene, bus) {
  const src = traffic.filter(c => c.cop && !c.off).sort((a, b) => Math.hypot(a.x - bus.x, a.z - bus.z) - Math.hypot(b.x - bus.x, b.z - bus.z))[0]; let x, z, h = 0;
  if (src && Math.hypot(src.x - bus.x, src.z - bus.z) < 130) { x = src.x; z = src.z; h = src.h; src.off = 1; } else { const o = []; for (const n of JR.N) { if (n.ujung) continue; const d = Math.hypot(n.x - bus.x, n.z - bus.z); if (d > 55 && d < 130) o.push(n); } const q = o.length ? pick(o) : JR.simpang(bus.x + Math.sin(bus.h) * -80, bus.z - Math.cos(bus.h) * 80)[0]; x = q.x; z = q.z; h = Math.atan2(bus.x - x, bus.z - z); }
  const c = newCar({ x, z, h, mesh: makeCar('polisi'), chase: 1 }); cops.push(c); scene.add(c.mesh); return c;
}
function clearCops() { for (const c of cops) trash(c.mesh); cops.length = 0; for (const c of traffic) if (c.off && c.cop) { c.off = 0; } }

function tickCops(dt, bus, max) {
  for (const c of cops) {
    if (c.stun > 0) { c.stun -= dt; c.vx *= .9; c.vz *= .9; c.f *= .9; c.mesh.rotation.y = c.h + Math.sin(c.stun * 14) * .05; blink(c, true); if (c.stun <= 0) c.kena = 0; continue; }
    const d = tol.jarak(c), [tx, tz, e, mid] = tol.kejar(c, bus) || navStep(c.x, c.z, bus.x + bus.vx * .35, bus.z + bus.vz * .35); c.near = mid ? e : 99;
    driveTo(c, tx, tz, d < 7 ? Math.max(6, Math.min(max * 1.03, Math.abs(bus.f) + 3)) : c.near < 24 ? 8.2 : c.tol ? Math.max(max * 1.2, perf().max * 1.2 * clamp(1.03 - lamaKejar * .004, .78, 1.03)) : max, { acc: 11, grip: 7, brake: 20 }, dt); c.mesh.position.set(c.x, 0, c.z); c.mesh.rotation.y = c.h; blink(c, true); poseCar(c, dt);
  }
}
