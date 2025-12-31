// Firebase v9+ modular SDK setup for Authentication + Firestore
// All Firebase-related initialization and helpers live in this module.
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  setDoc,
} from 'firebase/firestore';

// Your Firebase configuration for the MovieList project
const firebaseConfig = {
  apiKey: "AIzaSyAPcV4EHITvvO39Sml-sHasbOg66I4wWlQ",
  authDomain: "movielist-8d6f9.firebaseapp.com",
  projectId: "movielist-8d6f9",
  storageBucket: "movielist-8d6f9.firebasestorage.app",
  messagingSenderId: "212179676808",
  appId: "1:212179676808:web:bf7552dbcfc66e43c3393d",
};

// Ensure we only initialize the app once
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Initialize Auth with persistent storage for React Native
let authInstance;
if (getApps().length) {
  try {
    authInstance = getAuth(app);
  } catch (e) {
    authInstance = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  }
} else {
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

// Core Firebase services used in the app
export const auth = authInstance;
export const db = getFirestore(app);

// Save or update a basic user profile document in Firestore
export async function saveUserProfile(user, displayName) {
  if (!user?.uid) return;

  const userRef = doc(db, 'users', user.uid);
  await setDoc(
    userRef,
    {
      uid: user.uid,
      email: user.email || '',
      displayName: displayName || user.displayName || '',
      updatedAt: Date.now(),
    },
    { merge: true }
  );
}

// Save a favorite movie for a specific user in Firestore
export async function saveFavoriteMovie(userId, movie) {
  if (!userId) return;

  const favoritesRef = collection(db, 'favorites');

  await addDoc(favoritesRef, {
    userId,
    imdbID: movie.imdbID || movie.id || null,
    title: movie.Title || movie.title || '',
    year: movie.Year || movie.year || '',
    createdAt: Date.now(),
    raw: movie,
  });
}

// Fetch all favorite movies for the current user from Firestore
export async function fetchFavoriteMovies(userId) {
  if (!userId) return [];

  const favoritesRef = collection(db, 'favorites');
  const q = query(favoritesRef, where('userId', '==', userId));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    // Prefer the original movie object if available, otherwise basic fields
    return {
      id: doc.id,
      ...(data.raw || {}),
      title: data.title,
      year: data.year,
      imdbID: data.imdbID,
    };
  });
}
