## Support Hive — Software Engineering Laboratory

This is a Next.js 15 app (App Router) created for the Software Engineering Laboratory. It uses React 19 and Tailwind CSS 4. The repo is private under the account `zaheer310301`.

### Requirements

- Node.js 18.18+ or 20+ (recommended)
- npm (comes with Node)

### Scripts

- `npm run dev` — start dev server with Turbopack
- `npm run build` — production build
- `npm start` — run production server
- `npm run lint` — run ESLint

### Getting Started (Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```
3. Open http://localhost:3000

Edit `src/app/page.tsx` and the page will auto-update.

### Production

```bash
npm run build
npm start
```

### CI

GitHub Actions runs lint and build on pushes and pull requests. See `.github/workflows/ci.yml`.

### Notes

- Environment files (`.env*`) are ignored by git. Create `.env.local` for local secrets.
- Generated folders like `.next/` and `node_modules/` are ignored via `.gitignore`.

### New: Bangladesh-friendly Location Section (Sep 30, 2025)

- Profile page now uses structured Location fields tailored for Bangladesh: Division (region), District/City (city), Thana/Upazila/Ward (zone), Postal code, and Full address.
- A legacy `location` string remains and is auto-composed from structured inputs for compatibility.
- After pulling latest changes, run Prisma migrations (`npx prisma migrate dev` locally or `npx prisma migrate deploy` in prod).

### New: Landing and Auth Pages

- Landing page at `/` with hero, features, and pricing anchors.
- Sign in at `/sign-in` and Sign up at `/sign-up` with simple form validation.
- API stubs at `/api/auth/sign-in` and `/api/auth/sign-up` set a dummy `sh_session` cookie for UI flows.

To try it locally:

1. `npm install`
2. `npm run dev`
3. Visit `http://localhost:3000` and use the header links to navigate.

Replace the dummy API with a real auth system (e.g., NextAuth, Clerk, Supabase) when ready.

### New: Profile form UX updates (Oct 1, 2025)

- Role-aware services section with clearer labels and helper text (caregivers vs seekers).
- Simplified form by removing the free-form needs/skills subsection.
- Availability: hidden for seekers; caregivers get quick-select presets plus a small custom notes field.
- Bangladesh-specific improvements: phone input validation for +880 with 10-digit number, and structured location fields.

See:

- `docs/PROGRESS_SUMMARY.md` — summary of changes
- `docs/BANGLADESH_LOCALIZATION.md` — phone and location details
- `docs/PROFILE_PHOTO_UPLOAD_FIX.md` — current avatar upload behavior

### Password Reset (Implemented)

This project includes a secure password reset flow compatible with the current Prisma schema and mailer:

- Endpoint: `POST /api/auth/forgot-password` — accepts `{ email }` and sends a single-use reset link.
- Endpoint: `POST /api/auth/reset-password` — accepts `{ email, token, password }` to set a new password and revoke sessions.
- Pages: `/forgot-password` and `/reset-password` provide user-friendly forms.

Configuration:

- `APP_BASE_URL` or `NEXT_PUBLIC_APP_URL` — base URL used in emailed reset links (e.g., `http://localhost:3000` in dev).
- `PASSWORD_RESET_TTL_MINUTES` — time-to-live for reset tokens (default 30 minutes).
- SMTP for real emails (fallback logs mails to console): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`.
- Rate limits (defaults in parentheses):
  - `PASSWORD_RESET_PER_HOUR` (3) — max resets issued per email per hour
  - `PASSWORD_RESET_PER_DAY` (10) — max resets issued per email per day
  - `PASSWORD_RESET_MAX_ATTEMPTS` (5) — max token verify attempts before invalidation
  - `PASSWORD_RESET_IP_WINDOW_MS` (60000) — per-IP window in ms
  - `PASSWORD_RESET_IP_MAX` (10 for forgot, 20 for reset) — per-IP max requests per window

Notes:

- Tokens are stored in `EmailVerificationCode` with `purpose = "password_reset"` and are single-use.
- If an account was created with Google, the reset flow can be used to create a local password (hybrid account).
- See `docs/AUTH_FLOWS.md` for policies around Google vs local accounts and linking.

### Smoke Test Checklist

1. Forgot password (existing local user)
   - Go to `/forgot-password`, enter the user email.
   - Check console or inbox for the reset link; open `/reset-password?token=...&email=...`.
   - Set a new strong password; verify you can sign in with it; existing sessions should be revoked.

2. Forgot password (Google-only user)
   - Use the email of a user created via Google Sign-In.
   - Complete the reset flow; verify a local password is set and sign-in with email/password now works (hybrid account).

3. Google vs local conflict
   - Create a local account, then attempt Google Sign-In with the same email.
   - Current behavior: blocked with guidance to sign in with password first, then link Google from Profile/Security.

4. Token expiration/single-use
   - Request two reset emails; use the newest one to reset.
   - The first should be invalidated; expired tokens should be rejected.
