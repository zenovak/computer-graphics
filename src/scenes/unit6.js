import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Beaker } from './meshes/beaker';
import { CrystalMesh } from './meshes/crystal';
import Stats from 'three/examples/jsm/libs/stats.module.js';


const canvas = /** @type {HTMLCanvasElement} */ (document.querySelector('#c'));

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);

// fps status
const stats = new Stats();
stats.showPanel(0); // 0: fps, 1: ms, 2: mb
document.body.appendChild(stats.dom);


const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
camera.position.set(2, 2, 4);

// Orbit controls (drag to rotate, scroll to zoom)
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// lights, objects
scene.add(new THREE.AmbientLight(0xffffff, 0.5));

const dirLight = new THREE.DirectionalLight(0xffffff, 10);
const lightHelper = new THREE.DirectionalLightHelper(dirLight, 1);
dirLight.position.set(10, 0, 0);
dirLight.castShadow = true;
scene.add(dirLight);
scene.add(lightHelper);

scene.add(Beaker());
scene.add(CrystalMesh());

const near = new THREE.Mesh(
  new THREE.BoxGeometry(2, 3, 2),
  new THREE.MeshStandardMaterial({ color: 0x3366ff })   // blue
);
near.position.set(5, 1.5, 0);
scene.add(near);

// Far object: directly behind and wider
const distant = new THREE.Mesh(
  new THREE.BoxGeometry(6, 5, 2),
  new THREE.MeshStandardMaterial({ color: 0xff3333 })   // red
);
distant.position.set(5, 2.5, -8);
scene.add(distant);


function resize() {
  const { clientWidth: w, clientHeight: h } = canvas;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();


function animate() {

  const delta = requestAnimationFrame(animate);
  stats.begin();

  lightHelper.update();
  controls.update(delta * 0.001);
  renderer.render(scene, camera);
  near.rotation.y += 0.01;
  distant.rotation.y += 0.01;
  stats.end();
}

animate();