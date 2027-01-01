import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


function InitializeCameraAndControls(canvas) {
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.set(2, 2, 4);

  // Orbit controls (drag to rotate, scroll to zoom)
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function update() {
    controls.update();
  }

  return { camera, resize, update };
}


export default function SceneManager(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;

  const camera = InitializeCameraAndControls(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbfd9e8);

  const sceneObjects = []

  function update(dt, timestamp) {
    camera.update();
    for (const obj of sceneObjects) {
      if (obj.update) {
        obj.update(dt, timestamp);
      }
    }

    renderer.render(scene, camera.camera);
  }

  function add(obj) {
    if (obj.update) {
      sceneObjects.push(obj);
      scene.add(obj.mesh);
      return;
    }
    scene.add(obj);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.resize();
  }

  resize();

  return {
    add,
    update,
    resize,
  }
}
