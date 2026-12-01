import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const key = 'veval.mobile.session';
// Browser preview keeps credentials in memory; native builds use encrypted storage.
let browserSession = null;
const memoryReadAlerts = new Map();

function sanitizeStoreKey(userId) {
  return `veval_read_alerts_${String(userId || 'guest').replace(/[^a-zA-Z0-9._-]/g, '_')}`;
}

export const storage = {
  async read() {
    const value = Platform.OS === 'web' ? browserSession : await SecureStore.getItemAsync(key);
    try { return value ? JSON.parse(value) : null; } catch { return null; }
  },
  async write(session) {
    const value = JSON.stringify(session);
    if (Platform.OS === 'web') browserSession = value;
    else await SecureStore.setItemAsync(key, value);
  },
  async remove() {
    browserSession = null;
    if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(key);
  },
};

export const readAlertsStorage = {
  async read(userId) {
    const storeKey = sanitizeStoreKey(userId);
    try {
      let raw = null;
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          raw = window.localStorage.getItem(storeKey);
        } else {
          raw = memoryReadAlerts.get(storeKey) || null;
        }
      } else {
        raw = await SecureStore.getItemAsync(storeKey);
      }
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  },
  async write(userId, readMap) {
    const storeKey = sanitizeStoreKey(userId);
    const serialized = JSON.stringify(readMap || {});
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(storeKey, serialized);
        } else {
          memoryReadAlerts.set(storeKey, serialized);
        }
      } else {
        await SecureStore.setItemAsync(storeKey, serialized);
      }
    } catch {
      memoryReadAlerts.set(storeKey, serialized);
    }
  }
};
