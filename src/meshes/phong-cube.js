import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';


/**
 * Phong shading on an indexed cube. 
 * What could go wrong? 
 */
export default function Cube() {
  let geometry = new THREE.BoxGeometry(1, 1, 1);
  // geometry.deleteAttribute('normal');
  // geometry.deleteAttribute('uv');

  // geometry = mergeVertices(geometry);  // 24 vertices -> 8
  // geometry.computeVertexNormals();

  const mat = new THREE.MeshPhongMaterial({
    color: '#ff6700'
  })

  return new THREE.Mesh(geometry, mat);
}