import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { BrandLogo, Button, Card, Label, Page, colors } from '../../components/ui';

export default function LoginScreen() {
  const { user, ready, login, restoreError } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [focusedField, setFocusedField] = useState('');
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  if (ready && user) return <Redirect href="/(tabs)" />;

  async function submit() {
    if (!email.trim() || !password) {
      setError('Vui lòng nhập email và mật khẩu.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await login(email, password, rememberMe);
    } catch (e) {
      if (e.code === 'Auth.AccountNotActivated' || e.message?.includes('chưa được kích hoạt')) {
        router.push({ pathname: '/verify-account', params: { email: email.trim().toLowerCase() } });
        return;
      }
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Page hideHeader>
        {/* Clean Modern Brand Header */}
        <View style={localStyles.brandHeader}>
          <View style={localStyles.logoContainer}>
            <BrandLogo width={152} height={68} />
          </View>

          <View style={localStyles.brandBadge}>
            <View style={localStyles.brandBadgeDot} />
            <Text style={localStyles.brandBadgeText}>ÔN THI ĐGNL ĐHQG TP.HCM 2026</Text>
          </View>

          <Text style={localStyles.headerTitle}>Đăng nhập</Text>
          <Text style={localStyles.headerSubtitle}>
            Chào mừng trở lại — tiếp tục hành trình học tập cùng V-Eval.
          </Text>
        </View>

        {/* Clean Elevated Login Card */}
        <Card style={localStyles.formCard}>
          {/* Email field */}
          <View style={localStyles.fieldGroup}>
            <Label style={localStyles.fieldLabel}>Email</Label>
            <View
              style={[
                localStyles.inputWrapper,
                focusedField === 'email' && localStyles.inputWrapperFocused
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={18}
                color={focusedField === 'email' ? colors.blue : colors.muted}
                style={localStyles.fieldIcon}
              />
              <TextInput
                accessibilityLabel="Email"
                style={localStyles.textInput}
                value={email}
                onChangeText={setEmail}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField((curr) => (curr === 'email' ? '' : curr))}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
                editable={!busy}
              />
            </View>
          </View>

          {/* Password field */}
          <View style={localStyles.fieldGroup}>
            <Label style={localStyles.fieldLabel}>Mật khẩu</Label>
            <View
              style={[
                localStyles.inputWrapper,
                focusedField === 'password' && localStyles.inputWrapperFocused
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={focusedField === 'password' ? colors.blue : colors.muted}
                style={localStyles.fieldIcon}
              />
              <TextInput
                accessibilityLabel="Mật khẩu"
                style={localStyles.textInput}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField((curr) => (curr === 'password' ? '' : curr))}
                secureTextEntry={!visible}
                autoCapitalize="none"
                autoComplete="current-password"
                editable={!busy}
                onSubmitEditing={submit}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                onPress={() => setVisible(!visible)}
                hitSlop={8}
                style={localStyles.eyeButton}
              >
                <Ionicons
                  name={visible ? 'eye-off-outline' : 'eye-outline'}
                  size={19}
                  color={colors.muted}
                />
              </Pressable>
            </View>
          </View>

          {/* Remember me & Forgot password on one crisp horizontal row */}
          <View style={localStyles.utilityRow}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: rememberMe }}
              disabled={busy || !ready}
              onPress={() => setRememberMe(!rememberMe)}
              hitSlop={6}
              style={localStyles.rememberRow}
            >
              <View style={[localStyles.checkbox, rememberMe && localStyles.checkboxChecked]}>
                {rememberMe && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
              </View>
              <Text style={localStyles.rememberText}>Ghi nhớ đăng nhập</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quên mật khẩu?"
              disabled={busy || !ready}
              onPress={() => router.push('/forgot-password')}
              hitSlop={8}
              style={localStyles.forgotBtn}
            >
              <Text style={localStyles.forgotText}>Quên mật khẩu?</Text>
            </Pressable>
          </View>

          {/* Error Message */}
          {!!(error || restoreError) && (
            <View style={localStyles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={colors.rose} />
              <Text accessibilityRole="alert" style={localStyles.errorText}>
                {error || restoreError}
              </Text>
            </View>
          )}

          {/* Submit Button */}
          <Button
            title={busy ? 'Đang xác thực…' : 'Đăng nhập'}
            disabled={busy || !ready}
            onPress={submit}
            icon="arrow-forward"
            style={{ marginTop: 4 }}
          />
        </Card>

        {/* Sleek Bottom Switch Link */}
        <View style={localStyles.switchRow}>
          <Text style={localStyles.switchLabel}>Chưa có tài khoản?</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Chưa có tài khoản? Đăng ký ngay"
            disabled={busy || !ready}
            onPress={() => router.push('/register')}
            hitSlop={8}
            style={({ pressed }) => [localStyles.switchBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={localStyles.switchAction}>Đăng ký ngay</Text>
          </Pressable>
        </View>

        {/* Subtle Role Note */}
        <View style={localStyles.footer}>
          <Ionicons name="shield-checkmark-outline" size={14} color={colors.subtext} />
          <Text style={localStyles.footerText}>
            Dành cho học sinh và phụ huynh hệ thống V-Eval
          </Text>
        </View>
      </Page>
    </KeyboardAvoidingView>
  );
}

const localStyles = StyleSheet.create({
  brandHeader: {
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 6,
    paddingHorizontal: 12
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12
  },
  brandBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563EB'
  },
  brandBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: colors.blueDark,
    letterSpacing: 0.8
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.9,
    textAlign: 'center',
    marginBottom: 6
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 310,
    fontWeight: '500'
  },
  formCard: {
    padding: 22,
    borderRadius: 26,
    gap: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.06,
        shadowRadius: 20
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 10px 28px rgba(15, 23, 42, 0.06)' }
    })
  },
  fieldGroup: {
    gap: 6
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginLeft: 2
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    borderRadius: 15,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    minHeight: 52
  },
  inputWrapperFocused: {
    borderColor: '#2563EB',
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 8
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.12)' }
    })
  },
  fieldIcon: {
    marginRight: 10
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.ink,
    paddingVertical: 12
  },
  eyeButton: {
    padding: 6,
    marginRight: -4
  },
  utilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: -2
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkboxChecked: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  rememberText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#334155'
  },
  forgotBtn: {
    paddingVertical: 4
  },
  forgotText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.blueDark
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.roseLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11
  },
  errorText: {
    color: colors.roseText,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    lineHeight: 18
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B'
  },
  switchBtn: {
    paddingVertical: 4,
    paddingHorizontal: 4
  },
  switchAction: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.blueDark
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16
  },
  footerText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.subtext,
    textAlign: 'center'
  }
});
