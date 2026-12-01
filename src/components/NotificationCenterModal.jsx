import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNotifications } from '../context/NotificationContext';
import { colors } from './ui';
import { formatAlertDateTime, getAlertTypeMeta } from '../utils/alerts';
import { date } from '../utils/format';

export default function NotificationCenterModal() {
  const notifications = useNotifications();
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'UNREAD' | 'READ'

  const alerts = useMemo(() => notifications?.alerts || [], [notifications?.alerts]);
  const unreadCount = notifications?.unreadCount || 0;
  const readCount = Math.max(0, alerts.length - unreadCount);

  const filteredAlerts = useMemo(() => {
    if (filter === 'UNREAD') return alerts.filter((a) => !a.isRead);
    if (filter === 'READ') return alerts.filter((a) => a.isRead);
    return alerts;
  }, [alerts, filter]);

  if (!notifications) return null;

  const {
    loading,
    hasLoaded,
    error,
    actionError,
    markingId,
    markingAll,
    modalMode,
    selectedAlert,
    returnToList,
    reload,
    markAsRead,
    markAllAsRead,
    openAlertDetail,
    backToList,
    closeModal
  } = notifications;

  const isVisible = modalMode !== 'closed';
  const isDetailView = modalMode === 'detail' && !!selectedAlert;
  const selectedMeta = selectedAlert ? getAlertTypeMeta(selectedAlert.alertType) : null;

  return (
    <Modal
      visible={isVisible}
      animationType="fade"
      transparent
      onRequestClose={closeModal}
    >
      <Pressable style={styles.overlay} onPress={closeModal}>
        <Pressable style={styles.dialogCard} onPress={(e) => e.stopPropagation()}>
          {isDetailView ? (
            /* =================== DETAIL VIEW (MINIMAL SLATE) =================== */
            <View style={styles.container}>
              {/* Clean White Header */}
              <View style={styles.header}>
                {returnToList ? (
                  <TouchableOpacity
                    onPress={backToList}
                    style={styles.backBtn}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel="Quay lại danh sách thông báo"
                  >
                    <Ionicons name="arrow-back" size={17} color={colors.ink} />
                    <Text style={styles.backBtnText}>Thông báo</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.headerTitle}>Chi tiết thông báo</Text>
                )}

                <TouchableOpacity
                  onPress={closeModal}
                  style={styles.iconBtn}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel="Đóng thông báo"
                >
                  <Ionicons name="close" size={18} color={colors.muted} />
                </TouchableOpacity>
              </View>

              {/* Detail Body */}
              <ScrollView
                style={styles.detailScroll}
                contentContainerStyle={styles.detailBody}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.detailMetaRow}>
                  <View style={styles.neutralTag}>
                    <Text style={styles.neutralTagText}>{selectedMeta.label}</Text>
                  </View>
                  <Text style={styles.detailDate}>
                    {formatAlertDateTime(selectedAlert.createdAt)}
                  </Text>
                </View>

                <Text style={styles.detailTitle}>
                  {selectedAlert.title || selectedMeta.label}
                </Text>

                {selectedAlert.studentName && (
                  <View style={styles.infoBox}>
                    <Text style={styles.sectionLabel}>HỌC SINH</Text>
                    <Text style={styles.infoPrimaryText}>{selectedAlert.studentName}</Text>
                    {selectedAlert.assignedTeacherName &&
                      selectedAlert.assignedTeacherName !== 'Chưa có giáo viên phụ trách' && (
                        <Text style={styles.infoSecondaryText}>
                          Giáo viên phụ trách: {selectedAlert.assignedTeacherName}
                        </Text>
                      )}
                  </View>
                )}

                <View style={styles.infoBox}>
                  <Text style={styles.sectionLabel}>NỘI DUNG</Text>
                  <Text style={styles.detailMessageText}>
                    {selectedAlert.message || 'Chưa có nội dung chi tiết cho thông báo này.'}
                  </Text>
                </View>

                {!!selectedAlert.resolutionNotes && (
                  <View style={styles.infoBox}>
                    <Text style={styles.sectionLabel}>LỜI NHẮN TỪ GIÁO VIÊN</Text>
                    <Text style={styles.detailMessageText}>{selectedAlert.resolutionNotes}</Text>
                    {!!selectedAlert.resolvedAt && (
                      <Text style={styles.infoSecondaryText}>
                        Cập nhật lúc {formatAlertDateTime(selectedAlert.resolvedAt)}
                      </Text>
                    )}
                  </View>
                )}

                {/* Subtle Read Status Row */}
                <View style={styles.readStatusRow}>
                  {markingId === selectedAlert.id ? (
                    <>
                      <ActivityIndicator size="small" color={colors.muted} />
                      <Text style={styles.readStatusText}>Đang lưu trạng thái đã xem…</Text>
                    </>
                  ) : selectedAlert.isRead ? (
                    <>
                      <Ionicons name="checkmark-done" size={16} color={colors.muted} />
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

                {!!actionError && (
                  <Text style={styles.errorText}>{actionError}</Text>
                )}
              </ScrollView>

              {/* Clean Footer */}
              <View style={styles.footerRow}>
                {returnToList && (
                  <TouchableOpacity
                    onPress={backToList}
                    style={styles.footerBtn}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.footerBtnText}>Quay lại</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  onPress={closeModal}
                  style={[styles.footerBtn, { flex: 1 }]}
                  activeOpacity={0.75}
                >
                  <Text style={styles.footerBtnText}>Đóng</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            /* =================== LIST VIEW (MINIMAL SLATE) =================== */
            <View style={styles.container}>
              {/* Clean White Header */}
              <View style={styles.header}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.headerTitle}>Thông báo</Text>
                  <Text style={styles.headerSubtitle}>
                    {unreadCount > 0 ? `${unreadCount} chưa xem` : 'Tất cả đã xem'}
                  </Text>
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
                    <Ionicons name="refresh" size={17} color={colors.muted} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={closeModal}
                    style={styles.iconBtn}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel="Đóng thông báo"
                  >
                    <Ionicons name="close" size={18} color={colors.muted} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Minimal Filter Bar */}
              <View style={styles.filterBar}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filterScrollContent}
                >
                  {[
                    { id: 'ALL', label: `Tất cả (${alerts.length})` },
                    { id: 'UNREAD', label: `Chưa xem${unreadCount > 0 ? ` (${unreadCount})` : ''}` },
                    { id: 'READ', label: `Đã xem (${readCount})` }
                  ].map((chip) => {
                    const active = filter === chip.id;
                    return (
                      <TouchableOpacity
                        key={chip.id}
                        onPress={() => setFilter(chip.id)}
                        activeOpacity={0.75}
                        style={[styles.filterChip, active && styles.filterChipActive]}
                      >
                        <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                          {chip.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {unreadCount > 0 && (
                  <TouchableOpacity
                    onPress={markAllAsRead}
                    disabled={markingAll}
                    activeOpacity={0.75}
                    style={styles.markAllBtn}
                  >
                    <Text style={styles.markAllText}>
                      {markingAll ? 'Đang lưu…' : 'Đọc hết'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Clean List */}
              <ScrollView
                style={styles.listScroll}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
              >
                {loading && !hasLoaded ? (
                  <View style={styles.centeredState}>
                    <ActivityIndicator size="small" color={colors.muted} />
                    <Text style={styles.centeredStateSubtext}>Đang tải thông báo…</Text>
                  </View>
                ) : error ? (
                  <View style={styles.centeredState}>
                    <Ionicons name="alert-circle-outline" size={24} color={colors.muted} />
                    <Text style={styles.centeredStateTitle}>Chưa thể tải thông báo</Text>
                    <Text style={styles.centeredStateSubtext}>{error}</Text>
                    <TouchableOpacity onPress={() => reload()} style={styles.retryBtn}>
                      <Text style={styles.retryBtnText}>Thử lại</Text>
                    </TouchableOpacity>
                  </View>
                ) : filteredAlerts.length === 0 ? (
                  <View style={styles.centeredState}>
                    <Ionicons name="notifications-off-outline" size={24} color={colors.subtext} />
                    <Text style={styles.centeredStateTitle}>
                      {filter === 'UNREAD'
                        ? 'Không có thông báo chưa xem'
                        : filter === 'READ'
                          ? 'Chưa có thông báo đã xem'
                          : 'Chưa có thông báo nào'}
                    </Text>
                    <Text style={styles.centeredStateSubtext}>
                      Thông báo và nhắc nhở mới sẽ hiển thị tại đây.
                    </Text>
                  </View>
                ) : (
                  filteredAlerts.map((alert, index) => {
                    const meta = getAlertTypeMeta(alert.alertType);
                    const isUnread = !alert.isRead;
                    return (
                      <TouchableOpacity
                        key={alert.id}
                        activeOpacity={0.75}
                        onPress={() => openAlertDetail(alert, { fromList: true })}
                        style={[
                          styles.listItem,
                          index < filteredAlerts.length - 1 && styles.listItemBorder
                        ]}
                      >
                        <View style={styles.listItemDotCol}>
                          {isUnread ? (
                            <View style={styles.unreadDot} />
                          ) : (
                            <View style={styles.readDotPlaceholder} />
                          )}
                        </View>

                        <View style={styles.listItemBody}>
                          <View style={styles.listItemTopRow}>
                            <Text style={styles.listItemCategory} numberOfLines={1}>
                              {meta.label}
                              {alert.studentName ? ` · ${alert.studentName}` : ''}
                            </Text>
                            <Text style={styles.listItemDate}>
                              {alert.createdAt ? date(alert.createdAt) : 'Mới'}
                            </Text>
                          </View>

                          <Text
                            style={[
                              styles.listItemTitle,
                              !isUnread && styles.listItemTitleRead
                            ]}
                            numberOfLines={1}
                          >
                            {alert.title || meta.label}
                          </Text>

                          <Text style={styles.listItemPreview} numberOfLines={2}>
                            {alert.message || 'Chạm để xem nội dung chi tiết.'}
                          </Text>
                        </View>

                        <Ionicons
                          name="chevron-forward"
                          size={15}
                          color="#CBD5E1"
                          style={{ alignSelf: 'center' }}
                        />
                      </TouchableOpacity>
                    );
                  })
                )}
              </ScrollView>

              {/* Simple Footer */}
              <View style={styles.footerRow}>
                <TouchableOpacity
                  onPress={closeModal}
                  style={[styles.footerBtn, { flex: 1 }]}
                  activeOpacity={0.75}
                >
                  <Text style={styles.footerBtnText}>Đóng</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18
  },
  dialogCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '84%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.16,
        shadowRadius: 22
      },
      android: {
        elevation: 10
      },
      web: {
        boxShadow: '0 16px 36px rgba(15, 23, 42, 0.16)'
      }
    })
  },
  container: {
    maxHeight: '100%'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 10
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.3
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 1
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4
  },
  backBtnText: {
    fontSize: 15,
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
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 8
  },
  filterScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  filterChipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569'
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700'
  },
  markAllBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4
  },
  markAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.blue
  },
  listScroll: {
    maxHeight: 400
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 4
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 14
  },
  listItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  listItemDotCol: {
    width: 10,
    paddingTop: 5,
    alignItems: 'center'
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.blue
  },
  readDotPlaceholder: {
    width: 7,
    height: 7
  },
  listItemBody: {
    flex: 1,
    minWidth: 0,
    gap: 3
  },
  listItemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8
  },
  listItemCategory: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted,
    flex: 1
  },
  listItemDate: {
    fontSize: 11,
    color: colors.subtext
  },
  listItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink
  },
  listItemTitleRead: {
    fontWeight: '600',
    color: '#475569'
  },
  listItemPreview: {
    fontSize: 12,
    color: colors.muted,
    lineHeight: 18
  },
  centeredState: {
    paddingVertical: 36,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8
  },
  centeredStateTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'center'
  },
  centeredStateSubtext: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 260
  },
  retryBtn: {
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  retryBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink
  },
  detailScroll: {
    maxHeight: 420
  },
  detailBody: {
    padding: 18,
    gap: 12
  },
  detailMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8
  },
  neutralTag: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  neutralTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569'
  },
  detailDate: {
    fontSize: 11,
    color: colors.muted
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.3,
    lineHeight: 24
  },
  infoBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 14,
    gap: 6
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 0.6
  },
  infoPrimaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink
  },
  infoSecondaryText: {
    fontSize: 12,
    color: colors.muted
  },
  detailMessageText: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 22
  },
  readStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 2
  },
  unreadStatusActionRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  readStatusText: {
    fontSize: 12,
    color: colors.muted
  },
  inlineLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.blue
  },
  errorText: {
    fontSize: 12,
    color: colors.roseText
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#FFFFFF'
  },
  footerBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  footerBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155'
  }
});
