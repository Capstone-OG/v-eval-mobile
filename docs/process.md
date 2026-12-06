# Kiến trúc và tiến độ mobile

## Kiến trúc

`ToastProvider` nằm trong `SafeAreaProvider`, bao ngoài phiên đăng nhập và các route. Toast duy trì qua chuyển trang; `ToastViewport` tại root và trong các native Modal để phản hồi không bị che. `useToastState` giữ lỗi tại form đồng thời bật toast; `useResource` chỉ báo lỗi của request còn hiệu lực. Hàng đợi giới hạn 5 thông báo, gộp nội dung trùng, tự ẩn và cho phép đóng thủ công.

Project độc lập `All Services/v-eval-mobile`; dùng React Native/Expo, toàn bộ UI là JSX. `src/app` dùng Expo Router cho auth và bottom tabs; `SessionContext` quản lý phiên; HTTP client gửi Bearer token tới cùng API Gateway với web. Không thay đổi backend hoặc các web checkout.

Native lưu phiên bằng SecureStore, browser preview chỉ dùng bộ nhớ. Client có timeout, một refresh request khi nhiều API cùng trả 401, và chặn response của phiên đã đăng xuất. Không giả lập dữ liệu thật khi lỗi backend.

Nguồn API: Identity auth; Practice Analytics, Schedules, Predictions và EarlyWarnings. Phụ huynh dùng Analytics Parent Dashboard, không thay header định danh để truy cập student forecast/alerts.

Đăng ký qua Identity `/api/auth/register` với role STUDENT/PARENT, sau đó xác thực OTP email qua `/api/auth/verify-account` rồi đăng nhập. Màn hình nằm trong `src/screens/auth`; đăng ký không tự tạo phiên. Xem [đối chiếu API](./api-audit.md) để phân biệt kiểm tra contract và nghiệm thu backend thật.

## Theo dõi triển khai

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Toast toàn ứng dụng | Hoàn thành code [02/12/2026] | Auth, OTP, cập nhật hồ sơ/mật khẩu, trạng thái đã đọc và lỗi dữ liệu; root + Modal hosts; lint/check:js, 23 test và export Android/web đạt; thiết bị thật chờ nghiệm thu |
| Expo JavaScript/JSX và Router | Hoàn thành | Project, cấu hình native/web, navigation và hướng dẫn môi trường |
| Auth và lưu phiên | Hoàn thành | SecureStore, refresh, retry và logout; có test phiên/API |
| Quên mật khẩu | Hoàn thành code [27/11/2026] | Email → OTP → mật khẩu mới; gửi lại mã/đổi email; 10 test và export ba nền tảng đạt, email/database thật chưa nghiệm thu |
| Đăng ký và OTP email | Hoàn thành code [27/11/2026] | Form hai role, validation theo backend, xác thực OTP và quay lại login; chưa nghiệm thu email/database thật |
| Đối chiếu API mobile | Hoàn thành [27/11/2026] | Sửa refresh về /api/auth/refresh-token; hỗ trợ text/plain và lỗi validation; Gateway 5212 hiện không kết nối được |
| Học sinh | Hoàn thành bản đầu | Tiến độ, lịch tuần, dự báo, cảnh báo in-app và đánh dấu đã đọc |
| Phụ huynh | Hoàn thành phạm vi API hiện có | Con đã liên kết, tiến độ, mức sẵn sàng và cảnh báo |
| Lịch/dự báo của con cho phụ huynh | Chờ người dùng kiểm tra BE | Chưa có contract quyền đọc rõ ràng; không mở tab và không sửa backend |
| Push khi app đóng | Chưa triển khai | Cần device registration API, sender worker, Expo/FCM/APNs |
| Kiểm tra cục bộ | Đạt | Unit tests, lint, JS syntax check, bundle ba nền tảng và browser smoke với fixture |
| Tái thiết kế UI/UX Mobile | Hoàn thành [27/11/2026] | Hiện đại hóa toàn diện giao diện Auth, Student, Parent, Shared và bottom tabs; bảo toàn 100% logic; pass 10/10 test, lint và type check |
| Nâng cấp Lịch học & Khắc phục cấn Bottom Tab | Hoàn thành [30/11/2026] | Dùng useSafeAreaInsets nâng tab bar khỏi mép dưới; tái thiết kế StudentScheduleScreen với bộ chọn ngày T2-CN, thống kê ca học, bộ lọc trạng thái và modal chi tiết ca học chuẩn Web; lint/typecheck/12 test đạt 100% |
| Chuông thông báo Header & Xem chi tiết | Hoàn thành [02/12/2026] | Nâng cấp hộp thông báo từ popup giữa màn hình sang dropdown popover sổ xuống ngay dưới nút Chuông (có mũi tên trỏ lên, đo tọa độ thực bằng measureInWindow, hiệu ứng trượt nhẹ, bấm ngoài để đóng); giữ nguyên chế độ xem chi tiết & lưu trạng thái đã xem qua API PATCH /read (Học sinh) / local storage (Phụ huynh) |
| Tái thiết kế layout Hồ sơ cá nhân | Hoàn thành [01/12/2026] | Nâng cấp AccountScreen.jsx (Hero Card, Popup Modal chỉnh sửa tách backdrop hết giật iOS, Lịch chọn Ngày thi dự kiến T2-CN, lưới 2 cột mục tiêu, nút Chỉnh sửa soft-blue, thẻ Bảo mật gọn gàng), nâng cấp AccountSecurityScreen.jsx và cân đối Top Header (logo 108x48, chuông/avatar 42x42) trong ui.jsx |
| Nâng cấp Header dùng chung & Dashboard Học sinh | Hoàn thành [02/12/2026] | Nâng cấp Page Header (`ui.jsx`) sang eyebrow pill `#DBEAFE` + H1 `34px` đậm nét + subtitle `15px`; tái thiết kế toàn diện `StudentProgressScreen.jsx` (Signature Hero Score Card `#0B1E4B` kèm `confidenceInterval` & vạch mốc mục tiêu, Bento lối tắt Lịch học/Dự báo, KPI có dải 7 ngày `weeklyActivityDays`, thẻ lộ trình lọc bỏ `DAG`, 4 miền năng lực chuẩn `%` có icon & pin mục tiêu, kết quả thi kèm số câu đúng) |
| Thiết bị thật / backend thật / signed build | Chờ nghiệm thu | Cần môi trường Gateway truy cập được, tài khoản test và thiết bị |

Không tạo commit hoặc thay đổi trạng thái merge đang có sẵn ở System-Repo.

## [27/11/2026] Cấu trúc màn hình theo vai trò

