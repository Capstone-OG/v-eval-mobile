# V-Eval Companion Mobile

Ứng dụng React Native dùng **JavaScript / JSX**, Expo SDK 58 và Expo Router. Project nằm riêng tại `All Services/v-eval-mobile`, dùng chung backend/API Gateway với web; không import component DOM, MUI hoặc Tailwind từ web client.

## Chạy trên điện thoại

```powershell
cd "C:\capton\BE\System-Repo\All Services\v-eval-mobile"
npm ci
Copy-Item .env.example .env
# Sửa EXPO_PUBLIC_API_URL trong .env trước khi chạy.
npm start
```

Cài Expo Go tương thích SDK 58, kết nối điện thoại và máy chạy Gateway vào cùng mạng, sau đó quét QR. Với điện thoại thật, dùng IP LAN của máy chạy Gateway, ví dụ `http://192.168.1.100:5212`; không dùng `localhost`. Gateway phải lắng nghe trên địa chỉ LAN và firewall phải cho phép kết nối. Không đưa khóa bí mật vào biến `EXPO_PUBLIC_*` vì các giá trị này nằm trong bundle.

Không có `.env`: Android mặc định dùng `http://10.0.2.2:5212` cho Android Emulator; iOS Simulator và web preview dùng `http://localhost:5212`. Với bản build phát hành, sử dụng Gateway HTTPS. Bản build native dùng HTTP LAN có thể cần cấu hình cleartext transport riêng; template không bật HTTP không giới hạn cho bản phát hành.

```powershell
npm run android  # Mở Android Emulator đã được cài và chạy.
npm run web      # Preview giao diện React Native trên browser.
```

Tạo native build iOS cần macOS/Xcode hoặc dịch vụ EAS và tài khoản ký ứng dụng. Các bundle đã kiểm tra không phải APK/IPA đã ký.

## Phạm vi bản đầu

| Vai trò | Tính năng |
| --- | --- |
| Học sinh | Đăng nhập, điểm ước lượng/mục tiêu, tiến độ chặng, streak, năng lực, kết quả thi gần đây, lịch học theo tuần, dự báo và khoảng điểm từ server, cảnh báo và đánh dấu đã đọc |
| Phụ huynh | Liên kết mã/PIN/link, gửi yêu cầu qua email/SĐT, chọn con xem tiến độ/năng lực, kết quả thi, cảnh báo/giáo viên, học phí và giao dịch chỉ đọc |
| Phiên đăng nhập | Native SecureStore, khôi phục phiên, Bearer token, một lần refresh cho các request đồng thời, retry 401, đăng xuất và chặn kết quả request thuộc phiên cũ |

Không có số liệu mẫu trong app. Lỗi mạng, dữ liệu rỗng và dữ liệu chưa đủ được hiển thị riêng. Browser preview chỉ giữ phiên trong bộ nhớ; reload sẽ yêu cầu đăng nhập lại. Trên Android/iOS, phiên được lưu qua SecureStore.

Phạm vi Companion hiện theo LI-07: thi, luyện tập, chat AI và quản trị vẫn ở Web. Phụ huynh chưa mở lịch/dự báo vì chưa có contract quyền đọc rõ ràng; chưa có API hủy liên kết. Mobile chỉ dùng API connect và Parent Dashboard sẵn có, không sửa backend. Không giả mạo header `X-User-Id` để truy vấn dữ liệu của con.

Thông báo là **in-app**, tải lúc mở màn hình hoặc kéo làm mới. Push notification khi app đóng cần backend đăng ký device token, worker gửi và cấu hình Expo/FCM/APNs; chưa triển khai trong bản này.

## Cấu trúc

Xem [hướng dẫn tìm file theo role và chức năng](./docs/source-guide.md) trước khi sửa giao diện.

Màn hình đăng nhập có nút **Quên mật khẩu?**: nhập email → nhận và xác thực OTP → đặt mật khẩu mới → đăng nhập lại. Có gửi lại OTP, đổi email và xử lý lỗi từ backend. Cần Identity/Gateway và dịch vụ mail hoạt động để sử dụng.

Form đăng ký học sinh có trường đang học (bắt buộc trên mobile, tối đa 255 ký tự), mục tiêu ĐGNL và chọn cơ sở; phụ huynh chỉ nhập thông tin chung. Backend hiện tại đã revert phần mở rộng đăng ký SchoolName/TargetScore; hai giá trị chưa được lưu khi đăng ký, có thể cập nhật sau đăng nhập trong Tài khoản. Hai role đều có điều khoản và kiểm tra email từ backend. Đăng nhập có ghi nhớ phiên và tự mở OTP cho tài khoản chưa kích hoạt. Xem [rà soát phần còn thiếu](./mobile-gap-review.md) và báo cáo API bên dưới.

Đăng nhập có liên kết đăng ký học sinh/phụ huynh. Luồng đăng ký: tạo tài khoản → tự mở màn hình nhập OTP gửi qua email → đăng nhập. Không có nút xác thực OTP riêng trên màn hình đăng nhập. Xem [báo cáo đối chiếu API](./docs/api-audit.md) về các endpoint đang sử dụng và giới hạn kiểm chứng backend thật.

```text
src/app/          Routes Expo Router và cấu hình bottom tabs
src/screens/auth/     Đăng nhập chung
src/screens/student/  Tiến độ, lịch, dự báo và cảnh báo học sinh
src/screens/parent/   Danh sách con và cảnh báo cho phụ huynh
src/screens/shared/   Tài khoản và đăng xuất dùng chung
src/components/  Thành phần React Native và giao diện dùng chung
src/context/     Phiên đăng nhập và API dependency
src/hooks/       Nạp dữ liệu, retry, chống response cũ
src/services/    HTTP client, API contracts, SecureStore adapter
src/utils/       Ngày/tuần và định dạng dữ liệu
tests/           Test phiên đăng nhập và API contracts
docs/            Tiến độ, kiến trúc và nghiệm thu
```

## Kiểm tra

```powershell
npm test
npm run lint
npm run check:js
npx expo install --check
npx expo-doctor
npx expo export --platform all
```

`check:js` kiểm tra cú pháp/module bằng cấu hình JavaScript, không phải kiểm tra kiểu TypeScript nghiêm ngặt. Source ứng dụng vẫn là `.js` / `.jsx`; TypeScript chỉ là công cụ phát triển.

Xem [nghiệm thu](./docs/architecture_acceptance.md) để biết những phần đã kiểm chứng và phần cần chạy trên thiết bị thật/API thật.

## Cập nhật hồ sơ trên mobile [01/12/2026]

Trang Tài khoản cho học sinh/phụ huynh sửa họ tên và số điện thoại. Học sinh sửa thêm trường, điểm mục tiêu, ngày thi dự kiến và giờ học mỗi ngày. Mỗi phần có Chỉnh sửa, Lưu thay đổi và Hủy thay đổi; email, mã tài khoản, trạng thái, cơ sở và ảnh chỉ xem. Thay đổi được gửi tới Identity bằng phiên đăng nhập hiện tại. Đây là phạm vi bổ sung theo yêu cầu người dùng sau khi đối chiếu FE-03/UC06; thay thế quyết định chỉ xem trước đó.

### Bảo mật tài khoản hiện có [01/12/2026]

Email chỉ xem. Trong Tài khoản, chọn Đổi mật khẩu để dùng mật khẩu hiện tại hoặc Quên mật khẩu để đặt lại bằng OTP. Các chức năng này sử dụng API backend có sẵn; không cần endpoint mới hay thay đổi SMTP/backend.
