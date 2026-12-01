# [01/12/2026]

- Bổ sung **Chuông thông báo kế bên Avatar** trên Top App Header toàn ứng dụng (`src/components/ui.jsx`) với huy hiệu đếm số thông báo chưa xem (`unreadCount`, rút gọn `9+`).
- Thiết kế **Trung tâm Thông báo & Chi tiết thông báo tối giản** (`src/components/NotificationCenterModal.jsx`):
  - Giảm tối đa màu sắc, sử dụng bảng màu trắng/xám Slate sạch sẽ (`#FFFFFF`, `#F8FAFC`, `#E2E8F0`, chữ `#0F172A`/`#475569`), bỏ banner xanh đậm và các thẻ/huy hiệu nhiều màu.
  - Danh sách hỗ trợ lọc `Tất cả` / `Chưa xem` / `Đã xem`, nút `Đọc hết`, làm mới và chấm nhỏ đánh dấu mục chưa xem.
  - Chạm vào thông báo mở màn **Chi tiết thông báo** tối giản hiển thị nội dung đầy đủ (đã làm sạch ký hiệu kỹ thuật qua `src/utils/alerts.js`), thông tin học sinh (phụ huynh), lời nhắn giáo viên (`resolutionNotes`) và trạng thái đã xem.
- **Xóa tab Cảnh báo thừa** ở thanh bottom tabs (`src/app/(tabs)/_layout.jsx`) và gỡ bỏ các file không còn dùng (`src/app/(tabs)/alerts.jsx`, `StudentAlertsScreen.jsx`, `ParentAlertsScreen.jsx`), gom gọn thanh tab còn 4 mục cho Học sinh (`Tiến độ`, `Lịch học`, `Dự báo`, `Tài khoản`) và 2 mục cho Phụ huynh (`Các con`, `Tài khoản`).
- **Đồng bộ & Lưu trạng thái đã xem** qua `NotificationProvider` (`src/context/NotificationContext.jsx`, gắn tại `src/app/_layout.jsx`):
  - **Học sinh**: Tự động cập nhật state tức thì (optimistic) và gọi API Backend `PATCH /api/practice/early-warnings/{alertId}/read?studentId={studentId}` lưu vĩnh viễn vào Database.
  - **Phụ huynh**: Lưu bền vững trên thiết bị qua `readAlertsStorage` (`src/services/storage.js` dùng `SecureStore` / `localStorage`) do DTO phụ huynh chưa có endpoint `PATCH /read`.
- Kiểm thử đạt 100%: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 18/18 unit tests đạt (gồm `tests/alerts.test.js`), `npm run export:web` thành công. Không sửa Backend hay Web Client; chưa thực hiện Git add/commit/push.
