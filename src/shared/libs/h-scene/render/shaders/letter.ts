import { STUDIO } from './studio';

/** One row of the piece texture per letter; see `piece-buffer.ts`. */
const LETTER_VERTEX = `#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec4 aNormal;
layout(location=2) in vec3 aBent;
uniform highp sampler2D uPieces;
uniform int uFirst;
uniform mat4 uProjection;
uniform vec3 uEye;
flat out int vRow;
out vec3 vWorld; out vec3 vNormal; out vec3 vBent; out vec3 vLocal; out float vAo;
vec3 turnBy(vec3 v, vec4 q){ return v + 2.0*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
void main(){
  vRow = uFirst + gl_InstanceID;
  vec4 place = texelFetch(uPieces, ivec2(0, vRow), 0);
  vec4 turn = texelFetch(uPieces, ivec2(1, vRow), 0);
  vWorld = turnBy(aPosition, turn)*place.w + place.xyz;
  // The faces are a touch convex, so reflections travel across them.
  float face = aNormal.z*aNormal.z;
  vNormal = turnBy(aNormal.xyz + vec3(aPosition.xy*0.2*face*face, 0.0), turn);
  vBent = turnBy(aBent, turn);
  vLocal = aPosition;
  vAo = aNormal.w;
  gl_Position = uProjection*vec4(vWorld - uEye, 1.0);
}`;

const LETTER_FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
flat in int vRow;
in vec3 vWorld; in vec3 vNormal; in vec3 vBent; in vec3 vLocal; in float vAo;
uniform vec3 uEye;
uniform vec3 uStage;
uniform vec2 uFog;
uniform vec2 uScreen;
uniform int uNeighbours;
uniform bool uHasMirror;
uniform bool uHasBehind;
uniform sampler2D uBehind;
out vec4 outColor;
${STUDIO}

struct Around { float open; float light; vec3 bounce; vec4 mirror; };

// What a letter can do to a point: cover its sky, block the key light and show
// up in its reflection. Each one is only traced when it can really happen.
struct Reach { float cover; bool key; bool mirror; };

void meet(int row, bool isSelf, float fade, Reach to, vec3 p, vec3 n, vec3 r, float blur, inout Around a){
  vec3 tint = piece(row, 2).rgb;
  for(int i = 0; i < 3; i++){
    vec4 A = piece(row, 4 + i*2);
    vec3 B = piece(row, 5 + i*2).xyz;
    float reach = toBone(p, A.xyz, B);
    // The bone this point sits on cannot shade itself.
    if(isSelf && reach < A.w*1.45) continue;
    float t; vec3 q;
    if(to.cover > 0.0){
      vec3 ab = B - A.xyz, ap = p - A.xyz;
      vec3 away = ab*clamp(dot(ap, ab)/dot(ab, ab), 0.0, 1.0) - ap;
      float facing = clamp(dot(away/max(reach, 1e-3), n)*0.75 + 0.25, 0.0, 1.0);
      float cover = clamp(facing*A.w*A.w/max(reach*reach, A.w*A.w*0.8)*1.25, 0.0, 0.9)*fade*to.cover;
      a.open *= 1.0 - cover;
      a.bounce += tint*cover;
    }
    if(to.key){
      float d = approach(p + n*0.01, KEY, A.xyz, B, t, q);
      float w = t*0.30 + 0.03;
      a.light *= mix(1.0, smoothstep(-w, w, d - A.w), fade);
    }
    if(!to.mirror) continue;
    float d = approach(p + n*0.01, r, A.xyz, B, t, q);
    float w = t*blur + 0.006;
    float hit = (1.0 - smoothstep(-w, w, d - A.w))*fade;
    if(hit <= 0.0) continue;
    vec3 at = p + r*max(t - sqrt(max(A.w*A.w - d*d, 0.0)), 0.0);
    vec3 hn = normalize(at - q);
    vec3 c = tint*(ambient(hn)*0.8 + vec3(1.0, 0.98, 0.95)*max(dot(hn, KEY), 0.0)*1.2);
    a.mirror = mix(a.mirror, vec4(c, 1.0), hit);
  }
}

