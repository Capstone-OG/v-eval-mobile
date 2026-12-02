import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSession } from '../../context/SessionContext';
import { useResource } from '../../hooks/useResource';
import { Card, Page, colors } from '../../components/ui';

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function displayValue(value) {
  return value === null || value === undefined || value === '' ? 'Chưa cập nhật' : String(value);
}

function toIsoDate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function extractIsoDate(value) {
  if (!value) return '';
  const str = String(value).trim();
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return '';
  return toIsoDate(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function displayDate(value) {
  const iso = extractIsoDate(value);
  if (!iso) return null;
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function buildMonthCells(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const leadingBlanks = (firstDay.getDay() + 6) % 7; // Monday = 0, Sunday = 6
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < leadingBlanks; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, iso: toIsoDate(year, monthIndex, day) });
  }
  return cells;
}

function InfoRow({ icon, label, value, mono = false, last = false, hint = null }) {
  const formatted = displayValue(value);
  const isPlaceholder = formatted === 'Chưa cập nhật';

  return (
    <View style={[styles.infoRow, !last && styles.infoRowBorder]}>
      <View style={styles.infoIconBox}>
        <Ionicons name={icon} size={16} color={colors.muted} />
      </View>
      <View style={styles.infoContent}>
        <View style={styles.infoLabelRow}>
          <Text style={styles.infoLabel}>{label}</Text>
          {!!hint && <Text style={styles.infoHint}>{hint}</Text>}
        </View>
        <Text
          selectable
          style={[
            styles.infoValue,
            mono && styles.infoValueMono,
            isPlaceholder && styles.infoValueMuted
          ]}
        >
          {formatted}
        </Text>
      </View>
    </View>
  );
}