Giao diện được triển khai tại `src/screens/student`, `src/screens/parent`, `src/screens/auth`, `src/screens/shared`. `src/app` quản lý route và tab, gọi các màn hình; API/context/hooks/UI dùng chung giữ ở thư mục hiện có. Xem [hướng dẫn sửa file](./source-guide.md).

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Tách màn hình theo role | Hoàn thành | StudentProgress/StudentSchedule/StudentForecast/StudentAlerts; ParentChildren/ParentAlerts |
| Màn hình dùng chung | Hoàn thành | LoginScreen trong auth; AccountScreen trong shared |
| Điều hướng | Giữ nguyên | Route chọn màn hình theo role; tab phụ huynh vẫn không mở lịch/dự báo |
| Kiểm tra | Đạt | ESLint, check:js, 6 test; nghiệm thu thiết bị thật vẫn cần thực hiện |
- Validation [27/11/2026]: Android/iOS Hermes bundles and web export passed after allowing Hermes outside the sandbox; output: mobile .local_logs/role-folder-export. Real-device testing remains pending.

## [27/11/2026] Tối ưu hóa layout và giao diện người dùng Mobile

Đã hoàn tất việc chuẩn hóa và nâng cấp layout cho toàn bộ các màn hình:
- **Design Tokens & UI Primitives**: Tích hợp `BrandLogo` chuẩn web (`v-eval-logo-v2.png`), nâng cấp `Button` với hiệu ứng xúc giác lò xo (`Animated.spring` touch scale), hộp icon riêng và bóng đổ chiều sâu sắc nét; bổ sung background ambient có chiều sâu vào `Page` (`bgTopBackdrop` uốn cong 320px màu `#EFF6FF` kết hợp các quả cầu phát sáng mềm mại); bảng màu chuẩn, hỗ trợ thẻ `Badge`, `Card` có elevation.
- **Thanh điều hướng**: `src/app/(tabs)/_layout.jsx` chuẩn hóa icon active (filled) / inactive (outline), chiều cao touch target 60pt và border phân tách mờ.
- **Nhóm Auth & Chuyển động mượt mà**: Tái cấu trúc `LoginScreen` & `RegisterScreen` thoáng đãng trên nền background ambient; tích hợp thanh trượt vai trò (*Học sinh / Phụ huynh*) có animation lò xo lướt êm ái trên `RegisterScreen`; input có icon và eye toggle; banner lỗi/thành công rõ ràng.
- **Nhóm Student**: Hero cards cho điểm ước tính/dự báo, danh sách buổi học theo tuần phân màu trạng thái, thẻ cảnh báo học tập có border màu nhận diện mức độ.
- **Nhóm Parent & Shared**: Danh thiếp con cái, thông tin giáo viên phụ trách, danh sách cảnh báo phụ huynh và màn hình tài khoản chuẩn hóa.
- **Bảo toàn nghiệp vụ**: Giữ nguyên 100% logic API, state hooks, validation rules và SessionContext.


## [27/11/2026] Registration OTP entry correction

- Compared mobile with web WebLoginPage: successful registration automatically opens the email OTP step.
- Removed the redundant standalone verification button from mobile login. RegisterScreen already routes automatically to VerifyAccountScreen with the registration email after the API succeeds; this behavior is retained.
- Login now offers login, registration and password recovery. OTP is entered by the user from email, never auto-filled from backend development responses.
- ESLint and JavaScript checks passed. No backend changes, staging, commit or push; existing merge remains pending.

## [30/11/2026] Tái thiết kế Lịch học & Khắc phục cấn Bottom Tab

Đã hoàn thành các hạng mục tối ưu hóa UI/UX di động theo yêu cầu:
1. **Khắc phục lỗi cấn Bottom Tab Bar**:
   - Sử dụng `useSafeAreaInsets` trong `src/app/(tabs)/_layout.jsx`.
   - Tính toán khoảng đệm `paddingBottom` và chiều cao `tabHeight` linh hoạt theo từng thiết bị, nâng thanh điều hướng lên cao hơn vùng cử chỉ đáy (Home Indicator trên iOS và phím/thanh điều hướng trên Android).
   - Thêm `iconWrapperActive` với nền màu `#EFF6FF` tạo điểm nhấn cho tab đang được chọn.
2. **Tái thiết kế màn hình Lịch học (`src/screens/student/StudentScheduleScreen.jsx`) chuẩn Student Web**:
   - Giao diện mặc định là Lịch Tuần (Week Strip 7 ngày: T2-CN) nhỏ gọn; Lịch Tháng (Month Grid) sổ ra khi học sinh chạm vào thanh chọn tháng và tự động đóng lại khi chạm ra ngoài.
   - Hiển thị chấm chỉ báo ca học trên từng ô ngày; chạm vào bất kỳ ngày nào để xem ngay ca học của ngày đó.
   - Loại bỏ hàng nút lọc trạng thái thừa vì từng thẻ ca học đã có badge trạng thái trực quan.
   - Chuẩn hóa Popup chi tiết ca học căn giữa màn hình (Center Dialog) theo chuẩn `ScheduleSessionDialog` của Web: banner Xanh Navy `#1E3A8A` trang nhã, thẻ thông tin màu Slate `#F8FAFC` viền `#E2E8F0` đồng nhất, phân chia rõ ràng ngày/giờ, lớp học, phòng học, giảng viên, trạng thái điểm danh và lời nhắc chuẩn bị ZPD; nút hành động `"Đóng"` tinh gọn với icon và viền bo mềm mại.
   - Bổ sung Top App Header cố định có Logo V-Eval và Avatar người dùng với nền trong suốt đồng bộ 100% màu nền canvas; chạm vào avatar mở menu popup thông tin và Đăng xuất nhanh chóng.
   - Tối giản tiêu đề Thời khóa biểu trang nhã, tích hợp trạng thái ngày chọn trực tiếp vào chân thẻ Lịch Tuần (`calendarFooter`), loại bỏ các khối hộp rời rạc gây chắp vá.
3. **Nâng cấp các màn hình khác**:
   - `src/components/ui.jsx`: Tăng khoảng đệm chân trang `Page` lên 96–104px tránh che khuất nội dung bởi thanh tab bar; nâng cấp đổ bóng viền thẻ `Card`.
   - `src/components/ui.jsx`: Chuẩn hóa hệ thống Header dùng chung với H1 cỡ lớn đậm nét (`fontSize: 27`), eyebrow nhãn phân hệ và subtitle súc tích; áp dụng đồng bộ qua các màn hình (`StudentProgressScreen`, `StudentScheduleScreen`, `StudentForecastScreen`, `StudentAlertsScreen`, `AccountScreen`, `ParentChildrenScreen`, `ParentAlertsScreen`).
   - `StudentForecastScreen.jsx`: Bổ sung thanh trực quan hóa điểm dự báo IRT.
   - `StudentAlertsScreen.jsx`: Bổ sung bộ lọc Tất cả / Chưa đọc / Đã đọc.
   - `AccountScreen.jsx`: Tối ưu giao diện tài khoản và thông tin phiên làm việc.
