// ===== Roda: ban bertekstur (huruf, kembangan, debu), velg pilihan, putaran + selip, bekas ban di aspal =====
const VELG = [
  { id: 'bintang', n: 'Bintang', p: 0 }, { id: 'kaleng', n: 'Kaleng', p: 0 }, { id: 'jari', n: 'Jari enam', p: 90000 }, { id: 'jala', n: 'Jala', p: 150000 },
  { id: 'kipas', n: 'Kipas', p: 180000 }, { id: 'celong', n: 'Celong', p: 220000 }, { id: 'segitiga', n: 'Segitiga', p: 260000 }
];
const BANM = [], banCache = {}, burCache = {};
// u = keliling ban, v = potongan ban dari bibir dalam ke bibir luar. Jadi hurufnya otomatis melengkung ngikutin ban
function banMat(col = '#ece7d8', gaya = 'huruf', lite) {
  const key = [col, gaya, lite].join(); if (banCache[key]) return banCache[key];
  const k = lite ? .5 : 1, t = textTex(2048 * k, 512 * k, x => {
    x.scale(k, k); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; x.fillStyle = '#1b1c1e'; x.fillRect(0, 0, 2048, 512); x.fillStyle = '#222427'; x.fillRect(0, 154, 2048, 204);
    x.fillStyle = '#060607'; for (const y of [206, 252, 298]) x.fillRect(0, y, 2048, 9); for (let i = 0; i < 64; i++) { const a = i * 32; for (const [y0, y1, d] of [[154, 206, 14], [215, 252, -10], [261, 298, 10], [307, 358, -14]]) { x.beginPath(); x.moveTo(a, y0); x.lineTo(a + 9, y0); x.lineTo(a + 9 + d, y1); x.lineTo(a + d, y1); x.fill(); } }
    for (let i = 0; i < 128; i++) { x.fillStyle = i % 2 ? '#2b2d30' : '#111214'; x.fillRect(i * 16, 126, 9, 24); x.fillRect(i * 16, 362, 9, 24); }
    for (const [cy, rot] of [[60, Math.PI], [452, 0]]) {   // dua dinding ban, sama-sama kebaca dari luar
      if (gaya === 'lis') { x.fillStyle = col; x.fillRect(0, cy - 17, 2048, 34); x.fillStyle = '#1b1c1e'; for (const u of [300, 1324]) x.fillRect(u, cy - 17, 30, 34); }
      else for (const [u, q, w, big] of [[512, 'MAMANG', 620, 1], [1536, 'RACING', 620, 1], [1024, '185/70 R14', 190, 0], [0, 'TUBELESS', 170, 0], [2048, 'TUBELESS', 170, 0]]) { x.save(); x.translate(u, cy); x.rotate(rot); x.fillStyle = gaya === 'huruf' ? col : big ? '#5c5f62' : '#3c3f42'; fitText(x, q, 0, 2, w, big ? 66 : 26, big ? '"Racing Sans One", "Arial Black", sans-serif' : 'Arial, sans-serif'); if (big && gaya === 'huruf') { x.fillStyle = shade(col, -.25); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) x.fillRect(e * (w / 2 + 26 + i * 18) - 5, -20, 9, 40); } x.restore(); }
    }
    for (let i = 0; i < 520; i++) { const a = r(), u = (a * a * .55 + (r() < .3 ? .5 : 0)) * 2048; x.fillStyle = `rgba(${r() < .5 ? '122,98,68' : '96,80,60'},${.05 + r() * .16})`; x.beginPath(); x.ellipse(u, r() * 512, 6 + r() * 46, 3 + r() * 14, 0, 0, 7); x.fill(); }   // debu sengaja nggak rata: muternya makin kelihatan
  }); t.wrapS = T.RepeatWrapping; t.anisotropy = 8; t.keep = true; const m = banCache[key] = new T.MeshStandardMaterial({ map: t, roughness: .86, envMapIntensity: .5 }); KEEP.add(m); BANM.push(m); return m;
}
const wheelCache = {}, RINGR = { 13: .62, 14: .69, 15: .765 };
function velgGeo(m, id, col, ri, h, lite) {
  const Z = Math.PI / 2, ex = (pts, d, bev = .006) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: !lite, bevelSize: bev, bevelThickness: bev, bevelSegments: 2 }); }, L = ri - .01, put = (g, n, z, off = 0) => { for (const q of [1, -1]) for (let i = 0; i < n; i++) m.add(g, [0, 0, q > 0 ? h * z : -h * z - .02], [1, 1, 1], col, 0, [0, 0, i / n * Math.PI * 2 + off]); }, dark = shade(col, -.55);
  if (id === 'jari') put(ex([[-.034, .03], [-.022, L], [.022, L], [.034, .03]], .024, .008), 6, .5);
  else if (id === 'jala') { put(ex([[-.012, .04], [.05, L], [.066, L], [.004, .04]], .014, .004), 12, .5); put(ex([[.012, .04], [-.05, L], [-.066, L], [-.004, .04]], .014, .004), 12, .44); }
  else if (id === 'kipas') { put(ex([[-.008, .05], [.03, L * .6], [.066, L], [.094, L], [.05, L * .6], [.012, .05]], .012, .004), lite ? 12 : 18, .56); }
  else if (id === 'celong') { put(ex([[-.026, .03], [-.03, L * .72], [.03, L * .72], [.026, .03]], .03, .008), 5, .12); for (const q of [-1, 1]) m.add(new T.TorusGeometry(ri * .78, .014, 8, 40), [0, 0, q * h * .2], [1, 1, 1], col).add(new T.CylinderGeometry(ri * .99, ri * .78, h * .62, 40, 1, true).rotateX(q * Z), [0, 0, q * h * .52], [1, 1, 1], '#d9dee0').add(new T.CylinderGeometry(ri * .78, ri * .99, h * .62, 40, 1, true).rotateX(-q * Z).scale(-1, 1, 1), [0, 0, q * h * .52], [1, 1, 1], '#d9dee0'); }
  else if (id === 'segitiga') put(ex([[-.05, .02], [-.105, L * .92], [-.04, L], [.04, L], [.105, L * .92], [.05, .02]], .026, .008), 3, .5);
  else if (id === 'kaleng') { const s = new T.Shape(); s.absarc(0, 0, ri * .97, 0, 7); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, q = new T.Path(); q.absarc(Math.cos(a) * ri * .7, Math.sin(a) * ri * .7, ri * .13, 0, 7, true); s.holes.push(q); } const g = new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: !lite, bevelSize: .003, bevelThickness: .004, bevelSegments: 1, curveSegments: 20 }); for (const q of [1, -1]) m.add(g, [0, 0, q * h * .5 - (q < 0 ? .012 : 0)], [1, 1, 1], col).add(SPH, [0, 0, q * h * .56], [ri * .42, ri * .42, .035], '#dfe4e6').add(new T.TorusGeometry(ri * .9, .007, 6, 36), [0, 0, q * h * .62], [1, 1, 1], '#c9ced2'); }
  else { const g = ex([[-.024, .03], [-.016, L], [.016, L], [.024, .03]], .018); put(g, 5, .5, -.17); put(g, 5, .5, .17); }
  const hz = id === 'celong' ? .2 : .72; for (const q of [1, -1]) { if (id !== 'kaleng') m.add(new T.CylinderGeometry(.05, .058, .03, 20).rotateX(Z), [0, 0, q * h * hz], [1, 1, 1], col).add(new T.CylinderGeometry(.026, .03, .012, 16).rotateX(Z), [0, 0, q * (h * hz + .02)], [1, 1, 1], dark); if (!lite) { m.add(new T.TorusGeometry(ri - .006, .0065, 6, 48), [0, 0, q * h * .88], [1, 1, 1], '#e3e7e8'); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + .3; m.add(new T.CylinderGeometry(.008, .008, .018, 6).rotateX(Z), [Math.cos(a) * .042, Math.sin(a) * .042, q * (h * (id === 'kaleng' ? .72 : hz) + .016)], [1, 1, 1], '#c9ced2'); } m.add(new T.CylinderGeometry(.004, .004, .03, 6).rotateX(Z), [ri * .84, 0, q * h * .8], [1, 1, 1], '#e8c14a'); } }
}
function wheelMesh(col, r = .34, w = .22, bike, lite, o = {}) {
  const velg = o.velg || 'bintang', ring = RINGR[o.ring] || .69, key = [col, r, w, bike, lite, velg, ring].join(), Z = Math.PI / 2; if (!wheelCache[key]) {
    const m = new Soft(), h = w / 2, ri = r * (bike ? .74 : ring), nS = lite ? 20 : 44, lathe = p => new T.LatheGeometry(p.map(q => new T.Vector2(q[0], q[1])), nS).rotateX(Z);
    // potongan ban: [jari-jari, lebar, posisi di tekstur]
    const pr = [[ri, -.82, 0], [ri + (r - ri) * .16, -.96, .05], [ri + (r - ri) * .55, -1, .17], [r * .955, -.93, .25], [r * .99, -.78, .3], [r, -.4, .38], [r, 0, .5], [r, .4, .62], [r * .99, .78, .7], [r * .955, .93, .75], [ri + (r - ri) * .55, 1, .83], [ri + (r - ri) * .16, .96, .95], [ri, .82, 1]], t = lathe(pr.map(q => [q[0], q[1] * h])); { const u = t.attributes.uv, n = pr.length; for (let i = 0; i < u.count; i++) u.setY(i, pr[i % n][2]); }
    if (!bike) { m.add(lathe([[ri, -h * .84], [ri + .008, -h * .9], [ri - .012, -h * .86], [ri - .03, -h * .5], [ri - .035, h * .5], [ri - .012, h * .86], [ri + .008, h * .92], [ri, h * .84]]), [0, 0, 0], [1, 1, 1], col).add(new T.CylinderGeometry(ri * .66, ri * .66, .02, 28).rotateX(Z), [0, 0, 0], [1, 1, 1], '#6d6f70').add(new T.CylinderGeometry(ri * .95, ri * .95, .01, 24).rotateX(Z), [0, 0, 0], [1, 1, 1], '#141618'); velgGeo(m, velg, col, ri, h, lite); }
    else { const s = new T.Shape(); [[-.024, .03], [-.016, ri - .012], [.016, ri - .012], [.024, .03]].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const g = new T.ExtrudeGeometry(s, { depth: .018, bevelEnabled: false }); for (let i = 0; i < 6; i++) m.add(g, [0, 0, -.01], [1, 1, 1], col, 0, [0, 0, i / 6 * Math.PI * 2]); m.add(new T.TorusGeometry(ri, .012, 6, 30), [0, 0, 0], [1, 1, 3], col); }
    const b = m.geo(); t.userData.keep = b.userData.keep = 1; wheelCache[key] = [t, b];
  }
  const b = new T.Mesh(wheelCache[key][0], o.gaya ? banMat(o.ban, o.gaya) : banMat('#5c5f62', 'polos', 1)), v = new T.Mesh(wheelCache[key][1], RIMM); b.castShadow = true; b.add(v); return b;
}
// kepet angin: di atas 35 km/jam jari-jari velg dan huruf ban kabur melingkar, bukan patah-patah
function kaburMat(col, ban, ring) {
  const key = [col, ban, ring].join(); if (!burCache[key]) { const t = textTex(256, 256, x => { const R = 126, ri = RINGR[ring] || .69, g = x.createRadialGradient(128, 128, 0, 128, 128, R), a = (c, o) => { const q = new T.Color(c); return `rgba(${q.getStyle().match(/\d+/g).slice(0, 3).join()},${o})`; }; for (const [p, c, o] of [[0, shade(col, -.2), 1], [.15, col, .95], [.19, shade(col, -.6), .8], [ri * .7, shade(col, -.45), .7], [ri * .92, shade(col, -.3), .8], [ri * .95, '#e3e7e8', .95], [ri, '#8d9294', .95], [ri + .02, '#17181a', .97], [ri + (1 - ri) * .24, '#1b1c1e', .97], [ri + (1 - ri) * .32, new T.Color('#1b1c1e').lerp(new T.Color(ban), .34).getStyle(), .97], [ri + (1 - ri) * .6, new T.Color('#1b1c1e').lerp(new T.Color(ban), .34).getStyle(), .97], [ri + (1 - ri) * .7, '#1b1c1e', .97], [.975, '#17181a', .95], [1, '#17181a', 0]]) g.addColorStop(p, a(c, o)); x.fillStyle = g; x.beginPath(); x.arc(128, 128, R, 0, 7); x.fill(); }); t.keep = true; burCache[key] = t; }
  return new T.MeshStandardMaterial({ map: burCache[key], transparent: true, opacity: 0, depthWrite: false, roughness: .5, metalness: .25 });
}
const LING = new T.CircleGeometry(1, 36), KALI = new T.BoxGeometry(.05, .13, .07); LING.userData.keep = KALI.userData.keep = 1;
const KALIM = new T.MeshStandardMaterial({ color: '#c4231c', roughness: .4 }); KEEP.add(KALIM);
// pasang empat roda ke angkot: kaki-kaki, kaliper, dan lapisan kabur
function pasangRoda(g, c, u) {
  const R = .34, cp = c.parts.ceper, wz = (cp ? .77 : .73) + (c.bk && c.bk.fender === 'baut' ? .06 : 0), w = cp ? .26 : .22, o = { velg: c.velg, ring: c.ring, ban: c.ban, gaya: c.gban || 'huruf' }, km = kaburMat(c.rim, o.gaya === 'polos' ? '#3c3f42' : c.ban || '#ece7d8', c.ring); u.kabur = [];
  for (const [x, z] of [[1.24, 1], [1.24, -1], [-1.22, 1], [-1.22, -1]]) { const p = new T.Group(), m = wheelMesh(c.rim, R, w, 0, 0, o), b = new T.Mesh(LING, km), kl = new T.Mesh(KALI, KALIM); p.position.set(x, R, z * wz); p.rotation.order = 'YXZ'; p.userData = { x, z }; m.rotation.z = rnd(6); b.position.z = z * (w / 2 + .006); b.scale.setScalar(R * .995); if (z < 0) b.rotation.y = Math.PI; b.visible = false; b.renderOrder = 2; kl.visible = c.velg !== 'kaleng'; kl.position.set(-.135, .05, z * w * .1); p.add(m, b, kl); g.add(p); u.wheels.push(m); u.kaki.push(p); u.kabur.push(b); if (x > 0) u.fronts.push(p); }
  u.kaburM = km;
}
// tiap roda punya putaran sendiri: depan ngikutin jalan, belakang bisa ngunci (rem tangan) atau selip (gas pol dari diam)
const putar = (w, om, dt) => { w.rotation.z = (w.rotation.z - clamp(om * dt, -.4, .4)) % (Math.PI * 200); };   // dibatasi biar velg nggak kelihatan muter mundur
function rodaTik(u, c, dt) {
  const R = .34, me = c === bus && (mode === 'drive' || mode === 'race'), f = c.f, a = Math.abs(f), gas = me && inp.u && G.fuel > 0 && !ui.isOpen && !(race && race.count > 0 && !race.me), hand = me && inp.hand && a > .4 && !ui.isOpen;
  u.kunci = lerp(u.kunci || 0, hand ? 1 : 0, Math.min(1, dt * (hand ? 14 : 7))); u.selip = lerp(u.selip || 0, gas && f > -.5 && f < 5.5 ? (1 - f / 5.5) * (inp.nos && G.perf.nos ? 1.3 : .45 + G.perf.mesin * .2) : 0, Math.min(1, dt * 8));
  const om = f / R, rem = me && inp.d && f > 3 ? .82 : 1; u.wheels.forEach((w, i) => putar(w, i < 2 ? om * rem : om * (1 - u.kunci) + u.selip * 26, dt));
  const st = c.st; u.fronts.forEach((p, i) => { p.rotation.y = -st * .44 * (1 + (i ? -.2 : .2) * st); p.rotation.x = st * .05; });
  const v = Math.min(1, a / 7); u.kaki.forEach((p, i) => { const q = p.userData, s = Math.sin(c.h), k = Math.cos(c.h), X = c.x + s * q.x - k * q.z * .75, Z = c.z + k * q.x + s * q.z * .75, hop = (Math.sin((X + Z) * 2.6) * .5 + Math.sin((X - Z) * 6.1) * .5) * .011 * v; p.position.y = R - .004 + Math.max(-.004, hop); p.scale.y = 1 - .012 - Math.max(0, -hop) * .8; });
  const b = smooth(8.5, 17, a); u.kaburM.opacity = b * .9; for (const [i, k] of u.kabur.entries()) k.visible = b > .02 && !(i > 1 && u.kunci > .5);
}
// ---- bekas ban ----
const jejak = {
  n: 0, last: [null, null],
  siap(sc) { const N_ = this.N = 420, g = new T.BufferGeometry(); this.p = new T.BufferAttribute(new Float32Array(N_ * 18), 3).setUsage(T.DynamicDrawUsage); this.c = new T.BufferAttribute(new Float32Array(N_ * 24), 4).setUsage(T.DynamicDrawUsage); g.setAttribute('position', this.p); g.setAttribute('color', this.c); this.m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.m.frustumCulled = false; this.m.renderOrder = 1; this.m.userData.kecil = this.m.userData.lurus = 1; sc.add(this.m); this.sc = sc; this.n = 0; this.last = [null, null]; },
  tik(dt) {
    if (mudik.aktif) return; const sc = busMesh && busMesh.parent, u = busMesh && busMesh.userData; if (!sc || !u.kaki) return; if (this.sc !== sc || !this.m.parent) { if (this.m) trash(this.m); this.siap(sc); }
    const a = Math.abs(bus.f), kuat = clamp(Math.max((Math.abs(bus.lat || 0) - 2.2) * .3, u.kunci > .4 && a > 2 ? .8 : 0, u.selip > .55 ? u.selip * .6 : 0, inp.d && bus.f > 9 ? .4 : 0), 0, .85), s = Math.sin(bus.h), k = Math.cos(bus.h);
    for (const i of [0, 1]) {
      const z = i ? -.73 : .73, X = bus.x - s * 1.22 - k * z, Z = bus.z - k * 1.22 + s * z, L = this.last[i]; if (kuat < .06) { this.last[i] = null; continue; } if (!L) { this.last[i] = [X, Z, 0]; continue; } const dx = X - L[0], dz = Z - L[1], d = Math.hypot(dx, dz); if (d < .16) continue; if (d > 3) { this.last[i] = [X, Z, 0]; continue; }
      const nx = -dz / d * .085, nz = dx / d * .085, y = .032, P = this.p.array, C = this.c.array, o = this.n * 18, q = this.n * 24, V = [[L[0] - nx, L[1] - nz, L[2]], [L[0] + nx, L[1] + nz, L[2]], [X + nx, Z + nz, kuat], [L[0] - nx, L[1] - nz, L[2]], [X + nx, Z + nz, kuat], [X - nx, Z - nz, kuat]]; V.forEach((v, j) => { const F_ = lengkung.F(v[0], v[1]); P[o + j * 3] = F_[0]; P[o + j * 3 + 1] = y + lengkung.H(v[0], v[1]) + (bus.tol ? bus.ty : 0); P[o + j * 3 + 2] = F_[1]; C[q + j * 4] = C[q + j * 4 + 1] = C[q + j * 4 + 2] = .012; C[q + j * 4 + 3] = v[2] * .8; });
      this.n = (this.n + 1) % this.N; const f = ((this.n + 40) % this.N) * 24; for (let j = 0; j < 6; j++) C[f + j * 4 + 3] = 0; this.last[i] = [X, Z, kuat]; this.p.needsUpdate = this.c.needsUpdate = true;
      if (Math.random() < kuat * .5) puff(X + rnd(-.2, .2), .18, Z + rnd(-.2, .2), '#dedad0', .8 + kuat * .7, .9, .3);
    }
  }
};
