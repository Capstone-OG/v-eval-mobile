import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState
} from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toastQueue } from '../utils/toasts';

const SUCCESS_DURATION_MS = 4000;
const ERROR_DURATION_MS = 6500;

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [queue, dispatch] = useReducer(toastQueue, []);
  const sequence = useRef(0);

  const showToast = useCallback((message, type = 'success') => {
    if (typeof message !== 'string' || !message.trim()) return;
    dispatch({ type: 'show', toast: { id: ++sequence.current, message, type } });
  }, []);

  const dismissToast = useCallback((id) => dispatch({ type: 'dismiss', id }), []);
  const current = queue[0];
  const pendingCount = Math.max(0, queue.length - 1);

  useEffect(() => {
    if (!current) return;
    const duration = current.type === 'error' ? ERROR_DURATION_MS : SUCCESS_DURATION_MS;
    const timer = setTimeout(() => dismissToast(current.id), duration);
    return () => clearTimeout(timer);
  }, [current, dismissToast]);

  const value = useMemo(
    () => ({ showToast, dismissToast, current, pendingCount }),
    [showToast, dismissToast, current, pendingCount]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport />
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

function getToastTheme(type) {
  if (type === 'error') {
    return {
      title: 'Chưa thực hiện được',
      icon: 'alert',
      accent: '#E11D48',
      barColor: '#F43F5E',
      borderColor: '#FECDD3',
      haloBg: '#FFE4E6',
      pillBg: '#FFF1F2',
      titleColor: '#BE123C',
      shadowColor: '#BE123C'
    };
  }
  return {
    title: 'Thành công',
    icon: 'checkmark',
    accent: '#059669',
    barColor: '#10B981',
    borderColor: '#A7F3D0',
    haloBg: '#D1FAE5',
    pillBg: '#ECFDF5',
    titleColor: '#047857',
    shadowColor: '#047857'
  };
}

function ToastCard({ toast, pendingCount, onDismiss }) {
  const isError = toast.type === 'error';
  const duration = isError ? ERROR_DURATION_MS : SUCCESS_DURATION_MS;
  const theme = getToastTheme(toast.type);

  const [enterAnim] = useState(() => new Animated.Value(0));
  const [progressAnim] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.spring(enterAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 115,
      friction: 14
    }).start();

    const progress = Animated.timing(progressAnim, {
      toValue: 0,
      duration,
      easing: Easing.linear,
      useNativeDriver: true
    });
    progress.start();
    return () => progress.stop();
  }, [duration, enterAnim, progressAnim]);

  const translateY = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-22, 0]
  });
  const scale = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1]
  });

  return (
    <Animated.View
      style={[
        styles.card,
        {
          borderColor: theme.borderColor,
          opacity: enterAnim,
          transform: [{ translateY }, { scale }],
          ...Platform.select({
            ios: { shadowColor: theme.shadowColor },
            default: {}
          })
        }
      ]}
    >
      {/* Left Accent Stripe */}
      <View style={[styles.accentStripe, { backgroundColor: theme.accent }]} />

      {/* Main Content Row */}
      <View style={styles.contentRow}>
        {/* Layered Icon Badge */}
        <View style={[styles.iconHalo, { backgroundColor: theme.haloBg }]}>
          <View style={[styles.iconCore, { backgroundColor: theme.accent }]}>
            <Ionicons name={theme.icon} size={16} color="#FFFFFF" />
          </View>
        </View>

        {/* Copy */}
        <View style={styles.copy} accessibilityLiveRegion="polite" accessibilityRole="alert">
          <View style={styles.titleRow}>
            <View style={[styles.statusBadge, { backgroundColor: theme.pillBg }]}>
              <Text style={[styles.title, { color: theme.titleColor }]}>{theme.title}</Text>
            </View>
            {pendingCount > 0 ? (
              <View style={styles.queueBadge}>
                <Text style={styles.queueBadgeText}>+{pendingCount}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.message}>{toast.message}</Text>
        </View>

        {/* Tactile Close Button */}
        <TouchableOpacity
          activeOpacity={0.75}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Đóng thông báo"
          style={styles.closeBtn}
          onPress={(event) => {
            event.stopPropagation();
            onDismiss(toast.id);
          }}
        >
          <Ionicons name="close" size={16} color="#64748B" />
        </TouchableOpacity>
      </View>

      {/* Auto-Dismiss Countdown Bar */}
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              backgroundColor: theme.barColor,
              transform: [{ scaleX: progressAnim }]
            }
          ]}
        />
      </View>
    </Animated.View>
  );
}

// The root host survives navigation; native Modal windows need their own host above their content.
export function ToastViewport() {
  const { current, pendingCount, dismissToast } = useToast();
  const insets = useSafeAreaInsets();
  if (!current) return null;

  return (
    <View pointerEvents="box-none" style={[styles.host, { top: insets.top + 10 }]}>
      <ToastCard
        key={current.id}
        toast={current}
        pendingCount={pendingCount}
        onDismiss={dismissToast}
      />
    </View>
  );
}

// Retain inline form feedback while notifying on every failed submission, even repeated errors.
export function useToastState(type = 'error') {
  const [value, setValue] = useState('');
  const { showToast } = useToast();
  const setFeedback = useCallback(
    (message) => {
      setValue(message);
      if (message) showToast(message, type);
    },
    [showToast, type]
  );
  return [value, setFeedback];
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 10000,
    elevation: 10000,
    alignItems: 'center'
  },
  card: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.16,
        shadowRadius: 20
      },
      android: {
        elevation: 14
      },
      web: {
        boxShadow: '0 12px 32px rgba(15, 23, 42, 0.18)'
      }
    })
  },
  accentStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    paddingTop: 13,
    paddingBottom: 14,
    paddingLeft: 16,
    paddingRight: 12
  },
  iconHalo: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1
  },
  iconCore: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 5
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 999
  },
  title: {
    fontWeight: '800',
    fontSize: 11.5,
    letterSpacing: 0.2
  },
  queueBadge: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 999
  },
  queueBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#475569'
  },
  message: {
    color: '#1E293B',
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 19
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center'
  },
  progressTrack: {
    height: 3,
    width: '100%',
    backgroundColor: '#F1F5F9'
  },
  progressBar: {
    height: 3,
    width: '100%'
  }
});
