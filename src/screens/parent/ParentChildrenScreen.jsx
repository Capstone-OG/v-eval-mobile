import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { useResource } from '../../hooks/useResource';
import { Badge, Body, Button, Card, Empty, Metric, Page, Title, colors } from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { number } from '../../utils/format';

export default function ParentChildrenScreen() {
  const { user, api } = useSession();
  const resource = useResource(() => api.children(user.id), user.id);
  const { reload } = resource;
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  const data = resource.data;
  const { showToast } = useToast();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const act = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await api.connectChild(code.trim());
      showToast(result?.message || 'Đã liên kết học sinh.');
      setCode('');
      await resource.reload();
    } catch (error) {
      showToast(error.message || 'Không thể cập nhật liên kết. Vui lòng thử lại.', 'error');
    } finally { setBusy(false); }
  };

  const readinessMap = {
    READY: { label: 'Sẵn sàng', variant: 'green' },
    NEAR_READY: { label: 'Gần sẵn sàng', variant: 'blue' },
    AT_RISK: { label: 'Cần hỗ trợ', variant: 'red' }
  };

  return (
    <Page
      eyebrow="PHỤ HUYNH ĐỒNG HÀNH"
      title="Danh sách các con"
      subtitle="Theo dõi tiến độ học tập và mức độ sẵn sàng thi ĐGNL của các con."
      resource={resource}
      contentHeader={(
        <Card>
          <Title>Liên kết với con</Title>
          <Body>Nhập mã tài khoản, mã PIN hoặc dán đường liên kết do con cung cấp từ V-Eval.</Body>
          <TextInput accessibilityLabel="Mã liên kết học sinh" value={code} onChangeText={setCode}
            placeholder="Mã tài khoản / PIN / đường liên kết" autoCapitalize="none" autoCorrect={false}
            editable={!busy} style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 14, color: colors.ink }} />
          <Button title={busy ? 'Đang xử lý…' : 'Liên kết con'} disabled={busy || !code.trim()} onPress={() => act()} />
        </Card>
      )}
    >
      {data?.children?.length ? (
        data.children.map((child) => {
          const readiness = readinessMap[child.examReadiness?.readinessTier] || {
            label: 'Chưa đủ dữ liệu',
            variant: 'neutral'
          };
          const schoolTag = [child.grade, child.school].filter(Boolean).join(' · ') || 'Học sinh';

          return (
            <Card key={child.studentId} style={localStyles.childCard}>
              {/* Top Row: Avatar + Name + Readiness Badge */}
              <View style={localStyles.topRow}>
                <View style={localStyles.avatarCircle}>
                  <Ionicons name="person" size={22} color={colors.blue} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={localStyles.studentName}>{child.studentName}</Text>
                  <Text style={localStyles.schoolText}>{schoolTag}</Text>
                </View>
                <Badge label={readiness.label} variant={readiness.variant} />
              </View>

              {/* Weekly Disciplines & Streak Metrics */}
              <View style={localStyles.metricsContainer}>
                <Metric
                  icon="time-outline"
                  label="Giờ học tuần này"
                  value={number(child.weeklyDisciplines?.studyHoursThisWeek, ' giờ')}
                />
                <View style={localStyles.metricDivider} />
                <Metric
                  icon="flame"
                  label="Chuỗi học tập"
                  value={number(child.weeklyDisciplines?.currentStreak, ' ngày')}
                  color="#EA580C"
                />
              </View>

              {/* Teacher Info Box */}
              <View style={localStyles.teacherBox}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="school-outline" size={16} color={colors.blue} />
                  <Text style={localStyles.teacherLabel}>Giáo viên phụ trách:</Text>
                  <Text style={localStyles.teacherName}>
                    {child.assignedTeacherName || 'Chưa có thông tin'}
                  </Text>
                </View>
                {!!child.teacherContactPhone && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <Ionicons name="call-outline" size={14} color={colors.muted} />
                    <Text style={localStyles.phoneText}>Liên hệ: {child.teacherContactPhone}</Text>
                  </View>
                )}
              </View>

              {/* AI Parent Alerts */}
              {(child.aiParentAlerts || []).map((alert, i) => (
                <View key={i} style={localStyles.alertChip}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="bulb-outline" size={16} color={colors.blue} />
                    <Title style={{ fontSize: 13 }}>{alert.title}</Title>
                  </View>
                  <Body style={{ fontSize: 12, lineHeight: 18 }}>{alert.description}</Body>
                </View>
              ))}
            </Card>
          );
        })
      ) : (
        <Empty
          title="Chưa có học sinh liên kết"
          message="Liên kết tài khoản phụ huynh với học sinh trên hệ thống V-Eval để xem tiến độ học tập của con."
          icon="people-outline"
        />
      )}
    </Page>
  );
}

const localStyles = StyleSheet.create({
  childCard: {
    padding: 18,
    gap: 14
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.blueLight,
    justifyContent: 'center',
    alignItems: 'center'
  },
  studentName: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink
  },
  schoolText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2
  },
  metricsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  metricDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.line
  },
  teacherBox: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  teacherLabel: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '600'
  },
  teacherName: {
    fontSize: 12,
    color: colors.ink,
    fontWeight: '700'
  },
  phoneText: {
    fontSize: 12,
    color: colors.muted
  },
  alertChip: {
    borderRadius: 14,
    padding: 12,
    backgroundColor: colors.blueLight,
    borderWidth: 1,
    borderColor: colors.blueBorder,
    gap: 4
  }
});
