export const getGridMetrics = (
  width: number,
  minimum: number,
  maxColumns: number,
  gap = 12,
) => {
  const columns = Math.max(
    1,
    Math.min(maxColumns, Math.floor((width + gap) / (minimum + gap))),
  );
  return {
    columns,
    itemWidth: Math.max(0, (width - gap * (columns - 1)) / columns),
  };
};
export const getWindowLayout = (
  width: number,
  height: number,
  fontScale = 1,
) => ({
  compact: width < 370 || fontScale > 1.3,
  expanded: width >= 740 && fontScale <= 1.5,
  rail: width >= 900 && fontScale <= 1.3,
  padding: width < 370 ? 12 : width >= 740 ? 24 : 18,
  landscape: width > height,
});
export const GAME_WORLD = { width: 320, height: 400 };
export const getBoardViewport = (
  width: number,
  height: number,
  expanded: boolean,
) => {
  const availableWidth = Math.max(
    1,
    Math.min(expanded ? width - 340 : width, 440),
  );
  const availableHeight = Math.max(220, height - (expanded ? 160 : 250));
  const scale = Math.min(
    availableWidth / GAME_WORLD.width,
    availableHeight / GAME_WORLD.height,
  );
  return {
    scale,
    width: GAME_WORLD.width * scale,
    height: GAME_WORLD.height * scale,
  };
};
