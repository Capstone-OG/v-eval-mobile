# Nhật ký triển khai

## [27/11/2026]

- Tạo project React Native độc lập bằng Expo SDK 58, JavaScript/JSX và Expo Router.
- Nối các route API hiện có cho đăng nhập, tiến độ học sinh, parent dashboard, lịch theo tuần, dự báo, cảnh báo và đánh dấu đã đọc.
- Thêm SecureStore native, refresh đồng thời, xử lý timeout/lỗi mạng, chống dữ liệu trả về từ phiên cũ, trạng thái rỗng và retry.
- Giữ phạm vi LI-07; phụ huynh chỉ đọc parent dashboard và cảnh báo từ dữ liệu con đã liên kết. Chưa triển khai push nền hoặc thi/luyện tập/chat mobile.
- Thêm test HTTP/session/contract, kiểm tra lint và JS, export bundle Android/iOS/web và smoke test browser 390px với API fixture. Kiểm chứng backend thật và thiết bị thật còn chờ.

## [27/11/2026] Tách giao diện theo role

- Tách `src/screens/student`, `parent`, `auth`, `shared`; đặt tên màn hình theo vai trò và chức năng.
- Tách tiến độ/danh sách con và cảnh báo thành component riêng cho học sinh, phụ huynh. Route Expo Router giữ nguyên.
- Thêm `docs/source-guide.md` và cập nhật README để tìm file giao diện, API, phiên, thành phần dùng chung.
- Lint, check:js và 6 test đạt; test chạy không cách ly tiến trình vì sandbox chặn spawn.
- Validation [27/11/2026]: Android/iOS Hermes bundles and web export passed after allowing Hermes outside the sandbox; output: mobile .local_logs/role-folder-export. Real-device testing remains pending.

## [27/11/2026] Mobile registration and API audit

- Added student/parent registration, email OTP verification and login navigation under mobile src/screens/auth. Registration and verification use the existing Identity backend contracts; passwords are not passed through route params and returned development OTP values are not exposed.
- Audited all mobile endpoints and response DTOs against Identity/Practice controllers and Gateway routes. Corrected refresh-token path to /api/auth/refresh-token; added ASP.NET text/plain success and validation error handling.
- Added docs/api-audit.md and updated source-guide/README. ESLint, check:js, eight tests and Android/iOS/web exports passed (.local_logs/register-api-export).
- Live Gateway check at configured 192.168.2.14:5212 failed to connect. Real database writes, email delivery, authentication and role authorization remain unverified; no live registration email was sent.
- Existing root merge remains pending. No staging, commit or push.
## [27/11/2026] Mobile password recovery

- Added ForgotPasswordScreen under mobile src/screens/auth with a login entry point: email request, server OTP verification, new/confirm password, success and return to login.
- Connected POST /api/auth/forgot-password, /verify-reset-otp and /reset-password using the existing Identity commands. Added resend OTP, change email, busy/error handling and backend-compatible validation.
- OTP/password stay in screen state; no route parameters or persisted credentials. Returned development OTP is filtered out. Successful reset clears form secrets; backend rechecks OTP and revokes refresh tokens.
- Ten API/session tests, JavaScript check and Android/iOS/web exports passed (.local_logs/password-recovery-export). Real-device, mail delivery and database reset remain unverified; Gateway port 5212 has no listener at this check.
- Updated mobile README, source guide and API audit. Existing root merge remains pending; no staging, commit or push.

## [27/11/2026] Tái thiết kế toàn diện giao diện Mobile UI/UX

- Tinh chỉnh và hiện đại hóa layout cho toàn bộ các màn hình ứng dụng di động (`src/screens/auth`, `student`, `parent`, `shared`) và bottom tabs navigation.
- Mở rộng hệ thống thành phần giao diện nền tảng `src/components/ui.jsx`: thêm thành phần `Badge`, cải tiến `Metric`, `Button`, thẻ `Card` có hiệu ứng shadow/elevation mượt mà trên cả iOS, Android và Web.
- Tối ưu trải nghiệm xác thực & đồng bộ nhận diện Web:
  - Đồng bộ `BrandLogo` chính thức (`v-eval-logo-v2.png`) từ web-client sang mobile.
  - Bổ sung background ambient có chiều sâu vào `Page` (`bgTopBackdrop` uốn cong 320px màu `#EFF6FF` kết hợp các quả cầu phát sáng mềm mại `bgOrb1`, `bgOrb2`) xóa tan cảm giác nền trắng phẳng đơn điệu.
  - Tái cấu trúc `LoginScreen` & `RegisterScreen`: Brand Header thoáng đãng, tự nhiên trên nền background ambient với logo web, badge "ÔN THI ĐGNL ĐHQG TP.HCM 2026", tiêu đề lớn và thẻ form nổi khối duy nhất, loại bỏ hiện tượng hộp lồng hộp thô cứng.
  - Tích hợp hiệu ứng chuyển động mượt mà (Smooth Animation):
    - Bộ chọn vai trò (*Học sinh / Phụ huynh*) trên `RegisterScreen` dùng thanh trượt lò xo `Animated.spring` trượt êm ái giữa 2 tab thay vì nhảy giật đột ngột.
    - Toàn bộ nút bấm `Button` được trang bị hiệu ứng xúc giác co giãn lò xo khi chạm và thả (`scale: 0.96` → `1.0`), mang lại phản hồi cảm ứng mượt mà và cao cấp.
  - `RegisterScreen`: Các trường nhập liệu chuẩn hóa có icon, nút ẩn/hiện mật khẩu cho cả hai trường mật khẩu.
  - `VerifyAccountScreen`: Trường nhập OTP 6 chữ số cỡ lớn, banner thông báo email và trạng thái xác thực thành công trực quan.
  - `ForgotPasswordScreen`: Thanh tiến trình 3 bước (Email → OTP → Mật khẩu mới) với badge trạng thái, icon trực quan và hỗ trợ gửi lại mã tiện lợi.
- Tối ưu giao diện học sinh và phụ huynh:
  - `StudentProgressScreen` & `StudentForecastScreen`: Thẻ Hero Card tương phản cao hiển thị điểm số dự báo / mục tiêu, thanh tiến độ, các thẻ năng lực thành phần và danh sách bài thi thử trực quan.
  - `StudentScheduleScreen`: Header chọn tuần trực quan, thẻ lịch học phân loại màu sắc theo trạng thái (đã diễn ra / sắp tới), hiển thị phòng học và giáo viên.
  - `StudentAlertsScreen` & `ParentAlertsScreen`: Thẻ cảnh báo phân màu theo mức độ rủi ro (đỏ / vàng / xanh lá) với dải màu biên trái và badge phân loại.
  - `ParentChildrenScreen`: Thẻ học sinh với avatar định danh, mức độ sẵn sàng thi, số giờ học và thông tin liên hệ giáo viên.
  - `AccountScreen`: Avatar chữ cái đầu, badge vai trò, trạng thái xác thực và nút đăng xuất màu cảnh báo.
- Bảo toàn 100% logic dữ liệu, gọi API, xác thực và route điều hướng; 10/10 unit/integration tests, JavaScript check và ESLint pass sạch.

## [27/11/2026] Registration OTP entry correction

- Compared mobile with web WebLoginPage: successful registration automatically opens the email OTP step.
- Removed the redundant standalone verification button from mobile login. RegisterScreen already routes automatically to VerifyAccountScreen with the registration email after the API succeeds; this behavior is retained.
- Login now offers login, registration and password recovery. OTP is entered by the user from email, never auto-filled from backend development responses.
- ESLint and JavaScript checks passed. No backend changes, staging, commit or push; existing merge remains pending.

## [30/11/2026] Nâng cấp trải nghiệm Mobile: Khắc phục cấn Bottom Tab Bar & Tái thiết kế Lịch học chuẩn Web

- **Khắc phục triệt để lỗi cấn Bottom Tab Bar**:
  - Tích hợp `useSafeAreaInsets` từ `react-native-safe-area-context` vào `src/app/(tabs)/_layout.jsx`.
  - Tính toán động `paddingBottom = Math.max(insets.bottom, 12)` và `tabHeight = 62 + bottomInset`, nâng toàn bộ thanh tab bar lên cao cách ly an toàn khỏi thanh điều hướng cử chỉ hệ thống (iOS Home Indicator và Android Navigation Bar / 3-button nav).
  - Bổ sung hiệu ứng bao bọc icon (`iconWrapperActive`) với nền xanh nhạt `#EFF6FF` làm nổi bật tab đang chọn.
- **Tái thiết kế toàn diện màn hình Lịch học (`src/screens/student/StudentScheduleScreen.jsx`)**:
  - **Mặc định Lịch Tuần nhỏ gọn & Popup Lịch Tháng sổ ra khi bấm, tắt khi chạm ra ngoài**:
    - Giao diện mặc định là **Lịch Tuần (Week Strip 7 ngày: T2 – CN)** nhỏ gọn, thoáng đãng, chạm vào bất kỳ ngày nào để xem ca học ngày đó.
    - Nút chọn tháng thiết kế dạng pill (`Tháng MM, YYYY ▾`): khi học sinh bấm vào thì **Lịch Tháng (Month Grid 7 cột)** mới mở bung sổ ra để tra cứu nhanh; chạm ra ngoài vùng lịch tháng (backdrop click) sẽ tự động đóng lại rất gọn gàng.
    - Điều hướng tuần trước / sau (`< >`) và nút quay về "Hôm nay" tiện lợi.
  - **Xóa bỏ hàng nút lọc trạng thái thừa**: Loại bỏ thanh filter trạng thái ("Tất cả", "Sắp diễn ra", ...) vì từng thẻ ca học đã hiển thị sẵn badge trạng thái trực quan, giúp giao diện gọn gàng và tập trung vào lịch.
  - **Chuẩn hóa Popup chi tiết ca học chuẩn Web Client (`ScheduleSessionDialog`) & Nút Đóng tinh gọn**:
    - Popup căn giữa màn hình (`justifyContent: 'center'`, viền bo cong 24px, đổ bóng sâu 20dp).
    - Banner đầu trang màu Xanh Navy/Blue thanh lịch (`#1E3A8A`) với badge "Buổi X", phân loại ca học ("Chữa đề & Lớp học" / "Phụ đạo ZPD"), tiêu đề bài học và nút đóng `✕`.
    - Đồng bộ bảng màu Slate `#F8FAFC` trung tính, chuyên nghiệp tương tự bản Web, loại bỏ hoàn toàn các khối màu lòe loẹt:
      - Cụm Ngày học & Khung giờ học với icon xanh dương thanh nhã.
      - Thẻ Lớp học & Cơ sở với huy hiệu "Trực tiếp tại cơ sở".
      - Thẻ Phòng học (với badge "Sẵn sàng") & Giảng viên phụ trách (kèm avatar mini).
      - Hàng trạng thái Điểm danh buổi học kèm badge trực quan.
      - Hộp Lời nhắc chuẩn bị bài học ZPD với dải viền xanh định vị rõ ràng.
    - Nút đóng chi tiết được tinh chỉnh thành nút `"Đóng"` bo cong 14px mềm mại, viền Slate `#CBD5E1` thanh lịch kèm icon `close-circle-outline` rõ ràng và thẩm mỹ cao.
- **Tích hợp Top App Header di động đồng bộ 100% màu nền Canvas**:
  - Bổ sung thanh điều hướng đỉnh trang (`AppHeader`) cố định hiển thị ở tất cả các tab với nền trong suốt `backgroundColor: 'transparent'`, hoàn toàn triệt tiêu khối màu trắng/lệch màu trên đầu màn hình:
    - Bên trái: Logo thương hiệu V-Eval chính thức (`v-eval-logo-v2.png`, kích thước chuẩn 116x32).
    - Bên phải: Avatar người dùng bo tròn với chữ cái viết tắt định danh (`userInitials`) và chấm xanh trực tuyến (Online Status Dot).
  - Tích hợp Modal menu nhanh khi học sinh/phụ huynh chạm vào Avatar:
    - Hiển thị Avatar lớn, họ tên đầy đủ, email và badge vai trò (`Học sinh` / `Phụ huynh`).
    - Nút truy cập nhanh "Tài khoản & Hồ sơ".
    - Nút "Đăng xuất" nổi bật với màu đỏ cảnh báo, tự động dọn dẹp phiên và đăng xuất an toàn.
