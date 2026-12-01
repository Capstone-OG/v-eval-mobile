import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { useResource } from '../../hooks/useResource';
import { Badge, Body, Card, Empty, Metric, Page, Title, colors } from '../../components/ui';
import { date, number } from '../../utils/format';

export default function StudentProgressScreen() {
  const { user, api } = useSession();
  const resource = useResource(() => api.dashboard(user.id), user.id);
  const data = resource.data;

  const studentName = user.fullName ? user.fullName.split(' ').pop() : 'bạn';

  const progressPercent = Math.max(0, Math.min(100, data?.roadmapProgress?.progressPercentage || 0));

  return (
    <Page
      eyebrow="ĐGNL ĐHQG-HCM 2026"
      title="Tiến độ học tập"
      subtitle={`Xin chào, ${studentName} 👋 · Báo cáo năng lực và độ sẵn sàng thi.`}
      resource={resource}
    >
      {data ? (
        <>
          {/* Hero Estimated Score Card */}
          <Card style={localStyles.heroScoreCard}>
            <View style={localStyles.heroTopRow}>
              <View style={localStyles.heroBadge}>
                <Ionicons name="sparkles" size={13} color="#FACC15" />
                <Text style={localStyles.heroBadgeText}>ĐIỂM ƯỚC LƯỢNG V-ACT</Text>
              </View>
              <View style={localStyles.heroTargetBadge}>
                <Text style={localStyles.heroTargetText}>
                  Mục tiêu: {number(data.targetScore)} đ
                </Text>
              </View>
            </View>

            <View style={localStyles.heroScoreRow}>
              <Text style={localStyles.heroScoreValue}>
                {number(data.currentEstimatedScore)}
              </Text>
              <Text style={localStyles.heroScoreUnit}>/ 1200 điểm</Text>
            </View>

            {/* Gap to target tag */}
            {data.targetScore && data.currentEstimatedScore ? (
              <View style={localStyles.gapBadge}>
                <Ionicons
                  name={data.currentEstimatedScore >= data.targetScore ? 'checkmark-circle' : 'trending-up'}
                  size={14}
                  color={data.currentEstimatedScore >= data.targetScore ? '#34D399' : '#38BDF8'}
                />
                <Text style={localStyles.gapText}>
                  {data.currentEstimatedScore >= data.targetScore
                    ? `Đã đạt mục tiêu (+${number(data.currentEstimatedScore - data.targetScore)} đ)`
                    : `Cần thêm +${number(data.targetScore - data.currentEstimatedScore)} đ để chạm mục tiêu`}
                </Text>
              </View>
            ) : null}

            {/* Subtle Score Progress Bar */}
            <View style={localStyles.scoreProgressBg}>
              <View
                style={[
                  localStyles.scoreProgressBar,
                  {
                    width: `${Math.min(
                      100,
                      Math.max(5, ((data.currentEstimatedScore || 0) / 1200) * 100)
                    )}%`
                  }
                ]}
              />
            </View>
          </Card>

          {/* Onboarding Guide Card */}
          {data.needsOnboarding && (
            <Card style={localStyles.onboardingCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={localStyles.onboardingIconBox}>
                  <Ionicons name="compass" size={24} color={colors.blue} />
                </View>
                <View style={{ flex: 1 }}>
                  <Title style={{ fontSize: 15 }}>Bắt đầu hành trình</Title>
                  <Body style={{ fontSize: 12, marginTop: 2 }}>
                    Hoàn thành bài khảo thí đầu vào trên Web V-Eval để hệ thống kiến tạo lộ trình thích ứng.
                  </Body>
                </View>
              </View>
            </Card>
          )}

          {/* Roadmap & Streak Overview Card */}
          <Card style={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="ribbon-outline" size={20} color={colors.blue} />
              <Title style={{ fontSize: 16 }}>Lộ trình học tập & Kỷ luật</Title>
            </View>

            <View style={localStyles.metricsGrid}>
              <Metric
                icon="flag-outline"
                label="Chặng hoàn thành"
                value={`${number(data.roadmapProgress?.completedMilestones)} / ${number(
                  data.roadmapProgress?.totalMilestones
                )}`}
              />
              <View style={localStyles.metricDivider} />
              <Metric
                icon="flame"
                label="Chuỗi học tập"
                value={number(data.streakAnalytics?.currentStreak, ' ngày')}
                color="#EA580C"
              />
            </View>

            {/* Roadmap Progress Bar */}
            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.ink }}>
                  {data.roadmapProgress?.currentMilestoneTitle || 'Chưa có chặng học'}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.blue }}>
                  {progressPercent}%
                </Text>
              </View>
              <View style={localStyles.roadmapProgressBg}>
                <View
                  style={[localStyles.roadmapProgressBar, { width: `${progressPercent}%` }]}
                />
              </View>
            </View>
          </Card>

          {/* Competency by Domain */}
          <View style={localStyles.sectionHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="bar-chart-outline" size={18} color={colors.ink} />
              <Title>Năng lực theo lĩnh vực thi</Title>
            </View>
            <Body style={{ fontSize: 12 }}>3 miền năng lực VNU-HCM</Body>
          </View>

          {(data.radarCompetency || []).length ? (
            <Card style={{ padding: 14, gap: 12 }}>
              {data.radarCompetency.map((domain, index) => {
                const ratio = domain.targetScore ? Math.min(100, Math.round((domain.studentScore / domain.targetScore) * 100)) : 0;
                return (
                  <View
                    key={domain.domainCode}
                    style={[
                      localStyles.domainRow,
                      index < data.radarCompetency.length - 1 && localStyles.domainBorder
                    ]}
                  >
                    <View style={localStyles.domainTop}>
                      <Text style={localStyles.domainTitle}>{domain.domainName}</Text>
                      <Badge
                        label={`${number(domain.studentScore)} / ${number(domain.targetScore)} đ`}
                        variant={ratio >= 80 ? 'green' : ratio >= 50 ? 'blue' : 'amber'}
                      />
                    </View>

                    <View style={localStyles.domainBarBg}>
                      <View
                        style={[
                          localStyles.domainBarFill,
                          {
                            width: `${Math.max(4, Math.min(100, ratio))}%`,
                            backgroundColor: ratio >= 80 ? colors.emerald : colors.blue
                          }
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </Card>
          ) : (
            <Empty message="Chưa có kết quả phân tích năng lực." icon="pie-chart-outline" />
          )}

          {/* Recent Mock Exams */}
          <View style={localStyles.sectionHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="document-text-outline" size={18} color={colors.ink} />
              <Title>Kết quả thi gần đây</Title>
            </View>
            <Body style={{ fontSize: 12 }}>Bài làm trên hệ thống</Body>
          </View>

          {(data.recentMockExams || []).length ? (
            data.recentMockExams.map((exam) => (
              <Card key={exam.submissionId} style={localStyles.examCard}>
                <View style={localStyles.examLeft}>
                  <View style={localStyles.examIconBox}>
                    <Ionicons name="document-text" size={20} color={colors.blue} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Title style={{ fontSize: 14 }}>{exam.examTitle}</Title>
                    <Body style={{ fontSize: 11 }}>Hoàn thành: {date(exam.completedAt)}</Body>
                  </View>
                </View>
                <View style={localStyles.examScoreBadge}>
                  <Text style={localStyles.examScoreText}>{number(exam.score)}</Text>
                  <Text style={localStyles.examScoreLabel}>điểm</Text>
                </View>
              </Card>
            ))
          ) : (
            <Empty
              title="Chưa có bài thi nào"
              message="Kết quả các bài thi thử trên Web V-Eval sẽ được tự động đồng bộ tại đây."
              icon="document-outline"
            />
          )}
        </>
      ) : (
        <Empty />
      )}
    </Page>
  );
}

const localStyles = StyleSheet.create({
  heroScoreCard: {
    backgroundColor: '#0F172A',
    borderColor: '#1E293B',
    padding: 22,
    gap: 16
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8
  },
  heroBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E2E8F0',
    letterSpacing: 0.8
  },
  heroTargetBadge: {
    backgroundColor: 'rgba(37, 99, 235, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  heroTargetText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#93C5FD'
  },
  heroScoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8
  },
  heroScoreValue: {
    fontSize: 46,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1
  },
  heroScoreUnit: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8'
  },
  gapBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: -4
  },
  gapText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E2E8F0'
  },
  scoreProgressBg: {
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: 999,
    overflow: 'hidden'
  },
  scoreProgressBar: {
    height: 6,
    backgroundColor: '#38BDF8',
    borderRadius: 999
  },
  onboardingCard: {
    backgroundColor: colors.blueLight,
    borderColor: colors.blueBorder,
    padding: 16
  },
  onboardingIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center'
  },
  metricsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  metricDivider: {
    width: 1,
    height: 38,
    backgroundColor: colors.line
  },
  roadmapProgressBg: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 999,
    overflow: 'hidden'
  },
  roadmapProgressBar: {
    height: 8,
    backgroundColor: colors.blue,
    borderRadius: 999
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    marginTop: 4
  },
  domainRow: {
    paddingVertical: 10,
    gap: 8
  },
  domainBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 14
  },
  domainTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  domainTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
    flex: 1,
    marginRight: 8
  },
  domainBarBg: {
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 999,
    overflow: 'hidden'
  },
  domainBarFill: {
    height: 6,
    borderRadius: 999
  },
  examCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16
  },
  examLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 10
  },
  examIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.blueLight,
    justifyContent: 'center',
    alignItems: 'center'
  },
  examScoreBadge: {
    backgroundColor: colors.emeraldLight,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center'
  },
  examScoreText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.emeraldText
  },
  examScoreLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.emeraldText
  }
});
