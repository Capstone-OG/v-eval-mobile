# Đối chiếu API mobile [27/11/2026]

Mobile gọi HTTP qua `EXPO_PUBLIC_API_URL`, không dùng dữ liệu mẫu khi chạy ứng dụng. Test dùng fetch giả để kiểm tra contract; kết quả test không phải chứng nhận backend đang chạy.

| Chức năng | HTTP / đường dẫn | Nguồn backend đối chiếu |
| --- | --- | --- |
| Đăng ký | POST `/api/auth/register` | Identity AuthController, RegisterUserCommand |
| Danh sách cơ sở đăng ký | GET `/api/v1/campuses` | Identity CampusesController |
| Kiểm tra email trước đăng ký | GET `/api/auth/validate-email?email=...` | ValidateEmailQuery: MX, khả dụng, gợi ý sửa |
| Xác thực email | POST `/api/auth/verify-account` | Identity AuthController, VerifyAccountCommand |
| Đăng nhập | POST `/api/auth/login` | Identity AuthController, AuthResponseDto |
| Gửi OTP khôi phục | POST `/api/auth/forgot-password` | ForgotPasswordCommand: email |
| Kiểm tra OTP khôi phục | POST `/api/auth/verify-reset-otp` | VerifyResetOtpCommand: email, otpCode |
| Đặt lại mật khẩu | POST `/api/auth/reset-password` | ResetPasswordCommand: email, otpCode, newPassword, confirmPassword |
| Refresh | POST `/api/auth/refresh-token` | Identity AuthController, RefreshTokenCommand |
| Đăng xuất | POST `/api/auth/logout` | Identity AuthController, LogoutCommand |
| Tiến độ học sinh | GET `/api/practice/analytics/student/{id}/dashboard` | Practice AnalyticsController, StudentDashboardResponseDto |
| Danh sách con | GET `/api/practice/analytics/parent/{id}/children` | Practice AnalyticsController, ParentDashboardResponseDto |
| Lịch học | GET `/api/practice/schedules/students/{id}/timetable?fromDate=...&toDate=...` | Practice SchedulesController, StudentTimetableResponseDto |
| Dự báo | GET `/api/practice/predictions/my-forecast?studentId=...` | Practice PredictionsController, MyForecastResponseDto |
| Cảnh báo học sinh | GET `/api/practice/early-warnings/my-alerts?studentId=...` | Practice EarlyWarningsController, MyAlertsResponseDto |
| Đánh dấu đã đọc | PATCH `/api/practice/early-warnings/{id}/read?studentId=...` | Practice EarlyWarningsController |
| Cảnh báo phụ huynh | Đọc `children[].aiParentAlerts` từ API danh sách con | ParentDashboardResponseDto |

Gateway có route `/api/auth/{**catch-all}` và `/api/practice/{**catch-all}`. AuthController thực tế khai báo `/api/Auth`; không có rewrite cho `/api/v1/identity/auth/refresh-token`. Đã sửa mobile refresh về `/api/auth/refresh-token`.

Payload đăng ký chung gồm `email`, `password`, `fullName`, `phone`, `roleName` (`STUDENT` hoặc `PARENT`). Student gửi thêm `schoolName`, `targetScore` dạng số và `campusId` nếu có lựa chọn. Parent không gửi các trường student. [01/12/2026] Phần mở rộng đăng ký SchoolName/TargetScore đã được revert theo yêu cầu. Mobile vẫn gửi hai trường nhưng backend HEAD không lưu chúng trong luồng đăng ký; người dùng có thể cập nhật sau đăng nhập qua Students/me/profile. Campus vẫn dùng logic ID định sẵn hiện có của backend. Đăng ký không cấp phiên, phải nhập OTP email rồi đăng nhập; không hiển thị OTP phát triển trong response.

## Đồng bộ form với web [27/11/2026]

Đã kiểm tra `v-eval-web-client/src/App.jsx`: trang auth đang dùng là WebLoginPage với RegisterForm. Student có họ tên, email, điện thoại, mục tiêu ĐGNL 900+/800+/700+, cơ sở, mật khẩu/xác nhận và điều khoản. Parent có các trường chung trừ mục tiêu. Khối lớp chỉ xuất hiện trong AuthModal cũ; RegisterForm đang dùng không render khối lớp.

Mobile đã bổ sung các trường còn thiếu, kiểm tra email trên blur và trước submit bằng API thật (bao gồm gợi ý sửa), chuẩn hóa điện thoại, cơ sở mặc định đầu danh sách cùng chọn lại, điều khoản bắt buộc, tự chuyển OTP sau đăng ký. Nếu tải cơ sở lỗi, hiển thị retry và chặn submit thay vì lặng lẽ đăng ký vào cơ sở khác. Không có cơ sở nào từ API thì không gửi campusId, tương tự payload web khi danh sách trống.

