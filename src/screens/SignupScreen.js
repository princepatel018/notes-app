import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Animated
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';

export default function SignupScreen({ navigation }) {
  const { signUp, authError } = useAuth();
  const { theme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState(null);

  const buttonScale = useRef(new Animated.Value(1)).current;

  const friendlyAuthError = useMemo(() => {
    if (!authError) return null;

    const raw =
      typeof authError === 'string'
        ? authError
        : authError.code || authError.message || '';

    const code = raw.toLowerCase();

    if (code.includes('email-already-in-use')) {
      return 'This email is already registered. Try logging in instead.';
    }

    if (code.includes('invalid-email')) {
      return 'Please enter a valid email address.';
    }

    if (code.includes('weak-password')) {
      return 'Password is too weak. Try adding more characters.';
    }

    return 'Something went wrong while creating the account. Please try again.';
  }, [authError]);

  const handleSignup = async () => {
    setLocalError(null);

    if (!email.trim() || !password || !confirm) {
      setLocalError('All fields are required.');
      return;
    }

    if (password !== confirm) {
      setLocalError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    try {
      setSubmitting(true);
      await signUp(email, password);
    } catch (e) {
    } finally {
      setSubmitting(false);
    }
  };

  const canPress = !submitting;

  const handlePressIn = () => {
    if (!canPress) return;
    Animated.spring(buttonScale, {
      toValue: 0.97,
      useNativeDriver: true
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true
    }).start();
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background }
      ]}
    >
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Create account
      </Text>

      <TextInput
        style={[
          styles.input,
          { borderColor: theme.colors.border, color: theme.colors.text }
        ]}
        placeholder="Email"
        placeholderTextColor="#888888"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={[
          styles.input,
          { borderColor: theme.colors.border, color: theme.colors.text }
        ]}
        placeholder="Password"
        placeholderTextColor="#888888"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TextInput
        style={[
          styles.input,
          { borderColor: theme.colors.border, color: theme.colors.text }
        ]}
        placeholder="Confirm password"
        placeholderTextColor="#888888"
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
      />

      {localError ? (
        <Text style={styles.errorText}>{localError}</Text>
      ) : friendlyAuthError ? (
        <Text style={styles.errorText}>{friendlyAuthError}</Text>
      ) : null}

      <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
        <TouchableOpacity
          onPress={canPress ? handleSignup : undefined}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.7}
          style={[
            styles.primaryButton,
            {
              backgroundColor: theme.colors.primary,
              opacity: canPress ? 1 : 0.6
            }
          ]}
          disabled={!canPress}
        >
          <Text style={styles.primaryButtonText}>
            {submitting ? 'Creating...' : 'Sign up'}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <View style={styles.bottomRow}>
        <Text style={{ color: theme.colors.text }}>
          Already registered?
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={[styles.linkText, { color: theme.colors.primary }]}>
            Go to login
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center'
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12
  },
  errorText: {
    color: '#B71C1C',
    marginBottom: 12,
    textAlign: 'center'
  },
  primaryButton: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 15
  },
  bottomRow: {
    flexDirection: 'row',
    marginTop: 16,
    justifyContent: 'center',
    alignItems: 'center'
  },
  linkText: {
    marginLeft: 6,
    fontWeight: '600'
  }
});