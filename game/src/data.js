// LANTERNHARBOUR data: 28 fish species, 6 spots, 8 lures, 6 rods,
// 12 quest kinds, 7 named rival anglers, 5 weathers. All names invented.

// tier: 0 common, 1 uncommon, 2 rare, 3 epic, 4 legend.
// spots: indexes into SPOTS where the species can bite.
export const SPECIES = [
  // Lantern Pier + canal regulars
  { id:'sardine',  name:'Paper Sardine',     tier:0, min:0.1, max:0.5,  price:6,   hue:205, spots:[0,1],   blurb:'Folds itself into the net like a note.' },
  { id:'mullet',   name:'Copper Mullet',     tier:0, min:0.3, max:1.2,  price:9,   hue:28,  spots:[0,1,2], blurb:'Scales the colour of small change.' },
  { id:'goby',     name:'Bootlace Goby',     tier:0, min:0.1, max:0.4,  price:7,   hue:90,  spots:[0,2],   blurb:'Lives in lost shoes. Pays no rent.' },
  { id:'tilapia',  name:'Market Tilapia',    tier:0, min:0.4, max:1.6,  price:11,  hue:150, spots:[1,2],   blurb:'Haggles back. Always loses.' },
  { id:'catfish',  name:'Whisker Catfish',   tier:1, min:0.8, max:3.4,  price:16,  hue:260, spots:[1,2,3], blurb:'Tastes the river with its face.' },
  { id:'perch',    name:'Lantern Perch',     tier:1, min:0.5, max:2.0,  price:19,  hue:45,  spots:[0,1,4], blurb:'Glows faintly near festival lights.' },
  { id:'eel',      name:'Ribbon Eel',        tier:1, min:0.4, max:1.8,  price:22,  hue:320, spots:[1,3,5], blurb:'A signature the water keeps forging.' },
  { id:'crab',     name:'Tollkeeper Crab',   tier:1, min:0.3, max:1.1,  price:24,  hue:12,  spots:[0,2,3], blurb:'Charges one claw per crossing.' },
  // Mangrove + reef
  { id:'snapper',  name:'Ember Snapper',     tier:1, min:0.9, max:3.8,  price:21,  hue:8,   spots:[2,3],   blurb:'Warm to the touch, rude to the hook.' },
  { id:'grouper',  name:'Basement Grouper',  tier:2, min:2.0, max:8.5,  price:30,  hue:180, spots:[2,3,5], blurb:'Owns the reef. Lets you visit.' },
  { id:'puffer',   name:'Balloon Puffer',    tier:2, min:0.6, max:2.2,  price:34,  hue:55,  spots:[2,3],   blurb:'Inflates when complimented.' },
  { id:'ray',      name:'Kite Ray',          tier:2, min:1.5, max:6.0,  price:36,  hue:230, spots:[3,4],   blurb:'Flies slowly, underwater, on purpose.' },
  { id:'squid',    name:'Inkwell Squid',     tier:2, min:0.5, max:2.6,  price:38,  hue:285, spots:[3,4,5], blurb:'Writes its escape in black cursive.' },
  { id:'mackerel', name:'Comet Mackerel',    tier:1, min:0.6, max:2.4,  price:20,  hue:195, spots:[0,3,4], blurb:'Arrives fast, leaves faster.' },
  { id:'seahorse', name:'Pawnshop Seahorse', tier:2, min:0.1, max:0.3,  price:120, hue:330, spots:[2,4],   blurb:'Tiny, upright, priceless per gram.' },
  // Lighthouse deep water
  { id:'tuna',     name:'Lantern Tuna',      tier:2, min:4.0, max:14.0, price:33,  hue:215, spots:[4,5],   blurb:'A torpedo with festival paint.' },
  { id:'sword',    name:'Fencing Swordfish', tier:3, min:6.0, max:22.0, price:52,  hue:240, spots:[4,5],   blurb:'En garde. It always lunges first.' },
  { id:'opah',     name:'Moon Opah',         tier:3, min:3.0, max:11.0, price:58,  hue:350, spots:[4,5],   blurb:'A full moon that learned to swim.' },
  { id:'angler',   name:'Confessional Angler',tier:3,min:1.0, max:4.5,  price:64,  hue:160, spots:[5],     blurb:'Its lamp hears every secret.' },
  { id:'oarfish',  name:'Procession Oarfish',tier:3, min:5.0, max:18.0, price:61,  hue:0,   spots:[4,5],   blurb:'A parade of one, ten metres long.' },
  // Night-only and weather fish
  { id:'ghost',    name:'Ghost Koi',         tier:3, min:1.2, max:5.0,  price:72,  hue:190, spots:[1,5], night:true, blurb:'Only bites after the market sleeps.' },
  { id:'storm',    name:'Stormglass Herring',tier:2, min:0.4, max:1.4,  price:44,  hue:210, spots:[0,4], storm:true, blurb:'Its scales forecast rain.' },
  { id:'gold',     name:'Gilded Carp',       tier:3, min:1.0, max:4.0,  price:95,  hue:48,  spots:[1,2], blurb:'Solid luck, lightly breaded by fate.' },
  { id:'mirror',   name:'Mirror Dace',       tier:2, min:0.2, max:0.9,  price:49,  hue:200, spots:[1,4], blurb:'Shows you your casting face.' },
  // Legends — one per deep spot
  { id:'bell',     name:'The Sunken Bellfish', tier:4, min:8.0, max:16.0, price:160, hue:42, spots:[3], legend:true, blurb:'Rings once when it surfaces. Nobody agrees on the note.' },
  { id:'widow',    name:'Widow of the Lighthouse', tier:4, min:10.0, max:24.0, price:190, hue:275, spots:[4], legend:true, night:true, blurb:'She keeps the lamp. She keeps the deep.' },
  { id:'arcade',   name:'King of the Drowned Arcade', tier:4, min:14.0, max:32.0, price:240, hue:130, spots:[5], legend:true, blurb:'Still holding the high score from 1987.' },
  { id:'first',    name:'First Lantern',     tier:4, min:2.0, max:6.0,  price:300, hue:36,  spots:[0,1,2,3,4,5], legend:true, night:true, blurb:'The light every other lantern copies.' },
];
export const TIER_NAMES = ['Common', 'Uncommon', 'Rare', 'Epic', 'LEGEND'];
export const TIER_COLORS = ['#9fd8c9', '#7ee2a8', '#6fc3ff', '#c99aff', '#ffd75e'];

