/** One fragment shader filling one canvas. The same helper as in the app (src/lib/shaderCanvas.ts). */
export type ShaderCanvas = {
  gl: WebGLRenderingContext;
  /** Where a uniform lives, looked up once. */
  uniform: (name: string) => WebGLUniformLocation | null;
  /** Draws the whole canvas with the uniforms as they stand. */
  draw: () => void;
};

const VERTEX = "attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }";

/** Gets the graphics chip ready to draw, or returns null when this phone cannot. */
export function createShaderCanvas(
  canvas: HTMLCanvasElement,
  fragment: string,
  options: WebGLContextAttributes = {}
): ShaderCanvas | null {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, ...options }) as WebGLRenderingContext | null;
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program);

  // One triangle that covers the canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    gl,
    uniform: (name) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name) ?? null;
    },
    draw: () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
