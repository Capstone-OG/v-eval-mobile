import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useSession } from '../context/SessionContext';
import { Page } from '../components/ui';
import ParentResultsScreen from '../screens/parent/ParentResultsScreen';

export default function ParentDetailRoute() {
  const { user, ready } = useSession();
  const { section, childId } = useLocalSearchParams();
  if (!ready) return <Page title="Đang tải…" />;
  if (!user) return <Redirect href="/login" />;
  if (user.role !== 'parent') return <Redirect href="/(tabs)" />;
  if (typeof childId !== 'string' || !childId) return <Redirect href="/(tabs)" />;
  return <ParentResultsScreen childId={childId} section={typeof section === 'string' ? section : 'profile'} />;
}