4. **Kiểm thử chất lượng**:
   - Không can thiệp vào backend hoặc web client.
   - Lint sạch 100% (`npm run lint`), TypeScript check sạch (`npm run check:js`), 12/12 unit tests đạt (`npm test`), và export web bundle đạt 100%.
## Hồ sơ cá nhân [01/12/2026]

AccountScreen dùng useResource và API adapter qua HTTP client có Bearer/refresh để đọc Identity Users/me và Students/me/profile riêng học sinh. Không dùng hồ sơ phiên lưu làm dữ liệu mới nhất; lỗi API hiển thị lỗi và cho tải lại. Phạm vi LI-07 không nêu cập nhật hồ sơ mobile; màn hình chỉ xem, không gửi PUT. Phụ huynh không gọi endpoint hồ sơ học sinh.

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Hồ sơ cá nhân chỉ xem | Hoàn thành | Dữ liệu Identity thật, thông tin học tập riêng student, làm mới/lỗi/tải, đăng xuất |
| Dọn nội dung trang Tài khoản | Hoàn thành | Bỏ giới thiệu/phiên bản/công nghệ, thông tin cố định và nhãn xác thực mặc định |
| Kiểm tra | Đạt | Lint, check:js, 13 test, Android export; thiết bị/backend có xác thực chưa nghiệm thu |

## Chuông thông báo & Chi tiết thông báo [01/12/2026]

Tích hợp chuông thông báo dùng chung (`NotificationProvider` + `NotificationCenterModal`) cạnh Avatar trên Top App Header:
- **Kiến trúc dữ liệu**: `src/context/NotificationContext.jsx` quản lý tập trung danh sách thông báo, số lượng chưa xem (`unreadCount`), modal 2 chế độ (`list` và `detail` trên một Modal duy nhất tránh lỗi lồng Modal trên iOS) và đồng bộ trực tiếp với `StudentAlertsScreen`, `ParentAlertsScreen`, Top Header và tab bar.
- **Lưu trạng thái đã xem**:
  - Học sinh: cập nhật state ngay lập tức (optimistic) kết hợp gọi API `PATCH /api/practice/early-warnings/{alertId}/read?studentId={studentId}` để lưu bền vững vào Database (`system_alerts.is_read`).
  - Phụ huynh: lưu trạng thái đã xem bền vững trên thiết bị qua `readAlertsStorage` (`SecureStore` / `localStorage`) do DTO `AiParentAlertDto` chưa có endpoint đánh dấu đã đọc riêng ở backend.

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Chuông thông báo cạnh Avatar | Hoàn thành | Icon chuông đơn giản + badge đỏ đếm số chưa xem (tối đa `9+`), xóa tab Cảnh báo thừa ở bottom tabs |
| Danh sách & Chi tiết thông báo tối giản | Hoàn thành | Giao diện trắng/xám Slate tối giản, bỏ các thẻ nhiều màu; lọc Tất cả/Chưa xem/Đã xem, nút Đọc hết, xem chi tiết đầy đủ kèm lời nhắn giáo viên |
| Lưu trạng thái đã xem | Hoàn thành | Tự động đánh dấu đã xem khi mở chi tiết; gọi API PATCH với Học sinh, lưu local storage với Phụ huynh |
| Kiểm tra | Đạt | ESLint 0 lỗi, check:js 0 lỗi, 18/18 test (gồm `tests/alerts.test.js`), web export thành công |
## Cập nhật hồ sơ mobile [01/12/2026]

Theo yêu cầu bổ sung của người dùng, phần chỉ xem ở trên được mở rộng thành xem và chỉnh sửa. AccountScreen dùng hai form và hai lần lưu độc lập, tránh lưu dở một biểu mẫu gồm nhiều API. Users/me/profile cập nhật họ tên/điện thoại; SessionContext và client đồng bộ hồ sơ phiên sau thành công. Students/me/profile cập nhật trường, mục tiêu 0–1200, ngày thi YYYY-MM-DD và giờ học 0,1–24. Client giới hạn payload; email, ID, vai trò, trạng thái và cơ sở chỉ xem. Ngày/điểm/giờ đã có cần giá trị thay thế vì backend không hỗ trợ xóa bằng null. Ảnh đại diện hiện chỉ xem.

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Chỉnh sửa cá nhân | Hoàn thành | Student/parent: tên tối đa 150 ký tự, số điện thoại Việt Nam, lưu/hủy, session sync |
| Chỉnh sửa học tập | Hoàn thành | Student: trường tối đa 255 ký tự, mục tiêu, ngày thi hợp lệ, số giờ; bảo toàn campus |
| Kiểm chứng | Đạt cục bộ | Lint/check:js, 18 test và Android export; chưa nghiệm thu cập nhật API thật trên thiết bị |
## Bảo mật tài khoản [01/12/2026]

Yêu cầu bổ sung của người dùng mở email đăng nhập từ chỉ xem sang đổi có xác thực. AccountSecurityScreen dùng adapter qua Bearer/refresh, không chỉnh email trong PUT hồ sơ chung. Gửi POST Users/me/change-email không OTP để yêu cầu mã; gửi cùng email/mật khẩu và OTP để xác nhận. Identity dùng Type CHANGE_EMAIL:userId với email đích để ràng buộc mã, tiêu thụ OTP và thu hồi refresh token cùng lần SaveChanges. Session mobile được xóa sau thành công; access token cũ hết hiệu lực theo TTL hiện hành. Đổi mật khẩu dùng endpoint sẵn có; không thay đổi chính sách thu hồi token của endpoint đổi mật khẩu. Reset OTP vẫn thu hồi refresh token theo backend hiện có.

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Đổi email | Hoàn thành code | Password + OTP email mới; kiểm tra duy nhất, báo lỗi gửi mail, không trả OTP; restart Identity cần thiết |
| Đổi mật khẩu | Hoàn thành code | Current/new/confirm, validation, ẩn mật khẩu, logout sau thành công |
| Đặt lại mật khẩu | Hoàn thành code | Truy cập được từ tài khoản đã đăng nhập; OTP/reset và logout sau thành công |
| Nghiệm thu | Đạt cục bộ | Identity build, 7 backend test, 19 mobile test, lint/check:js, Android/web export; SMTP/thiết bị thật chưa nghiệm thu |
- Kiểm chứng bổ sung: iOS Hermes export cũng đạt tại .local_logs/account-security-ios; Android/iOS/web đều bundle thành công.

## LAN configuration [01/12/2026]

| Item | Status | Detail |
| --- | --- | --- |
| Local mobile API address | Updated | .env now points to current computer IP 192.168.2.14:5212; restart Expo after env changes |
| Gateway LAN reachability | Passed on host | HTTP 200 on /api/v1/campuses; no backend modifications |


## Project setup checkpoint [01/12/2026]

