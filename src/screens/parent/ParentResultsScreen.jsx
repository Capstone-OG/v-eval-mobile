import React, { useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { useParentChildren } from '../../context/ParentChildrenContext';
import { useResource } from '../../hooks/useResource';
import { Badge, Card, Empty, Page, colors } from '../../components/ui';
import ParentFeatureGrid, { parentSections as sections } from '../../components/ParentFeatureGrid';
import StudentScoresScreen from '../student/StudentScoresScreen';
import { date, number } from '../../utils/format';
import { linkedChildById, readinessInfo } from '../../utils/parent';
import PaymentReceiptModal from '../../components/PaymentReceiptModal';
import { getPaymentStatusMeta } from '../../utils/paymentReceipt';

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return 'HS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatFriendlyMilestoneTitle(title) {
  return String(title || 'Chưa có chặng học đang hoạt động')
    .replace(/thích ứng/gi, 'trọng tâm')
    .replace(/\bDAG\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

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

function getAlertStyle(type = '') {
  const key = String(type).toUpperCase();
  if (key === 'SUCCESS') {
    return {
      stripe: '#10B981',
      icon: 'checkmark-circle',
      iconBg: '#ECFDF5',
      iconColor: '#059669',
      badge: 'Tích cực',
      badgeBg: '#ECFDF5',
      badgeBorder: '#A7F3D0',
      badgeColor: '#047857'
    };
  }
  if (key === 'DANGER' || key === 'CRITICAL' || key === 'HIGH') {
    return {
      stripe: '#E11D48',
      icon: 'alert-circle',
      iconBg: '#FFF1F2',
      iconColor: '#E11D48',
      badge: 'Ưu tiên cao',
      badgeBg: '#FFF1F2',
      badgeBorder: '#FECDD3',
      badgeColor: '#BE123C'
    };
  }
  if (key === 'WARNING' || key === 'MEDIUM') {
    return {
      stripe: '#F59E0B',
      icon: 'warning',
      iconBg: '#FFFBEB',
      iconColor: '#D97706',
      badge: 'Cần lưu ý',
      badgeBg: '#FFFBEB',
      badgeBorder: '#FDE68A',
      badgeColor: '#B45309'
    };
  }
  return {
    stripe: '#2563EB',
    icon: 'information-circle',
    iconBg: '#EFF6FF',
    iconColor: '#2563EB',
    badge: 'Thông tin',
    badgeBg: '#EFF6FF',
    badgeBorder: '#BFDBFE',
    badgeColor: '#1D4ED8'
  };
}

function getSectionEyebrow(section) {
  if (section === 'profile') return 'HỒ SƠ HỌC SINH';
  if (section === 'progress') return 'TIẾN ĐỘ HỌC TẬP';
  if (section === 'warnings') return 'CẢNH BÁO & LIÊN HỆ';
  if (section === 'tuition') return 'HỌC PHÍ & GÓI HỌC';
  return 'PHỤ HUYNH ĐỒNG HÀNH';
}

function ChildContextBanner({ child }) {
  const readiness = readinessInfo(child.examReadiness);
  return (
    <View style={styles.childBanner}>
      <View pointerEvents="none" style={styles.childBannerGlow} />
      <View style={styles.childBannerRow}>
        <View style={styles.childBannerAvatar}>
          <Text style={styles.childBannerAvatarText}>{getInitials(child.studentName)}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text style={styles.childBannerName} numberOfLines={1}>
            {child.studentName}
          </Text>
          <Text style={styles.childBannerSub} numberOfLines={1}>
            {[child.grade, child.school].filter(Boolean).join(' · ') || 'Học sinh V-Eval'}
          </Text>
        </View>
        <Badge label={readiness.label} variant={readiness.variant} />
      </View>
    </View>
  );
}

export default function ParentResultsScreen({ section, childId }) {
  const { resource, linkedChildren } = useParentChildren();
  const activeChild = linkedChildById(linkedChildren, childId);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  if (resource.error || !activeChild) {
    return (
      <Page eyebrow="PHỤ HUYNH ĐỒNG HÀNH" title="Theo dõi con" onBack={handleBack} resource={resource}>
        {!resource.loading && !resource.error ? (
          <View style={styles.notFoundCard}>
            <Empty
              title="Không tìm thấy học sinh đã liên kết"
              message="Quay lại danh sách các con để chọn lại."
              icon="people-outline"
            />
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => router.replace('/(tabs)')}
              style={styles.backHomeBtn}
            >
              <Ionicons name="arrow-back" size={16} color="#FFFFFF" />
              <Text style={styles.backHomeBtnText}>Về danh sách các con</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </Page>
    );
  }

  if (section !== 'profile' && !sections.some((item) => item.key === section)) {
    return <Redirect href="/(tabs)" />;
  }

  const contextHeader = <ChildContextBanner child={activeChild} />;

  if (section === 'results') {
    return (
      <StudentScoresScreen
        key={activeChild.studentId}
        childId={activeChild.studentId}
        onBack={handleBack}
        sectionSwitch={contextHeader}
      />
    );
  }

  const Overview = section === 'profile' || section === 'warnings' ? ChildOverview : ChildRemoteOverview;
  return (
    <Overview
      key={`${activeChild.studentId}:${section}`}
      child={activeChild}
      section={section}
      header={contextHeader}
      onBack={handleBack}
      resource={resource}
    />
  );
}

function ChildRemoteOverview({ child, section, header, onBack }) {
  const { user, api } = useSession();
  const resource = useResource(async () => {
    if (section === 'tuition') {
      const status = await api.tuition(child.studentId);
      if (status?.studentId !== child.studentId) {
        throw new Error('Thông tin học phí không thuộc học sinh đã chọn.');
      }
      return status;
    }
    const dashboard = await api.dashboard(child.studentId);
    if (dashboard?.studentId !== child.studentId) {
      throw new Error('Dữ liệu trả về không thuộc học sinh đã chọn.');
    }
    return dashboard;
  }, `${user.id}:${child.studentId}:${section}`);

  return <ChildOverview child={child} section={section} header={header} onBack={onBack} resource={resource} />;
}

function ChildOverview({ child, section, header, onBack, resource }) {
  const data = resource.data;
  const title =
    section === 'profile'
      ? 'Thông tin của con'
      : sections.find((item) => item.key === section)?.title || 'Theo dõi con';

  const subtitle =
    section === 'profile'
      ? 'Tổng quan năng lực, lộ trình và các mục theo dõi dành cho phụ huynh.'
      : section === 'progress'
        ? 'Điểm ước lượng ĐGNL, tiến độ lộ trình và năng lực 4 lĩnh vực.'
        : section === 'warnings'
          ? 'Thông tin giáo viên phụ trách và nhắc nhở học tập từ hệ thống.'
          : 'Trạng thái kích hoạt khóa học và lịch sử thanh toán của gia đình.';

  return (
    <Page
      eyebrow={getSectionEyebrow(section)}
      title={title}
      subtitle={subtitle}
      onBack={onBack}
      resource={resource}
      contentHeader={header}
      headerRight={section === 'profile' ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Làm mới thông tin của con"
          accessibilityState={{ disabled: resource.loading, busy: resource.loading }}
          disabled={resource.loading}
          onPress={resource.reload}
          hitSlop={8}
          style={styles.refreshButton}
        >
          {resource.loading ? <ActivityIndicator size="small" color={colors.blueDark} /> : (
            <Ionicons name="refresh-outline" size={18} color={colors.blueDark} />
          )}
        </TouchableOpacity>
      ) : undefined}
    >
      {data && section === 'profile' ? <ProfileSection child={child} /> : null}
      {data && section === 'progress' ? <ProgressSection data={data} /> : null}
      {data && section === 'warnings' ? <WarningsSection child={child} /> : null}
      {data && section === 'tuition' ? <TuitionSection data={data} child={child} /> : null}
    </Page>
  );
}

/* ==================== 1. PROFILE SECTION ==================== */
function ProfileSection({ child }) {
  const readinessScore = Math.max(
    0,
    Math.min(100, Math.round(Number(child.examReadiness?.readinessIndex || 0)))
  );
  const studyHours = Number(child.weeklyDisciplines?.studyHoursThisWeek || 0);
  const recommendedHours = Number(child.weeklyDisciplines?.recommendedHours || 12);
  const streak = Number(child.weeklyDisciplines?.currentStreak || 0);
  const hoursPct =
    recommendedHours > 0 ? Math.min(100, Math.round((studyHours / recommendedHours) * 100)) : 0;

  return (
    <>
      {/* 3-Column Snapshot Strip */}
      <View style={styles.snapshotRow}>
        <View style={styles.snapshotCard}>
          <View style={styles.snapshotIconBlue}>
            <Ionicons name="speedometer-outline" size={16} color={colors.blueDark} />
          </View>
          <Text style={styles.snapshotVal}>
            {number(readinessScore)}
            <Text style={styles.snapshotUnit}>/100</Text>
          </Text>
          <Text style={styles.snapshotLabel}>Mức sẵn sàng</Text>
        </View>

        <View style={styles.snapshotCard}>
          <View style={styles.snapshotIconIndigo}>
            <Ionicons name="time-outline" size={16} color="#4338CA" />
          </View>
          <Text style={styles.snapshotVal}>
            {number(Number(studyHours.toFixed(1)))}
            <Text style={styles.snapshotUnit}> giờ</Text>
          </Text>
          <Text style={styles.snapshotLabel}>Tuần này ({hoursPct}%)</Text>
        </View>

        <View style={styles.snapshotCard}>
          <View style={styles.snapshotIconWarm}>
            <Ionicons name="flame" size={16} color="#EA580C" />
          </View>
          <Text style={styles.snapshotVal}>
            {number(streak)}
            <Text style={styles.snapshotUnit}> ngày</Text>
          </Text>
          <Text style={styles.snapshotLabel}>Chuỗi học</Text>
        </View>
      </View>

      {/* 4 Quick Feature Bento Tiles */}
      <View style={styles.blockHeader}>
        <Text style={styles.blockHeaderTitle}>Danh mục theo dõi</Text>
        <Text style={styles.blockHeaderSub}>Chạm để xem chi tiết</Text>
      </View>
      <ParentFeatureGrid childId={child.studentId} />

      {/* Student Academic Details Card */}
      <Card style={styles.infoCard}>
        <View style={styles.cardHeadRow}>
          <View style={styles.cardHeadIcon}>
            <Ionicons name="school-outline" size={16} color={colors.blueDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardHeadTitle}>Thông tin học tập</Text>
            <Text style={styles.cardHeadSub}>Hồ sơ định danh và mục tiêu ĐGNL của con</Text>
          </View>
        </View>

        <View style={styles.infoList}>
          <InfoRow icon="business-outline" label="Trường THPT" value={child.school || 'Chưa cập nhật'} />
          <InfoRow icon="people-outline" label="Lớp học" value={child.grade || 'Chưa cập nhật'} />
          <InfoRow icon="flag-outline" label="Mục tiêu" value={child.targetMajor || 'Chưa thiết lập'} />
          <InfoRow
            icon="time-outline"
            label="Thời lượng tuần"
            value={`${number(Number(studyHours.toFixed(1)))} / ${number(recommendedHours)} giờ`}
            last
          />
        </View>
      </Card>

      {/* Assigned Teacher Card */}
      <Card style={styles.infoCard}>
        <View style={styles.cardHeadRow}>
          <View style={styles.cardHeadIconIndigo}>
            <Ionicons name="person-circle-outline" size={17} color="#4338CA" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardHeadTitle}>Giáo viên phụ trách</Text>
            <Text style={styles.cardHeadSub}>Thông tin liên hệ đồng hành cùng gia đình</Text>
          </View>
        </View>

        <View style={styles.teacherRow}>
          <View style={styles.teacherAvatar}>
            <Text style={styles.teacherAvatarText}>
              {getInitials(child.assignedTeacherName || 'GV')}
            </Text>
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
            <Text style={styles.teacherName}>
              {child.assignedTeacherName || 'Chưa có thông tin'}
            </Text>
            <View style={styles.phoneRow}>
              <Ionicons name="call-outline" size={13} color={colors.blueDark} />
              <Text style={styles.phoneText}>
                {child.teacherContactPhone || 'Chưa có số điện thoại'}
              </Text>
            </View>
          </View>
        </View>
      </Card>
    </>
  );
}

/* ==================== 2. PROGRESS SECTION ==================== */
function ProgressSection({ data }) {
  const estimatedScore = Number(data.currentEstimatedScore);
  const targetScore = Number(data.targetScore);
  const hasEstimated = Number.isFinite(estimatedScore) && data.currentEstimatedScore != null;
  const hasTarget = Number.isFinite(targetScore) && targetScore > 0;
  const needsOnboarding = Boolean(data.needsOnboarding);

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

  const completedMilestones = Number(data.roadmapProgress?.completedMilestones || 0);
  const totalMilestones = Number(data.roadmapProgress?.totalMilestones || 0);
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round(Number(data.roadmapProgress?.progressPercentage || 0)))
  );
  const currentStreak = Number(data.streakAnalytics?.currentStreak || 0);
  const longestStreak = Number(data.streakAnalytics?.longestStreak || 0);
  const weeklyDays =
    Array.isArray(data.streakAnalytics?.weeklyActivityDays) &&
    data.streakAnalytics.weeklyActivityDays.length === 7
      ? data.streakAnalytics.weeklyActivityDays
      : [false, false, false, false, false, false, false];
  const activeDaysInWeek = weeklyDays.filter(Boolean).length;
  const domains = data.radarCompetency || [];

  return (
    <>
      {/* Signature Hero Score Card */}
      <View style={styles.heroCard}>
        <View pointerEvents="none" style={styles.heroGlowRight} />
        <View pointerEvents="none" style={styles.heroGlowLeft} />

        <View style={styles.heroTopRow}>
          <View style={styles.heroStatusPill}>
            <View style={styles.heroLiveDot} />
            <Text style={styles.heroStatusText}>ĐIỂM ĐGNL ƯỚC TÍNH</Text>
          </View>
          {hasTarget ? (
            <View style={styles.heroTargetPill}>
              <Ionicons name="flag" size={11} color="#FDE68A" />
              <Text style={styles.heroTargetText}>Mục tiêu {number(targetScore)} đ</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.heroMainRow}>
          <View style={{ flex: 1, gap: 4 }}>
            <View style={styles.heroScoreLine}>
              <Text style={styles.heroScoreValue}>{number(data.currentEstimatedScore)}</Text>
              <Text style={styles.heroScoreMax}>/ 1.200 đ</Text>
            </View>
            <Text style={styles.heroScoreHint}>
              {needsOnboarding
                ? 'Con chưa hoàn thành bài khảo sát đầu vào trên web'
                : 'Cập nhật tự động từ kết quả học tập gần nhất của con'}
            </Text>
          </View>

          {targetReachedPct !== null ? (
            <View style={styles.heroRingBox}>
              <Text style={styles.heroRingValue}>{targetReachedPct}%</Text>
              <Text style={styles.heroRingLabel}>đích đến</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.heroTrackWrap}>
          <View style={styles.heroTrackBg}>
            {scoreFillPct > 0 ? (
              <View style={[styles.heroTrackFill, { width: `${scoreFillPct}%` }]} />
            ) : null}
            {targetMarkerPct !== null ? (
              <View style={[styles.heroTargetMarker, { left: `${targetMarkerPct}%` }]} />
            ) : null}
          </View>
          <View style={styles.heroScaleRow}>
            <Text style={styles.heroScaleText}>0</Text>
            <Text style={styles.heroScaleCenter}>
              {hasTarget ? `Mục tiêu ${number(targetScore)} đ` : 'Thang điểm ĐGNL'}
            </Text>
            <Text style={styles.heroScaleText}>1.200</Text>
          </View>
        </View>

        <View style={styles.heroMetaStrip}>
          <View style={styles.heroMetaCell}>
            <Text style={styles.heroMetaLabel}>Khoảng tin cậy</Text>
            <Text style={styles.heroMetaValue} numberOfLines={1}>
              {data.confidenceInterval || 'Chưa có dữ liệu'}
            </Text>
          </View>
          <View style={styles.heroMetaDivider} />
          <View style={styles.heroMetaCell}>
            <Text style={styles.heroMetaLabel}>Khoảng cách đích</Text>
            <Text
              style={[
                styles.heroMetaValue,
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
      </View>

      {needsOnboarding ? (
        <View style={styles.noticeCard}>
          <View style={styles.noticeStripe} />
          <View style={styles.noticeIconBox}>
            <Ionicons name="compass" size={19} color={colors.blueDark} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.noticeTitle}>Chưa đủ dữ liệu học tập</Text>
            <Text style={styles.noticeDesc}>
              Con cần hoàn thành bài khảo sát đầu vào trên Web V-Eval để hệ thống lập lộ trình và báo cáo đầy đủ.
            </Text>
          </View>
        </View>
      ) : null}

      {/* 2-Column KPI Cards */}
      <View style={styles.kpiGrid}>
        <View style={styles.kpiCard}>
          <View style={styles.kpiTop}>
            <View style={styles.snapshotIconBlue}>
              <Ionicons name="layers-outline" size={16} color={colors.blueDark} />
            </View>
            <View style={styles.kpiPillBlue}>
              <Text style={styles.kpiPillBlueText}>{progressPercent}%</Text>
            </View>
          </View>
          <Text style={styles.kpiLabel}>Chặng hoàn thành</Text>
          <View style={styles.kpiValueRow}>
            <Text style={styles.kpiValue}>{number(completedMilestones)}</Text>
            <Text style={styles.kpiUnit}>/ {number(totalMilestones)} chặng</Text>
          </View>
          <View style={styles.kpiFooterBlock}>
            <View style={styles.kpiCaptionRow}>
              <Text style={styles.kpiCaptionLabel}>Tiến độ</Text>
              <Text style={styles.kpiCaptionValue}>{progressPercent}%</Text>
            </View>
            <View style={styles.kpiMiniTrack}>
              <View style={[styles.kpiMiniFill, { width: `${progressPercent}%` }]} />
            </View>
          </View>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiTop}>
            <View style={styles.snapshotIconWarm}>
              <Ionicons name="flame" size={16} color="#EA580C" />
            </View>
            <View style={styles.kpiPillNeutral}>
              <Text style={styles.kpiPillNeutralText}>Kỷ lục {number(longestStreak)}</Text>
            </View>
          </View>
          <Text style={styles.kpiLabel}>Chuỗi chuyên cần</Text>
          <View style={styles.kpiValueRow}>
            <Text style={styles.kpiValue}>{number(currentStreak)}</Text>
            <Text style={styles.kpiUnit}>ngày liên tiếp</Text>
          </View>
          <View style={styles.kpiFooterBlock}>
            <View style={styles.kpiCaptionRow}>
              <Text style={styles.kpiCaptionLabel}>7 ngày qua</Text>
              <Text style={styles.kpiCaptionValue}>{activeDaysInWeek}/7 ngày</Text>
            </View>
            <View style={styles.weekDotsRow}>
              {weeklyDays.map((active, idx) => (
                <View
                  key={`p-day-${idx}`}
                  style={[styles.weekDot, active && styles.weekDotActive]}
                />
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* Current Milestone Card */}
      <Card style={styles.infoCard}>
        <View style={styles.cardHeadRow}>
          <View style={styles.cardHeadIcon}>
            <Ionicons name="map-outline" size={16} color={colors.blueDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardHeadTitle}>Tiến độ lộ trình</Text>
            <Text style={styles.cardHeadSub}>Chặng trọng tâm con đang theo học</Text>
          </View>
          <View style={styles.kpiPillBlue}>
            <Text style={styles.kpiPillBlueText}>{progressPercent}%</Text>
          </View>
        </View>

        <View style={styles.milestoneBox}>
          <View style={styles.milestoneAccent} />
          <View style={{ flex: 1, gap: 8 }}>
            <View style={styles.milestoneTop}>
              <Text style={styles.milestoneEyebrow}>CHẶNG HIỆN TẠI</Text>
              <Text style={styles.milestoneCount}>
                {completedMilestones}/{totalMilestones} chặng
              </Text>
            </View>
            <Text style={styles.milestoneTitle}>
              {formatFriendlyMilestoneTitle(data.roadmapProgress?.currentMilestoneTitle)}
            </Text>
            <View style={styles.roadmapBarBg}>
              {progressPercent > 0 ? (
                <View style={[styles.roadmapBarFill, { width: `${progressPercent}%` }]} />
              ) : null}
            </View>
          </View>
        </View>
      </Card>

      {/* 4 Domains Competency Card */}
      <Card style={styles.infoCard}>
        <View style={styles.cardHeadRow}>
          <View style={styles.cardHeadIcon}>
            <Ionicons name="bar-chart-outline" size={16} color={colors.blueDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardHeadTitle}>Năng lực theo lĩnh vực</Text>
            <Text style={styles.cardHeadSub}>
              {domains.length || 4} miền năng lực ĐGNL ĐHQG-HCM (%)
            </Text>
          </View>
        </View>

        {domains.length ? (
          <View style={styles.domainList}>
            {domains.map((domain, index) => {
              const visual = getDomainVisual(domain.domainCode);
              const currentPct = Math.max(0, Math.min(100, Number(domain.studentScore || 0)));
              const targetPct = Math.max(0, Math.min(100, Number(domain.targetScore || 0)));
              const isMet = targetPct > 0 && currentPct >= targetPct;

              return (
                <View
                  key={domain.domainCode || `dom-${index}`}
                  style={[styles.domainRow, index < domains.length - 1 && styles.domainDivider]}
                >
                  <View style={styles.domainTopRow}>
                    <View
                      style={[
                        styles.domainIconBox,
                        { backgroundColor: visual.tint, borderColor: visual.border }
                      ]}
                    >
                      <Ionicons name={visual.icon} size={15} color={visual.color} />
                    </View>
                    <Text style={styles.domainName} numberOfLines={2}>
                      {domain.domainName}
                    </Text>
                    <View style={styles.domainScoreWrap}>
                      <Text
                        style={[
                          styles.domainScoreCurrent,
                          isMet && { color: colors.emeraldText }
                        ]}
                      >
                        {number(Math.round(currentPct))}%
                      </Text>
                      {targetPct > 0 ? (
                        <Text style={styles.domainScoreTarget}>
                          / {number(Math.round(targetPct))}%
                        </Text>
                      ) : null}
                    </View>
                  </View>

                  <View style={styles.domainTrackBg}>
                    {currentPct > 0 ? (
                      <View
                        style={[
                          styles.domainTrackFill,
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
                          styles.domainTargetPin,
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
          <View style={styles.inlineEmpty}>
            <Ionicons name="pie-chart-outline" size={22} color="#64748B" />
            <Text style={styles.inlineEmptyText}>Chưa có dữ liệu phân tích năng lực.</Text>
          </View>
        )}
      </Card>
    </>
  );
}

/* ==================== 3. WARNINGS & TEACHER SECTION ==================== */
function WarningsSection({ child }) {
  const alerts = Array.isArray(child.aiParentAlerts) ? child.aiParentAlerts : [];

  return (
    <>
      {/* Executive Teacher Card */}
      <View style={styles.teacherBannerCard}>
        <View style={styles.teacherBannerTopBar} />
        <View style={styles.teacherBannerHead}>
          <View style={styles.teacherBigAvatar}>
            <Text style={styles.teacherBigAvatarText}>
              {getInitials(child.assignedTeacherName || 'GV')}
            </Text>
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
            <Text style={styles.teacherBannerEyebrow}>GIÁO VIÊN PHỤ TRÁCH</Text>
            <Text style={styles.teacherBannerName}>
              {child.assignedTeacherName || 'Chưa có thông tin'}
            </Text>
            <View style={styles.phoneBadge}>
              <Ionicons name="call" size={12} color={colors.blueDark} />
              <Text style={styles.phoneBadgeText}>
                {child.teacherContactPhone || 'Chưa có số điện thoại'}
              </Text>
            </View>
          </View>
        </View>

        {child.teacherKickoffNote ? (
          <View style={styles.teacherNoteBox}>
            <View style={styles.teacherNoteHeader}>
              <Ionicons name="chatbox-ellipses-outline" size={14} color={colors.blueDark} />
              <Text style={styles.teacherNoteLabel}>Ghi chú từ giáo viên</Text>
            </View>
            <Text style={styles.teacherNoteText}>{child.teacherKickoffNote}</Text>
          </View>
        ) : null}
      </View>

      {/* AI Parent Alerts Header */}
      <View style={styles.blockHeader}>
        <Text style={styles.blockHeaderTitle}>Cảnh báo & Nhắc nhở học tập</Text>
        <View style={styles.listCountPill}>
          <Text style={styles.listCountPillText}>{alerts.length}</Text>
        </View>
      </View>

      {alerts.length ? (
        alerts.map((alert, index) => {
          const style = getAlertStyle(alert.type);
          return (
            <View key={`alert-${index}`} style={styles.alertCard}>
              <View style={[styles.alertStripe, { backgroundColor: style.stripe }]} />
              <View style={styles.alertTop}>
                <View style={[styles.alertIconBox, { backgroundColor: style.iconBg }]}>
                  <Ionicons name={style.icon} size={18} color={style.iconColor} />
                </View>
                <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                  <View style={styles.alertTitleRow}>
                    <Text style={styles.alertTitle}>{alert.title}</Text>
                    <View
                      style={[
                        styles.alertBadge,
                        { backgroundColor: style.badgeBg, borderColor: style.badgeBorder }
                      ]}
                    >
                      <Text style={[styles.alertBadgeText, { color: style.badgeColor }]}>
                        {style.badge}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.alertDesc}>{alert.description}</Text>
                </View>
              </View>
            </View>
          );
        })
      ) : (
        <View style={styles.inlineEmptyCard}>
          <View style={styles.inlineEmptyCircle}>
            <Ionicons name="checkmark-done-outline" size={24} color="#059669" />
          </View>
          <Text style={styles.inlineEmptyTitle}>Chưa có cảnh báo nào</Text>
          <Text style={styles.inlineEmptyText}>
            Hiện chưa có cảnh báo học tập cần gia đình lưu ý cho con.
          </Text>
        </View>
      )}
    </>
  );
}

/* ==================== 4. TUITION SECTION ==================== */
function TuitionSection({ data, child }) {
  const [selectedPayment, setSelectedPayment] = useState(null);
  const isPaid = data.isPaid === true;
  const isUnpaid = data.isPaid === false;
  const payments = Array.isArray(data.payments) ? data.payments : [];
  const receiptPayment = payments.find((payment) => payment === selectedPayment ||
    (selectedPayment?.paymentId && payment.paymentId === selectedPayment.paymentId)) || null;

  return (
    <>
      {/* Tuition Status Hero Card */}
      <View style={[styles.tuitionHero, isPaid ? styles.tuitionHeroPaid : styles.tuitionHeroUnpaid]}>
        <View pointerEvents="none" style={styles.heroGlowRight} />
        <View style={styles.tuitionHeroTop}>
          <View
            style={[
              styles.tuitionStatusPill,
              isPaid
                ? styles.tuitionPillPaid
                : isUnpaid
                  ? styles.tuitionPillUnpaid
                  : styles.tuitionPillNeutral
            ]}
          >
            <Ionicons
              name={isPaid ? 'checkmark-circle' : isUnpaid ? 'time' : 'help-circle'}
              size={14}
              color={isPaid ? '#6EE7B7' : isUnpaid ? '#FDE68A' : '#E2E8F0'}
            />
            <Text
              style={[
                styles.tuitionStatusText,
                { color: isPaid ? '#6EE7B7' : isUnpaid ? '#FDE68A' : '#E2E8F0' }
              ]}
            >
              {isPaid
                ? 'Đã kích hoạt học phí'
                : isUnpaid
                  ? 'Chưa kích hoạt học phí'
                  : 'Chưa có trạng thái học phí'}
            </Text>
          </View>
        </View>

        <Text style={styles.tuitionCourseName}>
          {data.courseName || 'Chưa đăng ký gói học'}
        </Text>

        <View style={styles.tuitionMetaGrid}>
          <View style={styles.tuitionMetaCell}>
            <Text style={styles.tuitionMetaLabel}>Lớp phân công</Text>
            <Text style={styles.tuitionMetaVal} numberOfLines={1}>
              {data.assignedClassName || 'Chưa có thông tin'}
            </Text>
          </View>
          <View style={styles.heroMetaDivider} />
          <View style={styles.tuitionMetaCell}>
            <Text style={styles.tuitionMetaLabel}>Thời hạn khóa</Text>
            <Text style={styles.tuitionMetaVal} numberOfLines={1}>
              {data.startDate || data.endDate
                ? `${date(data.startDate)} – ${date(data.endDate)}`
                : 'Chưa cập nhật'}
            </Text>
          </View>
        </View>
      </View>

      {/* Payment History Card */}
      <Card style={styles.infoCard}>
        <View style={styles.cardHeadRow}>
          <View style={styles.cardHeadIconGreen}>
            <Ionicons name="receipt-outline" size={16} color="#059669" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardHeadTitle}>Lịch sử giao dịch</Text>
            <Text style={styles.cardHeadSub}>Các đợt thanh toán học phí đã ghi nhận</Text>
          </View>
          {payments.length > 0 ? (
            <View style={styles.listCountPill}>
              <Text style={styles.listCountPillText}>{payments.length}</Text>
            </View>
          ) : null}
        </View>

        {payments.length ? (
          <View style={styles.paymentList}>
            {payments.map((payment, index) => {
              const statusMeta = getPaymentStatusMeta(payment.status);
              return (
                <TouchableOpacity
                  key={payment.paymentId || `pay-${index}`}
                  accessibilityRole="button"
                  accessibilityLabel={`Xem chi tiết giao dịch ${payment.courseName || 'học phí'}`}
                  accessibilityHint="Mở phiếu thông tin giao dịch"
                  onPress={() => setSelectedPayment(payment)}
                  activeOpacity={0.7}
                  style={[
                    styles.paymentRow,
                    index < payments.length - 1 && styles.paymentRowDivider
                  ]}
                >
                  <View style={styles.paymentIconBox}>
                    <Ionicons name="card-outline" size={17} color="#059669" />
                  </View>
                  <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                    <Text style={styles.paymentTitle} numberOfLines={2}>
                      {payment.courseName || 'Gói học V-Eval'}
                    </Text>
                    <View style={styles.paymentMetaRow}>
                      <Ionicons name="calendar-outline" size={12} color={colors.muted} />
                      <Text style={styles.paymentDate}>{date(payment.paidAt)}</Text>
                      <View
                        style={[
                          styles.paymentStatusBadge,
                          {
                            backgroundColor: statusMeta.bg,
                            borderColor: statusMeta.border
                          }
                        ]}
                      >
                        <Text style={[styles.paymentStatusText, { color: statusMeta.color }]}>
                          {statusMeta.label}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.paymentAmount}>{number(payment.amount, ' đ')}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={styles.inlineEmpty}>
            <Ionicons name="receipt-outline" size={22} color="#64748B" />
            <Text style={styles.inlineEmptyText}>Chưa có lịch sử giao dịch nào.</Text>
          </View>
        )}
      </Card>

      <PaymentReceiptModal
        payment={receiptPayment}
        studentName={child.studentName}
        onClose={() => setSelectedPayment(null)}
      />

      {/* Web Portal Notice */}
      <View style={styles.noticeCard}>
        <View style={styles.noticeStripe} />
        <View style={styles.noticeIconBox}>
          <Ionicons name="desktop-outline" size={18} color={colors.blueDark} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.noticeTitle}>Thanh toán trực tuyến trên Web</Text>
          <Text style={styles.noticeDesc}>
            Thanh toán gói học và xuất hóa đơn được thực hiện an toàn trên cổng web phụ huynh V-Eval.
          </Text>
        </View>
      </View>
    </>
  );
}

function InfoRow({ icon, label, value, last = false }) {
  return (
    <View style={[styles.infoRow, !last && styles.infoRowDivider]}>
      <View style={styles.infoRowLeft}>
        <View style={styles.infoRowIcon}>
          <Ionicons name={icon} size={15} color={colors.blueDark} />
        </View>
        <Text style={styles.infoRowLabel}>{label}</Text>
      </View>
      <Text style={styles.infoRowVal} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blueLight,
    borderWidth: 1,
    borderColor: colors.blueBorder
  },
  // Compact Child Context Banner
  childBanner: {
    backgroundColor: '#0B1E4B',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1E3A8A',
    padding: 14,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0B1E4B',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 14
      },
      android: { elevation: 4 },
      web: { boxShadow: '0 8px 20px rgba(11, 30, 75, 0.2)' }
    })
  },
  childBannerGlow: {
    position: 'absolute',
    top: -35,
    right: -25,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(37, 99, 235, 0.36)'
  },
  childBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11
  },
  childBannerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  childBannerAvatarText: {
    fontSize: 14.5,
    fontWeight: '900',
    color: '#FFFFFF'
  },
  childBannerName: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.2
  },
  childBannerSub: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#BFDBFE'
  },

  // Not found state
  notFoundCard: {
    gap: 14,
    alignItems: 'center'
  },
  backHomeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.blueDark,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14
  },
  backHomeBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF'
  },

  // Profile 3-column snapshot
  snapshotRow: {
    flexDirection: 'row',
    gap: 10
  },
  snapshotCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 13,
    gap: 5,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)' }
    })
  },
  snapshotIconBlue: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  snapshotIconIndigo: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  snapshotIconWarm: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center'
  },
  snapshotVal: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.ink,
    letterSpacing: -0.4,
    marginTop: 2
  },
  snapshotUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted
  },
  snapshotLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted
  },

  // Section divider header
  blockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    marginTop: 2
  },
  blockHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.2
  },
  blockHeaderSub: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.muted
  },
  listCountPill: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 999
  },
  listCountPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.blueDark
  },

  // Info Card
  infoCard: {
    padding: 18,
    gap: 14,
    borderRadius: 22
  },
  cardHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  cardHeadIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardHeadIconIndigo: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardHeadIconGreen: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardHeadTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.2
  },
  cardHeadSub: {
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 1
  },
  infoList: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 13
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 11
  },
  infoRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  infoRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  infoRowIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  infoRowLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#475569'
  },
  infoRowVal: {
    flex: 1,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '800',
    color: colors.ink
  },
  teacherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 13
  },
  teacherAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#0B1E4B',
    alignItems: 'center',
    justifyContent: 'center'
  },
  teacherAvatarText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF'
  },
  teacherName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: colors.ink
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  phoneText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.blueDark
  },

  // Progress Hero Card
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
      android: { elevation: 8 },
      web: { boxShadow: '0 16px 36px rgba(11, 30, 75, 0.28)' }
    })
  },
  heroGlowRight: {
    position: 'absolute',
    top: -60,
    right: -45,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(37, 99, 235, 0.42)'
  },
  heroGlowLeft: {
    position: 'absolute',
    bottom: -65,
    left: -40,
    width: 185,
    height: 185,
    borderRadius: 92,
    backgroundColor: 'rgba(56, 189, 248, 0.18)'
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
  heroScoreLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 7
  },
  heroScoreValue: {
    fontSize: 50,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1.6,
    lineHeight: 54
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
    width: 70,
    height: 70,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(147, 197, 253, 0.35)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  heroRingValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF'
  },
  heroRingLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#BFDBFE'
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

  // Accent Notice Card
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 14,
    paddingRight: 15,
    paddingLeft: 18,
    overflow: 'hidden',
    position: 'relative'
  },
  noticeStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: colors.blue
  },
  noticeIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink
  },
  noticeDesc: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18
  },

  // KPI Grid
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
    padding: 15,
    gap: 6
  },
  kpiTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2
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
    fontSize: 24,
    fontWeight: '900',
    color: colors.ink,
    letterSpacing: -0.5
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

  // Milestone box
  milestoneBox: {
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
  milestoneAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: colors.blue
  },
  milestoneTop: {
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
  milestoneCount: {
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

  // Domains
  domainList: {
    gap: 2
  },
  domainRow: {
    paddingVertical: 11,
    gap: 9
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

  // Warnings & Teacher Banner
  teacherBannerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    padding: 18,
    paddingTop: 20,
    gap: 14,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.06,
        shadowRadius: 14
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 5px 16px rgba(15, 23, 42, 0.06)' }
    })
  },
  teacherBannerTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#2563EB'
  },
  teacherBannerHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13
  },
  teacherBigAvatar: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: '#0B1E4B',
    alignItems: 'center',
    justifyContent: 'center'
  },
  teacherBigAvatarText: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF'
  },
  teacherBannerEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.blueDark,
    letterSpacing: 0.8
  },
  teacherBannerName: {
    fontSize: 16.5,
    fontWeight: '900',
    color: colors.ink
  },
  phoneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 2
  },
  phoneBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.blueDark
  },
  teacherNoteBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 13,
    gap: 5
  },
  teacherNoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  teacherNoteLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: colors.blueDark
  },
  teacherNoteText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 19
  },
  alertCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 15,
    paddingRight: 15,
    paddingLeft: 18,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)' }
    })
  },
  alertStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4
  },
  alertTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11
  },
  alertIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center'
  },
  alertTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6
  },
  alertTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: colors.ink,
    flexShrink: 1
  },
  alertBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2
  },
  alertBadgeText: {
    fontSize: 10,
    fontWeight: '800'
  },
  alertDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19
  },

  // Tuition Hero & Payments
  tuitionHero: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 14,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0B1E4B',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.22,
        shadowRadius: 20
      },
      android: { elevation: 6 },
      web: { boxShadow: '0 12px 28px rgba(11, 30, 75, 0.22)' }
    })
  },
  tuitionHeroPaid: {
    backgroundColor: '#0B1E4B',
    borderColor: '#1E3A8A'
  },
  tuitionHeroUnpaid: {
    backgroundColor: '#1E293B',
    borderColor: '#334155'
  },
  tuitionHeroTop: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  tuitionStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5
  },
  tuitionPillPaid: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderColor: 'rgba(52, 211, 153, 0.36)'
  },
  tuitionPillUnpaid: {
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
    borderColor: 'rgba(251, 191, 36, 0.36)'
  },
  tuitionPillNeutral: {
    backgroundColor: 'rgba(148, 163, 184, 0.18)',
    borderColor: 'rgba(203, 213, 225, 0.3)'
  },
  tuitionStatusText: {
    fontSize: 11.5,
    fontWeight: '800'
  },
  tuitionCourseName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 26,
    letterSpacing: -0.3
  },
  tuitionMetaGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 13,
    gap: 12
  },
  tuitionMetaCell: {
    flex: 1,
    gap: 2
  },
  tuitionMetaLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: 'rgba(191, 219, 254, 0.78)'
  },
  tuitionMetaVal: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  paymentList: {
    gap: 2
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 12
  },
  paymentRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  paymentIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    alignItems: 'center',
    justifyContent: 'center'
  },
  paymentTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: colors.ink
  },
  paymentMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6
  },
  paymentDate: {
    fontSize: 11.5,
    color: colors.muted
  },
  paymentStatusBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 1.5
  },
  paymentStatusText: {
    fontSize: 10,
    fontWeight: '800'
  },
  paymentAmount: {
    fontSize: 14,
    fontWeight: '900',
    color: '#047857'
  },

  // Inline empty states
  inlineEmpty: {
    paddingVertical: 20,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 6
  },
  inlineEmptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
    gap: 6
  },
  inlineEmptyCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4
  },
  inlineEmptyTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: colors.ink
  },
  inlineEmptyText: {
    fontSize: 12.5,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 260
  }
});
