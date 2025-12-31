import React, { useEffect, useState } from 'react';
import {
  Button,
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { COLORS } from '../utils/constants';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import FavoritesScreen from '../screens/FavoritesScreen';

const Stack = createNativeStackNavigator();

function UserMenuButton({ user, navigation, onLogout }) {
  const [open, setOpen] = useState(false);

  if (!user) {
    return (
      <Button
        title="Login"
        onPress={() => navigation.navigate('Login')}
      />
    );
  }

  const displayName = user.displayName || user.email || '';
  const initial = displayName.trim().charAt(0).toUpperCase() || '?';

  return (
    <>
      <TouchableOpacity
        style={styles.avatar}
        onPress={() => setOpen(true)}
      >
        <Text style={styles.avatarText}>{initial}</Text>
      </TouchableOpacity>
      <Modal
        transparent
        animationType="fade"
        visible={open}
        onRequestClose={() => setOpen(false)}
      >
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          <View style={styles.menuContainer}>
            <Text style={styles.menuName}>{displayName}</Text>
            {user.email ? (
              <Text style={styles.menuEmail}>{user.email}</Text>
            ) : null}

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setOpen(false);
                navigation.navigate('Favorites');
              }}
            >
              <Text style={styles.menuItemText}>My Favorites</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setOpen(false);
                onLogout();
              }}
            >
              <Text style={styles.menuItemText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

export default function AppNavigator() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  const handleLogout = async (navigation) => {
    try {
      await signOut(auth);
      navigation.navigate('Home');
    } catch (e) {
      // In a real app you might show a toast/snackbar here
      console.warn('Failed to log out', e);
    }
  };

  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.background },
        headerTintColor: COLORS.text,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={({ navigation }) => ({
          title: user?.displayName || user?.email || 'Movies',
          headerRight: () => (
            <Button
              title="Favorites"
              onPress={() => navigation.navigate('Favorites')}
            />
          ),
          headerLeft: () => (
            <UserMenuButton
              user={user}
              navigation={navigation}
              onLogout={() => handleLogout(navigation)}
            />
          ),
        })}
      />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: 'Login' }}
      />
      <Stack.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{ title: 'Favorites' }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  avatarText: {
    color: COLORS.primaryText,
    fontWeight: '600',
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    paddingTop: 56,
    paddingHorizontal: 12,
  },
  menuContainer: {
    width: 220,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 12,
  },
  menuName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  menuEmail: {
    fontSize: 12,
    color: COLORS.mutedText,
    marginBottom: 8,
  },
  menuItem: {
    paddingVertical: 8,
  },
  menuItemText: {
    color: COLORS.primaryText,
  },
});
