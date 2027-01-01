// Thirty-two structured trials. Each one seeds a real end position (stones listed
// as [team, x, y] in sheet pixels, house centre at 790,390) and a goal the
// scorer in match.js can check after the player's stones come to rest.
// stars: [one-star, two-star, three-star] thresholds on the goal metric.
export const TRIALS = [
  { id: 'first-draw', name: 'First Draw', goal: 'Finish closest to the button', metric: 'closest', stones: [['foe', 842, 348]], throws: 1, stars: [90, 45, 18] },
  { id: 'open-takeout', name: 'Open Take-out', goal: 'Remove the red shot stone', metric: 'remove', stones: [['foe', 790, 390]], throws: 1, stars: [1, 1, 1] },
  { id: 'guard-the-door', name: 'Guard the Door', goal: 'Rest a guard in front of your shot stone', metric: 'guard', stones: [['you', 790, 390], ['foe', 700, 470]], throws: 1, stars: [120, 70, 35] },
  { id: 'freeze-frame', name: 'Freeze Frame', goal: 'Freeze against their stone, stay shot', metric: 'closest', stones: [['foe', 806, 402], ['you', 742, 330]], throws: 1, stars: [80, 40, 16] },
  { id: 'double-trouble', name: 'Double Trouble', goal: 'Remove both red stones with one hit', metric: 'remove2', stones: [['foe', 782, 372], ['foe', 812, 408]], throws: 1, stars: [1, 2, 2] },
  { id: 'raise-the-roof', name: 'Raise the Roof', goal: 'Raise your guard into the house', metric: 'promote', stones: [['you', 648, 390], ['foe', 800, 360]], throws: 1, stars: [1, 1, 1] },
  { id: 'corner-pocket', name: 'Corner Pocket', goal: 'Draw around the corner guard, finish shot', metric: 'closest', stones: [['foe', 786, 386], ['foe', 668, 322], ['you', 850, 452]], throws: 1, stars: [85, 42, 18] },
  { id: 'steal-one', name: 'Steal One', goal: 'Without hammer, finish the end scoring', metric: 'score', stones: [['foe', 812, 370], ['you', 760, 428]], throws: 2, stars: [1, 1, 2] },
  { id: 'blank-it', name: 'Blank It', goal: 'Clear the house to keep the hammer', metric: 'blank', stones: [['foe', 796, 384], ['you', 758, 420]], throws: 1, stars: [1, 1, 1] },
  { id: 'furrow-rider', name: 'Furrow Rider', goal: 'Sweep a furrow, then ride it to the button', metric: 'closest', stones: [['foe', 830, 430]], throws: 2, stars: [90, 45, 18] },
  { id: 'peel-the-wall', name: 'Peel the Wall', goal: 'Peel the centre guard clean away', metric: 'remove', stones: [['foe', 660, 390], ['foe', 790, 390]], throws: 1, stars: [1, 1, 1] },
  { id: 'hammer-time', name: 'Hammer Time', goal: 'With last stone, score two or more', metric: 'score', stones: [['you', 748, 352], ['foe', 818, 410], ['you', 852, 338]], throws: 1, stars: [1, 2, 3] },
  { id: 'lane-thief', name: 'Lane Thief', goal: 'Sweep a lane, ride it in, finish shot', metric: 'closest', stones: [['foe', 798, 398], ['you', 700, 470]], throws: 2, stars: [85, 42, 16] },
  { id: 'triple-threat', name: 'Triple Threat', goal: 'Score three against a crowded house', metric: 'score', stones: [['you', 760, 360], ['you', 824, 420], ['foe', 800, 392]], throws: 1, stars: [1, 2, 3] },
  { id: 'guard-wall', name: 'Guard Wall', goal: 'Rest a guard in front of your shot stone', metric: 'guard', stones: [['you', 788, 392], ['foe', 712, 330], ['foe', 712, 452]], throws: 1, stars: [120, 70, 35] },
  { id: 'double-peel', name: 'Double Peel', goal: 'Remove both red stones with one hit', metric: 'remove2', stones: [['foe', 778, 384], ['foe', 806, 402], ['you', 850, 330]], throws: 1, stars: [1, 2, 2] },
  { id: 'button-or-bust', name: 'Button or Bust', goal: 'Finish closest to the button', metric: 'closest', stones: [['foe', 796, 386], ['foe', 762, 424]], throws: 1, stars: [70, 32, 12] },
  { id: 'house-pull', name: 'Pull the House', goal: 'Score wide and drag the walked house onto your lane', metric: 'score', house: [668, 452], trail: [[726, 352, 1, 'you'], [676, 414, 2, 'foe']], stones: [['foe', 686, 434], ['you', 612, 420], ['foe', 540, 440]], throws: 2, stars: [1, 1, 2] },
  { id: 'sentinel-defence', name: 'Sentinel Defence', goal: 'Your sentinel stands shot: guard it and score', metric: 'score', sentinel: 0, stones: [['you', 796, 398], ['foe', 700, 470]], throws: 2, stars: [1, 1, 2] },
  { id: 'slay-sentinel', name: 'Slay the Sentinel', goal: 'Remove their sentinel, finish scoring', metric: 'score', sentinel: 0, house: [668, 452], trail: [[726, 352, 1, 'foe'], [676, 414, 2, 'foe']], stones: [['foe', 686, 434], ['you', 612, 420], ['foe', 540, 440]], throws: 2, stars: [1, 1, 2] },
  { id: 'rack-draw', name: 'Dead Weight Draw', goal: 'Pick Button (Z/X), draw shot through the guard', metric: 'score', stones: [['foe', 640, 393], ['you', 560, 430]], throws: 2, stars: [1, 1, 2] },
  { id: 'sentinel-stand', name: 'Sentinel Stand', goal: 'Your sentinel plus guard: score two', metric: 'score', sentinel: 0, stones: [['you', 790, 390], ['you', 600, 393], ['foe', 720, 470]], throws: 2, stars: [1, 2, 3] },
  { id: 'double-clash', name: 'Double Clash', goal: 'One hit, two rival stones gone, you score', metric: 'score', stones: [['foe', 760, 380], ['foe', 800, 420], ['you', 640, 470]], throws: 2, stars: [1, 1, 2] },
  { id: 'walk-home', name: 'Walk It Home', goal: 'Score wide and drag the house 1 m home', metric: 'score', house: [700, 380], trail: [[748, 300, 1, 'you'], [710, 352, 2, 'you']], stones: [['foe', 760, 430]], throws: 2, stars: [1, 1, 2] },
  { id: 'gambit-two', name: 'Gambit: Two-or-Bust', goal: 'Declared two-or-bust: score two or more', metric: 'score', stones: [['you', 752, 352], ['foe', 818, 412], ['you', 846, 336]], throws: 2, stars: [1, 2, 3] },
  { id: 'gambit-blank', name: 'Gambit: Blank Bank', goal: 'Declared blank bank: clear the house', metric: 'blank', stones: [['foe', 794, 382], ['you', 762, 424]], throws: 2, stars: [1, 1, 1] },
  { id: 'sniper-button', name: 'Button Sniper', goal: 'Finish within a stone of the button', metric: 'closest', stones: [['foe', 800, 398], ['foe', 748, 350]], throws: 1, stars: [60, 28, 12] },
  { id: 'sentinel-pair', name: 'Sentinel Pair', goal: 'Sentinel plus counter: score three', metric: 'score', sentinel: 0, stones: [['you', 788, 392], ['you', 828, 424], ['foe', 756, 356]], throws: 2, stars: [1, 2, 3] },
  { id: 'lane-crossing', name: 'Lane Crossing', goal: 'Ride the old lane in, finish shot', metric: 'closest', stones: [['foe', 806, 402], ['you', 690, 462]], throws: 2, stars: [80, 40, 16] },
  { id: 'cragfall-draw', name: 'Cragfall Draw', goal: 'Draw shot past two guards', metric: 'score', stones: [['foe', 662, 352], ['foe', 668, 438], ['foe', 806, 404]], throws: 2, stars: [1, 1, 2] },
  { id: 'bend-around', name: 'Bend Around', goal: 'Brush-steer around the guard, finish shot', metric: 'closest', stones: [['foe', 664, 393], ['foe', 800, 402]], throws: 1, stars: [85, 42, 18] },
  { id: 'hold-the-line', name: 'Hold the Line', goal: 'Brush-steer against the curl, stay shot', metric: 'closest', stones: [['foe', 792, 386], ['you', 700, 452]], throws: 1, stars: [80, 40, 16] },
];

