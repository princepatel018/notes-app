import React, { createContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { auth } from '../services/firebase';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [authError, setAuthError] = useState(null);

  // On every app start, force-clear any existing Firebase session
  // so the app always opens on the Login screen.
  useEffect(() => {
    const clearSession = async () => {
      try {
        await signOut(auth); 
      } catch (e) {
        console.log('Error clearing auth session on startup:', e);
      } finally {
        setUser(null);
        setInitializing(false);
      }
    };

    clearSession();
  }, []);

  const signUp = async (email, password) => {
    setAuthError(null);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      // User is now explicitly "logged in" for this session
      setUser(cred.user);
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const signIn = async (email, password) => {
    setAuthError(null);
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      setUser(cred.user);
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (error) {
      setAuthError(error.message);
      throw error;
    } finally {
      // Even if signOut throws, we treat the app as logged out
      setUser(null);
    }
  };

  const value = {
    user,
    initializing,
    authError,
    signUp,
    signIn,
    signOutUser
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}