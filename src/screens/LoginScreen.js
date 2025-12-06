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

export default function LoginScreen({ navigation }) {
  const { signIn, authError } = useAuth();
  const { theme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [showResetLink, setShowResetLink] = useState(false);

  const buttonScale = useRef(new Animated.Value(1)).current;

  const friendlyAuthError = useMemo(() => {
    if (!authError) return null;

    const raw =
      typeof authError === 'string'
        ? authError
        : authError.code || authError.message || '';

    const code = raw.toLowerCase();

    if (
      code.includes('invalid-credential') ||
      code.includes('wrong-password') ||
      code.includes('user-not-found')
    ) {
      return 'Email or password is incorrect.';
    }

    if (code.includes('invalid-email')) {
      return 'Please enter a valid email address.';
    }

    return 'Could not log in. Please try again.';
  }, [authError]);

  const handleLogin = async () => {
    setLocalError(null);

    if (!email.trim() || !password) {
      setLocalError('Email and password are required.');
      return;
    }

    try {
      setSubmitting(true);
      await signIn(email, password);
    } catch (e) {
      setFailedAttempts(prev => {
        const next = prev + 1;
        if (next >= 2) {
          setShowResetLink(true);
        }
        return next;
      });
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
        Notes App
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.text }]}>
        Login to continue
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            borderColor: theme.colors.border,
            color: theme.colors.text
          }
        ]}
        placeholder="Email"
        placeholderTextColor="#888888"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={[
          styles.input,
          {
            borderColor: theme.colors.border,
            color: theme.colors.text
          }
        ]}
        placeholder="Password"
        placeholderTextColor="#888888"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {localError ? (
        <Text style={styles.errorText}>{localError}</Text>
      ) : friendlyAuthError ? (
        <Text style={styles.errorText}>{friendlyAuthError}</Text>
      ) : null}

      <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
        <TouchableOpacity
          onPress={canPress ? handleLogin : undefined}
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
            {submitting ? 'Logging in...' : 'LOGIN'}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <View style={styles.bottomRow}>
        <Text style={{ color: theme.colors.text }}>
          Do not have an account?
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={[styles.linkText, { color: theme.colors.primary }]}>
            Sign up
          </Text>
        </TouchableOpacity>
      </View>

      {showResetLink && (
        <TouchableOpacity
          onPress={() => navigation.navigate('ResetPassword')}
          style={{ marginTop: 18 }}
        >
          <Text
            style={{
              color: theme.colors.primary,
              textAlign: 'center',
              fontWeight: '600',
              fontSize: 14
            }}
          >
            Forgot your password? Reset it
          </Text>
        </TouchableOpacity>
      )}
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
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center'
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 14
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