import React, { useState } from 'react';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { missions } from '../data/catalog';
import { metrics, useGame } from '../state/GameProvider';
import {
  Body,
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
export default function ProfileScreen() {
  const { state, rename, claimMission } = useGame();
  const stats = metrics(state);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(state.name);
  const [reward, setReward] = useState<(typeof missions)[number] | null>(null);
  return (
    <Screen>
      <Card>
        <View style={s.row}>
          <View style={[s.iconBox, { width: 58, height: 58 }]}>
            <Icon name="Brick" color={colors.yellow} size={35} />
          </View>
          <View style={{ flex: 1 }}>
            <Label>MASTER BUILDER PROFILE</Label>
            <Pressable
              onPress={() => {
                setName(state.name);
                setEditing(true);
              }}
              accessibilityLabel="Edit nickname"
              style={s.row}
            >
              <View style={{ flexShrink: 1 }}>
                <Title small>{state.name}</Title>
              </View>
              <Icon name="Edit" size={17} />
            </Pressable>
            <Body>Level {Math.floor(state.xp / 100) + 1} Architect</Body>
          </View>
        </View>
        <View
          style={[
            s.between,
            { padding: 12, backgroundColor: '#321c12', borderRadius: 9 },
          ]}
        >
          <Text style={s.micro}>TOTAL BALANCE</Text>
          <Text style={{ color: colors.yellow, fontWeight: '900' }}>
            ▰ {format(state.balance)}
          </Text>
        </View>
        <View style={s.between}>
          <Text style={s.micro}>LEVEL {Math.floor(state.xp / 100) + 1}</Text>
          <Text style={s.micro}>{state.xp % 100} / 100 XP</Text>
        </View>
        <Progress value={(state.xp % 100) / 100} />
      </Card>
      <Card style={s.row}>
        {[
          [state.claimed.length, 'MISSIONS'],
          [stats.highest, 'BEST FLOOR'],
          [stats.perfects, 'PERFECTS'],
        ].map(([value, label]) => (
          <View key={label} style={s.stat}>
            <Text style={s.statValue}>{value}</Text>
            <Text style={s.micro}>{label}</Text>
          </View>
        ))}
      </Card>
      <View>
        <Label>PERMANENT CHALLENGES</Label>
        <View style={s.between}>
          <Title small>Builder Missions</Title>
          <Text style={s.micro}>{state.claimed.length}/20</Text>
        </View>
      </View>
      <ResponsiveGrid minWidth={300} maxColumns={2}>
        {missions.map(m => {
          const value = Math.min(stats[m.metric], m.target);
          const claimed = state.claimed.includes(m.id);
          const ready = value === m.target && !claimed;
          return (
            <Card
              key={m.id}
              style={{
                borderRadius: 15,
                borderColor: ready ? '#b37b42' : colors.border,
              }}
            >
              <View style={s.row}>
                <View style={s.iconBox}>
                  <Icon name={claimed ? 'Check' : 'Target'} />
                </View>
                <View style={{ flex: 1 }}>
                  <Title small>{m.name}</Title>
                  <Body>{m.description}</Body>
                </View>
              </View>
              <View style={s.row}>
                <View style={{ flex: 1 }}>
                  <Progress value={value / m.target} />
                </View>
                <Text style={s.micro}>
                  {format(value)} / {format(m.target)}
                </Text>
              </View>
              <View style={s.between}>
                <View>
                  <Text
                    style={{
                      color: colors.yellow,
                      fontWeight: '800',
                      fontSize: 12,
                    }}
                  >
                    ▰ {format(m.bricks)}{' '}
                    <Text style={{ color: colors.accent, fontSize: 10 }}>
                      {' '}
                      +{m.xp} XP
                    </Text>
                  </Text>
                </View>
                <Button
                  compact
                  disabled={!ready}
                  secondary={claimed || !ready}
                  title={
                    claimed
                      ? '✓ CLAIMED'
                      : ready
                      ? 'CLAIM REWARD'
                      : 'IN PROGRESS'
                  }
                  onPress={() => {
                    if (claimMission(m.id)) setReward(m);
                  }}
                />
              </View>
            </Card>
          );
        })}
      </ResponsiveGrid>
      <Modal
        visible={editing}
        transparent
        animationType="fade"
        onRequestClose={() => setEditing(false)}
      >
        <KeyboardAvoidingView
          style={s.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
            keyboardShouldPersistTaps="handled"
          >
            <Card style={{ width: '100%', maxWidth: 460, alignSelf: 'center' }}>
              <View style={s.between}>
                <Label>PLAYER IDENTITY</Label>
                <Pressable
                  onPress={() => setEditing(false)}
                  accessibilityLabel="Cancel nickname edit"
                >
                  <Icon name="Close" />
                </Pressable>
              </View>
              <Title small>EDIT NICKNAME</Title>
              <Body>Choose a name between 3 and 20 characters.</Body>
              <TextInput
                accessibilityLabel="Nickname"
                value={name}
                onChangeText={setName}
                maxLength={20}
                autoFocus
                autoCorrect={false}
                placeholder="Your nickname"
                placeholderTextColor={colors.muted}
                style={s.input}
              />
              <Text style={[s.micro, { textAlign: 'right' }]}>
                {name.trim().length}/20 CHARACTERS
              </Text>
              <View style={s.row}>
                <View style={{ flex: 1 }}>
                  <Button
                    secondary
                    title="CANCEL"
                    onPress={() => setEditing(false)}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Button
                    disabled={name.trim().length < 3}
                    title="SAVE NAME"
                    onPress={() => {
                      rename(name);
                      setEditing(false);
                    }}
                  />
                </View>
              </View>
            </Card>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
      <Popup
        visible={!!reward}
        title="MISSION COMPLETE!"
        description={`+${format(reward?.bricks || 0)} Bricks and +${
          reward?.xp || 0
        } XP collected.`}
        onClose={() => setReward(null)}
      />
    </Screen>
  );
}
