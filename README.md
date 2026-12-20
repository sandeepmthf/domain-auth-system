# Domain Auth System

A cross-platform authentication application built with **React Native, React Native for Web, Firebase Authentication, Node.js, Express, and MongoDB**.

The application implements Google OAuth 2.0 authentication with domain-restricted access, protected dashboards, and role-based authorization.

Only users with an official `@hbplus.fit` email address are permitted to access the application.

---

## Features

- Google Sign-In using Firebase Authentication.
- Domain-restricted authentication (`@hbplus.fit`).
- Firebase ID token verification on the backend, including token revocation checks.
- Email verification enforcement.
- Protected user dashboard — every protected request is re-verified server-side.
- Role-based access control (Admin and User), enforced from MongoDB, never from the client.
- Admin dashboard for managing users.
- User activation and deactivation.
- User role management.
- Last-Admin protection (the final active administrator cannot be demoted or deactivated).
- MongoDB persistence using Mongoose.
- Authentication loading and error states.
- Logout with full session and application-state clearing.
- Automatic sign-out when the backend reports an expired or invalid session.
- Origin allowlist, rate limiting, and baseline security headers on the API.
- Automated backend test suite (41 tests).
- Cross-platform frontend using React Native and React Native for Web.

## Tech Stack

### Frontend
- React Native 0.88
- React Native for Web
- Expo SDK 58
- Firebase Authentication (JS SDK)
- Expo Auth Session
- Axios
- AsyncStorage

### Backend
- Node.js
- Express.js 5
- Firebase Admin SDK
- MongoDB Atlas
- Mongoose
- express-rate-limit
- cors
- dotenv
- Nodemon (development)

## Project Structure

```text
domain-auth-system/
│
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── firebase.js
│   │
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   └── userController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── services/
│   │   └── authService.js
│   │
│   └── server.js
│
├── tests/
│   ├── middleware.test.mjs
│   └── controllers.test.mjs
│
├── domain-auth-expo/
│   ├── src/
│   │   ├── config/firebase.js
│   │   ├── screens/
│   │   └── services/
│   ├── assets/
│   ├── App.js
│   ├── app.json
│   ├── eas.json
│   ├── package.json
│   └── .env.example
│
├── domain-auth-frontend/      # Legacy Vite frontend (not active)
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

The active cross-platform frontend is `domain-auth-expo`. The `domain-auth-frontend` directory contains the earlier Vite frontend and is kept for reference only.

## Architecture

```
┌──────────────────────────┐
│  React Native / Web      │
│  (domain-auth-expo)      │
│                          │
│  Google Sign-In          │
│  Firebase ID token       │
│  Axios + interceptors    │
└───────────┬──────────────┘
            │  Authorization: Bearer <firebase-id-token>
            ▼
┌──────────────────────────┐
│  Express API  (port 5000)│
│                          │
│  1. Origin allowlist     │
│  2. Rate limiting        │
│  3. authenticateUser     │
│     └─ verifyIdToken     │
│     └─ email verified    │
│     └─ exact domain match│
│  4. requireDbUser        │
│     └─ account exists    │
│     └─ account active    │
│  5. authorizeRoles       │
│     └─ MongoDB role      │
└───────────┬──────────────┘
            │
            ▼
┌──────────────────────────┐
│  MongoDB Atlas           │
│  users collection        │
│  (role, isActive, uid)   │
└──────────────────────────┘
```

**The security boundary is the backend.** The frontend only decides which screen to render; it never decides who is allowed in.

## Prerequisites

- Node.js 20 or newer (LTS recommended)
- npm
- MongoDB Atlas account
- Firebase project
- Google OAuth credentials
- Expo development environment

---

# Setup

## 1. Clone the Repository

```bash
git clone https://github.com/sandeepmthf/domain-auth-system.git

cd domain-auth-system
```

## 2. Backend Setup

Install dependencies:

```bash
npm install
```

Create a `.env` file in the project root using `.env.example` as a template:

```env
PORT=5000
NODE_ENV=development
ALLOWED_DOMAIN=hbplus.fit
MONGODB_URI=your_mongodb_connection_string_here

# Comma-separated list of allowed browser origins.
# Requests without an Origin header (native apps, curl) are always allowed.
CORS_ORIGINS=http://localhost:8081

