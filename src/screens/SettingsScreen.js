import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { useNotes } from '../hooks/useNotes';
import Constants from 'expo-constants';

export default function SettingsScreen() {
  const { signOutUser, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notes } = useNotes();

  const totalNotes = notes?.length || 0;

  // Approximate storage usage
  const totalBytes = notes.reduce((sum, n) => {
    const title = n.title || "";
    const content = n.content || "";
    return sum + title.length + content.length;
  }, 0);

  const storageKB = (totalBytes / 1024).toFixed(2);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Settings
      </Text>

      {/* USER INFO */}
      <View style={styles.section}>
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          Logged in as: {user?.email}
        </Text>
      </View>

      {/* APP INFO */}
      <View style={styles.section}>
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          App Version: {Constants.expoConfig.version}
        </Text>
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          Total Notes: {totalNotes}
        </Text>
        <Text style={[styles.infoText, { color: theme.colors.text }]}>
          Storage Used: {storageKB} KB
        </Text>
      </View>

      {/* THEME BUTTON */}
      <StyledButton
        title={theme.isDark ? "Switch to light mode" : "Switch to dark mode"}
        backgroundColor={theme.colors.primary}
        onPress={toggleTheme}
      />

      {/* LOGOUT BUTTON */}
      <StyledButton
        title="Logout"
        backgroundColor="#B71C1C"
        onPress={signOutUser}
      />

    </View>
  );
}

/* Reusable button */
const StyledButton = ({ title, onPress, backgroundColor }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    style={[styles.button, { backgroundColor }]}
  >
    <Text style={styles.buttonText}>{title}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20
  },
  section: {
    marginBottom: 20
  },
  infoText: {
    fontSize: 14,
    marginBottom: 4
  },
  button: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600"
  }
});