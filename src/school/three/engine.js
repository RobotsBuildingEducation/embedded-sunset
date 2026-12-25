import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// A small engine for the 3D school: cel-shaded materials with pen outlines
// that wobble a few times a second (like the 2D sketches), promise-based
// tweens, camera moves and render-on-demand.

export const TONES = {
  paper: 0xfffaf0,
  wood: 0xf0c48a,
  plank: 0xf5dcb0,
  brick: 0xee9479,
  stone: 0xd8d1c2,
  steel: 0xb4c3d4,
  glass: 0xbdeeff,
  roof: 0xff8d68,
  green: 0x86df6a,
  yellow: 0xffdc5e,
  pink: 0xff8fd6,
  blue: 0x86a9ff,
  cyan: 0x86eee3,
  purple: 0xc9abff,
  orange: 0xffb066,
  mint: 0xb5f2d0,
  red: 0xff6b6b,
  night: 0x2a3350,
  board: 0x2f5a46,
  white: 0xffffff,
  floor: 0xf1e6cf,
  wall: 0xfbf5e8,
};

const SCENES = {
  light: { sky: 0xf6f0e2, hemiSky: 0xffffff, hemiGround: 0xcfc2a5, hemi: 1.05, sun: 0xfff1d8, sunPower: 1.35, ink: 0x2a2433 },
  dark: { sky: 0x0e2146, hemiSky: 0x8fb0ff, hemiGround: 0x1b2a4a, hemi: 0.62, sun: 0xbfd3ff, sunPower: 0.75, ink: 0x060b18 },
};

export const ease = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  back: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  bounce: (t) => {
    const n = 7.5625;
    const d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
};

// Pushes the back faces out along smooth normals by a few screen pixels,
// with a per-vertex wobble that changes with uStep.
const OUTLINE_VERTEX = `
uniform float uThickness;
uniform float uScale;
uniform float uStep;
void main() {
  vec3 p = position;
  float wobble = 1.0 + 0.4 * sin(dot(p, vec3(12.9898, 78.233, 37.719)) * 3.0 + uStep * 2.3);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  mv.xyz += n * uThickness * wobble * uScale * max(1.0, -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const OUTLINE_FRAGMENT = `