// Sphere around the other letter against the point, the light and the mirror:
// most neighbours do nothing to most points.
Reach reachOf(vec4 other, vec3 p, vec3 r, float blur, bool isLit, bool wantsMirror){
  vec3 c = other.xyz - p;
  float size = other.w*1.45, cc = dot(c, c);
  float toKey = dot(c, KEY), toMirror = dot(c, r);
  float shadow = size + max(toKey, 0.0)*0.30 + 0.03, image = size + max(toMirror, 0.0)*blur + 0.01;
  return Reach(
    1.0 - smoothstep(size*1.3, size*1.9, sqrt(cc)),
    isLit && toKey > -size && cc - toKey*toKey < shadow*shadow,
    wantsMirror && toMirror > -size && cc - toMirror*toMirror < image*image
  );
}

// How much of its own body the view crosses: glass is deeper where it is thick.
float depthInside(vec3 p, vec3 v){
  float through = 0.0;
  for(int i = 0; i < 3; i++){
    vec4 A = piece(vRow, 4 + i*2);
    vec3 B = piece(vRow, 5 + i*2).xyz;
    float t; vec3 q;
    float d = approach(p, v, A.xyz, B, t, q);
    through += A.w*1.7*exp(-1.5*d*d/(A.w*A.w));
  }
  return through;
}

