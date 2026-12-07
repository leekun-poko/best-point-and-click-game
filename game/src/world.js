// world.js — the three rooms of the night aquarium and everything in them
// that a hand can reach. A hotspot knows its name, its verb, where it glows
// and where the keeper stands to use it. Whether it is there at all can
// depend on the story state, so `when` is asked every frame.

export const SCENES = {
  hall: {
    title: 'The Great Tank Hall',
    hotspots: [
      { id: 'captain', verb: 'Talk to', name: 'Captain, the old sea turtle',
        box: [496, 218, 300, 210], stand: [646, 560], label: [560, 205] },
      { id: 'feedHatch', verb: 'Feed', name: 'the fish, at the feeding hatch',
        box: [856, 330, 120, 92], stand: [905, 566], label: [845, 262],
        doneWhen: (s) => s.fedFish, labelDone: 'Fed the fish ✓' },
      { id: 'tankFloor', verb: 'Reach for', name: 'the glint on the tank floor',
        box: [728, 434, 120, 44], stand: [790, 566], label: [715, 408],
        when: (s) => s.fedFish && !s.gotKey },
      { id: 'lightPanel', verb: 'Dim', name: 'the hall lights, at the panel',
        box: [66, 300, 74, 120], stand: [140, 566], label: [150, 258],
        doneWhen: (s) => s.lightsDimmed, labelDone: 'Hall lights dimmed ✓' },
      { id: 'cabinet', verb: 'Open', name: 'the supply cabinet',
        box: [1052, 330, 130, 190], stand: [1108, 566], label: [1135, 258],
        when: (s) => !s.gotBucket },
      { id: 'corridorDoor', verb: 'Go to', name: 'the jellyfish corridor',
        box: [216, 268, 128, 252], stand: [280, 566], label: [430, 262] },
    ],
  },
  corridor: {
    title: 'The Jellyfish Corridor',
    hotspots: [
      { id: 'jellies', verb: 'Watch', name: 'the moon jellies',
        box: [520, 120, 260, 260], stand: [650, 566], label: [650, 72] },
      { id: 'seaTap', verb: 'Fill the bucket at', name: 'the seawater tap',
        box: [120, 356, 96, 120], stand: [180, 566], label: [168, 338],
        when: (s) => s.gotBucket && !s.bucketFilled },
      { id: 'grate', verb: 'Look behind', name: 'the drain grate',
        box: [880, 388, 210, 96], stand: [950, 566], label: [1128, 292] },
      { id: 'shoreDoor', verb: 'Go to', name: 'the release pool',
        box: [1150, 250, 110, 270], stand: [1180, 566], label: [1205, 232],
        when: (s) => s.foundTilly },
      { id: 'hallDoor', verb: 'Go back to', name: 'the great tank hall',
        box: [16, 250, 92, 270], stand: [80, 566], label: [150, 232] },
    ],
  },
  shore: {
    title: 'The Release Pool, at Dawn',
    hotspots: [
      { id: 'pool', verb: 'Release Tilly into', name: 'the release pool',
        box: [380, 380, 520, 150], stand: [640, 566], label: [640, 470],
        when: (s) => !s.released },
      { id: 'captainPool', verb: 'Talk to', name: 'Captain, at the pool glass',
        box: [1020, 300, 190, 170], stand: [1090, 566], label: [1115, 268] },
    ],
  },
};

export function hotspotsFor(sceneId, state) {
  return SCENES[sceneId].hotspots.filter((h) => !h.when || h.when(state));
}

export function hotspotAt(sceneId, state, x, y) {
  const list = hotspotsFor(sceneId, state);
  for (let i = list.length - 1; i >= 0; i--) {
    const [bx, by, bw, bh] = list[i].box;
    if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) return list[i];
  }
  return null;
}
