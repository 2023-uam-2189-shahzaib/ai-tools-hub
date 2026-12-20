# AI Tools Hub

A modern AI tools directory with Firebase Phone Authentication.

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd ai-tools-hub
npm install
```

### 2. Configure Firebase (required for phone auth)

See **Firebase Setup** below, then:

```bash
cp .env.example .env
# Fill in your Firebase credentials in .env
```

### 3. Run Locally

```bash
npm run dev
# Opens at http://localhost:5173
```

---

## 🔥 Firebase Setup (Phone Authentication)

### Step 1 — Create a Firebase Project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → enter a name (e.g. `ai-tools-hub`) → Continue
3. Disable Google Analytics if not needed → **Create project**

### Step 2 — Register a Web App

1. In the Firebase console, click the **web icon** (`</>`) on the Project Overview page
2. Enter app nickname (e.g. `ai-tools-hub-web`) → **Register app**
3. Copy the `firebaseConfig` object shown — you'll use these values in your `.env`

### Step 3 — Enable Phone Authentication

1. In the Firebase console → **Build → Authentication → Get started**
2. Click the **Sign-in method** tab
3. Click **Phone** → toggle **Enable** → **Save**

### Step 4 — Configure Authorized Domains

1. Still in **Authentication → Settings → Authorized domains**
2. `localhost` is already listed (for local dev)
3. Add your production domain when you deploy (e.g. `yourdomain.com`)

> **Important**: Firebase Phone Auth uses an invisible reCAPTCHA. Make sure your domain is in the authorized list, otherwise the reCAPTCHA will silently fail.

### Step 5 — Set Up Environment Variables

Create a `.env` file in the project root (copy from `.env.example`):

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

All values come from the `firebaseConfig` object in Step 2.

> **Never commit `.env` to git.** It's already in `.gitignore`.

### Step 6 — (Optional) Add Test Phone Numbers

For development without real SMS costs:

1. Firebase console → **Authentication → Sign-in method → Phone → Phone numbers for testing**
2. Add a test number (e.g. `+1 650-555-1234`) with a fixed OTP (e.g. `123456`)
3. Use these credentials in your dev/staging environment

---

## 📁 Project Structure

```
src/
├── firebase/
│   └── config.js          # Firebase initialization (reads from .env)
├── contexts/
│   └── AuthContext.jsx    # Auth state provider (currentUser, login, logout, etc.)
├── hooks/
│   └── useAuth.js         # Convenience hook for consuming AuthContext
├── components/
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   ├── ToolCard.jsx
│   ├── CategoryCard.jsx
│   └── ProtectedRoute.jsx # Redirects unauthenticated users
├── pages/
│   ├── HomePage.jsx
│   ├── ToolsPage.jsx
│   ├── ToolDetailPage.jsx
│   ├── CategoriesPage.jsx
│   ├── DashboardPage.jsx  # Protected — shows user profile + logout
│   └── auth/
│       ├── LoginPage.jsx
│       ├── SignupPage.jsx
│       └── VerifyOtpPage.jsx
└── data/
    └── mockData.js        # AI tools mock data
```

---

## 🔐 Auth Flow

```
Signup:  /signup → enter name + phone → SMS OTP sent → /verify-otp → success → /dashboard
Login:   /login  → enter phone        → SMS OTP sent → /verify-otp → success → /dashboard
```

- Auth state persists across page refreshes (Firebase handles session)
- `/dashboard` is protected — unauthenticated users are redirected to `/login`
- Logout clears Firebase session and redirects to home

---

## 🛠 Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

---

## ⚙️ Tech Stack

- **React 19** + **Vite 8**
- **React Router v7** — client-side routing
- **Firebase v11** — Phone Authentication
- **Vanilla CSS** — custom design system (no Tailwind)
