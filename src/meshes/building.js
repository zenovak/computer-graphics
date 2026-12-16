import * as THREE from 'three';


/**
 * @param {number | undefined} width
 * @param {number | undefined} height
 * @param {number | undefined} depth
 * @param {any} color
 * @param {number} x
 * @param {number} y
 * @param {number | undefined} z
 */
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

  return mesh;
}


const Building = (material = null) => {
  const group = new THREE.Group();

  group.add(
    createBox(
      8, 5, 6,
      0xd5dce3,
      -9, 2.5, -5,
      material
    )
  );

  // Roof
  group.add(
    createBox(
      8.6, 0.4, 6.6,
      0x374b60,
      -9, 5.2, -5
    )
  );

  // Entrance
  group.add(
    createBox(
      2, 3, 0.3,
      0x354b5e,
      -9, 1.5, -1.85
    )
  );

  // windows
  for (let x = -12; x <= -6; x += 2) {
    for (let y of [2, 4]) {
      group.add(
        createBox(
          1.1, 1.1, 0.12,
          0x63b9d6,
          x, y, -1.92,
          glassMaterial
        )
      );
    }
  }

  for (let z = -7; z <= -3; z += 2) {
    group.add(
      createBox(
        0.12, 1.1, 1.1,
        0x63b9d6,
        -4.92, 3, z
      )
    );
  }

  return group;
}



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

export const brickMaterial = new THREE.MeshStandardMaterial({
  map: brickTexture,
  roughness: 0.85
});



export const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x65d8ff,
  transparent: true,
  opacity: 0.35,
  roughness: 0.1,
  transmission: 0.15
});



export default Building;
