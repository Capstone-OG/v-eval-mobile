import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { useResource } from '../../hooks/useResource';
import { Empty, Page, colors } from '../../components/ui';
import { date, number, scoreRange } from '../../utils/format';

function getBalanceStatusMeta(status, deficitScore) {
  const code = String(status || '').toUpperCase();
  if (code === 'ON_TRACK' || (Number.isFinite(deficitScore) && deficitScore <= 0)) {
    return {
      label: 'Đúng tiến độ',
      icon: 'checkmark-circle',
      bg: '#ECFDF5',
      border: '#A7F3D0',
      color: '#047857'
    };
  }
  if (code === 'AT_RISK') {
    return {
      label: 'Cần bám sát',
      icon: 'alert-circle',
      bg: '#FFFBEB',
      border: '#FDE68A',
      color: '#B45309'
    };
  }
  return {
    label: 'Cần tăng tốc',
    icon: 'flame',
    bg: '#FFF1F2',
    border: '#FECDD3',
    color: '#BE123C'
  };
}

export default function StudentForecastScreen({ sectionSwitch }) {
  const { user, api } = useSession();
  const resource = useResource(
    () => (user.role === 'parent' ? null : api.forecast(user.id)),
    user.id
  );

  if (user.role === 'parent') return <Redirect href="/(tabs)" />;

  const data = resource.data;
  const forecast = data?.forecast;
  const balance = data?.balanceSheet;

  const predictedScore = Number(forecast?.predictedScore);
  const targetScore = Number(balance?.targetScore);
  const deficitScore = Number(balance?.deficitScore);
  const hasPredicted = Number.isFinite(predictedScore) && forecast?.predictedScore != null;
  const hasTarget = Number.isFinite(targetScore) && targetScore > 0;
  const hasDeficit = Number.isFinite(deficitScore) && balance?.deficitScore != null;

  const scoreFillPct =
    hasPredicted && predictedScore > 0
      ? Math.min(100, Math.max(3, (predictedScore / 1200) * 100))
      : 0;
  const targetMarkerPct = hasTarget ? Math.min(97, Math.max(3, (targetScore / 1200) * 100)) : null;
  const targetReachedPct =
    hasPredicted && hasTarget
      ? Math.min(100, Math.round((predictedScore / targetScore) * 100))
      : null;

  // Use strictly server-provided confidence interval bounds (never fabricate client bounds)
  const minBound = Number(forecast?.scoreRange?.min);
  const maxBound = Number(forecast?.scoreRange?.max);
  const hasServerBand =
    Number.isFinite(minBound) &&
    Number.isFinite(maxBound) &&
    forecast?.scoreRange?.min != null &&
    forecast?.scoreRange?.max != null &&
    maxBound >= minBound;
  const bandLeftPct = hasServerBand ? Math.max(0, Math.min(100, (minBound / 1200) * 100)) : 0;
  const bandWidthPct = hasServerBand
    ? Math.max(2, Math.min(100 - bandLeftPct, ((maxBound - minBound) / 1200) * 100))
    : 0;

  const confidenceRatePct =
    Number.isFinite(Number(forecast?.confidenceRate)) && Number(forecast?.confidenceRate) > 0
      ? Math.round(
          Number(forecast.confidenceRate) <= 1
            ? Number(forecast.confidenceRate) * 100
            : Number(forecast.confidenceRate)
        )
      : null;

  const statusMeta = balance ? getBalanceStatusMeta(balance.status, deficitScore) : null;
  const isOnTarget = hasDeficit && deficitScore <= 0;

  return (
    <Page
      eyebrow="KẾT QUẢ HỌC TẬP"
      title="Điểm số"
      subtitle="Điểm ước tính từ dữ liệu học tập, mang tính tham khảo."
      contentHeader={sectionSwitch}
      resource={resource}
    >
      {forecast ? (
        <>
          {/* 1. Signature Deep Royal Navy Forecast Hero Card */}
          <View style={styles.heroCard}>
            <View pointerEvents="none" style={styles.heroGlowTopRight} />
            <View pointerEvents="none" style={styles.heroGlowBottomLeft} />
            <View pointerEvents="none" style={styles.heroHighlightLine} />

            {/* Top pills */}
            <View style={styles.heroTopRow}>
              <View style={styles.heroStatusPill}>
                <View style={styles.heroLiveDot} />
                <Text style={styles.heroStatusText}>ĐIỂM ƯỚC TÍNH VNU-HCM</Text>
              </View>

              <View style={styles.heroModelPill}>
                <Ionicons name="sparkles" size={11} color="#FDE047" />
                <Text style={styles.heroModelText}>
                  {confidenceRatePct ? `IRT · Tin cậy ${confidenceRatePct}%` : 'Mô hình AI IRT'}
                </Text>
              </View>
            </View>

            {/* Center Score Display */}
            <View style={styles.heroMainRow}>
              <View style={styles.heroScoreCol}>
                <View style={styles.heroScoreLine}>
                  <Text style={styles.heroScoreValue}>{number(forecast.predictedScore)}</Text>
                  <Text style={styles.heroScoreMax}>/ 1.200 đ</Text>
                </View>
                <Text style={styles.heroScoreHint}>
                  Ước lượng tham khảo dựa trên dữ liệu học tập hiện tại
                </Text>
              </View>

              {targetReachedPct !== null ? (
                <View style={styles.heroRingBox}>
                  <Text style={styles.heroRingValue}>{targetReachedPct}%</Text>
                  <Text style={styles.heroRingLabel}>mục tiêu</Text>
                </View>
              ) : null}
            </View>

            {/* IRT Scale Bar 0 -> 1200 with server range band & target marker */}
            <View style={styles.heroTrackWrap}>
              <View style={styles.heroTrackBg}>
                {hasServerBand ? (
                  <View
                    style={[
                      styles.heroConfidenceBand,
                      { left: `${bandLeftPct}%`, width: `${bandWidthPct}%` }
                    ]}
                  />
                ) : null}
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
                  {hasTarget ? `Mục tiêu ${number(targetScore)} đ` : 'Thang điểm 1.200'}
                </Text>
                <Text style={styles.heroScaleText}>1.200</Text>
              </View>
            </View>

            {/* Glass 2-column Footer Strip */}
            <View style={styles.heroMetaStrip}>
              <View style={styles.heroMetaCell}>
                <Text style={styles.heroMetaLabel}>Khoảng tin cậy</Text>
                <Text style={styles.heroMetaValue} numberOfLines={1}>
                  {scoreRange(forecast)}
                </Text>
              </View>
              <View style={styles.heroMetaDivider} />
              <View style={styles.heroMetaCell}>
                <Text style={styles.heroMetaLabel}>Cập nhật gần nhất</Text>
                <Text style={styles.heroMetaValue} numberOfLines={1}>
                  {date(forecast.lastUpdated)}
                </Text>
              </View>
            </View>
          </View>

          {/* 2. Balance Sheet Target vs Deficit Card */}
          <View style={styles.sectionShell}>
            <View style={styles.sectionBanner}>
              <View style={styles.sectionTopAccent} />
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionIconBox}>
                  <Ionicons name="analytics" size={18} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
                  <Text style={styles.sectionEyebrow}>SO SÁNH MỤC TIÊU</Text>
                  <Text style={styles.sectionTitle}>Bảng cân đối điểm số</Text>
                </View>
                {statusMeta ? (
                  <View
                    style={[
                      styles.statusPill,
                      { backgroundColor: statusMeta.bg, borderColor: statusMeta.border }
                    ]}
                  >
                    <Ionicons name={statusMeta.icon} size={13} color={statusMeta.color} />
                    <Text style={[styles.statusPillText, { color: statusMeta.color }]}>
                      {statusMeta.label}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.sectionBody}>
              <View style={styles.balanceGrid}>
                <View style={styles.metricTileBlue}>
                  <View style={styles.metricTileTop}>
                    <View style={styles.metricIconBlue}>
                      <Ionicons name="flag" size={15} color={colors.blueDark} />
                    </View>
                    <Text style={styles.metricTagBlue}>Đích đến</Text>
                  </View>
                  <Text style={styles.metricLabel}>Điểm mục tiêu</Text>
                  <View style={styles.metricValRow}>
                    <Text style={styles.metricValBlue}>{number(balance?.targetScore)}</Text>
                    <Text style={styles.metricUnit}>điểm</Text>
                  </View>
                </View>

                <View style={isOnTarget ? styles.metricTileGreen : styles.metricTileWarm}>
                  <View style={styles.metricTileTop}>
                    <View style={isOnTarget ? styles.metricIconGreen : styles.metricIconWarm}>
                      <Ionicons
                        name={isOnTarget ? 'checkmark-circle' : 'trending-up'}
                        size={15}
                        color={isOnTarget ? '#047857' : '#C2410C'}
                      />
                    </View>
                    <Text style={isOnTarget ? styles.metricTagGreen : styles.metricTagWarm}>
                      {isOnTarget ? 'Đã chạm đích' : 'Khoảng cách'}
                    </Text>
                  </View>
                  <Text style={styles.metricLabel}>
                    {isOnTarget ? 'Mức hoàn thành' : 'Điểm cần cải thiện'}
                  </Text>
                  <View style={styles.metricValRow}>
                    <Text style={isOnTarget ? styles.metricValGreen : styles.metricValWarm}>
                      {isOnTarget
                        ? 'Đạt'
                        : hasDeficit
                          ? `+${number(deficitScore)}`
                          : number(balance?.deficitScore)}
                    </Text>
                    {!isOnTarget ? <Text style={styles.metricUnit}>điểm</Text> : null}
                  </View>
                </View>
              </View>

              {forecast.sem != null ? (
                <View style={styles.semRow}>
                  <View style={styles.semLeft}>
                    <Ionicons name="git-commit-outline" size={15} color={colors.blueDark} />
                    <Text style={styles.semLabel}>Sai số đo lường chuẩn (SEM)</Text>
                  </View>
                  <Text style={styles.semValue}>±{number(forecast.sem)} điểm</Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* 3. Guidance Notice Card */}
          <View style={styles.guidanceCard}>
            <View style={styles.guidanceStripe} />
            <View style={styles.guidanceIconBox}>
              <Ionicons name="bulb" size={19} color={colors.blueDark} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.guidanceTitle}>Định hướng cải thiện điểm số</Text>
              <Text style={styles.guidanceDesc}>
                Điểm ước tính mang tính tham khảo và được hệ thống tự động hiệu chỉnh sau mỗi bài khảo sát, đề thi thử hoặc phiên luyện tập thích ứng trên Web V-Eval.
              </Text>
            </View>
          </View>
        </>
      ) : (
        <Empty
          title="Chưa đủ dữ liệu dự báo"
          message="Hoàn thành các bài đánh giá trên web V-Eval để hệ thống nạp dữ liệu và tính toán dự báo điểm thi."
          icon="stats-chart-outline"
        />
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  // 1. Signature Deep Royal Navy Forecast Hero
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
  heroModelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(250, 204, 21, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.34)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999
  },
  heroModelText: {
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
  heroConfidenceBand: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(125, 211, 252, 0.32)',
    borderRadius: 999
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

  // 2. Balance Sheet Section Card
  sectionShell: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#BFDBFE',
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
  sectionBanner: {
    backgroundColor: '#EFF6FF',
    borderBottomWidth: 1,
    borderBottomColor: '#DBEAFE',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 15,
    position: 'relative'
  },
  sectionTopAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#2563EB'
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  sectionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center'
  },
  sectionEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.blueDark,
    letterSpacing: 0.9
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '900',
    color: colors.ink,
    letterSpacing: -0.3
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800'
  },
  sectionBody: {
    padding: 16,
    gap: 12
  },
  balanceGrid: {
    flexDirection: 'row',
    gap: 10
  },
  metricTileBlue: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    borderRadius: 18,
    padding: 14,
    gap: 6
  },
  metricTileWarm: {
    flex: 1,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 18,
    padding: 14,
    gap: 6
  },
  metricTileGreen: {
    flex: 1,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 18,
    padding: 14,
    gap: 6
  },
  metricTileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2
  },
  metricIconBlue: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  metricIconWarm: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center'
  },
  metricIconGreen: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center'
  },
  metricTagBlue: {
    fontSize: 10.5,
    fontWeight: '800',
    color: colors.blueDark
  },
  metricTagWarm: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#C2410C'
  },
  metricTagGreen: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#047857'
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted
  },
  metricValRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4
  },
  metricValBlue: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.blueDark,
    letterSpacing: -0.6
  },
  metricValWarm: {
    fontSize: 26,
    fontWeight: '900',
    color: '#C2410C',
    letterSpacing: -0.6
  },
  metricValGreen: {
    fontSize: 26,
    fontWeight: '900',
    color: '#047857',
    letterSpacing: -0.6
  },
  metricUnit: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted
  },
  semRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 10
  },
  semLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7
  },
  semLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569'
  },
  semValue: {
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.ink
  },

  // 3. Guidance Notice Card
  guidanceCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 15,
    paddingRight: 16,
    paddingLeft: 18,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#1D4ED8',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 4px 16px rgba(29, 78, 216, 0.06)' }
    })
  },
  guidanceStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: colors.blue
  },
  guidanceIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  guidanceTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: colors.ink
  },
  guidanceDesc: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 18.5
  }
});