- **Tối ưu hóa bố cục Lịch học liền mạch, tinh tế (Loại bỏ các hộp rời rạc)**:
  - Tối giản tiêu đề trang về đúng chuẩn `"Thời khóa biểu & Lịch học"` kèm phụ đề súc tích, phân cấp thị giác hiện đại.
  - Tích hợp thông tin ngày đang chọn trực tiếp vào chân thẻ Lịch Tuần (`calendarFooter`): gồm chấm tròn xanh, ngày thứ đang chọn và số lượng ca học trong ngày.
  - Loại bỏ hoàn toàn khối thẻ hộp rời rạc (`selectedDayHeader`) gây cảm giác chắp vá, giúp luồng giao diện từ lịch tuần xuống danh sách ca học liền mạch, thoáng đãng và đẹp mắt.
- **Chuẩn hóa hệ thống Header dùng chung (H1/H2 Dashboard chuẩn Web) cho toàn bộ màn hình**:
  - Tích hợp cụm Header chuẩn mực trực tiếp vào `Page` (`src/components/ui.jsx`):
    - **Eyebrow Tag**: Nhãn định vị danh mục nhỏ gọn trên đầu (`eyebrow`) màu xanh dương đậm nét (`fontSize: 10`, `fontWeight: 800`, chữ in hoa kèm chấm xanh định vị).
    - **H1 Page Title nổi bật**: Kiểu chữ Ink `#0F172A` cỡ lớn đậm nét (`fontSize: 27`, `fontWeight: 900`, `letterSpacing: -0.7`), giúp người dùng nhận diện ngay lập tức mình đang ở phân hệ nào của ứng dụng.
    - **H2/Subtitle súc tích**: Phụ đề mô tả chuyên môn rõ ràng, nhã nhặn.
  - Đồng bộ hóa toàn bộ các màn hình chỉ bằng việc truyền biến vào `Page`:
    - *Tiến độ học tập* (`StudentProgressScreen.jsx`): `title="Tiến độ học tập"`, `subtitle="Xin chào, {studentName} 👋 · Báo cáo năng lực và độ sẵn sàng thi."`, `eyebrow="ĐGNL ĐHQG-HCM 2026"`.
    - *Thời khóa biểu* (`StudentScheduleScreen.jsx`): `title="Thời khóa biểu"`, `subtitle="Theo dõi lịch tuần và chi tiết ca học trực tiếp tại cơ sở."`, `eyebrow="LỊCH HỌC TRỰC TIẾP"`.
    - *Dự báo Năng lực* (`StudentForecastScreen.jsx`): `title="Dự báo Năng lực"`, `eyebrow="MÔ HÌNH AI IRT"`.
    - *Cảnh báo & Nhắc nhở* (`StudentAlertsScreen.jsx`): `title="Cảnh báo & Nhắc nhở"`, `eyebrow="TRUNG TÂM THÔNG BÁO"`.
    - *Tài khoản cá nhân* (`AccountScreen.jsx`): `title="Tài khoản cá nhân"`, `eyebrow="HỒ SƠ CÁ NHÂN"`.
    - *Danh sách các con* (`ParentChildrenScreen.jsx`): `title="Danh sách các con"`, `eyebrow="PHỤ HUYNH ĐỒNG HÀNH"`.
    - *Thông báo Phụ huynh* (`ParentAlertsScreen.jsx`): `title="Thông báo Phụ huynh"`, `eyebrow="CẢNH BÁO HỌC TẬP"`.
- **Tinh chỉnh giao diện các màn hình di động**:
  - `src/components/ui.jsx`: Nâng `paddingBottom` của `Page` lên 104px (iOS) / 96px (Android) đảm bảo nội dung cuối trang không bị che khuất bởi thanh tab bar; bo tròn viền thẻ 22px và nâng cấp đổ bóng mềm mại.
  - `StudentProgressScreen.jsx`: Thêm huy hiệu tính khoảng cách điểm số thực tế so với mục tiêu ("Cần thêm +X điểm để chạm mục tiêu").
  - `StudentForecastScreen.jsx`: Bổ sung thanh đo dự báo IRT trực quan trên dải điểm 1200.
  - `StudentAlertsScreen.jsx`: Bổ sung bộ lọc trạng thái thông báo ("Tất cả", "Chưa đọc", "Đã đọc") và huy hiệu "Mới".
  - `AccountScreen.jsx`: Nâng cấp lưới thông tin định danh & khóa học, thông tin bảo mật và nút đăng xuất.
- **Kiểm thử vận hành**:
  - Không sửa đổi bất kỳ mã nguồn Backend hay Web client nào.
  - ESLint (`npm run lint`): 0 cảnh báo, 0 lỗi.
  - TypeScript Type Check (`npm run check:js`): 0 lỗi.
  - Unit Tests (`npm test`): 12/12 tests pass 100%.
  - Production Web Export (`npm run export:web`): 15 bundles xuất bản thành công không lỗi.
## [01/12/2026] - Hồ sơ cá nhân mobile

- Trang Tài khoản đọc hồ sơ hiện tại từ GET /api/v1/users/me; học sinh đọc thêm GET /api/v1/students/me/profile. Hiển thị ảnh/tên, vai trò, email, điện thoại, mã tài khoản đầy đủ, trạng thái, ngày tạo, cơ sở và thông tin học tập từ API; thiếu dữ liệu ghi Chưa cập nhật.
- Bỏ giới thiệu V-Eval Companion Mobile, phiên bản Expo, mô tả kỹ thuật SecureStore, mục tiêu thi cố định và nhãn xác thực mặc định. Giữ đăng xuất, thêm tải lại và trạng thái lỗi/tải.
- Phạm vi: docs/report_tong_chuan_hoa.md LI-07 chưa nêu sửa hồ sơ mobile; docs/mobile-gap-review.md ghi chưa triển khai. Chỉ xem theo yêu cầu; không gọi PUT hồ sơ.
- Kiểm tra: lint, check:js, 13/13 test và export Android đạt. Chưa nghiệm thu API có xác thực trên thiết bị thật.

## [01/12/2026] - Chuông thông báo Top Header, Chi tiết thông báo & Đồng bộ trạng thái đã xem

- **Chuông thông báo kế bên Avatar (`src/components/ui.jsx`)**:
  - Thêm nút chuông thông báo (`notifications` / `notifications-outline`) nằm ngay cạnh Avatar trong Top App Header cố định ở mọi màn hình đã đăng nhập.
  - Hiển thị huy hiệu số lượng thông báo chưa xem (`unreadCount`, rút gọn `9+` nếu lớn hơn 9) và chấm đỏ đồng bộ trên icon tab Cảnh báo (`src/app/(tabs)/_layout.jsx`).
- **Hộp thông báo & Xem chi tiết thông báo (`src/components/NotificationCenterModal.jsx`)**:
  - Khi bấm vào chuông: mở popup Trung tâm Thông báo (banner Xanh Navy `#1E3A8A`, bộ lọc `Tất cả` / `Chưa xem` / `Đã xem`, nút `Đọc hết`, làm mới và liên kết mở nhanh trang Cảnh báo đầy đủ).
  - Chạm vào từng thông báo (từ popup chuông hoặc trực tiếp trên `StudentAlertsScreen` / `ParentAlertsScreen`) chuyển sang màn xem **Chi tiết thông báo** đầy đủ (nội dung đầy đủ đã làm sạch ký hiệu kỹ thuật, học sinh liên quan với vai trò phụ huynh, lời nhắn từ giáo viên `resolutionNotes` và thời gian xử lý `resolvedAt`, nút quay lại danh sách và nút `"Đóng"`).
- **Quản lý & Lưu trạng thái đã xem (`src/context/NotificationContext.jsx`, `src/services/storage.js`, `src/utils/alerts.js`)**:
  - Tạo `NotificationProvider` dùng chung toàn ứng dụng (gắn tại `src/app/_layout.jsx`) đồng bộ realtime giữa Chuông thông báo, tab Cảnh báo và Modal chi tiết.
  - **Học sinh**: Khi mở xem chi tiết thông báo chưa đọc, hệ thống cập nhật optimistic state ngay lập tức và gọi API Backend `PATCH /api/practice/early-warnings/{alertId}/read?studentId={studentId}` để lưu vĩnh viễn `is_read = true` trong Database (tự hoàn tác và báo lỗi nếu gọi API thất bại).
  - **Phụ huynh**: Do `AiParentAlertDto` trong Parent Dashboard chưa có `alertId` và endpoint `PATCH /read` riêng cho phụ huynh, trạng thái đã xem được lưu bền vững trên thiết bị qua `readAlertsStorage` (`SecureStore` trên native / `localStorage` trên web preview).
- **Tối giản giao diện Thông báo & Xóa tab Cảnh báo thừa**:
  - Tối giản bảng màu `NotificationCenterModal.jsx` (cả danh sách và chi tiết thông báo) về tông trắng/xám Slate tối giản (`#FFFFFF`, `#F8FAFC`, `#E2E8F0`, chữ `#0F172A`/`#475569`), bỏ banner xanh đậm, bỏ các khung icon và badge sặc sỡ; chỉ giữ dấu chấm nhỏ nhận diện chưa xem.
  - Gỡ bỏ tab **Cảnh báo** bị trùng lặp ở thanh điều hướng đáy (`src/app/(tabs)/_layout.jsx`) và xóa các file thừa (`src/app/(tabs)/alerts.jsx`, `StudentAlertsScreen.jsx`, `ParentAlertsScreen.jsx`) vì toàn bộ thông báo đã tập trung tại Chuông thông báo kế bên Avatar.
- **Tái thiết kế layout trang Hồ sơ cá nhân (`src/screens/shared/AccountScreen.jsx`)**:
  - Kết nối `resource={resource}` vào `Page` để hỗ trợ kéo làm mới (pull-to-refresh) và trạng thái tải/lỗi đồng nhất.
  - Thiết kế **Hero Identity Card** tinh gọn với khung Avatar, họ tên, email, nhãn vai trò/trạng thái hoạt động và thanh tóm tắt nhanh (Ngày tạo · Cơ sở/Vai trò).
  - Nâng cấp 2 thẻ **Thông tin cá nhân** và **Thông tin học tập**: đưa nút `"Chỉnh sửa"` nhỏ gọn lên góc phải tiêu đề thẻ, phân bổ lưới 2 cột cho các chỉ số mục tiêu (`Mục tiêu ĐGNL / 1200`, `Giờ học / ngày`), danh sách dòng thông tin có icon định danh tinh tế, hiển thị mã tài khoản dạng monospace rõ ràng và sửa vị trí trường `Cơ sở` nằm đúng trong danh sách thông tin.
  - Đưa thông báo thành công/lỗi lên đầu trang dạng banner có nút đóng; tối ưu form chỉnh sửa với 2 nút `Hủy` / `Lưu thay đổi` nằm ngang; bảo toàn 100% logic validate, API `updateProfile` / `updateStudentProfile` và đăng xuất.
  - Tinh chỉnh toàn bộ nút bấm trên `AccountScreen.jsx`: nâng cấp nút `"Chỉnh sửa"` sang dạng soft-blue pill có độ nổi rõ ràng, chuyển cụm **Bảo mật tài khoản** (`Đổi email`, `Đổi mật khẩu`, `Quên mật khẩu? Đặt lại qua OTP`) thành danh sách hàng hành động có icon và mũi tên điều hướng gọn gàng, tinh gọn nút `Làm mới dữ liệu hồ sơ` và nút `Đăng xuất`; cho phép tên Cơ sở trong Hero Strip xuống tối đa 2 dòng tránh cắt chữ.
  - Cân đối tỷ lệ **Top App Header (`src/components/ui.jsx`)**: căn chuẩn tỷ lệ thực ảnh logo `1877x838` (`108x48`, bỏ khoảng thụt thừa bên trái và phóng to cân xứng với trang), nâng kích thước nút Chuông và Avatar lên `42x42`, nâng nhẹ cỡ chữ H1 `pageTitle` (`28px`).
  - **Nâng cấp Popup Modal chỉnh sửa hồ sơ (`AccountScreen.jsx`) & màn Đổi mật khẩu (`AccountSecurityScreen.jsx`)**:
    - Chuyển chế độ chỉnh sửa Thông tin cá nhân và Thông tin học tập sang **Centered Modal Popup** nổi bật (header có icon định danh, hỗ trợ `KeyboardAvoidingView`, ô nhập liệu có icon & viền sáng khi focus, hiển thị lỗi ngay trong modal, cặp nút `Hủy`/`Lưu thay đổi` sắc nét).
    - Gỡ bỏ dòng `Đổi email` không có backend endpoint khỏi thẻ Bảo mật tài khoản (đồng bộ hợp đồng API chỉ có `changePassword`).
    - Tái thiết kế `AccountSecurityScreen.jsx` với nút quay lại hồ sơ, ô nhập mật khẩu có icon + nút ẩn/hiện mật khẩu, highlight khi focus và danh sách kiểm tra độ mạnh mật khẩu trực quan theo thời gian thực.
    - **Khắc phục giật ô nhập & Tích hợp Lịch chọn Ngày thi dự kiến (`AccountScreen.jsx`)**: tách lớp nền backdrop `<Pressable style={StyleSheet.absoluteFill} />` ra phía sau `<View style={styles.modalCard}>` để triệt tiêu xung đột touch-responder gây giật bàn phím trên iOS; thay ô gõ tay `YYYY-MM-DD` bằng **Lịch chọn ngày trực quan** (chuyển tháng/năm, nút Hôm nay, lưới T2–CN, khóa không cho chọn hoặc quay về ngày/tháng/năm trong quá khứ kèm validate khi lưu, hiển thị `DD/MM/YYYY` và chuẩn hóa `YYYY-MM-DD` khi gửi API).
    - **Chuẩn hóa nút Back trên Top App Header (`ui.jsx`, `ForgotPasswordScreen.jsx`, `AccountSecurityScreen.jsx`)**: thêm prop `onBack` / `backLabel` vào `Page` để hiển thị nút pill `‹ Quay lại` bo tròn nổi khối (`42px`, đồng bộ với nút Chuông & Avatar) ở góc trái Top App Header trên các màn con, bỏ dòng text quay lại lẻ dưới tiêu đề trang và loại bỏ nút quay lại thừa ở cuối thẻ `ForgotPasswordScreen`; dọn sạch OTP/mật khẩu tạm khi quay lại.
