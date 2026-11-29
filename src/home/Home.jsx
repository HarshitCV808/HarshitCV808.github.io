import { useEffect, useMemo, useState } from 'react';
import Day from '../shared/Day';
import DitherVeil from '../rb/DitherVeil';
import { listNotes, sentence } from '../shared/registerStore';
import './home.css';

// Addresses that don't exist, for getting lost on purpose: shallow, nested, and a typo.
const LOST = ['/ghost', '/deep/lost/page', '/where/did/i/park', '/regsiter', '/the-third-door'];

function readWake() {
  const params = new URLSearchParams(location.search);
  const woke = params.get('woke') === '1';
  let address = '';
  let key = false;
  let visits = 0;
  try {
    address = sessionStorage.getItem('room404-woke') || '';
    sessionStorage.removeItem('room404-woke');
    key = localStorage.getItem('room404-key') === '404';
    visits = Number(localStorage.getItem('room404-visits')) || 0;
  } catch { /* storage blocked: the page works without it */ }
  if (woke) history.replaceState(null, '', '/'); // keep the address bar clean
  return { woke, address: woke ? address : '', key, visits };
}

// The headline rises word by word out of a blur, once.
function Rising({ text }) {
  return (
    <h1 className="rise" aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i}><span className="rise__w" aria-hidden="true" style={{ '--i': i }}>{w}</span>{' '}</span>
      ))}
    </h1>
  );
}

export default function Home() {
  const { woke, address, key, visits } = useMemo(readWake, []);
  const getLost = () => location.assign(LOST[Math.floor(Math.random() * LOST.length)]);
  const [notes, setNotes] = useState([]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    listNotes(12).then((r) => setNotes(r.notes)).catch(() => {});
  }, []);

  const title = woke ? 'Good morning. You were dreaming.' : 'Every missing page on this site is the same dream.';
  // Real notes only (never invented ones), repeated until the strip is full.
  const strip = notes.length ? Array.from({ length: Math.max(6, notes.length) }, (_, i) => notes[i % notes.length]) : [];

  return (
    <Day here="/">
      {woke && <div className="lids" aria-hidden="true" />}
      <section className={`morning ${woke ? 'morning--woke' : ''}`}>
        <div className="morning__text">
          <Rising text={title} />
          {woke && address ? (
            <p className="morning__lead">You were looking for <strong>{address}</strong>. It still doesn’t exist, but you found your way out{key ? ', and you kept the key' : ''}.</p>
          ) : (
            <p className="morning__lead">Type an address that doesn’t exist and you wake up in a pitch-black hotel corridor with a torch, a night porter on the radio, and something at the far end that only moves when your light is off it.</p>
          )}
          <p className="morning__fact">It’s still a real 404: the browser gets status 404 Not Found, and the way home stays on screen the whole time.</p>
          <div className="morning__actions">
            <button type="button" className="btn btn--solid" onClick={getLost}>Get lost on purpose</button>
            <a className="btn" href="/register/">Read the guest register</a>
          </div>
          {visits > 0 && !woke && <p className="morning__key">You have been to Room 404 {visits === 1 ? 'once' : `${visits} times`}. It remembers.</p>}
        </div>

        {/* The night is still under the morning: the dithered corridor bleeds through where your cursor is. */}
        <div className="morning__photo">
          <DitherVeil
            src="/img/corridor.webp"
            revealSrc="/img/morning.webp"
            reverse
            wander
            fit="cover"
            pattern="bayer"
            pixelSize={2}
            inkColor="#12090c"
            paperColor="#f1e6d6"
            contrast={1.1}
            brightness={0.05}
            revealRadius={170}
            softness={0.8}
            linger={1.2}
            clickBurst={false}
          />
          <img className="sr-only" src="/img/morning.webp" alt="A rumpled white bed in a sunlit bedroom, morning light falling across the sheets." />
          <a className="peek" href="/ghost" aria-label="Peek into the corridor: open a page that doesn't exist">
            <span className="peek__room" aria-hidden="true">
              <img src="/img/figure.png" alt="" />
            </span>
            <span className="peek__text">Peek into the corridor</span>
          </a>
        </div>
      </section>

      {strip.length > 0 && (
      <section className="drift" aria-label="Notes guests left in the corridor">
        <div className={`drift__track ${paused ? 'is-paused' : ''}`}>
          {[0, 1].map((copy) => (
            <p key={copy} aria-hidden={copy === 1}>
              {strip.map((n, i) => <span key={i}>“{sentence(n)}”</span>)}
            </p>
          ))}
        </div>
        <button type="button" className="drift__pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? 'Play notes' : 'Pause notes'}
        </button>
      </section>
      )}

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title">How to wake up from Room 404</h2>
        <ol>
          <li><h3>Lights out</h3><p>Your cursor, or your finger, is the only light. The letters of the address you typed are hidden in the dark, along with notes other guests left on the walls.</p></li>
          <li><h3>Low battery</h3><p>Your torch starts to die. Find spare batteries while something walks toward you, but only while your light is off it.</p></li>
          <li><h3>Checkout</h3><p>Walk to the exit door with your light on him. The night porter on the radio tells you why he never stops following guests.</p></li>
        </ol>
        <div className="steps__try">
          <h3>Addresses to get lost at</h3>
          <ul>
            {LOST.slice(0, 4).map((p) => <li key={p}><a href={p}>{p}</a></li>)}
          </ul>
          <p>The last one is a typo on purpose: the corridor tells you the page you meant.</p>
        </div>
      </section>
    </Day>
  );
}
