// Simple instrument lights on dark glass. Their color comes from the
// builder's own signal. Keep the two lights clear even in a wide shot.
export const cel = /* glsl */ `
  uniform float dusk;
  uniform float seconds;
  varying vec3 vPaint;

  vec3 pigment(vec3 base, float light, vec3 emission, float alpha) {
    #ifdef EYE
      return mix(base, vec3(.98,1.,.86), .48) * (.953 + .047 * vPaint.y);
    #elif defined(VISOR)
      vec2 p = vPaint.xy;
      float sweep = p.x - .5*p.y + .048*sin(6.*p.y) + .55*sin(seconds * .84 - .44);
      float bounce = smoothstep(-.04,.04,sweep + .022*wash(p*29.));
      vec3 glass = mix(vec3(.055,.055,.123),vec3(.078,.113,.187),bounce);
      float glow = 1. - smoothstep(.03,.22,length(vec2(abs(p.x)-.165,p.y)));
      glass += glow * vec3(.014,.056,.057);
      return glass + smoothstep(.03,.29,p.y) * vec3(.055,.034,.088);
    #else
      vec2 uv = vPaint.xy + vPaint.z * vec2(.52,-.86);
      vec3 mark = strokes(uv * 4.);
      #ifdef CASING
        vec3 navy = vec3(.042,.166,.286) + base * vec3(.125,.113,.13);
        vec3 color = mix(navy * vec3(.48,.55,.71), navy, smoothstep(.31,.62,light));
        // Broad translucent blue marks, a few broken flecks of reflected color.
        color += mark.x * vec3(.02,.042,.085) + mark.z * .021;
        color += vec3(.012,.081,.165) * smoothstep(.06,.42,mark.y);
        color += vec3(.29,.22,.39) * smoothstep(.51,.74,mark.x + .55*mark.z);
        return color + dusk * vec3(.012,.014,.055);
      #else
        vec3 color = base * vec3(.91,.8,.75) + vec3(.036,.026,.057);
        vec3 shade = color * vec3(.53,.57,.79) + vec3(.055,.045,.12);
        color = mix(shade, color, smoothstep(.37,.79,light));
        color += .042 * mark.x + .034 * mark.z;
        color = mix(color, color * vec3(.65,.77,1.03) + vec3(.05,.05,.12), dusk);
        return mix(color, mix(base, vec3(1.,.88,.63), .43), step(.001, length(emission)));
      #endif
    #endif
  }
`;
