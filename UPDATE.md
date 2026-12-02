# [02/12/2026]

- Đổi tên đồng bộ màn hình Dashboard học sinh (`src/screens/student/StudentProgressScreen.jsx`) và tab đầu tiên (`src/app/(tabs)/_layout.jsx`) sang **`Tổng quan`** (giữ nguyên `"Các con"` cho phụ huynh).
- Làm rõ thẻ **Chuỗi chuyên cần** trong `StudentProgressScreen.jsx`:
  - Chỉ hiển thị pill **`Giữ chuỗi`** khi đang có chuỗi (`currentStreak > 0 && hasStreakFreeze`); khi `0 ngày` hiển thị gọn **`Kỷ lục X`**.
  - Thêm dòng chú thích **`7 ngày qua · X/7 ngày`** ngay trên dải 7 vạch `weeklyActivityDays` và cân đối footer **`Tiến độ · X%`** ở thẻ `Chặng hoàn thành`.
- Kiểm thử đạt 100%: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 20/20 unit tests đạt, `npm run export:web` xuất bản 16 bundles thành công. Không sửa Backend hay Web Client.
