import React, { useEffect } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { buildPaymentReceipt } from '../utils/paymentReceipt';

export default function PaymentReceiptModal({ payment, studentName, onClose }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (!payment || Platform.OS !== 'web' || typeof document === 'undefined') return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [payment, onClose]);
  if (!payment) return null;
  const receipt = buildPaymentReceipt(payment, studentName);
  const status = receipt.status;
  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <View style={[styles.overlay, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Đóng chi tiết giao dịch" />
        <View accessibilityViewIsModal style={[styles.paper, { maxHeight: Math.min(640, height - insets.top - insets.bottom - 32) }]}>
          <View style={styles.header}>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Đóng phiếu giao dịch" onPress={onClose} hitSlop={8} style={styles.close}>
              <Ionicons name="close" size={20} color="#64748B" />
            </TouchableOpacity>
            <Text style={styles.brand}>V-EVAL EDUCATION</Text>
            <Text accessibilityRole="header" style={styles.title}>{receipt.title}</Text>
            <Text style={styles.course} numberOfLines={3}>{receipt.courseName}</Text>
            <View style={[styles.status, { backgroundColor: status.bg, borderColor: status.border }]}>
              <Ionicons name={status.icon} size={14} color={status.color} />
              <Text style={[styles.statusText, { color: status.color }]}>{status.title}</Text>
            </View>
          </View>
          <View style={styles.tearLine} />
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator>
            <View style={styles.details}>
              {receipt.rows.map((row, index) => (
                <View key={row.label} style={[styles.row, index > 0 && styles.divider]}>
                  <Text style={styles.label}>{row.label}</Text>
                  <Text selectable style={styles.value}>{row.value}</Text>
                </View>
              ))}
              <View style={[styles.row, styles.divider]}>
                <Text style={styles.label}>{receipt.amountLabel}</Text>
                <Text selectable style={styles.amount}>{receipt.amount}</Text>
              </View>
            </View>
          </ScrollView>
          <View style={styles.footer}>
            <TouchableOpacity accessibilityRole="button" onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, backgroundColor: 'rgba(15,23,42,0.6)' },
  paper: { width: '100%', maxWidth: 390, flexShrink: 1, minHeight: 0, backgroundColor: '#FFFDF9', borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: '#E2E8F0' },
  header: { flexShrink: 0, alignItems: 'center', paddingTop: 25, paddingHorizontal: 32, paddingBottom: 20, gap: 8 },
  close: { position: 'absolute', top: 10, right: 10, padding: 6, zIndex: 1 },
  brand: { fontSize: 10, fontWeight: '800', letterSpacing: 1.5, color: '#1D4ED8' },
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A', textAlign: 'center' },
  course: { fontSize: 13, fontWeight: '600', color: '#475569', textAlign: 'center', lineHeight: 19 },
  status: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 5 },
  statusText: { fontSize: 11, fontWeight: '700', flexShrink: 1 },
  tearLine: { marginHorizontal: 20, borderBottomWidth: 1, borderStyle: 'dashed', borderColor: '#CBD5E1' },
  scroll: { flexShrink: 1, minHeight: 0 },
  content: { padding: 20, paddingBottom: 10 },
  details: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 14, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, paddingVertical: 12 },
  divider: { borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  label: { flexShrink: 0, maxWidth: '43%', fontSize: 12, color: '#64748B', lineHeight: 18 },
  value: { flex: 1, fontSize: 12, fontWeight: '600', color: '#0F172A', lineHeight: 18, textAlign: 'right' },
  amount: { flex: 1, fontSize: 17, fontWeight: '800', color: '#1D4ED8', textAlign: 'right' },
  footer: { flexShrink: 0, padding: 16, paddingTop: 4 },
  closeButton: { backgroundColor: '#EFF6FF', borderRadius: 12, alignItems: 'center', paddingVertical: 11 },
  closeText: { fontSize: 13, fontWeight: '700', color: '#1D4ED8' }
});