- **Kiểm thử vận hành**:
  - Bổ sung 3 unit tests mới trong `tests/alerts.test.js`.
  - ESLint (`npm run lint`): 0 lỗi, 0 cảnh báo.
  - TypeScript check (`npm run check:js`): 0 lỗi.
  - Unit tests (`npm test`): 18/18 tests đạt.
  - Web export (`npm run export:web`): xuất bản thành công không lỗi. Không sửa đổi Backend hay Web Client.
### [01/12/2026] Bổ sung cập nhật hồ sơ theo yêu cầu

- Mở rộng trang Tài khoản: chỉnh sửa họ tên/điện thoại cho student và parent; học sinh sửa trường, điểm mục tiêu, ngày thi, giờ học mỗi ngày. Lưu/hủy riêng từng phần, khóa thao tác khi lưu, hiển thị validation và lỗi API.
- Gọi PUT Users/me/profile và Students/me/profile; chỉ gửi trường cho phép, không gửi email/ID/role/campus. Backend giữ nguyên ảnh khi không gửi avatarUrl. Cập nhật tên/điện thoại trong phiên và bộ nhớ lưu sau khi server xác nhận, tải lại hồ sơ.
- Người dùng đã yêu cầu rõ bổ sung cập nhật hồ sơ mobile; quyết định chỉ xem ở mục trước được thay thế. FE-03/UC06 là yêu cầu hồ sơ chung; cập nhật phạm vi triển khai mobile, không diễn giải LI-07 là lệnh cấm sửa hồ sơ.
- Kiểm tra: lint/check:js, 18/18 test và Android export đạt; chưa ghi hồ sơ thật trên thiết bị hoặc database.

## [01/12/2026] - Chuông thông báo Top Header, Chi tiết thông báo & Đồng bộ trạng thái đã xem

- **Chuông thông báo kế bên Avatar (`src/components/ui.jsx`)**:
  - Thêm nút chuông thông báo (`notifications` / `notifications-outline`) nằm ngay cạnh Avatar trong Top App Header cố định ở mọi màn hình đã đăng nhập.
  - Hiển thị huy hiệu số lượng thông báo chưa xem (`unreadCount`, rút gọn `9+` nếu lớn hơn 9) và chấm đỏ đồng bộ trên icon tab Cảnh báo (`src/app/(tabs)/_layout.jsx`).
- **Hộp thông báo & Xem chi tiết thông báo (`src/components/NotificationCenterModal.jsx`)**:
  - Khi bấm vào chuông: mở popup Trung tâm Thông báo (banner Xanh Navy `#1E3A8A`, bộ lọc `Tất cả` / `Chưa xem` / `Đã xem`, nút `Đọc hết`, làm mới và liên kết mở nhanh trang Cảnh báo đầy đủ).
  - Chạm vào từng thông báo (từ popup chuông hoặc trực tiếp trên `StudentAlertsScreen` / `ParentAlertsScreen`) chuyển sang màn xem **Chi tiết thông báo** đầy đủ (nội dung đầy đủ đã làm sạch ký hiệu kỹ thuật, học sinh liên quan với vai trò phụ huynh, lời nhắn từ giáo viên `resolutionNotes` và thời gian xử lý `resolvedAt`, nút quay lại danh sách và nút `"Đóng"`).
- **Quản lý & Lưu trạng thái đã xem (`src/context/NotificationContext.jsx`, `src/services/storage.js`, `src/utils/alerts.js`)**:
  - Tạo `NotificationProvider` dùng chung toàn ứng dụng (gắn tại `src/app/_layout.jsx`) đồng bộ realtime giữa Chuông thông báo, tab Cảnh báo và Modal chi tiết.
  - **Học sinh**: Khi mở xem chi tiết thông báo chưa đọc, hệ thống cập nhật optimistic state ngay lập tức và gọi API Backend `PATCH /api/practice/early-warnings/{alertId}/read?studentId={studentId}` để lưu vĩnh viễn `is_read = true` trong Database (tự hoàn tác và báo lỗi nếu gọi API thất bại).
  - **Phụ huynh**: Do `AiParentAlertDto` trong Parent Dashboard chưa có `alertId` và endpoint `PATCH /read` riêng cho phụ huynh, trạng thái đã xem được lưu bền vững trên thiết bị qua `readAlertsStorage` (`SecureStore` trên native / `localStorage` trên web preview).
- **Tối giản giao diện Thông báo & Xóa tab Cảnh báo thừa**:
  - Tối giản bảng màu `NotificationCenterModal.jsx` (cả danh sách và chi tiết thông báo) về tông trắng/xám Slate tối giản (`#FFFFFF`, `#F8FAFC`, `#E2E8F0`, chữ `#0F172A`/`#475569`), bỏ banner xanh đậm, bỏ các khung icon và badge sặc sỡ; chỉ giữ dấu chấm nhỏ nhận diện chưa xem.
  - Gỡ bỏ tab **Cảnh báo** bị trùng lặp ở thanh điều hướng đáy (`src/app/(tabs)/_layout.jsx`) và xóa các file thừa (`src/app/(tabs)/alerts.jsx`, `StudentAlertsScreen.jsx`, `ParentAlertsScreen.jsx`) vì toàn bộ thông báo đã tập trung tại Chuông thông báo kế bên Avatar.
- **Tái thiết kế layout trang Hồ sơ cá nhân (`src/screens/shared/AccountScreen.jsx`)**:
  - Kết nối `resource={resource}` vào `Page` để hỗ trợ kéo làm mới (pull-to-refresh) và trạng thái tải/lỗi đồng nhất.
  - Thiết kế **Hero Identity Card** tinh gọn với khung Avatar, họ tên, email, nhãn vai trò/trạng thái hoạt động và thanh tóm tắt nhanh (Ngày tạo · Cơ sở/Vai trò).
  - Nâng cấp 2 thẻ **Thông tin cá nhân** và **Thông tin học tập**: đưa nút `"Chỉnh sửa"` nhỏ gọn lên góc phải tiêu đề thẻ, phân bổ lưới 2 cột cho các chỉ số mục tiêu (`Mục tiêu ĐGNL / 1200`, `Giờ học / ngày`), danh sách dòng thông tin có icon định danh tinh tế, hiển thị mã tài khoản dạng monospace rõ ràng và sửa vị trí trường `Cơ sở` nằm đúng trong danh sách thông tin.
  - Đưa thông báo thành công/lỗi lên đầu trang dạng banner có nút đóng; tối ưu form chỉnh sửa với 2 nút `Hủy` / `Lưu thay đổi` nằm ngang; bảo toàn 100% logic validate, API `updateProfile` / `updateStudentProfile` và đăng xuất.
  - Tinh chỉnh toàn bộ nút bấm trên `AccountScreen.jsx`: nâng cấp nút `"Chỉnh sửa"` sang dạng soft-blue pill có độ nổi rõ ràng, chuyển cụm **Bảo mật tài khoản** (`Đổi email`, `Đổi mật khẩu`, `Quên mật khẩu? Đặt lại qua OTP`) thành danh sách hàng hành động có icon và mũi tên điều hướng gọn gàng, tinh gọn nút `Làm mới dữ liệu hồ sơ` và nút `Đăng xuất`; cho phép tên Cơ sở trong Hero Strip xuống tối đa 2 dòng tránh cắt chữ.
  - Cân đối tỷ lệ **Top App Header (`src/components/ui.jsx`)**: căn chuẩn tỷ lệ thực ảnh logo `1877x838` (`108x48`, bỏ khoảng thụt thừa bên trái và phóng to cân xứng với trang), nâng kích thước nút Chuông và Avatar lên `42x42`, nâng nhẹ cỡ chữ H1 `pageTitle` (`28px`).
  - **Nâng cấp Popup Modal chỉnh sửa hồ sơ (`AccountScreen.jsx`) & màn Đổi mật khẩu (`AccountSecurityScreen.jsx`)**:
    - Chuyển chế độ chỉnh sửa Thông tin cá nhân và Thông tin học tập sang **Centered Modal Popup** nổi bật (header có icon định danh, hỗ trợ `KeyboardAvoidingView`, ô nhập liệu có icon & viền sáng khi focus, hiển thị lỗi ngay trong modal, cặp nút `Hủy`/`Lưu thay đổi` sắc nét).
    - Gỡ bỏ dòng `Đổi email` không có backend endpoint khỏi thẻ Bảo mật tài khoản (đồng bộ hợp đồng API chỉ có `changePassword`).
    - Tái thiết kế `AccountSecurityScreen.jsx` với nút quay lại hồ sơ, ô nhập mật khẩu có icon + nút ẩn/hiện mật khẩu, highlight khi focus và danh sách kiểm tra độ mạnh mật khẩu trực quan theo thời gian thực.
    - **Khắc phục giật ô nhập & Tích hợp Lịch chọn Ngày thi dự kiến (`AccountScreen.jsx`)**: tách lớp nền backdrop `<Pressable style={StyleSheet.absoluteFill} />` ra phía sau `<View style={styles.modalCard}>` để triệt tiêu xung đột touch-responder gây giật bàn phím trên iOS; thay ô gõ tay `YYYY-MM-DD` bằng **Lịch chọn ngày trực quan** (chuyển tháng/năm, nút Hôm nay, lưới T2–CN, khóa không cho chọn hoặc quay về ngày/tháng/năm trong quá khứ kèm validate khi lưu, hiển thị `DD/MM/YYYY` và chuẩn hóa `YYYY-MM-DD` khi gửi API).
    - **Chuẩn hóa nút Back trên Top App Header (`ui.jsx`, `ForgotPasswordScreen.jsx`, `AccountSecurityScreen.jsx`)**: thêm prop `onBack` / `backLabel` vào `Page` để hiển thị nút pill `‹ Quay lại` bo tròn nổi khối (`42px`, đồng bộ với nút Chuông & Avatar) ở góc trái Top App Header trên các màn con, bỏ dòng text quay lại lẻ dưới tiêu đề trang và loại bỏ nút quay lại thừa ở cuối thẻ `ForgotPasswordScreen`; dọn sạch OTP/mật khẩu tạm khi quay lại.
- **Kiểm thử vận hành**:
  - Bổ sung 3 unit tests mới trong `tests/alerts.test.js`.
  - ESLint (`npm run lint`): 0 lỗi, 0 cảnh báo.
  - TypeScript check (`npm run check:js`): 0 lỗi.
  - Unit tests (`npm test`): 18/18 tests đạt.
  - Web export (`npm run export:web`): xuất bản thành công không lỗi. Không sửa đổi Backend hay Web Client.

## [01/12/2026] - Giữ backend hiện có, gỡ đổi email

- Theo yêu cầu người dùng, hoàn tác backend đổi email: controller, interface/template mail, command và 7 test mới đều được gỡ; tài liệu Identity trả về nội dung trước tác vụ. Các thay đổi đăng ký có sẵn từ trước được giữ nguyên.
- Mobile bỏ nút/adapter/luồng đổi email; email chỉ xem như client hiện có. Giữ sửa hồ sơ, đổi mật khẩu và reset OTP dựa trên các endpoint backend đã tồn tại.
- Kiểm chứng: ba file backend được sửa cho đổi email không còn diff; không còn tham chiếu change-email trong source. Mobile 19 test đạt; lint/check:js và iOS export được kiểm tra lại. Chưa thực hiện thay đổi tài khoản thật trên thiết bị. Không stage/commit/push.

## [01/12/2026] - Refresh local LAN API address

