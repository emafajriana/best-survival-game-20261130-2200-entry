// ASHFALL ISLE — content tables. Every number the title promises lives here:
// 8 expeditions, 22 craft recipes, 19 upgrades, 22 feats, 8 raw resources,
// 3 castaway story branches. Pure data: no DOM, no canvas, testable in Node.

export const GAME_TITLE = 'ASHFALL ISLE';
export const GAME_SUBTITLE = 'Survive the Volcano — 8 Expeditions, 22 Crafts, 19 Upgrades, 22 Feats';

// --- raw resources gathered from the island (8) ---
export const RESOURCES = {
  driftwood: { name: 'Driftwood', color: '#a9713f', icon: '🪵', desc: 'Pale wood the tide leaves behind. Burns hot, builds light.' },
  basalt: { name: 'Basalt', color: '#8a8f98', icon: '🪨', desc: 'Cold volcanic stone. Sharp when flaked, solid when stacked.' },
  flint: { name: 'Flint', color: '#c8ccd4', icon: '◈', desc: 'Glass-sharp shards from the ash field. Sparks on basalt.' },
  emberberry: { name: 'Emberberry', color: '#ff5a3c', icon: '●', desc: 'Sour red berries that grow near warm vents. +12 hunger.' },
  kelp: { name: 'Kelp', color: '#4fae6a', icon: '🌿', desc: 'Tough green ribbons. Rope, bandages, and stew thickener.' },
  fish: { name: 'Ashfish', color: '#7fb8c9', icon: '🐟', desc: 'Pale fish from the tide pools. +22 hunger cooked, +10 raw.' },
  sulfur: { name: 'Sulfur', color: '#e8d44d', icon: '◆', desc: 'Yellow crust from the fumaroles. Torch fuel and signal smoke.' },
  herb: { name: 'Cinderherb', color: '#9ed68a', icon: '✿', desc: 'Bitter leaves that close wounds. +15 health as a poultice.' },
};
export const RESOURCE_IDS = Object.keys(RESOURCES);

