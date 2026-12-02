import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSession } from '../../context/SessionContext';
import { useResource } from '../../hooks/useResource';
import { Body, Button, Card, Empty, Page, Title, colors } from '../../components/ui';
import { date, number } from '../../utils/format';
import ResultSummaryModal from '../../components/ResultSummaryModal';

function scoreText(exam, diagnostic) {
  if (exam.status && exam.status !== 'COMPLETED') return 'Chưa có điểm';
  return diagnostic
    ? `${number(exam.totalScore)} / ${number(exam.totalQuestions)}`
    : `${number(exam.score)} điểm`;
}

export default function StudentScoresScreen() {
  const { user, api } = useSession();
  const [selected, setSelected] = useState(null);
  const resource = useResource(async () => {
    const results = await Promise.allSettled([api.scores(user.id), api.dashboard(user.id)]);
    if (results.every((result) => result.status === 'rejected')) throw results[0].reason;
    return results.map((result) => result.status === 'fulfilled'
      ? { data: result.value, error: '' }
      : { data: null, error: result.reason?.message || 'Không tải được điểm.' });
  }, user.id);
  const sections = resource.data ? [
    { title: 'Khảo sát đầu vào', diagnostic: true, ...resource.data[0] },
    { title: 'Thi thử gần đây', diagnostic: false, ...resource.data[1] },
  ] : [];

  return (
    <Page title="Điểm của tôi" subtitle="Xem nhanh kết quả bài làm của bạn." resource={resource}>
      {sections.map((section) => {
        const exams = section.diagnostic ? section.data : section.data?.recentMockExams;
        return (
          <Card key={section.title}>
            <Title>{section.title}</Title>
            {section.error ? <>
              <Body>{section.error}</Body>
              <Button title="Thử lại" onPress={resource.reload} secondary />
            </> : exams?.length ? exams.map((exam) => (
              <TouchableOpacity
                key={exam.submissionId}
                accessibilityRole="button"
                accessibilityLabel={`Xem điểm ${exam.examTitle || section.title}`}
                style={styles.row}
                onPress={() => setSelected({ exam, diagnostic: section.diagnostic, title: exam.examTitle || section.title })}
              >
                <View style={styles.info}>
                  <Title>{exam.examTitle || section.title}</Title>
                  <Body>{date(exam.completedAt)}</Body>
                  <Body>Xem tóm tắt ›</Body>
                </View>
                <Text style={styles.score}>{scoreText(exam, section.diagnostic)}</Text>
              </TouchableOpacity>
            )) : <Empty title="Chưa có kết quả" message="Kết quả sẽ xuất hiện sau khi bạn hoàn thành bài làm." />}
          </Card>
        );
      })}
      {selected ? <ResultSummaryModal key={selected.exam.submissionId} exam={selected.exam} diagnostic={selected.diagnostic} onClose={() => setSelected(null)} /> : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  info: { flex: 1, gap: 4 },
  score: { color: colors.blueDark, fontSize: 18, fontWeight: '800', flexShrink: 1 },
  overlay: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(15,23,42,0.5)' },
  dialog: { flexGrow: 0, maxHeight: '80%', borderRadius: 22, backgroundColor: '#fff' },
  content: { padding: 24, gap: 16 },
  detailScore: { color: colors.blueDark, fontSize: 32, fontWeight: '800' },
});