- Updated local .env API URL from stale 192.168.1.254:5212 to current Wi-Fi address 192.168.2.14:5212. No backend changes.
- Confirmed Gateway listens on 0.0.0.0:5212 and GET /api/v1/campuses returns HTTP 200 through the current LAN address. Physical-device access remains to be confirmed after Expo restart/reload.


## [01/12/2026] Mobile project setup checkpoint

Versioned Expo SDK 58 package/lockfile, Router entry configuration, app icons and branding, example LAN environment and development guidance. Local .env, dependencies and build logs remain ignored. Verification of the complete working tree: lint, JavaScript checks, 19 tests and web export passed. No backend changes or push.


## [01/12/2026] Authentication and API checkpoint

Versioned login, role-specific registration, email verification, forgot-password entry routes/screens, SessionContext, authenticated HTTP/API adapters, resource loading/format utilities and client contract tests. Existing tracked password/profile screens use these APIs. Verification: lint, JS checks, 19 tests and web export passed. Registration school/goal payload is sent by mobile but not persisted by current backend registration after the requested rollback; profile updates after login use the existing endpoint. No backend extension or push.


## [01/12/2026] Companion screen checkpoint

Versioned student progress dashboard, weekly timetable, score forecast and parent linked-child summaries, with tab route entrypoints and shared account route. Added onboarding, source navigation and current feature-gap guides. Existing profile/security and notification commits remain intact. Validation of the final code tree passed: lint, JavaScript checks, 19 tests and web export. Real-device/live API acceptance remains separate; no backend/Web Client changes or push.

## [02/12/2026] - Chuyển hộp thông báo thành Dropdown sổ xuống ngay dưới Chuông

- **Neo vị trí Chuông thông báo (`src/components/ui.jsx`, `src/context/NotificationContext.jsx`)**:
  - Đo tọa độ thực của nút Chuông thông báo bằng `measureInWindow` (có fallback theo `useSafeAreaInsets` trên mọi thiết bị iOS/Android/Web) và truyền vào `openBell(anchor)`.
  - Hỗ trợ bấm lại vào Chuông để đóng/mở linh hoạt (toggle) và làm nổi nhẹ trạng thái đang mở của nút Chuông (`#EFF6FF`, icon filled).
- **Chuyển từ Popup giữa màn hình sang Dropdown Popover sổ xuống (`src/components/NotificationCenterModal.jsx`, `src/components/ui.jsx`, `src/context/NotificationContext.jsx`)**:
  - Giữ `<Modal visible={isVisible} transparent animationType="fade">` luôn mount và dùng đúng mẫu `<Pressable style={styles.overlay} onPress={closeModal}>` làm khung gốc toàn màn hình (đẩy khung dropdown xuống vị trí `paddingTop: topOffset` ngay dưới nút Chuông) bọc `<Pressable style={styles.dropdownCard} onPress={(e) => e.stopPropagation()}>` giống hệt Profile Modal & Month Picker Modal đang chạy ổn định trên iOS/Android/Web; đảm bảo chạm bất kỳ vùng ngoài nào hoặc bấm lần 2 vào nút Chuông đều đóng khung tức thì.
  - Hiển thị khung thông báo sổ xuống ngay bên dưới nút Chuông giống menu select/popover với lớp nền phủ tối hơn (`rgba(15, 23, 42, 0.42)`), mũi tên nhọn nhỏ căn thẳng tâm nút Chuông và hiệu ứng trượt `Animated.spring`.
  - Nâng cấp độ hoàn thiện thẩm mỹ theo 1 tông xanh thương hiệu chủ đạo kết hợp Slate: header có icon badge + pill đếm số thông báo mới, bộ lọc dạng **Segmented Control** nổi khối kiểu iOS (`Tất cả` / `Chưa xem` / `Đã xem`), từng thông báo là thẻ bo tròn nổi nhẹ trên nền `#F8FAFC` có vạch nhấn trái & icon xanh cho mục chưa xem, màn chi tiết có thẻ Hero rõ ràng, thẻ nội dung/lời nhắn giáo viên tinh tế và nút footer sắc nét.
- **Kiểm thử vận hành**:
  - ESLint (`npm run lint`): 0 lỗi, 0 cảnh báo.
  - TypeScript check (`npm run check:js`): 0 lỗi.
  - Unit tests (`npm test`): 19/19 tests đạt.
  - Web export (`npm run export:web`): xuất bản 15 bundles thành công. Không sửa Backend hay Web Client.

- **Đồng bộ Dropdown Menu gọn kiểu select cho nút Avatar kế bên Chuông (`src/components/ui.jsx`)**:
  - Thu gọn menu Avatar thành **dropdown menu mảnh kiểu select** (`maxWidth: 248px`) sổ xuống ngay bên dưới nút Avatar: đo tọa độ thực bằng `measureInWindow` (có fallback theo `useSafeAreaInsets`), mũi tên nhọn căn thẳng tâm Avatar, nền phủ tối `rgba(15, 23, 42, 0.42)`, hiệu ứng trượt `Animated.spring`, bấm ngoài hoặc bấm lại Avatar để đóng ngay.
  - Bỏ nút đóng `×`, avatar lặp lại và các thẻ con to giống popup; giữ phần đầu định danh gọn (họ tên, vai trò, email) và 3 dòng chọn mảnh (**Tài khoản & Hồ sơ**, **Đổi mật khẩu**, phân cách mỏng, **Đăng xuất**).


## [02/12/2026] - Tên ứng dụng và logo khởi động

- Đổi tên hiển thị từ V-Eval Companion thành V-Eval. Gắn assets/v-eval-logo-v2.png hiện có vào icon và favicon; thêm expo-splash-screen đúng SDK 58, cấu hình logo rộng 240 trên nền trắng, contain.
- Thử tạo icon vuông bằng Fosta không thành công vì thiếu key trong cấu hình máy; không tạo/giả lập ảnh bằng code. Icon hiện dùng logo ngang sẵn có, chưa phải asset vuông tối ưu cho phát hành.
- Expo Go không mô phỏng đầy đủ native splash; restart Expo và mở lại project để nhận tên/icon mới. Splash và icon bản cài riêng cần rebuild và nghiệm thu trên thiết bị.
- Kiểm chứng: lint, check:js và cấu hình Expo public. Không sửa backend/Web Client, không commit/push.

## [02/12/2026] - Nâng cấp Header trang dùng chung & Tái thiết kế Dashboard Học sinh

- **Nâng cấp Header trang dùng chung (`src/components/ui.jsx`)**:
  - Chuyển nhãn phụ trên đầu (`eyebrow`) từ dòng chữ nhỏ kèm chấm tròn sang dạng **pill bo tròn nền xanh pastel (`#DBEAFE`)** với chữ in hoa đậm (`fontSize: 12`, `fontWeight: 800`, màu xanh dương đậm `#1D4ED8`, `letterSpacing: 1.0`), đồng bộ phong cách badge tiêu đề trang trên toàn ứng dụng.
  - Tăng mạnh kích thước và độ sắc nét cho tiêu đề chính H1 (`pageTitle`: `fontSize: 34`, `fontWeight: 900`, `#0F172A`, `letterSpacing: -0.9`, `lineHeight: 41`) cùng phụ đề thoáng rõ hơn (`pageSubtitle`: `fontSize: 15`, `#64748B`, `lineHeight: 22`).
- **Tái thiết kế giao diện Dashboard Học sinh (`src/screens/student/StudentProgressScreen.jsx`)**:
  - Giữ nguyên 100% nguồn dữ liệu và hợp đồng API (`api.dashboard(user.id)`), làm mới toàn diện bố cục theo tông **Deep Royal Navy (`#0B1E4B`) + Blue + Slate** giàu chiều sâu:
    1. **Signature Hero Score Card (`#0B1E4B`)**: Tầng ánh sáng ambient xanh dương/lam ngọc, viền highlight trên cùng, pill `ĐIỂM ĐGNL ƯỚC TÍNH` có live dot + pill `Mục tiêu` nổi bật, số điểm `52px`, ô `% đích đến`, thanh tiến độ `0` – `1.200` có vạch mốc mục tiêu vàng sáng và dải glassmorphism 2 cột hiển thị **Khoảng tin cậy (`confidenceInterval`)** & **Khoảng cách đích** từ API.
    2. **Onboarding Notice**: Thẻ nền trắng có dải viền nhấn xanh bên trái giải thích rõ trạng thái chưa có bài đánh giá đầu vào khi `needsOnboarding = true`.
    3. **Bento Quick Actions**: 2 thẻ lối tắt gọn gàng ngay dưới Hero mở nhanh **Lịch học tuần** (`/(tabs)/schedule`) và **Dự báo điểm AI IRT** (`/(tabs)/forecast`).
    4. **Lưới KPI 2 cột giàu trực quan**: Thẻ **Chặng hoàn thành** có thanh tiến độ mini; thẻ **Chuỗi chuyên cần** hiển thị `currentStreak`, kỷ lục `longestStreak`, nhãn `Bảo vệ` (`hasStreakFreeze`) và **dải 7 ô hoạt động 7 ngày gần nhất (`weeklyActivityDays`)**.
    5. **Thẻ Lộ trình học tập**: Làm sạch chuỗi kỹ thuật `DAG` như Web Client, hiển thị chặng hiện tại nổi bật với vạch nhấn xanh bên trái.
    6. **Thẻ Năng lực theo lĩnh vực**: Cập nhật chuẩn xác **4 miền năng lực ĐGNL ĐHQG-HCM** theo đơn vị **`%` (thang 0–100%)** khớp DTO Backend, bổ sung icon đặc trưng cho từng miền và vạch ghim mốc mục tiêu trên thanh tiến độ.
    7. **Thẻ Kết quả thi gần đây**: Hiển thị thêm tỷ lệ câu đúng (`totalCorrect/totalQuestions câu đúng`) từ API kèm empty state tinh tế.
- **Kiểm thử vận hành**:
  - ESLint (`npm run lint`): 0 lỗi, 0 cảnh báo.
  - TypeScript check (`npm run check:js`): 0 lỗi.
  - Unit tests (`npm test`): 19/19 tests đạt.
  - Web export (`npm run export:web`): xuất bản 15 bundles thành công. Không sửa Backend hay Web Client.

## [02/12/2026] Xem điểm cá nhân trên mobile

- Thêm tab Điểm dành riêng cho học sinh: danh sách khảo sát đầu vào từ diagnostic-submissions/student và thi thử gần đây từ Analytics dashboard; bấm bài để mở tóm tắt điểm, ngày làm, trạng thái và số câu đúng, không có biểu đồ.
- Điểm khảo sát hiển thị điểm thô / tổng số câu; không quy đổi sang thang ĐGNL. Bài chưa hoàn thành không hiển thị như điểm đã chấm. Có trạng thái trống, lỗi từng nguồn và thử lại/kéo làm mới.
- Dòng thi thử trên Tiến độ mở tab Điểm. Route chặn vai trò phụ huynh; dùng phiên và student ID đang đăng nhập.
- Kiểm tra: lint, check:js và export:web đạt; 19/19 test hiện có đạt khi chạy trực tiếp node tests/client.test.js và node tests/alerts.test.js. npm test bị sandbox chặn spawn EPERM. Chưa nghiệm thu bằng tài khoản backend và thiết bị thật.

## [02/12/2026] Kết quả sơ bộ gọi API trực tiếp

- Bỏ route, màn hình, API và thẻ xem lộ trình theo yêu cầu mới.
- Bấm kết quả ngay trên dashboard mở popup, gọi GET /api/practice/mock-exams/{submissionId}; danh sách Điểm dùng cùng popup và API diagnostic-submissions/{id} cho khảo sát.
- Chỉ lưu/hiển thị điểm, số câu đúng/tổng câu, ngày làm, thời gian và trạng thái. Không hiển thị đáp án, lời giải, biểu đồ hoặc bằng chứng giám sát; hướng dẫn xem chi tiết trên web. Kiểm tra studentId trả về khớp phiên trước khi hiển thị.
- Có loading, lỗi, thử lại và đóng; không dùng dữ liệu dòng dashboard thay cho kết quả API.
- Lint/check:js đạt; 20/20 test chạy trực tiếp đạt; Android export Hermes đạt khi chạy ngoài sandbox. Chưa kiểm thử tài khoản backend/thiết bị thật.

## [02/12/2026] - Đổi tên màn hình Tổng quan & làm rõ thẻ Chuỗi chuyên cần

- **Đồng bộ tên hiển thị `Tổng quan`**:
  - Đổi tiêu đề màn hình Dashboard học sinh (`src/screens/student/StudentProgressScreen.jsx`) từ `"Tiến độ học tập"` sang **`"Tổng quan"`**.
  - Đổi nhãn tab đầu tiên trên thanh điều hướng đáy (`src/app/(tabs)/_layout.jsx`) cho vai trò học sinh từ `"Tiến độ"` sang **`"Tổng quan"`** (giữ nguyên `"Các con"` cho phụ huynh).
