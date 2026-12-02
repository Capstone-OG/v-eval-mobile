import React from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSession } from '../../context/SessionContext';
import StudentScoresScreen from '../../screens/student/StudentScoresScreen';
import StudentForecastScreen from '../../screens/student/StudentForecastScreen';
import ScoreSectionSwitch from '../../components/ScoreSectionSwitch';

export default function ScoresRoute() {
  const { user } = useSession();
  const { section } = useLocalSearchParams();
  if (user?.role !== 'student') return <Redirect href="/(tabs)" />;
  const value = section === 'forecast' ? 'forecast' : 'results';
  const switcher = <ScoreSectionSwitch value={value} onChange={(next) => router.setParams({ section: next })} />;
  return value === 'forecast'
    ? <StudentForecastScreen sectionSwitch={switcher} />
    : <StudentScoresScreen sectionSwitch={switcher} />;
}
