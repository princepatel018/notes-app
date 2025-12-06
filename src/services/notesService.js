import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';

// Collection reference
const notesCollection = collection(db, 'notes');

// Create a new note
export async function addNote(userId, title, content) {
  const now = serverTimestamp();

  const docRef = await addDoc(notesCollection, {
    userId,
    title,
    content,
    createdAt: now,
    updatedAt: now
  });

  return docRef.id;
}

// Update an existing note
export async function updateNote(noteId, title, content) {
  const noteRef = doc(db, 'notes', noteId);

  await updateDoc(noteRef, {
    title,
    content,
    updatedAt: serverTimestamp()
  });
}

// Delete a note
export async function deleteNote(noteId) {
  const noteRef = doc(db, 'notes', noteId);
  await deleteDoc(noteRef);
}

// Subscribe to the current user's notes (real time)
export function subscribeToUserNotes(userId, onNotes, onError) {
  const q = query(
    notesCollection,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  const unsubscribe = onSnapshot(
    q,
    snapshot => {
      const items = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));
      onNotes(items);
    },
    error => {
      if (onError) {
        onError(error);
      } else {
        console.log('Error listening for notes:', error);
      }
    }
  );

  return unsubscribe;
}