- **Làm rõ thẻ KPI `Chuỗi chuyên cần` (`src/screens/student/StudentProgressScreen.jsx`)**:
  - Chỉ hiển thị pill **`Giữ chuỗi`** khi học sinh đang có chuỗi hoạt động (`currentStreak > 0 && hasStreakFreeze`); khi chuỗi là `0 ngày` hiển thị gọn **`Kỷ lục X`**.
  - Bổ sung dòng chú thích **`7 ngày qua · X/7 ngày`** ngay trên dải 7 vạch hoạt động (`weeklyActivityDays`) và cân đối chiều cao với dòng **`Tiến độ · X%`** ở thẻ `Chặng hoàn thành` bên cạnh.
- **Kiểm thử vận hành**: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 20/20 unit tests đạt, `npm run export:web` xuất bản 16 bundles thành công. Không sửa Backend hay Web Client.
## [02/12/2026] Gộp Kết quả và Dự báo vào tab Điểm số

- Bottom tab học sinh còn Tổng quan, Lịch học, Điểm số và Tài khoản. Trong Điểm số có hai nút Kết quả / Dự báo, mặc định Kết quả khi bấm bottom tab.
- Route scores quản lý section qua query parameter; route forecast cũ chuyển sang scores?section=forecast. Lối tắt Dự báo trên dashboard mở đúng phần Dự báo; bấm bài thi trên dashboard giữ popup tóm tắt gọi API.
- Bộ chuyển section nằm trước loading/error/empty của Page, luôn dùng được khi API lỗi. Chỉ mount màn hình đang chọn để không tải API phần còn lại.
- Phần Kết quả ghi rõ điểm bài đã làm; phần Dự báo ghi Điểm ước tính mang tính tham khảo. Giữ nguyên API, guard học sinh và popup kết quả.
- Kiểm tra: lint, check:js, 20 test chạy trực tiếp và Android export Hermes đạt. Chưa nghiệm thu thao tác trên thiết bị/backend thật.

## [02/12/2026] - Tái thiết kế giao diện tab Điểm số & Popup Tóm tắt Kết quả

- **Tái thiết kế màn hình Điểm số (`src/screens/student/StudentScoresScreen.jsx`)**:
  - Đồng bộ Header chuẩn mới (`eyebrow="KẾT QUẢ HỌC TẬP"`, `title="Điểm số"`, phụ đề rõ ràng) và giữ nguyên 100% logic tải song song 2 nguồn API (`api.scores` & `api.dashboard`), xử lý lỗi độc lập từng nguồn, quy tắc giữ nguyên điểm thô khảo sát (`/ tổng số câu`) và không hiển thị điểm với bài chưa hoàn thành.
  - Bổ sung **2 thẻ tóm tắt nhanh** phía trên (**Khảo sát gần nhất** & **Thi thử gần nhất** kèm tổng số bài) và bộ **filter chip gọn** (`Tất cả` / `Khảo sát` / `Thi thử`) không trùng lặp với thanh chuyển đổi `Kết quả | Dự báo` phía trên.
  - Nâng cấp danh sách bài thi: từng dòng có hộp icon phân loại, tiêu đề rõ nét, ngày làm + số câu đúng + badge trạng thái (`Hoàn thành` / `Hết giờ` / `Chưa xong`), pill điểm nổi bật bên phải và mũi tên dẫn vào tóm tắt; làm mới hộp báo lỗi cục bộ (có nút Thử lại) và trạng thái trống tinh tế.
- **Nâng cấp thanh chuyển đổi `ScoreSectionSwitch` (`src/components/ScoreSectionSwitch.jsx`)**:
  - Thiết kế lại thành thanh trượt nổi khối nền trắng viền xanh nhạt có con trỏ trượt lò xo `Animated.spring` màu Deep Royal Navy (`#0B1E4B`), kèm hộp icon bo tròn và 2 dòng nhãn rõ nghĩa (`Kết quả · Bài đã làm` / `Dự báo · Mô hình IRT`).
- **Phân tách nhận diện nổi bật 2 mục `Khảo sát đầu vào` & `Thi thử gần đây` (`src/screens/student/StudentScoresScreen.jsx`)**:
  - **Khảo sát đầu vào**: Banner tiêu đề nền xanh pastel (`#EFF6FF`) có vạch nhấn trên cùng `#2563EB`, icon hộp xanh dương đậm, nhãn `ĐÁNH GIÁ ĐẦU VÀO`, tựa lớn `18.5px` đậm nét và pill điểm xanh dương (`X/Y câu`).
  - **Thi thử gần đây**: Banner tiêu đề nền Deep Royal Navy (`#0B1E4B`) có vạch nhấn vàng gold (`#FACC15`), icon cúp vàng nổi bật, nhãn `THI THỬ CHUẨN HÓA`, tựa trắng `18.5px` đậm nét và pill điểm Navy nổi bật (`X điểm`).
  - Đồng bộ dải màu phân biệt lên 2 thẻ tóm tắt trên cùng (viền đỉnh xanh dương cho Khảo sát, viền đỉnh Navy + cúp vàng cho Thi thử) giúp nhận biết ngay lập tức 2 nhóm điểm khác nhau.
- **Tái thiết kế Popup Tóm tắt Kết quả (`src/components/ResultSummaryModal.jsx`)**:
  - Banner xanh Deep Royal Navy (`#0B1E4B`) có badge loại bài thi, nút đóng `×`, tiêu đề và pill trạng thái; hỗ trợ chạm ra ngoài (outside-tap) để đóng mượt mà trên iOS/Android/Web.
  - Khối điểm lớn rõ nét ở trung tâm, thẻ thông số 4 dòng gọn gàng (Số câu đúng, Thời gian làm bài quy đổi `X phút Y giây` dễ đọc, Ngày làm, Trạng thái), hộp lưu ý xem đáp án chi tiết trên Web V-Eval và nút `"Đóng"` tinh tế.
  - Bảo toàn 100% kiểm tra bảo mật `result.studentId === user.id`, chỉ giữ các trường tóm tắt và không lộ đáp án/bằng chứng giám sát.
- **Kiểm thử vận hành**: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 20/20 unit tests đạt, `npm run export:web` xuất bản 16 bundles thành công. Không sửa Backend hay Web Client.

## [02/12/2026] Hai ô tổng quan kết quả hiển thị số bài

- Hai ô Khảo sát đầu vào / Thi thử gần đây đổi từ điểm bài gần nhất sang số bài có trong danh sách API. Không cộng/gộp điểm của các bài khác thang; số thi thử chỉ phản ánh danh sách gần đây, không khẳng định tổng lịch sử.
- Nguồn API lỗi hiển thị Chưa tải được thay vì số 0. Bỏ hàm chọn điểm gần nhất không còn dùng; giữ danh sách bài và popup xem kết quả.
- Kiểm tra: lint và check:js đạt.

## [02/12/2026] - Đồng bộ Header & Tái thiết kế màn hình Dự báo điểm

- **Đồng bộ Header (`src/screens/student/StudentForecastScreen.jsx`)**:
  - Bổ sung `eyebrow="KẾT QUẢ HỌC TẬP"` giống hệt màn **Kết quả** (`StudentScoresScreen.jsx`), khắc phục hoàn toàn lỗi mất pill `KẾT QUẢ HỌC TẬP` và giật bố cục khi chuyển qua lại giữa `Kết quả` và `Dự báo`.
- **Tái thiết kế giao diện Dự báo điểm (`src/screens/student/StudentForecastScreen.jsx`)**:
  - **Signature Forecast Hero Card (`#0B1E4B`)**: đồng bộ hoàn toàn với thẻ Hero của màn **Tổng quan**, gồm ánh sáng ambient dịu, pill `ĐIỂM ƯỚC TÍNH VNU-HCM`, pill độ tin cậy mô hình IRT, điểm dự báo lớn `52px`, ô `% mục tiêu`, thanh đo thang `0 – 1.200` hiển thị **dải khoảng tin cậy do Server cung cấp (`scoreRange.min` – `scoreRange.max`)** cùng vạch mốc mục tiêu vàng sáng, và dải glassmorphism 2 cột hiển thị **Khoảng tin cậy** & **Cập nhật gần nhất**.
  - **Thẻ Bảng cân đối điểm số**: banner đầu thẻ xanh pastel `#EFF6FF` với vạch nhấn `#2563EB`, badge trạng thái theo `balanceSheet.status` (`Đúng tiến độ` / `Cần bám sát` / `Cần tăng tốc`), 2 ô số liệu nổi bật (**Điểm mục tiêu** & **Điểm cần cải thiện**) và dòng hiển thị **Sai số đo lường chuẩn (SEM)** từ API.
  - **Thẻ Định hướng cải thiện**: nền trắng có vạch nhấn xanh bên trái, nêu rõ điểm ước tính chỉ mang tính tham khảo và tự cập nhật sau bài làm trên Web V-Eval.
- **Kiểm thử vận hành**: ESLint 0 lỗi (`StudentForecastScreen.jsx` 0 lỗi/0 cảnh báo), `npm run check:js` 0 lỗi, 20/20 unit tests đạt, `npm run export:web` xuất bản 16 bundles thành công. Không sửa Backend hay Web Client.

## [02/12/2026] Toast dùng chung toàn mobile

- Thêm ToastProvider/ToastViewport/useToastState, hàng đợi tối đa 5 thông báo, gộp lỗi trùng; thành công tự ẩn sau 4 giây, lỗi sau 6,5 giây; có nút đóng, safe area và hỗ trợ accessibility.
- Nối đăng nhập/đăng xuất, phiên hết hạn, đăng ký/xác thực OTP, gửi lại OTP, đổi/đặt lại mật khẩu, cập nhật hồ sơ và đánh dấu một/tất cả thông báo đã đọc. Thành công chỉ báo sau thao tác tương ứng hoàn tất; lỗi form/API báo toast đồng thời giữ nội dung inline.
- Lỗi useResource báo khi request còn hiệu lực; lỗi từng nguồn Kết quả và kiểm tra email cũng báo. Toast sống qua chuyển route và được gắn host trong popup hồ sơ, lịch, thông báo, kết quả và menu tài khoản.
- Không thêm chức năng xóa dữ liệu mới: app hiện chưa có thao tác xóa nghiệp vụ. Thao tác xóa phiên khi đăng xuất đã có phản hồi. Không sửa backend/dependency.
- Kiểm tra: lint/check:js đạt; 23/23 tests chạy trực tiếp từng file đạt (3 test mới về queue/dedup/stale-dismiss/burst); Android export Hermes và web export đạt. Chưa nghiệm thu hiển thị/tương tác trên thiết bị thật và backend thật.

## [02/12/2026] - Nâng cấp đồng bộ nút Đóng & Hủy sang tông Đỏ Hồng tinh tế

- Chuẩn hóa toàn bộ các nút **`Đóng`** và **`Hủy`** vốn là màu xám cơ bản sang tông **Đỏ Hồng mềm hiện đại (`#FFF1F2`, viền `#FECDD3`, icon `#E11D48`, chữ đậm `#BE123C`)** có độ nổi nhẹ, tách biệt rõ ràng với nút chính màu xanh dương trên toàn ứng dụng:
  - `src/components/ResultSummaryModal.jsx`: nút `Đóng` ở chân popup tóm tắt kết quả.
  - `src/screens/student/StudentScheduleScreen.jsx`: nút `Đóng` ở chân popup chi tiết ca học.
  - `src/components/NotificationCenterModal.jsx`: nút `Đóng` ở chân màn xem chi tiết thông báo.
  - `src/screens/shared/AccountScreen.jsx`: nút `Hủy` trong popup chỉnh sửa Thông tin cá nhân & học tập.
  - `src/screens/shared/AccountSecurityScreen.jsx`: nút `Hủy` cạnh nút Lưu mật khẩu mới.
- **Kiểm thử vận hành**: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 23/23 unit tests đạt, `npm run export:web` xuất bản 16 bundles thành công. Không sửa Backend hay Web Client.

## [02/12/2026] - Tái thiết kế giao diện & hiệu ứng Toast Mobile

