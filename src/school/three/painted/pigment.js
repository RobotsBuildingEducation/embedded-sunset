import { cel } from "./cel.js";
import { PAVER_DEPTH } from "../site.js";

// Work in the pigments' display colors. The final lighting step still uses
// Three's directional shadows, including the moving tools and their loads.
export const hash = /* glsl */ `
  float noiseAt(vec2 cell) {
    vec3 q = fract(cell.xyx * vec3(.1031, .11369, .13787));
    q += dot(q, q.yzx + 19.19);
    return fract((q.x + q.y) * q.z);
  }

`;
export const brush = /* glsl */ `
  ${hash}
  float wash(vec2 p) {
    vec2 cell = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(noiseAt(cell), noiseAt(cell + vec2(1,0)), f.x),
               mix(noiseAt(cell + vec2(0,1)), noiseAt(cell + 1.), f.x), f.y);
  }

  // Broken, overlapping swatches. Long ridges run down each stroke and
  // split its ends. Use the same seed in object space as a piece turns.
  vec3 strokes(vec2 p) {
    float bend = wash(p * .64);
    vec2 q = p + vec2(bend*.49, -.66*bend);
    q.y += .127*sin(p.x*3.18 + bend*4.3);
    vec2 bristles = q * vec2(3.4, 43.);
    // Fade out the brush hairs when they get smaller than a pixel.
    float tooth = mix(wash(bristles), .5, smoothstep(.75,2.,fwidth(bristles.y)));
    vec2 broad = q * vec2(.74, 1.68);
    broad += vec2(floor(broad.y) * .73, p.x * .19) + (tooth-.5) * vec2(.39,.34);
    vec2 dab = mat2(.62, .78, -.78, .62) * p * vec2(1.47, 3.6) + bend * .65;
    dab.x += floor(dab.y) * .41 + tooth * .29;
    float a = noiseAt(floor(broad));
    float b = noiseAt(floor(dab));
    float loaded = smoothstep(.39, .53, b + .17 * tooth - .21 * fract(dab.x));
    float stroke = mix(a, fract(7.3 * b), loaded);
    float edges = smoothstep(.408, .5, abs(fract(broad.y) - .5));
    float comb = smoothstep(.23,.32,tooth) - smoothstep(.33,.38,tooth);
    return vec3(stroke - .5, bend - .5, (tooth - .53) + edges * .24 + comb*.18);
  }
`;

