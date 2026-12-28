import * as THREE from 'three';

const canvas = /** @type {HTMLCanvasElement} */ (document.querySelector('#c'));

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

// ---------- Scene ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfd9e8);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 10, 23);
camera.lookAt(0, 1, 0);


scene.add(new THREE.HemisphereLight(0xffffff, 0x555555, 2));
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(5, 10, 8);
scene.add(sun);

const material = (color, extra = {}) => new THREE.MeshPhongMaterial({ color, ...extra });

function box(w, h, d, mat, x, y, z, parent = scene) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

// ---------- Ground, rails, platform ----------
box(80, 0.2, 14, material(0x8a8f8a), 0, -0.2, 0);
box(80, 0.1, 0.15, material(0x444444), 0, -0.05, 1);
box(80, 0.1, 0.15, material(0x444444), 0, -0.05, -1);
box(20, 0.3, 2.4, material(0xd8c9a3), 0, 0.05, 3);

// ---------- Train hierarchy: metro > car > wheel > spoke ----------
const WHEEL_RADIUS = 0.5;
const wheelGeo = new THREE.CylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, 0.25, 24);
wheelGeo.rotateX(Math.PI / 2);
const wheelMat = material(0x222222);
const spokeMat = material(0xffffff);
const windowMat = material(0x223344);
const wheels = [];

function createCar(color, x) {
  const car = new THREE.Group();
  car.position.x = x;
  box(5, 2, 2.2, material(color), 0, 1.9, 0, car);
  box(4.2, 0.7, 2.25, windowMat, 0, 2.2, 0, car);

  for (const wx of [-1.6, 1.6]) {
    for (const wz of [-1, 1]) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(wx, WHEEL_RADIUS, wz);
      box(0.8, 0.12, 0.3, spokeMat, 0, 0, 0, wheel); // shows the spin
      car.add(wheel);
      wheels.push(wheel);
    }
  }
  return car;
}

const metro = new THREE.Group();
metro.name = "metro";
metro.add(createCar(0xc0392b, 5.5), createCar(0x2e6da4, 0), createCar(0x2e6da4, -5.5));
box(0.5, 0.4, 0.4, material(0xffee88), 8.1, 1.3, 0, metro); // headlight
scene.add(metro);

// ---------- Platform doors and signal ----------
const glass = material(0x66ddee, { transparent: true, opacity: 0.45 });
const doorTracks = [];
const doorTimes = [0, 4.5, 5.5, 7.5, 8.5, 14];

[-5.5, 0, 5.5].forEach((x, i) => {
  for (const [side, dir] of [["L", -1], ["R", 1]]) {
    const door = box(1, 2.4, 0.1, glass, x + dir * 0.5, 1.4, 2);
    door.name = `door${i}${side}`;
    const closed = x + dir * 0.5;
    const open = x + dir * 1.5;
    doorTracks.push(new THREE.NumberKeyframeTrack(
      `${door.name}.position[x]`, doorTimes,
      [closed, closed, open, open, closed, closed]
    ));
  }
});

box(0.2, 4, 0.2, material(0x333333), 11, 2, 2);
const signal = new THREE.Mesh(
  new THREE.SphereGeometry(0.45, 24, 16),
  new THREE.MeshBasicMaterial({ color: 0x00cc44 })
);
signal.name = "signal";
signal.position.set(11, 4.3, 2);
scene.add(signal);

// ---------- Keyframes ------------------------------
const trainTrack = new THREE.NumberKeyframeTrack(
  "metro.position[x]",
  [0, 4, 9, 13, 14], // start, arrive, depart, gone, loop
  [-30, 0, 0, 30, 30],
);

const green = new THREE.Color(0x00cc44).toArray();
const red = new THREE.Color(0xdd2222).toArray();
const signalTrack = new THREE.ColorKeyframeTrack(
  "signal.material.color",
  [0, 4, 8.7],
  [...green, ...red, ...green],
  THREE.InterpolateDiscrete
);

const clip = new THREE.AnimationClip("stationStop", 14, [trainTrack, signalTrack, ...doorTracks]);
const mixer = new THREE.AnimationMixer(scene);
const action = mixer.clipAction(clip);
action.play();

// control injections

addEventListener("keydown", (e) => {
  if (e.repeat) return;               // ignore held-key repeats

  switch (e.code) {
    case "Space":                     // pause / resume
      e.preventDefault();
      action.paused = !action.paused;
      break;
    case "ArrowUp":                   // faster
      action.timeScale = Math.min(action.timeScale + 0.25, 4);
      break;
    case "ArrowDown":                 // slower
      action.timeScale = Math.max(action.timeScale - 0.25, 0.25);
      break;
    case "KeyR":                      // restart from t = 0
      action.reset().play();
      break;
  }
});


// ---------- Loop ----------
const timer = new THREE.Timer();
timer.connect(document);

let lastTime;
let previousX = -30;

function animate(timestamp) {
  requestAnimationFrame(animate)

  timer.update(timestamp);
  const delta = timer.getDelta();

  mixer.update(delta);
  const dx = metro.position.x - previousX;
  previousX = metro.position.x;
  if (Math.abs(dx) < 5) { // skip the jump when the clip loops
    for (const wheel of wheels) wheel.rotation.z -= dx / WHEEL_RADIUS;
  }

  renderer.render(scene, camera);
}
animate()


function resize() {
  const { clientWidth: w, clientHeight: h } = canvas;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();