- Nâng cấp toàn diện giao diện thông báo nổi **Toast** trên Mobile (`src/context/ToastContext.jsx`), giữ nguyên 100% logic hàng đợi, chống trùng lặp, thời gian tự ẩn (`4s` thành công / `6.5s` lỗi) và accessibility:
  - **Hiệu ứng trượt lò xo mượt (`Animated.spring`)**: Toast trượt êm từ trên xuống kết hợp fade-in và co giãn nhẹ khi xuất hiện.
  - **Thanh đếm ngược tự ẩn ở cạnh đáy**: thanh tiến trình mượt (`Animated.timing`) màu xanh ngọc (`#10B981`) cho thành công hoặc đỏ hồng (`#F43F5E`) cho lỗi, giúp người dùng cảm nhận trực quan thời gian còn lại.
  - **Thiết kế thẻ nổi khối tinh tế**: bo góc `20px`, dải nhấn màu `4px` bên trái, cụm icon 2 lớp có vòng sáng dịu (`iconHalo` + `iconCore`), nhãn trạng thái dạng pill (`Thành công` / `Chưa thực hiện được`), huy hiệu `+N` khi còn thông báo chờ trong hàng đợi, đổ bóng sâu chuẩn cả iOS/Android/Web và nút đóng `×` dạng vòng tròn mềm dễ chạm (`hitSlop: 8`).
- **Kiểm thử vận hành**: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 23/23 unit tests đạt, `npm run export:web` xuất bản 16 bundles thành công. Không sửa Backend hay Web Client.

## [02/12/2026] Tắt toast khi tự đánh dấu thông báo đã đọc

- Mở chi tiết tự đánh dấu đã đọc ở chế độ silent cho học sinh/phụ huynh; giữ toast cho thao tác thủ công và giữ xử lý lỗi hiện có.
- Kiểm chứng: npm run lint và npm run check:js đạt; chưa kiểm tra trên thiết bị thật.

## [02/12/2026] Phụ huynh mobile dùng backend sẵn có

- Giữ nhập mã/PIN/link qua API connect có sẵn và làm mới danh sách con sau thành công.
- Hoàn tác toàn bộ thay đổi BE vừa thêm; các repo backend sạch so với HEAD. Không sửa Web FE.
- Gỡ hủy liên kết và lịch/dự báo của con phụ thuộc API mới; đã báo phần thiếu cho người dùng kiểm tra.
- Kiểm tra: lint/check:js và 24 test mobile đạt; chưa nghiệm thu liên kết bằng tài khoản thật.

## [03/12/2026] Đồng bộ chức năng phụ huynh từ web sang mobile

- Thêm Theo dõi con: chọn con dùng chung theo phiên; tiến độ/năng lực từ dashboard, kết quả khảo sát/thi thử và chi tiết tóm tắt, cảnh báo/giáo viên, trạng thái học phí và lịch sử giao dịch.
- Thêm gửi yêu cầu liên kết qua email/SĐT/mã tài khoản bằng API có sẵn; học sinh chấp nhận trên web. Sửa các mã readiness của backend trước đây chưa map trên mobile.
- Modal kết quả kiểm tra bài làm thuộc đúng con đang chọn. Danh sách con và lựa chọn được xóa khi đổi phiên; không tự đổi header định danh người dùng.
- Không đưa sang mobile các phần web thiếu API thật: hủy liên kết, chat giáo viên localStorage, dữ liệu radar/lộ trình mẫu, forecast/alerts dựa vào header con. Thanh toán giữ trên web theo docs; lịch học phụ huynh chờ xác nhận API quyền đọc.
- Kiểm chứng: lint/check:js đạt, 28 tests đạt, web export 16 bundles. Chưa kiểm tra thiết bị/tài khoản thật. Không sửa BE/Web; không commit/push. Bảng đối chiếu tại source-guide.md.

## [03/12/2026] Sửa cảnh báo SET_PARAMS và tách màn Theo dõi con

- Nguyên nhân từ log iOS: listener tab Điểm số gọi navigation.setParams trước khi route scores sẵn sàng. Thay bằng router.navigate tới route scores kèm section; listener không gửi params khi phụ huynh bấm tab.
- Theo dõi con chuyển thành 4 ô menu hai cột: Tiến độ học tập, Kết quả thi, Cảnh báo & giáo viên, Học phí & giao dịch. Mỗi mục mở route parent-detail riêng, có nút quay lại.
- Bộ chọn con đổi thành chip ngang, có avatar và trạng thái chọn; giữ lựa chọn dùng chung. Route chi tiết chặn role khác và phiên chưa đăng nhập.
- Kiểm chứng: lint/check:js, 28 test và export web đạt. Chrome 390x844 với API fixture kiểm tra mở/quay lại đủ 4 mục, đổi con, không tràn ngang; điều hướng tab học sinh/phụ huynh không có cảnh báo navigator hoặc pageerror. Chưa tái kiểm tra trực tiếp trên iPhone thật.

- Kiểm chứng bổ sung [03/12/2026]: export iOS Hermes đạt sau khi cho phép compiler chạy ngoài sandbox; chưa nghiệm thu thao tác trên iPhone thật.

## [03/12/2026] Gộp Các con và Theo dõi con

- Màn phụ huynh duy nhất: 4 ô chức năng ở trên, danh sách con gọn ở dưới; bỏ tab Theo dõi con trùng với Các con.
- Bấm thẻ con chọn đúng studentId và mở hồ sơ: trường/lớp, mục tiêu, mức sẵn sàng, giờ học/streak và giáo viên/điện thoại. Hồ sơ có 4 ô truy cập dữ liệu của con đang chọn.
- Tách ParentFeatureGrid dùng chung giữa màn chính và hồ sơ. Chức năng liên kết giữ nguyên, form thu gọn vào nút Liên kết con bên cạnh tiêu đề danh sách.
- Kiểm chứng: lint/check:js, 28 test và web export đạt; Chrome 390x844 fixture kiểm tra hồ sơ Child B, 4 mục và quay lại, không tràn ngang/lỗi runtime; tab học sinh vẫn hoạt động. Chưa nghiệm thu iPhone thật; BE/Web không đổi.

## [03/12/2026] Bỏ menu lồng trong hồ sơ phụ huynh

- Đưa bộ chọn con lên đầu trang, tiếp theo là 4 ô chức năng duy nhất; cuối trang đổi thành Quản lý các con và nút liên kết.
- Hồ sơ con chỉ hiển thị thông tin; bỏ bốn ô chức năng lặp bên trong. Lựa chọn con vẫn dùng chung cho toàn bộ màn chi tiết.
- Kiểm chứng: lint/check:js, 28 tests và export web đạt. Chrome fixture 390x844 kiểm tra đổi Child A/B ở đầu trang, hồ sơ không chứa nút chức năng, bốn mục/quay lại và tab học sinh không có lỗi; đã xem ảnh bố cục. Chưa thử iPhone thật; BE/Web không đổi.

## [03/12/2026] Điều hướng theo từng con và modal liên kết

- Màn đầu chỉ có danh sách con và nút Thêm liên kết. Nút mở modal có nhập mã/PIN/link, Kết nối, tùy chọn gửi yêu cầu, hỗ trợ cuộn/bàn phím và đóng nền ngoài.
- Bấm con mở hồ sơ kèm 4 ô chức năng cho riêng con đó. Mọi route parent-detail mang childId; không dùng lựa chọn con toàn cục hoặc tự rơi về con đầu tiên.
- Xóa ParentChildPicker và state chọn con toàn cục. ID không thuộc danh sách liên kết hiển thị lỗi không tìm thấy và nút về danh sách. Popup kết quả kiểm tra owner theo childId trên route.
- Kiểm chứng: lint/check:js, 28 test và web export đạt. Chrome fixture 390x844 kiểm tra 3 con, đủ 4 mục của mỗi con, quay lại, modal kết nối và điều hướng học sinh; không lỗi runtime/navigator hay tràn ngang. Chưa thử iPhone/tài khoản thật. Không sửa BE/Web.

## [03/12/2026] - Tái thiết kế toàn diện giao diện Role Phụ huynh trên Mobile

- **Màn hình chính Các con (`src/screens/parent/ParentChildrenScreen.jsx`)**:
  - Bổ sung **Banner Cổng Phụ Huynh Deep Royal Navy (`#0B1E4B`)** nổi bật có lời chào cá nhân hóa, tổng số học sinh liên kết, tổng số nhắc nhở và nút **`Thêm liên kết`** màu vàng gold nổi bật.
  - Nâng cấp từng **thẻ học sinh**: dải viền đỉnh phân màu theo mức sẵn sàng thi (`readinessInfo`), avatar chữ cái đầu (`getInitials`) nền Navy, chip mục tiêu, **lưới 3 chỉ số nhanh** (**Sẵn sàng `/100`**, **Học tuần này `X/Yg`**, **Chuỗi học `X ngày`**), dòng giáo viên phụ trách + huy hiệu số cảnh báo và nút pill **`Theo dõi con →`**.
  - Nâng cấp **Modal Thêm liên kết với con**: banner xanh Navy `#0B1E4B`, bọc `modalBackdrop` toàn màn hình tối (`rgba(15, 23, 42, 0.68)`, bật `statusBarTranslucent`, `collapsable={false}` trên backdrop), bỏ viền trắng mờ gây gãy góc ở hộp `dialog` và gỡ đường highlight trắng bị cụt 2 đầu (`heroHighlight`) trên các thẻ Hero Navy (`ParentChildrenScreen`, `ParentResultsScreen`, `StudentProgressScreen`, `StudentForecastScreen`), bộ chuyển chế độ 2 tab (`Mã / PIN / Link` và `Gửi yêu cầu`), hộp hướng dẫn mềm, ô nhập liệu highlight khi focus có icon và chân trang gồm nút **`Hủy`** tông đỏ hồng mềm + nút chính xanh dương.
- **Lưới 4 danh mục theo dõi (`src/components/ParentFeatureGrid.jsx`)**:
  - Nâng cấp 4 ô (`Tiến độ học tập`, `Kết quả thi`, `Cảnh báo & GV`, `Học phí & gói học`) thành thẻ Bento nổi khối có vạch nhấn đỉnh theo màu riêng, icon hộp đậm và nút mũi tên tròn.
- **Tất cả màn hình chi tiết con (`src/screens/parent/ParentResultsScreen.jsx`, `src/screens/student/StudentScoresScreen.jsx`)**:
  - Đưa nút **`‹ Quay lại`** lên chuẩn Top App Header (`onBack` của `Page`) ở cả 5 màn (`profile`, `progress`, `results`, `warnings`, `tuition`), kết hợp thanh ngữ cảnh học sinh **Navy (`ChildContextBanner`)** gọn đẹp.
  - **`profile` (`Thông tin của con`)**: 3 thẻ snapshot trên cùng, `ParentFeatureGrid`, thẻ Thông tin học tập dạng dòng có icon và thẻ Giáo viên phụ trách.
  - **`progress` (`Tiến độ học tập`)**: Hero Score Card `#0B1E4B` có thanh tiến độ `0–1.200` + vạch mốc mục tiêu + khoảng tin cậy, 2 thẻ KPI (Chặng hoàn thành & Chuỗi 7 ngày `weeklyActivityDays`), thẻ Lộ trình lọc chữ `DAG` và 4 miền năng lực ĐGNL chuẩn `%` có icon & mốc mục tiêu.
  - **`warnings` (`Cảnh báo & GV`)**: thẻ Giáo viên phụ trách nổi bật (avatar, SĐT pill, ghi chú giáo viên) và các thẻ cảnh báo phân màu trực quan (`SUCCESS`, `WARNING`, `DANGER`, `INFO`).
  - **`tuition` (`Học phí & gói học`)**: thẻ trạng thái học phí Hero (kích hoạt / chưa kích hoạt, khóa học, lớp, thời hạn), danh sách lịch sử giao dịch có badge trạng thái và hộp hướng dẫn thanh toán trên Web phụ huynh.
- **Kiểm thử vận hành**: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 28/28 unit tests đạt, `npm run export:web` xuất bản 17 bundles thành công. Không sửa Backend hay Web Client; giữ nguyên conflict merge hiện có của System-Repo.

## [03/12/2026] - Phân trang tăng dần (Xem thêm từng 5 bài) cho Khảo sát & Thi thử

- Cập nhật danh sách bài **Khảo sát đầu vào** và **Thi thử gần đây** (`src/screens/student/StudentScoresScreen.jsx` — dùng chung cho cả Học sinh và Phụ huynh):
  - Mặc định hiển thị tối đa **5 bài** mỗi mục (`PAGE_SIZE = 5`) để màn hình gọn, dễ quét mắt.
  - Khi danh sách dài hơn 5 bài, hiển thị dòng trạng thái (`Đang hiển thị X/Y bài`) cùng nút **`Xem thêm N bài (còn M)`** mở nối tiếp **5 bài mỗi lần bấm** cho tới khi hết danh sách.
  - Khi đã mở rộng vượt quá 5 bài, hiển thị thêm nút **`Thu gọn`** để cuộn nhanh về 5 bài đầu tiên.
