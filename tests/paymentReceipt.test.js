import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPaymentReceipt, getPaymentStatusMeta } from '../src/utils/paymentReceipt.js';

test('receipt displays the selected API transaction and child without fabricating optional fields', () => {
  const receipt = buildPaymentReceipt({
    paymentId: '12345678-1111-2222-3333-444444444444', orderCode: 2026112042,
    status: 'SUCCESS', amount: 4800000, courseName: 'Khóa học A',
    counterAccountBankName: 'Bank A', counterAccountName: 'Parent A',
    transactionRef: 'VEVAL2026112042', paidAt: '2026-10-21T07:25:10Z'
  }, 'Child A');
  const rows = Object.fromEntries(receipt.rows.map(({ label, value }) => [label, value]));
  assert.equal(receipt.status.success, true);
  assert.equal(receipt.courseName, 'Khóa học A');
  assert.equal(rows['Mã đơn'], '#2026112042');
  assert.equal(rows['Học viên'], 'Child A');
  assert.equal(rows['Hình thức'], 'Bank A');
  assert.equal(rows['Người nộp'], 'Parent A');
  assert.equal(rows['Mã giao dịch'], 'VEVAL2026112042');
  assert.equal(receipt.amount, '4.800.000 đ');
});

test('pending or failed transactions never appear as successful receipts', () => {
  for (const status of ['PENDING', 'FAILED', 'CANCELLED', 'EXPIRED', 'UNPAID', 'NOT_SUCCESS', '', null]) {
    const receipt = buildPaymentReceipt({ status, amount: 0, createdAt: '2026-10-20T00:00:00Z' }, 'Child B');
    assert.equal(receipt.status.success, false, String(status));
    assert.equal(receipt.title, 'Chi tiết giao dịch');
    assert.equal(receipt.amountLabel, 'Số tiền');
    assert.equal(receipt.amount, '0 đ');
    assert.equal(receipt.rows.some((row) => row.label === 'Thời gian thanh toán'), false);
  }
  assert.equal(getPaymentStatusMeta(' paid ').success, true);
});

test('missing and invalid receipt values remain unavailable instead of becoming paid amounts', () => {
  for (const amount of [null, undefined, '', 'invalid']) {
    const receipt = buildPaymentReceipt({ amount, paymentId: 'abcdefgh-1234', createdAt: 'bad date' }, '');
    assert.equal(receipt.amount, 'Chưa có thông tin');
    assert.equal(receipt.rows.find((row) => row.label === 'Mã đơn').value, '#abcdefgh');
    assert.equal(receipt.rows.find((row) => row.label === 'Học viên').value, 'Chưa có thông tin');
    assert.equal(receipt.rows.find((row) => row.label === 'Thời gian tạo').value, 'Chưa cập nhật');
    assert.equal(receipt.rows.some((row) => row.label === 'Mã giao dịch' || row.label === 'Người nộp'), false);
  }
});

test('receipt values are rebuilt from the selected child and payment, without sharing prior details', () => {
  const first = buildPaymentReceipt({ status: 'SUCCESS', amount: 100, transactionRef: 'first-only' }, 'Child A');
  const second = buildPaymentReceipt({ status: 'PENDING', amount: 200, method: 'PayOS' }, 'Child B');
  assert.equal(first.rows.find((row) => row.label === 'Học viên').value, 'Child A');
  assert.equal(second.rows.find((row) => row.label === 'Học viên').value, 'Child B');
  assert.equal(second.rows.some((row) => row.value === 'first-only'), false);
  assert.equal(second.rows.find((row) => row.label === 'Hình thức').value, 'Chuyển khoản ngân hàng (QR)');
});
