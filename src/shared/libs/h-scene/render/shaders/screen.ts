import { STUDIO } from './studio';

/** One triangle that covers the whole target. */
const SCREEN_VERTEX = `#version 300 es
out vec2 vUv;
void main(){
  vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(vUv*2.0 - 1.0, 0.0, 1.0);
}`;

/** Shadow of every letter on the wall behind, at low resolution: it is so soft
 *  that nobody can tell, and it costs almost nothing. */
const WALL_FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
uniform vec3 uEye;
uniform vec3 uForward;
uniform vec3 uRight;
uniform vec3 uUp;
uniform float uWall;
uniform int uCount;
out vec4 outColor;
${STUDIO}
// Flatter than the key light, so each shadow stays close to its letter.
const vec3 FALL = normalize(vec3(0.34, 0.62, 1.0));
void main(){
  vec2 at = vUv*2.0 - 1.0;
  vec3 view = uForward + uRight*at.x + uUp*at.y;
  vec3 p = uEye + view*((uWall - uEye.z)/view.z);
  float light = 1.0;
  for(int row = 0; row < uCount; row++){
    vec4 place = piece(row, 0);
    vec3 d = place.xyz - p;
    float along = dot(d, FALL);
    float spread = along*0.30;
    if(along < 0.0 || length(d - FALL*along) > place.w*1.7 + spread) continue;
    for(int i = 0; i < 3; i++){
      vec4 A = piece(row, 4 + i*2);
      float t; vec3 q;
      float gap = approach(p, FALL, A.xyz, piece(row, 5 + i*2).xyz, t, q);
      float w = t*0.30 + 0.05;
      light *= mix(1.0, smoothstep(-w, w, gap - A.w), 0.8);
    }
  }
  outColor = vec4(1.0 - light);
}`;

const SHADOW_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uImage;
uniform vec4 uTint;
out vec4 outColor;
void main(){
  float shade = texture(uImage, vUv).r*uTint.a;
  outColor = vec4(uTint.rgb*shade, shade);
}`;

export { SCREEN_VERTEX, SHADOW_FRAGMENT, WALL_FRAGMENT };
