import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameProvider, useGame } from '../src/state/GameProvider';
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn().mockResolvedValue(null),
    setItem: jest.fn().mockResolvedValue(undefined),
  },
}));
let store: ReturnType<typeof useGame>;
function Probe() {
  store = useGame();
  return null;
}
let renderer: TestRenderer.ReactTestRenderer;
beforeEach(async () => {
  jest.clearAllMocks();
  await act(async () => {
    renderer = TestRenderer.create(
      <GameProvider>
        <Probe />
      </GameProvider>,
    );
  });
});
afterEach(async () => {
  await act(async () => renderer.unmount());
});
test('starts with an empty history and grants only the initial balance', () => {
  expect(store.state.balance).toBe(5000);
  expect(store.state.rounds).toEqual([]);
  expect(store.ready).toBe(true);
});
test('daily reward can only be collected once per local day', async () => {
  await act(async () => {
    expect(store.claimDaily()).toBe(100);
    expect(store.claimDaily()).toBe(0);
  });
  expect(store.state.balance).toBe(5100);
});
test('round entry and payout cannot be applied twice', async () => {
  await act(async () => {
    expect(store.start('skyline', 100)).not.toBeNull();
    expect(store.start('skyline', 100)).toBeNull();
    store.progress(2, 1, 1);
    store.finish(125, true);
    store.finish(125, true);
  });
  expect(store.state.balance).toBe(5025);
  expect(store.state.rounds).toHaveLength(1);
  expect(store.state.rounds[0]).toMatchObject({
    floor: 2,
    perfects: 1,
    reward: 125,
  });
});
test('locked missions and repeat claims do not credit a reward', async () => {
  await act(async () => {
    expect(store.claimMission(1)).toBe(false);
    store.start('skyline', 10);
    store.finish(0, false);
    expect(store.claimMission(1)).toBe(true);
    expect(store.claimMission(1)).toBe(false);
  });
  expect(store.state.balance).toBe(5090);
  expect(store.state.xp).toBe(25);
});
test('purchases charge once and only owned worlds can be equipped', async () => {
  await act(async () => {
    store.equip('sunset');
    expect(store.purchase('sunset')).toBe(true);
    expect(store.purchase('sunset')).toBe(false);
    store.equip('sunset');
  });
  expect(store.state.balance).toBe(4500);
  expect(store.state.equipped).toBe('sunset');
  expect(AsyncStorage.setItem).toHaveBeenCalled();
});
test('invalid and unaffordable entries are rejected', async () => {
  await act(async () => {
    expect(store.start('golden', 10)).toBeNull();
    expect(store.start('skyline', 6000)).toBeNull();
    expect(store.start('skyline', NaN)).toBeNull();
  });
  expect(store.state.balance).toBe(5000);
});
test('abandoned persisted round is settled without refund on relaunch', async () => {
  await act(async () => {
    store.start('skyline', 100);
    store.progress(3, 2, 2);
  });
  const saved = JSON.stringify(store.state);
  await act(async () => renderer.unmount());
  (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(saved);
  await act(async () => {
    renderer = TestRenderer.create(
      <GameProvider>
        <Probe />
      </GameProvider>,
    );
  });
  expect(store.state.balance).toBe(4900);
  expect(store.state.active).toBeNull();
  expect(store.state.xp).toBe(15);
  expect(store.state.rounds[0]).toMatchObject({
    floor: 3,
    reward: 0,
    success: false,
  });
});

test('Academy bookmarks and read markers persist independently of game rewards', async () => {
  await act(async () => {
    store.toggleArticle('timing');
    store.markArticleRead('timing');
    store.markArticleRead('timing');
    store.toggleArticle('missing');
  });
  expect(store.state.savedArticles).toEqual(['timing']);
  expect(store.state.readArticles).toEqual(['timing']);
  expect(store.state.balance).toBe(5000);
  const saved = JSON.stringify(store.state);
  await act(async () => renderer.unmount());
  (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(saved);
  await act(async () => {
    renderer = TestRenderer.create(
      <GameProvider>
        <Probe />
      </GameProvider>,
    );
  });
  expect(store.state.savedArticles).toEqual(['timing']);
  await act(async () => store.toggleArticle('timing'));
  expect(store.state.savedArticles).toEqual([]);
});
test('existing saved games migrate to an empty Academy list without resetting progress', async () => {
  const legacy = Object.fromEntries(
    Object.entries(store.state).filter(
      ([key]) => key !== 'savedArticles' && key !== 'readArticles',
    ),
  );
  await act(async () => renderer.unmount());
  (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
    JSON.stringify({ ...legacy, balance: 3210, name: 'Returning Builder' }),
  );
  await act(async () => {
    renderer = TestRenderer.create(
      <GameProvider>
        <Probe />
      </GameProvider>,
    );
  });
  expect(store.state.balance).toBe(3210);
  expect(store.state.name).toBe('Returning Builder');
  expect(store.state.savedArticles).toEqual([]);
});