uniform vec3 uInk;
void main() { gl_FragColor = vec4(uInk, 1.0); }`;

export class Engine {
  // A `still` engine draws only when asked, into a transparent canvas that
  // can be copied out (the robot portraits).
  constructor(host, { dark = false, mobile = false, still = false } = {}) {
    this.host = host;
    this.mobile = mobile;
    this.dark = dark;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: still,
      preserveDrawingBuffer: still,
      powerPreference: still ? "default" : "high-performance",
    });
    this.renderer.setPixelRatio(still ? 1 : Math.min(window.devicePixelRatio || 1, mobile ? 1.6 : 2));
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.className = "sk3-canvas";
    host.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
    this.camera.position.set(0, 8, 20);
    this.look = new THREE.Vector3(0, 2, 0);
    this.camera.lookAt(this.look);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0xcccccc, 1);
    this.sun = new THREE.DirectionalLight(0xffffff, 1);
    this.sun.position.set(-12, 20, 14);
    this.scene.add(this.hemi, this.sun, this.sun.target);

    this.gradient = this.makeGradient();
    this.materials = new Map();
    this.outlineUniforms = {
      uInk: { value: new THREE.Color(SCENES.light.ink) },
      uStep: { value: 0 },
      uThickness: { value: mobile ? 1.7 : 2.1 },
      uScale: { value: 0.001 },
    };
    this.outlineMaterial = new THREE.ShaderMaterial({
      uniforms: this.outlineUniforms,
      vertexShader: OUTLINE_VERTEX,
      fragmentShader: OUTLINE_FRAGMENT,
      side: THREE.BackSide,
    });
    this.outlineGeometries = new WeakMap();
    this.tweens = new Set();
    this.tickers = new Set();
    this.disposables = new Set();
    this.dirty = true;
    this.lastRender = 0;
    this.time = performance.now();
    this.applyTheme(dark);

    this.resize();
    if (still) return;
    this.observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => this.resize()) : null;
    this.observer?.observe(host);
    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);
  }

  makeGradient() {
    const data = new Uint8Array([110, 110, 110, 255, 185, 185, 185, 255, 255, 255, 255, 255]);
    const texture = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    texture.minFilter = THREE.NearestFilter;
    texture.magFilter = THREE.NearestFilter;
    texture.needsUpdate = true;
    return texture;
  }

  applyTheme(dark) {
    this.dark = dark;
    const theme = dark ? SCENES.dark : SCENES.light;
    this.scene.background = new THREE.Color(theme.sky);
    this.scene.fog = new THREE.Fog(theme.sky, 60, 150);
    this.hemi.color.set(theme.hemiSky);
    this.hemi.groundColor.set(theme.hemiGround);
    this.hemi.intensity = theme.hemi;
    this.sun.color.set(theme.sun);
    this.sun.intensity = theme.sunPower;
    this.outlineUniforms.uInk.value.set(theme.ink);
    this.dirty = true;
  }

  // Cel-shaded material for a named tone or a hex color.
  mat(tone, { emissive = null, opacity = 1 } = {}) {
    const key = `${tone}|${emissive}|${opacity}`;
    if (this.materials.has(key)) return this.materials.get(key);
    const color = typeof tone === "number" ? tone : TONES[tone] ?? TONES.paper;
    const material = new THREE.MeshToonMaterial({ color, gradientMap: this.gradient });
    if (emissive !== null) {
      material.emissive = new THREE.Color(emissive);
      material.emissiveIntensity = 0.9;
    }
    if (opacity < 1) {
      material.transparent = true;
      material.opacity = opacity;
    }
    this.materials.set(key, material);
    return material;
  }

  // A mesh with a pen outline around it.
  inked(geometry, material, { outline = true } = {}) {
    const mesh = new THREE.Mesh(geometry, material);
    if (outline) {
      let smooth = this.outlineGeometries.get(geometry);
      if (!smooth) {
        const copy = geometry.clone();
        copy.deleteAttribute("normal");
        if (copy.getAttribute("uv")) copy.deleteAttribute("uv");
        smooth = mergeVertices(copy, 1e-3);
        smooth.computeVertexNormals();
        this.outlineGeometries.set(geometry, smooth);
      }
      const hull = new THREE.Mesh(smooth, this.outlineMaterial);
      hull.userData.outline = true;
      mesh.add(hull);
    }
    return mesh;
  }

  track(resource) {
    this.disposables.add(resource);
    return resource;
  }

  resize() {
    const w = this.host.clientWidth || window.innerWidth;
    const h = this.host.clientHeight || window.innerHeight;
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = w + "px";
    this.renderer.domElement.style.height = h + "px";
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    // World units per screen pixel at distance 1.
    this.outlineUniforms.uScale.value = (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))) / Math.max(1, h);
    this.dirty = true;
    this.onResize?.(w, h);
  }

  /* ----------------------------------------------------------- tweens */

  tween(ms, update, { easing = ease.inOut, delay = 0, tag = "scene" } = {}) {
    return new Promise((resolve) => {
      if (this.reducedMotion) ms = 0;
      const item = { start: Math.max(performance.now(), this.time) + delay, ms: Math.max(1, ms), update, easing, resolve, tag };
      if (ms <= 0) {
        update(1, 1);
        resolve();
        return;
      }
      this.tweens.add(item);
      this.dirty = true;
    });
  }

  wait(ms, tag = "scene") {
    return this.tween(ms, () => {}, { easing: ease.linear, tag });
  }

  // Leave the object where it is, so a new destination can take over
  // mid-flight without a one-frame snap to the old destination.
  cancel(tag) {
    for (const item of this.tweens) {
      if (item.tag !== tag) continue;
      this.tweens.delete(item);
      item.resolve();
    }
  }

  // Ends every running tween with the tag at its final state.
  finish(tag = "scene") {
    for (const item of [...this.tweens]) {
      if (item.tag !== tag) continue;
      this.tweens.delete(item);
      item.update(1, item.easing(1));
      item.resolve();
    }
    this.dirty = true;
  }

  // Camera move along an arc. `arc` lifts the middle of the path.
  fly(position, target, ms = 1200, { arc = 0, back = 0, easing = ease.inOut, tag = "camera" } = {}) {
    this.cancel(tag);
    const fromPos = this.camera.position.clone();
    const fromLook = this.look.clone();
    const toPos = position.clone();
    const toLook = target.clone();
    const mid = fromPos.clone().lerp(toPos, 0.5);
    mid.y += arc;
    mid.z += back;
    this.cameraGoal = { position: toPos, target: toLook };
    if (ms <= 0) {
      this.camera.position.copy(toPos);
      this.look.copy(toLook);
      this.camera.lookAt(this.look);
      this.dirty = true;
      return Promise.resolve();
    }
    return this.tween(
      ms,
      (_, k) => {
        const a = fromPos.clone().lerp(mid, k);
        const b = mid.clone().lerp(toPos, k);
        this.camera.position.copy(a.lerp(b, k));
        this.look.copy(fromLook).lerp(toLook, k);
        this.camera.lookAt(this.look);
      },
      { easing, tag },
    );
  }

  toScreen(point) {
    const v = point.clone().project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.width, y: (-v.y * 0.5 + 0.5) * this.height, behind: v.z > 1 };
  }

  addTicker(fn) {
    this.tickers.add(fn);
    return () => this.tickers.delete(fn);
  }

  // The landing page stops drawing while its scene is out of view. Running
  // tweens resume where they were instead of jumping to their end.
  pause() {
    if (this.paused) return;
    this.paused = true;
    this.pausedAt = performance.now();
    cancelAnimationFrame(this.raf);
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    const gap = performance.now() - this.pausedAt;
    for (const item of this.tweens) item.start += gap;
    this.prev = 0;
    this.dirty = true;
    this.raf = requestAnimationFrame(this.frame);
  }

  frame(now) {
    if (this.paused) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = this.prev ? Math.min(0.1, (now - this.prev) / 1000) : 0;
    this.prev = now;
    this.time = now;
    let active = this.tweens.size > 0 || this.dirty;
    for (const item of [...this.tweens]) {
      if (now < item.start) continue;
      const t = Math.min(1, (now - item.start) / item.ms);
      item.update(t, item.easing(t));
      if (t >= 1) {
        this.tweens.delete(item);
        item.resolve();
      }
    }
    for (const tick of this.tickers) tick(now / 1000, dt);
    // Pen lines wobble about seven times a second.
    const step = Math.floor(now / 140);
    if (step !== this.outlineUniforms.uStep.value && !this.reducedMotion) {
      this.outlineUniforms.uStep.value = step;
      active = true;
    }
    const idleGap = this.mobile ? 66 : 40;
    if (!active && now - this.lastRender < idleGap) return;
    this.lastRender = now;
    this.dirty = false;
    this.renderer.render(this.scene, this.camera);
    this.onFrame?.();
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.observer?.disconnect();
    this.tweens.clear();
    this.tickers.clear();
    this.materials.forEach(m => m.dispose());
    this.scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
      materials.forEach((material) => {
        if (material.map) material.map.dispose();
        material.dispose();
      });
    });
    this.disposables.forEach((resource) => resource.dispose?.());
    this.gradient.dispose();
    this.outlineMaterial.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

export function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
  } catch {
    return false;
  }
}
