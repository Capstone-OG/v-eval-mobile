import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { createClient } from '../services/client';
import { createCompanion } from '../services/companion';
import { storage } from '../services/storage';
import { useToast } from './ToastContext';

const SessionContext = createContext(null);
export function SessionProvider({ children }) {
  const { showToast } = useToast();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [restoreError, setRestoreError] = useState('');
  // Kept only in memory: the existing resend contract requires the original registration payload.
  const [pendingRegistration, setPendingRegistration] = useState(null);
  const client = useMemo(() => createClient({
    baseUrl: process.env.EXPO_PUBLIC_API_URL || (Platform.OS === 'android' ? 'http://10.0.2.2:5212' : 'http://localhost:5212'),
    storage, onExpired: () => { setUser(null); showToast('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 'error'); },
  }), [showToast]);
  const api = useMemo(() => createCompanion(client), [client]);
  useEffect(() => {
    let live = true;
    client.restore().then((saved) => { if (live) setUser(saved); })
      .catch(() => { if (live) { const message = 'Không đọc được phiên đã lưu. Bạn có thể đăng nhập lại.'; setRestoreError(message); showToast(message, 'error'); } })
      .finally(() => { if (live) setReady(true); });
    return () => { live = false; };
  }, [client, showToast]);
  const announce = async (action, message) => { const result = await action(); showToast(message); return result; };
  const value = { user, ready, restoreError, api,
    getCampuses: () => client.getCampuses(),
    updateProfile: async (details) => { const next = await client.updateProfile(details); setUser(next); },
    validateEmail: (email) => client.validateEmail(email),
    forgotPassword: (email) => client.forgotPassword(email),
    verifyResetOtp: (email, otpCode) => announce(() => client.verifyResetOtp(email, otpCode), 'Đã xác thực mã OTP.'),
    resetPassword: (details) => announce(() => client.resetPassword(details), 'Đã đặt lại mật khẩu thành công.'),
    pendingRegistrationEmail: pendingRegistration?.email || '',
    register: async (details) => {
      const result = await client.register(details);
      setPendingRegistration({ ...details, email: details.email.trim().toLowerCase() });
      showToast('Đăng ký thành công. Vui lòng xác thực email.');
      return result;
    },
    resendRegistrationOtp: async (email) => {
      if (!pendingRegistration || pendingRegistration.email !== email.trim().toLowerCase()) {
        throw new Error('Vui lòng quay lại đăng ký và nhập lại thông tin để yêu cầu mã mới.');
      }
      return client.register(pendingRegistration);
    },
    verifyAccount: async (email, otpCode) => {
      const result = await client.verifyAccount(email, otpCode);
      setPendingRegistration(null);
      showToast('Đã xác thực tài khoản thành công.');
      return result;
    },
    login: async (email, password, rememberMe = true) => { const next = await client.login(email, password, rememberMe); setUser(next); showToast('Đăng nhập thành công.'); },
    logout: async () => {
      setPendingRegistration(null);
      setUser(null);
      try { await client.logout(); showToast('Đã đăng xuất.'); }
      catch (error) { showToast('Không xóa được phiên trên thiết bị. Vui lòng thử lại.', 'error'); throw error; }
    },
  };
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
export const useSession = () => useContext(SessionContext);
