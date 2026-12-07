// dialogue.js — everything anyone says tonight, including Captain, the old
// sea turtle in the great tank. Captain remembers: what the keeper did
// before she came to him, and in what order, changes his lines — and his
// farewell at dawn remembers it all again.
//
// A dialogue is a list of beats: { who, line } or { choices: [...] } where a
// choice carries its own beats. `who` is 'nami', 'captain' or 'story'
// (narration, shown with the keeper's face and a quiet name).

export function openingNarration() {
  return [
    { who: 'story', name: 'Night log', line: '02:40. The aquarium sleeps. Tomorrow at dawn, little Tilly the sea turtle goes back to the ocean — if she can be found.' },
    { who: 'nami', name: 'Nami', line: 'She slipped out of the nursery tank again. Bright lights and hungry fish scare her… so think like a turtle, Nami. Think small, think dark, think quiet.' },
  ];
}

// Captain's conversation. `s` is the story state (see puzzles.js). The
// branches below are the memory: fedFish / lightsDimmed / order of deeds /
// how many times she has come back all leave marks on what he says.
export function captainTalk(s) {
  const beats = [];
  const first = s.captainTalks === 0;
  if (first && s.fedFish && s.lightsDimmed) {
    beats.push({ who: 'captain', name: 'Captain', line: 'You fed my fish and dimmed my hall before you ever asked me anything. Kind hands first, questions after. I like you, keeper.' });
  } else if (first && s.fedFish) {
    beats.push({ who: 'captain', name: 'Captain', line: 'You scattered feed before you came to an old turtle with questions. The fish sleep now. That was kindly done.' });
  } else if (first && s.lightsDimmed) {
    beats.push({ who: 'captain', name: 'Captain', line: 'You dimmed the lights for these old eyes before asking a single question. Hmm. Keepers are not usually so thoughtful.' });
  } else if (first) {
    beats.push({ who: 'captain', name: 'Captain', line: 'Keeper. You smell of worry and fish feed. The little one is missing, then.' });
  } else if (s.foundTilly) {
    beats.push({ who: 'captain', name: 'Captain', line: 'I can hear her paddling in that bucket. Take her to the release pool, keeper — the tide will not wait for either of you.' });
    return beats;
  } else {
    beats.push({ who: 'captain', name: 'Captain', line: 'Back again, keeper? An old turtle has nothing but time and memories. Ask.' });
  }
  if (first) {
    beats.push({ who: 'captain', name: 'Captain', line: 'Ninety years I have watched this hall, keeper — keepers, divers, children with their hands on my glass. Ask an old turtle what you need.' });
  }
  beats.push({
    choices: [
      {
        label: 'Ask about Tilly',
        beats: [
          { who: 'nami', name: 'Nami', line: 'Captain, where would Tilly hide? She is too small to leave the building.' },
          { who: 'captain', name: 'Captain', line: 'Where would *you* hide, small one, if the lights burned and the fish snapped? Somewhere dark. Somewhere the water still moves. The corridor of jellies, past my hall — she always did love their glow.' },
          ...(s.lightsDimmed
            ? [{ who: 'captain', name: 'Captain', line: 'You have already dimmed my hall for her. Good. A turtle walks toward gentle light, never away from harsh light. Remember that at the grate.' }]
            : [{ who: 'captain', name: 'Captain', line: 'But she will not move while this hall blazes. Dim my lights first, keeper — the panel by the door. Old eyes and small turtles agree on this.' }]),
        ],
      },
      {
        label: 'Ask about the glint',
        beats: [
          { who: 'nami', name: 'Nami', line: 'There is something shining under the fish. Did you see it fall?' },
          ...(s.fedFish
            ? [{ who: 'captain', name: 'Captain', line: 'The brass key to the supply cabinet, dropped by the day keeper. The fish have settled off it now — reach in, it is yours.' }]
            : [{ who: 'captain', name: 'Captain', line: 'The brass key, dropped by the day keeper, and the fish are sitting on it like hens. Scatter a scoop of feed, keeper. Hungry fish argue; fed fish nap.' }]),
        ],
      },
      {
        label: 'Just say goodnight',
        beats: [
          { who: 'nami', name: 'Nami', line: 'Goodnight, Captain. Wish me luck.' },
          { who: 'captain', name: 'Captain', line: 'Luck is for fish. You have hands and a torch. Go gently, keeper.' },
        ],
      },
    ],
  });
  return beats;
}

