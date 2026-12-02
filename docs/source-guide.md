# Hướng dẫn tìm file để sửa mobile

## Màn hình theo vai trò

Giao diện nằm trong `src/screens/`. Tên file mô tả role và chức năng; không đặt component thường trong `src/app/` vì Expo Router coi các file tại đó là route.

| Muốn sửa | File |
| --- | --- |
| Đăng nhập chung | [LoginScreen.jsx](../src/screens/auth/LoginScreen.jsx) |
| Quên mật khẩu, OTP và đặt mật khẩu mới | [ForgotPasswordScreen.jsx](../src/screens/auth/ForgotPasswordScreen.jsx) |
| Đăng ký học sinh/phụ huynh | [RegisterScreen.jsx](../src/screens/auth/RegisterScreen.jsx) |
| Xác thực OTP email | [VerifyAccountScreen.jsx](../src/screens/auth/VerifyAccountScreen.jsx) |
| Tiến độ học sinh | [StudentProgressScreen.jsx](../src/screens/student/StudentProgressScreen.jsx) |
| Lịch học sinh | [StudentScheduleScreen.jsx](../src/screens/student/StudentScheduleScreen.jsx) |
| Dự báo học sinh | [StudentForecastScreen.jsx](../src/screens/student/StudentForecastScreen.jsx) |
| Cảnh báo học sinh, đánh dấu đã đọc | [StudentAlertsScreen.jsx](../src/screens/student/StudentAlertsScreen.jsx) |
| Danh sách con của phụ huynh | [ParentChildrenScreen.jsx](../src/screens/parent/ParentChildrenScreen.jsx) |
| Cảnh báo của con cho phụ huynh | [ParentAlertsScreen.jsx](../src/screens/parent/ParentAlertsScreen.jsx) |
| Tài khoản và đăng xuất chung | [AccountScreen.jsx](../src/screens/shared/AccountScreen.jsx) |

## Các phần dùng chung

| Thư mục/file | Trách nhiệm |
| --- | --- |
| `src/app/` | Route Expo Router; các file route gọi màn hình tương ứng |
| `src/app/(tabs)/_layout.jsx` | Tên, biểu tượng, thứ tự và quyền hiển thị tab |
| `src/components/ui.jsx` | Màu sắc, Page, Card, Button và giao diện dùng chung |
| `src/context/SessionContext.jsx` | Phiên đăng nhập và cung cấp API |
| `src/services/companion.js` | Endpoint và dữ liệu API nghiệp vụ |
| `src/services/client.js` | HTTP, Bearer token và refresh |
| `src/services/storage.js` | Lưu phiên trên thiết bị |
| `src/hooks/useResource.js` | Tải, làm mới và xử lý dữ liệu màn hình |
| `src/utils/format.js` | Định dạng ngày, số, tuần và khoảng điểm |

Mobile hiện hỗ trợ hai role: học sinh và phụ huynh. Tài khoản và đăng nhập dùng chung. Giáo viên/admin chưa có màn hình mobile. Lịch và dự báo hiện chỉ dành cho học sinh. Phụ huynh nhập mã/PIN/link tại ParentChildrenScreen qua API connect sẵn có; chưa có hủy liên kết hoặc lịch/dự báo của con. Các URL và cơ chế chọn tab được giữ nguyên khi tách file.

RegisterScreen chứa tên trường, mục tiêu và chọn cơ sở riêng học sinh; hai role có điều khoản và kiểm tra email. SchoolName/TargetScore vẫn gửi khi đăng ký nhưng backend hiện tại không lưu do phần mở rộng đã revert; cập nhật hồ sơ sau đăng nhập dùng Students/me/profile. LoginScreen chứa ghi nhớ phiên và chuyển OTP khi tài khoản chưa kích hoạt. Xem [đối chiếu API](./api-audit.md) và [các phần còn thiếu](./mobile-gap-review.md).

## [03/12/2026] So sánh phụ huynh Web và Mobile

Đối chiếu với V-Eval-Web_Client chữ to. Chỉ sửa mobile; giữ nguyên BE và cả hai repo web.

