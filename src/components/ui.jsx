import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSession } from '../context/SessionContext';
import { useNotifications } from '../context/NotificationContext';

export const colors = {
  ink: '#0F172A',
  muted: '#64748B',
  subtext: '#94A3B8',
  blue: '#2563EB',
  blueDark: '#1D4ED8',
  blueLight: '#EFF6FF',
  blueBorder: '#BFDBFE',
  bg: '#F8FAFC',
  card: '#FFFFFF',
  line: '#E2E8F0',
  mint: '#10B981',
  emerald: '#10B981',
  emeraldLight: '#ECFDF5',
  emeraldText: '#047857',
  amber: '#F59E0B',
  amberLight: '#FFFBEB',
  amberText: '#B45309',
  rose: '#EF4444',
  roseLight: '#FEF2F2',
  roseText: '#B91C1C',
  purple: '#8B5CF6',
  purpleLight: '#F5F3FF',
  purpleText: '#6D28D9'
};

export function BrandLogo({ width = 160, height = 71, style }) {
  return (
    <Image
      source={require('../../assets/v-eval-logo-v2.png')}
      style={[{ width, height }, style]}
      resizeMode="contain"
    />
  );
}

export function Button({ title, onPress, disabled, secondary = false, danger = false, icon, style, textStyle }) {
  const [scale] = React.useState(() => new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 45,
      bounciness: 4
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 35,
      bounciness: 6
    }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, disabled && { opacity: 0.52 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        disabled={disabled}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          s.button,
          secondary && s.secondary,
          danger && s.dangerBtn,
          style
        ]}
      >
        {icon && (
          <View
            style={[
              s.btnIconBox,
              secondary && s.btnIconBoxSecondary,
              danger && s.btnIconBoxDanger
            ]}
          >
            <Ionicons
              name={icon}
              size={18}
              color={danger ? colors.roseText : secondary ? colors.blueDark : '#FFFFFF'}
            />
          </View>
        )}
        <Text
          style={[
            s.buttonText,
            secondary && s.buttonTextSecondary,
            danger && s.buttonTextDanger,
            textStyle
          ]}
        >
          {title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Label({ children, style }) {
  return <Text style={[s.label, style]}>{children}</Text>;
}

export function Title({ children, style, ...props }) {
  return <Text style={[s.title, style]} {...props}>{children}</Text>;
}

export function Body({ children, style, ...props }) {
  return <Text style={[s.body, style]} {...props}>{children}</Text>;
}

export function Metric({ label, value, subtext, icon, color = colors.ink, style }) {
  return (
    <View style={[s.metric, style]}>
      <View style={s.metricHeader}>
        {icon && <Ionicons name={icon} size={15} color={colors.muted} />}
        <Label>{label}</Label>
      </View>
      <Text style={[s.metricValue, { color }]}>{value}</Text>
      {subtext && <Text style={s.metricSubtext}>{subtext}</Text>}
    </View>
  );
}

export function Badge({ label, variant = 'neutral', icon, style }) {
  const badgeStyles = {
    neutral: { bg: '#F1F5F9', text: '#475569', border: '#E2E8F0' },
    blue: { bg: colors.blueLight, text: colors.blue, border: colors.blueBorder },
    green: { bg: colors.emeraldLight, text: colors.emeraldText, border: '#A7F3D0' },
    amber: { bg: colors.amberLight, text: colors.amberText, border: '#FDE68A' },
    red: { bg: colors.roseLight, text: colors.roseText, border: '#FECACA' },
    purple: { bg: colors.purpleLight, text: colors.purpleText, border: '#DDD6FE' }
  }[variant] || { bg: '#F1F5F9', text: '#475569', border: '#E2E8F0' };

  return (
    <View
      style={[
        s.badge,
        { backgroundColor: badgeStyles.bg, borderColor: badgeStyles.border },
        style
      ]}
    >
      {icon && <Ionicons name={icon} size={12} color={badgeStyles.text} style={{ marginRight: 4 }} />}
      <Text style={[s.badgeText, { color: badgeStyles.text }]}>{label}</Text>
    </View>
  );
}

export function Empty({
  title = 'Chưa có dữ liệu',
  message = 'Dữ liệu sẽ xuất hiện khi được cập nhật trên hệ thống.',
  icon = 'layers-outline'
}) {
  return (
    <Card style={s.emptyCard}>
      <View style={s.emptyIconCircle}>
        <Ionicons name={icon} size={28} color={colors.blue} />
      </View>
      <Title style={{ textAlign: 'center' }}>{title}</Title>
      <Body style={{ textAlign: 'center', maxWidth: 280 }}>{message}</Body>
    </Card>
  );
}

export function Page({
  title,
  subtitle,
  eyebrow,
  children,
  resource,
  headerRight,
  onBack,
  backLabel = 'Quay lại',
  hideHeader = false,
  showTopBar = true,
  backgroundGlow = true
}) {
  const session = useSession();
  const notifications = useNotifications();
  const user = session?.user;
  const logout = session?.logout;
  const unreadCount = notifications?.unreadCount || 0;
  const isBellOpen = notifications?.modalMode !== 'closed' && !!notifications?.modalMode;
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const bellAnchorRef = useRef(null);

  function handleBellPress() {
    if (!notifications) return;
    if (notifications.modalMode !== 'closed') {
      notifications.closeModal?.();
      return;
    }
    notifications.openBell?.();
    bellAnchorRef.current?.measureInWindow?.((x, y, width, height) => {
      if (Number.isFinite(x) && Number.isFinite(y) && height > 0) {
        notifications.setAnchor?.({ x, y, width, height });
      }
    });
  }

  const userInitials = (user?.fullName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || 'U';

  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      {backgroundGlow && (
        <View pointerEvents="none" style={s.bgBackdropContainer}>
          <View style={s.bgTopBackdrop} />
          <View style={s.bgOrb1} />
          <View style={s.bgOrb2} />
        </View>
      )}

      {/* Top App Header: Back button (on pushed sub-screens) or Brand Logo + Bell & Avatar */}
      {showTopBar && (!!user || !!onBack) && (
        <View style={s.appHeader}>
          {onBack ? (
            <TouchableOpacity
              activeOpacity={0.78}
              onPress={onBack}
              style={s.appHeaderBackBtn}
              accessibilityRole="button"
              accessibilityLabel={backLabel}
            >
              <Ionicons name="chevron-back" size={18} color={colors.ink} />
              <Text style={s.appHeaderBackText}>{backLabel}</Text>
            </TouchableOpacity>
          ) : (
            <View style={s.appHeaderLogo}>
              <BrandLogo width={108} height={48} />
            </View>
          )}

          {user ? (
            <View style={s.appHeaderActions}>
              <View ref={bellAnchorRef} collapsable={false}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleBellPress}
                  style={[s.appHeaderBellBtn, isBellOpen && s.appHeaderBellBtnActive]}
                  accessibilityRole="button"
                  accessibilityLabel={
                    unreadCount > 0
                      ? `Mở thông báo, có ${unreadCount} thông báo chưa xem`
                      : 'Mở thông báo'
                  }
                >
                  <Ionicons
                    name={isBellOpen ? 'notifications' : 'notifications-outline'}
                    size={21}
                    color={isBellOpen ? colors.blueDark : colors.ink}
                  />
                  {unreadCount > 0 && (
                    <View style={s.appHeaderBellBadge}>
                      <Text style={s.appHeaderBellBadgeText}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setProfileModalVisible(true)}
                style={s.appHeaderAvatarBtn}
                accessibilityRole="button"
                accessibilityLabel="Mở menu tài khoản"
              >
                <View style={s.appHeaderAvatar}>
                  <Text style={s.appHeaderAvatarText}>{userInitials}</Text>
                </View>
                <View style={s.appHeaderOnlineDot} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={s.appHeaderLogo}>
              <BrandLogo width={92} height={41} />
            </View>
          )}
        </View>
      )}

      {/* Profile & Logout Dialog */}
      {!!user && (
        <Modal
          visible={profileModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setProfileModalVisible(false)}
        >
          <Pressable style={s.profileModalOverlay} onPress={() => setProfileModalVisible(false)}>
            <Pressable style={s.profileModalCard} onPress={(e) => e.stopPropagation()}>
              <View style={s.profileModalTop}>
                <View style={s.profileModalAvatar}>
                  <Text style={s.profileModalAvatarText}>{userInitials}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <Text style={s.profileModalName} numberOfLines={1}>
                    {user.fullName || 'Người dùng V-Eval'}
                  </Text>
                  <Text style={s.profileModalEmail} numberOfLines={1}>
                    {user.email || ''}
                  </Text>
                  <View style={{ flexDirection: 'row', marginTop: 4 }}>
                    <Badge
                      label={user.role === 'parent' ? 'Phụ huynh' : 'Học sinh'}
                      variant={user.role === 'parent' ? 'purple' : 'blue'}
                      icon={user.role === 'parent' ? 'people' : 'school'}
                    />
                  </View>
                </View>
              </View>

              <View style={s.profileModalDivider} />

              <View style={s.profileModalActions}>
                <TouchableOpacity
                  style={s.profileActionBtn}
                  activeOpacity={0.7}
                  onPress={() => {
                    setProfileModalVisible(false);
                    router.push('/(tabs)/account');
                  }}
                >
                  <View style={[s.profileActionIconBox, { backgroundColor: '#EFF6FF' }]}>
                    <Ionicons name="person-outline" size={17} color={colors.blue} />
                  </View>
                  <Text style={s.profileActionText}>Tài khoản & Hồ sơ</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[s.profileActionBtn, s.profileActionBtnDanger]}
                  activeOpacity={0.7}
                  onPress={async () => {
                    setProfileModalVisible(false);
                    if (logout) await logout();
                  }}
                >
                  <View style={[s.profileActionIconBox, { backgroundColor: '#FEF2F2' }]}>
                    <Ionicons name="log-out-outline" size={17} color={colors.roseText} />
                  </View>
                  <Text style={[s.profileActionText, { color: colors.roseText }]}>Đăng xuất</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={s.profileModalCloseBtn}
                onPress={() => setProfileModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={s.profileModalCloseText}>Đóng</Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Modal>
      )}

      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          resource ? (
            <RefreshControl
              refreshing={resource.loading}
              onRefresh={resource.reload}
              tintColor={colors.blue}
            />
          ) : undefined
        }
      >
        {!hideHeader && !!title && (
          <View style={s.pageHeader}>
            <View style={{ flex: 1, gap: 3 }}>
              {eyebrow ? (
                <View style={s.pageEyebrowRow}>
                  <View style={s.pageEyebrowDot} />
                  <Text style={s.pageEyebrowText}>{String(eyebrow).toUpperCase()}</Text>
                </View>
              ) : null}
              <Text style={s.pageTitle}>{title}</Text>
              {subtitle && <Text style={s.pageSubtitle}>{subtitle}</Text>}
            </View>
            {headerRight && <View style={s.headerRightContainer}>{headerRight}</View>}
          </View>
        )}

        {resource?.error ? (
          <Card style={s.errorCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="alert-circle" size={24} color={colors.rose} />
              <Title style={{ color: colors.roseText }}>Chưa thể tải dữ liệu</Title>
            </View>
            <Body style={{ color: colors.roseText }}>{resource.error}</Body>
            <Button title="Thử lại" onPress={resource.reload} secondary icon="refresh" />
          </Card>
        ) : resource?.loading && resource.data === null ? (
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color={colors.blue} />
            <Body style={{ textAlign: 'center', marginTop: 12 }}>Đang kết nối hệ thống V-Eval…</Body>
          </View>
        ) : (
          children
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg
  },
  bgBackdropContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden'
  },
  bgTopBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bg
  },
  bgOrb1: {
    position: 'absolute',
    top: -50,
    left: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(219, 234, 254, 0.45)'
  },
  bgOrb2: {
    position: 'absolute',
    top: 30,
    right: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(224, 231, 255, 0.4)'
  },
  // Top App Header
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 8 : 12,
    paddingBottom: 10,
    minHeight: 62,
    backgroundColor: 'transparent',
    zIndex: 10
  },
  appHeaderLogo: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  appHeaderBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 42,
    paddingLeft: 10,
    paddingRight: 15,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 6
      },
      android: {
        elevation: 2.5
      },
      web: {
        boxShadow: '0 3px 8px rgba(15, 23, 42, 0.07)'
      }
    })
  },
  appHeaderBackText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.1
  },
  appHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  appHeaderBellBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 6
      },
      android: {
        elevation: 2.5
      },
      web: {
        boxShadow: '0 3px 8px rgba(15, 23, 42, 0.07)'
      }
    })
  },
  appHeaderBellBtnActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE'
  },
  appHeaderBellBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 19,
    height: 19,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: colors.rose,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  appHeaderBellBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 11
  },
  appHeaderAvatarBtn: {
    position: 'relative'
  },
  appHeaderAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#1D4ED8',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#1D4ED8',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.22,
        shadowRadius: 6
      },
      android: {
        elevation: 3
      },
      web: {
        boxShadow: '0 3px 10px rgba(29, 78, 216, 0.24)'
      }
    })
  },
  appHeaderAvatarText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5
  },
  appHeaderOnlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF'
  },
  // Profile & Logout Modal
  profileModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24
  },
  profileModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    width: '100%',
    maxWidth: 360,
    gap: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 20
      },
      android: {
        elevation: 12
      },
      web: {
        boxShadow: '0 16px 36px rgba(15, 23, 42, 0.2)'
      }
    })
  },
  profileModalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14
  },
  profileModalAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1D4ED8',
    alignItems: 'center',
    justifyContent: 'center'
  },
  profileModalAvatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  profileModalName: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink
  },
  profileModalEmail: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 1
  },
  profileModalDivider: {
    height: 1,
    backgroundColor: '#F1F5F9'
  },
  profileModalActions: {
    gap: 8
  },
  profileActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    gap: 10
  },
  profileActionBtnDanger: {
    backgroundColor: '#FEF2F2'
  },
  profileActionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  profileActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
    flex: 1
  },
  profileModalCloseBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    marginTop: 2
  },
  profileModalCloseText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 104 : 96,
    gap: 16,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center'
  },
  pageHeader: {
    paddingTop: 6,
    paddingBottom: 4,
    gap: 5
  },
  pageEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 1
  },
  pageEyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.blue
  },
  pageEyebrowText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.blue,
    letterSpacing: 1.1
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.7,
    lineHeight: 35
  },
  pageSubtitle: {
    fontSize: 13.5,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 2,
    lineHeight: 19
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.2
  },
  body: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 20
  },
  label: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '600',
    letterSpacing: 0.2
  },
  card: {
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10
      },
      android: {
        elevation: 2.5
      },
      web: {
        boxShadow: '0 4px 16px -2px rgba(15, 23, 42, 0.05)'
      }
    })
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  metric: {
    flex: 1,
    gap: 4
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.5
  },
  metricSubtext: {
    fontSize: 11,
    color: colors.muted
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start'
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700'
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 36,
    gap: 10,
    borderStyle: 'dashed'
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.blueLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4
  },
  errorCard: {
    borderColor: '#FCA5A5',
    backgroundColor: colors.roseLight
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center'
  },
  button: {
    backgroundColor: colors.blueDark,
    borderRadius: 16,
    minHeight: 52,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    ...Platform.select({
      ios: {
        shadowColor: colors.blueDark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.32,
        shadowRadius: 8
      },
      android: {
        elevation: 4
      },
      web: {
        boxShadow: '0 4px 14px -1px rgba(29, 78, 216, 0.32)'
      }
    })
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }]
  },
  buttonDisabled: {
    opacity: 0.52
  },
  secondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4
      },
      android: {
        elevation: 1
      },
      web: {
        boxShadow: '0 2px 6px 0 rgba(15, 23, 42, 0.05)'
      }
    })
  },
  dangerBtn: {
    backgroundColor: colors.roseLight,
    borderWidth: 1.5,
    borderColor: '#FECACA'
  },
  buttonText: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 0.2
  },
  buttonTextSecondary: {
    color: '#1E293B'
  },
  buttonTextDanger: {
    color: colors.roseText
  },
  btnIconBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  btnIconBoxSecondary: {
    backgroundColor: '#EFF6FF'
  },
  btnIconBoxDanger: {
    backgroundColor: '#FEE2E2'
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    fontSize: 15,
    color: colors.ink
  },
  chip: {
    borderRadius: 14,
    padding: 14,
    backgroundColor: colors.blueLight,
    borderWidth: 1,
    borderColor: colors.blueBorder
  },
  headerRightContainer: {
    justifyContent: 'center'
  }
});