export default function AccountScreen() {
  const { user, api, logout, updateProfile } = useSession();
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'personal' | 'academic'
  const [draft, setDraft] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(() => new Date().getFullYear());
  const [pickerMonth, setPickerMonth] = useState(() => new Date().getMonth());
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const modalScrollRef = useRef(null);
  const isStudent = user.role === 'student';

  const resource = useResource(async () => {
    const profile = await api.profile();
    const student = isStudent ? await api.studentProfile() : null;
    return { profile, student };
  }, `account:${user.id}:${user.role}`);

  const profile = resource.data?.profile;
  const student = resource.data?.student;
  const initials =
    (profile?.fullName || user.fullName || 'U')
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U';

  const todayParts = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      iso: toIsoDate(now.getFullYear(), now.getMonth(), now.getDate())
    };
  }, []);
  const todayIso = todayParts.iso;
  const canGoPrevMonth =
    pickerYear > todayParts.year ||
    (pickerYear === todayParts.year && pickerMonth > todayParts.month);
  const canGoPrevYear = pickerYear > todayParts.year;

  const calendarCells = useMemo(
    () => buildMonthCells(pickerYear, pickerMonth),
    [pickerYear, pickerMonth]
  );

  function edit(section) {
    setError('');
    setModalError('');
    setSuccess('');
    setFocusedField(null);
    setDatePickerOpen(false);
    setEditing(section);
    const source = section === 'personal' ? profile : student;
    if (section === 'personal') {
      setDraft({
        fullName: source?.fullName == null ? '' : String(source.fullName),
        phone: source?.phone == null ? '' : String(source.phone)
      });
    } else {
      const normalizedDate = extractIsoDate(source?.examDate);
      setDraft({
        schoolName: source?.schoolName == null ? '' : String(source.schoolName),
        targetScore: source?.targetScore == null ? '' : String(source.targetScore),
        examDate: normalizedDate,
        studyHoursDay: source?.studyHoursDay == null ? '' : String(source.studyHoursDay)
      });
      if (normalizedDate && normalizedDate >= todayIso) {
        const [y, m] = normalizedDate.split('-').map(Number);
        if (y && m) {
          setPickerYear(y);
          setPickerMonth(m - 1);
        }
      } else {
        setPickerYear(todayParts.year);
        setPickerMonth(todayParts.month);
      }
    }
  }

  function cancelEdit() {
    if (saving) return;
    Keyboard.dismiss();
    setEditing(null);
    setModalError('');
    setFocusedField(null);
    setDatePickerOpen(false);
  }

  function toggleDatePicker() {
    if (saving) return;
    Keyboard.dismiss();
    setFocusedField(null);
    setDatePickerOpen((prev) => {
      const next = !prev;
      if (next) {
        const currentIso = extractIsoDate(draft.examDate);
        if (currentIso && currentIso >= todayIso) {
          const [y, m] = currentIso.split('-').map(Number);
          if (y && m) {
            setPickerYear(y);
            setPickerMonth(m - 1);
          }
        } else {
          setPickerYear(todayParts.year);
          setPickerMonth(todayParts.month);
        }
        setTimeout(() => {
          modalScrollRef.current?.scrollToEnd({ animated: true });
        }, 80);
      }
      return next;
    });
  }

  function shiftPickerMonth(delta) {
    if (delta < 0 && !canGoPrevMonth) return;
    const target = new Date(pickerYear, pickerMonth + delta, 1);
    const nextYear = target.getFullYear();
    const nextMonth = target.getMonth();
    if (nextYear < todayParts.year || (nextYear === todayParts.year && nextMonth < todayParts.month)) {
      setPickerYear(todayParts.year);
      setPickerMonth(todayParts.month);
      return;
    }
    setPickerYear(nextYear);
    setPickerMonth(nextMonth);
  }

  function shiftPickerYear(delta) {
    if (delta < 0 && !canGoPrevYear) return;
    const nextYear = Math.max(todayParts.year, pickerYear + delta);
    setPickerYear(nextYear);
    if (nextYear === todayParts.year && pickerMonth < todayParts.month) {
      setPickerMonth(todayParts.month);
    }
  }

  function selectExamDate(iso) {
    if (!iso || iso < todayIso) return;
    setDraft((old) => ({ ...old, examDate: iso }));
    setDatePickerOpen(false);
  }

  async function save() {
    Keyboard.dismiss();
    setModalError('');
    setError('');
    setSuccess('');
    try {
      let details;
      if (editing === 'personal') {
        const fullName = draft.fullName.trim();
        const phone = draft.phone.replace(/[\s.-]/g, '');
        if (!fullName || fullName.length > 150) {
          throw new Error('Họ tên phải có từ 1 đến 150 ký tự.');
        }
        if (!/^(0|\+84)[35789][0-9]{8}$/.test(phone)) {
          throw new Error('Số điện thoại Việt Nam không hợp lệ.');
        }
        details = { fullName, phone };
      } else {
        const schoolName = draft.schoolName.trim();
        if (schoolName.length > 255) {
          throw new Error('Tên trường tối đa 255 ký tự.');
        }
        const targetScore = draft.targetScore.trim() === '' ? null : Number(draft.targetScore);
        const studyHoursDay =
          draft.studyHoursDay.trim() === '' ? null : Number(draft.studyHoursDay.replace(',', '.'));
        if (
          targetScore !== null &&
          (!Number.isInteger(targetScore) || targetScore < 0 || targetScore > 1200)
        ) {
          throw new Error('Điểm mục tiêu phải là số nguyên từ 0 đến 1200.');
        }
        if (
          studyHoursDay !== null &&
          (!Number.isFinite(studyHoursDay) || studyHoursDay < 0.1 || studyHoursDay > 24)
        ) {
          throw new Error('Giờ học mỗi ngày phải từ 0,1 đến 24.');
        }
        const examDate = extractIsoDate(draft.examDate) || null;
        if (
          examDate &&
          (!/^\d{4}-\d{2}-\d{2}$/.test(examDate) ||
            Number.isNaN(Date.parse(examDate)) ||
            new Date(examDate).toISOString().slice(0, 10) !== examDate)
        ) {
          throw new Error('Ngày thi không hợp lệ. Vui lòng chọn lại trên lịch.');
        }
        if (examDate && examDate < todayIso) {
          throw new Error('Ngày thi dự kiến không được nằm trong quá khứ. Vui lòng chọn từ hôm nay trở đi.');
        }
        if (
          (!examDate && student.examDate) ||
          (targetScore === null && student.targetScore != null) ||
          (studyHoursDay === null && student.studyHoursDay != null)
        ) {
          throw new Error(
            'Vui lòng nhập giá trị thay thế cho ngày thi, điểm mục tiêu hoặc giờ học đã có.'
          );
        }
        details = { schoolName, targetScore, examDate, studyHoursDay };
      }

      setSaving(true);
      if (editing === 'personal') await updateProfile(details);
      else await api.updateStudentProfile(details);
      setEditing(null);
      setFocusedField(null);
      setDatePickerOpen(false);
      setSuccess('Đã cập nhật hồ sơ thành công.');
      await resource.reload();
    } catch (e) {
      setModalError(e.message || 'Không cập nhật được hồ sơ. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  }

  function renderModalField(
    label,
    key,
    { icon, keyboardType = 'default', placeholder = '', hint = '' } = {}
  ) {
    const isFocused = focusedField === key;
    return (
      <View style={styles.fieldGroup} key={key}>
        <View style={styles.fieldLabelRow}>
          <Text style={styles.fieldLabel}>{label}</Text>
          {!!hint && <Text style={styles.fieldHint}>{hint}</Text>}
        </View>
        <View
          style={[
            styles.inputWrap,
            isFocused && styles.inputWrapFocused,
            saving && styles.inputWrapDisabled
          ]}
        >
          {!!icon && (
            <Ionicons
              name={icon}
              size={17}
              color={isFocused ? colors.blueDark : colors.muted}
              style={styles.inputIcon}
            />
          )}
          <TextInput
            accessibilityLabel={label}
            style={styles.inputText}
            value={draft[key] || ''}
            placeholder={placeholder}
            placeholderTextColor={colors.subtext}
            editable={!saving}
            onFocus={() => {
              setDatePickerOpen(false);
              setFocusedField(key);
            }}
            onBlur={() => setFocusedField((curr) => (curr === key ? null : curr))}
            onChangeText={(value) => setDraft((old) => ({ ...old, [key]: value }))}
            keyboardType={keyboardType}
          />
        </View>
      </View>
    );
  }

  async function signOut() {
    setError('');
    setSigningOut(true);
    try {
      await logout();
    } catch {
      setError('Không xóa được phiên trên thiết bị. Vui lòng thử lại.');
    } finally {
      setSigningOut(false);
    }
  }

  const accountStatusLabel =
    typeof profile?.isActive === 'boolean'
      ? profile.isActive
        ? 'Đang hoạt động'
        : 'Ngừng hoạt động'
      : 'Chưa cập nhật';

  const isPersonalModal = editing === 'personal';

  return (
    <Page
      eyebrow="HỒ SƠ CÁ NHÂN"
      title="Tài khoản cá nhân"
      subtitle="Quản lý thông tin định danh và kế hoạch học tập của bạn."
      resource={resource}
    >
      {/* Inline Feedback Banner */}
      {!!success && (
        <View style={styles.successBanner}>
          <Ionicons name="checkmark-circle" size={18} color={colors.emerald} />
          <Text style={styles.successBannerText}>{success}</Text>
          <TouchableOpacity onPress={() => setSuccess('')} hitSlop={8}>
            <Ionicons name="close" size={16} color={colors.muted} />
          </TouchableOpacity>
        </View>
      )}

      {!!error && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={18} color={colors.rose} />
          <Text accessibilityRole="alert" style={styles.errorBannerText}>
            {error}
          </Text>
          <TouchableOpacity onPress={() => setError('')} hitSlop={8}>
            <Ionicons name="close" size={16} color={colors.roseText} />
          </TouchableOpacity>
        </View>
      )}

      {!!profile && (
        <>
          {/* 1. Identity Hero Card */}
          <Card style={styles.heroCard}>
            <View style={styles.heroTop}>
              <View style={styles.avatarRing}>
                {profile.avatarUrl ? (
                  <Image
                    source={{ uri: profile.avatarUrl }}
                    style={styles.avatarImg}
                    accessibilityLabel="Ảnh đại diện"
                  />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.initials}>{initials}</Text>
                  </View>
                )}
              </View>

              <View style={styles.heroIdentity}>
                <Text style={styles.heroName} numberOfLines={2}>
                  {profile.fullName || 'Chưa cập nhật họ tên'}
                </Text>
                <Text style={styles.heroEmail} numberOfLines={1}>
                  {profile.email || 'Chưa cập nhật email'}
                </Text>

                <View style={styles.heroMetaPills}>
                  <View style={styles.rolePill}>
                    <Ionicons
                      name={isStudent ? 'school-outline' : 'people-outline'}
                      size={12}
                      color={colors.ink}
                    />
                    <Text style={styles.rolePillText}>
                      {isStudent ? 'Học sinh' : 'Phụ huynh'}
                    </Text>
                  </View>

                  <View style={styles.statusPill}>
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor:
                            profile.isActive === false ? colors.muted : colors.emerald
                        }
                      ]}
                    />
                    <Text style={styles.statusPillText}>{accountStatusLabel}</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Quick Summary Strip */}
            <View style={styles.heroStrip}>
              <View style={styles.heroStripItem}>
                <Text style={styles.heroStripLabel}>NGÀY TẠO</Text>
                <Text style={styles.heroStripValue} numberOfLines={1}>
                  {displayDate(profile.createdAt) || 'Chưa cập nhật'}
                </Text>
              </View>

              <View style={styles.heroStripDivider} />

              <View style={styles.heroStripItem}>
                <Text style={styles.heroStripLabel}>
                  {profile.campusName ? 'CƠ SỞ' : 'VAI TRÒ'}
                </Text>
                <Text style={styles.heroStripValue} numberOfLines={2}>
                  {profile.campusName || (isStudent ? 'Học sinh ĐGNL' : 'Phụ huynh')}
                </Text>
              </View>
            </View>
          </Card>

          {/* 2. Personal Information Card */}
          <Card style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.sectionIconBox}>
                  <Ionicons name="person-outline" size={16} color={colors.ink} />
                </View>
                <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.75}
                disabled={resource.loading}
                onPress={() => edit('personal')}
                style={[styles.editPillBtn, resource.loading && styles.editPillBtnDisabled]}
                accessibilityRole="button"
                accessibilityLabel="Chỉnh sửa thông tin cá nhân"
              >
                <Ionicons name="pencil" size={13} color={colors.blueDark} />
                <Text style={styles.editPillText}>Chỉnh sửa</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.listBody}>
              <InfoRow icon="person-outline" label="Họ và tên" value={profile.fullName} />
              <InfoRow icon="mail-outline" label="Email" value={profile.email} />
              <InfoRow icon="call-outline" label="Số điện thoại" value={profile.phone} />
              {!!profile.campusName && (
                <InfoRow icon="business-outline" label="Cơ sở" value={profile.campusName} />
              )}
              <InfoRow
                icon="key-outline"
                label="Mã tài khoản"
                value={profile.userId}
                mono
                last
              />
            </View>
          </Card>

          {/* 3. Academic Information Card (Student Only) */}
          {isStudent && !!student && (
            <Card style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.sectionIconBox}>
                    <Ionicons name="ribbon-outline" size={16} color={colors.ink} />
                  </View>
                  <Text style={styles.sectionTitle}>Thông tin học tập</Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.75}
                  disabled={resource.loading}
                  onPress={() => edit('academic')}
                  style={[styles.editPillBtn, resource.loading && styles.editPillBtnDisabled]}
                  accessibilityRole="button"
                  accessibilityLabel="Chỉnh sửa thông tin học tập"
                >
                  <Ionicons name="pencil" size={13} color={colors.blueDark} />
                  <Text style={styles.editPillText}>Chỉnh sửa</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.listBody}>
                {/* Clean 2-column Stat Tiles for Goals */}
                <View style={styles.goalGrid}>
                  <View style={styles.goalTile}>
                    <Text style={styles.goalTileLabel}>MỤC TIÊU ĐGNL</Text>
                    <Text style={styles.goalTileValue}>
                      {student.targetScore != null ? `${student.targetScore}` : '—'}
                      {student.targetScore != null && (
                        <Text style={styles.goalTileUnit}> / 1200</Text>
                      )}
                    </Text>
                  </View>

                  <View style={styles.goalTile}>
                    <Text style={styles.goalTileLabel}>GIỜ HỌC / NGÀY</Text>
                    <Text style={styles.goalTileValue}>
                      {student.studyHoursDay != null ? `${student.studyHoursDay}` : '—'}
                      {student.studyHoursDay != null && (
                        <Text style={styles.goalTileUnit}> giờ</Text>
                      )}
                    </Text>
                  </View>
                </View>

                <InfoRow
                  icon="school-outline"
                  label="Trường đang học"
                  value={student.schoolName}
                />
                <InfoRow
                  icon="calendar-outline"
                  label="Ngày thi dự kiến"
                  value={displayDate(student.examDate)}
                  last
                />
              </View>
            </Card>
          )}
        </>
      )}

      {/* 4. Account Security Card */}
      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionIconBox}>
              <Ionicons name="shield-checkmark-outline" size={16} color={colors.ink} />
            </View>
            <Text style={styles.sectionTitle}>Bảo mật tài khoản</Text>
          </View>
        </View>

        <View style={styles.securityList}>
          <TouchableOpacity
            activeOpacity={0.75}
            disabled={saving}
            onPress={() => router.push('/account-security')}
            style={[
              styles.securityRow,
              styles.securityRowBorder,
              saving && { opacity: 0.5 }
            ]}
            accessibilityRole="button"
            accessibilityLabel="Đổi mật khẩu"
          >
            <View style={[styles.securityIconBox, styles.securityIconBlue]}>
              <Ionicons name="key-outline" size={17} color={colors.blueDark} />
            </View>
            <View style={styles.securityTextCol}>
              <Text style={styles.securityRowTitle}>Đổi mật khẩu</Text>
              <Text style={styles.securityRowSub}>Thay đổi mật khẩu đăng nhập hiện tại</Text>
            </View>
            <View style={styles.securityChevronBox}>
              <Ionicons name="chevron-forward" size={15} color={colors.muted} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            disabled={saving}
            onPress={() => router.push('/forgot-password')}
            style={[styles.securityRow, saving && { opacity: 0.5 }]}
            accessibilityRole="button"
            accessibilityLabel="Quên mật khẩu? Đặt lại qua OTP"
          >
            <View style={styles.securityIconBox}>
              <Ionicons name="lock-open-outline" size={17} color="#475569" />
            </View>
            <View style={styles.securityTextCol}>
              <Text style={styles.securityRowTitle}>Quên mật khẩu?</Text>
              <Text style={styles.securityRowSub}>Đặt lại mật khẩu mới qua mã OTP email</Text>
            </View>
            <View style={styles.securityChevronBox}>
              <Ionicons name="chevron-forward" size={15} color={colors.muted} />
            </View>
          </TouchableOpacity>
        </View>
      </Card>

      {/* 5. Bottom Actions */}
      <View style={styles.footerActions}>
        {!!profile && (
          <TouchableOpacity
            activeOpacity={0.78}
            onPress={resource.reload}
            disabled={resource.loading || !!editing}
            style={[
              styles.refreshRowBtn,
              (resource.loading || !!editing) && { opacity: 0.5 }
            ]}
            accessibilityRole="button"
            accessibilityLabel="Làm mới thông tin"
          >
            <View style={styles.refreshIconBox}>
              <Ionicons name="refresh" size={15} color={colors.blueDark} />
            </View>
            <Text style={styles.refreshRowText}>Làm mới dữ liệu hồ sơ</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          activeOpacity={0.8}
          disabled={signingOut || saving}
          onPress={signOut}
          style={[styles.logoutBtn, (signingOut || saving) && { opacity: 0.55 }]}
          accessibilityRole="button"
          accessibilityLabel="Đăng xuất"
        >
          {signingOut ? (
            <ActivityIndicator size="small" color={colors.roseText} />
          ) : (
            <Ionicons name="log-out-outline" size={18} color={colors.roseText} />
          )}
          <Text style={styles.logoutBtnText}>
            {signingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 6. Elevated Edit Profile Modal Popup (Sibling Backdrop prevents iOS touch-steal flicker) */}
      <Modal
        visible={!!editing}
        transparent
        animationType="fade"
        onRequestClose={cancelEdit}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={cancelEdit}
            accessibilityLabel="Đóng hộp chỉnh sửa"
          />

          <View style={styles.modalCard}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <View style={styles.modalIconBadge}>
                  <Ionicons
                    name={isPersonalModal ? 'person-outline' : 'ribbon-outline'}
                    size={19}
                    color={colors.blueDark}
                  />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.modalTitle}>
                    {isPersonalModal ? 'Cập nhật thông tin cá nhân' : 'Cập nhật thông tin học tập'}
                  </Text>
                  <Text style={styles.modalSubtitle}>
                    {isPersonalModal
                      ? 'Thay đổi họ tên hiển thị và số điện thoại liên hệ'
                      : 'Điều chỉnh mục tiêu ĐGNL và lịch học hằng ngày'}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={cancelEdit}
                disabled={saving}
                style={styles.modalCloseBtn}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Đóng hộp chỉnh sửa"
              >
                <Ionicons name="close" size={18} color={colors.muted} />
              </TouchableOpacity>
            </View>

            {/* Modal Body */}
            <ScrollView
              ref={modalScrollRef}
              style={styles.modalScroll}
              contentContainerStyle={styles.modalBody}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {!!modalError && (
                <View style={styles.modalErrorBox}>
                  <Ionicons name="alert-circle" size={17} color={colors.rose} />
                  <Text accessibilityRole="alert" style={styles.modalErrorText}>
                    {modalError}
                  </Text>
                </View>
              )}

              {isPersonalModal ? (
                <>
                  {renderModalField('Họ và tên', 'fullName', {
                    icon: 'person-outline',
                    placeholder: 'Nhập họ và tên đầy đủ'
                  })}
                  {renderModalField('Số điện thoại', 'phone', {
                    icon: 'call-outline',
                    keyboardType: 'phone-pad',
                    placeholder: 'Ví dụ: 0912345678',
                    hint: 'SĐT Việt Nam'
                  })}
                  <View style={styles.readonlyNoteBox}>
                    <Ionicons name="lock-closed-outline" size={15} color={colors.muted} />
                    <Text style={styles.readonlyNoteText}>
                      Email ({profile?.email || '—'}) và mã tài khoản được quản lý cố định bởi hệ thống.
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  {renderModalField('Trường đang học', 'schoolName', {
                    icon: 'school-outline',
                    placeholder: 'Nhập tên trường THPT'
                  })}
                  <View style={styles.formRow}>
                    <View style={{ flex: 1 }}>
                      {renderModalField('Mục tiêu ĐGNL', 'targetScore', {
                        icon: 'trophy-outline',
                        keyboardType: 'number-pad',
                        placeholder: '0 – 1200'
                      })}
                    </View>
                    <View style={{ flex: 1 }}>
                      {renderModalField('Giờ học / ngày', 'studyHoursDay', {
                        icon: 'time-outline',
                        keyboardType: 'decimal-pad',
                        placeholder: 'Ví dụ: 2.5'
                      })}
                    </View>
                  </View>

                  {/* Interactive Calendar Date Picker Field */}
                  <View style={styles.fieldGroup}>
                    <View style={styles.fieldLabelRow}>
                      <Text style={styles.fieldLabel}>Ngày thi dự kiến</Text>
                      <Text style={styles.fieldHint}>Chạm để chọn lịch</Text>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      disabled={saving}
                      onPress={toggleDatePicker}
                      style={[
                        styles.dateTrigger,
                        datePickerOpen && styles.inputWrapFocused,
                        saving && styles.inputWrapDisabled
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Chọn ngày thi dự kiến"
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={18}
                        color={datePickerOpen ? colors.blueDark : colors.muted}
                        style={styles.inputIcon}
                      />
                      <Text
                        style={[
                          styles.dateTriggerText,
                          !draft.examDate && styles.dateTriggerPlaceholder
                        ]}
                      >
                        {draft.examDate
                          ? displayDate(draft.examDate)
                          : 'Chọn ngày thi dự kiến'}
                      </Text>
                      <Ionicons
                        name={datePickerOpen ? 'chevron-up' : 'chevron-down'}
                        size={17}
                        color={colors.muted}
                      />
                    </TouchableOpacity>

                    {datePickerOpen && (
                      <View style={styles.calendarBox}>
                        {/* Month & Year Navigation */}
                        <View style={styles.calendarHeader}>
                          <TouchableOpacity
                            onPress={() => shiftPickerMonth(-1)}
                            disabled={!canGoPrevMonth}
                            style={[styles.calNavBtn, !canGoPrevMonth && styles.calNavBtnDisabled]}
                            activeOpacity={0.75}
                            accessibilityRole="button"
                            accessibilityLabel="Tháng trước"
                          >
                            <Ionicons
                              name="chevron-back"
                              size={16}
                              color={canGoPrevMonth ? colors.ink : '#CBD5E1'}
                            />
                          </TouchableOpacity>

                          <View style={styles.calTitleGroup}>
                            <Text style={styles.calMonthText}>
                              Tháng {pickerMonth + 1}, {pickerYear}
                            </Text>
                          </View>

                          <TouchableOpacity
                            onPress={() => shiftPickerMonth(1)}
                            style={styles.calNavBtn}
                            activeOpacity={0.75}
                            accessibilityRole="button"
                            accessibilityLabel="Tháng sau"
                          >
                            <Ionicons name="chevron-forward" size={16} color={colors.ink} />
                          </TouchableOpacity>
                        </View>

                        {/* Quick Year Switcher */}
                        <View style={styles.calYearRow}>
                          <TouchableOpacity
                            onPress={() => shiftPickerYear(-1)}
                            disabled={!canGoPrevYear}
                            style={[
                              styles.calYearChip,
                              !canGoPrevYear && styles.calNavBtnDisabled
                            ]}
                            activeOpacity={0.75}
                          >
                            <Text
                              style={[
                                styles.calYearChipText,
                                !canGoPrevYear && { color: '#CBD5E1' }
                              ]}
                            >
                              « {pickerYear - 1}
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => {
                              setPickerYear(todayParts.year);
                              setPickerMonth(todayParts.month);
                            }}
                            style={styles.calTodayChip}
                            activeOpacity={0.75}
                          >
                            <Text style={styles.calTodayChipText}>Hôm nay</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => shiftPickerYear(1)}
                            style={styles.calYearChip}
                            activeOpacity={0.75}
                          >
                            <Text style={styles.calYearChipText}>{pickerYear + 1} »</Text>
                          </TouchableOpacity>
                        </View>

                        {/* Weekday Headers */}
                        <View style={styles.calWeekRow}>
                          {WEEKDAY_HEADERS.map((label) => (
                            <Text key={label} style={styles.calWeekLabel}>
                              {label}
                            </Text>
                          ))}
                        </View>

                        {/* Days Grid */}
                        <View style={styles.calGrid}>
                          {calendarCells.map((cell, idx) => {
                            if (!cell) {
                              return <View key={`blank-${idx}`} style={styles.calDayCell} />;
                            }
                            const isPast = cell.iso < todayIso;
                            const isSelected = draft.examDate === cell.iso;
                            const isToday = cell.iso === todayIso;
                            return (
                              <TouchableOpacity
                                key={cell.iso}
                                disabled={isPast}
                                onPress={() => selectExamDate(cell.iso)}
                                activeOpacity={0.75}
                                style={styles.calDayCell}
                              >
                                <View
                                  style={[
                                    styles.calDayCircle,
                                    isToday && !isSelected && styles.calDayToday,
                                    isSelected && styles.calDaySelected
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.calDayText,
                                      isPast && styles.calDayPastText,
                                      isToday && !isSelected && styles.calDayTodayText,
                                      isSelected && styles.calDaySelectedText
                                    ]}
                                  >
                                    {cell.day}
                                  </Text>
                                </View>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </View>
                    )}
                  </View>
                </>
              )}
            </ScrollView>

            {/* Modal Footer */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                activeOpacity={0.75}
                disabled={saving}
                onPress={cancelEdit}
                style={[styles.cancelBtn, saving && { opacity: 0.5 }]}
                accessibilityRole="button"
                accessibilityLabel="Hủy thay đổi"
              >
                <Ionicons name="close-outline" size={17} color="#E11D48" />
                <Text style={styles.cancelBtnText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.82}
                disabled={saving}
                onPress={save}
                style={[styles.saveBtn, saving && { opacity: 0.65 }]}
                accessibilityRole="button"
                accessibilityLabel="Lưu thay đổi"
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="checkmark-circle-outline" size={17} color="#FFFFFF" />
                )}
                <Text style={styles.saveBtnText}>{saving ? 'Đang lưu…' : 'Lưu thay đổi'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Page>
  );
}

const styles = StyleSheet.create({
  // Feedback banners
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11
  },
  successBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.emeraldText
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.roseLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.roseText
  },

  // Hero Identity Card
  heroCard: {
    padding: 18,
    gap: 16
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14
  },
  avatarRing: {
    width: 68,
    height: 68,
    borderRadius: 22,
    padding: 2,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE'
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 19
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    borderRadius: 19,
    backgroundColor: colors.blueDark,
    alignItems: 'center',
    justifyContent: 'center'
  },
  initials: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  heroIdentity: {
    flex: 1,
    minWidth: 0,
    gap: 3
  },
  heroName: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.4,
    lineHeight: 24
  },
  heroEmail: {
    fontSize: 13,
    color: colors.muted
  },
  heroMetaPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 5
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999
  },
  rolePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.ink
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569'
  },
  heroStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 14
  },
  heroStripItem: {
    flex: 1,
    minWidth: 0,
    gap: 2
  },
  heroStripDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 12
  },
  heroStripLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 0.6
  },
  heroStripValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
    lineHeight: 17
  },

  // Section Cards
  sectionCard: {
    padding: 18,
    gap: 12
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9
  },
  sectionIconBox: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center'
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.2
  },
  editPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    ...Platform.select({
      ios: {
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 3
      },
      android: {
        elevation: 1
      },
      web: {
        boxShadow: '0 1px 3px rgba(37, 99, 235, 0.08)'
      }
    })
  },
  editPillBtnDisabled: {
    opacity: 0.45
  },
  editPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.blueDark
  },

  // Info Rows
  listBody: {
    gap: 2
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 11
  },
  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  infoIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1
  },
  infoContent: {
    flex: 1,
    minWidth: 0,
    gap: 2
  },
  infoLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted
  },
  infoHint: {
    fontSize: 10,
    color: colors.subtext
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
    lineHeight: 20
  },
  infoValueMono: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace'
  },
  infoValueMuted: {
    fontWeight: '500',
    color: colors.subtext
  },

  // Goal Stat Tiles (Student Academic)
  goalGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 6
  },
  goalTile: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 13,
    gap: 4
  },
  goalTileLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 0.6
  },
  goalTileValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.4
  },
  goalTileUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted
  },

  // Security Action List
  securityList: {
    gap: 2
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11
  },
  securityRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  securityIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center'
  },
  securityIconBlue: {
    backgroundColor: '#EFF6FF'
  },
  securityTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 1
  },
  securityRowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink
  },
  securityRowSub: {
    fontSize: 12,
    color: colors.muted
  },
  securityChevronBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center'
  },

  // Bottom Actions
  footerActions: {
    gap: 10,
    marginTop: 4
  },
  refreshRowBtn: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6
      },
      android: {
        elevation: 1.5
      },
      web: {
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)'
      }
    })
  },
  refreshIconBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  refreshRowText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.ink
  },
  logoutBtn: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 15,
    backgroundColor: '#FEF2F2',
    borderWidth: 1.2,
    borderColor: '#FECACA'
  },
  logoutBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.roseText
  },

  // Elevated Edit Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '88%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.2,
        shadowRadius: 28
      },
      android: {
        elevation: 14
      },
      web: {
        boxShadow: '0 20px 44px rgba(15, 23, 42, 0.22)'
      }
    })
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0
  },
  modalIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.3
  },
  modalSubtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
    lineHeight: 16
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalScroll: {
    maxHeight: 460
  },
  modalBody: {
    padding: 18,
    gap: 14
  },
  modalErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.roseLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  modalErrorText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.roseText,
    lineHeight: 18
  },
  formRow: {
    flexDirection: 'row',
    gap: 10
  },
  fieldGroup: {
    gap: 6
  },
  fieldLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155'
  },
  fieldHint: {
    fontSize: 11,
    color: colors.subtext,
    fontWeight: '500'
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
      ios: {
        shadowColor: colors.blue,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.14,
        shadowRadius: 5
      },
      web: {
        boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.12)'
      }
    })
  },
  inputWrapDisabled: {
    opacity: 0.6
  },
  inputIcon: {
    marginRight: 9
  },
  inputText: {
    flex: 1,
    paddingVertical: 11,
    color: colors.ink,
    fontSize: 14.5,
    fontWeight: '600'
  },

  // Calendar Date Picker
  dateTrigger: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    borderRadius: 13,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12
  },
  dateTriggerText: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '600',
    color: colors.ink
  },
  dateTriggerPlaceholder: {
    color: colors.subtext,
    fontWeight: '500'
  },
  calendarBox: {
    marginTop: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 12,
    gap: 10
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  calNavBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center'
  },
  calNavBtnDisabled: {
    backgroundColor: '#F8FAFC',
    borderColor: '#F1F5F9',
    opacity: 0.65
  },
  calTitleGroup: {
    alignItems: 'center'
  },
  calMonthText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink
  },
  calYearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8
  },
  calYearChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  calYearChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569'
  },
  calTodayChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE'
  },
  calTodayChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.blueDark
  },
  calWeekRow: {
    flexDirection: 'row'
  },
  calWeekLabel: {
    width: '14.2857%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    paddingVertical: 2
  },
  calGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  calDayCell: {
    width: '14.2857%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 3
  },
  calDayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center'
  },
  calDayToday: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE'
  },
  calDaySelected: {
    backgroundColor: colors.blueDark
  },
  calDayText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink
  },
  calDayPastText: {
    color: '#CBD5E1',
    fontWeight: '500'
  },
  calDayTodayText: {
    color: colors.blueDark,
    fontWeight: '800'
  },
  calDaySelectedText: {
    color: '#FFFFFF',
    fontWeight: '800'
  },

  readonlyNoteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  readonlyNoteText: {
    flex: 1,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9'
  },
  cancelBtn: {
    minHeight: 46,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: '#FFF1F2',
    borderWidth: 1.2,
    borderColor: '#FECDD3',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#BE123C'
  },
  saveBtn: {
    flex: 1,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    paddingHorizontal: 16,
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
  saveBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF'
  }
});
