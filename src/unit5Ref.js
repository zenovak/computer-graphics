import * as THREE from 'three';

// ==========================================
// 1. SCENE, CAMERA AND RENDERER
// ==========================================

const container = document.getElementById("campus");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc4df);

const camera = new THREE.PerspectiveCamera(
  55,
  container.clientWidth / container.clientHeight,
  0.1,
  1000
);

camera.position.set(19, 17, 25);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(
  container.clientWidth,
  container.clientHeight
);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 2)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

container.appendChild(renderer.domElement);

// ==========================================
// 2. LIGHTING
// ==========================================

const ambient = new THREE.HemisphereLight(
  0xffffff,
  0x526477,
  2
);

scene.add(ambient);

const sunlight = new THREE.DirectionalLight(
  0xffffff,
  3
);

sunlight.position.set(10, 20, 10);
sunlight.castShadow = true;
scene.add(sunlight);

// ==========================================
// 3. GROUND AND CAMPUS
// ==========================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 60),
  new THREE.MeshStandardMaterial({
    color: 0x638b68,
    roughness: 1
  })
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Helper function for creating boxes

function createBox(
  width, height, depth,
  color, x, y, z,
  material = null
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material || new THREE.MeshStandardMaterial({
      color: color,
      roughness: 0.8
    })
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  scene.add(mesh);
  return mesh;
}

// ==========================================
// TASK 1A: 3D BUILDING USING POLYGONAL MESH
// ==========================================

// Main building body

createBox(
  8, 5, 6,
  0xd5dce3,
  -9, 2.5, -5
);

// Roof

createBox(
  8.6, 0.4, 6.6,
  0x374b60,
  -9, 5.2, -5
);

// Entrance

createBox(
  2, 3, 0.3,
  0x354b5e,
  -9, 1.5, -1.85
);

// Windows

for (let x = -12; x <= -6; x += 2) {
  for (let y of [2, 4]) {
    createBox(
      1.1, 1.1, 0.12,
      0x63b9d6,
      x, y, -1.92
    );
  }
}

// Building side windows

for (let z = -7; z <= -3; z += 2) {
  createBox(
    0.12, 1.1, 1.1,
    0x63b9d6,
    -4.92, 3, z
  );
}

// ==========================================
// TASK 1B: QUADRATIC BEZIER CURVED PATHWAY
// ==========================================

// Define three control points

const startPoint = new THREE.Vector3(
  -5, 0.12, 5
);

const controlPoint = new THREE.Vector3(
  2, 0.12, 12
);

const endPoint = new THREE.Vector3(
  9, 0.12, 3
);

// Create quadratic Bezier curve

const curve = new THREE.QuadraticBezierCurve3(
  startPoint,
  controlPoint,
  endPoint
);

// Display the curve as a 3D tube

const pathGeometry = new THREE.TubeGeometry(
  curve,
  100,
  0.65,
  12,
  false
);

const pathMaterial = new THREE.MeshStandardMaterial({
  color: 0xb5b9bd,
  roughness: 0.9
});

const pathway = new THREE.Mesh(
  pathGeometry,
  pathMaterial
);

pathway.castShadow = true;
pathway.receiveShadow = true;
scene.add(pathway);

// ==========================================
// TASK 1C: SURFACE NORMALS
// ==========================================

// Flat-shaded sphere

const flatGeometry = new THREE.SphereGeometry(
  2, 16, 12
);

const flatMaterial = new THREE.MeshStandardMaterial({
  color: 0xe78b35,
  flatShading: true
});

const flatSphere = new THREE.Mesh(
  flatGeometry,
  flatMaterial
);

flatSphere.position.set(-10, 2, 9);
flatSphere.castShadow = true;
scene.add(flatSphere);

// Smooth-shaded sphere

const smoothGeometry = new THREE.SphereGeometry(
  2, 32, 24
);

const smoothMaterial = new THREE.MeshStandardMaterial({
  color: 0x268bd2,
  flatShading: false
});

const smoothSphere = new THREE.Mesh(
  smoothGeometry,
  smoothMaterial
);

smoothSphere.position.set(-4, 2, 9);
smoothSphere.castShadow = true;
scene.add(smoothSphere);

// ==========================================
// TASK 2A: TEXTURE-BASED MATERIAL
// ==========================================

// Generate a brick texture using a canvas

const textureCanvas = document.createElement("canvas");
textureCanvas.width = 512;
textureCanvas.height = 512;

const ctx = textureCanvas.getContext("2d");

ctx.fillStyle = "#9b5540";
ctx.fillRect(0, 0, 512, 512);

for (let row = 0; row < 12; row++) {
  for (let col = 0; col < 6; col++) {

    const offset = row % 2 === 0 ? 0 : 42;

    ctx.fillStyle =
      row % 2 === 0 ? "#b96c50" : "#a85e45";

    ctx.fillRect(
      col * 86 + offset - 42,
      row * 43,
      82,
      39
    );
  }
}