# Optional. Set to 1 when running behind a reverse proxy so rate limiting
# reads the real client IP from X-Forwarded-For.
# TRUST_PROXY=1

# Optional. Set to false to skip the Firebase token revocation lookup.
# FIREBASE_CHECK_REVOKED=true

# Optional. Firebase Admin credentials. Leave both unset to use
# serviceAccountKey.json in the project root.
# FIREBASE_SERVICE_ACCOUNT_PATH=/absolute/path/to/serviceAccountKey.json
# FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"..."}
```

### Backend environment variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | API port. Defaults to `5000`. |
| `NODE_ENV` | No | `development` or `production`. Controls HSTS and error verbosity. |
| `ALLOWED_DOMAIN` | No | Permitted email domain. Defaults to `hbplus.fit`. |
| `MONGODB_URI` | **Yes** | MongoDB Atlas connection string. |
| `CORS_ORIGINS` | **Yes for web** | Comma-separated allowed browser origins. |
| `TRUST_PROXY` | No | Set to `1` behind a reverse proxy. |
| `FIREBASE_CHECK_REVOKED` | No | Set to `false` to disable the revocation lookup. |
| `FIREBASE_SERVICE_ACCOUNT_PATH` | No | Absolute path to the service account file. |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | No | Service account JSON inline (containers/secret managers). |

## 3. Firebase Admin Configuration

1. Open the Firebase Console.
2. Select your Firebase project.
3. Navigate to **Project settings → Service accounts**.
4. Click **Generate new private key**.
5. Save the downloaded file as:

```text
serviceAccountKey.json
```

Place it in the **backend project root** (next to `package.json`).

For deployments where writing a file is impractical, use `FIREBASE_SERVICE_ACCOUNT_JSON` (inline JSON) or `FIREBASE_SERVICE_ACCOUNT_PATH` instead.

> **Security:** Never commit `serviceAccountKey.json`. It is already excluded by `.gitignore`.

## 4. Start the Backend

```bash
npm run dev     # development, auto-restart
npm start       # plain startup
npm test        # run the test suite
```

The backend runs at:

```text
http://localhost:5000
```

Verify with:

```bash
curl http://localhost:5000
```

## 5. Expo Frontend Setup

Open another terminal:

```bash
cd domain-auth-expo
npm install
```

Create a `.env` file inside `domain-auth-expo` using `.env.example` as a reference:

```env
# Firebase web app configuration
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket

# Google OAuth client IDs
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_web_client_id
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your_google_android_client_id
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your_google_ios_client_id

# Backend API base URL (include the /api suffix)
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

### Choosing `EXPO_PUBLIC_API_URL`

| Target | Value |
|---|---|
| Web / simulator on the same machine | `http://localhost:5000/api` |
| **Physical Android/iOS device** | `http://<your-mac-lan-ip>:5000/api` |
| Production | `https://your-api-domain.com/api` |

A physical device **cannot** reach `localhost` on your computer. Find your LAN IP with `ipconfig getifaddr en0` (macOS) and make sure both devices are on the same network.

> `EXPO_PUBLIC_*` variables are inlined into the client bundle at build time. They are public by design — never put secrets in them.

## 6. Firebase Configuration

1. Firebase Console → **Authentication → Sign-in method** → enable **Google**.
2. Firebase Console → **Project settings → General** → add your **authorized domains** (for web, e.g. `localhost`, and your production domain).
3. Register each client platform under **Project settings → General → Your apps**:
   - **Web app** → provides the `EXPO_PUBLIC_FIREBASE_*` values.
   - **Android app** → package name must match `app.json` (`com.domainauth.app`).
   - **iOS app** → bundle identifier must match `app.json` (`com.domainauth.app`).
4. Download `google-services.json` (Android) and `GoogleService-Info.plist` (iOS) when you move to native builds.

## 7. Google OAuth Configuration

Create OAuth client IDs in **Google Cloud Console → APIs & Services → Credentials**:

| Client type | Used for | Notes |
|---|---|---|
| **Web application** | Web app, and native fallback | Add `http://localhost` to authorized JavaScript origins |
| **Android** | Native Android builds | Requires the package name and the **SHA-1** signing fingerprint |
| **iOS** | Native iOS builds | Requires the bundle identifier |