// --- craft recipes (22): tools, food, medicine, structures, signals ---
// cost: {resource: n}. needs: workshop flag the player must have built first.
export const RECIPES = [
  { id: 'torch', name: 'Ember Torch', kind: 'tool', cost: { driftwood: 2, sulfur: 1 }, desc: 'Light that pushes the dark — and the wolves — back a little.' },
  { id: 'stoneaxe', name: 'Stone Axe', kind: 'tool', cost: { driftwood: 2, basalt: 2, flint: 1 }, desc: 'Fell palms in one swing. Gather wood twice as fast.' },
  { id: 'stonepick', name: 'Stone Pick', kind: 'tool', cost: { driftwood: 2, basalt: 3 }, desc: 'Cracks basalt boulders. Gather stone twice as fast.' },
  { id: 'spear', name: 'Ash Spear', kind: 'tool', cost: { driftwood: 3, flint: 2 }, desc: 'A long reach for a short temper. +6 attack damage.' },
  { id: 'bow', name: 'Kelp Bow', kind: 'tool', cost: { driftwood: 2, kelp: 3, flint: 1 }, desc: 'Loose arrows at wolves before they loose themselves at you.' },
  { id: 'rope', name: 'Kelp Rope', kind: 'material', cost: { kelp: 3 }, desc: 'Braided kelp. Everything sturdier starts here.' },
  { id: 'bandage', name: 'Herb Bandage', kind: 'medicine', cost: { kelp: 1, herb: 2 }, desc: 'Use: +25 health. Smells of smoke and green things.' },
  { id: 'poultice', name: 'Cinder Poultice', kind: 'medicine', cost: { herb: 3, sulfur: 1 }, desc: 'Use: +40 health and stops bleeding from wolf bites.' },
  { id: 'stew', name: 'Fish Stew', kind: 'food', cost: { fish: 1, kelp: 1, emberberry: 1 }, desc: 'Use: +45 hunger, +10 health. The first hot meal in days.' },
  { id: 'smokedfish', name: 'Smoked Fish', kind: 'food', cost: { fish: 2, driftwood: 1 }, desc: 'Use: +35 hunger. Keeps — hunger drains slower for a day.' },
  { id: 'waterskin', name: 'Waterskin', kind: 'tool', cost: { kelp: 2, driftwood: 1 }, desc: 'Carry fresh water. Hunger drains 20% slower while full.' },
  { id: 'campfire', name: 'Campfire', kind: 'structure', cost: { driftwood: 4, basalt: 2 }, desc: 'Build at camp: cook, warm, and hold the night at bay.' },
  { id: 'shelter', name: 'Palm Shelter', kind: 'structure', cost: { driftwood: 6, kelp: 4 }, desc: 'Build at camp: sleep to heal, and rain stops biting.' },
  { id: 'spikewall', name: 'Spike Wall', kind: 'structure', cost: { driftwood: 5, flint: 2 }, desc: 'Build at camp: wolves break teeth on it before they reach you.' },
  { id: 'snaretrap', name: 'Snare Trap', kind: 'structure', cost: { rope: 1, driftwood: 2 }, desc: 'Set near the treeline: catches fish and, sometimes, dinner.' },
  { id: 'raft', name: 'Drift Raft', kind: 'structure', cost: { driftwood: 8, rope: 2 }, desc: 'Build at the shore: reach the wreck on the reef.' },
  { id: 'beacon', name: 'Signal Beacon', kind: 'structure', cost: { driftwood: 6, sulfur: 4, basalt: 4 }, desc: 'Build on the summit: the last expedition. Light it and go home.' },
  { id: 'smokesignal', name: 'Smoke Signal', kind: 'signal', cost: { sulfur: 2, driftwood: 2 }, desc: 'Use at the beacon: a black column even a ship cannot miss.' },
  { id: 'flare', name: 'Sulfur Flare', kind: 'signal', cost: { sulfur: 2, flint: 1 }, desc: 'Use at night: scares every wolf on the beach at once.' },
  { id: 'fishnet', name: 'Kelp Net', kind: 'tool', cost: { rope: 1, kelp: 2 }, desc: 'Cast in tide pools: +2 fish per catch, no hook required.' },
  { id: 'cookpot', name: 'Basalt Cookpot', kind: 'tool', cost: { basalt: 3, flint: 1 }, desc: 'Stew and smoked fish now heal +10 more. Needs a campfire.' },
  { id: 'charm', name: 'Wolf Charm', kind: 'tool', cost: { flint: 2, sulfur: 1, emberberry: 2 }, desc: 'A strung tooth and red berries. Wolves keep their distance.' },
];

