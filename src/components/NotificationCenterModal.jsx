import { ToastViewport } from '../context/ToastContext';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNotifications } from '../context/NotificationContext';
import { colors } from './ui';
import { filterAlertsByReadState, formatAlertDateTime, getAlertTypeMeta } from '../utils/alerts';
import { date } from '../utils/format';

export default function NotificationCenterModal() {
  const notifications = useNotifications();
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'UNREAD' | 'READ'
  const [anim] = useState(() => new Animated.Value(0));

  const modalMode = notifications?.modalMode || 'closed';
  const isVisible = modalMode !== 'closed';
  const closeModalFn = notifications?.closeModal;
  const backToListFn = notifications?.backToList;
  const returnToListFlag = Boolean(notifications?.returnToList);

  useEffect(() => {
    if (isVisible) {
      anim.setValue(0);
      Animated.spring(anim, {
        toValue: 1,
        tension: 120,
        friction: 15,
        useNativeDriver: true
      }).start();
    }
  }, [isVisible, anim]);

  useEffect(() => {
    if (!isVisible || Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (modalMode === 'detail' && returnToListFlag) backToListFn?.();
        else closeModalFn?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, modalMode, returnToListFlag, backToListFn, closeModalFn]);

  const alerts = useMemo(() => filterAlertsByReadState(notifications?.alerts), [notifications?.alerts]);
  const unreadCount = notifications?.unreadCount || 0;
  const readCount = Math.max(0, alerts.length - unreadCount);

  const filteredAlerts = useMemo(() => {
    return filterAlertsByReadState(alerts, filter);
  }, [alerts, filter]);

  if (!notifications) return null;

  const {
    loading,
    hasLoaded,
    error,
    actionError,
    markingId,
    markingAll,
    selectedAlert,
    returnToList,
    anchor,
    reload,
    markAsRead,
    markAllAsRead,
    openAlertDetail,
    backToList,
    closeModal
  } = notifications;

  const isDetailView = modalMode === 'detail' && !!selectedAlert;
  const selectedMeta = selectedAlert ? getAlertTypeMeta(selectedAlert.alertType) : null;

  // Position dropdown directly beneath the Bell button
  const horizontalMargin = 14;
  const panelWidth = Math.min(windowWidth - horizontalMargin * 2, 384);
  const panelRight = horizontalMargin;
  const panelLeft = windowWidth - panelRight - panelWidth;
  const rawTopOffset = anchor
    ? Math.round(anchor.y + anchor.height + 10)
    : Math.round(insets.top + 68);
  const topOffset = Math.max(Math.round(insets.top + 52), rawTopOffset);
  const maxPanelHeight = Math.max(
    280,
    Math.min(windowHeight - topOffset - Math.max(insets.bottom, 16) - 20, 510)
  );
  const listMaxHeight = Math.max(160, maxPanelHeight - 162);

  // Align upward pointer triangle directly under Bell button center
  const bellCenterX = anchor
    ? anchor.x + anchor.width / 2
    : windowWidth - 20 - 42 - 10 - 21;
  const caretLeft = Math.max(24, Math.min(panelWidth - 36, bellCenterX - panelLeft - 7));

  const dropdownAnimatedStyle = {
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [-10, 0]
        })
      }
    ]
  };

  return (
    <Modal
      visible={isVisible}
      animationType="fade"
      transparent
      onRequestClose={() => {
        if (isDetailView && returnToList) backToList();
        else closeModal();
      }}
    >
      <View
        style={[
          styles.overlay,
          {
            paddingTop: topOffset,
            paddingHorizontal: horizontalMargin
          }
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={closeModal}
          accessibilityRole="button"
          accessibilityLabel="Đóng thông báo"
        />
        <Animated.View style={[{ width: panelWidth }, dropdownAnimatedStyle]}>
          {/* Upward Pointer Caret */}
          <View pointerEvents="none" style={[styles.caret, { left: caretLeft }]} />

          <View
            style={[styles.dropdownCard, { maxHeight: maxPanelHeight }, isDetailView && { height: maxPanelHeight }]}
          >
            {isDetailView ? (
              /* =================== DETAIL VIEW =================== */
              <View style={styles.detailContainer}>
                {/* Crisp Top Bar */}
                <View style={styles.header}>
                  {returnToList ? (
                    <TouchableOpacity
                      onPress={backToList}
                      style={styles.backPillBtn}
                      activeOpacity={0.75}
                      accessibilityRole="button"
                      accessibilityLabel="Quay lại danh sách thông báo"
                    >
                      <Ionicons name="chevron-back" size={16} color={colors.ink} />
                      <Text style={styles.backPillText}>Danh sách</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.headerLeft}>
                      <View style={styles.headerIconBadge}>
                        <Ionicons name="notifications-outline" size={17} color={colors.blueDark} />
                      </View>
                      <Text style={styles.headerTitle}>Chi tiết thông báo</Text>
                    </View>
                  )}

                  <TouchableOpacity
                    onPress={closeModal}
                    style={styles.iconBtn}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel="Đóng thông báo"
                  >
                    <Ionicons name="close" size={17} color={colors.muted} />
                  </TouchableOpacity>
                </View>

                {/* Elevated Detail Canvas */}
                <ScrollView
                  key={selectedAlert.id}
                  style={[styles.canvasScroll, styles.detailScroll]}
                  contentContainerStyle={styles.detailBody}
                  showsVerticalScrollIndicator
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled
                >
                  {/* Hero Header Card */}
                  <View style={styles.detailHeroCard}>
                    <View style={styles.detailHeroTop}>
                      <View style={styles.detailHeroIconBox}>
                        <Ionicons name={selectedMeta.icon} size={20} color={colors.blueDark} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                        <View style={styles.detailMetaRow}>
                          <View style={styles.categoryChip}>
                            <Text style={styles.categoryChipText}>{selectedMeta.label}</Text>
                          </View>
                          <Text style={styles.detailDate}>
                            {formatAlertDateTime(selectedAlert.createdAt)}
                          </Text>
                        </View>
                        <Text style={styles.detailTitle}>
                          {selectedAlert.title || selectedMeta.label}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Related Student Card (Parent role) */}
                  {selectedAlert.studentName && (
                    <View style={[styles.detailCard, styles.detailCardAccent]}>
                      <View style={styles.detailCardHeader}>
                        <Ionicons name="school-outline" size={14} color={colors.blueDark} />
                        <Text style={styles.sectionLabel}>HỌC SINH LIÊN QUAN</Text>
                      </View>
                      <Text style={styles.infoPrimaryText}>{selectedAlert.studentName}</Text>
                      {selectedAlert.assignedTeacherName &&
                        selectedAlert.assignedTeacherName !== 'Chưa có giáo viên phụ trách' && (
                          <Text style={styles.infoSecondaryText}>
                            Giáo viên phụ trách: {selectedAlert.assignedTeacherName}
                          </Text>
                        )}
                    </View>
                  )}

                  {/* Full Message Card */}
                  <View style={styles.detailCard}>
                    <View style={styles.detailCardHeader}>
                      <Ionicons name="document-text-outline" size={14} color={colors.muted} />
                      <Text style={styles.sectionLabel}>NỘI DUNG THÔNG BÁO</Text>
                    </View>
                    <Text style={styles.detailMessageText}>
                      {selectedAlert.message || 'Chưa có nội dung chi tiết cho thông báo này.'}
                    </Text>
                  </View>

                  {/* Teacher Note Card */}
                  {!!selectedAlert.resolutionNotes && (
                    <View style={[styles.detailCard, styles.detailCardNote]}>
                      <View style={styles.detailCardHeader}>
                        <Ionicons name="chatbubble-ellipses-outline" size={14} color={colors.ink} />
                        <Text style={styles.sectionLabel}>LỜI NHẮN TỪ GIÁO VIÊN</Text>
                      </View>
                      <Text style={styles.detailMessageText}>{selectedAlert.resolutionNotes}</Text>
                      {!!selectedAlert.resolvedAt && (
                        <Text style={styles.infoSecondaryText}>
                          Cập nhật lúc {formatAlertDateTime(selectedAlert.resolvedAt)}
                        </Text>
                      )}
                    </View>
                  )}

                  {/* Read Status Strip */}
                  <View style={styles.readStatusStrip}>
                    {markingId === selectedAlert.id ? (
                      <>
                        <ActivityIndicator size="small" color={colors.blueDark} />
                        <Text style={styles.readStatusText}>Đang đồng bộ trạng thái đã xem…</Text>
                      </>
                    ) : selectedAlert.isRead ? (
                      <>
                        <Ionicons name="checkmark-done-circle" size={17} color={colors.blueDark} />
                        <Text style={styles.readStatusText}>
                          {selectedAlert.persistsToServer
                            ? 'Đã xem · Đã đồng bộ hệ thống'
                            : 'Đã xem · Đã lưu trên thiết bị'}
                        </Text>
                      </>
                    ) : (
                      <View style={styles.unreadStatusActionRow}>
                        <Text style={styles.readStatusText}>Chưa đánh dấu đã xem</Text>
                        <TouchableOpacity
                          onPress={() => markAsRead(selectedAlert)}
                          activeOpacity={0.75}
                        >
                          <Text style={styles.inlineLinkText}>Đánh dấu ngay</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>

                  {!!actionError && <Text style={styles.errorText}>{actionError}</Text>}
                </ScrollView>

                {/* Clean Footer */}
                <View style={styles.footerRow}>
                  {returnToList && (
                    <TouchableOpacity
                      onPress={backToList}
                      style={styles.footerSecondaryBtn}
                      activeOpacity={0.75}
                    >
                      <Ionicons name="arrow-back" size={15} color={colors.ink} />
                      <Text style={styles.footerSecondaryText}>Quay lại</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    onPress={closeModal}
                    style={[styles.footerPrimaryBtn, { flex: 1 }]}
                    activeOpacity={0.84}
                  >
                    <Ionicons name="close-circle-outline" size={16} color="#FFFFFF" />
                    <Text style={styles.footerPrimaryText}>Đóng</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              /* =================== DROPDOWN LIST VIEW =================== */
              <View style={styles.container}>
                {/* Polished Branded Header */}
                <View style={styles.header}>
                  <View style={styles.headerLeft}>
                    <View style={styles.headerIconBadge}>
                      <Ionicons name="notifications" size={17} color={colors.blueDark} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <View style={styles.headerTitleRow}>
                        <Text style={styles.headerTitle}>Thông báo</Text>
                        {unreadCount > 0 ? (
                          <View style={styles.unreadCountPill}>
                            <Text style={styles.unreadCountPillText}>{unreadCount} mới</Text>
                          </View>
                        ) : (
                          <View style={styles.allReadPill}>
                            <Ionicons name="checkmark" size={11} color={colors.muted} />
                            <Text style={styles.allReadPillText}>Đã xem hết</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>

                  <View style={styles.headerActions}>
                    <TouchableOpacity
                      onPress={() => reload()}
                      disabled={loading}
                      style={styles.iconBtn}
                      activeOpacity={0.75}
                      accessibilityRole="button"
                      accessibilityLabel="Làm mới thông báo"
                    >
                      <Ionicons name="refresh" size={16} color={colors.muted} />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={closeModal}
                      style={styles.iconBtn}
                      activeOpacity={0.75}
                      accessibilityRole="button"
                      accessibilityLabel="Đóng thông báo"
                    >
                      <Ionicons name="close" size={17} color={colors.muted} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Sleek Segmented Control Filter Bar */}
                <View style={styles.filterSection}>
                  <View style={styles.segmentedTrack}>
                    {[
                      { id: 'ALL', label: `Tất cả (${alerts.length})` },
                      { id: 'UNREAD', label: `Chưa xem (${unreadCount})` },
                      { id: 'READ', label: `Đã xem (${readCount})` }
                    ].map((tab) => {
                      const active = filter === tab.id;
                      return (
                        <TouchableOpacity
                          key={tab.id}
                          onPress={() => setFilter(tab.id)}
                          activeOpacity={0.8}
                          style={[styles.segmentItem, active && styles.segmentItemActive]}
                        >
                          <Text
                            numberOfLines={1}
                            style={[styles.segmentText, active && styles.segmentTextActive]}
                          >
                            {tab.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {unreadCount > 0 && (
                    <View style={styles.subActionRow}>
                      <Text style={styles.subActionHint}>Chạm vào thông báo để xem chi tiết</Text>
                      <TouchableOpacity
                        onPress={markAllAsRead}
                        disabled={markingAll}
                        activeOpacity={0.75}
                        style={styles.markAllBtn}
                      >
                        <Ionicons name="checkmark-done" size={14} color={colors.blueDark} />
                        <Text style={styles.markAllText}>
                          {markingAll ? 'Đang lưu…' : 'Đọc tất cả'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                {/* Elevated Card List on Soft Slate Canvas */}
                <ScrollView
                  style={[styles.canvasScroll, { maxHeight: listMaxHeight }]}
                  contentContainerStyle={styles.listContent}
                  showsVerticalScrollIndicator={false}
                >
                  {loading && !hasLoaded ? (
                    <View style={styles.centeredState}>
                      <ActivityIndicator size="small" color={colors.blueDark} />
                      <Text style={styles.centeredStateSubtext}>Đang tải thông báo…</Text>
                    </View>
                  ) : error ? (
                    <View style={styles.centeredState}>
                      <View style={styles.emptyIconCircle}>
                        <Ionicons name="alert-circle-outline" size={24} color={colors.muted} />
                      </View>
                      <Text style={styles.centeredStateTitle}>Chưa thể tải thông báo</Text>
                      <Text style={styles.centeredStateSubtext}>{error}</Text>
                      <TouchableOpacity onPress={() => reload()} style={styles.retryBtn}>
                        <Ionicons name="refresh" size={14} color={colors.blueDark} />
                        <Text style={styles.retryBtnText}>Thử lại</Text>
                      </TouchableOpacity>
                    </View>
                  ) : filteredAlerts.length === 0 ? (
                    <View style={styles.centeredState}>
                      <View style={styles.emptyIconCircle}>
                        <Ionicons name="notifications-off-outline" size={24} color={colors.blueDark} />
                      </View>
                      <Text style={styles.centeredStateTitle}>
                        {filter === 'UNREAD'
                          ? 'Không có thông báo chưa xem'
                          : filter === 'READ'
                            ? 'Chưa có thông báo đã xem'
                            : 'Chưa có thông báo nào'}
                      </Text>
                      <Text style={styles.centeredStateSubtext}>
                        Nhắc nhở học tập và nhận định mới sẽ xuất hiện ngay tại đây.
                      </Text>
                    </View>
                  ) : (
                    filteredAlerts.map((alert) => {
                      const meta = getAlertTypeMeta(alert.alertType);
                      const isUnread = !alert.isRead;
                      return (
                        <TouchableOpacity
                          key={alert.id}
                          activeOpacity={0.78}
                          onPress={() => openAlertDetail(alert, { fromList: true })}
                          style={[
                            styles.itemCard,
                            isUnread && styles.itemCardUnread
                          ]}
                        >
                          {/* Subtle Left Accent Bar for Unread */}
                          {isUnread && <View style={styles.unreadAccentBar} />}

                          <View
                            style={[
                              styles.itemIconBox,
                              isUnread && styles.itemIconBoxUnread
                            ]}
                          >
                            <Ionicons
                              name={meta.icon}
                              size={17}
                              color={isUnread ? colors.blueDark : colors.muted}
                            />
                          </View>

                          <View style={styles.itemBody}>
                            <View style={styles.itemTopRow}>
                              <View style={styles.itemCategoryPill}>
                                <Text style={styles.itemCategoryText} numberOfLines={1}>
                                  {meta.label}
                                </Text>
                              </View>

                              <View style={styles.itemDateGroup}>
                                {isUnread && <View style={styles.unreadDot} />}
                                <Text style={styles.itemDate}>
                                  {alert.createdAt ? date(alert.createdAt) : 'Mới'}
                                </Text>
                              </View>
                            </View>

                            {alert.studentName && (
                              <Text style={styles.itemStudent} numberOfLines={1}>
                                Học sinh: {alert.studentName}
                              </Text>
                            )}

                            <Text
                              style={[
                                styles.itemTitle,
                                !isUnread && styles.itemTitleRead
                              ]}
                              numberOfLines={1}
                            >
                              {alert.title || meta.label}
                            </Text>

                            <Text style={styles.itemPreview} numberOfLines={2}>
                              {alert.message || 'Chạm để xem nội dung chi tiết.'}
                            </Text>
                          </View>

                          <View style={styles.itemChevronCircle}>
                            <Ionicons name="chevron-forward" size={14} color={colors.muted} />
                          </View>
                        </TouchableOpacity>
                      );
                    })
                  )}
                </ScrollView>
              </View>
            )}
          </View>
        </Animated.View>
      </View>
      <ToastViewport />
      </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.42)',
    alignItems: 'flex-end'
  },
  caret: {
    position: 'absolute',
    top: -6,
    width: 14,
    height: 14,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: '#E2E8F0',
    transform: [{ rotate: '45deg' }],
    zIndex: 21
  },
  dropdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.18,
        shadowRadius: 28
      },
      android: {
        elevation: 12
      },
      web: {
        boxShadow: '0 18px 42px rgba(15, 23, 42, 0.18)'
      }
    })
  },
  container: {
    maxHeight: '100%'
  },
  detailContainer: {
    flex: 1,
    minHeight: 0
  },
  detailScroll: {
    flex: 1,
    minHeight: 0
  },
  header: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 10
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0
  },
  headerIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap'
  },
  headerTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.3
  },
  unreadCountPill: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 999
  },
  unreadCountPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.blueDark
  },
  allReadPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 999
  },
  allReadPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  backPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 8,
    paddingRight: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  backPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center'
  },

  // Segmented Control Filter Bar
  filterSection: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 8
  },
  segmentedTrack: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 3,
    gap: 3
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 9
  },
  segmentItemActive: {
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 3
      },
      android: {
        elevation: 1.5
      },
      web: {
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.08)'
      }
    })
  },
  segmentText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.muted
  },
  segmentTextActive: {
    color: colors.ink,
    fontWeight: '800'
  },
  subActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2
  },
  subActionHint: {
    fontSize: 11,
    color: colors.subtext,
    fontWeight: '500'
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2
  },
  markAllText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.blueDark
  },

  // Soft Slate Canvas & Tactile Cards
  canvasScroll: {
    backgroundColor: '#F8FAFC'
  },
  listContent: {
    padding: 12,
    gap: 9
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 5
      },
      android: {
        elevation: 1
      },
      web: {
        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)'
      }
    })
  },
  itemCardUnread: {
    borderColor: '#BFDBFE',
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 8
      },
      android: {
        elevation: 2
      },
      web: {
        boxShadow: '0 3px 10px rgba(37, 99, 235, 0.08)'
      }
    })
  },
  unreadAccentBar: {
    position: 'absolute',
    left: 0,
    top: 10,
    bottom: 10,
    width: 3.5,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: colors.blue
  },
  itemIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1
  },
  itemIconBoxUnread: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE'
  },
  itemBody: {
    flex: 1,
    minWidth: 0,
    gap: 3
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6
  },
  itemCategoryPill: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    maxWidth: '64%'
  },
  itemCategoryText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569'
  },
  itemDateGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.blue
  },
  itemDate: {
    fontSize: 10.5,
    color: colors.muted,
    fontWeight: '500'
  },
  itemStudent: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.blueDark
  },
  itemTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 1
  },
  itemTitleRead: {
    fontWeight: '700',
    color: '#334155'
  },
  itemPreview: {
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17.5
  },
  itemChevronCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center'
  },

  // Empty & Error States
  centeredState: {
    paddingVertical: 30,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8
  },
  emptyIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2
  },
  centeredStateTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center'
  },
  centeredStateSubtext: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 17.5,
    maxWidth: 250
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE'
  },
  retryBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.blueDark
  },

  // Detail View Cards
  detailBody: {
    padding: 14,
    gap: 10
  },
  detailHeroCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 14
  },
  detailHeroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12
  },
  detailHeroIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  detailMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap'
  },
  categoryChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  categoryChipText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#475569'
  },
  detailDate: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: '500'
  },
  detailTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.2,
    lineHeight: 21
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 15,
    padding: 14,
    gap: 7
  },
  detailCardAccent: {
    borderLeftWidth: 3.5,
    borderLeftColor: colors.blue
  },
  detailCardNote: {
    borderLeftWidth: 3.5,
    borderLeftColor: colors.ink
  },
  detailCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.muted,
    letterSpacing: 0.7
  },
  infoPrimaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink
  },
  infoSecondaryText: {
    fontSize: 11.5,
    color: colors.muted
  },
  detailMessageText: {
    fontSize: 13.5,
    color: '#1E293B',
    lineHeight: 21
  },
  readStatusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  unreadStatusActionRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  readStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569'
  },
  inlineLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.blueDark
  },
  errorText: {
    fontSize: 12,
    color: colors.roseText,
    fontWeight: '600'
  },

  // Detail Footer
  footerRow: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF'
  },
  footerSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1'
  },
  footerSecondaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink
  },
  footerPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10.5,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#E11D48',
    ...Platform.select({
      ios: {
        shadowColor: '#E11D48',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.24,
        shadowRadius: 8
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 12px rgba(225, 29, 72, 0.24)' }
    })
  },
  footerPrimaryText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF'
  }
});
