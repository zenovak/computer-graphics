import * as THREE from 'three'
import DemoBase from 'controllers/demos/_shared/demo-base'
import { createNoise } from 'controllers/demos/_shared/noise'

const SSS_LAYER = 1

const depthVertex = /* glsl */`
  varying float vDepth;
  void main () {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`
const depthFragment = /* glsl */`
  varying float vDepth;
  void main () { gl_FragColor = vec4(vDepth, 0.0, 0.0, 1.0); }
`

export default class extends DemoBase {
  options() {
    return { camera: [0, 1.6, 7.5], target: [0, 0.6, 0], fov: 45, background: 0x0b0a0d }
  }

  build() {
    this.settings = {
      enabled: true,
      color: '#ff6a3d',
      absorption: 1.6,
      distortion: 0.25,
      power: 2.5,
      scale: 3.5,
      ambient: 0.05,
      lightOrbit: true,
      material: 'Jade'
    }

    this.scene.add(new THREE.HemisphereLight(0x8899aa, 0x221815, 0.35))
    this.light = new THREE.PointLight(0xfff0dd, 30, 0, 1.5)
    this.scene.add(this.light)
    this.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff4e0 }))
    this.scene.add(this.bulb)

    const ground = new THREE.Mesh(new THREE.CircleGeometry(12, 64), new THREE.MeshStandardMaterial({ color: 0x1a1717, roughness: 0.9 }))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -1.2
    this.scene.add(ground)

    const size = new THREE.Vector2()
    this.renderer.getDrawingBufferSize(size)
    this.backTarget = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType })
    this.depthMaterial = new THREE.ShaderMaterial({ vertexShader: depthVertex, fragmentShader: depthFragment, side: THREE.BackSide })

    this.sss = {
      uBackDepth: { value: this.backTarget.texture },
      uResolution: { value: size.clone() },
      uLightView: { value: new THREE.Vector3() },
      uLightColor: { value: new THREE.Color(0xfff0dd) },
      uSSSColor: { value: new THREE.Color(this.settings.color) },
      uSigma: { value: this.settings.absorption },
      uDistortion: { value: this.settings.distortion },
      uPower: { value: this.settings.power },
      uScale: { value: this.settings.scale },
      uAmbient: { value: this.settings.ambient },
      uEnabled: { value: 1 }
    }
    this.material = this.makeMaterial()

    // translucent subjects: knot, organic blob, and a "hand" of thin capsules
    this.subjects = new THREE.Group()
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.7, 0.24, 220, 32), this.material)
    knot.position.set(-2.5, 0.4, 0)
    const blobGeo = new THREE.IcosahedronGeometry(1, 6)
    const noise = createNoise(4)
    const pos = blobGeo.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      v.multiplyScalar(1 + 0.25 * noise.fbm3(v.x * 1.6, v.y * 1.6, v.z * 1.6, 3))
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    blobGeo.computeVertexNormals()
    const blob = new THREE.Mesh(blobGeo, this.material)
    blob.position.set(0, 0.2, 0)
    const hand = new THREE.Group()
      ;[-0.45, -0.15, 0.15, 0.45].forEach((x, i) => {
        const len = [0.9, 1.15, 1.1, 0.85][i]
        const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, len, 8, 24), this.material)
        finger.position.set(x, len / 2 + 0.25, 0)
        finger.rotation.z = -x * 0.25
        hand.add(finger)
      })
    const palm = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.4, 8, 24), this.material)
    palm.scale.z = 0.35
    hand.add(palm)
    hand.position.set(2.5, -0.3, 0)
    this.subjects.add(knot, blob, hand)
    this.subjects.traverse((o) => { if (o.isMesh) o.layers.enable(SSS_LAYER) })
    this.scene.add(this.subjects)
    this.applyPreset()
    this.createHud().set('Screen-space thickness from a back-face depth pass → light transmitted ∝ e^(−σ·thickness)')
  }

  makeMaterial() {
    const mat = new THREE.MeshStandardMaterial({ color: 0x9fd8b0, roughness: 0.35 })
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.sss)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D uBackDepth;
          uniform vec2 uResolution;
          uniform vec3 uLightView;
          uniform vec3 uLightColor;
          uniform vec3 uSSSColor;
          uniform float uSigma, uDistortion, uPower, uScale, uAmbient, uEnabled;`)
        .replace('#include <opaque_fragment>', `
          {
            vec3 posV = -vViewPosition;
            float backZ = texture2D(uBackDepth, gl_FragCoord.xy / uResolution).r;
            float thickness = max(backZ - vViewPosition.z, 0.0);
            vec3 L = normalize(uLightView - posV);
            vec3 V = normalize(vViewPosition);
            vec3 H = normalize(L + normal * uDistortion);
            float through = pow(clamp(dot(V, -H), 0.0, 1.0), uPower) * uScale;
            float atten = 1.0 / (1.0 + 0.08 * dot(uLightView - posV, uLightView - posV));
            vec3 trans = uSSSColor * uLightColor * (through + uAmbient) * exp(-thickness * uSigma) * atten * 6.0;
            outgoingLight += diffuseColor.rgb * trans * uEnabled;
          }
          #include <opaque_fragment>`)
    }
    return mat
  }

  applyPreset() {
    const presets = { Jade: [0x9fd8b0, '#6dff9a'], Skin: [0xe8b9a0, '#ff4a2a'], Wax: [0xf3ead8, '#ffb35c'], Marble: [0xeeeeee, '#d8e6ff'] }
    const [base, sss] = presets[this.settings.material]
    this.material.color.setHex(base)
    this.settings.color = sss
    this.sss.uSSSColor.value.set(sss)
    if (this.gui) this.gui.controllersRecursive().forEach((c) => c.updateDisplay())
  }

  update(dt, t) {
    const s = this.settings
    if (s.lightOrbit) {
      // swing the light behind the subjects so transmission is visible
      this.light.position.set(Math.sin(t * 0.5) * 3.2, 1 + Math.sin(t * 0.8) * 0.6, -1.6 - Math.cos(t * 0.5) * 0.8)
    }
    this.bulb.position.copy(this.light.position)
    this.subjects.children[0].rotation.y += dt * 0.3
    this.subjects.children[1].rotation.y -= dt * 0.15

    const u = this.sss
    u.uSigma.value = s.absorption
    u.uDistortion.value = s.distortion
    u.uPower.value = s.power
    u.uScale.value = s.scale
    u.uAmbient.value = s.ambient
    u.uEnabled.value = s.enabled ? 1 : 0
    this.camera.updateMatrixWorld()
    u.uLightView.value.copy(this.light.position).applyMatrix4(this.camera.matrixWorldInverse)
  }

  onResize() {
    const size = new THREE.Vector2()
    this.renderer.getDrawingBufferSize(size)
    this.backTarget.setSize(size.x, size.y)
    this.sss.uResolution.value.copy(size)
  }

  render() {
    // pass 1: back-face view depth of translucent objects only
    const r = this.renderer
    const prevBg = this.scene.background
    this.scene.background = null
    this.scene.overrideMaterial = this.depthMaterial
    this.camera.layers.set(SSS_LAYER)
    r.setRenderTarget(this.backTarget)
    r.setClearColor(0x000000, 0)
    r.clear()
    r.render(this.scene, this.camera)
    r.setRenderTarget(null)
    this.scene.overrideMaterial = null
    this.scene.background = prevBg
    this.camera.layers.enableAll()
    // pass 2: normal render; the material samples the back-depth texture
    r.render(this.scene, this.camera)
  }

  setupGui(gui) {
    gui.add(this.settings, 'enabled').name('Subsurface on')
    gui.add(this.settings, 'material', ['Jade', 'Skin', 'Wax', 'Marble']).name('Preset').onChange(() => this.applyPreset())
    gui.addColor(this.settings, 'color').name('Scatter color').onChange((v) => this.sss.uSSSColor.value.set(v))
    gui.add(this.settings, 'absorption', 0, 6, 0.05).name('Absorption σ')
    gui.add(this.settings, 'distortion', 0, 1, 0.01).name('Normal distortion')
    gui.add(this.settings, 'power', 0.5, 12, 0.1).name('Power')
    gui.add(this.settings, 'scale', 0, 10, 0.1).name('Scale')
    gui.add(this.settings, 'ambient', 0, 0.5, 0.01).name('Ambient transmission')
    gui.add(this.settings, 'lightOrbit').name('Move light')
  }

  teardown() {
    this.backTarget.dispose()
    this.depthMaterial.dispose()
  }

  // plain-js:start
  // // Fast translucency: thickness from a back-face depth pre-pass
  // // 1) render back faces' view depth: gl_FragColor = vec4(-mvPosition.z, 0, 0, 1) with side: THREE.BackSide
  // // 2) in the front pass, inject into MeshStandardMaterial before <opaque_fragment>:
  // const sssGLSL = `
  //   float backZ = texture2D(uBackDepth, gl_FragCoord.xy / uResolution).r;
  //   float thickness = max(backZ - vViewPosition.z, 0.0);
  //   vec3 L = normalize(uLightView + vViewPosition);           // view-space light direction
  //   vec3 H = normalize(L + normal * 0.25);                    // distorted by the surface normal
  //   float through = pow(clamp(dot(normalize(vViewPosition), -H), 0.0, 1.0), 2.5) * 3.5;
  //   outgoingLight += diffuseColor.rgb * uScatterColor * through * exp(-thickness * 1.6);`
  // plain-js:end
}