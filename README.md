# Room 404

**Live:** https://harshitcv808.github.io/ · **Get lost:** https://harshitcv808.github.io/ghost · **The story:** [STORY.md](STORY.md)

An entry for the haX.baby 404 Hackathon, **Haunted** world. Every address that doesn't exist on this site drops you into the same nightmare: **Room 404: The Last Broadcast**, a pitch-black hotel in three places you can look around (a corridor, a service stairwell, the lobby), a torch, a night porter on the radio, and something at the far end that only moves while your light is off it.

## How to play

Open any page that doesn't exist, for example **https://harshitcv808.github.io/ghost**. About four minutes, three floors.

**The goal of each floor**

| Floor | What you do |
|---|---|
| Before each floor | Tune the radio. Turn the knob until the green signal meter fills and his whisper comes through. Nothing marks the right frequency. |
| 1. The corridor | Find the letters of the address you typed. They only show inside your torchlight, and each one glows faintly every 10 seconds. |
| 2. The stairwell | Your torch is dying. Find the three spare batteries; they blink green in the dark. |
| 3. The lobby | Run the maze of dark halls to the front desk (it glows at the far end). Then ring the bell on the desk and the gate opens. Choose: walk through it, or stay behind the desk. |

**The one rule:** the shadow only moves while your light is off him. Keep him in your torch and he freezes. If he reaches you, there's a short scare and you're straight back in (tick **Gentle mode** on the start screen for no scares).

**Controls**

| | Laptop | Phone |
|---|---|---|
| Torch | Move the mouse (or the arrow keys) | Touch and drag one finger |
| Pick something up | Click it while it's in your light (or Enter) | Tap it while it's in your light |
| Look left and right | Push the cursor to the screen edge, or A / D | Drag with two fingers |
| Step forward and back | W / S | Pinch with two fingers |
| Tune the radio | Drag round the knob, scroll, arrow keys, or − and + | Drag round the knob, or − and + |
| Run the maze | Arrow keys or W A S D | Touch and drag anywhere (a joystick appears under your finger) |
| Retune when the signal drifts | The radio's ◂ ▸ buttons, or [ and ] | The radio's ◂ ▸ buttons |
| Hide a panel | Hide on the goal panel or the radio | Same |

A green arrow at the edge of the screen means something you still need is that way. **Exit** (top left), **Wake up at home** and **Go back** leave the game at any moment. Sound is off until you choose **Start with sound** or the speaker button.

**Things to find:** three story objects (one per floor, they glint amber; find all three and the porter tells you who he really is), three missing posters pinned to the walls, the guest book notes scrawled on the corridor walls, and one secret word.

## For judges

| Check | How |
|---|---|
| Real 404, shallow | `curl -sI https://harshitcv808.github.io/ghost` → `HTTP/2 404` |
| Real 404, nested | `curl -sI https://harshitcv808.github.io/deep/lost/page` → `HTTP/2 404` |
| Real pages | `/`, `/register/`, `/about/` → 200 |
| Way home from a fresh tab | "Wake up at home", "Go back" (falls back to `/` with no history) and the green EXIT sign, on screen from the first frame |
| Without JavaScript | the 404 HTML explains the miss, links home, and describes the game |
| Typo guess | `/regsiter` → "Were you looking for the Guest register?" |
| Keyboard | arrows move the torch, Enter picks up, A/D look, W/S step, Tab reaches every control |
| Phones | a layout of their own: one finger is the torch, two fingers drag to look around and pinch to step, a small direction pad as a fallback, the goal folds into a bar |
| Three languages | the way home in English, हिंदी and Español (picked from the browser language, switchable on the start screen, and in the no-JS 404) |
| Agents | [`/llms.txt`](https://harshitcv808.github.io/llms.txt) summarises all of this |
| Lighthouse (mobile / desktop) | Home 99 / 100 performance, 100 accessibility, 100 best practices, 100 SEO. Register and About 98–100 across the board. The 404 page: 95 / 100 performance, 100 accessibility, zero layout shift (audit it at `/404.html?lost=/ghost`, because Lighthouse refuses to audit a page that returns 404; its SEO reads 60 only because a 404 page is marked noindex on purpose) |

### Where each judging criterion lives

| Criterion | What to look at |
|---|---|
| Weirdness & originality (30) | A 404 that is a haunted hotel you tune into on a radio dial; a figure that only moves when your light is off it; a porter who is also the thing following you; three places; two endings plus a secret confession; it changes on your second and third visit |
| Helpfulness while lost (20) | Real 404 status; the missing address explained in plain words (in three languages); Wake up at home, Go back and the EXIT sign on screen from the first frame; a guess at the page you meant (`/regsiter`) |
| Craft & code quality (20) | Multi-page Vite build with no catch-all; tests (`npm test`); no console errors; works at 360px and on laptops; this README |
| Delight & interaction (15) | Tuning the dial to 40.4, the torch, the spoken porter on a live radio effect, the hyperspace tunnel, ringing the reception bell, the gate opening onto morning, embers, the 3D corridor home page, the light cord |
| Accessibility & performance (15) | Keyboard play end to end, gentle mode, reduced motion, screen-reader status lines, sound off until chosen, offline, heavy parts (three.js, voice, music) loaded only when needed |

### The demo video

A 75-second play-through (recorded from the site with its music under it) is linked from our haX.baby submission: home page, a real 404, tuning the radio, all three floors including the maze, the bell and the gate, and waking up.

## The story

You followed a link to a page that isn't here, fell asleep looking for it, and woke up in a dark hotel corridor. Before each place you find **his** frequency on an old radio: turn the brass knob (drag round it with a finger or mouse, scroll, use the arrow keys, or step with − and +). Nothing marks his station: the signal meter fills and his whisper rises out of the static as you get close (it moves every chapter; in the lobby it is 40.4, the porter's own station). Once it locks, he whispers one line about what comes next. Then a crackling voice comes on: the **night porter** of Room 404, the last voice still on air at 40.4 (the Haunted brief's "last transmission"). Each chapter opens on a title card where he speaks out loud when sound is on: every line is pre-recorded (`scripts/voice.mjs`, the macOS Daniel voice) and played back lower and slower through a live Web Audio radio chain (band filter, overdrive, tape warble, static, echo); his lines type out as you play and tell you who else is on this floor. Look around each place with the screen edges or A/D and step with W/S; on a phone, two fingers drag to look and pinch to step. Now and then the carrier drifts off 40.4: static creeps in and his words break up until you nudge the radio back (its ◂ ▸ buttons, or `[` and `]`). Each place hides one optional story object (a key card, a torn checkout slip, the porter's logbook).

