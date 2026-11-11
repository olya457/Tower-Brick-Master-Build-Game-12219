import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, Icon, Popup } from '../components/ui';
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
import { useLayout } from '../hooks/useLayout';
const Stack = createNativeStackNavigator<RootParams>();
const Tabs = createBottomTabNavigator<TabParams>();
function MainTabs() {
  const insets = useSafeAreaInsets();
  const { rail } = useLayout();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        animation: 'fade',
        tabBarPosition: rail ? 'left' : 'bottom',
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          backgroundColor: '#080f19',
          borderTopColor: '#243d54',
          ...(rail ? { width: 100 } : { height: 66 + insets.bottom }),
          paddingTop: 10,
          paddingBottom: Math.max(10, insets.bottom),
        },
        tabBarActiveTintColor: colors.yellow,
        tabBarInactiveTintColor: '#627e9a',
        tabBarLabelStyle: {
          fontSize: 8,
          letterSpacing: 0.6,
          fontWeight: '800',
          marginBottom: 5,
        },
        tabBarIcon: ({ focused, color }) => (
          <View
            style={{
              width: 52,
              height: 34,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: focused ? '#302c1b' : 'transparent',
            }}
          >
            <Icon name={route.name} color={color} size={23} />
          </View>
        ),
      })}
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
