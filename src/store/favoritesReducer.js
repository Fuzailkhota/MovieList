// Simple favorites reducer managing a list of favorite movies in global state
const initialState = [];

export default function favoritesReducer(state = initialState, action = {}) {
  switch (action.type) {
    case 'ADD_FAVORITE': {
      const incoming = action.payload || {};
      const incomingId = incoming.imdbID || incoming.id;
      if (!incomingId) {
        return state;
      }
      const exists = state.some(
        (m) => (m.imdbID || m.id) === incomingId
      );
      if (exists) {
        return state;
      }
      return [...state, incoming];
    }
    case 'REMOVE_FAVORITE':
      return state.filter(
        (m) =>
          m.id !== action.payload?.id &&
          m.imdbID !== action.payload?.imdbID
      );
    case 'SET_FAVORITES':
      // Replace current favorites with those loaded from Firestore
      return Array.isArray(action.payload) ? action.payload : state;
    default:
      return state;
  }
}

// Action creators
export const addFavorite = (movie) => ({ type: 'ADD_FAVORITE', payload: movie });
export const removeFavorite = (movie) => ({ type: 'REMOVE_FAVORITE', payload: movie });
export const setFavorites = (movies) => ({ type: 'SET_FAVORITES', payload: movies });
