import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Provider } from 'react-redux';
import { store } from '@store/index';
import Navigation from '@screens/Navigation';
import { initializeDatabase } from '@services/database';
import { notificationService } from '@services/notificationService';

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [dbInitialized, setDbInitialized] = useState(false);
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function initializeApp() {
      try {
        // Initialize database
        await initializeDatabase();

        // Request notification permissions
        const permissionGranted = await notificationService.requestPermissions();
        console.log('Notification permission granted:', permissionGranted);

        // Setup notification listeners
        notificationService.setupBackgroundNotificationListener();

        setDbInitialized(true);
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setAppIsReady(true);
      }
    }

    initializeApp();
  }, []);

  useEffect(() => {
    if (appIsReady) {
      SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady || !dbInitialized) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <Provider store={store}>
      <Navigation />
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