export const SPOTS = [
  { id:'pier',    name:'Lantern Pier',        unlock:0,    depth:'Shallow', desc:'Paper lanterns, patient sardines, first casts.', sky:[16,32,64], water:[10,52,74] },
  { id:'canal',   name:'Night Market Canal',  unlock:0,    depth:'Shallow', desc:'Between noodle boats and gossip. Koi at midnight.', sky:[24,18,58], water:[14,44,66] },
  { id:'mangrove',name:'Mangrove Steps',      unlock:150,  depth:'Roots',   desc:'Roots like staircases. Seahorses pawn their luck here.', sky:[10,40,44], water:[8,54,52] },
  { id:'reef',    name:'Sunken Tram Reef',    unlock:450,  depth:'Deep',    desc:'A tram that missed its stop in 1962. Something rings below.', sky:[12,26,70], water:[8,40,80] },
  { id:'light',   name:'Moonbell Lighthouse', unlock:1000, depth:'Open sea',desc:'Big water, bigger shadows. The Widow keeps the lamp.', sky:[8,16,52], water:[6,34,72] },
  { id:'arcade',  name:'The Drowned Arcade',  unlock:2000, depth:'Abyss',   desc:'Neon under black water. The King still holds high score.', sky:[20,8,44], water:[10,26,60] },
];

export const LURES = [
  { id:'bread',  name:'Bread Crumb',      cost:0,   bite:1.0,  rare:1.0, desc:'Honest. Mostly.' },
  { id:'worm',   name:'Glow Worm',        cost:40,  bite:1.25, rare:1.1, desc:'Bites come 25% sooner.' },
  { id:'shrimp', name:'Copper Shrimp',    cost:120, bite:1.15, rare:1.5, desc:'Rare fish notice copper.' },
  { id:'spoon',  name:'Festival Spoon',   cost:260, bite:1.35, rare:1.6, desc:'Spins like a parade.' },
  { id:'moth',   name:'Paper Moth',       cost:480, bite:1.2,  rare:2.1, desc:'Night fish cannot resist.' },
  { id:'bell',   name:'Tiny Bell',        cost:800, bite:1.45, rare:2.3, desc:'Rings under water. Legends listen.' },
  { id:'coin',   name:'Lucky Coin',       cost:1400,bite:1.3,  rare:3.0, desc:'Every fish wants its fortune told.' },
  { id:'lantern',name:'First-Light Lure', cost:2600,bite:1.6,  rare:3.8, desc:'A copy of the first lantern. Almost.' },
];

