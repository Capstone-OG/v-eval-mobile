# V-Eval-Mobile

> **Expo React Native Companion Application** (JavaScript / JSX) designed for **Students** and **Parents** to track daily progress, schedules, forecasts, and early-warning alerts in the **V-Eval** ecosystem.

- **Repository**: `https://github.com/Capstone-OG/v-eval-mobile.git`
- **Default Branch**: `main`

---

## Business Domain & Scope

`V-Eval-Mobile` complements `V-Eval-Web_Client` by focusing on high-frequency, on-the-go visibility rather than long-form exam taking:

| Role | Business Capabilities |
| --- | --- |
| **Student** | Sign in / register with email OTP, track estimated vs. target V-ACT score, monitor roadmap stage progress and study streak, review skill mastery and recent exam results, follow weekly study schedules, inspect server-computed score forecasts, and manage early-warning alerts. |
| **Parent** | Link children via invite code/PIN or email/phone request, switch across linked children, monitor competency and exam outcomes, review teacher/system alerts, and inspect read-only tuition and payment history. |
| **Shared Account** | Edit profile metadata (name, phone, plus student school, target score, exam date, and daily study hours), change password, and reset forgotten passwords via email OTP. |

> **Intentional Scope Boundary**: Timed 120-question mock exams, P-L-A-R adaptive practice sessions, Socratic AI chat, and teacher/admin operations remain on `V-Eval-Web_Client`. Alerts are delivered in-app on screen load and pull-to-refresh.

---

## Architecture & Technical Design

- **File-Based Navigation (`Expo Router`)**: Separates authentication flows from role-scoped bottom-tab layouts (`student` vs. `parent`) and shared account screens.
- **Hardened Session & Token Lifecycle**:
  - Persists credentials in native `expo-secure-store` on iOS/Android (in-memory only on web preview).
  - Implements **single-flight JWT refresh** so concurrent `401` responses share one refresh request and cleanly retry without race conditions.
  - Enforces **session-generation guards** that discard late in-flight responses from prior sessions after logout or account switches.
- **Zero-Mock, Contract-Strict UI**:
  - Never renders fabricated fallback metrics; network failures, empty states, and insufficient-data states are modeled explicitly.
  - Strictly consumes existing `V-Eval-Gateway` contracts without client-side header spoofing (e.g., never forging `X-User-Id` for parent queries).
- **Zero Web-DOM Coupling**: Pure React Native components—no DOM, MUI, or web Tailwind imports from `V-Eval-Web_Client`.

---

## Tech Stack & Project Structure

- **Framework**: React Native `0.88`, React `19`, Expo SDK `58`, Expo Router
- **Language & Tooling**: JavaScript / JSX (`jsconfig.json` check via TypeScript), ESLint (`eslint-config-expo`)
- **Security & Storage**: `expo-secure-store`
- **Testing**: Node native test runner (`node --test`) covering session lifecycle and API contracts

```text
V-Eval-Mobile/
├── src/
│   ├── app/              # Expo Router routes & role-based tab layouts
│   ├── screens/
│   │   ├── auth/         # Login, registration, OTP verification & password recovery
│   │   ├── student/      # Progress, schedule, forecast & alerts
│   │   ├── parent/       # Child switcher, progress, alerts & read-only tuition
│   │   └── shared/       # Profile editing, password management & sign-out
│   ├── components/       # Shared React Native UI primitives
│   ├── context/          # Auth session & dependency injection context
│   ├── hooks/            # Data fetching, retry & stale-response guards
│   ├── services/         # HTTP client, Gateway API contracts & SecureStore adapter
│   └── utils/            # Date/week & domain formatting helpers
├── tests/                # Session & API contract unit tests
└── package.json
```
