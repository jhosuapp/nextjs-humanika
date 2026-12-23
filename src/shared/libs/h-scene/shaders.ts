/** GLSL for the Humanika "H" scene: instanced glossy solids under a studio
 *  light rig computed in the shader (no textures to download). */
const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
layout(location=2) in vec4 iPosScale;
layout(location=3) in vec4 iQuat;
layout(location=4) in vec4 iColor;
uniform mat4 uProj;
uniform vec3 uCam;
out vec3 vNor; out vec3 vView; out vec4 vColor; out float vDepth;
vec3 rot(vec3 v, vec4 q){ return v + 2.0*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
void main(){
  vec3 world = rot(aPos, iQuat)*iPosScale.w + iPosScale.xyz;
  vNor = rot(aNor, iQuat);
  vec3 toCam = uCam - world;
  vView = toCam; vColor = iColor; vDepth = toCam.z;
  gl_Position = uProj * vec4(world - uCam, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNor; in vec3 vView; in vec4 vColor; in float vDepth;
uniform vec3 uFog; uniform vec2 uFogRange;
out vec4 outColor;
float box(vec2 p, vec2 c, vec2 h, float s){
  vec2 d = smoothstep(h + s, h - s, abs(p - c));
  return d.x*d.y;
}
// Studio: soft top light, two strip lights and brand-coloured bounce.
vec3 env(vec3 r, float rough){
  float s = mix(0.03, 0.55, rough);
  vec3 c = mix(vec3(0.015,0.03,0.08), vec3(0.10,0.16,0.30), smoothstep(-0.6,1.0,r.y));
  if(r.y > 0.0) c += vec3(1.0,0.99,0.96)*2.6*box(r.xz/(r.y+0.25), vec2(0.2,0.35), vec2(0.7,0.4), s);
  c += vec3(0.75,0.92,1.0)*1.9*box(r.yz/(abs(r.x)+0.35), vec2(0.1,0.5), vec2(1.1,0.16), s)*step(r.x,0.0);
  c += vec3(0.05,0.85,0.95)*1.1*box(r.yz/(abs(r.x)+0.35), vec2(-0.1,0.2), vec2(0.8,0.35), s+0.1)*step(0.0,r.x);
  c += vec3(0.04,0.55,0.50)*0.35*smoothstep(0.2,-1.0,r.y);
  return c;
}
void main(){
  vec3 n = normalize(vNor), v = normalize(vView);
  float rough = vColor.a;
  vec3 base = vColor.rgb;
  float nv = max(dot(n,v),0.0);
  float fres = 0.04 + 0.96*pow(1.0-nv, 5.0);
  vec3 key = normalize(vec3(0.35,0.85,0.55));
  float dif = max(dot(n,key),0.0);
  vec3 amb = mix(vec3(0.10,0.14,0.26), vec3(0.62,0.70,0.82), n.y*0.5+0.5);
  vec3 col = base*(amb*0.75 + vec3(1.0,0.98,0.95)*dif*0.95);
  col += env(reflect(-v,n), rough)*mix(0.10,1.0,fres)*(1.0-rough*0.65)*1.25;
  float fog = smoothstep(uFogRange.x, uFogRange.y, vDepth);
  col = (col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14);
  col = pow(col, vec3(1.0/2.2));
  outColor = vec4(mix(col, uFog, fog), 1.0);
}`;

export { FRAGMENT, VERTEX };
