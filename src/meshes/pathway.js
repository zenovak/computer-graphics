import * as THREE from 'three';


function Pathway() {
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
    1,
    4,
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
  return pathway;
}

export default Pathway;