// --- upgrades (19): spent at the campfire workbench, each one a real stat change ---
export const UPGRADES = [
  { id: 'u_axe2', name: 'Keen Axe Edge', cost: { flint: 3, driftwood: 2 }, effect: 'Axe gathers wood x3', apply: { gatherWood: 3 } },
  { id: 'u_pick2', name: 'Heavy Pick Head', cost: { basalt: 4, flint: 2 }, effect: 'Pick gathers stone x3', apply: { gatherStone: 3 } },
  { id: 'u_spear2', name: 'Barbed Spearhead', cost: { flint: 3, basalt: 2 }, effect: 'Spear damage +6', apply: { attack: 6 } },
  { id: 'u_bow2', name: 'Tensioned Bow', cost: { rope: 2, driftwood: 2 }, effect: 'Bow damage +5, arrows fly farther', apply: { attack: 5, range: 60 } },
  { id: 'u_pack', name: 'Kelp Backpack', cost: { kelp: 6, rope: 1 }, effect: 'Inventory +4 slots', apply: { pack: 4 } },
  { id: 'u_boots', name: 'Ashwalk Boots', cost: { kelp: 4, driftwood: 2 }, effect: 'Move 20% faster on ash and sand', apply: { speed: 0.2 } },
  { id: 'u_cloak', name: 'Ember Cloak', cost: { kelp: 4, sulfur: 2 }, effect: 'Ash storms hurt half as much', apply: { stormResist: 0.5 } },
  { id: 'u_fire2', name: 'Stone Fire Ring', cost: { basalt: 5 }, effect: 'Campfire burns 2x longer per log', apply: { fuelEff: 2 } },
  { id: 'u_fire3', name: 'Banked Coals', cost: { basalt: 4, sulfur: 2 }, effect: 'Campfire never dies overnight', apply: { fireKeeps: 1 } },
  { id: 'u_wall2', name: 'Double Spike Wall', cost: { driftwood: 6, flint: 3 }, effect: 'Walls take twice the punishment', apply: { wallHp: 2 } },
  { id: 'u_shelter2', name: 'Thatched Roof', cost: { kelp: 6, driftwood: 4 }, effect: 'Sleep heals +20 more health', apply: { sleepHeal: 20 } },
  { id: 'u_trap2', name: 'Baited Snares', cost: { fish: 2, rope: 1 }, effect: 'Traps catch twice as often', apply: { trapRate: 2 } },
  { id: 'u_net2', name: 'Weighted Net', cost: { basalt: 2, rope: 1 }, effect: 'Net catches +2 more fish', apply: { netBonus: 2 } },
  { id: 'u_stomach', name: 'Iron Stomach', cost: { stew: 1, herb: 2 }, effect: 'Raw fish no longer sickens you', apply: { rawSafe: 1 } },
  { id: 'u_lungs', name: 'Deep Lungs', cost: { herb: 4, kelp: 2 }, effect: 'Stamina drains 25% slower', apply: { stamina: 0.25 } },
  { id: 'u_heart', name: 'Steady Heart', cost: { poultice: 1, herb: 3 }, effect: 'Max health +25', apply: { maxHealth: 25 } },
  { id: 'u_belly', name: 'Full Belly', cost: { smokedfish: 2, emberberry: 3 }, effect: 'Max hunger +25', apply: { maxHunger: 25 } },
  { id: 'u_eyes', name: 'Night Eyes', cost: { emberberry: 4, sulfur: 1 }, effect: 'See farther after dark', apply: { nightSight: 80 } },
  { id: 'u_luck', name: 'Cartographer’s Luck', cost: { flint: 2, emberberry: 2, herb: 2 }, effect: 'Rare finds: gathering sometimes yields double', apply: { luck: 1 } },
];

// --- expeditions (8): the mission chain. Each has a goal the game checks. ---
export const EXPEDITIONS = [
  { id: 'e1', name: 'First Light', goal: 'Gather 6 driftwood', desc: 'Night is coming and you have nothing. Walk the beach, pick up driftwood.', check: (s) => s.stats.gathered >= 6, reward: { emberberry: 3 } },
  { id: 'e2', name: 'Kindle the Beacon Fire', goal: 'Build a campfire at camp', desc: 'Stone ring, dry wood, one spark. Fire is the difference between a castaway and a corpse.', check: (s) => s.built.campfire > 0, reward: { flint: 2 } },
  { id: 'e3', name: 'A Roof Over Ash', goal: 'Build a palm shelter', desc: 'The ash rain will come. A roof turns weather into background noise.', check: (s) => s.built.shelter > 0, reward: { kelp: 4 } },
  { id: 'e4', name: 'Teeth in the Dark', goal: 'Drive off or kill 3 ember wolves', desc: 'They hunt at night and they have learned your smell. Make them unlearn it.', check: (s) => s.stats.wolvesDriven >= 3, reward: { sulfur: 3 } },
  { id: 'e5', name: 'The Reef Wreck', goal: 'Build a raft and reach the wreck', desc: 'A ship died on the reef with its stores intact. Wood and rope will get you there.', check: (s) => s.stats.wreckLooted >= 1, reward: { fish: 4, herb: 2 } },
  { id: 'e6', name: 'Smoke on the Summit', goal: 'Build the signal beacon', desc: 'Haul stone and sulfur to the summit. The beacon is the only voice loud enough to leave this island.', check: (s) => s.built.beacon > 0, reward: { driftwood: 6 } },
  { id: 'e7', name: 'The Three Castaways', goal: 'Settle all 3 castaway stories', desc: 'You are not the only one the sea spat out. Find them. Hear them out. Choose.', check: (s) => s.stats.storiesSettled >= 3, reward: { emberberry: 4, herb: 3 } },
  { id: 'e8', name: 'Light It and Go Home', goal: 'Fire a smoke signal at the beacon', desc: 'Sulfur, wood, one long breath of black smoke. Then wait for the ship.', check: (s) => s.stats.signaled >= 1, reward: {} },
];