void main(){
  vec4 base = piece(vRow, 2);
  vec4 finish = piece(vRow, 3);
  vec4 place = piece(vRow, 0);
  vec4 near = piece(vRow, 12);
  float rough = base.a, coat = finish.x, metal = finish.y, glass = finish.z, grain = finish.w;

  vec3 n = normalize(vNormal);
  vec3 v = normalize(uEye - vWorld);
  // Fine speckle of moulded plastic and sand-blasted glass.
  vec3 cell = floor(vLocal*150.0);
  float speck = hash(cell + near.w*17.0) - 0.5;
  n = normalize(n + (vec3(hash(cell + 3.1), hash(cell + 7.7), hash(cell + 11.3)) - 0.5)*grain*0.10);
  float nv = clamp(dot(n, v), 0.0, 1.0);
  vec3 r = reflect(-v, n);

  // Curved edges squeeze the room into few pixels: blur them just enough.
  float footprint = length(fwidth(r))*0.6;
  bool isPolished = coat > 0.0 || metal > 0.0;
  float gloss = metal > 0.0 ? rough : mix(0.22, 0.008, coat);
  float blur = gloss + footprint;

  Around a = Around(1.0, 1.0, vec3(0.0), vec4(0.0));
  bool wantsMirror = uHasMirror && isPolished;
  bool isLit = dot(n, KEY) > -0.28;
  // Only its own corners and hollows can see the rest of the letter.
  float hollow = smoothstep(0.995, 0.94, vAo);
  if(uNeighbours > 0 && hollow > 0.0) meet(vRow, true, hollow, Reach(0.0, isLit, wantsMirror), vWorld, n, r, blur, a);
  for(int i = 0; i < uNeighbours; i++){
    int row = int(piece(vRow, 10 + i/4)[i % 4]);
    if(row < 0) break;
    vec4 other = piece(row, 0);
    float fade = 1.0 - smoothstep(near.x*0.72, near.x, distance(other.xyz, place.xyz));
    Reach to = reachOf(other, vWorld, r, blur, isLit, wantsMirror);
    if(fade > 0.0 && (to.cover > 0.0 || to.key || to.mirror)) meet(row, false, fade, to, vWorld, n, r, blur, a);
  }

  // Shade of its own shape, baked in the model.
  vec3 bent = normalize(vBent);
  float own = mix(smoothstep(-0.15, 0.75, dot(bent, KEY)), 1.0, vAo*vAo);
  float light = max(dot(n, KEY), 0.0);
  // Moulded plastic lets a little light around the edge.
  float wrap = max((dot(n, KEY) + 0.28)/1.28, 0.0);
  float key = mix(light, wrap*wrap, 0.45)*a.light*own;
  float open = vAo*a.open;

  // Chameleon paint: the colour turns into the second one towards the edges.
  vec3 paint = mix(base.rgb, piece(vRow, 13).rgb, piece(vRow, 13).a*smoothstep(0.25, 0.95, 1.0 - nv + r.y*0.22));
  vec3 albedo = paint*(1.0 + speck*grain*0.10);
  vec3 bounce = a.bounce*0.34*(0.35 + 0.65*open);
  vec3 lit = ambient(mix(n, bent, 0.6))*open*(0.62 + 0.38*vAo) + bounce;
  // The key light is close: whatever is nearer gets more of it.
  float strength = 230.0/(60.0 + dot(uBoxAt[0] - vWorld, uBoxAt[0] - vWorld));
  lit += vec3(1.0, 0.985, 0.955)*1.42*strength*key;
  lit += vec3(0.55, 0.80, 1.0)*0.20*max(dot(n, vec3(-0.86, 0.12, 0.48)), 0.0)*open;
  vec3 color = albedo*lit;

  float shine = 0.04 + 0.96*pow(1.0 - nv, 5.0);
  float seen = clamp(open*1.25, 0.0, 1.0);

  if(glass > 0.0){
    // Frosted glass: the scene behind, blurred and tinted by the thickness.
    float deep = depthInside(vWorld, -v)/max(place.w, 1e-3);
    vec3 behind = uStage;
    if(uHasBehind){
      vec2 bend = n.xy*vec2(-0.030, 0.030)*vec2(uScreen.y/uScreen.x, -1.0);
      vec2 uv = gl_FragCoord.xy/uScreen + bend + (vec2(hash(cell + 1.7), hash(cell + 5.3)) - 0.5)*0.012;
      float lod = log2(uScreen.y*0.030);
      vec4 s = textureLod(uBehind, uv, lod)*0.6 + textureLod(uBehind, uv, lod + 1.2)*0.4;
      behind = pow(s.rgb + pow(uStage, vec3(1.0/2.2))*(1.0 - s.a), vec3(2.2));
    }
    vec3 tint = pow(base.rgb*0.94 + 0.06, vec3(0.42 + deep*0.95));
    vec3 inside = base.rgb*(ambient(n)*0.55 + vec3(0.62)*wrap*mix(1.0, a.light, 0.6));
    color = mix(behind*tint, inside, 0.40 + 0.12*speck) + bounce*0.25;
    color += base.rgb*pow(1.0 - nv, 2.2)*0.42;
    seen = 1.0;
  }

  if(isPolished){
    vec3 image = mix(room(r, blur), a.mirror.rgb, a.mirror.a);
    // Softboxes are hidden where another letter stands in the way.
    image += softboxes(vWorld, r, blur)*(1.0 - a.mirror.a);
    if(metal > 0.0){
      vec3 f = base.rgb + (1.0 - base.rgb)*pow(1.0 - nv, 5.0);
      color = mix(color, image*f*mix(0.35, 1.0, seen), metal);
    }
    color = mix(color, image*mix(0.25, 1.0, seen), shine*coat);
  } else {
    // Matte: only a wide, soft sheen.
    color += softboxes(vWorld, r, 0.34 + footprint)*shine*0.38*seen;
  }

  color += base.rgb*near.y*0.6;
  float fog = smoothstep(uFog.x, uFog.y, uEye.z - vWorld.z);
  outColor = vec4(mix(encode(color), encode(uStage), fog), 1.0);
}`;

export { LETTER_FRAGMENT, LETTER_VERTEX };