| Component | Status | Detail |
| --- | --- | --- |
| Expo project configuration and branding | Versioned | Package/lockfile, entrypoints, SDK config, icons and developer guidance |
| Verification | Passed | Lint, JS checks, 19 tests and web export of complete tree |


## Authentication checkpoint [01/12/2026]

| Component | Status | Detail |
| --- | --- | --- |
| Auth and session/API files | Versioned | Login/register/OTP/recovery, refresh/session, adapters and contract tests |
| Verification | Passed | Lint, JS checks, 19 tests and web export |
| Registration school/goal persistence | Existing limitation | Backend rollback retained; update after login uses student profile API |


## Companion screen checkpoint [01/12/2026]

| Component | Status | Detail |
| --- | --- | --- |
| Student/parent companion screens | Versioned | Progress, weekly timetable, score forecast, linked-child summaries and tab routes |
| User/developer guides | Versioned | README, source guide, API audit and current gap review |
| Final code verification | Passed | Lint, JS checks, 19 tests and web export; live-device acceptance separate |

## Dropdown Thông báo dưới Chuông [02/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Neo tọa độ & toggle nút Chuông | Hoàn thành | Đo `measureInWindow` trong `ui.jsx`, lưu `anchor` trong `NotificationContext.jsx`, highlight trạng thái mở |
| Dropdown Popover sổ xuống | Hoàn thành | Mũi tên chỉ lên tâm nút Chuông, hiệu ứng `Animated.spring` trượt từ trên xuống, nền mờ nhẹ bấm ngoài để đóng, danh sách + chi tiết cùng khung |
| Dropdown Menu Avatar đồng bộ | Hoàn thành | Thu gọn menu Avatar trong `ui.jsx` thành dropdown menu mảnh kiểu select (`248px`) sổ xuống ngay dưới Avatar cùng nền tối `0.42`, mũi tên trỏ lên tâm Avatar, `Animated.spring`, bỏ nút `×`/thẻ con to, giữ 3 dòng chọn gọn Tài khoản & Hồ sơ / Đổi mật khẩu / Đăng xuất |
| Kiểm tra | Đạt | ESLint 0 lỗi, `check:js` 0 lỗi, 19/19 unit tests đạt, `export:web` 15 bundles thành công |


## Branding [02/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Tên hiển thị | Hoàn thành | V-Eval, không đổi slug hay application ID |
| Icon/favicon | Dùng logo hiện có | Logo ngang V-Eval; Fosta thiếu key nên chưa tạo được icon vuông riêng |
| Native splash | Đã cấu hình | expo-splash-screen SDK 58, logo contain rộng 240, nền trắng; cần rebuild để nghiệm thu |

## Nâng cấp Header dùng chung & Dashboard Học sinh [02/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Header trang dùng chung (`src/components/ui.jsx`) | Hoàn thành | Eyebrow dạng pill `#DBEAFE` chữ xanh đậm `12px`, H1 cỡ lớn `34px` (`fontWeight: 900`, `#0F172A`), phụ đề `15px` thoáng rõ áp dụng đồng bộ mọi màn hình |
| Dashboard Học sinh (`src/screens/student/StudentProgressScreen.jsx`) | Hoàn thành | Signature Hero Score Card `#0B1E4B` có khoảng tin cậy `confidenceInterval` & vạch mục tiêu 0–1200, Bento lối tắt Lịch học/Dự báo, KPI chặng & chuỗi 7 ngày `weeklyActivityDays`, lộ trình lọc chuỗi `DAG`, 4 miền năng lực chuẩn `%` có icon & mốc mục tiêu, kết quả thi hiển thị số câu đúng |
| Kiểm tra | Đạt | ESLint 0 lỗi, `check:js` 0 lỗi, 19/19 unit tests đạt, `export:web` 15 bundles thành công |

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

## Đồng bộ tên Tổng quan & làm rõ thẻ Chuỗi chuyên cần [02/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Đổi tên `Tổng quan` | Hoàn thành | Cập nhật tiêu đề màn hình `StudentProgressScreen.jsx` và nhãn tab đầu tiên học sinh trong `src/app/(tabs)/_layout.jsx` từ `Tiến độ` / `Tiến độ học tập` sang `Tổng quan` |
| Làm rõ thẻ `Chuỗi chuyên cần` | Hoàn thành | Chỉ hiện pill `Giữ chuỗi` khi `currentStreak > 0 && hasStreakFreeze` (ngược lại hiện `Kỷ lục X`), thêm dòng chú thích `7 ngày qua · X/7 ngày` cho dải 7 vạch `weeklyActivityDays` và cân đối footer với thẻ `Chặng hoàn thành` |
| Kiểm tra | Đạt | ESLint 0 lỗi, `check:js` 0 lỗi, 20/20 unit tests đạt, `export:web` 16 bundles thành công |
## [02/12/2026] Gộp Kết quả và Dự báo vào tab Điểm số

- Bottom tab học sinh còn Tổng quan, Lịch học, Điểm số và Tài khoản. Trong Điểm số có hai nút Kết quả / Dự báo, mặc định Kết quả khi bấm bottom tab.
- Route scores quản lý section qua query parameter; route forecast cũ chuyển sang scores?section=forecast. Lối tắt Dự báo trên dashboard mở đúng phần Dự báo; bấm bài thi trên dashboard giữ popup tóm tắt gọi API.
- Bộ chuyển section nằm trước loading/error/empty của Page, luôn dùng được khi API lỗi. Chỉ mount màn hình đang chọn để không tải API phần còn lại.
- Phần Kết quả ghi rõ điểm bài đã làm; phần Dự báo ghi Điểm ước tính mang tính tham khảo. Giữ nguyên API, guard học sinh và popup kết quả.
- Kiểm tra: lint, check:js, 20 test chạy trực tiếp và Android export Hermes đạt. Chưa nghiệm thu thao tác trên thiết bị/backend thật.

## Tái thiết kế giao diện tab Điểm số & Popup Kết quả [02/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Màn hình Điểm số (`src/screens/student/StudentScoresScreen.jsx`) | Hoàn thành | Bổ sung eyebrow `KẾT QUẢ HỌC TẬP`, 2 thẻ tóm tắt phân màu (xanh dương vs Navy/vàng), filter chip `Tất cả / Khảo sát / Thi thử`, 2 banner mục nổi bật khác biệt rõ rệt (`Khảo sát đầu vào` xanh dương vs `Thi thử gần đây` Navy/vàng gold), giữ nguyên điểm thô khảo sát và xử lý lỗi độc lập từng nguồn |
| Thanh chuyển `ScoreSectionSwitch.jsx` | Hoàn thành | Thanh chuyển đổi nổi khối có con trỏ trượt lò xo `Animated.spring` màu Deep Royal Navy `#0B1E4B`, hộp icon và 2 dòng nhãn (`Kết quả · Bài đã làm` / `Dự báo · Mô hình IRT`) |
| Popup Tóm tắt (`src/components/ResultSummaryModal.jsx`) | Hoàn thành | Banner Navy `#0B1E4B`, chạm ngoài để đóng, khối điểm trung tâm, thẻ thông số 4 dòng (quy đổi thời gian sang phút/giây dễ đọc), giữ nguyên kiểm tra `studentId` và phạm vi chỉ xem tóm tắt |
| Kiểm tra | Đạt | ESLint 0 lỗi, `check:js` 0 lỗi, 20/20 unit tests đạt, `export:web` 16 bundles thành công |

