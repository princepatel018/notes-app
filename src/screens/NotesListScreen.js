import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Animated
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { useNotes } from '../hooks/useNotes';

function NoteItem({ item, theme, index, onOpen, onEdit, onDelete }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(8)).current;

  // Fade + slide in when item mounts
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        delay: index * 40,
        useNativeDriver: true
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 220,
        delay: index * 40,
        useNativeDriver: true
      })
    ]).start();
  }, [index, opacity, translateY]);

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true
    }).start();
  };

  return (
    <TouchableOpacity
      onPress={() => onOpen(item)}
      activeOpacity={0.9}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.noteCard,
          {
            backgroundColor: theme.colors.card || '#ffffff',
            borderColor: theme.colors.border,
            opacity,
            transform: [{ scale }, { translateY }]
          }
        ]}
      >
        <Text
          style={[
            styles.noteTitle,
            { color: theme.colors.text }
          ]}
          numberOfLines={1}
        >
          {item.title || 'Untitled'}
        </Text>

        {item.content ? (
          <Text
            style={[
              styles.noteBody,
              { color: theme.colors.textSecondary || '#444444' }
            ]}
            numberOfLines={2}
          >
            {item.content}
          </Text>
        ) : null}

        <View style={styles.actionsRow}>
          <TouchableOpacity onPress={() => onEdit(item)}>
            <Text
              style={[
                styles.actionText,
                { color: theme.colors.primary }
              ]}
            >
              Edit
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => onDelete(item)}>
            <Text style={styles.deleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function NotesListScreen({ navigation }) {
  const { theme } = useTheme();
  const { notes, loading, error, removeNote } = useNotes();

  const [searchQuery, setSearchQuery] = useState('');

  // sortMode: 'date' or 'title'
  const [sortMode, setSortMode] = useState('date');
  // false => newest first, true => oldest first
  const [dateAscending, setDateAscending] = useState(false);
  // true => A–Z, false => Z–A
  const [titleAscending, setTitleAscending] = useState(true);

  const getCreatedTime = note => {
    const t = note.createdAt;
    if (!t) return 0;
    if (typeof t === 'number') return t;
    if (t.toMillis) return t.toMillis();
    if (t.seconds) return t.seconds * 1000;
    const parsed = new Date(t).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let result = notes;

    if (q) {
      result = notes.filter(note => {
        const title = (note.title || '').toLowerCase();
        const content = (note.content || '').toLowerCase();
        return title.includes(q) || content.includes(q);
      });
    }

    const sorted = [...result];

    if (sortMode === 'date') {
      if (dateAscending) {
        sorted.sort((a, b) => getCreatedTime(a) - getCreatedTime(b)); // oldest first
      } else {
        sorted.sort((a, b) => getCreatedTime(b) - getCreatedTime(a)); // newest first
      }
    } else {
      sorted.sort((a, b) => {
        const ta = (a.title || '').toLowerCase();
        const tb = (b.title || '').toLowerCase();
        const cmp = ta.localeCompare(tb);
        return titleAscending ? cmp : -cmp;
      });
    }

    return sorted;
  }, [notes, searchQuery, sortMode, dateAscending, titleAscending]);

  const handleAddNew = () => {
    navigation.navigate('EditNote');
  };

  const handleEdit = note => {
    navigation.navigate('EditNote', { note });
  };

  const handleDelete = async note => {
    try {
      await removeNote(note.id);
    } catch (e) {
      console.log('Error deleting note:', e);
    }
  };

  const handleOpenDetails = note => {
    navigation.navigate('NoteDetails', {
      noteId: note.id,
      note
    });
  };

  const dateLabel = dateAscending ? 'Oldest' : 'Newest';
  const titleLabel = titleAscending ? 'Title A–Z' : 'Title Z–A';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background }
      ]}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          My Notes
        </Text>
        <TouchableOpacity onPress={handleAddNew}>
          <Text style={[styles.addText, { color: theme.colors.primary }]}>
            Add new note
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={[
            styles.searchInput,
            {
              borderColor: theme.colors.border,
              color: theme.colors.text,
              backgroundColor: theme.colors.card || '#ffffff'
            }
          ]}
          placeholder="Search notes by title or content"
          placeholderTextColor="#888888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setSearchQuery('')}
          >
            <Text style={styles.clearButtonText}>×</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Sort toggles */}
      <View style={styles.sortRow}>
        <Text style={[styles.sortLabel, { color: theme.colors.text }]}>
          Sort:
        </Text>

        <View style={styles.sortButtonsRow}>
          <TouchableOpacity
            onPress={() => {
              setSortMode('date');
              setDateAscending(prev => !prev);
            }}
            style={[
              styles.sortButton,
              {
                borderColor: theme.colors.border,
                backgroundColor:
                  sortMode === 'date' ? theme.colors.primary : 'transparent'
              }
            ]}
          >
            <Text
              style={[
                styles.sortButtonText,
                {
                  color:
                    sortMode === 'date' ? '#ffffff' : theme.colors.text
                }
              ]}
            >
              {dateLabel}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setSortMode('title');
              setTitleAscending(prev => !prev);
            }}
            style={[
              styles.sortButton,
              {
                borderColor: theme.colors.border,
                backgroundColor:
                  sortMode === 'title' ? theme.colors.primary : 'transparent'
              }
            ]}
          >
            <Text
              style={[
                styles.sortButtonText,
                {
                  color:
                    sortMode === 'title' ? '#ffffff' : theme.colors.text
                }
              ]}
            >
              {titleLabel}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : filteredNotes.length === 0 ? (
        <View style={styles.center}>
          {searchQuery ? (
            <Text style={{ color: theme.colors.text }}>
              No notes match your search.
            </Text>
          ) : (
            <Text style={{ color: theme.colors.text, textAlign: 'center' }}>
              You do not have any notes yet.
              {'\n'}
              Tap "Add new note" to create your first one.
            </Text>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredNotes}
          keyExtractor={item => item.id}
          renderItem={({ item, index }) => (
            <NoteItem
              item={item}
              index={index}
              theme={theme}
              onOpen={handleOpenDetails}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600'
  },
  addText: {
    fontSize: 14,
    fontWeight: '500'
  },
  searchContainer: {
    position: 'relative',
    justifyContent: 'center',
    marginBottom: 8
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    paddingRight: 32
  },
  clearButton: {
    position: 'absolute',
    right: 8,
    padding: 4
  },
  clearButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#888888'
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  sortLabel: {
    fontSize: 14,
    marginRight: 8
  },
  sortButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  sortButton: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 6,
    marginBottom: 4
  },
  sortButtonText: {
    fontSize: 13,
    fontWeight: '500'
  },
  listContent: {
    paddingBottom: 16
  },
  noteCard: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4
  },
  noteBody: {
    fontSize: 14,
    marginBottom: 8
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end'
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 16
  },
  deleteText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#B00020'
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24
  },
  errorText: {
    color: '#B71C1C'
  }
});