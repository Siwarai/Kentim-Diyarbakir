import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, SafeAreaView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MapPin, PlusCircle, Clock, Vote, Heart, Bell } from 'lucide-react-native';

import MapScreen from './src/screens/MapScreen';
import NewReportScreen from './src/screens/NewReportScreen';
import MyReportsScreen from './src/screens/MyReportsScreen';
import PollsScreen from './src/screens/PollsScreen';
import SocialServicesScreen from './src/screens/SocialServicesScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';

import { COLORS } from './src/constants/theme';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0f172a',
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(255, 255, 255, 0.08)',
          },
          headerTitleStyle: {
            color: '#f8fafc',
            fontWeight: 'bold',
            fontSize: 16,
          },
          tabBarStyle: {
            backgroundColor: '#0f172a',
            borderTopWidth: 1,
            borderTopColor: 'rgba(255, 255, 255, 0.08)',
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarActiveTintColor: '#3b82f6',
          tabBarInactiveTintColor: '#94a3b8',
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '600',
          },
        }}
      >
        <Tab.Screen
          name="Map"
          component={MapScreen}
          options={{
            title: 'Kent Haritası',
            tabBarLabel: 'Harita',
            tabBarIcon: ({ color, size }) => <MapPin color={color} size={size || 22} />,
          }}
        />

        <Tab.Screen
          name="NewReport"
          component={NewReportScreen}
          options={{
            title: 'Yeni Şikayet Bildir',
            tabBarLabel: 'Şikayet Et',
            tabBarIcon: ({ color, size }) => <PlusCircle color={color} size={size || 22} />,
          }}
        />

        <Tab.Screen
          name="MyReports"
          component={MyReportsScreen}
          options={{
            title: 'Süreç & Takip',
            tabBarLabel: 'Takip Et',
            tabBarIcon: ({ color, size }) => <Clock color={color} size={size || 22} />,
          }}
        />

        <Tab.Screen
          name="Polls"
          component={PollsScreen}
          options={{
            title: 'Şehir Anketleri',
            tabBarLabel: 'Anketler',
            tabBarIcon: ({ color, size }) => <Vote color={color} size={size || 22} />,
          }}
        />

        <Tab.Screen
          name="SocialServices"
          component={SocialServicesScreen}
          options={{
            title: 'Hassas Destek',
            tabBarLabel: 'Sosyal Yardım',
            tabBarIcon: ({ color, size }) => <Heart color={color} size={size || 22} />,
          }}
        />

        <Tab.Screen
          name="Notifications"
          component={NotificationsScreen}
          options={{
            title: 'Resmî Duyurular',
            tabBarLabel: 'Duyurular',
            tabBarIcon: ({ color, size }) => <Bell color={color} size={size || 22} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
