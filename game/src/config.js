// config.js — the stage size, the palette of the night aquarium, and the
// words the interface lives by. Everything visual in the game takes its
// colours from here, so the three scenes stay one world.

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const FLOOR_Y = 596; // the line the keeper's boots walk along

export const PALETTE = {
  deepWater: '#06283f',
  tankWaterTop: '#0d4a6e',
  tankWaterBottom: '#041a2e',
  glassSheen: 'rgba(190,230,255,0.10)',
  brass: '#d9b45c',
  brassDim: '#9a7f3f',
  inkPanel: 'rgba(5,22,38,0.93)',
  foam: '#eaf6ff',
  coral: '#ff9d7a',
  coralDeep: '#e56b6f',
  kelp: '#2e8f6e',
  jellyPink: '#ffb7d5',
  jellyViolet: '#c9a7ff',
  dawnTop: '#f7b267',
  dawnHorizon: '#ffd9a0',
};

export const TITLE = "Tilly's Way Home";

export const OBJECTIVES = {
  start: 'Objective: find little Tilly before her release at dawn.',
  fedFish: 'Objective: the fish are calm. Something glints on the tank floor…',
  gotKey: 'Objective: a brass key. Something in this hall must be locked.',
  gotBucket: 'Objective: a bucket. Tilly will need water, wherever she is hiding.',
  lightsDimmed: 'Objective: the hall is dim and kind. The jellyfish corridor is glowing.',
  foundTilly: 'Objective: Tilly is safe in the bucket. Take her to the release pool.',
  done: 'Objective: complete. Thank you for walking her home.',
};
