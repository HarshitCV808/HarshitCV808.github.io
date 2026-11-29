// What the visitor typed decides the nightmare: a stable seed for the room, and a guess
// at the real page they meant. Pure functions, so they run in tests and in the browser.

// Real pages of the site, with words people might type when looking for them.
export const ROUTES = [
  { path: '/', title: 'Home', words: ['home', 'index', 'main', 'start', 'wake', 'morning', 'bed', 'room'] },
  { path: '/register/', title: 'Guest register', words: ['register', 'guestbook', 'guest', 'book', 'notes', 'sign', 'dreams', 'dream', 'journal', 'diary', 'nightmares', 'log'] },
  { path: '/about/', title: 'About', words: ['about', 'credits', 'how', 'made', 'team', 'contact', 'readme', 'info'] },
];

// The path segments the visitor typed, cleaned up: "/Deep//lost/page.html?x" -> ["deep", "lost", "page"].
export function segments(pathname) {
  let p = pathname;
  try { p = decodeURIComponent(pathname); } catch { /* a broken % escape stays as typed */ }
  return p.split(/[?#]/)[0].toLowerCase().split('/')
    .map((s) => s.replace(/\.(html?|php|aspx?)$/, '').trim())
    .filter(Boolean);
}

function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length];
}

// 0..1: how alike two words are (1 = same).
const likeness = (a, b) => 1 - distance(a, b) / Math.max(a.length, b.length, 1);

// Best guess at the page the visitor meant, or null when nothing is close enough to suggest.
export function guess(pathname) {
  const segs = segments(pathname);
  let best = null;
  for (const route of ROUTES) {
    for (const seg of segs) {
      for (const word of route.words) {
        // A typed segment containing a whole word ("dream-journal") is a strong hint; short words
        // ("log", "how") only count as near-spellings, so "/show" doesn't point at About.
        const contains = (word.length > 3 && seg.includes(word)) || (seg.length > 3 && word.includes(seg));
        const score = contains ? 0.9 : likeness(seg, word);
        if (!best || score > best.score) best = { ...route, score, typed: seg, word };
      }
    }
  }
  return best && best.score >= 0.6 ? best : null;
}

// Stable 32-bit seed from the path, so the same wrong address always dreams the same room.
export function seedOf(pathname) {
  let h = 0x811c9dc5;
  for (const ch of segments(pathname).join('/') || '/') {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

// Small seeded random generator (mulberry32): rand() -> 0..1.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The address as the visitor typed it, trimmed for display ("/deep/lost/page").
export function shown(pathname, max = 40) {
  const s = '/' + segments(pathname).join('/');
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}

// The letters hidden in the dark: the address the visitor typed (a-z, 0-9), 4 to 8 of them.
// "/ghost" -> g h o s t; "/deep/lost/page" -> d e e p l o s t; nothing usable -> "nowhere".
export function huntLetters(pathname) {
  let chars = segments(pathname).join('').normalize('NFD').replace(/[^a-z0-9]/g, '');
  if (!chars) chars = 'nowhere';
  chars = chars.slice(0, 8);
  while (chars.length < 4) chars += '404'[chars.length % 3];
  return [...chars];
}
