import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Tabs, Redirect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../../context/SessionContext';
import { Page, colors } from '../../components/ui';

export default function TabLayout() {
  const { ready, user } = useSession();
  const insets = useSafeAreaInsets();

  if (!ready) return <Page title="Đang mở V-Eval…" />;
  if (!user) return <Redirect href="/login" />;

  const iconMap = {
    index: { active: 'grid', inactive: 'grid-outline' },
    schedule: { active: 'calendar', inactive: 'calendar-outline' },
    scores: { active: 'document-text', inactive: 'document-text-outline' },
    forecast: { active: 'trending-up', inactive: 'trending-up-outline' },
    account: { active: 'person-circle', inactive: 'person-circle-outline' }
  };

  // Ensure bottom tab bar is comfortably lifted above iOS home indicator and Android navigation bar
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 12 : 16);
  const tabHeight = 62 + bottomInset;

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
          borderTopWidth: 1,
          height: tabHeight,
          paddingBottom: bottomInset,
          paddingTop: 8,
          ...Platform.select({
            ios: {
              shadowColor: '#0F172A',
              shadowOffset: { width: 0, height: -3 },
              shadowOpacity: 0.06,
              shadowRadius: 8
            },
            android: {
              elevation: 8
            },
            web: {
              boxShadow: '0 -3px 12px rgba(15, 23, 42, 0.05)'
            }
          })
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2
        },
        tabBarItemStyle: {
          paddingVertical: 2
        },
        tabBarIcon: ({ color, focused }) => {
          const config = iconMap[route.name] || { active: 'ellipse', inactive: 'ellipse-outline' };
          const iconName = focused ? config.active : config.inactive;
          return (
            <View style={[styles.iconWrapper, focused && styles.iconWrapperActive]}>
              <Ionicons
                name={iconName}
                size={focused ? 22 : 21}
                color={focused ? colors.blue : color}
              />
            </View>
          );
        }
      })}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: user.role === 'parent' ? 'Các con' : 'Tổng quan'
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'Lịch học',
          href: user.role === 'parent' ? null : undefined
        }}
      />
      <Tabs.Screen
        name="scores"
        options={{ title: 'Điểm số', href: user.role === 'parent' ? null : undefined }}
        listeners={{
          tabPress: (event) => {
            if (user.role !== 'student') return;
            event.preventDefault();
            router.navigate({ pathname: '/(tabs)/scores', params: { section: 'results' } });
          }
        }}
      />
      <Tabs.Screen
        name="forecast"
        options={{
          title: 'Dự báo',
          href: null
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Tài khoản'
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrapper: {
    width: 36,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconWrapperActive: {
    backgroundColor: '#EFF6FF'
  }
});
