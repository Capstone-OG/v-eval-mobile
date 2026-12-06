## [06/12/2026]

- Parent mobile: giữ dữ liệu thông tin của con khi quay lại từ tiến độ/kết quả; bỏ tải API theo focus và thêm nút làm mới nhỏ; bổ sung hiển thị biên lai thanh toán học phí (`PaymentReceiptModal`, `paymentReceipt.js`).
- Profile và cảnh báo dùng dữ liệu chung trong phiên phụ huynh; liên kết thêm con, kéo làm mới và thử lại vẫn tải lại dữ liệu.
- Authentication: login opts into native iOS ScrollView keyboard insets instead of `KeyboardAvoidingView`.
- Shared notifications: separated the dismiss backdrop, bounded detail scrolling between fixed header/footer and enabled a scroll indicator.
- Repository setup: merged `origin/develop` (`6ec1072` — Android CI, Auto-Release APK, Discord tracker workflows) into `TNhan/branch-mobile` and detached `v-eval-mobile` into its own standalone Git repository.

- Parent mobile: transaction-history rows now open a compact web-aligned receipt popup using current-child API data, with pink total, status-aware receipt details and close/backdrop dismissal. No extra request or backend change. Lint, check:js, 38 tests and iOS Hermes export passed; phone verification pending.