export const RODS = [
  { id:'bamboo', name:'Bamboo Pole',      cost:0,    power:1.0,  green:34, desc:'Bends. Forgives. Mostly.' },
  { id:'willow', name:'Willow Rod',       cost:180,  power:1.18, green:38, desc:'Wider green zone.' },
  { id:'carbon', name:'Carbon Rod',       cost:520,  power:1.38, green:42, desc:'Reels 38% harder.' },
  { id:'brass',  name:'Brass Reel Rod',   cost:1100, power:1.6,  green:46, desc:'The reel sings in tune.' },
  { id:'tide',   name:'Tidecaller Rod',   cost:2200, power:1.9,  green:52, desc:'The tide helps. A little.' },
  { id:'moon',   name:'Moonbell Rod',     cost:4200, power:2.3,  green:58, desc:'Forged under the lighthouse bell.' },
];

export const WEATHERS = [
  { id:'clear', name:'Clear',        bite:1.0,  rare:1.0, icon:'☾' },
  { id:'breeze',name:'Harbour Breeze',bite:1.15, rare:1.0, icon:'≋' },
  { id:'mist',  name:'Mist',         bite:0.9,  rare:1.5, icon:'☁' },
  { id:'rain',  name:'Warm Rain',    bite:1.3,  rare:1.2, icon:'☂' },
  { id:'storm', name:'Stormglass',   bite:1.1,  rare:1.9, icon:'⚡' },
];

// 12 quest kinds; 3 are dealt each day.
export const QUESTS = [
  { id:'q_catch6',  text:'Land 6 fish today',            goal:6,  kind:'catches', reward:60 },
  { id:'q_catch10', text:'Land 10 fish today',           goal:10, kind:'catches', reward:110 },
  { id:'q_rare2',   text:'Land 2 Rare-or-better fish',   goal:2,  kind:'rare',    reward:90 },
  { id:'q_kg15',    text:'Haul 15 kg of fish today',     goal:15, kind:'kg',      reward:80 },
  { id:'q_kg40',    text:'Haul 40 kg of fish today',     goal:40, kind:'kg',      reward:180 },
  { id:'q_perf2',   text:'2 Perfect catches (green ≥90%)',goal:2, kind:'perfect', reward:120 },
  { id:'q_coin300', text:'Earn 300 coins from fish',     goal:300,kind:'earned',  reward:100 },
  { id:'q_coin800', text:'Earn 800 coins from fish',     goal:800,kind:'earned',  reward:220 },
  { id:'q_species4',text:'Catch 4 different species',    goal:4,  kind:'species', reward:90 },
  { id:'q_big5',    text:'Land one fish over 5 kg',      goal:1,  kind:'big',     reward:130 },
  { id:'q_combo3',  text:'Reach a ×3 combo streak',      goal:3,  kind:'combo',   reward:100 },
  { id:'q_night3',  text:'Land 3 fish after 21:00',      goal:3,  kind:'night',   reward:110 },
];

export const RIVALS = [
  { name:'Old Tam',        title:'Pier Elder',        pace:0.55, hue:35 },
  { name:'Sister Bell',    title:'Lighthouse Keeper', pace:0.8,  hue:275 },
  { name:'Marco Two-Hooks',title:'Canal Hustler',     pace:0.95, hue:12 },
  { name:'Yuki',           title:'Mist Fisher',       pace:1.1,  hue:200 },
  { name:'Captain Ledger', title:'Counts Every Scale',pace:1.25, hue:150 },
  { name:'The Widow’s Nephew', title:'Deep Water',    pace:1.45, hue:320 },
  { name:'GRANDMA VOLT',   title:'Storm Chaser',      pace:1.7,  hue:55 },
];

export const SCORE_FORMULA = 'Score=coins+catches×40+bestkg×120+species×250+perfects×150';
