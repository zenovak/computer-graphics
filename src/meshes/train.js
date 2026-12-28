import * as THREE from 'three';

const WHEEL_RADIUS = 0.5;
const material = (color, extra = {}) => new THREE.MeshPhongMaterial({ color, ...extra });

function box(w, h, d, mat, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  return mesh;
}



export function Platform() {
  const platform = new THREE.Group();
  platform.add(box(80, 0.2, 14, material(0x8a8f8a), 0, -0.2, 0));
  platform.add(box(80, 0.1, 0.15, material(0x444444), 0, -0.05, 1));
  platform.add(box(80, 0.1, 0.15, material(0x444444), 0, -0.05, -1))
  platform.add(box(20, 0.3, 2.4, material(0xd8c9a3), 0, 0.05, 3))

  return platform;
}

export default function Metro() {

}