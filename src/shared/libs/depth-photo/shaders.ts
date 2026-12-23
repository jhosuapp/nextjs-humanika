const VERTEX = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 color;
uniform sampler2D uPhoto;
uniform sampler2D uDepth;
uniform vec2 uCover;   // object-fit: cover, as a scale of the uv
uniform vec2 uShift;   // how far the nearest layer travels
uniform vec2 uPointer; // 0..1 inside the frame, sets the focus
uniform float uZoom;
uniform float uBlur;
uniform float uAspect;

const int LAYERS = 28;
const int TAPS = 14;
const float PIVOT = 0.35; // this depth stays still

vec2 cover(vec2 uv) { return (uv - 0.5) * uCover + 0.5; }

void main() {
  vec2 base = cover((vUv - 0.5) / uZoom + 0.5);
  // From the nearest layer back: the first one the photo reaches is the one seen.
  vec2 uv = base;
  float depth = 0.0;
  for (int i = 0; i < LAYERS; i++) {
    float layer = 1.0 - float(i) / float(LAYERS - 1);
    uv = base - uShift * (layer - PIVOT);
    depth = texture(uDepth, uv).r;
    if (depth >= layer) break;
  }
  float focus = texture(uDepth, cover(uPointer)).r;
  float radius = uBlur * smoothstep(0.08, 0.6, abs(depth - focus));
  vec3 sum = texture(uPhoto, uv).rgb;
  for (int i = 1; i <= TAPS; i++) {
    float a = float(i) * 2.39996;
    vec2 tap = vec2(cos(a), sin(a) * uAspect) * sqrt(float(i) / float(TAPS)) * radius;
    sum += texture(uPhoto, uv + tap).rgb;
  }
  color = vec4(sum / float(TAPS + 1), 1.0);
}`;

export { FRAGMENT, VERTEX };
