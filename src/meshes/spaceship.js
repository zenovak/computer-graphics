import {
  BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry,
  Group,
  Mesh,
  MeshLambertMaterial
} from "three";

export function SpaceshipMesh() {
  const ship = new Group();

  const hullMat = new MeshLambertMaterial({
    color: 0xd8dee9,
  });
  const accentMat = new MeshLambertMaterial({
    color: 0xbf616a,
  });
  const glassMat = new MeshLambertMaterial({
    color: 0x88c0d0,
  });
  const thrusterMat = new MeshLambertMaterial({
    color: 0x5e81ac,
  });

  // Main fuselage (aligned along Z axis, nose pointing +Z)
  const body = new Mesh(new CylinderGeometry(0.4, 0.65, 3.2, 16), hullMat);
  body.rotation.x = Math.PI / 2;
  ship.add(body);

  // Nose cone
  const nose = new Mesh(new ConeGeometry(0.4, 1.3, 16), accentMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 2.25;
  ship.add(nose);

  // Cockpit canopy
  const cockpit = new Mesh(new SphereGeometry(0.35, 16, 12), glassMat);
  cockpit.scale.set(0.85, 0.65, 1.6);
  cockpit.position.set(0, 0.35, 0.7);
  ship.add(cockpit);

  // Left and right wings
  const wingGeo = new BoxGeometry(2.4, 0.08, 1.1);
  const wings = new Mesh(wingGeo, hullMat);
  wings.position.set(0, -0.05, -0.3);
  ship.add(wings);

  // Tail fin
  const tailFin = new Mesh(new BoxGeometry(0.08, 0.9, 0.8), accentMat);
  tailFin.position.set(0, 0.45, -1.1);
  tailFin.rotation.x = -0.25;
  ship.add(tailFin);

  // Thruster nozzles
  const nozzleGeo = new CylinderGeometry(0.18, 0.22, 0.4, 12);
  [-0.3, 0.3].forEach((xPos) => {
    const nozzle = new Mesh(nozzleGeo, hullMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(xPos, -0.1, -1.7);
    ship.add(nozzle);

    const glow = new Mesh(new SphereGeometry(0.14, 10, 10), thrusterMat);
    glow.position.set(xPos, -0.1, -1.9);
    ship.add(glow);
  });

  return ship;
}