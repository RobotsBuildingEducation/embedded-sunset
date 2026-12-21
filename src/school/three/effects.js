import * as THREE from "three";

// Physical work effects, one draw per builder: welding sparks that fall
// under gravity, paint mist from a spray head and dust where masonry is
// set. Positions come from the clock, so a replay is deterministic.
const vertex = /* glsl */ `
  attribute float size;
  attribute vec4 look;
  attribute vec3 tint;
  uniform float viewport;
  uniform float grow;
  varying vec4 vLook;
  varying vec3 vTint;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * view;
    gl_PointSize = size * grow * viewport * projectionMatrix[1][1] / max(.1, -view.z);
    vLook = look;
    vTint = tint;
  }
`;

// Flat cel shapes: round puffs and drops, or four-point sparks, with a
// paler core. Sparks also get a hard halo so they read on pale walls.
const fragment = /* glsl */ `
  uniform float dusk;
  varying vec4 vLook;
  varying vec3 vTint;
  void main() {
    vec2 p = gl_PointCoord * 2. - 1.;
    float a = vLook.y;
    p = mat2(cos(a), sin(a), -sin(a), cos(a)) * p;
    float d = length(p) - .45;
    float core = -.2;
    if (vLook.x > .5) {
      d = (sqrt(abs(p.x)) + sqrt(abs(p.y)) - .82) * .55;
      core = -.08;
    }
    float fill = step(d, 0.);
    float halo = step(d, .22) * (1. - fill) * vLook.w;
    if (fill + halo < .5) discard;
    vec3 color = mix(vTint, mix(vTint, vec3(1.), .6), step(d, core) * vLook.z);
    gl_FragColor = vec4(color * (1. + .1 * dusk), fill > .5 ? 1. : .4);
  }
`;

const template = new THREE.ShaderMaterial({
  vertexShader: vertex,
  fragmentShader: fragment,
  uniforms: { viewport: { value: 400 }, grow: { value: 1 }, dusk: { value: 0 } },
  transparent: true,
  depthWrite: false,
});
const buffer = new THREE.Vector2();
const COUNT = 40;
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const sparks = [0xffd35a, 0xff9a3c, 0xfff6d8].map((c) => new THREE.Color(c));
const water = [0x50cbff, 0xb9f7ff, 0x54eaff].map((c) => new THREE.Color(c));
const dust = [0xd9c9a8, 0xbfb3a0, 0xe8dcc4].map((c) => new THREE.Color(c));

export class Effects {
  constructor(parent) {
    const geometry = new THREE.BufferGeometry();
    this.position = new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3);
    this.size = new THREE.BufferAttribute(new Float32Array(COUNT), 1);
    this.look = new THREE.BufferAttribute(new Float32Array(COUNT * 4), 4);
    this.tint = new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3);
    for (const a of [this.position, this.size, this.look, this.tint]) {
      a.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute(a === this.position ? "position" : a === this.size ? "size" : a === this.look ? "look" : "tint", a);
    }
    this.material = template.clone();
    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    this.points.onBeforeRender = (renderer) => {
      renderer.getDrawingBufferSize(buffer);
      this.material.uniforms.viewport.value = buffer.y / 2;
    };
    this.points.visible = false;
    parent.add(this.points);
    this.paint = new THREE.Color();
  }

  setDusk(uniform) {
    this.material.uniforms.dusk = uniform;
  }

  // kind: "sparks", "mist", "dust" or null. origin and toward are in the
  // builder's space; strength fades the whole effect in and out.
  update(kind, origin, toward, strength, time, grow, paint) {
    this.points.visible = Boolean(kind) && strength > 0.01;
    if (!this.points.visible) return;
    this.material.uniforms.grow.value = grow;
    if (paint !== undefined) this.paint.setHex(paint);
    const { position, size, look, tint } = this;
    const aim = toward.clone().sub(origin);
    for (let i = 0; i < COUNT; i++) {
      const r1 = hash(i),
        r2 = hash(i + 17),
        r3 = hash(i + 41);
      let x = origin.x,
        y = origin.y,
        z = origin.z,
        s = 0,
        color = sparks[i % 3];
      if (kind === "sparks") {
        // Short, fast arcs that fall away from the torch tip.
        const u = (((time * 2.6 + r1) % 1) + 1) % 1;
        const a = r2 * Math.PI * 2;
        const v = 0.7 + r3 * 0.9;
        x += Math.cos(a) * v * u * 0.55;
        z += Math.sin(a) * v * u * 0.55;
        y += 0.5 * v * u - 1.6 * u * u;
        s = 0.085 * (1 - u) * strength;
        look.setXYZW(i, 1, a + u * 4, 1, 1);
      } else if (kind === "water") {
        const u = (time * 2.9 + r1) % 1;
        x += aim.x * u + 0.31 * (r2 - 0.5) * u;
        y += aim.y * u + 0.61 * u * (1-u);
        z += aim.z * u + 0.21 * (r3 - 0.5) * u;
        color = water[i%3];
        s = (0.079 + 0.044*r2) * strength;
        look.setXYZW(i, 0,0,1,0);
      } else if (kind === "mist") {
        // A cone of paint from the nozzle that spreads as it lands.
        const u = (((time * 3.2 + r1) % 1) + 1) % 1;
        const spread = 0.22 * u;
        x += aim.x * u + (r2 - 0.5) * spread * 2;
        y += aim.y * u + (r3 - 0.5) * spread * 2;
        z += aim.z * u + (hash(i + 7) - 0.5) * spread;
        s = (0.05 + 0.05 * u) * strength;
        color = this.paint;
        look.setXYZW(i, 0, 0, 0, 0);
      } else {
        // Slow puffs that rise and grow where a block is set.
        const u = (((time * 1.3 + r1) % 1) + 1) % 1;
        x += (r2 - 0.5) * 0.5 * u;
        z += (r3 - 0.5) * 0.4 * u;
        y += 0.35 * u;
        s = (0.08 + 0.16 * u) * (1 - u) * strength * 1.6;
        color = dust[i % 3];
        look.setXYZW(i, 0, 0, 0.5, 0);
      }
      position.setXYZ(i, x, y, z);
      size.setX(i, s);
      tint.setXYZ(i, color.r, color.g, color.b);
    }
    for (const a of [position, size, look, tint]) a.needsUpdate = true;
  }
}
