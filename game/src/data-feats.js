// Forty-two named feats. Each one is earned by a real event in play
// (a house pulled, a steal, a blank that freezes the house, a cup round
// won), checked in main.js where that event happens, counted on the HUD.
export const FEATS = [
  { id: 'first-pull', name: 'First Pull', how: 'Score an end and walk the house' },
  { id: 'button-kiss', name: 'Button Kiss', how: 'Rest a stone within 15 cm of the button' },
  { id: 'grade-a', name: 'Grade A', how: 'Earn a shot grade A' },
  { id: 'clean-hit', name: 'Clean Hit', how: 'Take out the shot stone' },
  { id: 'double', name: 'Double Trouble', how: 'Remove two rival stones with one hit' },
  { id: 'guard-set', name: 'Guard Set', how: 'Rest a guard in front of your shot stone' },
  { id: 'freeze', name: 'Stone on Stone', how: 'Freeze against a rival stone, stay shot' },
  { id: 'steal', name: 'Daylight Steal', how: 'Score an end without hammer' },
  { id: 'blank-keep', name: 'Freeze the House', how: 'Blank an end: hammer kept, house held still' },
  { id: 'hammer-two', name: 'Hammer Two', how: 'Score two or more with hammer' },
  { id: 'hammer-three', name: 'Hammer Three', how: 'Score three or more with hammer' },
  { id: 'lane-laid', name: 'Lane Laid', how: 'Sweep a glide furrow into the sheet' },
  { id: 'lane-rider', name: 'Lane Rider', how: 'Finish shot riding your own old lane' },
  { id: 'braid', name: 'Braid Knot', how: 'Cross gold over pink into fastest ice' },
  { id: 'resurface', name: 'Fresh Pebble', how: 'Resurface: lanes wiped, house stays walked' },
  { id: 'long-walk', name: 'Long Walk', how: 'House 3 m from its birthplace' },
  { id: 'no-way-back', name: 'No Way Back', how: 'Walk the house 5 m in one match' },
  { id: 'memory-five', name: 'Five Ends Deep', how: 'Play on lanes five ends old' },
  { id: 'trial-clear', name: 'Trial Cleared', how: 'Clear any Skip Trial' },
  { id: 'trial-perfect', name: 'Perfect Trial', how: 'Earn three stars on a trial' },
  { id: 'beat-skip', name: 'Skip Beaten', how: 'Beat any named rival skip' },
  { id: 'cup-semi', name: 'Cup Semi-finalist', how: 'Win a Frost Cup quarter-final' },
  { id: 'cup-final', name: 'Cup Finalist', how: 'Reach the Frost Cup final' },
  { id: 'cup-holder', name: 'Frost Cup Holder', how: 'Beat Yuki Yak in the final' },
  { id: 'sentinel-planted', name: 'Sentinel Planted', how: 'Score: your shot stone stays for next end' },
  { id: 'sentinel-holds', name: 'Sentinel Holds', how: 'Your sentinel still stands when you score again' },
  { id: 'sentinel-slayed', name: 'Sentinel Slayed', how: 'Remove the rival sentinel stone' },
  { id: 'rack-craft', name: 'Rack Craft', how: 'Score shot stone with a trait stone you picked' },
  { id: 'triple-clash', name: 'Triple Clash', how: 'Three stones clash in one hit chain' },
  { id: 'sentinel-two', name: 'Sentinel Twice', how: 'Plant a sentinel in two straight ends' },
  { id: 'heavy-hit', name: 'Heavy Hit', how: 'Take-out with the heavy hitter granite' },
  { id: 'first-stone', name: 'First Stone', how: 'Score with the opening stone of a match' },
  { id: 'gambit-won', name: 'Gambit Won', how: 'Win a declared Skip Gambit' },
  { id: 'gambit-streak', name: 'Gambit Streak', how: 'Win three gambits in a row' },
  { id: 'gambit-spoiled', name: 'Gambit Spoiled', how: 'Rival gambit fails while yours lands' },
  { id: 'grade-s', name: 'Grade S', how: 'Rest within 12 cm of the called target' },
  { id: 'grade-streak', name: 'Hot Hand', how: 'Three S/A grades in a row' },
  { id: 'beat-sixteen', name: 'Full Ladder', how: 'Beat eight different named skips' },
  { id: 'wide-pull', name: 'Wide Pull Gambit', how: 'Win the Wide Pull gambit' },
  { id: 'sniper', name: 'Button Sniper', how: 'Win the Button Sniper gambit' },
  { id: 'brush-bend', name: 'Brush Bend', how: 'Brush-steer a sliding stone around a guard' },
  { id: 'steer-snipe', name: 'Steered Home', how: 'Finish shot after brush-steering the stone' },
];

export function featName(id) {
  const feat = FEATS.find((f) => f.id === id);
  return feat ? feat.name : id;
}
