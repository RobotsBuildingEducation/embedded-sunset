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
    // One matte, ambient-tinted family: every pigment gives up some chroma
    // to a shared lavender grey before it reaches the canvas.
    vec3 lit = mix(tint.rgb, dark, dusk);
    float value = dot(lit, vec3(.26,.58,.16));
    float lamp = min(1., tint.a) * dusk;
    lit = mix(value * mix(vec3(.97,.95,1.07), vec3(.9,.92,1.12), dusk), lit, mix(.78, 1., lamp));
    // Haze takes the trees, town and hills back into the sky, so the
    // crew and the near flowers keep the only clear color.
    float distanceTint = smoothstep(9., 44., -view.z) * .4;
    vec3 air = mix(vec3(.66,.6,.78), vec3(.11,.11,.3), dusk);
    color = mix(lit, air, distanceTint);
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
    // Each mark is a clean cel shape with a slight hand-drawn wobble:
    // no bristles, no scumbled edge, one flat color.
    float margin;
    if (taper < 0.) {
      // A round lobe, for the scalloped tree and bush clumps.
      margin = .98 - length(p) - .015*sin(atan(p.y, p.x)*3. + id*6.);
    } else {
      float curve = (1.-p.x*p.x) * (seed.x-.5);
      p.y += curve*(.17+.96*taper)*.5 + .02*sin(p.x*5.+id*3.);
      float end = abs(p.x) + p.y*p.y*taper;
      margin = min(.98 - end, .91 - abs(p.y));
    }
    if (margin < 0.) discard;
    // Shapes of one tone merge into a single flat fill; tone bands and
    // the ink contour shapes, not edge lines, keep the forms apart.
    vec3 pigment = color;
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
