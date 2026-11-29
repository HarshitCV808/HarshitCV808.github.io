// The Last Broadcast: everything the night porter says, by moment. One short line at a
// time, so it reads as a voice coming and going on 40.4, not as a wall of text.

export const PORTER = 'Night porter, 40.4';

export function prologue(visits, address) {
  if (visits >= 3) return [`Third time on this floor. You know the way by now. So does he.`, `Same as before: find the letters of ${address} in the dark.`];
  if (visits === 2) return [`Back again? He remembers you too.`, `Find the letters of ${address}. They have moved since last time.`];
  return [
    `…is this thing on? This is the night porter, Room 404, still on air.`,
    `You followed a link to ${address}. That page was never written. You fell asleep looking for it.`,
    `Find its letters in the dark and I can wake you. Keep your light moving.`,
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
  title: 'Low battery',
  start: 'The bulbs on this floor are older than me. Your torch will not last. I left spare batteries in the hall for guests.',
  battery: ['One battery. Two more.', 'One more and you will be fine.'],
  fakeout: 'Hold still. I have lost you. Hold still…',
  back: 'There you are. He got closer while it was dark. Keep him in the light.',
  done: 'Good. Now listen: the way out is the door at the very end. He is standing in front of it.',
};

export const CH3 = {
  title: 'Checkout',
  start: 'Walk to the door. While your light is on him, you move toward it. Lose him and he comes to you.',
  halfway: 'He is not reaching for you. Look. He is holding something.',
  near: 'Nearly there. Do not drop the light.',
  twist: [
    'It is the key to Room 404. He has been trying to give it to every guest.',
    'Nobody ever stayed long enough to take it. You did.',
  ],
  end: 'Leave something on the wall for the next one who gets lost. Then wake up. This is the night porter, signing off from 40.4.',
};

export const CAUGHT = [
  'Breathe. He is back down the hall. Your letters are safe.',
  'You jolted awake for a second. Still here. Keep going.',
  'Do not take your light off him for so long.',
];

export const LIGHTS_ON = 'The lights are on. Nothing will chase you. Take your time.';