export const MODES = [
  { id: 'match', name: 'Championship', blurb: '8 ends vs a named skip.' },
  { id: 'cup', name: 'Frost Cup', blurb: 'Quarter, semi, final. Lose and out.' },
  { id: 'trials', name: 'Skip Trials', blurb: '32 set positions. Earn up to 96 stars.' },
  { id: 'duel', name: 'Hot-seat Duel', blurb: 'Two humans, one sheet, 6 ends.' },
  { id: 'doubles', name: 'Mixed Doubles', blurb: '5 stones, pre-placed guard.' },
  { id: 'lab', name: 'Shot Lab', blurb: 'Practice weight and curl.' },
];

// Frost Cup bracket: three seeded skips, harder each round, 8 ends each.
export const CUP_ROUNDS = [
  { name: 'Quarter-final', skipId: 'heron' },
  { name: 'Semi-final', skipId: 'raven' },
  { name: 'Final', skipId: 'yak' },
];

export const HOW_TO = [
  'Mouse aims the line. W/S or wheel sets weight. Q/E chooses in-turn or out-turn.',
  'Keys 1-9 call the shot: draw, guard, take-out, peel, freeze, raise, tick, corner, wick.',
  'Click or Space delivers. While your stone slides, hold Space (or mouse) and move',
  'the brush to sweep: WHERE you brush bends the stone (A/D steers hard),',
  'and every sweep lays a GLIDE FURROW the sheet remembers. Score an end',
  'and the HOUSE WALKS toward your shot stone — wide scores',
  'drag it farther, up to 7 m a match, and it never walks back. Blank to',
  'freeze it. The scoring stone STAYS as SENTINEL. Z/X granite, G declares',
  'your GAMBIT for the end: win it for a resurface charge and a streak.',
  'Closest stone scores one per stone beating their best. Blank keeps hammer.',
];
