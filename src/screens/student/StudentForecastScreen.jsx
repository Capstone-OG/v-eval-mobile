import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { useResource } from '../../hooks/useResource';
import { Badge, Body, Card, Empty, Metric, Page, Title, colors } from '../../components/ui';
import { date, number, scoreRange } from '../../utils/format';

export default function StudentForecastScreen() {
  const { user, api } = useSession();
  const resource = useResource(() => (user.role === 'parent' ? null : api.forecast(user.id)), user.id);

  if (user.role === 'parent') return <Redirect href="/(tabs)" />;

  const data = resource.data;

  return (
    <Page
      eyebrow="MÔ HÌNH AI IRT"
      title="Dự báo Năng lực"
      subtitle="Ước lượng xác suất và khoảng điểm chuẩn hóa dựa trên mô hình IRT."
      resource={resource}
    >
      {data?.forecast ? (
        <>
          {/* Hero Forecast Card */}
          <Card style={localStyles.forecastHeroCard}>
            <View style={localStyles.heroHeaderRow}>
              <View style={localStyles.heroHeaderBadge}>
                <Ionicons name="trending-up" size={14} color="#38BDF8" />
                <Text style={localStyles.heroHeaderText}>DỰ BÁO KẾT QUẢ VNU-HCM</Text>
              </View>
              <Badge label="Mô hình AI IRT" variant="blue" />
            </View>

            <View style={localStyles.scoreRow}>
              <Text style={localStyles.predictedScoreText}>
                {number(data.forecast.predictedScore)}
              </Text>
              <Text style={localStyles.scoreUnit}>/ 1200 điểm</Text>
            </View>

            {/* Visual IRT Score Bar */}
            <View style={localStyles.forecastBarBg}>
              <View
                style={[
                  localStyles.forecastBarFill,
                  {
                    width: `${Math.min(
                      100,
                      Math.max(5, ((data.forecast.predictedScore || 0) / 1200) * 100)
                    )}%`
                  }
                ]}
              />
            </View>

            {/* Score Range & Timestamp strip */}
            <View style={localStyles.rangeStrip}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="git-commit-outline" size={15} color="#94A3B8" />
                <Text style={localStyles.rangeLabel}>
                  Khoảng tin cậy: <Text style={localStyles.rangeHighlight}>{scoreRange(data.forecast)}</Text>
                </Text>
              </View>
              <Text style={localStyles.timestampText}>
                Cập nhật: {date(data.forecast.lastUpdated)}
              </Text>
            </View>
          </Card>

          {/* Balance Sheet Target vs Deficit Card */}
          <Card style={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="analytics-outline" size={20} color={colors.blue} />
              <Title style={{ fontSize: 16 }}>Bảng cân đối mục tiêu</Title>
            </View>

            <View style={localStyles.balanceGrid}>
              <View style={localStyles.balanceItem}>
                <Metric
                  icon="trophy-outline"
                  label="Điểm mục tiêu"
                  value={number(data.balanceSheet?.targetScore)}
                  color={colors.blue}
                />
              </View>

              <View style={localStyles.balanceDivider} />

              <View style={localStyles.balanceItem}>
                <Metric
                  icon="alert-circle-outline"
                  label="Điểm cần cải thiện"
                  value={number(data.balanceSheet?.deficitScore)}
                  color={colors.amberText}
                />
              </View>
            </View>
          </Card>

          {/* Guidance Info Card */}
          <Card style={localStyles.guidanceCard}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <View style={localStyles.guidanceIconBox}>
                <Ionicons name="bulb-outline" size={22} color={colors.blue} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Title style={{ fontSize: 15 }}>Định hướng cải thiện điểm số</Title>
                <Body style={{ fontSize: 12, lineHeight: 18 }}>
                  Dự báo mang tính tham khảo và được tự động hiệu chỉnh sau mỗi bài kiểm tra chẩn đoán, luyện tập thích ứng ZPD trên Web V-Eval.
                </Body>
              </View>
            </View>
          </Card>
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

const localStyles = StyleSheet.create({
  forecastHeroCard: {
    backgroundColor: '#0F172A',
    borderColor: '#1E293B',
    padding: 22,
    gap: 16
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  heroHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  heroHeaderText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#38BDF8',
    letterSpacing: 0.8
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8
  },
  predictedScoreText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1
  },
  scoreUnit: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8'
  },
  forecastBarBg: {
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: 999,
    overflow: 'hidden'
  },
  forecastBarFill: {
    height: 6,
    backgroundColor: '#38BDF8',
    borderRadius: 999
  },
  rangeStrip: {
    gap: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#1E293B'
  },
  rangeLabel: {
    fontSize: 12,
    color: '#94A3B8'
  },
  rangeHighlight: {
    color: '#38BDF8',
    fontWeight: '700'
  },
  timestampText: {
    fontSize: 11,
    color: '#64748B'
  },
  balanceGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  balanceItem: {
    flex: 1
  },
  balanceDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.line
  },
  guidanceCard: {
    backgroundColor: colors.blueLight,
    borderColor: colors.blueBorder,
    padding: 18
  },
  guidanceIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center'
  }
});
