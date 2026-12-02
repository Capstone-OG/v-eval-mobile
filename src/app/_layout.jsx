import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from '../context/SessionContext';
import { NotificationProvider } from '../context/NotificationContext';
import NotificationCenterModal from '../components/NotificationCenterModal';
import { ToastProvider } from '../context/ToastContext';
import { ParentChildrenProvider } from '../context/ParentChildrenContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ToastProvider>
        <SessionProvider>
          <ParentChildrenProvider>
          <NotificationProvider>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false }} />
            <NotificationCenterModal />
          </NotificationProvider>
          </ParentChildrenProvider>
        </SessionProvider>
      </ToastProvider>
    </SafeAreaProvider>
  );
}
