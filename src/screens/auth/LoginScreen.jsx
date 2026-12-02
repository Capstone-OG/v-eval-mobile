import { useToastState } from '../../context/ToastContext';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { Body, BrandLogo, Button, Card, Label, Page, Title, colors } from '../../components/ui';

export default function LoginScreen() {
  const { user, ready, login, restoreError } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useToastState();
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
        {/* Clean, Breathable Brand Header over Ambient Backdrop */}
        <View style={localStyles.brandHeader}>
          {/* Web Client Brand Logo */}
          <View style={localStyles.logoContainer}>
            <BrandLogo width={178} height={79} />
          </View>

          {/* Eyebrow Brand Badge */}
          <View style={localStyles.brandBadge}>
            <Ionicons name="sparkles" size={12} color={colors.blueDark} />
            <Text style={localStyles.brandBadgeText}>ÔN THI ĐGNL ĐHQG TP.HCM 2026</Text>
          </View>

          {/* Title & Subtitle */}
          <Text style={localStyles.headerTitle}>Đăng nhập tài khoản</Text>
          <Text style={localStyles.headerSubtitle}>
            Hệ thống khảo thí năng lực & đồng hành học tập thông minh
          </Text>
        </View>

        {/* Login Form Card */}
        <Card style={localStyles.formCard}>
          <Title style={localStyles.formTitle}>Thông tin đăng nhập</Title>

          {/* Email field */}
          <View style={localStyles.fieldGroup}>
            <Label>Email</Label>
            <View style={localStyles.inputWrapper}>
              <Ionicons name="mail-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
              <TextInput
                accessibilityLabel="Email"
                style={localStyles.textInput}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
                placeholder="example@veval.edu.vn"
                placeholderTextColor={colors.subtext}
                editable={!busy}
              />
            </View>
          </View>

          {/* Password field */}
          <View style={localStyles.fieldGroup}>
            <Label>Mật khẩu</Label>
            <View style={localStyles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
              <TextInput
                accessibilityLabel="Mật khẩu"
                style={localStyles.textInput}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!visible}
                autoCapitalize="none"
                autoComplete="current-password"
                placeholder="Nhập mật khẩu"
                placeholderTextColor={colors.subtext}
                editable={!busy}
                onSubmitEditing={submit}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                onPress={() => setVisible(!visible)}
                style={localStyles.eyeButton}
              >
                <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
              </Pressable>
            </View>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: -4 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quên mật khẩu?"
              disabled={busy || !ready}
              onPress={() => router.push('/forgot-password')}
              style={{ paddingVertical: 4 }}
            >
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.blue }}>Quên mật khẩu?</Text>
            </Pressable>
          </View>

          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: rememberMe }} disabled={busy || !ready} onPress={() => setRememberMe(!rememberMe)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 }}>
            <Ionicons name={rememberMe ? 'checkbox' : 'square-outline'} size={22} color={colors.blue} />
            <Text style={{ color: colors.ink }}>Ghi nhớ đăng nhập</Text>
          </Pressable>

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

          {/* Secondary Actions */}
          <View style={localStyles.dividerRow}>
            <View style={localStyles.dividerLine} />
            <Text style={localStyles.dividerText}>hoặc</Text>
            <View style={localStyles.dividerLine} />
          </View>

          <Button
            title="Chưa có tài khoản? Đăng ký ngay"
            secondary
            disabled={busy || !ready}
            onPress={() => router.push('/register')}
            icon="person-add-outline"
          />

        </Card>

        {/* Footer Note */}
        <View style={localStyles.footer}>
          <Ionicons name="information-circle-outline" size={15} color={colors.muted} />
          <Body style={localStyles.footerText}>
            Dành cho học sinh và phụ huynh. Đăng nhập bằng tài khoản V-Eval được cấp hoặc tự đăng ký.
          </Body>
        </View>
      </Page>
    </KeyboardAvoidingView>
  );
}

const localStyles = StyleSheet.create({
  brandHeader: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
    paddingHorizontal: 12
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#93C5FD',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#1D4ED8',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 2px 6px 0 rgba(29, 78, 216, 0.08)' }
    })
  },
  brandBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.blueDark,
    letterSpacing: 0.8
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: '900',
    color: colors.ink,
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: 4
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 320,
    fontWeight: '500'
  },
  formCard: {
    padding: 24,
    borderRadius: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 16
      },
      android: {
        elevation: 4
      },
      web: {
        boxShadow: '0 8px 24px -4px rgba(15, 23, 42, 0.08)'
      }
    })
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 2
  },
  fieldGroup: {
    gap: 6
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    minHeight: 50
  },
  fieldIcon: {
    marginRight: 8
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: colors.ink,
    paddingVertical: 12
  },
  eyeButton: {
    padding: 6
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.roseLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12
  },
  errorText: {
    color: colors.roseText,
    fontSize: 13,
    fontWeight: '600',
    flex: 1
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 4
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.line
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.subtext
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    marginTop: 8
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    flexShrink: 1
  }
});