| Chức năng | Web hiện tại | Mobile sau cập nhật |
| --- | --- | --- |
| Liên kết mã/PIN/link | API connect | Đã có; giữ nguyên |
| Yêu cầu qua email/SĐT/mã tài khoản | API request, học sinh xác nhận | Đã thêm; cần con xác nhận trên web |
| Chọn con | Bộ chọn con dùng chung | Đã thêm bộ chọn trong Theo dõi con, mở từ thẻ Các con |
| Mức sẵn sàng | READY/ACCELERATING/PREPARING/NOT_READY | Đã sửa mapping, không tự tạo điểm khi thiếu dữ liệu |
| Tiến độ, điểm mục tiêu, năng lực | Gọi student dashboard; một số phần UI có fallback mẫu | Đã thêm từ DTO thật: điểm, radarCompetency, roadmapProgress, streak; không dùng dữ liệu mẫu |
| Kết quả thi | Dashboard và diagnostic history | Đã thêm danh sách khảo sát/thi thử và popup tóm tắt, kiểm tra studentId bài làm |
| Cảnh báo và giáo viên | Dashboard cộng early-warnings, nhắn tin localStorage | Đọc cảnh báo Parent Dashboard và giáo viên/điện thoại/ghi chú; không giả lập gửi tin |
| Học phí, giao dịch | API status-by-student và thanh toán web | Đã thêm xem trạng thái/khóa/lớp/thời gian và giao dịch; thanh toán ở web theo phạm vi docs |
| Hủy liên kết | Chỉ toast, đóng popup và reload; không API hủy | Chưa thêm; cần API thật |
| Dự báo riêng, cảnh báo chi tiết theo con | Web tự gửi X-User-Id của con; Gateway có thể ghi đè thành ID phụ huynh | Chưa mở API my-forecast/my-alerts cho phụ huynh; cần contract BE đúng quyền. Điểm ước lượng từ dashboard đã hiển thị |
| Lịch học của con | Không có tab lịch trong menu phụ huynh hiện tại | Chưa mở; docs yêu cầu nhưng cần xác nhận quyền đọc API |
| QR camera, chat giáo viên, push nền | Link QR/localStorage; chưa chứng minh API tương ứng | Chưa thêm camera/chat/push; có thể dán link để liên kết |

Kiểm chứng: lint và check:js đạt; 28 test đạt; export web 16 bundles thành công. Đây là kiểm tra source/contract; chưa nghiệm thu tài khoản thật hoặc điện thoại.

## [03/12/2026] Điều hướng Theo dõi con mới

- Tab Theo dõi con: ParentResultsScreen hiển thị 4 ô menu, không còn dãy nút chuyển mục dài.
- Route src/app/parent-detail.jsx đọc section, kiểm tra phiên/role phụ huynh và mở màn chi tiết tương ứng. Không thêm route trong bottom tabs.
- ParentChildPicker: chip ngang dùng chung, giữ lựa chọn theo phiên.
- Listener tab scores dùng router.navigate có route đích; không gọi navigation.setParams khi tab chưa sẵn sàng.

## [03/12/2026] Màn phụ huynh hợp nhất

- ParentChildrenScreen: trang chính duy nhất, 4 ô ở trên và danh sách con ở dưới; liên kết con mở bằng nút ở đầu danh sách.
- ParentFeatureGrid: bốn ô điều hướng dùng chung, áp dụng cho con đang chọn trong context.
- Bấm thẻ con mở parent-detail với section profile; ParentResultsScreen hiển thị hồ sơ rồi các ô chức năng của đúng con.
- Tab scores ẩn với phụ huynh; route cũ redirect về trang chính. Các màn chi tiết vẫn giữ nút quay lại và bộ chọn con ngang.

## [03/12/2026] Bố cục phụ huynh hiện tại

ParentChildrenScreen: bộ chọn con trên cùng, bốn ô chức năng ở giữa, Quản lý các con ở cuối. ParentResultsScreen section profile chỉ có thông tin hồ sơ, không chứa ParentFeatureGrid. Bốn ô điều hướng chỉ đặt tại màn chính.

## [03/12/2026] Luồng hiện tại theo từng con

- ParentChildrenScreen: danh sách con, nút Thêm liên kết mở modal nhập mã rồi Kết nối. Không có bốn ô tại trang đầu.
- Bấm con mở parent-detail với childId và section profile; hồ sơ chứa bốn ô chức năng.
- ParentFeatureGrid bắt buộc childId, giữ ID này khi mở các mục. ParentResultsScreen dùng linkedChildById kiểm tra chính xác trong roster; không tự thay bằng con khác.
- Đã xóa ParentChildPicker và state chọn con toàn cục. Hướng dẫn các phiên bản bố cục phía trên chỉ là lịch sử.
