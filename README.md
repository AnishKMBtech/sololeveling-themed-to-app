
# System Tracker: Solo Leveling Edition

This is a Progressive Web App (PWA) built with React, styled with TailwindCSS, and designed to be wrapped into a native Android APK using CapacitorJS.

## Features

- **Daily Quests**: Interactive task tracker with XP/Leveling system.
- **Persistent Database**: LocalStorage based history tracking.
- **IGIRIS AI**: OpenRouter integrated AI assistant with Voice (TTS/STT).
- **Gamification**: Level up, stats, and penalty zones.

## Prerequisites

- Node.js (v18+)
- Android Studio (for APK generation)

## Setup & Build (To create APK)

Follow these steps to generate a signed Android application.

### 1. Initialize Project
If you haven't already initialized the project:

```bash
npm install
npm install lucide-react @capacitor/core @capacitor/cli @capacitor/android
```

### 2. Build Web Assets
Compile the React code into static assets (`dist` folder).

```bash
npm run build
```

### 3. Initialize Capacitor
Configure the Android wrapper.

```bash
npx cap init "System Tracker" com.solo.leveling.tracker
npx cap add android
```

### 4. Configure Permissions (Crucial for AI)
Open `android/app/src/main/AndroidManifest.xml` and add the following permissions inside the `<manifest>` tag to enable Voice features:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
```

### 5. Sync and Open Android Studio
Copy the web assets to the Android project.

```bash
npx cap sync
npx cap open android
```

### 6. Build & Sign APK

1.  In Android Studio, wait for Gradle sync to finish.
2.  Go to **Build** > **Generate Signed Bundle / APK**.
3.  Select **APK**.
4.  Create a new KeyStore (save it safely).
    *   Password: `your_password`
    *   Alias: `key0`
5.  Select `release` build variant.
6.  Click **Finish**.

The APK will be generated in `android/app/release/`.

## Using Igiris AI

1.  Open the App.
2.  Go to the **IGIRIS** tab (Red Bot Icon).
3.  Click the **Settings (Gear)** icon.
4.  Enter your **OpenRouter API Keys**. You can add multiple keys; the system will randomly select one per request to distribute load.
5.  Select your preferred model (Default: `x-ai/grok-4.1-fast:free`).
6.  Enable **Voice Response** if desired.

## Troubleshooting

**Microphone not working?**
Ensure you added the permissions in Step 4 and accepted the Android permission prompt on first use.

**AI not responding?**
Check your internet connection and ensure your OpenRouter API keys are valid (or that the free models are not currently rate-limited).
