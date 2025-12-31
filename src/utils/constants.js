// Global constants and configuration values used across the app

// Simple design system for consistent colors and spacing
export const COLORS = {
  background: '#020617',
  card: '#0f172a',
  cardBorder: '#1f2937',
  primary: '#3b82f6',
  primaryText: '#f9fafb',
  text: '#e5e7eb',
  mutedText: '#9ca3af',
  error: '#f87171',
  accent: '#fbbf24',
};

// OMDb public movie API
export const OMDB_BASE_URL = 'https://www.omdbapi.com/';
export const DEFAULT_SEARCH_TERM = 'batman';

// OMDb API key is expected to be provided via Expo env (app.config / app.json)
// e.g. EXPO_PUBLIC_OMDB_API_KEY="your_key_here"
export const OMDB_API_KEY = process.env.EXPO_PUBLIC_OMDB_API_KEY || '';

// Firebase configuration, also provided via Expo public env vars
// These values must match your Firebase project settings
export const FIREBASE_CONFIG = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
};
