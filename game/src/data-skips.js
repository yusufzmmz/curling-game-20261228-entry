// Sixteen named rival skips, each with a club FORM rating (-3..+4) that
// really shifts delivery error in ai.js and shows on the menu card.
// Each one is a different decision-maker, not a reskin:
// accuracy is delivery error in pixels, nerve is how often they choose the
// aggressive take-out, guard is how often they protect a lead with a guard,
// and sweep is how hard their front end works a stone home.
export const SKIPS = [
  { id: 'wren', name: 'Willa Wren', rink: 'Hedgerow Rink', crest: 'WREN', color: '#e8b13a', accuracy: 26, nerve: 0.25, guard: 0.55, sweep: 0.45, style: 'Draw artist — paints the button, rarely hits', form: 1 },
  { id: 'otter', name: 'Odo Otter', rink: 'Millpond Curling Club', crest: 'OTTER', color: '#39c2d7', accuracy: 21, nerve: 0.45, guard: 0.45, sweep: 0.7, style: 'River reader — rides the furrows you leave', form: 2 },
  { id: 'badger', name: 'Bram Badger', rink: 'Burrow End', crest: 'BADGER', color: '#e4572e', accuracy: 19, nerve: 0.8, guard: 0.2, sweep: 0.55, style: 'Take-out hammer — if it sits, he hits it', form: 0 },
  { id: 'heron', name: 'Hester Heron', rink: 'Reedmarsh Sheet', crest: 'HERON', color: '#7bd88f', accuracy: 15, nerve: 0.4, guard: 0.7, sweep: 0.6, style: 'Guard wall — builds a fence, then freezes', form: 2 },
  { id: 'fox', name: 'Felix Foxglove', rink: 'Foxglove Hollow', crest: 'FOX', color: '#f28c28', accuracy: 14, nerve: 0.65, guard: 0.35, sweep: 0.8, style: 'Raise specialist — promotes his own guards', form: 1 },
  { id: 'lynx', name: 'Lena Lynx', rink: 'Pinefall Arena', crest: 'LYNX', color: '#b388ff', accuracy: 11, nerve: 0.55, guard: 0.5, sweep: 0.85, style: 'Freeze surgeon — rests stone on stone', form: 3 },
  { id: 'raven', name: 'Rook Ravenna', rink: 'Blackpine Hall', crest: 'RAVEN', color: '#90a4ae', accuracy: 8, nerve: 0.7, guard: 0.45, sweep: 0.9, style: 'Blank-end tactician — keeps the hammer, steals late', form: 2 },
  { id: 'bear', name: 'Bruno Bear', rink: 'Glacier Gate', crest: 'BEAR', color: '#ef5350', accuracy: 6, nerve: 0.85, guard: 0.3, sweep: 1.0, style: 'Champion — heavy weight, heavier sweeping', form: 3 },
  { id: 'mink', name: 'Mina Mink', rink: 'Sluicegate Club', crest: 'MINK', color: '#26a69a', accuracy: 17, nerve: 0.6, guard: 0.35, sweep: 0.95, style: 'Lane thief — sweeps your furrows wider', form: 1 },
  { id: 'goose', name: 'Greta Goose', rink: 'Honking Fen', crest: 'GOOSE', color: '#ffee58', accuracy: 13, nerve: 0.35, guard: 0.85, sweep: 0.65, style: 'Corner sentry — ticks every guard aside', form: 0 },
  { id: 'stoat', name: 'Sable Stoat', rink: 'Wintercoat Hall', crest: 'STOAT', color: '#8d6e63', accuracy: 9, nerve: 0.9, guard: 0.15, sweep: 0.9, style: 'Peel artist — clears the house, dares you', form: 2 },
  { id: 'yak', name: 'Yuki Yak', rink: 'Summit Ice House', crest: 'YAK', color: '#5c6bc0', accuracy: 4, nerve: 0.75, guard: 0.5, sweep: 1.05, style: 'Cup holder — reads five ends of ice', form: 4 },
  { id: 'vole', name: 'Vera Vole', rink: 'Cloverbank Rink', crest: 'VOLE', color: '#aed581', accuracy: 23, nerve: 0.3, guard: 0.65, sweep: 0.5, style: 'Gambit gambler — declares bold, spoils yours', form: -1 },
  { id: 'pika', name: 'Piotr Pika', rink: 'High Meadow Sheet', crest: 'PIKA', color: '#ffb74d', accuracy: 12, nerve: 0.55, guard: 0.4, sweep: 1.1, style: 'Sweep engine — carries stones home late', form: 1 },
  { id: 'lynx2', name: 'Sasha Sable', rink: 'Taiga Hollow', crest: 'SABLE', color: '#ba68c8', accuracy: 7, nerve: 0.62, guard: 0.58, sweep: 0.92, style: 'Sentinel keeper — guards what she plants', form: 3 },
  { id: 'ibex', name: 'Ivo Ibex', rink: 'Cragfall Arena', crest: 'IBEX', color: '#4db6ac', accuracy: 5, nerve: 0.82, guard: 0.28, sweep: 1.02, style: 'Wide-pull bully — drags the house uphill', form: 2 },
];