const brickTexture = new THREE.CanvasTexture(
  textureCanvas
);

brickTexture.colorSpace = THREE.SRGBColorSpace;

const brickMaterial = new THREE.MeshStandardMaterial({
  map: brickTexture,
  roughness: 0.85
});

// Textured building

createBox(
  5, 4, 5,
  0xffffff,
  5, 2, -7,
  brickMaterial
);

// ==========================================
// TASK 2B: TRANSPARENCY USING OPACITY
// ==========================================

// Transparent glass structure

const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x65d8ff,
  transparent: true,
  opacity: 0.35,
  roughness: 0.1,
  metalness: 0,
  transmission: 0.15,
  side: THREE.DoubleSide
});

// Glass building walls

createBox(
  4, 4, 4,
  0xffffff,
  13, 2, -7,
  glassMaterial
);

// Frame structure

const frameMaterial = new THREE.MeshStandardMaterial({
  color: 0x263d50,
  metalness: 0.5,
  roughness: 0.4
});

for (let x of [11, 13, 15]) {
  createBox(
    0.12, 4.2, 0.12,
    0xffffff,
    x, 2, -7,
    frameMaterial
  );
}

for (let y of [0, 2, 4]) {
  createBox(
    4.1, 0.12, 0.12,
    0xffffff,
    13, y, -4.9,
    frameMaterial
  );
}

// ==========================================
// TASK 3: LOW-POLY VS HIGH-POLY MODELS
// ==========================================

// Low-poly sphere

const lowGeometry = new THREE.SphereGeometry(
  1.8, 6, 4
);

const lowMaterial = new THREE.MeshStandardMaterial({
  color: 0x27ae60,
  flatShading: true,
  roughness: 0.8
});

const lowSphere = new THREE.Mesh(
  lowGeometry,
  lowMaterial
);

lowSphere.position.set(5, 1.8, 9);
lowSphere.castShadow = true;
scene.add(lowSphere);

// High-poly sphere

const highGeometry = new THREE.SphereGeometry(
  1.8, 64, 48
);

const highMaterial = new THREE.MeshStandardMaterial({
  color: 0x9b59b6,
  flatShading: false,
  roughness: 0.35
});

const highSphere = new THREE.Mesh(
  highGeometry,
  highMaterial
);

highSphere.position.set(11, 1.8, 9);
highSphere.castShadow = true;
scene.add(highSphere);

// ==========================================
// EXTRA: SIMPLE OBJECT LABELS
// ==========================================

function createLabel(text, x, y, z) {

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;

  const context = canvas.getContext("2d");

  context.fillStyle = "rgba(20,35,50,0.85)";
  context.fillRect(0, 0, 512, 128);

  context.fillStyle = "white";
  context.font = "bold 40px Arial";
  context.textAlign = "center";
  context.fillText(text, 256, 80);

  const texture = new THREE.CanvasTexture(canvas);

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true
    })
  );

  sprite.position.set(x, y, z);
  sprite.scale.set(5, 1.25, 1);

  scene.add(sprite);
}

createLabel("POLYGON BUILDING", -9, 7, -5);
createLabel("BEZIER PATH", 2, 1.5, 10);
createLabel("FLAT NORMALS", -10, 5, 9);
createLabel("SMOOTH NORMALS", -4, 5, 9);
createLabel("TEXTURED MODEL", 5, 5, -7);
createLabel("TRANSPARENT GLASS", 13, 5, -7);
createLabel("LOW POLY", 5, 4.5, 9);
createLabel("HIGH POLY", 11, 4.5, 9);

// ==========================================
// 4. INTERACTION AND ANIMATION
// ==========================================

let rotating = true;

document.getElementById("rotate").onclick = function () {
  rotating = !rotating;

  this.textContent = rotating
    ? "Pause Rotation"
    : "Resume Rotation";
};

// Toggle flat and smooth shading

let flatMode = true;

document.getElementById("flat").onclick = function () {

  flatMode = !flatMode;

  flatSphere.material.flatShading = flatMode;
  flatSphere.material.needsUpdate = true;

  this.textContent = flatMode
    ? "Toggle Flat / Smooth"
    : "Toggle Smooth / Flat";
};

// ==========================================
// 5. RESPONSIVE DISPLAY
// ==========================================

window.addEventListener("resize", () => {

  camera.aspect =
    container.clientWidth / container.clientHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    container.clientWidth,
    container.clientHeight
  );
});

// ==========================================
// 6. RENDER LOOP
// ==========================================

function animate() {

  requestAnimationFrame(animate);

  if (rotating) {
    scene.rotation.y += 0.0015;
  }

  renderer.render(scene, camera);
}

animate();
