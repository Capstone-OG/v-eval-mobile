import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanAlertMessage, filterAlertsByReadState, normalizeParentAlerts, normalizeStudentAlerts } from '../src/utils/alerts.js';

test('read filters tolerate absent/malformed notification data and preserve valid read states', () => {
  const read = { id: 'read', isRead: true };
  const unread = { id: 'unread', isRead: false };
  assert.deepEqual(filterAlertsByReadState(null, 'READ'), []);
  assert.deepEqual(filterAlertsByReadState({}, 'UNREAD'), []);
  assert.deepEqual(filterAlertsByReadState([null, undefined, 'bad', read, unread], 'READ'), [read]);
  assert.deepEqual(filterAlertsByReadState([null, read, unread], 'UNREAD'), [unread]);
  assert.deepEqual(filterAlertsByReadState([read, unread]), [read, unread]);
});

test('cleanAlertMessage strips internal technical markers for readable mobile copy', () => {
  const raw = 'Cần ôn tập SM-2 (BR-04 Mức Vàng) kỹ năng Đọc hiểu (P(Lt) = 0.42) theo Toa thuốc ROI #1.';
  const cleaned = cleanAlertMessage(raw);
  assert.doesNotMatch(cleaned, /BR-04|SM-2|P\(Lt\)|ROI #1|Toa thuốc/);
  assert.match(cleaned, /ôn tập định kỳ/);
  assert.match(cleaned, /danh sách bài tập/);
});

test('normalizeStudentAlerts sorts unread first, newest descending and marks server persistence', () => {
  const list = normalizeStudentAlerts(
    [
      {
        alertId: 'a-read',
        alertType: 'GREEN',
        message: 'Tiến bộ tốt',
        isRead: true,
        createdAt: '2026-12-01T10:00:00Z'
      },
      {
        alertId: 'a-unread-old',
        alertType: 'YELLOW',
        message: 'Cần ôn bài SM-2',
        isRead: false,
        createdAt: '2026-11-29T10:00:00Z'
      },
      {
        alertId: 'a-unread-new',
        alertType: 'RED',
        message: 'Nguy cơ tụt điểm (BR-04)',
        isRead: false,
        createdAt: '2026-12-01T08:00:00Z',
        resolutionNotes: 'GV đã hẹn lịch phụ đạo'
      }
    ],
    'student-1'
  );

  assert.deepEqual(
    list.map((a) => a.id),
    ['a-unread-new', 'a-unread-old', 'a-read']
  );
  assert.equal(list[0].persistsToServer, true);
  assert.equal(list[0].resolutionNotes, 'GV đã hẹn lịch phụ đạo');
  assert.equal(list[1].message, 'Cần ôn bài ôn tập định kỳ');
});

test('normalizeParentAlerts maps child AI alerts with local read state and type normalization', () => {
  const children = [
    {
      studentId: 'stu-1',
      studentName: 'Nguyễn Minh An',
      assignedTeacherName: 'Thầy Hoàng',
      aiParentAlerts: [
        { type: 'WARNING', title: 'Giảm tần suất luyện tập', description: 'Tuần này con học 2 giờ.' },
        { type: 'POSITIVE', title: 'Hoàn thành xuất sắc', description: 'Đạt mục tiêu tuần.' }
      ]
    }
  ];
  const readKey = 'parent:stu-1:1:Hoàn thành xuất sắc';
  const list = normalizeParentAlerts(children, { [readKey]: true });

  assert.equal(list.length, 2);
  assert.equal(list[0].alertType, 'YELLOW');
  assert.equal(list[0].isRead, false);
  assert.equal(list[0].persistsToServer, false);
  assert.equal(list[1].alertType, 'GREEN');
  assert.equal(list[1].isRead, true);
  assert.equal(list[1].studentName, 'Nguyễn Minh An');
});