## [02/12/2026] Hai ô tổng quan kết quả hiển thị số bài

- Hai ô Khảo sát đầu vào / Thi thử gần đây đổi từ điểm bài gần nhất sang số bài có trong danh sách API. Không cộng/gộp điểm của các bài khác thang; số thi thử chỉ phản ánh danh sách gần đây, không khẳng định tổng lịch sử.
- Nguồn API lỗi hiển thị Chưa tải được thay vì số 0. Bỏ hàm chọn điểm gần nhất không còn dùng; giữ danh sách bài và popup xem kết quả.
- Kiểm tra: lint và check:js đạt.

## Đồng bộ Header & Tái thiết kế màn hình Dự báo [02/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Đồng bộ pill Header `KẾT QUẢ HỌC TẬP` | Hoàn thành | Bổ sung `eyebrow="KẾT QUẢ HỌC TẬP"` vào `StudentForecastScreen.jsx` giúp chuyển đổi `Kết quả | Dự báo` mượt mà không nhảy bố cục |
| Tái thiết kế `StudentForecastScreen.jsx` | Hoàn thành | Hero Card `#0B1E4B` có dải khoảng tin cậy từ Server & vạch mốc mục tiêu, thẻ Bảng cân đối điểm số có badge trạng thái & SEM từ API, thẻ Định hướng cải thiện tinh gọn |
| Kiểm tra | Đạt | ESLint 0 lỗi (`StudentForecastScreen.jsx` 0 cảnh báo), `check:js` 0 lỗi, 20/20 unit tests đạt, `export:web` 16 bundles thành công |

## Nâng cấp đồng bộ nút Đóng & Hủy toàn ứng dụng [02/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Nút `Đóng` & `Hủy` tông Đỏ Hồng mềm | Hoàn thành | Cập nhật đồng nhất sang `#FFF1F2` / viền `#FECDD3` / icon `#E11D48` / chữ `#BE123C` tại `ResultSummaryModal.jsx`, `StudentScheduleScreen.jsx`, `NotificationCenterModal.jsx`, `AccountScreen.jsx`, `AccountSecurityScreen.jsx` |
| Kiểm tra | Đạt | ESLint 0 lỗi/0 cảnh báo, `check:js` 0 lỗi, 23/23 unit tests đạt, `export:web` 16 bundles thành công |

## Tái thiết kế giao diện & hiệu ứng Toast Mobile [02/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Giao diện & hiệu ứng Toast (`src/context/ToastContext.jsx`) | Hoàn thành | Thẻ nổi khối bo 20px có vạch nhấn trái 4px, icon 2 lớp có halo, pill tiêu đề trạng thái + huy hiệu `+N` hàng đợi, hiệu ứng trượt lò xo `Animated.spring`, thanh đếm ngược tự ẩn mượt ở đáy thẻ và nút đóng tròn dễ chạm |
| Kiểm tra | Đạt | ESLint 0 lỗi/0 cảnh báo, `check:js` 0 lỗi, 23/23 unit tests đạt, `export:web` 16 bundles thành công |

## [02/12/2026] Tự đánh dấu đã đọc khi xem chi tiết

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Toast khi mở chi tiết thông báo | Hoàn thành | markAsRead hỗ trợ silent; mở chi tiết không hiện toast thành công, thao tác thủ công giữ xác nhận. Lint/check:js đạt; chưa nghiệm thu thiết bị thật. |

## [02/12/2026] Parent mobile - existing backend only

Mobile uses the existing connect endpoint and parent dashboard. All backend changes from the preceding implementation were reverted to checked-out HEAD; backend repositories are clean. Student schedule/forecast navigation is restored; no parent read routes or unlink adapters remain.

| Component | Status | Detail |
| --- | --- | --- |
| Link by account code/PIN/URL | Implemented on mobile | Existing POST /api/v1/users/parent-link/connect; no BE changes |
| Unlink child | Pending user backend review | No existing endpoint found |
| Child timetable | Pending user backend review | Student timetable exists; explicit parent access contract missing |
| Child forecast | Pending user backend review | Current endpoint resolves caller identity before supplied student ID |
| Validation | Passed | Lint/check:js and 24 mobile tests; live-account validation pending |

## [03/12/2026] Parent companion parity

ParentChildrenProvider owns the current parent's roster and active-child selection, scoped by account/role. ParentResultsScreen exposes progress, result history, warnings/teacher information and read-only tuition. Existing score and summary components accept a child ID selected from that roster. Existing Identity request and Practice dashboard/history/tuition APIs are reused; no BE changes.

| Component | Status | Detail |
| --- | --- | --- |
| Parent child selection and request linking | Implemented | Shared context, roster refresh, existing request endpoint |
| Progress and results | Implemented | Real dashboard fields and scoped history; result owner checks |
| Warnings and teacher details | Implemented | Parent Dashboard AI alerts, teacher phone and kickoff note |
| Tuition and transactions | Implemented, read-only | Existing status-by-student API; payment stays on web |
| Unlink/chat/parent forecast/schedule | Pending backend review | No invented endpoints, impersonated headers or mock data |
| Verification | Passed locally | Lint/check:js, 28 tests, web export; device/live accounts pending |

## [03/12/2026] Parent section navigation

| Component | Status | Detail |
| --- | --- | --- |
| Tab action | Fixed | Explicit router.navigate targets scores instead of setting params on a possibly inactive tab navigator |
| Tracking menu | Implemented | Four cards; each opens parent-detail with a section parameter |
| Child picker | Updated | Horizontal chips, avatar, selected state; shared parent context |
| Route access | Preserved | Ready/session/parent guards, roster-derived selected child |
| Checks | Passed locally | Lint/check:js, 28 tests, web export, browser fixture navigation at 390x844; physical iOS pending |

- Kiểm chứng bổ sung [03/12/2026]: export iOS Hermes đạt sau khi cho phép compiler chạy ngoài sandbox; chưa nghiệm thu thao tác trên iPhone thật.

## [03/12/2026] Unified parent home