### Getting the Android SHA-1

For an **EAS development/production build**, retrieve the fingerprint from EAS:

```bash
eas credentials
```

For a **local development build**:

```bash
npx expo run:android
```

then read the debug fingerprint with:

```bash
keytool -list -v -alias androiddebugkey \
  -keystore ~/.android/debug.keystore \
  -storepass android -keypass android
```

Add the SHA-1 to the Android OAuth client in Google Cloud Console.

---

# Running the Frontend

## Web

```bash
cd domain-auth-expo
npm run web
```

Opens at `http://localhost:8081`. Make sure `CORS_ORIGINS` in the backend `.env` includes `http://localhost:8081`.

## Android

```bash
npm run android
```

**Expo Go** works for the browser-based OAuth flow, but it cannot run custom native code. For a reliable native Google Sign-In experience — and for anything requiring native modules — use a **development build**:

```bash
eas build --profile development --platform android
# or, with Android Studio / a local device connected:
npx expo run:android
```

`eas.json` in this repository already defines `development`, `preview`, and `production` profiles.

> **Status:** Android authentication has **not been verified on a physical device**. See [Known limitations](#known-limitations).

## iOS

```bash
npm run ios
```

For native builds:

```bash
eas build --profile development --platform ios
# or, on macOS with Xcode:
npx expo run:ios
```

The app registers the URL scheme `domainauth` (from `app.json`) for the OAuth redirect.

> **Status:** iOS authentication has **not been verified on a simulator or device**. See [Known limitations](#known-limitations).

---

# Authentication Flow

```
1.  User opens the app
2.  User taps "Continue with Google"
3.  Google authenticates the user (browser popup on web, system browser on native)
4.  Firebase Authentication issues an ID token
5.  The frontend sends the token to POST /api/auth/login
        Authorization: Bearer <firebase-id-token>
6.  The backend verifies the token with the Firebase Admin SDK
        - signature
        - expiry
        - project audience
        - revocation status
7.  The backend enforces email verification
8.  The backend validates the email domain EXACTLY against ALLOWED_DOMAIN
9.  The backend creates or updates the MongoDB user record
10. The backend checks the account is active
11. The frontend fetches GET /api/user/dashboard
12. The backend re-verifies the token and loads the role from MongoDB
13. The frontend renders the dashboard matching the returned role
```

Every protected request repeats steps 6–10. There is no trusted client state.

## Session persistence

- **Web:** Firebase persists the session in browser storage, so a page refresh restores the user and the app re-authenticates against the backend automatically.
- **Native:** Firebase persists the session through `AsyncStorage`, so the session survives an app restart.
- **ID tokens are never stored by the application.** `getIdToken()` is called per request and the token is used immediately. Only Firebase's own session credential is persisted, which is required for "stay signed in".

## Logout

`logoutUser()` calls Firebase `signOut()`. The `onAuthStateChanged` listener then clears application state, so no protected screen remains reachable. Additionally, an Axios interceptor signs the user out automatically whenever the backend returns `401`, or a `403` that is not a plain permission denial (for example a deactivated account).

## Domain restriction

The application permits authentication only for users with this email domain:

```text
@hbplus.fit
```

The check is **exact** and **case-insensitive**, performed on the backend. Lookalike domains are rejected:

| Email | Result |
|---|---|
| `user@hbplus.fit` | ✅ Allowed |
| `USER@HBPLUS.FIT` | ✅ Allowed |
| `user@gmail.com` | ❌ Rejected |
| `user@hbplus.fit.evil.com` | ❌ Rejected |
| `user@hbplus.fitx` | ❌ Rejected |
| `user@sub.hbplus.fit` | ❌ Rejected |

Unauthorized users receive exactly this message:

> Access restricted. Please login using your official domain email.

Email verification is enforced before access is granted.

## Role-Based Access Control

| Role | Permissions |
|---|---|
| `User` | Personal dashboard and profile |
| `Admin` | Everything a User can do, plus user management |

Admin functionality:

- View all registered users.
- Search and filter users.
- Change user roles.
- Activate or deactivate accounts.

Rules enforced by the backend:

- A user cannot access any `/api/admin/*` endpoint.
- A user **cannot change their own role**.
- A user **cannot change their own account status**.
- The **last active Admin cannot be demoted or deactivated**.
- Inactive accounts are rejected on every request, immediately.
- Roles are read from MongoDB, never from the token or the client.

The admin UI hides the role/status controls on the administrator's own row to match this enforcement.

---

# API Endpoints

All endpoints are prefixed with `/api`.

Protected endpoints require:

```http
Authorization: Bearer YOUR_FIREBASE_ID_TOKEN
```

Admin endpoints additionally require the `Admin` role in MongoDB.

### Health

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | No | Health check |

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Bearer | Verify the token and create or update the user record |

### User

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/user/dashboard` | Bearer | Authenticated user's dashboard information |

### Admin

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/admin/users` | Bearer + Admin | List registered users |
| PATCH | `/api/admin/users/:userId/role` | Bearer + Admin | Change a user's role |
| PATCH | `/api/admin/users/:userId/status` | Bearer + Admin | Activate or deactivate an account |

### Request / response examples

**POST `/api/auth/login`**

```http
POST /api/auth/login
Authorization: Bearer <firebase-id-token>
Content-Type: application/json
```

```json
{
  "success": true,
  "message": "Login successful!",
  "user": {
    "uid": "firebase-uid",
    "name": "Jane Doe",
    "email": "jane@hbplus.fit",
    "picture": "https://...",
    "emailVerified": true,
    "role": "User"
  }
}
```

**PATCH `/api/admin/users/:userId/role`**

```json
{ "role": "Admin" }
```

**PATCH `/api/admin/users/:userId/status`**

```json
{ "isActive": false }
```

### Error responses

| Status | Meaning |
|---|---|
| `400` | Invalid request (bad ObjectId, invalid role, non-boolean `isActive`, malformed JSON) |
| `401` | Missing, invalid, or expired token |
| `403` | Unauthorized domain, unverified email, deactivated or missing account, insufficient role, or disallowed origin |
| `404` | Unknown route or user not found |
| `409` | Account could not be linked (duplicate email) |
| `413` | Request body larger than 100kb |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error (generic message, no stack trace) |

All responses are JSON. Stack traces are never returned.

### Rate limits

| Scope | Limit |
|---|---|
| `/api/*` | 300 requests per 15 minutes per IP |
| `/api/auth/*` | 30 requests per 15 minutes per IP |

---

# Database

MongoDB Atlas stores application-specific user information. Firebase owns authentication; MongoDB owns authorization.

The `User` model:

| Field | Type | Notes |
|---|---|---|
| `firebaseUid` | String | Unique, required |
| `name` | String | Required, trimmed |
| `email` | String | Unique, required, lowercased, trimmed |
| `picture` | String | Defaults to `""` |
| `role` | String | Enum: `User`, `Admin`. Defaults to `User` |
| `isActive` | Boolean | Defaults to `true` |
| `createdAt` / `updatedAt` | Date | Automatic timestamps |

There is no delete endpoint — accounts can only be deactivated, never removed.

---

# Testing

## Running the tests

```bash
npm test
```

This runs the Node.js built-in test runner with module mocking enabled:

```bash
node --experimental-test-module-mocks --test "tests/*.test.mjs"
```

## Coverage

The suite exercises the **real** middleware and controllers. Only the Firebase token verifier and the Mongoose model are replaced with test doubles, so no real OAuth credentials or database are needed.

| Area | Tests |
|---|---|
| Missing / malformed / invalid / expired token | A1, A2, A3 |
| Email verification enforcement | A4, A5 |
| Allowed domain, case-insensitivity | A10, A11 |
| Unauthorized domain + exact error message | A6 |
| Lookalike and subdomain rejection | A7, A8, A9 |
| Missing DB record, deactivated account, DB error | B1–B4 |
| Role authorization (User blocked, Admin allowed, unknown role) | C1–C4 |
| Login ignores request body (no privilege escalation) | L1 |
| Deactivated account login, response shape, duplicate key | L2–L4 |
| Invalid ObjectId, invalid/missing role, write scope, 404 | R1–R6, S1, S3, S4 |
| Self role change blocked, self deactivation blocked | R4, S2 |
| Last-Admin protection on demotion and deactivation | R7, R8, R9, R10, S5, S6, S7 |
| User listing projection | U1 |

## What the tests do **not** prove

The tests use test doubles for token verification. They prove the authorization **logic** is correct; they are **not** evidence that real Google OAuth works end-to-end. Real end-to-end verification requires a manual browser session (see [Remaining manual steps](#remaining-manual-steps)).

## Manual API smoke test

With the backend running:

```bash
curl http://localhost:5000

curl -i http://localhost:5000/api/user/dashboard
# expect 401 {"success":false,"message":"Authentication token is required."}

curl -i -H "Authorization: Bearer invalid" http://localhost:5000/api/user/dashboard
# expect 401 {"success":false,"message":"Invalid or expired authentication token."}

curl -i -H "Origin: https://evil.example" http://localhost:5000/api/user/dashboard
# expect 403 {"success":false,"message":"Origin not allowed by CORS policy."}
```

---

# Security Considerations

- Firebase ID tokens are verified on the backend for every protected request.
- Token revocation is checked (disable a user in Firebase and access stops immediately).
- Email verification is enforced.
- Domain validation is exact, case-insensitive, and server-side.
- Roles come from MongoDB, never from the client or token claims.
- Inactive accounts are rejected on every request.
- The last active Admin cannot be demoted or deactivated.
- Users cannot change their own role or account status.
- CORS is restricted to an explicit origin allowlist; unapproved origins receive a controlled `403`.
- Rate limiting protects the API and the authentication endpoint.
- Baseline security headers are set (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, HSTS in production).
- Request bodies are limited to 100kb.
- Error responses are JSON and never include stack traces.
- `X-Powered-By` is disabled.
- API responses return only the fields each screen needs.
- Secrets are excluded from version control.

Never commit `.env`, `serviceAccountKey.json`, database credentials, or private OAuth credentials.

> **CORS is not authentication.** It limits which browser origins may call the API. Every request is still independently authorized by the backend.

---

# Known limitations

- **Android authentication is unverified.** The browser-based OAuth flow configured here is expected to work, but it has not been tested on a physical device. Expo's current guidance is that native Google Sign-In requires custom native code and therefore a **development build**, not Expo Go. Migrating to `@react-native-google-signin/google-signin` or `react-native-nitro-google-signin` is the recommended production path and requires an EAS build plus SHA-1 configuration.
- **iOS authentication is unverified.** Not tested on a simulator or device.
- **Last-Admin protection has a theoretical race.** Two administrators demoting or deactivating *each other* at the same instant could bypass the count check. Sequentially this is impossible, because an administrator can never modify their own account. A fully atomic guarantee would require a MongoDB transaction or an application-level lock.
- **No audit log.** Role and status changes are not currently recorded with actor and timestamp.
- **Single-admin bootstrap.** The first Admin must be promoted directly in MongoDB, since no endpoint can grant Admin to an account that has none.
- **`domain-auth-frontend`** is a legacy Vite app kept for reference. It is not part of the active system.
- **No production deployment configuration** is included (no Dockerfile, no process manager config, no CI).

## Remaining manual steps

1. Verify web login end-to-end in a browser with a real `@hbplus.fit` account.
2. Verify the rejection message with a personal Gmail account.
3. Verify session restore after a page refresh.
4. Build and test on a physical Android device (LAN IP for `EXPO_PUBLIC_API_URL`, SHA-1 configured).
5. Build and test on an iOS simulator/device.
6. Promote the first Admin directly in MongoDB.
7. Configure production `CORS_ORIGINS` and an HTTPS API URL.

---

# Future Improvements

- Migrate native Google Sign-In to a supported native library and verify on devices.
- Add audit logging for administrative actions.
- Add CI running the test suite and lint.
- Add production deployment configuration.
- Improve account recovery and authentication error handling.

## Author

**Sandeep Kumar**

GitHub: [@sandeepmthf](https://github.com/sandeepmthf)

Project Repository: [Domain Auth System](https://github.com/sandeepmthf/domain-auth-system)

---

**Domain Auth System** — Secure, domain-restricted authentication across web and mobile platforms.
