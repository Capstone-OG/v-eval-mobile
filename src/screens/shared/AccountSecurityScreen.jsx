import { useToastState } from '../../context/ToastContext';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useSession } from '../../context/SessionContext';
import { Card, Page, colors } from '../../components/ui';

export default function AccountSecurityScreen() {
  const { user, ready, api, logout } = useSession();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useToastState();
  const [notice, setNotice] = useToastState('success');
  const [done, setDone] = useState(false);

  if (ready && !user && !done) return <Redirect href="/login" />;

  const hasMinLen = newPassword.length >= 8;
  const hasUpperLower = /[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword);
  const hasDigit = /[0-9]/.test(newPassword);
  const sameAsCurrent = !!currentPassword && !!newPassword && newPassword === currentPassword;
  const confirmationMatches = !!newPassword && confirmPassword === newPassword;
  const canSave = !!currentPassword && hasMinLen && hasUpperLower && hasDigit && !sameAsCurrent && confirmationMatches;

  async function submit() {
    if (lock.current) return;
    setError('');
    setNotice('');
    if (!currentPassword) {
      setError('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    if (!hasMinLen || !hasUpperLower || !hasDigit) {
      setError('Mật khẩu mới cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.');
      return;
    }
    if (newPassword === currentPassword) {
      setError('Mật khẩu mới phải khác mật khẩu hiện tại.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Xác nhận mật khẩu chưa khớp.');
      return;
    }
    lock.current = true;
    setBusy(true);
    try {
      await api.changePassword({ currentPassword, newPassword, confirmPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setDone(true);
      setNotice('Đã đổi mật khẩu thành công. Vui lòng đăng nhập lại bằng mật khẩu mới.');
      await logout();
    } catch (e) {
      setError(e.message || 'Chưa thực hiện được. Vui lòng thử lại.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function renderPasswordField({ keyName, label, value, onChangeText, visible, onToggleVisible, placeholder, feedback = '', invalid = false }) {
    const isFocused = focusedField === keyName;
    return (
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <View collapsable={false} style={[styles.inputWrap, isFocused && styles.inputWrapFocused, invalid && styles.inputWrapInvalid, busy && { opacity: 0.6 }]}>
          <Ionicons
            name="lock-closed-outline"
            size={17}
            color={isFocused ? colors.blueDark : colors.muted}
            style={styles.inputIcon}
          />
          <TextInput
            accessibilityLabel={label}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={colors.subtext}
            secureTextEntry={!visible}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!busy}
            onFocus={() => setFocusedField(keyName)}
            onBlur={() => setFocusedField((curr) => (curr === keyName ? null : curr))}
            style={styles.inputText}
          />
          <TouchableOpacity
            onPress={onToggleVisible}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            <Ionicons
              name={visible ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={colors.muted}
            />
          </TouchableOpacity>
        </View>
        {!!feedback && (
          <Text accessibilityLiveRegion="polite" style={[styles.fieldFeedback, invalid && styles.fieldFeedbackInvalid]}>
            {feedback}
          </Text>
        )}
      </View>
    );
  }

  function handleBack() {
    if (busy) return;
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(tabs)/account');
  }

  return (
    <Page
      keyboardAware
      eyebrow="BẢO MẬT TÀI KHOẢN"
      title="Đổi mật khẩu"
      subtitle="Xác nhận bằng mật khẩu hiện tại để cập nhật mật khẩu mới an toàn."
      onBack={!done ? handleBack : undefined}
    >
      <Card style={styles.card}>
        {!!error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={17} color={colors.rose} />
            <Text accessibilityRole="alert" style={styles.errorBannerText}>
              {error}
            </Text>
          </View>
        )}

        {done ? (
          <View style={styles.doneBox}>
            <View style={styles.doneIconCircle}>
              <Ionicons name="checkmark-done" size={26} color={colors.emerald} />
            </View>
            <Text style={styles.doneTitle}>Đã cập nhật mật khẩu</Text>
            <Text style={styles.doneDesc}>{notice}</Text>
            <TouchableOpacity
              activeOpacity={0.82}
              disabled={busy}
              onPress={() => router.replace('/login')}
              style={styles.primaryBtn}
              accessibilityRole="button"
              accessibilityLabel="Đăng nhập lại"
            >
              <Ionicons name="log-in-outline" size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>Đăng nhập lại</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.formBody}>
            {renderPasswordField({
              keyName: 'current',
              label: 'Mật khẩu hiện tại',
              value: currentPassword,
              onChangeText: setCurrentPassword,
              visible: showCurrent,
              onToggleVisible: () => setShowCurrent((v) => !v),
              placeholder: 'Nhập mật khẩu đang dùng'
            })}

            {renderPasswordField({
              keyName: 'next',
              label: 'Mật khẩu mới',
              value: newPassword,
              onChangeText: setNewPassword,
              visible: showNew,
              onToggleVisible: () => setShowNew((v) => !v),
              placeholder: 'Tối thiểu 8 ký tự',
              feedback: sameAsCurrent ? 'Mật khẩu mới phải khác mật khẩu hiện tại.' : '',
              invalid: sameAsCurrent
            })}

            {/* Password strength checklist */}
            <View style={styles.ruleBox}>
              <View style={styles.ruleRow}>
                <Ionicons
                  name={hasMinLen ? 'checkmark-circle' : 'ellipse-outline'}
                  size={15}
                  color={hasMinLen ? colors.emerald : colors.subtext}
                />
                <Text style={[styles.ruleText, hasMinLen && styles.ruleTextMet]}>
                  Ít nhất 8 ký tự
                </Text>
              </View>
              <View style={styles.ruleRow}>
                <Ionicons
                  name={hasUpperLower ? 'checkmark-circle' : 'ellipse-outline'}
                  size={15}
                  color={hasUpperLower ? colors.emerald : colors.subtext}
                />
                <Text style={[styles.ruleText, hasUpperLower && styles.ruleTextMet]}>
                  Bao gồm chữ hoa và chữ thường
                </Text>
              </View>
              <View style={styles.ruleRow}>
                <Ionicons
                  name={hasDigit ? 'checkmark-circle' : 'ellipse-outline'}
                  size={15}
                  color={hasDigit ? colors.emerald : colors.subtext}
                />
                <Text style={[styles.ruleText, hasDigit && styles.ruleTextMet]}>
                  Bao gồm ít nhất 1 chữ số
                </Text>
              </View>
            </View>

            {renderPasswordField({
              keyName: 'confirm',
              label: 'Xác nhận mật khẩu mới',
              value: confirmPassword,
              onChangeText: setConfirmPassword,
              visible: showConfirm,
              onToggleVisible: () => setShowConfirm((v) => !v),
              placeholder: 'Nhập lại mật khẩu mới',
              feedback: confirmPassword ? (confirmationMatches ? 'Mật khẩu xác nhận đã khớp.' : 'Xác nhận mật khẩu chưa khớp với mật khẩu mới.') : '',
              invalid: !!confirmPassword && !confirmationMatches
            })}

            <View style={styles.actionsRow}>
              <TouchableOpacity
                activeOpacity={0.82}
                disabled={busy}
                onPress={handleBack}
                style={[styles.secondaryBtn, busy && { opacity: 0.5 }]}
                accessibilityRole="button"
                accessibilityLabel="Hủy"
              >
                <Ionicons name="close" size={16} color="#FFFFFF" />
                <Text style={styles.secondaryBtnText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.82}
                disabled={busy || !ready || !canSave}
                onPress={submit}
                style={[styles.primaryBtn, { flex: 1 }, (busy || !ready || !canSave) && { opacity: 0.6 }]}
                accessibilityRole="button"
                accessibilityLabel="Lưu mật khẩu mới"
              >
                {busy ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="shield-checkmark-outline" size={17} color="#FFFFFF" />
                )}
                <Text style={styles.primaryBtnText}>
                  {busy ? 'Đang xử lý…' : 'Lưu mật khẩu mới'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    gap: 14
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: colors.roseLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.roseText,
    lineHeight: 18
  },
  formBody: {
    gap: 14
  },
  fieldGroup: {
    gap: 6
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155'
  },
  inputWrap: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    borderRadius: 13,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12
  },
  inputWrapFocused: {
    borderColor: colors.blue,
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      web: { boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.12)' }
    })
  },
  inputIcon: {
    marginRight: 9
  },
  inputWrapInvalid: {
    borderColor: colors.rose
  },
  fieldFeedback: {
    color: colors.emeraldText,
    fontSize: 12,
    lineHeight: 18
  },
  fieldFeedbackInvalid: {
    color: colors.roseText
  },
  inputText: {
    flex: 1,
    paddingVertical: 11,
    color: colors.ink,
    fontSize: 14.5,
    fontWeight: '500'
  },
  ruleBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7
  },
  ruleText: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '500'
  },
  ruleTextMet: {
    color: colors.ink,
    fontWeight: '600'
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4
  },
  secondaryBtn: {
    minHeight: 48,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: '#E11D48',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#E11D48',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.24,
        shadowRadius: 8
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 12px rgba(225, 29, 72, 0.24)' }
    })
  },
  secondaryBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  primaryBtn: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: colors.blueDark,
    ...Platform.select({
      ios: {
        shadowColor: colors.blueDark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.24,
        shadowRadius: 8
      },
      android: {
        elevation: 3
      },
      web: {
        boxShadow: '0 4px 12px rgba(29, 78, 216, 0.24)'
      }
    })
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF'
  },
  doneBox: {
    alignItems: 'center',
    paddingVertical: 12,
    gap: 10
  },
  doneIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.emeraldLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4
  },
  doneTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink
  },
  doneDesc: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 6
  }
});
