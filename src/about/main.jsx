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
          this site drops you into the same nightmare: a pitch-black hotel, a torch, and something at the far end
          that only moves while your light is off it.
        </p>

        <h2>The rules of the dream</h2>
        <ul>
          <li>The night porter of Room 404 is still on the radio at 40.4. His lines tell the story as you play (spoken aloud with sound on), in three chapters, each in its own place: a corridor, a service stairwell and the lobby. You can look around each one and step forward and back.</li>
          <li>Lights out: the letters of the address you typed are hidden in the dark and only show inside your torch (your cursor, a finger, or the arrow keys). A figure walks toward you, but only while your light is off it.</li>
          <li>Low battery: your torch drains and flickers; find spare batteries, which blink green in the dark. Once, it dies, and when it comes back he is much closer.</li>
          <li>Checkout: he stands still behind the front desk. Find the reception bell on the desk in the dark and ring it, and the brass lift gate behind him folds open onto morning. He was never chasing you: he comes apart into embers in front of the open gate. Then you choose: walk through it and wake up, or stay behind the desk as the next night porter.</li>
          <li>Before each place you tune the radio through the static to his frequency, and he whispers what comes next. During play the station drifts and you nudge it back.</li>
          <li>If he reaches you, there is one short scare and you are straight back in, letters kept. Gentle mode removes it; reduced motion always gets the gentle version.</li>
          <li>Each place hides one optional story object: a key card, a torn checkout slip, the porter's logbook. Find all three and the porter tells you who he really is.</li>
          <li>Earlier guests' notes are scrawled on the walls. At the end you can leave yours for the next guest, then pull the light cord to wake up.</li>
          <li>It remembers you: on a second or third visit the porter knows, the letters move and he starts closer.</li>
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
          <li>Photos from Unsplash: the figure by <a href="https://unsplash.com/photos/silhouette-of-a-person-against-a-white-background-GcovftkNWi8">PEAR</a>, hotel corridor by <a href="https://unsplash.com/photos/hallway-of-building-LfqmND-hym8">runnyrem</a>, dark bedroom by <a href="https://unsplash.com/photos/an-unmade-bed-in-a-dark-quiet-bedroom-Mb1cVr467w4">Allen Y</a>, morning bed by <a href="https://unsplash.com/photos/rumpled-white-bed-in-sunlit-bedroom--Fe_er8ZTuU">MChe Lee</a>, stairwell by <a href="https://unsplash.com/photos/a-dark-hallway-with-a-set-of-stairs-vXMiRnO5Hag">moollyem</a>, hotel lobby by <a href="https://unsplash.com/photos/hotel-lobby-bar-with-chandelier-f1JeYZ4B_XI">Adrien Olichon</a> (Unsplash License).</li>
          <li><a href="https://reactbits.dev">React Bits</a> by David Haz (MIT + Commons Clause): Dither Veil and Particle Text, adapted.</li>
          <li><a href="https://kokonutui.com/docs/buttons/pull-cord">Pull Cord</a> from KokonutUI by Dorian Baffier (MIT), rewritten in plain CSS.</li>
          <li>Fonts: IM Fell English (headings) and Atkinson Hyperlegible Next (text), SIL Open Font License; Special Elite (the porter's typewriter), Apache License 2.0. All self-hosted.</li>
          <li>Music: home, <a href="https://commons.wikimedia.org/wiki/File:Three_O%27clock_In_The_Morning.ogg">“Three O’Clock in the Morning”</a> by Paul Whiteman &amp; His Orchestra (1922, public domain in the US). Game, CC0 from OpenGameArt: <a href="https://opengameart.org/content/abandoned-passages-horror-ambience-loop">Abandoned Passages</a> and <a href="https://opengameart.org/content/a-lurking-evil-horror-ambience">A Lurking Evil</a> by congusbongus, <a href="https://opengameart.org/content/sadness">Sadness</a> by Kistol.</li>
          <li>Missing posters: photos of the team, Mufaddal, Anant and Harshit, used with their consent.</li>
          <li><a href="https://threejs.org">three.js</a> (MIT): the 3D hotel corridor on the home page and the 3D key.</li>
          <li>Built with React and Vite. Sound effects are synthesised in the browser. The porter's voice is the macOS system voice Daniel, recorded line by line and played through a live radio effect.</li>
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
