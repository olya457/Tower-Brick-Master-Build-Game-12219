export const assets = {
  logo: require('../assets/tower-brick-logo.png'),
  splash: require('../assets/skystack-sunset.png'),
  onboarding: [
    require('../assets/onboarding-stack.png'),
    require('../assets/onboarding-rewards.png'),
    require('../assets/onboarding-worlds.png'),
  ],
  blocks: [
    require('../assets/block-royal-blue.png'),
    require('../assets/block-amber.png'),
    require('../assets/block-crimson.png'),
    require('../assets/block-emerald.png'),
    require('../assets/block-sapphire.png'),
    require('../assets/block-golden-arches.png'),
    require('../assets/block-garden-arches.png'),
  ],
};
export const modes = [
  {
    id: 'skyline',
    name: 'Skyline Builder',
    tag: 'CITY CONSTRUCTOR',
    description: 'Build a brilliant skyline with precise timing.',
    min: 10,
    speed: 1,
    image: require('../assets/game-skyline.png'),
  },
  {
    id: 'golden',
    name: 'Golden Tower',
    tag: 'PREMIUM ARCHITECTURE',
    description: 'Construct a magnificent golden tower for greater rewards.',
    min: 100,
    speed: 1.15,
    image: require('../assets/game-golden.png'),
  },
  {
    id: 'neon',
    name: 'Neon Sky Rush',
    tag: 'ULTIMATE BUILDER',
    description: 'Master high-speed stacking in an electric future.',
    min: 250,
    speed: 1.3,
    image: require('../assets/game-neon.png'),
  },
] as const;
export type ModeId = (typeof modes)[number]['id'];
export const worlds = [
  {
    id: 'classic',
    name: 'Classic Construction',
    description: 'Modern cranes and blue skies.',
    price: 0,
    image: require('../assets/world-construction.png'),
  },
  {
    id: 'sunset',
    name: 'Golden Sunset City',
    description: 'Warm light over a future skyline.',
    price: 500,
    image: require('../assets/world-sunset.png'),
  },
  {
    id: 'neon',
    name: 'Neon Skyline',
    description: 'Electric blue city nights.',
    price: 500,
    image: require('../assets/world-neon.png'),
  },
  {
    id: 'crystal',
    name: 'Crystal Towers',
    description: 'Glowing structures in a fantasy world.',
    price: 750,
    image: require('../assets/world-crystal.png'),
  },
  {
    id: 'moon',
    name: 'Moonlight City',
    description: 'Build beneath a silver moon.',
    price: 1000,
    image: require('../assets/world-moonlight.png'),
  },
  {
    id: 'cloud',
    name: 'Kingdom Above',
    description: 'Your next adventure above the clouds.',
    price: 1500,
    image: require('../assets/world-cloud-kingdom.png'),
  },
  {
    id: 'future',
    name: 'Future Metropolis',
    description: 'A new era of architecture.',
    price: 2000,
    image: require('../assets/world-metropolis.png'),
  },
];
export const dailyRewards = [100, 200, 350, 500, 750, 1000, 1500];
export type Metric =
  | 'rounds'
  | 'highest'
  | 'blocks'
  | 'perfects'
  | 'modes'
  | 'earned'
  | 'cashouts'
  | 'purchases'
  | 'combo';