1. **Lights out** (the fourth-floor corridor). The letters of the address you typed are hidden in the dark and only exist inside your torch (your cursor, your finger, or the arrow keys). A figure walks toward you down the corridor, but only while your light is off it: far away it walks, closer it lurches in stop-motion jumps whenever you look away, and in the light it freezes and trembles.
2. **Low battery** (the service stairwell). Your torch drains and flickers. Find three spare batteries; they blink faintly green in the dark. Once, it dies completely, and when it comes back he is much closer.
3. **Checkout** (the lobby). First the halls down to it: a top-down maze of dark corridors seen only by torchlight, with him hunting you along the shortest path (arrow keys or WASD; on a phone, drag anywhere for a joystick). If he catches you, a short scare and you are back at the last junction you passed. At the end of the maze is the lobby: he stands perfectly still behind the front desk, in front of a brass lift gate with morning on the other side. The reception bell is on the desk, somewhere in the dark (it glints if you take too long). Ring it: the lattice gate folds aside with a clatter and the light pours over the desk.
4. **The choice.** In front of the open gate he comes apart into embers, from the head down to the desk (a particle disintegration of the figure's own pixels). If you found all three story objects, the porter confesses: the man at the desk and the voice on the radio are the same guest. Then you choose: **walk through the gate** and wake up, or **stay behind the desk** and become the next night porter.
5. **Leave something behind.** Write a note on the wall for the next guest (earlier guests' notes are scrawled on the walls, readable only by torchlight; doors 401 to 403 carry other missing addresses). Pull the light cord and you rush back through a hyperspace tunnel to the home page, whose epilogue depends on your ending and how many story objects you found.

Between places you fall through the same tunnel. The home page is the fourth floor in real 3D (three.js): carpet, wallpaper, numbered doors, warm lamps in cold dark, dust in the light, one lamp failing, and Room 404 ajar at the end; "Walk to Room 404" carries you down the hall and through the tunnel into `/ghost`. Without WebGL it falls back to a CSS 3D door.

If he reaches you, there is one short scare (a lunge, a flash and a sting, under a second) and you are straight back in, letters kept. **Gentle mode** removes it; reduced motion always gets the gentle version. About four minutes end to end.

**It remembers you.** On a second and third visit the porter knows ("Back again? He remembers you too."), the letters hide in new places and he starts closer.

The way out never hides: the plain explanation, **Wake up at home**, **Go back** and the green **Exit** sign are on screen from the first frame, with or without JavaScript.

### Things to find
- **It knows the way back.** Mistype a real page (`/regsiter`, `/abuot`) and the start and end screens tell you the page you meant, with a link.
- **Guest register,** shared through Supabase. Notes are built from two fixed word lists, so they can only ever be kind; the newest also appear in the guest book on the home page.
- **Sound, by choice.** Start with sound or silently: the porter's recorded voice through a radio, music for each place, hum, static, footsteps that quicken, a held breath when your light lands on him, the bell, a distant alarm. Always behind a visible switch.
- **Lost in three languages.** The explanation and the way home in English, Hindi and Spanish, chosen from the browser language or the switch on the start screen; the no-JavaScript 404 has all three.
- **Works offline.** A service worker caches every page; offline, any unknown address still gets the nightmare.
- **Share your ending and beat your time.** The end screen shows how long you took and has a Share button (the phone's share sheet, or a copied link); the home page remembers your fastest checkout. Phones that support it buzz when he lunges and when the bell rings.
- **Missing posters.** Each place has a small "Missing" slip pinned to a wall, seen only by torchlight; open it for the faded sepia poster. The end screen counts how many you found.
- **A secret.** Type a certain four-letter word during the game.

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
| Sound, voice and music | `src/lost/sound.js`, `scripts/voice.mjs`, `public/voice/`, `public/music/` |
| Tuning dial, radio | `src/lost/Tuner.jsx`, `src/lost/Radio.jsx` |
| Three languages | `src/lost/lang.jsx`, `404.html` |
| Tunnel, embers, 3D home | `src/shared/Tunnel.jsx`, `src/lost/Dissolve.jsx`, `src/home/Corridor3D.jsx` |
| Light cord | `src/shared/PullCord.jsx` |
| Guest register | `src/shared/Notes.jsx`, `src/shared/registerStore.js` |
| Day pages | `index.html`, `register/`, `about/`, `src/home`, `src/shared/Day.jsx` |
| Offline | `public/sw.js` |
| React Bits components (adapted) | `src/rb/` |
| Deploy | `scripts/deploy.sh` (builds, pushes `dist/` to the `gh-pages` branch) |

Accessibility: WCAG AA contrast; arrow keys move the torch and Enter picks up letters; a skip link goes straight to the way out; focus rings everywhere; `prefers-reduced-motion` gets a stepping figure, no scare and fades instead of the fall; works at 360px.

## Credits

- Missing posters: photos of the team (Mufaddal, Anant and Harshit), used with their consent, cropped and given a faded sepia treatment.
- Porter voice: recorded with the macOS system voice Daniel via `say`, processed live in the browser.
- Music: home, ["Three O'Clock in the Morning"](https://commons.wikimedia.org/wiki/File:Three_O%27clock_In_The_Morning.ogg) by Paul Whiteman & His Orchestra (1922, Victor 18940; public domain in the US, recording copyright expired). In the game, all CC0 from OpenGameArt: corridor, [Abandoned Passages](https://opengameart.org/content/abandoned-passages-horror-ambience-loop) by congusbongus; stairwell, [A Lurking Evil](https://opengameart.org/content/a-lurking-evil-horror-ambience) by congusbongus; lobby, [Sadness](https://opengameart.org/content/sadness) by Kistol. Converted to AAC for every browser.
- Photos (Unsplash License): [the figure](https://unsplash.com/photos/silhouette-of-a-person-against-a-white-background-GcovftkNWi8) by PEAR (matted to a silhouette), [hotel corridor](https://unsplash.com/photos/hallway-of-building-LfqmND-hym8) by runnyrem, [dark bedroom](https://unsplash.com/photos/an-unmade-bed-in-a-dark-quiet-bedroom-Mb1cVr467w4) by Allen Y, [morning bed](https://unsplash.com/photos/rumpled-white-bed-in-sunlit-bedroom--Fe_er8ZTuU) by MChe Lee, [stairwell](https://unsplash.com/photos/a-dark-hallway-with-a-set-of-stairs-vXMiRnO5Hag) by moollyem, [hotel lobby](https://unsplash.com/photos/hotel-lobby-bar-with-chandelier-f1JeYZ4B_XI) by Adrien Olichon.
- [three.js](https://threejs.org) (MIT): the home page corridor.
- [React Bits](https://reactbits.dev) by David Haz (MIT + Commons Clause): Dither Veil (changed to reveal a second photo, to mirror, and to take keyboard torch moves), Particle Text (exposed its burst).
- [Pull Cord](https://kokonutui.com/docs/buttons/pull-cord) from KokonutUI by Dorian Baffier (MIT), rewritten in plain CSS as a ceiling cord.
- Fonts: IM Fell English and Atkinson Hyperlegible Next (SIL Open Font License), Special Elite (Apache License 2.0), self-hosted.
- Built with React 19 and Vite.

## AI disclosure

Built with **Claude Code** (Anthropic, Claude Opus 5.5) as a pair programmer. It researched the effect libraries and sites the team pointed it to, wrote and adapted the code, picked and credited the photos, and checked the 404 status, keyboard path and phone layouts in a browser. Its installed design skills shaped the work: **impeccable** (product brief, visual-direction roll, design contract, detector), **frontend-design** and **ui-ux-pro-max** (type, colour, accessibility rules), **tasteskill** (copy lint, page rules for the day pages), and **Emil Kowalski's skills** (motion timing, easing, press feedback). The concept (a world of nightmares), the switch to a hunt game, the maze, the effects to use, the scare policy and every direction choice came from the team.

Other tools: the porter's and the shadow's voices are text-to-speech, recorded with the macOS `say` command (system voice Daniel) and processed live in the browser. No image or music generators were used: photos and music are the credited stock and public-domain recordings above, and the missing posters are the team's own photos with a sepia filter applied in code.
