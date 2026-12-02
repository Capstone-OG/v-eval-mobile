import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toastQueue } from '../utils/toasts';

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
  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => dismissToast(current.id), current.type === 'error' ? 6500 : 4000);
    return () => clearTimeout(timer);
  }, [current, dismissToast]);
  const value = useMemo(() => ({ showToast, dismissToast, current }), [showToast, dismissToast, current]);
  return <ToastContext.Provider value={value}>{children}<ToastViewport /></ToastContext.Provider>;
}
export const useToast = () => useContext(ToastContext);

// The root host survives navigation; native Modal windows need their own host above their content.
export function ToastViewport() {
  const { current, dismissToast } = useToast();
  const insets = useSafeAreaInsets();
  if (!current) return null;
  const error = current.type === 'error';
  const color = error ? '#BE123C' : '#047857';
  return (
    <View pointerEvents="box-none" style={[styles.host, { top: insets.top + 12 }]}>
      <View key={current.id} style={[styles.toast, { borderColor: error ? '#FDA4AF' : '#6EE7B7' }]}>
        <Ionicons name={error ? 'alert-circle' : 'checkmark-circle'} size={24} color={color} />
        <View style={styles.copy} accessibilityLiveRegion="polite" accessibilityRole="alert">
          <Text style={[styles.title, { color }]}>{error ? 'Chưa thực hiện được' : 'Thành công'}</Text>
          <Text style={styles.message}>{current.message}</Text>
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Đóng thông báo" style={styles.close}
          onPress={(event) => { event.stopPropagation(); dismissToast(current.id); }}>
          <Ionicons name="close" size={20} color="#64748B" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Retain inline form feedback while notifying on every failed submission, even repeated errors.
export function useToastState(type = 'error') {
  const [value, setValue] = useState('');
  const { showToast } = useToast();
  const setFeedback = useCallback((message) => {
    setValue(message);
    if (message) showToast(message, type);
  }, [showToast, type]);
  return [value, setFeedback];
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 16, right: 16, zIndex: 10000, elevation: 10000, alignItems: 'center' },
  toast: { width: '100%', maxWidth: 520, flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14,
    borderRadius: 16, borderWidth: 1, backgroundColor: '#fff', elevation: 12,
    boxShadow: '0 6px 24px rgba(15,23,42,0.16)' },
  copy: { flex: 1, gap: 4 },
  title: { fontWeight: '800', fontSize: 14 },
  message: { color: '#334155', fontSize: 13, lineHeight: 19 },
  close: { minWidth: 36, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
});
