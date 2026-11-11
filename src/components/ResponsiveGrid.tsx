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
  const { itemWidth } = getGridMetrics(
    width,
    minWidth * Math.max(1, fontScale),
    maxColumns,
    gap,
  );
  return (
    <View
      onLayout={event => setWidth(event.nativeEvent.layout.width)}
      style={{ width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap }}
    >
      {Children.toArray(children).map((child, index) => (
        <View
          key={React.isValidElement(child) ? child.key ?? index : index}
          style={{ width: width ? itemWidth : '100%' }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}
