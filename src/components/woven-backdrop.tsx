"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// One full-screen triangle. The normal and the gold reflection both follow
// the slope of the travelling folds, leaving the model and form untouched.
const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  uv = vec2(p.x, 1. - p.y);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D fabric;
uniform vec2 crop;
uniform float t;
out vec4 color;
void main() {
  vec2 p = (uv - .5) * crop;
  float a = 14. * p.x + 23. * p.y - .85 * t;
  float b = 22. * p.x - 9. * p.y + .57 * t;
  float h = .009 * sin(a) + .005 * sin(b);
  vec2 slope = vec2(.126,.207) * cos(a) + vec2(.11,-.045) * cos(b);
  vec3 n = normalize(vec3(-slope, 1.));
  vec3 cloth = texture(fabric, .5 + p * .96 + vec2(.55,1.) * h).rgb;
  float thread = smoothstep(.02,.32,cloth.r - cloth.b);
  float beam = uv.x + .32 * uv.y - .66 - .84 * sin(.42 * t);
  float gleam = exp(-32. * beam * beam) * pow(n.z, 22.);
  vec3 gold = vec3(1.,.73,.32) * (.06 + .56 * thread);
  color = vec4(cloth * (1. + .57 * n.y) + gold * gleam, 1.);
}`;

function createRenderer(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  const time = gl.getUniformLocation(program, "t");
  const crop = gl.getUniformLocation(program, "crop");
  let frame = 0,
    last = 0,
    elapsed = 0;
  const render = () => {
    gl.uniform1f(time, elapsed / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio, 1600 / Math.max(w, h));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const ratio = w / h / (image.naturalWidth / image.naturalHeight);
    gl.uniform2f(crop, Math.min(1, ratio), Math.min(1, 1 / ratio));
    render();
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 30 - 1) return;
    elapsed += Math.min(now - last, 80);
    last = now;
    render();
  }
  frame = requestAnimationFrame(draw);
  return {
    pause(value: boolean) {
      cancelAnimationFrame(frame);
      if (!value) frame = requestAnimationFrame(draw);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}

export function WovenBackdrop() {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [renderer, setRenderer] = useState<ReturnType<typeof createRenderer>>();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const photo = image.current,
      surface = canvas.current;
    if (!ready || !photo || !surface) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let active: ReturnType<typeof createRenderer>;
    const update = () => {
      active?.dispose();
      active = reduced.matches ? undefined : createRenderer(surface, photo);
      setRenderer(active);
    };
    update();
    reduced.addEventListener("change", update);
    return () => {
      reduced.removeEventListener("change", update);
      active?.dispose();
    };
  }, [ready]);
  useEffect(() => {
    renderer?.pause(paused);
  }, [renderer, paused]);
  return (
    <>
      <div className="auth-fabric" aria-hidden="true">
        <Image
          ref={image}
          src="/brand/oceanpride-weave.webp"
          alt=""
          fill
          preload
          unoptimized
          onLoad={() => setReady(true)}
        />
        <canvas
          ref={canvas}
          style={{ visibility: renderer ? "visible" : "hidden" }}
        />
      </div>
      {renderer && (
        <button
          type="button"
          className="auth-motion"
          aria-label={
            paused ? "Play background animation" : "Pause background animation"
          }
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
    </>
  );
}
