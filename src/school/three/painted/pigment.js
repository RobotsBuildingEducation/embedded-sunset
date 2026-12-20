import { cel } from "./cel.js";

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

  #if defined(YARD) || defined(ROAD)
  // Slabs of pigment scraped across the yard. Broad strokes set
  // the direction. A second, finer pass drags other pigments through them.
  vec3 paving(vec2 p, vec3 mark) {
    float drag = wash(p*2.1 + mark.x*.1);
    vec2 skew = p + (drag-.5)*.051 + mark.z*.014;
    vec2 uv = skew / vec2(1.24,.96);
    vec2 slab = floor(uv);
    float id = noiseAt(slab);
    vec2 edge = .5 - abs(fract(uv) - .5);
    float joint = min(edge.x,edge.y);
    float aa = min(.025,max(fwidth(p.x),fwidth(p.y)));
    float seam = 1. - smoothstep(.004,.009+aa,joint);
    vec2 flow = mat2(.82,.57,-.57,.82)*p;
    flow.y += .23*sin(flow.x*1.73) + (drag-.5)*.24;
    vec3 swipe = strokes(flow*vec2(.78,1.54));

    float poolTone = wash(p*.47 + .15*swipe.y);
    float stroke = swipe.x*.4 + mark.x*.4 + swipe.z*.2;
    float tone = poolTone + stroke*.29 + .13*(id-.5);
    vec3 violet = vec3(.238,.205,.392);
    vec3 cobalt = vec3(.159,.337,.665);
    vec3 rose = vec3(.755,.266,.256);
    vec3 ochre = vec3(.928,.616,.177);
    vec3 chalk = vec3(.936,.779,.596);
    vec3 jade = vec3(.115,.478,.426);

    vec3 stone = mix(violet,cobalt,smoothstep(.12,.39,tone));
    stone = mix(stone, rose, smoothstep(.39,.52,tone));
    stone = mix(stone, ochre, smoothstep(.5,.64,tone));
    stone = mix(stone, chalk, smoothstep(.61,.83,tone));
    float shade = smoothstep(1.7,5.9,abs(p.y)+stroke+swipe.y);
    vec3 cool = mix(violet, mix(cobalt,jade,step(.47,drag)),smoothstep(.24,.73,tone));
    stone = mix(stone, cool, .76*shade);
    // Long loud streaks on top of the broad value masses.
    vec3 load = mix(vec3(.854,.22,.419),vec3(.988,.805,.247),step(.47,poolTone));
    load = mix(load, mix(jade,vec3(.376,.61,.89),step(.5,id)),step(.59,drag));
    stone = mix(stone, load, .84*smoothstep(.28,.49,swipe.x + .28*mark.z));
    stone += (.095*(id-.5) + .13*mark.z + .088*swipe.z + .16*mark.x);
    // Ink collects in the joints. Some knife marks bridge that line.
    float dry = .23 + .71*smoothstep(.23,.69,drag+mark.x);
    stone += .13*dry*(1. - smoothstep(.01,.036+aa,joint));
    return mix(stone,vec3(.105,.077,.149),seam*dry);
  }
  #endif

  vec3 pigment(vec3 base, float light, vec3 emission, float alpha) {
    vec3 blue = vec3(.12, .13, .32);
    float shadow = 1. - smoothstep(.04, .5, light);
    #ifdef TERRAIN
      vec2 p = vPaint.xz;
      vec3 mark = strokes(mat2(.94, -.34, .34, .94) * p * 1.17);
      #ifdef GRASS
        float patchValue = wash(p * .31 + mark.x * .24);
        float pool = wash(p * .77 + mark.y * .17);
        float fleck = mark.x * .56 + mark.z * .24;
        vec3 color = mix(vec3(.035,.18,.31), vec3(.055,.48,.36), patchValue + fleck);
        color = mix(color, vec3(.84,.82,.25), smoothstep(.6,1.3,pool + fleck));
      #else
        vec3 color = paving(p,mark);
        #ifdef ROAD
          float lane = abs(p.y + .045*mark.x);
          color = mix(color * vec3(.71,.77,.88),vec3(.89,.58,.16) + mark.x*.21,
                      1. - smoothstep(.286,.31,lane));
        #endif
      #endif
      color += mark.z * .12;
      color = mix(color, color * vec3(.55,.43,.62) + vec3(.02,.025,.18), shadow);
      float pools = 1. - smoothstep(.1, 2.7, length(vec2(mod(p.x + 3.6, 7.2) - 3.6,p.y+5.) + mark.x*.47));
      vec3 moon = color * vec3(.31,.37,.62) + vec3(.017,.03,.16);
      moon += pools * vec3(.51,.22,.016);
      return mix(color, moon, dusk);
    #else
      vec2 uv = vPaint.xy + vPaint.z * vec2(.54, -.89);
      vec3 mark = strokes(uv * 1.98);
      vec3 scrape = strokes(mat2(.42,.91,-.91,.42) * uv * 3.3);
      float wet = wash(uv * 3.7 + .11 * mark.z);
      float dry = mark.z * .21 + mark.x * .17 + scrape.x*.084;
      float value = dot(base, vec3(.27,.55,.18));
      vec3 color = mix(vec3(value),base,1.16);
      color *= vec3(.904,.79,.715);
      color += vec3(.028, .005, .056);
      vec3 flecks = mix(vec3(.96,.35,.1),vec3(.1,.28,.8), step(.0,mark.y));
      flecks = mix(flecks, mix(vec3(.94,.78,.28),vec3(.026,.51,.374),step(.01,scrape.x)),step(.67,wet));
      color = mix(color, flecks, .58 * smoothstep(.36,.55,mark.x + mark.z*.265 + scrape.x*.255));
      // Patches of thinner color reveal the wine-dark underpainting.
      color = mix(color, vec3(.227,.093,.181), .43 * smoothstep(.43,.67,scrape.x - wet*.49 + scrape.z*.66));
      color += dry * (.3 + value) + mark.y * vec3(.17,.04,-.13);
      color = mix(color * vec3(.43,.46,.72) + blue * .33, color, light);
      vec3 moon = color * vec3(.5,.55,.87) + vec3(.017,.017,.074);
      // The glazed classroom windows pick up light from inside.
      if (alpha < .5 && length(emission) == 0.) {
        moon = vec3(1.,.57,.18) + dry;
      }
      color = mix(color, moon, dusk);
      return mix(color, mix(base, vec3(1.,.84,.37), .51), step(.001,length(emission)));
    #endif
  }
