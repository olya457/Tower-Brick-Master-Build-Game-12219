import React, { useCallback, useEffect, useRef } from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useLayout } from '../hooks/useLayout';
import { assets } from '../data/catalog';
const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:transparent;overflow:hidden}.track{height:5px;background:#0d2236;border-radius:6px;overflow:hidden;margin:8px 0}.bar{height:100%;width:0;background:linear-gradient(90deg,#47cbff,#ffd43d);animation:load 4s linear forwards}p{text-align:center;color:#8197b0;font:8px sans-serif;letter-spacing:2px}@keyframes load{to{width:100%}}@media(prefers-reduced-motion:reduce){.bar{animation:none;width:100%}}</style></head><body><div class="track"><div class="bar"></div></div><p>PREPARING THE SKYLINE</p><script>setTimeout(function(){window.ReactNativeWebView.postMessage('complete')},4000)</script></body></html>`;
export default function SplashScreen({ onDone }: { onDone: () => void }) {
  const { width, height } = useLayout();
  const artworkWidth = Math.min(width, (height * 402) / 874);
  const done = useRef(false);
  const finish = useCallback(() => {
    if (!done.current) {
      done.current = true;
      onDone();
    }
  }, [onDone]);
  useEffect(() => {
    const timer = setTimeout(finish, 5500);
    return () => clearTimeout(timer);
  }, [finish]);
  return (
    <View style={{ flex: 1, backgroundColor: '#081525', alignItems: 'center' }}>
      <ImageBackground
        source={assets.splash}
        resizeMode="cover"
        style={[styles.root, { width: artworkWidth }]}
      >
        <View style={styles.loader}>
          <WebView
            originWhitelist={['about:blank']}
            source={{ html }}
            style={styles.web}
            scrollEnabled={false}
            onMessage={event => {
              if (event.nativeEvent.data === 'complete') finish();
            }}
            javaScriptEnabled
          />
        </View>
      </ImageBackground>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#081525' },
  loader: {
    position: 'absolute',
    bottom: '4.5%',
    left: '24%',
    right: '24%',
    height: 42,
    backgroundColor: '#10253c',
  },
  web: { backgroundColor: 'transparent' },
});
