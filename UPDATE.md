# [02/12/2026]

- Thu gọn **Menu Avatar** trong Top App Header (`src/components/ui.jsx`) thành **Dropdown Menu mảnh kiểu select** (`248px`) sổ xuống ngay dưới nút Avatar:
  - Neo chính xác dưới nút Avatar bằng `measureInWindow` (có fallback `useSafeAreaInsets`), mũi tên nhọn căn thẳng tâm Avatar, nền phủ tối `rgba(15, 23, 42, 0.42)`, hiệu ứng trượt `Animated.spring`, chạm ra ngoài hoặc bấm lại Avatar để đóng ngay.
  - Loại bỏ nút `×`, avatar lặp lại và các thẻ con to giống popup; giữ phần đầu định danh gọn (họ tên, nhãn vai trò, email) và 3 dòng chọn mảnh (**Tài khoản & Hồ sơ**, **Đổi mật khẩu**, **Đăng xuất**).
- Đã commit cục bộ phần **Dropdown Thông báo** (`7463ef0`).
- Kiểm thử đạt 100%: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 19/19 unit tests đạt, `npm run export:web` xuất bản 15 bundles thành công. Không sửa Backend hay Web Client.
