export class ApiError extends Error {
  constructor(message, status = 0, code = '') { super(message); this.status = status; this.code = code; }
}

export function createClient({ baseUrl, storage, fetcher = fetch, onExpired = () => {} }) {
  let session = null;
  let generation = 0;
  let refreshing = null;
  const url = (path) => `${baseUrl.replace(/\/$/, '')}${path}`;
  async function send(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetcher(url(path), { ...options, signal: controller.signal });
      const body = await response.text();
      let data;
      try { data = body ? JSON.parse(body) : null; } catch {
        // ASP.NET Ok(string) can return text/plain for account verification/logout.
        if (response.ok && response.headers?.get('content-type')?.includes('text/plain')) data = body;
        else throw new ApiError('Máy chủ trả về dữ liệu không hợp lệ.', response.status);
      }
      if (!response.ok) throw new ApiError(data?.error?.description || data?.errors?.map((error) => error.description).filter(Boolean).join('\n') || data?.message || data?.detail || `Yêu cầu thất bại (${response.status}).`, response.status, data?.error?.code);
      return data;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(error.name === 'AbortError' ? 'Kết nối quá thời gian. Vui lòng thử lại.' : 'Không kết nối được máy chủ. Kiểm tra mạng và địa chỉ API.');
    } finally { clearTimeout(timer); }
  }
  async function clear() {
    generation += 1;
    session = null;
    await storage.remove();
  }
  async function refresh() {
    if (refreshing) return refreshing;
    const before = generation;
    const old = session;
    refreshing = (async () => {
      if (!old?.refreshToken) throw new ApiError('Phiên đăng nhập đã hết hạn.', 401);
      const data = await send('/api/auth/refresh-token', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: old.accessToken, refreshToken: old.refreshToken }),
      });
      if (generation !== before) throw new ApiError('Phiên đăng nhập đã thay đổi.', 401);
      if (!data?.accessToken) throw new ApiError('Phiên đăng nhập không hợp lệ.', 401);
      session = { ...old, accessToken: data.accessToken, refreshToken: data.refreshToken || old.refreshToken };
      if (session.rememberMe !== false) await storage.write(session);
    })();
    try { await refreshing; }
    catch (error) {
      // A temporary network error must not discard a valid refresh token.
      if (generation === before && (error.status === 401 || error.status === 403)) { await clear(); onExpired(); }
      throw error;
    } finally { refreshing = null; }
  }
  async function request(path, options = {}) {
    const before = generation;
    const attempt = () => send(path, { ...options, headers: {
      'Content-Type': 'application/json', ...options.headers,
      ...(session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {}),
    } });
    try {
      let data;
      try { data = await attempt(); }
      catch (error) {
        if (error.status !== 401 || !session) throw error;
        await refresh();
        data = await attempt();
      }
      if (before !== generation) throw new ApiError('Phiên đăng nhập đã thay đổi.', 401);
      return data;
    } catch (error) {
      if (before === generation && error.status === 401 && session) { await clear(); onExpired(); }
      throw error;
    }
  }
  return {
    request,
    async updateProfile({ fullName, phone }) {
      const before = generation;
      const data = await request('/api/v1/users/me/profile', {
        method: 'PUT', body: JSON.stringify({ fullName: fullName.trim(), phone: phone.trim().replace(/[\s.-]/g, '') }),
      });
      if (!session || before !== generation) throw new ApiError('Phiên đăng nhập đã thay đổi.', 401);
      session = { ...session, user: { ...session.user, fullName: data.fullName, phone: data.phone } };
      if (session.rememberMe !== false) {
        try { await storage.write(session); }
        catch { /* The server update succeeded; keep the current in-memory profile. */ }
      }
      if (!session || before !== generation) throw new ApiError('Phiên đăng nhập đã thay đổi.', 401);
      return session.user;
    },
    async getCampuses() {
      const data = await send('/api/v1/campuses');
      return Array.isArray(data) ? data : (data?.items || data?.data || []);
    },
    validateEmail(email) {
      return send(`/api/auth/validate-email?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    },
    async forgotPassword(email) {
      const data = await send('/api/auth/forgot-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      return { email: data.email, message: data.message };
    },
    verifyResetOtp(email, otpCode) {
      return send('/api/auth/verify-reset-otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otpCode: otpCode.trim() }),
      });
    },
    resetPassword({ email, otpCode, newPassword, confirmPassword }) {
      return send('/api/auth/reset-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otpCode: otpCode.trim(), newPassword, confirmPassword }),
      });
    },
    async register({ email, password, fullName, phone, roleName, campusId, schoolName, targetScore }) {
      if (!['STUDENT', 'PARENT'].includes(roleName)) throw new ApiError('Chỉ hỗ trợ đăng ký học sinh hoặc phụ huynh.');
      const data = await send('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password, fullName: fullName.trim(), phone: phone.trim().replace(/[\s.-]/g, ''), roleName,
          ...(roleName === 'STUDENT' ? {
            ...(campusId ? { campusId } : {}),
            ...(schoolName != null ? { schoolName: schoolName.trim() } : {}),
            ...(targetScore != null ? { targetScore: Number(targetScore) } : {}),
          } : {}),
        }),
      });
      // OTP must come from the user's email, even if a development backend returns it.
      return { email: data.email, message: data.message };
    },
    verifyAccount(email, otpCode) {
      return send('/api/auth/verify-account', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otpCode: otpCode.trim() }),
      });
    },
    async restore() {
      session = await storage.read();
      if (!session?.accessToken || !session?.user?.id) { await clear(); return null; }
      return session.user;
    },
    async login(email, password, rememberMe = true) {
      const before = ++generation;
      const data = await send('/api/auth/login', { method: 'POST',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim().toLowerCase(), password }) });
      const raw = data?.user || data;
      const roles = (raw?.roles || data?.roles || []).map((role) => String(role).toUpperCase());
      const role = roles.includes('STUDENT') ? 'student' : roles.includes('PARENT') ? 'parent' : null;
      const id = raw?.userId || raw?.id;
      if (!data?.accessToken || !id || !role) throw new ApiError('Ứng dụng dành cho tài khoản học sinh và phụ huynh.');
      if (before !== generation) throw new ApiError('Phiên đăng nhập đã thay đổi.');
      const user = { id, role, fullName: raw.fullName || email, email: raw.email || email, phone: raw.phone || '', campusId: raw.campusId || null, campusName: raw.campusName || null };
      session = { accessToken: data.accessToken, refreshToken: data.refreshToken, user, rememberMe };
      try { if (rememberMe) await storage.write(session); else await storage.remove(); } catch { session = null; throw new ApiError('Không lưu được phiên đăng nhập an toàn. Vui lòng thử lại.'); }
      return user;
    },
    async logout() {
      const old = session;
      await clear();
      if (old?.refreshToken) {
        try { await send('/api/auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${old.accessToken}` }, body: JSON.stringify({ refreshToken: old.refreshToken }) }); } catch { /* Local sign-out always completes. */ }
      }
    },
  };
}
