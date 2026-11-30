// The Last Broadcast: everything the night porter says, by moment. One short line at a
// time, so it reads as a voice coming and going on 40.4, not as a wall of text.

export const PORTER = 'Night porter, 40.4';

// Where each chapter happens. vanish = the far point he walks from; floor = where his feet
// stand at the far point; bright = how dark the dithered room is.
export const LOCATIONS = {
  1: { title: 'Lights out', place: 'The fourth-floor corridor', src: '/img/corridor.webp', vanish: { x: 0.51, y: 0.47 }, floor: 0.53, bright: -0.2 },
  2: { title: 'Low battery', place: 'The service stairwell, going down', src: '/img/stairwell.webp', vanish: { x: 0.488, y: 0.585 }, floor: 0.6, bright: 0.02 },
  3: { title: 'Checkout', place: 'The lobby, at the front desk', src: '/img/lobby.webp', vanish: { x: 0.5, y: 0.6 }, floor: 0.71, bright: -0.34 },
};

// A line whose text carries the visitor's own address; `say` is what the recorded voice says.
const v = (text, say) => ({ text, say });
export const lineText = (l) => (typeof l === 'string' ? l : l.text);
export const lineSay = (l) => (typeof l === 'string' ? l : l.say);

// The lobby, in the photo's own pixels (1600 x 1065): the front desk, the bell on it, the
// lift gate behind it, and where he stands, still, between the two.
export const LOBBY = { w: 1600, h: 1065, deskTop: 598, deskL: 600, deskR: 985, gateTop: 432, bell: { x: 812, y: 597 }, shadow: { x: 700, h: 190 } };

// Before each chapter you find his frequency (tenths of a unit) and hear him whisper. In the
// lobby it is 40.4: the porter's own station.
export const STATIONS = { 1: 392, 2: 417, 3: 404 };
export const WHISPERS = {
  1: 'Find the letters. I only move in the dark.',
  2: 'The batteries blink green. I am right behind you.',
  3: 'Ring the bell on the desk. I will open the gate.',
};

// The full-screen card that opens each chapter: the porter's monologue, typed large.
export function chapterCard(n, visits, address) {
  if (n === 1) {
    if (visits >= 3) return ['Third time on this floor. You know the way by now. So does he.', v(`Same as before: find the letters of ${address} in the dark.`, 'Same as before. Find the letters, in the dark.')];
    if (visits === 2) return ['Back again? He remembers you too.', v(`Find the letters of ${address}. They have moved since last time.`, 'Find the letters again. They have moved since last time.')];
    return [
      '…is this thing on? This is the night porter, Room 404. Still on air.',
      v(`You followed a link to ${address}. That page was never written. You fell asleep looking for it.`, 'You followed a link to a page that was never written. You fell asleep looking for it.'),
      'There is someone else on this floor. Find the letters of where you were going, and keep your light on him.',
    ];
  }
  if (n === 2) {
    return [
      'You found them all. Good. Now we go down.',
      'The service stairs. The bulbs here died years ago, and your torch will not last either.',
      'I left spare batteries on the landings for guests. He will follow you down.',
    ];
  }
  return [
    'The lobby. Behind the front desk there is a gate, and behind the gate it is morning.',
    'He is standing behind the desk. He will not move now. He is waiting.',
    'The bell is on the desk, somewhere in the dark. Find it, and ring it.',
  ];
}

// One line per letter found in chapter 1 (cycled if the address is long).
export const LETTER_LINES = [
  'Good. He does not like being looked at. Light him up and he stops.',
  'There is a guest on this floor who checked in years ago, looking for a page. Like you.',
  'He never found it. He has been walking this hall ever since.',
  'Do not run. You cannot run in a dream anyway.',
  'He used to knock on every door. Now he just waits for someone to look at him.',
  'Almost. I can nearly hear you properly now.',
  'One of these letters was always going to be missing. Not tonight.',
  'That is the last of them.',
];

export const CH2 = {
  battery: ['One battery. Two more. They are on the landings.', 'One more and you will be fine.'],
  fakeout: 'Hold still. I have lost you. Hold still…',
  back: 'There you are. He got closer while it was dark. Keep him in the light.',
  done: 'That is all three. Keep going down. The lobby is at the bottom.',
};

