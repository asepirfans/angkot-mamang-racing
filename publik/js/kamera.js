// ===== Pengaturan, sudut kamera, mode sinematik, mode foto, dan penyetel kelancaran =====
const KEYO = 'angkot-mamang-opsi';
const opsi = Object.assign({ cam: 0, obrol: 2, orang: 1, lagu: 'dj', yt: 'https://youtu.be/G-PG3R_HvxI', main: 1, autoLagu: 1, vMus: .6, vEfek: .8, vMesin: .55, grafik: 'auto' }, (() => { try { return JSON.parse(localStorage.getItem(KEYO)) || {}; } catch { return {}; } })());
const simpanOpsi = () => { try { localStorage.setItem(KEYO, JSON.stringify(opsi)); } catch { } };

// ---- kelancaran: tingkat grafis naik turun sendiri, targetnya 60 gambar per detik ----
const TINGKAT = matchMedia('(pointer:coarse)').matches ? [[1, 1.7], [2, 1.75], [2, 1.5], [2, 1.25], [2, 1.05], [3, 1.15], [3, .95], [4, .8]] : [[0, 1.5], [0, 1.15], [1, .9], [2, 1], [2, .82], [3, .75], [4, .62]], GRAFIK = { auto: 'Otomatis', mewah: 'Mewah', sedang: 'Sedang', ringan: 'Ringan' };
// opsi.dingin: kosong atau 2 = seimbang (bawaan di HP), 1 = super adem, 0 = tajam. Dua yang pertama mutunya dipatok, nggak pernah nyoba naik
const dingin = () => ponsel && !opsi.mulus && opsi.dingin !== 0;
const lancar = {
  lv: 1, w: [], t: 0, cap: 0, adem: 0, berat: 0, fps: 60,
  mulai() { const hp = matchMedia('(pointer:coarse)').matches; this.set({ mewah: 0, sedang: 2, ringan: ponsel ? 6 : 5 }[opsi.grafik] ?? (dingin() ? opsi.dingin === 1 ? 6 : 5 : hp ? 3 : 1)); this.cap = dingin() ? this.lv : hp ? 3 : 0; this.t = -1.6; this.w = []; this.uji = ponsel && !opsi.mulus && !dingin() && opsi.grafik === 'auto' ? 1 : 0; },   // uji: HP diajak lari bebas sebentar, terus dipilih mutu yang makan separuh tenaganya aja
  set(l) {
    this.lv = l = clamp(l, 0, TINGKAT.length - 1); const [k, r] = TINGKAT[l]; q = k; post.q = Math.min(3, k); ren.setPixelRatio(Math.min(devicePixelRatio, r)); const sh = world.sun && world.sun.shadow, sz = k < 2 ? 2048 : 1024; if (sh && sh.mapSize.x !== sz) { sh.mapSize.set(sz, sz); if (sh.map) { sh.map.dispose(); sh.map = null; } } if (world.sun) { ren.shadowMap.enabled = world.sun.castShadow = k < 4; } size();
  },
  jeda() { this.w = []; this.t = Math.min(this.t, -.4); this.berat = 0; },
  tik(ms) {
    if (window.lockQ || ms > 4000) return; if (ms > 260) { if (++this.berat > 4) { this.berat = 0; this.fps = Math.round(1000 / ms); if (opsi.grafik === 'auto' && this.lv < TINGKAT.length - 1) { this.set(this.lv + 2); this.cap = this.lv; } } return; } this.berat = 0; this.t += ms / 1000; if (this.t < 0) return; this.w.push(ms); if (this.t < .9) return; const hp = ponsel && !opsi.mulus, s = this.w.sort((a, b) => a - b), m = s[Math.floor(s.length * (hp ? .7 : .5))]; this.t = 0; this.w = []; this.fps = Math.round(1000 / m); if (opsi.grafik !== 'auto') return;
    if (hp && !dingin() && !this.uji && !this.lagi && this.lv > 2 && (this.lama = (this.lama || 0) + .9) > 40) { this.lagi = 1; this.uji = 1; this.t = -.3; return; }   // uji sekali lagi, siapa tau tadi HP-nya lagi sibuk muat
    if (this.uji) { const ak = TINGKAT.length - 1; const bt = 17.6; if (m > bt && this.lv < ak && this.uji < 3) { this.set(this.lv + (m > 34 ? 2 : 1)); this.uji = 2; } else if (m > bt && this.uji === 3) { this.set(this.lv + 1); this.uji = 0; } else if (m <= bt && this.uji !== 2 && this.lv > 3) { this.set(this.lv - 1); this.uji = 3; } else this.uji = 0; this.cap = this.lv; this.t = -.6; return; }
    if (m > (hp ? 38 : 20.5)) { this.adem = 0; if (this.lv < TINGKAT.length - 1) { this.cap = this.lv + 1; this.set(this.lv + (m > (hp ? 60 : 33) ? 2 : 1)); this.t = -.7; } } else if (m < (hp ? 35 : 17.6) && (this.adem += .9) > 14 && this.lv > this.cap) { this.adem = 0; this.set(this.lv - 1); this.t = -.7; }
  }
};
// waktu antar gambar dihaluskan: layar 60 Hz tetap berasa 60 Hz walau penghitung waktunya goyang
let dts = 1 / 60; const halusDt = raw => { raw = clamp(raw, .001, .1); dts = Math.abs(raw - dts) > .011 ? raw : dts + (raw - dts) * .16; return dts; };
// benda besar aja yang ikut kepantul di genangan
const cermin = r => r.traverse(o => { if (o.isLight || (o.isMesh && !o.isSkinnedMesh && !(o.userData.kecil) && (o.castShadow || o.material.emissiveMap || [world.mtn, world.mtn2, world.sky && world.sky.material].includes(o.material)))) o.layers.enable(1); });
const _fr = new T.Frustum(), _fm = new T.Matrix4(), _sp = new T.Sphere(new T.Vector3(), 3.4), siapFrustum = () => { if (lengkung.aktif()) return; _fm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_fm); }, kelihatan = (x, z, r = 3.4) => { const F = lengkung.F(x, z); _sp.center.set(F[0], 1 + lengkung.H(x, z), F[1]); _sp.radius = r; return _fr.intersectsSphere(_sp); };

