import { useToastState } from '../../context/ToastContext';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { Body, Button, Card, Label, Page, Title, colors } from '../../components/ui';

export default function VerifyAccountScreen() {
  const params = useLocalSearchParams();
  const { user, ready, verifyAccount, resendRegistrationOtp, pendingRegistrationEmail } = useSession();
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useToastState();
  const [verified, setVerified] = useState(false);
  const [resending, setResending] = useState(false);
  const [retryAt, setRetryAt] = useState(() => pendingRegistrationEmail ? Date.now() + 60000 : 0);
  const [secondsLeft, setSecondsLeft] = useState(() => pendingRegistrationEmail ? 60 : 0);
  const [resendMessage, setResendMessage] = useState('');
  const canResend = !!pendingRegistrationEmail && email.trim().toLowerCase() === pendingRegistrationEmail;
  const working = busy || resending;

  useEffect(() => {
    if (!retryAt) return undefined;
    const update = () => setSecondsLeft(Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [retryAt]);

  async function resend() {
    if (working || secondsLeft > 0) return;
    if (!canResend) {
      router.replace({ pathname: '/register', params: { email: email.trim() } });
      return;
    }
    setResending(true);
    setError('');
    setResendMessage('');
    try {
      await resendRegistrationOtp(email);
      setOtp('');
      setResendMessage('Đã yêu cầu gửi lại mã. Vui lòng kiểm tra Hộp thư đến và Spam/Thư rác.');
      setRetryAt(Date.now() + 60000);
      setSecondsLeft(60);
    } catch (e) {
      setError(e.message);
    } finally {
      setResending(false);
    }
  }

  if (ready && user) return <Redirect href="/(tabs)" />;

  async function submit() {
    if (working) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setError('Vui lòng nhập email đăng ký.');
    }
    if (!/^[0-9]{6}$/.test(otp)) {
      return setError('Mã OTP gồm đúng 6 chữ số.');
    }
    setBusy(true);
    setError('');
    try {
      await verifyAccount(email, otp);
      setVerified(true);
      setOtp('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Page
        title={verified ? 'Xác thực thành công!' : 'Xác thực tài khoản'}
        subtitle="Kích hoạt tài khoản V-Eval để bắt đầu học tập."
      >
        <Card style={localStyles.card}>
          {verified ? (
            <View style={localStyles.successContainer}>
              <View style={localStyles.successIconCircle}>
                <Ionicons name="checkmark-circle" size={48} color={colors.emerald} />
              </View>
              <Title style={{ textAlign: 'center', fontSize: 18 }}>Tài khoản đã kích hoạt!</Title>
              <Body style={{ textAlign: 'center', lineHeight: 22 }}>
                Tài khoản của bạn đã sẵn sàng. Hãy đăng nhập bằng email và mật khẩu vừa tạo để tiếp tục.
              </Body>
              <Button
                title="Đăng nhập ngay"
                onPress={() => router.replace('/login')}
                icon="arrow-forward"
                style={{ width: '100%', marginTop: 8 }}
              />
            </View>
          ) : (
            <View style={{ gap: 14 }}>
              {/* Info banner */}
              <View style={localStyles.infoBanner}>
                <Ionicons name="mail-unread-outline" size={20} color={colors.blue} />
                <Body style={localStyles.infoText}>
                  Vui lòng kiểm tra email để lấy mã OTP 6 số, có hiệu lực trong 10 phút. Nếu chưa thấy, hãy kiểm tra cả Spam/Thư rác.
                </Body>
              </View>

              {/* Email Input */}
              <View style={localStyles.fieldGroup}>
                <Label>Email đăng ký</Label>
                <View style={localStyles.inputWrapper}>
                  <Ionicons name="mail-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
                  <TextInput
                    accessibilityLabel="Email xác thực"
                    style={localStyles.textInput}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    placeholder="example@veval.edu.vn"
                    placeholderTextColor={colors.subtext}
                    editable={!working}
                  />
                </View>
              </View>

              {/* OTP Input */}
              <View style={localStyles.fieldGroup}>
                <Label>Mã xác thực OTP (6 chữ số)</Label>
                <View style={localStyles.otpInputWrapper}>
                  <TextInput
                    accessibilityLabel="Mã OTP"
                    style={localStyles.otpTextInput}
                    value={otp}
                    onChangeText={(value) => setOtp(value.replace(/\D/g, '').slice(0, 6))}
                    keyboardType="number-pad"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="• • • • • •"
                    placeholderTextColor={colors.subtext}
                    editable={!working}
                  />
                </View>
              </View>

              {/* Error box */}
              {!!error && (
                <View style={localStyles.errorBox}>
                  <Ionicons name="alert-circle" size={18} color={colors.rose} />
                  <Text accessibilityRole="alert" style={localStyles.errorText}>
                    {error}
                  </Text>
                </View>
              )}

              {/* Actions */}
              <Button
                title={busy ? 'Đang xác thực…' : 'Xác thực tài khoản'}
                disabled={working || !ready}
                onPress={submit}
                icon="shield-checkmark-outline"
                style={{ marginTop: 4 }}
              />

              {!!resendMessage && <Body accessibilityRole="alert">{resendMessage}</Body>}
              {!canResend && (
                <Body>Để gửi lại mã sau khi mở lại app, vui lòng nhập lại thông tin đăng ký với cùng email. Tài khoản chưa kích hoạt có thể yêu cầu mã mới theo cách này.</Body>
              )}
              <Button
                title={resending ? 'Đang gửi lại…' : canResend && secondsLeft > 0 ? `Gửi lại mã sau ${secondsLeft} giây` : 'Gửi lại mã xác thực'}
                secondary
                disabled={working || !ready || (canResend && secondsLeft > 0)}
                onPress={resend}
                icon="mail-outline"
              />

              <Button
                title="Quay lại đăng ký"
                secondary
                disabled={working}
                onPress={() => router.replace('/register')}
                icon="arrow-back-outline"
              />

              <Button
                title="Đã có tài khoản? Đăng nhập"
                secondary
                disabled={working}
                onPress={() => router.replace('/login')}
              />
            </View>
          )}
        </Card>
      </Page>
    </KeyboardAvoidingView>
  );
}

const localStyles = StyleSheet.create({
  card: {
    padding: 22
  },
  successContainer: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16
  },
  successIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.emeraldLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.blueLight,
    borderWidth: 1,
    borderColor: colors.blueBorder,
    borderRadius: 14,
    padding: 12
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: colors.blue,
    lineHeight: 18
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
  otpInputWrapper: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    backgroundColor: '#fff',
    minHeight: 54,
    justifyContent: 'center'
  },
  otpTextInput: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.blue,
    textAlign: 'center',
    letterSpacing: 8,
    paddingVertical: 10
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
  }
});
