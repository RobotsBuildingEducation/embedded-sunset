import * as THREE from "three";
import { mobiles } from "./mobiles.js";
import { brush } from "./pigment.js";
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
      ${brush}
      void main() {
        vec3 m = strokes(p * vec2(.25,.33));
        float t = smoothstep(6.,33.,p.y + m.x + m.y * 3.);
        vec3 day = mix(vec3(1.,.67,.38),vec3(.10,.29,.71),t);
        vec3 night = mix(vec3(.41,.19,.44),vec3(.035,.069,.28),t);
        gl_FragColor = vec4(mix(day,night,dusk) + (.12*m.x + .084*m.z + .11*m.y),1.);
      }
    `,
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(800, 420), material);
  // Draw the expensive sky last, only where it is still visible.
  sky.renderOrder = 4;
  sky.position.z = -56;
  parent.add(sky);
}

// Pigments ordered from the coolest underpainting to the sunlit tips.
const leaves = [
  [0x191b25, 0x0f2c2b, 0x164433, 0x156151, 0x2d934a, 0xa1bd25, 0xffce28],
  [0x101831, 0x102047, 0x133578, 0x184678, 0x156875, 0x169b77, 0x98c141],
  [0x301634, 0x39203f, 0x712235, 0xb02e34, 0xe14226, 0xff761f, 0xffce37],
  [0x281430, 0x3d163a, 0x78203b, 0xa62a4c, 0xe85463, 0xff9d8d, 0xffcc6f],
  [0x282133, 0x49412e, 0x845228, 0xc47819, 0xe9a121, 0xffca29, 0xffea73],
];

// Scatter short strokes over the near hemisphere of each crown. Marks
// curl around the branch tips and get smaller at the sunny outer edge.
function crown(b, rand, x, y, z, r, h, palette, count) {
  b.dab(x, y, z, r * 2.1, h * 2, 0.14, palette[1], 0.83);
  for (let i = 0; i < count; i++) {
    const t = rand() * TAU;
    const rad = Math.sqrt(rand());
    const dx = Math.sin(t) * rad,
      dy = Math.cos(t) * rad;
    const depth = Math.sqrt(1 - rad * rad);
    const sun = dy * 0.34 - dx * 0.24 + 0.14 * Math.sin(t * 5) + 0.45 * rand() + 0.1 * depth;
    const pick = Math.max(0, Math.min(6, Math.floor(1.2 + sun * 5.4)));
    const length = (0.14 + 0.5 * rand()) * r * (1.25 - 0.37 * rad);
    b.dab(
      x + dx * r,
      y + dy * h,
      z + depth * r * 0.57 + 0.02 * rand(),
      length,
      length * (0.16 + rand() ** 1.42 * 0.59),
      -t + 0.21 + rand() * 1.36,
      palette[pick],
      rand() * 0.72,
    );
  }
}

// A few very small, bright cuts of paint on top of the broad strokes.
// Follow the shape of the crown and carry contrasting colors across it.
function tips(b, rand, x, y, z, r, h, palette) {
  const accent = [0xffc118, 0x2056d1, 0xf3a0bc, 0xf64921, 0x17b993][Math.floor(rand() * 5)];
  for (let i = 0; i < 7; i++) {
    const t = rand() * TAU,
      d = rand() * 0.6 + 0.22;
    const a = x + Math.sin(t) * d * r,
      c = y + Math.cos(t) * d * h;
    const front = z + r * (Math.sqrt(1 - d * d) * 0.57 + 0.07);
    const angle = 0.7 - t;
    const len = r * (rand() * 0.45 + 0.14);
    const hue = rand() < 0.36 ? accent : palette[i % 2 ? 1 : 5];
    b.dab(a, c, front, len, 0.089 * r, angle, hue, 0.73);
    b.dab(a + 0.041 * r, c + 0.038 * r, front + 0.01, len * 0.86, 0.021 * r, angle + 0.21, i % 2 ? paper : ink, 0.68);
    if (i % 2) continue;
    for (let j = 0; j < 4; j++) {
      const s = r * (0.027 + 0.094 * rand());
      b.dab(
        a + (0.5 - rand()) * r * 0.41,
        c + (0.5 - rand()) * r * 0.36,
        front + 0.02,
        s,
        s * 0.74,
        t,
        j === 0 ? paper : hue,
        0.83,
      );
    }
  }
}

function tree(b, rand, x, z, h, palette) {
  const finish = randomSource(x * 52317);
  const sway = (rand() - 0.5) * 1.8;
  const bark = 0x432036;
  b.line(x, 0, z, x + sway, h * 0.88, z, 0.18 * h, bark);
  b.line(x - h * 0.045, 0, z + 0.05, x + sway, h * 0.74, z + 0.05, h * 0.044, 0xa64126);
  for (let j = 0; j < 7; j++) {
    const angle = j * 2.4;
    const center = x + sway + Math.cos(angle) * h * 0.26;
    const y = h * (0.72 + 0.18 * Math.sin(angle) + rand() * 0.24);
    const front = z + rand() * 0.75;
    b.line(x + sway * 0.3, h * 0.24, z, center, y, front, h * 0.055, ink);
    const r = h * (0.18 + rand() * 0.2);
    const height = h * (0.22 + rand() * 0.19);
    crown(b, rand, center, y, front, r, height, palette, 68);
    tips(b, finish, center, y, front, r, height, palette);
  }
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
        [0x695799, 0xba71a0, 0xeb8783, 0xffb269, 0xffda90, 0xffedbc][Math.floor(k / 15)],
        0.61,
      );
    }
  }
  for (let row = 0; row < 3; row++) {
    const z = -41 + row * 6;
    const paints = [
      [0x4f47a1, 0x7665bb, 0x886fa9, 0xe67ba0, 0xffbb96],
      [0x1c3a7c, 0x164eae, 0x2759b2, 0x627ac2, 0x98b6e8],
      [0x132c63, 0x124465, 0x206d82, 0x218c7d, 0x5eada0],
    ][row];
    for (let i = -260; i < 260; i++) {
      const x = i * 0.27;
      const h = 15.7 - 3 * row + Math.sin(x * 0.32 + row * 9) * 2 + Math.cos(x * 0.15 + row) * 2.5;
      const slope = Math.cos(x * 0.32 + row * 9) * 0.82 - Math.sin(x * 0.15 + row) * 0.43;
      b.line(x, -1, z, x - 3, h * 0.94, z, 0.96, paints[0]);
      for (let j = 0; j < 5; j++) {
        const y = h - rand() * 7;
        b.dab(
          x - 3,
          y,
          z + 0.1 + j * 0.04,
          1.01 + rand() * 3.7,
          0.3 + rand() * 0.83,
          -1.13 + rand() * 0.72 - slope * 0.68,
          paints[Math.max(0, Math.floor(3.7 + (y - h) * 0.51 + rand()))],
          0.28,
        );
      }
    }
  }
  b.flush(129);
}

// Crooked wooden houses and signal towers uphill from the fence.
function village(b, rand) {
  const walls = [0xb34848, 0x29778b, 0xffb23c, 0x81629f, 0xeb7231, 0xecaa69, 0xee6758, 0xffcf72];
  const tiles = [0x893246, 0x1a386c, 0xa73929, 0x194855, 0x722e55, 0x1f3277];
  for (let row = 0; row < 2; row++) {
    for (let x = -55; x < 55; x += 2.25 + rand() * 1.3) {
      const z = -25 + row * 6 + rand() * 2.5;
      const h = 5.6 + rand() * 4 - row * 2.6 + Math.sin(x * 0.37 + row) * 1.5;
      const w = 1.72 + rand() * 2.05;
      const c = walls[Math.floor(rand() * walls.length)];
      const roof = tiles[Math.floor(rand() * tiles.length)];
      const peak = x + (rand() - 0.5) * 0.63,
        top = h + rand() * 2 + 0.86;
      b.dab(x, h / 2, z, w * 1.2, h * 1.06, 0, ink, 0);
      for (let j = 0; j < 12; j++) {
        const shade = j >= 9 ? roof : c;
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
  const hue = [
    [0x87223b, red, 0xff8f27],
    [0xd65011, gold, 0xffea82],
    [0x743258, 0xff7191, 0xffb589],
    [0x29399c, 0x7079ec, 0x82c6ff],
  ][Math.floor(rand() * 4)];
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
        colors[Math.floor(rand() * 6)],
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
        -9 - rand() * 2 - back * 4,
        2.1 + rand() * 2.3 + back * 1.44,
        leaves[[0, 1, 0, 4, 1, 3, 2][Math.floor(rand() * 7)]],
      );
    }
    for (let i = 0; i < 10; i++) {
      const x = block * 10 + i;
      // Fallen petals collect along the verge, leaving the build area clear.
      if (Math.abs(x) < 30) {
        for (let j = 0; j < 21; j++) {
          const z = (j % 3 ? 1 : -1) * (6.3 - scatter() ** 2 * 1.86);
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
            [gold, paper, red, 0x9b3448, 0x555290][j % 5],
            0.62,
          );
        }
      }
      verge(b, rand, x, -7.4, 1.1 + rand() * 0.86);
      if (i % 3 === 0) verge(b, rand, x, -5.9, 0.31 + rand() * 0.37);
      verge(b, rand, x, 9.63 + 0.32 * Math.sin(x * 3), 0.77 + rand() * 1.04 + 0.45 * Math.cos(x * 1.26));
      if (i % 2 === 0) verge(b, rand, x, 11.2, 0.9 + rand() * 0.97);
      if (Math.abs(x) > 13 && Math.abs(x) < 28 && i % 3 === 0)
        verge(b, rand, x + (rand() - 0.5), 6.34, 0.22 + rand() * 0.52);
      if (Math.abs(x) > 28) verge(b, rand, x, 1, 1.2 + rand() * 1.8);
    }
    b.flush();
  }
}
