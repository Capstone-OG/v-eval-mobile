import React from 'react';
import { Redirect } from 'expo-router';
import { useSession } from '../../context/SessionContext';
import StudentScoresScreen from '../../screens/student/StudentScoresScreen';

export default function ScoresRoute() {
  const { user } = useSession();
  return user?.role === 'student' ? <StudentScoresScreen /> : <Redirect href="/(tabs)" />;
}
