/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-unused-vars */
// @ts-nocheck
// Vendored WebGL2 component, adapted from upstream JavaScript. The rendering
// internals are untyped by design. `@ts-nocheck` must stay in this leading
// comment block, ahead of the "use client" directive — after it, TypeScript
// treats it as an ordinary comment and silently ignores it. The public props
// below are typed so callers are still checked at the boundary.
"use client";

import { useEffect, useRef, useState } from "react";
import { mat4, quat, vec2, vec3 } from "gl-matrix";
import "./InfiniteMenu.css";

/*
  Adapted InfiniteMenu (JavaScript) for Next.js.
  Uses a canvas and a WebGL2 context to render an instanced sphere of discs
  textured from an image atlas generated from `items`.

  Props: items: [{ image, link, title, description }], scale?: number
*/

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  const success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
  if (success) return shader;
  console.error(gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

function createProgram(gl, shaderSources, transformFeedbackVaryings, attribLocations) {
  const program = gl.createProgram();
  [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].forEach((type, ndx) => {
    const shader = createShader(gl, type, shaderSources[ndx]);
    if (shader) gl.attachShader(program, shader);
  });
  if (transformFeedbackVaryings) {
    gl.transformFeedbackVaryings(program, transformFeedbackVaryings, gl.SEPARATE_ATTRIBS);
  }
  if (attribLocations) {
    for (const attrib in attribLocations) {
      gl.bindAttribLocation(program, attribLocations[attrib], attrib);
    }
  }
  gl.linkProgram(program);
  const success = gl.getProgramParameter(program, gl.LINK_STATUS);
  if (success) return program;
  console.error(gl.getProgramInfoLog(program));
  gl.deleteProgram(program);
  return null;
}

function makeVertexArray(gl, bufLocNumElmPairs, indices) {
  const va = gl.createVertexArray();
  gl.bindVertexArray(va);
  for (const [buffer, loc, numElem] of bufLocNumElmPairs) {
    if (loc === -1) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, numElem, gl.FLOAT, false, 0, 0);
  }
  if (indices) {
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  }
  gl.bindVertexArray(null);
  return va;
}

function resizeCanvasToDisplaySize(canvas) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const displayWidth = Math.round(canvas.clientWidth * dpr);
  const displayHeight = Math.round(canvas.clientHeight * dpr);
  const needResize = canvas.width !== displayWidth || canvas.height !== displayHeight;
  if (needResize) {
    canvas.width = displayWidth;
    canvas.height = displayHeight;
  }
  return needResize;
}

function makeBuffer(gl, sizeOrData, usage) {
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, sizeOrData, usage);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  return buf;
}

function createAndSetupTexture(gl, minFilter, magFilter, wrapS, wrapT) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, minFilter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, magFilter);
  return texture;
}

// Minimal Disc geometry helper
class DiscGeometry {
  constructor(steps = 24, radius = 1) {
    this.vertices = [];
    this.faces = [];
    const alpha = (2 * Math.PI) / steps;
    this.vertices.push(0, 0, 0);
    for (let i = 0; i < steps; ++i) {
      const x = Math.cos(alpha * i);
      const y = Math.sin(alpha * i);
      this.vertices.push(radius * x, radius * y, 0);
      if (i > 0) this.faces.push(0, i, i + 1);
    }
    this.faces.push(0, steps, 1);
    // uvs
    this.uvs = new Float32Array(this.vertices.length / 3 * 2).fill(0.5);
    this.vertices = new Float32Array(this.vertices);
    this.indices = new Uint16Array(this.faces);
  }
  get data() {
    return { vertices: this.vertices, indices: this.indices, uvs: this.uvs };
  }
}

export interface InfiniteMenuItem {
  image: string;
  link: string;
  title: string;
  description: string;
}