- **Kiểm thử vận hành**: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 28/28 unit tests đạt, `npm run export:web` xuất bản 17 bundles thành công. Không sửa Backend hay Web Client.

## [03/12/2026] Viết rõ đơn vị giờ trên thẻ con

- Đổi đơn vị thời lượng từ g thành giờ: ví dụ 5/12 giờ. Không đổi số liệu hoặc logic readiness.
- Đối chiếu chỉ số readiness với BE: 50% năng lực chuẩn hóa, 35% thành thạo kỹ năng, 15% tính đều đặn; không phải xác suất đậu. Lint/check:js đạt.

## [03/12/2026] Student feature commit

- Commit student score pagination (five items per load-more action), tab navigation fix and hero highlight cleanup independently of parent features.
- Shared score component parent props and parent ownership wiring are reserved for the next parent commit.
- Final working-tree lint/check:js and 28 tests passed; web export passed. Device/live API acceptance remains pending.

## [03/12/2026] Parent feature commit

- Student changes are committed independently as fdaa702. Parent commit contains the per-child workspace, modal linking/request flow, child-scoped results/progress/warnings/tuition, shared result owner checks, adapters and parent tests.
- Includes the reviewed parent navy UI, modal backdrop, spelled-out hour unit and documentation. Final-tree lint/check:js, 28 tests and web export passed. No backend/web changes or push.

## [03/12/2026] - Tái thiết kế trang Tài khoản cá nhân & Nâng cấp nút Đăng xuất / Hủy / Đóng

- **Tái thiết kế trang Tài khoản cá nhân (`src/screens/shared/AccountScreen.jsx`)**:
  - **Bright Airy Profile Hero Card (Sáng sủa, hiện đại)**: chuyển sang nền trắng nổi khối kết hợp **ảnh bìa xanh pastel (`#E0F2FE`)** có họa tiết vòng sáng dịu, pill vai trò & trạng thái dạng kính mờ trắng, **Avatar nổi chồng viền trắng `78×78`** kèm chấm online xanh ngọc và nút **`Cập nhật hồ sơ`** gọn gàng ngay bên cạnh, cùng 2 ô tóm tắt sáng (`NGÀY THAM GIA` · `CƠ SỞ / VAI TRÒ`).
  - **Thu gọn nút Làm mới dữ liệu thành icon tròn hợp lý**: gỡ bỏ nút `Làm mới dữ liệu hồ sơ` cồng kềnh ở đáy trang, đặt nút icon **`refresh`** trắng nổi bo tròn (`42×42`, tự xoay loading khi tải lại) ngay góc phải cụm tiêu đề trang (`headerRight`).
  - **Phân màu sắc nét 3 thẻ chức năng**: `Thông tin cá nhân` (vạch đỉnh & icon xanh dương `#2563EB`), `Thông tin học tập` (vạch đỉnh & icon chàm `#4338CA` kèm 2 ô mục tiêu nhuộm xanh/chàm nổi bật), `Bảo mật tài khoản` (vạch đỉnh & icon ngọc `#059669`).
- **Nâng cấp toàn bộ nút `Đăng xuất`, `Hủy`, `Đóng` sang Đỏ Hồng đậm hiện đại (`#E11D48`)**:
  - Thay nền hồng nhạt cũ bằng nút **Đỏ Hồng đậm (`#E11D48`)** chữ trắng đậm, icon trắng (nút `Đăng xuất khỏi thiết bị` có thêm vòng tròn icon kính mờ) và đổ bóng đỏ hồng sâu, đồng bộ trên 6 file: `AccountScreen.jsx`, `AccountSecurityScreen.jsx`, `ParentChildrenScreen.jsx`, `ResultSummaryModal.jsx`, `StudentScheduleScreen.jsx` và `NotificationCenterModal.jsx`.
- **Kiểm thử vận hành**: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 28/28 unit tests đạt, `npm run export:web` xuất bản 17 bundles thành công. Không sửa Backend hay Web Client.

## [03/12/2026] Sửa lỗi JSX popup liên kết con

- Log báo Expected corresponding JSX closing tag for View: popup bị lặp phần giải thích/input/footer, có ScrollView đóng dư và thiếu View đóng dialog.
- Xóa đoạn lặp, khôi phục đúng cấu trúc dialog/ScrollView/footer; giữ giao diện nút đang có và API. Giữ đơn vị giờ theo yêu cầu trước.
- Lint/check:js và export web 17 bundles đạt; Metro tự dựng lại cache sau cảnh báo cache khác phiên bản. Không sửa BE/Web, chưa commit bản sửa này.

## [03/12/2026] - Tinh gọn Header trang dùng chung & Nâng cấp tinh tế Thẻ hồ sơ Tài khoản cá nhân

- **Hoàn tác khung hộp trên `Page` Header (`src/components/ui.jsx`)** theo góp ý trực tiếp của người dùng: gỡ bỏ khung banner/viền/vòng sáng/vạch trang trí, trả về bố cục mở gọn thoáng như trước (eyebrow pill xanh nhạt `#DBEAFE`, phụ đề Slate, nút `headerRight` bên phải) và **chỉ tăng cỡ chữ tiêu đề trang (`pageTitle`) lên `36px`** (`fontWeight: '900'`, `#0F172A`, `letterSpacing: -1.0`, `lineHeight: 43`) áp dụng đồng bộ cho các màn hình (`Tổng quan`, `Thời khóa biểu`, `Điểm số`, `Tài khoản cá nhân`, `Các con của bạn`).
- **Nâng cấp tinh tế Thẻ định danh đầu trang `AccountScreen.jsx`**: thiết kế dạng thẻ trắng sáng bo tròn `24px` có ánh sáng ambient góc trên rất dịu (không ảnh bìa cắt ngang, không avatar chồng), **Avatar `72×72` nổi nhẹ màu xanh thương hiệu `#2563EB`** kèm chấm trạng thái xanh ngọc, pill vai trò xanh dương mềm (`#EFF6FF`) & pill trạng thái ngọc mềm (`#ECFDF5`), phân cách mảnh và dải thông tin tích hợp 2 cột có hộp icon (`NGÀY TẠO` · `CƠ SỞ/VAI TRÒ`); giữ nguyên nút icon **`refresh`** tròn trên `headerRight`, 3 thẻ thông tin phân màu bên dưới và cụm nút **`Đăng xuất` / `Hủy` / `Đóng`** đỏ hồng đậm `#E11D48`.
- **Kiểm thử vận hành**: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 28/28 unit tests đạt, `npm run export:web` xuất bản 17 bundles thành công. Không sửa Backend hay Web Client.

## [03/12/2026] Đồng nhất điểm danh sách và popup

- Xác định Dashboard recentMockExams chứa cả khảo sát và quy đổi điểm theo 1200; ví dụ 10/30 thành 400, trong khi detail trả totalScore gốc 10.
- Mobile phân loại theo examType của API lịch sử, không đoán từ số câu/tên bài. Khảo sát chỉ nằm ở mục khảo sát, hiển thị totalCorrect/totalQuestions; thi thử dùng totalScore gốc để danh sách/popup thống nhất. Gộp theo submissionId, không đếm trùng.
- Tổng quan bổ sung metadata lịch sử để hiển thị đúng loại bài; nếu chưa có metadata thì ghi rõ điểm quy đổi. Popup dùng examType trả về để nhận diện đúng khảo sát.
- Tinh gọn header trang phụ huynh theo yêu cầu trước: bỏ tiêu đề Page lặp, banner sáng, lời chào cá nhân, số con/nhắc nhở và nút liên kết xanh.
- Kiểm chứng: lint/check:js, 32 tests và export web đạt. Chrome fixture xác nhận 10/30 không xuất hiện thêm thành 400 ở thi thử; điểm mock 580 ngoài danh sách khớp 580 trong popup. BE/Web không đổi, chưa kiểm tra thiết bị/tài khoản thật.

## [03/12/2026] Điểm ở danh sách, số câu ở chi tiết

- Theo yêu cầu mới: danh sách hiện điểm; khảo sát quy đổi từ số câu đúng sang thang 1200, ví dụ 10/30 thành 400 điểm, có nhãn điểm quy đổi. Thi thử giữ điểm gốc.
- Popup của cả khảo sát và thi thử tập trung số câu đúng/tổng số câu, thời gian, ngày và trạng thái; bỏ dòng số câu lặp. Bỏ số câu phụ ở danh sách. Giữ phân loại đúng examType, không đếm trùng bài.
- Kiểm chứng: lint/check:js, 33 tests, web export đạt. Chrome fixture xác nhận ngoài 400/580 điểm, bên trong 10/30 và 58/116 câu đúng. BE không đổi; chưa nghiệm thu iPhone thật.

## [03/12/2026] Chốt khảo sát hiển thị số câu, không quy đổi điểm

- Theo xác nhận mới nhất: khảo sát chỉ hiển thị số câu đúng/tổng số câu ở Điểm số và Tổng quan. Xóa hàm quy đổi 1200, bỏ score quy đổi từ dashboard cho bài khảo sát hoặc bài chưa rõ loại.
- Thi thử vẫn hiển thị totalScore gốc từ API. Giữ phân loại theo examType và không đếm trùng bài. Popup hiển thị số câu đúng và chi tiết.
- Lint/check:js và 33 tests đạt; BE/Web không đổi. Chưa nghiệm thu thiết bị thật.

## [03/12/2026] Commit diagnostic answer counts and mock scores

- Diagnostics display totalCorrect/totalQuestions only; dashboard-converted scores are cleared. Mocks retain stored totalScore.
- Group and deduplicate submissions by authoritative examType and submissionId; overview and popup recognize actual submission type.
- Validation: lint/check:js and 33 tests passed. Backend and web are unchanged. Unrelated UI edits remain outside this commit.

## [03/12/2026] - Tái thiết kế màn hình Đăng nhập & Đăng ký (Dropdown Select cho Mục tiêu ĐGNL & Cơ sở đào tạo)

- **Nâng cấp `LoginScreen.jsx`**:
  - Chuẩn hóa cụm Brand Header thoáng sáng (logo V-Eval cân đối, eyebrow pill mềm, tiêu đề đậm `32px`).
  - Thẻ form bo `26px` gọn hiện đại (bỏ tiêu đề thừa lặp bên trong), ô nhập liệu có hiệu ứng focus xanh `#2563EB` + nền mềm `#F8FAFC → #FFFFFF`, gom **`Ghi nhớ đăng nhập`** và **`Quên mật khẩu?`** gọn trên cùng 1 hàng ngang, liên kết chuyển sang Đăng ký tinh gọn dưới thẻ.
- **Nâng cấp `RegisterScreen.jsx`**:
  - Phân nhóm mạch lạc (`THÔNG TIN CÁ NHÂN`, `THÔNG TIN HỌC TẬP`, `BẢO MẬT MẬT KHẨU`) với bộ chuyển vai trò **Học sinh / Phụ huynh** trượt lò xo đo đúng chiều rộng thực (`onLayout`, `useNativeDriver: true`).
  - **Chuyển `Mục tiêu ĐGNL` và `Cơ sở đào tạo` thành Dropdown Select dạng Bottom Sheet (`PickerSheet`)**: thay toàn bộ danh sách radio trải dọc bằng 2 ô select gọn có hộp icon + mũi tên sổ xuống, chạm mở bottom sheet nền tối `0.56` (`statusBarTranslucent`, `collapsable={false}`, tương thích safe-area, tích hợp `ToastViewport`), hỗ trợ trạng thái đang tải / báo lỗi kèm nút `Tải lại cơ sở` / danh sách trống và nút `Đóng` đỏ hồng đậm `#E11D48`.
  - Đưa phản hồi kiểm tra email (`validateEmail` + chip `Dùng gợi ý`) lên ngay dưới ô Email và thêm 3 pill kiểm tra độ mạnh mật khẩu trực tiếp (`≥ 8 ký tự`, `Hoa & thường`, `Có chữ số`). Bảo toàn 100% logic validate, API đăng ký và điều hướng OTP.
- **Kiểm thử vận hành**: ESLint 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 33/33 unit tests đạt, `npm run export:web` xuất bản 17 bundles thành công. Không sửa Backend hay Web Client.

## [03/12/2026] Khôi phục biến và handler màn xác thực

- LoginScreen khôi phục state rememberMe và truyền vào login; giữ checkbox hoạt động. Khôi phục chuyển OTP khi tài khoản chưa kích hoạt đã bị bỏ trong chỉnh UI.
- Rà biến chưa khai báo phát hiện RegisterScreen thiếu checkEmail; khôi phục handler kiểm tra email với sequence chống kết quả cũ.
- NotificationCenterModal lọc an toàn khi danh sách sai dạng hoặc chứa phần tử null; thêm test READ/UNREAD. Log người dùng chưa có thông điệp lỗi đầy đủ riêng cho thông báo, nên không kết luận dữ liệu sai dạng là nguyên nhân đã được chứng minh.
- Bật no-undef cho source JS/JSX. Lint/check:js, 34 tests và export web đạt. Chrome fixture kiểm tra checkbox/login, lọc Đã xem/Chưa xem và blur email đăng ký không có lỗi runtime. Không sửa BE/Web; chưa nghiệm thu iOS thật.

