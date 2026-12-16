// Question 2: lighting and colour evaluation.
// One scene, with a preset panel (top right) that sets up each screenshot.
// Press H to hide/show the panel before taking a screenshot.
// CodePen: paste into the JS panel (module imports resolve automatically).
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import GUI from "three/examples/jsm/libs/lil-gui.module.min.js";

// ---------- Renderer / scene / camera ----------
const canvas = /** @type {HTMLCanvasElement} */ (document.querySelector('#c'));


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

function resize() {
  const { clientWidth: w, clientHeight: h } = canvas;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();


scene.add(new THREE.AxesHelper(2));
scene.add(new THREE.GridHelper(10, 10));

// ---------- Lights ----------
const ambient = new THREE.AmbientLight(0xffffff, 0.15);
const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.set(5, 3, 4);
scene.add(ambient, sun);

// ---------- Stars ----------
const starPos = new Float32Array(1500 * 3);
for (let i = 0; i < 1500; i++) {
  new THREE.Vector3().randomDirection().multiplyScalar(80).toArray(starPos, i * 3);
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.3, color: 0xffffff })));

// ---------- Material sets ----------
const makeMats = (color) => ({
  lambert: new THREE.MeshLambertMaterial({ color }),
  phongLow: new THREE.MeshPhongMaterial({ color, shininess: 10, specular: 0xffffff }),
  phongHigh: new THREE.MeshPhongMaterial({ color, shininess: 150, specular: 0xffffff, flatShading: true }),
});
const shipMats = makeMats(0xcccccc);
const moonMats = makeMats(0xcfeaff); // pale icy blue

const atmoLit = new THREE.MeshLambertMaterial({
  color: 0x66aaff, transparent: true, opacity: 0.35,
  side: THREE.BackSide, depthWrite: false,
});
const atmoUnlit = new THREE.MeshBasicMaterial({
  color: 0x66aaff, transparent: true, opacity: 0.35,
  side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
});

const applyMaterial = (root, mat) =>
  root.traverse((o) => { if (o.isMesh) o.material = mat; });

// ---------- Objects ----------
const planet = new THREE.Mesh(
  new THREE.SphereGeometry(1.5, 64, 64),
  new THREE.MeshLambertMaterial({ color: 0x2f6fdb })
);

const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.65, 64, 64), atmoUnlit);

const moon = new THREE.Mesh(new THREE.SphereGeometry(0.7, 64, 64), moonMats.phongHigh);
moon.position.set(-3.3, 0, 0);

function createShip() {
  const ship = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.7, 8, 32));
  body.rotation.z = Math.PI / 2; // capsule is built along Y; lay it along X
  const wings = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.03, 1.3));
  wings.position.x = -0.15;
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.03));
  fin.position.set(-0.35, 0.15, 0);
  ship.add(body, wings, fin);
  return ship;
}
const ship = createShip();
ship.scale.setScalar(1.4);
ship.position.set(3.3, 0.3, 0);
ship.rotation.set(0, -0.6, 0.2);

// Nebula: coloured point cloud behind the planet
function createNebula() {
  const n = 4000;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const c1 = new THREE.Color(0xff3399);
  const c2 = new THREE.Color(0x3366ff);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const r = 3 * Math.cbrt(Math.random());
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pos.set(
      [
        r * Math.sin(phi) * Math.cos(theta) * 1.6,
        r * Math.sin(phi) * Math.sin(theta) * 0.6,
        r * Math.cos(phi) - 8,
      ],
      i * 3
    );
    c.lerpColors(c1, c2, Math.random()).toArray(col, i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 0.15, vertexColors: true, transparent: true,
      opacity: 0.6, depthWrite: false,
    })
  );
}
const nebula = createNebula();

const objs = { planet, atmosphere, ship, moon, nebula };
scene.add(planet, atmosphere, ship, moon, nebula);

// ---------- Presets ----------
const view = { near: [0, 1, 5.5], mid: [0, 0.5, 8], wide: [0, 1, 8] };

function setup(opts) {
  const c = {
    show: ["planet"], cam: view.near,
    ambientI: 0.15, sunI: 3,
    ship: shipMats.phongHigh, moon: moonMats.phongHigh,
    atmo: atmoUnlit, nebulaBlend: THREE.AdditiveBlending,
    tone: THREE.NoToneMapping,
    ...opts,
  };
  ambient.intensity = c.ambientI;
  sun.intensity = c.sunI;
  for (const [name, obj] of Object.entries(objs)) obj.visible = c.show.includes(name);
  applyMaterial(ship, c.ship);
  applyMaterial(moon, c.moon);
  atmosphere.material = c.atmo;
  nebula.material.blending = c.nebulaBlend;
  renderer.toneMapping = c.tone;
  // scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  // camera.position.set(...c.cam);
  controls.target.set(0, 0, 0);
  controls.update();
}

const gui = new GUI({ title: "Question 2 presets" });
const preset = (folder, name, opts) =>
  folder.add({ run: () => setup(opts) }, "run").name(name);

const f2a = gui.addFolder("2a Ambient / diffuse");
preset(f2a, "1 Ambient only", { ambientI: 1, sunI: 0 });
preset(f2a, "2 Directional only", { ambientI: 0, sunI: 3 });
preset(f2a, "3 Both (balanced)", {});
preset(f2a, "4 Too much ambient", { ambientI: 1, sunI: 3 });

const f2b = gui.addFolder("2b Specular highlights");
const s2b = { show: ["ship", "moon"], cam: view.mid };
preset(f2b, "1 Lambert (no specular)", { ...s2b, ship: shipMats.lambert, moon: moonMats.lambert });
preset(f2b, "2 Phong shininess 10", { ...s2b, ship: shipMats.phongLow, moon: moonMats.phongLow });
preset(f2b, "3 Phong shininess 150", { ...s2b, ship: shipMats.phongHigh, moon: moonMats.phongHigh });

const f2c = gui.addFolder("2c Colour consistency");
const s2c = { show: ["planet", "atmosphere", "nebula"], cam: view.wide };
preset(f2c, "A Lit atmosphere + normal blend", { ...s2c, atmo: atmoLit, nebulaBlend: THREE.NormalBlending });
preset(f2c, "B Unlit atmosphere + normal blend", { ...s2c, atmo: atmoUnlit, nebulaBlend: THREE.NormalBlending });
preset(f2c, "C Unlit atmosphere + additive nebula", { ...s2c });
preset(f2c, "D C + ACES tone mapping", { ...s2c, tone: THREE.ACESFilmicToneMapping });

addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "h") gui.show(gui._hidden);
});

setup({ ambientI: 0.15, sunI: 3 }); // start on 2a-3


function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();
