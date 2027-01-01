import * as THREE from 'three';

import SceneManager from './SceneManager';
import WaveShader from './worlds/wave';

const canvas = /** @type {HTMLCanvasElement} */ (document.querySelector('#c'));
const sceneManager = SceneManager(canvas);

WaveShader(sceneManager);

window.addEventListener('resize', sceneManager.resize);

// Render loop
const timer = new THREE.Timer();
timer.connect(document);

function animate(timestamp) {
  requestAnimationFrame(animate);

  timer.update(timestamp);
  const dt = timer.getDelta();
  sceneManager.update(dt, timestamp);
}

animate();