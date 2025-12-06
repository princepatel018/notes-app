import { initializeApp } from 'firebase/app';
import {
  initializeAuth,
  getReactNativePersistence
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

// Firebase config from your project
const firebaseConfig = {
  apiKey: "AIzaSyCuKou2SIj0T02bDvxn9RahknYkzVE3jUI",
  authDomain: "todo-cloud-app-d229d.firebaseapp.com",
  projectId: "todo-cloud-app-d229d",
  storageBucket: "todo-cloud-app-d229d.firebasestorage.app",
  messagingSenderId: "57000159428",
  appId: "1:57000159428:web:d17c151013d79f9b394191"
};

// Initialize Firebase core
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth with React Native persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
const db = getFirestore(app);

export { app, auth, db };