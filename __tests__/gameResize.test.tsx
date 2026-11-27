import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Modal } from 'react-native';
import GameScreen from '../src/screens/GameScreen';
let mockLayout = {
  width: 375,
  height: 667,
  expanded: false,
  insets: { top: 20, bottom: 0, left: 0, right: 0 },
};
const mockStart = jest.fn(() => ({ id: 'round' }));
const mockFinish = jest.fn();
jest.mock('react-native-linear-gradient', () => require('react-native').View);
jest.mock('../src/hooks/useLayout', () => ({ useLayout: () => mockLayout }));
jest.mock('@react-navigation/native', () => ({ usePreventRemove: jest.fn() }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
}));
jest.mock('../src/state/GameProvider', () => ({
  useGame: () => ({
    state: { balance: 5000, xp: 0, equipped: 'classic' },
    start: mockStart,
    progress: jest.fn(),
    finish: mockFinish,
  }),
}));
jest.mock('../src/components/Motion', () => ({
  useMotion: () => false,
  Reveal: require('react-native').View,
  SkylineGlow: () => null,
}));
jest.mock('../src/components/ui', () => {
  const ReactModule = require('react');
  const component = (name: string) => (props: { children?: React.ReactNode }) =>
    ReactModule.createElement(name, props, props.children);
  return {
    Body: component('Body'),
    Button: component('Button'),
    Card: component('Card'),
    Icon: component('Icon'),
    Title: component('Title'),
    colors: { bg: '#070f1b', yellow: '#ffd33e', white: '#fff' },
    s: {},
    format: String,
  };
});
test('folding an active game pauses it without restarting or settling the round', async () => {
  const frame = jest
    .spyOn(globalThis, 'requestAnimationFrame')
    .mockImplementation(() => 1);
  const cancel = jest
    .spyOn(globalThis, 'cancelAnimationFrame')
    .mockImplementation(() => {});
  const props = {
    route: { key: 'game', name: 'Game', params: { mode: 'skyline' } },
    navigation: { goBack: jest.fn(), dispatch: jest.fn() },
  } as unknown as React.ComponentProps<typeof GameScreen>;
  let renderer!: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(<GameScreen {...props} />);
  });
  const button = () =>
    renderer.root.findAll(
      node =>
        node.type === ('Button' as unknown) &&
        node.props.title === 'START BUILDING  →',
    )[0];
  await act(async () => button().props.onPress());
  expect(mockStart).toHaveBeenCalledTimes(1);
  mockLayout = { ...mockLayout, width: 900, height: 740, expanded: true };
  await act(async () => renderer.update(<GameScreen {...props} />));
  expect(
    renderer.root
      .findAllByType(Modal)
      .some(
        modal =>
          modal.props.visible &&
          modal.findAll(node => node.props.children === 'GAME PAUSED').length >
            0,
      ),
  ).toBe(true);
  expect(mockStart).toHaveBeenCalledTimes(1);
  expect(mockFinish).not.toHaveBeenCalled();
  await act(async () => renderer.unmount());
  frame.mockRestore();
  cancel.mockRestore();
});
