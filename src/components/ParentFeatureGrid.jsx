import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from './ui';

export const parentSections = [
  {
    key: 'progress',
    title: 'Tiến độ học tập',
    description: 'Năng lực & lộ trình',
    icon: 'trending-up',
    color: '#2563EB',
    background: '#EFF6FF',
    border: '#DBEAFE'
  },
  {
    key: 'results',
    title: 'Kết quả thi',
    description: 'Khảo sát & thi thử',
    icon: 'document-text',
    color: '#4338CA',
    background: '#EEF2FF',
    border: '#E0E7FF'
  },
  {
    key: 'warnings',
    title: 'Cảnh báo & GV',
    description: 'Nhắc nhở & liên hệ',
    icon: 'notifications',
    color: '#D97706',
    background: '#FFFBEB',
    border: '#FDE68A'
  },
  {
    key: 'tuition',
    title: 'Học phí & gói học',
    description: 'Kích hoạt & giao dịch',
    icon: 'wallet',
    color: '#059669',
    background: '#ECFDF5',
    border: '#A7F3D0'
  }
];

export default function ParentFeatureGrid({ childId }) {
  const disabled = !childId;

  return (
    <View style={styles.grid}>
      {parentSections.map((item) => (
        <Pressable
          key={item.key}
          accessibilityRole="button"
          accessibilityLabel={item.title}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={() =>
            router.push({ pathname: '/parent-detail', params: { childId, section: item.key } })
          }
          style={({ pressed }) => [
            styles.tile,
            pressed && styles.tilePressed,
            disabled && { opacity: 0.5 }
          ]}
        >
          <View style={[styles.topAccent, { backgroundColor: item.color }]} />

          <View style={styles.tileTopRow}>
            <View style={[styles.iconBox, { backgroundColor: item.color }]}>
              <Ionicons name={item.icon} size={19} color="#FFFFFF" />
            </View>
            <View
              style={[
                styles.arrowCircle,
                { backgroundColor: item.background, borderColor: item.border }
              ]}
            >
              <Ionicons name="chevron-forward" size={14} color={item.color} />
            </View>
          </View>

          <View style={styles.textBlock}>
            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.description} numberOfLines={1}>
              {item.description}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  tile: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: 145,
    padding: 16,
    paddingTop: 18,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.06,
        shadowRadius: 12
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 5px 16px rgba(15, 23, 42, 0.06)' }
    })
  },
  tilePressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }]
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3.5
  },
  tileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center'
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  textBlock: {
    gap: 2
  },
  title: {
    fontSize: 14.5,
    fontWeight: '800',
    color: colors.ink,
    lineHeight: 20,
    letterSpacing: -0.2
  },
  description: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.muted
  }
});
