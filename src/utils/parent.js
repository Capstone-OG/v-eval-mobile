export function readinessInfo(readiness) {
  const tiers = {
    READY: { label: 'Chuẩn bị vững vàng', variant: 'green' },
    ACCELERATING: { label: 'Tiệm cận ngưỡng an toàn', variant: 'blue' },
    PREPARING: { label: 'Đang tích lũy kiến thức', variant: 'neutral' },
    NOT_READY: { label: 'Cần gia đình động viên', variant: 'red' },
    NEAR_READY: { label: 'Gần sẵn sàng', variant: 'blue' },
    AT_RISK: { label: 'Cần hỗ trợ', variant: 'red' },
  };
  return tiers[readiness?.readinessTier] || { label: 'Chưa đủ dữ liệu', variant: 'neutral' };
}

export function assertChildResult(result, studentId) {
  if (!studentId || result?.studentId !== studentId) throw new Error('Không thể xem kết quả của bài làm này.');
  return result;
}

export function linkedChildById(children, childId) {
  return (Array.isArray(children) ? children : []).find((child) => child.studentId === childId) || null;
}
