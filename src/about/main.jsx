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
          this site drops you into the same nightmare: a pitch-black hotel corridor, a torch, and something at the far end
          that only moves while your light is off it.
        </p>

        <h2>The rules of the dream</h2>
        <ul>
          <li>The dream is built from the address you typed: its letters are hidden in the dark, and the same address always hides them in the same places.</li>
          <li>Your cursor or finger is the only light. Letters only exist inside it; click or tap one to pick it up.</li>
          <li>A figure walks toward you from the far end, but only while your light is off it. Each letter you find makes it a little quicker.</li>
          <li>If it reaches you, you jolt awake in the same corridor with your letters kept. There is one scare; Gentle mode removes it, and reduced motion always gets the gentle version.</li>
          <li>Spell the whole address and the lights come up. Pull the light cord, fall, and wake up on the home page. If the address looks like a typo of a real page, you are told which one you meant.</li>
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
          <li>With reduced motion on, the figure steps instead of walking, there is no scare, and waking up fades instead of falling.</li>
          <li>Keyboard players move the torch with the arrow keys and pick up letters with Enter. Play with the lights on turns it into a plain list of letter buttons, no dark and no figure.</li>
          <li>Guest-register notes are built from fixed word lists, so nobody can leave anything unkind.</li>
        </ul>

        <h2 id="credits">Credits</h2>
        <ul>
          <li>Photos from Unsplash: the figure by <a href="https://unsplash.com/photos/silhouette-of-a-person-against-a-white-background-GcovftkNWi8">PEAR</a>, hotel corridor by <a href="https://unsplash.com/photos/hallway-of-building-LfqmND-hym8">runnyrem</a>, dark bedroom by <a href="https://unsplash.com/photos/an-unmade-bed-in-a-dark-quiet-bedroom-Mb1cVr467w4">Allen Y</a>, morning bed by <a href="https://unsplash.com/photos/rumpled-white-bed-in-sunlit-bedroom--Fe_er8ZTuU">MChe Lee</a> (Unsplash License).</li>
          <li><a href="https://reactbits.dev">React Bits</a> by David Haz (MIT + Commons Clause): Dither Veil, Particle Text and Galaxy, adapted.</li>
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
