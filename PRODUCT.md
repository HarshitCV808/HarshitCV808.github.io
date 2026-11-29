# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite (user's choice, with React Bits components where they fit), built to static files and hosted on GitHub Pages from the public repo `HarshitCV808/HarshitCV808.github.io`, so the whole host `harshitcv808.github.io` is ours. The nightmare is its own `404.html` entry (never a single-page-app catch-all), so GitHub Pages serves it with a true HTTP 404 for any missing path, shallow or nested.

## Users

- **Hackathon judges (primary).** They open the live site, deliberately mistype two addresses (one shallow like `/ghost`, one nested like `/deep/lost/page`), check the document status in DevTools and with `curl -I`, try to leave from a fresh tab with no history, tab through with the keyboard, and look at 360px width with reduced motion on. They score weirdness (30), helpfulness while lost (20), craft (20), delight (15), accessibility and performance (15).
- **Any lost visitor.** Someone who followed a dead or mistyped link and needs to know what broke and how to get out, whether or not they play.

## Product Purpose

An entry for the haX.baby 404 Hackathon, Haunted world. A missing page becomes the "World of Nightmares": the visitor has drifted into a nightmare while looking for a page that does not exist. It must explain the miss in plain words, give one memorable thing to discover, and lead the visitor home. Success: both gates pass (real 404, visible way home), and a judge would screenshot it and remember it on a third visit.

## Positioning

The nightmare is built from the visitor's own broken address, so every wrong URL dreams a different nightmare, and the way out uses real dream logic: corridors and doors that loop back, a lucid-dream reality check (text that changes when you read it twice), then waking up into the real site.

## Operating Context

- Hackathon Haunted brief, "The Last Transmission": static, distance, one signal that still remembers the way back. Brief palette: #12090c blackout cabinet, #f1e6d6 station lettering, #ff5c61 recording ink, #9dff7a tuning phosphor. Use restraint, slow drift, tactile controls, legible contrast. Avoid cheap jumpscares, unmuted loud sound, unreadable black-on-black text.
- 24-hour sprint: kickoff 29 Nov 2026 17:17 IST, submissions close 30 Nov 2026 17:17 IST. All code and design are made inside that window.
- Inspiration the user supplied: nine reels on web effects and tools (liquid cursor reveal, particle disintegration, hyperspace media tunnel, dithered and halftone textures, "un-slop" rules, React Bits, Anime.js).

## Capabilities and Constraints

- True HTTP 404 for every missing path, top level and nested; a working home `/` and real assets returning 200.
- A visible Home and Back escape that works in a fresh tab with zero history, readable without playing.
- Escape sequence (user's choice, "mix"): doors that loop, then a reality check, then waking up.
- Effects the user asked for: cursor or finger reveal, particle crumble, falling tunnel, dithered dream texture.
- Side quests the user chose: guess the page the visitor meant from the broken address; ambient sound that starts silent with a visible mute; a guestbook note for the next lost visitor; works offline; a secret for the curious.
- Companion site built during the sprint: a small themed home plus two or three real pages that the doors and the wake-up lead to. Its name and concept are open.
- Open: the guestbook's shared storage (no database account exists yet); until one is connected it must not pretend other people's notes are real.

## Brand Commitments

- Tone: eerie but kind. Uncanny dream logic, never gore, never jumpscares, never mean to the visitor.
- The Haunted brief's palette and restraint are binding for the nightmare.

## Evidence on Hand

None. No testimonials, users, or statistics exist; none may be invented. Any sample guestbook entries must be clearly written by the site, not presented as real visitors.

## Product Principles

1. Lost, never locked out: the plain explanation and the way home are visible before, during, and without the play.
2. The broken address is the material: what the visitor typed shapes what they see.
3. Dream logic, played straight: every strange thing follows a rule a visitor can learn.
4. Quiet over loud: restraint, slow drift and silence until asked.
5. Made inside the sprint, honestly credited.

## Accessibility & Inclusion

WCAG AA contrast on all text; full keyboard path through every interaction with visible focus; screen-reader names and a text alternative for each visual beat; `prefers-reduced-motion` gets a calm, complete version (no tunnel, no particles, same story); 44px touch targets; works at 360px; loads fast on a slow connection.
