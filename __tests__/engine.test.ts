import { multiplier, placeBlock, speedForFloor } from '../src/game/engine';
test('perfect drops preserve width and align to the previous block', () => {
  expect(placeBlock({ x: 100, width: 160 }, { x: 107, width: 160 })).toEqual({
    result: 'PERFECT',
    gameOver: false,
    x: 100,
    width: 160,
  });
});
test.each([
  [120, 'GREAT', 140],
  [150, 'GOOD', 110],
  [210, 'CRITICAL', 50],
  [250, 'MISS', 10],
  [270, 'MISS', 0],
])('classifies and trims an offset at %i', (x, result, width) => {
  expect(placeBlock({ x: 100, width: 160 }, { x, width: 160 })).toMatchObject({
    result,
    width,
    gameOver: result === 'MISS',
  });
});
test('left-hand overhang is trimmed at the support edge', () => {
  expect(
    placeBlock({ x: 100, width: 160 }, { x: 40, width: 160 }),
  ).toMatchObject({ x: 100, width: 100, result: 'GOOD' });
});
test('multiplier follows the payout table and continues beyond floor 20', () => {
  expect([1, 2, 5, 10, 15, 20, 30, 50].map(multiplier)).toEqual([
    1.1, 1.25, 2, 5, 10, 20, 80, 1280,
  ]);
});
test('speed increases at the specified floor boundaries', () => {
  expect([0, 3, 6, 10, 15, 20].map(speedForFloor)).toEqual([
    120, 150, 190, 230, 270, 300,
  ]);
});
