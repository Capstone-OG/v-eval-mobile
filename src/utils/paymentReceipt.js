import { number } from './format.js';

export function getPaymentStatusMeta(status) {
  const value = String(status || '').trim().toUpperCase();
  if (['SUCCESS', 'PAID'].includes(value)) {
    return { label: 'Đã thanh toán', title: 'Thanh toán thành công', success: true, icon: 'checkmark-circle-outline', bg: '#ECFDF5', border: '#A7F3D0', color: '#047857' };
  }
  if (['PENDING', 'PROCESSING'].includes(value)) {
    return { label: 'Đang xử lý', title: 'Chờ xác nhận thanh toán', success: false, icon: 'time-outline', bg: '#FFFBEB', border: '#FDE68A', color: '#B45309' };
  }
  if (['FAILED', 'FAILURE', 'CANCELLED', 'CANCELED', 'EXPIRED'].includes(value)) {
    const label = value === 'EXPIRED' ? 'Đã hết hạn' : ['CANCELLED', 'CANCELED'].includes(value) ? 'Đã hủy' : 'Thất bại';
    return { label, title: label, success: false, icon: 'close-circle-outline', bg: '#FFF1F2', border: '#FECDD3', color: '#BE123C' };
  }
  return { label: value || 'Chưa rõ', title: 'Chưa xác nhận thanh toán', success: false, icon: 'help-circle-outline', bg: '#F1F5F9', border: '#CBD5E1', color: '#475569' };
}

function timestamp(value) {
  const parsed = value ? new Date(value) : null;
  return parsed && Number.isFinite(parsed.getTime()) ? parsed.toLocaleString('vi-VN') : 'Chưa cập nhật';
}

export function buildPaymentReceipt(payment, studentName) {
  const status = getPaymentStatusMeta(payment.status);
  const rows = [
    { label: 'Mã đơn', value: payment.orderCode != null ? `#${payment.orderCode}` : payment.paymentId ? `#${payment.paymentId.slice(0, 8)}` : 'Chưa có thông tin' },
    { label: 'Học viên', value: studentName || 'Chưa có thông tin' },
    { label: 'Đơn vị nhận', value: 'Hệ thống Giáo dục V-Eval' },
    { label: 'Hình thức', value: payment.counterAccountBankName || (/payos/i.test(payment.method || '') ? 'Chuyển khoản ngân hàng (QR)' : payment.method) || 'Chưa có thông tin' }
  ];
  if (payment.counterAccountName) rows.push({ label: 'Người nộp', value: payment.counterAccountName });
  if (payment.counterAccountNumber) rows.push({ label: 'Số tài khoản', value: payment.counterAccountNumber });
  if (payment.transactionRef) rows.push({ label: 'Mã giao dịch', value: payment.transactionRef });
  rows.push({ label: payment.paidAt ? 'Thời gian thanh toán' : 'Thời gian tạo', value: timestamp(payment.paidAt || payment.createdAt) });
  const hasAmount = payment.amount !== null && payment.amount !== undefined && payment.amount !== '' && Number.isFinite(Number(payment.amount));
  return {
    title: status.success ? 'Biên lai học phí' : 'Chi tiết giao dịch',
    courseName: payment.courseName || 'Gói học V-Eval',
    status,
    rows,
    amountLabel: status.success ? 'Số tiền đã nộp' : 'Số tiền',
    amount: hasAmount ? number(payment.amount, ' đ') : 'Chưa có thông tin'
  };
}
