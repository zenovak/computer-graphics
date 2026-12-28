// Paste into the CodePen JS panel. HTML and CSS panels can stay empty.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ---------- Scene ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfd9e8);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 10, 23);
camera.lookAt(0, 1, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.style.margin = "0";
document.body.appendChild(renderer.domElement);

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

// ---------- Keyframes: one clip keeps everything in sync ----------
const trainTrack = new THREE.NumberKeyframeTrack(
  "metro.position[x]",
  [0, 4, 9, 13, 14], // start, arrive, depart, gone, loop
  [-30, 0, 0, 30, 30]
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

// ---------- Task 2 controls ----------
const panel = document.createElement("div");
panel.style.cssText = "position:fixed;top:10px;left:10px;font:14px sans-serif;background:#fff;padding:10px";
panel.innerHTML = `
  <button data-mode="1">2a Linear</button>
  <button data-mode="2">2b Eased</button>
  <button data-mode="3">2c Speed control</button>
  <p id="info"></p>
  <label>Speed (2c only) <input id="speed" type="range" min="0.25" max="2" step="0.25" value="1"></label>`;
document.body.appendChild(panel);
const info = panel.querySelector("#info");
const slider = panel.querySelector("#speed");

let mode = 3;
let running = true;
let emergency = false;
let direction = 1; // 1 forward, -1 reverse
let t = 0; // position in the 14 s station cycle
let lastTime;
let previousX = -30;

panel.querySelectorAll("button").forEach((button) => {
  button.onclick = () => {
    mode = Number(button.dataset.mode);
    t = 0;
    previousX = -30;
    button.blur(); // so Space doesn't press the button again
  };
});

// ---------- Task 3: keyboard control ----------
addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (![" ", "arrowup", "arrowdown", "r", "e"].includes(key)) return;
  e.preventDefault();

  if (key === " " && !e.repeat) running = !running;
  if (key === "r" && !e.repeat) direction *= -1;
  if (key === "e" && !e.repeat) emergency = !emergency;
  if (key === "arrowup" || key === "arrowdown") {
    mode = 3; // speed applies to mode 2c
    slider.value = Number(slider.value) + (key === "arrowup" ? 0.25 : -0.25);
  }
});

// ---------- Interpolation ----------
const smoothstep = (u) => u * u * (3 - 2 * u); // slow start, slow finish

function trainX(time, ease) {
  if (time < 4) return THREE.MathUtils.lerp(-30, 0, ease(time / 4)); // arrive
  if (time < 9) return 0;                                             // dwell
  if (time < 13) return THREE.MathUtils.lerp(0, 30, ease((time - 9) / 4)); // depart
  return 30;
}

// ---------- Loop ----------
renderer.setAnimationLoop((now) => {
  const dt = lastTime === undefined ? 0 : Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  // 2a and 2b step a fixed amount per frame. 2c uses real elapsed time.
  const step = mode === 3 ? dt * Number(slider.value) : 1 / 60;
  const moving = running && !emergency;
  if (moving) t = (t + step * direction + 14) % 14;

  mixer.setTime(t); // doors and signal
  const ease = mode === 1 ? (u) => u : smoothstep;
  metro.position.x = trainX(t, ease); // replaces the keyframed position

  // set every frame so the signal recovers after an emergency
  const stopSignal = emergency || (t >= 4 && t < 8.7);
  signal.material.color.set(stopSignal ? 0xdd2222 : 0x00cc44);

  const dx = metro.position.x - previousX;
  previousX = metro.position.x;
  if (Math.abs(dx) < 5) {
    for (const wheel of wheels) wheel.rotation.z -= dx / WHEEL_RADIUS;
  }

  const status = emergency ? "EMERGENCY STOP" : running ? "Running" : "Stopped";
  info.innerHTML = `${status} | ${direction === 1 ? "Forward" : "Reverse"} | speed ${slider.value}<br>
    Mode 2${"abc"[mode - 1]} | time ${t.toFixed(1)} s | train x ${metro.position.x.toFixed(1)}<br>
    Space: start/stop, Up/Down: speed, R: reverse, E: emergency`;
  renderer.render(scene, camera);
});

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});