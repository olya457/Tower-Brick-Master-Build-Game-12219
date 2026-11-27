import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootParams } from '../navigation/types';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import {
  AppState,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { TabParams } from '../navigation/types';
import { assets, dailyRewards } from '../data/catalog';
import { dailyStatus, dayKey, metrics, useGame } from '../state/GameProvider';
import {
  Button,
  Card,
  colors,
  format,
  Icon,
  Label,
  Popup,
  Progress,
  s,
  Screen,
  Title,
} from '../components/ui';
export default function HomeScreen({
  navigation,
}: BottomTabScreenProps<TabParams, 'Home'>) {
  const root = useNavigation<NativeStackNavigationProp<RootParams>>();
  const { state, claimDaily } = useGame();
  const [reward, setReward] = useState(0);
  const [, tick] = useState(0);
  React.useEffect(() => {
    const interval = setInterval(() => tick(n => n + 1), 30000);
    const subscription = AppState.addEventListener('change', () =>
      tick(n => n + 1),
    );
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);
  const daily = dailyStatus(state);
  const stats = metrics(state);
  const today = state.rounds.filter(r => dayKey(new Date(r.date)) === dayKey());
  return (
    <Screen>
      <ImageBackground
        source={assets.onboarding[0]}
        style={styles.hero}
        imageStyle={{ borderRadius: 22 }}
      >
        <View pointerEvents="none" style={styles.heroShade} />
        <View style={styles.heroContent}>
          <Label>THE SKY IS YOURS</Label>
          <Title>WELCOME TO</Title>
          <Text style={styles.heroTitle}>SkyStack Architect</Text>
          <Text
            style={[
              s.body,
              { maxWidth: 210, marginVertical: 12, color: '#fff0df' },
            ]}
          >
            Stack with precision. Rise above the city. Claim legendary rewards.
          </Text>
          <View style={{ width: 145 }}>
            <Button
              title="▷  PLAY NOW"
              onPress={() => navigation.navigate('Towers')}
            />
          </View>
        </View>
      </ImageBackground>
      <Card>
        <View style={s.between}>
          <View style={s.row}>
            <View style={s.iconBox}>
              <Icon name="Profile" />
            </View>
            <View>
              <Text style={s.micro}>BUILDER PROFILE</Text>
              <Title small>{state.name}</Title>
              <Text style={{ color: colors.accent, fontSize: 10 }}>
                Level {Math.floor(state.xp / 100) + 1} Architect
              </Text>
            </View>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Icon name="Trophy" color={colors.yellow} />
            <Text style={s.statValue}>{stats.highest}</Text>
            <Text style={s.micro}>BEST FLOOR</Text>
          </View>
        </View>
        <View style={s.between}>
          <Text style={s.micro}>XP {state.xp % 100} / 100</Text>
          <Text style={s.micro}>{state.xp % 100}%</Text>
        </View>
        <Progress value={(state.xp % 100) / 100} />
      </Card>
      <View>
        <Label>COME BACK & BUILD</Label>
        <View style={s.between}>
          <Title small>Daily Rewards</Title>
          <Text style={styles.streak}>♨ {daily.streak} day streak</Text>
        </View>
      </View>
      <ResponsiveGrid minWidth={66} maxColumns={7} gap={8}>
        {dailyRewards.map((amount, i) => {
          const claimed = daily.claimedToday
            ? i <= daily.index
            : i < daily.index;
          const available = !daily.claimedToday && i === daily.index;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`Day ${i + 1}: ${amount} Bricks, ${
                available ? 'claim' : claimed ? 'claimed' : 'locked'
              }`}
              disabled={!available}
              onPress={() => setReward(claimDaily())}
              style={[
                styles.daily,
                i === 6 && { flexGrow: 1 },
                available && { borderColor: colors.yellow },
                claimed && { backgroundColor: '#56331f' },
              ]}
            >
              <Text style={s.micro}>DAY {i + 1}</Text>
              <Icon
                name={claimed ? 'Check' : available ? 'Brick' : 'Lock'}
                color={
                  available
                    ? colors.yellow
                    : claimed
                    ? colors.accent
                    : '#c49a79'
                }
                size={24}
              />
              <Text style={styles.amount}>{format(amount)}</Text>
              <Text
                style={[
                  styles.status,
                  { color: available ? colors.yellow : colors.muted },
                ]}
              >
                {claimed ? 'CLAIMED' : available ? 'CLAIM' : 'LOCKED'}
              </Text>
            </Pressable>
          );
        })}
      </ResponsiveGrid>
      <View>
        <Label>QUICK LAUNCH</Label>
        <Title small>Build Your Legacy</Title>
      </View>
      {(
        [
          {
            tab: 'Towers',
            title: 'Tower Games',
            text: 'Three challenges await',
            icon: 'Towers',
            action: 'PLAY',
          },
          {
            tab: 'Shop',
            title: 'Background Shop',
            text: 'Shape your world',
            icon: 'Shop',
            action: 'EXPLORE',
          },
          {
            tab: 'Profile',
            title: 'Builder Missions',
            text: '20 permanent challenges',
            icon: 'Target',
            action: 'VIEW',
          },
        ] as const
      ).map(item => (
        <Pressable key={item.tab} onPress={() => navigation.navigate(item.tab)}>
          <Card style={s.between}>
            <View style={s.row}>
              <View style={s.iconBox}>
                <Icon name={item.icon} />
              </View>
              <View>
                <Title small>{item.title}</Title>
                <Text style={s.micro}>{item.text}</Text>
              </View>
            </View>
            <Text style={styles.link}>{item.action} →</Text>
          </Card>
        </Pressable>
      ))}
      <Card>
        <Label>BUILDER ACADEMY</Label>
        <Title small>Learn. Build. Reach higher.</Title>
        <Text style={s.body}>
          Explore offline game guides and English articles and videos about real
          towers.
        </Text>
        <Button
          title="EXPLORE THE ACADEMY  →"
          onPress={() => root.navigate('Academy')}
        />
      </Card>
      <Card>
        <Title small>Today's activity</Title>
        <View style={s.row}>
          {[
            [today.length, 'TOWERS PLAYED'],
            [Math.max(0, ...today.map(r => r.floor)), 'BEST FLOOR'],
            [today.reduce((a, r) => a + r.reward, 0), 'BRICKS EARNED'],
          ].map(([value, label]) => (
            <View key={label} style={s.stat}>
              <Text style={s.statValue}>{format(Number(value))}</Text>
              <Text style={[s.micro, { fontSize: 7 }]}>{label}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Popup
        visible={reward > 0}
        title="DAILY REWARD!"
        description={`${format(reward)} Bricks added to your balance.`}
        onClose={() => setReward(0)}
      />
    </Screen>
  );
}
const styles = StyleSheet.create({
  hero: {
    minHeight: 255,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(43, 20, 10, 0.65)',
  },
  heroContent: {
    width: '100%',
    minHeight: 255,
    padding: 20,
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 29, fontWeight: '900', color: colors.yellow },
  streak: {
    color: colors.yellow,
    backgroundColor: '#63391d',
    padding: 8,
    borderRadius: 10,
    fontSize: 10,
  },
  daily: {
    minHeight: 108,
    padding: 10,
    gap: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#43271b',
    borderRadius: 14,
  },
  amount: { color: colors.white, fontWeight: '800', fontSize: 13 },
  status: { fontSize: 7, letterSpacing: 0.7, fontWeight: '700' },
  link: { color: colors.accent, fontSize: 9, fontWeight: '800' },
});
