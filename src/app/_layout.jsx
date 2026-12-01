import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from '../context/SessionContext';
import { NotificationProvider } from '../context/NotificationContext';
import NotificationCenterModal from '../components/NotificationCenterModal';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <NotificationProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }} />
          <NotificationCenterModal />
        </NotificationProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
