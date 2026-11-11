import React, { useState } from 'react';
import { Image, Linking, Text, View } from 'react-native';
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
  Title,
} from '../components/ui';
import { useLayout } from '../hooks/useLayout';
export default function ArticleScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootParams, 'Article'>) {
  const item = academy.find(entry => entry.id === route.params.id);
  const { state, toggleArticle, markArticleRead } = useGame();
  const { expanded } = useLayout();
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');
  const openResource = async () => {
    if (!item?.url || opening) return;
    setOpening(true);
    setError('');
    try {
      await Linking.openURL(item.url);
    } catch {
      setError('The browser could not open this resource. Please try again.');
    } finally {
      setOpening(false);
    }
  };
  if (!item)
    return (
      <Screen>
        <Title>Resource not found</Title>
        <Button title="BACK TO ACADEMY" onPress={() => navigation.goBack()} />
      </Screen>
    );
  return (
    <Screen>
      <Button
        compact
        secondary
        title="‹ BACK TO ACADEMY"
        onPress={() => navigation.goBack()}
      />
      <View
        style={{
          flexDirection: expanded ? 'row' : 'column',
          gap: 24,
          alignItems: 'flex-start',
        }}
      >
        <View style={{ width: expanded ? '36%' : '100%', gap: 16 }}>
          <Image
            source={item.image}
            style={{
              width: '100%',
              aspectRatio: expanded ? 0.85 : 1.8,
              borderRadius: 22,
            }}
          />
          <Label>{item.kind.toUpperCase()} · ENGLISH</Label>
          <Body>{item.publisher}</Body>
          <Button
            secondary
            title={
              state.savedArticles.includes(item.id)
                ? '★ REMOVE FROM SAVED'
                : '☆ SAVE FOR LATER'
            }
            onPress={() => toggleArticle(item.id)}
          />
        </View>
        <View
          style={{
            ...(expanded ? { flex: 1 } : { width: '100%' }),
            gap: 20,
            maxWidth: 680,
          }}
        >
          <Title>{item.title}</Title>
          <Body>{item.summary}</Body>
          {item.sections?.map(section => (
            <Card key={section.title}>
              <Title small>{section.title}</Title>
              <Text style={{ color: '#bacbdb', fontSize: 15, lineHeight: 25 }}>
                {section.text}
              </Text>
            </Card>
          ))}
          {item.url && (
            <Card>
              <Label>FROM THE ORIGINAL PUBLISHER</Label>
              <Body>
                {item.kind === 'Video'
                  ? 'Watch the English-language video on the publisher’s website.'
                  : 'Read the full English-language article on the publisher’s website.'}{' '}
                External content needs an internet connection.
              </Body>
              <Text
                selectable
                style={{ color: colors.blue, fontSize: 12, lineHeight: 19 }}
              >
                {item.url}
              </Text>
              <Button
                disabled={opening}
                title={
                  opening
                    ? 'OPENING…'
                    : item.kind === 'Video'
                    ? 'WATCH ON TED-ED  ↗'
                    : 'READ ORIGINAL ARTICLE  ↗'
                }
                onPress={openResource}
              />
              {!!error && (
                <Text
                  accessibilityRole="alert"
                  style={{ color: colors.yellow }}
                >
                  {error}
                </Text>
              )}
            </Card>
          )}
          <Button
            secondary={state.readArticles.includes(item.id)}
            disabled={state.readArticles.includes(item.id)}
            title={
              state.readArticles.includes(item.id)
                ? '✓ MARKED AS READ'
                : 'MARK AS READ'
            }
            onPress={() => markArticleRead(item.id)}
          />
        </View>
      </View>
    </Screen>
  );
}
