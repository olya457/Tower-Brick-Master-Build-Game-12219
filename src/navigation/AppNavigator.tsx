import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors, Popup } from '../components/ui';
import { useGame } from '../state/GameProvider';
import { RootParams, TabParams } from './types';
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import HomeScreen from '../screens/HomeScreen';
import TowersScreen from '../screens/TowersScreen';
import ShopScreen from '../screens/ShopScreen';
import StatsScreen from '../screens/StatsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import GameScreen from '../screens/GameScreen';
import AcademyScreen from '../screens/AcademyScreen';
import ArticleScreen from '../screens/ArticleScreen';
import FloatingTabBar from './FloatingTabBar';
import { useLayout } from '../hooks/useLayout';
const Stack = createNativeStackNavigator<RootParams>();
const Tabs = createBottomTabNavigator<TabParams>();
function MainTabs() {
  const { landscape, insets } = useLayout();
  return (
    <Tabs.Navigator
      tabBar={props => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        sceneStyle: { paddingLeft: landscape ? insets.left + 108 : 0 },
      }}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Towers" component={TowersScreen} />
      <Tabs.Screen name="Shop" component={ShopScreen} />
      <Tabs.Screen name="Stats" component={StatsScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}
export default function AppNavigator() {
  const { state, ready, error, dismissError } = useGame();
  const [splash, setSplash] = useState(true);
  if (splash) return <SplashScreen onDone={() => setSplash(false)} />;
  if (!ready)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 30,
        }}
      >
        {error ? (
          <Text style={{ color: colors.white, textAlign: 'center' }}>
            {error}
          </Text>
        ) : (
          <ActivityIndicator color={colors.yellow} />
        )}
      </View>
    );
  return (
    <>
      <NavigationContainer
        theme={{
          ...DarkTheme,
          colors: {
            ...DarkTheme.colors,
            background: colors.bg,
            card: colors.panel,
            primary: colors.yellow,
            border: colors.border,
          },
        }}
      >
        {state.onboarded ? (
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              animation: 'fade_from_bottom',
            }}
          >
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Academy" component={AcademyScreen} />
            <Stack.Screen name="Article" component={ArticleScreen} />
            <Stack.Screen
              name="Game"
              component={GameScreen}
              options={{ gestureEnabled: false }}
            />
          </Stack.Navigator>
        ) : (
          <OnboardingScreen />
        )}
      </NavigationContainer>
      <Popup
        visible={!!error}
        title="STORAGE NOTICE"
        description={error}
        button="OK"
        onClose={dismissError}
      />
    </>
  );
}
