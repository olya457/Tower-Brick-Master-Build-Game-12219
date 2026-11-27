import React from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { colors, Icon } from '../components/ui';
export default function FloatingTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const rail = width > height;
  const barHeight = Math.min(360, height - insets.top - insets.bottom - 40);
  const barWidth = Math.min(460, width - insets.left - insets.right - 40);
  return (
    <View
      style={[
        styles.bar,
        rail
          ? {
              width: 68,
              height: barHeight,
              left: insets.left + 20,
              top:
                insets.top +
                (height - insets.top - insets.bottom - barHeight) / 2,
              flexDirection: 'column',
              paddingHorizontal: 0,
              paddingVertical: 8,
            }
          : {
              width: barWidth,
              left:
                insets.left +
                (width - insets.left - insets.right - barWidth) / 2,
              bottom: insets.bottom + 20,
            },
      ]}
    >
      {state.routes.map((route, index) => {
        const selected = state.index === index;
        const options = descriptors[route.key].options;
        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!selected && !event.defaultPrevented)
            navigation.navigate(route.name, route.params);
        };
        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityLabel={options.tabBarAccessibilityLabel ?? route.name}
            accessibilityState={{ selected }}
            onPress={onPress}
            onLongPress={() =>
              navigation.emit({ type: 'tabLongPress', target: route.key })
            }
            style={({ pressed }) => [
              styles.item,
              rail && { width: '100%', height: undefined },
              { opacity: pressed ? 0.65 : 1 },
            ]}
          >
            <View style={[styles.icon, selected && styles.selected]}>
              <Icon
                name={route.name}
                color={selected ? colors.yellow : '#d9b292'}
                size={26}
              />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    backgroundColor: '#362016',
    borderWidth: 1.5,
    borderColor: '#9a6845',
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 10,
  },
  item: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: '#704124' },
});
