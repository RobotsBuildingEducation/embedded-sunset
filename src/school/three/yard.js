import { group, PI } from "./kit.js";

// The supply yard at the west end of the lot, beside the service road:
// a tool container, a rack of wall panels, pallets of bricks, a glass
// crate, cable spools, timber, paint drums and bolt bins. Stock runs down
// as the school goes up. Scenery only: the crew's paths never reach it.
export function supplyYard(parent, kit) {
  const { box, drum } = kit;
  const root = group(parent, -30.1, 0, -0.1);
  const wood = 0x9a6b45,
    brick = 0xc8693a,
    ink = 0x2b2440;
  box(root, 0x7f7aa8, 0, 0.004, 0, 4.2, 0.02, 9.2, 0, false);
  // Tool container with ribbed doors.
  box(root, 0xd9604a, -0.5, 0.7, -3.5, 2.6, 1.4, 1.2, 0.04);
  for (let i = 0; i < 6; i++) box(root, 0xb84a3a, -1.55 + i * 0.42, 0.7, -2.88, 0.05, 1.24, 0.04, 0, false);
  box(root, 0xffc23a, 0.55, 1.05, -2.87, 0.36, 0.2, 0.02, 0, false);
  const stock = [];
  // Wall panels leaning on an A-frame rack.
  for (const x of [-1.3, 0.5]) {
    box(root, ink, x, 0.75, -1.5, 0.08, 1.5, 0.08);
    box(root, ink, x, 0.05, -1.5, 0.12, 0.1, 1.6);
  }
  box(root, ink, -0.4, 1.45, -1.5, 1.9, 0.08, 0.08);
  [0x2f8f86, 0xd96b4a, 0xf0e2c2, 0x8f84c8].forEach((c, i) => {
    const panel = box(root, c, -0.4, 0.72, -1.82 - i * 0.12, 1.7, 1.3, 0.08, 0.02);
    panel.rotation.x = 0.16;
    stock.push(panel);
  });
  // Two pallets of bricks, three layers each.
  for (const x of [-1.25, 0.35]) {
    box(root, wood, x, 0.06, 0.6, 1.1, 0.12, 0.9);
    for (let layer = 0; layer < 3; layer++) {
      const course = group(root, x, 0.2 + layer * 0.17, 0.6);
      box(course, brick, 0, 0, 0, 1.0, 0.16, 0.8, 0.01);
      for (const z of [-0.2, 0.2]) box(course, 0xe08a55, 0, 0.081, z, 0.98, 0.005, 0.02, 0, false);
      stock.push(course);
    }
  }
  // A crate of glass panes and three cable spools.
  box(root, wood, -1.25, 0.5, 2.2, 1.1, 1.0, 0.5);
  for (let i = 0; i < 3; i++) stock.push(box(root, 0x9fd7e8, -1.25, 0.62, 2.04 + i * 0.12, 0.96, 0.9, 0.03, 0, false));
  [0xff8a2a, 0x2b2440, 0x4f7fe0].forEach((c, i) => {
    const spool = group(root, 0.1 + i * 0.62, 0.42, 2.25);
    drum(spool, wood, 0, 0, 0, 0.42, 0.06).rotation.x = PI / 2;
    drum(spool, c, 0, 0, 0, 0.3, 0.34).rotation.x = PI / 2;
    drum(spool, wood, 0, 0, 0.17, 0.42, 0.06).rotation.x = PI / 2;
    drum(spool, wood, 0, 0, -0.17, 0.42, 0.06).rotation.x = PI / 2;
    stock.push(spool);
  });
  // Timber, paint drums and bolt bins by the road.
  for (let row = 0; row < 3; row++)
    for (let j = 0; j < 4 - row; j++) stock.push(box(root, row % 2 ? 0xc79a62 : 0xb8885a, -0.6, 0.09 + row * 0.17, 3.45 + (j - (3 - row) / 2) * 0.2, 2.4, 0.16, 0.18, 0.01));
  [0x2bd6eb, 0xff4c96, 0xffcc24, 0xfff3d4].forEach((c, i) => stock.push(drum(root, c, 1.3, 0.22, 3.0 + i * 0.36, 0.16, 0.44)));
  for (let i = 0; i < 3; i++) stock.push(box(root, 0xffc23a, 0.9 - i * 0.02, 0.12 + i * 0.22, 4.05, 0.44, 0.2, 0.3, 0.02));
  return {
    root,
    // fraction of the build done, 0..1. Keep a little stock to the end.
    update(fraction) {
      const left = Math.ceil(stock.length * (1 - 0.8 * Math.min(1, Math.max(0, fraction))));
      stock.forEach((item, i) => (item.visible = (i * 7) % stock.length < left));
    },
  };
}
