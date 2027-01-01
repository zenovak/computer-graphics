import * as THREE from 'three';
import { update } from 'three/examples/jsm/libs/tween.module.js';

function BasicShaderMaterial() {
  const vertexShader = /* glsl */ `
  uniform float time;
  uniform vec2 direction;
  varying float vHeight;

  float wave(vec2 point, vec2 dir, float amplitude, float speed) {
      float distanceAlong = dot(normalize(dir), point.xy);
      float phase = (distanceAlong - time * speed);
      return sin(phase) * amplitude;
  }

  void main() {
      vec3 pos = position;
      float wave1 = wave(pos.xy, vec2(1.0, 0.2), 0.2, 1.0);
      float wave2 = wave(pos.xy, vec2(1.0, 1.0), 0.3, 0.3);
      float wave3 = wave(pos.xy, vec2(0, 1.0), 0.5, 0.8);
      pos.z = wave1 + wave2 + wave3;
      vHeight = pos.z;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
  `;

  const fragmentShader = /* glsl */ `
    uniform vec3 uDeepColor;
    uniform vec3 uCrestColor;
    varying float vHeight;

    void main() {
      float maxHeight = 1.0 + 0.1;  // 0.1 is the second wave
      float t = vHeight / maxHeight * 0.5;
      vec3 color = mix(uDeepColor, uCrestColor, t);
      gl_FragColor = vec4(color, 1.0);
      #include <colorspace_fragment>
    }
  `;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uDeepColor: { value: new THREE.Color('rgb(1, 103, 255)') },
      uCrestColor: { value: new THREE.Color('rgb(20, 180, 255)') },
      time: { value: 0 },
      direction: { value: new THREE.Vector2(-1, 1) },
    },
    vertexShader: vertexShader,
    fragmentShader: fragmentShader,
    side: THREE.DoubleSide,
    wireframe: false,
  })

  return material;
}


function Water() {
  const geometry = new THREE.PlaneGeometry(10, 10, 100, 100);
  const material = BasicShaderMaterial();

  const water = new THREE.Mesh(geometry, material);
  water.rotation.x = -Math.PI / 2;

  return {
    mesh: water, update: (dt, timestamp) => {
      material.uniforms.time.value = timestamp / 1000;
    }
  };
}

/**
 * Wave shader experiment
 * @param {*} sceneManager 
 */
export default function WaveShader(sceneManager) {
  sceneManager.add(new THREE.HemisphereLight(0xffffff, 0x555555, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(5, 10, 8);
  sceneManager.add(sun);

  const water = Water();
  sceneManager.add(water);
}