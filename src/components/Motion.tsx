import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  AppState,
  Easing,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
const MotionContext = createContext(false);
const FocusContext = createContext(true);
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [reduced, setReduced] = useState(true);
  const [foreground, setForeground] = useState(
    AppState.currentState === 'active',
  );
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(value => {
        if (alive) setReduced(value);
      })
      .catch(() => {});
    const accessibility = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduced,
    );
    const lifecycle = AppState.addEventListener('change', value =>
      setForeground(value === 'active'),
    );
    return () => {
      alive = false;
      accessibility.remove();
      lifecycle.remove();
    };
  }, []);
  return (
    <MotionContext.Provider value={!reduced && foreground}>
      {children}
    </MotionContext.Provider>
  );
}
export function MotionScope({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <FocusContext.Provider value={active}>{children}</FocusContext.Provider>
  );
}
export function useMotion() {
  const enabled = useContext(MotionContext);
  const focused = useContext(FocusContext);
  return enabled && focused;
}
export function useEntrance(delay = 0, trigger: unknown = 0) {
  const enabled = useMotion();
  const value = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    value.stopAnimation();
    if (!enabled) {
      value.setValue(1);
      return;
    }
    value.setValue(0);
    const animation = Animated.timing(value, {
      toValue: 1,
      duration: 450,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [enabled, value, delay, trigger]);
  return {
    opacity: value,
    transform: [
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
    ],
  };
}
export function Reveal({
  children,
  style,
  delay = 0,
  trigger = 0,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  trigger?: unknown;
}) {
  const motion = useEntrance(delay, trigger);
  return <Animated.View style={[style, motion]}>{children}</Animated.View>;
}
export function SkylineGlow() {
  const enabled = useMotion();
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled) {
      progress.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: 6500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: 6500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [enabled, progress]);
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          width: 280,
          height: 280,
          top: 100,
          right: -100,
          borderRadius: 140,
          backgroundColor: '#ee9b4d',
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.025, 0.065],
          }),
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -55],
              }),
            },
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.3],
              }),
            },
          ],
        }}
      />
      {[0, 1, 2, 3, 4].map(i => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: `${12 + i * 18}%`,
            top: 90 + i * 72,
            width: 4,
            height: 4,
            borderRadius: 2,
            backgroundColor: i % 2 ? '#ffda55' : '#ffb16a',
            opacity: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0.12, 0.35],
            }),
            transform: [
              {
                translateY: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -18 - i * 5],
                }),
              },
            ],
          }}
        />
      ))}
    </View>
  );
}
