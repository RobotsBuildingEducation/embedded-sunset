import * as THREE from "three";
import { hash } from "./pigment.js";

// A stroke is a small oriented strip of geometry. Its two ends can live
// at different depths, so the marks follow the forms as the camera moves.
// One instanced draw per stand of trees, town block or patch of flowers.
const vertex = /* glsl */ `
  attribute vec3 center;
  attribute vec3 axis;
  attribute vec3 spread;
  attribute vec4 tint;
  attribute vec2 style;
  uniform float dusk;
  varying vec3 color;
  varying vec2 point;
  varying vec2 tip;
  void main() {
    if (tint.a > 1. && dusk < .5) { gl_Position = vec4(0.,0.,-2.,1.); return; }
    vec3 p = center + position.x * axis + position.y * spread;
    // Keep the near bank below the line of sight to the work area.
    // Ground-level shots look through the flowers, overhead shots over them.
    if (center.z > 8.) {
      float slope = cameraPosition.y / max(1.,cameraPosition.z - 1.2);
      float height = clamp(slope*2.05-.07, .14, 1.);
      p.y = p.y*sqrt(height) - .51*(1.-height);
    }
    vec4 view = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * view;
    point = position.xy;
    tip = style;
    float luma = dot(tint.rgb, vec3(.26,.58,.16));
    vec3 dark = tint.rgb * vec3(.29,.42,.77) + vec3(.047,.032,.21) * luma;
    dark = mix(dark, vec3(1.,.68,.26) * (.7 + .3 * tint.r), min(1.,tint.a));
    // Cool the far hills, keeping the flower bank and crew in clear focus.
    float distanceTint = smoothstep(9., 48., -view.z) * .163;
    vec3 air = mix(vec3(.55,.37,.59), vec3(.09,.08,.29), dusk);
    color = mix(mix(tint.rgb, dark, dusk), air, distanceTint);
  }
`;

const fragment = /* glsl */ `
  varying vec3 color;
  varying vec2 point;
  varying vec2 tip;
  uniform float dusk;
  ${hash}
  void main() {
    vec2 p = point;
    float id = tip.x;
    float taper = tip.y;
    vec3 seed = fract(id * vec3(.29417,.73523,.89373));
    // Pull the bristles along a curve. A few hairs split away from
    // the loaded side of the brush as the paint runs out.
    float curve = (1.-p.x*p.x) * (seed.x-.5);
    p.y += curve*(.17+.96*taper) + .042*sin(p.x*7.+id);
    p.x += p.y*(seed.z-.5)*.27;
    float detail = 1. - smoothstep(.55,1.9,19.*fwidth(p.y));
    float coarse = 1. - smoothstep(.42,1.93,8.*fwidth(p.y));
    float ridge = noiseAt(vec2(id, floor(p.y * 19.)));
    float grain = mix(.5,noiseAt(floor(p * vec2(87.,37.)) + id),.12+.77*detail);
    float scuff = mix(.5,noiseAt(floor(p * vec2(9.,8.)) + id),.32+.68*coarse);
    float bristle = mix(ridge, grain, .24);
    float end = abs(p.x) + p.y*p.y*taper;
    float tooth = mix(.5,bristle,.22+.78*detail);
    float margin = min(.78+.32*tooth+.094*scuff-end,.79+.127*grain+.114*scuff-abs(p.y));
    if (margin < 0.) discard;

    // A filament of a different color travels along one edge. The other
    // edge gathers a little dark paint underneath a raised knife mark.
    vec3 loaded = seed.y < .38 ? vec3(.987,.61,.116) : vec3(.24,.36,.94);
    if (seed.y > .73) loaded = vec3(.904,.187,.295);
    loaded = mix(loaded, loaded * vec3(.42,.48,.78), dusk);
    float split = smoothstep(.72,.89,p.y+.28*tooth+.084*scuff);
    float depth = 1. - smoothstep(.008,.128,margin);
    float peak = smoothstep(.71,.89,bristle) * (.12+.88*detail);
    vec3 pigment = mix(color, loaded, split*(.14+.47*seed.x));
    pigment += (.21*(tooth-.5) + .104*(scuff-.5) + .054*(grain-.5)) * (.32+color);
    pigment += peak * vec3(.225,.205,.132) * (.24+.85*color);
    pigment *= 1. - .33*depth*(1.-split);
    gl_FragColor = vec4(pigment, 1.);
  }
`;

