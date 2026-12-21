import * as THREE from "three";
import { BACK_FENCE } from "../site.js";
import { mobiles } from "./mobiles.js";
import { Strokes, randomSource } from "./strokes.js";

const TAU = Math.PI * 2;
const ink = 0x242038;
const gold = 0xffbd38;
const paper = 0xffdea0;
const red = 0xe6422f;

function sky(parent, dusk) {
  const material = new THREE.ShaderMaterial({
    uniforms: { dusk },
    vertexShader: /* glsl */ `
      varying vec2 p;
      void main() {
        p = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 p;
      uniform float dusk;
      // A clean cel-background gradient, no brush texture.
      void main() {
        float t = smoothstep(6.,33.,p.y);
        vec3 day = mix(vec3(.96,.8,.68),vec3(.4,.49,.78),t);
        vec3 night = mix(vec3(.41,.19,.44),vec3(.035,.069,.28),t);
        gl_FragColor = vec4(mix(day,night,dusk),1.);
      }
    `,
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(800, 420), material);
  // Draw the expensive sky last, only where it is still visible.
  sky.renderOrder = 4;
  sky.position.z = -56;
  parent.add(sky);
}

// Pigments ordered from the coolest shade to the sunlit side.
const leaves = [
  [0x191b25, 0x0f2c2b, 0x164433, 0x1d5a4f, 0x3b8558, 0x86a65a, 0xd6cf8c],
  [0x101831, 0x102047, 0x1b3570, 0x22496f, 0x226a72, 0x3b8f80, 0x9dbf92],
  [0x301634, 0x39203f, 0x712235, 0xb02e34, 0xe14226, 0xff761f, 0xffce37],
  [0x281430, 0x3d163a, 0x78203b, 0xa62a4c, 0xe85463, 0xff9d8d, 0xffcc6f],
  [0x282133, 0x49412e, 0x845228, 0xc47819, 0xe9a121, 0xffca29, 0xffea73],
];

// Each clump is a cel cloud of round lobes: an ink contour, then flat
// shade, body and sunlit tones, each stacked a little further toward the
// upper left, where the light comes from. Every tone edge follows the same
// scallops, so the clump reads as foliage with no marks inside it.
function crown(b, rand, x, y, z, r, h, palette, count) {
  // The garden layout depends on how many numbers each clump draws, so
  // take as many as the old leaf scatter did and shape the lobes with a few.
  const draw = Array.from({ length: count * 8 }, rand);
  // One broad mass with a ring of small lobes along its rim, so the edge
  // is a run of shallow scallops rather than a bunch of balls.
  const turn = draw[0] * TAU;
  const lobes = [{ u: 0, v: 0, s: 1.35 }];
  for (let i = 0; i < 9; i++) {
    const t = turn + (i * TAU) / 9 + (draw[i + 1] - 0.5) * 0.3;
    const d = 1.04 + 0.12 * draw[i + 10];
    lobes.push({ u: Math.cos(t) * d, v: Math.sin(t) * d, s: 0.36 + 0.14 * draw[i + 19] });
  }
  // The cloud spans about r across and h up from its middle.
  const size = 0.72;
  const edge = 0.075 * Math.min(r, h);
  // Each tone is the whole cloud, shrunk and moved toward the light, so
  // its edge carries the same scallops. A dab takes its full width.
  const layer = (depth, scale, shift, grow, color) => {
    for (const { u, v, s } of lobes) {
      const a = x + (u * scale - shift) * size * r,
        c = y + (v * scale + shift) * size * h;
      const across = 2 * (s * scale * size * r + grow),
        up = 2 * (s * scale * size * h + grow);
      b.dab(a, c, z + depth, across, up, 0, color, -1);
    }
  };
  layer(-0.012, 1, 0, edge, ink);
  layer(0, 1, 0, 0, palette[2]);
  layer(0.004, 0.86, 0.17, 0, palette[4]);
  layer(0.008, 0.58, 0.4, 0, palette[5]);
}

function tree(b, rand, x, z, h, palette) {
  const sway = (rand() - 0.5) * 1.8;
  const bark = 0x432036;
  // The trunk ends in the middle of the clump nearest its natural top, so
  // it never pokes out above the crown however the clumps fall.
  let top = null;
  const near = (cx, cy, r, height) => Math.hypot((cx - x - sway) / r, (cy - h * 0.8) / height);
  for (let j = 0; j < 7; j++) {
    const angle = j * 2.4;
    const center = x + sway + Math.cos(angle) * h * 0.26;
    const y = h * (0.72 + 0.18 * Math.sin(angle) + rand() * 0.24);
    const front = z + rand() * 0.75;
    // The branch ends just behind its clump, so it shows only in the gaps.
    b.line(x + sway * 0.3, h * 0.24, z, center, y, front - 0.03, h * 0.055, ink);
    const r = h * (0.18 + rand() * 0.2);
    const height = h * (0.22 + rand() * 0.19);
    crown(b, rand, center, y, front, r, height, palette, 68);
    const d = near(center, y, r, height);
    if (!top || d < top.d) top = { d, x: center, y };
  }
  b.line(x, 0, z, top.x, top.y, z, 0.18 * h, bark);
  b.line(x - h * 0.045, 0, z + 0.05, x + (top.x - x) * 0.85, top.y * 0.85, z + 0.05, h * 0.044, 0xa64126);
}

function hills(b, rand) {
  for (let i = 0; i < 900; i++) {
    b.dab(rand() * 162 - 81, 8 + rand() * 36, -52, 0.074 + rand() * 0.139, 0.085, 0.35, paper, 0.65, 2);
  }
  for (let i = -9; i <= 9; i++) {
    const x = i * 9,
      y = 14 + rand() * 10;
    for (let k = 0; k < 85; k++) {
      const dy = Math.sin(k * 4.16) * 1.7 + rand() * 1.65;
      b.dab(
        x + rand() * 10 + dy * 1.25,
        y + dy,
        -50 + k * 0.004,
        rand() * 5 + 0.4,
        0.22 + rand() * 1.46,
        0.21 + rand() * 0.47,
        [0x6a6299, 0x9a84b4, 0xc49aae, 0xdcb2a6, 0xeacdb4, 0xf4e4cc][Math.floor(k / 15)],
        0.61,
      );
    }
  }
  for (let row = 0; row < 3; row++) {
    const z = -44 + row * 5;
    const paints = [
      [0x4f47a1, 0x7665bb, 0x886fa9, 0xe67ba0, 0xffbb96],
      [0x1c3a7c, 0x164eae, 0x2759b2, 0x627ac2, 0x98b6e8],
      [0x132c63, 0x124465, 0x206d82, 0x218c7d, 0x5eada0],
    ][row];
    for (let i = -260; i < 260; i++) {
      const x = i * 0.27;
      const h = 15.7 - 3 * row + Math.sin(x * 0.32 + row * 9) * 2 + Math.cos(x * 0.15 + row) * 2.5;
      b.line(x, -1, z, x - 3, h * 0.94, z, 0.96, paints[0]);
      // Cel mountains: slopes that face the light (rising to the right)
      // get one flat lit tone over their upper half.
      const rise = 0.64 * Math.cos(x * 0.32 + row * 9) - 0.375 * Math.sin(x * 0.15 + row);
      if (rise > 0.06) {
        const t = (0.5 * h + 1) / (0.94 * h + 1);
        b.line(x - 3 * t, 0.5 * h, z + 0.05, x - 3, h * 0.94, z + 0.05, 0.96, paints[2]);
      }
      // Keep the old random draws so the rest of the garden stays put.
      for (let j = 0; j < 5; j++) {
        rand();
        rand();
        rand();
        rand();
        rand();
      }
    }
  }
  b.flush(129);
}

// Blend two 0xRRGGBB colors.
function mixHex(a, b, t) {
  const channel = (shift) => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

// Crooked wooden houses and signal towers uphill from the fence.
function village(b, rand) {
  // Weathered, muted paint so the town stays behind the school.
  const walls = [0x9c6b78, 0x5b7c94, 0xc9a46a, 0x8a7aa8, 0x6f8f8a, 0xb98a7a, 0x7a86b0, 0xd8c08f];
  const tiles = [0x5a3d5c, 0x2c3d66, 0x6b4a4a, 0x2f4f5a, 0x4a3d66, 0x34406e];
  for (let row = 0; row < 2; row++) {
    for (let x = -55; x < 55; x += 2.25 + rand() * 1.3) {
      const z = BACK_FENCE - 13.5 + row * 6 + rand() * 2.5;
      const h = 5.6 + rand() * 4 - row * 2.6 + Math.sin(x * 0.37 + row) * 1.5;
      const w = 1.72 + rand() * 2.05;
      const c = walls[Math.floor(rand() * walls.length)];
      const roof = tiles[Math.floor(rand() * tiles.length)];
      const peak = x + (rand() - 0.5) * 0.63,
        top = h + rand() * 2 + 0.86;
      b.dab(x, h / 2, z, w * 1.2, h * 1.06, 0, ink, 0);
      // Flat wall with a cel shade on the side away from the light.
      const wallShade = mixHex(c, 0x2c2a55, 0.42);
      for (let j = 0; j < 12; j++) {
        const shade = j >= 8 ? wallShade : c;
        b.line(x + w * (j / 12 - 0.46), 0, z + 0.02, x + w * (j / 12 - 0.46), h, z + 0.02, w * 0.15, shade);
      }
      for (let j = 0; j < 13; j++) {
        const s = j / 13;
        b.line(
          x - w * 0.6 * (1 - s) + (peak - x) * s,
          h + (top - h) * s,
          z + 0.07 + j * 0.001,
          x + w * 0.6 * (1 - s) + (peak - x) * s,
          h + (top - h) * s,
          z + 0.07 + j * 0.001,
          (top - h) * 0.19,
          j % 4 ? roof : ink,
        );
      }
      for (const side of [-1, 1]) {
        b.line(x + side * w * 0.64, h - 0.16, z + 0.1, peak, top, z + 0.1, 0.19, side < 0 ? gold : ink);
      }
      for (let y = h - 0.69; y > 1; y -= 1.29) {
        for (let j = -1; j <= 1; j++) {
          const a = x + w * j * 0.27;
          b.dab(a, y, z + 0.14, w * 0.196, 0.96, 0, ink, 0.12);
          b.dab(
            a - 0.04,
            y,
            z + 0.18,
            w * 0.133,
            0.69,
            0,
            rand() > 0.48 ? paper : 0x345997,
            0.04,
            rand() > 0.33 ? 1 : 0,
          );
          b.dab(a, y - 0.49, z + 0.19, w * 0.223, 0.11, 0.025, paper, 0.03);
        }
      }
      if (rand() > 0.56) {
        b.line(peak, top, z, peak, top + 1.1, z, 0.06, ink);
        b.dab(peak, top + 1.12, z, 0.32, 0.31, 0, gold, 0.91, 1);
        b.dab(peak + 0.36, top + 0.78, z, 0.87, 0.32, -0.23, red, 0.52);
      }
    }
    b.flush(106);
  }
}

function flowers(b, rand, x, y, z, r) {
  // Mostly blue, violet and cream; one bed in six is warm.
  const hue = [
    [0x29399c, 0x6f78d8, 0x9cc4f2],
    [0x29399c, 0x6f78d8, 0x9cc4f2],
    [0x46307a, 0x9077c9, 0xcdbfee],
    [0x46307a, 0x9077c9, 0xcdbfee],
    [0x7d6a5c, 0xefe2c4, 0xfff4d8],
    [0x9a3a2c, 0xe0683a, 0xffbe6a],
  ][Math.floor(rand() * 6)];
  const angle = rand() * TAU;
  b.dab(x, y, z, r * 2.2, r * 1.7, angle, hue[0], 0.71);
  for (let i = 0; i < 6; i++) {
    const t = angle + (i * TAU) / 6;
    b.dab(
      x + r * Math.cos(t) * 0.73,
      y + r * Math.sin(t) * 0.63,
      z + 0.012,
      r * 1.56,
      r * (0.59 + rand() * 0.61),
      t + 0.25,
      hue[Math.sin(t) < -0.42 ? 0 : 1],
      0.52,
    );
  }
  b.dab(x - r * 0.54, y + r * 0.65, z + 0.016, r * 0.94, r * 0.39, 0.71, hue[2], 0.32);
  b.dab(x, y, z + 0.023, r * 0.85, r * 0.74, 0.24, ink, 0.81);
  b.dab(x - r * 0.18, y + r * 0.19, z + 0.026, r * 0.36, r * 0.28, 0.24, paper, 0.63, 0.52);
}

function verge(b, rand, x, z, h) {
  const colors = leaves[Number(rand() > 0.47)];
  if (Math.abs(z) < 7) {
    // Broken contact shadow under small clumps rooted in the bare earth.
    for (let i = 0; i < 4; i++) {
      b.add(
        x + h * 0.22,
        0.002,
        z + h * (0.21 * i - 0.32),
        h * (0.86 + 0.17 * Math.sin(i * 4)),
        0,
        -0.19 * h,
        0,
        0,
        0.2 * h,
        i % 2 ? 0x804053 : 0x683c56,
        0.66,
      );
    }
  }
  crown(b, rand, x, 0.06, z, h * 0.95, h * 0.81, colors, 52);
  for (let j = 0; j < 14; j++) {
    const side = rand() - 0.5;
    const top = h * (0.42 + rand() * 0.72);
    const tip = x + side * h * 1.8;
    const front = z + 0.4 * h + rand() * 0.26;
    b.line(x + side * h, -0.05, front, tip, top, front, 0.024 * h, colors[5]);
    for (let k = 1; k <= 4; k++) {
      const u = k % 2 ? 1 : -1;
      b.dab(
        x + side * h * (1 + 0.14 * k) + u * 0.085 * h,
        top * k * 0.18,
        front + 0.01,
        h * (0.25 + rand() * 0.16),
        h * 0.08,
        u * (0.53 + rand() * 0.7),
        // Leaves darken toward the roots and lighten toward the tip.
        colors[Math.min(6, Math.floor(1.5 + k * 0.85 + rand() * 1.3))],
        0.87,
      );
    }
    if (j < 4) flowers(b, rand, tip, top, front + 0.02, h * (0.048 + rand() * 0.12));
    else b.dab(tip, top, front + 0.01, h * 0.12, h * 0.064, 1.4, gold, 0.52);
  }
}

// Painted toy trim on the school fence, with a rough gold edge, little
// brass pins and repeating suns. Keep it in the same draw as the lamps.
function trim(b, rails) {
  const colors = [0x175250, 0x272655, 0xa12c2f, 0x234b8c];
  const rand = randomSource(78);
  rails.forEach(({ position: { x, y, z }, geometry }, i) => {
    const { width, depth } = geometry.parameters;
    const front = z + depth / 2 + 0.003;
    const half = width / 2;
    for (const side of [-1, 1]) {
      const mid = x + side * half * 0.5;
      const c = colors[(i + side + 1) % colors.length];
      b.dab(mid, y, front, half * 1.08, 0.31, 0, ink, 0.01);
      b.dab(mid, y, front + 0.005, half * 1.05, 0.255, 0, c, 0.016);
      b.dab(mid, y + 0.123, front + 0.009, half * 1.12, 0.029, 0.007, gold, 0.027);
      for (let j = -2; j <= 2; j++) {
        const a = mid + j * half * 0.186;
        const r = 0.034 * (1 + 0.16 * rand());
        if (j % 2) {
          b.dab(a, y, front + 0.011, 0.193, 0.164, 0.7, ink, 1);
          b.dab(a, y, front + 0.013, 0.151, 0.134, 0.62, gold, 0.96);
          b.dab(a, y, front + 0.015, 0.069, 0.071, 0.08, c, 0.88);
        } else {
          b.dab(a, y, front + 0.012, r * 2.2, r * 2, 0.14, paper, 0.94);
        }
        b.dab(a + 0.08, y - 0.082, front + 0.015, rand() * 0.37, 0.019, 0.09, paper, 0.66);
      }
    }
  });
}

export function garden(site, dusk) {
  const rand = randomSource(814);
  const scatter = randomSource(36);
  const b = new Strokes(site.root, dusk);
  sky(site.root, dusk);
  mobiles(b, site, dusk);
  trim(b, site.landscape.rails);
  b.flush();
  hills(b, rand);
  village(b, rand);
  for (let block = -4; block < 4; block++) {
    for (let j = 0; j < 7; j++) {
      const x = block * 10 + j * 1.55;
      const back = j % 2;
      tree(
        b,
        rand,
        x,
        BACK_FENCE - 1.3 - rand() * 2 - back * 4,
        2.1 + rand() * 2.3 + back * 1.44,
        leaves[[0, 1, 0, 1, 1, 0, 4][Math.floor(rand() * 7)]],
      );
    }
    for (let i = 0; i < 10; i++) {
      const x = block * 10 + i;
      // Fallen petals collect along the verge, leaving the build area clear.
      if (Math.abs(x) < 30) {
        for (let j = 0; j < 9; j++) {
          const z = j % 3 ? 6.3 - scatter() ** 2 * 0.8 : BACK_FENCE + 0.6 + scatter() ** 2 * 0.6;
          const r = 0.022 + scatter() ** 2 * 0.12;
          b.add(
            x + scatter(),
            0.004,
            z,
            r,
            0,
            r * (0.7 - 1.4 * scatter()),
            0,
            0,
            r * 0.48,
            [paper, 0x9a8fc8, 0x555290, paper, gold][j % 5],
            0.62,
          );
        }
      }
      verge(b, rand, x, BACK_FENCE - 0.9, 1.1 + rand() * 0.86);
      if (i % 3 === 0) verge(b, rand, x, BACK_FENCE + 0.5, 0.31 + rand() * 0.37);
      verge(b, rand, x, 9.63 + 0.32 * Math.sin(x * 3), 0.77 + rand() * 1.04 + 0.45 * Math.cos(x * 1.26));
      if (i % 2 === 0) verge(b, rand, x, 11.2, 0.9 + rand() * 0.97);
      // A low planting strip runs along the street edge, open at the entrance.
      if (Math.abs(x) > 3.4 && Math.abs(x) < 28 && i % 3 === 0)
        verge(b, rand, x + (rand() - 0.5), 6.34, 0.22 + rand() * 0.52);
      if (Math.abs(x) > 28) verge(b, rand, x, 1, 1.2 + rand() * 1.8);
    }
    b.flush();
  }
}
