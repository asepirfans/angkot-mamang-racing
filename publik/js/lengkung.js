// ===== Tinggi jalan: kota digambar apa adanya (skala asli), yang lagi di tol layang diangkat pas mau digambar =====
const lengkung = {
  sk: 1, cp: new T.Vector3(), siap: 0, hb: 0,
  aktif() { return this.siap && !arena.aktif && mode !== undefined; },
  pasang() { this.siap = 1; },
  F0: (x, z) => [x, z], F: (x, z) => [x, z], balik: (x, z) => [x, z], H: () => 0, arah: (x, z, h) => h,
  // kemiringan aspal tol di bawah mobil
  lerTol(c) { const s = Math.sin(c.h), k = Math.cos(c.h), t = c.tol || { s: [] }, f = q => tol.tinggi(c.x + s * q, c.z + k * q, t); return (f(1.6) - f(-1.6)) / 3.2; },
  langkah(c, dt, thr, st, hand, p) { if (c.tol && Math.abs(c.f) > 1.2) { const g = this.lerTol(c) * 9.8 * .55 * dt; c.vx -= Math.sin(c.h) * g; c.vz -= Math.cos(c.h) * g; } return stepCar(c, dt, thr, st, hand, p); },
  // dunia diam: posisinya dikunci sekali, nggak dihitung ulang tiap gambar
  bakar(root) { root.updateMatrixWorld(true); for (const o of root.children) { o.userData.tetap = 1; o.matrixAutoUpdate = false; if (o.isMesh && !o.isInstancedMesh) o.geometry.computeBoundingSphere(); } },
  // ---- yang bergerak di tol: diangkat pas mau digambar, abis itu dibalikin ----
  simpanan: [], _q: new T.Quaternion(), _p: new T.Quaternion(), _f: new T.Vector3(), Y: new T.Vector3(0, 1, 0),
  pindah(o, fx, fz, h, y0, lt) {
    const p = o.position; this.simpanan.push([o, p.x, p.y, p.z, o.rotation.x, o.rotation.y, o.rotation.z]); this._f.set(p.x - fx, p.y, p.z - fz);
    if (lt !== undefined) { this._p.setFromAxisAngle(this._ax.set(Math.cos(h), 0, -Math.sin(h)), -Math.atan(lt)); this._f.applyQuaternion(this._p); o.position.set(fx + this._f.x, y0 + this._f.y, fz + this._f.z); o.quaternion.premultiply(this._p); } else p.y += y0;
  },
  _ax: new T.Vector3(),
  telusur(L) { for (const o of L) { if (!o.visible || o.userData.tetap || o === world.root) continue; const p = o.position; if (o.isGroup && !p.x && !p.z && !o.userData.wheels && o.children.length) { this.telusur(o.children); continue; } const ty = o.userData.tolY; if (!ty) continue; const mr = !o.isSprite && (o.userData.wheels || o.userData.body || o.userData.miring); if (mr) { this._f.set(0, 0, 1).applyQuaternion(o.quaternion); const h = Math.atan2(this._f.x, this._f.z); this.pindah(o, p.x, p.z, h, ty, o === busMesh ? this.lrB : this.lerTol({ x: p.x, z: p.z, h })); } else this.pindah(o, p.x, p.z, 0, ty); } },
  masuk(sc, cam) {
    if (sc !== scene || !this.aktif()) return 0; this.simpanan.length = 0; const tl = bus.tol && !cine; this.lrB = tl ? this.lerTol(bus) : undefined; if (tl) { const bebas = viewKini() === 'sinema' && kam.shot === 'pinggir' || Math.hypot(cam.position.x - bus.x, cam.position.z - bus.z) > 23; this.pindah(cam, bus.x, bus.z, bus.h, bus.ty, bebas ? undefined : this.lrB); }
    cam.updateMatrixWorld(); this.cp.copy(cam.position); _fm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_fm); this.telusur(scene.children); this.telusur(world.root.children); return 1;
  },
  keluar(cam) { for (const [o, x, y, z, a, b, c] of this.simpanan) { o.position.set(x, y, z); o.rotation.set(a, b, c); } this.simpanan.length = 0; cam.updateMatrixWorld(); }
};
