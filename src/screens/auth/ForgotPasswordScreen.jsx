import { useToastState } from '../../context/ToastContext';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { Badge, Body, Button, Card, Label, Page, Title, colors } from '../../components/ui';

export default function ForgotPasswordScreen() {
  const { user, ready, forgotPassword, verifyResetOtp, resetPassword, logout } = useSession();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState(user?.email || '');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useToastState();
  const [notice, setNotice] = useToastState('success');


  function clearSecrets() {
    setOtp('');
    setPassword('');
    setConfirm('');
    setVisible(false);
  }

  function handleBack() {
    if (busy) return;
    clearSecrets();
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(user ? '/(tabs)/account' : '/login');
  }

  async function sendCode() {
    if (email.trim().length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Vui lòng nhập email hợp lệ.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await forgotPassword(email);
      setEmail(email.trim().toLowerCase());
      clearSecrets();
      setStep('otp');
      setNotice('Đã gửi mã OTP đến email của bạn. Kiểm tra cả thư mục spam.');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    if (!/^[0-9]{6}$/.test(otp)) {
      setError('Mã OTP gồm đúng 6 chữ số.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await verifyResetOtp(email, otp);
      setStep('password');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function savePassword() {
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setError('Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.');
      return;
    }
    if (password !== confirm) {
      setError('Mật khẩu xác nhận chưa khớp.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await resetPassword({ email, otpCode: otp, newPassword: password, confirmPassword: confirm });
      clearSecrets();
      setStep('done');
      if (user) await logout();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const disabled = busy || !ready;
  const titles = {
    email: 'Quên mật khẩu',
    otp: 'Xác thực mã OTP',
    password: 'Đặt mật khẩu mới',
    done: 'Khôi phục thành công'
  };

  const stepNumbers = { email: 'Bước 1/3', otp: 'Bước 2/3', password: 'Bước 3/3', done: 'Hoàn tất' };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Page
        eyebrow="KHÔI PHỤC MẬT KHẨU"
        title={titles[step]}
        subtitle="Khôi phục tài khoản V-Eval bằng email đã đăng ký."
        onBack={step !== 'done' ? handleBack : undefined}
      >
        <Card style={localStyles.card}>
          {/* Step indicator badge */}
          <View style={localStyles.stepBadgeRow}>
            <Badge label={stepNumbers[step]} variant="blue" icon="shield-outline" />
          </View>

          {/* Step 1: Input Email */}
          {step === 'email' && (
            <View style={{ gap: 14 }}>
              <Body>Nhập email tài khoản V-Eval để nhận mã xác thực đặt lại mật khẩu.</Body>
              <View style={localStyles.fieldGroup}>
                <Label>Địa chỉ Email</Label>
                <View style={localStyles.inputWrapper}>
                  <Ionicons name="mail-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
                  <TextInput
                    accessibilityLabel="Email khôi phục"
                    style={localStyles.textInput}
                    value={email}
                    onChangeText={setEmail}
                    maxLength={150}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    placeholder="example@veval.edu.vn"
                    placeholderTextColor={colors.subtext}
                    editable={!disabled}
                  />
                </View>
              </View>
              <Button
                title={busy ? 'Đang gửi mã…' : 'Gửi mã xác thực OTP'}
                disabled={disabled}
                onPress={sendCode}
                icon="paper-plane-outline"
                style={{ marginTop: 4 }}
              />
            </View>
          )}

          {/* Step 2: Input OTP */}
          {step === 'otp' && (
            <View style={{ gap: 14 }}>
              <View style={localStyles.infoBanner}>
                <Ionicons name="mail-unread-outline" size={20} color={colors.blue} />
                <Body style={localStyles.infoText}>
                  Mã OTP 6 số đã gửi tới {email}, có hiệu lực trong 10 phút.
                </Body>
              </View>

              <View style={localStyles.fieldGroup}>
                <Label>Mã xác thực OTP (6 chữ số)</Label>
                <View style={localStyles.otpInputWrapper}>
                  <TextInput
                    accessibilityLabel="OTP khôi phục mật khẩu"
                    style={localStyles.otpTextInput}
                    value={otp}
                    onChangeText={(value) => setOtp(value.replace(/\D/g, '').slice(0, 6))}
                    keyboardType="number-pad"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="• • • • • •"
                    placeholderTextColor={colors.subtext}
                    editable={!disabled}
                  />
                </View>
              </View>

              <Button
                title={busy ? 'Đang kiểm tra…' : 'Xác thực mã OTP'}
                disabled={disabled}
                onPress={verifyCode}
                icon="checkmark-outline"
                style={{ marginTop: 4 }}
              />
            </View>
          )}

          {/* Step 3: New Password */}
          {step === 'password' && (
            <View style={{ gap: 14 }}>
              <Body>Mật khẩu mới yêu cầu tối thiểu 8 ký tự, gồm cả chữ hoa, chữ thường và số.</Body>

              <View style={localStyles.fieldGroup}>
                <Label>Mật khẩu mới</Label>
                <View style={localStyles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
                  <TextInput
                    accessibilityLabel="Mật khẩu mới"
                    style={localStyles.textInput}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!visible}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="new-password"
                    placeholder="Nhập mật khẩu mới"
                    placeholderTextColor={colors.subtext}
                    editable={!disabled}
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

              <View style={localStyles.fieldGroup}>
                <Label>Xác nhận mật khẩu mới</Label>
                <View style={localStyles.inputWrapper}>
                  <Ionicons name="shield-checkmark-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
                  <TextInput
                    accessibilityLabel="Xác nhận mật khẩu mới"
                    style={localStyles.textInput}
                    value={confirm}
                    onChangeText={setConfirm}
                    secureTextEntry={!visible}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="new-password"
                    placeholder="Nhập lại mật khẩu mới"
                    placeholderTextColor={colors.subtext}
                    editable={!disabled}
                  />
                </View>
              </View>

              <Button
                title={busy ? 'Đang cập nhật…' : 'Lưu mật khẩu mới'}
                disabled={disabled}
                onPress={savePassword}
                icon="checkmark-circle-outline"
                style={{ marginTop: 4 }}
              />

              <Button
                title="Nhập lại mã OTP"
                secondary
                disabled={disabled}
                onPress={() => {
                  setPassword('');
                  setConfirm('');
                  setVisible(false);
                  setError('');
                  setStep('otp');
                }}
                icon="arrow-back-outline"
              />
            </View>
          )}

          {/* Notice banner */}
          {!!notice && (
            <View style={localStyles.noticeBox}>
              <Ionicons name="information-circle" size={18} color={colors.blue} />
              <Body style={{ color: colors.blue, flex: 1, fontSize: 12 }}>{notice}</Body>
            </View>
          )}

          {/* Error banner */}
          {!!error && (
            <View style={localStyles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={colors.rose} />
              <Text accessibilityRole="alert" style={localStyles.errorText}>
                {error}
              </Text>
            </View>
          )}

          {/* Step 2 or 3 navigation helpers */}
          {(step === 'otp' || step === 'password') && (
            <View style={{ gap: 8, paddingTop: 4 }}>
              <Button
                title="Gửi lại mã OTP"
                secondary
                disabled={disabled}
                onPress={sendCode}
                icon="refresh-outline"
              />
              <Button
                title="Đổi địa chỉ email"
                secondary
                disabled={disabled}
                onPress={() => {
                  clearSecrets();
                  setError('');
                  setNotice('');
                  setStep('email');
                }}
                icon="create-outline"
              />
            </View>
          )}

          {/* Step 4: Done */}
          {step === 'done' && (
            <View style={localStyles.doneContainer}>
              <View style={localStyles.doneIconCircle}>
                <Ionicons name="checkmark-circle" size={48} color={colors.emerald} />
              </View>
              <Title style={{ textAlign: 'center', fontSize: 18 }}>Đặt lại mật khẩu thành công!</Title>
              <Body style={{ textAlign: 'center', lineHeight: 22 }}>
                Mật khẩu của bạn đã được cập nhật thành công. Hãy đăng nhập lại bằng mật khẩu mới.
              </Body>
            </View>
          )}

          {/* Done Return Button */}
          {step === 'done' && (
            <Button
              title="Đăng nhập ngay"
              disabled={busy}
              onPress={() => router.replace('/login')}
              icon="log-in-outline"
              style={{ marginTop: 4 }}
            />
          )}
        </Card>
      </Page>
    </KeyboardAvoidingView>
  );
}

const localStyles = StyleSheet.create({
  card: {
    padding: 22,
    gap: 14
  },
  stepBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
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
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.blueLight,
    borderWidth: 1,
    borderColor: colors.blueBorder,
    borderRadius: 12,
    padding: 12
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
  doneContainer: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16
  },
  doneIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.emeraldLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4
  }
});