export const missions: {
  id: number;
  name: string;
  description: string;
  metric: Metric;
  target: number;
  bricks: number;
  xp: number;
}[] = [
  {
    id: 1,
    name: 'First Tower',
    description:
      'Complete your first SkyStack Architect game round and begin your building journey.',
    metric: 'rounds',
    target: 1,
    bricks: 100,
    xp: 25,
  },
  {
    id: 2,
    name: 'Rising Builder',
    description:
      'Reach floor 5 in a single game by successfully stacking blocks.',
    metric: 'highest',
    target: 5,
    bricks: 150,
    xp: 40,
  },
  {
    id: 3,
    name: 'Brick by Brick',
    description:
      'Successfully place 25 blocks across all SkyStack Architect games.',
    metric: 'blocks',
    target: 25,
    bricks: 200,
    xp: 50,
  },
  {
    id: 4,
    name: 'Perfect Timing',
    description:
      'Achieve 10 Perfect Drops by aligning blocks with excellent precision.',
    metric: 'perfects',
    target: 10,
    bricks: 250,
    xp: 60,
  },
  {
    id: 5,
    name: 'Tower Explorer',
    description:
      'Play all three available SkyStack Architect games at least once.',
    metric: 'modes',
    target: 3,
    bricks: 300,
    xp: 75,
  },
  {
    id: 6,
    name: 'Skilled Constructor',
    description:
      'Successfully build a tower reaching floor 10 in a single round.',
    metric: 'highest',
    target: 10,
    bricks: 350,
    xp: 80,
  },
  {
    id: 7,
    name: 'Brick Collector',
    description:
      'Collect a total of 1,000 Bricks from successful gameplay rewards.',
    metric: 'earned',
    target: 1000,
    bricks: 400,
    xp: 100,
  },
  {
    id: 8,
    name: 'Dedicated Builder',
    description:
      'Complete 20 SkyStack Architect game rounds across any available game mode.',
    metric: 'rounds',
    target: 20,
    bricks: 450,
    xp: 120,
  },
  {
    id: 9,
    name: 'Precision Master',
    description:
      'Achieve a total of 30 Perfect Drops during your building sessions.',
    metric: 'perfects',
    target: 30,
    bricks: 500,
    xp: 150,
  },
  {
    id: 10,
    name: 'Golden Architect',
    description: 'Reach floor 15 in a single round without missing a block.',
    metric: 'highest',
    target: 15,
    bricks: 650,
    xp: 180,
  },
  {
    id: 11,
    name: 'Smart Collector',
    description:
      'Successfully use the Cash Out feature 10 times to collect your virtual rewards.',
    metric: 'cashouts',
    target: 10,
    bricks: 700,
    xp: 200,
  },
  {
    id: 12,
    name: 'Background Hunter',
    description:
      'Purchase three different backgrounds from the Shop using your collected Bricks.',
    metric: 'purchases',
    target: 3,
    bricks: 800,
    xp: 220,
  },
  {
    id: 13,
    name: 'Tower Champion',
    description:
      'Build an impressive tower reaching floor 20 in a single game.',
    metric: 'highest',
    target: 20,
    bricks: 1000,
    xp: 250,
  },
  {
    id: 14,
    name: 'Master Builder',
    description:
      'Successfully stack a total of 250 blocks across all your games.',
    metric: 'blocks',
    target: 250,
    bricks: 1200,
    xp: 300,
  },
  {
    id: 15,
    name: 'Perfect Legend',
    description:
      'Achieve seven consecutive Perfect Drops in a single game without breaking your combo.',
    metric: 'combo',
    target: 7,
    bricks: 1500,
    xp: 400,
  },
  {
    id: 16,
    name: 'Tower Veteran',
    description:
      'Complete 100 SkyStack Architect game rounds and demonstrate your building experience.',
    metric: 'rounds',
    target: 100,
    bricks: 2000,
    xp: 500,
  },
  {
    id: 17,
    name: 'Ultimate Architect',
    description:
      'Reach floor 30 in a single game by carefully stacking moving blocks.',
    metric: 'highest',
    target: 30,
    bricks: 3000,
    xp: 750,
  },
  {
    id: 18,
    name: 'Brick Millionaire',
    description:
      'Earn a total of 100,000 Bricks from successful SkyStack Architect gameplay.',
    metric: 'earned',
    target: 100000,
    bricks: 5000,
    xp: 1000,
  },
  {
    id: 19,
    name: 'Tower Expert',
    description:
      'Achieve 100 Perfect Drops across all your SkyStack Architect games.',
    metric: 'perfects',
    target: 100,
    bricks: 1000,
    xp: 300,
  },
  {
    id: 20,
    name: 'Legendary Tower',
    description:
      'Reach floor 50 in a single game and become a legendary tower builder.',
    metric: 'highest',
    target: 50,
    bricks: 10000,
    xp: 2000,
  },
];
