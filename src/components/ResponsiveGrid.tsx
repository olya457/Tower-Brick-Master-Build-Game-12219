import React, { Children, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { getGridMetrics } from '../layout/metrics';
export function ResponsiveGrid({
  children,
  minWidth = 260,
  maxColumns = 3,
  gap = 12,
}: {
  children: React.ReactNode;
  minWidth?: number;
  maxColumns?: number;
  gap?: number;
}) {
  const [width, setWidth] = useState(0);
  const { fontScale } = useWindowDimensions();
  const { columns } = getGridMetrics(
    width,
    minWidth * Math.max(1, fontScale),
    maxColumns,
    gap,
  );
  const items = Children.toArray(children);
  const rows = Array.from({ length: Math.ceil(items.length / columns) }, (_, i) =>
    items.slice(i * columns, (i + 1) * columns),
  );
  return (
    <View
      onLayout={event => setWidth(event.nativeEvent.layout.width)}
      style={{ width: '100%', gap }}
    >
      {/* Explicit rows avoid Android rounding fractional widths onto a new line. */}
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={{ flexDirection: 'row', gap }}>
          {Array.from({ length: columns }, (_, columnIndex) => {
            const child = row[columnIndex];
            return (
              <View
                key={React.isValidElement(child) ? child.key : columnIndex}
                style={{ flex: 1, minWidth: 0 }}
              >
                {child}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
