import { useToast, useToastState } from '../../context/ToastContext';
import React, { useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { Body, BrandLogo, Button, Card, Label, Page, Title, colors } from '../../components/ui';
import { useResource } from '../../hooks/useResource';

export default function RegisterScreen() {
  const { showToast } = useToast();
  const { user, ready, register, getCampuses, validateEmail } = useSession();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', roleName: 'STUDENT', schoolName: '' });
  const [confirm, setConfirm] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useToastState();
  const [targetScore, setTargetScore] = useState('900');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [campusId, setCampusId] = useState('');
  const campusResource = useResource(() => form.roleName === 'STUDENT' ? getCampuses() : [], `registration-campuses:${form.roleName}`);
  const campuses = campusResource.data || [];
  const selectedCampusId = campusId || campuses[0]?.campusId || campuses[0]?.id || '';
  const [emailCheck, setEmailCheck] = useState(null);
  const emailSequence = useRef(0);
  const targetOptions = [
    { value: '900', label: '900+ (Bách Khoa/Y Dược)' },
    { value: '800', label: '800+ (KHTN/Kinh Tế)' },
    { value: '700', label: '700+ (Tiêu chuẩn)' },
  ];

  const [slideAnim] = useState(() => new Animated.Value(form.roleName === 'STUDENT' ? 0 : 1));

  const change = (name) => (value) => {
    if (name === 'email') { emailSequence.current += 1; setEmailCheck(null); }
    setForm((old) => ({ ...old, [name]: value }));
  };

  async function checkEmail() {
    const current = ++emailSequence.current;
    const email = form.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    setEmailCheck({ checking: true });
    try {
      const result = await validateEmail(email);
      if (current === emailSequence.current) setEmailCheck(result);
    } catch (e) {
      if (current === emailSequence.current) {
        setEmailCheck({ message: e.message, failed: true });
        showToast(e.message || 'Không kiểm tra được email.', 'error');
      }
    }
  }

  const selectRole = (role) => {
    if (busy || form.roleName === role) return;
    change('roleName')(role);
    Animated.spring(slideAnim, {
      toValue: role === 'STUDENT' ? 0 : 1,
      useNativeDriver: false,
      speed: 28,
      bounciness: 6
    }).start();
  };

  if (ready && user) return <Redirect href="/(tabs)" />;

  async function submit() {
    if (!form.fullName.trim() || form.fullName.trim().length > 150) return setError('Họ tên phải có từ 1 đến 150 ký tự.');
    if (form.email.trim().length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError('Vui lòng nhập email hợp lệ.');
    if (!/^(0|\+84)[35789][0-9]{8}$/.test(form.phone.trim().replace(/[\s.-]/g, ''))) return setError('Vui lòng nhập số điện thoại Việt Nam hợp lệ.');
    if (form.password.length < 8 || !/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password) || !/[0-9]/.test(form.password)) return setError('Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.');
    if (form.password !== confirm) return setError('Mật khẩu xác nhận chưa khớp.');
    if (!agreeTerms) return setError('Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.');
    if (form.roleName === 'STUDENT') {
      if (!form.schoolName.trim() || form.schoolName.trim().length > 255) return setError('Vui lòng nhập tên trường học, tối đa 255 ký tự.');
      if (campusResource.loading || campusResource.error) return setError('Vui lòng tải danh sách cơ sở trước khi đăng ký.');
    }

    setBusy(true);
    setError('');
    try {
      emailSequence.current += 1;
      const emailResult = await validateEmail(form.email);
      setEmailCheck(emailResult);
      if (!emailResult.isValid || !emailResult.isAvailable) {
        setError(emailResult.message || 'Email chưa đủ điều kiện đăng ký.'); return;
      }
      const result = await register({ ...form, campusId: selectedCampusId, targetScore });
      router.replace({ pathname: '/verify-account', params: { email: result.email || form.email.trim().toLowerCase() } });
    } catch (e) {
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
            <Text style={localStyles.brandBadgeText}>THÀNH VIÊN MỚI • V-EVAL 2026</Text>
          </View>

          {/* Title & Subtitle */}
          <Text style={localStyles.headerTitle}>Tạo tài khoản mới</Text>
          <Text style={localStyles.headerSubtitle}>
            Đăng ký tài khoản học sinh hoặc phụ huynh để bắt đầu hành trình khảo thí.
          </Text>
        </View>

        <Card style={localStyles.formCard}>
          <Title style={localStyles.cardHeader}>Thông tin cá nhân</Title>

          {/* Role selector with smooth sliding animation */}
          <View style={localStyles.fieldGroup}>
            <Label>Bạn đăng ký với tư cách</Label>
            <View style={localStyles.segmentedControl}>
              {/* Animated sliding background pill */}
              <Animated.View
                style={[
                  localStyles.slidingPill,
                  {
                    left: slideAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '50%']
                    })
                  }
                ]}
              />

              {/* Option 1: Học sinh */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Học sinh"
                onPress={() => selectRole('STUDENT')}
                style={localStyles.segmentOption}
              >
                <Ionicons
                  name="school"
                  size={17}
                  color={form.roleName === 'STUDENT' ? '#FFFFFF' : '#64748B'}
                />
                <Text
                  style={[
                    localStyles.segmentText,
                    form.roleName === 'STUDENT' && localStyles.segmentTextActive
                  ]}
                >
                  Học sinh
                </Text>
              </Pressable>

              {/* Option 2: Phụ huynh */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Phụ huynh"
                onPress={() => selectRole('PARENT')}
                style={localStyles.segmentOption}
              >
                <Ionicons
                  name="people"
                  size={17}
                  color={form.roleName === 'PARENT' ? '#FFFFFF' : '#64748B'}
                />
                <Text
                  style={[
                    localStyles.segmentText,
                    form.roleName === 'PARENT' && localStyles.segmentTextActive
                  ]}
                >
                  Phụ huynh
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Full name */}
          <View style={localStyles.fieldGroup}>
            <Label>{form.roleName === 'STUDENT' ? 'Họ và tên học sinh' : 'Họ và tên phụ huynh'}</Label>
            <View style={localStyles.inputWrapper}>
              <Ionicons name="person-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
              <TextInput
                accessibilityLabel="Họ và tên"
                style={localStyles.textInput}
                value={form.fullName}
                onChangeText={change('fullName')}
                maxLength={150}
                autoComplete="name"
                placeholder="Nguyễn Văn A"
                placeholderTextColor={colors.subtext}
                editable={!busy}
              />
            </View>
          </View>

          {/* Email */}
          <View style={localStyles.fieldGroup}>
            <Label>Địa chỉ Email</Label>
            <View style={localStyles.inputWrapper}>
              <Ionicons name="mail-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
              <TextInput
                accessibilityLabel="Email đăng ký"
                style={localStyles.textInput}
                value={form.email}
                onChangeText={change('email')}
                onBlur={checkEmail}
                maxLength={150}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                placeholder="example@veval.edu.vn"
                placeholderTextColor={colors.subtext}
                editable={!busy}
              />
            </View>
          </View>

          {/* Phone */}
          <View style={localStyles.fieldGroup}>
            <Label>Số điện thoại liên hệ</Label>
            <View style={localStyles.inputWrapper}>
              <Ionicons name="call-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
              <TextInput
                accessibilityLabel="Số điện thoại"
                style={localStyles.textInput}
                value={form.phone}
                onChangeText={change('phone')}
                keyboardType="phone-pad"
                autoComplete="tel"
                placeholder="0912345678"
                placeholderTextColor={colors.subtext}
                editable={!busy}
              />
            </View>
          </View>

          {emailCheck && <View style={localStyles.fieldGroup}>
            <Body>{emailCheck.checking ? 'Đang kiểm tra email…' : emailCheck.message}</Body>
            {!!emailCheck.suggestedEmail && <Button title={`Sửa thành: ${emailCheck.suggestedEmail}`} secondary disabled={busy} onPress={() => change('email')(emailCheck.suggestedEmail)} />}
          </View>}

          {form.roleName === 'STUDENT' && <View style={localStyles.fieldGroup}>
            <Label>Trường đang học</Label>
            <View style={localStyles.inputWrapper}>
              <Ionicons name="school-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
              <TextInput accessibilityLabel="Trường đang học" style={localStyles.textInput} value={form.schoolName} onChangeText={change('schoolName')} placeholder="Ví dụ: THPT Nguyễn Thị Minh Khai" placeholderTextColor={colors.subtext} maxLength={255} editable={!busy} />
            </View>
            <Label>Mục tiêu ĐGNL</Label>
            {targetOptions.map((option) => <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{ checked: targetScore === option.value }} disabled={busy} onPress={() => setTargetScore(option.value)} style={[localStyles.inputWrapper, { gap: 8, paddingVertical: 10 }]}>
              <Ionicons name={targetScore === option.value ? 'radio-button-on' : 'radio-button-off'} size={20} color={colors.blue} />
              <Text style={{ color: colors.ink, flexShrink: 1 }}>{option.label}</Text>
            </Pressable>)}
          </View>}

          {form.roleName === 'STUDENT' && <View style={localStyles.fieldGroup}>
            <Label>Cơ sở đào tạo</Label>
            {campusResource.loading ? <Body>Đang tải cơ sở…</Body> : campusResource.error ? <>
              <Body>{campusResource.error}</Body><Button title="Tải lại cơ sở" secondary disabled={busy} onPress={campusResource.reload} />
            </> : campuses.length ? campuses.map((campus) => {
              const id = campus.campusId || campus.id;
              return <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: selectedCampusId === id }} disabled={busy} onPress={() => setCampusId(id)} style={[localStyles.inputWrapper, { gap: 8, paddingVertical: 10 }]}>
                <Ionicons name={selectedCampusId === id ? 'radio-button-on' : 'radio-button-off'} size={20} color={colors.blue} />
                <Text style={{ color: colors.ink, flexShrink: 1 }}>{campus.name}</Text>
              </Pressable>;
            }) : <Body>Chưa có cơ sở để lựa chọn.</Body>}
          </View>}

          {/* Password */}
          <View style={localStyles.fieldGroup}>
            <Label>Mật khẩu</Label>
            <View style={localStyles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
              <TextInput
                accessibilityLabel="Mật khẩu đăng ký"
                style={localStyles.textInput}
                value={form.password}
                onChangeText={change('password')}
                secureTextEntry={!visible}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                placeholder="Ít nhất 8 ký tự (hoa, thường, số)"
                placeholderTextColor={colors.subtext}
                editable={!busy}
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

          {/* Confirm Password */}
          <View style={localStyles.fieldGroup}>
            <Label>Xác nhận mật khẩu</Label>
            <View style={localStyles.inputWrapper}>
              <Ionicons name="shield-checkmark-outline" size={18} color={colors.muted} style={localStyles.fieldIcon} />
              <TextInput
                accessibilityLabel="Xác nhận mật khẩu"
                style={localStyles.textInput}
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry={!visible}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu"
                placeholderTextColor={colors.subtext}
                editable={!busy}
              />
            </View>
          </View>

          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: agreeTerms }} disabled={busy} onPress={() => setAgreeTerms(!agreeTerms)} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <Ionicons name={agreeTerms ? 'checkbox' : 'square-outline'} size={22} color={colors.blue} />
            <Text style={{ flex: 1, color: colors.ink }}>Tôi đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của V-Eval.</Text>
          </Pressable>

          {/* Error Message */}
          {!!error && (
            <View style={localStyles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={colors.rose} />
              <Text accessibilityRole="alert" style={localStyles.errorText}>
                {error}
              </Text>
            </View>
          )}

          {/* Submit Button */}
          <Button
            title={busy ? 'Đang tạo tài khoản…' : 'Đăng ký và nhận mã OTP'}
            disabled={busy || !ready}
            onPress={submit}
            icon="arrow-forward"
            style={{ marginTop: 6 }}
          />

          <Button
            title="Đã có tài khoản? Đăng nhập ngay"
            secondary
            disabled={busy}
            onPress={() => router.replace('/login')}
            icon="log-in-outline"
          />
        </Card>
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
  cardHeader: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 2
  },
  fieldGroup: {
    gap: 6
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    padding: 4,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    height: 52
  },
  slidingPill: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    width: '50%',
    backgroundColor: colors.blueDark,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    ...Platform.select({
      ios: {
        shadowColor: colors.blueDark,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.28,
        shadowRadius: 6
      },
      android: {
        elevation: 3
      },
      web: {
        boxShadow: '0 3px 8px -1px rgba(29, 78, 216, 0.3)'
      }
    })
  },
  segmentOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    zIndex: 1
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B'
  },
  segmentTextActive: {
    color: '#FFFFFF'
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
  }
});
