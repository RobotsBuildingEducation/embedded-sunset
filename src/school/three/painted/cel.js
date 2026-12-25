// Simple instrument lights on dark glass. Their color comes from the
// builder's own signal. Keep the two lights clear even in a wide shot.
export const cel = /* glsl */ `
  uniform float dusk;
  uniform float seconds;
  varying vec3 vPaint;
  varying vec3 vPaintN;

  vec3 pigment(vec3 base, float light, vec3 emission, float alpha) {
    #ifdef EYE
      float gleam = 1. - smoothstep(.19,.33,length(vPaint.xy-vec2(-.31,.43)));
      vec3 phosphor = mix(base, vec3(.98,1.,.9), .35) * (.97 + .095*vPaint.y);
      return mix(phosphor,vec3(1.,1.,.95),.85*gleam);
    #elif defined(VISOR)
      vec2 p = vPaint.xy;
      float sweep = p.x - .52*p.y + .007*sin(21.*p.y) + .044*sin(seconds*.84);
      float reflection = 1. - smoothstep(.018,.024,abs(sweep+.135));
      float lip = smoothstep(.32,.94,normalize(vPaintN).y);
      vec3 glass = mix(vec3(.045,.065,.134),vec3(.085,.154,.227),smoothstep(-.17,.08,p.y));
      glass += vec3(.066,.09,.11)*(reflection*.54 + lip);
      return glass + vec3(.025,.048,.1)*smoothstep(.05,.24,-p.y);
    #else
      vec2 uv = vPaint.xy + vPaint.z * vec2(.52,-.86);
      vec3 mark = strokes(uv * 4.);
      #ifdef CASING
        vec3 navy = vec3(.042,.166,.286) + base * vec3(.125,.113,.13);
        // Carry the enamel color across the shell. Sprout's neutral
        // casing keeps its navy finish.
        float saturation = max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
        navy = mix(navy, base * vec3(.84,.81,.84) + vec3(.045,.035,.07), .81*smoothstep(.2,.42,saturation));
        // A hard cel terminator: light is 0..1 through the toon steps.
        float lit = smoothstep(.53,.59,light);
        vec3 color = mix(navy * vec3(.48,.55,.71), navy, lit);
        // Broad translucent blue marks, a few broken flecks of reflected color.
        color += mark.x * vec3(.01,.021,.042) + mark.z * .01;
        color += vec3(.006,.04,.082) * smoothstep(.06,.42,mark.y);
        // A cool highlight tone on the top of the casing.
        color += vec3(.03,.05,.085) * lit * smoothstep(.6,.64,paintNdl);
        color += vec3(.29,.22,.39) * smoothstep(.51,.74,mark.x + .55*mark.z);
        // The world tints the casing without breaking the dark silhouette:
        // cool lavender in the shade, a little warmth bounced up from the pavers.
        color += vec3(.04,.028,.07) * (1. - lit);
        color += vec3(.045,.028,.016) * smoothstep(.2,.9,-normalize(vPaintN).y);
        return color + dusk * vec3(.012,.014,.055);
      #else
        vec3 color = base * vec3(.91,.8,.75) + vec3(.036,.026,.057);
        vec3 shade = color * vec3(.53,.57,.79) + vec3(.055,.045,.12);
        float lit = smoothstep(.53,.59,light);
        color = mix(shade, color, lit);
        color = mix(color, min(vec3(1.), color * 1.12 + vec3(.04,.035,.015)), lit * smoothstep(.6,.64,paintNdl));
        color += .015 * mark.x + .012 * mark.z;
        color = mix(color, color * vec3(.65,.77,1.03) + vec3(.05,.05,.12), dusk);
        return mix(color, mix(base, vec3(1.,.88,.63), .43), step(.001, length(emission)));
      #endif
    #endif
  }
`;
