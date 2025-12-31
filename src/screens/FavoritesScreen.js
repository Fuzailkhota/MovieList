import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Button,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../utils/constants';
import { useSelector, useDispatch } from 'react-redux';
import MovieCard from '../components/MovieCard';
import { auth, fetchFavoriteMovies } from '../services/firebase';
import { setFavorites } from '../store/favoritesReducer';

// Screen to display list of favorite movies from Redux + Firestore
export default function FavoritesScreen() {
  const favorites = useSelector((state) => state);
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadFromFirestore = async () => {
    const user = auth.currentUser;

    if (!user) {
      setError('Please log in to sync favorites from the cloud.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const cloudFavorites = await fetchFavoriteMovies(user.uid);
      dispatch(setFavorites(cloudFavorites));
    } catch (err) {
      setError('Failed to load favorites from Firestore');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFromFirestore();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Your Favorites</Text>
        <Button title="Reload" onPress={loadFromFirestore} />
      </View>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {!loading && favorites.length === 0 && !error ? (
        <Text style={styles.empty}>No favorites yet. Add some from the Home screen.</Text>
      ) : null}

      <FlatList
        data={favorites}
        keyExtractor={(item, index) =>
          item.imdbID ? `${item.imdbID}-${index}` : String(index)
        }
        renderItem={({ item }) => (
          <MovieCard movie={item} onAddFavorite={() => {}} />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: COLORS.background,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  error: {
    color: COLORS.error,
    marginVertical: 8,
    textAlign: 'center',
  },
  empty: {
    marginTop: 16,
    textAlign: 'center',
    color: COLORS.mutedText,
  },
});
