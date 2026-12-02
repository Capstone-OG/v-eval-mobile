export function createCompanion(client) {
  const id = (value) => encodeURIComponent(value);
  return {
    changePassword: ({ currentPassword, newPassword, confirmPassword }) => client.request('/api/v1/users/me/change-password', {
      method: 'POST', body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    }),
    profile: () => client.request('/api/v1/users/me'),
    studentProfile: () => client.request('/api/v1/students/me/profile'),
    updateStudentProfile: ({ schoolName, targetScore, examDate, studyHoursDay }) => client.request('/api/v1/students/me/profile', {
      method: 'PUT', body: JSON.stringify({ schoolName, targetScore, examDate, studyHoursDay }),
    }),
    dashboard: (studentId) => client.request(`/api/practice/analytics/student/${id(studentId)}/dashboard`),
    scores: (studentId) => client.request(`/api/practice/diagnostic-submissions/student/${id(studentId)}`),
    result: (submissionId, diagnostic = false) => client.request(`/api/practice/${diagnostic ? 'diagnostic-submissions' : 'mock-exams'}/${id(submissionId)}`),
    children: (parentId) => client.request(`/api/practice/analytics/parent/${id(parentId)}/children`),
    connectChild: (codeOrLink) => client.request('/api/v1/users/parent-link/connect', { method: 'POST', body: JSON.stringify({ codeOrLink }) }),
    requestChildLink: (studentIdentifier) => client.request('/api/v1/users/parent-link/request', { method: 'POST', body: JSON.stringify({ studentIdentifier }) }),
    tuition: (studentId) => client.request(`/api/practice/payments/status-by-student/${id(studentId)}`),
    timetable: (studentId, from, to) => client.request(`/api/practice/schedules/students/${id(studentId)}/timetable?fromDate=${id(from)}&toDate=${id(to)}`),
    forecast: (studentId) => client.request(`/api/practice/predictions/my-forecast?studentId=${id(studentId)}`),
    alerts: (studentId) => client.request(`/api/practice/early-warnings/my-alerts?studentId=${id(studentId)}`),
    markRead: (alertId, studentId) => client.request(`/api/practice/early-warnings/${id(alertId)}/read?studentId=${id(studentId)}`, { method: 'PATCH' }),
  };
}
