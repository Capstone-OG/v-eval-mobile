import React from 'react';
import { Redirect } from 'expo-router';
import { useSession } from '../context/SessionContext';
import { Page } from '../components/ui';
export default function Index() {
  const { ready, user } = useSession();
  if (!ready) return <Page title="Đang mở V-Eval…" />;
  return <Redirect href={user ? '/(tabs)' : '/login'} />;
}
