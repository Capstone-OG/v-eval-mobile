import { ToastViewport } from '../context/ToastContext';
import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../context/SessionContext';
import { useResource } from '../hooks/useResource';
import { colors } from './ui';
import { date, number } from '../utils/format';
import { assertChildResult, linkedChildById } from '../utils/parent';
import { useParentChildren } from '../context/ParentChildrenContext';

function formatDuration(seconds) {
  const total = Number(seconds);
  if (!Number.isFinite(total) || total < 0) return 'Chưa có';
  const rounded = Math.round(total);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  if (mins <= 0) return `${secs} giây`;
  if (secs === 0) return `${mins} phút`;
  return `${mins} phút ${secs} giây`;
}

function getStatusInfo(status) {
  if (status === 'COMPLETED') {
    return {
      label: 'Đã hoàn thành',
      icon: 'checkmark-circle',
      bg: 'rgba(16, 185, 129, 0.18)',
      border: 'rgba(52, 211, 153, 0.35)',
      color: '#6EE7B7',
      rowColor: '#047857'
    };
  }
  if (status === 'EXPIRED') {
    return {
      label: 'Hết thời gian',
      icon: 'time',
      bg: 'rgba(245, 158, 11, 0.18)',
      border: 'rgba(251, 191, 36, 0.35)',
      color: '#FDE68A',
      rowColor: '#B45309'
    };
  }
  return {
    label: 'Chưa hoàn thành',
    icon: 'ellipse-outline',
    bg: 'rgba(148, 163, 184, 0.2)',
    border: 'rgba(203, 213, 225, 0.3)',
    color: '#E2E8F0',
    rowColor: '#475569'
  };
}

