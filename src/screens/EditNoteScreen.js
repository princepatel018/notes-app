import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Animated
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../hooks/useAuth';
import { useNotes } from '../hooks/useNotes';

export default function EditNoteScreen({ route, navigation }) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { createNote, saveNote } = useNotes();

  const existingNote = route?.params?.note || null;

  const [title, setTitle] = useState(existingNote ? existingNote.title : '');
  const [content, setContent] = useState(
    existingNote ? existingNote.content : ''
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const scale = useRef(new Animated.Value(1)).current;

  const animateIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      friction: 4,
      tension: 80
    }).start();
  };

  const animateOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 4,
      tension: 80
    }).start();
  };

  const handleSave = async () => {
    if (!user) {
      setError('You must be logged in to save notes.');
      return;
    }

    if (!title.trim() && !content.trim()) {
      setError('Note cannot be empty.');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      if (existingNote && existingNote.id) {
        await saveNote(existingNote.id, title.trim(), content.trim());
      } else {
        await createNote(title.trim(), content.trim());
      }

      navigation.goBack();
    } catch (e) {
      console.log('Error saving note:', e);
      setError('Failed to save note. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const canPress = !saving;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background }
      ]}
    >
      <Text style={[styles.label, { color: theme.colors.text }]}>
        Title
      </Text>
      <TextInput
        style={[
          styles.titleInput,
          { borderColor: theme.colors.border, color: theme.colors.text }
        ]}
        placeholder="Title"
        placeholderTextColor="#888888"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={[styles.label, { color: theme.colors.text }]}>
        Content
      </Text>
      <TextInput
        style={[
          styles.contentInput,
          { borderColor: theme.colors.border, color: theme.colors.text }
        ]}
        placeholder="Write your note here..."
        placeholderTextColor="#888888"
        value={content}
        onChangeText={setContent}
        multiline
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Animated.View
        style={[
          styles.saveButtonWrapper,
          { transform: [{ scale }] }
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={!canPress}
          onPressIn={canPress ? animateIn : undefined}
          onPressOut={canPress ? animateOut : undefined}
          onPress={canPress ? handleSave : undefined}
          style={[
            styles.saveButton,
            {
              backgroundColor: theme.colors.primary,
              opacity: canPress ? 1 : 0.6
            }
          ]}
        >
          <Text style={styles.saveButtonText}>
            {saving ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16
  },
  label: {
    fontSize: 14,
    marginBottom: 4
  },
  titleInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 16
  },
  contentInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    height: 200,
    marginBottom: 16,
    textAlignVertical: 'top'
  },
  errorText: {
    color: '#B71C1C',
    marginBottom: 12
  },
  saveButtonWrapper: {
    alignItems: 'center',
    marginTop: 8
  },
  saveButton: {
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 32,
    alignItems: 'center',
    minWidth: 120
  },
  saveButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 15
  }
});