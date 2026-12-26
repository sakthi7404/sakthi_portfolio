import * as THREE from 'three';

let main = '#1257ff';
export const setMain = c => { main = c; };
const blue = () => new THREE.MeshPhysicalMaterial({ color: main, roughness: .28, metalness: .15, clearcoat: 1, clearcoatRoughness: .15 });
const dark = () => new THREE.MeshPhysicalMaterial({ color: 0x0b1738, roughness: .35, metalness: .4, clearcoat: 1, clearcoatRoughness: .2 });
const steel = () => new THREE.MeshStandardMaterial({ color: 0xdfe8fb, roughness: .22, metalness: .95 });

function slab(w, h, d, r, mat) { // rounded box
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  const b = Math.min(.04, d * .3), g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 16 });
  g.translate(0, 0, -d / 2 + b); return new THREE.Mesh(g, mat);
}
const at = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
const group = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };

// Every object fits inside a circle of radius 1.
export const makers = {
  workspace() { // laptop with a stylus and color chips
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1280; c.height = 800;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const paint = () => { // wallpaper
      const g = x.createLinearGradient(0, 0, 1280, 800); const m = new THREE.Color(main), k = n => '#' + m.clone().multiplyScalar(n).getHexString(); g.addColorStop(0, k(.05)); g.addColorStop(.6, k(.5)); g.addColorStop(1, k(1));
      x.fillStyle = g; x.fillRect(0, 0, 1280, 800); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 330px Poppins, sans-serif'; x.fillText('UI/UX', 640, 415); t.needsUpdate = true;
    };
    paint(); document.fonts?.load('700 330px Poppins').then(paint);
    const view = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .875), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    const lid = at(group(at(slab(1.52, .99, .045, .06, dark()), 0, .495, 0), at(view, 0, .505, .026)), 0, -.36, -.42, -.2);
    const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(.088, .012, .072), dark(), 48), m = new THREE.Matrix4();
    for (let n = 0; n < 48; n++) keys.setMatrixAt(n, m.makeTranslation((n % 12 - 5.5) * .106, -.338, -.27 + Math.floor(n / 12) * .092));
    const cyl = (a, b, h, mat) => new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 32), mat);
    const pen = group(cyl(.045, .045, .8, blue()), at(cyl(.045, .012, .14, steel()), 0, -.47, 0), at(cyl(.046, .046, .07, steel()), 0, .3, 0));
    const chip = c => slab(.2, .2, .05, .05, new THREE.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: 1 }));
    return group(lid, at(slab(1.56, 1.04, .06, .07, steel()), 0, -.38, .08, -Math.PI / 2), keys, at(slab(.44, .25, .012, .03, dark()), 0, -.348, .34, -Math.PI / 2),
      at(pen, .98, .12, .3, .1, 0, -.3), at(chip(main), -.86, .5, .1, .2, .5, .2), at(chip(0xffffff), -.7, .78, -.1, .1, .3, -.2), at(chip('#' + new THREE.Color(main).lerp(new THREE.Color('#fff'), .5).getHexString()), -.95, .18, .3, 0, .5, -.1));
  },
  briefcase() {
    const h = new THREE.Mesh(new THREE.TorusGeometry(.3, .055, 16, 40, Math.PI), steel()); h.scale.set(1, .85, 1);
    return group(at(slab(1.7, 1.12, .5, .16, blue()), 0, -.12, 0), at(slab(1.72, .07, .52, .03, dark()), 0, -.05, 0), at(slab(.24, .2, .56, .04, steel()), 0, -.06, 0), at(h, 0, .44, 0),
      at(slab(.12, .12, .16, .03, steel()), -.3, .44, 0), at(slab(.12, .12, .16, .03, steel()), .3, .44, 0));
  },
  cap() {
    const board = at(slab(1.36, 1.36, .07, .05, blue()), 0, .2, 0, -Math.PI / 2, 0, Math.PI / 4);
    const base = at(new THREE.Mesh(new THREE.CylinderGeometry(.5, .56, .42, 48), dark()), 0, -.04, 0);
    const cyl = (r, h, m) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), m);
    return group(board, base, at(cyl(.06, .06, steel()), 0, .26, 0), at(cyl(.014, .72, steel()), .35, .25, 0, 0, 0, Math.PI / 2), at(cyl(.014, .5, steel()), .71, 0, 0),
      at(new THREE.Mesh(new THREE.ConeGeometry(.075, .3, 20), steel()), .71, -.33, 0));
  },
  plane() {
    const tri = (pts, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); m.side = THREE.DoubleSide; return new THREE.Mesh(g, m); };
    const n = [1, 0, 0], l = [-.8, .16, -.72], r = [-.8, .16, .72], a = [-.7, .1, -.09], b = [-.7, .1, .09], k = [-.62, -.32, 0];
    return group(tri([n, a, l], blue()), tri([n, r, b], blue()), tri([n, k, a], dark()), tri([n, b, k], dark()));
  },
};
