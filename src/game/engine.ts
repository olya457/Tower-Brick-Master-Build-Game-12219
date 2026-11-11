export type Block = { x: number; width: number };
export const INITIAL_WIDTH = 160;
export function placeBlock(previous: Block, current: Block) {
  const left = Math.max(previous.x, current.x);
  const overlap = Math.max(
    0,
    Math.min(previous.x + previous.width, current.x + current.width) - left,
  );
  const offset = Math.abs(
    previous.x + previous.width / 2 - current.x - current.width / 2,
  );
  if (!overlap || overlap < INITIAL_WIDTH * 0.08)
    return { result: 'MISS', gameOver: true, x: left, width: overlap };
  if (offset <= previous.width * 0.05)
    return { result: 'PERFECT', gameOver: false, ...previous };
  const accuracy = overlap / previous.width;
  return {
    result: accuracy >= 0.8 ? 'GREAT' : accuracy >= 0.5 ? 'GOOD' : 'CRITICAL',
    gameOver: false,
    x: left,
    width: overlap,
  };
}
export function multiplier(floor: number) {
  const values = [1, 1.1, 1.25, 1.45, 1.7, 2, 2.4, 2.9, 3.5, 4.2, 5];
  return floor <= 10
    ? values[floor]
    : Number((5 * Math.pow(2, (floor - 10) / 5)).toFixed(2));
}
export const speedForFloor = (floor: number) =>
  floor < 3
    ? 120
    : floor < 6
    ? 150
    : floor < 10
    ? 190
    : floor < 15
    ? 230
    : floor < 20
    ? 270
    : 300;
