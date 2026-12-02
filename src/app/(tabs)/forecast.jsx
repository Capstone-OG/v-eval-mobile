import React from 'react';
import { Redirect } from 'expo-router';

export default function ForecastRedirect() {
  return <Redirect href={{ pathname: '/(tabs)/scores', params: { section: 'forecast' } }} />;
}
