# Rà soát mobile [27/11/2026]

## Đăng ký đã bổ sung — ghi nhận lịch sử trước khi revert backend

- Student: họ tên, email, điện thoại, trường đang học, mục tiêu ĐGNL, cơ sở, mật khẩu/xác nhận và điều khoản. SchoolName và TargetScore đã được nối từ mobile đến Identity handler và các cột student hiện có.
- Parent: thông tin chung, không có trường học, mục tiêu hoặc cơ sở; client loại các giá trị student dù còn trong state khi đổi role.
- Cả hai: kiểm tra email từ API, đăng ký tự mở OTP, xác thực rồi đăng nhập; ghi nhớ phiên và quên mật khẩu đã có.
- Backend mới giữ SchoolName/TargetScore tùy chọn cho client web cũ; cập nhật lại tài khoản student chưa kích hoạt giữ giá trị cũ nếu request không gửi hai trường.
- Không yêu cầu migration: mapping hiện tại dùng v_eval_identity.Students.school_name và target_score. Cần khởi động/deploy Identity bản sửa; chưa thử ghi database thật trong lần này.

## Những phần còn thiếu hoặc cần nghiệm thu

| Phần | Hiện trạng |
| --- | --- |
| Học phí | Mobile chưa gọi API trạng thái học phí, chưa hiển thị đã thanh toán/quyền lợi; login không trả isPaid |
| Liên kết phụ huynh với con | [02/12/2026] Nhập mã/PIN/link qua API connect sẵn có; chưa có API hủy liên kết; giữ nguyên backend |
| Hồ sơ | [01/12/2026] Sửa tên/điện thoại và thông tin học tập; đổi/reset mật khẩu qua API sẵn có. Email chỉ xem, chưa đổi ảnh; không bổ sung API backend |
| Lịch học | Có xem theo tuần; chưa có bộ lọc học kỳ/khóa học, chi tiết điểm danh như web; DTO hiện chưa có tên giáo viên |
| Thi, luyện tập, chat AI | Chưa triển khai trên mobile theo phạm vi Companion hiện tại |
| Thông báo đẩy | Chỉ cảnh báo trong app; chưa push khi app đóng |
| Teacher/Admin | Chưa hỗ trợ mobile, login chỉ nhận student/parent |
| Khối lớp | Form web đang dùng không render; API đăng ký chưa nhận, mobile chưa có |
| Đồng ý điều khoản | Có kiểm tra form, chưa lưu bằng chứng đồng ý tại backend |
| Campus student | Handler vẫn giới hạn hai ID định sẵn và đổi ID khác sang mặc định; chưa sửa nghiệp vụ này |
| Đăng ký lại chưa OTP | School/goal có cập nhật; thay role/campus chưa được xử lý lại trong nhánh gửi lại đăng ký |
| Web registration | Chưa gửi schoolName/targetScore; không sửa web trong task này |
| Thiết bị và môi trường thật | Cần kiểm tra email OTP, đăng ký/login, dữ liệu DB, quyền từng role và giao diện trên điện thoại thật |

## Kiểm chứng

- Mobile: lint, check:js, 12 test contract/session đạt; export Android/iOS/web đạt tại .local_logs/registration-school-export.
- Identity: API build đạt 0 warning/0 error; 6 test đăng ký đạt, gồm tạo student với school/goal, cập nhật hoặc giữ trường khi đăng ký lại, parent không tạo student, validation giới hạn trường/điểm.
- Test backend dùng repository/UnitOfWork mock, không phải kiểm chứng trực tiếp bản ghi trên database. Chưa tạo tài khoản hay gửi email thật.


## Trạng thái hiện tại [01/12/2026]

Phần mở rộng backend đăng ký SchoolName/TargetScore đã revert theo yêu cầu. Mobile vẫn có các trường và gửi payload, nhưng backend HEAD không lưu chúng khi đăng ký. Có thể cập nhật qua hồ sơ sau đăng nhập bằng API hiện có. Không có thay đổi backend đi kèm các commit mobile.
