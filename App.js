import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ActivityIndicator, View, Text } from 'react-native';
import { useFonts } from 'expo-font';

import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { ThemeProvider } from './src/context/ThemeContext';

export default function App() {
  const [fontsLoaded] = useFonts({
    // name "Outfit" is what you'll use in fontFamily
    Outfit: require('./assets/fonts/Outfit-VariableFont_wght.ttf'),
  });

  // Optional: make Outfit the default font for all <Text> in the app
  useEffect(() => {
    if (fontsLoaded) {
      Text.defaultProps = Text.defaultProps || {};
      Text.defaultProps.style = [
        { fontFamily: 'Outfit' },
        Text.defaultProps.style,
      ];
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    // Simple loading screen while the font is loading
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <ThemeProvider>
          <StatusBar style="auto" />
          <AppNavigator />
        </ThemeProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}