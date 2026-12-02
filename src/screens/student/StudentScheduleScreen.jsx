import { ToastViewport } from '../../context/ToastContext';
import React, { useState, useMemo } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../context/SessionContext';
import { useResource } from '../../hooks/useResource';
import { Badge, Body, Button, Card, Page, Title, colors } from '../../components/ui';
import { date } from '../../utils/format';

const localDateStr = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;

export default function StudentScheduleScreen() {
  const { user, api } = useSession();

  const now = new Date();
  const todayStr = useMemo(() => localDateStr(new Date()), []);

  // Selected date and week anchor (default to today)
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [weekAnchorDate, setWeekAnchorDate] = useState(() => new Date());

  // Month picker dropdown modal state (collapsed by default, opens on tap, dismisses on outside tap)
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(now.getFullYear());
  const [pickerMonth, setPickerMonth] = useState(now.getMonth());

  // Active session for centered detail popup
  const [activeSession, setActiveSession] = useState(null);

  // Compute 7 days of the currently active week
  const currentWeekDays = useMemo(() => {
    const anchor = new Date(weekAnchorDate);
    const monday = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

    const dayShorts = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const dayFulls = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
    const days = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = localDateStr(d);

      days.push({
        dateStr,
        dayNumber: d.getDate(),
        dayLabel: dayShorts[i],
        fullDayLabel: dayFulls[i],
        dateFormatted: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(
          2,
          '0'
        )}`,
        isToday: dateStr === todayStr,
        month: d.getMonth(),
        year: d.getFullYear()
      });
    }
    return days;
  }, [weekAnchorDate, todayStr]);

  // Active month/year for display in week header
  const weekMidDate = currentWeekDays[3] || currentWeekDays[0];
  const displayMonth = weekMidDate ? weekMidDate.month : now.getMonth();
  const displayYear = weekMidDate ? weekMidDate.year : now.getFullYear();

  // Compute Month Grid for the Month Picker Modal
  const pickerMonthData = useMemo(() => {
    const firstDay = new Date(pickerYear, pickerMonth, 1);
    const lastDay = new Date(pickerYear, pickerMonth + 1, 0);

    const start = new Date(firstDay);
    const dayOfWeek = (start.getDay() + 6) % 7; // 0 = Mon, 6 = Sun
    start.setDate(start.getDate() - dayOfWeek);

    const end = new Date(lastDay);
    const endDayOfWeek = (end.getDay() + 6) % 7;
    end.setDate(end.getDate() + (6 - endDayOfWeek));

    const days = [];
    const cur = new Date(start);
    while (cur <= end) {
      const dateStr = localDateStr(cur);
      days.push({
        dateStr,
        dayNumber: cur.getDate(),
        isCurrentMonth: cur.getMonth() === pickerMonth,
        isToday: dateStr === todayStr
      });
      cur.setDate(cur.getDate() + 1);
    }

    return {
      from: localDateStr(start),
      to: localDateStr(end),
      days
    };
  }, [pickerYear, pickerMonth, todayStr]);

  // Query range covers the active week and active month
  const queryRange = useMemo(() => {
    const weekFrom = currentWeekDays[0]?.dateStr || todayStr;
    const weekTo = currentWeekDays[6]?.dateStr || todayStr;
    const monthFrom = pickerMonthData.from;
    const monthTo = pickerMonthData.to;

    const from = weekFrom < monthFrom ? weekFrom : monthFrom;
    const to = weekTo > monthTo ? weekTo : monthTo;

    return { from, to };
  }, [currentWeekDays, pickerMonthData, todayStr]);

  const resource = useResource(
    () =>
      user.role === 'parent' ? null : api.timetable(user.id, queryRange.from, queryRange.to),
    `${user.id}:${queryRange.from}:${queryRange.to}`
  );

  const sessions = useMemo(() => {
    const rawSessions = resource.data?.sessions || [];
    return [...rawSessions].sort((a, b) =>
      `${a.sessionDate}${a.startTime}`.localeCompare(`${b.sessionDate}${b.startTime}`)
    );
  }, [resource.data?.sessions]);

  // Map of sessions per date
  const sessionsByDate = useMemo(() => {
    const map = new Map();
    sessions.forEach((s) => {
      const d = String(s.sessionDate || '').slice(0, 10);
      const list = map.get(d) || [];
      list.push(s);
      map.set(d, list);
    });
    return map;
  }, [sessions]);

  // Active selected date
  const activeDate = selectedDate || todayStr;

  // Sessions for active day
  const activeDaySessions = useMemo(() => {
    return sessionsByDate.get(activeDate) || [];
  }, [sessionsByDate, activeDate]);

  // Week navigation
  const shiftWeek = (deltaDays) => {
    setWeekAnchorDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + deltaDays);
      return next;
    });
  };

  const goToToday = () => {
    const today = new Date();
    setWeekAnchorDate(today);
    setSelectedDate(todayStr);
    setPickerYear(today.getFullYear());
    setPickerMonth(today.getMonth());
  };

  // Select a date from week strip
  const handleSelectDay = (dayStr) => {
    setSelectedDate(dayStr);
  };

  // Select a date from month picker
  const handleSelectDateFromPicker = (dayStr) => {
    setSelectedDate(dayStr);
    setWeekAnchorDate(new Date(dayStr));
    setIsMonthPickerOpen(false);
  };

  // Month navigation in picker
  const handlePrevPickerMonth = () => {
    if (pickerMonth === 0) {
      setPickerMonth(11);
      setPickerYear((y) => y - 1);
    } else {
      setPickerMonth((m) => m - 1);
    }
  };

  const handleNextPickerMonth = () => {
    if (pickerMonth === 11) {
      setPickerMonth(0);
      setPickerYear((y) => y + 1);
    } else {
      setPickerMonth((m) => m + 1);
    }
  };

  if (user.role === 'parent') return <Redirect href="/(tabs)" />;

  const statusMap = {
    SCHEDULED: { label: 'Sắp diễn ra', variant: 'blue' },
    COMPLETED: { label: 'Đã hoàn thành', variant: 'green' },
    CANCELLED: { label: 'Đã hủy', variant: 'red' }
  };

  const getDayOfWeekName = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const names = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    return names[d.getDay()] || '';
  };

  return (
    <Page
      eyebrow="LỊCH HỌC TRỰC TIẾP"
      title="Thời khóa biểu"
      subtitle="Theo dõi lịch tuần và chi tiết ca học trực tiếp tại cơ sở."
      resource={resource}
    >
      {/* 1. Compact Week Calendar Card (Lịch tuần mặc định gọn gàng) */}
      <Card style={localStyles.weekCalendarCard}>
        {/* Top Header Row: Month Selector Pill + Week Navigation Buttons */}
        <View style={localStyles.weekHeaderRow}>
          {/* Month Selector Pill: Tap to open Month Picker */}
          <TouchableOpacity
            onPress={() => {
              setPickerYear(displayYear);
              setPickerMonth(displayMonth);
              setIsMonthPickerOpen(true);
            }}
            activeOpacity={0.7}
            style={localStyles.monthSelectorPill}
            accessibilityLabel="Mở lịch tháng"
          >
            <View style={localStyles.monthIconCircle}>
              <Ionicons name="calendar" size={14} color={colors.blue} />
            </View>
            <Text style={localStyles.monthSelectorText}>
              Tháng {displayMonth + 1}, {displayYear}
            </Text>
            <Ionicons name="chevron-down" size={14} color={colors.muted} />
          </TouchableOpacity>

          {/* Week Navigation */}
          <View style={localStyles.navButtonsRow}>
            <TouchableOpacity
              onPress={() => shiftWeek(-7)}
              style={localStyles.navIconBtn}
              accessibilityLabel="Tuần trước"
            >
              <Ionicons name="chevron-back" size={18} color={colors.ink} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={goToToday}
              style={[
                localStyles.todayBtn,
                activeDate === todayStr && localStyles.todayBtnActive
              ]}
            >
              <Text
                style={[
                  localStyles.todayBtnText,
                  activeDate === todayStr && localStyles.todayBtnTextActive
                ]}
              >
                Hôm nay
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => shiftWeek(7)}
              style={localStyles.navIconBtn}
              accessibilityLabel="Tuần sau"
            >
              <Ionicons name="chevron-forward" size={18} color={colors.ink} />
            </TouchableOpacity>
          </View>
        </View>

        {/* 7-Day Week Strip (T2 -> CN) */}
        <View style={localStyles.weekStripRow}>
          {currentWeekDays.map((item) => {
            const isSelected = activeDate === item.dateStr;
            const hasSessions = (sessionsByDate.get(item.dateStr) || []).length > 0;

            return (
              <TouchableOpacity
                key={item.dateStr}
                onPress={() => handleSelectDay(item.dateStr)}
                activeOpacity={0.8}
                style={[
                  localStyles.weekDayPill,
                  isSelected && localStyles.weekDayPillSelected,
                  item.isToday && !isSelected && localStyles.weekDayPillToday
                ]}
              >
                <Text
                  style={[
                    localStyles.weekDayLabel,
                    isSelected && localStyles.weekDayTextSelected,
                    item.isToday && !isSelected && { color: colors.blue }
                  ]}
                >
                  {item.dayLabel}
                </Text>
                <Text
                  style={[
                    localStyles.weekDayNumber,
                    isSelected && localStyles.weekDayTextSelected,
                    item.isToday && !isSelected && { color: colors.blue, fontWeight: '800' }
                  ]}
                >
                  {item.dayNumber}
                </Text>
                {/* Session indicator dot */}
                <View
                  style={[
                    localStyles.weekDayDot,
                    hasSessions && localStyles.weekDayDotActive,
                    isSelected && { backgroundColor: '#FFFFFF' }
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Integrated Selected Date Footer */}
        <View style={localStyles.calendarFooter}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={localStyles.calendarFooterDot} />
            <Text style={localStyles.calendarFooterDate}>
              {getDayOfWeekName(activeDate)}, {date(activeDate)}
            </Text>
            {activeDate === todayStr && (
              <Badge label="Hôm nay" variant="blue" style={{ paddingVertical: 1, paddingHorizontal: 6 }} />
            )}
          </View>

          <Text style={localStyles.calendarFooterCount}>
            {activeDaySessions.length ? `${activeDaySessions.length} ca học` : 'Không có ca học'}
          </Text>
        </View>
      </Card>

      {/* 2. Session Cards for Selected Day */}
      {resource.loading ? (
        <Card style={localStyles.centerLoadingCard}>
          <Body>Đang đồng bộ dữ liệu thời khóa biểu…</Body>
        </Card>
      ) : resource.error ? (
        <Card style={localStyles.errorCard}>
          <Body style={{ color: colors.roseText }}>{resource.error}</Body>
          <Button title="Thử lại" onPress={resource.reload} secondary icon="refresh" />
        </Card>
      ) : activeDaySessions.length ? (
        activeDaySessions.map((session, index) => {
          const rawStatus = (session.sessionStatus || session.status || 'SCHEDULED').toUpperCase();
          const statusConfig = statusMap[rawStatus] || {
            label: 'Chưa cập nhật',
            variant: 'neutral'
          };
          const timeRange = `${String(session.startTime || '').slice(0, 5)} – ${String(
            session.endTime || ''
          ).slice(0, 5)}`;
          const isCompleted = rawStatus === 'COMPLETED';
          const isSpecial = session.isRemedial || session.isMakeupSession || session.isSubstituteTeacher;

          return (
            <TouchableOpacity
              key={session.sessionId || `session-${index}`}
              activeOpacity={0.88}
              onPress={() => setActiveSession(session)}
            >
              <Card
                style={[
                  localStyles.sessionCard,
                  {
                    borderLeftColor: isCompleted
                      ? colors.emerald
                      : isSpecial
                        ? colors.amber
                        : colors.blue
                  }
                ]}
              >
                {/* Top Row: Time Range + Badges */}
                <View style={localStyles.sessionHeaderRow}>
                  <View style={localStyles.timeBadge}>
                    <Ionicons name="time-outline" size={14} color={colors.blue} />
                    <Text style={localStyles.timeText}>{timeRange}</Text>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    {session.isRemedial && <Badge label="Phụ đạo" variant="purple" />}
                    {(session.isMakeupSession || session.isSubstituteTeacher) && (
                      <Badge
                        label={session.isMakeupSession ? 'Học bù' : 'Dạy thay'}
                        variant="amber"
                      />
                    )}
                    <Badge label={statusConfig.label} variant={statusConfig.variant} />
                  </View>
                </View>

                {/* Topic Title */}
                <Title style={localStyles.topicTitle}>
                  {session.topicTitle || session.skillName || session.className || 'Buổi học'}
                </Title>

                {/* Subtype hint */}
                <Text style={localStyles.sessionSubtype}>
                  {session.isRemedial
                    ? '🎯 Phụ đạo nhóm nhỏ & khắc phục lỗ hổng ZPD'
                    : '📖 Chữa đề thực chiến & rèn kỹ năng chuẩn hóa'}
                </Text>

                {/* Meta Items Grid */}
                <View style={localStyles.metaGrid}>
                  <View style={localStyles.metaItem}>
                    <Ionicons name="business-outline" size={15} color={colors.muted} />
                    <Text style={localStyles.metaText} numberOfLines={1}>
                      Phòng: {session.room || 'Chưa xếp phòng'}
                    </Text>
                  </View>

                  <View style={localStyles.metaItem}>
                    <Ionicons name="school-outline" size={15} color={colors.muted} />
                    <Text style={localStyles.metaText} numberOfLines={1}>
                      Lớp: {session.className || 'Chưa có tên lớp'}
                    </Text>
                  </View>

                  <View style={[localStyles.metaItem, { width: '100%' }]}>
                    <Ionicons name="person-outline" size={15} color={colors.muted} />
                    <Text style={localStyles.metaText} numberOfLines={1}>
                      GV: {session.teacherName || session.primaryTeacherName || 'Chưa có thông tin'}
                    </Text>
                  </View>
                </View>

                {/* Tap Prompt Footer */}
                <View style={localStyles.cardActionFooter}>
                  <Text style={localStyles.cardActionPrompt}>Chạm xem thông tin chi tiết</Text>
                  <Ionicons name="chevron-forward" size={14} color={colors.blue} />
                </View>
              </Card>
            </TouchableOpacity>
          );
        })
      ) : (
        /* Empty Day State */
        <Card style={localStyles.emptyDayCard}>
          <View style={localStyles.emptyDayIconCircle}>
            <Ionicons name="sunny-outline" size={28} color={colors.blue} />
          </View>
          <Title style={{ fontSize: 15, textAlign: 'center' }}>
            Không có ca học nào trong ngày này
          </Title>
          <Body style={{ fontSize: 12, textAlign: 'center', maxWidth: 300 }}>
            Bạn có thể chạm vào các ngày có chấm tròn trên lịch tuần hoặc bấm mở Lịch tháng để xem các ngày khác.
          </Body>
        </Card>
      )}

      {/* 4. Month Picker Dropdown Modal (Sổ ra khi bấm vào tháng, tắt khi bấm ra ngoài) */}
      <Modal
        visible={isMonthPickerOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setIsMonthPickerOpen(false)}
      >
        <Pressable
          style={localStyles.pickerOverlay}
          onPress={() => setIsMonthPickerOpen(false)}
        >
          <Pressable
            style={localStyles.pickerCard}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Picker Header */}
            <View style={localStyles.pickerHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="calendar" size={18} color={colors.blue} />
                <Title style={{ fontSize: 16 }}>
                  Tháng {pickerMonth + 1}, {pickerYear}
                </Title>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <TouchableOpacity
                  onPress={handlePrevPickerMonth}
                  style={localStyles.pickerNavBtn}
                  accessibilityLabel="Tháng trước"
                >
                  <Ionicons name="chevron-back" size={16} color={colors.ink} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleNextPickerMonth}
                  style={localStyles.pickerNavBtn}
                  accessibilityLabel="Tháng sau"
                >
                  <Ionicons name="chevron-forward" size={16} color={colors.ink} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setIsMonthPickerOpen(false)}
                  style={localStyles.pickerCloseBtn}
                  accessibilityLabel="Đóng lịch tháng"
                >
                  <Ionicons name="close" size={18} color={colors.muted} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Weekday Labels Header: T2, T3, T4, T5, T6, T7, CN */}
            <View style={localStyles.pickerWeekdayRow}>
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((dayName, idx) => (
                <View key={idx} style={localStyles.pickerWeekdayCol}>
                  <Text
                    style={[
                      localStyles.pickerWeekdayText,
                      (idx === 5 || idx === 6) && { color: colors.blue }
                    ]}
                  >
                    {dayName}
                  </Text>
                </View>
              ))}
            </View>

            {/* 7-Column Month Days Grid */}
            <View style={localStyles.pickerGrid}>
              {pickerMonthData.days.map((item) => {
                const isSelected = activeDate === item.dateStr;
                const hasSessions = (sessionsByDate.get(item.dateStr) || []).length > 0;

                return (
                  <TouchableOpacity
                    key={item.dateStr}
                    onPress={() => handleSelectDateFromPicker(item.dateStr)}
                    activeOpacity={0.7}
                    style={[
                      localStyles.pickerCell,
                      isSelected && localStyles.pickerCellSelected,
                      item.isToday && !isSelected && localStyles.pickerCellToday
                    ]}
                  >
                    <Text
                      style={[
                        localStyles.pickerCellText,
                        !item.isCurrentMonth && localStyles.pickerCellTextDim,
                        isSelected && localStyles.pickerCellTextSelected,
                        item.isToday && !isSelected && localStyles.pickerCellTextToday
                      ]}
                    >
                      {item.dayNumber}
                    </Text>

                    {/* Dot indicator */}
                    {hasSessions ? (
                      <View
                        style={[
                          localStyles.pickerDot,
                          isSelected && { backgroundColor: '#FFFFFF' }
                        ]}
                      />
                    ) : (
                      <View style={localStyles.pickerDotEmpty} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Picker Footer Hint */}
            <View style={localStyles.pickerFooter}>
              <Text style={localStyles.pickerFooterHint}>
                Chạm vào ngày để xem ca học · Chạm ra ngoài để đóng
              </Text>
            </View>
          </Pressable>
        </Pressable>
        <ToastViewport />
      </Modal>

      {/* 5. Clean, Web-Aligned Centered Detail Modal (Khớp giao diện Web ScheduleSessionDialog) */}
      <Modal
        visible={!!activeSession}
        animationType="fade"
        transparent
        onRequestClose={() => setActiveSession(null)}
      >
        <Pressable
          style={localStyles.modalOverlay}
          onPress={() => setActiveSession(null)}
        >
          <Pressable
            style={localStyles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            {activeSession && (
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* 1. Executive Navy/Blue Header Banner */}
                <View style={localStyles.modalBanner}>
                  <View style={localStyles.bannerTopRow}>
                    <View style={localStyles.bannerBadgeGroup}>
                      <View style={localStyles.sessionNoBadge}>
                        <Text style={localStyles.sessionNoText}>
                          Buổi {activeSession.sessionNo || 1}
                        </Text>
                      </View>
                      <View style={localStyles.categoryBadge}>
                        <Text style={localStyles.categoryBadgeText}>
                          {activeSession.isRemedial ? 'Phụ đạo ZPD' : 'Chữa đề & Lớp học'}
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      onPress={() => setActiveSession(null)}
                      style={localStyles.bannerCloseBtn}
                      accessibilityLabel="Đóng chi tiết buổi học"
                    >
                      <Ionicons name="close" size={18} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>

                  <Text style={localStyles.bannerTitle}>
                    {activeSession.topicTitle || activeSession.skillName || 'Chữa đề & phụ đạo tại lớp'}
                  </Text>

                  <Text style={localStyles.bannerSubtitle}>
                    Chi tiết lịch học, vị trí phòng học và tiến độ buổi học trực tiếp
                  </Text>
                </View>

                {/* 2. Unified, Clean Body Cards (Cohesive Slate Palette matching Web) */}
                <View style={localStyles.modalBody}>
                  {/* Row 1: Ngày học & Khung giờ học */}
                  <View style={localStyles.dialogGridRow}>
                    {/* Ngày học */}
                    <View style={localStyles.dialogHalfCard}>
                      <View style={localStyles.dialogIconBox}>
                        <Ionicons name="calendar-outline" size={17} color={colors.blue} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={localStyles.dialogCardLabel}>NGÀY HỌC</Text>
                        <Text style={localStyles.dialogCardValue} numberOfLines={1}>
                          {getDayOfWeekName(activeSession.sessionDate)}, {date(activeSession.sessionDate)}
                        </Text>
                      </View>
                    </View>

                    {/* Khung giờ */}
                    <View style={localStyles.dialogHalfCard}>
                      <View style={localStyles.dialogIconBox}>
                        <Ionicons name="time-outline" size={17} color={colors.blue} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={localStyles.dialogCardLabel}>KHUNG GIỜ</Text>
                        <Text style={[localStyles.dialogCardValue, { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }]} numberOfLines={1}>
                          {activeSession.startTime} – {activeSession.endTime}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Row 2: Lớp học & Cơ sở */}
                  <View style={localStyles.dialogFullCard}>
                    <View style={localStyles.dialogFullCardHeader}>
                      <Text style={localStyles.dialogSectionTag}>LỚP HỌC CỦA BẠN</Text>
                      <View style={localStyles.campusPill}>
                        <Ionicons name="location-outline" size={12} color={colors.blue} />
                        <Text style={localStyles.campusPillText}>Trực tiếp tại cơ sở</Text>
                      </View>
                    </View>
                    <Text style={localStyles.dialogClassTitle}>
                      {activeSession.className || 'Chưa cập nhật tên lớp'}
                    </Text>
                  </View>

                  {/* Row 3: Phòng học & Giảng viên phụ trách */}
                  <View style={localStyles.dialogGridRow}>
                    {/* Phòng học */}
                    <View style={localStyles.dialogHalfCard}>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={localStyles.dialogCardLabel}>PHÒNG HỌC</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                          <Text style={localStyles.roomPillText}>
                            Phòng {activeSession.room || '---'}
                          </Text>
                          <Text style={localStyles.roomStatusText}>Sẵn sàng</Text>
                        </View>
                      </View>
                    </View>

                    {/* Giảng viên */}
                    <View style={localStyles.dialogHalfCard}>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={localStyles.dialogCardLabel}>GIẢNG VIÊN</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                          <View style={localStyles.teacherAvatarMini}>
                            <Ionicons name="person" size={12} color={colors.muted} />
                          </View>
                          <Text style={localStyles.teacherNameText} numberOfLines={1}>
                            {activeSession.teacherName || activeSession.primaryTeacherName || 'Chưa cập nhật'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* Row 4: Điểm danh buổi học */}
                  <View style={localStyles.attendanceCard}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons
                        name={
                          (activeSession.sessionStatus || activeSession.status) === 'COMPLETED'
                            ? 'checkmark-circle'
                            : 'time-outline'
                        }
                        size={17}
                        color={
                          (activeSession.sessionStatus || activeSession.status) === 'COMPLETED'
                            ? colors.emerald
                            : colors.blue
                        }
                      />
                      <Text style={localStyles.attendanceLabel}>Điểm danh buổi học</Text>
                    </View>
                    <Badge
                      label={
                        statusMap[(activeSession.sessionStatus || activeSession.status || '').toUpperCase()]?.label ||
                        'Sắp diễn ra'
                      }
                      variant={
                        (activeSession.sessionStatus || activeSession.status) === 'COMPLETED'
                          ? 'green'
                          : 'blue'
                      }
                    />
                  </View>

                  {/* Row 5: Lời nhắc chuẩn bị bài học (Socratic hint) */}
                  <View style={localStyles.prepCard}>
                    <Ionicons name="bulb-outline" size={17} color={colors.blue} style={{ marginTop: 1 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={localStyles.prepTitle}>Lời nhắc chuẩn bị</Text>
                      <Text style={localStyles.prepText}>
                        Học sinh nên hoàn thành bài luyện tập thích ứng ZPD trên Web V-Eval trước ca học để giáo viên hỗ trợ chữa bài tốt nhất.
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Close Button */}
                <View style={localStyles.dialogBottomActionWrap}>
                  <TouchableOpacity
                    activeOpacity={0.82}
                    onPress={() => setActiveSession(null)}
                    style={localStyles.dialogBottomCloseBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Đóng"
                  >
                    <Ionicons name="close-circle-outline" size={18} color="#E11D48" />
                    <Text style={localStyles.dialogBottomCloseText}>Đóng</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
        <ToastViewport />
      </Modal>
    </Page>
  );
}

const localStyles = StyleSheet.create({
  weekCalendarCard: {
    padding: 14,
    gap: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF'
  },
  weekHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  monthSelectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12
  },
  monthIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.blueLight,
    alignItems: 'center',
    justifyContent: 'center'
  },
  monthSelectorText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.ink
  },
  navButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  navIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  todayBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  todayBtnActive: {
    backgroundColor: colors.blueLight,
    borderColor: colors.blueBorder
  },
  todayBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.ink
  },
  todayBtnTextActive: {
    color: colors.blue
  },
  weekStripRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2
  },
  weekDayPill: {
    alignItems: 'center',
    justifyContent: 'center',
    width: `${100 / 7 - 2}%`,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  weekDayPillSelected: {
    backgroundColor: '#1D4ED8',
    borderColor: '#1D4ED8',
    ...Platform.select({
      ios: {
        shadowColor: '#1D4ED8',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.28,
        shadowRadius: 5
      },
      android: {
        elevation: 3
      }
    })
  },
  weekDayPillToday: {
    backgroundColor: '#EFF6FF',
    borderColor: colors.blue,
    borderWidth: 1.5
  },
  weekDayLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.3
  },
  weekDayNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 2
  },
  weekDayTextSelected: {
    color: '#FFFFFF'
  },
  weekDayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'transparent',
    marginTop: 3
  },
  weekDayDotActive: {
    backgroundColor: colors.blue
  },
  calendarFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9'
  },
  calendarFooterDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.blue
  },
  calendarFooterDate: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.ink
  },
  calendarFooterCount: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted
  },
  sessionCard: {
    padding: 16,
    gap: 10,
    borderLeftWidth: 4
  },
  sessionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.blueLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8
  },
  timeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.blue
  },
  topicTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink
  },
  sessionSubtype: {
    fontSize: 12,
    color: colors.muted,
    fontStyle: 'italic',
    marginTop: -4
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9'
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: '48%'
  },
  metaText: {
    fontSize: 12,
    color: colors.muted,
    flex: 1
  },
  cardActionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC'
  },
  cardActionPrompt: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.blue
  },
  centerLoadingCard: {
    alignItems: 'center',
    paddingVertical: 32
  },
  errorCard: {
    backgroundColor: colors.roseLight,
    borderColor: '#FCA5A5'
  },
  emptyDayCard: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 8,
    borderStyle: 'dashed'
  },
  emptyDayIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.blueLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4
  },
  // Month Picker Dropdown Modal
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  pickerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    width: '100%',
    maxWidth: 380,
    gap: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 18
      },
      android: {
        elevation: 14
      },
      web: {
        boxShadow: '0 16px 36px rgba(15, 23, 42, 0.22)'
      }
    })
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 4
  },
  pickerNavBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center'
  },
  pickerCloseBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4
  },
  pickerWeekdayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F1F5F9'
  },
  pickerWeekdayCol: {
    width: `${100 / 7}%`,
    alignItems: 'center'
  },
  pickerWeekdayText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted
  },
  pickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  pickerCell: {
    width: `${100 / 7}%`,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginVertical: 1
  },
  pickerCellSelected: {
    backgroundColor: colors.blue
  },
  pickerCellToday: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: colors.blue
  },
  pickerCellText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink
  },
  pickerCellTextDim: {
    color: '#CBD5E1'
  },
  pickerCellTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800'
  },
  pickerCellTextToday: {
    color: colors.blue,
    fontWeight: '800'
  },
  pickerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.blue,
    marginTop: 2
  },
  pickerDotEmpty: {
    width: 4,
    height: 4,
    marginTop: 2
  },
  pickerFooter: {
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC'
  },
  pickerFooterHint: {
    fontSize: 10,
    color: colors.muted
  },
  // Centered Detail Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 420,
    maxHeight: '88%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 24
      },
      android: {
        elevation: 20
      },
      web: {
        boxShadow: '0 20px 48px rgba(15, 23, 42, 0.28)'
      }
    })
  },
  modalBanner: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    gap: 8,
    backgroundColor: '#1E3A8A'
  },
  bannerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  bannerBadgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  sessionNoBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  sessionNoText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  categoryBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DBEAFE'
  },
  bannerCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.2,
    marginTop: 4
  },
  bannerSubtitle: {
    fontSize: 11,
    color: '#BFDBFE',
    fontWeight: '500',
    lineHeight: 16
  },
  modalBody: {
    padding: 16,
    gap: 10
  },
  dialogGridRow: {
    flexDirection: 'row',
    gap: 10
  },
  dialogHalfCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12
  },
  dialogIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  dialogCardLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 0.5
  },
  dialogCardValue: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 2
  },
  dialogFullCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    gap: 4
  },
  dialogFullCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  dialogSectionTag: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.blue,
    letterSpacing: 0.6
  },
  campusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6
  },
  campusPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.blue
  },
  dialogClassTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 2
  },
  roomPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.ink,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  roomStatusText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.emeraldText
  },
  teacherAvatarMini: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center'
  },
  teacherNameText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
    flex: 1
  },
  attendanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12
  },
  attendanceLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink
  },
  prepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 3,
    borderLeftColor: colors.blue
  },
  prepTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.ink
  },
  prepText: {
    fontSize: 11,
    color: colors.muted,
    lineHeight: 16,
    marginTop: 2
  },
  dialogBottomActionWrap: {
    paddingHorizontal: 16,
    paddingBottom: 16
  },
  dialogBottomCloseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFF1F2',
    borderWidth: 1.2,
    borderColor: '#FECDD3',
    borderRadius: 14,
    paddingVertical: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#E11D48',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 6
      },
      android: {
        elevation: 1
      },
      web: {
        boxShadow: '0 3px 10px rgba(225, 29, 72, 0.1)'
      }
    })
  },
  dialogBottomCloseText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#BE123C',
    letterSpacing: 0.2
  }
});
