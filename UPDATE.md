## [06/12/2026]

- Parent mobile: giữ dữ liệu thông tin của con khi quay lại từ tiến độ/kết quả; bỏ tải API theo focus và thêm nút làm mới nhỏ; bổ sung hiển thị biên lai thanh toán học phí (`PaymentReceiptModal`, `paymentReceipt.js`).
- Profile và cảnh báo dùng dữ liệu chung trong phiên phụ huynh; liên kết thêm con, kéo làm mới và thử lại vẫn tải lại dữ liệu.
- Authentication: login opts into native iOS ScrollView keyboard insets instead of `KeyboardAvoidingView`.
- Shared notifications: separated the dismiss backdrop, bounded detail scrolling between fixed header/footer and enabled a scroll indicator.
- Repository setup: merged `origin/develop` (`6ec1072` — Android CI, Auto-Release APK, Discord tracker workflows) into `TNhan/branch-mobile` and detached `v-eval-mobile` into its own standalone Git repository.

- Parent mobile: transaction-history rows now open a compact web-aligned receipt popup using current-child API data, with pink total, status-aware receipt details and close/backdrop dismissal. No extra request or backend change. Lint, check:js, 38 tests and iOS Hermes export passed; phone verification pending.

- Login focus: preserve native email/password wrappers and remove focus-only native shadows/elevation. Lint, check:js, 38/38 tests and iOS Hermes export passed; physical iOS keyboard verification pending.

- All-form keyboard audit: stabilized input containers in seven screens, removed remaining focus-only native shadows, standardized authentication on Page iOS keyboard insets and disabled shared scroll keyboard dismissal/clipping. Lint, check:js, 38/38 tests and iOS Hermes export passed. Expo Go physical iPhone verification pending.

- Password change: enabled Page keyboardAware so iOS can scroll the confirmation field and save controls above the keyboard. Lint, check:js and iOS Hermes export passed; physical device verification pending.

- Password change: show live new/current equality errors and confirmation match feedback; disable Save until all password rules pass. Existing submit validation retained. Lint, check:js and diff check passed; device check pending.

- Login: added Vietnamese email/password placeholders using muted text color. Lint and check:js passed.

- Placeholder audit: filled six missing registration hints; all 17 TextInput declarations now have placeholders, including existing dynamic field helpers. Lint and check:js passed.

- Password reset: explicitly use zero letter spacing and left alignment for ordinary inputs; keep OTP spacing separate and preserve exact password values. Lint and check:js passed; device check pending.