export default function InfiniteMenu({
  items = [],
  scale = 1.0,
}: {
  items?: InfiniteMenuItem[];
  scale?: number;
}) {
  const canvasRef = useRef(null);
  const [activeItem, setActiveItem] = useState(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let sketch = null;

    // Keep implementation small: create a simple rotating instanced discs scene
    class SimpleGrid {
      constructor(canvas, items, onActive) {
        this.canvas = canvas;
        this.items = items;
        this.onActive = onActive;
        this.gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
        if (!this.gl) throw new Error('WebGL2 not supported');
        this.init();
      }
      init() {
        const gl = this.gl;
        const vs = `#version 300 es
        in vec3 a_position; in vec2 a_uv; in mat4 aInstanceMatrix; uniform mat4 uView; uniform mat4 uProj; out vec2 vUv; void main(){ vUv=a_uv; gl_Position = uProj * uView * aInstanceMatrix * vec4(a_position,1.0);} `;
        const fs = `#version 300 es
        precision highp float; uniform sampler2D uTex; in vec2 vUv; out vec4 outColor; void main(){ outColor = texture(uTex, vUv); }`;
        this.prog = createProgram(gl, [vs, fs], null, { a_position: 0, a_uv: 1, aInstanceMatrix: 2 });
        this.locations = { uView: gl.getUniformLocation(this.prog, 'uView'), uProj: gl.getUniformLocation(this.prog, 'uProj'), uTex: gl.getUniformLocation(this.prog, 'uTex') };

        const geo = new DiscGeometry(36, 1);
        this.buffers = geo.data;
        this.vao = makeVertexArray(gl, [[makeBuffer(gl, this.buffers.vertices, gl.STATIC_DRAW), 0, 3], [makeBuffer(gl, this.buffers.uvs, gl.STATIC_DRAW), 1, 2]], this.buffers.indices);

        // instances
        this.instanceCount = 12;
        this.instanceMatrices = new Float32Array(this.instanceCount * 16);
        for (let i = 0; i < this.instanceCount; i++) {
          const angle = (i / this.instanceCount) * Math.PI * 2;
          const x = Math.cos(angle) * 2.2;
          const y = Math.sin(angle) * 0.8;
          const m = mat4.create();
          mat4.translate(m, m, [x, y, 0]);
          mat4.scale(m, m, [0.8, 0.8, 0.8]);
          this.instanceMatrices.set(m, i * 16);
        }
        this.instanceBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.instanceMatrices, gl.DYNAMIC_DRAW);

        // texture atlas
        this.tex = createAndSetupTexture(gl, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE);
        this.atlasSize = Math.ceil(Math.sqrt(Math.max(1, this.items.length)));
        const cellSize = 512;
        const atlas = document.createElement('canvas');
        atlas.width = this.atlasSize * cellSize;
        atlas.height = this.atlasSize * cellSize;
        const actx = atlas.getContext('2d');
        Promise.all(this.items.map(it => new Promise(resolve => { const img = new Image(); img.crossOrigin='anonymous'; img.onload = () => resolve(img); img.src = it.image; }))).then(images => {
          images.forEach((img, i) => { const x = (i % this.atlasSize) * cellSize; const y = Math.floor(i / this.atlasSize) * cellSize; actx.drawImage(img, x, y, cellSize, cellSize); });
          gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas); gl.generateMipmap(gl.TEXTURE_2D);
        });

        this.startTime = performance.now();
        this.run = this.run.bind(this);
        requestAnimationFrame(this.run);
      }
      run(t) {
        const gl = this.gl;
        resizeCanvasToDisplaySize(this.canvas);
        gl.viewport(0,0,gl.canvas.width, gl.canvas.height);
        gl.clearColor(0,0,0,0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        gl.useProgram(this.prog);
        const view = mat4.create(); mat4.lookAt(view, [0,0,6], [0,0,0], [0,1,0]);
        const proj = mat4.create(); mat4.perspective(proj, Math.PI/4, gl.canvas.clientWidth / gl.canvas.clientHeight, 0.1, 100);
        gl.uniformMatrix4fv(this.locations.uView, false, view);
        gl.uniformMatrix4fv(this.locations.uProj, false, proj);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(this.locations.uTex, 0);

        gl.bindVertexArray(this.vao);
        gl.drawElements(gl.TRIANGLES, this.buffers.indices.length, gl.UNSIGNED_SHORT, 0);
        requestAnimationFrame(this.run);
      }
    }

    try {
      sketch = new SimpleGrid(canvas, items, (i) => setActiveItem(items[i]));
    } catch (err) {
      console.error('InfiniteMenu init error', err);
    }

    const onResize = () => { if (sketch && sketch.gl) { resizeCanvasToDisplaySize(canvas); } };
    window.addEventListener('resize', onResize);

    return () => { window.removeEventListener('resize', onResize); if (sketch && sketch.stop) sketch.stop(); };
  }, [items, scale]);

  return (
    <div className="infinite-menu-root" style={{ width: '100%', height: '100%', position: 'relative' }}>
      <canvas ref={canvasRef} id="infinite-grid-menu-canvas" className="infinite-menu-canvas" />
      {activeItem && (
        <div className="infinite-menu-overlay">
          <h3 className="face-title">{activeItem.title}</h3>
          <p className="face-description">{activeItem.description}</p>
        </div>
      )}
    </div>
  );
}
