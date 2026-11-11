import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { assets } from '../data/catalog';
import { Button, colors, Label, Title } from '../components/ui';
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
  const { expanded, height, insets, padding } = useLayout();
  return (
    <View style={styles.root}>
      <SkylineGlow />
      <ScrollView
        bounces={false}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 1100,
            alignSelf: 'center',
            flexDirection: expanded ? 'row' : 'column',
            alignItems: 'stretch',
          }}
        >
          <Reveal trigger={index} style={{ width: expanded ? '48%' : '100%' }}>
            <Image
              source={assets.onboarding[index]}
              style={{
                width: '100%',
                height: expanded
                  ? Math.max(360, height - insets.top - insets.bottom)
                  : Math.max(230, height * 0.5),
              }}
              resizeMode="cover"
            />
          </Reveal>
          <LinearGradient
            colors={['#0e2033', '#080f1b']}
            style={[
              styles.panel,
              {
                padding: expanded ? 32 : padding + 8,
                marginTop: expanded ? 0 : -24,
                paddingTop: expanded ? 40 : 30,
                paddingBottom: Math.max(30, insets.bottom + 16),
              },
            ]}
          >
            <Reveal trigger={index} style={{ gap: 16, alignItems: 'center' }}>
              <Label>WELCOME TO TOWER RUSH</Label>
              <Title>{slides[index].title}</Title>
              <Text style={styles.text}>{slides[index].text}</Text>
              <View style={styles.dots}>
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
            </Reveal>
          </LinearGradient>
        </View>
      </ScrollView>
      <SafeAreaView edges={['top', 'right']} style={styles.skip}>
        <Pressable onPress={onboard} hitSlop={16} accessibilityRole="button">
          <Text style={styles.skipText}>SKIP</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  panel: {
    flex: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    justifyContent: 'center',
  },
  text: {
    color: colors.muted,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 23,
  },
  dots: { flexDirection: 'row', gap: 6, marginVertical: 10 },
  dot: { width: 6, height: 6, borderRadius: 6, backgroundColor: '#496681' },
  active: { width: 24, backgroundColor: colors.yellow },
  skip: { position: 'absolute', right: 30, top: 14 },
  skipText: { color: colors.muted, fontSize: 10, letterSpacing: 2 },
});