// Repeatable across theme switches, camera cuts and the two languages.
export function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export class Strokes {
  constructor(parent, dusk) {
    this.parent = parent;
    this.material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { dusk },
      side: THREE.DoubleSide,
    });
    this.layers = new Map();
    this.point = new THREE.Vector3();
  }

  // Two half axes, pigment, optional lamp light and taper.
  add(x, y, z, ax, ay, az, bx, by, bz, ink, taper = 0.6, light = 0) {
    // Keep the near and far banks separate so the frustum can discard
    // thousands of foreground strokes when the camera looks up.
    const layer = Math.floor(z / 8);
    if (!this.layers.has(layer)) {
      this.layers.set(layer, { data: [], bounds: new THREE.Box3() });
    }
    const { data, bounds } = this.layers.get(layer);
    const dx = Math.abs(ax) + Math.abs(bx),
      dy = Math.abs(ay) + Math.abs(by),
      dz = Math.abs(az) + Math.abs(bz);
    bounds.expandByPoint(this.point.set(x - dx, y - dy, z - dz));
    bounds.expandByPoint(this.point.set(x + dx, y + dy, z + dz));
    data.push(
      x,
      y,
      z,
      ax,
      ay,
      az,
      bx,
      by,
      bz,
      (ink >> 16) / 255,
      ((ink >> 8) & 255) / 255,
      (ink & 255) / 255,
      light,
      data.length % 1049,
      taper,
    );
  }

  dab(x, y, z, length, width, angle, ink, taper, light) {
    const c = Math.cos(angle) * 0.5,
      s = Math.sin(angle) * 0.5;
    this.add(x, y, z, c * length, s * length, 0, -s * width, c * width, 0, ink, taper, light);
  }

  line(x, y, z, x1, y1, z1, width, ink, taper = 0) {
    const u = x1 - x,
      v = y1 - y;
    const k = (0.5 * width) / (Math.hypot(u, v) || 1);
    this.add(x + u / 2, y + v / 2, (z + z1) / 2, u * 0.56, v * 0.56, (z1 - z) * 0.56, -v * k, u * k, 0, ink, taper);
  }

  flush(repeat = 0) {
    for (const { data, bounds } of this.layers.values()) {
      const strip = this.batch(data, bounds);
      // The oblique map shots see beyond the ends of the lot. Reuse
      // distant scenery on either side with no extra geometry buffers.
      if (repeat) {
        for (const direction of [-1, 1]) {
          const copy = strip.clone();
          copy.position.x = direction * repeat;
          copy.position.z = -0.4;
          this.parent.add(copy);
        }
      }
    }
    this.layers.clear();
  }

  batch(data, bounds) {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    const buffer = new THREE.InstancedInterleavedBuffer(new Float32Array(data), 15);
    geometry.instanceCount = buffer.count;
    geometry.boundingSphere = bounds.getBoundingSphere(new THREE.Sphere());
    for (const [name, size, offset] of [
      ["center", 3, 0],
      ["axis", 3, 3],
      ["spread", 3, 6],
      ["tint", 4, 9],
      ["style", 2, 13],
    ]) {
      geometry.setAttribute(name, new THREE.InterleavedBufferAttribute(buffer, size, offset));
    }
    const mesh = new THREE.Mesh(geometry, this.material);
    mesh.renderOrder = 3;
    this.parent.add(mesh);
    return mesh;
  }
}
