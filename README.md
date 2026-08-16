# Knot Authentication & Discussion Hub (React + Bootstrap + Firebase)

A pixel-perfect, responsive full-stack authentication web application built using **React.js**, **Bootstrap 5**, custom **CSS**, and **Firebase Authentication**.

---

## 🌟 Features

1. **Pixel-Perfect Reference UI (Knot)**:
   - **Left Hero Pane**: Deep evergreen forest background, brand dot logo, animated golden constellation node graphic with pulse effects, editorial serif typography (*"Every good idea started as one conversation."*), and live community metrics.
   - **Right Auth Card**: Clean tabs for **Sign In** and **Join Knot**, full name input, email & password validation, toggleable password visibility, terms checkbox, and social authentication buttons (Google & Apple).
2. **Firebase Authentication Support**:
   - Email and Password registration & login.
   - Google Sign-In with popup.
   - Password reset workflow via email.
   - Reactive Auth state persistence with `onAuthStateChanged`.
3. **Protected Dashboard**:
   - Protected routes redirect unauthenticated users to `/login`.
   - Thread discussion stream with live posting, liking, filtering by tags.
   - Active user profile card displaying UID, provider info, and email status.
   - One-click Sign Out.
4. **Smart Demo / Presentation Mode**:
   - Works immediately out of the box without needing pre-configured Firebase API keys.
   - Includes an in-app **Firebase Config Modal** (via the top-right `Config` button) where you can easily paste your real Firebase keys during presentation.

---

## 🚀 How to Run Locally

### 1. Open Terminal and Navigate to the Project Directory:
```bash
cd /Users/sagor/.gemini/antigravity/scratch/knot-auth-app
```

### 2. Start the Development Server:
```bash
npm run dev
```

### 3. Open in Browser:
Visit `http://localhost:3000` in your web browser.

---

## 🔑 Linking Your Real Firebase Project (Optional)

If your examiner asks you to connect your personal Firebase project:

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Under **Build > Authentication**, enable **Email/Password** and **Google** sign-in providers.
3. Under **Project Settings > General > Your apps**, register a Web App and copy the config credentials.
4. Either:
   - Paste the credentials directly into the `.env` file, or
   - Click the **Config** button in the top right corner of the running web page and paste your keys there!

---

## বাংলা নির্দেশিকা (Exam Guide)

১. টার্মিনালে এই কমান্ডটি চালান:
```bash
npm run dev
```
২. ব্রাউজারে `http://localhost:3000` ওপেন হবে।
৩. আপনি **Join Knot** ট্যাবে গিয়ে নাম, ইমেইল এবং পাসওয়ার্ড দিয়ে নতুন অ্যাকাউন্ট খুলতে পারবেন।
৪. সাইন-আপ বা লগইন সম্পন্ন হলে স্বয়ংক্রিয়ভাবে **Dashboard** পেজে নিয়ে যাবে যেখানে আপনার ইউজার প্রোফাইল ও থ্রেড ফিড দেখতে পাবেন।
৫. লগআউট করতে চাইলে উপরের ডানপাশে **Sign Out** বাটনে ক্লিক করলেই আবার লগইন পেজে ফিরিয়ে আনবে।
