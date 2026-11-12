import React from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

export function Artwork({
  source,
  aspectRatio,
  style,
}: {
  source: ImageSourcePropType;
  aspectRatio: number;
  style?: ViewStyle;
}) {
  return (
    <View style={[{ width: '100%', aspectRatio, overflow: 'hidden' }, style]}>
      <Image
        source={source}
        resizeMode="cover"
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
      />
    </View>
  );
}
