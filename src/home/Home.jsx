import { useEffect, useMemo, useState } from 'react';
import Day from '../shared/Day';
import Corridor3D from './Corridor3D';
import MusicToggle from './MusicToggle';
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
  let ending = 'take';
  let relics = 0;
  let endings = [];
  try {
    address = sessionStorage.getItem('room404-woke') || '';
    sessionStorage.removeItem('room404-woke');
    key = localStorage.getItem('room404-key') === '404';
    visits = Number(localStorage.getItem('room404-visits')) || 0;
    ending = localStorage.getItem('room404-ending') || 'take';
    relics = Number(localStorage.getItem('room404-relics')) || 0;
    endings = JSON.parse(localStorage.getItem('room404-endings') || '[]');
  } catch { /* storage blocked: the page works without it */ }
  if (woke) history.replaceState(null, '', '/'); // keep the address bar clean
  return { woke, address: woke ? address : '', key, visits, ending, relics, endings };
}

// The three ways out of Room 404. Locked ones say how to find them.
const ENDINGS = [
  { id: 'woke', name: 'Good morning', how: 'Take the key at the front desk.', done: 'You took the key and woke up.' },
  { id: 'stayed', name: 'On air', how: 'At the front desk, choose to stay.', done: 'You stayed on the radio, 40.4.' },
  { id: 'confession', name: 'The confession', how: 'Find all three things the hotel left behind (they glint), then reach the desk.', done: 'You heard who the porter really is.' },
];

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
  const { woke, address, key, visits, ending, relics, endings } = useMemo(readWake, []);
  const getLost = () => location.assign(LOST[Math.floor(Math.random() * LOST.length)]);
  const [notes, setNotes] = useState([]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    listNotes(12).then((r) => setNotes(r.notes)).catch(() => {});
  }, []);

  const stayed = woke && ending === 'stay';
  const title = stayed ? 'Good evening, porter.' : woke ? 'Good morning. You were dreaming.' : 'Every missing page on this site is the same dream.';
  // The epilogue depends on how the dream ended and what you found down there.
  const epilogue = !woke ? '' : stayed
    ? (relics === 3 ? 'You know whose logbook you are writing in now. He checked out the night you stayed.' : 'Somewhere below, a guest who checked in at 23:47 has finally checked out. Nobody told you his name.')
    : (relics === 3 ? 'The radio on your nightstand is only static now. You read his logbook: a guest who checked in at 23:47 has finally checked out.'
      : relics > 0 ? `The radio on your nightstand is only static now. You kept ${relics} of the 3 things the hotel left behind; the rest are still down there.`
        : 'The radio on your nightstand is only static now. The hotel left 3 things behind for you. You did not stop to look.');
  // Real notes only (never invented ones), repeated until the strip is full.
  const strip = notes.length ? Array.from({ length: Math.max(6, notes.length) }, (_, i) => notes[i % notes.length]) : [];

  return (
    <Day here="/">
      {woke && <div className="lids" aria-hidden="true" />}
      <section className={`morning ${woke ? 'morning--woke' : ''}`}>
        {/* The fourth floor in 3D. Room 404 is at the end, ajar. */}
        <Corridor3D woke={woke} />
        <MusicToggle />
        <div className="morning__text">
          <Rising text={title} />
          {stayed ? (
            <p className="morning__lead">You stayed on in Room 404{address ? <>, the night you looked for <strong>{address}</strong></> : ''}. Every missing page on this site now crackles on your radio, 40.4.</p>
          ) : woke && address ? (
            <p className="morning__lead">You were looking for <strong>{address}</strong>. It still doesn’t exist, but you found your way out{key ? ', and you kept the key' : ''}.</p>
          ) : (
            <p className="morning__lead">Type an address that doesn’t exist and you wake up in a pitch-black hotel with a torch, a night porter on the radio, and something at the far end that only moves when your light is off it.</p>
          )}
          {epilogue && <p className="morning__epilogue">{epilogue}</p>}
          <p className="morning__fact">It’s still a real 404: the browser gets status 404 Not Found, and the way home stays on screen the whole time.</p>
          <div className="morning__actions">
            <button type="button" className="btn btn--solid" onClick={getLost}>Get lost on purpose</button>
            <a className="btn" href="/register/">Read the guest register</a>
          </div>
          {visits > 0 && !woke && <p className="morning__key">You have been to Room 404 {visits === 1 ? 'once' : `${visits} times`}. It remembers.</p>}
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

      <section className="endings" aria-labelledby="endings-title">
        <h2 id="endings-title">Endings found: {ENDINGS.filter((e) => endings.includes(e.id)).length} of 3</h2>
        <ul>
          {ENDINGS.map((e) => {
            const got = endings.includes(e.id);
            return (
              <li key={e.id} className={got ? 'is-found' : ''}>
                <h3>{got ? e.name : 'Locked'}</h3>
                <p>{got ? e.done : e.how}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title">How to wake up from Room 404</h2>
        <ol>
          <li><h3>Lights out</h3><p>Your cursor, or your finger, is the only light. The letters of the address you typed are hidden in the dark, along with notes other guests left on the walls.</p></li>
          <li><h3>Low battery</h3><p>Your torch starts to die. Find spare batteries while something walks toward you, but only while your light is off it.</p></li>
          <li><h3>Checkout</h3><p>Down in the lobby, walk to the front desk with your light on him. The night porter on the radio tells you why he never stops following guests.</p></li>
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
