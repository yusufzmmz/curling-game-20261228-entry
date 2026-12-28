// Eight named rival skips. Each one is a different decision-maker, not a reskin:
// accuracy is delivery error in pixels, nerve is how often they choose the
// aggressive take-out, guard is how often they protect a lead with a guard,
// and sweep is how hard their front end works a stone home.
export const SKIPS = [
  { id: 'wren', name: 'Willa Wren', rink: 'Hedgerow Rink', crest: 'WREN', color: '#e8b13a', accuracy: 26, nerve: 0.25, guard: 0.55, sweep: 0.45, style: 'Draw artist — paints the button, rarely hits' },
  { id: 'otter', name: 'Odo Otter', rink: 'Millpond Curling Club', crest: 'OTTER', color: '#39c2d7', accuracy: 21, nerve: 0.45, guard: 0.45, sweep: 0.7, style: 'River reader — rides the furrows you leave' },
  { id: 'badger', name: 'Bram Badger', rink: 'Burrow End', crest: 'BADGER', color: '#e4572e', accuracy: 19, nerve: 0.8, guard: 0.2, sweep: 0.55, style: 'Take-out hammer — if it sits, he hits it' },
  { id: 'heron', name: 'Hester Heron', rink: 'Reedmarsh Sheet', crest: 'HERON', color: '#7bd88f', accuracy: 15, nerve: 0.4, guard: 0.7, sweep: 0.6, style: 'Guard wall — builds a fence, then freezes' },
  { id: 'fox', name: 'Felix Foxglove', rink: 'Foxglove Hollow', crest: 'FOX', color: '#f28c28', accuracy: 14, nerve: 0.65, guard: 0.35, sweep: 0.8, style: 'Raise specialist — promotes his own guards' },
  { id: 'lynx', name: 'Lena Lynx', rink: 'Pinefall Arena', crest: 'LYNX', color: '#b388ff', accuracy: 11, nerve: 0.55, guard: 0.5, sweep: 0.85, style: 'Freeze surgeon — rests stone on stone' },
  { id: 'raven', name: 'Rook Ravenna', rink: 'Blackpine Hall', crest: 'RAVEN', color: '#90a4ae', accuracy: 8, nerve: 0.7, guard: 0.45, sweep: 0.9, style: 'Blank-end tactician — keeps the hammer, steals late' },
  { id: 'bear', name: 'Bruno Bear', rink: 'Glacier Gate', crest: 'BEAR', color: '#ef5350', accuracy: 6, nerve: 0.85, guard: 0.3, sweep: 1.0, style: 'Champion — heavy weight, heavier sweeping' },
];

// Six named sheets. Ice is a real input to physics.js: speed scales friction,
// curl scales how much a turning stone bends, pebble scales furrow strength.
export const SHEETS = [
  { id: 'millpond', name: 'Millpond', speed: 1.0, curl: 1.0, pebble: 1.0, note: 'Honest club ice' },
  { id: 'glacier', name: 'Glacier Gate', speed: 0.82, curl: 1.25, pebble: 0.8, note: 'Fast and swingy' },
  { id: 'reedmarsh', name: 'Reedmarsh', speed: 1.18, curl: 0.8, pebble: 1.3, note: 'Heavy pebble, straight lines' },
  { id: 'pinefall', name: 'Pinefall', speed: 0.92, curl: 1.4, pebble: 1.1, note: 'Big curl late' },
  { id: 'blackpine', name: 'Blackpine', speed: 1.08, curl: 0.65, pebble: 0.7, note: 'Keen, unforgiving weight' },
  { id: 'foxglove', name: 'Foxglove Hollow', speed: 0.88, curl: 1.15, pebble: 1.5, note: 'Furrows bite deep here' },
];

// The eight shot calls a skip can make. Keys 1-8 select them; each one sets a
// target marker and a suggested weight band the player can still override.
export const SHOT_CALLS = [
  { id: 'draw', name: 'Draw', key: '1', weight: 0.52, blurb: 'Rest on the button' },
  { id: 'guard', name: 'Guard', key: '2', weight: 0.38, blurb: 'In front of house' },
  { id: 'takeout', name: 'Take-out', key: '3', weight: 0.86, blurb: 'Remove shot stone' },
  { id: 'peel', name: 'Peel', key: '4', weight: 0.94, blurb: 'Clear both stones' },
  { id: 'freeze', name: 'Freeze', key: '5', weight: 0.55, blurb: 'Rest on their stone' },
  { id: 'raise', name: 'Raise', key: '6', weight: 0.68, blurb: 'Promote your guard in' },
  { id: 'tick', name: 'Tick', key: '7', weight: 0.6, blurb: 'Nudge guard aside' },
  { id: 'corner', name: 'Corner', key: '8', weight: 0.4, blurb: 'Guard side door' },
];

// Six brooms: a small equipment ladder. Width is the furrow a sweep lays,
// power is how much friction one sweep removes. Picked on the menu (B key).
export const BROOMS = [
  { id: 'straw', name: 'Straw Besom', width: 26, power: 0.7 },
  { id: 'corn', name: 'Corn Broom', width: 30, power: 0.8 },
  { id: 'horsehair', name: 'Horsehair Brush', width: 34, power: 0.9 },
  { id: 'synthetic', name: 'Synthetic Pad', width: 38, power: 1.0 },
  { id: 'carbon', name: 'Carbon Composite', width: 42, power: 1.12 },
  { id: 'glacier', name: 'Glacier Pro X', width: 48, power: 1.25 },
];

export const STONE_NAMES = [
  'Pebble', 'Ember', 'Button', 'Anvil', 'Compass', 'Lantern', 'Anchor', 'Comet',
  'Basalt', 'Quill', 'Harbour', 'Summit', 'Willow', 'Cinder', 'Meridian', 'Tide',
];
