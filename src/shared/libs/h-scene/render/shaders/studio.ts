/**
 * GLSL shared by every surface: the photo studio around the letters.
 *  - softboxes are real rectangles placed in the room, so their reflections
 *    slide over the faces as a letter moves or turns;
 *  - each letter also exists as three "bones" (capsules), cheap enough to trace
 *    per pixel: that gives contact shade, soft shadows, colour bounced between
 *    neighbours and their mirror image on the glossy ones.
 */
const STUDIO = `
const vec3 KEY = normalize(vec3(0.46, 0.80, 0.62));
const int BOXES = 5;
uniform highp sampler2D uPieces;
uniform vec3 uBoxAt[BOXES];
uniform vec3 uBoxU[BOXES];
uniform vec3 uBoxV[BOXES];
uniform vec3 uBoxLight[BOXES];
uniform vec3 uSky;
uniform vec3 uFloor;

vec4 piece(int row, int slot){ return texelFetch(uPieces, ivec2(slot, row), 0); }
vec3 turnBy(vec3 v, vec4 q){ return v + 2.0*cross(q.xyz, cross(q.xyz, v) + q.w*v); }

// Light that reaches a matte surface from the whole room.
vec3 ambient(vec3 n){
  float up = n.y*0.5 + 0.5;
  return mix(uFloor, uSky, up*up*(3.0 - 2.0*up)) * (0.86 + 0.14*n.z);
}

// The room as seen in a mirror: pale walls and a darker side behind the camera.
vec3 room(vec3 r, float rough){
  float s = 0.10 + rough*0.8;
  vec3 floorTone = uFloor*mix(1.25, 0.30, smoothstep(0.0, -0.9, r.y));
  vec3 c = mix(floorTone, uSky*mix(1.18, 0.72, smoothstep(0.0, 0.9, r.y)), smoothstep(-s, s, r.y + 0.04));
  return c * mix(1.0, 0.30, smoothstep(0.10 - rough*0.3, 0.98, r.z));
}

// Coverage of a softbox around the mirrored ray, blurred by the roughness.
float softbox(vec3 p, vec3 r, vec3 at, vec3 u, vec3 v, float blur){
  vec3 n = cross(u, v);
  float facing = dot(r, n);
  float t = dot(at - p, n) / (abs(facing) < 1e-4 ? 1e-4 : facing);
  if(t <= 0.0) return 0.0;
  vec3 q = p + r*t - at;
  float lu = length(u), lv = length(v);
  vec2 s = abs(vec2(dot(q, u)/lu, dot(q, v)/lv)) - vec2(lu, lv);
  // Rounded rectangle, brighter in the centre like a real diffuser.
  float corner = min(lu, lv)*0.35;
  float d = length(max(s + corner, 0.0)) + min(max(s.x, s.y) + corner, 0.0) - corner;
  float w = blur*t + 0.015;
  float glow = 0.82 + 0.18*clamp(-d/min(lu, lv), 0.0, 1.0);
  return smoothstep(w, -w, d) * glow;
}

vec3 softboxes(vec3 p, vec3 r, float blur){
  vec3 c = vec3(0.0);
  for(int i = 0; i < BOXES; i++) c += uBoxLight[i]*softbox(p, r, uBoxAt[i], uBoxU[i], uBoxV[i], blur);
  return c;
}

// Closest approach between the ray p + r*t (t > 0) and the bone a-b.
float approach(vec3 p, vec3 r, vec3 a, vec3 b, out float t, out vec3 onBone){
  vec3 ab = b - a, ap = p - a;
  float bb = dot(ab, ab), br = dot(ab, r), bp = dot(ab, ap), rp = dot(r, ap);
  float h = clamp((bp - rp*br)/max(bb - br*br, 1e-4), 0.0, 1.0);
  t = h*br - rp;
  if(t <= 0.0){ t = 0.0; h = clamp(bp/bb, 0.0, 1.0); }
  onBone = a + ab*h;
  return length(p + r*t - onBone);
}

float toBone(vec3 p, vec3 a, vec3 b){
  vec3 ab = b - a, ap = p - a;
  return length(ap - ab*clamp(dot(ap, ab)/dot(ab, ab), 0.0, 1.0));
}

vec3 neutral(vec3 c){
  // Khronos PBR Neutral: keeps brand hues exact and only compresses highlights.
  float x = min(c.r, min(c.g, c.b));
  float offset = x < 0.08 ? x - 6.25*x*x : 0.04;
  c -= offset;
  float peak = max(c.r, max(c.g, c.b));
  if(peak < 0.76) return c;
  float d = 0.24;
  float compressed = 1.0 - d*d/(peak + d - 0.76);
  c *= compressed/peak;
  float g = 1.0 - 1.0/(0.15*(peak - compressed) + 1.0);
  return mix(c, vec3(compressed), g);
}

vec3 encode(vec3 c){
  c = clamp(neutral(c), 0.0, 1.0);
  return mix(12.92*c, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c));
}

float hash(vec3 p){
  p = fract(p*vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y)*p.z);
}
`;

export { STUDIO };
