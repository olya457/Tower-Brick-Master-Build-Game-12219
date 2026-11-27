import React, { useState } from 'react';
import { Image, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootParams } from '../navigation/types';
import { academy } from '../data/academy';
import { useGame } from '../state/GameProvider';
import {
  Body,
  Button,
  Card,
  colors,
  Label,
  Screen,
  s,
  Title,
} from '../components/ui';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
export default function AcademyScreen({
  navigation,
}: NativeStackScreenProps<RootParams, 'Academy'>) {
  const { state, toggleArticle } = useGame();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const items = academy.filter(
    item =>
      (filter === 'All' ||
        (filter === 'Saved'
          ? state.savedArticles.includes(item.id)
          : item.kind === filter)) &&
      `${item.title} ${item.summary} ${item.publisher}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <Screen>
      <View style={s.row}>
        <Button
          compact
          secondary
          title="‹ BACK"
          onPress={() => navigation.goBack()}
        />
        <Label>BUILD YOUR KNOWLEDGE</Label>
      </View>
      <View>
        <Title>BUILDER ACADEMY</Title>
        <Body>Sharpen your timing. Explore the real world of towers.</Body>
      </View>
      <TextInput
        accessibilityLabel="Search Academy"
        placeholder="Search guides, architecture, videos…"
        placeholderTextColor={colors.muted}
        value={query}
        onChangeText={setQuery}
        style={s.input}
        autoCorrect={false}
      />
      <View style={s.row}>
        {['All', 'Guide', 'Article', 'Video', 'Saved'].map(value => (
          <Button
            key={value}
            compact
            secondary={filter !== value}
            title={value.toUpperCase()}
            onPress={() => setFilter(value)}
          />
        ))}
      </View>
      <Body>
        Original guides work offline. External English articles and videos open
        in your browser and require internet access.
      </Body>
      {items.length ? (
        <ResponsiveGrid minWidth={270} maxColumns={3}>
          {items.map(item => (
            <Card key={item.id} style={{ padding: 0 }}>
              <Image
                source={item.image}
                style={{ width: '100%', height: 165 }}
              />
              <View style={{ padding: 16, gap: 12 }}>
                <Label>
                  {item.kind.toUpperCase()} · {item.category.toUpperCase()}
                </Label>
                <Title small>{item.title}</Title>
                <Body>{item.summary}</Body>
                <Text style={s.micro}>{item.publisher}</Text>
                {state.readArticles.includes(item.id) && (
                  <Text style={{ color: colors.accent, fontSize: 11 }}>
                    ✓ Marked as read
                  </Text>
                )}
                <Button
                  title={
                    item.kind === 'Guide'
                      ? 'READ GUIDE  →'
                      : 'EXPLORE RESOURCE  →'
                  }
                  onPress={() =>
                    navigation.navigate('Article', { id: item.id })
                  }
                />
                <Button
                  secondary
                  compact
                  title={
                    state.savedArticles.includes(item.id)
                      ? '★ SAVED'
                      : '☆ SAVE FOR LATER'
                  }
                  onPress={() => toggleArticle(item.id)}
                />
              </View>
            </Card>
          ))}
        </ResponsiveGrid>
      ) : (
        <Card>
          <Title small>
            {filter === 'Saved'
              ? 'Your reading list starts here'
              : 'No matching resources'}
          </Title>
          <Body>
            {filter === 'Saved'
              ? 'Save a guide, article or video to find it here.'
              : 'Try a different search or reset the filters.'}
          </Body>
          <Button
            secondary
            title="SHOW ALL"
            onPress={() => {
              setQuery('');
              setFilter('All');
            }}
          />
        </Card>
      )}
    </Screen>
  );
}