// Ten named sheets. Ice is a real input to physics.js: speed scales friction,
// curl scales how much a turning stone bends, pebble scales furrow strength.
export const SHEETS = [
  { id: 'millpond', name: 'Millpond', speed: 1.0, curl: 1.0, pebble: 1.0, note: 'Honest club ice' },
  { id: 'glacier', name: 'Glacier Gate', speed: 0.82, curl: 1.25, pebble: 0.8, note: 'Fast and swingy' },
  { id: 'reedmarsh', name: 'Reedmarsh', speed: 1.18, curl: 0.8, pebble: 1.3, note: 'Heavy pebble, straight lines' },
  { id: 'pinefall', name: 'Pinefall', speed: 0.92, curl: 1.4, pebble: 1.1, note: 'Big curl late' },
  { id: 'blackpine', name: 'Blackpine', speed: 1.08, curl: 0.65, pebble: 0.7, note: 'Keen, unforgiving weight' },
  { id: 'foxglove', name: 'Foxglove Hollow', speed: 0.88, curl: 1.15, pebble: 1.5, note: 'Furrows bite deep here' },
  { id: 'summit', name: 'Summit Ice House', speed: 0.8, curl: 1.55, pebble: 0.9, note: 'Thin air, huge late curl' },
  { id: 'sluice', name: 'Sluicegate', speed: 1.02, curl: 0.95, pebble: 1.65, note: 'Lanes last, lanes bite' },
  { id: 'cloverbank', name: 'Cloverbank', speed: 0.96, curl: 1.18, pebble: 1.35, note: 'Gambit ice: honest, then sudden' },
  { id: 'cragfall', name: 'Cragfall', speed: 0.86, curl: 1.32, pebble: 0.75, note: 'Fast, swingy, merciless weight' },
];

// The nine shot calls a skip can make. Keys 1-9 select them; each one sets a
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
  { id: 'wick', name: 'Wick', key: '9', weight: 0.62, blurb: 'Glance off your guard in' },
];

// Ten brooms: a small equipment ladder. Width is the furrow a sweep lays,
// power is how much friction one sweep removes. Picked on the menu (B key).
export const BROOMS = [
  { id: 'straw', name: 'Straw Besom', width: 26, power: 0.7 },
  { id: 'corn', name: 'Corn Broom', width: 30, power: 0.8 },
  { id: 'horsehair', name: 'Horsehair Brush', width: 34, power: 0.9 },
  { id: 'synthetic', name: 'Synthetic Pad', width: 38, power: 1.0 },
  { id: 'carbon', name: 'Carbon Composite', width: 42, power: 1.12 },
  { id: 'glacier', name: 'Glacier Pro X', width: 48, power: 1.25 },
  { id: 'yakwool', name: 'Yakwool Pad', width: 52, power: 1.18 },
  { id: 'summit', name: 'Summit Carbon', width: 44, power: 1.4 },
  { id: 'aurora', name: 'Aurora Pad', width: 50, power: 1.32 },
  { id: 'sentinel', name: 'Sentinel Brush', width: 40, power: 1.5 },
];

export const STONE_NAMES = [
  'Pebble', 'Ember', 'Button', 'Anvil', 'Compass', 'Lantern', 'Anchor', 'Comet',
  'Basalt', 'Quill', 'Harbour', 'Summit', 'Willow', 'Cinder', 'Meridian', 'Tide',
];

// The stone rack: every named stone is a different piece of granite.
// friction < 1 carries farther, curl > 1 bends later and harder. Before
// each delivery the skip picks which stone to throw (Z/X cycles the
// rack), so stone order is a decision: spend the heavy hitter now or
// keep the button stone for last rock. The rival drafts the same way.
export const STONE_TRAITS = {
  Pebble: { label: 'true line', friction: 1.0, curl: 1.0 },
  Ember: { label: 'hot runner', friction: 0.9, curl: 0.92 },
  Button: { label: 'dead weight', friction: 1.12, curl: 0.85 },
  Anvil: { label: 'heavy hitter', friction: 1.06, curl: 0.7 },
  Compass: { label: 'late curl', friction: 1.0, curl: 1.3 },
  Lantern: { label: 'soft touch', friction: 1.08, curl: 1.12 },
  Anchor: { label: 'guard stone', friction: 1.16, curl: 0.8 },
  Comet: { label: 'fast ice', friction: 0.84, curl: 0.88 },
  Basalt: { label: 'heavy hitter', friction: 1.06, curl: 0.72 },
  Quill: { label: 'late curl', friction: 0.98, curl: 1.28 },
  Harbour: { label: 'guard stone', friction: 1.14, curl: 0.82 },
  Summit: { label: 'dead weight', friction: 1.1, curl: 0.88 },
  Willow: { label: 'soft touch', friction: 1.06, curl: 1.14 },
  Cinder: { label: 'hot runner', friction: 0.91, curl: 0.94 },
  Meridian: { label: 'true line', friction: 1.0, curl: 1.02 },
  Tide: { label: 'fast ice', friction: 0.86, curl: 0.9 },
};

export function traitOf(name) {
  return STONE_TRAITS[name] || { label: 'true line', friction: 1, curl: 1 };
}

// Which granite suits a call: hitters for take-outs, dead weight to sit,
// late curl to bend around a guard, fast ice to run the lanes.
export function bestStoneForCall(rack, callId) {
  const want = {
    takeout: 'heavy hitter', peel: 'heavy hitter', tick: 'heavy hitter',
    draw: 'dead weight', freeze: 'dead weight', guard: 'guard stone',
    corner: 'guard stone', raise: 'hot runner', wick: 'late curl',
  }[callId];
  const idx = rack.findIndex((name) => traitOf(name).label === want);
  return idx >= 0 ? idx : 0;
}
