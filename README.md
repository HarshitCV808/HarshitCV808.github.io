# Room 404

**Live:** https://harshitcv808.github.io/ · **Get lost:** https://harshitcv808.github.io/deep/lost/page

An entry for the haX.baby 404 Hackathon, **Haunted** world. Every address that doesn't exist on this site drops you into the same nightmare: a hotel corridor where every door is Room 404, and every door leads back to the corridor.

## The story

You followed a link to a page that isn't here, fell asleep looking for it, and woke up in a corridor. The corridor is built from the address you typed: the door plaques carry your words, and the same wrong address always dreams the same corridor.

1. **Doors that loop.** Open a door and you walk straight back into the same corridor, a little more wrong each time: mirrored, plaques scrambled, darker.
2. **A reality check.** After two loops the dream gives itself away. Read the plaque twice; in dreams, writing won't hold still.
3. **Waking up.** Once you know you're dreaming, a light cord drops from the ceiling. Pull it: an alarm rings far away, the words crumble, you fall, your eyes close, and you wake up on the home page, which opens its eyes onto a sunlit bed.

Move your cursor (or drag a finger) across the corridor and it burns through the dream: under it is your own bed, in the dark. You were asleep the whole time.

The way out never hides. The plain explanation, **Wake up at home**, **Go back** (when there is history to go back to) and the green **Exit** sign are on screen from the first frame, with or without JavaScript.

### Things to find
- **It knows the way back.** Mistype a real page (`/regsiter`, `/abuot`) and the door at the end of the corridor becomes a real door to the page you meant.
- **Guest register.** Slip a note under the door for the next lost guest. Notes are built from two fixed word lists, so they can only ever be kind.
- **Sound, with a mute.** A corridor hum, door thuds, ticking letters and a distant alarm, all synthesised in the browser. Off until you turn it on.
- **Works offline.** A service worker caches every page; offline, any unknown address still gets the nightmare.
- **A secret or two.** Keep walking and a door that isn't on any floor plan appears. Or type a certain four-letter word anywhere.

## A real HTTP 404

The site is a **multi-page** Vite build, not a single-page app. `404.html` is its own page, and GitHub Pages serves it for every path without a file, shallow or nested, with status `404 Not Found`. No redirects, no catch-all route.

```bash
curl -sI https://harshitcv808.github.io/ghost | head -1            # HTTP/2 404
curl -sI https://harshitcv808.github.io/deep/lost/page | head -1   # HTTP/2 404
curl -sI https://harshitcv808.github.io/ | head -1                 # HTTP/2 200
```

The service worker passes online responses through untouched, so the 404 status survives. Chrome logs `Failed to load resource: 404` for the document itself; that is the status the rules ask for, and every asset on the page returns 200.

## Run it locally

```bash
npm install
npm test            # page-guess and seed tests
npm run build       # builds dist/
npm run serve       # http://127.0.0.1:5190, serves dist/ like GitHub Pages (404.html with a real 404)
```

`npm run dev` works for editing; open `/404.html?lost=/any/address` to preview the nightmare for a given address.

### Guest register storage (optional)

Without settings, notes stay in the visitor's browser and the page says so. To share them, create a free Supabase project, run this in its SQL editor, and build with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the project's publishable key, or its legacy anon key) in `.env.local`. If the register can't be reached (offline, or a paused free project), notes fall back to the visitor's browser and the page says so:

```sql
create table notes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  a smallint not null check (a between 0 and 11),
  b smallint not null check (b between 0 and 11),
  room smallint not null check (room between 400 and 499)
);
alter table notes enable row level security;
create policy "anyone can read notes" on notes for select using (true);
create policy "anyone can leave a note" on notes for insert with check (true);
```

Notes are two small numbers, never free text, so the database can't hold anything unkind.

## How it's built

| Piece | Where |
|---|---|
| The nightmare | `404.html`, `src/lost/Nightmare.jsx`, `src/lost/nightmare.css` |
| What the address decides (seed, page guess) | `src/lost.js`, tested in `src/lost.test.mjs` |
| Sound (Web Audio, no files) | `src/lost/sound.js` |
| Light cord | `src/shared/PullCord.jsx` |
| Guest register | `src/shared/Notes.jsx`, `src/shared/registerStore.js` |
| Day pages | `index.html`, `register/`, `about/`, `src/home`, `src/shared/Day.jsx` |
| Offline | `public/sw.js` |
| React Bits components (adapted) | `src/rb/` |
| Deploy | `scripts/deploy.sh` (builds, pushes `dist/` to the `gh-pages` branch) |

Accessibility: WCAG AA contrast, every door, sign and the cord are real buttons or links, a skip link goes straight to the way out, focus rings everywhere, `prefers-reduced-motion` gets the same story without zooms, particles or the fall, and it works at 360px.

## Credits

- Photos (Unsplash License): [hotel corridor](https://unsplash.com/photos/hallway-of-building-LfqmND-hym8) by runnyrem, [dark bedroom](https://unsplash.com/photos/an-unmade-bed-in-a-dark-quiet-bedroom-Mb1cVr467w4) by Allen Y, [morning bed](https://unsplash.com/photos/rumpled-white-bed-in-sunlit-bedroom--Fe_er8ZTuU) by MChe Lee.
- [React Bits](https://reactbits.dev) by David Haz (MIT + Commons Clause): Dither Veil (changed to reveal a second photo and to mirror), Particle Text (exposed its burst), Galaxy.
- [Pull Cord](https://kokonutui.com/docs/buttons/pull-cord) from KokonutUI by Dorian Baffier (MIT), rewritten in plain CSS as a ceiling cord.
- Fonts: Bodoni Moda and Atkinson Hyperlegible Next (SIL Open Font License), self-hosted.
- Built with React 19 and Vite.

## AI disclosure

Built with **Claude Code** (Anthropic, Claude Opus 5.5) as a pair programmer. It researched the effect libraries and sites the team pointed it to, wrote and adapted the code, picked and credited the photos, and checked the 404 status, keyboard path and phone layouts in a browser. Its installed design skills shaped the work: **impeccable** (product brief, visual-direction roll, design contract, detector), **frontend-design** and **ui-ux-pro-max** (type, colour, accessibility rules), **tasteskill** (copy lint, page rules for the day pages), and **Emil Kowalski's skills** (motion timing, easing, press feedback). The concept (a world of nightmares), the escape sequence, the effects to use and every direction choice came from the team.
