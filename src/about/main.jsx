import { createRoot } from 'react-dom/client';
import '../shared/base.css';
import Day from '../shared/Day';
import { registerOffline } from '../shared/offline';

function About() {
  return (
    <Day here="/about/">
      <article className="prose">
        <h1>How Room 404 was made</h1>
        <p>
          Room 404 is an entry for the haX.baby 404 Hackathon, in the Haunted world. Any address that doesn’t exist on
          this site drops you into the same nightmare: a hotel corridor where every door is Room 404 and every door leads
          back to the corridor.
        </p>

        <h2>The rules of the dream</h2>
        <ul>
          <li>The corridor is built from the address you typed. Its door plaques carry your words, and the same address always dreams the same corridor.</li>
          <li>Every door loops back, and each time the corridor comes back a little more wrong.</li>
          <li>After two loops, a reality check: read the plaque twice. In dreams, writing changes when you look again.</li>
          <li>Once you know you’re dreaming, a light cord drops from the ceiling. Pull it, fall, and wake up on the home page.</li>
          <li>If the address looks like a typo of a real page, the door at the end of the corridor leads there.</li>
          <li>The exit sign and the Wake up at home button work at any moment, with or without playing.</li>
        </ul>

        <h2>A real 404</h2>
        <p>
          The site is a set of plain pages on GitHub Pages, not a single-page app. GitHub Pages serves <code>404.html</code> for
          any path that has no file, top-level or nested, with the true status <code>404 Not Found</code>. Nothing redirects,
          and no catch-all route turns a missing page into a 200. A small service worker keeps the pages cached so the
          nightmare still shows up offline; online, it passes every response through untouched.
        </p>

        <h2>Made for everyone who gets lost</h2>
        <ul>
          <li>Sound starts off and has a visible switch.</li>
          <li>With reduced motion on, the doors, the reality check and waking up all still work, without the zooms, particles or the fall.</li>
          <li>Every door, the exit sign and the cord are real buttons or links you can reach with the keyboard.</li>
          <li>Guest-register notes are built from fixed word lists, so nobody can leave anything unkind.</li>
        </ul>

        <h2 id="credits">Credits</h2>
        <ul>
          <li>Photos from Unsplash: hotel corridor by <a href="https://unsplash.com/photos/hallway-of-building-LfqmND-hym8">runnyrem</a>, dark bedroom by <a href="https://unsplash.com/photos/an-unmade-bed-in-a-dark-quiet-bedroom-Mb1cVr467w4">Allen Y</a>, morning bed by <a href="https://unsplash.com/photos/rumpled-white-bed-in-sunlit-bedroom--Fe_er8ZTuU">MChe Lee</a> (Unsplash License).</li>
          <li><a href="https://reactbits.dev">React Bits</a> by David Haz (MIT + Commons Clause): Dither Veil, Particle Text, Galaxy and Noise, adapted.</li>
          <li><a href="https://kokonutui.com/docs/buttons/pull-cord">Pull Cord</a> from KokonutUI by Dorian Baffier (MIT), rewritten in plain CSS.</li>
          <li>Fonts: Bodoni Moda and Atkinson Hyperlegible Next (SIL Open Font License), self-hosted.</li>
          <li>Built with React and Vite. Sounds are synthesised in the browser; there are no audio files.</li>
        </ul>

        <h2>AI disclosure</h2>
        <p>
          Built with Claude Code (Anthropic’s Claude Opus 5.5) as a pair programmer: it researched the effect libraries,
          wrote and adapted the code, picked and credited the photos, and checked the 404 status, keyboard path and phone
          layouts. Its design skills (impeccable, frontend-design, ui-ux-pro-max, tasteskill and Emil Kowalski’s motion
          skills) shaped the visual direction and animation timing. Ideas, choices and final review were human.
        </p>
      </article>
    </Day>
  );
}

createRoot(document.getElementById('root')).render(<About />);
registerOffline();
