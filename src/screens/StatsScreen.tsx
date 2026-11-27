import { Artwork } from '../components/Artwork';
import React, { useState } from 'react';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import { Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgGradient,
  Path,
  Stop,
  Line,
} from 'react-native-svg';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { TabParams } from '../navigation/types';
import { assets, modes, ModeId, worlds } from '../data/catalog';
import { metrics, useGame } from '../state/GameProvider';
import {
  Body,
  Button,
  Card,
  colors,
  format,
  Icon,
  Label,
  s,
  Screen,
  Title,
} from '../components/ui';
export default function StatsScreen({
  navigation,
}: BottomTabScreenProps<TabParams, 'Stats'>) {
  const { state } = useGame();
  const [mode, setMode] = useState<ModeId>('skyline');
  const data = metrics(state);
  const recent = state.rounds.slice(0, 10).reverse();
  const max = Math.max(1, ...recent.map(r => r.floor));
  const points = recent.map((r, i) => ({
    x: recent.length === 1 ? 160 : 10 + (i * 300) / (recent.length - 1),
    y: 140 - (r.floor / max) * 120,
  }));
  const line = points.map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ');
  const selected = state.rounds.filter(r => r.mode === mode);
  const spent =
    state.rounds.reduce((a, r) => a + r.bet, 0) +
    worlds
      .filter(w => state.owned.includes(w.id))
      .reduce((a, w) => a + w.price, 0);
  if (!state.rounds.length)
    return (
      <Screen>
        <View style={{ alignItems: 'center', gap: 20, paddingVertical: 40 }}>
          <Artwork
            source={assets.onboarding[0]}
            aspectRatio={0.75}
            style={{ width: '72%', maxWidth: 280, borderRadius: 24 }}
          />
          <Label>YOUR STORY STARTS HERE</Label>
          <Title>NO TOWERS BUILT YET</Title>
          <Text style={[s.body, { textAlign: 'center', maxWidth: 290 }]}>
            Complete your first SkyStack Architect round to unlock performance
            charts and detailed building insights.
          </Text>
          <View style={{ width: 220 }}>
            <Button
              title="PLAY NOW  →"
              onPress={() => navigation.navigate('Towers')}
            />
          </View>
        </View>
      </Screen>
    );
  return (
    <Screen>
      <View>
        <Label>PERFORMANCE CENTER</Label>
        <Title>TOWER STATISTICS</Title>
        <Body>Every block tells a story. Keep raising the bar.</Body>
      </View>
      <ResponsiveGrid minWidth={140} maxColumns={3}>
        {[
          [data.rounds, 'GAMES PLAYED', 'Towers'],
          [data.highest, 'HIGHEST TOWER', 'Trophy'],
          [
            Math.max(0, ...state.rounds.map(r => r.reward)),
            'BEST WIN',
            'Brick',
          ],
          [data.earned, 'BRICKS EARNED', 'Stats'],
          [spent, 'BRICKS SPENT', 'Shop'],
          [data.perfects, 'PERFECT DROPS', 'Target'],
        ].map(([value, label, icon]) => (
          <Card key={label} style={{ borderRadius: 15, gap: 10 }}>
            <Icon name={String(icon)} />
            <Text style={s.micro}>{label}</Text>
            <Text
              style={{ color: colors.white, fontSize: 25, fontWeight: '900' }}
            >
              {format(Number(value))}
            </Text>
          </Card>
        ))}
      </ResponsiveGrid>
      <Card>
        <View>
          <Label>RECENT FORM</Label>
          <Title small>Tower Height Progress</Title>
          <Body>
            Last {recent.length} rounds · highest{' '}
            {Math.max(0, ...recent.map(r => r.floor))} floors
          </Body>
        </View>
        <Svg width="100%" height={170} viewBox="0 0 320 160">
          <Defs>
            <SvgGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.accent} stopOpacity={0.45} />
              <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
            </SvgGradient>
          </Defs>
          {[20, 60, 100, 140].map(y => (
            <Line key={y} x1="0" y1={y} x2="320" y2={y} stroke="#795238" />
          ))}
          {points.length > 1 && (
            <Path
              d={`${line} L ${points[points.length - 1].x} 150 L ${
                points[0].x
              } 150 Z`}
              fill="url(#area)"
            />
          )}
          <Path d={line} fill="none" stroke={colors.accent} strokeWidth={2} />
          {points.map((p, i) => (
            <Circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={4}
              fill={colors.yellow}
              stroke={colors.bg}
              strokeWidth={2}
            />
          ))}
        </Svg>
      </Card>
      <Card style={s.row}>
        <View
          style={{
            width: 94,
            height: 94,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Svg width={94} height={94} style={{ position: 'absolute' }}>
            <Circle
              cx={47}
              cy={47}
              r={39}
              stroke="#795238"
              strokeWidth={7}
              fill="none"
            />
            <Circle
              cx={47}
              cy={47}
              r={39}
              stroke={colors.yellow}
              strokeWidth={7}
              fill="none"
              strokeDasharray={`${(245 * data.cashouts) / data.rounds} 245`}
              rotation={-90}
              origin="47,47"
            />
          </Svg>
          <Text
            style={{ color: colors.white, fontSize: 22, fontWeight: '900' }}
          >
            {Math.round((data.cashouts / data.rounds) * 100)}%
          </Text>
          <Text style={{ color: colors.muted, fontSize: 7 }}>CASH OUT</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Label>ROUND PERFORMANCE</Label>
          <Title small>{data.cashouts} successful builds</Title>
          <Body>
            {data.rounds - data.cashouts} failed rounds ·{' '}
            {(data.blocks / data.rounds).toFixed(1)} average floors
          </Body>
        </View>
      </Card>
      <Card>
        <Title small>Game comparison</Title>
        <View style={s.row}>
          {modes.map(m => (
            <View key={m.id} style={{ flex: 1 }}>
              <Button
                compact
                secondary={mode !== m.id}
                title={m.id.toUpperCase()}
                onPress={() => setMode(m.id)}
              />
            </View>
          ))}
        </View>
        <View style={s.row}>
          {[
            [selected.length, 'ROUNDS'],
            [Math.max(0, ...selected.map(r => r.floor)), 'HIGHEST'],
            [selected.reduce((a, r) => a + r.perfects, 0), 'PERFECTS'],
            [selected.reduce((a, r) => a + r.reward, 0), 'EARNED'],
          ].map(([value, label]) => (
            <View style={s.stat} key={label}>
              <Text style={[s.statValue, { fontSize: 18 }]}>
                {format(Number(value))}
              </Text>
              <Text style={[s.micro, { fontSize: 7 }]}>{label}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Title small>Recent rounds</Title>
      {state.rounds.slice(0, 20).map(round => (
        <Card
          key={round.id}
          style={[s.between, { borderRadius: 13, padding: 12 }]}
        >
          <View style={[s.row, { flex: 1 }]}>
            <Icon
              name={round.success ? 'Check' : 'Close'}
              color={round.success ? colors.yellow : colors.muted}
              size={20}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={{ color: colors.white, fontSize: 12, fontWeight: '700' }}
              >
                {modes.find(m => m.id === round.mode)?.name}
              </Text>
              <Text style={[s.micro, { fontSize: 8, letterSpacing: 0 }]}>
                {new Date(round.date).toLocaleString()}
              </Text>
            </View>
          </View>
          <View>
            <Text style={{ color: colors.white, fontSize: 11 }}>
              Floor {round.floor}
            </Text>
            <Text
              style={{
                color: round.success ? colors.yellow : colors.muted,
                fontSize: 12,
                fontWeight: '800',
              }}
            >
              {round.success ? `+${format(round.reward)}` : `−${round.bet}`}
            </Text>
          </View>
        </Card>
      ))}
    </Screen>
  );
}
