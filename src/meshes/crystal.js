import { Mesh, MeshPhongMaterial, TetrahedronGeometry } from "three";

export function CrystalMesh(radius = 1) {
  const geometry = new TetrahedronGeometry(radius, 1);
  const material = new MeshPhongMaterial({ 
    color: 0x6b21a8,
    shininess: 100,
  });
  const octahedron = new Mesh(geometry, material);

  return octahedron;
}