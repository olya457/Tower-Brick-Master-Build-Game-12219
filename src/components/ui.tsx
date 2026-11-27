import React, { useContext, useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  StyleProp,
  Platform,
  TextStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import { useGame } from '../state/GameProvider';
import { useIsFocused } from '@react-navigation/native';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { useLayout } from '../hooks/useLayout';
import {
  MotionScope,
  Reveal,
  SkylineGlow,
  useEntrance,
  useMotion,
} from './Motion';
export const colors = {
  bg: '#24120c',
  background: ['#a85225', '#60331e', '#24120c'],
  panel: '#48291c',
  border: '#8a593b',
  accent: '#ffc184',
  yellow: '#ffd080',
  muted: '#e2bfa4',
  white: '#fff6e9',
};
export const format = (value: number) => value.toLocaleString('en-US');
export function Icon({
  name,
  color = colors.accent,
  size = 24,
}: {
  name: string;
  color?: string;
  size?: number;
}) {
  if (name === 'Brick') {
    return (
      <Svg width={size} height={size} viewBox="0 0 40 34">
        <Path d="M20 5 37 11 37 22 20 16Z" fill="#168cc9" />
        <Path d="M13 10 20 5 37 11 30 17Z" fill="#56dcff" />
        <Path d="M13 10 30 17 30 27 13 20Z" fill="#0570ae" />
        <Path d="M19 4 24 2 28 4 23 7Z" fill="#9aeaff" />
        <Path d="M19 4v4l4 2V7Z" fill="#22b8ef" />
        <Path d="M23 7 28 4v4l-5 2Z" fill="#0089c9" />
        <Path d="M2 19 23 23 23 33 2 28Z" fill="#ffc52b" />
        <Path d="M2 19 12 13 33 17 23 23Z" fill="#ffe367" />
        <Path d="M23 23 33 17v10l-10 6Z" fill="#e59b0b" />
        <Path d="M7 15v5l5 1v-5ZM18 17v5l5 1v-5Z" fill="#edb312" />
        <Path d="m7 15 5-3 5 1-5 3Zm11 2 5-3 5 1-5 3Z" fill="#fff29b" />
        <Path d="m12 16 5-3v5l-5 3Zm11 2 5-3v5l-5 3Z" fill="#d5960a" />
      </Svg>
    );
  }
  const paths: Record<string, string> = {
    Learn:
      'M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3V4ZM12 6v16M6 8h3M15 8h3M6 12h3M15 12h3',
    Home: 'M3 11 12 3l9 8M5 10v11h14V10M9 21v-7h6v7',
    Towers: 'M6 21V7h12v14M9 7V3h6v4M3 21h18M10 11h4M10 15h4M10 19h4',
    Shop: 'M4 8h16l-1 13H5L4 8ZM8 8V3h8v5M9 12v5M15 12v5',
    Stats: 'M3 21h19M6 17V9M12 17V3M18 17v-5',
    Profile: 'M4 21v-2a8 8 0 0 1 16 0v2',
    Trophy:
      'M8 3h8v7a4 4 0 0 1-8 0V3ZM8 5H4v3a4 4 0 0 0 4 4M16 5h4v3a4 4 0 0 1-4 4M12 14v6M8 21h8',
    Lock: 'M7 10V7a5 5 0 0 1 10 0v3M6 10h12v11H6Z',
    Check: 'm5 12 4 4L20 5',
    Back: 'm15 5-7 7 7 7',
    Close: 'm6 6 12 12M18 6 6 18',
    Edit: 'm4 16 12-12 4 4L8 20H4v-4Z',
  };
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'Profile' && <Circle cx="12" cy="6" r="4" />}
      {name === 'Target' ? (
        <>
          <Circle cx="12" cy="12" r="9" />
          <Circle cx="12" cy="12" r="4" />
        </>
      ) : (
        <Path d={paths[name] || paths.Towers} />
      )}
    </Svg>
  );
}
export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={s.label}>{children}</Text>;
}
export function Title({
  children,
  small = false,
}: {
  children: React.ReactNode;
  small?: boolean;
}) {
  const { compact } = useLayout();
  return (
    <Text
      style={[
        s.title,
        {
          fontSize: small ? 23 : compact ? 27 : 31,
          lineHeight: small ? 29 : compact ? 33 : 37,
        },
      ]}
    >
      {children}
    </Text>
  );
}
export function Body({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  return <Text style={[s.body, style]}>{children}</Text>;
}
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const motion = useEntrance();
  return (
    <Animated.View style={[s.card, style, motion]}>
      <LinearGradient
        pointerEvents="none"
        colors={['#603721', '#351d14']}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </Animated.View>
  );
}
export function Button({
  title,
  onPress,
  disabled = false,
  secondary = false,
  compact = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
  compact?: boolean;
}) {
  const enabled = useMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue: enabled ? toValue : 1,
      useNativeDriver: true,
      speed: 28,
      bounciness: 4,
    }).start();
  };
  useEffect(() => () => scale.stopAnimation(), [scale]);
  return (
    <Pressable
      onPressIn={() => animate(0.965)}
      onPressOut={() => animate(1)}
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        { opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        !compact && { width: '100%' },
      ]}
    >
      <Animated.View
        style={[
          s.button,
          compact && { minHeight: 44, paddingHorizontal: 12 },
          secondary && { borderColor: colors.border },
          { overflow: 'hidden', transform: [{ scale }] },
        ]}
      >
        <LinearGradient
          pointerEvents="none"
          colors={secondary ? ['#75452c', '#4c2b1c'] : ['#ffdc9b', '#f5a34d']}
          style={StyleSheet.absoluteFill}
        />
        <Text
          style={[
            s.buttonText,
            secondary && { color: colors.accent },
            compact && { fontSize: 10 },
          ]}
        >
          {title}
        </Text>
      </Animated.View>
    </Pressable>
  );
}
export function Progress({ value }: { value: number }) {
  const progress = useRef(new Animated.Value(0)).current;
  const enabled = useMotion();
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: Math.max(0, Math.min(1, value)),
      duration: enabled ? 600 : 0,
      useNativeDriver: false,
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, value, enabled]);
  return (
    <View style={s.track}>
      <Animated.View
        style={{
          width: progress.interpolate({
            inputRange: [0, 1],
            outputRange: ['0%', '100%'],
          }),
          height: 4,
        }}
      >
        <LinearGradient
          colors={['#e98535', '#ffd299']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ height: 4, borderRadius: 4 }}
        />
      </Animated.View>
    </View>
  );
}
export function Header() {
  const { state } = useGame();
  return (
    <View style={s.header}>
      <View style={s.row}>
        <View style={s.iconBox}>
          <Icon name="Profile" size={20} />
        </View>
        <Text style={s.level}>LVL {Math.floor(state.xp / 100) + 1}</Text>
      </View>
      <View style={s.balance}>
        <Icon name="Brick" color={colors.yellow} size={23} />
        <Text style={s.balanceText}>{format(state.balance)}</Text>
        <Text style={s.micro}>BRICKS</Text>
      </View>
    </View>
  );
}
export function Screen({
  children,
  header = true,
}: {
  children: React.ReactNode;
  header?: boolean;
}) {
  const focused = useIsFocused();
  const { padding, insets, landscape } = useLayout();
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  return (
    <MotionScope active={focused}>
      <View style={s.fill}>
        <LinearGradient
          pointerEvents="none"
          colors={colors.background}
          locations={[0, 0.4, 1]}
          style={StyleSheet.absoluteFill}
        />
        <SkylineGlow />
        <SafeAreaView edges={['top', 'left', 'right']} style={s.fill}>
          {header && <Header />}
          <ScrollView
            contentContainerStyle={[
              s.content,
              {
                paddingHorizontal: padding,
                paddingBottom:
                  tabBarHeight === undefined || landscape
                    ? 32 + insets.bottom
                    : 108 + insets.bottom,
                width: '100%',
                maxWidth: 1100,
                alignSelf: 'center',
              },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <Reveal style={{ gap: 18 }}>{children}</Reveal>
          </ScrollView>
        </SafeAreaView>
      </View>
    </MotionScope>
  );
}
export function Popup({
  visible,
  title,
  description,
  onClose,
  button = 'COLLECT',
  children,
}: {
  visible: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  button?: string;
  children?: React.ReactNode;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={s.overlay}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={s.dialog}>
            <View style={s.rewardIcon}>
              <Icon name="Brick" size={36} color={colors.yellow} />
            </View>
            <Label>SkyStack Architect REWARD</Label>
            <Title small>{title}</Title>
            {description && (
              <Text style={[s.body, { textAlign: 'center' }]}>
                {description}
              </Text>
            )}
            {children}
            <Button title={button} onPress={onClose} />
          </Card>
        </ScrollView>
      </View>
    </Modal>
  );
}
export const s = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: 18, paddingBottom: 32, gap: 18 },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: { flexWrap: 'wrap', flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#613a26',
  },
  level: { color: colors.accent, fontWeight: '700', fontSize: 12 },
  balance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#351e14',
  },
  balanceText: { color: colors.white, fontSize: 15, fontWeight: '900' },
  micro: { color: colors.muted, fontSize: 8, letterSpacing: 1 },
  label: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 6,
  },
  title: {
    fontFamily:
      Platform.OS === 'ios'
        ? 'AvenirNextCondensed-Regular'
        : 'sans-serif-condensed',
    fontSize: 31,
    color: colors.white,
    lineHeight: 37,
  },
  body: { color: colors.muted, fontSize: 12, lineHeight: 20 },
  card: {
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
    overflow: 'hidden',
  },
  button: {
    minHeight: 50,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 2,
    borderColor: '#ffe4b8',
  },
  buttonText: {
    color: '#32190e',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  track: {
    height: 4,
    backgroundColor: '#29150e',
    borderRadius: 4,
    overflow: 'hidden',
  },
  overlay: {
    flex: 1,
    backgroundColor: '#180c08ef',
    justifyContent: 'center',
    padding: 16,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    padding: 24,
    alignItems: 'center',
    gap: 18,
  },
  rewardIcon: {
    width: 74,
    height: 74,
    borderRadius: 24,
    backgroundColor: '#70452b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stat: { flex: 1, alignItems: 'center', gap: 6 },
  statValue: { color: colors.yellow, fontSize: 22, fontWeight: '900' },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: '#2e190f',
    color: colors.white,
    padding: 14,
    width: '100%',
  },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
});
