import * as THREE from "three";
import { LINEUPS } from "../cast.js";
import { V } from "./kit.js";
import { traveller } from "./arrivals.js";
import { HALL_Z, SHED_X } from "./site.js";

const FLYERS = ["H", "C", "S"];

// Where everyone stands for the end of a chapter: the crew that built the
// wing in front of it, land robots either side of Sprout, flyers over the
// gaps between them.
export function lineupFor(chapter) {
  const roles = LINEUPS[chapter];
  if (!roles) return null;
  const hall = ["1", "2", "3"].includes(String(chapter));
  const x = chapter === "tutorial" ? SHED_X : hall ? 0 : 17.5;
  // The entrance has its porch by the end of chapter 3.
  const z = (hall ? HALL_Z - 0.6 : 0) + (String(chapter) === "3" ? 5.2 : 3.5);
  const [size, gap] = hall ? [1.3, 2.75] : chapter === "tutorial" ? [1.08, 2.15] : [1.2, 2.35];
  const air = roles.filter((role) => FLYERS.includes(role));
  const land = roles.filter((role) => !air.includes(role));
  const place = (role) => {
    const flies = air.includes(role);
    const row = flies ? air : land;
    const i = row.indexOf(role);
    const side = i % 2 ? 1 : -1;
    const rank = Math.floor(i / 2);
    if (flies)
      return row.length % 2 && i === row.length - 1
        ? V(x, hall ? 5.7 : 4.5, z - 0.7)
        : V(x + side * gap * (0.95 + rank), (hall ? 4.1 : 3.5) + 0.5 * rank, z - 0.4);
    const stance = role === "W" ? 0.92 : role === "P" ? 0.585 : 0.65;
    return V(x + side * gap * (1.02 + rank * 1.05), stance * size, z - 0.15 * rank);
  };
  return { size, spots: new Map(roles.map((role) => [role, place(role)])), front: V(x, 0, z + 0.75) };
}

// Sprout on its two wheels, with room to turn on the spot.
export function sproutAt(spot) {
  const load = new THREE.Box3(spot.clone().add(V(-0.72, 0.14, -0.72)), spot.clone().add(V(0.72, 3.1, 0.72)));
  return traveller(null, spot, 1, { kind: "host", load });
}
