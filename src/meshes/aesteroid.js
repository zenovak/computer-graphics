import { IcosahedronGeometry, Mesh, MeshPhongMaterial, Vector3 } from "three";
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';


function createAsteroidGeometry(radius, detail) {
  let geometry = new IcosahedronGeometry(radius, detail);
  geometry.deleteAttribute('normal');
  geometry.deleteAttribute('uv');
  geometry = mergeVertices(geometry);

  const positionAttribute = geometry.attributes.position;

  // Deform each vertex
  for (let i = 0; i < positionAttribute.count; i++) {
    const vertex = new Vector3();
    vertex.fromBufferAttribute(positionAttribute, i);

    // pseudo-random offset based on the vertex position
    const length = vertex.length();
    const randomRoughness = (Math.random() - 0.5) * 0.2;

    vertex.setLength(length + randomRoughness);
    positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }

  geometry.computeVertexNormals();

  return geometry;
}


export function AsteriodMesh(radius = 1, detail = 2) {
  const geometry = createAsteroidGeometry(radius, detail);
  const material = new MeshPhongMaterial({ color: 0x888888, flatShading: true });
  const mesh = new Mesh(geometry, material);
  return mesh;
}