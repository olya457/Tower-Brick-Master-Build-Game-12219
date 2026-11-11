import React from 'react';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import { Image, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootParams } from '../navigation/types';
import { modes } from '../data/catalog';
import {
  Body,
  Button,
  Card,
  colors,
  Label,
  s,
  Screen,
  Title,
} from '../components/ui';
export default function TowersScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootParams>>();
  return (
    <Screen>
      <View>
        <Label>CHOOSE YOUR CHALLENGE</Label>
        <Title>BUILD BEYOND LIMITS</Title>
        <Body>Every floor raises the reward. How high will you go?</Body>
      </View>
      <ResponsiveGrid minWidth={280} maxColumns={3}>
        {modes.map((mode, i) => (
          <Card key={mode.id} style={{ padding: 0 }}>
            <View>
              <Image
                source={mode.image}
                style={{ width: '100%', aspectRatio: 2 }}
              />
              <Text
                style={{
                  position: 'absolute',
                  top: 12,
                  left: 15,
                  fontSize: 40,
                  fontWeight: '900',
                  color: '#ffffffbb',
                }}
              >
                0{i + 1}
              </Text>
            </View>
            <View style={{ padding: 16, gap: 12 }}>
              <View>
                <Label>{mode.tag}</Label>
                <Title small>{mode.name}</Title>
                <Body>{mode.description}</Body>
              </View>
              <View
                style={[
                  s.between,
                  { backgroundColor: '#081523', padding: 12, borderRadius: 8 },
                ]}
              >
                <Text style={s.micro}>
                  ENTRY{' '}
                  <Text style={{ color: colors.yellow }}>
                    {mode.min} BRICKS
                  </Text>
                </Text>
                <Text style={s.micro}>
                  {i === 0 ? 'CLASSIC' : i === 1 ? 'FAST' : 'EXPERT'}
                </Text>
                <Text style={s.micro}>∞ FLOORS</Text>
              </View>
              <Button
                title={`PLAY ${mode.name.toUpperCase()}  →`}
                onPress={() => navigation.navigate('Game', { mode: mode.id })}
              />
            </View>
          </Card>
        ))}
      </ResponsiveGrid>
      <Button
        secondary
        title="BUILD YOUR KNOWLEDGE  →"
        onPress={() => navigation.navigate('Academy')}
      />
      <Body>
        Virtual Bricks only. No real money, deposits, or withdrawals. Entry
        Bricks are spent when a round starts.
      </Body>
    </Screen>
  );
}
