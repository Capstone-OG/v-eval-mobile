# [05/12/2026]

- Thiết lập bộ workflow CI/CD & Auto-Release APK cho `Capstone-OG/v-eval-mobile` (tham chiếu kiến trúc từ `ShootMatch`):
  - [`.github/workflows/ci.yml`](./.github/workflows/ci.yml): Tự động chạy `npm ci`, `npm run lint`, `npm run check:js`, `npm test` và `npm run export:android` trên Node 22 cho mỗi push/PR vào `develop` và `main`.
  - [`.github/workflows/build-and-release-apk.yml`](./.github/workflows/build-and-release-apk.yml): Tự động chạy `npx expo prebuild --platform android --non-interactive` + `./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a` (JDK 17 + Gradle cache), đổi tên thành `V-Eval.apk`, upload Artifact, tự động tạo GitHub Release (`v-eval-build-<run_number>`) khi push lên `develop`/`main` hoặc chạy thủ công `workflow_dispatch`, kèm thông báo trạng thái về Discord.
  - [`.github/workflows/discord-commit-tracker.yml`](./.github/workflows/discord-commit-tracker.yml): Báo cáo danh sách file thay đổi và nội dung `UPDATE.md` về Discord trên mỗi lần push.
- Kiểm tra cú pháp YAML hợp lệ (`3/3` workflow files).
