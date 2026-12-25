// ===== Nabrak motor: motornya rebah, pengendaranya jatuh, bangun, terus nagih ganti rugi =====
const JT = { aduh: 'Aduh! Liat-liat dong, Mang!', nagih: 'Motor saya lecet nih, Mang. Ganti rugi ya!', beres: 'Ya udah. Hati-hati, Mang.', kurang: 'Yah, segitu mah kurang, Mang.', woy: 'Woy! Jangan kabur!', maaf: 'Maaf Mang, saya yang meleng.', boleh: 'Boleh deh segitu.' };
const jatoh = {
  L: [], _q: new T.Quaternion(), _p: new T.Quaternion(), X: new T.Vector3(1, 0, 0),
  ada(c) { return this.L.some(j => j.c === c); },
  // dipanggil dari tabrakan(): v keras benturan, salah = angkot yang nyeruduk
  kena(c, v, salah, nx, nz) {
    if (this.ada(c) || !traffic.includes(c) || !c.mesh.userData.rider || arena.aktif) return; const u = c.mesh.userData, R = u.rider; u.rider = null; c.mesh.updateWorldMatrix(true, true); scene.attach(R); const s = Math.sin(c.h), k = Math.cos(c.h);
    c.sisiJ = nx * k - nz * s > 0 ? -1 : 1; const l = Math.hypot(nx, nz) || 1, j = { c, R, av: R.userData.id, v, salah, f: 'terbang', t: 0, x0: R.position.x, y0: R.position.y, z0: R.position.z, x: c.x + nx / l * (1.3 + v * .09), z: c.z + nz / l * (1.3 + v * .09), h: c.h, jd: 1.2, n: Math.round(clamp((35000 + v * 9000) * Math.sqrt(MAP.fare), 40000, 220000) / 5000) * 5000, sibuk: !!(race || sprint || tugas || misi.r || heat >= 1) };
    if (obrol.on === 1) obrol.tutup(); c.jatuh = 3; this.L.push(j); suara.dari(c.x, c.z, JT.aduh, j.av, { teriak: 1, v: .8, pasti: 1 }); for (let i = 0; i < 5; i++) puff(c.x + rnd(-.6, .6), .3, c.z + rnd(-.6, .6), '#cfc6b4', 1); ui.pop('Motornya jatuh!', 1); if (salah) hukum.korban('motor', j);
  },
  tik(dt) {
    for (let i = this.L.length - 1; i >= 0; i--) {
      const j = this.L[i], c = j.c, R = j.R, d = Math.hypot(c.x - bus.x, c.z - bus.z); j.t += dt; if (j.f !== 'naik') c.jatuh = 3; c.wait = 0; let st = 'diam', o = { d: d * 1.2 }, rb = 0;
      if (j.f === 'terbang') { const e = Math.min(1, j.t / .6); R.position.set(lerp(j.x0, j.x, e), lerp(j.y0, .13, e * e) + Math.sin(e * Math.PI) * .45, lerp(j.z0, j.z, e)); rb = smooth(0, 1, e) * 1.5; st = 'kaget'; if (e >= 1) { j.f = 'rebah'; j.t = 0; snd.noise(.12, .25, 500); } }
      else if (j.f === 'rebah') { rb = 1.5; R.position.y = .13; if (j.t > 1) { j.f = 'bangun'; j.t = 0; } }
      else if (j.f === 'bangun') { const e = smooth(0, 1, j.t / 1.1); rb = 1.5 * (1 - e); R.position.y = .13 * (1 - e); st = 'jongkok'; if (j.t > 1.5) { j.f = 'nagih'; j.t = 0; } }
      else if (j.f === 'nagih') { this.hadap(j, bus.x, bus.z, dt); const g = Math.hypot(bus.x - j.x, bus.z - j.z); if (g > 3.6 && g < 14 && Math.abs(bus.f) < 1 && !j.lunas) { this.jalan(j, bus.x, bus.z, 1.7, dt); st = 'jalan'; o.v = 1.7; } else { st = 'ajak'; o.talk = 1; } this.urus(j, d, dt); }
      else if (j.f === 'balik') { const s = Math.sin(c.h), k = Math.cos(c.h), q = -(c.sisiJ || 1) * .75, tx = c.x + k * q, tz = c.z - s * q; if (Math.hypot(tx - j.x, tz - j.z) > .35 && j.t < 7) { this.jalan(j, tx, tz, 2, dt); st = 'jalan'; o.v = 2; } else { j.f = 'naik'; j.t = 0; } }
      else { c.jatuh = 0; c.stun = 1.2; st = 'jongkok'; this.hadap(j, c.x, c.z, dt); if (j.t > 1) { this.pulih(j); this.L.splice(i, 1); continue; } }
      if (d > 75 && j.f !== 'terbang') { if (j.f === 'nagih' && !j.lunas) this.kabur(j); this.pulih(j); this.L.splice(i, 1); continue; }
      if (/nagih|balik/.test(j.f)) dorong(j, .28); if (j.f !== 'terbang') { R.position.x = j.x; R.position.z = j.z; } R.quaternion.setFromAxisAngle(UP, j.h).multiply(this._q.setFromAxisAngle(this.X, -rb)); R.visible = d < 90; if (R.visible) act(R, st, dt, o);
    }
  },
  hadap(j, x, z, dt) { j.h += wrap(Math.atan2(x - j.x, z - j.z) - j.h) * Math.min(1, dt * 7); },
  jalan(j, x, z, v, dt) { const [gx, gz] = jalanKe(j.x, j.z, x, z); this.hadap(j, gx, gz, dt); j.x += Math.sin(j.h) * v * dt; j.z += Math.cos(j.h) * v * dt; },
  selesai(j, kata) { j.lunas = 1; j.f = 'balik'; j.t = 0; if (kata) suara.dari(j.x, j.z, kata, j.av, { v: .7, pasti: 1 }); save(); },
  bayar(j, n, kata) { hukum.damai(j); const utang = bensin.bayar(n); snd.lose(); obrol.hasil(j.av, 'Beres sama pengendara motor', kata, [[rp(-n), 1], ...(utang ? [['Uang kurang, jadi utang ke juragan', 1]] : [])], 5); ui.hud(); this.selesai(j, kata); },
  urus(j, d, dt) {
    if (j.lunas) return; if (!j.salah) { obrol.on || obrol.hasil(j.av, 'Pengendara motor', JT.maaf, [], 4); return this.selesai(j, JT.maaf); } if (pemula.latihan() && G.day === 1) { ui.toast('Motornya jatuh. Kali ini dimaafin, lain kali kena ganti rugi.', 1); return this.selesai(j, JT.beres); }
    if (j.sibuk) { hukum.damai(j); const u = bensin.bayar(j.n); ui.toast(`Ganti rugi motor ${rp(j.n)} dipotong langsung${u ? ', sebagian jadi utang' : ''}.`, 1); ui.hud(); return this.selesai(j, JT.beres); }
    if (d > 18 && !j.woy && bus.f > 3) { j.woy = 1; suara.dari(j.x, j.z, JT.woy, j.av, { teriak: 1, v: .9, r: 60, pasti: 1 }); ui.toast('Pengendaranya belum dibayar. Kalau kabur, lu dikejar polisi.', 1); }
    if (d > 45) { this.kabur(j); return; } if (obrol.on || ui.isOpen || officer || heat >= 1 || mode !== 'drive' || d > 30) return; if ((j.jd -= dt) > 0) return; j.jd = 3.5; const nawar = !j.nawar;
    suara.dari(j.x, j.z, JT.nagih, j.av, { v: .75, pasti: 1 }); obrol.buka(j.av, 'Pengendara motor', `Motor saya lecet nih, Mang. Ganti rugi ${rp(j.n)} ya.`, [`Bayar ${rp(j.n)}`, ...(nawar ? ['Nawar'] : [])], i => {
      if (!this.L.includes(j)) return; if (!i) return this.bayar(j, j.n, JT.beres); j.nawar = 1; if (Math.random() < .55) return this.bayar(j, Math.round(j.n * .6 / 5000) * 5000, JT.boleh); obrol.hasil(j.av, 'Pengendara motor', JT.kurang, [], 2.6); suara.dari(j.x, j.z, JT.kurang, j.av, { v: .75, pasti: 1 }); j.jd = 1;
    }, ' ');
  },
  kabur(j) { if (j.lunas) return; j.lunas = 1; if (obrol.on === 1) obrol.tutup(); G.rep = Math.max(0, G.rep - 10); ui.pop('Tabrak lari! Reputasi -10', 1); if (heat < 1) { heat = 1.05; startChase('Tabrak lari'); } j.f = 'balik'; j.t = 0; save(); },
  pulih(j) { const u = j.c.mesh && j.c.mesh.userData; if (!u || !u.body || !j.c.mesh.parent) { trash(j.R); return; } const R = j.R; u.body.add(R); R.position.set(0, .2, -.4); R.rotation.set(0, 0, 0); R.scale.setScalar(.95); R.visible = true; R.userData.posed = 0; u.rider = R; j.c.jatuh = 0; j.c.stun = .6; },
  batal() { for (const j of this.L) this.pulih(j); this.L.length = 0; }
};
