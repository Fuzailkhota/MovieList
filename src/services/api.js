// OMDb API helper functions (axios + fetch)
// All API-related logic for movies lives in this module.
import axios from 'axios';

const BASE_URL = 'https://www.omdbapi.com/';
const API_KEY = 'd8e19774'; // your real OMDb API key

// Axios instance
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
});

// AXIOS version - returns an array of movies
export async function fetchMoviesAxios(search = 'batman') {
  const response = await apiClient.get('', {
    params: {
      apikey: API_KEY,
      s: search,
    },
  });

  const data = response.data;

  if (data.Response === 'False') {
    throw new Error(data.Error || 'OMDb returned an error');
  }

  return data.Search || [];
}

// FETCH version - returns an array of movies
export async function fetchMoviesFetch(search = 'batman') {
  const res = await fetch(
    `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(search)}`
  );

  // Try to parse JSON even on HTTP errors to get OMDb's "Error" field
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    // ignore JSON parse failure, we'll fall back to generic message
  }

  if (!res.ok) {
    const msg = (data && data.Error) || `OMDb HTTP ${res.status}`;
    throw new Error(msg);
  }

  if (data && data.Response === 'False') {
    throw new Error(data.Error || 'OMDb returned an error');
  }

  return (data && data.Search) || [];
}

// Convenience function used by the UI: try axios first, fall back to fetch
export async function searchMovies(search = 'batman') {
  try {
    return await fetchMoviesAxios(search);
  } catch (err) {
    console.warn('Axios failed, falling back to fetch', err.message);
    return await fetchMoviesFetch(search);
  }
}
