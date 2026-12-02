export function groupExamHistory(history, recent = []) {
  const summaries = new Map((Array.isArray(recent) ? recent : []).map(exam => [exam.submissionId, exam]));
  const unique = new Map((Array.isArray(history) ? history : []).map(exam => [exam.submissionId, exam]));
  const diagnostic = [];
  const mock = [];
  for (const exam of unique.values()) {
    if (!exam.submissionId) continue;
    const type = String(exam.examType || '').toUpperCase();
    const record = { ...summaries.get(exam.submissionId), ...exam };
    if (type === 'DIAGNOSTIC') diagnostic.push({ ...record, score: null });
    if (type === 'MOCK_EXAM') mock.push({ ...record, score: exam.totalScore });
  }
  return { diagnostic, mock };
}

export function enrichRecentExams(recent, history) {
  const groups = groupExamHistory(history, recent);
  const records = new Map([...groups.diagnostic, ...groups.mock].map(exam => [exam.submissionId, exam]));
  return (Array.isArray(recent) ? recent : []).map(exam => records.get(exam.submissionId) || { ...exam, score: null });
}
