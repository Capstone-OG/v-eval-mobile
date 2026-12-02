import React from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSession } from '../context/SessionContext';
import { useResource } from '../hooks/useResource';
import { Body, Button, Title, colors } from './ui';
import { date, number } from '../utils/format';

export default function ResultSummaryModal({ exam, diagnostic = false, onClose }) {
  const { user, api } = useSession();
  const resource = useResource(async () => {
    const result = await api.result(exam.submissionId, diagnostic);
    if (result.studentId !== user.id) throw new Error('Không thể xem kết quả của bài làm này.');
    // Keep only summary fields; answer explanations and proctoring evidence belong on web.
    return {
      totalScore: result.totalScore, totalCorrect: result.totalCorrect,
      totalQuestions: result.totalQuestions, completedAt: result.completedAt,
      status: result.status, totalTimeSpentSeconds: result.totalTimeSpentSeconds,
    };
  }, `${user.id}:${diagnostic}:${exam.submissionId}`);
  const data = resource.data;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <ScrollView style={styles.dialog} contentContainerStyle={styles.content}>
          <Title>{exam.examTitle || (diagnostic ? 'Khảo sát đầu vào' : 'Kết quả thi thử')}</Title>
          {resource.loading ? <ActivityIndicator color={colors.blueDark} /> : resource.error ? <>
            <Body>{resource.error}</Body>
            <Button title="Thử lại" secondary onPress={resource.reload} />
          </> : data ? <>
            <Text style={styles.score}>{data.status === 'COMPLETED'
              ? diagnostic ? `${number(data.totalScore)} / ${number(data.totalQuestions)}` : `${number(data.totalScore)} điểm`
              : 'Chưa có điểm'}</Text>
            <Body>Ngày làm: {date(data.completedAt)}</Body>
            <Body>Số câu đúng: {number(data.totalCorrect)} / {number(data.totalQuestions)}</Body>
            <Body>Thời gian làm bài: {number(data.totalTimeSpentSeconds)} giây</Body>
            <Body>Trạng thái: {data.status === 'COMPLETED' ? 'Đã hoàn thành' : data.status === 'EXPIRED' ? 'Hết thời gian' : 'Chưa hoàn thành'}</Body>
            {diagnostic ? <Body>Điểm khảo sát tính theo số câu của bài.</Body> : null}
            <Body>Để xem đáp án và phân tích chi tiết, hãy đăng nhập V-Eval trên web.</Body>
          </> : null}
          <Button title="Đóng" onPress={onClose} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(15,23,42,0.5)' },
  dialog: { flexGrow: 0, maxHeight: '80%', borderRadius: 22, backgroundColor: '#fff' },
  content: { padding: 24, gap: 16 },
  score: { color: colors.blueDark, fontSize: 32, fontWeight: '800' },
});
