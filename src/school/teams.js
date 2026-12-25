// Who does each build, by model number. One robot per slot of the job's
// crew in jobs.js, which sets the slot's motion (P paving, H above, W, I,
// S in front). Picked by the work, never by looks:
//   B Burro hauls crates, concrete, benches and posts
//   P Paver lays floors and path stones
//   M Mason fits panels, doors, windows and furniture, lays brick and stone
//   I Inky prints and paints: desks, signs, murals, banners
//   W Wick climbs, welds and bolts: frames, columns, trim, tubes, masts
//   H Helo lifts walls, beams and roof sections from above
//   C Colibrí carries small parts: lights, bulbs, flags, plants, sensors
//   S Sonar sets sensors and checks the fit with its laser
const TEAMS = `
PB HH WM MH WH HHH MH M WC H BM M C B MW MW HC BP HW WH
BW SS H HH MWS W M WC I HW MW WH H II W HH WMWM M M I
HH IM M HHH I M IMI SM MW C H IM M HHH M II HH M H M
HI M MW HH M HHH I W H W W I II I I II III I I W
WH H HWH S H I I HH W C C C HC C WC C CCS MH M C
C C C BI M WH BP MH MH H W HW SM M MH M W W W M
W M MBM HH M S W WC HH S C H IM W H W CS W H C
M PB M C CH HH S W WHHC`
  .trim()
  .split(/\s+/);

export function teamFor(id) {
  return TEAMS[id - 1];
}

export const teams = TEAMS;

// The carrier keeps the load until its partner has a purchase on it.
// Other crews have independent queues (or lift one beam together).
export const carrierFor = new Map([
  [1, 0],                     // Paver compacts, Burro feeds the hopper
  [3, 1], [4, 1], [5, 1], [7, 1],  // workshop walls, roof and door
  [9, 1], [11, 0], [15, 0], [16, 0],
  [19, 0], [20, 1], [21, 0], [28, 1], [30, 0], [31, 0], [32, 1],
  [106, 1], [108, 1], [109, 1], [112, 0], [128, 1],
]);

// Specialists work on the same part as a builder without taking a turn in
// the material queue. In particular a riveter must wait for the hoist to
// seat its panel, and a pump must stay connected through the whole pass.
const support = new Map();
for (const [roles, jobs] of Object.entries({
  G: [1,2,3,4,5,6,9,11,14,18,19,20,21,23,24,25,27,28,30,31,32,33,35,36,37,39,41,43,44,46,49,50,51,53,54,55,58,68,69,70,71,81,83,84,87,88,104,105,107,108,109,110,111,112,117,122,123,124,125,134,135,136,138,139,141,142,143,146],
  R: [7,12,15,17,22,26,38,48,57,59,80,82,85,89,106,116,118,119,120,121,126,127,140],
  RR: [10],
  F: [40,42,45,72,73,74,75],
  D: [98,99,100,101,144,145],
  T: [16],
  V: [13, 90, 91, 92, 93, 94, 95, 96, 97, 102, 103, 128, 147, 148],
  K: [8, 60, 61, 62, 63, 64, 65, 66, 113, 114, 115, 129, 130, 131, 132],
})) {
  for (const id of jobs) support.set(id, roles);
}

export const supportFor = (id) => support.get(id) ?? "";
