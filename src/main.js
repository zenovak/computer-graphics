import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FlyControls } from 'three/addons/controls/FlyControls.js';

import { AsteriodMesh } from './meshes/aesteroid';
import { SpaceshipMesh } from './meshes/spaceship';
import { CrystalMesh } from './meshes/crystal';
import Cube from './meshes/phong-cube';

const canvas = /** @type {HTMLCanvasElement} */ (document.querySelector('#c'));

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

// Scene + camera
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);

const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
camera.position.set(2, 2, 4);

// Orbit controls (drag to rotate, scroll to zoom)
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Lights
scene.add(new THREE.AmbientLight(0xffffff, 0.5));

const dirLight = new THREE.DirectionalLight(0xffffff, 10);
const lightHelper = new THREE.DirectionalLightHelper(dirLight, 1);
dirLight.position.set(2, 3, 4);

dirLight.castShadow = true;
scene.add(dirLight);
scene.add(lightHelper);

// Grid helpers
scene.add(new THREE.AxesHelper(2));
// scene.add(new THREE.GridHelper(10, 10));

// Objects
const asteriod = AsteriodMesh();
// const ship = SpaceshipMesh();
// const crystal = CrystalMesh(0.25);

asteriod.castShadow = true;

// ship.position.set(-4, 0, -2);
// ship.receiveShadow = true;
// crystal.position.set(3, 0, 1);

// scene.add(asteriod);
scene.add(Cube());
// scene.add(crystal);

// Resize handling
function resize() {
  const { clientWidth: w, clientHeight: h } = canvas;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// Render loop
function animate() {
  requestAnimationFrame(animate);

  lightHelper.update();
  controls.update();
  renderer.render(scene, camera);
}

animate();