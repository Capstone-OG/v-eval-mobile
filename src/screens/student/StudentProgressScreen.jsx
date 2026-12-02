import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSession } from '../../context/SessionContext';
import { useResource } from '../../hooks/useResource';
import { Body, Card, Empty, Page, Title, colors } from '../../components/ui';
import { date, number } from '../../utils/format';
import ResultSummaryModal from '../../components/ResultSummaryModal';

function getDomainVisual(domainCode = '') {
  const code = String(domainCode).toUpperCase();
  if (code.includes('LANG')) {
    return { icon: 'book-outline', tint: '#EFF6FF', border: '#DBEAFE', color: '#1D4ED8' };
  }
  if (code.includes('MATH')) {
    return { icon: 'calculator-outline', tint: '#EEF2FF', border: '#E0E7FF', color: '#4338CA' };
  }
  if (code.includes('NAT')) {
    return { icon: 'flask-outline', tint: '#ECFEFF', border: '#CFFAFE', color: '#0E7490' };
  }
  if (code.includes('SOC')) {
    return { icon: 'earth-outline', tint: '#F0F9FF', border: '#E0F2FE', color: '#0369A1' };
  }
  return { icon: 'analytics-outline', tint: '#EFF6FF', border: '#DBEAFE', color: colors.blueDark };
}

