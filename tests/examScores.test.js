import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupExamHistory, enrichRecentExams } from '../src/utils/examScores.js';

test('10/30 diagnostic converted to 400 is counted once as diagnostic, not mock', () => {
  const diagnostic = { submissionId: 'd', examType: 'DIAGNOSTIC', totalCorrect: 10, totalQuestions: 30, totalScore: 10 };
  const recent = [{ submissionId: 'd', score: 400, examTitle: 'Diagnostic' }];
  const grouped = groupExamHistory([diagnostic, diagnostic], recent);
  assert.equal(grouped.diagnostic.length, 1);
  assert.equal(grouped.mock.length, 0);
  assert.equal(grouped.diagnostic[0].totalCorrect, 10);
  assert.equal(grouped.diagnostic[0].score, null);
  assert.equal(enrichRecentExams(recent, [diagnostic])[0].examType, 'DIAGNOSTIC');
});

test('diagnostic zero counts stay zero and missing counts are not converted to invented scores', () => {
  const history = [{ submissionId: 'zero', examType: 'DIAGNOSTIC', totalCorrect: 0, totalQuestions: 116 }, { submissionId: 'missing', examType: 'DIAGNOSTIC' }];
  const records = groupExamHistory(history).diagnostic;
  assert.equal(records[0].totalCorrect, 0);
  assert.equal(records[1].totalCorrect, undefined);
  assert.ok(records.every(exam => exam.score === null));
  assert.equal(enrichRecentExams([{ submissionId: 'unknown', score: 400 }], [])[0].score, null);
});

test('explicit exam type overrides title and question-count heuristics', () => {
  const grouped = groupExamHistory([
    { submissionId: 'd116', examType: 'DIAGNOSTIC', totalQuestions: 116, totalCorrect: 0 },
    { submissionId: 'm30', examType: 'MOCK_EXAM', totalQuestions: 30, totalScore: 100 },
    { submissionId: 'unknown', totalQuestions: 120 },
  ]);
  assert.deepEqual(grouped.diagnostic.map(x => x.submissionId), ['d116']);
  assert.deepEqual(grouped.mock.map(x => x.submissionId), ['m30']);
});

test('mock display keeps stored score matching detail instead of dashboard rescaling', () => {
  const history = [{ submissionId: 'm', examType: 'MOCK_EXAM', totalScore: 500, totalCorrect: 50, totalQuestions: 116 }];
  const recent = [{ submissionId: 'm', score: 517, examTitle: 'Mock exam' }];
  assert.equal(groupExamHistory(history, recent).mock[0].score, 500);
  assert.equal(enrichRecentExams(recent, history)[0].score, 500);
});

test('untyped dashboard rows are not silently classified as mock exams', () => {
  assert.deepEqual(groupExamHistory(null, [{ submissionId: 'd', score: 400 }]), { diagnostic: [], mock: [] });
});
