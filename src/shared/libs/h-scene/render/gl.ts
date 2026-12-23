/** Thin helpers over WebGL2. */

/** Lets the browser breathe between setup steps (keeps long tasks short). */
const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

type Uniforms = (name: string) => WebGLUniformLocation | null;
type Program = { handle: WebGLProgram; at: Uniforms };

const compileProgram = async (
  gl: WebGL2RenderingContext,
  vertex: string,
  fragment: string,
): Promise<Program | null> => {
  const handle = gl.createProgram();
  const sources: [number, string][] = [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ];
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(handle, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(handle);

  // Asking for the link status blocks the main thread until the driver is done,
  // so wait for the background compile first where the browser can report it.
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  for (let i = 0; parallel && i < 200; i++) {
    if (gl.getProgramParameter(handle, parallel.COMPLETION_STATUS_KHR)) break;
    await new Promise((resolve) => setTimeout(resolve, 16));
  }
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
    if (process.env.NODE_ENV !== 'production') {
      const logs = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader));
      console.error('h-scene:', gl.getProgramInfoLog(handle), ...logs);
    }
    return null;
  }

  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    handle,
    at: (name) => {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(handle, name));
      return cache.get(name) ?? null;
    },
  };
};

type Target = {
  framebuffer: WebGLFramebuffer;
  /** Null when the target is multisampled: resolve it into another one. */
  texture: WebGLTexture | null;
  resize: (width: number, height: number) => void;
  destroy: () => void;
  width: number;
  height: number;
};

type TargetOptions = {
  samples?: number;
  hasDepth?: boolean;
  hasMips?: boolean;
  /** Sized internal format; 8 bits per channel by default. */
  format?: number;
};

const createTarget = (gl: WebGL2RenderingContext, options: TargetOptions = {}): Target => {
  const { samples = 0, hasDepth = false, hasMips = false, format = gl.RGBA8 } = options;
  const framebuffer = gl.createFramebuffer();
  const depth = hasDepth ? gl.createRenderbuffer() : null;
  const color = samples ? gl.createRenderbuffer() : null;
  let texture = samples ? null : gl.createTexture();

  const target: Target = {
    framebuffer,
    texture,
    width: 0,
    height: 0,
    resize: (width, height) => {
      if (target.width === width && target.height === height) return;
      target.width = width;
      target.height = height;
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      if (color) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, color);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, width, height);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
      } else {
        // Storage is immutable, so a new size needs a new texture.
        gl.deleteTexture(texture);
        texture = gl.createTexture();
        target.texture = texture;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        const levels = hasMips ? Math.floor(Math.log2(Math.max(width, height))) + 1 : 1;
        gl.texStorage2D(gl.TEXTURE_2D, levels, format, width, height);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, hasMips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      }
      if (depth) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, width, height);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      }
    },
    destroy: () => {
      gl.deleteFramebuffer(framebuffer);
      gl.deleteRenderbuffer(depth);
      gl.deleteRenderbuffer(color);
      gl.deleteTexture(texture);
    },
  };
  return target;
};

/** Copies one target into another; that is what smooths multisampled edges. */
const resolveTarget = (gl: WebGL2RenderingContext, from: Target, to: Target) => {
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from.framebuffer);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to.framebuffer);
  gl.blitFramebuffer(0, 0, from.width, from.height, 0, 0, to.width, to.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
};

export { compileProgram, createTarget, nextTask, resolveTarget };
export type { Program, Target };