export default function StudentProgressScreen() {
  const { user, api } = useSession();
  const [selectedExam, setSelectedExam] = useState(null);
  const resource = useResource(() => api.dashboard(user.id), user.id);
  const data = resource.data;

  const studentName = user.fullName ? user.fullName.split(' ').pop() : 'bạn';
  const completedMilestones = Number(data?.roadmapProgress?.completedMilestones || 0);
  const totalMilestones = Number(data?.roadmapProgress?.totalMilestones || 0);
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round(data?.roadmapProgress?.progressPercentage || 0))
  );

  const estimatedScore = Number(data?.currentEstimatedScore);
  const targetScore = Number(data?.targetScore);
  const hasEstimated = Number.isFinite(estimatedScore) && data?.currentEstimatedScore != null;
  const hasTarget = Number.isFinite(targetScore) && targetScore > 0;
  const needsOnboarding = Boolean(data?.needsOnboarding);

  const scoreFillPct =
    hasEstimated && estimatedScore > 0
      ? Math.min(100, Math.max(3, (estimatedScore / 1200) * 100))
      : 0;
  const targetMarkerPct = hasTarget ? Math.min(97, Math.max(3, (targetScore / 1200) * 100)) : null;
  const targetReachedPct =
    hasEstimated && hasTarget
      ? Math.min(100, Math.round((estimatedScore / targetScore) * 100))
      : null;
  const scoreDiff = hasEstimated && hasTarget ? targetScore - estimatedScore : null;

  const confidenceText =
    data?.confidenceInterval && data.confidenceInterval !== 'Chưa có dữ liệu'
      ? `${data.confidenceInterval} đ`
      : 'Chưa có dữ liệu';

  const currentStreak = Number(data?.streakAnalytics?.currentStreak || 0);
  const longestStreak = Number(data?.streakAnalytics?.longestStreak || 0);
  const hasStreakFreeze = Boolean(data?.streakAnalytics?.hasStreakFreeze);
  const weeklyDays = Array.isArray(data?.streakAnalytics?.weeklyActivityDays) &&
    data.streakAnalytics.weeklyActivityDays.length === 7
    ? data.streakAnalytics.weeklyActivityDays
    : [false, false, false, false, false, false, false];
  const activeDaysInWeek = weeklyDays.filter(Boolean).length;
  const showFreezeBadge = currentStreak > 0 && hasStreakFreeze;

  const domains = data?.radarCompetency || [];
  const mockExams = data?.recentMockExams || [];

  return (
    <Page
      eyebrow="ĐGNL ĐHQG-HCM 2026"
      title="Tổng quan"
      subtitle={`Xin chào ${studentName}, theo dõi năng lực và lộ trình sẵn sàng thi.`}
      resource={resource}
    >
      {data ? (
        <>
          {/* 1. Signature Executive Hero Card */}
          <Card style={localStyles.heroCard}>
            {/* Layered decorative radial light orbs */}
            <View pointerEvents="none" style={localStyles.heroGlowTopRight} />
            <View pointerEvents="none" style={localStyles.heroGlowBottomLeft} />
            <View pointerEvents="none" style={localStyles.heroHighlightLine} />

            {/* Top pills */}
            <View style={localStyles.heroTopRow}>
              <View style={localStyles.heroStatusPill}>
                <View style={localStyles.heroLiveDot} />
                <Text style={localStyles.heroStatusText}>ĐIỂM ĐGNL ƯỚC TÍNH</Text>
              </View>

              {hasTarget ? (
                <View style={localStyles.heroTargetPill}>
                  <Ionicons name="flag" size={11} color="#FDE68A" />
                  <Text style={localStyles.heroTargetText}>
                    Mục tiêu {number(targetScore)} đ
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Primary score readout */}
            <View style={localStyles.heroMainRow}>
              <View style={localStyles.heroScoreCol}>
                <View style={localStyles.heroScoreLine}>
                  <Text style={localStyles.heroScoreValue}>
                    {number(data.currentEstimatedScore)}
                  </Text>
                  <Text style={localStyles.heroScoreMax}>/ 1.200 đ</Text>
                </View>
                <Text style={localStyles.heroScoreHint}>
                  {needsOnboarding
                    ? 'Chưa có bài làm để hệ thống ước lượng điểm'
                    : 'Cập nhật tự động từ bài thi & luyện tập gần nhất'}
                </Text>
              </View>

              {targetReachedPct !== null ? (
                <View style={localStyles.heroRingBox}>
                  <Text style={localStyles.heroRingValue}>{targetReachedPct}%</Text>
                  <Text style={localStyles.heroRingLabel}>đích đến</Text>
                </View>
              ) : null}
            </View>

            {/* Progress scale 0 -> 1200 with target marker */}
            <View style={localStyles.heroTrackWrap}>
              <View style={localStyles.heroTrackBg}>
                {scoreFillPct > 0 ? (
                  <View style={[localStyles.heroTrackFill, { width: `${scoreFillPct}%` }]} />
                ) : null}
                {targetMarkerPct !== null ? (
                  <View
                    style={[localStyles.heroTargetMarker, { left: `${targetMarkerPct}%` }]}
                  />
                ) : null}
              </View>
              <View style={localStyles.heroScaleRow}>
                <Text style={localStyles.heroScaleText}>0</Text>
                <Text style={localStyles.heroScaleCenter}>
                  {hasTarget ? `Mục tiêu ${number(targetScore)} đ` : 'Thang điểm ĐGNL'}
                </Text>
                <Text style={localStyles.heroScaleText}>1.200</Text>
              </View>
            </View>

            {/* Glass 2-column summary strip */}
            <View style={localStyles.heroMetaStrip}>
              <View style={localStyles.heroMetaCell}>
                <Text style={localStyles.heroMetaLabel}>Khoảng tin cậy</Text>
                <Text style={localStyles.heroMetaValue} numberOfLines={1}>
                  {confidenceText}
                </Text>
              </View>
              <View style={localStyles.heroMetaDivider} />
              <View style={localStyles.heroMetaCell}>
                <Text style={localStyles.heroMetaLabel}>Khoảng cách đích</Text>
                <Text
                  style={[
                    localStyles.heroMetaValue,
                    !needsOnboarding && scoreDiff !== null && scoreDiff <= 0
                      ? { color: '#6EE7B7' }
                      : { color: '#93C5FD' }
                  ]}
                  numberOfLines={1}
                >
                  {needsOnboarding
                    ? 'Chờ khảo sát đầu vào'
                    : scoreDiff !== null && scoreDiff <= 0
                      ? `Vượt +${number(Math.abs(scoreDiff))} đ`
                      : scoreDiff !== null
                        ? `Cần thêm +${number(scoreDiff)} đ`
                        : 'Chưa thiết lập'}
                </Text>
              </View>
            </View>
          </Card>

          {/* 2. Onboarding Notice (shown only when no submissions/activity yet) */}
          {needsOnboarding ? (
            <View style={localStyles.onboardingBanner}>
              <View style={localStyles.onboardingStripe} />
              <View style={localStyles.onboardingIconWrap}>
                <Ionicons name="compass" size={20} color={colors.blueDark} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={localStyles.onboardingTitle}>
                  Kích hoạt điểm ước tính & lộ trình
                </Text>
                <Text style={localStyles.onboardingDesc}>
                  Hoàn thành bài đánh giá đầu vào 30 câu trên Web V-Eval để hệ thống tính điểm ước lượng thực tế và mở khóa lộ trình học.
                </Text>
              </View>
            </View>
          ) : null}

          {/* 3. Quick Navigation Bento Strip */}
          <View style={localStyles.quickActionRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/(tabs)/schedule')}
              style={localStyles.quickActionCard}
            >
              <View style={localStyles.quickIconBlue}>
                <Ionicons name="calendar-outline" size={18} color={colors.blueDark} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={localStyles.quickActionTitle} numberOfLines={1}>
                  Lịch học tuần
                </Text>
                <Text style={localStyles.quickActionSub} numberOfLines={1}>
                  Ca học trực tiếp
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push({ pathname: '/(tabs)/scores', params: { section: 'forecast' } })}
              style={localStyles.quickActionCard}
            >
              <View style={localStyles.quickIconIndigo}>
                <Ionicons name="trending-up-outline" size={18} color="#4338CA" />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={localStyles.quickActionTitle} numberOfLines={1}>
                  Dự báo điểm
                </Text>
                <Text style={localStyles.quickActionSub} numberOfLines={1}>
                  Mô hình AI IRT
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* 4. Rich 2-Column KPI Cards (Milestones & 7-Day Streak) */}
          <View style={localStyles.kpiGrid}>
            <View style={localStyles.kpiCard}>
              <View style={localStyles.kpiHeader}>
                <View style={localStyles.kpiIconBlue}>
                  <Ionicons name="layers-outline" size={17} color={colors.blueDark} />
                </View>
                <View style={localStyles.kpiPillBlue}>
                  <Text style={localStyles.kpiPillBlueText}>{progressPercent}%</Text>
                </View>
              </View>

              <Text style={localStyles.kpiLabel}>Chặng hoàn thành</Text>
              <View style={localStyles.kpiValueRow}>
                <Text style={localStyles.kpiValue}>{number(completedMilestones)}</Text>
                <Text style={localStyles.kpiUnit}>/ {number(totalMilestones)} chặng</Text>
              </View>

              <View style={localStyles.kpiFooterBlock}>
                <View style={localStyles.kpiCaptionRow}>
                  <Text style={localStyles.kpiCaptionLabel}>Tiến độ</Text>
                  <Text style={localStyles.kpiCaptionValue}>{progressPercent}%</Text>
                </View>
                <View style={localStyles.kpiMiniTrack}>
                  <View
                    style={[
                      localStyles.kpiMiniFill,
                      { width: `${progressPercent}%` }
                    ]}
                  />
                </View>
              </View>
            </View>

            <View style={localStyles.kpiCard}>
              <View style={localStyles.kpiHeader}>
                <View style={localStyles.kpiIconWarm}>
                  <Ionicons name="flame" size={17} color="#EA580C" />
                </View>
                <View style={showFreezeBadge ? localStyles.kpiPillCyan : localStyles.kpiPillNeutral}>
                  <Text
                    style={
                      showFreezeBadge
                        ? localStyles.kpiPillCyanText
                        : localStyles.kpiPillNeutralText
                    }
                  >
                    {showFreezeBadge ? 'Giữ chuỗi' : `Kỷ lục ${number(longestStreak)}`}
                  </Text>
                </View>
              </View>

              <Text style={localStyles.kpiLabel}>Chuỗi chuyên cần</Text>
              <View style={localStyles.kpiValueRow}>
                <Text style={localStyles.kpiValue}>{number(currentStreak)}</Text>
                <Text style={localStyles.kpiUnit}>ngày liên tiếp</Text>
              </View>

              {/* 7-day activity history */}
              <View style={localStyles.kpiFooterBlock}>
                <View style={localStyles.kpiCaptionRow}>
                  <Text style={localStyles.kpiCaptionLabel}>7 ngày qua</Text>
                  <Text style={localStyles.kpiCaptionValue}>{activeDaysInWeek}/7 ngày</Text>
                </View>
                <View style={localStyles.weekDotsRow}>
                  {weeklyDays.map((active, idx) => {
                    const isToday = idx === weeklyDays.length - 1;
                    return (
                      <View
                        key={`day-${idx}`}
                        style={[
                          localStyles.weekDot,
                          active && localStyles.weekDotActive,
                          isToday && localStyles.weekDotToday
                        ]}
                      />
                    );
                  })}
                </View>
              </View>
            </View>
          </View>

          {/* 6. Competency Breakdown Card (4 VNU-HCM Domains, 0-100% scale) */}
          <Card style={localStyles.sectionCard}>
            <View style={localStyles.sectionHeader}>
              <View style={localStyles.sectionTitleGroup}>
                <View style={localStyles.sectionIconBox}>
                  <Ionicons name="bar-chart-outline" size={16} color={colors.blueDark} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={localStyles.sectionTitle}>Năng lực theo lĩnh vực</Text>
                  <Text style={localStyles.sectionSub}>
                    {domains.length || 4} miền năng lực ĐGNL ĐHQG-HCM (%)
                  </Text>
                </View>
              </View>
            </View>

            {domains.length ? (
              <View style={localStyles.domainList}>
                {domains.map((domain, index) => {
                  const visual = getDomainVisual(domain.domainCode);
                  const currentPct = Math.max(0, Math.min(100, Number(domain.studentScore || 0)));
                  const targetPct = Math.max(0, Math.min(100, Number(domain.targetScore || 0)));
                  const isMet = targetPct > 0 && currentPct >= targetPct;

                  return (
                    <View
                      key={domain.domainCode || `domain-${index}`}
                      style={[
                        localStyles.domainRow,
                        index < domains.length - 1 && localStyles.domainDivider
                      ]}
                    >
                      <View style={localStyles.domainTopRow}>
                        <View
                          style={[
                            localStyles.domainIconBox,
                            { backgroundColor: visual.tint, borderColor: visual.border }
                          ]}
                        >
                          <Ionicons name={visual.icon} size={15} color={visual.color} />
                        </View>
                        <Text style={localStyles.domainName} numberOfLines={2}>
                          {domain.domainName}
                        </Text>
                        <View style={localStyles.domainScoreWrap}>
                          <Text
                            style={[
                              localStyles.domainScoreCurrent,
                              isMet && { color: colors.emeraldText }
                            ]}
                          >
                            {number(Math.round(currentPct))}%
                          </Text>
                          {targetPct > 0 ? (
                            <Text style={localStyles.domainScoreTarget}>
                              / {number(Math.round(targetPct))}%
                            </Text>
                          ) : null}
                        </View>
                      </View>

                      <View style={localStyles.domainTrackBg}>
                        {currentPct > 0 ? (
                          <View
                            style={[
                              localStyles.domainTrackFill,
                              {
                                width: `${Math.max(3, currentPct)}%`,
                                backgroundColor: isMet ? colors.emerald : visual.color
                              }
                            ]}
                          />
                        ) : null}
                        {targetPct > 0 ? (
                          <View
                            style={[
                              localStyles.domainTargetPin,
                              { left: `${Math.min(97, Math.max(3, targetPct))}%` }
                            ]}
                          />
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={localStyles.emptyBox}>
                <View style={localStyles.emptyIconCircle}>
                  <Ionicons name="pie-chart-outline" size={22} color="#64748B" />
                </View>
                <Text style={localStyles.emptyTitle}>Chưa có phân tích năng lực</Text>
                <Text style={localStyles.emptyDesc}>
                  Dữ liệu 4 miền năng lực sẽ hiển thị sau khi bạn hoàn thành bài kiểm tra.
                </Text>
              </View>
            )}
          </Card>

          {/* 7. Recent Mock Exams Card */}
          <Card style={localStyles.sectionCard}>
            <View style={localStyles.sectionHeader}>
              <View style={localStyles.sectionTitleGroup}>
                <View style={localStyles.sectionIconBox}>
                  <Ionicons name="document-text-outline" size={16} color={colors.blueDark} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={localStyles.sectionTitle}>Kết quả thi gần đây</Text>
                  <Text style={localStyles.sectionSub}>Đồng bộ tự động từ Web V-Eval</Text>
                </View>
              </View>
              {mockExams.length > 0 ? (
                <View style={localStyles.countPill}>
                  <Text style={localStyles.countPillText}>{mockExams.length} bài</Text>
                </View>
              ) : null}
            </View>

            {mockExams.length ? (
              <View style={localStyles.examList}>
                {mockExams.map((exam, index) => (
                  <TouchableOpacity
                    key={exam.submissionId || `exam-${index}`}
                    disabled={!exam.submissionId}
                    accessibilityRole="button"
                    accessibilityLabel={`Xem điểm ${exam.examTitle}`}
                    onPress={() => setSelectedExam(exam)}
                    style={[
                      localStyles.examRow,
                      index < mockExams.length - 1 && localStyles.examRowDivider
                    ]}
                  >
                    <View style={localStyles.examIconBox}>
                      <Ionicons name="ribbon-outline" size={18} color={colors.blueDark} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                      <Title style={localStyles.examTitle} numberOfLines={2}>
                        {exam.examTitle}
                      </Title>
                      <View style={localStyles.examMetaRow}>
                        <Ionicons name="calendar-outline" size={12} color={colors.muted} />
                        <Body style={localStyles.examMetaText}>{date(exam.completedAt)}</Body>
                        {exam.totalQuestions > 0 ? (
                          <>
                            <Text style={localStyles.examDot}>·</Text>
                            <Body style={localStyles.examMetaText}>
                              {number(exam.totalCorrect)}/{number(exam.totalQuestions)} câu đúng
                            </Body>
                          </>
                        ) : null}
                      </View>
                    </View>
                    <View style={localStyles.examScorePill}>
                      <Text style={localStyles.examScoreNum}>{number(exam.score)}</Text>
                      <Text style={localStyles.examScoreUnit}>điểm</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={localStyles.emptyBox}>
                <View style={localStyles.emptyIconCircle}>
                  <Ionicons name="document-text-outline" size={22} color="#64748B" />
                </View>
                <Text style={localStyles.emptyTitle}>Chưa có bài thi thử nào</Text>
                <Text style={localStyles.emptyDesc}>
                  Kết quả bài khảo sát và đề thi thử trên Web V-Eval sẽ tự động đồng bộ tại đây.
                </Text>
              </View>
            )}
          </Card>
        </>
      ) : (
        <Empty />
      )}
      {selectedExam ? <ResultSummaryModal key={selectedExam.submissionId} exam={selectedExam} onClose={() => setSelectedExam(null)} /> : null}
    </Page>
  );
}

const localStyles = StyleSheet.create({
  // 1. Signature Executive Hero Card
  heroCard: {
    backgroundColor: '#0B1E4B',
    borderColor: '#1E3A8A',
    borderWidth: 1,
    borderRadius: 26,
    padding: 20,
    gap: 16,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0B1E4B',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.28,
        shadowRadius: 24
      },
      android: {
        elevation: 8
      },
      web: {
        boxShadow: '0 16px 36px rgba(11, 30, 75, 0.28)'
      }
    })
  },
  heroGlowTopRight: {
    position: 'absolute',
    top: -60,
    right: -45,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(37, 99, 235, 0.42)'
  },
  heroGlowBottomLeft: {
    position: 'absolute',
    bottom: -65,
    left: -40,
    width: 185,
    height: 185,
    borderRadius: 92,
    backgroundColor: 'rgba(56, 189, 248, 0.18)'
  },
  heroHighlightLine: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.22)'
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8
  },
  heroStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999
  },
  heroLiveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#38BDF8'
  },
  heroStatusText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#E0F2FE',
    letterSpacing: 0.8
  },
  heroTargetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(250, 204, 21, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.32)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999
  },
  heroTargetText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FEF08A'
  },
  heroMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  heroScoreCol: {
    flex: 1,
    gap: 4
  },
  heroScoreLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 7
  },
  heroScoreValue: {
    fontSize: 52,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1.8,
    lineHeight: 56
  },
  heroScoreMax: {
    fontSize: 14,
    fontWeight: '600',
    color: '#93C5FD'
  },
  heroScoreHint: {
    fontSize: 11.5,
    fontWeight: '500',
    color: 'rgba(226, 232, 240, 0.78)',
    lineHeight: 16
  },
  heroRingBox: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(147, 197, 253, 0.35)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  heroRingValue: {
    fontSize: 19,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.4
  },
  heroRingLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#BFDBFE',
    marginTop: 1
  },
  heroTrackWrap: {
    gap: 7
  },
  heroTrackBg: {
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    overflow: 'hidden',
    position: 'relative'
  },
  heroTrackFill: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#38BDF8'
  },
  heroTargetMarker: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 3,
    borderRadius: 2,
    backgroundColor: '#FDE047'
  },
  heroScaleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  heroScaleText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: 'rgba(191, 219, 254, 0.72)'
  },
  heroScaleCenter: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#FEF08A'
  },
  heroMetaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 14,
    gap: 12
  },
  heroMetaCell: {
    flex: 1,
    gap: 2
  },
  heroMetaDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.14)'
  },
  heroMetaLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: 'rgba(191, 219, 254, 0.78)'
  },
  heroMetaValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF'
  },

  // 2. Onboarding Banner
  onboardingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 14,
    paddingRight: 15,
    paddingLeft: 18,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#1D4ED8',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 4px 16px rgba(29, 78, 216, 0.08)' }
    })
  },
  onboardingStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: colors.blue
  },
  onboardingIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  onboardingTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink
  },
  onboardingDesc: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 17.5
  },

  // 3. Quick Navigation Bento Strip
  quickActionRow: {
    flexDirection: 'row',
    gap: 10
  },
  quickActionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 13,
    paddingHorizontal: 13,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.04,
        shadowRadius: 8
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 3px 12px rgba(15, 23, 42, 0.04)' }
    })
  },
  quickIconBlue: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  quickIconIndigo: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  quickActionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: colors.ink
  },
  quickActionSub: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.muted,
    marginTop: 1
  },

  // 4. Rich 2-Column KPI Cards
  kpiGrid: {
    flexDirection: 'row',
    gap: 12
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 7,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 4px 16px rgba(15, 23, 42, 0.05)' }
    })
  },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2
  },
  kpiIconBlue: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  kpiIconWarm: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center'
  },
  kpiPillBlue: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999
  },
  kpiPillBlueText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.blueDark
  },
  kpiPillCyan: {
    backgroundColor: '#ECFEFF',
    borderWidth: 1,
    borderColor: '#CFFAFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999
  },
  kpiPillCyanText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0E7490'
  },
  kpiPillNeutral: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999
  },
  kpiPillNeutralText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#475569'
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted
  },
  kpiValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 4
  },
  kpiValue: {
    fontSize: 25,
    fontWeight: '900',
    color: colors.ink,
    letterSpacing: -0.6
  },
  kpiUnit: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.muted
  },
  kpiFooterBlock: {
    gap: 5,
    marginTop: 4
  },
  kpiCaptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  kpiCaptionLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: colors.muted
  },
  kpiCaptionValue: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#475569'
  },
  kpiMiniTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden'
  },
  kpiMiniFill: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.blue
  },
  weekDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4
  },
  weekDot: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#E2E8F0'
  },
  weekDotActive: {
    backgroundColor: '#F97316'
  },
  weekDotToday: {
    borderWidth: 1,
    borderColor: '#94A3B8'
  },

  // 5. Shared Section Cards
  sectionCard: {
    padding: 18,
    gap: 14,
    borderRadius: 22
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0
  },
  sectionIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.2
  },
  sectionSub: {
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 1
  },
  percentBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  percentBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.blueDark
  },
  countPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  countPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569'
  },

  // Milestone inner surface
  milestoneCardInner: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingVertical: 14,
    paddingRight: 14,
    paddingLeft: 16,
    overflow: 'hidden',
    position: 'relative'
  },
  milestoneAccentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: colors.blue
  },
  milestoneTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  milestoneEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.blueDark,
    letterSpacing: 0.7
  },
  milestoneCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted
  },
  milestoneTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
    lineHeight: 20
  },
  roadmapBarBg: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    overflow: 'hidden'
  },
  roadmapBarFill: {
    height: 8,
    backgroundColor: colors.blue,
    borderRadius: 999
  },

  // 6. Domains Breakdown
  domainList: {
    gap: 2
  },
  domainRow: {
    paddingVertical: 12,
    gap: 10
  },
  domainDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  domainTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  domainIconBox: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  domainName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
    lineHeight: 18
  },
  domainScoreWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2
  },
  domainScoreCurrent: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.ink
  },
  domainScoreTarget: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.muted
  },
  domainTrackBg: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
    position: 'relative'
  },
  domainTrackFill: {
    height: 8,
    borderRadius: 999
  },
  domainTargetPin: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2.5,
    backgroundColor: '#64748B',
    borderRadius: 2
  },

  // 7. Recent Mock Exams
  examList: {
    gap: 2
  },
  examRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12
  },
  examRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  examIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center'
  },
  examTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.ink,
    lineHeight: 19
  },
  examMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5
  },
  examMetaText: {
    fontSize: 11.5,
    color: colors.muted
  },
  examDot: {
    fontSize: 12,
    fontWeight: '800',
    color: '#CBD5E1'
  },
  examScorePill: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 6,
    alignItems: 'center',
    minWidth: 62
  },
  examScoreNum: {
    fontSize: 15.5,
    fontWeight: '900',
    color: colors.ink
  },
  examScoreUnit: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.muted
  },

  // Refined Inline Empty State
  emptyBox: {
    paddingVertical: 20,
    paddingHorizontal: 12,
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
