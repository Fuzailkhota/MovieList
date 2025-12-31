import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  Button,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { addFavorite } from '../store/favoritesReducer';
import { searchMovies } from '../services/api';
import { DEFAULT_SEARCH_TERM, COLORS } from '../utils/constants';
import { auth, saveFavoriteMovie } from '../services/firebase';
import MovieCard from '../components/MovieCard';

export default function HomeScreen() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState(DEFAULT_SEARCH_TERM);

  const dispatch = useDispatch();
  const navigation = useNavigation();

  useEffect(() => {
    loadMovies(DEFAULT_SEARCH_TERM);
  }, []);

  const loadMovies = async (searchTerm) => {
    try {
      setLoading(true);

      const results = await searchMovies(searchTerm || DEFAULT_SEARCH_TERM);

      setMovies(Array.isArray(results) ? results : []);
      setError(null);
    } catch (err) {
      console.warn('Error loading movies', err);
      setError(err?.message || 'Failed to load movies');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFavorite = async (movie) => {
    const user = auth.currentUser;

    if (!user) {
      // Not logged in - show login required message
      alert('Login required to add favorites. Please log in first.');
      navigation.navigate('Login');
      return;
    }

    // Logged in: update Redux + Firestore
    dispatch(addFavorite(movie));

    try {
      await saveFavoriteMovie(user.uid, movie);
    } catch (err) {
      console.warn('Failed to save favorite to Firestore', err);
    }
  };

  return (
    <SafeAreaView style={styles.flex}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search movies..."
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          returnKeyType="search"
          onSubmitEditing={() => loadMovies(query)}
        />
        <Button title="Search" onPress={() => loadMovies(query)} />
      </View>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      {error && !loading && (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
        </View>
      )}

      {!loading && !error && movies.length === 0 && (
        <View style={styles.center}>
          <Text style={styles.empty}>No movies found. Try a different search.</Text>
        </View>
      )}

      {!loading && !error && movies.length > 0 && (
        <FlatList
          data={movies}
          keyExtractor={(item, index) =>
            item.imdbID ? `${item.imdbID}-${index}` : String(index)
          }
          renderItem={({ item }) => (
            <MovieCard
              movie={item}
              onAddFavorite={() => handleAddFavorite(item)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginRight: 8,
    color: COLORS.text,
    backgroundColor: '#020617',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    color: COLORS.error,
    textAlign: 'center',
    marginTop: 20,
  },
  empty: {
    color: COLORS.mutedText,
    textAlign: 'center',
    marginTop: 16,
  },
});
