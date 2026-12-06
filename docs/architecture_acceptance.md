# Mobile architecture acceptance

## [27/11/2026]

V-Eval Companion is a separate Expo SDK 58 React Native application written in JavaScript and JSX. Expo Router provides authentication and role-specific bottom-tab navigation. The application uses the existing Identity and Practice APIs through the Gateway; web DOM/MUI components and browser storage are not reused.

Students can view progress, weekly schedules, server-provided score forecasts and in-app alerts, and mark alerts read. Parents can view linked-child summaries and warnings from the existing parent dashboard contract. Parent timetable/forecast tabs are deliberately absent until an explicit authorized backend contract exists. Interactive assessments, AI chat and administration remain web responsibilities under LI-07.

Native sessions use Expo SecureStore. Browser preview sessions are memory-only. The HTTP client shares refresh operations across concurrent 401 responses, times out requests, preserves refresh credentials on transient network failure and rejects responses after a session transition. Account changes unmount role screens; resource generation checks prevent stale results from replacing current data.

Validation: six Node tests passed for login payloads and role admission, concurrent refresh, logout isolation, transient refresh failure, existing endpoint contracts and date/forecast formatting. ESLint and the JavaScript module/syntax check passed. Expo dependency compatibility passed. Android and iOS Hermes bundles and a web bundle exported successfully. A local Chrome smoke check at 390px used intercepted API fixtures for student and parent login, role screens, logout, runtime errors and horizontal overflow; both roles passed. These fixtures are not application fallback data.

Native signed binaries were not built or installed, and no real user credentials were used. Live Gateway authorization, real-device SecureStore behavior, device safe areas, HTTP/HTTPS transport, accessibility and production push delivery still require acceptance on target devices. Background push is not implemented. Existing root repository merge conflicts predate this work and remain unstaged/unresolved by this task.

