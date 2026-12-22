const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`

const FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D u_scene;
uniform sampler2D u_water;
varying vec2 v_uv;

void main() {
  vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
  vec4 scene = texture2D(u_scene, uv);
  vec4 water = texture2D(u_water, uv);
  float mask = smoothstep(0.16, 0.48, water.a);
  if (mask <= 0.001) {
    gl_FragColor = scene;
    return;
  }

  vec3 waterRgb = water.a > 0.001 ? water.rgb / water.a : vec3(0.5, 0.5, 0.0);
  vec2 normal = (waterRgb.rg - 0.5) * 2.0;
  float thickness = waterRgb.b;
  vec2 offset = normal * (0.012 + thickness * 0.028);
  vec2 refrUv = clamp(uv + vec2(offset.x, -offset.y), 0.001, 0.999);
  vec4 refracted = texture2D(u_scene, refrUv);
  float shine = pow(max(0.0, 1.0 - length(normal - vec2(-0.18, 0.3))), 12.0) * mask;
  float rim = smoothstep(0.18, 0.72, mask) * (1.0 - smoothstep(0.72, 0.98, mask));
  vec3 color = mix(scene.rgb, refracted.rgb, mask * 0.94);
  color += shine * 0.26;
  color -= rim * 0.07;
  color *= 1.0 - thickness * mask * 0.025;
  gl_FragColor = vec4(color, 1.0);
}
`

export class RainRefraction {
  readonly canvas: HTMLCanvasElement
  private readonly gl: WebGLRenderingContext | null
  private program: WebGLProgram | null = null
  private sceneTexture: WebGLTexture | null = null
  private waterTexture: WebGLTexture | null = null
  private buffer: WebGLBuffer | null = null

  constructor() {
    this.canvas = document.createElement('canvas')
    this.gl = this.canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      premultipliedAlpha: false,
    })
    if (this.gl) {
      this.init(this.gl)
    }
  }

  get available(): boolean {
    return this.gl !== null && this.program !== null
  }

  resize(width: number, height: number, dpr: number): void {
    this.canvas.width = Math.floor(width * dpr)
    this.canvas.height = Math.floor(height * dpr)
    this.gl?.viewport(0, 0, this.canvas.width, this.canvas.height)
  }

  render(scene: HTMLCanvasElement, water: HTMLCanvasElement): HTMLCanvasElement | null {
    const gl = this.gl
    if (!gl || !this.program || !this.sceneTexture || !this.waterTexture) {
      return null
    }

    gl.useProgram(this.program)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
    this.upload(gl, this.sceneTexture, scene, 0)
    this.upload(gl, this.waterTexture, water, 1)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
    return this.canvas
  }

  dispose(): void {
    const gl = this.gl
    if (!gl) {
      return
    }
    if (this.sceneTexture) {
      gl.deleteTexture(this.sceneTexture)
    }
    if (this.waterTexture) {
      gl.deleteTexture(this.waterTexture)
    }
    if (this.buffer) {
      gl.deleteBuffer(this.buffer)
    }
    if (this.program) {
      gl.deleteProgram(this.program)
    }
  }

  private init(gl: WebGLRenderingContext): void {
    const vertex = this.compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fragment = this.compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (!vertex || !fragment) {
      return
    }

    const program = gl.createProgram()
    if (!program) {
      return
    }

    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      return
    }

    this.program = program
    this.buffer = gl.createBuffer()
    this.sceneTexture = gl.createTexture()
    this.waterTexture = gl.createTexture()
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    )
    const location = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0)
    gl.uniform1i(gl.getUniformLocation(program, 'u_scene'), 0)
    gl.uniform1i(gl.getUniformLocation(program, 'u_water'), 1)
  }

  private compile(
    gl: WebGLRenderingContext,
    type: number,
    source: string,
  ): WebGLShader | null {
    const shader = gl.createShader(type)
    if (!shader) {
      return null
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader)
      return null
    }
    return shader
  }

  private upload(
    gl: WebGLRenderingContext,
    texture: WebGLTexture,
    source: HTMLCanvasElement,
    unit: number,
  ): void {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  }
}
