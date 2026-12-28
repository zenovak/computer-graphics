import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { AsteriodMesh } from './meshes/aesteroid';
import Ground from './meshes/ground';
import Building, { brickMaterial } from './meshes/building';
import Pathway from './meshes/pathway';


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
dirLight.position.set(10, 0, 0);
dirLight.castShadow = true;
scene.add(dirLight);
scene.add(lightHelper);

// Grid helpers
scene.add(new THREE.AxesHelper(2));
// scene.add(new THREE.GridHelper(10, 10));

// Objects
scene.add(Ground())
scene.add(Building(brickMaterial))
scene.add(Pathway())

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
  const delta = requestAnimationFrame(animate);

  lightHelper.update();
  controls.update(delta * 0.001);
  renderer.render(scene, camera);
}

animate();