import { useEffect, useId, useState } from 'react';
import { STARTS, THINGS, sentence, listNotes, addNote, shared } from './registerStore';
import './notes.css';

const when = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

// Composer plus the latest notes. `compact` is the version slipped under a door on the 404.
export default function Notes({ room = 404, compact = false, limit = compact ? 3 : 30 }) {
  const id = useId();
  const [notes, setNotes] = useState(null);
  const [local, setLocal] = useState(!shared);
  const [error, setError] = useState('');
  const [a, setA] = useState(6);
  const [b, setB] = useState(1);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed

  useEffect(() => {
    let live = true;
    listNotes(limit)
      .then((r) => { if (live) { setNotes(r.notes); setLocal(r.local); } })
      .catch(() => live && (setNotes([]), setError('The register would not open. Reload to try again.')));
    return () => { live = false; };
  }, [limit]);

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const saved = await addNote({ a, b, room });
      setNotes((n) => [saved, ...(n || [])].slice(0, limit));
      if (saved.local) setLocal(true);
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <div className={`notes ${compact ? 'notes--compact' : ''}`}>
      <form className="notes__form" onSubmit={submit} aria-describedby={`${id}-how`}>
        <p id={`${id}-how`} className="notes__how">
          Leave a note for the next lost guest. You choose the words from two lists, so every note stays kind.
        </p>
        <div className="notes__pickers">
          <label>
            <span>First word</span>
            <select value={a} onChange={(e) => { setA(Number(e.target.value)); setStatus('idle'); }}>
              {STARTS.map((s, i) => <option key={s} value={i}>{s}</option>)}
            </select>
          </label>
          <label>
            <span>Then</span>
            <select value={b} onChange={(e) => { setB(Number(e.target.value)); setStatus('idle'); }}>
              {THINGS.map((s, i) => <option key={s} value={i}>{s}</option>)}
            </select>
          </label>
        </div>
        <p className="notes__preview" aria-hidden="true">“{sentence({ a, b })}”</p>
        <button className="btn btn--solid" type="submit" disabled={status === 'sending' || status === 'sent'}>
          {status === 'sending' ? 'Slipping it under the door…' : status === 'sent' ? 'Note left' : 'Slip the note under the door'}
        </button>
        <p className="notes__status" role="status">
          {status === 'sent' && (local ? 'Your note is under the door, kept in this browser.' : 'Your note is under the door. The next lost guest will find it.')}
          {status === 'failed' && 'The note did not go through. Check your connection and try again.'}
        </p>
        {local && <p className="notes__local">{shared ? 'The shared register can’t be reached right now, so notes are kept in this browser.' : 'Notes are kept in this browser until the shared register is connected.'}</p>}
      </form>

      <section className="notes__list" aria-label="Notes from other lost guests">
        {error && <p role="alert">{error}</p>}
        {notes === null && !error && <p className="notes__empty">Reading the register…</p>}
        {notes?.length === 0 && !error && <p className="notes__empty">No notes under this door yet. Leave the first one.</p>}
        {notes?.length > 0 && (
          <ol>
            {notes.map((n) => (
              <li key={n.id}>
                <q>{sentence(n)}</q>
                <span className="notes__meta">A guest from Room {n.room || 404}{n.created_at ? `, ${when(n.created_at)}` : ''}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
