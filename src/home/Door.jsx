import { useEffect, useRef, useState } from 'react';
import DitherVeil from '../rb/DitherVeil';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Room 404's door, in CSS 3D. It stands ajar; hover (or scrolling, on a phone) creaks it
// wider and the night corridor shows through the gap. Opening it walks you in.
export default function Door({ href = '/ghost' }) {
  const el = useRef(null);
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    const onScroll = () => el.current?.style.setProperty('--s', String(Math.min(40, window.scrollY / 4)));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const enter = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1 || reduced()) return; // new tab, or no motion: plain link
    e.preventDefault();
    if (entering) return;
    setEntering(true);
    setTimeout(() => window.location.assign(href), 1100);
  };

  return (
    <div ref={el} className={`doorway ${entering ? 'is-entering' : ''}`}>
      <div className="doorway__room">
      <div className="doorway__wall" aria-hidden="true" />
      <div className="doorway__floor" aria-hidden="true" />
      <div className="doorway__spill" aria-hidden="true" />
      <a className="doorway__frame" href={href} onClick={enter} aria-label="Open the door to Room 404, a page that doesn't exist">
        <div className="doorway__beyond" aria-hidden="true">
          <DitherVeil
            src="/img/corridor.webp"
            wander
            fit="cover"
            pattern="bayer"
            pixelSize={2}
            levels={2}
            inkColor="#12090c"
            paperColor="#f1e6d6"
            contrast={1.1}
            brightness={-0.12}
            revealRadius={90}
            softness={0.8}
            linger={0.8}
            clickBurst={false}
          />
          <img className="doorway__him" src="/img/figure.webp" alt="" />
        </div>
        <span className="doorway__leaf" aria-hidden="true">
          <span className="doorway__panel" />
          <span className="doorway__panel" />
          <span className="doorway__plate">404</span>
          <span className="doorway__eye" />
          <span className="doorway__handle" />
        </span>
      </a>
      </div>
      <div className="doorway__dark" aria-hidden="true" />
    </div>
  );
}
