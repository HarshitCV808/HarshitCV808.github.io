import { useMemo } from 'react';
import Day from '../shared/Day';
import './home.css';

// Addresses that don't exist, for getting lost on purpose: shallow, nested, and a typo.
const LOST = ['/ghost', '/deep/lost/page', '/where/did/i/park', '/regsiter', '/the-third-door'];

function readWake() {
  const params = new URLSearchParams(location.search);
  const woke = params.get('woke') === '1';
  let address = '';
  let key = false;
  try {
    address = sessionStorage.getItem('room404-woke') || '';
    sessionStorage.removeItem('room404-woke');
    key = localStorage.getItem('room404-key') === '405';
  } catch { /* storage blocked: the page works without it */ }
  if (woke) history.replaceState(null, '', '/'); // keep the address bar clean
  return { woke, address: woke ? address : '', key };
}

export default function Home() {
  const { woke, address, key } = useMemo(readWake, []);
  const getLost = () => location.assign(LOST[Math.floor(Math.random() * LOST.length)]);

  return (
    <Day here="/">
      {woke && <div className="lids" aria-hidden="true" />}
      <section className={`morning ${woke ? 'morning--woke' : ''}`}>
        <div className="morning__text">
          <h1>{woke ? 'Good morning. You were dreaming.' : 'Every missing page on this site is the same dream.'}</h1>
          {woke && address ? (
            <p className="morning__lead">You were looking for <strong>{address}</strong>. That page still doesn’t exist, but you found your way out.</p>
          ) : (
            <p className="morning__lead">Type an address that doesn’t exist and you won’t get an error screen. You’ll wake up in a pitch-black hotel corridor with a torch, the letters of the address you typed hidden in the dark, and something at the far end that only moves when your light is off it.</p>
          )}
          <p className="morning__fact">It’s still a real 404: the browser gets status 404 Not Found, and the way home stays on screen the whole time.</p>
          <div className="morning__actions">
            <button type="button" className="btn btn--solid" onClick={getLost}>Get lost on purpose</button>
            <a className="btn" href="/register/">Read the guest register</a>
          </div>
          {key && <p className="morning__key">You kept the key to Room 405.</p>}
        </div>
        <img className="morning__photo" src="/img/morning.webp" width="1600" height="1067"
          alt="A rumpled white bed in a sunlit bedroom, morning light falling across the sheets." fetchpriority="high" />
      </section>

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title">How to wake up from Room 404</h2>
        <ol>
          <li><h3>Shine your torch</h3><p>Your cursor, or your finger, is the only light. The letters of the address you typed are hidden in the dark.</p></li>
          <li><h3>Keep it in the light</h3><p>Something walks toward you down the corridor, but only while your light is off it. Find the letters before it reaches you.</p></li>
          <li><h3>Pull the light cord</h3><p>Spell the address and the lights come up. Pull the cord: you fall, an alarm rings far away, and you wake up here.</p></li>
        </ol>
        <div className="steps__try">
          <h3>Addresses to get lost at</h3>
          <ul>
            {LOST.slice(0, 4).map((p) => <li key={p}><a href={p}>{p}</a></li>)}
          </ul>
          <p>The last one is a typo on purpose: when you wake, the corridor tells you the page you meant.</p>
        </div>
      </section>
    </Day>
  );
}