`;

// Hook only this world's material instances. Baked sections of the
// building use vertex colors, individual pieces use the material color.
export function glaze(material, kind, dusk, seconds) {
  material.customProgramCacheKey = () => "gouache-" + kind;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.dusk = dusk;
    const builder = ["CREW", "CASING", "VISOR", "EYE"].includes(kind);
    if (builder) shader.uniforms.seconds = seconds;
    const position = kind === "WALL" || kind === "GRASS" ? "(modelMatrix * vec4(position,1.)).xyz" : "position";
    shader.vertexShader =
      "varying vec3 vPaint;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vPaint = " + position + ";");
    const ground = ["GRASS", "YARD", "ROAD"].includes(kind);
    shader.fragmentShader =
      `#define ${kind}\n${ground ? "#define TERRAIN" : ""}\n${brush}\n${builder ? cel : paint}\n` +
      shader.fragmentShader
        .replace("#include <lights_toon_fragment>", "ToonMaterial material; material.diffuseColor = vec3(1.0);")
        .replace(
          "#include <colorspace_fragment>",
          `
          vec3 base = sRGBTransferOETF(diffuseColor).rgb;
          float sun = clamp(reflectedLight.directDiffuse.b * 1.71, 0., 1.);
          gl_FragColor.rgb = pigment(base, sun, totalEmissiveRadiance, opacity);
        `,
        );
  };
  material.needsUpdate = true;
}
