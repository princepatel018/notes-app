import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import {
  addNote,
  updateNote,
  deleteNote,
  subscribeToUserNotes
} from '../services/notesService';

export function useNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setNotes([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToUserNotes(
      user.uid,
      items => {
        setNotes(items);
        setLoading(false);
      },
      err => {
        console.log('Error in notes subscription:', err);
        setError('Failed to load notes.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const createNote = async (title, content) => {
    if (!user) throw new Error('Not authenticated');
    await addNote(user.uid, title, content);
  };

  const saveNote = async (id, title, content) => {
    await updateNote(id, title, content);
  };

  const removeNote = async id => {
    await deleteNote(id);
  };

  return {
    notes,
    loading,
    error,
    createNote,
    saveNote,
    removeNote
  };
}