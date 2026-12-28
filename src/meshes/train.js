import * as THREE from 'three';

const WHEEL_RADIUS = 0.5;
const material = (color, extra = {}) => new THREE.MeshPhongMaterial({ color, ...extra });



const wheelGeo = new THREE.CylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, 0.25, 24);
wheelGeo.rotateX(Math.PI / 2);
const wheelMat = material(0x222222);
const spokeMat = material(0xffffff);
const windowMat = material(0x223344);
const wheels = [];


export function Train() {
  const train = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(4, 1.5, 2),
    new THREE.MeshPhongMaterial({ color: 0xcc3333 })
  );
  body.position.y = 1.25;
  train.add(body);

  // All 4 wheels share one geometry and material
  const wheelGeo = new THREE.CylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, 0.3, 8);
  wheelGeo.rotateX(Math.PI / 2); // once: point the axle along Z
  const wheelMat = new THREE.MeshPhongMaterial({ color: 0x333333, flatShading: true });

  const wheels = [[-1.3, 1.1], [1.3, 1.1], [-1.3, -1.1], [1.3, -1.1]].map(([x, z]) => {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.position.set(x, WHEEL_RADIUS, z);
    train.add(wheel);
    return wheel;
  });

  return train;
}


export default function Metro() {

}