| Component | Status | Detail |
| --- | --- | --- |
| Parent home | Implemented | Four feature cards above the linked-child roster; duplicate parent scores tab hidden |
| Child profile | Implemented | Child card selects the roster ID and opens parent-detail section profile; details and feature links use that child |
| Linking form | Preserved | Collapsible form opened from the roster header |
| ParentFeatureGrid | Shared | Reused by home and child profile, no duplicate tracking hub |
| Verification | Passed locally | Lint/check:js, 28 tests, web export and browser fixture navigation; physical device pending |

## [03/12/2026] Parent navigation simplification

| Item | Status | Detail |
| --- | --- | --- |
| Child selection | Updated | Horizontal selector before the four feature cards |
| Child management | Updated | Roster and link controls at the bottom of home |
| Profile | Simplified | Information only; no repeated feature grid |
| Validation | Passed locally | Lint/check:js, 28 tests, web export and browser fixtures; real device pending |

## [03/12/2026] Per-child parent workspace

| Component | Status | Detail |
| --- | --- | --- |
| Parent home | Updated | Linked-child list and Add link button only |
| Linking | Updated | Modal: input then Connect, optional existing request flow; keyboard/scroll support |
| Child workspace | Updated | Profile with four cards; childId carried through every detail route |
| Selection ownership | Updated | Exact roster lookup, no global selected child or fallback to another sibling |
| Validation | Passed locally | Lint/check:js, 28 tests, web export; browser fixtures cover three children and all four routes each; real device pending |

## Tái thiết kế giao diện Role Phụ huynh Mobile [03/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Trang chính Các con & Modal liên kết (`ParentChildrenScreen.jsx`) | Hoàn thành | Banner Navy `#0B1E4B` có lời chào/số con/nút Thêm liên kết vàng gold; thẻ con có viền đỉnh theo readiness, avatar chữ cái đầu, 3 chỉ số nhanh (Sẵn sàng, Giờ học tuần, Chuỗi), GV & nút Theo dõi con; Modal liên kết nền phủ tối `0.68` (`statusBarTranslucent`) nổi khối rõ nét, có nút Hủy đỏ hồng mềm |
| Lưới chức năng 4 ô (`ParentFeatureGrid.jsx`) | Hoàn thành | 4 thẻ Bento nổi khối có vạch nhấn đỉnh theo màu phân hệ, hộp icon đậm và mũi tên tròn |
| 4 màn chi tiết con (`ParentResultsScreen.jsx` + `onBack` `StudentScoresScreen.jsx`) | Hoàn thành | Chuẩn hóa nút Quay lại trên Top Header + ChildContextBanner Navy; nâng cấp đầy đủ `profile`, `progress` (Hero Score + KPI 7 ngày + 4 miền `%`), `warnings` (thẻ GV + cảnh báo phân màu) và `tuition` (Hero trạng thái + lịch sử giao dịch) |
| Kiểm tra | Đạt | ESLint 0 lỗi/0 cảnh báo, `check:js` 0 lỗi, 28/28 unit tests đạt, `export:web` 17 bundles thành công |

## Phân trang Xem thêm từng 5 bài (Khảo sát & Thi thử) [03/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Xem thêm từng 5 bài & Thu gọn (`StudentScoresScreen.jsx`) | Hoàn thành | Mặc định hiện 5 bài cho mỗi mục Khảo sát đầu vào & Thi thử gần đây (dùng chung cả Học sinh & Phụ huynh), mỗi lần bấm `Xem thêm` mở tiếp 5 bài cho tới hết, kèm nút `Thu gọn` và bộ đếm `X/Y bài` |
| Kiểm tra | Đạt | ESLint 0 lỗi/0 cảnh báo, `check:js` 0 lỗi, 28/28 unit tests đạt, `export:web` 17 bundles thành công |

## [03/12/2026] Parent study-hour label

| Item | Status | Validation |
| --- | --- | --- |
| Parent child-card hour unit | Updated from g to giờ | Lint/check:js passed; backend unchanged |

## [03/12/2026] Student commit grouping

| Item | Status | Detail |
| --- | --- | --- |
| Student scores/navigation | Ready for commit | Five-item pagination, explicit score-tab navigation, hero highlight cleanup |
| Parent workspace | Separate commit | Parent routes, roster, adapters and shared child-result ownership |
| Validation | Passed locally | Lint/check:js, 28 tests and web export on final working tree |

## [03/12/2026] Separate parent delivery

| Group | Status | Scope |
| --- | --- | --- |
| Student | Committed fdaa702 | Score pagination/navigation and hero cleanup |
| Parent | Ready for separate commit | Modal linking, per-child routes and overview/results/warnings/tuition; shared result ownership and parent tests |
| Validation | Passed locally | Lint/check:js, 28 tests and web export; device/live API pending |

## Tái thiết kế Tài khoản cá nhân & Nút Đăng xuất / Hủy / Đóng [03/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Trang Tài khoản cá nhân (`AccountScreen.jsx`) | Hoàn thành | Hero Card sáng sủa hiện đại (ảnh bìa xanh pastel `#E0F2FE`, avatar nổi viền trắng `78×78` + chấm online, nút Cập nhật hồ sơ nhanh, 2 ô Ngày tham gia/Cơ sở), nút icon `refresh` tròn đặt cạnh tiêu đề (`headerRight`), 3 thẻ phân màu (Cá nhân `#2563EB`, Học tập `#4338CA`, Bảo mật `#059669`) |
| Nút `Đăng xuất`, `Hủy`, `Đóng` đồng bộ (`#E11D48`) | Hoàn thành | Nâng cấp sang nút đỏ hồng đậm `#E11D48` chữ trắng + icon trắng + đổ bóng sâu trên 6 file (`AccountScreen`, `AccountSecurityScreen`, `ParentChildrenScreen`, `ResultSummaryModal`, `StudentScheduleScreen`, `NotificationCenterModal`) |
| Kiểm tra | Đạt | ESLint 0 lỗi/0 cảnh báo, `check:js` 0 lỗi, 28/28 unit tests đạt, `export:web` 17 bundles thành công |

## [03/12/2026] Link modal JSX repair

| Item | Status | Evidence |
| --- | --- | --- |
| Duplicate modal content / mismatched tags | Fixed | One ScrollView, one input, one footer; dialog closed correctly |
| Validation | Passed | Lint/check:js and web export; device reload pending |

## Tinh gọn Header trang dùng chung & Nâng cấp Thẻ hồ sơ Tài khoản cá nhân [03/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Page Header thoáng gọn (`src/components/ui.jsx`) | Hoàn thành | Trả về bố cục mở sạch gọn như cũ (không khung hộp/vòng sáng/vạch gạch), chỉ giữ chữ tiêu đề lớn **`36px`** (`fontWeight: 900`, `#0F172A`, `lineHeight: 43`) đồng bộ toàn ứng dụng |
| Thẻ định danh đầu trang `AccountScreen.jsx` | Hoàn thành | Thẻ trắng bo `24px` có ánh sáng ambient góc nhẹ, Avatar `72×72` `#2563EB` + chấm online, pill vai trò xanh dương & trạng thái xanh ngọc, 2 cột `NGÀY TẠO · CƠ SỞ` tích hợp hộp icon; giữ nút `refresh` tròn trong `headerRight`, 3 thẻ phân màu và nút `Đăng xuất` / `Hủy` `#E11D48` |
| Kiểm tra | Đạt | ESLint 0 lỗi/0 cảnh báo, `check:js` 0 lỗi, 28/28 unit tests đạt, `export:web` 17 bundles thành công |