// --- feats (22): achievements with a real check each ---
export const FEATS = [
  { id: 'f_firstwood', name: 'First Splinter', desc: 'Gather your first driftwood.', check: (s) => s.stats.gathered >= 1 },
  { id: 'f_hoarder', name: 'Hoarder of the Shore', desc: 'Gather 40 resources in one run.', check: (s) => s.stats.gathered >= 40 },
  { id: 'f_crafter', name: 'Hands of Ash', desc: 'Craft 5 different items.', check: (s) => s.stats.craftedKinds.size >= 5 },
  { id: 'f_master', name: 'Master of the Isle', desc: 'Craft 12 different items.', check: (s) => s.stats.craftedKinds.size >= 12 },
  { id: 'f_fire', name: 'Firekeeper', desc: 'Keep a campfire burning through a whole night.', check: (s) => s.stats.fireNights >= 1 },
  { id: 'f_night1', name: 'First Night', desc: 'Survive until dawn of day 2.', check: (s) => s.day >= 2 },
  { id: 'f_night3', name: 'Three Dawns', desc: 'Survive until dawn of day 4.', check: (s) => s.day >= 4 },
  { id: 'f_wolf', name: 'Wolf Bane', desc: 'Drive off your first ember wolf.', check: (s) => s.stats.wolvesDriven >= 1 },
  { id: 'f_pack', name: 'Pack Breaker', desc: 'Drive off 5 ember wolves.', check: (s) => s.stats.wolvesDriven >= 5 },
  { id: 'f_storm', name: 'Ashproof', desc: 'Stand through an ash storm without shelter.', check: (s) => s.stats.stormsWeathered >= 1 },
  { id: 'f_fisher', name: 'Tidepool Fisher', desc: 'Catch 5 ashfish.', check: (s) => s.stats.fishCaught >= 5 },
  { id: 'f_cook', name: 'Island Chef', desc: 'Cook a fish stew.', check: (s) => s.stats.craftedKinds.has('stew') },
  { id: 'f_healer', name: 'Field Medic', desc: 'Use a bandage or poultice to heal.', check: (s) => s.stats.healed >= 1 },
  { id: 'f_builder', name: 'Homeward Bound', desc: 'Build 3 structures.', check: (s) => Object.values(s.built).reduce((a, b) => a + b, 0) >= 3 },
  { id: 'f_walled', name: 'Fort Ashfall', desc: 'Build a spike wall.', check: (s) => s.built.spikewall > 0 },
  { id: 'f_rich', name: 'Sulfur Baron', desc: 'Hold 10 sulfur at once.', check: (s) => (s.inv.sulfur || 0) >= 10 },
  { id: 'f_upgrader', name: 'Tinkerer', desc: 'Buy 3 upgrades.', check: (s) => s.upgrades.length >= 3 },
  { id: 'f_upgrader2', name: 'Isle Engineer', desc: 'Buy 8 upgrades.', check: (s) => s.upgrades.length >= 8 },
  { id: 'f_story', name: 'Good Listener', desc: 'Settle a castaway story.', check: (s) => s.stats.storiesSettled >= 1 },
  { id: 'f_story3', name: 'Peacemaker', desc: 'Settle all three castaway stories.', check: (s) => s.stats.storiesSettled >= 3 },
  { id: 'f_full', name: 'Full Belly, Full Heart', desc: 'Have health and hunger both above 90.', check: (s) => s.health >= 90 && s.hunger >= 90 },
  { id: 'f_home', name: 'Rescued', desc: 'Light the beacon and sail home.', check: (s) => s.won },
];

