import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../shared/base.css';
import '../shared/ledger.css';
import './register.css';
import Day from '../shared/Day';
import { STARTS, THINGS, sentence, listNotes, addNote, shared } from '../shared/registerStore';
import { registerOffline } from '../shared/offline';

const PER_PAGE = 8;
const day = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

// The whole page is the hotel's guest book: sign it on the left, read every entry on the right.
function Register() {
  const [notes, setNotes] = useState(null);
  const [local, setLocal] = useState(!shared);
  const [page, setPage] = useState(0);
  const [a, setA] = useState(6);
  const [b, setB] = useState(1);
  const [room, setRoom] = useState(() => 400 + Math.floor(Math.random() * 100));
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed

  useEffect(() => {
    let live = true;
    listNotes(80).then((r) => { if (live) { setNotes(r.notes); setLocal(r.local); } }).catch(() => live && setNotes([]));
    return () => { live = false; };
  }, []);

  const sign = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const saved = await addNote({ a, b, room });
      setNotes((n) => [saved, ...(n || [])]);
      if (saved.local) setLocal(true);
      setPage(0);
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  };
  const changed = (set) => (e) => { set(Number(e.target.value)); setStatus('idle'); };

  const pages = Math.max(1, Math.ceil((notes?.length || 0) / PER_PAGE));
  const shown = (notes || []).slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const today = day(new Date().toISOString());

  return (
    <Day here="/register/">
      <section className="ledger ledger--full" aria-labelledby="book-title">
        <header className="book-head">
          <h1 id="book-title">The guest book</h1>
          <p>Everyone who gets lost in Room 404 can leave one line for the next guest. You choose the words from two lists, so every entry stays kind.</p>
        </header>

        <div className="ledger__book">
          <form className="ledger__page ledger__page--left sign" onSubmit={sign}>
            <h2>Sign the book</h2>
            <p className="sign__line">
              <label>
                <span className="sr-only">First words</span>
                <select value={a} onChange={changed(setA)}>{STARTS.map((s, i) => <option key={s} value={i}>{s}</option>)}</select>
              </label>{' '}
              <label>
                <span className="sr-only">Then</span>
                <select value={b} onChange={changed(setB)}>{THINGS.map((s, i) => <option key={s} value={i}>{s}</option>)}</select>
              </label>.
            </p>
            <label className="sign__room">
              <span>Your room</span>
              <select value={room} onChange={changed(setRoom)}>
                {Array.from({ length: 100 }, (_, i) => 400 + i).map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
            <div className="sign__preview" aria-hidden="true">
              <span>{today}</span><span>{room}</span><span>{sentence({ a, b })}</span>
            </div>
            <button className="btn btn--solid" type="submit" disabled={status === 'sending' || status === 'sent'}>
              {status === 'sending' ? 'Signing…' : status === 'sent' ? 'Signed' : 'Sign the guest book'}
            </button>
            <p className="sign__status" role="status">
              {status === 'sent' && (local ? 'Signed. Your line is kept in this browser.' : 'Signed. The next lost guest will read it.')}
              {status === 'failed' && 'That did not go through. Check your connection and try again.'}
            </p>
            {local && <p className="sign__local">{shared ? 'The shared guest book can’t be reached right now, so entries are kept in this browser.' : 'Entries are kept in this browser until the shared guest book is connected.'}</p>}
          </form>

          <div className="ledger__page ledger__page--right" aria-live="polite">
            {notes === null && <p className="ledger__empty">Opening the book…</p>}
            {notes?.length === 0 && <p className="ledger__empty">No one has signed it yet. Be the first.</p>}
            {shown.length > 0 && (
              <table className="ledger__table">
                <caption className="sr-only">Guest book entries, newest first, page {page + 1} of {pages}</caption>
                <thead><tr><th scope="col">Date</th><th scope="col">Room</th><th scope="col">Remarks</th></tr></thead>
                <tbody>
                  {shown.map((n) => <tr key={n.id}><td>{day(n.created_at)}</td><td>{n.room}</td><td>{sentence(n)}</td></tr>)}
                </tbody>
              </table>
            )}
            {pages > 1 && (
              <nav className="ledger__turns" aria-label="Guest book pages">
                <button type="button" className="ledger__turn" onClick={() => setPage((p) => p - 1)} disabled={page === 0}>Newer</button>
                <span>Page {page + 1} of {pages}</span>
                <button type="button" className="ledger__turn" onClick={() => setPage((p) => p + 1)} disabled={page >= pages - 1}>Older</button>
              </nav>
            )}
          </div>
          <span className="ledger__ribbon" aria-hidden="true" />
        </div>
      </section>
    </Day>
  );
}

createRoot(document.getElementById('root')).render(<Register />);
registerOffline();
