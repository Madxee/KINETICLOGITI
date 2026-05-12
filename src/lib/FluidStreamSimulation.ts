/**
 * Fluid Particle Stream Simulation
 * 
 * A continuous particle stream system where entities spawn from invisible orbital paths,
 * leave glowing trails, and affect a fluid vector field. Produces organic, ever-changing
 * rivers of warm-orange light.
 */

interface SimConfig {
  particleCount: number;
  particleLife: number;
  spawnRate: number;
  trailLength: number;
  drag: number;
  colorSpeed: number;
  spawnSize: number;
  fieldRes: number;
  seedChance: number;
  damping: number;
  trailDecay: number;
}

const DEFAULT_CONFIG: SimConfig = {
  particleCount: 1800,
  particleLife: 3.0,
  spawnRate: 600,
  trailLength: 8,
  drag: 0.98,
  colorSpeed: 0.1,
  spawnSize: 0.2,
  fieldRes: 48,
  seedChance: 0.012,
  damping: 0.92,
  trailDecay: 0.88,
};

// Shared vertex shader (fullscreen quad)
const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// Advection shader (trail memory)
const ADVECTION_SHADER = `
  precision mediump float;
  uniform sampler2D u_trail;
  uniform sampler2D u_field;
  uniform vec2 u_resolution;
  uniform float u_damping;
  varying vec2 v_uv;

  void main() {
    vec2 pixel = v_uv * u_resolution;
    vec3 fieldValue = texture2D(u_field, v_uv).rgb;
    vec2 advectedUV = v_uv - (fieldValue.rg / u_resolution) * u_resolution;
    vec3 advectedTrail = texture2D(u_trail, advectedUV).rgb;
    
    vec3 neighborSum = vec3(0.0);
    int count = 0;
    for (int dy = -1; dy <= 1; dy++) {
      for (int dx = -1; dx <= 1; dx++) {
        if (dx == 0 && dy == 0) continue;
        neighborSum += texture2D(u_trail, v_uv + vec2(float(dx), float(dy)) / u_resolution).rgb;
        count++;
      }
    }
    vec3 smoothTrail = mix(advectedTrail, neighborSum / float(count), 0.5);
    gl_FragColor = vec4(smoothTrail * u_damping, 1.0);
  }
`;

// Splat shader (particle trails)
const SPLAT_SHADER = `
  precision mediump float;
  uniform sampler2D u_trail;
  uniform vec2 u_point;
  uniform float u_pointSize;
  uniform vec3 u_color;
  uniform float u_intensity;
  uniform vec2 u_resolution;
  varying vec2 v_uv;

  void main() {
    float dist = length((v_uv - u_point) * u_resolution);
    float falloff = exp(-dist * dist * u_pointSize);
    vec3 prev = texture2D(u_trail, v_uv).rgb;
    vec3 newColor = prev + u_color * falloff * u_intensity;
    vec3 maxColor = max(prev, u_color * falloff * 3.0);
    gl_FragColor = vec4(min(newColor, maxColor), 1.0);
  }
`;

// Display shader (compositing)
const DISPLAY_SHADER = `
  precision mediump float;
  uniform sampler2D u_background;
  uniform sampler2D u_trail;
  uniform vec2 u_resolution;
  uniform vec3 u_bgColor;
  varying vec2 v_uv;

  void main() {
    vec3 bgTex = texture2D(u_background, v_uv).rgb;
    vec3 trailTex = texture2D(u_trail, v_uv).rgb;
    vec3 bgBlend = mix(u_bgColor, bgTex, 0.3);
    gl_FragColor = vec4(bgBlend + trailTex, 1.0);
  }
`;

interface Particle {
  x: number;
  y: number;
  lastX: number;
  lastY: number;
  vx: number;
  vy: number;
  hue: number;
  age: number;
  life: number;
  alive: boolean;
}

interface SpawnPath {
  cx: number;
  cy: number;
  radius: number;
  speed: number;
  phase: number;
  driftX: number;
  driftY: number;
}

export class FluidStreamSimulation {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext;
  private config: SimConfig;

