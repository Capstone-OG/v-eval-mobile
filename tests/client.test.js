import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '../src/services/client.js';
import { createCompanion } from '../src/services/companion.js';
import { scoreRange, weekRange } from '../src/utils/format.js';

const response = (data, status = 200) => ({ ok: status < 400, status, text: async () => JSON.stringify(data) });
const loginData = { accessToken: 'old', refreshToken: 'refresh', user: { userId: 'student-a', fullName: 'An', roles: ['STUDENT'] } };

test('password recovery uses three backend contracts without storing secrets or exposing returned OTP', async () => {
  const calls = [];
  const { client, storage } = setup(async (url, options) => {
    calls.push({ path: new URL(url).pathname, method: options.method, body: JSON.parse(options.body), authorization: options.headers.Authorization });
    if (url.endsWith('/forgot-password')) return response({ email: 'an@example.test', message: 'Check email', otpCode: '123456' });
    return { ok: true, status: 200, headers: { get: () => 'text/plain' }, text: async () => 'Success' };
  });
  assert.deepEqual(await client.forgotPassword(' AN@example.test '), { email: 'an@example.test', message: 'Check email' });
  assert.equal(await client.verifyResetOtp(' AN@example.test ', '123456 '), 'Success');
  assert.equal(await client.resetPassword({ email: ' AN@example.test ', otpCode: '123456 ', newPassword: ' ExactPass1 ', confirmPassword: ' ExactPass1 ' }), 'Success');
  assert.deepEqual(calls, [
    { path: '/api/auth/forgot-password', method: 'POST', body: { email: 'an@example.test' }, authorization: undefined },
    { path: '/api/auth/verify-reset-otp', method: 'POST', body: { email: 'an@example.test', otpCode: '123456' }, authorization: undefined },
    { path: '/api/auth/reset-password', method: 'POST', body: { email: 'an@example.test', otpCode: '123456', newPassword: ' ExactPass1 ', confirmPassword: ' ExactPass1 ' }, authorization: undefined },
  ]);
  assert.equal(await storage.read(), null);
});

test('password recovery propagates inactive accounts, expired OTP and reset failures', async () => {
  const { client, storage } = setup(async (url) => response({ error: { description: url.endsWith('/forgot-password') ? 'Tài khoản chưa kích hoạt' : 'OTP hết hạn' } }, 400));
  await assert.rejects(client.forgotPassword('an@example.test'), /chưa kích hoạt/);
  await assert.rejects(client.verifyResetOtp('an@example.test', '123456'), /OTP hết hạn/);
  await assert.rejects(client.resetPassword({ email: 'an@example.test', otpCode: '123456', newPassword: 'NewPass123', confirmPassword: 'NewPass123' }), /OTP hết hạn/);
  assert.equal(await storage.read(), null);
});
function setup(fetcher) {
  let saved = null;
  const storage = { read: async () => saved, write: async (value) => { saved = value; }, remove: async () => { saved = null; } };
  const client = createClient({ baseUrl: 'https://api.example.test', fetcher, storage });
  return { client, storage };
}

test('registration loads real campuses, checks email and submits campus with normalized phone', async () => {
  const calls = [];
  const { client } = setup(async (url, options = {}) => {
    calls.push({ path: new URL(url).pathname, search: new URL(url).searchParams, options });
    if (url.endsWith('/campuses')) return response([{ campusId: 'campus-a', name: 'Cơ sở A' }]);
    if (url.includes('/validate-email')) return response({ isValid: true, isAvailable: true });
    return response({ email: 'an@example.test', message: 'Check email' });
  });
  assert.deepEqual(await client.getCampuses(), [{ campusId: 'campus-a', name: 'Cơ sở A' }]);
  assert.equal((await client.validateEmail(' AN+tag@example.test ')).isAvailable, true);
  assert.equal(calls[1].search.get('email'), 'an+tag@example.test');
  for (const roleName of ['STUDENT', 'PARENT']) {
    await client.register({ email: ' AN@example.test ', fullName: ' An ', phone: '0912 345-678', password: 'NewPass123', roleName, campusId: 'campus-a', schoolName: ' THPT Minh Khai ', targetScore: '900' });
    assert.deepEqual(JSON.parse(calls.at(-1).options.body), { email: 'an@example.test', fullName: 'An', phone: '0912345678', password: 'NewPass123', roleName,
      ...(roleName === 'STUDENT' ? { campusId: 'campus-a', schoolName: 'THPT Minh Khai', targetScore: 900 } : {}),
    });
  }
});

