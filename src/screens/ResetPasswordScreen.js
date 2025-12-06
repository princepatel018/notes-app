import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useTheme } from '../hooks/useTheme';

export default function ResetPasswordScreen({ navigation }) {
  const { theme } = useTheme();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleReset = async () => {
    setInfoMessage('');
    setErrorMessage('');

    const trimmed = email.trim();

    if (!trimmed) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    try {
      setSubmitting(true);
      await sendPasswordResetEmail(auth, trimmed);

      // Same message whether the email exists or not (good security practice)
      setInfoMessage(
        'If an account exists for this email, you will receive a password reset link shortly.'
      );
    } catch (error) {
      console.log('Reset password error:', error);
      setErrorMessage('Could not send reset email. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Reset password
      </Text>

      <Text style={[styles.subtitle, { color: theme.colors.text }]}>
        Enter the email you used to register. If an account exists, you&apos;ll
        receive a link to reset your password.
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            borderColor: theme.colors.border,
            color: theme.colors.text,
          },
        ]}
        placeholder="Email"
        placeholderTextColor="#888888"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      {infoMessage ? (
        <Text
          style={[
            styles.infoText,
            { color: theme.colors.primary },
          ]}
        >
          {infoMessage}
        </Text>
      ) : null}

      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}

      <Button
        title={submitting ? 'Sending...' : 'Send reset link'}
        onPress={handleReset}
        disabled={submitting}
        color={theme.colors.primary}
      />

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text
          style={[
            styles.backText,
            { color: theme.colors.primary },
          ]}
        >
          Back to login
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 13,
    marginBottom: 8,
  },
  errorText: {
    color: '#B71C1C',
    marginBottom: 12,
  },
  backText: {
    marginTop: 16,
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
});