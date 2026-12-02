import React, { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from './ui';

const TABS = [
  {
    key: 'results',
    label: 'Kết quả',
    sublabel: 'Bài đã làm',
    icon: 'document-text-outline',
    activeIcon: 'document-text'
  },
  {
    key: 'forecast',
    label: 'Dự báo',
    sublabel: 'Mô hình IRT',
    icon: 'trending-up-outline',
    activeIcon: 'trending-up'
  }
];

export default function ScoreSectionSwitch({ value, onChange }) {
  const activeIndex = value === 'forecast' ? 1 : 0;
  const [slideAnim] = useState(() => new Animated.Value(activeIndex));
  const [trackWidth, setTrackWidth] = useState(0);

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: activeIndex,
      useNativeDriver: true,
      tension: 120,
      friction: 16
    }).start();
  }, [activeIndex, slideAnim]);

  const pillWidth = trackWidth > 10 ? (trackWidth - 10) / 2 : 0;
  const translateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, pillWidth]
  });

  return (
    <View
      style={styles.container}
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
    >
      {pillWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.slidingPill,
            {
              width: pillWidth,
              transform: [{ translateX }]
            }
          ]}
        />
      ) : null}

      {TABS.map((tab) => {
        const active = value === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            activeOpacity={0.85}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(tab.key)}
            style={styles.button}
          >
            <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
              <Ionicons
                name={active ? tab.activeIcon : tab.icon}
                size={16}
                color={active ? '#FFFFFF' : colors.blueDark}
              />
            </View>
            <View style={styles.textCol}>
              <Text style={[styles.label, active && styles.activeLabel]} numberOfLines={1}>
                {tab.label}
              </Text>
              <Text style={[styles.sublabel, active && styles.activeSublabel]} numberOfLines={1}>
                {tab.sublabel}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 5,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 14
      },
      android: { elevation: 4 },
      web: { boxShadow: '0 6px 18px rgba(15, 23, 42, 0.08)' }
    })
  },
  slidingPill: {
    position: 'absolute',
    top: 5,
    bottom: 5,
    left: 5,
    borderRadius: 15,
    backgroundColor: '#0B1E4B',
    ...Platform.select({
      ios: {
        shadowColor: '#0B1E4B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 12px rgba(11, 30, 75, 0.26)' }
    })
  },
  button: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 15,
    zIndex: 1
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconWrapActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(147, 197, 253, 0.32)'
  },
  textCol: {
    alignItems: 'flex-start'
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.2
  },
  activeLabel: {
    color: '#FFFFFF'
  },
  sublabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 0.5
  },
  activeSublabel: {
    color: '#93C5FD'
  }
});
