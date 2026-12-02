# [03/12/2026]

- Chuyển **Mục tiêu ĐGNL** và **Cơ sở đào tạo** trên màn **Đăng ký** (`src/screens/auth/RegisterScreen.jsx`) sang **Floating Anchored Select Dropdown** (`FloatingSelectMenu`): đo tọa độ thực bằng `measureInWindow`, sổ nổi đè ngay bên dưới đúng chiều rộng ô chọn **không đẩy khung bên dưới xuống** (tự lật lên trên nếu gần mép đáy), chạm ra ngoài tự đóng, hỗ trợ cuộn nội bộ và loading/retry/empty.
- Hoàn thiện giao diện **Đăng nhập** (`src/screens/auth/LoginScreen.jsx`) & **Đăng ký** (`src/screens/auth/RegisterScreen.jsx`): input focus highlight, gom `Ghi nhớ đăng nhập` & `Quên mật khẩu?` trên 1 hàng, thanh chọn vai trò trượt lò xo chuẩn khung và 3 pill kiểm tra mật khẩu trực tiếp.
- Kiểm thử đạt 100%: ESLint (`no-undef`) 0 lỗi/0 cảnh báo, `npm run check:js` 0 lỗi, 34/34 unit tests đạt, `npm run export:web` xuất bản 17 bundles thành công. Không sửa Backend hay Web Client.

- Đăng ký: chạm nhãn/biểu tượng/khung email đều focus ô nhập; thêm cấu hình email riêng iOS. Lint/check:js, web export và browser fixture nhập email cả hai role đạt; chờ thử lại iPhone, BE/Web không đổi.

- [03/12/2026] Sửa focus toàn bộ ô đăng ký mobile (họ tên/email/điện thoại/trường/mật khẩu/xác nhận); browser fixture cả hai vai trò, lint/check:js và web export đạt. Chưa xác minh iPhone thực tế.

- [03/12/2026] Mobile: thêm gửi lại OTP đăng ký qua API register hiện có, chờ 60 giây, báo lỗi/retry và fallback nhập lại thông tin. Lint/check:js/web export, 34 tests và browser fixture đạt. Chưa xác minh giao thư thật; BE/Web giữ nguyên.

- [03/12/2026] Mobile: bỏ toàn bộ placeholder trong 8 ô đăng nhập/đăng ký; giữ nhãn, lint/check:js đạt.

- [03/12/2026] Kiểm tra SMTP thật: AUTH bị Brevo chặn với lỗi 525 Unauthorized IP address; chưa gửi được thư. Web có cooldown 60 giây nhưng gửi lại kích hoạt chỉ hiện thông báo, không gọi API. Không sửa runtime BE/Web.

- [03/12/2026] Chốt các chỉnh sửa mobile còn lại theo nhóm xác thực/phụ huynh/học sinh/tài khoản/dùng chung/tài liệu; lint/check:js, 34 tests và web export đạt. SMTP 525 còn tồn tại; không sửa BE/Web.
