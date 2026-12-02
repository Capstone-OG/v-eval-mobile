export function filterAlertsByReadState(value, filter = 'ALL') {
  const alerts = Array.isArray(value) ? value.filter(item => item && typeof item === 'object') : [];
  if (filter === 'UNREAD') return alerts.filter(item => !item.isRead);
  if (filter === 'READ') return alerts.filter(item => item.isRead);
  return alerts;
}

export const ALERT_TYPE_META = {
  RED: {
    label: 'Cần hỗ trợ sớm',
    variant: 'red',
    icon: 'alert-circle',
    borderColor: '#FCA5A5',
    accentColor: '#DC2626',
    accentBg: '#FEF2F2'
  },
  YELLOW: {
    label: 'Cần chú ý',
    variant: 'amber',
    icon: 'warning',
    borderColor: '#FCD34D',
    accentColor: '#D97706',
    accentBg: '#FFFBEB'
  },
  GREEN: {
    label: 'Đang tiến bộ',
    variant: 'green',
    icon: 'checkmark-circle',
    borderColor: '#6EE7B7',
    accentColor: '#059669',
    accentBg: '#ECFDF5'
  },
  UNREALISTIC_GOAL: {
    label: 'Xem lại mục tiêu',
    variant: 'purple',
    icon: 'trending-up',
    borderColor: '#C4B5FD',
    accentColor: '#7C3AED',
    accentBg: '#F5F3FF'
  }
};

export function normalizeAlertType(rawType) {
  const normalized = String(rawType || '').trim().toUpperCase();
  if (normalized === 'RED' || normalized === 'CRITICAL' || normalized === 'DANGER' || normalized === 'HIGH') {
    return 'RED';
  }
  if (normalized === 'YELLOW' || normalized === 'WARNING' || normalized === 'MEDIUM' || normalized === 'WARN') {
    return 'YELLOW';
  }
  if (normalized === 'GREEN' || normalized === 'POSITIVE' || normalized === 'SUCCESS' || normalized === 'GOOD') {
    return 'GREEN';
  }
  if (normalized === 'UNREALISTIC_GOAL' || normalized === 'GOAL') {
    return 'UNREALISTIC_GOAL';
  }
  return normalized || 'INFO';
}

export function getAlertTypeMeta(rawType) {
  const key = normalizeAlertType(rawType);
  return (
    ALERT_TYPE_META[key] || {
      label: 'Thông báo học tập',
      variant: 'blue',
      icon: 'notifications',
      borderColor: '#BFDBFE',
      accentColor: '#2563EB',
      accentBg: '#EFF6FF'
    }
  );
}

export function cleanAlertMessage(msg) {
  if (!msg) return '';
  return String(msg)
    .replace(/\s*\(BR-\d+[^)]*\)/gi, '')
    .replace(/\bSM-2\b/gi, 'ôn tập định kỳ')
    .replace(/\bROI #\d+\b/gi, 'ưu tiên')
    .replace(/\s*\(P\(Lt\)\s*=\s*[\d.]+\)/gi, '')
    .replace(/P\(Lt\)/g, 'mức độ nắm vững')
    .replace(/Toa thuốc/gi, 'danh sách bài tập')
    .trim();
}

export function formatAlertDateTime(value) {
  if (!value) return 'Mới cập nhật';
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime())) return 'Mới cập nhật';
  const datePart = parsed.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  const timePart = parsed.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit'
  });
  return `${datePart} · ${timePart}`;
}

export function sortAlerts(list) {
  return [...list].sort((a, b) => {
    if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
    const timeA = a.createdAt ? Date.parse(a.createdAt) || 0 : 0;
    const timeB = b.createdAt ? Date.parse(b.createdAt) || 0 : 0;
    if (timeB !== timeA) return timeB - timeA;
    return String(a.id).localeCompare(String(b.id));
  });
}

export function normalizeStudentAlerts(rawAlerts = [], fallbackStudentId = null) {
  const mapped = (Array.isArray(rawAlerts) ? rawAlerts : []).map((alert, index) => {
    const alertType = normalizeAlertType(alert.alertType || alert.type);
    const meta = getAlertTypeMeta(alertType);
    const id = String(alert.alertId || alert.key || `student-alert-${index}`);
    return {
      id,
      alertId: alert.alertId || null,
      source: 'student',
      studentId: alert.studentId || fallbackStudentId,
      studentName: alert.studentName || null,
      alertType,
      title: alert.title || meta.label,
      message: cleanAlertMessage(alert.message || alert.description || ''),
      rawMessage: alert.message || alert.description || '',
      createdAt: alert.createdAt || null,
      resolutionNotes: alert.resolutionNotes || null,
      resolvedAt: alert.resolvedAt || null,
      isRead: Boolean(alert.isRead),
      persistsToServer: Boolean(alert.alertId)
    };
  });
  return sortAlerts(mapped);
}

export function normalizeParentAlerts(children = [], localReadMap = {}) {
  const mapped = (Array.isArray(children) ? children : []).flatMap((child) =>
    (child.aiParentAlerts || []).map((alert, index) => {
      const alertType = normalizeAlertType(alert.alertType || alert.type);
      const meta = getAlertTypeMeta(alertType);
      const title = alert.title || meta.label;
      const id = `parent:${child.studentId || 'child'}:${index}:${title}`;
      return {
        id,
        alertId: alert.alertId || null,
        source: 'parent',
        studentId: child.studentId || null,
        studentName: child.studentName || 'Học sinh',
        assignedTeacherName: child.assignedTeacherName || null,
        alertType,
        title,
        message: cleanAlertMessage(alert.description || alert.message || ''),
        rawMessage: alert.description || alert.message || '',
        createdAt: alert.createdAt || null,
        resolutionNotes: alert.resolutionNotes || null,
        resolvedAt: alert.resolvedAt || null,
        isRead: Boolean(alert.isRead || localReadMap[id]),
        persistsToServer: false
      };
    })
  );
  return sortAlerts(mapped);
}