// ---- sudut kamera ----
const VIEW = [['dekat', 'Dekat'], ['jauh', 'Jauh'], ['atas', 'Dari atas'], ['kap', 'Bemper'], ['dalam', 'Kursi sopir'], ['sinema', 'Sinematik']];
const orb = { y: 0, p: 0, t: 0, id: null }, kam = { d: 6.7, up: 0, ox: 0, oz: 0, shot: null, t: 0, last: '' };
// kamera biasa: jarak, tinggi, natap sejauh mana, setinggi apa. Agak tinggi biar mobil di depan nggak ketutup atap
const KM = { dekat: matchMedia('(pointer:coarse)').matches ? [6.2, 3.3, 9, .3] : [6.1, 3.15, 10, .9] };
const viewKini = () => VIEW[opsi.cam] ? VIEW[opsi.cam][0] : 'dekat';
function gantiView(i) { opsi.cam = (i === undefined ? opsi.cam + 1 : i) % VIEW.length; kam.shot = null; simpanOpsi(); ui.toast('Kamera: ' + VIEW[opsi.cam][1]); }
const _kv = new T.Vector3(), _kw = new T.Vector3(), tempelB = (x, y, z, o) => { const b = busMesh.userData.body; b.updateWorldMatrix(true, false); return b.localToWorld(o.set(x, y, z)); };
function kameraMain(dt) {
  const V = race && (race.tamat > 0 || race.R.arena && race.count > 3.5) ? 'sinema' : viewKini(), u = busMesh.userData, sp = clamp(Math.abs(bus.f) / 26, 0, 1), tall = cam.aspect < 1; u.drv.visible = V !== 'dalam' && !sendiri.turun(); if (u.kaca) u.kaca.visible = V !== 'dalam'; document.body.classList.toggle('sinema', V === 'sinema' && !ui.isOpen);
  camH += wrap(bus.h - camH) * (1 - Math.exp(-4.6 * dt)); if ((orb.t -= dt) < 0 && orb.id === null) { const k = Math.exp(-(Math.abs(bus.f) > 3 ? 2.6 : .4) * dt); orb.y *= k; orb.p *= k; }
  let fv = (tall ? 74 : 62) + sp * 14; cam.up.set(0, 1, 0);
  if (V === 'sinema') return sinema(dt);
  if (V === 'dalam') { tempelB(.46, 1.42, .37, _kv); tempelB(6, 1.12, .37, _kw); if (orb.y || orb.p) { const a = Math.atan2(_kw.x - _kv.x, _kw.z - _kv.z) - orb.y; _kw.set(_kv.x + Math.sin(a) * 5, _kv.y - .3 - orb.p * 3, _kv.z + Math.cos(a) * 5); } cam.position.copy(_kv); u.body.getWorldPosition(cv); cam.up.set(0, 1, 0).applyQuaternion(u.body.getWorldQuaternion(aq)); cam.lookAt(_kw); fv = tall ? 84 : 72; }
  else if (V === 'kap') { tempelB(2.3, .82, 0, _kv); tempelB(9, .72, 0, _kw); cam.position.copy(_kv); cam.lookAt(_kw); fv = (tall ? 84 : 72) + sp * 12; }
  else {
    const [D0, H0, L0, Y0] = { dekat: KM.dekat, jauh: [8.6, 4.1, 9, 1.1], atas: [11, 13.5, 7, .4] }[V], a = camH + orb.y, D = D0 + (tall ? 1.1 : 0), acc = clamp((bus.f - (kam.pf === undefined ? bus.f : kam.pf)) / Math.max(dt, .004), -14, 14); kam.pf = bus.f; kam.acc = lerp(kam.acc || 0, acc, 1 - Math.exp(-3 * dt)); kam.d = D + sp * 1 + kam.acc * .04;
    // ada kendaraan nempel di belakang? kamera naik, jadi nggak masuk ke dalam bodinya
    let up = 0; const bx = bus.x - Math.sin(a) * kam.d, bz = bus.z - Math.cos(a) * kam.d; if (V !== 'atas') for (const c of [...traffic, ...cops, ...lawan()]) { if (c.off) continue; const U = ukur(c), dx = bx - c.x, dz = bz - c.z, al = Math.abs(dx * Math.sin(c.h) + dz * Math.cos(c.h)), la = Math.abs(dx * Math.cos(c.h) - dz * Math.sin(c.h)); if (al < U[0] + 1.5 && la < U[1] + 1.1) up = Math.max(up, U[3] + 1.75 - H0); } kam.up += (up - kam.up) * (1 - Math.exp(-6 * dt));
    const H = H0 + sp * .1 + kam.up, cp = Math.cos(orb.p), sn = Math.sin(orb.p); _kv.set(bus.x - Math.sin(a) * kam.d * cp, H + sn * kam.d, bus.z - Math.cos(a) * kam.d * cp); if (_kv.y < .5) _kv.y = .5; const ox = _kv.x, oz = _kv.z; hitCam(_kv); const e = 1 - Math.exp(-9 * dt); kam.ox += (_kv.x - ox - kam.ox) * e; kam.oz += (_kv.z - oz - kam.oz) * e; cam.position.set(ox + kam.ox, _kv.y, oz + kam.oz);
    const lk = clamp(1 - Math.abs(orb.y) * .8, 0, 1) * L0; _kw.set(bus.x + Math.sin(bus.h) * lk, Y0 + kam.up * .3, bus.z + Math.cos(bus.h) * lk); if (shake > .01) { shake *= Math.exp(-7 * dt); cam.position.x += rnd(-shake, shake); cam.position.y += rnd(-shake, shake) * .6; } cam.lookAt(_kw);
  }
  setFov(lerp(cam.fov, fv, kam.last === V ? 1 - Math.exp(-6 * dt) : 1)); kam.last = V;
}
const setFov = f => { if (Math.abs(f - cam.fov) > .02) { cam.fov = f; cam.updateProjectionMatrix(); } };
// ---- sinematik: potong-potong sudut ala siaran balap ----
const SHOT = ['pinggir', 'roda', 'depan', 'heli', 'samping', 'pinggir', 'busur'];
function sinema(dt) {
  const k = kam, s = Math.sin(bus.h), c = Math.cos(bus.h); k.t -= dt; const jauh = k.shot === 'pinggir' && Math.hypot(k.x - bus.x, k.z - bus.z) > 48 && (bus.x - k.x) * s + (bus.z - k.z) * c > 0;
  if (!k.shot || k.t < 0 || jauh || kam.last !== 'sinema') {
    k.n = ((k.n === undefined ? -1 : k.n) + 1) % SHOT.length; k.shot = Math.abs(bus.f) < 4 && SHOT[k.n] === 'pinggir' ? 'busur' : SHOT[k.n]; k.t = rnd(4, 6.2); k.side = Math.random() < .5 ? 1 : -1; k.a = rnd(6.28); k.age = 0;
    if (k.shot === 'pinggir') { const d = 14 + Math.abs(bus.f) * 1.7; if (arena.aktif) { const p = arena.titik(bus.si + d / 2, k.side * (arena.W + 1.6)); k.x = p.x; k.z = p.z; } else { const a = JR.hadap(bus.x, bus.z, bus.h), q = JR.maju(a.he, a.s, d), p = JR.pos(q.h, q.s, k.side * 6.9); k.x = p.x; k.z = p.z; } k.y = pick([.55, 1.3, 2.6]); }
  }
  kam.last = 'sinema'; k.age += dt; const look = (x, y, z, X, Y, Z, f) => { _kv.set(x, y, z); if (k.shot !== 'heli') hitCam(_kv); cam.position.copy(_kv); if (shake > .01) { shake *= Math.exp(-7 * dt); cam.position.y += rnd(-shake, shake) * .5; } cam.lookAt(X, Y, Z); setFov(f); }, P = (a, l) => [bus.x + s * a + c * l, bus.z + c * a - s * l], tl = cam.aspect < 1 ? 1.45 : 1;
  if (k.shot === 'pinggir') { const d = Math.hypot(k.x - bus.x, k.z - bus.z); look(k.x, k.y, k.z, bus.x, 1.05, bus.z, clamp(Math.atan(3.6 / Math.max(d, 3)) * 115 * tl, 16, 72)); }
  else if (k.shot === 'roda') { const [x, z] = P(-3.4, k.side * 1.75), [X, Z] = P(6, k.side * .7); look(x, .5, z, X, .85, Z, 58 * Math.min(1.2, tl)); }
  else if (k.shot === 'depan') { const [x, z] = P(6.4 - k.age * .3, k.side * 1.9); look(x, 1.05 + k.age * .05, z, bus.x, 1.15, bus.z, 42 * tl); }
  else if (k.shot === 'heli') { const a = k.a + k.age * .14; look(bus.x + Math.sin(a) * 15, 13 - k.age * .5, bus.z + Math.cos(a) * 15, bus.x + s * 2, .5, bus.z + c * 2, 42 * tl); }
  else if (k.shot === 'samping') { const [x, z] = P(1.6 - k.age * .5, k.side * 5.4); look(x, .95, z, ...((q => [q[0], 1.1, q[1]])(P(.4, 0))), 40 * tl); }
  else { const a = camH + k.side * (.7 + k.age * .16); look(bus.x + Math.sin(a) * 6.6, 1.5, bus.z + Math.cos(a) * 6.6, bus.x, 1.1, bus.z, 44 * tl); }
}
// ---- mode foto: dunia berhenti, kamera bebas ----
let foto = null;
function mulaiFoto() {
  if (mode === 'title') return; if (rekam.on) return ui.toast('Lagi merekam. Berhentiin dulu.'); ui.close(); relax(); foto = { a: camH + 2.5, p: .16, d: cam.aspect < 1 ? 12 : 7.5, y: 1, f: 40, jam: null }; const jam = arena.aktif ? arena.jam : G.min / 60 % 24; ui.isOpen = true; busMesh.userData.drv.visible = true; if (busMesh.userData.kaca) busMesh.userData.kaca.visible = true; document.body.classList.remove('sinema'); document.body.classList.add('foto'); const m = $('#foto'); m.hidden = false;
  m.innerHTML = `<div class="panel"><label>Zoom<input type="range" id="fZ" min="14" max="80" value="40"></label><label>Jarak<input type="range" id="fD" min="25" max="260" value="${foto.d * 10}"></label><label>Tinggi<input type="range" id="fY" min="2" max="60" value="10"></label><label>Jam<input type="range" id="fJ" min="50" max="215" value="${Math.round(jam * 10)}"></label></div><p><button class="btn ghost" id="fH">Sembunyiin tombol</button><button class="btn ghost" id="fS">Simpan foto</button><button class="btn red" id="fX">Selesai</button></p>`;
  $('#fZ').oninput = e => foto.f = 94 - e.target.value; $('#fD').oninput = e => foto.d = e.target.value / 10; $('#fY').oninput = e => foto.y = e.target.value / 10; $('#fJ').oninput = e => foto.jam = e.target.value / 10; $('#fX').onclick = selesaiFoto; $('#fS').onclick = () => rekam.foto(); $('#fH').onclick = () => { document.body.classList.add('bersih'); ui.toast('Ketuk layar buat munculin tombol lagi'); };
}
function selesaiFoto() { if (!foto) return; foto = null; ui.isOpen = false; document.body.classList.remove('foto', 'bersih'); $('#foto').hidden = true; kam.last = ''; size(); }
function kameraFoto() { const f = foto, cp = Math.cos(f.p); _kv.set(bus.x + Math.sin(f.a) * f.d * cp, Math.max(.25, f.y + Math.sin(f.p) * f.d), bus.z + Math.cos(f.a) * f.d * cp); cam.up.set(0, 1, 0); cam.position.copy(_kv); cam.lookAt(bus.x, f.y, bus.z); setFov(f.f); }
// geser layar atau tahan mouse buat muter kamera
function bindKamera() {
  const c = $('#c'), P = new Map(); let pd = 0; c.addEventListener('pointerdown', e => { if (ui.garage || panggung.aktif || mode === 'title') return; document.body.classList.remove('bersih'); P.set(e.pointerId, [e.clientX, e.clientY]); orb.id = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch { } });
  c.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (P.size > 1 && foto) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) foto.d = clamp(foto.d * pd / d, 2.5, 26); pd = d; return; } if (foto) { foto.a -= dx * .006; foto.p = clamp(foto.p + dy * .005, -.5, 1.35); } else { orb.y = clamp(orb.y - dx * .006, -Math.PI, Math.PI); orb.p = clamp(orb.p + dy * .004, -.3, .95); orb.t = 1.8; } });
  const up = e => { P.delete(e.pointerId); pd = 0; if (orb.id === e.pointerId) orb.id = null; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', e => { if (foto) { foto.d = clamp(foto.d * (1 + Math.sign(e.deltaY) * .08), 2.5, 26); $('#fD').value = foto.d * 10; } }, { passive: true });
}