test('non-remembered login and refresh keep session in memory and preserve activation error code', async () => {
  const { client, storage } = setup(async (url, options) => {
    if (url.endsWith('/login')) return response(loginData);
    if (url.endsWith('/refresh-token')) return response({ accessToken: 'new' });
    return options.headers.Authorization === 'Bearer new' ? response({ ok: true }) : response({}, 401);
  });
  await client.login('an@example.test', 'NewPass123', false);
  assert.equal(await storage.read(), null);
  assert.deepEqual(await client.request('/dashboard'), { ok: true });
  assert.equal(await storage.read(), null);
  const inactive = setup(async () => response({ error: { code: 'Auth.AccountNotActivated', description: 'Chưa kích hoạt' } }, 403));
  await assert.rejects(inactive.client.login('an@example.test', 'NewPass123'), (error) => error.code === 'Auth.AccountNotActivated' && error.status === 403);
});
test('login normalizes email, keeps password and rejects unsupported roles', async () => {
  const { client } = setup(async (_, options) => {
    assert.deepEqual(JSON.parse(options.body), { email: 'an@example.test', password: ' Exact password ' });
    return response(loginData);
  });
  assert.equal((await client.login(' AN@example.test ', ' Exact password ')).role, 'student');
  const unsupported = setup(async () => response({ ...loginData, user: { ...loginData.user, roles: ['ADMINISTRATOR'] } }));
  await assert.rejects(unsupported.client.login('a', 'b'), /học sinh và phụ huynh/);
  assert.equal(await unsupported.storage.read(), null);
});
test('concurrent expired requests use one refresh then retry with new bearer', async () => {
  let refreshes = 0;
  const { client } = setup(async (url, options) => {
    if (url.endsWith('/login')) return response(loginData);
    if (url.endsWith('/refresh-token')) { assert.equal(new URL(url).pathname, '/api/auth/refresh-token'); refreshes++; await new Promise((resolve) => setTimeout(resolve, 5)); return response({ accessToken: 'new' }); }
    return options.headers.Authorization === 'Bearer new' ? response({ ok: true }) : response({ message: 'Expired' }, 401);
  });
  await client.login('a', 'b');
  const results = await Promise.all([client.request('/dashboard'), client.request('/schedule')]);
  assert.equal(refreshes, 1); assert.deepEqual(results, [{ ok: true }, { ok: true }]);
});
test('logout invalidates in-flight data and removes persisted credentials', async () => {
  let release;
  const { client, storage } = setup(async (url) => url.endsWith('/login') ? response(loginData) : url.endsWith('/logout') ? response(null) : new Promise((resolve) => { release = resolve; }));
  await client.login('a', 'b');
  const pending = client.request('/dashboard');
  await client.logout(); release(response({ studentId: 'student-a' }));
  await assert.rejects(pending, /Phiên đăng nhập đã thay đổi/);
  assert.equal(await storage.read(), null);
});
test('refresh network failure preserves credentials for retry', async () => {
  const { client, storage } = setup(async (url) => {
    if (url.endsWith('/login')) return response(loginData);
    if (url.endsWith('/refresh-token')) throw new Error('offline');
    return response({}, 401);
  });
  await client.login('a', 'b'); await assert.rejects(client.request('/dashboard'), /Không kết nối/);
  assert.equal((await storage.read()).refreshToken, 'refresh');
});
test('API adapters use existing routes and never spoof X-User-Id', async () => {
  const calls = []; const api = createCompanion({ request: async (...args) => { calls.push(args); } });
  await api.timetable('a/b', '2026-11-23', '2026-11-29'); await api.markRead('alert', 'student');
  assert.match(calls[0][0], /students\/a%2Fb\/timetable\?fromDate=2026-11-23&toDate=2026-11-29/);
  assert.deepEqual(calls[1], ['/api/practice/early-warnings/alert/read?studentId=student', { method: 'PATCH' }]);
});
test('forecast uses server intervals only and week ranges use local Monday', () => {
  assert.equal(scoreRange({ predictedScore: 800, sem: 12 }), 'Chưa đủ dữ liệu');
  assert.equal(scoreRange({ scoreRange: { min: 900, max: 800 } }), 'Chưa đủ dữ liệu');
  assert.equal(scoreRange({ scoreRange: { min: 700, max: 800 } }), '700 – 800');
  assert.deepEqual(weekRange(0, new Date(2026, 10, 29, 12)), { from: '2026-11-23', to: '2026-11-29' });
});

test('registration sends backend contract, filters returned OTP and does not create a session', async () => {
  const { client, storage } = setup(async (url, options) => {
    assert.equal(new URL(url).pathname, '/api/auth/register');
    assert.deepEqual(JSON.parse(options.body), { email: 'an@example.test', password: 'ExactPass1 ', fullName: 'An', phone: '0912345678', roleName: 'PARENT' });
    return response({ email: 'an@example.test', message: 'Check email', otpCode: '123456' });
  });
  assert.deepEqual(await client.register({ email: ' AN@example.test ', password: 'ExactPass1 ', fullName: ' An ', phone: '0912345678 ', roleName: 'PARENT' }), { email: 'an@example.test', message: 'Check email' });
  assert.equal(await storage.read(), null);
  await assert.rejects(client.register({ roleName: 'ADMINISTRATOR' }), /học sinh hoặc phụ huynh/);
});

