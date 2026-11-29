import { useEffect, useRef } from 'react';

// A hyperspace tunnel: streaks of light rushing past, faster and faster, into a white flash.
// Full screen, plain WebGL2, plays once and calls onDone. Without WebGL it is a plain fade.
const VERT = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uZ;      // distance travelled
uniform float uFlash;  // 0..1, white-out at the end
uniform vec3 uA;       // streak colour
uniform vec3 uB;       // second streak colour and the light at the end
out vec4 o;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float r = length(uv);
  float a = atan(uv.y, uv.x) / 6.2831853 + 0.5;
  float z = 0.32 / max(r, 0.001) + uZ;
  float lanes = 180.0;
  float lane = floor(a * lanes);
  float rnd = h(vec2(lane, 7.0));
  float zz = z * (0.8 + rnd * 0.7) + rnd * 13.0;
  float cell = floor(zz * 0.45);
  float seg = fract(zz * 0.45);
  float dash = smoothstep(0.0, 0.05, seg) * smoothstep(0.6, 0.08, seg);
  float across = 1.0 - abs(fract(a * lanes) - 0.5) * 2.0;
  float on = step(0.5, h(vec2(lane, cell)));
  float streak = dash * smoothstep(0.35, 1.0, across) * on * smoothstep(0.03, 0.4, r);
  float rings = pow(0.5 + 0.5 * sin(z * 6.2831), 30.0) * 0.18 * smoothstep(0.08, 0.6, r);
  vec3 col = vec3(0.07, 0.035, 0.047);
  col += mix(uA, uB, step(0.8, rnd)) * streak * 1.5;
  col += uA * rings;
  col += uB * 0.55 * exp(-r * 6.0);
  col *= smoothstep(1.3, 0.15, r) * 0.6 + 0.4;
  col = mix(col, vec3(0.97, 0.93, 0.87), uFlash);
  o = vec4(col, 1.0);
}`;

const TINTS = {
  bone: [[0.95, 0.9, 0.84], [0.62, 1, 0.48]],
  red: [[0.95, 0.9, 0.84], [1, 0.36, 0.38]],
  green: [[0.62, 1, 0.48], [0.95, 0.9, 0.84]],
};

export default function Tunnel({ duration = 2400, delay = 0, tint = 'bone', onDone, className = '' }) {
  const canvas = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const el = canvas.current;
    const gl = el.getContext('webgl2', { antialias: false, alpha: false });
    const start = performance.now() + delay;
    let raf = 0;
    let finished = false;
    const finish = () => { if (!finished) { finished = true; done.current?.(); } };
    if (!gl) {
      el.style.transition = `opacity ${duration / 2}ms ease`;
      el.style.background = '#12090c';
      const t = setTimeout(finish, duration);
      return () => clearTimeout(t);
    }
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(prog, n);
    const [A, B] = TINTS[tint] || TINTS.bone;
    gl.uniform3fv(u('uA'), A);
    gl.uniform3fv(u('uB'), B);

    let z = 0;
    let last = start;
    const frame = (now) => {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      const dt = Math.max(0, (now - Math.max(last, start)) / 1000);
      last = now;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(el.clientWidth * dpr);
      const hgt = Math.round(el.clientHeight * dpr);
      if (el.width !== w || el.height !== hgt) { el.width = w; el.height = hgt; gl.viewport(0, 0, w, hgt); }
      z += dt * (0.4 + 9 * t * t * t); // eases from a drift into a rush
      gl.uniform2f(u('uRes'), w, hgt);
      gl.uniform1f(u('uZ'), z);
      gl.uniform1f(u('uFlash'), Math.max(0, Math.min(1, (t - 0.7) / 0.12)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      el.style.opacity = String(Math.min(1, t / 0.08) * (t > 0.84 ? 1 - (t - 0.84) / 0.16 : 1));
      if (t < 1) raf = requestAnimationFrame(frame);
      else finish();
    };
    raf = requestAnimationFrame(frame);
    const safety = setTimeout(finish, delay + duration + 400); // a background tab gets no frames
    return () => {
      clearTimeout(safety);
      cancelAnimationFrame(raf);
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [duration, delay, tint]);

  return <canvas ref={canvas} className={`tunnel ${className}`} aria-hidden="true" />;
}