const paint = /* glsl */ `
  uniform float dusk;
  varying vec3 vPaint;
  varying vec3 vPaintN;

  #ifdef YARD
  uniform float pavedTo;

  // Fixed patches of compacted earth. Keep the broad clay and dust
  // shapes close in value so survey chalk and cast shadows stand out.
  vec3 soil(vec2 p) {
    vec2 q = p * vec2(.39, .66);
    float dirt = wash(q) + .32 * wash(q * 2.73) + .09 * wash(q * 8.2);
    float edge = .012 + fwidth(dirt);
    vec3 earth = vec3(.82,.59,.425);
    earth += vec3(.06,.075,.064) * smoothstep(.47 - edge, .47 + edge, dirt);
    earth += vec3(.045,.058,.057) * smoothstep(.92 - edge, .92 + edge, dirt);

    // Scattered flattened pebbles with a small sunlit rim. Fade the
    // smallest marks as the camera rises to show the whole site.
    vec2 uv = p * vec2(1.12, 1.5);
    vec2 cell = floor(uv);
    float id = noiseAt(cell);
    vec2 center = .21 + .58 * vec2(noiseAt(cell + 35.), noiseAt(cell - 23.));
    vec2 pebble = fract(uv) - center;
    pebble.y += pebble.x * (id - .5);
    pebble.y *= 1.35;
    float radius = .024 + .097 * id * id;
    float aa = .55 * length(fwidth(uv)) + .001;
    float stone = 1. - smoothstep(radius - aa, radius + aa, length(pebble));
    vec3 clay = mix(vec3(.64,.415,.31), vec3(.98,.815,.61), step(.5, fract(id * 9.)));
    clay += .14 * (1. - smoothstep(-aa, aa, pebble.x - pebble.y + radius * .27));
    return mix(earth, clay, stone * (1. - smoothstep(radius * .5, radius * 1.6, aa)));
  }
  #endif

  #if defined(YARD) || defined(ROAD)
  const vec2 tileSize = vec2(1.24, ${PAVER_DEPTH});

  // A tile's color belongs to its position, independent of the active job.
  vec3 paverColor(float id) {
    vec3 color = vec3(.38,.44,.65);
    color = mix(color, vec3(.47,.42,.62), step(.3, id));
    color = mix(color, vec3(.33,.48,.56), step(.56, id));
    color = mix(color, vec3(.4,.39,.56), step(.76, id));
    return mix(color, vec3(.76,.64,.45), step(.95, id));
  }

  // Staggered pavers drawn like a cel background: one flat color each,
  // a clean ink joint and a crisp light lip on the near edge.
  vec3 paving(vec2 p) {
    vec2 uv = p / tileSize;
    uv.x += .5 * mod(floor(uv.y), 2.);
    vec2 slab = floor(uv);
    vec2 f = fract(uv);
    float id = noiseAt(slab * vec2(1., 7.31) + 3.);
    vec2 edge = (.5 - abs(f - .5)) * tileSize;
    float joint = min(edge.x, edge.y);
    float aa = max(fwidth(p.x), fwidth(p.y));
    float seam = 1. - smoothstep(.007, .011 + 1.2 * aa, joint);
    vec3 color = paverColor(id);
    float lip = 1. - smoothstep(.035, .035 + 1.5 * aa, (1. - f.y) * tileSize.y);
    color = mix(color, min(vec3(1.), color * 1.12 + .04), lip);
    vec3 grout = color * vec3(.36,.33,.48) + vec3(.035,.025,.07);
    return mix(color, grout, seam);
  }
  #endif

  vec3 pigment(vec3 base, float light, vec3 emission, float alpha) {
    // light runs 0..1: cast shadow, then the three toon steps. Snap the
    // shadow-map penumbra and the steps into hard cel bands.
    float aa = .75 * fwidth(light) + .015;
    float cel = smoothstep(.56 - aa, .56 + aa, light);
    #ifdef TERRAIN
      vec2 p = vPaint.xz;
      #ifdef GRASS
        // Flat grass with clean-edged patches of a second green.
        float patches = wash(p * .11) + .35 * wash(p * .37);
        float edge = 1.2 * fwidth(patches) + .002;
        vec3 color = mix(vec3(.12,.33,.32), vec3(.2,.43,.34), smoothstep(.72 - edge, .72 + edge, patches));
      #elif defined(YARD)
        // Lay whole rows from the back fence toward the street as the
        // entrance path is built. The service road is already paved.
        float row = (floor(p.y / tileSize.y) + .5) * tileSize.y;
        float laid = smoothstep(row - .38, row + .38, pavedTo);
        vec3 color = mix(soil(p), paving(p), laid);
      #else
        vec3 color = paving(p);
        // A tactile strip down the middle of the street.
        float lineAa = fwidth(p.y) * 1.5;
        float bump = length(fract(p * 6.2) - .5);
        vec3 strip = mix(vec3(.92,.74,.3), vec3(.98,.84,.45), 1. - smoothstep(.19, .19 + lineAa * 3., bump));
        float lane = abs(p.y);
        color = mix(color, strip, 1. - smoothstep(.27, .27 + lineAa, lane));
        color = mix(color, vec3(.17,.13,.27), .8 * (1. - smoothstep(0., lineAa, abs(lane - .28))));
      #endif
      // The same lavender ambient that tints the garden shapes.
      color = mix(dot(color, vec3(.27,.55,.18)) * vec3(.97,.95,1.07), color, .85);
      // Cast shadows: one flat, deep, cool tone with a hard edge.
      color = mix(color * vec3(.44,.42,.66) + vec3(.02,.02,.1), color, cel);
      float pools = 1. - smoothstep(.1, 2.7, length(vec2(mod(p.x + 3.6, 7.2) - 3.6,p.y+5.) + (wash(p * .9) - .5) * .47));
      vec3 moon = color * vec3(.31,.37,.62) + vec3(.017,.03,.16);
      #ifdef YARD
        // Leave a little warmth in the earth in moonlight.
        moon += (1. - laid) * color * vec3(.14,.06,.01);
        pools *= laid;
      #endif
      moon += pools * vec3(.51,.22,.016);
      return mix(color, moon, dusk);
    #else
      vec3 n = normalize(vPaintN);
      float value = dot(base, vec3(.27,.55,.18));
      // Flat, matte color: the object's own, slightly greyed toward the
      // lavender ambient so the whole campus sits in one light.
      vec3 color = mix(value * vec3(.97,.95,1.07), base, .9);
      color *= vec3(.95,.88,.83);
      color += vec3(.03, .014, .05);
      // Three cel tones: a deep cool shade behind a hard terminator, the
      // lit color, and a highlight on faces turned up toward the sun.
      float top = cel * smoothstep(.6, .64, paintNdl);
      vec3 shade = color * vec3(.46,.47,.7) + vec3(.03,.03,.09);
      color = mix(shade, color, cel);
      color = mix(color, min(vec3(1.), color * 1.13 + vec3(.05,.04,.015)), top);
      // A warm bounce from the paving below.
      color += vec3(.05,.03,.017) * smoothstep(.3, .9, -n.y);
      vec3 moon = color * vec3(.5,.55,.87) + vec3(.017,.017,.074);
      // The glazed classroom windows pick up light from inside.
      if (alpha < .5 && length(emission) == 0.) {
        moon = vec3(1.,.57,.18);
      }
      color = mix(color, moon, dusk);
      return mix(color, mix(base, vec3(1.,.84,.37), .51), step(.001,length(emission)));
    #endif
  }
`;

