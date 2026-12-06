import { useToast, useToastState } from '../../context/ToastContext';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions
} from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../../context/SessionContext';
import { BrandLogo, Button, Card, Label, Page, colors } from '../../components/ui';
import { useResource } from '../../hooks/useResource';

const TARGET_OPTIONS = [
  {
    value: '900',
    title: '900+ điểm',
    subtitle: 'Bách Khoa / Y Dược',
    label: '900+ (Bách Khoa/Y Dược)'
  },
  {
    value: '800',
    title: '800+ điểm',
    subtitle: 'KHTN / Kinh Tế',
    label: '800+ (KHTN/Kinh Tế)'
  },
  {
    value: '700',
    title: '700+ điểm',
    subtitle: 'Tiêu chuẩn ĐGNL',
    label: '700+ (Tiêu chuẩn)'
  }
];

function FloatingSelectMenu({ visible, anchor, options, selectedValue, onSelect, onClose }) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [popAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      popAnim.setValue(0);
      Animated.spring(popAnim, {
        toValue: 1,
        tension: 220,
        friction: 22,
        useNativeDriver: true
      }).start();
    }
  }, [visible, popAnim]);

  if (!visible || !anchor) return null;

  const horizontalMargin = 16;
  const menuWidth = Math.min(anchor.width || windowWidth - horizontalMargin * 2, windowWidth - horizontalMargin * 2);
  const menuLeft = Math.max(
    horizontalMargin,
    Math.min(anchor.x, windowWidth - horizontalMargin - menuWidth)
  );

  const estimatedHeight = Math.min(options.length * 56 + 10, 232);
  const bottomSafe = Math.max(insets.bottom, 16) + 12;
  const topSafe = Math.max(insets.top, 16) + 12;
  const spaceBelow = windowHeight - (anchor.y + anchor.height + 6) - bottomSafe;
  const spaceAbove = anchor.y - 6 - topSafe;

  const openAbove = spaceBelow < Math.min(estimatedHeight, 150) && spaceAbove > spaceBelow;
  const maxHeight = Math.max(112, Math.min(232, openAbove ? spaceAbove : spaceBelow));
  const actualHeight = Math.min(estimatedHeight, maxHeight);
  const menuTop = openAbove
    ? Math.max(topSafe, anchor.y - actualHeight - 6)
    : Math.min(anchor.y + anchor.height + 6, windowHeight - bottomSafe - actualHeight);

  const animatedStyle = {
    opacity: popAnim,
    transform: [
      {
        translateY: popAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [openAbove ? 6 : -6, 0]
        })
      }
    ]
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={localStyles.popoverOverlay}>
        <Pressable
          collapsable={false}
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Đóng danh sách chọn"
        />

        <Animated.View
          style={[
            localStyles.dropdownPopover,
            {
              top: Math.round(menuTop),
              left: Math.round(menuLeft),
              width: Math.round(menuWidth),
              maxHeight
            },
            animatedStyle
          ]}
        >
          <ScrollView
            style={{ maxHeight }}
            contentContainerStyle={localStyles.dropdownListContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {options.map((item, idx) => {
              const active = item.value === selectedValue;
              const isLast = idx === options.length - 1;
              return (
                <Pressable
                  key={item.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  onPress={() => {
                    onSelect(item.value);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    localStyles.dropdownOption,
                    active && localStyles.dropdownOptionActive,
                    !isLast && localStyles.dropdownOptionBorder,
                    pressed && { backgroundColor: '#EFF6FF' }
                  ]}
                >
                  <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
                    <Text
                      style={[
                        localStyles.dropdownOptionTitle,
                        active && localStyles.dropdownOptionTitleActive
                      ]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    {!!item.subtitle && (
                      <Text style={localStyles.dropdownOptionSub} numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    )}
                  </View>

                  {active && <Ionicons name="checkmark" size={18} color="#2563EB" />}
                </Pressable>
              );
            })}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

export default function RegisterScreen() {
  const params = useLocalSearchParams();
  const { showToast } = useToast();
  const { user, ready, register, getCampuses, validateEmail } = useSession();
  const [form, setForm] = useState({
    fullName: '',
    email: typeof params.email === 'string' ? params.email : '',
    phone: '',
    password: '',
    roleName: 'STUDENT',
    schoolName: ''
  });
  const [confirm, setConfirm] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [focusedField, setFocusedField] = useState('');
  const [openDropdown, setOpenDropdown] = useState(null); // { type: 'target' | 'campus', anchor }
  const [trackWidth, setTrackWidth] = useState(0);
  const [error, setError] = useToastState();
  const [targetScore, setTargetScore] = useState('900');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [campusId, setCampusId] = useState('');
  const campusResource = useResource(
    () => (form.roleName === 'STUDENT' ? getCampuses() : []),
    `registration-campuses:${form.roleName}`
  );
  const campuses = campusResource.data || [];
  const selectedCampusId = campusId || campuses[0]?.campusId || campuses[0]?.id || '';
  const selectedCampus = campuses.find((c) => (c.campusId || c.id) === selectedCampusId) || null;
  const selectedTarget = TARGET_OPTIONS.find((o) => o.value === targetScore) || TARGET_OPTIONS[0];
  const [emailCheck, setEmailCheck] = useState(null);
  const emailSequence = useRef(0);
  const fieldInputRefs = useRef({});
  const targetTriggerRef = useRef(null);
  const campusTriggerRef = useRef(null);

  const [slideAnim] = useState(() => new Animated.Value(form.roleName === 'STUDENT' ? 0 : 1));

  const change = (name) => (value) => {
    if (name === 'email') {
      emailSequence.current += 1;
      setEmailCheck(null);
    }
    setForm((old) => ({ ...old, [name]: value }));
  };

  const focusField = (name) => {
    setOpenDropdown(null);
    setFocusedField(name);
  };

  const focusInput = (name) => {
    if (busy) return;
    setOpenDropdown(null);
    const input = fieldInputRefs.current[name];
    if (!input?.isFocused?.()) input?.focus();
  };

  function toggleDropdown(type, triggerRef) {
    if (busy) return;
    if (openDropdown?.type === type) {
      setOpenDropdown(null);
      return;
    }
    Keyboard.dismiss();
    setFocusedField('');
    triggerRef.current?.measureInWindow?.((x, y, width, height) => {
      if (Number.isFinite(x) && Number.isFinite(y) && height > 0) {
        setOpenDropdown({ type, anchor: { x, y, width, height } });
      }
    });
  }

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
    setOpenDropdown(null);
    change('roleName')(role);
    Animated.spring(slideAnim, {
      toValue: role === 'STUDENT' ? 0 : 1,
      useNativeDriver: true,
      speed: 24,
      bounciness: 5
    }).start();
  };

  if (ready && user) return <Redirect href="/(tabs)" />;

  const hasMinLen = form.password.length >= 8;
  const hasCases = /[A-Z]/.test(form.password) && /[a-z]/.test(form.password);
  const hasDigit = /[0-9]/.test(form.password);
  const passwordsMatch = !!confirm && form.password === confirm;

  const campusOptions = campuses.map((campus) => ({
    value: campus.campusId || campus.id,
    title: campus.name || 'Cơ sở đào tạo',
    subtitle: campus.address || campus.code || ''
  }));

  async function submit() {
    setOpenDropdown(null);
    if (!form.fullName.trim() || form.fullName.trim().length > 150) {
      return setError('Họ tên phải có từ 1 đến 150 ký tự.');
    }
    if (form.email.trim().length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setError('Vui lòng nhập email hợp lệ.');
    }
    if (!/^(0|\+84)[35789][0-9]{8}$/.test(form.phone.trim().replace(/[\s.-]/g, ''))) {
      return setError('Vui lòng nhập số điện thoại Việt Nam hợp lệ.');
    }
    if (!hasMinLen || !hasCases || !hasDigit) {
      return setError('Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.');
    }
    if (form.password !== confirm) {
      return setError('Mật khẩu xác nhận chưa khớp.');
    }
    if (!agreeTerms) {
      return setError('Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.');
    }
    if (form.roleName === 'STUDENT') {
      if (!form.schoolName.trim() || form.schoolName.trim().length > 255) {
        return setError('Vui lòng nhập tên trường học, tối đa 255 ký tự.');
      }
      if (campusResource.loading || campusResource.error) {
        return setError('Vui lòng tải danh sách cơ sở trước khi đăng ký.');
      }
    }

    setBusy(true);
    setError('');
    try {
      emailSequence.current += 1;
      const emailResult = await validateEmail(form.email);
      setEmailCheck(emailResult);
      if (!emailResult.isValid || !emailResult.isAvailable) {
        setError(emailResult.message || 'Email chưa đủ điều kiện đăng ký.');
        return;
      }
      const result = await register({ ...form, campusId: selectedCampusId, targetScore });
      router.replace({
        pathname: '/verify-account',
        params: { email: result.email || form.email.trim().toLowerCase() }
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const pillWidth = trackWidth > 8 ? (trackWidth - 8) / 2 : 0;
  const emailValid =
    emailCheck &&
    !emailCheck.checking &&
    !emailCheck.failed &&
    emailCheck.isValid &&
    emailCheck.isAvailable;

  return (
    <>
      <Page hideHeader keyboardAware>
        {/* Clean Modern Brand Header */}
        <View style={localStyles.brandHeader}>
          <View style={localStyles.logoContainer}>
            <BrandLogo width={144} height={64} />
          </View>

          <View style={localStyles.brandBadge}>
            <View style={localStyles.brandBadgeDot} />
            <Text style={localStyles.brandBadgeText}>THÀNH VIÊN MỚI · V-EVAL 2026</Text>
          </View>

          <Text style={localStyles.headerTitle}>Tạo tài khoản</Text>
          <Text style={localStyles.headerSubtitle}>
            Đăng ký tài khoản học sinh hoặc phụ huynh để bắt đầu cùng V-Eval.
          </Text>
        </View>

        <Card style={localStyles.formCard}>
          {/* Role Switcher */}
          <View style={localStyles.fieldGroup}>
            <Label style={localStyles.fieldLabel}>Bạn đăng ký với tư cách</Label>
            <View
              style={localStyles.segmentedControl}
              onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
            >
              {pillWidth > 0 && (
                <Animated.View
                  style={[
                    localStyles.slidingPill,
                    {
                      width: pillWidth,
                      transform: [
                        {
                          translateX: slideAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, pillWidth]
                          })
                        }
                      ]
                    }
                  ]}
                />
              )}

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

          {/* Section 1: Personal Info */}
          <Text style={localStyles.sectionEyebrow}>THÔNG TIN CÁ NHÂN</Text>

          {/* Full name */}
          <View style={localStyles.fieldGroup}>
            <Pressable accessible={false} disabled={busy} onPress={() => focusInput('fullName')}><Label style={localStyles.fieldLabel}>
              {form.roleName === 'STUDENT' ? 'Họ và tên học sinh' : 'Họ và tên phụ huynh'}
            </Label></Pressable>
            <Pressable accessible={false} collapsable={false} disabled={busy} onPress={() => focusInput('fullName')}
              style={[
                localStyles.inputWrapper,
                focusedField === 'fullName' && localStyles.inputWrapperFocused
              ]}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={focusedField === 'fullName' ? colors.blue : colors.muted}
                style={localStyles.fieldIcon}
              />
              <TextInput
                ref={(input) => { fieldInputRefs.current.fullName = input; }}
                accessibilityLabel="Họ và tên"
                placeholder="Nhập họ và tên đầy đủ"
                placeholderTextColor={colors.muted}
                style={localStyles.textInput}
                value={form.fullName}
                onChangeText={change('fullName')}
                onFocus={() => focusField('fullName')}
                onBlur={() => setFocusedField((curr) => (curr === 'fullName' ? '' : curr))}
                maxLength={150}
                autoComplete="name"
                editable={!busy}
              />
            </Pressable>
          </View>

          {/* Email */}
          <View style={localStyles.fieldGroup}>
            <Pressable onPress={() => focusInput('email')} disabled={busy} accessible={false}>
              <Label style={localStyles.fieldLabel}>Địa chỉ Email</Label>
            </Pressable>
            <Pressable
              accessible={false}
              collapsable={false}
              onPress={() => focusInput('email')}
              disabled={busy}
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
                accessibilityLabel="Email đăng ký"
                placeholder="Nhập email của bạn"
                placeholderTextColor={colors.muted}
                ref={(input) => { fieldInputRefs.current.email = input; }}
                style={[localStyles.textInput, { minWidth: 0, minHeight: 50 }]}
                value={form.email}
                onChangeText={change('email')}
                onFocus={() => focusField('email')}
                onBlur={() => {
                  setFocusedField((curr) => (curr === 'email' ? '' : curr));
                  checkEmail();
                }}
                maxLength={150}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete={Platform.OS === 'ios' ? undefined : 'email'}
                textContentType={Platform.OS === 'ios' ? 'emailAddress' : undefined}
                editable={!busy}
              />
              {emailCheck?.checking && <ActivityIndicator size="small" color={colors.blue} />}
              {emailValid && <Ionicons name="checkmark-circle" size={18} color="#10B981" />}
            </Pressable>

            {!!emailCheck && !emailCheck.checking && (
              <View style={localStyles.emailFeedbackWrap}>
                {!!emailCheck.message && (
                  <View
                    style={[
                      localStyles.emailFeedbackChip,
                      emailValid ? localStyles.emailFeedbackOk : localStyles.emailFeedbackWarn
                    ]}
                  >
                    <Ionicons
                      name={emailValid ? 'checkmark-circle-outline' : 'alert-circle-outline'}
                      size={14}
                      color={emailValid ? '#047857' : colors.roseText}
                    />
                    <Text
                      style={[
                        localStyles.emailFeedbackText,
                        emailValid ? localStyles.emailFeedbackTextOk : localStyles.emailFeedbackTextWarn
                      ]}
                    >
                      {emailCheck.message}
                    </Text>
                  </View>
                )}

                {!!emailCheck.suggestedEmail && (
                  <TouchableOpacity
                    activeOpacity={0.78}
                    disabled={busy}
                    onPress={() => change('email')(emailCheck.suggestedEmail)}
                    style={localStyles.suggestPill}
                    accessibilityRole="button"
                  >
                    <Ionicons name="sparkles-outline" size={13} color={colors.blueDark} />
                    <Text style={localStyles.suggestPillText}>
                      Dùng gợi ý: {emailCheck.suggestedEmail}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>

          {/* Phone */}
          <View style={localStyles.fieldGroup}>
            <Pressable accessible={false} disabled={busy} onPress={() => focusInput('phone')}><Label style={localStyles.fieldLabel}>Số điện thoại liên hệ</Label></Pressable>
            <Pressable accessible={false} collapsable={false} disabled={busy} onPress={() => focusInput('phone')}
              style={[
                localStyles.inputWrapper,
                focusedField === 'phone' && localStyles.inputWrapperFocused
              ]}
            >
              <Ionicons
                name="call-outline"
                size={18}
                color={focusedField === 'phone' ? colors.blue : colors.muted}
                style={localStyles.fieldIcon}
              />
              <TextInput
                ref={(input) => { fieldInputRefs.current.phone = input; }}
                accessibilityLabel="Số điện thoại"
                placeholder="Ví dụ: 0912345678"
                placeholderTextColor={colors.muted}
                style={localStyles.textInput}
                value={form.phone}
                onChangeText={change('phone')}
                onFocus={() => focusField('phone')}
                onBlur={() => setFocusedField((curr) => (curr === 'phone' ? '' : curr))}
                keyboardType="phone-pad"
                autoComplete="tel"
                editable={!busy}
              />
            </Pressable>
          </View>

          {/* Section 2: Student Study Profile with Floating Anchored Select Dropdowns */}
          {form.roleName === 'STUDENT' && (
            <>
              <View style={localStyles.sectionDivider} />
              <Text style={localStyles.sectionEyebrow}>THÔNG TIN HỌC TẬP</Text>

              {/* School */}
              <View style={localStyles.fieldGroup}>
                <Pressable accessible={false} disabled={busy} onPress={() => focusInput('schoolName')}><Label style={localStyles.fieldLabel}>Trường đang học</Label></Pressable>
                <Pressable accessible={false} collapsable={false} disabled={busy} onPress={() => focusInput('schoolName')}
                  style={[
                    localStyles.inputWrapper,
                    focusedField === 'schoolName' && localStyles.inputWrapperFocused
                  ]}
                >
                  <Ionicons
                    name="school-outline"
                    size={18}
                    color={focusedField === 'schoolName' ? colors.blue : colors.muted}
                    style={localStyles.fieldIcon}
                  />
                  <TextInput
                ref={(input) => { fieldInputRefs.current.schoolName = input; }}
                    accessibilityLabel="Trường đang học"
                    placeholder="Nhập tên trường đang học"
                    placeholderTextColor={colors.muted}
                    style={localStyles.textInput}
                    value={form.schoolName}
                    onChangeText={change('schoolName')}
                    onFocus={() => focusField('schoolName')}
                    onBlur={() => setFocusedField((curr) => (curr === 'schoolName' ? '' : curr))}
                    maxLength={255}
                    editable={!busy}
                  />
                </Pressable>
              </View>

              {/* Target Score Floating Select Dropdown */}
              <View style={localStyles.fieldGroup}>
                <Label style={localStyles.fieldLabel}>Mục tiêu ĐGNL</Label>
                <View ref={targetTriggerRef} collapsable={false}>
                  <TouchableOpacity
                    activeOpacity={0.78}
                    disabled={busy}
                    onPress={() => toggleDropdown('target', targetTriggerRef)}
                    style={[
                      localStyles.selectTrigger,
                      openDropdown?.type === 'target' && localStyles.selectTriggerOpen
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: openDropdown?.type === 'target' }}
                    accessibilityLabel={`Mục tiêu ĐGNL: ${selectedTarget.label}`}
                  >
                    <View style={localStyles.selectIconBox}>
                      <Ionicons name="trophy-outline" size={16} color={colors.blueDark} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={localStyles.selectValue} numberOfLines={1}>
                        {selectedTarget.label}
                      </Text>
                    </View>
                    <Ionicons
                      name={openDropdown?.type === 'target' ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={openDropdown?.type === 'target' ? colors.blue : '#64748B'}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Campus Floating Select Dropdown */}
              <View style={localStyles.fieldGroup}>
                <Label style={localStyles.fieldLabel}>Cơ sở đào tạo</Label>
                {campusResource.loading ? (
                  <View style={[localStyles.selectTrigger, localStyles.selectTriggerMuted]}>
                    <ActivityIndicator size="small" color={colors.blue} />
                    <Text style={localStyles.selectPlaceholder}>Đang tải danh sách cơ sở…</Text>
                  </View>
                ) : campusResource.error ? (
                  <View style={localStyles.campusErrorBox}>
                    <View style={localStyles.campusErrorRow}>
                      <Ionicons name="alert-circle-outline" size={16} color={colors.roseText} />
                      <Text style={localStyles.campusErrorText}>{campusResource.error}</Text>
                    </View>
                    <TouchableOpacity
                      activeOpacity={0.78}
                      disabled={busy}
                      onPress={campusResource.reload}
                      style={localStyles.retryPill}
                      accessibilityRole="button"
                    >
                      <Ionicons name="refresh" size={14} color={colors.blueDark} />
                      <Text style={localStyles.retryPillText}>Tải lại cơ sở</Text>
                    </TouchableOpacity>
                  </View>
                ) : campuses.length ? (
                  <View ref={campusTriggerRef} collapsable={false}>
                    <TouchableOpacity
                      activeOpacity={0.78}
                      disabled={busy}
                      onPress={() => toggleDropdown('campus', campusTriggerRef)}
                      style={[
                        localStyles.selectTrigger,
                        openDropdown?.type === 'campus' && localStyles.selectTriggerOpen
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: openDropdown?.type === 'campus' }}
                      accessibilityLabel={`Cơ sở đào tạo: ${selectedCampus?.name || 'Chọn cơ sở'}`}
                    >
                      <View style={[localStyles.selectIconBox, localStyles.selectIconBoxIndigo]}>
                        <Ionicons name="business-outline" size={16} color="#4338CA" />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={localStyles.selectValue} numberOfLines={1}>
                          {selectedCampus?.name || 'Chọn cơ sở đào tạo'}
                        </Text>
                      </View>
                      <Ionicons
                        name={openDropdown?.type === 'campus' ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={openDropdown?.type === 'campus' ? colors.blue : '#64748B'}
                      />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={[localStyles.selectTrigger, localStyles.selectTriggerMuted]}>
                    <Ionicons name="business-outline" size={17} color={colors.subtext} />
                    <Text style={localStyles.selectPlaceholder}>Chưa có cơ sở để lựa chọn.</Text>
                  </View>
                )}
              </View>
            </>
          )}

          {/* Section 3: Password Security */}
          <View style={localStyles.sectionDivider} />
          <Text style={localStyles.sectionEyebrow}>BẢO MẬT MẬT KHẨU</Text>

          {/* Password */}
          <View style={localStyles.fieldGroup}>
            <Pressable accessible={false} disabled={busy} onPress={() => focusInput('password')}><Label style={localStyles.fieldLabel}>Mật khẩu</Label></Pressable>
            <Pressable accessible={false} collapsable={false} disabled={busy} onPress={() => focusInput('password')}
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
                ref={(input) => { fieldInputRefs.current.password = input; }}
                accessibilityLabel="Mật khẩu đăng ký"
                placeholder="Tạo mật khẩu mới"
                placeholderTextColor={colors.muted}
                style={localStyles.textInput}
                value={form.password}
                onChangeText={change('password')}
                onFocus={() => focusField('password')}
                onBlur={() => setFocusedField((curr) => (curr === 'password' ? '' : curr))}
                secureTextEntry={!visible}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                editable={!busy}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                onPress={(event) => { event.stopPropagation(); setVisible(!visible); }}
                hitSlop={8}
                style={localStyles.eyeButton}
              >
                <Ionicons
                  name={visible ? 'eye-off-outline' : 'eye-outline'}
                  size={19}
                  color={colors.muted}
                />
              </Pressable>
            </Pressable>

            {/* Compact Live Password Checklist */}
            <View style={localStyles.ruleRow}>
              <View style={[localStyles.rulePill, hasMinLen && localStyles.rulePillOk]}>
                <Ionicons
                  name={hasMinLen ? 'checkmark-circle' : 'ellipse-outline'}
                  size={12}
                  color={hasMinLen ? '#059669' : '#94A3B8'}
                />
                <Text style={[localStyles.ruleText, hasMinLen && localStyles.ruleTextOk]}>
                  ≥ 8 ký tự
                </Text>
              </View>
              <View style={[localStyles.rulePill, hasCases && localStyles.rulePillOk]}>
                <Ionicons
                  name={hasCases ? 'checkmark-circle' : 'ellipse-outline'}
                  size={12}
                  color={hasCases ? '#059669' : '#94A3B8'}
                />
                <Text style={[localStyles.ruleText, hasCases && localStyles.ruleTextOk]}>
                  Hoa & thường
                </Text>
              </View>
              <View style={[localStyles.rulePill, hasDigit && localStyles.rulePillOk]}>
                <Ionicons
                  name={hasDigit ? 'checkmark-circle' : 'ellipse-outline'}
                  size={12}
                  color={hasDigit ? '#059669' : '#94A3B8'}
                />
                <Text style={[localStyles.ruleText, hasDigit && localStyles.ruleTextOk]}>
                  Có chữ số
                </Text>
              </View>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={localStyles.fieldGroup}>
            <Pressable accessible={false} disabled={busy} onPress={() => focusInput('confirm')}><Label style={localStyles.fieldLabel}>Xác nhận mật khẩu</Label></Pressable>
            <Pressable accessible={false} collapsable={false} disabled={busy} onPress={() => focusInput('confirm')}
              style={[
                localStyles.inputWrapper,
                focusedField === 'confirm' && localStyles.inputWrapperFocused
              ]}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={focusedField === 'confirm' ? colors.blue : colors.muted}
                style={localStyles.fieldIcon}
              />
              <TextInput
                ref={(input) => { fieldInputRefs.current.confirm = input; }}
                accessibilityLabel="Xác nhận mật khẩu"
                placeholder="Nhập lại mật khẩu"
                placeholderTextColor={colors.muted}
                style={localStyles.textInput}
                value={confirm}
                onChangeText={setConfirm}
                onFocus={() => focusField('confirm')}
                onBlur={() => setFocusedField((curr) => (curr === 'confirm' ? '' : curr))}
                secureTextEntry={!visible}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                editable={!busy}
              />
              {passwordsMatch && <Ionicons name="checkmark-circle" size={18} color="#10B981" />}
            </Pressable>
          </View>

          {/* Terms Agreement */}
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agreeTerms }}
            disabled={busy}
            onPress={() => setAgreeTerms(!agreeTerms)}
            style={localStyles.termsRow}
          >
            <View style={[localStyles.checkbox, agreeTerms && localStyles.checkboxChecked]}>
              {agreeTerms && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
            </View>
            <Text style={localStyles.termsText}>
              Tôi đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của V-Eval.
            </Text>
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
            style={{ marginTop: 4 }}
          />
        </Card>

        {/* Sleek Bottom Switch Link */}
        <View style={localStyles.switchRow}>
          <Text style={localStyles.switchLabel}>Đã có tài khoản?</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đã có tài khoản? Đăng nhập ngay"
            disabled={busy}
            onPress={() => router.replace('/login')}
            hitSlop={8}
            style={({ pressed }) => [localStyles.switchBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={localStyles.switchAction}>Đăng nhập ngay</Text>
          </Pressable>
        </View>
      </Page>

      {/* Floating Anchored Select Popover (no layout shift underneath) */}
      <FloatingSelectMenu
        visible={openDropdown?.type === 'target'}
        anchor={openDropdown?.anchor}
        options={TARGET_OPTIONS}
        selectedValue={targetScore}
        onSelect={setTargetScore}
        onClose={() => setOpenDropdown(null)}
      />

      <FloatingSelectMenu
        visible={openDropdown?.type === 'campus'}
        anchor={openDropdown?.anchor}
        options={campusOptions}
        selectedValue={selectedCampusId}
        onSelect={setCampusId}
        onClose={() => setOpenDropdown(null)}
      />
    </>
  );
}

const localStyles = StyleSheet.create({
  brandHeader: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
    paddingHorizontal: 12
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10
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
    marginBottom: 10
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
    maxWidth: 320,
    fontWeight: '500'
  },
  formCard: {
    padding: 22,
    borderRadius: 26,
    gap: 15,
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
  sectionDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 2
  },
  sectionEyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.9,
    marginBottom: -4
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
    left: 4,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.24,
        shadowRadius: 8
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }
    })
  },
  segmentOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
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
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    borderRadius: 15,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    minHeight: 52
  },
  inputWrapperFocused: {
    borderColor: colors.blue,
    backgroundColor: '#FFFFFF',
    ...Platform.select({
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
    paddingVertical: 12,
    minHeight: 50,
    minWidth: 0
  },
  eyeButton: {
    padding: 6,
    marginRight: -4
  },

  // Inline Email Feedback
  emailFeedbackWrap: {
    gap: 6,
    marginTop: 2
  },
  emailFeedbackChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1
  },
  emailFeedbackOk: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0'
  },
  emailFeedbackWarn: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3'
  },
  emailFeedbackText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 17
  },
  emailFeedbackTextOk: {
    color: '#047857'
  },
  emailFeedbackTextWarn: {
    color: colors.roseText
  },
  suggestPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  suggestPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.blueDark
  },

  // Select Trigger & Floating Anchored Popover
  selectTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    borderRadius: 15,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    minHeight: 54
  },
  selectTriggerOpen: {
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
  selectTriggerMuted: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14
  },
  selectIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  selectIconBoxIndigo: {
    backgroundColor: '#EEF2FF',
    borderColor: '#C7D2FE'
  },
  selectValue: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.ink
  },
  selectPlaceholder: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.muted
  },
  popoverOverlay: {
    flex: 1
  },
  dropdownPopover: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#BFDBFE',
    borderRadius: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.16,
        shadowRadius: 22
      },
      android: { elevation: 12 },
      web: { boxShadow: '0 12px 28px rgba(15, 23, 42, 0.16)' }
    })
  },
  dropdownListContent: {
    paddingVertical: 4
  },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF'
  },
  dropdownOptionActive: {
    backgroundColor: '#EFF6FF'
  },
  dropdownOptionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  dropdownOptionTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    color: colors.ink
  },
  dropdownOptionTitleActive: {
    color: colors.blueDark,
    fontWeight: '800'
  },
  dropdownOptionSub: {
    fontSize: 12,
    color: colors.muted
  },
  campusErrorBox: {
    gap: 8,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 14,
    padding: 12
  },
  campusErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7
  },
  campusErrorText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.roseText,
    lineHeight: 17
  },
  retryPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  retryPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.blueDark
  },

  // Live Password Strength Pills
  ruleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2
  },
  rulePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  rulePillOk: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0'
  },
  ruleText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B'
  },
  ruleTextOk: {
    color: '#047857',
    fontWeight: '700'
  },

  // Terms Checkbox
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 2
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1
  },
  checkboxChecked: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: '#475569',
    lineHeight: 19
  },

  // Error Box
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

  // Bottom Switch Row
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
  }
});
