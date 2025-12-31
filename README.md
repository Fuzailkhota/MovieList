# MovieList (Expo + React Native)

MovieList is a small demo application built with **Expo** and **React Native** to showcase
basic mobile development skills for an intern assignment. It demonstrates:

- Core React Native UI components
- Clean project structure
- API integration with the **OMDb** movie API using **axios** and **fetch**
- Global state management with **Redux**
- **Firebase Authentication** (email/password)
- **Firestore** integration for persisting favorite movies
- Navigation with **@react-navigation/native** + native-stack

---

## Tech Stack

- **Expo** (Blank JavaScript template)
- **React Native** (JavaScript only, no TypeScript)
- **React Navigation** (`@react-navigation/native`, `@react-navigation/native-stack`)
- **Redux** + **react-redux**
- **Firebase v9+ modular SDK** (Auth + Firestore)
- **axios** + built-in **fetch** for HTTP

---

## Project Structure

The project follows the required folder structure:

```text
src/
 ├── components/
 │    └── MovieCard.js          # Reusable movie list item component
 ├── screens/
 │    ├── HomeScreen.js         # OMDb movie list, add to favorites
 │    ├── LoginScreen.js        # Firebase Email/Password login
 │    └── FavoritesScreen.js    # Favorites from Redux + Firestore
 ├── navigation/
 │    └── AppNavigator.js       # createNativeStackNavigator setup
 ├── services/
 │    ├── api.js                # OMDb API (axios + fetch)
 │    └── firebase.js           # Firebase initializeApp, getAuth, getFirestore
 ├── store/
 │    ├── favoritesReducer.js   # Redux reducer + actions for favorites
 │    └── index.js              # Redux store configuration
 └── utils/
      └── constants.js          # OMDb + Firebase configuration constants
```

Entry point:

- `App.js` wraps the app in **Redux Provider** and **NavigationContainer**,
  and renders `AppNavigator`.

---

## Setup Instructions

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   In your Expo config (`app.json` or `app.config.js`), add:

   ```json
   {
     "expo": {
       "extra": {
         "eas": {
           "projectId": "YOUR_PROJECT_ID"
         }
       },
       "plugins": [],
       "runtimeVersion": "1",
       "experiments": {},
       "updates": {},
       "jsEngine": "hermes",
       "android": {},
       "ios": {},
       "web": {},
       "extra": {},
       "owner": ""
     }
   }
   ```

   And set these Expo public env vars (for example via `app.config.js` or `eas.json`):

   - `EXPO_PUBLIC_OMDB_API_KEY`
   - `EXPO_PUBLIC_FIREBASE_API_KEY`
   - `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
   - `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `EXPO_PUBLIC_FIREBASE_APP_ID`

   These values must match your Firebase project settings and OMDb API key.

3. **Run the app**

   ```bash
   npx expo start
   ```

   Then open it in Expo Go (on a device) or an emulator.

---

## Screens & Behavior

### Home Screen (`HomeScreen`)

- Fetches movies from the **OMDb API** using the helper `searchMovies` from `src/services/api.js`.
- Shows:
  - **Loading state** with `ActivityIndicator`.
  - **Error state** with a `Text` message when the API fails.
  - **Success state** listing movies in a `FlatList`.
- Renders each movie using `MovieCard` with an **"Add to Favorites"** button.
- Clicking the button:
  - Adds the movie to global Redux favorites.
  - If the user is logged in, also saves the movie to Firestore.

### Favorites Screen (`FavoritesScreen`)

- Uses `useSelector` to read favorites from the Redux global state.
- On mount, if a Firebase user is logged in, loads favorites from Firestore
  using helpers from `firebase.js` and dispatches them into Redux
  (`SET_FAVORITES` action).
- Displays the list of favorite movies in a `FlatList`.

### Login Screen (`LoginScreen`)

- Contains email and password `TextInput` fields.
- Logs in with **Firebase Authentication** using email/password.
- On successful login, navigates to the **Home** screen.

---

## Navigation

- Implemented with `createNativeStackNavigator` in `AppNavigator.js`.
- Screens:
  - `Home` (default initial route for demo visibility)
  - `Login`
  - `Favorites`
- `NavigationContainer` in `App.js` wraps `AppNavigator` as required.
- The Home screen header exposes buttons to navigate to **Login** and **Favorites**.

---

## Redux State Management

- `src/store/index.js` creates a Redux store with `favoritesReducer`.
- `favoritesReducer.js` defines actions:
  - `ADD_FAVORITE`
  - `REMOVE_FAVORITE`
  - `SET_FAVORITES` (used to load from Firestore)
- The app is wrapped in `<Provider store={store}>` inside `App.js`.
- `useDispatch` is used to add favorites from `HomeScreen`.
- `useSelector` is used in `FavoritesScreen` to read favorites from global state.

---

## Firebase Integration

- `src/services/firebase.js` uses Firebase v9+ modular SDK:
  - Initializes the app via `initializeApp` (with env-based config from `constants.js`).
  - Exposes `auth` via `getAuth(app)`.
  - Exposes `db` via `getFirestore(app)`.
- Helper functions:
  - `saveFavoriteMovie(userId, movie)`
  - `fetchFavoriteMovies(userId)`
- Email/password login is implemented in `LoginScreen` using `signInWithEmailAndPassword`.
- Favorite movies are saved in and loaded from Firestore in `HomeScreen` / `FavoritesScreen`.

---

## How Tasks 1–5 Are Satisfied

### Task 1 — React Native Basics

- Uses core components: `View`, `Text`, `Button`, `StyleSheet`, `FlatList`, `ActivityIndicator`, `TextInput`.
- Renders multiple visible screens (Home, Login, Favorites).

### Task 2 — Project Structure

- The required folder structure under `src/` is implemented exactly as specified.
- Concerns are separated:
  - **UI components** in `components/`.
  - **Screens** in `screens/`.
  - **Navigation** in `navigation/`.
  - **API + Firebase** in `services/`.
  - **Redux store** in `store/`.
  - **Shared config** in `utils/constants.js`.

### Task 3 — API Calling

- `src/services/api.js` uses **OMDb** and implements:
  - `searchMoviesAxios` (axios-based).
  - `searchMoviesFetch` (fetch-based).
  - `searchMovies` (uses axios, falls back to fetch).
- `HomeScreen` handles loading, error, and success UI states, rendering a `FlatList` of movies.

### Task 4 — Redux State Management

- Redux store configured in `src/store/index.js`.
- `favoritesReducer.js` manages favorites and exposes action creators.
- The app is wrapped with `<Provider>` in `App.js`.
- `useDispatch` adds favorites in `HomeScreen`.
- `useSelector` reads favorites in `FavoritesScreen`.
- Favorites are in global state and can be accessed from any screen.

### Task 5 — Firebase Integration

- `firebase.js` uses v9+ modular SDK:
  - `initializeApp`, `getAuth`, `getFirestore`.
- Email/password authentication implemented in `LoginScreen`.
- Firestore is used to save and fetch favorite movies per user with helper functions.

---

This project is designed to be readable, extendable, and suitable for an intern
assignment while using only JavaScript and avoiding Expo Router and TypeScript.
