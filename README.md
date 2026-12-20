# Domain Auth System

A cross-platform authentication application built with **React Native, React Native for Web, Firebase Authentication, Node.js, Express, and MongoDB**.

The application implements Google OAuth 2.0 authentication with domain-restricted access, protected user dashboards, and role-based authorization.

Only users with an official `@hbplus.fit` email address are permitted to access the application.

## Features

- Google Sign-In using Firebase Authentication.
- Domain-restricted authentication (`@hbplus.fit`).
- Firebase ID token verification on the backend.
- Email verification enforcement.
- Protected user dashboard.
- Role-based access control (Admin and User).
- Admin dashboard for managing users.
- User activation and deactivation.
- User role management.
- MongoDB persistence using Mongoose.
- Authentication loading and error states.
- Logout functionality.
- Cross-platform frontend using React Native and React Native for Web.

## Tech Stack

### Frontend
- React Native
- React Native for Web
- Expo SDK 58
- Firebase Authentication
- Expo Auth Session
- Axios
- AsyncStorage

### Backend
- Node.js
- Express.js 5
- Firebase Admin SDK
- MongoDB Atlas
- Mongoose
- Nodemon
- CORS
- dotenv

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
├── domain-auth-expo/
│   ├── src/
│   ├── assets/
│   ├── App.js
│   ├── app.json
│   ├── package.json
│   └── .env.example
│
├── domain-auth-frontend/
│   └── Legacy Vite frontend
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

The active cross-platform frontend is `domain-auth-expo`. The `domain-auth-frontend` directory contains the earlier Vite frontend.

## Prerequisites

Install the following before running the application:

- Node.js (LTS recommended)
- npm
- MongoDB Atlas account
- Firebase project
- Google OAuth credentials
- Expo development environment

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sandeepmthf/domain-auth-system.git

cd domain-auth-system
```

### 2. Backend Setup

Install backend dependencies:

```bash
npm install
```

Create a `.env` file in the project root.

Use the following template:

```env
PORT=5000
NODE_ENV=development
ALLOWED_DOMAIN=hbplus.fit
MONGODB_URI=your_mongodb_connection_string
```

Configure MongoDB Atlas and replace the placeholder with your database connection string.

### 3. Firebase Admin Configuration

1. Open the Firebase Console.
2. Select your Firebase project.
3. Navigate to Project Settings.
4. Open the Service Accounts section.
5. Generate a private key for Firebase Admin SDK.
6. Save the downloaded credential file as:

```text
serviceAccountKey.json
```

Place it in the backend project root.

**Security:** Never commit `serviceAccountKey.json` or share its private key publicly.

### 4. Start the Backend

Run the development server:

```bash
npm run dev
```

For normal startup:

```bash
npm start
```

The backend runs at:

```text
http://localhost:5000
```

### 5. Expo Frontend Setup

Open another terminal:

```bash
cd domain-auth-expo
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside `domain-auth-expo` using `.env.example` as a reference.

Configure the following variables:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_web_client_id
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

Replace the placeholders with your Firebase project configuration and Google OAuth Web Client ID.

### 6. Configure Google Authentication

1. Open Firebase Console.
2. Navigate to Authentication.
3. Open Sign-in method.
4. Enable Google as a sign-in provider.
5. Configure the authorized domains.
6. Create and configure the required OAuth client credentials in Google Cloud Console.

The frontend uses Firebase Authentication to obtain the user's identity token. The backend verifies that token using Firebase Admin SDK.

For native Android and iOS builds, configure the corresponding platform-specific OAuth credentials and redirect settings.

### 7. Run the Frontend

Start the Expo development server:

```bash
npm start
```

Run on web:

```bash
npm run web
```

Run on Android:

```bash
npm run android
```

Run on iOS:

```bash
npm run ios
```

For a physical Android device, replace `localhost` in `EXPO_PUBLIC_API_URL` with your computer's local network IP address, ensuring both devices can communicate over the same network.

## Authentication Flow

1. User opens the application.
2. User selects Google Sign-In.
3. Firebase authenticates the user.
4. Firebase provides an ID token.
5. The frontend sends the ID token to the backend.
6. Firebase Admin verifies the token.
7. The backend checks email verification and the permitted email domain.
8. If authorized, the backend creates or retrieves the user's MongoDB record.
9. The backend returns the authenticated user's information.
10. The frontend displays the appropriate dashboard based on the user's role.

## Domain Restriction

The application permits authentication only for users with the following email domain:

```text
@hbplus.fit
```

The backend validates the domain independently of frontend checks.

Unauthorized users receive the following message:

> Access restricted. Please login using your official domain email.

Email verification is also enforced before access is granted.

## Role-Based Access Control

The application supports two roles:

| Role | Permissions |
|---|---|
| User | Access personal dashboard and profile |
| Admin | Access administrative dashboard and manage users |

Admin functionality includes:

- View registered users.
- Search and filter users.
- Update user roles.
- Activate or deactivate accounts.
- View user management information.

Administrative endpoints are protected by authentication and role authorization middleware.

## API Endpoints

All endpoints are prefixed with:

```text
/api
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Authenticate user and create or retrieve user record |

### User

| Method | Endpoint | Description |
|---|---|---|
| GET | `/user/dashboard` | Retrieve authenticated user's dashboard information |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/users` | Retrieve registered users |
| PATCH | `/admin/users/:userId/role` | Update user role |
| PATCH | `/admin/users/:userId/status` | Update user activation status |

Protected endpoints require a valid Firebase ID token in the Authorization header:

```http
Authorization: Bearer YOUR_FIREBASE_ID_TOKEN
```

Admin endpoints additionally require the Admin role.

## Database

MongoDB Atlas is used to persist user information.

The User model includes:

- Firebase UID
- Name
- Email
- Profile picture
- Role
- Account activation status
- Timestamps

Firebase handles authentication, while MongoDB stores application-specific user information and roles.

## Security Considerations

- Firebase ID tokens are verified on the backend.
- Email verification is enforced.
- Domain validation is performed server-side.
- Protected endpoints require authentication.
- Administrative routes require role authorization.
- Sensitive credentials are excluded from version control.
- User role and account status are maintained in MongoDB.

Never commit `.env`, `serviceAccountKey.json`, database credentials, or private OAuth credentials.

## Future Improvements

- Complete and verify native Android and iOS OAuth configuration.
- Production deployment and environment configuration.
- Restrict CORS to trusted origins.
- Add automated backend and frontend tests.
- Add audit logging for administrative actions.
- Improve account recovery and authentication error handling.

## Author

**Sandeep Kumar**

GitHub: [@sandeepmthf](https://github.com/sandeepmthf)

Project Repository: [Domain Auth System](https://github.com/sandeepmthf/domain-auth-system)

---

**Domain Auth System** — Secure, domain-restricted authentication across web and mobile platforms.