Ghi nhận lịch sử trước khi revert backend: mobile đã gửi mục tiêu và tên trường; Identity đã nhận và ghi qua student repository/UnitOfWork. Web vẫn chưa gửi hai giá trị này nên web cũ tiếp tục hoạt động với các thuộc tính tùy chọn. Mobile đã bỏ cơ sở khỏi form parent và payload parent. Điều khoản chưa có bản ghi consent riêng, khối lớp chưa có trường trong contract. Nghiệm thu ghi dữ liệu trên database đang chạy còn chờ.

Login giữ email/password như controller, bổ sung ghi nhớ phiên (tắt thì token chỉ ở bộ nhớ, kể cả sau refresh), và tự mở xác thực OTP khi backend trả `Auth.AccountNotActivated`. Không mở đăng ký role nhân sự trên mobile. Kiểm chứng: 12 test, lint/check:js và Android/iOS/web export đạt; chưa smoke giao diện hoặc nghiệm thu API/mail/database trên thiết bị thật trong lần này.

Client đã hỗ trợ phản hồi xác thực dạng `text/plain` của ASP.NET và danh sách lỗi validation `errors[].description`. Dữ liệu UI đã đối chiếu DTO dashboard, parent, forecast, alerts và timetable. DTO lịch hiện có teacherId nhưng không có teacherName; màn hình hiển thị chưa có thông tin khi thiếu tên, không tự tạo tên giáo viên.

## Mức kiểm chứng

Luồng khôi phục giữ OTP và mật khẩu trong state của một màn hình, không truyền qua URL hoặc lưu phiên. Chỉ chuyển sang nhập mật khẩu sau khi API xác thực OTP thành công; backend kiểm tra lại OTP khi reset. Thành công xóa các giá trị bí mật khỏi form và yêu cầu đăng nhập lại. Gửi lại mã quay về bước OTP; đổi email xóa OTP/mật khẩu. Backend thu hồi refresh token cũ khi reset. Không hiển thị OtpCode phát triển từ response. Sau bổ sung khôi phục: 10 test, lint/check:js và Android/iOS/web export đạt; chưa kiểm chứng email và database thật.

- Đã đọc controller, DTO, validator và cấu hình route Gateway tại checkout hiện tại.
- ESLint, check:js và 8 test HTTP/session/contract đạt; test chạy bằng `node --test --experimental-test-isolation=none tests/client.test.js` vì sandbox chặn tiến trình con của test runner mặc định.
- Kiểm tra trực tiếp `http://192.168.2.14:5212/health`: không kết nối được tại thời điểm kiểm tra. Không có listener Gateway 5212 được phát hiện.
- Chưa xác nhận luồng email OTP, ghi database, login/token thật, dữ liệu thật và quyền truy cập khi chạy xuyên Gateway. Cần khởi động backend cùng cấu hình database/mail và dùng tài khoản thử nghiệm.
- Chưa thực hiện tạo tài khoản hoặc gửi email thật trong lần kiểm tra này.

## [02/12/2026] Backend kept unchanged

| Function | Existing API / limitation | Mobile decision |
| --- | --- | --- |
| Link child | POST /api/v1/users/parent-link/connect; body codeOrLink | Implemented using current authenticated session |
| Unlink | No existing endpoint found | Removed UI and adapter; reported to user |
| Child timetable | Existing student timetable route; parent read contract unclear | Parent tab remains disabled; reported to user |
| Child forecast | my-forecast resolves caller ID before query studentId | Parent tab remains disabled; reported to user |

All backend changes from the preceding attempt were reverted. No new backend deployment is required for the retained link form. Live-account verification remains pending.

## [03/12/2026] Parent read-only additions

- POST /api/v1/users/parent-link/request: studentIdentifier; authenticated parent, no ParentId override.
- GET /api/practice/analytics/student/{studentId}/dashboard: selected roster child's real score, competency, roadmap and recent exams.
- GET /api/practice/diagnostic-submissions/student/{studentId}: selected child's history, same route as web.
- GET diagnostic-submissions/{id} or mock-exams/{id}: summary only; studentId must match selected child.
- GET /api/practice/payments/status-by-student/{studentId}: tuition and transactions, read-only; response studentId checked.
- Parent Dashboard still supplies the roster, teacher and AI alerts. No child X-User-Id overrides, payment writes or new backend routes. Source/contract validation passed; live-account verification pending.
