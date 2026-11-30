# haX.baby 404 Hackathon: submission text (copy into the dashboard)

**Live site:** https://harshitcv808.github.io/

**Broken URL (returns HTTP 404):** https://harshitcv808.github.io/ghost
(nested: https://harshitcv808.github.io/deep/lost/page)

**Repo:** https://github.com/HarshitCV808/HarshitCV808.github.io

**World:** Haunted ("The Last Transmission")

## Project story

Room 404 turns every missing page into the same dream. You followed a link to an address that was never written, fell asleep looking for it, and woke up in a pitch-black hotel. The lost destination is the page itself: its letters are hidden in the dark, and the only way out is to find them, keep your torch on the thing that follows you, and get down to the lobby.

Before each place you tune an old radio to his frequency, which no one marks for you; you find it by the signal meter and his whisper rising out of the static. A night porter on 40.4 talks you through the corridor, a service stairwell where your torch is dying, and a maze of halls down to the lobby, where the shadow stands still behind the front desk. Ring the bell and the gate opens onto morning. Then you choose: walk through it and wake up, or stay behind the desk as the next night porter. Find all three story objects and he tells you who he really is.

It is still a real, helpful 404. Missing addresses return HTTP 404 (no redirects), the missing address is explained in plain words in English, Hindi and Spanish, and Wake up at home, Go back and a green Exit sign are on screen from the first second. It works without JavaScript, offline, with the keyboard, with reduced motion and on phones (a design of their own: one finger is the torch, two fingers look around). Sound is off until you choose it.

All six side quests: the guest book of the lost (shared notes built from kind word lists), it guesses the page you meant (/regsiter), sound with a mute, offline, secrets, and three languages.

**How we built it:** React 19 and Vite as a multi-page site on GitHub Pages, so 404.html is a real page served with status 404. WebGL dithering (adapted from React Bits), a three.js corridor on the home page, Web Audio for the radio voice and sound, Supabase for the guest book. Built with Claude Code as a pair programmer; the concept and every direction call came from the team.

## AI tools and asset credits

- AI: Claude Code (Anthropic, Claude Opus 5.5) for research, code, testing and copy, with the design skills listed in the README. Text-to-speech: macOS `say` (voice Daniel) for the recorded lines. No image or music generators.
- Credits: see the README's Credits section and https://harshitcv808.github.io/about/ (Unsplash photos, public-domain and CC0 music, React Bits, KokonutUI, three.js, fonts, the team's own photos for the missing posters).