## [03/12/2026] Exam score semantics and parent header

| Component | Status | Detail |
| --- | --- | --- |
| Exam grouping | Fixed | Authoritative history examType and submissionId deduplication; dashboard names only enrich records |
| Score display | Fixed | Diagnostics show correct/total questions; mocks show stored score matching detail, not dashboard-rescaled values |
| Overview/modal | Updated | History metadata enriches mixed dashboard history; modal recognizes response examType |
| Parent header | Updated | Single light welcome card, shorter copy and prominent linking action |
| Validation | Passed locally | Lint/check:js, 32 tests, web export, browser list/detail fixture; native/live acceptance pending |

## [03/12/2026] Score list / answer-count detail

| Item | Status | Detail |
| --- | --- | --- |
| List | Updated | Diagnostic converted score out of 1200; mock stored score; no repeated correct-count metadata |
| Popup | Updated | Correct/total answers once, plus duration/date/status |
| Verification | Passed | Lint/check:js, 33 tests, web export and browser fixtures; physical device pending |

## [03/12/2026] Final diagnostic display preference

| Exam type | List display | Source |
| --- | --- | --- |
| DIAGNOSTIC | Correct/total answers only | History totalCorrect/totalQuestions, no conversion |
| MOCK_EXAM | Points | Stored totalScore |
| Unknown dashboard row | No inferred score | Requires typed history |

Lint/check:js and 33 tests passed; backend unchanged.

## [03/12/2026] Score display fix commit

| Item | Status | Evidence |
| --- | --- | --- |
| Diagnostic counts / mock points | Ready for commit | Correct/total for diagnostics, stored points for mocks; no conversion or duplicate records |
| Verification | Passed | Lint/check:js and 33 tests; device/live-account pending |
| Unrelated UI changes | Kept separate | Modal button styling, account/parent/header edits excluded |

## Tái thiết kế Đăng nhập & Đăng ký (Dropdown Select) [03/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Màn hình Đăng nhập (`src/screens/auth/LoginScreen.jsx`) | Hoàn thành | Brand Header thoáng sáng + tiêu đề `32px`, ô input highlight khi focus, gom `Ghi nhớ đăng nhập` & `Quên mật khẩu?` trên 1 hàng ngang, liên kết chuyển Đăng ký tinh gọn |
| Màn hình Đăng ký (`src/screens/auth/RegisterScreen.jsx`) | Hoàn thành | Chuyển `Mục tiêu ĐGNL` và `Cơ sở đào tạo` từ danh sách radio dọc sang **Dropdown Select + Bottom Sheet Picker** (hỗ trợ loading/retry/empty), bộ chọn vai trò trượt lò xo chuẩn chiều rộng thực, phản hồi `validateEmail` ngay dưới ô Email và 3 pill kiểm tra mật khẩu trực tiếp |
| Kiểm tra | Đạt | ESLint 0 lỗi/0 cảnh báo, `check:js` 0 lỗi, 33/33 unit tests đạt, `export:web` 17 bundles thành công |

## [03/12/2026] Authentication and alert runtime regressions

| Item | Status | Evidence |
| --- | --- | --- |
| Login rememberMe | Restored | State declaration and parameter passed to session login |
| Registration checkEmail | Restored | Existing API handler with stale-result sequence protection |
| Notification read filters | Hardened | Reject non-array/null data; READ/UNREAD unit and browser fixtures |
| Undefined variables | Checked | no-undef enabled for source JS/JSX |
| Validation | Passed locally | Lint/check:js, 34 tests, web export and browser fixture; real iOS pending |

## Floating Select Dropdown cho màn Đăng ký [03/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Floating Anchored Select (`src/screens/auth/RegisterScreen.jsx`) | Hoàn thành | `FloatingSelectMenu` đo `measureInWindow`, sổ nổi đè ngay dưới (hoặc tự lật lên trên nếu sát đáy) đúng chiều rộng ô **Mục tiêu ĐGNL** & **Cơ sở đào tạo**, không đẩy khung bên dưới xuống, chạm ngoài đóng ngay |
| Kiểm tra | Đạt | ESLint (`no-undef`) 0 lỗi/0 cảnh báo, `check:js` 0 lỗi, 34/34 unit tests đạt, `export:web` 17 bundles thành công |

## [03/12/2026] Registration email input focus

| Item | Status | Detail |
| --- | --- | --- |
| Email label and frame | Updated | Ref-based focus from label/icon/padding taps; stable native frame and input hit area |
| iOS email semantics | Updated | textContentType emailAddress; autoComplete email retained on other platforms |
| Validation | Passed locally | Lint/check:js, web export and click/typing browser fixtures for both roles |
| Native iPhone | Pending | User-reported symptom not fully reproducible in browser |


## [03/12/2026] Registration input focus

| Hạng mục | Trạng thái | Kiểm chứng |
| --- | --- | --- |
| Focus toàn bộ ô đăng ký qua nhãn/khung | Đã sửa | Browser fixture cả hai vai trò đạt; lint/check:js/web export đạt; cần xác minh iPhone |


## [03/12/2026] Luồng gửi lại OTP đăng ký

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| Mobile yêu cầu gửi lại email xác thực | Hoàn thành | Dùng lại POST register cho tài khoản chưa kích hoạt; payload RAM, cooldown 60 giây, báo lỗi và fallback nhập lại thông tin |
| Kiểm thử | Đạt tại fixture | Lint/check:js/web export, 34 unit tests, browser đăng ký/gửi lại/lỗi/retry/fallback |
| Giao thư thực tế | Chưa xác minh | Cần backend chạy và kiểm tra SMTP/log Brevo; API hiện có thể thành công khi gửi thư thất bại |


## [03/12/2026] Nội dung ô nhập xác thực

- Hoàn thành: bỏ placeholder của toàn bộ ô đăng nhập và đăng ký theo yêu cầu; lint/check:js đạt.


## [03/12/2026] Chẩn đoán giao thư

- SMTP local: bị chặn tại AUTH với 525 Unauthorized IP address; chờ cấu hình danh sách IP được phép trong Brevo.
- Đối chiếu web: cooldown 60 giây; gửi lại kích hoạt chỉ thông báo, chưa gọi API. Không thay đổi web theo phạm vi được giao.
- Chưa kiểm chứng toàn bộ đăng ký/giao OTP thật; không tạo hoặc ghi đè tài khoản khi không có payload đăng ký gốc.


