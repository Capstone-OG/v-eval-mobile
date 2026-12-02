import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from './SessionContext';
import { readAlertsStorage } from '../services/storage';
import { normalizeParentAlerts, normalizeStudentAlerts, sortAlerts } from '../utils/alerts';
import { useToast, useToastState } from './ToastContext';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { showToast } = useToast();
  const session = useSession();
  const userId = session?.user?.id || null;
  const userRole = session?.user?.role || null;
  const api = session?.api || null;

  const [store, setStore] = useState({
    ownerId: null,
    alerts: [],
    hasLoaded: false,
    error: ''
  });
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useToastState();
  const [markingId, setMarkingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  // Single modal state machine: 'closed' | 'list' | 'detail'
  const [modalMode, setModalMode] = useState('closed');
  const [selectedAlertId, setSelectedAlertId] = useState(null);
  const [returnToList, setReturnToList] = useState(false);
  const [anchor, setAnchor] = useState(null);

  const requestSeq = useRef(0);
  const parentReadMapRef = useRef({});

  const fetchAlerts = useCallback(
    async ({ silent = false } = {}) => {
      if (!userId || !api) return;
      const seq = ++requestSeq.current;
      if (!silent) setLoading(true);

      try {
        if (userRole === 'parent') {
          const [res, savedMap] = await Promise.all([
            api.children(userId),
            readAlertsStorage.read(userId)
          ]);
          if (seq !== requestSeq.current) return;
          parentReadMapRef.current = savedMap || {};
          const next = normalizeParentAlerts(res?.children || [], parentReadMapRef.current);
          setStore({ ownerId: userId, alerts: next, hasLoaded: true, error: '' });
        } else {
          const res = await api.alerts(userId);
          if (seq !== requestSeq.current) return;
          const next = normalizeStudentAlerts(res?.alerts || [], userId);
          setStore({ ownerId: userId, alerts: next, hasLoaded: true, error: '' });
        }
      } catch (e) {
        if (seq !== requestSeq.current) return;
        if (!silent) showToast(e?.message || 'Không thể tải danh sách thông báo.', 'error');
        setStore((prev) => ({
          ownerId: userId,
          alerts: prev.ownerId === userId ? prev.alerts : [],
          hasLoaded: prev.ownerId === userId ? prev.hasLoaded : false,
          error: e?.message || 'Không thể tải danh sách thông báo.'
        }));
      } finally {
        if (seq === requestSeq.current) setLoading(false);
      }
    },
    [api, userId, userRole, showToast]
  );

  useEffect(() => {
    if (!userId || !api) {
      parentReadMapRef.current = {};
      return;
    }
    let cancelled = false;
    const seq = ++requestSeq.current;

    Promise.resolve().then(async () => {
      if (cancelled) return;
      setLoading(true);
      try {
        if (userRole === 'parent') {
          const [res, savedMap] = await Promise.all([
            api.children(userId),
            readAlertsStorage.read(userId)
          ]);
          if (cancelled || seq !== requestSeq.current) return;
          parentReadMapRef.current = savedMap || {};
          const next = normalizeParentAlerts(res?.children || [], parentReadMapRef.current);
          setStore({ ownerId: userId, alerts: next, hasLoaded: true, error: '' });
        } else {
          const res = await api.alerts(userId);
          if (cancelled || seq !== requestSeq.current) return;
          const next = normalizeStudentAlerts(res?.alerts || [], userId);
          setStore({ ownerId: userId, alerts: next, hasLoaded: true, error: '' });
        }
      } catch (e) {
        if (cancelled || seq !== requestSeq.current) return;
        showToast(e?.message || 'Không thể tải danh sách thông báo.', 'error');
        setStore({
          ownerId: userId,
          alerts: [],
          hasLoaded: false,
          error: e?.message || 'Không thể tải danh sách thông báo.'
        });
      } finally {
        if (!cancelled && seq === requestSeq.current) setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [api, userId, userRole, showToast]);

  const isCurrentOwner = Boolean(userId) && store.ownerId === userId;
  const alerts = useMemo(() => (isCurrentOwner ? store.alerts : []), [isCurrentOwner, store.alerts]);
  const hasLoaded = isCurrentOwner ? store.hasLoaded : false;
  const error = isCurrentOwner ? store.error : '';
  const effectiveModalMode = userId ? modalMode : 'closed';

  const markAsRead = useCallback(
    async (alert, { silent = false } = {}) => {
      if (!alert || alert.isRead || !userId) return;
      setActionError('');

      // Optimistic update so header bell badge & detail screen respond instantly
      setStore((prev) => {
        if (prev.ownerId !== userId) return prev;
        return {
          ...prev,
          alerts: sortAlerts(
            prev.alerts.map((item) => (item.id === alert.id ? { ...item, isRead: true } : item))
          )
        };
      });

      if (alert.source === 'student' && alert.alertId && api?.markRead) {
        setMarkingId(alert.id);
        try {
          await api.markRead(alert.alertId, userId);
          if (!silent) showToast('Đã đánh dấu thông báo là đã đọc.');
        } catch (e) {
          // Revert optimistic state if backend call fails
          setStore((prev) => {
            if (prev.ownerId !== userId) return prev;
            return {
              ...prev,
              alerts: sortAlerts(
                prev.alerts.map((item) => (item.id === alert.id ? { ...item, isRead: false } : item))
              )
            };
          });
          setActionError(e?.message || 'Không thể lưu trạng thái đã đọc lên hệ thống.');
        } finally {
          setMarkingId(null);
        }
      } else {
        // Parent dashboard AI alerts do not have a backend PATCH /read endpoint:
        // persist locally on device so read status survives reload
        const nextMap = { ...parentReadMapRef.current, [alert.id]: true };
        parentReadMapRef.current = nextMap;
        await readAlertsStorage.write(userId, nextMap);
        if (!silent) showToast('Đã đánh dấu thông báo là đã đọc trên thiết bị.');
      }
    },
    [api, userId, setActionError, showToast]
  );

  const markAllAsRead = useCallback(async () => {
    if (!userId || markingAll) return;
    const unreadAlerts = alerts.filter((a) => !a.isRead);
    if (!unreadAlerts.length) return;

    setMarkingAll(true);
    setActionError('');

    if (userRole === 'parent') {
      const nextMap = { ...parentReadMapRef.current };
      unreadAlerts.forEach((a) => {
        nextMap[a.id] = true;
      });
      parentReadMapRef.current = nextMap;
      setStore((prev) =>
        prev.ownerId === userId
          ? { ...prev, alerts: sortAlerts(prev.alerts.map((a) => ({ ...a, isRead: true }))) }
          : prev
      );
      await readAlertsStorage.write(userId, nextMap);
      showToast('Đã đánh dấu tất cả thông báo là đã đọc trên thiết bị.');
      setMarkingAll(false);
      return;
    }

    // Student: persist each unread alert through Backend API
    setStore((prev) =>
      prev.ownerId === userId
        ? { ...prev, alerts: sortAlerts(prev.alerts.map((a) => ({ ...a, isRead: true }))) }
        : prev
    );
    try {
      await Promise.all(
        unreadAlerts
          .filter((a) => a.alertId)
          .map((a) => api.markRead(a.alertId, userId))
      );
      showToast('Đã đánh dấu tất cả thông báo là đã đọc.');
    } catch (e) {
      setActionError(e?.message || 'Một số thông báo chưa lưu được trạng thái đã đọc.');
      await fetchAlerts({ silent: true });
    } finally {
      setMarkingAll(false);
    }
  }, [alerts, api, fetchAlerts, markingAll, userId, userRole, setActionError, showToast]);

  const openBell = useCallback(
    (nextAnchor = null) => {
      setActionError('');
      setSelectedAlertId(null);
      setReturnToList(false);
      if (nextAnchor && typeof nextAnchor === 'object') {
        setAnchor(nextAnchor);
      }
      setModalMode('list');
      fetchAlerts({ silent: hasLoaded });
    },
    [fetchAlerts, hasLoaded, setActionError]
  );

  const openAlertDetail = useCallback(
    (alert, { fromList = false } = {}) => {
      if (!alert) return;
      setActionError('');
      setSelectedAlertId(alert.id);
      setReturnToList(fromList);
      setModalMode('detail');
      if (!alert.isRead) {
        markAsRead(alert, { silent: true });
      }
    },
    [markAsRead, setActionError]
  );

  const backToList = useCallback(() => {
    setActionError('');
    setSelectedAlertId(null);
    setModalMode('list');
  }, [setActionError]);

  const closeModal = useCallback(() => {
    setActionError('');
    setModalMode('closed');
    setSelectedAlertId(null);
    setReturnToList(false);
  }, [setActionError]);

  const unreadCount = useMemo(() => alerts.filter((a) => !a.isRead).length, [alerts]);
  const selectedAlert = useMemo(
    () => (userId ? alerts.find((a) => a.id === selectedAlertId) || null : null),
    [alerts, selectedAlertId, userId]
  );

  const value = useMemo(
    () => ({
      alerts,
      unreadCount,
      loading,
      hasLoaded,
      error,
      actionError,
      markingId,
      markingAll,
      modalMode: effectiveModalMode,
      selectedAlert,
      returnToList,
      anchor,
      setAnchor,
      reload: fetchAlerts,
      markAsRead,
      markAllAsRead,
      openBell,
      openAlertDetail,
      backToList,
      closeModal
    }),
    [
      alerts,
      unreadCount,
      loading,
      hasLoaded,
      error,
      actionError,
      markingId,
      markingAll,
      effectiveModalMode,
      selectedAlert,
      returnToList,
      anchor,
      fetchAlerts,
      markAsRead,
      markAllAsRead,
      openBell,
      openAlertDetail,
      backToList,
      closeModal
    ]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export const useNotifications = () => useContext(NotificationContext);
