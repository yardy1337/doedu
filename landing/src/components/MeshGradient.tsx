import { useEffect, useRef, useState } from 'react';
import { Mesh, Program, Renderer, Triangle } from 'ogl';
import { fragment, hexToVec3, PALETTE, vertex } from '../gl/mesh';

const FALLBACK: React.CSSProperties = {
  backgroundColor: '#FFF1E4',
  backgroundImage: [
    'linear-gradient(90deg, rgba(255,255,255,0.18), transparent 55%)',
    'radial-gradient(60% 70% at 18% 30%, #FF9E7A 0%, transparent 60%)',
    'radial-gradient(55% 65% at 62% 18%, #B39DFF 0%, transparent 62%)',
    'radial-gradient(60% 70% at 90% 62%, #8FD3FF 0%, transparent 60%)',
    'radial-gradient(50% 60% at 38% 88%, #FFE08A 0%, transparent 60%)',
    'radial-gradient(45% 55% at 76% 96%, #9EECD0 0%, transparent 60%)',
  ].join(', '),
};

type Props = { seed: number; className?: string; reduced?: boolean };

/** Сетка-градиент на WebGL: течёт медленно и тянется к курсору. При сбое или reduced motion — CSS-фолбэк. */
export function MeshGradient({ seed, className = '', reduced = false }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const parent = wrap.current?.parentElement;
    const host = wrap.current;
    if (!parent || !host) return;

    let renderer: Renderer;
    try {
      const small = window.matchMedia('(max-width: 767px)').matches;
      renderer = new Renderer({ dpr: small ? 1 : Math.min(window.devicePixelRatio, 1.5), alpha: false, antialias: false });
    } catch {
      setFailed(true);
      return;
    }
    const gl = renderer.gl;
    if (!gl) {
      setFailed(true);
      return;
    }
    const canvas = gl.canvas as HTMLCanvasElement;
    Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', transition: 'opacity 0.8s' });
    host.appendChild(canvas);

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uRes: { value: [1, 1] },
        uMouse: { value: [0.7, 0.6] },
        uStrength: { value: 0 },
        uSeed: { value: seed },
        uBase: { value: hexToVec3(PALETTE.base) },
        uC0: { value: hexToVec3(PALETTE.c0) },
        uC1: { value: hexToVec3(PALETTE.c1) },
        uC2: { value: hexToVec3(PALETTE.c2) },
        uC3: { value: hexToVec3(PALETTE.c3) },
        uC4: { value: hexToVec3(PALETTE.c4) },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    const resize = () => {
      // clientWidth не зависит от transform (scale при появлении), иначе холст выходит меньше рамки
      const width = Math.max(1, parent.clientWidth);
      const height = Math.max(1, parent.clientHeight);
      renderer.setSize(width, height);
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      program.uniforms.uRes.value = [width, height];
    };
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    resize();

    const fine = window.matchMedia('(pointer: fine)').matches;
    const mouse = [0.7, 0.6];
    const target = [0.7, 0.6];
    let strength = 0;
    let inside = false;
    const onMove = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect();
      target[0] = (e.clientX - r.left) / r.width;
      target[1] = 1 - (e.clientY - r.top) / r.height;
      inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    };
    if (fine) window.addEventListener('pointermove', onMove);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !document.hidden) start();
    });
    io.observe(parent);
    const onVisibility = () => {
      if (!document.hidden && visible) start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    let raf = 0;
    let first = true;
    const t0 = performance.now();
    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const time = (now - t0) / 1000;
      if (!fine) {
        target[0] = 0.5 + 0.28 * Math.sin(time * 0.21);
        target[1] = 0.55 + 0.2 * Math.sin(time * 0.17);
      }
      mouse[0] += (target[0] - mouse[0]) * 0.045;
      mouse[1] += (target[1] - mouse[1]) * 0.045;
      const goal = fine ? (inside ? 1 : 0) : 0.6;
      strength += (goal - strength) * 0.045;
      program.uniforms.uTime.value = time;
      program.uniforms.uMouse.value = mouse;
      program.uniforms.uStrength.value = strength;
      renderer.render({ scene: mesh });
      if (first) {
        first = false;
        canvas.style.opacity = '1';
      }
      raf = requestAnimationFrame(frame);
    };
    function start() {
      if (!raf) raf = requestAnimationFrame(frame);
    }
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, [seed, reduced]);

  return (
    <div ref={wrap} aria-hidden className={`absolute inset-0 ${className}`}>
      {/* фолбэк всегда снизу: холст проявляется поверх него за 0,8 с */}
      <div className="absolute inset-0" style={FALLBACK} data-fallback={failed || reduced ? 'only' : 'under'} />
    </div>
  );
}
