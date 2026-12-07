// shots.js — deterministic set-ups for the screenshots. A `?shot=` name in
// the address arranges the story state, the keeper's position and the open
// dialogue exactly, and freezes the clock, so each screenshot is a real
// render of a real moment of play — the same moments a player would meet.

import { captainTalk, LINES } from './dialogue.js';

export const SHOT_NAMES = ['cover', 'corridor', 'memory', 'dawn'];

export function applyShot(story, name) {
  // returns { keeperX, dialogue } for main.js to stage
  if (name === 'cover') {
    // The great tank hall, mid-conversation with Captain, kit on show.
    story.captainTalks = 0;
    const beats = captainTalk(story);
    return { keeperX: 415, dialogue: beats.slice(0, 1) };
  }
  if (name === 'corridor') {
    story.scene = 'corridor';
    story.fedFish = true; story.gotKey = true; story.lightsDimmed = true;
    story.gotBucket = true; story.bucketFilled = false;
    story.inventory = ['flashlight', 'bucket'];
    story.order = ['fedFish', 'lightsDimmed'];
    story.sawTilly = true;
    return {
      keeperX: 760,
      dialogue: [LINES.grateLook[1]],
    };
  }
  if (name === 'memory') {
    // Captain remembering, out loud, what she did before she asked.
    story.fedFish = true; story.lightsDimmed = true;
    story.order = ['fedFish', 'lightsDimmed'];
    story.captainTalks = 0;
    const beats = captainTalk(story);
    return { keeperX: 415, dialogue: beats.slice(0, 1) };
  }
  if (name === 'dawn') {
    // the moment just before the release: Tilly safe in the bucket at
    // the pool's edge, the pool and Captain's window both still to be
    // used — so the dawn picture shows the errand, not only its echo
    story.scene = 'shore';
    story.fedFish = true; story.gotKey = true; story.lightsDimmed = true;
    story.gotBucket = true; story.bucketFilled = true; story.foundTilly = true;
    story.released = false;
    story.order = ['fedFish', 'lightsDimmed'];
    story.captainTalks = 2;
    story.inventory = ['flashlight', 'tilly'];
    story.objective = 'Objective: Tilly is safe in the bucket. Take her to the release pool.';
    return {
      keeperX: 420,
      dialogue: [LINES.shoreArrive[0]],
    };
  }
  return null;
}
