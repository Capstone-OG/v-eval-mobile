# [01/12/2026]

- Chuẩn hóa **nút Back nổi khối ở góc trái Top App Header** (`src/components/ui.jsx`) và áp dụng đồng bộ cho **Đổi mật khẩu** (`AccountSecurityScreen.jsx`) & **Quên / Đặt lại mật khẩu** (`ForgotPasswordScreen.jsx`):
  - `Page` hỗ trợ prop `onBack` hiển thị nút pill `‹ Quay lại` bo tròn cao `42px` (nền trắng, viền mảnh, bóng đổ đồng bộ nút Chuông & Avatar; khi chưa đăng nhập tự hiển thị logo nhỏ đối xứng bên phải).
  - Bỏ hoàn toàn dòng chữ quay lại lẻ dưới tiêu đề trang và nút quay lại thừa ở cuối thẻ `ForgotPasswordScreen`; tự dọn sạch OTP/mật khẩu tạm khi bấm quay lại.
- Hoàn thiện **Hồ sơ cá nhân** (`AccountScreen.jsx`: Popup Modal chỉnh sửa tách backdrop hết giật iOS, Lịch chọn Ngày thi dự kiến khóa ngày quá khứ), **Đổi mật khẩu** (`AccountSecurityScreen.jsx`) và **Top App Header** (`ui.jsx`, logo `108×48` thẳng lề trái, chuông & avatar `42×42`).
- Kiểm thử đạt 100%: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 19/19 unit tests đạt, `npm run export:web` xuất bản 15 bundles thành công. Không sửa Backend hay Web Client.

- Mobile LAN connection: corrected local API IP to 192.168.2.14:5212 after Wi-Fi IP changed; host LAN API check returned HTTP 200. No BE changes; restart Expo/reload app to use updated .env.

- Functional checkpoint: version Expo project configuration, branding and developer setup; lint/JS checks, 19 tests and web export passed. Local env/build files excluded; no push.

- Functional checkpoint: mobile authentication/session/API adapters and 19 contract tests; lint/JS checks and web export passed. Registration school/goal persistence limitation documented after BE rollback; no backend changes or push.

- Functional checkpoint: mobile progress, weekly schedule, forecast, parent summaries and tab routes with onboarding/source/gap guides. Final tree passed lint, JS checks, 19 tests and web export; no BE/Web changes and no push.
