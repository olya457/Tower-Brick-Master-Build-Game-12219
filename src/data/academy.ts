export type AcademyItem = {
  id: string;
  title: string;
  summary: string;
  category: 'Play smarter' | 'Architecture';
  kind: 'Guide' | 'Article' | 'Video';
  publisher: string;
  image: number;
  url?: string;
  sections?: { title: string; text: string }[];
};
export const academy: AcademyItem[] = [
  {
    id: 'timing',
    title: 'Find your perfect drop',
    summary:
      'A practical routine for reading the moving block and building a reliable rhythm.',
    category: 'Play smarter',
    kind: 'Guide',
    publisher: 'SkyStack Architect · Offline guide',
    image: require('../assets/onboarding-stack.png'),
    sections: [
      {
        title: 'Watch the edges',
        text: 'Follow the moving block relative to the block below it. Aim to bring their centres together. A Perfect Drop keeps the full width and aligns the new block to its support.',
      },
      {
        title: 'Build a rhythm, then reset it',
        text: 'The first floors give you room to practise. Speed increases at higher floors, so watch the next block before tapping again. There is no countdown: you can let the block make another pass.',
      },
      {
        title: 'Protect your remaining width',
        text: 'An off-centre drop trims away the overhang. The next block inherits the surviving width. A narrow tower needs a more precise tap; chasing the previous rhythm can make the next drop harder.',
      },
      {
        title: 'Try this next round',
        text: 'Start Skyline Builder with the smallest entry. Wait for the first block to cross the platform twice before dropping. After each successful landing, notice whether the support stayed wide or became narrow.',
      },
    ],
  },
  {
    id: 'cash-out',
    title: 'Continue or collect?',
    summary:
      'Understand your entry, your current multiplier and what Cash Out actually saves.',
    category: 'Play smarter',
    kind: 'Guide',
    publisher: 'SkyStack Architect · Offline guide',
    image: require('../assets/onboarding-rewards.png'),
    sections: [
      {
        title: 'One entry per round',
        text: 'Starting a round deducts your selected entry from your virtual Bricks balance. The number shown during play is a potential reward. It is not added to your balance until you choose Cash Out.',
      },
      {
        title: 'A decision after every floor',
        text: 'After a block lands successfully, you can collect or continue. The multiplier is 1.10 at floor 1, 2.00 at floor 5 and 5.00 at floor 10. Your reward is your entry multiplied by the current multiplier, plus any earned combo bonus.',
      },
      {
        title: 'Know what a miss means',
        text: 'A miss ends the round without a payout. Leaving an active round has the same result. Previous rewards already collected remain yours. These are virtual game points, with no real-money value.',
      },
      {
        title: 'Choose a goal before starting',
        text: 'You can practise a short tower, aim for a mission milestone or work on precision. Choosing a small goal makes it easier to decide when your current round has achieved what you wanted.',
      },
    ],
  },
  {
    id: 'builder-progress',
    title: 'Make every build count',
    summary:
      'Use missions, daily rewards and your statistics to plan your next building session.',
    category: 'Play smarter',
    kind: 'Guide',
    publisher: 'SkyStack Architect · Offline guide',
    image: require('../assets/onboarding-worlds.png'),
    sections: [
      {
        title: 'Read your own results',
        text: 'The Statistics screen shows completed rounds, your highest tower and Perfect Drops. The height chart uses your last ten rounds. Compare the three modes to see where you build most consistently.',
      },
      {
        title: 'Claim completed missions',
        text: 'Mission progress follows your real rounds and purchases. A completed mission unlocks a Claim Reward button in Profile. Claiming it adds Bricks and XP once. Completed floors also grant XP when a round ends.',
      },
      {
        title: 'Build a daily habit',
        text: 'Daily rewards can be claimed once per local calendar day. Consecutive days move you through seven reward amounts. Missing a day restarts the sequence; completing day seven starts a new cycle on your next consecutive day.',
      },
      {
        title: 'Create your world',
        text: 'Purchase a background in the Shop, then equip it for future rounds. Backgrounds change the scenery, not your alignment or collision rules. Pick the world you enjoy building in.',
      },
    ],
  },
  {
    id: 'burj-video',
    title: "How the world's tallest skyscraper was built",
    summary:
      'Explore the architecture and engineering behind the Burj Khalifa with Alex Gendler.',
    category: 'Architecture',
    kind: 'Video',
    publisher: 'TED-Ed · English',
    image: require('../assets/world-metropolis.png'),
    url: 'https://www.ted.com/talks/alex_gendler_how_the_world_s_tallest_skyscraper_was_built',
  },
  {
    id: 'wood-video',
    title: 'Could we build a wooden skyscraper?',
    summary:
      'Stefan Al explores how timber structures compare with steel and concrete towers.',
    category: 'Architecture',
    kind: 'Video',
    publisher: 'TED-Ed · English',
    image: require('../assets/world-cloud-kingdom.png'),
    url: 'https://www.ted.com/talks/stefan_al_could_we_build_a_wooden_skyscraper',
  },
  {
    id: 'mile-video',
    title: 'Will there ever be a mile-high skyscraper?',
    summary:
      'Discover the ideas and engineering challenges behind exceptionally tall buildings.',
    category: 'Architecture',
    kind: 'Video',
    publisher: 'TED-Ed · English',
    image: require('../assets/world-neon.png'),
    url: 'https://www.ted.com/talks/stefan_al_will_there_ever_be_a_mile_high_skyscraper',
  },
  {
    id: 'height-criteria',
    title: 'How tall buildings are measured',
    summary:
      'Explore architectural height, occupied floors and the criteria used to classify tall buildings.',
    category: 'Architecture',
    kind: 'Article',
    publisher: 'The Skyscraper Center · English',
    image: require('../assets/world-sunset.png'),
    url: 'https://www.skyscrapercenter.com/criteria',
  },
];
