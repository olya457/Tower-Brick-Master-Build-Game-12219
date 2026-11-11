import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import { worlds } from '../data/catalog';
import { useGame } from '../state/GameProvider';
import {
  Body,
  Button,
  Card,
  colors,
  format,
  Icon,
  Label,
  Popup,
  s,
  Screen,
  Title,
} from '../components/ui';
export default function ShopScreen() {
  const { state, purchase, equip } = useGame();
  const [ownedOnly, setOwnedOnly] = useState(false);
  const [selected, setSelected] = useState<(typeof worlds)[number] | null>(
    null,
  );
  const [notice, setNotice] = useState({ title: '', text: '' });
  const action = () => {
    if (!selected) return;
    if (state.owned.includes(selected.id)) {
      equip(selected.id);
      setNotice({
        title: 'WORLD EQUIPPED',
        text: `${selected.name} will appear in every Tower Rush game.`,
      });
      setSelected(null);
    } else if (purchase(selected.id)) {
      setNotice({
        title: 'BACKGROUND UNLOCKED!',
        text: `${selected.name} has been added to your collection.`,
      });
      setSelected(null);
    }
  };
  return (
    <Screen>
      <View>
        <Label>CUSTOMIZE YOUR WORLD</Label>
        <Title>BACKGROUND SHOP</Title>
        <Body>Turn every build into a new adventure.</Body>
      </View>
      <View style={[s.row, { marginTop: 16 }]}>
        <Button
          compact
          secondary={ownedOnly}
          title="ALL WORLDS"
          onPress={() => setOwnedOnly(false)}
        />
        <Button
          compact
          secondary={!ownedOnly}
          title={`OWNED ${state.owned.length}`}
          onPress={() => setOwnedOnly(true)}
        />
      </View>
      <ResponsiveGrid minWidth={140} maxColumns={4}>
        {worlds
          .filter(w => !ownedOnly || state.owned.includes(w.id))
          .map(world => (
            <Pressable
              key={world.id}
              onPress={() => setSelected(world)}
              style={{ width: '100%' }}
            >
              <Card
                style={{
                  padding: 0,
                  borderRadius: 15,
                  borderColor:
                    state.equipped === world.id ? colors.yellow : colors.border,
                }}
              >
                <View>
                  <Image
                    source={world.image}
                    style={{ width: '100%', aspectRatio: 1 }}
                  />
                  {state.equipped === world.id && (
                    <Text
                      style={{
                        position: 'absolute',
                        top: 8,
                        left: 6,
                        color: '#152235',
                        backgroundColor: colors.yellow,
                        padding: 5,
                        borderRadius: 5,
                        fontSize: 8,
                        fontWeight: '800',
                      }}
                    >
                      ✓ EQUIPPED
                    </Text>
                  )}
                </View>
                <View style={{ padding: 10, gap: 9 }}>
                  <Text
                    style={{
                      color: colors.white,
                      fontSize: 15,
                      fontWeight: '600',
                    }}
                  >
                    {world.name}
                  </Text>
                  <Text
                    style={[
                      s.body,
                      { fontSize: 10, lineHeight: 15, minHeight: 30 },
                    ]}
                  >
                    {world.description}
                  </Text>
                  <View style={s.between}>
                    <Text
                      style={{
                        fontSize: 10,
                        color: colors.yellow,
                        fontWeight: '800',
                      }}
                    >
                      {world.price ? `▰ ${format(world.price)}` : 'FREE'}
                    </Text>
                    <Text
                      style={{
                        color: colors.blue,
                        fontSize: 9,
                        fontWeight: '800',
                      }}
                    >
                      {state.equipped === world.id
                        ? 'ACTIVE'
                        : state.owned.includes(world.id)
                        ? 'EQUIP'
                        : 'BUY'}
                    </Text>
                  </View>
                </View>
              </Card>
            </Pressable>
          ))}
      </ResponsiveGrid>
      <Modal
        visible={!!selected}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
      >
        <View style={s.overlay}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          >
            {selected && (
              <Card
                style={{
                  padding: 0,
                  width: '100%',
                  maxWidth: 420,
                  alignSelf: 'center',
                }}
              >
                <View>
                  <Image
                    source={selected.image}
                    style={{ width: '100%', aspectRatio: 1.1 }}
                  />
                  <Pressable
                    accessibilityLabel="Close preview"
                    onPress={() => setSelected(null)}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: 12,
                      backgroundColor: '#142b43',
                      padding: 8,
                      borderRadius: 10,
                    }}
                  >
                    <Icon name="Close" color={colors.white} />
                  </Pressable>
                </View>
                <View style={{ padding: 18, gap: 14 }}>
                  <Label>ENVIRONMENT PREVIEW</Label>
                  <Title small>{selected.name}</Title>
                  <Body>{selected.description}</Body>
                  {!state.owned.includes(selected.id) &&
                    state.balance < selected.price && (
                      <Body>
                        Earn {format(selected.price - state.balance)} more
                        Bricks to unlock this world.
                      </Body>
                    )}
                  <Button
                    disabled={
                      state.equipped === selected.id ||
                      (!state.owned.includes(selected.id) &&
                        state.balance < selected.price)
                    }
                    title={
                      state.equipped === selected.id
                        ? 'CURRENTLY EQUIPPED'
                        : state.owned.includes(selected.id)
                        ? 'EQUIP WORLD'
                        : `UNLOCK FOR ${format(selected.price)} BRICKS`
                    }
                    onPress={action}
                  />
                </View>
              </Card>
            )}
          </ScrollView>
        </View>
      </Modal>
      <Popup
        visible={!!notice.title}
        title={notice.title}
        description={notice.text}
        button="AWESOME"
        onClose={() => setNotice({ title: '', text: '' })}
      />
    </Screen>
  );
}
