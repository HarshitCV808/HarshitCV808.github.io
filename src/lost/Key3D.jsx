import { useEffect, useRef } from 'react';

// The key to Room 404 as a real 3D object: an old brass hotel key on a red enamel fob
// stamped 404, turning slowly in the dark. three.js loads only when the key appears.
export default function Key3D({ size = 220 }) {
  const host = useRef(null);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const THREE = await import('three');
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
      if (disposed || !host.current) return;
      const el = host.current;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(size, size);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = env;
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, 0, 7.2);

      const brass = new THREE.MeshStandardMaterial({ color: 0xd4a85c, metalness: 1, roughness: 0.3 });
      const enamel = new THREE.MeshStandardMaterial({ color: 0x6b1820, metalness: 0.2, roughness: 0.38 });
      const key = new THREE.Group();

      // The bow: an ornate ring with a smaller ring inside.
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 24, 72), brass);
      bow.position.y = 1.15;
      const inner = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 16, 48), brass);
      inner.position.y = 1.15;
      const collar1 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.05, 16, 40), brass);
      collar1.rotation.x = Math.PI / 2;
      collar1.position.y = 0.55;
      const collar2 = collar1.clone();
      collar2.position.y = 0.42;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.1, 28), brass);
      shaft.position.y = -0.5;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 12), brass);
      tip.position.y = -1.55;
      const bit1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.08), brass);
      bit1.position.set(0.24, -1.3, 0);
      const bit2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.08), brass);
      bit2.position.set(0.17, -1.05, 0);
      const notch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.08), brass);
      notch.position.set(0.4, -1.2, 0);
      key.add(bow, inner, collar1, collar2, shaft, tip, bit1, bit2, notch);

      // The fob: a teardrop of red enamel with a brass rim and 404 stamped in gold.
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.95);
      shape.bezierCurveTo(0.55, 0.95, 0.62, 0.2, 0.5, -0.35);
      shape.quadraticCurveTo(0.3, -1.05, 0, -1.15);
      shape.quadraticCurveTo(-0.3, -1.05, -0.5, -0.35);
      shape.bezierCurveTo(-0.62, 0.2, -0.55, 0.95, 0, 0.95);
      const hole = new THREE.Path();
      hole.absarc(0, 0.68, 0.11, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      const fobGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4, curveSegments: 32 });
      fobGeo.center();
      const fob = new THREE.Mesh(fobGeo, [enamel, brass]);
      const label = document.createElement('canvas');
      label.width = 256;
      label.height = 256;
      const c = label.getContext('2d');
      c.fillStyle = '#e9c27a';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = "400 118px 'IM Fell English', Georgia, serif";
      c.fillText('404', 128, 132);
      const tex = new THREE.CanvasTexture(label);
      tex.colorSpace = THREE.SRGBColorSpace;
      const stamp = new THREE.MeshStandardMaterial({ map: tex, transparent: true, metalness: 0.9, roughness: 0.25 });
      const front = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), stamp);
      front.position.set(0, -0.2, 0.1);
      const back = front.clone();
      back.position.z = -0.1;
      back.rotation.y = Math.PI;
      const fobGroup = new THREE.Group();
      fobGroup.add(fob, front, back);
      fobGroup.position.set(0, 2.85, 0);
      const link = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 12, 32), brass);
      link.position.y = 1.86;
      link.rotation.y = Math.PI / 2;

      const all = new THREE.Group();
      all.add(key, link, fobGroup);
      all.position.y = -0.6;
      all.scale.setScalar(0.92);
      scene.add(all);

      const warm = new THREE.PointLight(0xffd29a, 18, 20);
      warm.position.set(2.5, 2, 4);
      const green = new THREE.PointLight(0x9dff7a, 10, 20); // the exit sign, somewhere behind
      green.position.set(-3, -1, -2);
      scene.add(warm, green);

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let raf = 0;
      const start = performance.now();
      const frame = (now) => {
        const t = (now - start) / 1000;
        all.rotation.y = reduced ? 0.5 : t * 0.9;
        all.rotation.z = reduced ? 0 : Math.sin(t * 0.8) * 0.08;
        all.position.y = -0.6 + (reduced ? 0 : Math.sin(t * 1.3) * 0.08);
        fobGroup.rotation.z = reduced ? 0 : Math.sin(t * 1.7) * 0.12;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      cleanup = () => {
        cancelAnimationFrame(raf);
        scene.traverse((o) => { o.geometry?.dispose(); });
        [brass, enamel, stamp].forEach((m) => m.dispose());
        tex.dispose();
        env.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();
    return () => { disposed = true; cleanup(); };
  }, [size]);

  return <span ref={host} className="key3d" style={{ width: size, height: size }} aria-hidden="true" />;
}
