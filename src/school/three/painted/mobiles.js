import * as THREE from "three";
import { BACK_FENCE } from "../site.js";
import { randomSource } from "./strokes.js";
import { group } from "../kit.js";

const brass = 0xffba30;
const ink = 0x24203a;
const cream = 0xffedbd;

// Painted wooden mobiles on the high wire. The body hangs from the pin,
// the hinged wing lags behind it, and the tail balances the head.
function songbird(site, x, y, z, side, shell, wing) {
  const { box, drum, ball, hoop, bar } = site.kit;
  const frame = group(site.root, x, y, z);
  frame.rotation.y = side * 0.32;
  const bird = group(frame, 0, -1.17, 0);
  bird.scale.x = side;
  bar(frame, ink, [0, 0, 0], [0, -0.84, 0], 0.022);
  hoop(frame, brass, 0, -0.81, 0, 0.126, 0.035);
  ball(bird, shell, 0, 0, 0, 0.59, 0.413, 0.34);
  ball(bird, cream, 0.126, -0.112, 0, 0.457, 0.31, 0.329, false);
  const head = group(bird, 0.39, 0.288, 0);
  ball(head, shell, 0, 0, 0, 0.362, 0.354, 0.318);
  drum(head, brass, 0.406, -0.026, 0, 0.022, 0.33, 0.133, 6).rotation.z = -Math.PI / 2;
  ball(head, cream, 0.074, 0.046, 0.266, 0.16, 0.16, 0.065, false);
  ball(head, ink, 0.088, 0.046, 0.313, 0.084, 0.104, 0.037, false);
  ball(head, cream, 0.119, 0.087, 0.347, 0.026, 0.026, 0.015, false);
  box(head, wing, -0.21, 0.302, 0, 0.16, 0.284, 0.107, 0.04).rotation.z = 0.81;
  for (let j = 0; j < 3; j++) {
    const plume = box(bird, [wing, brass, shell][j], -0.62, 0.095 + j * 0.076, 0.031 * j, 0.68, 0.163, 0.185, 0.04);
    plume.rotation.z = -0.17 - j * 0.24;
  }
  const hinge = group(bird, 0.104, 0.027, 0.31);
  ball(hinge, wing, -0.16, 0, 0, 0.405, 0.228, 0.091);
  ball(hinge, brass, 0, 0, 0.084, 0.104, 0.104, 0.036, false);
  ball(hinge, ink, 0, 0, 0.114, 0.046, 0.046, 0.019, false);
  for (let j = 0; j < 3; j++) {
    box(hinge, cream, -0.184 - j * 0.097, 0.014, 0.089, 0.039, 0.19 - j * 0.03, 0.022, 0, false).rotation.z = -0.36;
  }
  const e = site.engine;
  if (!e.reducedMotion) {
    e.addTicker((time) => {
      const t = time * 1.81 + x;
      frame.rotation.z = 0.139 * Math.sin(t) + 0.027 * Math.sin(t * 2.3);
      head.rotation.z = 0.22 * Math.sin(t + 0.6);
      hinge.rotation.z = -0.36 + 0.26 * Math.sin(t - 1.1);
    });
  }
}

export function mobiles(b, site, dusk) {
  const lamps = [];
  // Behind the buildings, along the rear fence, out of the paths of the
  // cranes and moving tools. They show in the gaps between the buildings.
  for (const [left, right, perch] of [
    [-26.8, -12.9, 0.68],
    [12.9, 26.8, 0.38],
  ]) {
    const z = BACK_FENCE + 1.3;
    for (const x of [left, right]) {
      b.line(x, 0, z, x, 6, z, 0.154, ink);
      b.line(x - 0.028, 0, z + 0.01, x - 0.028, 6, z + 0.01, 0.053, brass);
      b.dab(x, 6, z, 0.39, 0.36, 0, brass, 0.78, 1);
    }
    const sag = (t) => 5.8 - 5.65 * t * (1 - t);
    const at = (t) => left + (right - left) * t;
    for (let i = 1; i <= 32; i++) {
      const t = i / 32;
      b.line(at(t - 1 / 32), sag(t - 1 / 32), z, at(t), sag(t), z, 0.057, ink);
      if (i === 32 || i % 2 || Math.abs(t - perch) < 0.05) continue;
      const x = at(t),
        y = sag(t);
      lamps.push(x, y - 0.23, z + 0.08);
      b.line(x, y, z, x, y - 0.16, z, 0.049, ink);
      b.dab(x, y - 0.21, z, 0.244, 0.18, 1.57, ink, 0.72);
      b.dab(x, y - 0.23, z + 0.01, 0.19, 0.145, 1.57, i % 4 ? cream : brass, 0.73, 1);
      b.dab(x - 0.03, y - 0.2, z + 0.02, 0.1, 0.066, 1.39, 0xfff6ce, 0.52, 1);
    }
    const warm = left < 0;
    songbird(site, at(perch), sag(perch), z, warm ? 1 : -1, warm ? 0xe93620 : 0xffad18, warm ? 0x147786 : 0x24499b);
  }
  eveningLight(site, dusk, lamps);
}

// One point draw for the amber pools around the hanging bulbs and the
// fireflies above the flowers. All positions are in campus coordinates.
function eveningLight(site, dusk, lamps) {
  const rand = randomSource(902);
  const e = site.engine;
  const geometry = new THREE.BufferGeometry();
  const count = lamps.length / 3;
  for (let i = 0; i < 205; i++) {
    lamps.push(rand() * 60 - 30, 0.46 + rand() ** 2 * 7, rand() > 0.44 ? BACK_FENCE + 0.9 : 6 + rand() * 3);
  }
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(lamps, 3));
  const phase = { value: 0 };
  const material = new THREE.ShaderMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    uniforms: { phase, height: { value: 1 }, dusk },
    vertexShader: /* glsl */ `
      uniform float phase, height;
      varying float intensity, halo;
      void main() {
        float id = float(gl_VertexID);
        halo = 1. - step(${count}.0, id);
        float t = phase + id * 7.68;
        vec3 p = position;
        if (halo == 0.) {
          p.xy += vec2(.38*sin(.67*t),.27*cos(t)+.11*sin(1.7*t));
        }
        vec4 eye = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix * eye;
        gl_PointSize = mix(.44,1.54,halo)*height*projectionMatrix[1][1]/(-2.*eye.z);
        intensity = mix(.55+.45*sin(t*1.73),.82,halo)*smoothstep(1.,4.,-eye.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float dusk;
      varying float intensity, halo;
      void main() {
        float r = length(gl_PointCoord - .5)*2.;
        float edge = max(0.,1.-r);
        float shine = edge*edge*edge;
        float core = 1.-smoothstep(.09,.22,r);
        vec3 tint = vec3(1.,.47,.09) * shine + vec3(1.,.88,.4)*core;
        gl_FragColor = vec4(tint, intensity * mix(.13,.93,dusk));
      }
    `,
  });
  const lights = new THREE.Points(geometry, material);
  lights.onBeforeRender = () => {
    material.uniforms.height.value = e.renderer.domElement.height;
  };
  site.root.add(lights);
  if (!e.reducedMotion)
    e.addTicker((time) => {
      phase.value = time;
    });
}
