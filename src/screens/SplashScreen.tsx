import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { WebView } from 'react-native-webview';
import { useLayout } from '../hooks/useLayout';
import { assets } from '../data/catalog';
import { Reveal, useMotion } from '../components/Motion';
const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden;width:100%;height:100%}.track{height:5px;background:#10243c;border-radius:6px;overflow:hidden}.bar{height:100%;width:0;background:linear-gradient(90deg,#47cbff,#ffd43d);animation:load 4s linear forwards}@keyframes load{to{width:100%}}@media(prefers-reduced-motion:reduce){.bar{animation:none;width:100%}}</style></head><body><div class="track"><div class="bar"></div></div></body></html>`;
export default function SplashScreen({ onDone }: { onDone: () => void }) {
  const { width, height, insets } = useLayout();
  const motion = useMotion();
  const progress = useRef(new Animated.Value(0)).current;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const logoSize = Math.max(110, Math.min(width - 64, height * 0.42, 370));
  useEffect(() => {
    const timer = setTimeout(() => onDoneRef.current(), 4000);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 4000,
      useNativeDriver: false,
      isInteraction: false,
    });
    animation.start();
    return () => {
      clearTimeout(timer);
      animation.stop();
    };
  }, [progress]);
  return (
    <ImageBackground
      source={assets.splash}
      resizeMode="cover"
      style={styles.root}
    >
      <LinearGradient
        pointerEvents="none"
        colors={['#04132922', '#07122133', '#04101bd9']}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 110 },
        ]}
      >
        <Reveal style={styles.brand}>
          <View
            style={[styles.logoFrame, { width: logoSize, height: logoSize }]}
          >
            <Image
              accessibilityLabel="Tower Brick logo"
              source={assets.logo}
              resizeMode="contain"
              style={styles.logo}
            />
          </View>
          <Text style={styles.wordmark}>
            TOWER <Text style={styles.accent}>BRICK</Text>
          </Text>
          <Text style={styles.tagline}>BUILD · STACK · CONQUER</Text>
        </Reveal>
      </View>
      <View
        style={[
          styles.loading,
          { bottom: insets.bottom + 26, width: Math.min(260, width - 80) },
        ]}
      >
        <View style={styles.track}>
          <Animated.View
            style={{
              height: 5,
              width: motion
                ? progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  })
                : '100%',
            }}
          >
            <LinearGradient
              colors={['#47cbff', '#ffd43d']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.fill}
            />
          </Animated.View>
        </View>
        <View pointerEvents="none" style={styles.webFrame}>
          <WebView
            originWhitelist={['*']}
            source={{ html, baseUrl: 'about:blank' }}
            style={styles.web}
            containerStyle={styles.web}
            scrollEnabled={false}
            javaScriptEnabled
            opaque={false}
          />
        </View>
        <Text style={styles.loadingText}>PREPARING THE SKYLINE</Text>
      </View>
    </ImageBackground>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#081525' },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  brand: { width: '100%', alignItems: 'center', gap: 18 },
  logoFrame: {
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#fbd04d88',
    backgroundColor: '#102b44',
  },
  logo: { width: '100%', height: '100%' },
  wordmark: {
    fontFamily:
      Platform.OS === 'ios'
        ? 'AvenirNextCondensed-Regular'
        : 'sans-serif-condensed',
    fontSize: 40,
    lineHeight: 48,
    color: '#ffffff',
    textAlign: 'center',
  },
  accent: { color: '#ffd33e' },
  tagline: {
    fontSize: 9,
    letterSpacing: 2.6,
    color: '#8ddaff',
    textAlign: 'center',
  },
  loading: { position: 'absolute', alignSelf: 'center', gap: 14 },
  track: {
    height: 5,
    backgroundColor: '#10243c',
    borderRadius: 6,
    overflow: 'hidden',
  },
  fill: { width: '100%', height: 5 },
  webFrame: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
    overflow: 'hidden',
    borderRadius: 6,
  },
  web: { flex: 1, backgroundColor: 'transparent' },
  loadingText: {
    color: '#9bb2c9',
    fontSize: 8,
    letterSpacing: 1.7,
    textAlign: 'center',
  },
});
