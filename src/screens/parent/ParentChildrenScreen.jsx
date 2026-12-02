import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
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
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { useParentChildren } from '../../context/ParentChildrenContext';
import { readinessInfo } from '../../utils/parent';
import { Badge, Page, colors } from '../../components/ui';
import { number } from '../../utils/format';
import { ToastViewport, useToast } from '../../context/ToastContext';

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return 'HS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getTierAccent(variant) {
  if (variant === 'green') return '#10B981';
  if (variant === 'blue') return '#2563EB';
  if (variant === 'red') return '#E11D48';
  return '#64748B';
}

export default function ParentChildrenScreen() {
  const { user, api } = useSession();
  const { resource, linkedChildren } = useParentChildren();
  const { reload } = resource;
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  const { showToast } = useToast();
  const [linkOpen, setLinkOpen] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [linkMode, setLinkMode] = useState('code');
  const [inputFocused, setInputFocused] = useState(false);

  const parentShortName = user?.fullName ? user.fullName.split(' ').pop() : 'Phụ huynh';

  const closeLink = () => {
    if (!busy) {
      setLinkOpen(false);
      setCode('');
      setInputFocused(false);
    }
  };

  const connect = async () => {
    if (busy || !code.trim()) return;
    setBusy(true);
    try {
      const result =
        linkMode === 'code'
          ? await api.connectChild(code.trim())
          : await api.requestChildLink(code.trim());
      showToast(
        result?.message ||
          (linkMode === 'code'
            ? 'Đã liên kết học sinh.'
            : 'Đã gửi yêu cầu. Học sinh cần xác nhận trên web.')
      );
      setCode('');
      setLinkOpen(false);
      await reload();
    } catch (error) {
      showToast(error.message || 'Không thể cập nhật liên kết. Vui lòng thử lại.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const totalAlerts = linkedChildren.reduce(
    (sum, child) => sum + (Array.isArray(child.aiParentAlerts) ? child.aiParentAlerts.length : 0),
    0
  );

  const header = (
    <View style={styles.heroWrap}>
      {/* Signature Deep Royal Navy Parent Portal Banner */}
      <View style={styles.heroBanner}>
        <View pointerEvents="none" style={styles.heroGlowRight} />
        <View pointerEvents="none" style={styles.heroGlowLeft} />

        <View style={styles.heroTopRow}>
          <View style={styles.heroPill}>
            <View style={styles.heroLiveDot} />
            <Text style={styles.heroPillText}>CỔNG PHỤ HUYNH V-EVAL</Text>
          </View>
          <View style={styles.heroCountBadge}>
            <Ionicons name="people" size={12} color="#FEF08A" />
            <Text style={styles.heroCountText}>{linkedChildren.length} học sinh</Text>
          </View>
        </View>

        <View style={styles.heroCopy}>
          <Text style={styles.heroGreeting}>Xin chào, {parentShortName}</Text>
          <Text style={styles.heroDesc}>
            Đồng hành cùng con theo dõi năng lực ĐGNL, điểm thi thử, nhắc nhở giáo viên và học phí.
          </Text>
        </View>

        <View style={styles.heroActionsRow}>
          <View style={styles.heroStatChip}>
            <Ionicons name="notifications-outline" size={14} color="#93C5FD" />
            <Text style={styles.heroStatText}>
              {totalAlerts > 0 ? `${totalAlerts} nhắc nhở` : 'Chưa có cảnh báo'}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Thêm liên kết con"
            onPress={() => setLinkOpen(true)}
            style={styles.addChildBtn}
          >
            <Ionicons name="person-add" size={15} color="#0B1E4B" />
            <Text style={styles.addChildBtnText}>Thêm liên kết</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Section Count Divider */}
      <View style={styles.listHeader}>
        <View style={styles.listHeaderLeft}>
          <Text style={styles.listHeaderTitle}>Danh sách con đã liên kết</Text>
          <View style={styles.listCountPill}>
            <Text style={styles.listCountPillText}>{linkedChildren.length}</Text>
          </View>
        </View>
        <Text style={styles.listHeaderHint}>Chạm để theo dõi</Text>
      </View>

      {/* Link Child Elevated Modal */}
      <Modal
        visible={linkOpen}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={closeLink}
      >
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            style={styles.modalRoot}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <Pressable
              accessibilityLabel="Đóng hộp liên kết"
              collapsable={false}
              onPress={closeLink}
              style={styles.backdrop}
            />
            <View style={styles.dialog}>
            {/* Executive Navy Modal Banner */}
            <View style={styles.modalBanner}>
              <View pointerEvents="none" style={styles.modalBannerGlow} />
              <View style={styles.modalBannerRow}>
                <View style={styles.modalIconBox}>
                  <Ionicons name="link" size={18} color="#FDE047" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalEyebrow}>LIÊN KẾT GIA ĐÌNH</Text>
                  <Text style={styles.modalHeading}>Thêm liên kết với con</Text>
                </View>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Đóng"
                  disabled={busy}
                  onPress={closeLink}
                  style={styles.modalCloseIcon}
                >
                  <Ionicons name="close" size={18} color="#E2E8F0" />
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.dialogContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Mode Switcher */}
              <View style={styles.modeTrack}>
                <TouchableOpacity
                  activeOpacity={0.82}
                  disabled={busy}
                  onPress={() => {
                    setLinkMode('code');
                    setCode('');
                  }}
                  style={[styles.modeTab, linkMode === 'code' && styles.modeTabActive]}
                >
                  <Ionicons
                    name="key-outline"
                    size={15}
                    color={linkMode === 'code' ? '#FFFFFF' : '#475569'}
                  />
                  <Text
                    style={[styles.modeTabText, linkMode === 'code' && styles.modeTabTextActive]}
                  >
                    Mã / PIN / Link
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.82}
                  disabled={busy}
                  onPress={() => {
                    setLinkMode('request');
                    setCode('');
                  }}
                  style={[styles.modeTab, linkMode === 'request' && styles.modeTabActive]}
                >
                  <Ionicons
                    name="paper-plane-outline"
                    size={15}
                    color={linkMode === 'request' ? '#FFFFFF' : '#475569'}
                  />
                  <Text
                    style={[styles.modeTabText, linkMode === 'request' && styles.modeTabTextActive]}
                  >
                    Gửi yêu cầu
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Mode Explanation Box */}
              <View style={styles.modeInfoBox}>
                <Ionicons name="information-circle-outline" size={17} color={colors.blueDark} />
                <Text style={styles.modeInfoText}>
                  {linkMode === 'code'
                    ? 'Nhập mã tài khoản, mã PIN hoặc dán đường liên kết mời do con cung cấp để kết nối ngay.'
                    : 'Nhập email, số điện thoại hoặc mã tài khoản của con. Học sinh cần xác nhận yêu cầu trên web.'}
                </Text>
              </View>

              {/* Focused Input Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {linkMode === 'code' ? 'Mã liên kết / PIN / đường dẫn' : 'Thông tin tài khoản của con'}
                </Text>
                <View style={[styles.inputBox, inputFocused && styles.inputBoxFocused]}>
                  <Ionicons
                    name={linkMode === 'code' ? 'qr-code-outline' : 'person-outline'}
                    size={18}
                    color={inputFocused ? colors.blueDark : '#94A3B8'}
                  />
                  <TextInput
                    accessibilityLabel="Mã liên kết học sinh"
                    value={code}
                    onChangeText={setCode}
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                    placeholder={
                      linkMode === 'code'
                        ? 'Mã tài khoản / PIN / link'
                        : 'Email / số điện thoại / mã tài khoản'
                    }
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!busy}
                    style={styles.input}
                    returnKeyType="done"
                    onSubmitEditing={connect}
                  />
                </View>
              </View>
            </ScrollView>

            {/* Modal Footer: Rose-Red Cancel + Royal Blue Submit */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                activeOpacity={0.78}
                disabled={busy}
                onPress={closeLink}
                style={[styles.cancelBtn, busy && { opacity: 0.5 }]}
              >
                <Ionicons name="close-outline" size={17} color="#E11D48" />
                <Text style={styles.cancelBtnText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.82}
                disabled={busy || !code.trim()}
                onPress={connect}
                style={[styles.submitBtn, (busy || !code.trim()) && { opacity: 0.55 }]}
              >
                {busy ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons
                    name={linkMode === 'code' ? 'checkmark-circle-outline' : 'send-outline'}
                    size={16}
                    color="#FFFFFF"
                  />
                )}
                <Text style={styles.submitBtnText}>
                  {busy ? 'Đang xử lý…' : linkMode === 'code' ? 'Kết nối ngay' : 'Gửi yêu cầu'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          </KeyboardAvoidingView>
        </View>
        <ToastViewport />
      </Modal>
    </View>
  );

  return (
    <Page
      eyebrow="PHỤ HUYNH ĐỒNG HÀNH"
      title="Các con của bạn"
      subtitle="Chọn con để xem tiến độ, kết quả thi, cảnh báo và học phí."
      resource={resource}
      contentHeader={header}
    >
      {linkedChildren.length ? (
        linkedChildren.map((child) => {
          const readiness = readinessInfo(child.examReadiness);
          const accentColor = getTierAccent(readiness.variant);
          const readinessScore = Math.round(Number(child.examReadiness?.readinessIndex || 0));
          const studyHours = Number(child.weeklyDisciplines?.studyHoursThisWeek || 0);
          const recommendedHours = Number(child.weeklyDisciplines?.recommendedHours || 12);
          const streak = Number(child.weeklyDisciplines?.currentStreak || 0);
          const alertsCount = Array.isArray(child.aiParentAlerts) ? child.aiParentAlerts.length : 0;

          return (
            <Pressable
              key={child.studentId}
              accessibilityRole="button"
              accessibilityLabel={`Thông tin ${child.studentName}`}
              onPress={() =>
                router.push({
                  pathname: '/parent-detail',
                  params: { childId: child.studentId, section: 'profile' }
                })
              }
              style={({ pressed }) => [styles.childCard, pressed && styles.childCardPressed]}
            >
              {/* Tier Accent Bar */}
              <View style={[styles.childAccentTop, { backgroundColor: accentColor }]} />

              {/* Identity Header Row */}
              <View style={styles.childTopRow}>
                <View style={styles.avatarBox}>
                  <Text style={styles.avatarText}>{getInitials(child.studentName)}</Text>
                </View>

                <View style={styles.childInfo}>
                  <Text style={styles.childName} numberOfLines={1}>
                    {child.studentName}
                  </Text>
                  <Text style={styles.childMeta} numberOfLines={2}>
                    {[child.grade, child.school].filter(Boolean).join(' · ') || 'Học sinh V-Eval'}
                  </Text>
                </View>

                <View style={styles.chevronCircle}>
                  <Ionicons name="chevron-forward" size={16} color={colors.blueDark} />
                </View>
              </View>

              {/* Readiness Pill Row */}
              <View style={styles.badgeStrip}>
                <Badge label={readiness.label} variant={readiness.variant} />
                {child.targetMajor ? (
                  <View style={styles.targetChip}>
                    <Ionicons name="flag-outline" size={11} color={colors.blueDark} />
                    <Text style={styles.targetChipText} numberOfLines={1}>
                      {child.targetMajor}
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* 3-Column Mini KPI Strip */}
              <View style={styles.kpiStrip}>
                <View style={styles.kpiCell}>
                  <Text style={styles.kpiCellLabel}>Sẵn sàng</Text>
                  <Text style={styles.kpiCellValue}>
                    {number(readinessScore)}
                    <Text style={styles.kpiCellUnit}>/100</Text>
                  </Text>
                </View>
                <View style={styles.kpiDivider} />
                <View style={styles.kpiCell}>
                  <Text style={styles.kpiCellLabel}>Tuần này</Text>
                  <Text style={styles.kpiCellValue}>
                    {number(Number(studyHours.toFixed(1)))}
                    <Text style={styles.kpiCellUnit}>/{number(recommendedHours)} giờ</Text>
                  </Text>
                </View>
                <View style={styles.kpiDivider} />
                <View style={styles.kpiCell}>
                  <Text style={styles.kpiCellLabel}>Chuỗi học</Text>
                  <Text style={styles.kpiCellValue}>
                    {number(streak)}
                    <Text style={styles.kpiCellUnit}> ngày</Text>
                  </Text>
                </View>
              </View>

              {/* Footer: Teacher + CTA */}
              <View style={styles.cardFooter}>
                <View style={styles.teacherMeta}>
                  <Ionicons name="school-outline" size={14} color={colors.muted} />
                  <Text style={styles.teacherMetaText} numberOfLines={1}>
                    {child.assignedTeacherName || 'Chưa phân công GV'}
                  </Text>
                  {alertsCount > 0 ? (
                    <View style={styles.alertMiniPill}>
                      <Ionicons name="notifications" size={10} color="#B45309" />
                      <Text style={styles.alertMiniText}>{alertsCount}</Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.detailPill}>
                  <Text style={styles.detailPillText}>Theo dõi con</Text>
                  <Ionicons name="arrow-forward" size={12} color={colors.blueDark} />
                </View>
              </View>
            </Pressable>
          );
        })
      ) : (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="people-outline" size={28} color={colors.blueDark} />
          </View>
          <Text style={styles.emptyTitle}>Chưa có học sinh liên kết</Text>
          <Text style={styles.emptyDesc}>
            Bấm nút bên dưới để nhập mã PIN/liên kết hoặc gửi yêu cầu kết nối đến tài khoản của con.
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setLinkOpen(true)}
            style={styles.emptyActionBtn}
          >
            <Ionicons name="person-add-outline" size={16} color="#FFFFFF" />
            <Text style={styles.emptyActionText}>Thêm liên kết với con</Text>
          </TouchableOpacity>
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  heroWrap: {
    gap: 14
  },

  // 1. Signature Deep Royal Navy Parent Banner
  heroBanner: {
    backgroundColor: '#0B1E4B',
    borderColor: '#1E3A8A',
    borderWidth: 1,
    borderRadius: 26,
    padding: 20,
    gap: 14,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0B1E4B',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.24,
        shadowRadius: 22
      },
      android: { elevation: 7 },
      web: { boxShadow: '0 14px 32px rgba(11, 30, 75, 0.24)' }
    })
  },
  heroGlowRight: {
    position: 'absolute',
    top: -55,
    right: -40,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(37, 99, 235, 0.42)'
  },
  heroGlowLeft: {
    position: 'absolute',
    bottom: -60,
    left: -35,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(56, 189, 248, 0.16)'
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999
  },
  heroLiveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#38BDF8'
  },
  heroPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E0F2FE',
    letterSpacing: 0.8
  },
  heroCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(250, 204, 21, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.34)',
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 999
  },
  heroCountText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FEF08A'
  },
  heroCopy: {
    gap: 4
  },
  heroGreeting: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.4
  },
  heroDesc: {
    fontSize: 12.5,
    color: 'rgba(226, 232, 240, 0.82)',
    lineHeight: 18.5
  },
  heroActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 2
  },
  heroStatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 12
  },
  heroStatText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E2E8F0'
  },
  addChildBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FDE047',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 13,
    ...Platform.select({
      ios: {
        shadowColor: '#FACC15',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.28,
        shadowRadius: 8
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 12px rgba(250, 204, 21, 0.3)' }
    })
  },
  addChildBtnText: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#0B1E4B'
  },

  // List Section Header
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2
  },
  listHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  listHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.2
  },
  listCountPill: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999
  },
  listCountPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.blueDark
  },
  listHeaderHint: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.muted
  },

  // 2. Executive Child Card
  childCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 24,
    padding: 18,
    paddingTop: 20,
    gap: 13,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.07,
        shadowRadius: 16
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 6px 20px rgba(15, 23, 42, 0.07)' }
    })
  },
  childCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }]
  },
  childAccentTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4
  },
  childTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#0B1E4B',
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.4
  },
  childInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2
  },
  childName: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.ink,
    letterSpacing: -0.3
  },
  childMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
    lineHeight: 17
  },
  chevronCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  badgeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7
  },
  targetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    maxWidth: '100%'
  },
  targetChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    flexShrink: 1
  },
  kpiStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 10
  },
  kpiCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2
  },
  kpiDivider: {
    width: 1,
    height: 26,
    backgroundColor: '#E2E8F0'
  },
  kpiCellLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: colors.muted
  },
  kpiCellValue: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.ink
  },
  kpiCellUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 2
  },
  teacherMeta: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  teacherMetaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    flexShrink: 1
  },
  alertMiniPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999
  },
  alertMiniText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#B45309'
  },
  detailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999
  },
  detailPillText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: colors.blueDark
  },

  // Empty Card
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 26,
    alignItems: 'center',
    gap: 10
  },
  emptyIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink
  },
  emptyDesc: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 280
  },
  emptyActionBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.blueDark,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14
  },
  emptyActionText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF'
  },

  // 3. Link Child Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.68)'
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    padding: 20
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject
  },
  dialog: {
    maxHeight: '86%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#020617',
        shadowOffset: { width: 0, height: 22 },
        shadowOpacity: 0.36,
        shadowRadius: 32
      },
      android: { elevation: 18 },
      web: { boxShadow: '0 24px 56px rgba(2, 6, 23, 0.4)' }
    })
  },
  modalBanner: {
    backgroundColor: '#0B1E4B',
    paddingHorizontal: 18,
    paddingVertical: 16,
    position: 'relative',
    overflow: 'hidden'
  },
  modalBannerGlow: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(37, 99, 235, 0.38)'
  },
  modalBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  modalIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(250, 204, 21, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.35)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: '#93C5FD',
    letterSpacing: 0.8
  },
  modalHeading: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 1
  },
  modalCloseIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  dialogContent: {
    padding: 18,
    gap: 14
  },
  modeTrack: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 4,
    gap: 4
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11
  },
  modeTabActive: {
    backgroundColor: '#0B1E4B'
  },
  modeTabText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569'
  },
  modeTabTextActive: {
    color: '#FFFFFF',
    fontWeight: '800'
  },
  modeInfoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 14,
    padding: 12
  },
  modeInfoText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#1E3A8A',
    lineHeight: 18
  },
  inputGroup: {
    gap: 6
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.ink
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    paddingHorizontal: 13,
    minHeight: 50
  },
  inputBoxFocused: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.blue
  },
  input: {
    flex: 1,
    color: colors.ink,
    fontSize: 14,
    fontWeight: '600',
    paddingVertical: 11
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#FFFFFF'
  },
  cancelBtn: {
    minHeight: 46,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 18,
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
  submitBtn: {
    flex: 1,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.blueDark
  },
  submitBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF'
  }
});
