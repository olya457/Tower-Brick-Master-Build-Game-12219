import {
  GAME_WORLD,
  getBoardViewport,
  getGridMetrics,
  getWindowLayout,
} from '../src/layout/metrics';
import { placeBlock } from '../src/game/engine';
test.each([280, 320, 375, 540, 744, 900, 1100])(
  'grid fits a %i point window without overflow',
  width => {
    const { columns, itemWidth } = getGridMetrics(width, 140, 4);
    expect(itemWidth * columns + (columns - 1) * 12).toBeLessThanOrEqual(
      width + 0.01,
    );
    expect(columns).toBeGreaterThanOrEqual(1);
  },
);
test('larger text naturally reduces the column count', () => {
  expect(getGridMetrics(744, 280, 3).columns).toBe(2);
  expect(getGridMetrics(744, 280 * 1.5, 3).columns).toBe(1);
});
test('compact and unfolded windows select different layouts', () => {
  expect(getWindowLayout(320, 568).compact).toBe(true);
  expect(getWindowLayout(744, 900).expanded).toBe(true);
  expect(getWindowLayout(1024, 768).rail).toBe(true);
  expect(getWindowLayout(1024, 768, 1.7).rail).toBe(false);
});
test.each([
  [320, 548, false],
  [375, 600, false],
  [744, 820, true],
  [1000, 600, true],
] as const)(
  'board fits %i by %i without changing collision geometry',
  (width, height, expanded) => {
    const viewport = getBoardViewport(width, height, expanded);
    expect(viewport.width).toBeLessThanOrEqual(width);
    expect(viewport.height).toBeLessThanOrEqual(height);
    expect(viewport.width / viewport.scale).toBeCloseTo(GAME_WORLD.width);
    const support = { x: 80, width: 160 };
    expect(placeBlock(support, { x: 84, width: 160 }).result).toBe('PERFECT');
  },
);
