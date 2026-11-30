import { useEffect, useRef } from 'react';

// He comes apart: the figure's own pixels become embers that lift away, top first,
// glowing as they go. Draws over the scene on a 2D canvas, then calls onDone.
const SECONDS = 2.8;

export default function Dissolve({ img, rect, clip = Infinity, onDone }) {
  const canvas = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const el = canvas.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.width = Math.round(window.innerWidth * dpr);
    el.height = Math.round(window.innerHeight * dpr);
    const ctx = el.getContext('2d');
    ctx.scale(dpr, dpr);

    // Sample the figure at its on-screen size.
    const W = Math.max(1, Math.round(rect.width));
    const H = Math.max(1, Math.round(rect.height));
    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.drawImage(img, 0, 0, W, H);
    const data = o.getImageData(0, 0, W, H).data;
    const step = Math.max(2, Math.round(Math.sqrt((W * H) / 4500)));
    const parts = [];
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        const i = (y * W + x) * 4;
        if (data[i + 3] < 90 || rect.top + y > clip) continue; // nothing below the desk
        const ember = Math.random();
        parts.push({
          x0: rect.left + x, y0: rect.top + y,
          delay: (y / H) * 1.0 + Math.random() * 0.35, // the head goes first
          vx: 30 + Math.random() * 110, vy: -(60 + Math.random() * 160),
          wob: Math.random() * 6.28, size: step * (0.9 + Math.random() * 1.1),
          color: ember > 0.85 ? [157, 255, 122] : ember > 0.35 ? [241, 230, 214] : [255, 140, 110],
        });
      }
    }

    const start = performance.now();
    let raf = 0;
    const frame = (now) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, el.width, el.height);
      for (const p of parts) {
        const k = t - p.delay;
        if (k <= 0) { // still part of him: a dark silhouette
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = 'rgba(18, 9, 12, 0.95)';
          ctx.fillRect(p.x0, p.y0, step, step);
          continue;
        }
        const life = Math.min(1, k / 1.4);
        if (life >= 1) continue;
        const x = p.x0 + p.vx * k + Math.sin(p.wob + k * 4) * 8 * k;
        const y = p.y0 + p.vy * k - 20 * k * k;
        ctx.globalCompositeOperation = 'lighter'; // embers glow where they overlap
        const [r, g, b] = p.color;
        const glow = Math.min(1, k * 4);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(glow * (1 - life)).toFixed(3)})`;
        const s = p.size * (1 - life * 0.6);
        ctx.fillRect(x, y, s, s);
      }
      if (t < SECONDS) raf = requestAnimationFrame(frame);
      else done.current?.();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [img, rect]);

  return <canvas ref={canvas} className="dissolve" aria-hidden="true" />;
}
