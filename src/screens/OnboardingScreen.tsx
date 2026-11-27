import React, { useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { assets } from '../data/catalog';
import { Button, colors } from '../components/ui';
import { Reveal, SkylineGlow } from '../components/Motion';
import { useLayout } from '../hooks/useLayout';
import { useGame } from '../state/GameProvider';
const slides = [
  {
    title: 'BUILD HIGHER, WIN BIGGER',
    text: 'Drop moving blocks with perfect timing, construct impressive towers, and increase your rewards with every successful floor.',
  },
  {
    title: 'EARN BRICKS AND UNLOCK MORE',
    text: 'Collect virtual Bricks by completing challenges, claiming daily rewards, and reaching new tower heights.',
  },
  {
    title: 'CREATE YOUR PERFECT TOWER WORLD',
    text: 'Unlock beautiful backgrounds, track your records, complete missions, and explore building guides in the Academy.',
  },
];
export default function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const { onboard } = useGame();
  const { expanded, height, width, insets, compact } = useLayout();
  const contentWidth = Math.min(width - insets.left - insets.right, 1100);
  const mediaWidth = expanded ? contentWidth * 0.46 : contentWidth;
  const panelWidth = expanded ? contentWidth - mediaWidth : contentWidth;
  const heroHeight = expanded
    ? Math.max(260, height - insets.top - insets.bottom - 140)
    : Math.min(520, Math.max(220, height * (height < 700 ? 0.52 : 0.58)));
  return (
    <View style={styles.root}>
      <LinearGradient
        pointerEvents="none"
        colors={colors.background}
        style={StyleSheet.absoluteFill}
      />
      <SkylineGlow />
      <ScrollView
        style={styles.scroll}
        contentInsetAdjustmentBehavior="never"
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View
          style={{
            width: contentWidth,
            alignSelf: 'center',
            flexDirection: expanded ? 'row' : 'column',
          }}
        >
          <Reveal trigger={index} style={{ width: mediaWidth }}>
            <Image
              source={assets.onboarding[index]}
              resizeMode="cover"
              style={{ width: mediaWidth, height: heroHeight }}
            />
          </Reveal>
          <View
            style={[
              styles.panel,
              {
                width: panelWidth,
                marginTop: expanded ? 0 : -24,
                paddingHorizontal: compact ? 20 : 28,
                paddingTop: expanded ? 40 : 30,
              },
            ]}
          >
            <LinearGradient
              pointerEvents="none"
              colors={['#874623', '#2e190f']}
              style={StyleSheet.absoluteFill}
            />
            <Reveal trigger={index} style={styles.copy}>
              <Text style={styles.eyebrow}>WELCOME TO SkyStack Architect</Text>
              <Text
                accessibilityRole="header"
                style={[
                  styles.title,
                  {
                    fontSize: compact ? 27 : 31,
                    lineHeight: compact ? 33 : 38,
                  },
                ]}
              >
                {slides[index].title}
              </Text>
              <Text style={styles.text}>{slides[index].text}</Text>
            </Reveal>
          </View>
        </View>
      </ScrollView>
      <View
        style={[
          styles.footer,
          {
            paddingBottom: Math.max(16, insets.bottom + 10),
            paddingHorizontal: Math.max(
              24,
              insets.left + 16,
              insets.right + 16,
            ),
          },
        ]}
      >
        <View style={styles.footerContent}>
          <View
            accessibilityLabel={`Introduction ${index + 1} of 3`}
            style={styles.dots}
          >
            {slides.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, index === i && styles.active]}
              />
            ))}
          </View>
          <Button
            title={index === 2 ? 'START PLAYING  →' : 'CONTINUE  →'}
            onPress={() => (index === 2 ? onboard() : setIndex(index + 1))}
          />
        </View>
      </View>
      <Pressable
        onPress={onboard}
        accessibilityRole="button"
        accessibilityLabel="Skip introduction"
        style={[styles.skip, { top: insets.top + 8, right: insets.right + 20 }]}
      >
        <Text style={styles.skipText}>SKIP</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  panel: {
    minWidth: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 24,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  copy: { width: '100%', minWidth: 0, gap: 14 },
  eyebrow: {
    width: '100%',
    color: colors.accent,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.7,
    textAlign: 'center',
    lineHeight: 15,
  },
  title: {
    width: '100%',
    flexShrink: 1,
    color: colors.white,
    textAlign: 'center',
    fontFamily:
      Platform.OS === 'ios'
        ? 'AvenirNextCondensed-Regular'
        : 'sans-serif-condensed',
  },
  text: {
    width: '100%',
    flexShrink: 1,
    color: colors.muted,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 21,
  },
  footer: { backgroundColor: colors.bg, paddingTop: 10, alignItems: 'center' },
  footerContent: { width: '100%', maxWidth: 420, gap: 18 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 6, backgroundColor: '#a27554' },
  active: { width: 24, backgroundColor: colors.yellow },
  skip: {
    position: 'absolute',
    minWidth: 52,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2e160dcc',
    borderRadius: 12,
  },
  skipText: { color: '#ffe1c1', fontSize: 10, letterSpacing: 2 },
});