export default function ResultSummaryModal({ exam, diagnostic = false, onClose, childId }) {
  const { user, api } = useSession();
  const { linkedChildren } = useParentChildren();
  const linkedChild = linkedChildById(linkedChildren, childId);
  const ownerId = user.role === 'parent' && linkedChild ? childId : user.id;
  const resource = useResource(async () => {
    if (user.role === 'parent' && !linkedChild) {
      throw new Error('Vui lòng chọn học sinh đã liên kết.');
    }
    const result = await api.result(exam.submissionId, diagnostic);
    assertChildResult(result, ownerId);
    // Keep only summary fields; answer explanations and proctoring evidence belong on web.
    return {
      totalScore: result.totalScore,
      totalCorrect: result.totalCorrect,
      totalQuestions: result.totalQuestions,
      completedAt: result.completedAt,
      status: result.status,
      totalTimeSpentSeconds: result.totalTimeSpentSeconds
    };
  }, `${user.id}:${ownerId}:${diagnostic}:${exam.submissionId}`);

  const data = resource.data;
  const statusInfo = data ? getStatusInfo(data.status) : null;
  const isCompleted = data?.status === 'COMPLETED';
  const title = exam.examTitle || (diagnostic ? 'Khảo sát đầu vào' : 'Kết quả thi thử');

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.dialog} onPress={(e) => e.stopPropagation()}>
          {/* Executive Navy Banner */}
          <View style={styles.banner}>
            <View pointerEvents="none" style={styles.bannerGlow} />

            <View style={styles.bannerTopRow}>
              <View style={styles.categoryPill}>
                <Ionicons
                  name={diagnostic ? 'clipboard-outline' : 'ribbon-outline'}
                  size={12}
                  color="#93C5FD"
                />
                <Text style={styles.categoryText}>
                  {diagnostic ? 'KHẢO SÁT ĐẦU VÀO' : 'KẾT QUẢ THI THỬ'}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.75}
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Đóng tóm tắt điểm"
                style={styles.closeIconBtn}
              >
                <Ionicons name="close" size={18} color="#E2E8F0" />
              </TouchableOpacity>
            </View>

            <Text style={styles.bannerTitle} numberOfLines={3}>
              {title}
            </Text>

            {statusInfo ? (
              <View
                style={[
                  styles.bannerStatusPill,
                  { backgroundColor: statusInfo.bg, borderColor: statusInfo.border }
                ]}
              >
                <Ionicons name={statusInfo.icon} size={13} color={statusInfo.color} />
                <Text style={[styles.bannerStatusText, { color: statusInfo.color }]}>
                  {statusInfo.label}
                </Text>
              </View>
            ) : null}
          </View>

          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {resource.loading ? (
              <View style={styles.stateBox}>
                <ActivityIndicator size="large" color={colors.blue} />
                <Text style={styles.stateText}>Đang tải kết quả bài làm…</Text>
              </View>
            ) : resource.error ? (
              <View style={styles.errorStateBox}>
                <View style={styles.errorIconCircle}>
                  <Ionicons name="alert-circle-outline" size={24} color="#BE123C" />
                </View>
                <Text style={styles.errorTitle}>Không tải được kết quả</Text>
                <Text style={styles.errorDesc}>{resource.error}</Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={resource.reload}
                  style={styles.retryBtn}
                >
                  <Ionicons name="refresh-outline" size={15} color={colors.blueDark} />
                  <Text style={styles.retryBtnText}>Thử lại</Text>
                </TouchableOpacity>
              </View>
            ) : data ? (
              <>
                {/* Main Score Card */}
                <View style={styles.scoreHeroBox}>
                  <Text style={styles.scoreHeroLabel}>
                    {diagnostic ? 'ĐIỂM KHẢO SÁT' : 'TỔNG ĐIỂM ĐẠT ĐƯỢC'}
                  </Text>
                  <View style={styles.scoreHeroRow}>
                    <Text style={styles.scoreHeroValue}>
                      {isCompleted
                        ? diagnostic
                          ? `${number(data.totalScore)} / ${number(data.totalQuestions)}`
                          : number(data.totalScore)
                        : 'Chưa có điểm'}
                    </Text>
                    {isCompleted && !diagnostic ? (
                      <Text style={styles.scoreHeroUnit}>điểm</Text>
                    ) : null}
                  </View>
                  {diagnostic ? (
                    <Text style={styles.scoreHeroNote}>
                      Điểm khảo sát tính theo số câu của bài.
                    </Text>
                  ) : null}
                </View>

                {/* Structured Metrics Grid */}
                <View style={styles.metaCard}>
                  <View style={[styles.metaRow, styles.metaRowDivider]}>
                    <View style={styles.metaLeft}>
                      <View style={styles.metaIcon}>
                        <Ionicons name="checkmark-done-outline" size={15} color={colors.blueDark} />
                      </View>
                      <Text style={styles.metaLabel}>Số câu đúng</Text>
                    </View>
                    <Text style={styles.metaValue}>
                      {number(data.totalCorrect)} / {number(data.totalQuestions)} câu
                    </Text>
                  </View>

                  <View style={[styles.metaRow, styles.metaRowDivider]}>
                    <View style={styles.metaLeft}>
                      <View style={styles.metaIcon}>
                        <Ionicons name="time-outline" size={15} color={colors.blueDark} />
                      </View>
                      <Text style={styles.metaLabel}>Thời gian làm bài</Text>
                    </View>
                    <Text style={styles.metaValue}>
                      {formatDuration(data.totalTimeSpentSeconds)}
                    </Text>
                  </View>

                  <View style={[styles.metaRow, styles.metaRowDivider]}>
                    <View style={styles.metaLeft}>
                      <View style={styles.metaIcon}>
                        <Ionicons name="calendar-outline" size={15} color={colors.blueDark} />
                      </View>
                      <Text style={styles.metaLabel}>Ngày làm</Text>
                    </View>
                    <Text style={styles.metaValue}>{date(data.completedAt)}</Text>
                  </View>

                  <View style={styles.metaRow}>
                    <View style={styles.metaLeft}>
                      <View style={styles.metaIcon}>
                        <Ionicons name="shield-checkmark-outline" size={15} color={colors.blueDark} />
                      </View>
                      <Text style={styles.metaLabel}>Trạng thái</Text>
                    </View>
                    <Text style={[styles.metaValue, { color: statusInfo?.rowColor || colors.ink }]}>
                      {statusInfo?.label}
                    </Text>
                  </View>
                </View>

                {/* Web Guidance Notice */}
                <View style={styles.webNoteBox}>
                  <Ionicons name="desktop-outline" size={16} color={colors.blueDark} />
                  <Text style={styles.webNoteText}>
                    Để xem đáp án và phân tích chi tiết, hãy đăng nhập V-Eval trên web.
                  </Text>
                </View>
              </>
            ) : null}
          </ScrollView>

          {/* Footer Close Button */}
          <View style={styles.footer}>
            <TouchableOpacity activeOpacity={0.82} onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close-circle-outline" size={18} color="#E11D48" />
              <Text style={styles.closeBtnText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
      <ToastViewport />
      </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.52)'
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '84%',
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 18 },
        shadowOpacity: 0.25,
        shadowRadius: 30
      },
      android: { elevation: 14 },
      web: { boxShadow: '0 20px 50px rgba(15, 23, 42, 0.28)' }
    })
  },

  // Executive Navy Banner
  banner: {
    backgroundColor: '#0B1E4B',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 18,
    gap: 10,
    position: 'relative',
    overflow: 'hidden'
  },
  bannerGlow: {
    position: 'absolute',
    top: -45,
    right: -35,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(37, 99, 235, 0.36)'
  },
  bannerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#DBEAFE',
    letterSpacing: 0.7
  },
  closeIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 24,
    letterSpacing: -0.3
  },
  bannerStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  bannerStatusText: {
    fontSize: 11.5,
    fontWeight: '800'
  },

  // Body
  bodyScroll: {
    flexGrow: 0
  },
  bodyContent: {
    padding: 18,
    gap: 14
  },
  scoreHeroBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 4
  },
  scoreHeroLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: colors.muted,
    letterSpacing: 0.8
  },
  scoreHeroRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6
  },
  scoreHeroValue: {
    fontSize: 36,
    fontWeight: '900',
    color: colors.blueDark,
    letterSpacing: -1
  },
  scoreHeroUnit: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.muted
  },
  scoreHeroNote: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 2
  },

  // Metrics Card
  metaCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 18,
    paddingHorizontal: 14
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 12
  },
  metaRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9
  },
  metaIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  metaLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569'
  },
  metaValue: {
    fontSize: 13.5,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
    flexShrink: 1
  },

  // Web Note
  webNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 14,
    padding: 12
  },
  webNoteText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#1E3A8A',
    lineHeight: 17.5
  },

  // Loading & Error States
  stateBox: {
    paddingVertical: 30,
    alignItems: 'center',
    gap: 12
  },
  stateText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.muted
  },
  errorStateBox: {
    paddingVertical: 20,
    alignItems: 'center',
    gap: 8
  },
  errorIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    alignItems: 'center',
    justifyContent: 'center'
  },
  errorTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink
  },
  errorDesc: {
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 19
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 9
  },
  retryBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.blueDark
  },

  // Footer
  footer: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#FFFFFF'
  },
  closeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#FFF1F2',
    borderWidth: 1.2,
    borderColor: '#FECDD3',
    borderRadius: 14,
    paddingVertical: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#E11D48',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 6
      },
      android: { elevation: 1 },
      web: { boxShadow: '0 3px 10px rgba(225, 29, 72, 0.1)' }
    })
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#BE123C'
  }
});
