import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { useResource } from '../../hooks/useResource';
import { Body, Empty, Page, Title, colors } from '../../components/ui';
import { date, number } from '../../utils/format';
import ResultSummaryModal from '../../components/ResultSummaryModal';
import { useToast } from '../../context/ToastContext';

const PAGE_SIZE = 5;

function isCompleted(exam) {
  return !exam?.status || exam.status === 'COMPLETED';
}

function getStatusBadge(status) {
  if (!status || status === 'COMPLETED') {
    return { label: 'Hoàn thành', bg: '#ECFDF5', border: '#A7F3D0', color: '#047857' };
  }
  if (status === 'EXPIRED') {
    return { label: 'Hết giờ', bg: '#FFFBEB', border: '#FDE68A', color: '#B45309' };
  }
  return { label: 'Chưa xong', bg: '#F1F5F9', border: '#CBD5E1', color: '#475569' };
}

export default function StudentScoresScreen({ sectionSwitch, childId, onBack }) {
  const { showToast } = useToast();
  const { user, api } = useSession();
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');
  const [visibleCounts, setVisibleCounts] = useState({
    diagnostic: PAGE_SIZE,
    mock: PAGE_SIZE
  });
  const studentId = user.role === 'parent' ? childId : user.id;

  const handleLoadMore = (sectionKey) => {
    setVisibleCounts((prev) => ({
      ...prev,
      [sectionKey]: (prev[sectionKey] || PAGE_SIZE) + PAGE_SIZE
    }));
  };

  const handleCollapse = (sectionKey) => {
    setVisibleCounts((prev) => ({
      ...prev,
      [sectionKey]: PAGE_SIZE
    }));
  };

  const resource = useResource(async () => {
    if (!studentId) throw new Error('Vui lòng chọn học sinh đã liên kết.');
    const results = await Promise.allSettled([api.scores(studentId), api.dashboard(studentId)]);
    if (results[1].status === 'fulfilled' && results[1].value?.studentId !== studentId) {
      results[1] = { status: 'rejected', reason: new Error('Dữ liệu trả về không thuộc học sinh đã chọn.') };
    }
    if (results.every((result) => result.status === 'rejected')) throw results[0].reason;
    results.forEach((result) => {
      if (result.status === 'rejected') showToast(result.reason?.message || 'Không tải được điểm.', 'error');
    });
    return results.map((result) =>
      result.status === 'fulfilled'
        ? { data: result.value, error: '' }
        : { data: null, error: result.reason?.message || 'Không tải được điểm.' }
    );
  }, `${user.id}:${studentId}`);

  const diagnosticSource = resource.data?.[0] || { data: null, error: '' };
  const mockSource = resource.data?.[1] || { data: null, error: '' };

  const diagnosticExams = Array.isArray(diagnosticSource.data) ? diagnosticSource.data : [];
  const mockExams = Array.isArray(mockSource.data?.recentMockExams)
    ? mockSource.data.recentMockExams
    : [];

  const allSections = resource.data
    ? [
        {
          key: 'diagnostic',
          eyebrow: 'ĐÁNH GIÁ ĐẦU VÀO',
          title: 'Khảo sát đầu vào',
          subtitle: 'Điểm thô theo số câu của bài khảo sát',
          icon: 'clipboard',
          rowIcon: 'document-text-outline',
          diagnostic: true,
          exams: diagnosticExams,
          error: diagnosticSource.error
        },
        {
          key: 'mock',
          eyebrow: 'THI THỬ CHUẨN HÓA',
          title: 'Thi thử gần đây',
          subtitle: 'Điểm quy đổi chuẩn thang 1.200 ĐGNL',
          icon: 'trophy',
          rowIcon: 'ribbon-outline',
          diagnostic: false,
          exams: mockExams,
          error: mockSource.error
        }
      ]
    : [];

  const visibleSections =
    filter === 'all' ? allSections : allSections.filter((section) => section.key === filter);

  const filterTabs = [
    { key: 'all', label: 'Tất cả', count: diagnosticExams.length + mockExams.length },
    { key: 'diagnostic', label: 'Khảo sát', count: diagnosticExams.length },
    { key: 'mock', label: 'Thi thử', count: mockExams.length }
  ];

  return (
    <Page
      eyebrow="KẾT QUẢ HỌC TẬP"
      title="Điểm số"
      subtitle="Tổng hợp kết quả thực tế từ các bài khảo sát và thi thử đã hoàn thành."
      onBack={onBack}
      resource={resource}
      contentHeader={sectionSwitch}
    >
      {resource.data ? (
        <>
          {/* 1. Paired 2-Column Summary Strip (Blue = Diagnostic, Navy/Gold = Mock) */}
          <View style={styles.summaryGrid}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryBarBlue} />
              <View style={styles.summaryTop}>
                <View style={styles.summaryIconBlue}>
                  <Ionicons name="clipboard" size={16} color="#FFFFFF" />
                </View>
                <View style={styles.summaryCountBlue}>
                  <Text style={styles.summaryCountBlueText}>Số bài</Text>
                </View>
              </View>
              <Text style={styles.summaryLabel}>Khảo sát đầu vào</Text>
              <Text style={styles.summaryValue} numberOfLines={1}>
                {diagnosticSource.error ? 'Chưa tải được' : `${number(diagnosticExams.length)} bài`}
              </Text>
              <Text style={styles.summaryHint}>Số bài khảo sát đã ghi nhận</Text>
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.summaryBarNavy} />
              <View style={styles.summaryTop}>
                <View style={styles.summaryIconNavy}>
                  <Ionicons name="trophy" size={16} color="#FDE047" />
                </View>
                <View style={styles.summaryCountNavy}>
                  <Text style={styles.summaryCountNavyText}>Số bài</Text>
                </View>
              </View>
              <Text style={styles.summaryLabel}>Thi thử gần đây</Text>
              <Text style={styles.summaryValue} numberOfLines={1}>
                {mockSource.error ? 'Chưa tải được' : `${number(mockExams.length)} bài`}
              </Text>
              <Text style={styles.summaryHint}>Số bài trong danh sách gần đây</Text>
            </View>
          </View>

          {/* 2. Sleek Filter Chips */}
          <View style={styles.filterRow}>
            {filterTabs.map((tab) => {
              const active = filter === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  activeOpacity={0.8}
                  onPress={() => setFilter(tab.key)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text style={[styles.filterLabel, active && styles.filterLabelActive]}>
                    {tab.label}
                  </Text>
                  <View style={[styles.filterCount, active && styles.filterCountActive]}>
                    <Text
                      style={[styles.filterCountText, active && styles.filterCountTextActive]}
                    >
                      {tab.count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* 3. Distinct Section Cards */}
          {visibleSections.map((section) => {
            const isDiagnostic = section.diagnostic;
            return (
              <View
                key={section.key}
                style={[
                  styles.sectionShell,
                  isDiagnostic ? styles.sectionShellDiagnostic : styles.sectionShellMock
                ]}
              >
                {/* Distinct Section Header Banner */}
                <View
                  style={[
                    styles.sectionBanner,
                    isDiagnostic ? styles.bannerDiagnostic : styles.bannerMock
                  ]}
                >
                  <View
                    style={
                      isDiagnostic ? styles.bannerTopAccentBlue : styles.bannerTopAccentGold
                    }
                  />
                  {!isDiagnostic ? (
                    <View pointerEvents="none" style={styles.bannerMockGlow} />
                  ) : (
                    <View pointerEvents="none" style={styles.bannerDiagGlow} />
                  )}

                  <View style={styles.bannerMainRow}>
                    <View
                      style={[
                        styles.bannerIconBox,
                        isDiagnostic ? styles.bannerIconBlue : styles.bannerIconGold
                      ]}
                    >
                      <Ionicons
                        name={section.icon}
                        size={19}
                        color={isDiagnostic ? '#FFFFFF' : '#FDE047'}
                      />
                    </View>

                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      <Text
                        style={[
                          styles.bannerEyebrow,
                          isDiagnostic ? styles.bannerEyebrowDiag : styles.bannerEyebrowMock
                        ]}
                      >
                        {section.eyebrow}
                      </Text>
                      <Text
                        style={[
                          styles.bannerTitle,
                          isDiagnostic ? styles.bannerTitleDiag : styles.bannerTitleMock
                        ]}
                      >
                        {section.title}
                      </Text>
                      <Text
                        style={[
                          styles.bannerSubtitle,
                          isDiagnostic ? styles.bannerSubDiag : styles.bannerSubMock
                        ]}
                      >
                        {section.subtitle}
                      </Text>
                    </View>

                    {!section.error ? (
                      <View
                        style={[
                          styles.bannerCountPill,
                          isDiagnostic ? styles.bannerCountDiag : styles.bannerCountMock
                        ]}
                      >
                        <Text
                          style={[
                            styles.bannerCountText,
                            isDiagnostic ? styles.bannerCountTextDiag : styles.bannerCountTextMock
                          ]}
                        >
                          {section.exams.length} bài
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>

                {/* Section Body */}
                <View style={styles.sectionBody}>
                  {section.error ? (
                    <View style={styles.errorBox}>
                      <View style={styles.errorRow}>
                        <Ionicons name="alert-circle-outline" size={18} color="#BE123C" />
                        <Text style={styles.errorText}>{section.error}</Text>
                      </View>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={resource.reload}
                        style={styles.retryBtn}
                      >
                        <Ionicons name="refresh-outline" size={14} color={colors.blueDark} />
                        <Text style={styles.retryBtnText}>Thử lại</Text>
                      </TouchableOpacity>
                    </View>
                  ) : section.exams.length ? (() => {
                    const currentLimit = visibleCounts[section.key] || PAGE_SIZE;
                    const displayedExams = section.exams.slice(0, currentLimit);
                    const remainingCount = Math.max(0, section.exams.length - displayedExams.length);
                    const nextStepCount = Math.min(PAGE_SIZE, remainingCount);
                    const canCollapse =
                      section.exams.length > PAGE_SIZE && displayedExams.length > PAGE_SIZE;

                    return (
                      <View style={styles.examList}>
                        {displayedExams.map((exam, index) => {
                          const completed = isCompleted(exam);
                          const badge = exam.status ? getStatusBadge(exam.status) : null;
                          const primaryScore = !completed
                            ? 'Chưa có'
                            : isDiagnostic
                              ? `${number(exam.totalScore)}/${number(exam.totalQuestions)}`
                              : number(exam.score);
                          const scoreUnit = !completed
                            ? 'điểm'
                            : isDiagnostic
                              ? 'câu'
                              : 'điểm';

                          return (
                            <TouchableOpacity
                              key={exam.submissionId || `${section.key}-${index}`}
                              activeOpacity={0.78}
                              accessibilityRole="button"
                              accessibilityLabel={`Xem điểm ${exam.examTitle || section.title}`}
                              style={[
                                styles.examRow,
                                index < displayedExams.length - 1 && styles.examRowDivider
                              ]}
                              onPress={() =>
                                setSelected({
                                  exam,
                                  diagnostic: isDiagnostic,
                                  title: exam.examTitle || section.title
                                })
                              }
                            >
                              <View
                                style={[
                                  styles.examIconWrap,
                                  isDiagnostic ? styles.examIconDiag : styles.examIconMock
                                ]}
                              >
                                <Ionicons
                                  name={section.rowIcon}
                                  size={17}
                                  color={isDiagnostic ? colors.blueDark : '#0B1E4B'}
                                />
                              </View>

                              <View style={styles.examInfo}>
                                <Title style={styles.examTitle} numberOfLines={2}>
                                  {exam.examTitle || section.title}
                                </Title>

                                <View style={styles.examMetaRow}>
                                  <Ionicons name="calendar-outline" size={12} color={colors.muted} />
                                  <Body style={styles.examMetaText}>{date(exam.completedAt)}</Body>
                                  {!isDiagnostic && exam.totalQuestions > 0 ? (
                                    <>
                                      <Text style={styles.examMetaDot}>·</Text>
                                      <Body style={styles.examMetaText}>
                                        {number(exam.totalCorrect)}/{number(exam.totalQuestions)} đúng
                                      </Body>
                                    </>
                                  ) : null}
                                </View>

                                <View style={styles.examBottomRow}>
                                  {badge ? (
                                    <View
                                      style={[
                                        styles.statusChip,
                                        { backgroundColor: badge.bg, borderColor: badge.border }
                                      ]}
                                    >
                                      <Text style={[styles.statusChipText, { color: badge.color }]}>
                                        {badge.label}
                                      </Text>
                                    </View>
                                  ) : null}
                                  <Text style={styles.detailLink}>Xem tóm tắt</Text>
                                </View>
                              </View>

                              <View style={styles.examRight}>
                                <View
                                  style={[
                                    styles.scorePill,
                                    !completed
                                      ? styles.scorePillPending
                                      : isDiagnostic
                                        ? styles.scorePillDiag
                                        : styles.scorePillMock
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.scoreValue,
                                      !completed
                                        ? styles.scoreValuePending
                                        : isDiagnostic
                                          ? styles.scoreValueDiag
                                          : styles.scoreValueMock
                                    ]}
                                  >
                                    {primaryScore}
                                  </Text>
                                  <Text
                                    style={[
                                      styles.scoreUnit,
                                      !completed
                                        ? styles.scoreUnitPending
                                        : isDiagnostic
                                          ? styles.scoreUnitDiag
                                          : styles.scoreUnitMock
                                    ]}
                                  >
                                    {scoreUnit}
                                  </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={15} color="#94A3B8" />
                              </View>
                            </TouchableOpacity>
                          );
                        })}

                        {remainingCount > 0 || canCollapse ? (
                          <View style={styles.paginationFooter}>
                            <Text style={styles.paginationCaption}>
                              Đang hiển thị {displayedExams.length}/{section.exams.length} bài
                            </Text>
                            <View style={styles.paginationActions}>
                              {remainingCount > 0 ? (
                                <TouchableOpacity
                                  activeOpacity={0.8}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Xem thêm ${nextStepCount} bài ${section.title}`}
                                  onPress={() => handleLoadMore(section.key)}
                                  style={styles.loadMoreBtn}
                                >
                                  <Text style={styles.loadMoreText}>
                                    Xem thêm {nextStepCount} bài (còn {remainingCount})
                                  </Text>
                                  <Ionicons
                                    name="chevron-down"
                                    size={15}
                                    color={colors.blueDark}
                                  />
                                </TouchableOpacity>
                              ) : null}
                              {canCollapse ? (
                                <TouchableOpacity
                                  activeOpacity={0.8}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Thu gọn danh sách ${section.title}`}
                                  onPress={() => handleCollapse(section.key)}
                                  style={styles.collapseBtn}
                                >
                                  <Text style={styles.collapseText}>Thu gọn</Text>
                                  <Ionicons name="chevron-up" size={14} color="#64748B" />
                                </TouchableOpacity>
                              ) : null}
                            </View>
                          </View>
                        ) : null}
                      </View>
                    );
                  })() : (
                    <View style={styles.emptyBox}>
                      <View style={styles.emptyIconCircle}>
                        <Ionicons
                          name={isDiagnostic ? 'clipboard-outline' : 'trophy-outline'}
                          size={22}
                          color={isDiagnostic ? colors.blueDark : '#0B1E4B'}
                        />
                      </View>
                      <Text style={styles.emptyTitle}>Chưa có kết quả</Text>
                      <Text style={styles.emptyDesc}>
                        Kết quả {section.title.toLowerCase()} trên Web V-Eval sẽ tự động xuất hiện tại đây sau khi hoàn thành.
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </>
      ) : (
        <Empty />
      )}

      {selected ? (
        <ResultSummaryModal
          childId={childId}
          key={selected.exam.submissionId}
          exam={selected.exam}
          diagnostic={selected.diagnostic}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  // 1. Paired Summary Bento Cards
  summaryGrid: {
    flexDirection: 'row',
    gap: 12
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    paddingTop: 18,
    gap: 6,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)' }
    })
  },
  summaryBarBlue: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3.5,
    backgroundColor: '#2563EB'
  },
  summaryBarNavy: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3.5,
    backgroundColor: '#0B1E4B'
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2
  },
  summaryIconBlue: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center'
  },
  summaryIconNavy: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#0B1E4B',
    alignItems: 'center',
    justifyContent: 'center'
  },
  summaryCountBlue: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999
  },
  summaryCountBlueText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.blueDark
  },
  summaryCountNavy: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999
  },
  summaryCountNavyText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0B1E4B'
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.ink,
    letterSpacing: -0.5
  },
  summaryHint: {
    fontSize: 11,
    fontWeight: '500',
    color: '#94A3B8'
  },

  // 2. Sleek Filter Chips
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  filterChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#93C5FD'
  },
  filterLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569'
  },
  filterLabelActive: {
    color: colors.blueDark,
    fontWeight: '800'
  },
  filterCount: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6.5,
    paddingVertical: 1.5,
    borderRadius: 999
  },
  filterCountActive: {
    backgroundColor: '#DBEAFE'
  },
  filterCountText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B'
  },
  filterCountTextActive: {
    color: colors.blueDark
  },

  // 3. Distinct Section Cards
  sectionShell: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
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
  sectionShellDiagnostic: {
    borderColor: '#BFDBFE'
  },
  sectionShellMock: {
    borderColor: '#CBD5E1'
  },

  // Distinct Section Header Banners
  sectionBanner: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    position: 'relative',
    overflow: 'hidden'
  },
  bannerDiagnostic: {
    backgroundColor: '#EFF6FF',
    borderBottomWidth: 1,
    borderBottomColor: '#DBEAFE'
  },
  bannerMock: {
    backgroundColor: '#0B1E4B',
    borderBottomWidth: 1,
    borderBottomColor: '#1E3A8A'
  },
  bannerTopAccentBlue: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#2563EB'
  },
  bannerTopAccentGold: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#FACC15'
  },
  bannerDiagGlow: {
    position: 'absolute',
    top: -35,
    right: -25,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(37, 99, 235, 0.1)'
  },
  bannerMockGlow: {
    position: 'absolute',
    top: -45,
    right: -25,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(37, 99, 235, 0.36)'
  },
  bannerMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  bannerIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  bannerIconBlue: {
    backgroundColor: '#2563EB',
    ...Platform.select({
      ios: {
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.28,
        shadowRadius: 8
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 12px rgba(37, 99, 235, 0.28)' }
    })
  },
  bannerIconGold: {
    backgroundColor: 'rgba(250, 204, 21, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.38)'
  },
  bannerEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9
  },
  bannerEyebrowDiag: {
    color: colors.blueDark
  },
  bannerEyebrowMock: {
    color: '#FDE047'
  },
  bannerTitle: {
    fontSize: 18.5,
    fontWeight: '900',
    letterSpacing: -0.4
  },
  bannerTitleDiag: {
    color: '#0F172A'
  },
  bannerTitleMock: {
    color: '#FFFFFF'
  },
  bannerSubtitle: {
    fontSize: 11.5,
    fontWeight: '500'
  },
  bannerSubDiag: {
    color: '#475569'
  },
  bannerSubMock: {
    color: '#BFDBFE'
  },
  bannerCountPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999
  },
  bannerCountDiag: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BFDBFE'
  },
  bannerCountMock: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)'
  },
  bannerCountText: {
    fontSize: 11.5,
    fontWeight: '800'
  },
  bannerCountTextDiag: {
    color: colors.blueDark
  },
  bannerCountTextMock: {
    color: '#FFFFFF'
  },

  // Section Body
  sectionBody: {
    paddingHorizontal: 18,
    paddingVertical: 14
  },

  // Exam Rows
  examList: {
    gap: 2
  },
  examRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 12
  },
  examRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  examIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  examIconDiag: {
    backgroundColor: '#EFF6FF',
    borderColor: '#DBEAFE'
  },
  examIconMock: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1'
  },
  examInfo: {
    flex: 1,
    minWidth: 0,
    gap: 4
  },
  examTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
    lineHeight: 19
  },
  examMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4
  },
  examMetaText: {
    fontSize: 11.5,
    color: colors.muted
  },
  examMetaDot: {
    fontSize: 12,
    fontWeight: '800',
    color: '#CBD5E1'
  },
  examBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 1
  },
  statusChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '800'
  },
  detailLink: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.blueDark
  },
  examRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  scorePill: {
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 11,
    paddingVertical: 7,
    alignItems: 'center',
    minWidth: 66
  },
  scorePillDiag: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE'
  },
  scorePillMock: {
    backgroundColor: '#0B1E4B',
    borderColor: '#1E3A8A'
  },
  scorePillPending: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0'
  },
  scoreValue: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: -0.3
  },
  scoreValueDiag: {
    color: colors.blueDark
  },
  scoreValueMock: {
    color: '#FFFFFF'
  },
  scoreValuePending: {
    fontSize: 12.5,
    color: '#64748B'
  },
  scoreUnit: {
    fontSize: 10,
    fontWeight: '700'
  },
  scoreUnitDiag: {
    color: '#3B82F6'
  },
  scoreUnitMock: {
    color: '#93C5FD'
  },
  scoreUnitPending: {
    color: '#94A3B8'
  },

  // Partial Error Box
  errorBox: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 16,
    padding: 14,
    gap: 10
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#9F1239',
    lineHeight: 19
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  retryBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.blueDark
  },

  // Pagination Footer
  paginationFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
    marginTop: 4,
    gap: 8,
    alignItems: 'center'
  },
  paginationCaption: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.muted
  },
  paginationActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    width: '100%'
  },
  loadMoreBtn: {
    flex: 1,
    minWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  loadMoreText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.blueDark
  },
  collapseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 10
  },
  collapseText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569'
  },

  // Empty State
  emptyBox: {
    paddingVertical: 20,
    paddingHorizontal: 14,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 6
  },
  emptyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2
  },
  emptyTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: colors.ink
  },
  emptyDesc: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 17.5,
    maxWidth: 260
  }
});
