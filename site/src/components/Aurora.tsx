import { useEffect, useRef } from 'react';
import { Mesh, Program, Renderer, Triangle } from 'ogl';

// «Рассветная лента»: шесть пастельных цветов, растянутых вдоль горизонта и размытых шумом.
// Шум, шейдер и компонент написаны с нуля для «Доеду».
const RAMP = ['#FFE3A3', '#FFB08F', '#F7A1C4', '#A9A2FF', '#93D5F5', '#A6E8CF'];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const VERT = `attribute vec2 position; attribute vec2 uv; varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`;

const FRAG = `precision highp float;
uniform float uT; uniform vec2 uR; uniform vec2 uP; uniform float uF; uniform float uS;
uniform vec3 uK0; uniform vec3 uK1; uniform vec3 uK2; uniform vec3 uK3; uniform vec3 uK4; uniform vec3 uK5;
varying vec2 vUv;
vec2 hsh(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453) * 2.0 - 1.0; }
float grad(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hsh(i), f);
  float b = dot(hsh(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hsh(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hsh(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p){
  float s = 0.0; float a = 0.55; mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) { s += a * grad(p); p = r * p * 2.02 + 7.3; a *= 0.5; }
  return s;
}
vec3 ramp(float x){
  vec3 c = uK0;
  c = mix(c, uK1, smoothstep(0.4, 1.4, x));
  c = mix(c, uK2, smoothstep(1.4, 2.4, x));
  c = mix(c, uK3, smoothstep(2.3, 3.3, x));
  c = mix(c, uK4, smoothstep(3.3, 4.3, x));
  c = mix(c, uK5, smoothstep(4.2, 5.2, x));
  return c;
}
void main(){
  float asp = uR.x / uR.y;
  vec2 p = vec2(vUv.x * asp, vUv.y);
  vec2 m = vec2(uP.x * asp, uP.y);
  float lens = uF * smoothstep(0.6, 0.0, length(p - m));
  p += (p - m) * lens * 0.16;
  float t = uT * 0.045 + uS;
  vec2 w = vec2(fbm(p * 1.2 + vec2(t, -0.6 * t)), fbm(p * 1.2 + vec2(4.1 - 0.5 * t, 2.7 + t)));
  float band = vUv.y * 1.1 + 0.35 * vUv.x + fbm(p * 0.85 + w * 1.7 + 0.4 * t) * 1.1 + 0.08 * sin(p.x * 2.3 + 2.0 * t);
  vec3 col = ramp(clamp(band * 4.2 + 0.6, 0.0, 5.5));
  col = mix(col, vec3(1.0), 0.22 * (1.0 - smoothstep(0.0, 0.62, vUv.x)));
  col += vec3(lens * 0.05);
  float g = fract(sin(dot(gl_FragCoord.xy + fract(uT) * 37.0, vec2(12.99, 78.23))) * 43758.55);
  gl_FragColor = vec4(col + (g - 0.5) * 0.016, 1.0);
}`;

const FALLBACK: React.CSSProperties = {
  backgroundColor: '#FFF1E2',
  backgroundImage: [
    'linear-gradient(90deg, rgba(255,255,255,0.3), transparent 60%)',
    'radial-gradient(55% 65% at 15% 80%, #FFE3A3 0%, transparent 62%)',
    'radial-gradient(50% 60% at 40% 55%, #FFB08F 0%, transparent 60%)',
    'radial-gradient(50% 60% at 62% 30%, #F7A1C4 0%, transparent 60%)',
    'radial-gradient(55% 65% at 85% 20%, #A9A2FF 0%, transparent 62%)',
    'radial-gradient(45% 55% at 92% 75%, #93D5F5 0%, transparent 60%)',
  ].join(', '),
};

export function Aurora({ seed = 0, reduced = false }: { seed?: number; reduced?: boolean }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    const box = el?.parentElement;
    if (!el || !box || reduced) return;
    let renderer: Renderer;
    try {
      renderer = new Renderer({ dpr: innerWidth < 768 ? 1 : Math.min(devicePixelRatio, 1.5), alpha: false, antialias: false });
    } catch {
      return; // нет WebGL — остаётся CSS-фон
    }
    const gl = renderer.gl;
    if (!gl) return;
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .9s';
    el.appendChild(canvas);

    const k = RAMP.map(rgb);
    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uT: { value: 0 }, uR: { value: [1, 1] }, uP: { value: [0.75, 0.55] }, uF: { value: 0 }, uS: { value: seed },
        uK0: { value: k[0] }, uK1: { value: k[1] }, uK2: { value: k[2] }, uK3: { value: k[3] }, uK4: { value: k[4] }, uK5: { value: k[5] },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    const size = () => {
      const w = Math.max(1, box.clientWidth), h = Math.max(1, box.clientHeight);
      renderer.setSize(w, h);
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      program.uniforms.uR.value = [w, h];
    };
    const ro = new ResizeObserver(size);
    ro.observe(box);
    size();

    const fine = matchMedia('(pointer: fine)').matches;
    const goal = [0.75, 0.55], cur = [0.75, 0.55];
    let over = false, force = 0;
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      goal[0] = (e.clientX - r.left) / r.width;
      goal[1] = 1 - (e.clientY - r.top) / r.height;
      over = goal[0] >= 0 && goal[0] <= 1 && goal[1] >= 0 && goal[1] <= 1;
    };
    if (fine) addEventListener('pointermove', move, { passive: true });

    let onScreen = true, raf = 0, shown = false;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = 0;
      if (!onScreen || document.hidden) return;
      const t = (now - t0) / 1000;
      if (!fine) { goal[0] = 0.5 + 0.3 * Math.cos(t * 0.19); goal[1] = 0.5 + 0.22 * Math.sin(t * 0.13); }
      cur[0] += (goal[0] - cur[0]) * 0.05;
      cur[1] += (goal[1] - cur[1]) * 0.05;
      force += ((fine ? (over ? 1 : 0) : 0.5) - force) * 0.05;
      program.uniforms.uT.value = t;
      program.uniforms.uP.value = cur;
      program.uniforms.uF.value = force;
      renderer.render({ scene: mesh });
      if (!shown) { shown = true; canvas.style.opacity = '1'; }
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; kick(); });
    io.observe(box);
    document.addEventListener('visibilitychange', kick);
    kick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', kick);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, [seed, reduced]);

  return (
    <div ref={host} aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0" style={FALLBACK} />
    </div>
  );
}