// Hook only this world's material instances. Baked sections of the
// building use vertex colors, individual pieces use the material color.
// `sun` is the brightest direct light a face can get in the current theme.
export function glaze(material, kind, dusk, seconds, { pavedTo, sun } = {}) {
  material.customProgramCacheKey = () => "gouache-" + kind;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.dusk = dusk;
    const builder = ["CREW", "CASING", "VISOR", "EYE"].includes(kind);
    if (builder) shader.uniforms.seconds = seconds;
    if (kind === "YARD") shader.uniforms.pavedTo = pavedTo ?? { value: -100 };
    shader.uniforms.sunMax = sun ?? { value: 0.44 };
    const world = kind === "WALL" || kind === "GRASS";
    const position = world ? "(modelMatrix * vec4(position,1.)).xyz" : "position";
    const normal = world ? "normalize(mat3(modelMatrix) * objectNormal)" : "objectNormal";
    shader.vertexShader =
      "varying vec3 vPaint;\nvarying vec3 vPaintN;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n vPaint = ${position};\n vPaintN = ${normal};\n`,
      );
    const ground = ["GRASS", "YARD", "ROAD"].includes(kind);
    shader.fragmentShader =
      `#define ${kind}\n${ground ? "#define TERRAIN" : ""}\nuniform float sunMax;\nfloat paintNdl;\n${brush}\n${builder ? cel : paint}\n` +
      shader.fragmentShader
        .replace("#include <lights_toon_fragment>", "ToonMaterial material; material.diffuseColor = vec3(1.0);")
        .replace(
          "#include <colorspace_fragment>",
          `
          vec3 base = sRGBTransferOETF(diffuseColor).rgb;
          float sun = clamp(reflectedLight.directDiffuse.b / max(sunMax, .001), 0., 1.);
          paintNdl = 0.;
          #if NUM_DIR_LIGHTS > 0
            paintNdl = dot(normal, directionalLights[0].direction);
          #endif
          gl_FragColor.rgb = pigment(base, sun, totalEmissiveRadiance, opacity);
        `,
        );
  };
  material.needsUpdate = true;
}
