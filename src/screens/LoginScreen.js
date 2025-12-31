import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, saveUserProfile } from '../services/firebase';

// Local color palette for auth screens (lighter, modern template)
const AUTH_COLORS = {
  background: '#f3f4f6', // light gray
  card: '#ffffff',
  cardBorder: '#e5e7eb',
  primary: '#6366f1', // indigo
  primaryText: '#ffffff',
  text: '#111827',
  mutedText: '#6b7280',
  error: '#ef4444',
  accent: '#16a34a',
};

// Login/Registration screen using Firebase Authentication
// Supports:
// - Login with email/password
// - Registration with email verification
// - Forgot password (reset email)
export default function LoginScreen({ navigation }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const resetStatus = () => {
    setError(null);
    setMessage(null);
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please enter email and password');
      return;
    }

    try {
      setLoading(true);
      resetStatus();

      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      if (!cred.user.emailVerified) {
        setError('Please verify your email before logging in.');
        // Optionally sign the user out so app treats them as not authenticated
        await signOut(auth);
        return;
      }

      navigation.navigate('Home');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    if (!email || !password) {
      setError('Please enter email and password');
      return;
    }

    try {
      setLoading(true);
      resetStatus();

      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const trimmedName = name.trim();
      if (trimmedName) {
        await updateProfile(cred.user, { displayName: trimmedName });
      }
      await saveUserProfile(cred.user, trimmedName);
      await sendEmailVerification(cred.user);
      setMessage(
        `Account created for ${cred.user.email}. Verification email sent. Please check your inbox.`
      );
      setMode('login');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setError('Please enter your email to reset password');
      return;
    }

    try {
      setLoading(true);
      resetStatus();

      await sendPasswordResetEmail(auth, email.trim());
      setMessage('Password reset email sent. Please check your inbox.');
      setMode('login');
    } catch (err) {
      setError(err.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  const handlePrimaryAction = () => {
    if (mode === 'login') return handleLogin();
    if (mode === 'register') return handleRegister();
    if (mode === 'forgot') return handleResetPassword();
  };

  const primaryLabel =
    mode === 'login'
      ? 'Login'
      : mode === 'register'
      ? 'Register'
      : 'Send reset email';

  const helperText =
    mode === 'login'
      ? 'Welcome back. Log in to see and manage your favorite movies.'
      : mode === 'register'
      ? 'Create an account to save favorites to your MovieList profile.'
      : 'Enter your email and we will send you a password reset link.';

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.appTitle}>MovieList</Text>
          <Text style={styles.helper}>{helperText}</Text>

          <View style={styles.modeSwitchRow}>
            <TouchableOpacity
              style={[
                styles.modeButton,
                mode === 'login' && styles.modeButtonActive,
              ]}
              onPress={() => {
                resetStatus();
                setMode('login');
              }}
            >
              <Text
                style={[
                  styles.modeButtonText,
                  mode === 'login' && styles.modeButtonTextActive,
                ]}
              >
                Login
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.modeButton,
                mode === 'register' && styles.modeButtonActive,
              ]}
              onPress={() => {
                resetStatus();
                setMode('register');
              }}
            >
              <Text
                style={[
                  styles.modeButtonText,
                  mode === 'register' && styles.modeButtonTextActive,
                ]}
              >
                Register
              </Text>
            </TouchableOpacity>
          </View>

          {mode === 'register' && (
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={name}
              onChangeText={setName}
            />
          )}

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          {mode !== 'forgot' && (
            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!passwordVisible}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setPasswordVisible((v) => !v)}
              >
                <Text style={styles.eyeText}>
                  {passwordVisible ? 'Hide' : 'Show'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          {message ? <Text style={styles.message}>{message}</Text> : null}

          <TouchableOpacity
            style={[
              styles.primaryButton,
              loading && styles.primaryButtonDisabled,
            ]}
            onPress={handlePrimaryAction}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>
              {loading ? 'Please wait...' : primaryLabel}
            </Text>
          </TouchableOpacity>

          {mode === 'login' && (
            <View style={styles.linksContainer}>
              <TouchableOpacity
                onPress={() => {
                  resetStatus();
                  setMode('forgot');
                }}
              >
                <Text style={styles.link}>Forgot password?</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  resetStatus();
                  setMode('register');
                }}
              >
                <Text style={styles.link}>Don't have an account? Register</Text>
              </TouchableOpacity>
            </View>
          )}

          {mode === 'register' && (
            <View style={styles.linksContainer}>
              <TouchableOpacity
                onPress={() => {
                  resetStatus();
                  setMode('login');
                }}
              >
                <Text style={styles.link}>Already have an account? Login</Text>
              </TouchableOpacity>
            </View>
          )}

          {mode === 'forgot' && (
            <View style={styles.linksContainer}>
              <TouchableOpacity
                onPress={() => {
                  resetStatus();
                  setMode('login');
                }}
              >
                <Text style={styles.link}>Back to Login</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: AUTH_COLORS.background,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: AUTH_COLORS.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: AUTH_COLORS.cardBorder,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
    color: AUTH_COLORS.text,
  },
  helper: {
    fontSize: 13,
    color: AUTH_COLORS.mutedText,
    textAlign: 'center',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: AUTH_COLORS.cardBorder,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    color: AUTH_COLORS.text,
    backgroundColor: '#f9fafb',
  },
  modeSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: AUTH_COLORS.cardBorder,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  modeButtonActive: {
    backgroundColor: AUTH_COLORS.primary,
    borderColor: AUTH_COLORS.primary,
  },
  modeButtonText: {
    color: AUTH_COLORS.mutedText,
    fontWeight: '500',
  },
  modeButtonTextActive: {
    color: AUTH_COLORS.primaryText,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  passwordInput: {
    flex: 1,
    marginBottom: 0,
  },
  eyeButton: {
    marginLeft: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  eyeText: {
    color: AUTH_COLORS.mutedText,
    fontSize: 13,
    fontWeight: '500',
  },
  error: {
    color: AUTH_COLORS.error,
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    color: AUTH_COLORS.accent,
    marginBottom: 8,
    textAlign: 'center',
  },
  primaryButton: {
    marginTop: 8,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: AUTH_COLORS.primary,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: AUTH_COLORS.primaryText,
    fontWeight: '600',
    fontSize: 16,
  },
  linksContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  link: {
    color: AUTH_COLORS.primary,
    marginTop: 8,
  },
});
