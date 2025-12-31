import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { COLORS } from '../utils/constants';

// Reusable UI component to render a single movie item
export default function MovieCard({ movie = {}, onAddFavorite = () => {} }) {
  const title = movie.Title || movie.title || 'Untitled';
  const year = movie.Year || movie.year || '';
  const type = movie.Type || '';
  const poster = movie.Poster && movie.Poster !== 'N/A' ? movie.Poster : null;

  return (
    <View style={styles.card}>
      {poster ? (
        <Image source={{ uri: poster }} style={styles.poster} />
      ) : (
        <View style={styles.posterPlaceholder}>
          <Text style={styles.posterPlaceholderText}>No Image</Text>
        </View>
      )}
      <View style={styles.infoColumn}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <View style={styles.metaRow}>
          {year ? <Text style={styles.metaText}>{year}</Text> : null}
          {type ? <Text style={styles.metaBadge}>{type}</Text> : null}
        </View>
        <TouchableOpacity
          style={styles.favButton}
          onPress={() => onAddFavorite(movie)}
        >
          <Text style={styles.favButtonText}>Add to Favorites</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.card,
  },
  poster: {
    width: 64,
    height: 96,
    borderRadius: 4,
    marginRight: 12,
    backgroundColor: '#111827',
  },
  posterPlaceholder: {
    width: 64,
    height: 96,
    borderRadius: 4,
    marginRight: 12,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterPlaceholderText: {
    fontSize: 10,
    color: COLORS.mutedText,
    textAlign: 'center',
  },
  infoColumn: {
    flex: 1,
    justifyContent: 'space-between',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  metaText: {
    color: COLORS.mutedText,
    marginRight: 8,
  },
  metaBadge: {
    color: COLORS.accent,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  favButton: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignSelf: 'flex-start',
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  favButtonText: {
    color: COLORS.primaryText,
    fontSize: 13,
    fontWeight: '500',
  },
});
