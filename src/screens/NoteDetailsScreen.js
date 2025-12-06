import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { useNotes } from '../hooks/useNotes';

// Convert Firestore Timestamp / number / string into ms
function toMillis(value) {
  if (!value) return 0;

  if (typeof value === 'number') {
    return value;
  }
  if (value.toMillis) {
    return value.toMillis();
  }
  if (value.seconds) {
    return value.seconds * 1000;
  }

  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatTime(ms) {
  if (!ms) return '';
  const d = new Date(ms);
  return d.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export default function NoteDetailsScreen({ route }) {
  const { theme } = useTheme();
  const { notes } = useNotes();

  const { noteId, note: initialNote } = route.params || {};

  const note = useMemo(() => {
    if (noteId && notes && notes.length > 0) {
      const found = notes.find(n => n.id === noteId);
      if (found) return found;
    }
    return initialNote || {};
  }, [noteId, initialNote, notes]);

  // Decide what to show in the top-right
  const createdMs = toMillis(note.createdAt);
  const updatedMs = toMillis(note.updatedAt);

  let metaText = '';

  if (updatedMs && (!createdMs || updatedMs !== createdMs)) {
    metaText = `Updated ${formatTime(updatedMs)}`;
  } else if (createdMs) {
    metaText = `Created ${formatTime(createdMs)}`;
  }

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: theme.colors.background }
      ]}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card || '#ffffff',
            borderColor: theme.colors.border
          }
        ]}
      >
        {/* Title + time row */}
        <View style={styles.headerRow}>
          <Text
            style={[
              styles.title,
              { color: theme.colors.text }
            ]}
          >
            {note.title || 'Untitled note'}
          </Text>

          {metaText ? (
            <Text
              style={[
                styles.metaTopText,
                { color: theme.colors.textSecondary || '#666666' }
              ]}
            >
              {metaText}
            </Text>
          ) : null}
        </View>

        <View style={styles.divider} />

        <Text
          style={[
            styles.bodyText,
            { color: theme.colors.text }
          ]}
        >
          {note.content || 'This note is empty.'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 16
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4
  },
  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    marginRight: 8
  },
  metaTopText: {
    fontSize: 12,
    textAlign: 'right'
  },
  divider: {
    height: 1,
    backgroundColor: '#dddddd',
    marginVertical: 8
  },
  bodyText: {
    fontSize: 16,
    lineHeight: 22
  }
});