References: [Expo project setup](https://docs.expo.dev/get-started/create-a-project/), [Router installation](https://docs.expo.dev/router/installation/), [SDK 58 SecureStore](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/).

## [27/11/2026] Role-based source organization

Screen implementations now live in `src/screens/student`, `parent`, `auth`, and `shared`, with descriptive role/function filenames. Expo Router files remain route adapters with unchanged paths and tab configuration. Student and parent dashboard/alert components are separate; parents continue to use only the authorized parent dashboard API. Shared login/account screens and existing infrastructure remain reusable. README and source-guide document edit locations. ESLint, JavaScript checks and all six existing tests passed (tests used in-process isolation to avoid sandbox spawn restrictions). Physical-device acceptance remains outstanding.
- Validation [27/11/2026]: Android/iOS Hermes bundles and web export passed after allowing Hermes outside the sandbox; output: mobile .local_logs/role-folder-export. Real-device testing remains pending.

## [27/11/2026] Mobile registration and API audit

- Added student/parent registration, email OTP verification and login navigation under mobile src/screens/auth. Registration and verification use the existing Identity backend contracts; passwords are not passed through route params and returned development OTP values are not exposed.
- Audited all mobile endpoints and response DTOs against Identity/Practice controllers and Gateway routes. Corrected refresh-token path to /api/auth/refresh-token; added ASP.NET text/plain success and validation error handling.
- Added docs/api-audit.md and updated source-guide/README. ESLint, check:js, eight tests and Android/iOS/web exports passed (.local_logs/register-api-export).
- Live Gateway check at configured 192.168.2.14:5212 failed to connect. Real database writes, email delivery, authentication and role authorization remain unverified; no live registration email was sent.
- Existing root merge remains pending. No staging, commit or push.
## [27/11/2026] Mobile password recovery

- Added ForgotPasswordScreen under mobile src/screens/auth with a login entry point: email request, server OTP verification, new/confirm password, success and return to login.
- Connected POST /api/auth/forgot-password, /verify-reset-otp and /reset-password using the existing Identity commands. Added resend OTP, change email, busy/error handling and backend-compatible validation.
- OTP/password stay in screen state; no route parameters or persisted credentials. Returned development OTP is filtered out. Successful reset clears form secrets; backend rechecks OTP and revokes refresh tokens.
- Ten API/session tests, JavaScript check and Android/iOS/web exports passed (.local_logs/password-recovery-export). Real-device, mail delivery and database reset remain unverified; Gateway port 5212 has no listener at this check.
- Updated mobile README, source guide and API audit. Existing root merge remains pending; no staging, commit or push.

## [27/11/2026] Mobile UI & Layout Modernization

A comprehensive visual and layout overhaul was completed across all mobile screens without modifying any underlying business logic, session handling, or API contracts.

1. **Design System & Primitives (`src/components/ui.jsx`)**:
   - Integrated official web ecosystem brand asset `v-eval-logo-v2.png` into mobile `BrandLogo` component.
   - Depth-enhanced ambient background in `Page`: 320px curved ice-blue top backdrop (`#EFF6FF`) with pastel ambient glow orbs (`bgOrb1`, `bgOrb2`) removing flat white emptiness.
   - Comprehensive button animation redesign: spring physics touch feedback (`scale: 0.96` on touch in, `1.0` on release via `Animated.spring`), custom icon badge container (`btnIconBox`), colored depth shadows, top edge highlight borders, and distinct secondary/danger variants.
   - Palette updated with deep primary navy (`#1d4ed8` / `#1e3a8a`), slate text tones, soft border colors (`#e2e8f0`), and status tint backgrounds (green, amber, rose, blue).
   - Added `Badge` component for role, readiness, severity, and status display.
   - Refined `Button`, `Metric`, and `Card` components with subtle native elevation and shadow styling.

2. **Navigation & Tab Bar (`src/app/(tabs)/_layout.jsx`)**:
   - Modernized bottom tab bar with 60pt height, filled vs. outline icon switching for active states, and refined typography.

3. **Authentication Flows (`src/screens/auth`)**:
   - `LoginScreen` & `RegisterScreen` restructured with airy, organic Brand Headers on top of the ambient backdrop with the web logo, "ÔN THI ĐGNL ĐHQG TP.HCM 2026" badge, and a single elevated form card.
   - `RegisterScreen` role switch transformed with a smooth, spring-animated sliding indicator (`Animated.spring`), eliminating rigid snapping when toggling between Student and Parent.
   - Form inputs feature embedded iconography, inline password visibility toggles, clear error alert banners, and large-spaced OTP inputs across login, registration, OTP email verification, and 3-step password recovery screens.

4. **Student & Parent Experience (`src/screens/student`, `parent`, `shared`)**:
   - Implemented high-contrast hero score cards, visual competency progress bars, and status-coded timetable session cards.
   - Early warning alert cards feature color-coded severity borders (Red, Yellow, Green, Violet).
   - Parent children list features student identification chips, readiness tier badges, and teacher contact cards.

5. **Validation**:
   - 10/10 automated tests in `test/companion-api.test.js` passed (`pass 10, fail 0`).
   - `npm run check:js` (TypeScript syntax & module check) passed with 0 errors.
   - `npm run lint` (ESLint) passed with 0 warnings/errors.
   - Zero modifications to API payloads, query parameters, state hooks, or route endpoints.

## [27/11/2026] Registration OTP entry correction

- Compared mobile with web WebLoginPage: successful registration automatically opens the email OTP step.
- Removed the redundant standalone verification button from mobile login. RegisterScreen already routes automatically to VerifyAccountScreen with the registration email after the API succeeds; this behavior is retained.
- Login now offers login, registration and password recovery. OTP is entered by the user from email, never auto-filled from backend development responses.
- ESLint and JavaScript checks passed. No backend changes, staging, commit or push; existing merge remains pending.

## [30/11/2026] Safe-Area Tab Navigation and Student Calendar Parity

1. **Safe-Area Navigation Elevation (`src/app/(tabs)/_layout.jsx`)**:
   - Replaced fixed 60pt height and 8pt bottom padding with dynamic safe-area insets via `useSafeAreaInsets` from `react-native-safe-area-context`.
   - `paddingBottom` now computes as `Math.max(insets.bottom, Platform.OS === 'android' ? 12 : 16)` and height as `62 + bottomInset`, preventing any overlap with the iOS home indicator bar or Android navigation bar/gestures.
   - Active tab icons receive a dedicated circular pill background (`#EFF6FF`) for crisp visual affordance.

2. **Student Schedule Parity with Web Experience (`src/screens/student/StudentScheduleScreen.jsx`)**:
   - Integrated full visual parity with the web client's `WeeklyScheduleCalendar`:
     - Compact Week-First Calendar: 7-day Week Strip is rendered as default for minimal vertical footprint; 7-column Month Grid opens as an on-demand popover when tapping the month header and closes upon tapping outside.
     - Day-by-Day Focus: Tapping any date filters and presents that specific day's sessions; removed redundant status filter chips.
     - Centered Detail Dialog Parity: Replaced bottom sheet with a centered modal dialog aligned with web `ScheduleSessionDialog`: executive navy banner (`#1E3A8A`), uniform Slate `#F8FAFC` cards with `#E2E8F0` borders for Date & Time, Class & Campus, Room & Readiness, Teacher & mini-avatar, Attendance status, and Socratic ZPD preparation hints; streamlined bottom action to a modern, tactile `"Đóng"` button with iconography.
     - Top App Header & Cohesive Canvas: Integrated a sticky top app header with official V-Eval logo, interactive user avatar, and quick-profile/logout popup modal blending seamlessly into the background; unified weekly calendar card with an integrated footer date summary, removing disjointed floating boxes.

3. **Core UI & Screen Improvements**:
   - `src/components/ui.jsx`: Extended `Page` bottom padding to 96–104pt to eliminate any content truncation beneath the elevated tab bar; refined `Card` border radius (22px) and elevation; introduced standardized H1/H2 dashboard typography (`fontSize: 27`, `fontWeight: 900`) and eyebrow tags across all screens.
   - `StudentProgressScreen.jsx`: Standardized into unified `Page` title "Tiến độ học tập" with personalized greeting subtitle; added target score difference badge calculating remaining points needed.
   - `StudentForecastScreen.jsx`: Added visual IRT score bar indicator within the 1200 scale.
   - `StudentAlertsScreen.jsx`: Added All / Unread / Read filter pills and new notification chips.
   - `AccountScreen.jsx`: Added identity & course grid and hardened logout card.

4. **Verification**:
   - No modifications made to backend services or web client code.
   - `npm run lint` passed with 0 errors and 0 warnings.
   - `npm run check:js` passed with 0 errors.
   - `npm test` passed 12/12 test cases.
   - `npm run export:web` bundled 15 artifacts successfully.
   - No Git commits or branch modifications made. Existing root merge remains pending.
## [01/12/2026] Read-only personal account acceptance

The account screen retrieves the authenticated user via GET /api/v1/users/me and student-only academic details via GET /api/v1/students/me/profile. The existing HTTP client supplies Bearer authentication, refresh and session-race protection. Parent accounts do not request student profiles. Personal fields are server-provided; missing fields have an explicit placeholder, zero values are preserved, and user IDs are not truncated. Loading, failure, retry, refresh and logout remain available. No profile writes were added: the reviewed LI-07 scope does not explicitly include mobile profile editing, and the mobile gap review records it as unimplemented.

Removed application introduction, Expo version, technical storage copy, fixed exam target and unconditional verification badge. Validation passed: lint, JavaScript type checks, 13 contract/session tests, and Android export. Sandbox child-process restrictions required rerunning tests/Hermes export outside the sandbox. Authenticated live-device verification remains pending.

## [01/12/2026] Header Notification Bell, Detail View, and Read-State Synchronization

1. **Shared Notification Architecture (`src/context/NotificationContext.jsx`, `src/utils/alerts.js`)**:
   - Introduced `NotificationProvider` mounted at root (`src/app/_layout.jsx`) as a single source of truth for alerts, unread counts, and modal navigation across all tabs.
   - Standardized alert normalization (`normalizeStudentAlerts`, `normalizeParentAlerts`), technical token cleanup (`cleanAlertMessage`), and unread-first chronological sorting.
2. **Top Header Bell, Minimal Monochrome List/Detail UI & Tab Cleanup (`src/components/ui.jsx`, `src/components/NotificationCenterModal.jsx`, `src/app/(tabs)/_layout.jsx`)**:
   - Added a minimal circular notification bell button next to the profile avatar in `Page`'s transparent top app header with a live unread badge counter (`9+` cap).
   - Implemented a single unified `NotificationCenterModal` in a clean minimalist white/slate palette (removing dark colored banners, colored icon boxes, and colorful severity pills) switching seamlessly between list mode (All / Unread / Read filters, bulk mark-all-read, refresh) and full detail mode (complete message, related student info for parents, teacher `resolutionNotes` and `resolvedAt`, subtle read-state line, back-to-list and close controls).
   - Removed the redundant `alerts` bottom tab (`src/app/(tabs)/alerts.jsx`, `StudentAlertsScreen.jsx`, `ParentAlertsScreen.jsx`) now that notifications are centralized in the top-bar bell across all screens.
3. **Read-State Persistence Strategy**:
   - **Students**: Opening an unread alert triggers an optimistic state update followed by `PATCH /api/practice/early-warnings/{alertId}/read?studentId={studentId}`, persisting `is_read = true` in the Practice Service database; failures roll back local state and expose an inline retry control.
   - **Parents**: Because `AiParentAlertDto` on the Parent Dashboard does not expose a persisted alert ID or parent-authorized `PATCH /read` endpoint, read status is persisted per user on device via `readAlertsStorage` (`expo-secure-store` on native, `localStorage` with memory fallback on web).
4. **Verification**:
   - No backend or web client files were modified.
   - `npm run lint` (ESLint including React Compiler rules): 0 errors, 0 warnings.
   - `npm run check:js`: 0 errors.
   - `npm test`: 18/18 tests passed (including 3 new alert utility tests in `tests/alerts.test.js`).
   - `npm run export:web`: 15 web bundles exported cleanly. No Git staging, commit, or push performed.

## [01/12/2026] AccountScreen Layout Redesign

- Redesigned `src/screens/shared/AccountScreen.jsx` using the unified white/slate executive palette while preserving 100% of existing profile fetching, validation, personal/academic update mutations, and logout logic.
- Connected `resource` to `Page` for native pull-to-refresh and unified loading/error presentation.
- Structured the screen into: top dismissible feedback banners (success/error), a Hero Identity Card (avatar frame, name, email, role/status pills, created date & 2-line campus summary strip), a Personal Information Card (header-anchored soft-blue edit toggle, icon-led rows, monospace selectable account ID, proper placement of campus row), a Student Academic Card (2-column stat tiles for target score and daily study hours plus school/exam date rows and elevated side-by-side edit controls), an Account Security Card rendered as crisp chevron-led action rows (Change Email, Change Password, Forgot Password OTP), and refined bottom Refresh/Logout buttons.
- Refined global Top App Header proportions in `src/components/ui.jsx`: matched `BrandLogo` (`108x48`) to the exact `1877x838` (`2.24:1`) asset aspect ratio so it aligns flush-left and scales cleanly with the page, increased Bell and Avatar buttons to `42x42`, and slightly enlarged `pageTitle` to `28px`.
- Upgraded profile editing (`AccountScreen.jsx`) from inline form replacement to an elevated centered `Modal` popup wrapped in `KeyboardAvoidingView` with icon-prefixed focus-highlighted inputs, in-modal validation error banners, and elevated Save/Cancel footer controls; removed the unsupported Change Email row so Account Security strictly reflects the existing `changePassword` API contract.
- Modernized `AccountSecurityScreen.jsx` with a back-to-profile link, icon-led password fields with visibility toggles, focus ring highlights, and a live password-requirement checklist while preserving existing validation and logout-after-password-change behavior.
- Fixed iOS modal input touch-responder flicker in `AccountScreen.jsx` by placing a sibling backdrop `Pressable` behind a plain `View` modal container, and replaced raw `YYYY-MM-DD` text input for Exam Date with an inline interactive Month/Year Calendar Date Picker (`T2–CN` grid, quick year stepper, Today shortcut, disabled past days/months/years plus save-time past-date validation, `DD/MM/YYYY` display, normalized `YYYY-MM-DD` payload).
- Standardized sub-screen back navigation in `Page` (`src/components/ui.jsx`) via optional `onBack` / `backLabel` props rendering an elevated `42px` white back pill button in the top-left of the Top App Header (paired with Bell/Avatar when authenticated or compact BrandLogo when signed out). Connected both `ForgotPasswordScreen.jsx` and `AccountSecurityScreen.jsx` to this top-bar Back button, removing floating inline text links and redundant footer back buttons while clearing transient OTP/password state on exit.
- Validation: ESLint 0 errors/warnings, `tsc --noEmit` 0 errors, 18/18 unit tests passing, web bundle export succeeded.
## [01/12/2026] Profile editing extension — supersedes read-only decision

The user explicitly requested mobile profile updates after reviewing FE-03 / UC06. Mobile now allows students and parents to update name and phone via PUT /api/v1/users/me/profile, and students to update school, target score, exam date and daily study hours via PUT /api/v1/students/me/profile. These are independent saves with cancel, pending state and API errors; no combined-save success is claimed across separate backend writes. Personal success updates the current session and persisted user without replacing tokens, role or campus. Stored-session write failure does not misreport a successful server write as a failed profile update; current memory is updated.

Validation follows the current backend: name required/max 150, Vietnamese phone, school max 255, integer score 0–1200, daily hours 0.1–24, real calendar dates. Existing nullable numeric/date values cannot be cleared because backend null means preserve; the form requires replacement. Email, IDs, account status, campus and avatar remain read-only. Update payloads whitelist editable fields and retain Bearer/refresh handling. API failures preserve the editing draft. The earlier read-only-only implementation decision is superseded by this extension, without changing the original Word specification.

Validation: lint and JavaScript checks, 18 tests including update whitelisting/session preservation/failure handling, and Android Hermes export passed. Live authenticated device/database writes remain unverified.

## [01/12/2026] Backend rollback and existing-API mobile scope

The user requested that mobile mirror the existing client's supported account actions without backend extensions. All newly added email-change backend source and tests were removed; the controller and mail interface/implementation match their prior tracked versions. Identity documentation was restored to its pre-task state, and pre-existing registration changes were preserved. The isolated email-change build output was removed.

Mobile no longer exposes email editing or calls change-email. Personal/academic updates, authenticated password change and OTP password recovery use existing endpoints only. The password screen preserves validation, masking, failure handling and logout after success. No database/account/mail actions were executed. Validation includes zero diff for the three email-change backend files, removed endpoint references and 19 passing mobile tests; lint/type checks and iOS bundle are rechecked. Earlier claims about adding an email-change API are withdrawn.

## [01/12/2026] Local network configuration correction

The computer moved from 192.168.1.254 to 192.168.2.14 while the mobile local environment retained the previous address. Updated only the mobile .env API host. Gateway already listens on all interfaces; the current LAN endpoint returned HTTP 200 for campuses. No backend code/configuration or API contract changed. Restart/reload Expo to load the environment value; physical-device verification remains pending.


## [01/12/2026] Mobile project setup checkpoint

Versioned Expo SDK 58 package/lockfile, Router entry configuration, app icons and branding, example LAN environment and development guidance. Local .env, dependencies and build logs remain ignored. Verification of the complete working tree: lint, JavaScript checks, 19 tests and web export passed. No backend changes or push.


## [01/12/2026] Authentication and API checkpoint

Versioned login, role-specific registration, email verification, forgot-password entry routes/screens, SessionContext, authenticated HTTP/API adapters, resource loading/format utilities and client contract tests. Existing tracked password/profile screens use these APIs. Verification: lint, JS checks, 19 tests and web export passed. Registration school/goal payload is sent by mobile but not persisted by current backend registration after the requested rollback; profile updates after login use the existing endpoint. No backend extension or push.


## [01/12/2026] Companion screen checkpoint

Versioned student progress dashboard, weekly timetable, score forecast and parent linked-child summaries, with tab route entrypoints and shared account route. Added onboarding, source navigation and current feature-gap guides. Existing profile/security and notification commits remain intact. Validation of the final code tree passed: lint, JavaScript checks, 19 tests and web export. Real-device/live API acceptance remains separate; no backend/Web Client changes or push.

## [02/12/2026] Notification Bell Dropdown Popover Refactor

- Replaced the centered modal notification popup in `src/components/NotificationCenterModal.jsx` with a select-style dropdown popover anchored directly beneath the Top App Header bell button.
- Added runtime anchor measurement (`measureInWindow` with safe-area fallback) in `src/components/ui.jsx` and persisted anchor coordinates in `src/context/NotificationContext.jsx`, plus toggle and active highlight styling on the bell button.
- Kept `<Modal visible={isVisible} transparent animationType="fade">` always mounted in `src/components/NotificationCenterModal.jsx` using the proven outer `<Pressable style={styles.overlay} onPress={closeModal}>` (positioned with `paddingTop: topOffset` right below the Bell) wrapping an inner `<Pressable onPress={(e) => e.stopPropagation()}>` dropdown card, matching the working Profile and Month Picker modals so tapping anywhere outside or tapping the Bell a 2nd time reliably dismisses the dropdown on iOS, Android, and Web.
- Added an upward caret aligned with the bell center, `Animated.spring` drop-down transition (`useState(() => new Animated.Value(0))` compliant with React Compiler `react-hooks/refs`), and viewport-clamped height supporting both the list and detail views inside the dropdown.
- Polished the dropdown visual hierarchy using a single cohesive brand blue + slate palette: branded bell icon badge & unread pill in the header, iOS-style elevated Segmented Control filter bar, tactile elevated mini-cards on a soft `#F8FAFC` scroll canvas (with left accent bar & tinted icon box for unread items), and structured hero/content/note cards with refined footer buttons in detail view.
- Validation: `npm run lint` 0 errors/warnings, `npm run check:js` 0 errors, `npm test` 19/19 passed, `npm run export:web` 15 bundles exported cleanly. No backend or web client changes.

## [02/12/2026] Avatar Profile Dropdown Popover Parity

- Converted the Top App Header Avatar menu in `src/components/ui.jsx` into a compact select-style anchored dropdown menu (`maxWidth: 248px`) matching `NotificationCenterModal.jsx`'s positioning and dismissal behavior: runtime `measureInWindow` anchor (with safe-area fallback), upward caret aligned under the Avatar center, `rgba(15, 23, 42, 0.42)` dimmed overlay, `Animated.spring` drop-down transition, always-mounted `<Modal>` with outer/inner `Pressable` outside-tap & 2nd-tap dismiss, compact name/role/email header without popup close chrome, and three slim single-line menu rows (Profile, Change Password, Logout).
- Validation: ESLint 0 errors/warnings, `tsc --noEmit` 0 errors, 19/19 unit tests passing, 15 web bundles exported cleanly. No backend or web client changes.


## [02/12/2026] Display name and launch branding

Changed the Expo display name to V-Eval while preserving slug, scheme and native application IDs. Reused the existing horizontal V-Eval logo for icon/favicon and configured the SDK-compatible expo-splash-screen plugin with a contained 240-wide logo on white. No logo pixels were edited. Fosta generation of a dedicated square launcher icon failed because its local credential is missing; the current horizontal logo is a fallback, not a final square release asset. Expo Go does not fully reproduce native splash behavior; standalone icon/splash acceptance requires a rebuilt app. Validation: lint, JavaScript checks and resolved public Expo configuration. Existing unrelated notification changes were preserved. No backend changes, commit or push.

## [02/12/2026] Shared Page Header Hierarchy & Student Dashboard Redesign

- **Shared Page Header (`src/components/ui.jsx`)**: Upgraded `Page` header typography across all screens with a soft ice-blue pill eyebrow badge (`#DBEAFE`, uppercase `#1D4ED8` bold `12px`), a bolder display-scale H1 title (`fontSize: 34`, `fontWeight: 900`, `#0F172A`, `letterSpacing: -0.9`, `lineHeight: 41`), and a cleaner `15px` slate subtitle for clear visual hierarchy.
- **Student Dashboard (`src/screens/student/StudentProgressScreen.jsx`)**: Redesigned the student home overview using a Deep Royal Navy (`#0B1E4B`) + Blue + Slate palette while preserving 100% of `api.dashboard(user.id)` bindings and surfacing all live DTO fields:
  - Signature Hero Estimated Score Card (`#0B1E4B`) with layered ambient glows, live status pill, amber target pill, `52px` score readout, `%` completion tile, `0`–`1.200` progress track with gold target marker, and a 2-column glass metadata strip showing `confidenceInterval` and remaining gap.
  - Accent-striped onboarding notice (`data.needsOnboarding`), 2-card quick navigation strip to Schedule (`/(tabs)/schedule`) and AI IRT Forecast (`/(tabs)/forecast`), 2-column KPI cards featuring milestone progress and the 7-day `weeklyActivityDays` streak indicator plus `longestStreak` / `hasStreakFreeze`, sanitized roadmap milestone card (stripping internal `DAG` copy), 4-domain VNU-HCM competency breakdown corrected to the backend's `0–100%` percentage scale with per-domain icons and target pins, and recent exam rows displaying `totalCorrect/totalQuestions`.
- **Validation**: `npm run lint` 0 errors/warnings, `npm run check:js` 0 errors, `npm test` 19/19 passed, `npm run export:web` 15 web bundles exported cleanly. No backend or web client changes.

## [02/12/2026] Student score summaries

Added a student-only Scores tab and guarded Expo route. The screen reads authenticated diagnostic history and recent mock exams from existing Practice APIs. Each row opens a local summary with score, completion date, status and correct/total questions; no charts or answer review are included. Diagnostic raw scores retain their question-count scale. The two sources load independently with partial failure messages, retry and pull-to-refresh. Recent dashboard exam rows navigate to Scores. Parent access is redirected.

Validation: ESLint, JavaScript type checking and web export passed. All 19 existing tests passed by running each test file directly; npm test was blocked by sandbox child-process spawn EPERM. Live backend ownership enforcement and physical-device interaction remain unverified. Existing workspace edits were preserved; no commit or push.

## [02/12/2026] API-backed result summary; roadmap removed

Removed the mobile roadmap screen, route, API binding and dashboard card at the user's request. Dashboard exam rows now open ResultSummaryModal and fetch the selected mock submission through GET /api/practice/mock-exams/{id}. The Scores list shares the same modal, using diagnostic-submissions/{id} for diagnostic rows. The modal verifies the returned student ID against the signed-in user and retains only summary fields: score, correct/total questions, completion date, duration and status. Answer review, explanations, charts and proctoring evidence are not rendered; a message directs users to the web for details. Loading, retry, close and request lifecycle handling are included.

Validation: lint and check:js passed; all 20 tests passed when run directly, including read-only result API paths and ID encoding. Android Hermes export passed outside the sandbox (the sandbox blocks Hermes with spawn EPERM). Live API and physical-device acceptance remain pending.

## [02/12/2026] Student Dashboard Naming ("Tổng quan") & Streak Card Clarity

- Renamed the student home screen title in `src/screens/student/StudentProgressScreen.jsx` and the corresponding student bottom tab label in `src/app/(tabs)/_layout.jsx` from `"Tiến độ học tập"` / `"Tiến độ"` to `"Tổng quan"` (preserving `"Các con"` for parents).
- Clarified the Streak KPI card in `src/screens/student/StudentProgressScreen.jsx` so the freeze pill (`"Giữ chuỗi"`) only appears when `currentStreak > 0 && hasStreakFreeze` (otherwise showing `"Kỷ lục {longestStreak}"`), added a `"7 ngày qua · {activeDays}/7 ngày"` caption above the 7-day `weeklyActivityDays` indicator, and matched the footer caption row on the adjacent milestone card (`"Tiến độ · {progressPercent}%"`).
- Validation: `npm run lint` 0 errors/warnings, `npm run check:js` 0 errors, `npm test` 20/20 passed, `npm run export:web` 16 web bundles exported cleanly. No backend or web client changes.
## [02/12/2026] Unified student Scores tab

The student bottom navigation now exposes Overview, Schedule, Scores and Account. Scores contains accessible Results/Forecast selection buttons driven by the scores route section parameter. Bottom-tab presses select Results; the dashboard Forecast shortcut selects Forecast. The previous forecast route redirects to the combined tab and stays hidden in the bottom bar. Dashboard submission presses retain the API-backed summary modal.

Page gained an optional contentHeader slot before resource loading/error handling so the selection buttons remain available during failures. Only the active section screen mounts and loads its existing APIs. Results copy identifies completed assessment scores; Forecast copy labels estimates as indicative. Student role guards and parent navigation remain unchanged.

Validation: lint, check:js, all 20 existing tests (direct file execution) and Android Hermes export passed. No new dependencies or backend modifications. Device interaction and live API acceptance remain pending.

## [02/12/2026] Student Scores Screen, Section Switch & Result Summary Modal Redesign

- **Student Scores Screen (`src/screens/student/StudentScoresScreen.jsx`)**: Upgraded the results view with unmistakable visual differentiation between Diagnostic and Mock Exam sections while preserving all existing API behavior (`Promise.allSettled` across `api.scores` and `api.dashboard`, independent per-source error/retry, raw diagnostic score scale without 1200-point conversion, and hiding scores for non-`COMPLETED` submissions):
  - **Khảo sát đầu vào**: Ice-blue banner header (`#EFF6FF`), `#2563EB` top accent bar, solid blue clipboard icon badge, `ĐÁNH GIÁ ĐẦU VÀO` eyebrow, bold `18.5px` title, and soft-blue score pills (`X/Y câu`).
  - **Thi thử gần đây**: Deep Royal Navy banner header (`#0B1E4B`), gold `#FACC15` top accent bar, gold trophy icon badge, `THI THỬ CHUẨN HÓA` eyebrow, bold white `18.5px` title, and high-contrast Navy score pills (`X điểm`), visually paired with the 2 top summary cards and sleek filter chips.
- **Section Switch (`src/components/ScoreSectionSwitch.jsx`)**: Upgraded into an elevated white pill track with a spring-animated (`Animated.spring`, React Compiler safe `useState` `Animated.Value`) Deep Royal Navy (`#0B1E4B`) sliding capsule, circular icon badges, and two-line labels (`Kết quả · Bài đã làm` / `Dự báo · Mô hình IRT`).
- **Result Summary Modal (`src/components/ResultSummaryModal.jsx`)**: Redesigned with a Deep Royal Navy (`#0B1E4B`) banner, outside-tap backdrop dismissal, centered score highlight, structured 4-row metadata card (converting raw seconds into readable `X phút Y giây`), web-details notice, and clean close button while keeping strict `result.studentId === user.id` verification and summary-only field whitelisting.
- **Validation**: `npm run lint` 0 errors/warnings, `npm run check:js` 0 errors, `npm test` 20/20 passed, `npm run export:web` 16 web bundles exported cleanly. No backend or web client changes.


## [02/12/2026] Result summary counts

The two Results summary cards now show API list counts instead of the latest assessment score. Mock count is explicitly limited to recent submissions. Failed sources display an unavailable state rather than zero. Per-exam results and API-backed summaries remain available. Removed the unused latest-score selector. Validation: lint and check:js passed.

## [02/12/2026] Student Forecast Header Parity & Visual Redesign

- **Header Parity (`src/screens/student/StudentForecastScreen.jsx`)**: Added the missing `eyebrow="KẾT QUẢ HỌC TẬP"` prop on `Page` so switching between `Kết quả` and `Dự báo` preserves identical header geometry with zero layout jump.
- **Forecast UI Redesign (`src/screens/student/StudentForecastScreen.jsx`)**: Upgraded the Forecast view to match the unified Deep Royal Navy (`#0B1E4B`) + Blue + Slate design system while strictly adhering to server-provided forecast intervals (never fabricating client-side bounds):
  - Signature Forecast Hero Card (`#0B1E4B`) with ambient glow, `ĐIỂM ƯỚC TÍNH VNU-HCM` pill, IRT model/confidence badge, `52px` predicted score, target `%` tile, `0–1.200` progress bar overlaying the server-provided `[min, max]` confidence band and gold target marker, and a 2-column glass strip for `scoreRange` and `lastUpdated`.
  - Balance Sheet section card with `#EFF6FF` banner header, `balanceSheet.status` badge, two elevated metric tiles (Target Score & Improvement Deficit / Achieved), and server-provided SEM readout, followed by an accent-striped guidance card emphasizing indicative nature.
- **Validation**: `eslint` 0 errors (0 warnings in `StudentForecastScreen.jsx`), `npm run check:js` 0 errors, `npm test` 20/20 passed, `npm run export:web` 16 web bundles exported cleanly. No backend or web client changes.

## [02/12/2026] Shared toast feedback

ToastProvider wraps SessionProvider beneath SafeAreaProvider, preserving queued feedback across route and session changes. ToastViewport mounts at the root and inside each existing native Modal so feedback remains visible above edit dialogs, result summaries, notification details, schedule dialogs and profile menus. Toasts use safe-area spacing, accessible alert text, manual close and automatic dismissal (4 seconds for success, 6.5 seconds for error). A bounded queue deduplicates simultaneous identical messages and prevents a stale dismiss timer from removing the next message.

Auth completion, sign-out, registration, account/OTP verification, password recovery/change, profile updates and notification read actions now report outcomes. useToastState preserves inline form feedback and reports repeated submissions; useResource reports only failures belonging to its current request. Partial score-source failures and email validation request failures also notify. Header sign-out catches the already-reported failure to avoid an unhandled rejection. Existing local sign-out semantics and parent read-state storage fallback remain unchanged. No new business deletion endpoint or action was introduced.

Validation: lint and check:js passed; 23 tests passed by direct execution of the three test files, including 3 queue regression tests. Android Hermes export and web export passed. Native visual layering, screen-reader behavior, keyboard overlap and live API flows still require physical-device acceptance. No backend/dependency changes, commit or push.

## [02/12/2026] Unified Soft Rose-Red Styling for Close & Cancel Actions

- Standardized all `Đóng` (Close) and `Hủy` (Cancel) buttons across modals and forms from plain grey to a refined soft rose-red accent (`#FFF1F2` fill, `#FECDD3` border, `#E11D48` iconography, `#BE123C` bold typography) for crisp visual affordance alongside primary blue actions:
  - `src/components/ResultSummaryModal.jsx`, `src/screens/student/StudentScheduleScreen.jsx`, `src/components/NotificationCenterModal.jsx`, `src/screens/shared/AccountScreen.jsx`, and `src/screens/shared/AccountSecurityScreen.jsx`.
- Validation: `npm run lint` 0 errors/0 warnings, `npm run check:js` 0 errors, `npm test` 23/23 passed, `npm run export:web` 16 web bundles exported cleanly. No backend or web client changes.

## [02/12/2026] Mobile Toast Visual & Motion Redesign

- Redesigned `ToastViewport` in `src/context/ToastContext.jsx` strictly within `v-eval-mobile` (zero Web Client or backend edits) while preserving 100% of existing queue/dedup/stale-timer semantics, exports (`ToastProvider`, `ToastViewport`, `useToast`, `useToastState`), and accessibility attributes:
  - Added spring-animated entrance (`Animated.spring` slide + fade + scale) and a smooth linear countdown progress bar at the bottom edge (`4s` success / `6.5s` error) using React Compiler-safe `useState(() => new Animated.Value(...))` inside a keyed `ToastCard`.
  - Upgraded visual styling with a `20px` rounded elevated card (native iOS colored shadow + Android elevation + Web boxShadow), `4px` left accent stripe, layered halo + core icon badge, pill status header with optional `+N` pending queue badge, and tactile circular close button with `hitSlop`.
- Validation: `npm run lint` 0 errors/0 warnings, `npm run check:js` 0 errors, `npm test` 23/23 passed, `npm run export:web` 16 web bundles exported cleanly.

## [02/12/2026] Silent automatic notification read acknowledgement

Opening notification details calls markAsRead with silent enabled for student and parent alerts. Successful automatic acknowledgement does not show a toast; explicit read actions retain confirmation. API/local persistence and existing error handling remain unchanged. Validation: npm run lint and npm run check:js passed. Device interaction has not been verified.

## [02/12/2026] Existing-backend-only correction

At the user's request, all Identity and Practice source, test, project and documentation changes introduced for parent companion features were reverted to checked-out HEAD. Git status confirms all backend repositories are clean. No service restart, database migration, pull, commit or push was performed.

Mobile retains only linking by account code, PIN or URL through the existing POST /api/v1/users/parent-link/connect with codeOrLink. It supplies the authenticated Bearer session and does not override parent identity. The linked-child list reloads after success.

Unlink UI/adapters and parent timetable/forecast tabs were removed because they depended on reverted endpoints. Existing student timetable access has no explicit parent authorization contract; forecast resolves caller identity before the query student ID. These gaps were reported for user backend review instead of modifying BE.

Validation after correction: mobile lint, JavaScript checks and 24 tests passed. Live-account/device linking remains unverified. The previous broader backend test results do not describe the current retained implementation.

## [03/12/2026] Parent web/mobile comparison and implementation

Compared the uppercase web client with mobile. Added authenticated Identity link requests and read-only child dashboard, history, result summaries and tuition using existing endpoints. ParentChildrenProvider scopes roster/selection to the current account and role; only roster children can be selected. Result summaries reject responses belonging to a different student. Existing backend authorization remains unchanged; mobile roster checks do not replace server authorization.

Web parent forecasting/early-warning adapters send a child's X-User-Id, which may be replaced by Gateway caller claims. Unlink only shows a success toast and reloads; teacher messaging uses browser localStorage; some results views contain fabricated fallback radar/stages. These behaviors are documented and are not copied to mobile. Parent timetable remains pending explicit access-contract review. Payment remains a web responsibility; mobile shows actual tuition/transactions without converting API failure into an unpaid state.

Validation: lint/check:js passed, 28 Node tests passed, web export produced 16 bundles. Tests cover roster selection after relation removal, cross-child result rejection, readiness codes and existing request/tuition contracts. No backend or web repository files changed. Device and live account behavior has not been accepted.

## [03/12/2026] Parent section layout and SET_PARAMS correction

The reported iOS development warning originates from the scores tab listener issuing SET_PARAMS without an active target route. The listener now prevents the student tab's default event and navigates explicitly to the scores route with its results parameter. Parent tab presses use default navigation without parameter dispatch.

ParentResultsScreen is now a tracking menu with four cards. Each card opens the authenticated parent-detail stack route with a section parameter; detailed screens retain the shared selected-child context and offer a return action. ParentChildPicker uses compact horizontal accessible chips instead of a vertical list of full-width buttons. Existing API adapters and ownership checks are unchanged.

Validation: lint/check:js and 28 tests passed; web export passed. A Chrome 390x844 fixture test exercised all four parent sections, back navigation and child selection, plus initial/repeated student score-tab navigation, with no page errors, unhandled navigation warnings or horizontal overflow. This is browser fixture evidence, not physical iOS or live-API acceptance. Backend and web client repositories are unchanged.

Additional validation: iOS Hermes export passed after allowing the compiler outside the sandbox (initial attempt was blocked by spawn EPERM). Physical iPhone navigation remains unverified.

## [03/12/2026] Consolidated parent navigation acceptance

The parent home now combines the four feature cards and linked-child roster in that order. The separate tracking tab is hidden; parent access to the legacy scores route redirects home. ParentFeatureGrid is reused by home and a new profile section of parent-detail. Pressing a child card selects its roster ID before navigation, so profile information and subsequent feature views remain scoped to that child. Profile data comes from the existing Parent Dashboard; no new endpoint was added. Link controls remain available through a collapsed form below the roster.

Validation: lint/check:js and 28 tests passed. Web export passed. Chrome at 390x844 with API fixtures exercised Child B profile, all four feature routes, back navigation, child switching and student score-tab navigation without page errors, navigator warnings or horizontal overflow. Backend and both web clients are unchanged. Physical iOS and live-account verification remain pending.

## [03/12/2026] Single parent feature menu

Parent home now follows select child, select feature, then manage linked children. The profile section presents information only and no longer repeats ParentFeatureGrid. Shared selection and existing API adapters remain unchanged.

Validation: lint/check:js, 28 tests and web export passed. Chrome at 390x844 with API fixtures confirmed top-level child selection, absence of repeated feature buttons in profiles, all four feature routes/back navigation, student navigation and no runtime warnings or horizontal overflow. The screenshot was visually inspected. Backend/web remain unchanged; physical-device verification is pending.

## [03/12/2026] Explicit child route identity

Parent home lists linked children and exposes linking through a modal. Opening a child navigates to its profile and four feature cards. Each feature route carries the same childId. ParentResultsScreen resolves that exact ID against the current parent's roster; an unknown or removed relation never falls back to another child. ResultSummaryModal validates response ownership against the route child rather than a mutable global selection. The global child picker and selection state have been removed.

The linking modal preserves existing connect/request contracts and blocks duplicate submission and closing while busy; errors remain visible through the modal toast viewport. It supports keyboard avoidance and scrollable content. Backend and web clients remain untouched.

Validation: lint/check:js, 28 tests and web export passed. Chrome 390x844 API fixtures exercised three siblings, each profile and all four scoped feature routes, return navigation, modal connect and student score navigation without runtime errors, unhandled navigator actions or horizontal overflow. Physical iOS and live-account acceptance remain pending.

## [03/12/2026] Parent Role Mobile UI/UX Redesign

- **Parent Home & Linking Modal (`src/screens/parent/ParentChildrenScreen.jsx`)**: Upgraded the parent home screen with a Deep Royal Navy (`#0B1E4B`) Parent Portal Hero Banner (personalized greeting, linked student count, alert count, and gold `Thêm liên kết` CTA), executive linked-child cards (readiness-tier top accent stripe, Navy initials avatar, readiness/target chips, 3-column mini KPI strip for readiness/weekly study hours/streak, teacher & alert indicators), and a redesigned Link Child modal (Navy header, darker `rgba(15, 23, 42, 0.68)` applied directly on `modalRoot` `KeyboardAvoidingView` + `statusBarTranslucent` + `collapsable={false}` backdrop preventing RN Fabric view-flattening + elevated dialog shadow, segmented `Mã / PIN / Link` vs `Gửi yêu cầu` toggle, focus-highlighted icon input, unified soft rose-red Cancel button, keyboard avoidance, and modal `ToastViewport`).
- **Parent Feature Grid (`src/components/ParentFeatureGrid.jsx`)**: Upgraded the 4 tracking tiles (`Tiến độ học tập`, `Kết quả thi`, `Cảnh báo & GV`, `Học phí & gói học`) into elevated Bento cards with color-coded top accent bars, solid icon badges, and tinted chevron indicators while preserving `parentSections` and route navigation.
- **Parent Detail Views (`src/screens/parent/ParentResultsScreen.jsx`, `src/screens/student/StudentScoresScreen.jsx`)**:
  - Moved Back navigation cleanly into `Page`'s elevated Top App Header (`onBack`) across all 5 parent detail modes (`profile`, `progress`, `results`, `warnings`, `tuition`) and replaced the plain name box with a sleek Deep Royal Navy `ChildContextBanner`.
  - Redesigned `profile` (3-column snapshot strip, feature grid, icon-led academic details, teacher card), `progress` (signature `#0B1E4B` score Hero with `0–1.200` scale & target marker, 2-column KPIs with 7-day activity history, sanitized roadmap milestone card, 4-domain `%` competency bars with target pins), `warnings` (executive teacher card with kickoff note + severity-coded alert cards), and `tuition` (paid/unpaid Hero status card, structured payment history rows with status pills, and Web payment notice).
- **Validation**: `npm run lint` 0 errors/0 warnings, `npm run check:js` 0 errors, `npm test` 28/28 passed, `npm run export:web` 17 web bundles exported cleanly. Zero backend or Web Client edits; existing System-Repo merge state untouched.

## [03/12/2026] Progressive Load-More Pagination for Diagnostic & Mock Lists

- Added independent progressive pagination (`PAGE_SIZE = 5`) to both `Khảo sát đầu vào` and `Thi thử gần đây` in `src/screens/student/StudentScoresScreen.jsx` (shared across Student Scores and Parent Child Results).
- Each section initially renders up to 5 items; tapping `Xem thêm N bài (còn M)` reveals the next 5 items incrementally until the full list is displayed, accompanied by an `X/Y bài` counter and a `Thu gọn` control to collapse back to 5 items.
- Validation: `npm run lint` 0 errors/0 warnings, `npm run check:js` 0 errors, `npm test` 28/28 passed, `npm run export:web` 17 web bundles exported cleanly. Zero backend or Web Client changes.

## [03/12/2026] Explicit study-hour unit

The parent child-card weekly duration now spells out the Vietnamese hour unit instead of abbreviating it as g. Readiness data and calculations are unchanged. Backend inspection confirms a composite index: 50% normalized ability, 35% skill mastery and 15% consistency; it is not an examination pass probability. Lint/check:js passed.

## [03/12/2026] Independent student feature commit

Student score pagination, tab navigation and hero highlight cleanup form one commit. Parent-specific props, context imports, adapters and ownership handling are excluded from that commit and remain for the following parent commit. The staged student score module is checked for JSX syntax and absence of parent-context dependencies. Final working-tree lint/check:js, 28 tests and web export passed; device/live API acceptance is pending.

## [03/12/2026] Parent commit boundary

Parent features are committed after independent student commit fdaa702. Shared score-screen changes in this parent commit are limited to childId/onBack support and querying the selected child's data. Parent context, routes, result ownership validation, existing API adapters and parent-specific tests are included together to avoid incomplete dependencies. No backend or web code is changed. Final-tree lint/check:js, 28 tests and web export passed; live-device acceptance is pending.

## [03/12/2026] Account Screen Executive Redesign & Bold Crimson Action Buttons

- **Account Screen (`src/screens/shared/AccountScreen.jsx`)**:
  - Redesigned the Hero Identity Card into a bright, airy modern profile card: crisp white elevated card with a pastel sky cover banner (`#E0F2FE`), frosted-white role and active status pills, an overlapping `78×78` elevated avatar with thick white border and live emerald dot, a quick `Cập nhật hồ sơ` pill action, and 2 light summary tiles (`NGÀY THAM GIA` · `CƠ SỞ / VAI TRÒ`).
  - Placed a compact elevated circular **Refresh icon button** (`42×42`) cleanly in `Page`'s `headerRight` slot beside the page title (removing the bulky bottom refresh button).
  - Differentiated the three section cards with color-coded `3.5px` top accent bars and solid icon badges: Personal Information (`#2563EB`), Student Academic Goals (`#4338CA` with tinted 2-column goal tiles), and Account Security (`#059669`).
- **Unified Bold Crimson Logout, Cancel & Close Buttons**: Upgraded all Logout, Cancel (`Hủy`), and Close (`Đóng`) buttons from pale pastel pink to rich solid crimson-rose (`#E11D48`) with bold white text, crisp white iconography, and soft crimson drop shadow across `AccountScreen.jsx`, `AccountSecurityScreen.jsx`, `ParentChildrenScreen.jsx`, `ResultSummaryModal.jsx`, `StudentScheduleScreen.jsx`, and `NotificationCenterModal.jsx`.
- **Validation**: `npm run lint` 0 errors/0 warnings, `npm run check:js` 0 errors, `npm test` 28/28 passed, `npm run export:web` 17 web bundles exported cleanly. Zero backend or Web Client changes.

## [03/12/2026] Parent linking JSX syntax repair

Removed duplicated explanation/input/footer markup that introduced an unmatched closing ScrollView and restored the dialog View closure. Existing modal actions and API contracts are preserved. The hour label remains spelled out. Lint/check:js and web export passed. Metro rebuilt its cache after a cache-version warning. No backend/web changes; native-device reload remains pending.

## [03/12/2026] Shared Page Header Cleanup & Refined Account Identity Card

- **Shared `Page` Header (`src/components/ui.jsx`)**: Per user feedback, removed the boxed banner card, ambient orbs, and accent bar from `Page`, restoring the original clean open header layout (light pastel-blue `#DBEAFE` eyebrow pill, clean subtitle, and right-aligned `headerRight`) while keeping only the larger, bolder display title (`fontSize: 36`, `fontWeight: '900'`, `#0F172A`, `letterSpacing: -1.0`, `lineHeight: 43`) across all screens.
- **Account Screen Identity Card (`src/screens/shared/AccountScreen.jsx`)**: Refined the compact horizontal Identity Hero Card into a clean, modern elevated white card (`borderRadius: 24`, subtle top-right ambient tint, no split cover or overlapping avatar): vibrant `#2563EB` `72×72` avatar with live emerald dot, soft-blue role pill and mint-emerald active pill, hairline divider, and an integrated 2-column icon metadata row (`NGÀY TẠO` · `CƠ SỞ/VAI TRÒ`), preserving the top-right circular Refresh button (`headerRight`), color-coded section cards, and bold crimson (`#E11D48`) Logout/Cancel controls.
- **Validation**: `npm run lint` 0 errors/0 warnings, `npm run check:js` 0 errors, `npm test` 28/28 passed, `npm run export:web` 17 web bundles exported cleanly. Zero backend or Web Client changes.

## [03/12/2026] Consistent submission classification and score units

Backend Dashboard intentionally maps both diagnostics and mocks into recentMockExams and applies ScaleSubmissionScore. Consequently a diagnostic with ten correct answers out of thirty appears as 400 on the dashboard while its detail totalScore is 10. Mobile previously treated every dashboard row as a mock, duplicating diagnostics across sections and mixing converted scores with raw detail values.

Mobile now groups authoritative typed history by examType and submissionId. Diagnostic values use correct/total questions; mock values use stored totalScore matching the detail contract. Dashboard rows supply titles but cannot override type or stored score. Unknown untyped dashboard rows are not guessed to be mocks. Overview enriches mixed dashboard rows with typed metadata, and modal category/units follow the response type. Backend and web code remain unchanged.

Validation: lint/check:js, 32 tests and web export passed. Chrome API fixtures confirmed diagnostic 10/30 is not duplicated as a 400-point mock and a stored 580-point mock displays 580 in both list and popup despite a dashboard value of 600. No runtime page errors occurred. Physical iOS/live-account verification remains pending. Parent header was also simplified into a light welcome card in response to the prior layout request.

## [03/12/2026] Points outside, answer counts inside

Per user preference, diagnostic list scores are explicitly converted as round(correct / total * 1200), with missing/invalid counts yielding no score rather than zero. Mock list scores retain stored totalScore. The popup shows correct/total answers for both exam types, and duplicate count metadata was removed. Typed grouping and submission deduplication remain intact. No backend changes.

Lint/check:js, 33 tests and web export passed. Chrome fixtures confirmed list values 400 and 580 points with popup values 10/30 and 58/116 respectively. Physical-device verification is pending.

## [03/12/2026] Remove diagnostic score conversion

The latest user instruction supersedes the previous points-outside preference for diagnostics. Diagnostic list and overview entries now show correct/total answers only. The conversion helper was removed, and converted dashboard score fields are cleared for diagnostic and untyped records. Mocks continue to display stored totalScore, while the popup presents answer counts and attempt details. Type-based grouping and deduplication remain unchanged. Lint/check:js and 33 tests passed. Backend/web untouched; physical-device acceptance pending.

## [03/12/2026] Score-only commit boundary

The commit contains typed exam grouping, diagnostic correct/total answer counts, mock stored scores, overview enrichment and popup category/count handling. It excludes unrelated footer button styling and account/parent/header redesigns. Diagnostic and untyped dashboard scores are cleared rather than converted. Lint/check:js and 33 tests passed; backend/web remain unchanged and physical-device acceptance is pending.

## [03/12/2026] Login & Register UI Redesign with Select Dropdown Pickers

- **Login Screen (`src/screens/auth/LoginScreen.jsx`)**: Streamlined into a clean modern authentication flow with a balanced centered brand header (`32px` display title), focus-highlighted `#F8FAFC → #FFFFFF` inputs (`#2563EB` focus ring), a unified single-row utility bar (`Ghi nhớ đăng nhập` checkbox + `Quên mật khẩu?` action), and a clean bottom registration link while preserving 100% of `SessionContext.login`, activation redirect, and toast error behavior.
- **Register Screen (`src/screens/auth/RegisterScreen.jsx`)**:
  - Replaced the long vertical radio lists for `Mục tiêu ĐGNL` and `Cơ sở đào tạo` with compact, tactile **Select Dropdown triggers** backed by a safe-area-aware bottom-sheet `PickerSheet` modal (`statusBarTranslucent`, `rgba(15, 23, 42, 0.56)` outer overlay + `collapsable={false}` backdrop for RN Fabric, checkmark active state, crimson close footer, embedded `ToastViewport`), preserving loading, error/retry, and empty campus states.
  - Upgraded the role switcher (`Học sinh` / `Phụ huynh`) to measure actual container width via `onLayout` with native-driver `Animated.spring` `translateX` animation, relocated inline `validateEmail` feedback + suggested-email pill directly below the Email field, and added compact live password requirement pills (`≥ 8 ký tự`, `Hoa & thường`, `Có chữ số`). Preserved all validation rules, API payloads, and OTP navigation.
- **Validation**: `npm run lint` 0 errors/0 warnings, `npm run check:js` 0 errors, `npm test` 33/33 passed, `npm run export:web` 17 web bundles exported cleanly. Zero backend or Web Client changes.

## [03/12/2026] Missing auth state/handler repair

LoginScreen referenced rememberMe/setRememberMe after their state declaration had been removed during UI edits. Restored the state, forwarded the flag to login and restored inactive-account OTP routing. RegisterScreen likewise referenced a missing checkEmail handler; restored the existing API flow with request sequence protection.

Notification filtering now accepts only arrays of valid object entries before READ/UNREAD access. The supplied notification stack lacked its own complete error message, so malformed data is not claimed as a confirmed original cause. Added source no-undef enforcement to catch missing declarations before runtime.

Lint/check:js, 34 tests and web export passed. Chrome API fixtures validated remember-me toggling/login, read/unread notification filtering and registration email blur without page errors. Backend/web unchanged; physical iOS/live-account verification remains pending.

## [03/12/2026] Floating Anchored Select Dropdowns for Registration

- **Register Screen (`src/screens/auth/RegisterScreen.jsx`)**: Per user feedback, implemented a true **floating anchored Select Popover (`FloatingSelectMenu`)** for `Mục tiêu ĐGNL` and `Cơ sở đào tạo` measured via `measureInWindow` (`collapsable={false}` wrapper refs). The menu floats directly beneath the trigger at matching width with zero layout shift to fields below (flipping automatically above when near the bottom viewport edge), dismisses keyboard on open, closes on any outside tap, and uses a lightweight `Animated.spring` transition.
- Preserved all existing registration validation, `checkEmail` / `emailSequence` logic, loading/retry/empty campus states, and OTP verification routing.
- **Validation**: `npm run lint` (including `no-undef`) 0 errors/0 warnings, `npm run check:js` 0 errors, `npm test` 34/34 passed, `npm run export:web` 17 web bundles exported cleanly. Zero backend or Web Client changes.

## [03/12/2026] Registration email tap handling

The email input remains controlled by form.email and editable whenever registration is not submitting. Browser reproduction confirmed direct typing worked but tapping its label did not focus the input. Added a stable TextInput ref, focus forwarding from the label and frame, a non-collapsible native frame and a minimum input hit area. iOS uses textContentType emailAddress without a simultaneous autoComplete hint; other platforms retain autoComplete email. Existing validation and registration APIs are unchanged.

Lint/check:js and web export passed. Chrome fixtures exercised direct clicks, sequential typing, label/icon-area focus and both registration roles without page errors. This verifies browser behavior only; the original iPhone symptom still needs confirmation on the actual device. Backend/web unchanged.


## [03/12/2026] Registration focus handling

Registration uses per-field input refs to forward label and frame taps to the intended input. Password visibility taps stop propagation. Browser fixtures verified label/frame focus and sequential typing for all available fields in both roles. Lint, JavaScript checking and web export passed. Physical iPhone behavior remains unverified. Backend and web client were not changed.


## [03/12/2026] Registration OTP resend

The verification screen resubmits the existing registration contract for inactive accounts; no dedicated resend endpoint exists in the inspected backend. The original payload stays in SessionProvider memory only and is cleared after successful verification. It is never put into route parameters or persistent storage. A 60-second UI cooldown, in-flight disabling and error/retry feedback are provided. Without the payload, users return to registration with only their email prefilled.

Lint, JavaScript checks, web export and all 34 unit tests passed. Browser API fixtures verified registration, resend payload equality, cooldown, errors and retry, hidden server-returned OTP, and inactive-login fallback. Real email delivery remains unverified: port 5212 was not listening and Docker was unavailable. The inspected SMTP service silently accepts missing configuration and logs delivery failures without propagating them. No backend or web client changes were made.


## [03/12/2026] Authentication input placeholders

Removed placeholder text and placeholder color props from all eight login and registration inputs. Field labels and input behavior remain intact. ESLint and JavaScript type checking passed.


## [03/12/2026] Live SMTP diagnostic

The configured mobile backend is reachable and email validation succeeds, which does not establish whether registration was persisted. A direct diagnostic email using local Identity SMTP configuration failed during authentication with SMTP 525 (5.7.1 Unauthorized IP address); no diagnostic message was submitted. This verifies the local SMTP failure, not the effective configuration of every running backend. Registration was not replayed without its original payload to avoid overwriting account fields. Both inspected web clients use a 60-second cooldown, but activation resend only emits success feedback without an API call. No runtime code was changed. Brevo IP authorization requires the account owner.


## [03/12/2026] Remaining mobile changes acceptance

The remaining workspace changes are grouped by authentication, parent roster/link modal presentation, student schedule close action, account/security presentation, shared UI/notifications, and documentation. Existing UI edits are preserved. Final ESLint, JavaScript checks, all 34 unit tests and web export passed. No backend or web client code changes are included. SMTP delivery remains unresolved with the independently observed 525 IP authorization rejection; successful real OTP delivery is not claimed.

## [05/12/2026] GitHub Actions CI & Automated Android APK Release Pipeline

- Added `.github/workflows/ci.yml` running ESLint (`npm run lint`), JS/TS type checking (`npm run check:js`), unit tests (`npm test`), and Expo Android bundle export (`npm run export:android`) on Node.js 22 for pushes and pull requests targeting `develop` and `main`.
- Added `.github/workflows/build-and-release-apk.yml` adapted from the ShootMatch Android release pipeline for `v-eval-mobile`'s root Expo SDK 58 structure: executes `npx expo prebuild --platform android --non-interactive`, builds `arm64-v8a` release APK via Zulu JDK 17 + Gradle (`./gradlew assembleRelease`), packages `V-Eval.apk`, uploads build artifacts, creates versioned GitHub Releases (`v-eval-build-<run_number>`) on pushes or manual `workflow_dispatch` (with optional `EXPO_PUBLIC_API_URL` override), and dispatches fault-tolerant Discord status notifications.
- Added `.github/workflows/discord-commit-tracker.yml` for automated commit & `UPDATE.md` notifications.
- Verified YAML syntax validity across all 3 workflow files.

## [06/12/2026] Parent overview resource reuse

Removed useFocusEffect reloads from ParentChildrenScreen and ParentResultsScreen. ParentChildrenProvider continues to load the overview once per parent session; opening or returning from child sections no longer triggers an overview request from those screens. Profile and warnings consume the shared resource directly, while progress/tuition keep independent loaders and results keep their existing requests. The child profile includes a labeled refresh icon with a loading indicator and disabled state. Existing pull-to-refresh, retry and reload after linking remain available. Existing overview data stays rendered during manual refresh.

Validation: lint, JavaScript checks, all 34 existing tests and iOS Hermes export passed. No backend changes. Physical-device navigation/API-count validation remains pending.


## [06/12/2026] iOS login keyboard layout

Login delegates keyboard space adjustment to the native ScrollView using automaticallyAdjustKeyboardInsets on iOS. Its outer KeyboardAvoidingView was removed to avoid viewport resizing during first-focus keyboard presentation. Page exposes an opt-in keyboardAware property, disabled by default. No dependency, backend or native configuration changes were needed.

Validation: npm run lint, npm run check:js and iOS Hermes export passed. Native first-focus behavior cannot be reproduced on this Windows host; acceptance on the reporting iPhone remains pending.


## [06/12/2026] Notification detail scroll containment

The modal backdrop Pressable is now a sibling of the animated panel rather than a pressable ancestor. The panel uses a non-pressable View. Detail mode has an explicit bounded height, a flex-constrained ScrollView, and non-shrinking header/footer. The detail scroll indicator is visible and nested scrolling is enabled. Alert identity keys reset scroll position when another notification is selected. Notification state, APIs and read-status behavior are unchanged.

Lint, JavaScript checks and iOS Hermes export passed. Physical-device confirmation of scrolling, back/close controls and backdrop dismissal remains pending.

## [06/12/2026] Standalone repository detachment & develop merge

Merged `origin/develop` (`6ec1072`) into `TNhan/branch-mobile` after splitting mobile commits (`c315e1a`..`4494287`) from `System-Repo` so `All Services/v-eval-mobile` operates as an independent Git repository pointing to `Capstone-OG/v-eval-mobile.git`. Retained `.github/workflows/*`, payment receipt UI, and all `[06/12/2026]` mobile improvements.


## [06/12/2026] Parent transaction receipt integration

ParentResultsScreen now passes the selected linked child into TuitionSection. Each transaction row opens PaymentReceiptModal, resolving the selected transaction against the current payment list; no separate detail endpoint or backend changes are needed. The existing keyed child overview remounts when the child changes, clearing the local selection.

PaymentReceiptModal follows the web paper-receipt presentation: V-Eval brand, course heading, exact payment status, bordered two-column details, dashed divider, pink amount and a success-only confirmation caption. Long receipts scroll within a safe-area-bounded small popup. Users can dismiss via X, Close, backdrop, Android back or Escape in web preview. The screen and receipt share exact status mapping, preventing values such as UNPAID from being treated as PAID. Optional payer/reference fields are displayed only when supplied, and missing amounts are not rendered as zero.

Validation: lint, JavaScript checks, 38 tests and iOS Hermes export passed. Four new helper tests cover field mapping, statuses, missing values and payment/child isolation. Authenticated physical-device interaction and visual comparison with the supplied screenshot remain pending. No backend/web repository changes.


## [06/12/2026] - Stabilize login input focus

- Email/password wrappers now explicitly remain native views via collapsable=false. Removed focus-only native shadow/elevation to avoid changing native stacking structure while TextInput becomes first responder. Focus still changes border and background; web keeps its focus ring.
- Validation: lint and check:js passed; 38/38 tests passed; iOS Hermes export succeeded. Physical iOS keyboard/focus behavior remains to be verified on the phone.


## [06/12/2026] - Audit keyboard focus across all forms

- User confirmed Expo Go on iPhone shows then immediately hides the keyboard. Previous login-only patch did not cover registration, profile editing or password-change focus shadows.
- Audited every TextInput in seven screens. Stabilized native input parent views across login, recovery, verification, profile, security and child linking; registration wrappers were already non-collapsible. Removed remaining focus-only native shadows/elevation from registration, profile and security.
- Registration, password recovery and verification now use Page native iOS keyboard insets consistently with login. Page explicitly disables keyboard dismissal on scrolling and clipped-subview removal. Native modal keyboard avoidance remains in place.
- Verification: lint and check:js passed, 38/38 tests passed, iOS Hermes export succeeded, git diff --check passed. These automated checks do not validate the physical keyboard; device retest remains pending.


## [06/12/2026] - Password confirmation keyboard visibility

- AccountSecurityScreen omitted Page keyboardAware, leaving iOS scroll content insets unchanged when the keyboard covered the confirmation field.
- Enabled the existing Page native keyboard-inset handling for password changes so the confirmation field and save actions can scroll above the keyboard.
- Lint, check:js and iOS Hermes export passed. Physical device scrolling verification pending.


## [06/12/2026] - Live password-change validation

- Added inline error feedback when the new password equals the current password, and live matched/mismatched feedback below confirmation. Comparisons preserve exact input, including whitespace and case.
- Save is enabled only when the current password is present, new password meets existing complexity rules, new differs from current, and confirmation matches. Existing submit guards remain in place; server validates the actual current password.
- Lint, check:js and git diff --check passed. Physical device verification pending.


## [06/12/2026] - Login placeholders

- Added Vietnamese placeholders to email and password inputs with the existing muted text color. Lint and check:js passed.


## [06/12/2026] - Complete input placeholders

- Audited all 17 TextInput declarations across seven screens, including dynamic profile/password helper callers. Added missing placeholders and muted hint colors to registration name, email, phone, school, password and confirmation fields.
- Recovery, verification, child linking, profile and password-change inputs already supply placeholders. AST audit found zero missing placeholder attributes. Lint and check:js passed.


## [06/12/2026] - Password-reset character spacing

- Explicitly set normal letterSpacing=0 and left text alignment on recovery email/password/confirmation inputs. OTP retains its separate spaced, centered style. Password values are unchanged; no trimming or character replacement.
- Lint and check:js passed. Verify password confirmation appearance on the physical phone after reloading.