// --- castaway stories (3): branching choices with real costs and payoffs ---
export const STORIES = [
  {
    id: 'old', name: 'Old Tomas', role: 'the lighthouse keeper',
    text: 'Tomas has kept the dead lighthouse for eleven years. "The lens is cracked and my leg is worse. Help me carry lamp oil to the top — or take my key and leave me to the dark."',
    choices: [
      { label: 'Carry the oil up (costs 2 sulfur, +morale)', cost: { sulfur: 2 }, gain: { morale: 25 }, result: 'You haul the oil up the spiral stair. The lamp turns, once, and Tomas weeps. The island feels less empty.' },
      { label: 'Take his key, leave him (gain 3 flint, −morale)', cost: {}, gain: { flint: 3, morale: -15 }, result: 'Tomas presses the key into your hand without a word. The door clicks. Behind you, the lighthouse stays dark.' },
    ],
  },
  {
    id: 'kid', name: 'Pip', role: 'the stowaway',
    text: 'Pip is twelve, barefoot, and braver than you. "I hid in a barrel when the ship broke. I know where the captain stashed the good food — but the wolves den is between here and there."',
    choices: [
      { label: 'Escort Pip to the stash (risk a wolf fight, +food)', cost: {}, gain: { fish: 4, emberberry: 3, morale: 15 }, result: 'You walk Pip through the treeline with your spear out. The stash is real: salted fish, dried berries, a whole tin of hope.' },
      { label: 'Send Pip alone (gain nothing, −morale)', cost: {}, gain: { morale: -20 }, result: 'Pip goes alone. Pip comes back — shaking, empty-handed, and no longer talking to you. The island keeps what it takes.' },
    ],
  },
  {
    id: 'doc', name: 'Dr. Ilya', role: 'the ship’s surgeon',
    text: 'Ilya is stitching her own arm with fishing line. "I can teach you woundcraft, or I can take your herbs and treat the next castaway who washes up. Choose quickly — the sea does not wait."',
    choices: [
      { label: 'Learn woundcraft (costs 3 herb, unlocks poultice mastery)', cost: { herb: 3 }, gain: { morale: 10 }, result: 'Ilya shows you the knot, the press, the poultice. Your hands learn what your head already knew: you can keep people alive.' },
      { label: 'Give her the herbs for the next castaway', cost: { herb: 3 }, gain: { morale: 20 }, result: 'Ilya wraps the herbs in kelp and sets them by the tide line, like an offering. "Someone will need these," she says. "Probably me."' },
    ],
  },
];

// --- weather + creatures ---
export const WEATHER = {
  clear: { name: 'Clear', light: 1.0, desc: 'Blue sky, black sand, the volcano smoking politely.' },
  ashfall: { name: 'Ashfall', light: 0.75, desc: 'Grey snow that stings the eyes and coats the tongue.' },
  storm: { name: 'Ash Storm', light: 0.5, desc: 'The mountain coughs. Visibility drops, health drains in the open.' },
  rain: { name: 'Warm Rain', light: 0.85, desc: 'Rain hisses on warm stone. Thirst eases; the fire sulks.' },
};
export const CREATURES = {
  wolf: { name: 'Ember Wolf', hp: 30, speed: 95, damage: 9, color: '#b8452a', desc: 'Coal-eyed and patient. Hunts after dark, in pairs when it can.' },
  crab: { name: 'Ash Crab', hp: 14, speed: 34, damage: 4, color: '#c96a4a', desc: 'A bad-tempered fist with legs. Guarding the tide pools.' },
  gull: { name: 'Cinder Gull', hp: 6, speed: 150, damage: 2, color: '#e8e4da', desc: 'Screams, steals, vanishes. Mostly a warning that wolves are near.' },
};
export const DAY_LENGTH = 150; // seconds per full day (75 day, 75 night)
export const WORLD_W = 2400;
export const WORLD_H = 1600;