  // Framebuffers
  private trailFBO: WebGLFramebuffer[] = [];
  private trailTex: WebGLTexture[] = [];
  private bgFBO!: WebGLFramebuffer;
  private bgTex!: WebGLTexture;
  private currentTrail = 0;

  // Shaders & Programs
  private advectionProg: WebGLProgram;
  private splatProg: WebGLProgram;
  private displayProg: WebGLProgram;

  // Uniforms locations
  private advectionUniforms: Record<string, WebGLUniformLocation | null> = {};
  private splatUniforms: Record<string, WebGLUniformLocation | null> = {};
  private displayUniforms: Record<string, WebGLUniformLocation | null> = {};

  // Fullscreen quad
  private quadBuffer: WebGLBuffer;

  // Particle system
  private particles: Particle[] = [];
  private spawnPaths: SpawnPath[] = [];
  private spawnAccum = 0;

  // Vector field
  private fieldWidth: number;
  private fieldHeight: number;
  private fieldU: Float32Array;
  private fieldV: Float32Array;

  // Animation
  private animFrameId: number = 0;
  private startTime: number = 0;
  private running = false;

  // Palette
  private paletteColors: Float32Array;

  constructor(canvas: HTMLCanvasElement, config?: Partial<SimConfig>) {
    this.canvas = canvas;
    this.config = { ...DEFAULT_CONFIG, ...config };

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
    });
    if (!gl) throw new Error('WebGL not supported');
    this.gl = gl;

    // Enable additive blending
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    // Init field
    this.fieldWidth = this.config.fieldRes;
    this.fieldHeight = this.config.fieldRes;
    const fieldSize = this.fieldWidth * this.fieldHeight;
    this.fieldU = new Float32Array(fieldSize);
    this.fieldV = new Float32Array(fieldSize);

    // Init particles
    for (let i = 0; i < this.config.particleCount; i++) {
      this.particles.push({
        x: 0, y: 0, lastX: 0, lastY: 0,
        vx: 0, vy: 0,
        hue: Math.random(),
        age: 0, life: 0, alive: false,
      });
    }

    // Init spawn paths
    const pathCount = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < pathCount; i++) {
      this.spawnPaths.push({
        cx: (Math.random() - 0.5) * 1.2,
        cy: (Math.random() - 0.5) * 1.2,
        radius: 0.15 + Math.random() * 0.15,
        speed: 0.2 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 0.3,
        driftY: (Math.random() - 0.5) * 0.3,
      });
    }

    // Generate warm palette (256 RGB values)
    this.paletteColors = this.generatePalette();

    // Build WebGL resources
    this.quadBuffer = this.createQuad();
    this.initFramebuffers();
    this.advectionProg = this.createProgram(VERTEX_SHADER, ADVECTION_SHADER);
    this.splatProg = this.createProgram(VERTEX_SHADER, SPLAT_SHADER);
    this.displayProg = this.createProgram(VERTEX_SHADER, DISPLAY_SHADER);
    this.cacheUniforms();

    // Handle resize
    this.resize();
    window.addEventListener('resize', this.onResize);
  }

  private generatePalette(): Float32Array {
    const colors = new Float32Array(256 * 3);
    const palette = [
      { pos: 0.0, r: 0.949, g: 0.549, b: 0.0 },    // #F28C00
      { pos: 0.25, r: 1.0, g: 0.42, b: 0.208 },     // #FF6B35
      { pos: 0.5, r: 1.0, g: 0.839, b: 0.039 },     // #FFD60A
      { pos: 0.75, r: 1.0, g: 0.549, b: 0.412 },    // #FF8C69
      { pos: 1.0, r: 0.949, g: 0.549, b: 0.0 },     // #F28C00
    ];

    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      let lower = palette[0], upper = palette[palette.length - 1];
      for (let j = 0; j < palette.length - 1; j++) {
        if (t >= palette[j].pos && t <= palette[j + 1].pos) {
          lower = palette[j];
          upper = palette[j + 1];
          break;
        }
      }
      const range = upper.pos - lower.pos;
      const f = range > 0 ? (t - lower.pos) / range : 0;
      colors[i * 3] = lower.r + (upper.r - lower.r) * f;
      colors[i * 3 + 1] = lower.g + (upper.g - lower.g) * f;
      colors[i * 3 + 2] = lower.b + (upper.b - lower.b) * f;
    }
    return colors;
  }

  private createShader(type: number, source: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      throw new Error('Shader compilation failed');
    }
    return shader;
  }

  private createProgram(vsSource: string, fsSource: string): WebGLProgram {
    const gl = this.gl;
    const vs = this.createShader(gl.VERTEX_SHADER, vsSource);
    const fs = this.createShader(gl.FRAGMENT_SHADER, fsSource);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
      throw new Error('Program linking failed');
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
  }

  private createQuad(): WebGLBuffer {
    const gl = this.gl;
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1, 1, 1, -1, 1, 1,
    ]), gl.STATIC_DRAW);
    return buf;
  }

  private createTexture(w: number, h: number): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  private initFramebuffers() {
    const gl = this.gl;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Two trail FBOs for ping-pong
    for (let i = 0; i < 2; i++) {
      const fbo = gl.createFramebuffer()!;
      const tex = this.createTexture(w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      this.trailFBO.push(fbo);
      this.trailTex.push(tex);
    }

    // Background FBO
    this.bgFBO = gl.createFramebuffer()!;
    this.bgTex = this.createTexture(w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.bgFBO);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.bgTex, 0);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private cacheUniforms() {
    const gl = this.gl;
    const cache = (prog: WebGLProgram, keys: string[]) => {
      const map: Record<string, WebGLUniformLocation | null> = {};
      for (const key of keys) {
        map[key] = gl.getUniformLocation(prog, key);
      }
      return map;
    };

    this.advectionUniforms = cache(this.advectionProg, [
      'u_trail', 'u_field', 'u_resolution', 'u_damping',
    ]);
    this.splatUniforms = cache(this.splatProg, [
      'u_trail', 'u_point', 'u_pointSize', 'u_color', 'u_intensity', 'u_resolution',
    ]);
    this.displayUniforms = cache(this.displayProg, [
      'u_background', 'u_trail', 'u_resolution', 'u_bgColor',
    ]);
  }

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(this.canvas.clientWidth * dpr);
    const h = Math.round(this.canvas.clientHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
  }

  private onResize = () => {
    this.resize();
  };

  private bindQuad() {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    const loc = gl.getAttribLocation(this.advectionProg, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  }

  private drawQuad() {
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
  }

  private updateField(_time: number) {
    const { fieldWidth, fieldHeight, fieldU, fieldV } = this;
    const { seedChance, damping } = this.config;
    const size = fieldWidth * fieldHeight;

    // Seed random impulses
    for (let i = 0; i < size; i++) {
      if (Math.random() < seedChance) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.3 + Math.random() * 0.6;
        fieldU[i] += Math.cos(angle) * speed;
        fieldV[i] += Math.sin(angle) * speed;
      }
    }

    // Apply damping
    for (let i = 0; i < size; i++) {
      fieldU[i] *= damping;
      fieldV[i] *= damping;
    }

    // Smooth (4-neighbor average)
    const newU = new Float32Array(size);
    const newV = new Float32Array(size);
    for (let y = 0; y < fieldHeight; y++) {
      for (let x = 0; x < fieldWidth; x++) {
        let sumU = 0, sumV = 0, count = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < fieldWidth && ny >= 0 && ny < fieldHeight) {
              const idx = ny * fieldWidth + nx;
              sumU += fieldU[idx];
              sumV += fieldV[idx];
              count++;
            }
          }
        }
        const idx = y * fieldWidth + x;
        newU[idx] = fieldU[idx] * 0.8 + (sumU / count) * 0.2;
        newV[idx] = fieldV[idx] * 0.8 + (sumV / count) * 0.2;
      }
    }
    this.fieldU.set(newU);
    this.fieldV.set(newV);
  }

  private sampleField(x: number, y: number): [number, number] {
    const { fieldWidth, fieldHeight, fieldU, fieldV } = this;
    // Map from clip space [-1,1] to field coords
    const fx = ((x + 1) * 0.5) * (fieldWidth - 1);
    const fy = ((y + 1) * 0.5) * (fieldHeight - 1);
    const ix = Math.floor(fx);
    const iy = Math.floor(fy);
    const fx2 = fx - ix;
    const fy2 = fy - iy;

    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
    const i00 = clamp(iy, 0, fieldHeight - 1) * fieldWidth + clamp(ix, 0, fieldWidth - 1);
    const i10 = clamp(iy, 0, fieldHeight - 1) * fieldWidth + clamp(ix + 1, 0, fieldWidth - 1);
    const i01 = clamp(iy + 1, 0, fieldHeight - 1) * fieldWidth + clamp(ix, 0, fieldWidth - 1);
    const i11 = clamp(iy + 1, 0, fieldHeight - 1) * fieldWidth + clamp(ix + 1, 0, fieldWidth - 1);

    const u = fieldU[i00] * (1 - fx2) * (1 - fy2) +
      fieldU[i10] * fx2 * (1 - fy2) +
      fieldU[i01] * (1 - fx2) * fy2 +
      fieldU[i11] * fx2 * fy2;
    const v = fieldV[i00] * (1 - fx2) * (1 - fy2) +
      fieldV[i10] * fx2 * (1 - fy2) +
      fieldV[i01] * (1 - fx2) * fy2 +
      fieldV[i11] * fx2 * fy2;

    return [u, v];
  }

  private spawnParticles(dt: number) {
    const { spawnRate, particleLife, colorSpeed } = this.config;
    this.spawnAccum += spawnRate * dt;
    const toSpawn = Math.floor(this.spawnAccum);
    this.spawnAccum -= toSpawn;

    let spawned = 0;
    const time = performance.now() * 0.001;

    for (const p of this.particles) {
      if (spawned >= toSpawn) break;
      if (p.alive) continue;

      // Pick a spawn path
      const path = this.spawnPaths[Math.floor(Math.random() * this.spawnPaths.length)];
      const t = time * path.speed + path.phase;
      const sx = path.cx + Math.cos(t) * path.radius + Math.sin(time * 0.1 + path.driftX) * 0.1;
      const sy = path.cy + Math.sin(t) * path.radius + Math.cos(time * 0.1 + path.driftY) * 0.1;

      p.x = sx + (Math.random() - 0.5) * 0.02;
      p.y = sy + (Math.random() - 0.5) * 0.02;
      p.lastX = p.x;
      p.lastY = p.y;
      p.vx = 0;
      p.vy = 0;
      p.hue = (p.hue + colorSpeed * dt) % 1;
      p.age = 0;
      p.life = particleLife * (0.8 + Math.random() * 0.4);
      p.alive = true;
      spawned++;
    }
  }

  private updateParticles(dt: number) {
    const { drag } = this.config;

    for (const p of this.particles) {
      if (!p.alive) continue;

      p.age += dt;
      if (p.age >= p.life) {
        p.alive = false;
        continue;
      }

      p.lastX = p.x;
      p.lastY = p.y;

      // Sample field velocity at particle position
      const [fu, fv] = this.sampleField(p.x, p.y);
      p.vx = (p.vx + fu * 0.01) * drag;
      p.vy = (p.vy + fv * 0.01) * drag;

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Wrap around
      if (p.x > 1.2) p.x = -1.2;
      if (p.x < -1.2) p.x = 1.2;
      if (p.y > 1.2) p.y = -1.2;
      if (p.y < -1.2) p.y = 1.2;
    }
  }

  private renderAdvection() {
    const gl = this.gl;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const readIdx = this.currentTrail;
    const writeIdx = 1 - this.currentTrail;

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.trailFBO[writeIdx]);
    gl.viewport(0, 0, w, h);
    gl.useProgram(this.advectionProg);

    // Create a simple field texture for advection
    const fieldData = new Uint8Array(this.fieldWidth * this.fieldHeight * 4);
    for (let i = 0; i < this.fieldWidth * this.fieldHeight; i++) {
      fieldData[i * 4] = Math.floor(((this.fieldU[i] + 1) * 0.5) * 255);
      fieldData[i * 4 + 1] = Math.floor(((this.fieldV[i] + 1) * 0.5) * 255);
      fieldData[i * 4 + 2] = 0;
      fieldData[i * 4 + 3] = 255;
    }
    const fieldTex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, fieldTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.fieldWidth, this.fieldHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, fieldData);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.trailTex[readIdx]);
    gl.uniform1i(this.advectionUniforms['u_trail'], 0);
    gl.uniform1i(this.advectionUniforms['u_field'], 1);
    gl.uniform2f(this.advectionUniforms['u_resolution'], w, h);
    gl.uniform1f(this.advectionUniforms['u_damping'], this.config.damping);

    this.bindQuad();
    this.drawQuad();

    gl.deleteTexture(fieldTex);
    this.currentTrail = writeIdx;
  }

  private renderSplats() {
    const gl = this.gl;
    const w = this.canvas.width;
    const h = this.canvas.height;

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.trailFBO[this.currentTrail]);
    gl.viewport(0, 0, w, h);
    gl.useProgram(this.splatProg);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.trailTex[this.currentTrail]);
    gl.uniform1i(this.splatUniforms['u_trail'], 0);
    gl.uniform2f(this.splatUniforms['u_resolution'], w, h);
    gl.uniform1f(this.splatUniforms['u_pointSize'], this.config.spawnSize * 2);
    gl.uniform1f(this.splatUniforms['u_intensity'], 0.5);

    this.bindQuad();

    for (const p of this.particles) {
      if (!p.alive) continue;

      const lifeRatio = p.age / p.life;
      const fade = lifeRatio > 0.85 ? 1 - (lifeRatio - 0.85) / 0.15 : 1;

      const hueIdx = Math.floor(p.hue * 255);
      const r = this.paletteColors[hueIdx * 3];
      const g = this.paletteColors[hueIdx * 3 + 1];
      const b = this.paletteColors[hueIdx * 3 + 2];

      gl.uniform2f(this.splatUniforms['u_point'], (p.lastX + 1) * 0.5, (p.lastY + 1) * 0.5);
      gl.uniform3f(this.splatUniforms['u_color'], r * fade, g * fade, b * fade);

      this.drawQuad();
    }
  }

  private renderDisplay() {
    const gl = this.gl;
    const w = this.canvas.width;
    const h = this.canvas.height;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.displayProg);

    // Render bg color to bg FBO
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.bgFBO);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.039, 0.067, 0.157, 1); // #0A1128
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.trailTex[this.currentTrail]);
    gl.uniform1i(this.displayUniforms['u_background'], 0);
    gl.uniform1i(this.displayUniforms['u_trail'], 1);
    gl.uniform2f(this.displayUniforms['u_resolution'], w, h);
    gl.uniform3f(this.displayUniforms['u_bgColor'], 0.039, 0.067, 0.157);

    this.bindQuad();
    this.drawQuad();
  }

  private frame = () => {
    if (!this.running) return;

    const now = performance.now() * 0.001;
    const dt = Math.min(now - this.startTime, 0.05);
    this.startTime = now;

    this.updateField(now);
    this.spawnParticles(dt);
    this.updateParticles(dt);
    this.renderAdvection();
    this.renderSplats();
    this.renderDisplay();

    this.animFrameId = requestAnimationFrame(this.frame);
  };

  start() {
    if (this.running) return;
    this.running = true;
    this.startTime = performance.now() * 0.001;
    this.frame();
  }

  stop() {
    this.running = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = 0;
    }
  }

  dispose() {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    const gl = this.gl;
    this.trailFBO.forEach(f => gl.deleteFramebuffer(f));
    this.trailTex.forEach(t => gl.deleteTexture(t));
    gl.deleteFramebuffer(this.bgFBO);
    gl.deleteTexture(this.bgTex);
    gl.deleteProgram(this.advectionProg);
    gl.deleteProgram(this.splatProg);
    gl.deleteProgram(this.displayProg);
    gl.deleteBuffer(this.quadBuffer);
  }
}
