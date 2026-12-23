/** Field of speeds, in screen heights per second. It flows along itself, like
 *  ink in water, takes the speed of the pointer where it passes and fades. */
const FLOW_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uFlow;
uniform vec4 uStroke; // where the pointer was and where it is
uniform vec3 uSpeed;  // its speed and how much of it stays
uniform vec4 uRing;   // centre, radius and speed of the wave of a click
uniform float uAspect;
uniform float uStep;
out vec4 outColor;
void main(){
  vec2 toUv = vec2(1.0/uAspect, 1.0);
  vec2 here = texture(uFlow, vUv).xy;
  vec2 flow = texture(uFlow, vUv - here*toUv*uStep*0.35).xy*exp(-uStep*2.8);

  vec2 ab = (uStroke.zw - uStroke.xy)/toUv;
  vec2 ap = (vUv - uStroke.xy)/toUv;
  float d = length(ap - ab*clamp(dot(ap, ab)/max(dot(ab, ab), 1e-6), 0.0, 1.0));
  flow = mix(flow, uSpeed.xy, uSpeed.z*exp(-d*d/0.022));

  vec2 out2 = (vUv - uRing.xy)/toUv;
  float far = max(length(out2), 1e-4);
  float band = (far - uRing.z)/0.10;
  flow = mix(flow, out2/far*uRing.w, min(uRing.w, 1.0)*0.5*exp(-band*band));
  outColor = vec4(flow, 0.0, 1.0);
}`;

/** The finished picture bent by that field, like looking through moving water:
 *  each colour bends a bit differently, so edges open into a thin rainbow. */
const BEND_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uImage;
uniform sampler2D uFlow;
uniform float uAspect;
uniform vec3 uStage;
out vec4 outColor;
const int STEPS = 9;
void main(){
  vec2 flow = texture(uFlow, vUv).xy;
  vec2 bend = flow*vec2(1.0/uAspect, 1.0)*0.021;
  vec3 color = vec3(0.0), cover = vec3(0.0), total = vec3(0.0);
  for(int i = 0; i < STEPS; i++){
    float t = float(i)/float(STEPS - 1);
    vec4 s = textureLod(uImage, vUv - bend*mix(0.72, 1.28, t), 0.0);
    vec3 w = max(1.0 - abs(t - vec3(0.18, 0.5, 0.82))*2.6, 0.0);
    color += s.rgb*w; cover += s.a*w; total += w;
  }
  color /= total; cover /= total;
  // One alpha for the three colours: fill the difference with the page colour.
  float alpha = max(cover.r, max(cover.g, cover.b));
  outColor = vec4(color + (alpha - cover)*uStage, alpha);
}`;

export { BEND_FRAGMENT, FLOW_FRAGMENT };
