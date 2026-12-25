import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { group } from "../kit.js";
import { garden } from "./garden.js";
import { expression, lightGeometry, lightUp } from "./lights.js";
import { glaze } from "./pigment.js";
import { GLASS } from "../site.js";


// Every world owns its materials, theme and animation clock. Construction
// and lesson cameras use the same paint as the landing page.
export class PaintedSite {
  constructor(world) {
    this.engine = world.engine;
    this.site = world.site;
    this.dusk = { value: 0 };
    this.seconds = { value: 0 };
    // The strongest direct light a face can receive (set by setDark), so
    // the shaders can snap the toon steps into cel bands in either theme.
    this.sunMax = { value: 0.44 };
    this.task = null;
    this.party = [];
    if (!this.engine.reducedMotion) {
      this.engine.addTicker((_, dt) => {
        this.seconds.value += dt;
        (this.task?.crew ?? this.task?.bots)?.forEach((bot, order) => expression(bot, this.seconds.value, order, this.task.jam, bot.mood));
        this.party.forEach((bot, order) => expression(bot, this.seconds.value, order, 0, bot.mood));
      });
    }
    // Keep a finer, steady pen on the crew even as the world lines move.
    this.ink = this.engine.track(this.engine.outlineMaterial.clone());
    this.ink.uniforms.uScale = this.engine.outlineUniforms.uScale;
    this.ink.uniforms.uThickness.value = this.engine.mobile ? 0.8 : 1.04;
    this.ink.uniforms.uInk.value.setRGB(0.103, 0.071, 0.119);
    this.lights = this.engine.track(lightGeometry());
    this.coats = new Map();
    this.painted = new WeakSet();
    this.pieces = new Map();
    const { grove, yard, road, grass } = this.site.landscape;
    grove.visible = false;
    // Let the yard and road fill the depth buffer before the meadow.
    road.renderOrder = 1;
    grass.renderOrder = 2;
    grass.scale.set(3, 1, 5);
    // Back the fine dashed guide with ink so its gaps remain legible
    // on both chalk highlights and deep blue brush marks.
    const { ghost, outline } = this.site;
    const edges = new LineSegmentsGeometry().setPositions(ghost.geometry.attributes.position.array);
    const ink = new LineMaterial({
      color: 0x281b40,
      linewidth: 3,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    ghost.add(new LineSegments2(edges, ink));
    ghost.renderOrder = 1;
    outline.opacity = 1;
    garden(this.site, this.dusk);
    const materials = new Set();
    this.site.root.traverse(({ material }) => {
      if (material?.isMeshToonMaterial) materials.add(material);
    });
    for (const material of materials) glaze(material, "WALL", this.dusk, undefined, { sun: this.sunMax });
    for (const [mesh, type] of [
      [yard, "YARD"],
      [grass, "GRASS"],
      [road, "ROAD"],
      ...this.site.landscape.lawns.map((lawn) => [lawn, "GRASS"]),
    ]) {
      mesh.material = mesh.material.clone();
      glaze(mesh.material, type, this.dusk, undefined, { pavedTo: this.site.pavedTo, sun: this.sunMax });
    }
    this.setDark(world.engine.dark);
  }

  coat(original, type) {
    if (!this.coats.has(type)) this.coats.set(type, new Map());
    const cache = this.coats.get(type);
    if (!cache.has(original)) {
      const mat = this.engine.track(original.clone());
      glaze(mat, type, this.dusk, this.seconds, { sun: this.sunMax });
      cache.set(original, mat);
    }
    return cache.get(original);
  }

  // Sprout and the students use the same lit geometry as the builders.
  // Scale the whole display so even a tiny student keeps rounded eyes.
  // A pill display (Sprout's wide visor) sizes its eyes to its height and
  // sets them well apart, as in the 2D drawings.
  display(robot, width, height, { pill = false, depth = width * 0.16 } = {}) {
    const { kit } = this.site;
    const visor = pill
      ? kit.pill(robot.body, "night", 0, 0, 0, width, height, depth)
      : kit.box(robot.body, "night", 0, 0, 0, width, height, depth, width * 0.08);
    robot.visor = visor;
    if (!pill) {
      // The ivory rim sits behind the student display, clear of both
      // lights even on the smallest spherical bodies.
      kit.box(visor, "paper", 0, 0, -0.019, width + 0.04, height + 0.04, depth, width * 0.083, false);
    }
    const scale = pill ? height * 2.3 : width / 0.74;
    const spread = pill ? (width * 0.215) / scale : 0.17;
    const mount = group(visor, 0, 0, pill ? depth / 2 : width * 0.081);
    mount.scale.setScalar(scale);
    robot.eyes = [-1, 1].map((side) =>
      kit.ball(mount, kit.glow(0x3effeb), side * spread, 0, 0, 0.086, 0.094, 0.028, false),
    );
    return visor;
  }

  actor(robot, order = 0) {
    this.dress(robot, robot);
    const update = () => {
      if (!robot.visible) return;
      expression(robot, this.engine.reducedMotion ? 0 : this.seconds.value, order, 0, robot.mood);
    };
    this.engine.addTicker(update);
  }

  dress(bot, root) {
    if (this.painted.has(bot)) return;
    this.painted.add(bot);
    lightUp(bot, this.lights);
    bot.effects?.setDusk(this.dusk);
    root.traverse((mesh) => {
      if (mesh.userData.outline) mesh.material = this.ink;
      const original = mesh.material;
      if (!original?.isMeshToonMaterial) return;
      let type = "CREW";
      if (mesh === bot.casing) type = "CASING";
      if (mesh === bot.visor) type = "VISOR";
      if (bot.eyes.includes(mesh)) type = "EYE";
      mesh.material = this.coat(original, type);
    });
  }

  prepare(task) {
    // Finished pieces go back to their world-space paint. Active parts
    // carry the brush marks with them as they turn and travel.
    for (const [mesh, original] of this.pieces) mesh.material = original;
    this.pieces.clear();
    this.task = task;
    this.seconds.value = 0;
    if (!task) return;
    const dressPiece = (mesh) => {
      if (!mesh.material?.isMeshToonMaterial) return;
      this.pieces.set(mesh, mesh.material);
      mesh.material = this.coat(mesh.material, "PIECE");
    };
    task.model.traverse(dressPiece);
    for (const track of task.schedule?.tracks ?? []) track.proxy?.traverse(dressPiece);
    for (const bot of task.crew ?? task.bots) this.dress(bot, bot.root);
  }

  setDark(dark) {
    const e = this.engine;
    this.dusk.value = Number(dark);
    // Three's Lambert term divides by pi; the toon gradient's top step is 1.
    this.sunMax.value = (e.sun.intensity * e.sun.color.b) / Math.PI;
    e.outlineUniforms.uInk.value.setRGB(...(dark ? [0.044, 0.034, 0.102] : [0.14, 0.084, 0.17]));
    // A firmer ink line, as on cel-painted backgrounds.
    e.outlineUniforms.uThickness.value = e.mobile ? 1 : 1.4;
    e.scene.background.set(dark ? 0x101942 : 0x365692);
    e.scene.fog.color.set(dark ? 0x293073 : 0x936d95);
    // After dark the classrooms are lit: every window glows warm.
    const glass = e.mat(GLASS.color, { opacity: GLASS.opacity });
    glass.color.set(dark ? 0x3a3550 : GLASS.color);
    glass.emissive.set(dark ? 0xffa94a : 0x000000);
    glass.emissiveIntensity = dark ? 0.72 : 0;
    this.site.guideColor = dark ? 0xffdf84 : 0xfff8b7;
    this.site.outline.color.set(this.site.guideColor);
    e.dirty = true;
  }
}