test('verification accepts ASP.NET text response and preserves backend validation errors', async () => {
  const { client, storage } = setup(async (url, options) => {
    assert.equal(new URL(url).pathname, '/api/auth/verify-account');
    assert.deepEqual(JSON.parse(options.body), { email: 'an@example.test', otpCode: '123456' });
    return { ok: true, status: 200, headers: { get: () => 'text/plain; charset=utf-8' }, text: async () => 'Account activated' };
  });
  assert.equal(await client.verifyAccount(' AN@example.test ', '123456 '), 'Account activated');
  assert.equal(await storage.read(), null);
  const invalid = setup(async () => response({ errors: [{ description: 'Email không hợp lệ' }, { description: 'Mật khẩu quá ngắn' }] }, 400));
  await assert.rejects(invalid.client.verifyAccount('an@example.test', '123456'), /Email không hợp lệ\nMật khẩu quá ngắn/);
  const expired = setup(async () => response({ error: { description: 'OTP hết hạn' } }, 400));
  await assert.rejects(expired.client.verifyAccount('an@example.test', '123456'), /OTP hết hạn/);
});

test('account profile reads authenticated Identity endpoints without writing profile data', async () => {
  const calls = [];
  const { client } = setup(async (url, options) => {
    if (url.endsWith('/api/auth/login')) return response(loginData);
    calls.push({ path: new URL(url).pathname, method: options.method || 'GET', token: options.headers.Authorization });
    return response(url.endsWith('/users/me') ? { userId: 'student-a', fullName: 'An', phone: '0912345678' } : { schoolName: 'THPT A', targetScore: 0 });
  });
  await client.login('an@example.test', 'test-password');
  const api = createCompanion(client);
  assert.equal((await api.profile()).phone, '0912345678');
  assert.equal((await api.studentProfile()).targetScore, 0);
  assert.deepEqual(calls, [
    { path: '/api/v1/users/me', method: 'GET', token: 'Bearer old' },
    { path: '/api/v1/students/me/profile', method: 'GET', token: 'Bearer old' },
  ]);
});

test('profile update normalizes allowed fields and persists returned name without losing session or campus', async () => {
  const calls = [];
  const { client, storage } = setup(async (url, options) => {
    if (url.endsWith('/login')) return response(loginData);
    calls.push({ path: new URL(url).pathname, method: options.method, token: options.headers.Authorization, body: JSON.parse(options.body) });
    return response({ fullName: 'New Name', phone: '0912345678' });
  });
  await client.login('an@example.test', 'test-password');
  const user = await client.updateProfile({ fullName: ' New Name ', phone: '0912 345-678', email: 'ignored@example.test' });
  assert.equal(user.fullName, 'New Name');
  assert.equal(user.id, 'student-a');
  assert.equal((await storage.read()).accessToken, 'old');
  assert.equal((await storage.read()).user.phone, '0912345678');
  assert.deepEqual(calls, [{ path: '/api/v1/users/me/profile', method: 'PUT', token: 'Bearer old', body: { fullName: 'New Name', phone: '0912345678' } }]);
});

test('failed personal update preserves user and student update sends no account or campus fields', async () => {
  const calls = [];
  const { client, storage } = setup(async (url, options) => {
    if (url.endsWith('/login')) return response(loginData);
    if (url.endsWith('/users/me/profile')) return response({ message: 'Invalid phone' }, 400);
    calls.push(JSON.parse(options.body));
    return response({ targetScore: 0 });
  });
  await client.login('an@example.test', 'test-password');
  await assert.rejects(client.updateProfile({ fullName: 'New', phone: 'bad' }), /Invalid phone/);
  assert.equal((await storage.read()).user.fullName, 'An');
  await createCompanion(client).updateStudentProfile({ schoolName: 'THPT A', targetScore: 0, examDate: null, studyHoursDay: 0.1, campusId: 'ignored', email: 'ignored' });
  assert.deepEqual(calls, [{ schoolName: 'THPT A', targetScore: 0, examDate: null, studyHoursDay: 0.1 }]);
});

test('mobile security only exposes existing password API and sends allowed fields', async () => {
  const calls = [];
  const api = createCompanion({ request: async (path, options) => { calls.push({ path, ...options, body: JSON.parse(options.body) }); return 'OK'; } });
  assert.equal(api.changeEmail, undefined);
  await api.changePassword({ currentPassword: ' Current123 ', newPassword: 'NewPass123', confirmPassword: 'NewPass123', email: 'ignored' });
  assert.deepEqual(calls, [{ path: '/api/v1/users/me/change-password', method: 'POST', body: { currentPassword: ' Current123 ', newPassword: 'NewPass123', confirmPassword: 'NewPass123' } }]);
});

test('result summaries use encoded submission IDs and only read existing result APIs', async () => {
  const calls = [];
  const api = createCompanion({ request: async (path, options) => { calls.push({ path, options }); return { totalScore: 0 }; } });
  assert.equal((await api.result('mock/id')).totalScore, 0);
  await api.result('diagnostic/id', true);
  assert.deepEqual(calls, [
    { path: '/api/practice/mock-exams/mock%2Fid', options: undefined },
    { path: '/api/practice/diagnostic-submissions/diagnostic%2Fid', options: undefined },
  ]);
  assert.equal(api.roadmap, undefined);
});