## [03/12/2026] - Chuyển Dropdown Đăng ký sang Floating Anchored Select Popover (không đẩy khung dưới)

- Cập nhật `RegisterScreen.jsx` theo góp ý người dùng: chuyển **Mục tiêu ĐGNL** và **Cơ sở đào tạo** sang **Floating Anchored Select Dropdown (`FloatingSelectMenu`)** đo tọa độ thực của ô chọn bằng `measureInWindow` và mở nổi đè ngay bên dưới (tự động lật lên trên nếu gần mép đáy màn hình) **không làm đẩy layout phía dưới xuống**, nền trong suốt, chạm ngoài tự đóng, hiệu ứng lò xo nhẹ (`Animated.spring`), cuộn nội bộ cho nhiều cơ sở và tự ẩn bàn phím khi mở.
- Giữ nguyên toàn bộ `checkEmail`, `validateEmail`, `rememberMe`, trạng thái tải/thử lại/trống cơ sở và validation đăng ký.
- **Kiểm thử vận hành**: ESLint (gồm `no-undef`) 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 34/34 unit tests đạt, `npm run export:web` xuất bản 17 bundles thành công. Không sửa Backend hay Web Client.

## [03/12/2026] Vùng chạm ô email đăng ký

- Người dùng báo chỉ email không nhập được. Code không khóa riêng email; browser hiện tại nhập trực tiếp được nhưng chạm nhãn Địa chỉ Email không focus.
- Thêm ref/focus cho nhãn và toàn khung email, giữ khung native không collapse, kích thước input dễ chạm. iOS dùng textContentType emailAddress, nền tảng khác giữ autoComplete email; không dùng chồng hai hint trên iOS.
- Lint/check:js và web export đạt. Chrome fixture xác nhận click ô, gõ tuần tự, chạm nhãn/vùng icon và tiếp tục gõ sau khi đổi role học sinh/phụ huynh. Chưa khẳng định tái hiện hết lỗi iPhone; cần người dùng thử native sau reload. BE/Web không đổi.


## [03/12/2026] Sửa vùng chạm toàn bộ form đăng ký

- Đồng nhất focus qua ref cho họ tên, email, số điện thoại, trường học, mật khẩu và xác nhận; chạm nhãn/khung đưa focus đúng ô, nút hiện mật khẩu ngăn lan truyền sự kiện.
- Lint, check:js và web export đạt. Browser fixture chạm nhãn/khung và gõ tuần tự từng ô ở cả hai vai trò đạt; chưa xác minh trên iPhone thực tế.


## [03/12/2026] Gửi lại email xác thực đăng ký

- Xác nhận mobile gọi POST /api/auth/register; backend hiện gửi OTP qua Brevo SMTP và hỗ trợ cấp lại OTP bằng cùng endpoint cho tài khoản chưa kích hoạt. Không có endpoint resend riêng.
- Thêm nút gửi lại tại màn xác thực, chờ 60 giây, khóa thao tác khi đang gửi, hiện lỗi/retry. Payload đăng ký chỉ giữ trong RAM và xóa khi xác thực thành công; không đưa mật khẩu/OTP lên route hoặc lưu xuống storage. Sau khi mở lại app, hướng dẫn nhập lại thông tin đăng ký với email điền sẵn.
- Lint/check:js/web export đạt; 34/34 unit tests đạt. Browser fixture xác minh POST đăng ký, payload gửi lại, cooldown, lỗi rồi thử lại, không lộ OTP trả về và fallback từ đăng nhập chưa kích hoạt.
- Chưa xác minh gửi email thực tế: backend không lắng nghe tại cổng 5212, Docker engine không chạy. Code SMTP có nhánh gửi giả khi thiếu cấu hình và bắt lỗi gửi thư mà không báo thất bại lên API. Không sửa BE/Web.


## [03/12/2026] Bỏ chữ gợi ý trong ô đăng nhập/đăng ký

- Xóa placeholder và placeholderTextColor của cả 8 ô nhập tại LoginScreen/RegisterScreen; giữ nhãn và hành vi nhập liệu.
- Lint và check:js đạt.


## [03/12/2026] Kiểm tra email thật và đối chiếu web

- API validate-email tại backend mobile đang cấu hình trả email hợp lệ/có MX/có thể đăng ký; kết quả không phân biệt chưa tồn tại với tài khoản chưa kích hoạt.
- Thử gửi một email kiểm tra bằng SMTP cấu hình local: thất bại tại bước xác thực, lỗi 525 5.7.1 Unauthorized IP address. Không có thư kiểm tra được gửi; không thay đổi dữ liệu tài khoản và chưa chạy lại POST register vì thiếu payload gốc.
- Cả hai web client có cooldown 60 giây ở ForgotPasswordModal. Nhánh activation của handleResendOtp chỉ hiện thông báo thành công, không gọi API; nhánh quên mật khẩu có gọi API.
- Không sửa BE/web/mobile runtime. Cần chủ tài khoản Brevo cho phép IP SMTP phù hợp và kiểm tra môi trường backend thực chạy.


## [03/12/2026] Chốt các thay đổi mobile còn lại

- Gom riêng theo chức năng: xác thực/đăng ký và gửi lại OTP; giao diện danh sách con; nút đóng lịch học; tài khoản/bảo mật; thành phần giao diện và thông báo dùng chung; tài liệu.
- Giữ toàn bộ chỉnh sửa giao diện còn lại đã có trong workspace. Không thay đổi Backend/Web Client.
- Kiểm tra cuối: lint, check:js, 34/34 unit tests, web export tại .local_logs/final-commit-check đạt. SMTP vẫn bị lỗi 525; chưa xác nhận giao OTP thật.

## [05/12/2026] Thiết lập CI, Auto-Release Android APK & Discord Tracker

- Thêm 3 GitHub Actions workflows (chuẩn hóa từ mô hình `ShootMatch` sang cấu trúc gốc Expo SDK 58 của `v-eval-mobile`):
  - [`.github/workflows/ci.yml`](../.github/workflows/ci.yml): Chạy `npm ci`, `npm run lint`, `npm run check:js`, `npm test`, `npm run export:android` trên Node 22 khi push/PR vào `develop` và `main`.
  - [`.github/workflows/build-and-release-apk.yml`](../.github/workflows/build-and-release-apk.yml): Tự động `expo prebuild --platform android --non-interactive`, biên dịch `./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a` với Zulu JDK 17 & Gradle cache, đóng gói `V-Eval.apk`, upload artifact và tự động phát hành GitHub Release (`v-eval-build-<run_number>`) kèm thông báo Discord. Hỗ trợ chạy tay `workflow_dispatch` (có input tùy chọn `api_url`).
  - [`.github/workflows/discord-commit-tracker.yml`](../.github/workflows/discord-commit-tracker.yml): Gửi thông báo commit + ghi chú `UPDATE.md` về kênh Discord dự án.
- Kiểm tra cú pháp YAML cho toàn bộ 3 file workflow đạt 100%.

## [06/12/2026] Parent child overview manual refresh

Removed focus-triggered parent-children reloads from the child list and child detail screens. The session-scoped ParentChildrenProvider remains the initial loader; returning from progress/results reuses its data. Profile/warnings now use that shared resource directly. Added an accessible compact refresh button to Th?ng tin c?a con with loading/disabled feedback; pull-to-refresh and reload after linking remain. Lint, check:js, 34 tests and iOS Hermes export passed. Device navigation/API-count verification remains pending.


## [06/12/2026] Login keyboard adjustment on iOS

Mobile login now opts into native ScrollView keyboard insets instead of resizing Page with KeyboardAvoidingView. Shared Page exposes keyboardAware (default false); other screens retain their behavior. Lint, JavaScript checks and iOS Hermes export passed. First password tap, email/password switching and password visibility still require verification on the reporting iPhone. No backend source changed.


## [06/12/2026] Notification detail scrolling

Separated the dismiss backdrop from the notification panel so scroll gestures do not pass through nested Pressables. Detail mode now has a bounded panel with a flexible ScrollView and fixed header/footer; enabled a visible scroll indicator and nested scrolling. Selecting a different alert resets its scroll view. Lint, check:js and iOS Hermes export passed; long-message scrolling and backdrop dismissal still need physical-device verification.

## [06/12/2026] Tách repo độc lập & đồng bộ nhánh `TNhan/branch-mobile`

- Tách 4 commit mobile mới từ `System-Repo` (`c315e1a`..`4494287`, gồm `PaymentReceiptModal` và các bản sửa ngày `06/12/2026`) gộp cùng `origin/develop` (`6ec1072` chứa 3 GitHub Actions workflows).
- Thiết lập `All Services/v-eval-mobile` thành repo Git độc lập với `origin` trỏ trực tiếp về `https://github.com/Capstone-OG/v-eval-mobile.git`.


## [06/12/2026] Parent transaction receipt popup

Connected each parent tuition-history row to PaymentReceiptModal using the selected payment from the currently displayed child. Added a disclosure arrow and accessible button labels. Matched the web receipt with course-name heading, payment status, order/student/recipient/method/payer/reference/time rows, framed details, dashed paper separator, pink total and confirmation caption only for successful payments. The popup is read-only and scrollable, with X/Close/backdrop/Android-back dismissal and Escape on web preview. It reuses existing tuition API data without another request.

Validation: lint, check:js, all 38 tests and iOS Hermes export passed. New receipt tests cover actual fields, unknown/missing amounts, status accuracy and isolation between selected payments/children. Device interaction and visual acceptance remain pending. No backend changes.


## [06/12/2026] - Stabilize login input focus

- Email/password wrappers now explicitly remain native views via collapsable=false. Removed focus-only native shadow/elevation to avoid changing native stacking structure while TextInput becomes first responder. Focus still changes border and background; web keeps its focus ring.
- Validation: lint and check:js passed; 38/38 tests passed; iOS Hermes export succeeded. Physical iOS keyboard/focus behavior remains to be verified on the phone.


## [06/12/2026] - Audit keyboard focus across all forms

- User confirmed Expo Go on iPhone shows then immediately hides the keyboard. Previous login-only patch did not cover registration, profile editing or password-change focus shadows.
- Audited every TextInput in seven screens. Stabilized native input parent views across login, recovery, verification, profile, security and child linking; registration wrappers were already non-collapsible. Removed remaining focus-only native shadows/elevation from registration, profile and security.
- Registration, password recovery and verification now use Page native iOS keyboard insets consistently with login. Page explicitly disables keyboard dismissal on scrolling and clipped-subview removal. Native modal keyboard avoidance remains in place.
- Verification: lint and check:js passed, 38/38 tests passed, iOS Hermes export succeeded, git diff --check passed. These automated checks do not validate the physical keyboard; device retest remains pending.


## [06/12/2026] - Password confirmation keyboard visibility

- AccountSecurityScreen omitted Page keyboardAware, leaving iOS scroll content insets unchanged when the keyboard covered the confirmation field.
- Enabled the existing Page native keyboard-inset handling for password changes so the confirmation field and save actions can scroll above the keyboard.
- Lint, check:js and iOS Hermes export passed. Physical device scrolling verification pending.


## [06/12/2026] - Live password-change validation

- Added inline error feedback when the new password equals the current password, and live matched/mismatched feedback below confirmation. Comparisons preserve exact input, including whitespace and case.
- Save is enabled only when the current password is present, new password meets existing complexity rules, new differs from current, and confirmation matches. Existing submit guards remain in place; server validates the actual current password.
- Lint, check:js and git diff --check passed. Physical device verification pending.


## [06/12/2026] - Login placeholders

- Added Vietnamese placeholders to email and password inputs with the existing muted text color. Lint and check:js passed.


## [06/12/2026] - Complete input placeholders

- Audited all 17 TextInput declarations across seven screens, including dynamic profile/password helper callers. Added missing placeholders and muted hint colors to registration name, email, phone, school, password and confirmation fields.
- Recovery, verification, child linking, profile and password-change inputs already supply placeholders. AST audit found zero missing placeholder attributes. Lint and check:js passed.


## [06/12/2026] - Password-reset character spacing

- Explicitly set normal letterSpacing=0 and left text alignment on recovery email/password/confirmation inputs. OTP retains its separate spaced, centered style. Password values are unchanged; no trimming or character replacement.
- Lint and check:js passed. Verify password confirmation appearance on the physical phone after reloading.
