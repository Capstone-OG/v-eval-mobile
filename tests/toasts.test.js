import test from 'node:test';
import assert from 'node:assert/strict';
import { toastQueue } from '../src/utils/toasts.js';

const show = (id, message, type = 'success') => ({ type: 'show', toast: { id, message, type } });

test('password-change and logout feedback remain queued in order; errors are not replaced', () => {
  let state = toastQueue([], show(1, 'Đã đổi mật khẩu.'));
  state = toastQueue(state, show(2, 'Đã đăng xuất.'));
  state = toastQueue(state, show(3, 'Không tải được dữ liệu.', 'error'));
  assert.deepEqual(state.map((item) => item.id), [1, 2, 3]);
  state = toastQueue(state, { type: 'dismiss', id: 1 });
  assert.equal(state[0].message, 'Đã đăng xuất.');
  // An old timer cannot dismiss the next notification.
  assert.deepEqual(toastQueue(state, { type: 'dismiss', id: 1 }), state);
});

test('concurrent identical API failures deduplicate; a repeated failure after dismissal appears again', () => {
  let state = toastQueue([], show(1, ' Lỗi mạng ', 'error'));
  state = toastQueue(state, show(2, 'Lỗi mạng', 'error'));
  assert.equal(state.length, 1);
  state = toastQueue(state, { type: 'dismiss', id: 1 });
  state = toastQueue(state, show(3, 'Lỗi mạng', 'error'));
  assert.equal(state[0].id, 3);
  assert.deepEqual(toastQueue(state, show(4, '  ')), state);
});

test('a burst stays bounded without evicting the visible toast and retains the latest failure', () => {
  let state = [];
  for (let id = 1; id <= 12; id++) state = toastQueue(state, show(id, `Lỗi ${id}`, 'error'));
  assert.equal(state.length, 5);
  assert.equal(state[0].id, 1);
  assert.equal(state.at(-1).id, 12);
});
