import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Door from './Door';
import Tunnel from '../shared/Tunnel';

// The fourth floor of the hotel in real 3D (three.js): carpet, wallpaper, numbered doors,
// warm ceiling lamps in cold dark, dust in the light, and Room 404 at the far end, ajar.
// The camera drifts with the cursor; opening the door walks you down the hall and into a
// tunnel to /ghost. Without WebGL it falls back to the CSS door.
const L = 26; // corridor length
const W = 3.4; // width
const H = 3; // height
const END = -L + 3; // z of the end wall

function canvasTexture(THREE, w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

function carpet(ctx, w, h) {
  ctx.fillStyle = '#4a1218';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#b48a4a';
  ctx.lineWidth = 3;
  for (let y = 0; y <= h; y += 64) for (let x = 0; x <= w; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, y - 18); ctx.lineTo(x + 18, y); ctx.lineTo(x, y + 18); ctx.lineTo(x - 18, y); ctx.closePath();
    ctx.stroke();
  }
  ctx.fillStyle = '#2a080c';
  ctx.fillRect(0, 0, 10, h);
  ctx.fillRect(w - 10, 0, 10, h);
}

function wallpaper(ctx, w, h) {
  ctx.fillStyle = '#b9a184';
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) {
    ctx.fillStyle = 'rgba(70, 40, 30, 0.16)';
    ctx.fillRect(x, 0, 12, h);
  }
  ctx.fillStyle = 'rgba(70, 40, 30, 0.22)';
  for (let y = 24; y < h; y += 64) for (let x = 22; x < w; x += 64) {
    ctx.beginPath();
    ctx.ellipse(x, y, 5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function plate(n, glow = false) {
  return (ctx, w, h) => {
    ctx.fillStyle = glow ? '#e9c27a' : '#c9a15a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2c1014';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = "400 78px 'IM Fell English', Georgia, serif";
    ctx.fillText(String(n), w / 2, h / 2 + 4);
  };
}

function exitSign(ctx, w, h) {
  ctx.fillStyle = '#9dff7a';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#12090c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = "800 70px 'Atkinson Hyperlegible Next', sans-serif";
  ctx.fillText('EXIT', w / 2, h / 2 + 3);
}

export default function Corridor3D({ href = '/ghost', woke = false }) {
  const host = useRef(null);
  const api = useRef(null);
  const [failed, setFailed] = useState(false);
  const [walking, setWalking] = useState(false);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      let THREE;
      try {
        THREE = await import('three');
        const probe = document.createElement('canvas');
        if (!probe.getContext('webgl2')) throw new Error('no webgl2'); // three.js needs WebGL2
      } catch { if (!disposed) setFailed(true); return; }
      if (disposed || !host.current) return;
      const el = host.current;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      await document.fonts?.ready;

      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { if (!disposed) setFailed(true); return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = woke ? 1.35 : 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = false;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0e0709);
      scene.fog = new THREE.Fog(0x0e0709, 6, 38);
      // Colour grade: cold blue shadows from above, warm lamps, deep red carpet bounce.
      scene.add(new THREE.HemisphereLight(0x5a6f99, 0x2a0a10, woke ? 0.9 : 0.55));

      const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 80);
      const base = new THREE.Vector3(-0.45, 1.55, 3.4);
      camera.position.copy(base);

      const geos = [];
      const mats = [];
      const texs = [];
      const track = (g, m, t) => { if (g) geos.push(g); if (m) mats.push(m); if (t) texs.push(t); };

      const carpetTex = canvasTexture(THREE, 256, 256, carpet, [3, 18]);
      const wallTex = canvasTexture(THREE, 256, 256, wallpaper, [10, 1.6]);
      const floorM = new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.95 });
      const wallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85 });
      const ceilM = new THREE.MeshStandardMaterial({ color: 0x2a2220, roughness: 1 });
      const woodM = new THREE.MeshStandardMaterial({ color: 0x3a1a14, roughness: 0.55, metalness: 0.05 });
      const leafM = new THREE.MeshStandardMaterial({ color: 0x5a2128, roughness: 0.5 });
      const brassM = new THREE.MeshStandardMaterial({ color: 0xd4a85c, roughness: 0.3, metalness: 1 });
      track(null, floorM, carpetTex); track(null, wallM, wallTex); track(null, ceilM); track(null, woodM); track(null, leafM); track(null, brassM);

      const plane = (w, h, m, pos, rot) => {
        const g = new THREE.PlaneGeometry(w, h);
        const mesh = new THREE.Mesh(g, m);
        mesh.position.set(...pos);
        mesh.rotation.set(...rot);
        scene.add(mesh);
        track(g);
        return mesh;
      };
      const box = (w, h, d, m, pos, parent = scene) => {
        const g = new THREE.BoxGeometry(w, h, d);
        const mesh = new THREE.Mesh(g, m);
        mesh.position.set(...pos);
        parent.add(mesh);
        track(g);
        return mesh;
      };
      const mid = 3 - L / 2;
      plane(W, L, floorM, [0, 0, mid], [-Math.PI / 2, 0, 0]);
      plane(W, L, ceilM, [0, H, mid], [Math.PI / 2, 0, 0]);
      plane(L, H, wallM, [-W / 2, H / 2, mid], [0, Math.PI / 2, 0]);
      plane(L, H, wallM, [W / 2, H / 2, mid], [0, -Math.PI / 2, 0]);
      plane(W, H, wallM, [0, H / 2, END], [0, 0, 0]);
      // Wainscot and chair rail along both walls.
      for (const side of [-1, 1]) {
        box(0.05, 0.9, L, woodM, [side * (W / 2 - 0.025), 0.45, mid]);
        box(0.08, 0.06, L, woodM, [side * (W / 2 - 0.04), 0.93, mid]);
      }

      // Doors down both walls. There is no 404 among them: that one is at the end.
      const plates = [];
      const sideDoor = (n, side, z) => {
        const g = new THREE.Group();
        g.position.set(side * (W / 2 - 0.01), 0, z);
        g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        box(1.3, 2.4, 0.06, woodM, [0, 1.2, 0.02], g);
        box(1.0, 2.15, 0.06, leafM, [0, 1.08, 0.06], g);
        box(0.08, 0.08, 0.08, brassM, [0.38, 1.05, 0.11], g);
        const t = canvasTexture(THREE, 160, 96, plate(n));
        const pm = new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.6 });
        const pg = new THREE.PlaneGeometry(0.3, 0.18);
        const p = new THREE.Mesh(pg, pm);
        p.position.set(0, 1.72, 0.095);
        g.add(p);
        track(pg, pm, t);
        plates.push(p);
        scene.add(g);
      };
      [401, 403, 405, 407, 409].forEach((n, i) => sideDoor(n, -1, 0.5 - i * 5));
      [402, 406, 408, 410, 412].forEach((n, i) => sideDoor(n, 1, -2 - i * 5));

      // Room 404 at the end, ajar, with only dark and a faint green light behind it.
      box(1.5, 2.6, 0.1, woodM, [0, 1.3, END + 0.02]);
      const voidM = new THREE.MeshBasicMaterial({ color: 0x050203 });
      box(1.18, 2.3, 0.12, voidM, [0, 1.15, END + 0.03]);
      track(null, voidM);
      const hinge = new THREE.Group();
      hinge.position.set(-0.55, 0, END + 0.1);
      scene.add(hinge);
      box(1.1, 2.25, 0.07, leafM, [0.55, 1.125, 0], hinge);
      box(0.09, 0.09, 0.09, brassM, [0.95, 1.08, 0.06], hinge);
      const t404 = canvasTexture(THREE, 160, 96, plate(404, true));
      const m404 = new THREE.MeshStandardMaterial({ map: t404, roughness: 0.3, metalness: 0.7, emissive: 0x3a2a10, emissiveIntensity: 0.4 });
      const g404 = new THREE.PlaneGeometry(0.34, 0.2);
      const p404 = new THREE.Mesh(g404, m404);
      p404.position.set(0.55, 1.75, 0.04);
      hinge.add(p404);
      track(g404, m404, t404);
      const ajar = 0.42;
      hinge.rotation.y = ajar;
      const glow = new THREE.PointLight(0x9dff7a, 6, 5, 2);
      glow.position.set(0.3, 1.2, END - 0.6);
      scene.add(glow);
      const exitTex = canvasTexture(THREE, 256, 96, exitSign);
      const exitM = new THREE.MeshBasicMaterial({ map: exitTex, toneMapped: false, fog: false });
      const exitG = new THREE.PlaneGeometry(0.5, 0.19);
      const exitMesh = new THREE.Mesh(exitG, exitM);
      exitMesh.position.set(0, 2.78, END + 0.05);
      scene.add(exitMesh);
      track(exitG, exitM, exitTex);

      // Ceiling lamps: warm pools of light, every five metres. One of them is failing.
      const lamps = [];
      const lampM = new THREE.MeshBasicMaterial({ color: 0xffd9a8, toneMapped: false });
      const lampG = new THREE.CylinderGeometry(0.22, 0.26, 0.05, 24);
      track(lampG, lampM);
      for (let i = 0; i < 6; i++) {
        const z = 1 - i * 5;
        const light = new THREE.PointLight(0xffa860, woke ? 9 : 6.5, 8.5, 1.6);
        light.position.set(0, H - 0.25, z);
        scene.add(light);
        const shade = new THREE.Mesh(lampG, lampM);
        shade.position.set(0, H - 0.03, z);
        scene.add(shade);
        lamps.push({ light, shade, base: light.intensity, failing: i === 3 });
      }

      // Dust drifting through the light.
      const COUNT = reduced ? 0 : window.matchMedia('(pointer: coarse)').matches ? 350 : 700;
      const dustPos = new Float32Array(COUNT * 3);
      for (let i = 0; i < COUNT; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * W;
        dustPos[i * 3 + 1] = Math.random() * H;
        dustPos[i * 3 + 2] = 3 - Math.random() * 16;
      }
      const dustG = new THREE.BufferGeometry();
      dustG.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      const mote = canvasTexture(THREE, 32, 32, (c, w) => {
        const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, w);
      });
      const dustM = new THREE.PointsMaterial({ color: 0xffd6a0, map: mote, size: 0.03, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending });
      track(null, null, mote);
      const dust = new THREE.Points(dustG, dustM);
      scene.add(dust);
      track(dustG, dustM);

      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Narrow screens: pull back and widen so the end door stays in frame.
        camera.fov = w / h < 1 ? 68 : 52;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      const look = { x: 0, y: 0, tx: 0, ty: 0 };
      const onMove = (e) => {
        const r = el.getBoundingClientRect();
        look.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        look.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      };
      window.addEventListener('pointermove', onMove, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); });
      io.observe(el);

      const walk = { on: false, t0: 0, from: 0 };
      api.current = {
        walk: () => { walk.on = true; walk.t0 = performance.now(); walk.from = camera.position.z; },
      };

      const target = new THREE.Vector3();
      let raf = 0;
      const start = performance.now();
      let flick = 1;
      // Lite mode: after about two seconds of slow frames, drop to one device pixel and no dust.
      let prev = start;
      let slow = 0;
      let lite = false;
      const frame = (now) => {
        raf = 0;
        const gap = now - prev;
        prev = now;
        if (!lite) {
          slow = gap > 34 && gap < 500 ? slow + 1 : Math.max(0, slow - 1);
          if (slow > 60) { lite = true; renderer.setPixelRatio(1); resize(); dust.visible = false; }
        }
        const t = (now - start) / 1000;
        const ease = reduced ? 1 : 0.05;
        look.x += (look.tx - look.x) * ease;
        look.y += (look.ty - look.y) * ease;
        let z = base.z;
        let open = ajar + (reduced ? 0 : Math.sin(t * 0.7) * 0.03); // it breathes
        if (walk.on) {
          const k = Math.min(1, (now - walk.t0) / 2400);
          const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          z = walk.from + (END + 2.6 - walk.from) * e;
          open = ajar + (1.45 - ajar) * Math.min(1, k * 1.6);
        } else {
          z = base.z - Math.min(4, window.scrollY / 120); // scrolling walks you in a little
        }
        hinge.rotation.y = open;
        const bob = reduced || walk.on ? 0 : Math.sin(t * 1.1) * 0.012;
        // Portrait: centre the hall and tilt down, so the far door sits above the words.
        const portrait = camera.aspect < 1;
        const bx = portrait ? 0 : base.x;
        camera.position.set(bx * (walk.on ? 0.4 : 1) + look.x * 0.18, base.y + bob - look.y * 0.08, z);
        target.set((portrait ? 0 : 0.12) + look.x * 0.9, (portrait && !walk.on ? -6 : 1.35) - look.y * 0.45, END);
        camera.lookAt(target);
        if (!reduced) {
          for (const l of lamps) {
            if (!l.failing) continue;
            if (Math.random() < 0.03) flick = Math.random() < 0.5 ? 0.08 : 1;
            l.light.intensity = l.base * flick;
            l.shade.visible = flick > 0.5;
          }
          dust.rotation.y = Math.sin(t * 0.05) * 0.05;
          dust.position.y = Math.sin(t * 0.2) * 0.05;
        }
        renderer.render(scene, camera);
        if (visible && !document.hidden) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      const onVis = () => { if (!document.hidden && !raf) raf = requestAnimationFrame(frame); };
      document.addEventListener('visibilitychange', onVis);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener('pointermove', onMove);
        document.removeEventListener('visibilitychange', onVis);
        geos.forEach((g) => g.dispose());
        mats.forEach((m) => m.dispose());
        texs.forEach((x) => x.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();
    return () => { disposed = true; cleanup(); };
  }, [woke]);

  // Coming back with the Back button restores the page mid-walk: start it fresh instead.
  useEffect(() => {
    const onShow = (e) => { if (e.persisted) window.location.reload(); };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  const enter = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !api.current) return;
    e.preventDefault();
    if (walking) return;
    setWalking(true);
    document.documentElement.classList.add('is-walking');
    api.current.walk();
  };

  if (failed) return <Door href={href} />;
  return (
    <div className="corridor">
      <div ref={host} className="corridor__gl" aria-hidden="true" onClick={(e) => { enter(e); if (!e.defaultPrevented && !walking) window.location.assign(href); }} />
      <div className="corridor__grade" aria-hidden="true" />
      <a className="corridor__go" href={href} onClick={enter}>Walk to Room 404</a>
      {walking && createPortal(<Tunnel tint="red" duration={2200} delay={1500} className="tunnel--page" onDone={() => window.location.assign(href)} />, document.body)}
    </div>
  );
}
