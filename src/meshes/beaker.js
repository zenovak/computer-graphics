import { CylinderGeometry, Mesh, MeshStandardMaterial } from "three";

export function Beaker() {
  const geometry = new CylinderGeometry(1, 1, 2, 32, 1);
  const material = new MeshStandardMaterial({
    color: '#EAF0F0',
    transparent: true,
    opacity: 0.2
  })

  return new Mesh(geometry, material);
}