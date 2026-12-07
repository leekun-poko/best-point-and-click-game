// puzzles.js — the story itself: one small turtle, one kind keeper, and a
// chain of deeds that only makes sense in the story's own order. Every
// interaction returns beats of dialogue for the interface to play; the
// state remembers the order deeds were done in, because Captain does.

import { captainTalk, captainFarewell, LINES } from './dialogue.js';
import { OBJECTIVES } from './config.js';

export function newStory() {
  return {
    scene: 'hall',
    inventory: ['flashlight', 'scoop'],
    selectedItem: null,
    fedFish: false,
    gotKey: false,
    lightsDimmed: false,
    gotBucket: false,
    bucketFilled: false,
    sawTilly: false,
    foundTilly: false,
    released: false,
    captainTalks: 0,
    order: [], // the order the big deeds were done in — Captain remembers
    objective: OBJECTIVES.start,
    startedAt: Date.now(),
    endedAt: null,
  };
}

function deed(s, name) {
  if (!s.order.includes(name)) s.order.push(name);
}

function give(s, item) {
  if (!s.inventory.includes(item)) s.inventory.push(item);
}

function swap(s, from, to) {
  const i = s.inventory.indexOf(from);
  if (i >= 0) s.inventory[i] = to; else give(s, to);
}

// interact(state, hotspotId) -> { beats, toast } — plays one click on one
// hotspot. Scene changes are returned as beats with a `goto` on the last
// beat, so the walk and the words finish before the room changes.
export function interact(s, id) {
  switch (id) {
    case 'captain': {
      const beats = captainTalk(s);
      s.captainTalks += 1;
      return { beats };
    }
    case 'feedHatch': {
      if (s.fedFish) return { beats: LINES.feedAgain };
      s.fedFish = true; deed(s, 'fedFish');
      if (!s.gotKey) s.objective = OBJECTIVES.fedFish;
      return { beats: LINES.feedFirst };
    }
    case 'tankFloor': {
      s.gotKey = true; give(s, 'brassKey');
      s.objective = OBJECTIVES.gotKey;
      return { beats: LINES.takeKey, toast: 'Brass key — added to your kit' };
    }
    case 'lightPanel': {
      if (s.lightsDimmed) return { beats: LINES.brightenLights };
      s.lightsDimmed = true; deed(s, 'lightsDimmed');
      s.objective = OBJECTIVES.lightsDimmed;
      return { beats: LINES.dimLights };
    }
    case 'cabinet': {
      if (!s.gotKey) return { beats: LINES.cabinetLocked };
      s.gotBucket = true; give(s, 'bucket');
      s.objective = OBJECTIVES.gotBucket;
      return { beats: LINES.cabinetOpen, toast: 'Bucket — added to your kit' };
    }
    case 'corridorDoor':
      return { beats: [...LINES.corridorDark], goto: 'corridor' };
    case 'hallDoor':
      return { beats: [], goto: 'hall' };
    case 'shoreDoor':
      return { beats: [...LINES.shoreArrive], goto: 'shore' };
    case 'jellies':
      return { beats: [{ who: 'nami', name: 'Nami', line: 'Moon jellies, drifting like slow thoughts. Tilly used to press her nose to this glass. She is close. I can feel it.' }] };
    case 'seaTap': {
      s.bucketFilled = true; swap(s, 'bucket', 'bucketFull');
      return { beats: LINES.fillBucket, toast: 'Bucket of seawater — ready' };
    }
    case 'grate': {
      if (s.foundTilly) return { beats: [{ who: 'nami', name: 'Nami', line: 'The grate is empty now, and somewhere in a bucket a small heart is beating very fast. Onward.' }] };
      if (!s.sawTilly) {
        s.sawTilly = true;
        return { beats: LINES.grateLook };
      }
      if (!s.gotBucket || !s.bucketFilled) return { beats: LINES.grateDry };
      s.foundTilly = true; swap(s, 'bucketFull', 'tilly');
      s.objective = OBJECTIVES.foundTilly;
      return { beats: LINES.rescueTilly, toast: 'Tilly — safe in the bucket' };
    }
    case 'pool': {
      s.released = true; s.endedAt = Date.now();
      // the night's work is done: the borrowed key and bucket are put
      // away, and only her own things stay in the kit
      s.inventory = s.inventory.filter((i) => i === 'flashlight' || i === 'scoop');
      s.objective = OBJECTIVES.done;
      return { beats: [...LINES.release, ...captainFarewell(s)] };
    }
    case 'captainPool': {
      return { beats: [{ who: 'captain', name: 'Captain', line: 'Every keeper thinks they are releasing a turtle. Nonsense. The turtle releases the keeper. Goodnight, Nami — what is left of it.' }] };
    }
    default:
      return { beats: [] };
  }
}

// useItem(state, itemId, hotspotId) — clicking an inventory object and then
// a hotspot. The kind combinations are the story's; everything else gets a
// gentle, specific refusal instead of a generic one.
export function useItem(s, itemId, hotspot) {
  if (!hotspot) return { beats: [{ who: 'nami', name: 'Nami', line: 'Not there. Think like a turtle, Nami.' }] };
  if (itemId === 'scoop' && hotspot.id === 'feedHatch') return interact(s, 'feedHatch');
  if (itemId === 'brassKey' && hotspot.id === 'cabinet') return interact(s, 'cabinet');
  if (itemId === 'bucket' && hotspot.id === 'seaTap') return interact(s, 'seaTap');
  if (itemId === 'bucketFull' && hotspot.id === 'grate') return interact(s, 'grate');
  if (itemId === 'tilly' && hotspot.id === 'pool') return interact(s, 'pool');
  if (itemId === 'flashlight' && hotspot.id === 'grate') {
    return { beats: [{ who: 'nami', name: 'Nami', line: 'Low beam, slow beam… there she is, behind the grate. Light alone won\u2019t move her, though. She needs water to follow.' }] };
  }
  return { beats: [{ who: 'nami', name: 'Nami', line: 'That doesn\u2019t belong there. Even the fish can tell.' }] };
}

export function lookAt(s, hotspot) {
  if (!hotspot) return null;
  const looks = {
    captain: 'Captain. Ninety years old, older than the building, patient as geology.',
    feedHatch: 'The feeding hatch. Below it, a hundred fish dream with their mouths open.',
    tankFloor: 'Something brass, winking up through the blue.',
    lightPanel: 'The light panel. Day glare, or night blue. Two buttons, one kind choice.',
    cabinet: 'The supply cabinet. Buckets, nets, spare everything. Locked, of course.',
    corridorDoor: 'To the jellyfish corridor. It glows faintly, like a held breath.',
    jellies: 'Moon jellies, rising and falling like slow, pink punctuation.',
    seaTap: 'The seawater tap, for topping up tanks. It runs cold and clean.',
    grate: 'The drain grate. Dry shadow behind it — exactly a turtle-sized hiding place.',
    shoreDoor: 'To the release pool, and the first grey line of dawn.',
    hallDoor: 'Back to the great tank hall.',
    pool: 'The release pool. A channel at its far edge runs out to the open sea.',
    captainPool: 'Captain, watching through the pool glass, exactly where he meant to be.',
  };
  return looks[hotspot.id] ? [{ who: 'story', name: 'Night log', line: looks[hotspot.id] }] : null;
}
