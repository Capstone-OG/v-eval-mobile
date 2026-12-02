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