## [03/12/2026] Bàn giao thay đổi còn lại

| Nhóm | Trạng thái | Phạm vi |
| --- | --- | --- |
| Xác thực | Hoàn thành mobile | Giao diện login/register, focus input, bỏ placeholder, resend OTP và no-undef |
| Phụ huynh | Hoàn thành | Giao diện danh sách con và modal liên kết |
| Học sinh | Hoàn thành | Nút đóng chi tiết lịch học |
| Tài khoản | Hoàn thành | Giao diện hồ sơ, làm mới và nút hủy bảo mật |
| Dùng chung | Hoàn thành | Tiêu đề trang, nút đóng kết quả/thông báo, lọc thông báo an toàn |
| Kiểm thử cuối | Đạt | Lint/check:js, 34 tests, web export |
| SMTP | Chưa giải quyết | Brevo từ chối IP với mã 525 |

## Thiết lập CI & Auto-Release Android APK [05/12/2026]

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| CI kiểm định tự động (`.github/workflows/ci.yml`) | Hoàn thành | Node 22, `npm ci`, `lint`, `check:js`, `test`, `export:android` cho `develop` & `main` |
| Auto Build & Release APK (`.github/workflows/build-and-release-apk.yml`) | Hoàn thành | `expo prebuild` + Gradle `assembleRelease` (`arm64-v8a`), xuất `V-Eval.apk`, upload artifact, tự động tạo GitHub Release & báo cáo Discord |
| Commit Tracker (`.github/workflows/discord-commit-tracker.yml`) | Hoàn thành | Tự động gửi thông tin commit và `UPDATE.md` về Discord |

### Parent child overview loading - 06/12/2026

ParentChildrenProvider owns the session-scoped overview resource. Navigation focus does not invalidate it. The child profile refresh button, pull-to-refresh, retry and successful linking explicitly reload it. Progress, results and tuition retain their own section requests.

| Item | Status | Validation |
| --- | --- | --- |
| Preserve overview on back navigation and manual refresh | Implemented | Removed both focus reload effects; profile uses shared resource. Lint, check:js, 34 tests and iOS Hermes export passed. Verify navigation and refresh on device. |


### Login keyboard layout - 06/12/2026

The login Page uses native iOS ScrollView keyboard insets as the single keyboard layout adjustment. The shared Page option defaults off to contain the change to login.

| Item | Status | Evidence / remaining work |
| --- | --- | --- |
| First password-focus keyboard layout | Implemented; device validation pending | Removed login KeyboardAvoidingView; enabled keyboardAware on login. Lint, check:js and iOS Hermes export passed. Verify first focus, field switching, hide/show password and dismissal on iPhone. |


### Notification detail scroll layout - 06/12/2026

Modal dismissal uses a sibling backdrop Pressable; the notification panel is a View. Detail height is bounded, header/footer do not shrink and the content ScrollView fills the remaining space.

| Item | Status | Validation |
| --- | --- | --- |
| Scroll long notification details | Implemented; device validation pending | Lint, check:js and iOS Hermes export passed. Verify long message/teacher note, close/back buttons and outside-tap dismissal on iPhone. |

### Standalone repository migration - 06/12/2026

| Item | Status | Details |
| --- | --- | --- |
| Detach `v-eval-mobile` from `System-Repo` | Completed | Independent `.git` pointing to `Capstone-OG/v-eval-mobile.git`; merged `origin/develop` (`6ec1072`) with `c315e1a`..`4494287` on `TNhan/branch-mobile`. |


### Parent payment receipt details - 06/12/2026

TuitionSection opens the existing PaymentReceiptModal from a transaction row. The selected receipt is resolved against the current child's payment list, so removed payments are not shown and refreshed values are used. Receipt details use the existing tuition response; the popup performs no payment action or additional fetch.

| Item | Status | Validation |
| --- | --- | --- |
| Transaction-row receipt navigation | Implemented | Touchable rows and accessible disclosure labels open the selected current-child payment |
| Web-aligned paper receipt | Implemented | Course heading, status, two-column details, pink amount, success-only confirmation caption and scrollable body |
| Status and amount integrity | Passed | Exact SUCCESS/PAID recognition; pending/failed/unknown states do not claim successful payment; unavailable fields remain unavailable |
| Checks | Passed | Lint, check:js, 38 tests and iOS Hermes export; phone interaction/visual acceptance pending |


## [06/12/2026] - Authentication input focus

Login retains stable native containers around email/password inputs; focus changes colors without introducing a native shadow stacking context.

| Item | Status | Verification |
| --- | --- | --- |
| Stable login field wrappers | Implemented | Lint, check:js, 38 tests and iOS Hermes export passed |
| Keyboard on physical iOS device | Pending | Reload app, type in both fields and switch focus |


## [06/12/2026] - Form keyboard handling

Authentication pages use native iOS ScrollView insets. All input containers retain stable native views; focus styling changes colors without native shadows. Modal forms retain their own KeyboardAvoidingView.

| Item | Status | Verification |
| --- | --- | --- |
| Seven-screen TextInput audit and focus stability changes | Implemented | Lint, check:js, 38/38 tests, iOS Hermes export and diff check passed |
| Expo Go keyboard regression on physical iPhone | Pending | Reload; type, switch fields, toggle password and test modal profile/link form |


## [06/12/2026] - Password-change keyboard layout

AccountSecurityScreen uses Page keyboardAware to include the iOS keyboard height in its scroll insets.

| Item | Status | Verification |
| --- | --- | --- |
| Confirmation and save-area scrolling | Implemented | Lint, check:js, iOS Hermes export passed; phone verification pending |


## [06/12/2026] - Password validation feedback

Password-change feedback is derived from current input on each render and the submit handler retains validation before calling the API.

| Item | Status | Verification |
| --- | --- | --- |
| New/current difference, confirmation match and save gating | Implemented | Lint, check:js and diff check passed; device check pending |


## [06/12/2026] - Login input guidance

Email and password inputs show Vietnamese placeholders when empty.

| Item | Status | Validation |
| --- | --- | --- |
| Login placeholders | Complete | Lint and check:js passed |


## [06/12/2026] - Input placeholder coverage

All mobile TextInput declarations and dynamic field-helper callers provide contextual empty-state guidance.

| Item | Status | Validation |
| --- | --- | --- |
| Registration placeholders and all-screen audit | Complete | 17 TextInput declarations, zero missing placeholder attributes; lint and check:js passed |


## [06/12/2026] - Recovery text spacing

Recovery password fields explicitly use normal character spacing and left alignment, separate from the OTP style.

| Item | Status | Validation |
| --- | --- | --- |
| Reset password and confirmation spacing | Implemented | Lint and check:js passed; phone visual verification pending |
