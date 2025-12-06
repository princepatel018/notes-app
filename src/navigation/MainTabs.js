import React from 'react';
import { Image } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import NotesListScreen from '../screens/NotesListScreen';
import NoteDetailsScreen from '../screens/NoteDetailsScreen';
import EditNoteScreen from '../screens/EditNoteScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useTheme } from '../hooks/useTheme';

const Tab = createBottomTabNavigator();
const NotesStackNav = createNativeStackNavigator();

function NotesStack() {
  return (
    <NotesStackNav.Navigator>
      <NotesStackNav.Screen
        name="NotesList"
        component={NotesListScreen}
        options={{ title: 'My Notes' }}
      />
      <NotesStackNav.Screen
        name="NoteDetails"
        component={NoteDetailsScreen}
        options={{ title: 'Note details' }}
      />
      <NotesStackNav.Screen
        name="EditNote"
        component={EditNoteScreen}
        options={{ title: 'Edit note' }}
      />
    </NotesStackNav.Navigator>
  );
}

export default function MainTabs() {
  const { theme } = useTheme();

  // icon files (adjust names if yours are different)
  const notesLight = require('../../assets/icons/page_light.png');
  const notesDark = require('../../assets/icons/page_dark.png');
  const settingsLight = require('../../assets/icons/settings_light.png');
  const settingsDark = require('../../assets/icons/settings_dark.png');

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary || '#777777',
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border
        },
        headerStyle: {
          backgroundColor: theme.colors.background
        },
        headerTintColor: theme.colors.text
      }}
    >
      <Tab.Screen
        name="NotesTab"
        component={NotesStack}
        options={{
          headerShown: false,
          title: 'Notes',
          tabBarIcon: ({ color, size }) => (
            <Image
              source={theme.isDark ? notesDark : notesLight}
              style={{ width: size, height: size, tintColor: color }}
              resizeMode="contain"
            />
          )
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Image
              source={theme.isDark ? settingsDark : settingsLight}
              style={{ width: size, height: size, tintColor: color }}
              resizeMode="contain"
            />
          )
        }}
      />
    </Tab.Navigator>
  );
}