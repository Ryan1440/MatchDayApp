import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors } from '../style/theme';

// Import Screens
import HomeScreen from '../screen/HomeScreen';
import FavoritesScreen from '../screen/FavoritesScreen';
import DetailScreen from '../screen/DetailScreen';
import LoginScreen from '../screen/LoginScreen';
import ProfileScreen from '../screen/ProfileScreen';
import StandingsScreen from '../screen/StandingsScreen';

import { NavigatorScreenParams } from '@react-navigation/native';
import { scale, moderateScale, verticalScale } from '../style/responsive';

// --- 1. TYPE DECLARATIONS ---

export type HomeStackParamList = {
  Home: undefined;
  Detail: { matchId: number };
};
const HomeStackNav = createNativeStackNavigator<HomeStackParamList>();

export type RootTabParamList = {
  Matches: NavigatorScreenParams<HomeStackParamList>;
  Standings: undefined;
  Favorites: undefined;
  Profile: undefined;
};
const Tab = createBottomTabNavigator<RootTabParamList>();

export type AuthStackParamList = {
  Login: undefined;
  MainApp: undefined;
};
const AuthStack = createNativeStackNavigator<AuthStackParamList>();


// --- 2. ANIMATED COMPONENTS ---

interface AnimatedTabIconProps {
  focused: boolean;
  name: string;
  activeName: string;
  color: string;
  accentColor: string;
}

const AnimatedTabIcon: React.FC<AnimatedTabIconProps> = ({ focused, name, activeName, color, accentColor }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (focused) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1.1,
          friction: 4,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -2,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [focused]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }, { translateY }] }}>
      <View style={[styles.iconContainer, focused && { backgroundColor: accentColor }]}>
        <Icon
          name={focused ? activeName : name}
          size={scale(26)}
          color={focused ? '#FFF' : color}
        />
      </View>
    </Animated.View>
  );
};

// --- 3. NAVIGATOR COMPONENTS ---

function HomeStackNavigator() {
  return (
    <HomeStackNav.Navigator screenOptions={{ headerShown: false }}>
      <HomeStackNav.Screen name="Home" component={HomeScreen} />
      <HomeStackNav.Screen name="Detail" component={DetailScreen} />
    </HomeStackNav.Navigator>
  );
}

function MainAppNavigator() {
  const { theme } = useTheme();
  const colors = theme.colors;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: moderateScale(11),
          fontWeight: '600',
          marginTop: verticalScale(4),
        },
        tabBarStyle: {
          backgroundColor: '#0F172A', // Hardcoded Deep Navy for seamless look (not gray)
          borderTopWidth: 0,
          elevation: 0, // Android shadow remove
          shadowOpacity: 0, // iOS shadow remove
          paddingTop: verticalScale(12),
          height: verticalScale(85),
          paddingBottom: verticalScale(12),
        },
      }}
    >
      <Tab.Screen
        name="Matches"
        component={HomeStackNavigator}
        options={{
          tabBarLabel: "Matches",
          tabBarIcon: ({ focused, color }) => (
            <AnimatedTabIcon
              focused={focused}
              name="arrow-up-circle-outline"
              activeName="arrow-up-circle"
              color={color}
              accentColor={colors.accent}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Standings"
        component={StandingsScreen}
        options={{
          tabBarLabel: "Standings",
          tabBarIcon: ({ focused, color }) => (
            <AnimatedTabIcon
              focused={focused}
              name="trophy-outline"
              activeName="trophy"
              color={color}
              accentColor={colors.accent}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          tabBarLabel: "Favorites",
          tabBarIcon: ({ focused, color }) => (
            <AnimatedTabIcon
              focused={focused}
              name="heart-outline"
              activeName="heart"
              color={color}
              accentColor={colors.accent}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Profile",
          tabBarIcon: ({ focused, color }) => (
            <AnimatedTabIcon
              focused={focused}
              name="person-outline"
              activeName="person"
              color={color}
              accentColor={colors.accent}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}


// --- 4. MAIN EXPORT ---

const AppNavigator: React.FC = () => {
  return (
    <AuthStack.Navigator
      initialRouteName="Login"
      screenOptions={{ headerShown: false }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="MainApp" component={MainAppNavigator} />
    </AuthStack.Navigator>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    width: scale(48),
    height: scale(48),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: scale(16),
  },
});

export default AppNavigator;