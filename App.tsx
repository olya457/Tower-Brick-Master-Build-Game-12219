import React from 'react';
import { MotionProvider } from './src/components/Motion';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameProvider } from './src/state/GameProvider';
import AppNavigator from './src/navigation/AppNavigator';
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#60331e" />
      <MotionProvider>
        <GameProvider>
          <AppNavigator />
        </GameProvider>
      </MotionProvider>
    </SafeAreaProvider>
  );
}
