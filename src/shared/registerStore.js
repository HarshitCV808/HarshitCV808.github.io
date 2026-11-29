// The guest register: short notes for the next lost guest, built only from fixed word
// pairs (stored as two small numbers), so nobody can post anything unkind.
// Shared through Supabase when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set at
// build time; until then notes stay in this browser, and the page says so.
export const STARTS = ['Count', "Don't trust", 'Look for', 'Knock on', 'Walk past', 'Read', 'Follow', 'Ignore', 'Pull', 'Wait by', 'Remember', 'Be kind to'];
export const THINGS = ['the third door', 'the green sign', 'Room 405', 'the light cord', 'the plaques', 'the carpet', 'your own bed', 'the clock', 'the end of the hall', 'every door', 'the hum', 'the mirror'];

export const sentence = (n) => `${STARTS[n.a] ?? STARTS[0]} ${THINGS[n.b] ?? THINGS[0]}.`;

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const shared = Boolean(URL_ && KEY);
const LOCAL = 'room404-notes';

const headers = () => ({ apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' });

function readLocal() {
  try { return JSON.parse(localStorage.getItem(LOCAL)) || []; } catch { return []; }
}

export async function listNotes(limit = 30) {
  if (!shared) return readLocal().slice(0, limit);
  const res = await fetch(`${URL_}/rest/v1/notes?select=id,created_at,a,b,room&order=created_at.desc&limit=${limit}`, { headers: headers() });
  if (!res.ok) throw new Error(`register ${res.status}`);
  return res.json();
}

export async function addNote({ a, b, room }) {
  const note = { a, b, room };
  if (!(Number.isInteger(a) && a >= 0 && a < STARTS.length && Number.isInteger(b) && b >= 0 && b < THINGS.length)) throw new Error('bad note');
  if (!shared) {
    const saved = { ...note, id: Date.now(), created_at: new Date().toISOString() };
    try { localStorage.setItem(LOCAL, JSON.stringify([saved, ...readLocal()].slice(0, 50))); } catch { /* private mode: keep it for this visit */ }
    return saved;
  }
  const res = await fetch(`${URL_}/rest/v1/notes`, { method: 'POST', headers: { ...headers(), Prefer: 'return=representation' }, body: JSON.stringify(note) });
  if (!res.ok) throw new Error(`register ${res.status}`);
  return (await res.json())[0];
}
