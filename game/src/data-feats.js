// Twenty-four named feats. Each one is earned by a real event in play
// (a steal, a blank kept, a perfect trial, a cup round won), checked in
// main.js where that event happens, and counted on the menu and HUD.
export const FEATS = [
  { id: 'first-stone', name: 'First Stone Away', how: 'Deliver your first stone' },
  { id: 'button-kiss', name: 'Button Kiss', how: 'Rest a stone within 15 cm of the button' },
  { id: 'grade-a', name: 'Grade A', how: 'Earn a shot grade A' },
  { id: 'clean-hit', name: 'Clean Hit', how: 'Take out the shot stone' },
  { id: 'double', name: 'Double Trouble', how: 'Remove two rival stones with one hit' },
  { id: 'guard-set', name: 'Guard Set', how: 'Rest a guard in front of your shot stone' },
  { id: 'freeze', name: 'Stone on Stone', how: 'Freeze against a rival stone, stay shot' },
  { id: 'steal', name: 'Daylight Steal', how: 'Score an end without hammer' },
  { id: 'blank-keep', name: 'Blank and Keep', how: 'Blank an end to keep hammer' },
  { id: 'hammer-two', name: 'Hammer Two', how: 'Score two or more with hammer' },
  { id: 'hammer-three', name: 'Hammer Three', how: 'Score three or more with hammer' },
  { id: 'lane-laid', name: 'Lane Laid', how: 'Sweep a glide furrow into the sheet' },
  { id: 'lane-rider', name: 'Lane Rider', how: 'Finish shot riding your own old lane' },
  { id: 'braid', name: 'Braid Knot', how: 'Cross gold over pink into fastest ice' },
  { id: 'resurface', name: 'Fresh Pebble', how: 'Resurface and wipe the memory' },
  { id: 'memory-five', name: 'Five Ends Deep', how: 'Play on lanes five ends old' },
  { id: 'trial-clear', name: 'Trial Cleared', how: 'Clear any Skip Trial' },
  { id: 'trial-perfect', name: 'Perfect Trial', how: 'Earn three stars on a trial' },
  { id: 'ten-stars', name: 'Ten Stars', how: 'Hold ten trial stars' },
  { id: 'beat-skip', name: 'Skip Beaten', how: 'Beat any named rival skip' },
  { id: 'ladder-half', name: 'Half the Ladder', how: 'Beat six of the twelve skips' },
  { id: 'cup-semi', name: 'Cup Semi-finalist', how: 'Win a Frost Cup quarter-final' },
  { id: 'cup-final', name: 'Cup Finalist', how: 'Reach the Frost Cup final' },
  { id: 'cup-holder', name: 'Frost Cup Holder', how: 'Beat Yuki Yak in the final' },
];

export function featName(id) {
  const feat = FEATS.find((f) => f.id === id);
  return feat ? feat.name : id;
}