// Captain's farewell, spoken through the glass of the release pool at dawn.
// It is built entirely from what the keeper actually did tonight.
export function captainFarewell(s) {
  const deeds = [];
  if (s.order[0] === 'fedFish') deeds.push('you fed my fish before anything else');
  if (s.order[0] === 'lightsDimmed') deeds.push('you dimmed the lights before anything else');
  if (s.fedFish && s.lightsDimmed && deeds.length === 0) deeds.push('you fed the fish and dimmed the lights');
  if (s.captainTalks > 1) deeds.push('you came back to an old turtle, more than once, and listened');
  const middle = deeds.length > 0 ? `I remember tonight, keeper: ${deeds.join('; ')}.` : 'I remember tonight, keeper.';
  return [
    { who: 'captain', name: 'Captain', line: middle },
    { who: 'captain', name: 'Captain', line: 'She will forget the bucket by the second wave. But the ocean remembers gentle hands. Swim well, little Tilly.' },
  ];
}

export const LINES = {
  feedFirst: [
    { who: 'nami', name: 'Nami', line: 'One scoop, scattered wide… there. Full bellies, slow fins. The whole tank is sighing.' },
    { who: 'story', name: 'Night log', line: 'Under the settling fish, something brass glints on the tank floor.' },
  ],
  feedAgain: [
    { who: 'nami', name: 'Nami', line: 'They are fed and dreaming. No more — a sleepy tank is a safe tank tonight.' },
  ],
  takeKey: [
    { who: 'nami', name: 'Nami', line: 'Got it — the brass key, cold and heavy. The day keeper will be so relieved. Later. Tilly first.' },
  ],
  dimLights: [
    { who: 'nami', name: 'Nami', line: 'Lights down to night blue. Oh — the whole hall just… exhaled.' },
    { who: 'captain', name: 'Captain', line: 'Better. Even the jellies in the corridor glow kinder now. She will not fear that corridor, keeper.' },
  ],
  brightenLights: [
    { who: 'nami', name: 'Nami', line: 'No — bright light is the whole problem tonight. Night blue stays.' },
  ],
  cabinetLocked: [
    { who: 'nami', name: 'Nami', line: 'Locked. The supply cabinet — buckets, nets, the spare torch. If only something brass and key-shaped had turned up…' },
  ],
  cabinetOpen: [
    { who: 'nami', name: 'Nami', line: 'The brass key turns like it was waiting. One bucket, borrowed with love.' },
  ],
  corridorDark: [
    { who: 'nami', name: 'Nami', line: 'The jellyfish corridor. Their glow is enough to walk by — and my flashlight does the rest. Keep the beam low and slow, like moonlight.' },
  ],
  grateLook: [
    { who: 'story', name: 'Night log', line: 'Behind the drain grate, in the dry shadow: two small eyes, blinking. A flipper, tucked in tight.' },
    { who: 'nami', name: 'Nami', line: 'Tilly! Oh, sweetheart, you must be so thirsty and scared. Don\u2019t move — I\u2019ll make the water come to you.' },
  ],
  grateDry: [
    { who: 'nami', name: 'Nami', line: 'She won\u2019t cross dry stone — turtles follow water. I need the bucket, filled at the seawater tap.' },
  ],
  fillBucket: [
    { who: 'nami', name: 'Nami', line: 'Seawater, cool and clean. Both hands, Nami. Turtle cargo is precious cargo.' },
  ],
  rescueTilly: [
    { who: 'nami', name: 'Nami', line: 'A little stream, from the grate to the bucket… that\u2019s it. Follow the water, small one. Follow the water…' },
    { who: 'story', name: 'Night log', line: 'Two blinks. One brave paddle. Tilly rides the stream straight into the bucket, and turns a slow, triumphant circle.' },
    { who: 'nami', name: 'Nami', line: 'Got you. Got you. Now — the release pool, before the dawn gets away from us.' },
  ],
  shoreArrive: [
    { who: 'nami', name: 'Nami', line: 'The release pool, and the sky is already changing. Ready, Tilly? The whole ocean has been waiting to meet you.' },
  ],
  release: [
    { who: 'nami', name: 'Nami', line: 'In you go. Gently… gently…' },
    { who: 'story', name: 'Night log', line: 'The bucket tips. The pool takes her weight like it was always hers. One circle for the keeper — then the channel, the current, the wide blue morning.' },
  ],
};
