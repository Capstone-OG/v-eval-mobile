import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { createClient } from '../services/client';
import { createCompanion } from '../services/companion';
import { storage } from '../services/storage';

const SessionContext = createContext(null);
export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [restoreError, setRestoreError] = useState('');
  const client = useMemo(() => createClient({
    baseUrl: process.env.EXPO_PUBLIC_API_URL || (Platform.OS === 'android' ? 'http://10.0.2.2:5212' : 'http://localhost:5212'),
    storage, onExpired: () => setUser(null),
  }), []);
  const api = useMemo(() => createCompanion(client), [client]);
  useEffect(() => {
    let live = true;
    client.restore().then((saved) => { if (live) setUser(saved); })
      .catch(() => { if (live) setRestoreError('Không đọc được phiên đã lưu. Bạn có thể đăng nhập lại.'); })
      .finally(() => { if (live) setReady(true); });
    return () => { live = false; };
  }, [client]);
  const value = { user, ready, restoreError, api,
    getCampuses: () => client.getCampuses(),
    updateProfile: async (details) => { const next = await client.updateProfile(details); setUser(next); },
    validateEmail: (email) => client.validateEmail(email),
    forgotPassword: (email) => client.forgotPassword(email),
    verifyResetOtp: (email, otpCode) => client.verifyResetOtp(email, otpCode),
    resetPassword: (details) => client.resetPassword(details),
    register: (details) => client.register(details),
    verifyAccount: (email, otpCode) => client.verifyAccount(email, otpCode),
    login: async (email, password, rememberMe = true) => { const next = await client.login(email, password, rememberMe); setUser(next); },
    logout: async () => { setUser(null); await client.logout(); },
  };
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
export const useSession = () => useContext(SessionContext);