export const CH3 = {
  hint: 'Still looking? The bell is brass. It catches the light.',
  // The bell rings: he goes back behind the desk and opens the gate.
  twist: [
    'That is the bell. He heard it. Look, he is opening the gate.',
    'He has been waiting all this time for somebody to ring.',
  ],
  // Only if you found all three story objects: the porter admits who he is.
  secret: [
    'You read my logbook. So you know.',
    'The man at the desk and the voice on this radio are the same guest. Me. I could not speak down there, so I learned to talk people out from up here.',
  ],
  choice: 'Now you choose. Walk through the gate, and wake up. Or stay behind the desk, and keep this radio on for the next one who gets lost.',
  end: 'Leave something on the wall for the next one who gets lost. Then wake up. This is the night porter, signing off from 40.4.',
  stay: [
    'You would stay? Then the desk and the radio are yours. 40.4. Keep it on.',
    'When the next one comes, tell them what I told you. Light him up. Find the letters. Ring the bell.',
    'Thank you. I think I can check out now.',
  ],
};

// One thing to find in each place, for the curious. Optional; each tells a little more.
export const RELICS = {
  1: { name: 'A key card', text: 'A key card for Room 404. Checked in: 23:47. Checked out: left blank. On the back, in pencil: “still looking”. The handwriting is neat, like a porter’s.' },
  2: { name: 'A torn slip', text: 'Half a checkout slip from the front desk: “Guest asked for a page that is not on any floor. Sent him down the service stairs. He did not come back up.” The signature is torn away. The room number is 404.' },
  3: { name: 'The logbook', text: 'The night porter’s logbook, last page: “Checked in 23:47, looking for a page. Never found it. I cannot speak down there, so I talk to them up here. If anyone rings the bell, I will open the gate for them.”' },
};

// When you arrive somewhere, the porter tells you roughly where its story object is.
const WHERE = { 'left-low': 'low down, on your left', 'left-high': 'up high, on your left', 'right-low': 'low down, on your right', 'right-high': 'up high, on your right' };
const RELIC_HINT = {
  1: 'I dropped my key card on this floor years ago. Look',
  2: 'Someone tore up a checkout slip on these stairs. Look',
  3: 'My logbook is still down here somewhere. Look',
};
export const relicHint = (n, x, y) => `${RELIC_HINT[n]} ${WHERE[`${x < 0.5 ? 'left' : 'right'}-${y < 0.5 ? 'high' : 'low'}`]}. It glints.`;

// Missing posters of the team, one in each place, only ever seen by torchlight.
export const MISSING = {
  1: { name: 'Mufaddal', src: '/img/missing-mufaddal.webp' },
  2: { name: 'Anant', src: '/img/missing-anant.webp' },
  3: { name: 'Harshit', src: '/img/missing-harshit.webp' },
};

// Other doors on the corridor: the addresses this browser got lost at before, then
// addresses every website really gets asked for and does not have.
export const OTHER_DOORS = ['/wp-login.php', '/.env', '/old-site/index.html', '/admin', '/blog/2019/hello-world'];

export const CAUGHT = [
  'Breathe. He is back where he started. What you found is safe.',
  'You jolted awake for a second. Still here. Keep going.',
  'Do not take your light off him for so long.',
];

export const LIGHTS_ON = 'The lights are on. Nothing will chase you. Take your time.';

// Each spoken line has a recording at /voice/<key>.m4a (made by scripts/voice.mjs).
export function voiceKey(text) {
  let h = 5381;
  for (const c of text) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return h.toString(36);
}

// Every line the porter can say, for the recording script.
export function allSpoken() {
  const out = [];
  for (const n of [1, 2, 3]) for (const visits of [1, 2, 3]) out.push(...chapterCard(n, visits, '/x').map(lineSay));
  out.push(...Object.values(WHISPERS));
  for (const n of [1, 2, 3]) for (const x of [0.2, 0.8]) for (const y of [0.2, 0.8]) out.push(relicHint(n, x, y));
  out.push(...LETTER_LINES, ...CH2.battery, CH2.fakeout, CH2.back, CH2.done, CH3.hint, ...CH3.twist, ...CH3.secret, CH3.choice, CH3.end, ...CH3.stay, ...CAUGHT, LIGHTS_ON);
  return [...new Set(out)];
}
