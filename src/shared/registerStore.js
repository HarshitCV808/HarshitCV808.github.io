// The guest register: short notes for the next lost guest, built only from fixed word
// pairs (stored as two small numbers), so nobody can post anything unkind.
// Shared through Supabase when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set at
// build time; until then notes stay in this browser, and the page says so. If the shared
// register can't be reached (offline, or a paused free project), notes fall back to this
// browser too, so the guestbook never breaks the page.
export const STARTS = ['Count', "Don't trust", 'Look for', 'Knock on', 'Walk past', 'Read', 'Follow', 'Ignore', 'Pull', 'Wait by', 'Remember', 'Be kind to'];
export const THINGS = ['the third door', 'the green sign', 'Room 405', 'the light cord', 'the plaques', 'the carpet', 'your own bed', 'the clock', 'the end of the hall', 'every door', 'the hum', 'the mirror'];

export const sentence = (n) => `${STARTS[n.a] ?? STARTS[0]} ${THINGS[n.b] ?? THINGS[0]}.`;

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const shared = Boolean(URL_ && KEY);
const LOCAL = 'room404-notes';

// New publishable keys (sb_publishable_...) go only in `apikey`; legacy anon JWTs also go in Authorization.
const headers = () => ({ apikey: KEY, ...(KEY?.startsWith('eyJ') ? { Authorization: `Bearer ${KEY}` } : {}), 'Content-Type': 'application/json' });
const soon = () => (AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined);

function readLocal() {
  try { return JSON.parse(localStorage.getItem(LOCAL)) || []; } catch { return []; }
}

function saveLocal(note) {
  const saved = { ...note, id: Date.now(), created_at: new Date().toISOString(), local: true };
  try { localStorage.setItem(LOCAL, JSON.stringify([saved, ...readLocal()].slice(0, 50))); } catch { /* private mode: keep it for this visit */ }
  return saved;
}

// { notes, local }: local is true when these came from this browser instead of the shared register.
export async function listNotes(limit = 30) {
  if (!shared) return { notes: readLocal().slice(0, limit), local: true };
  try {
    const res = await fetch(`${URL_}/rest/v1/notes?select=id,created_at,a,b,room&order=created_at.desc&limit=${limit}`, { headers: headers(), signal: soon() });
    if (!res.ok) throw new Error(`register ${res.status}`);
    // Notes kept in this browser during an outage still show next to the shared ones, newest first.
    const all = [...readLocal(), ...(await res.json())].sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)));
    return { notes: all.slice(0, limit), local: false };
  } catch {
    return { notes: readLocal().slice(0, limit), local: true };
  }
}

export async function addNote({ a, b, room }) {
  const note = { a, b, room };
  if (!(Number.isInteger(a) && a >= 0 && a < STARTS.length && Number.isInteger(b) && b >= 0 && b < THINGS.length && Number.isInteger(room) && room >= 400 && room <= 499)) throw new Error('bad note');
  if (!shared) return saveLocal(note);
  try {
    const res = await fetch(`${URL_}/rest/v1/notes`, { method: 'POST', headers: { ...headers(), Prefer: 'return=representation' }, body: JSON.stringify(note), signal: soon() });
    if (!res.ok) throw new Error(`register ${res.status}`);
    return (await res.json())[0];
  } catch {
    return saveLocal(note); // the shared register is unreachable: keep the note here rather than lose it
  }
}
