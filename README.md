# Room 404

**Live:** https://harshitcv808.github.io/ · **Get lost:** https://harshitcv808.github.io/ghost

An entry for the haX.baby 404 Hackathon, **Haunted** world. Every address that doesn't exist on this site drops you into the same nightmare: a pitch-black hotel corridor, a torch, and something at the far end that only moves while your light is off it.

## The story

You followed a link to a page that isn't here, fell asleep looking for it, and woke up in a dark corridor. The dream is built from the address you typed: its letters are hidden in the dark, and the same wrong address always hides them in the same places.

1. **Shine your torch.** Your cursor (or your finger) is the only light. The letters exist only inside it; click or tap one to pick it up.
2. **Keep it in the light.** A figure walks toward you down the corridor, but only while your light is off it. Search the walls and it creeps closer; turn the light on it and it freezes. Each letter you find makes it a little quicker, and the edges of your vision redden as it nears.
3. **If it reaches you,** it lunges once and you jolt awake in the same corridor, letters kept, the figure back at the far end. Gentle mode (and reduced motion, always) removes the scare.
4. **Spell the address** and the lights come up. Pull the light cord that drops from the ceiling: an alarm rings far away, the words crumble, you fall, your eyes close, and you wake on the home page, which opens its eyes onto a sunlit bed.

The way out never hides. The plain explanation, **Wake up at home**, **Go back** and the green **Exit** sign are on screen from the first frame, with or without JavaScript, and during the hunt the goal panel keeps them in the same place.

### Things to find
- **It knows the way back.** Mistype a real page (`/regsiter`, `/abuot`) and the start and end screens tell you the page you meant, with a link.
- **Guest register.** Slip a note under the door for the next lost guest (shared through Supabase). Notes are built from two fixed word lists, so they can only ever be kind.
- **Sound, by choice.** Start with sound or start silently: a corridor hum, footsteps that quicken as it nears, a held breath when your light lands on it, a sting when it catches you, a distant alarm. All synthesised in the browser, with a visible switch.
- **Works offline.** A service worker caches every page; offline, any unknown address still gets the nightmare.
- **A secret.** Type a certain four-letter word during the hunt.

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

Accessibility: WCAG AA contrast; arrow keys move the torch and Enter picks up letters; **Play with the lights on** turns the hunt into a list of letter buttons with no dark and no figure; a skip link goes straight to the way out; focus rings everywhere; `prefers-reduced-motion` gets a stepping figure, no scare and fades instead of the fall; works at 360px.

## Credits

- Photos (Unsplash License): [the figure](https://unsplash.com/photos/silhouette-of-a-person-against-a-white-background-GcovftkNWi8) by PEAR (matted to a silhouette), [hotel corridor](https://unsplash.com/photos/hallway-of-building-LfqmND-hym8) by runnyrem, [dark bedroom](https://unsplash.com/photos/an-unmade-bed-in-a-dark-quiet-bedroom-Mb1cVr467w4) by Allen Y, [morning bed](https://unsplash.com/photos/rumpled-white-bed-in-sunlit-bedroom--Fe_er8ZTuU) by MChe Lee.
- [React Bits](https://reactbits.dev) by David Haz (MIT + Commons Clause): Dither Veil (changed to reveal a second photo, to mirror, and to take keyboard torch moves), Particle Text (exposed its burst), Galaxy.
- [Pull Cord](https://kokonutui.com/docs/buttons/pull-cord) from KokonutUI by Dorian Baffier (MIT), rewritten in plain CSS as a ceiling cord.
- Fonts: Bodoni Moda and Atkinson Hyperlegible Next (SIL Open Font License), self-hosted.
- Built with React 19 and Vite.

## AI disclosure

Built with **Claude Code** (Anthropic, Claude Opus 5.5) as a pair programmer. It researched the effect libraries and sites the team pointed it to, wrote and adapted the code, picked and credited the photos, and checked the 404 status, keyboard path and phone layouts in a browser. Its installed design skills shaped the work: **impeccable** (product brief, visual-direction roll, design contract, detector), **frontend-design** and **ui-ux-pro-max** (type, colour, accessibility rules), **tasteskill** (copy lint, page rules for the day pages), and **Emil Kowalski's skills** (motion timing, easing, press feedback). The concept (a world of nightmares), the switch to a hunt game, the effects to use, the scare policy and every direction choice came from the team.
