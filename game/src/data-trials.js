// Twelve structured trials. Each one seeds a real end position (stones listed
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
];

export const MODES = [
  { id: 'match', name: 'Championship Match', blurb: '8 ends vs a named skip. Hammer, steals, blanks.' },
  { id: 'trials', name: 'Skip Trials', blurb: '12 set positions. Earn up to 36 stars.' },
  { id: 'duel', name: 'Hot-seat Duel', blurb: 'Two humans, one sheet, 6 ends.' },
  { id: 'lab', name: 'Shot Lab', blurb: 'Endless practice: weight, curl and furrows.' },
];

export const HOW_TO = [
  'Mouse aims the line. W/S or wheel sets weight. Q/E chooses in-turn or out-turn.',
  'Keys 1-8 call the shot: draw, guard, take-out, peel, freeze, raise, tick, corner guard.',
  'Click or Space delivers. While your stone slides, hold Space (or mouse) and move',
  'the brush to sweep: sweeping lays a polished GLIDE FURROW that stays all end.',
  'Later stones crossing a furrow run straighter and farther — plan the lane,',
  'then ride it. Your rival can ride your furrows too, so sweep with intent.',
  'Closest stone scores one per stone beating their best. Blank end keeps hammer.',
];
